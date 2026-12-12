import { useNavigate } from 'react-router-dom'
import { GNB } from '../components/common'
import PushPrompt from '../components/PushPrompt'
import { notReady } from '../components/NotReady'
import { fetchPosts, getUser } from '../store'
import { useLoad } from '../lib/useLoad'
import { GIFT_COST, GIFT_NAME, ROUTINE_NAME } from '../config'
import { buildTiles, pointsFrom } from '../lib/routine'
import bell from '../assets/home/bell.svg'
import flame from '../assets/home/flame.svg'
import gift from '../assets/home/gift-5000.png'
import hankkut from '../assets/home/hankkut.svg'
import chevronRight from '../assets/home/chevron-right.svg'
import prog1 from '../assets/home/prog1.jpg'
import prog2 from '../assets/home/prog2.jpg'
import prog3 from '../assets/home/prog3.jpg'
import './Home.css'

// Figma 3471:54279 (홈)
export default function Home() {
  const nav = useNavigate()
  const me = getUser()!
  const { data } = useLoad(() => fetchPosts(me.id), [me.id])
  const myPosts = data ?? []
  const count = myPosts.length
  const tiles = buildTiles(myPosts)
  const points = pointsFrom(myPosts)
  const remain = Math.max(0, GIFT_COST - points)
  const ratio = Math.min(1, points / GIFT_COST)

  return (
    <div className="home screen">
      <header className="home__top">
        <span className="home__logo">Youth-it</span>
        <button aria-label="알림" onClick={() => notReady('home_bell')}>
          <img src={bell} alt="" width={24} height={24} />
        </button>
      </header>

      <main className="home__main">
        {/* 참여 중인 루틴 카드 */}
        <section className="routine-card">
          <div className="routine-card__meta">
            <span className="badge badge--outline">한끗루틴</span>
            <span>{ROUTINE_NAME}</span>
          </div>
          <p className="routine-card__title">{count > 0 ? `${count}번째 인증 완료! 포기하지 말아요` : '지금 바로 첫 인증을 시작해보세요'}</p>
          <div className="routine-card__tiles">
            {tiles.map((t) => (
              <div key={t.n} className={`tile ${t.image ? 'tile--photo' : ''} ${t.today && !t.done ? 'tile--today' : ''}`}>
                {t.image && <img className="tile__img" src={t.image} alt="" />}
                <span className="tile__n">{t.n}</span>
                {t.done && <img className="tile__flame" src={flame} alt="" />}
              </div>
            ))}
          </div>
          <button className="btn-sm routine-card__btn" onClick={() => nav('/write')}>
            인증글 작성하기
          </button>
        </section>

        <section className="point-card">
          <span className="point-card__label">이번 루틴에서 모은 나다움</span>
          <span className="point-card__value">+{points}N</span>
          <button className="point-card__btn" onClick={() => nav('/routine-points')}>내역</button>
        </section>

        <section className="gift-card">
          <p className="gift-card__label">나다움 선물</p>
          <div className="gift-card__text">
            <p>
              <b>{GIFT_NAME}</b>까지
            </p>
            {remain > 0 ? (
              <p>
                <b>{remain}N</b> 남았어요
              </p>
            ) : (
              <p>
                <b>교환 가능</b>해요
              </p>
            )}
          </div>
          <div className="gift-card__bar">
            <div className="gift-card__progress">
              <span style={{ width: `${ratio * 100}%` }} />
            </div>
            <span className="gift-card__line" style={{ left: `${ratio * 100}%` }} />
            <span className="gift-card__badge" style={{ left: `clamp(0px, calc(${ratio * 100}% - 19px), calc(100% - 40px))` }}>
              {points}N
            </span>
          </div>
          <div className="gift-card__thumb">
            <img className="gift-card__thumb-gift" src={gift} alt="" />
            <span className="gift-card__thumb-badge">{GIFT_COST}N</span>
          </div>
        </section>

        <div className="home__sections">
          {/* 한끗루틴 */}
          <section className="program">
            <h2 className="program__heading">
              한끗루틴으로 올해를
              <br />
              마무리해보세요
            </h2>
            <div className="program-banner program-banner--light">
              <img className="program-banner__illust" src={hankkut} alt="" style={{ right: 18.96, top: 20, width: 110.04, height: 123.15 }} />
              <div className="program-banner__chips">
                <span className="chip chip--square">매일 참여</span>
                <span className="chip chip--square">쉬운 루틴</span>
              </div>
              <p className="program-banner__title">한끗루틴</p>
              <span className="program-banner__more" role="button" onClick={() => notReady('program_review')}>
                후기 보러가기 <img src={chevronRight} alt="" width={16} height={16} />
              </span>
            </div>
            <ProgramList title="현재 모집 중인 프로그램이에요" items={[[prog1, '15일간 매일 2Km 러닝하기'], [prog2, '매일 일기쓰기']]} />
            <ProgramList title="모집 완료된 프로그램이에요" items={[[prog3, '매일 하늘 찍기'], [prog1, '15일간 매일 2Km 러닝하기']]} />
          </section>

        </div>
      </main>
      <GNB active="home" />
      <PushPrompt />
    </div>
  )
}

function ProgramList({ title, items }: { title: string; items: [string, string][] }) {
  return (
    <div className="program-list">
      <p className="program-list__title">{title}</p>
      {items.map(([img, t], i) => (
        <ProgramItem key={i} img={img} title={t} />
      ))}
    </div>
  )
}

function ProgramItem({ img, title }: { img: string; title: string }) {
  return (
    <div className="program-item" role="button" onClick={() => notReady('program_item')}>
      <div className="program-item__thumb">
        <img src={img} alt="" />
      </div>
      <div className="program-item__text">
        <p className="program-item__title">{title}</p>
        <p className="program-item__date">2025.12.31까지</p>
      </div>
    </div>
  )
}
