import { POINT_PER_POST, ROUTINE_DAYS, TEST_START_DATE } from '../config'
import type { Post } from '../store'

const DAY = 86400000
const localDay = (t: number) => {
  const d = new Date(t)
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY
}
const startDay = () => {
  if (!TEST_START_DATE) return null
  const [y, m, d] = TEST_START_DATE.split('-').map(Number)
  return Date.UTC(y, m - 1, d) / DAY
}

/** 1-based routine day for a timestamp, or null if outside the test period / before start. */
export function routineDay(t: number): number | null {
  const s = startDay()
  if (s == null) return null
  const n = localDay(t) - s + 1
  return n >= 1 && n <= ROUTINE_DAYS ? n : null
}

export type DayTile = { n: number; image?: string; done: boolean; today: boolean }

export function buildTiles(posts: Post[], now = Date.now()): DayTile[] {
  const today = routineDay(now)
  return Array.from({ length: ROUTINE_DAYS }, (_, i) => {
    const n = i + 1
    const post = posts.find((p) => routineDay(p.createdAt) === n) // posts are newest-first
    return { n, image: post?.image, done: !!post, today: today === n }
  })
}

export const certCount = (posts: Post[]) => posts.length
export const pointsFrom = (posts: Post[], comments = 0) => posts.length * POINT_PER_POST + comments

/* ---------- 마이페이지용 ---------- */
export const dayKey = (t: number) => {
  const d = new Date(t)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** 인증한 날짜(기기 시간 기준) → 그날 가장 최근 글 */
export function postsByDay(posts: Post[]) {
  const m = new Map<string, Post>()
  for (const p of posts) {
    const k = dayKey(p.createdAt)
    if (!m.has(k)) m.set(k, p) // newest-first 이므로 첫 글이 그날 최신
  }
  return m
}

/** 연속 인증일: 오늘(또는 오늘 아직 안 했다면 어제)부터 거꾸로 끊기지 않은 날 수. 테스트 시작일 이전은 세지 않음 */
export function currentStreak(posts: Post[], now = Date.now()) {
  const days = postsByDay(posts)
  const start = startDay()
  let t = now
  if (!days.has(dayKey(t))) t -= DAY
  let n = 0
  while (days.has(dayKey(t)) && (start == null || localDay(t) >= start)) {
    n++
    t -= DAY
  }
  return n
}
