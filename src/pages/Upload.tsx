import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Stamp, TopBar } from '../components/common'
import { composePhoto, loadImage } from '../lib/photo'
import { getDraft, getPicked, logEditor, saveDraft } from '../store'
import './Upload.css'

// Figma 3471:50680 사진 업로드 (앨범에서 선택한 사진 + 타임 스탬프 추가 스위치)
// 사진 메타데이터에 촬영 시각이 없으면 타임스탬프를 넣을 수 없어 업로드를 막는다.
export default function Upload() {
  const nav = useNavigate()
  const picked = getPicked()
  const hasTime = picked?.time != null
  const [stampOn, setStampOn] = useState(hasTime)
  const [busy, setBusy] = useState(false)
  const [img, setImg] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    if (picked && !hasTime) logEditor('album_metadata_error')
    if (picked) loadImage(picked.src).then(setImg).catch(() => setImg(null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!picked) return <Navigate to="/write" replace />

  const upload = async () => {
    if (!img || busy || !hasTime) return
    setBusy(true)
    const out = await composePhoto(img, img.naturalWidth, img.naturalHeight, stampOn ? picked.time : null)
    saveDraft({ ...getDraft(), image: out, source: 'album', takenAt: picked.time })
    logEditor('album_upload', { stamp: stampOn })
    nav(-1)
  }

  return (
    <div className="upload screen">
      <TopBar title="사진 업로드" />
      <div className="upload__photo">
        <img src={picked.src} alt="" />
        {hasTime && stampOn && <Stamp time={picked.time!} />}
      </div>
      <div className="upload__row">
        <span>타임 스탬프 추가</span>
        <button
          className={`switch ${stampOn ? 'switch--on' : ''}`}
          role="switch"
          aria-checked={stampOn}
          aria-label="타임 스탬프 추가"
          disabled={!hasTime}
          onClick={() => setStampOn((v) => !v)}
        />
      </div>
      {!hasTime && (
        <div className="upload__error" role="alert">
          <p className="upload__error-title">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
            </svg>
            시간이 기록되지 않아 타임스탬프를 추가할 수 없어요.
          </p>
          <p className="upload__error-desc">“직접 촬영(타임 스탬프)” 옵션으로 권한 허용과 촬영을 한번에 할 수 있어요.</p>
        </div>
      )}
      <div className="upload__cta cta-wrap">
        <button className="cta" disabled={!img || busy || !hasTime} onClick={upload}>
          사진 업로드
        </button>
      </div>
    </div>
  )
}
