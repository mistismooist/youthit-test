import { useEffect, useState } from 'react'
import { TopBar } from '../components/common'
import { disablePush, enablePush, needsInstall, pushEnabled, pushSupported } from '../lib/push'
import { logEvent } from '../store'
import './Settings.css'

// 설정 (Figma 디자인 없음 — DESIGN.md 기준). 이번 테스트는 푸시 알림 항목만
export default function Settings() {
  const install = needsInstall()
  const supported = pushSupported()
  const [on, setOn] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const denied = supported && Notification.permission === 'denied'

  useEffect(() => {
    pushEnabled().then(setOn)
  }, [])

  const toggle = async () => {
    if (busy || on === null) return
    setBusy(true)
    if (on) {
      await disablePush()
      setOn(false)
    } else {
      const r = await enablePush()
      logEvent('push_toggle', { on: true, result: r })
      setOn(r === 'granted')
    }
    setBusy(false)
  }

  const note = install
    ? '아이폰은 홈 화면에 추가한 앱에서만 알림을 받을 수 있어요. 사파리 공유 버튼 → 홈 화면에 추가 후 다시 들어와 주세요.'
    : !supported
      ? '이 브라우저는 알림을 지원하지 않아요.'
      : denied
        ? '기기 설정에서 알림이 꺼져 있어요. 휴대폰 설정에서 알림을 허용해 주세요.'
        : null

  return (
    <div className="settings screen">
      <TopBar title="설정" />
      <section className="settings__list">
        <div className="settings__row">
          <div className="settings__text">
            <p className="settings__label">푸시 알림</p>
            <p className="settings__desc">아직 인증하지 않은 날, 저녁 7시와 밤 10시에 알려드려요.</p>
          </div>
          <button
            className={`switch ${on ? 'switch--on' : ''}`}
            role="switch"
            aria-checked={!!on}
            aria-label="푸시 알림"
            disabled={busy || on === null || !!note}
            onClick={toggle}
          />
        </div>
        {note && <p className="settings__note">{note}</p>}
      </section>
    </div>
  )
}
