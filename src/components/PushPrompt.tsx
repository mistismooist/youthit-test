import { useState } from 'react'
import { BottomSheet } from './common'
import { enablePush, markPushAsked, needsInstall, pushAsked, pushSupported } from '../lib/push'
import { logEvent } from '../store'
import shareIcon from '../assets/home/ios-share.svg'

// 첫 홈 진입 시 1회: 리마인더 알림 동의 (iOS 브라우저면 홈 화면 추가 안내)
export default function PushPrompt() {
  const install = needsInstall()
  const [open, setOpen] = useState(() => !pushAsked() && (install || (pushSupported() && Notification.permission === 'default')))
  const [busy, setBusy] = useState(false)
  if (!open) return null

  const close = (action: string) => {
    markPushAsked()
    logEvent('push_prompt', { action, install })
    setOpen(false)
  }
  const accept = async () => {
    setBusy(true)
    await enablePush()
    close('accept')
  }

  return (
    <BottomSheet onClose={() => close('dismiss')}>
      <div className="push-sheet">
        {install ? (
          <>
            <p className="push-sheet__title">홈 화면에 추가하고 알림을 받아보세요</p>
            <p className="push-sheet__desc">아이폰은 홈 화면에 추가한 앱에서만 인증 알림을 받을 수 있어요.</p>
            <ol className="push-sheet__steps">
              <li>
                사파리 아래의 공유 버튼 <img src={shareIcon} alt="공유" width={16} height={16} />을 눌러요
              </li>
              <li>
                <b>홈 화면에 추가</b>를 선택해요
              </li>
              <li>홈 화면의 Youth-it 아이콘으로 다시 들어와요</li>
            </ol>
            <div className="push-sheet__cta">
              <button className="cta" onClick={() => close('install_ok')}>
                확인
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="push-sheet__title">인증 알림을 받아보세요</p>
            <p className="push-sheet__desc">아직 인증하지 않은 날, 저녁 7시와 밤 10시에 알려드릴게요.</p>
            <div className="push-sheet__cta">
              <button className="cta" disabled={busy} onClick={accept}>
                알림 받기
              </button>
              <button className="push-sheet__later" onClick={() => close('later')}>
                다음에
              </button>
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  )
}
