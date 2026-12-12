import { ROUTINE_NAME } from '../config'
import { useState } from 'react'
import { useLoad } from '../lib/useLoad'
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Toast } from '../components/common'
import { notReady } from '../components/NotReady'
import { detailDate, fetchPost, getUser, logEvent, setReaction } from '../store'
import chevronLeft from '../assets/write/chevron-left.svg'
import ellipsis from '../assets/post/ellipsis-vertical.svg'
import avatarDefault from '../assets/post/avatar-default.svg'
import heart from '../assets/feed/heart.svg'
import emoji1 from '../assets/feed/emoji1.png'
import emojiSheet from '../assets/feed/emoji-sheet.png'
import emojiSad from '../assets/post/emoji-sad.svg'
import './PostDetail.css'

const REACTIONS: { label: string; box: React.CSSProperties; img: string; crop?: React.CSSProperties }[] = [
  { label: '멋져요', img: emoji1, box: { width: 54, height: 48, left: 'calc(50% - 6px)', top: 'calc(50% + 6px)' } },
  { label: '축하해요', img: emojiSheet, box: { width: 53.94, height: 45, left: 'calc(50% + 0.75px)', top: 'calc(50% + 4.5px)' }, crop: { height: '200%', left: '-3.59%', top: 0, width: '188.72%' } },
  { label: '좋아요', img: emojiSheet, box: { width: 61.65, height: 55.5, left: 'calc(50% + 2.25px)', top: 'calc(50% + 6.75px)' }, crop: { height: '189.88%', left: '0.18%', top: '-89.88%', width: '193.34%' } },
  { label: '놀라워요', img: emojiSheet, box: { width: 46.33, height: 48, left: 'calc(50% + 2.25px)', top: 'calc(50% + 4.5px)' }, crop: { height: '200%', left: '-123.99%', top: 0, width: '234.39%' } },
  { label: '슬퍼요', img: emojiSad, box: {} },
]

// Figma 3471:51480 — 인증 완료 후 게시글 상세 + 토스트
export default function PostDetail() {
  const { id = '' } = useParams()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const user = getUser()!
  const { data: post, error, setData: setPost } = useLoad(() => fetchPost(id), [id])
  const [saving, setSaving] = useState(false)

  if (post === null || error) return <Navigate to="/feed" replace />
  if (post === undefined) return <div className="detail screen detail--loading">불러오는 중…</div>
  const [date, time] = detailDate(post.createdAt)
  const mine = post.myReaction

  const react = async (i: number) => {
    if (saving) return
    const prev = post
    const reactions = [...post.reactions]
    if (mine !== null) reactions[mine] = Math.max(0, reactions[mine] - 1)
    const next = mine === i ? null : i
    if (next !== null) reactions[next] += 1
    setPost({ ...post, reactions, myReaction: next })
    setSaving(true)
    try {
      await setReaction(post.id, next)
      logEvent('reaction', { post_id: post.id, kind: next })
    } catch {
      setPost(prev)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="detail screen">
      {params.get('done') && (
        <Toast>
          인증 완료! <b>+10N</b> 모았어요
        </Toast>
      )}
      <header className="topbar">
        <button className="topbar__icon" aria-label="뒤로" onClick={() => nav(-1)}>
          <img src={chevronLeft} alt="" width={24} height={24} />
        </button>
        <button className="topbar__icon" aria-label="더보기" onClick={() => notReady('post_more')}>
          <img src={ellipsis} alt="" width={24} height={24} />
        </button>
      </header>

      <div className="detail__head">
        <div className="profile" style={{ width: 30, height: 30 }}>
          <img src={avatarDefault} alt="" className="detail__avatar" />
        </div>
        <div>
          <h1 className="detail__title">{post.title}</h1>
          <p className="detail__meta">
            <span>{date}</span>
            <span>{time}</span>
            <span>조회 1</span>
          </p>
        </div>
      </div>
      <hr className="detail__divider" />

      <p className="detail__body">{post.body}</p>
      <div className="detail__photo">
        <img src={post.image} alt="인증 사진" />
      </div>

      <div className="detail__tags">
        <span className="badge detail__badge">한끗루틴</span>
        <span className="badge detail__badge">{ROUTINE_NAME}</span>
      </div>

      <div className="reactions">
        <div className="reactions__inner">
        <p className="reactions__title">
          <img src={heart} alt="" width={16} height={16} />
          공감하기
        </p>
        <div className="reactions__row">
          {REACTIONS.map((r, i) => (
            <button key={r.label} className={`reaction ${mine === i ? 'reaction--on' : ''}`} onClick={() => react(i)}>
              <span className="reaction__emoji">
                {i === 4 ? (
                  <img src={r.img} alt="" className="reaction__sad" />
                ) : (
                  <span className="reaction__box" style={r.box}>
                    <img src={r.img} alt="" style={r.crop ? { position: 'absolute', maxWidth: 'none', ...r.crop } : { width: '100%', height: '100%', objectFit: 'cover' }} />
                  </span>
                )}
              </span>
              <span className="reaction__label">
                {r.label}
                <span>{post.reactions[i]}</span>
              </span>
            </button>
          ))}
        </div>
        </div>
      </div>

      <div className="detail__gap" />

      <section className="comments">
        <p className="comments__count">0개의 댓글</p>
        <div className="comments__write">
          <div className="comments__me">
            <div className="profile" style={{ width: 30, height: 30 }}>
              <img src={avatarDefault} alt="" className="detail__avatar" />
            </div>
            <span>{user.name}</span>
          </div>
          <div className="replyfield">
            <textarea rows={2} readOnly onClick={() => notReady('comment')} placeholder="응원하는 댓글을 남기고 20N을 받아보세요 :)" />
            <div className="replyfield__foot">
              <button className="replyfield__btn" onClick={() => notReady('comment')}>등록</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
