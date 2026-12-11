import { useNavigate } from 'react-router-dom'
import { GNB } from '../components/common'
import TmiIllust from '../components/TmiIllust'
import { getPosts } from '../store'
import bell from '../assets/home/bell.svg'
import flame from '../assets/home/flame.svg'
import day3 from '../assets/home/day3.jpg'
import day4 from '../assets/home/day4.jpg'
import day6 from '../assets/home/day6.jpg'
import progress from '../assets/home/progress.svg'
import giftBg from '../assets/home/gift-bg.jpg'
import gift from '../assets/home/gift.png'
import hankkut from '../assets/home/hankkut.svg'
import monthly from '../assets/home/monthly.svg'
import chevronRight from '../assets/home/chevron-right.svg'
import prog1 from '../assets/home/prog1.jpg'
import prog2 from '../assets/home/prog2.jpg'
import prog3 from '../assets/home/prog3.jpg'
import image42 from '../assets/home/image42.jpg'
import store from '../assets/home/store.svg'
import pushpin from '../assets/home/pushpin.svg'
import youthVoice from '../assets/home/youthvoice.png'
import kakaoTfi from '../assets/home/kakao-tfi.svg'
import './Home.css'

type Tile = { n: number; img?: string; imgStyle?: React.CSSProperties; flame?: boolean; today?: boolean }

// Figma 3471:54279 (홈)
export default function Home() {
  const nav = useNavigate()
  const myPosts = getPosts()
  const latest = myPosts[0]
  const count = 3 + myPosts.length

  const tiles: Tile[] = [
    { n: 3, img: day3, imgStyle: { width: '102.7%', height: '154.1%', left: 0, bottom: '-25.9%' }, flame: true },
    { n: 4, img: day4, imgStyle: { width: '156.4%', height: '102.7%', left: 0, top: 0 }, flame: true },
    { n: 5 },
    { n: 6, img: day6, imgStyle: { width: '102.7%', height: '154.1%', left: 0, bottom: '-25.9%' } },
    latest ? { n: 7, img: latest.image, imgStyle: { inset: 0, width: '100%', height: '100%' }, flame: true } : { n: 7, today: true },
    { n: 8 },
    { n: 9 },
  ]

  return (
    <div className="home screen">
      <header className="home__top">
        <span className="home__logo">Youth-it</span>
        <button aria-label="알림">
          <img src={bell} alt="" width={24} height={24} />
        </button>
      </header>

      <main className="home__main">
        {/* 참여 중인 루틴 카드 */}
        <section className="routine-card">
          <div className="routine-card__meta">
            <span className="badge badge--outline">한끗루틴</span>
            <span>15일간 일상 인증하기</span>
          </div>
          <p className="routine-card__title">{count}번째 인증 완료! 포기하지 말아요</p>
          <div className="routine-card__tiles">
            {tiles.map((t) => (
              <div key={t.n} className={`tile ${t.img ? 'tile--photo' : ''} ${t.today ? 'tile--today' : ''}`}>
                {t.img && <img className="tile__img" src={t.img} alt="" style={t.imgStyle} />}
                <span className="tile__n">{t.n}</span>
                {t.flame && <img className="tile__flame" src={flame} alt="" />}
              </div>
            ))}
          </div>
          <button className="btn-sm routine-card__btn" onClick={() => nav('/write')}>
            인증글 작성하기
          </button>
        </section>

        <section className="point-card">
          <span className="point-card__label">이번 루틴에서 모은 나다움</span>
          <span className="point-card__value">+{83 + myPosts.length * 10}N</span>
          <button className="point-card__btn">내역</button>
        </section>

        <section className="gift-card">
          <p className="gift-card__label">나다움 선물</p>
          <div className="gift-card__text">
            <p>
              <b>문화상품권 1만원</b>까지
            </p>
            <p>
              <b>90N</b> 남았어요
            </p>
          </div>
          <div className="gift-card__bar">
            <img className="gift-card__progress" src={progress} alt="" />
            <div className="gift-card__marker">
              <span className="gift-card__line" />
              <span className="gift-card__badge">110N</span>
            </div>
          </div>
          <div className="gift-card__thumb">
            <img className="gift-card__thumb-bg" src={giftBg} alt="" />
            <div className="gift-card__thumb-dim" />
            <img className="gift-card__thumb-gift" src={gift} alt="" />
            <span className="gift-card__thumb-badge">200N</span>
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
              <span className="program-banner__more">
                후기 보러가기 <img src={chevronRight} alt="" width={16} height={16} />
              </span>
            </div>
            <ProgramList title="현재 모집 중인 프로그램이에요" items={[[prog1, '15일간 매일 2Km 러닝하기'], [prog2, '매일 일기쓰기']]} />
            <ProgramList title="모집 완료된 프로그램이에요" items={[[prog3, '매일 하늘 찍기'], [prog1, '15일간 매일 2Km 러닝하기']]} />
          </section>

          <InfoBar icon={store} text={<>나다움 포인트로<br />선물을 교환하고 싶다면?</>} button="스토어 가기" />

          <section className="program">
            <div className="program-banner">
              <TmiIllust style={{ right: 16, top: 50 }} />
              <div className="program-banner__chips">
                <span className="chip">나다움 찾기</span>
                <span className="chip">창작비 지원</span>
              </div>
              <p className="program-banner__title">TMI 프로젝트</p>
              <span className="program-banner__more">
                후기 보러가기 <img src={chevronRight} alt="" width={16} height={16} />
              </span>
            </div>
            <ProgramItem img={image42} title="15일간 매일 2Km 러닝하기" tall />
          </section>

          <section className="program">
            <div className="program-banner">
              <img className="program-banner__illust" src={monthly} alt="" style={{ right: 27, top: 44, width: 88, height: 88 }} />
              <div className="program-banner__chips">
                <span className="chip">학교밖선배</span>
                <span className="chip">오프라인모임</span>
              </div>
              <p className="program-banner__title">월간소모임</p>
              <span className="program-banner__more">
                후기 보러가기 <img src={chevronRight} alt="" width={16} height={16} />
              </span>
            </div>
            <ProgramItem img={image42} title="15일간 매일 2Km 러닝하기" tall />
          </section>

          <InfoBar icon={pushpin} text="유스-잇이 궁금하다면?" button="공지 확인하기" />

          <footer className="home__footer">
            <div className="home__voice">
              <img src={youthVoice} alt="" />
            </div>
            <img src={kakaoTfi} alt="kakao | TECH FOR IMPACT" width={195.6} height={12} />
            <p>
              본 서비스는 카카오임팩트 재단의 지원과 테크포임팩트
              <br />
              커뮤니티의 기여로 개발되었습니다.
            </p>
          </footer>
        </div>
      </main>
      <GNB active="home" />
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

function ProgramItem({ img, title, tall }: { img: string; title: string; tall?: boolean }) {
  return (
    <div className="program-item">
      <div className="program-item__thumb">
        <img src={img} alt="" className={tall ? 'program-item__img--tall' : ''} />
      </div>
      <div className="program-item__text">
        <p className="program-item__title">{title}</p>
        <p className="program-item__date">2025.12.31까지</p>
      </div>
    </div>
  )
}

function InfoBar({ icon, text, button }: { icon: string; text: React.ReactNode; button: string }) {
  return (
    <section className="info-bar">
      <div className="info-bar__left">
        <img src={icon} alt="" width={36} height={36} />
        <p>{text}</p>
      </div>
      <button className="btn-sm btn-sm--navy">{button}</button>
    </section>
  )
}
