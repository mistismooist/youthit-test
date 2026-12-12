import { POINT_PER_POST, ROUTINE_NAME } from '../config'
import { pointsFrom } from '../lib/routine'
import { useNavigate } from 'react-router-dom'
import { GNB } from '../components/common'
import { notReady } from '../components/NotReady'
import { fetchPosts, getUser, mdPrefix, relTime, type Post } from '../store'
import { useLoad } from '../lib/useLoad'
import search from '../assets/feed/search.svg'
import listFilter from '../assets/feed/list-filter.svg'
import checkbox from '../assets/feed/checkbox.svg'
import line841 from '../assets/feed/line841.svg'
import avatarDefault from '../assets/post/avatar-default.svg'
import sky from '../assets/feed/sky.jpg'
import sticker from '../assets/feed/sticker01.svg'
import heart from '../assets/feed/heart.svg'
import fold from '../assets/feed/fold.svg'
import messageMore from '../assets/feed/message-circle-more.svg'
import emoji1 from '../assets/feed/emoji1.png'
import emojiSheet from '../assets/feed/emoji-sheet.png'
import penLine from '../assets/feed/pen-line.svg'
import './Feed.css'


type CardData = {
  key: string
  author: string
  avatar: string
  avatarStyle?: React.CSSProperties
  title: string
  time: string
  text: string
  image: string | null
  likes: number
  emojis: number[]
  comments: string[]
  commentCount: number
  onClick?: () => void
}

// Figma 3471:50781 (피드홈)
export default function Feed() {
  const nav = useNavigate()
  const user = getUser()!
  const { data, error, reload } = useLoad(() => fetchPosts())
  const all = data ?? []
  const myPosts = all.filter((p) => p.userId === user.id)
  const cards: CardData[] = all.map((p: Post) => ({
    key: p.id,
    avatar: avatarDefault,
    avatarStyle: { width: 33, height: 36, left: -7, top: 1, objectFit: 'fill', transform: 'scaleX(-1)' },
    title: p.title || `${mdPrefix(p.createdAt)} ${p.userName}`,
    author: p.userName,
    time: relTime(p.createdAt),
    text: p.body,
    image: p.image,
    likes: p.reactions.reduce((a, b) => a + b, 0),
    emojis: p.reactions.slice(0, 4),
    comments: [],
    commentCount: 0,
    onClick: () => nav(`/post/${p.id}`),
  }))
  const n = myPosts.length
  const points = pointsFrom(myPosts)

  return (
    <div className="feed screen">
      <header className="feed__head">
        <div className="feed__search-row">
          <div className="feed__search" role="button" onClick={() => notReady('feed_search')}>
            <span>관심있는 키워드를 검색해보세요.</span>
            <img src={search} alt="" width={24} height={24} />
          </div>
          <button className="feed__filter" aria-label="필터" onClick={() => notReady('feed_filter')}>
            <img src={listFilter} alt="" width={24} height={24} />
          </button>
        </div>
        <label className="feed__check" onClick={() => notReady('feed_my_only')}>
          <img src={checkbox} alt="" width={16} height={16} />
          <span>내가 참여중인 프로그램만 보기</span>
        </label>
      </header>

      <main className="feed__main">
        <section className="summary">
          <div className="summary__meta">
            <span className="badge">한끗루틴</span>
            <span>{ROUTINE_NAME}</span>
          </div>
          <div className="summary__row" style={{ top: 49 }}>
            <p>
              인증 <b>{n}번</b>
            </p>
            <span className="summary__mult">(x10N)</span>
            <span className="summary__val">+{n * POINT_PER_POST}N</span>
          </div>
          <div className="summary__row" style={{ top: 76 }}>
            <p>
              댓글 <b>0개</b>
            </p>
            <span className="summary__mult">(x1N)</span>
            <span className="summary__val">+0N</span>
          </div>
          <img className="summary__line" src={line841} alt="" />
          <span className="summary__total-label">이번 루틴에서 모은 나다움</span>
          <span className="summary__total">+{points}N</span>
        </section>

        {data === undefined ? (
          error ? (
            <div className="feed__empty">
              <p className="feed__empty-title">피드를 불러오지 못했어요</p>
              <button className="btn-sm feed__retry" onClick={reload}>다시 시도</button>
            </div>
          ) : (
            <div className="feed__empty"><p className="feed__empty-desc">불러오는 중…</p></div>
          )
        ) : cards.length > 0 ? (
          <div className="feed__list">
            {cards.map((c) => (
              <FeedCard key={c.key} c={c} />
            ))}
          </div>
        ) : (
          <div className="feed__empty">
            <img src={messageMore} alt="" width={32} height={32} />
            <p className="feed__empty-title">아직 인증글이 없어요</p>
            <p className="feed__empty-desc">첫 인증을 남겨보세요</p>
          </div>
        )}
      </main>

      <button className="fab" onClick={() => nav('/write')}>
        <img src={penLine} alt="" width={16} height={16} />
        <span>작성하기</span>
      </button>
      <GNB active="feed" />
    </div>
  )
}

const EMOJI_CROPS: React.CSSProperties[] = [
  {},
  { height: '200%', left: '-3.59%', top: 0, width: '188.72%' },
  { height: '200%', left: '-123.99%', top: 0, width: '234.39%' },
  { height: '189.88%', left: '0.18%', top: '-89.88%', width: '193.34%' },
]
const EMOJI_BOX = [
  { w: 36, h: 32, dx: 0, dy: 4 },
  { w: 35, h: 30, dx: 0.5, dy: 3 },
  { w: 31, h: 32, dx: 0.5, dy: 3 },
  { w: 41, h: 37, dx: 0.5, dy: 4.5 },
]

function FeedCard({ c }: { c: CardData }) {
  const img = c.image ?? sky
  return (
    <article className="post" onClick={c.onClick} style={{ cursor: c.onClick ? 'pointer' : undefined }}>
      <div className="post__head">
        <div className="profile" style={{ width: 24, height: 24 }}>
          <img src={c.avatar} alt="" style={c.avatarStyle ? { position: 'absolute', ...c.avatarStyle } : undefined} />
        </div>
        <div className="post__nick">
          <span>{c.title}</span>
          <time>{c.time}</time>
        </div>
      </div>
      <div className="post__content">
        <p className="post__text">{c.text}</p>
        <div className="post__tags">
          <span className="badge">한끗루틴</span>
          <span className="badge">{ROUTINE_NAME}</span>
        </div>
        <div className="post__imageframe">
          <div className="post__back">
            <img src={img} alt="" />
          </div>
          <div className="post__image">
            <img src={img} alt="" />
          </div>
          <img className="post__sticker" src={sticker} alt="" width={46} height={20} />
        </div>
        <div className="post__reactions">
          <span className="post__like">
            <img src={heart} alt="" width={16} height={16} />
            공감 {c.likes}
          </span>
          <div className="post__emojis">
            {c.emojis.map((n, i) => (
              <span key={i} className="post__emoji">
                <span className="emoji">
                  <span className="emoji__crop" style={{ width: EMOJI_BOX[i].w, height: EMOJI_BOX[i].h, transform: `translate(calc(-50% + ${EMOJI_BOX[i].dx}px), calc(-50% + ${EMOJI_BOX[i].dy}px))` }}>
                    {i === 0 ? <img src={emoji1} alt="" className="emoji__full" /> : <img src={emojiSheet} alt="" style={{ position: 'absolute', maxWidth: 'none', ...EMOJI_CROPS[i] }} />}
                  </span>
                </span>
                {n}
              </span>
            ))}
          </div>
        </div>
        <img className="post__fold" src={fold} alt="" width={24} height={24} />
      </div>
      <div className="post__comments">
        <span className="post__comment-count">
          <img src={messageMore} alt="" width={18} height={18} />
          {c.commentCount}개의 댓글
        </span>
        {c.comments.length > 0 && (
          <div className="post__bubbles">
            {c.comments.map((t, i) => (
              <p key={i} className="post__bubble">
                {t}
              </p>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}
