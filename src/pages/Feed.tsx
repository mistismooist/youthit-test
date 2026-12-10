import { useNavigate } from 'react-router-dom'
import { GNB } from '../components/common'
import { getPosts, getUser, mdPrefix, relTime, type Post } from '../store'
import search from '../assets/feed/search.svg'
import listFilter from '../assets/feed/list-filter.svg'
import checkbox from '../assets/feed/checkbox.svg'
import line841 from '../assets/feed/line841.svg'
import profile1 from '../assets/feed/profile1.jpg'
import avatarDefault from '../assets/post/avatar-default.svg'
import backimage from '../assets/feed/backimage.jpg'
import sky from '../assets/feed/sky.jpg'
import sticker from '../assets/feed/sticker01.svg'
import heart from '../assets/feed/heart.svg'
import fold from '../assets/feed/fold.svg'
import messageMore from '../assets/feed/message-circle-more.svg'
import emoji1 from '../assets/feed/emoji1.png'
import emojiSheet from '../assets/feed/emoji-sheet.png'
import penLine from '../assets/feed/pen-line.svg'
import './Feed.css'

const SAMPLE_TEXT = '오늘 하늘은 그림같았어요. 센터 가는 길에 문득 올려다봤는데 수채화처럼 구름이 몽글몽글하더라고요! 그래서 얼른 카메라 들고 찍어버렸네요 ㅎㅎ'

type CardData = {
  key: string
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
  const mine: CardData[] = getPosts().map((p: Post) => ({
    key: p.id,
    avatar: avatarDefault,
    avatarStyle: { width: 33, height: 36, left: -7, top: 1, objectFit: 'fill', transform: 'scaleX(-1)' },
    title: p.title || `${mdPrefix(p.createdAt)} ${user.name}`,
    time: relTime(p.createdAt),
    text: p.body,
    image: p.image,
    likes: 0,
    emojis: p.reactions.slice(0, 4),
    comments: [],
    commentCount: 0,
    onClick: () => nav(`/post/${p.id}`),
  }))
  const samples: CardData[] = [
    {
      key: 's1', avatar: profile1, title: '12/26 꿈정원', time: '1시간 전', text: SAMPLE_TEXT, image: null, likes: 7, emojis: [3, 2, 1, 1], commentCount: 6,
      comments: ['저도 꿈드림 센터에서 이번에 인턴 지원해서 면접 앞두고 있어서 반가워요! 어떤 인턴인지 여쭤봐도 될까요?', '하늘이 진짜 예쁘긴 하네요~'],
    },
    {
      key: 's2', avatar: avatarDefault, avatarStyle: { width: 28.45, height: 30.89, left: -4.27, top: 1.28, objectFit: 'fill', transform: 'scaleX(-1)' },
      title: '12/26 나는애벌레', time: '1시간 전', text: SAMPLE_TEXT, image: null, likes: 7, emojis: [3, 2, 1, 1], commentCount: 6,
      comments: ['두줄까지 미리보기로 보이게!!! 구름이 뭉게뭉게 있어서 하늘이 이뻐요! 일상 인증 사진 공유합니다 일상 인증 사진 공유합니다', '두줄까지 미리보기로 보이게!!! 구름이 뭉게뭉게 있어서 하늘이 이뻐요! 일상 인증 사진 공유합니다 일상 인증 사진 공유합니다'],
    },
  ]
  const n = getPosts().length

  return (
    <div className="feed screen">
      <header className="feed__head">
        <div className="feed__search-row">
          <div className="feed__search">
            <span>관심있는 키워드를 검색해보세요.</span>
            <img src={search} alt="" width={24} height={24} />
          </div>
          <button className="feed__filter" aria-label="필터">
            <img src={listFilter} alt="" width={24} height={24} />
          </button>
        </div>
        <label className="feed__check">
          <img src={checkbox} alt="" width={16} height={16} />
          <span>내가 참여중인 프로그램만 보기</span>
        </label>
      </header>

      <main className="feed__main">
        <section className="summary">
          <div className="summary__meta">
            <span className="badge">한끗루틴</span>
            <span>15일간 일상 인증하기</span>
          </div>
          <div className="summary__row" style={{ top: 49 }}>
            <p>
              인증 <b>{8 + n}번</b>
            </p>
            <span className="summary__mult">(x10N)</span>
            <span className="summary__val">+{80 + n * 10}N</span>
          </div>
          <div className="summary__row" style={{ top: 76 }}>
            <p>
              댓글 <b>3개</b>
            </p>
            <span className="summary__mult">(x1N)</span>
            <span className="summary__val">+3N</span>
          </div>
          <img className="summary__line" src={line841} alt="" />
          <span className="summary__total-label">이번 루틴에서 모은 나다움</span>
          <span className="summary__total">+{83 + n * 10}N</span>
        </section>

        <div className="feed__list">
          {[...mine, ...samples].map((c) => (
            <FeedCard key={c.key} c={c} />
          ))}
        </div>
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
          <span className="badge">15일간 일상 인증하기</span>
        </div>
        <div className="post__imageframe">
          <div className="post__back">
            <img src={c.image ? img : backimage} alt="" />
            {!c.image && <img className="post__sky" src={sky} alt="" />}
          </div>
          <div className="post__image">
            <img src={c.image ? img : backimage} alt="" />
            {!c.image && <img className="post__sky" src={sky} alt="" />}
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
