import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import homeIcon from '../assets/home/home-active.svg?raw'
import globeIcon from '../assets/home/globe.svg?raw'
import userIcon from '../assets/home/user.svg?raw'
import chevronLeft from '../assets/write/chevron-left.svg'
import alertIcon from '../assets/post/alert.svg'
import stampMark from '../assets/write/stamp-mark.svg'
import { stampLines } from '../store'

/* GNB icons are the Figma SVGs, recoloured for active / inactive state. */
const ACTIVE = '#0055FF'
const INACTIVE = '#9CA3AF'
function tint(svg: string, color: string) {
  const s = svg.replace(/stroke="#[0-9A-Fa-f]{6}"/g, `stroke="${color}"`)
  return `data:image/svg+xml;utf8,${encodeURIComponent(s)}`
}

export function GNB({ active }: { active: 'home' | 'feed' | 'my' }) {
  const nav = useNavigate()
  const items = [
    { key: 'home', label: '홈', icon: homeIcon, to: '/home' },
    { key: 'feed', label: '피드', icon: globeIcon, to: '/feed' },
    { key: 'my', label: '마이', icon: userIcon, to: null }, // 미구현
  ] as const
  return (
    <nav className="gnb">
      <div className="gnb__inner">
        {items.map((it) => (
          <button
            key={it.key}
            className={`gnb__item ${active === it.key ? 'gnb__item--active' : ''}`}
            onClick={() => it.to && active !== it.key && nav(it.to)}
          >
            <img src={tint(it.icon, active === it.key ? ACTIVE : INACTIVE)} alt="" />
            <span>{it.label}</span>
          </button>
        ))}
      </div>
    </nav>
  )
}

export function TopBar({ title, onBack, right }: { title?: string; onBack?: () => void; right?: ReactNode }) {
  const nav = useNavigate()
  return (
    <header className="topbar">
      <button className="topbar__icon" aria-label="뒤로" onClick={onBack ?? (() => nav(-1))}>
        <img src={chevronLeft} alt="" width={24} height={24} />
      </button>
      {title && <span className="topbar__title">{title}</span>}
      {right ?? <span style={{ width: 24 }} />}
    </header>
  )
}

export function Toast({ children, duration = 3000 }: { children: ReactNode; duration?: number }) {
  const [state, setState] = useState<'in' | 'out' | 'gone'>('in')
  useEffect(() => {
    const a = setTimeout(() => setState('out'), duration)
    const b = setTimeout(() => setState('gone'), duration + 260)
    return () => {
      clearTimeout(a)
      clearTimeout(b)
    }
  }, [duration])
  if (state === 'gone') return null
  return (
    <div className={`toast ${state === 'out' ? 'toast--hide' : ''}`} role="status">
      <img src={alertIcon} alt="" width={16} height={16} />
      <span>{children}</span>
    </div>
  )
}

export function BottomSheet({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  return (
    <>
      <div className="sheet-dim" onClick={onClose} />
      <div className="sheet" role="dialog">
        <div className="sheet__handle">
          <span />
        </div>
        {children}
      </div>
    </>
  )
}

export function Stamp({ time, style }: { time: number; style?: React.CSSProperties }) {
  const [l1, l2] = stampLines(time)
  return (
    <div className="stamp" style={style}>
      <img src={stampMark} alt="" />
      <div className="stamp__lines">
        <p>{l1}</p>
        <p>{l2}</p>
      </div>
    </div>
  )
}
