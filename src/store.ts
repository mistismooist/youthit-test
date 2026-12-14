import { supabase } from './lib/supabase'

/* ---------- types ---------- */
export type User = { id: string; name: string; createdAt: number }
export type Post = {
  id: string
  userId: string
  userName: string
  title: string
  body: string
  image: string // public URL
  createdAt: number
  reactions: number[] // 멋져요, 축하해요, 좋아요, 놀라워요, 슬퍼요
  myReaction: number | null
}
export type PhotoSource = 'camera' | 'album'

const USER_KEY = 'youthit.user'

/* ---------- user (이름만, 기기에 id 저장 → 자동 로그인) ---------- */
export function getUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY)
    const u = raw ? (JSON.parse(raw) as User) : null
    return u && u.id ? u : null
  } catch {
    return null
  }
}

export async function createUser(name: string): Promise<User> {
  // 같은 이름의 참가자가 이미 있으면 그 기록을 이어서 씀
  // (아이폰은 홈 화면에 추가한 앱이 사파리와 저장 공간이 달라 다시 이름을 입력하게 됨)
  const found = await supabase.from('users').select('id, name, created_at').eq('name', name.trim()).order('created_at').limit(1)
  if (found.error) throw found.error
  let data = found.data?.[0]
  if (!data) {
    const ins = await supabase.from('users').insert({ name: name.trim() }).select('id, name, created_at').single()
    if (ins.error) throw ins.error
    data = ins.data
  }
  const user = { id: data.id, name: data.name, createdAt: Date.parse(data.created_at) }
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  return user
}

/** 기기에 저장된 참가자가 서버에 아직 있는지 확인 (테스트 데이터 초기화 후 대비) */
export async function verifyUser(): Promise<boolean> {
  const u = getUser()
  if (!u) return false
  const { data, error } = await supabase.from('users').select('id').eq('id', u.id).maybeSingle()
  if (error) return true // 네트워크 오류면 그대로 둠
  if (!data) {
    // 서버에서 참가자 정보가 사라졌으면(초기화 사고 등) 기기에 남은 id·이름으로 다시 등록해 기록을 이어간다.
    const row: { id: string; name: string; created_at?: string } = { id: u.id, name: u.name }
    if (u.createdAt) row.created_at = new Date(u.createdAt).toISOString()
    const ins = await supabase.from('users').insert(row)
    if (!ins.error) {
      logEvent('user_restored')
      return true
    }
    localStorage.removeItem(USER_KEY)
    return false
  }
  return true
}

export function resetAll() {
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem('youthit.posts')
  sessionStorage.clear()
}

/* ---------- posts ---------- */
type PostRow = { id: string; user_id: string; title: string; body: string; image_url: string; created_at: string; users: { name: string } | null }
const POST_COLS = 'id, user_id, title, body, image_url, created_at, users!posts_user_id_fkey(name)'

async function withReactions(rows: PostRow[]): Promise<Post[]> {
  const me = getUser()?.id
  const ids = rows.map((r) => r.id)
  const reacts: { post_id: string; user_id: string; kind: number }[] = []
  if (ids.length) {
    const { data, error } = await supabase.from('reactions').select('post_id, user_id, kind').in('post_id', ids)
    if (error) throw error
    reacts.push(...(data ?? []))
  }
  return rows.map((r) => {
    const mine = reacts.filter((x) => x.post_id === r.id)
    const counts = [0, 0, 0, 0, 0]
    mine.forEach((x) => counts[x.kind]++)
    return {
      id: r.id,
      userId: r.user_id,
      userName: r.users?.name ?? '',
      title: r.title,
      body: r.body,
      image: r.image_url,
      createdAt: Date.parse(r.created_at),
      reactions: counts,
      myReaction: mine.find((x) => x.user_id === me)?.kind ?? null,
    }
  })
}

export async function fetchPosts(userId?: string): Promise<Post[]> {
  let q = supabase.from('posts').select(POST_COLS).order('created_at', { ascending: false }).limit(200)
  if (userId) q = q.eq('user_id', userId)
  const { data, error } = await q
  if (error) throw error
  return withReactions((data ?? []) as unknown as PostRow[])
}

export async function fetchPost(id: string): Promise<Post | null> {
  const { data, error } = await supabase.from('posts').select(POST_COLS).eq('id', id).maybeSingle()
  if (error) throw error
  if (!data) return null
  return (await withReactions([data as unknown as PostRow]))[0]
}

export async function createPost(p: { title: string; body: string; image: string; source: PhotoSource; takenAt: number | null }): Promise<string> {
  const user = getUser()
  if (!user) throw new Error('no user')
  const id = crypto.randomUUID()
  const blob = await (await fetch(p.image)).blob()
  const path = `${user.id}/${id}.jpg`
  const up = await supabase.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false })
  if (up.error) throw up.error
  const image_url = supabase.storage.from('photos').getPublicUrl(path).data.publicUrl
  const { error } = await supabase.from('posts').insert({
    id,
    user_id: user.id,
    title: p.title,
    body: p.body,
    image_url,
    photo_source: p.source,
    photo_taken_at: p.takenAt ? new Date(p.takenAt).toISOString() : null,
  })
  if (error) throw error
  return id
}

export async function setReaction(postId: string, kind: number | null) {
  const user = getUser()
  if (!user) return
  if (kind === null) {
    const { error } = await supabase.from('reactions').delete().match({ post_id: postId, user_id: user.id })
    if (error) throw error
  } else {
    const { error } = await supabase.from('reactions').upsert({ post_id: postId, user_id: user.id, kind })
    if (error) throw error
  }
}

/* ---------- usability-test event log (fire and forget) ---------- */
export function logEvent(name: string, props: Record<string, unknown> = {}) {
  const user = getUser()
  supabase
    .from('events')
    .insert({ user_id: user?.id ?? null, name, props })
    .then(({ error }) => error && console.warn('event log failed', error.message))
}

/** 에디터 단계 기록: 세션 id와 작성 시작 후 경과 시간(ms)을 붙여 남김. once=true면 세션당 1회. */
export function logEditor(name: string, props: Record<string, unknown> = {}, once = false) {
  const d = getDraft()
  if (!d.sid) return
  if (once) {
    if (d.once.includes(name)) return
    saveDraft({ ...d, once: [...d.once, name] })
  }
  logEvent(name, { sid: d.sid, elapsed_ms: d.startedAt ? Date.now() - d.startedAt : null, ...props })
}

/* ---------- in-progress draft (editor ↔ camera ↔ upload) ---------- */
export type Draft = {
  title: string
  body: string
  image: string | null
  methodOpen: boolean
  source: PhotoSource | null
  takenAt: number | null
  sid: string | null // 에디터 세션 id (작성 시작 ~ 완료/이탈)
  startedAt: number | null
  once: string[] // 세션당 1회만 기록한 이벤트
}
const DRAFT_KEY = 'youthit.draft'
export const emptyDraft: Draft = { title: '', body: '', image: null, methodOpen: true, source: null, takenAt: null, sid: null, startedAt: null, once: [] }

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
