import { useEffect, useState } from 'react'
import { logEvent } from '../store'

/* 테스트 범위 밖 기능을 눌렀을 때 띄우는 안내 모달.
   어디서든 notReady('기능 이름')을 호출하면 앱 루트의 <NotReadyModal />이 열린다. */
const EVENT = 'not-ready'

export function notReady(feature: string) {
  logEvent('not_ready_tap', { feature })
  window.dispatchEvent(new CustomEvent(EVENT))
}

export default function NotReadyModal() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  if (!open) return null
  return (
    <>
      <div className="modal-dim" onClick={() => setOpen(false)} />
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="not-ready-title">
        <p id="not-ready-title" className="modal__title">테스트 버전에서 구현되지 않은 기능이에요</p>
        <p className="modal__desc">이번 테스트에서는 한끗루틴 인증과 관련된 기능만 사용할 수 있어요.</p>
        <button className="cta" onClick={() => setOpen(false)}>확인</button>
      </div>
    </>
  )
}
