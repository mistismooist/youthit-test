import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../assets/splash/logo.svg'
import kakaoTfi from '../assets/splash/kakao-tfi-white.svg'
import { getUser } from '../store'
import './Splash.css'

// Figma 3471:18778 스플래시(영문)
export default function Splash() {
  const nav = useNavigate()
  useEffect(() => {
    const t = setTimeout(() => nav(getUser() ? '/home' : '/login', { replace: true }), 1400)
    return () => clearTimeout(t)
  }, [nav])

  return (
    <div className="splash screen">
      <div className="splash__brand">
        <div className="splash__logo">
          <img src={logo} alt="" width={66} height={66} />
        </div>
        <p className="splash__name">Youth-it</p>
      </div>
      <div className="splash__footer">
        <img src={kakaoTfi} alt="kakao | TECH FOR IMPACT" width={195.6} height={12} />
        <p>
          본 서비스는 카카오임팩트 재단의 지원과 테크포임팩트
          <br />
          커뮤니티의 기여로 개발되었습니다.
        </p>
      </div>
    </div>
  )
}
