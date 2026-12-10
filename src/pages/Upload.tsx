import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Stamp, TopBar } from '../components/common'
import { composePhoto, loadImage } from '../lib/photo'
import { getDraft, getPicked, saveDraft } from '../store'
import './Upload.css'

// Figma 3471:50680 사진 업로드 (앨범에서 선택한 사진 + 타임 스탬프 추가 스위치)
export default function Upload() {
  const nav = useNavigate()
  const picked = getPicked()
  const [stampOn, setStampOn] = useState(true)
  const [busy, setBusy] = useState(false)
  const [img, setImg] = useState<HTMLImageElement | null>(null)

  useEffect(() => {
    if (picked) loadImage(picked.src).then(setImg).catch(() => setImg(null))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!picked) return <Navigate to="/write" replace />

  const upload = async () => {
    if (!img || busy) return
    setBusy(true)
    const out = await composePhoto(img, img.naturalWidth, img.naturalHeight, stampOn ? picked.time : null)
    saveDraft({ ...getDraft(), image: out })
    nav(-1)
  }

  return (
    <div className="upload screen">
      <TopBar title="사진 업로드" />
      <div className="upload__photo">
        <img src={picked.src} alt="" />
        {stampOn && <Stamp time={picked.time} />}
      </div>
      <div className="upload__row">
        <span>타임 스탬프 추가</span>
        <button
          className={`switch ${stampOn ? 'switch--on' : ''}`}
          role="switch"
          aria-checked={stampOn}
          aria-label="타임 스탬프 추가"
          onClick={() => setStampOn((v) => !v)}
        />
      </div>
      <div className="upload__cta cta-wrap">
        <button className="cta" disabled={!img || busy} onClick={upload}>
          사진 업로드
        </button>
      </div>
    </div>
  )
}
