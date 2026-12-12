import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BottomSheet, GNB } from '../components/common'
import { notReady } from '../components/NotReady'
import { PROGRAM_NAME } from '../config'
import { dayKey, currentStreak, pointsFrom, postsByDay } from '../lib/routine'
import { useLoad } from '../lib/useLoad'
import { fetchPosts, getUser, logEvent, type Post } from '../store'
import avatarDefault from '../assets/post/avatar-default.svg'
import settingsIcon from '../assets/my/settings.svg'
import infoIcon from '../assets/my/info.svg'
import chevronRight from '../assets/my/chevron-right-gray.svg'
import calPrev from '../assets/my/cal-prev.svg'
import calNext from '../assets/my/cal-next.svg'
import plusIcon from '../assets/my/plus.svg'
import flame from '../assets/home/flame.svg'
import heart from '../assets/feed/heart.svg'
import messageMore from '../assets/feed/message-circle-more.svg'
import './My.css'

const WEEK = ['일', '월', '화', '수', '목', '금', '토']
type Filter = 'all' | 'posts' | 'comments' | 'liked'
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: '전체' },
  { key: 'posts', label: '게시글' },
  { key: 'comments', label: '댓글단 글' },
  { key: 'liked', label: '좋아요한 글' },
]

// Figma 3474:55594 (개선)마이페이지 — 3474:58266 최초 / 3474:60699 한끗 진행중 / 3474:56988 전체 활동 관리
export default function My() {
  const nav = useNavigate()
  const me = getUser()!
  const { data } = useLoad(() => fetchPosts(), [])
  const all = useMemo(() => data ?? [], [data])
  const mine = useMemo(() => all.filter((p) => p.userId === me.id), [all, me.id])
  const [tab, setTab] = useState<'routine' | 'activity'>('routine')
  const [infoOpen, setInfoOpen] = useState(false)
  const points = pointsFrom(mine)

  return (
    <div className="my screen">
      <header className="my__profile">
        <div className="profile my__avatar">
          <img src={avatarDefault} alt="" />
        </div>
        <div className="my__name">
          <p>{me.name}</p>
          <button className="my__edit" type="button" onClick={() => notReady('profile_edit')}>
            프로필 편집
          </button>
        </div>
        <button className="my__settings" aria-label="설정" onClick={() => nav('/settings')}>
          <img src={settingsIcon} alt="" width={24} height={24} />
        </button>
      </header>

      <section className="my__card">
        <div className="my__counts">
          <div>
            <span>{PROGRAM_NAME}</span>
            <b>{mine.length}번</b>
          </div>
          <div>
            <span>TMI프로젝트</span>
            <b>0회</b>
          </div>
          <div>
            <span>월간소모임</span>
            <b>0회</b>
          </div>
        </div>
        <div className="my__points">
          <button className="my__points-label" onClick={() => setInfoOpen(true)}>
            사용 가능한 나다움
            <img src={infoIcon} alt="나다움 안내" width={16} height={16} />
          </button>
          <button className="my__points-val" onClick={() => nav('/points')}>
            {points}N
            <img src={chevronRight} alt="" width={16} height={16} />
          </button>
        </div>
      </section>

      <nav className="my__tabs">
        <button className={tab === 'routine' ? 'on' : ''} onClick={() => setTab('routine')}>
          {PROGRAM_NAME} 현황
        </button>
        <button
          className={tab === 'activity' ? 'on' : ''}
          onClick={() => {
            setTab('activity')
            logEvent('my_activity_tab')
          }}
        >
          전체 활동 관리
        </button>
      </nav>

      {data === undefined ? (
        <p className="my__loading">불러오는 중…</p>
      ) : tab === 'routine' ? (
        <RoutineTab mine={mine} />
      ) : (
        <ActivityTab all={all} mine={mine} />
      )}

      {infoOpen && <PointInfoSheet onClose={() => setInfoOpen(false)} />}
      <GNB active="my" />
    </div>
  )
}

export function PointInfoSheet({ onClose }: { onClose: () => void }) {
  return (
    <BottomSheet onClose={onClose}>
      <div className="point-sheet">
        <p className="point-sheet__title">나다움은 이렇게 모아요</p>
        <ul>
          <li>
            <span>{PROGRAM_NAME} 인증 1회</span>
            <b>+10N</b>
          </li>
          <li>
            <span>댓글 1개</span>
            <b>+1N</b>
          </li>
        </ul>
        <p className="point-sheet__desc">70N을 모으면 문화상품권 5천원으로 교환할 수 있어요.</p>
        <div className="point-sheet__cta">
          <button className="cta" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </BottomSheet>
  )
}

function RoutineTab({ mine }: { mine: Post[] }) {
  const nav = useNavigate()
  const now = new Date()
  const [ym, setYm] = useState({ y: now.getFullYear(), m: now.getMonth() })
  const byDay = useMemo(() => postsByDay(mine), [mine])
  const isThisMonth = ym.y === now.getFullYear() && ym.m === now.getMonth()
  const todayKey = dayKey(Date.now())
  const empty = mine.length === 0

  const first = new Date(ym.y, ym.m, 1).getDay()
  const days = new Date(ym.y, ym.m + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  while (cells.length % 7) cells.push(null)

  const move = (d: number) =>
    setYm(({ y, m }) => {
      const t = new Date(y, m + d, 1)
      return { y: t.getFullYear(), m: t.getMonth() }
    })

  return (
    <div className="routine-tab">
      <div className="my__stats">
        <div className="my__stat">
          <span>총 인증</span>
          <b>{byDay.size}일</b>
        </div>
        <div className="my__stat">
          <span className="my__stat-2line">이번 루틴 연속 인증</span>
          <b className="my__streak">
            <img src={flame} alt="" width={16} height={16} />
            {currentStreak(mine)}일
          </b>
        </div>
      </div>

      <div className="cal">
        <div className="cal__head">
          <div className="cal__month">
            <button aria-label="이전 달" onClick={() => move(-1)} disabled={empty}>
              <img src={calPrev} alt="" width={16} height={16} style={{ transform: 'scaleX(-1)' }} />
            </button>
            <span>
              {ym.y}년 {ym.m + 1}월
            </span>
            <button aria-label="다음 달" onClick={() => move(1)} disabled={isThisMonth}>
              <img src={isThisMonth ? calNext : calPrev} alt="" width={16} height={16} />
            </button>
          </div>
          <button className="cal__today" onClick={() => setYm({ y: now.getFullYear(), m: now.getMonth() })}>
            오늘
          </button>
        </div>
        <div className="cal__week">
          {WEEK.map((w) => (
            <span key={w}>{w}</span>
          ))}
        </div>
        <div className="cal__grid">
          {cells.map((d, i) => {
            if (d == null) return <span key={i} className="cal__cell cal__cell--blank" />
            const key = `${ym.y}-${String(ym.m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
            const post = byDay.get(key)
            if (post)
              return (
                <button key={i} className="cal__cell cal__cell--done" onClick={() => nav(`/post/${post.id}`)}>
                  <img className="cal__img" src={post.image} alt="" />
                  <span className="cal__n">{d}</span>
                  <img className="cal__flame" src={flame} alt="" />
                </button>
              )
            if (key === todayKey && !empty)
              return (
                <button key={i} className="cal__cell cal__cell--today" aria-label="오늘 인증하기" onClick={() => nav('/write')}>
                  <img src={plusIcon} alt="" width={20} height={20} />
                </button>
              )
            return (
              <span key={i} className="cal__cell">
                <span className="cal__n">{d}</span>
              </span>
            )
          })}
        </div>
        {empty && (
          <div className="cal__empty">
            <p>
              인증 기록이 없어요.
              <br />
              한끗루틴을 둘러보고 인증을 시작해보세요.
            </p>
            <button onClick={() => nav('/home')}>홈으로 이동</button>
          </div>
        )}
      </div>
    </div>
  )
}

function ActivityTab({ all, mine }: { all: Post[]; mine: Post[] }) {
  const nav = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')
  const liked = all.filter((p) => p.myReaction != null)
  const list =
    filter === 'posts' ? mine : filter === 'liked' ? liked : filter === 'comments' ? [] : all.filter((p) => mine.includes(p) || p.myReaction != null)

  return (
    <div className="activity">
      <div className="chips">
        {FILTERS.map((f) => (
          <button key={f.key} className={`chip ${filter === f.key ? 'chip--on' : ''}`} onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="activity__empty">{filter === 'comments' ? '댓글을 단 글이 없어요' : filter === 'liked' ? '공감한 글이 없어요' : '아직 작성한 글이 없어요'}</p>
      ) : (
        <div className="activity__grid">
          {list.map((p) => (
            <button key={p.id} className="act-card" onClick={() => nav(`/post/${p.id}`)}>
              <img className="act-card__img" src={p.image} alt="" />
              <div className="act-card__info">
                <span className="act-card__program">{PROGRAM_NAME}</span>
                <span className="act-card__title">{p.title}</span>
                <span className="act-card__meta">
                  <span>
                    <img src={heart} alt="" width={14} height={14} />
                    {p.reactions.reduce((a, b) => a + b, 0)}
                  </span>
                  <span>
                    <img src={messageMore} alt="" width={14} height={14} />0
                  </span>
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
