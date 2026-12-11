import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import hero from '../assets/login/hero.png'
import { BottomSheet } from '../components/common'
import { createUser, getUser, logEvent } from '../store'
import './Login.css'

// Figma 3471:18895 로그인02 — 비어 있던 버튼 자리에 CTA "시작하기"
export default function Login() {
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (getUser()) nav('/home', { replace: true })
  }, [nav])
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 250)
  }, [open])

  const valid = name.trim().length > 0
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    setErr('')
    try {
      await createUser(name)
      logEvent('signup')
      nav('/home', { replace: true })
    } catch {
      setErr('연결이 원활하지 않아요. 잠시 후 다시 시도해주세요.')
      setBusy(false)
    }
  }

  return (
    <div className="login screen">
      <div className="login__hero">
        <img src={hero} alt="Youth-it 청소년, 나다움의 시작" />
      </div>
      <div className="login__bottom">
        <div className="cta-wrap">
          <button className="cta" onClick={() => setOpen(true)}>
            시작하기
          </button>
        </div>
        <div className="login__terms">
          <span>이용약관</span>
          <span>개인정보처리방침</span>
        </div>
      </div>

      {open && (
        <BottomSheet onClose={() => setOpen(false)}>
          <form className="name-sheet" onSubmit={submit}>
            <p className="name-sheet__title">이름을 알려주세요</p>
            <p className="name-sheet__desc">인증글과 피드에 이 이름으로 표시돼요.</p>
            <div className="input">
              <input
                ref={inputRef}
                value={name}
                maxLength={12}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름을 입력하세요"
                enterKeyHint="done"
              />
            </div>
            {err && <p className="form-error">{err}</p>}
            <div className="name-sheet__cta">
              <button className="cta" type="submit" disabled={!valid || busy}>
                {busy ? '잠시만요…' : '시작하기'}
              </button>
            </div>
          </form>
        </BottomSheet>
      )}
    </div>
  )
}
