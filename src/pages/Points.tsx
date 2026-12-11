import { useState } from 'react'
import { TopBar } from '../components/common'
import { PROGRAM_NAME, POINT_PER_POST, ROUTINE_NAME } from '../config'
import { pointsFrom, routineDay } from '../lib/routine'
import { useLoad } from '../lib/useLoad'
import { fetchPosts, getUser } from '../store'
import { PointInfoSheet } from './My'
import info24 from '../assets/my/info24.svg'
import './Points.css'

const DAYS = ['일', '월', '화', '수', '목', '금', '토']
type Kind = 'all' | 'earn' | 'use' | 'expire' | 'cert' | 'comment'
const FILTERS: Record<'total' | 'routine', { key: Kind; label: string }[]> = {
  total: [
    { key: 'all', label: '전체' },
    { key: 'earn', label: '적립' },
    { key: 'use', label: '사용' },
    { key: 'expire', label: '소멸' },
  ],
  routine: [
    { key: 'all', label: '전체' },
    { key: 'cert', label: '인증' },
    { key: 'comment', label: '댓글' },
  ],
}

const dateLabel = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}(${DAYS[d.getDay()]})`
}

// Figma 3471:31946 Store_point (나다움 내역). 이번 테스트는 적립(인증)만 있음
// mode="routine": 홈 '이번 루틴에서 모은 나다움 > 내역' — 같은 패턴으로 이번 루틴 적립 현황만
export default function Points({ mode = 'total' }: { mode?: 'total' | 'routine' }) {
  const routine = mode === 'routine'
  const me = getUser()!
  const { data } = useLoad(() => fetchPosts(me.id), [me.id])
  const [kind, setKind] = useState<Kind>('all')
  const [info, setInfo] = useState(false)
  const posts = data ?? []
  const rows = kind === 'all' || kind === 'earn' || kind === 'cert' ? posts : []

  const groups: { label: string; items: typeof posts }[] = []
  for (const p of rows) {
    const label = dateLabel(p.createdAt)
    const g = groups[groups.length - 1]
    if (g && g.label === label) g.items.push(p)
    else groups.push({ label, items: [p] })
  }

  return (
    <div className="points screen">
      <TopBar
        title={routine ? '이번 루틴 나다움' : '나다움 내역'}
        right={
          <button className="topbar__icon" aria-label="나다움 안내" onClick={() => setInfo(true)}>
            <img src={info24} alt="" width={24} height={24} />
          </button>
        }
      />
      <section className="points__card">
        <div className="points__avail">
          <span>{routine ? '이번 루틴에서 모은 나다움' : '사용 가능한 나다움'}</span>
          <b>{pointsFrom(posts)}N</b>
        </div>
        {routine ? (
          <div className="points__expire">
            <span>{ROUTINE_NAME}</span>
            <b>
              인증 {posts.length}번 · 댓글 0개
            </b>
          </div>
        ) : (
          <div className="points__expire">
            <span>소멸 예정인 나다움</span>
            <b>0N</b>
          </div>
        )}
      </section>

      <div className="chips points__chips">
        {FILTERS[mode].map((f) => (
          <button key={f.key} className={`chip ${kind === f.key ? 'chip--on' : ''}`} onClick={() => setKind(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {data === undefined ? (
        <p className="points__empty">불러오는 중…</p>
      ) : groups.length === 0 ? (
        <p className="points__empty">
          {routine
            ? kind === 'comment'
              ? '댓글로 받은 나다움이 없어요'
              : '받은 나다움이 없어요'
            : kind === 'use'
              ? '사용한 내역이 없어요'
              : kind === 'expire'
                ? '소멸된 내역이 없어요'
                : '아직 모은 나다움이 없어요'}
        </p>
      ) : (
        groups.map((g) => (
          <section key={g.label} className="points__group">
            <p className="points__date">{g.label}</p>
            {g.items.map((p) => (
              <div key={p.id} className="points__row">
                <div className="points__row-top">
                  <span>{routine ? `${PROGRAM_NAME} 인증` : `${PROGRAM_NAME} 참여`}</span>
                  <b>+ {POINT_PER_POST}N</b>
                </div>
                <span className="points__row-kind">
                  적립
                  {routine && routineDay(p.createdAt) != null && <span className="points__row-day">{routineDay(p.createdAt)}일차</span>}
                </span>
              </div>
            ))}
          </section>
        ))
      )}
      {info && <PointInfoSheet onClose={() => setInfo(false)} />}
    </div>
  )
}
