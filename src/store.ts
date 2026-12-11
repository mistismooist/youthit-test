// Local-only persistence for the usability test (no server).
export type User = { name: string; createdAt: number }
export type Post = {
  id: string
  title: string
  body: string
  image: string // data URL (already stamped if stamp was on)
  createdAt: number
  reactions: number[] // 멋져요, 축하해요, 좋아요, 놀라워요, 슬퍼요
}

const USER_KEY = 'youthit.user'
const POSTS_KEY = 'youthit.posts'

export function getUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as User) : null
  } catch {
    return null
  }
}

export function saveUser(name: string): User {
  const user = { name: name.trim(), createdAt: Date.now() }
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

export function getPosts(): Post[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY)
    return raw ? (JSON.parse(raw) as Post[]) : []
  } catch {
    return []
  }
}

export function getPost(id: string): Post | undefined {
  return getPosts().find((p) => p.id === id)
}

export function addPost(p: Omit<Post, 'id' | 'createdAt' | 'reactions'>): Post {
  const post: Post = { ...p, id: Date.now().toString(36), createdAt: Date.now(), reactions: [0, 0, 0, 0, 0] }
  const posts = [post, ...getPosts()]
  try {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts))
  } catch {
    // storage full: keep only the newest post
    localStorage.setItem(POSTS_KEY, JSON.stringify([post]))
  }
  return post
}

export function updatePost(post: Post) {
  const posts = getPosts().map((p) => (p.id === post.id ? post : p))
  localStorage.setItem(POSTS_KEY, JSON.stringify(posts))
}

export function resetAll() {
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(POSTS_KEY)
  sessionStorage.clear()
}

/* ---------- in-progress draft (editor ↔ camera ↔ upload) ---------- */
export type Draft = { title: string; body: string; image: string | null; methodOpen: boolean }
const DRAFT_KEY = 'youthit.draft'
export const emptyDraft: Draft = { title: '', body: '', image: null, methodOpen: true }

export function getDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    return raw ? { ...emptyDraft, ...(JSON.parse(raw) as Draft) } : { ...emptyDraft }
  } catch {
    return { ...emptyDraft }
  }
}
export function saveDraft(d: Draft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d))
  } catch {
    /* ignore */
  }
}
export function clearDraft() {
  sessionStorage.removeItem(DRAFT_KEY)
}

/* picked album photo waiting on the upload screen */
const PICK_KEY = 'youthit.pick'
export function setPicked(v: { src: string; time: number | null }) {
  sessionStorage.setItem(PICK_KEY, JSON.stringify(v))
}
export function getPicked(): { src: string; time: number | null } | null {
  const raw = sessionStorage.getItem(PICK_KEY)
  return raw ? JSON.parse(raw) : null
}

/* ---------- formatting ---------- */
const DAYS = ['일', '월', '화', '수', '목', '금', '토']
const pad = (n: number) => String(n).padStart(2, '0')

export function stampLines(t: number): [string, string] {
  const d = new Date(t)
  const h = d.getHours()
  const ampm = h < 12 ? '오전' : '오후'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return [`${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일(${DAYS[d.getDay()]})`, `${ampm} ${h12}:${pad(d.getMinutes())}`]
}
export function mdPrefix(t = Date.now()) {
  const d = new Date(t)
  return `${d.getMonth() + 1}/${d.getDate()}`
}
export function editorDate(t = Date.now()) {
  const d = new Date(t)
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}(${DAYS[d.getDay()]}) ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
export function detailDate(t: number) {
  const d = new Date(t)
  return [`${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`, `${pad(d.getHours())}:${pad(d.getMinutes())}`]
}
export function relTime(t: number) {
  const m = Math.floor((Date.now() - t) / 60000)
  if (m < 1) return '방금 전'
  if (m < 60) return `${m}분 전`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}시간 전`
  return `${Math.floor(h / 24)}일 전`
}
