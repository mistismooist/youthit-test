import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Stamp } from '../components/common'
import { composePhoto, fileToDataURL, loadImage } from '../lib/photo'
import { getDraft, logEditor, saveDraft } from '../store'
import './Camera.css'

// Figma 3471:50708 CAMERA UI — 타임스탬프 카메라 (브라우저 카메라 사용)
export default function Camera() {
  const nav = useNavigate()
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fallbackRef = useRef<HTMLInputElement>(null)
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [error, setError] = useState(false)
  const [now, setNow] = useState(Date.now())
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    let cancelled = false
    async function start() {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1920 } },
          audio: false,
        })
        if (cancelled) return stream.getTracks().forEach((t) => t.stop())
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        setError(false)
      } catch {
        if (!cancelled) {
          setError(true)
          logEditor('camera_error')
        }
      }
    }
    start()
    return () => {
      cancelled = true
      streamRef.current?.getTracks().forEach((t) => t.stop())
    }
  }, [facing])

  const finish = (image: string) => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    saveDraft({ ...getDraft(), image, source: 'camera', takenAt: Date.now() })
    logEditor('camera_capture')
    nav(-1)
  }

  const shoot = async () => {
    const v = videoRef.current
    if (!v || !v.videoWidth) return
    setFlash(true)
    setTimeout(() => setFlash(false), 150)
    // front camera preview is mirrored; draw it mirrored too so the photo matches what the user saw
    let source: CanvasImageSource = v
    if (facing === 'user') {
      const c = document.createElement('canvas')
      c.width = v.videoWidth
      c.height = v.videoHeight
      const ctx = c.getContext('2d')!
      ctx.translate(c.width, 0)
      ctx.scale(-1, 1)
      ctx.drawImage(v, 0, 0)
      source = c
    }
    const out = await composePhoto(source, v.videoWidth, v.videoHeight, Date.now())
    finish(out)
  }

  // Fallback for devices where the browser camera is blocked: open the native camera.
  const onFallback = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const img = await loadImage(await fileToDataURL(file))
    finish(await composePhoto(img, img.naturalWidth, img.naturalHeight, Date.now()))
  }

  return (
    <div className="camera">
      <div className="camera__top">
        <button className="camera__close" aria-label="닫기" onClick={() => nav(-1)}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <span className="camera__hint">타임 스탬프 카메라</span>
        <span style={{ width: 24 }} />
      </div>

      <div className="camera__preview">
        <video ref={videoRef} playsInline muted className={facing === 'user' ? 'mirror' : ''} />
        {error && (
          <div className="camera__error">
            <p>카메라를 사용할 수 없어요.</p>
            <p>브라우저의 카메라 권한을 허용하거나,</p>
            <p>아래 버튼으로 기본 카메라를 열어주세요.</p>
            <button className="camera__fallback" onClick={() => fallbackRef.current?.click()}>
              기본 카메라로 촬영
            </button>
          </div>
        )}
        {!error && <Stamp time={now} />}
        {flash && <div className="camera__flash" />}
      </div>

      <div className="camera__bottom">
        <p className="camera__mode">PHOTO</p>
        <div className="camera__controls">
          <span className="camera__side" />
          <button className="camera__shutter" aria-label="촬영" onClick={error ? () => fallbackRef.current?.click() : shoot}>
            <span />
          </button>
          <button className="camera__side camera__flip" aria-label="카메라 전환" onClick={() => setFacing((f) => (f === 'user' ? 'environment' : 'user'))}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 11a8 8 0 0 0-14.9-4M4 4v4h4M4 13a8 8 0 0 0 14.9 4M20 20v-4h-4" />
            </svg>
          </button>
        </div>
      </div>
      <input ref={fallbackRef} type="file" accept="image/*" capture="environment" hidden onChange={onFallback} />
    </div>
  )
}
