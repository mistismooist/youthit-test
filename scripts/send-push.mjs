// 리마인더 푸시 발송 (GitHub Actions에서 실행)
// 사용: node scripts/send-push.mjs <reward|deadline|test>
// 환경변수: PUSH_SECRET (GitHub Secrets)
import fs from 'node:fs'
import crypto from 'node:crypto'
import * as webpush from 'web-push'

const slot = process.argv[2] || 'reward'
const cfg = fs.readFileSync(new URL('../src/config.ts', import.meta.url), 'utf8')
const read = (k) => {
  const m = cfg.match(new RegExp(`export const ${k}(?::[^=]+)? = (.+)`))
  if (!m) throw new Error('config missing ' + k)
  return eval(m[1].replace(/\s+\/\/.*$/, '').trim())
}
const URL_ = read('SUPABASE_URL'), KEY = read('SUPABASE_KEY'), VAPID_PUBLIC = read('VAPID_PUBLIC_KEY')
const START = read('TEST_START_DATE'), DAYS = read('ROUTINE_DAYS'), ROUTINE = read('ROUTINE_NAME')
const GIFT = read('GIFT_NAME'), COST = read('GIFT_COST'), PER = read('POINT_PER_POST')
const APP_URL = 'https://mistismooist.github.io/youthit-test/'
const SECRET = process.env.PUSH_SECRET
if (!SECRET) throw new Error('PUSH_SECRET not set')

// 오늘이 테스트 몇 일차인지 (한국 시간)
const kstToday = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10)
const day = START ? Math.round((Date.parse(kstToday) - Date.parse(START)) / 86400e3) + 1 : null
const inPeriod = day != null && day >= 1 && day <= DAYS
console.log(`slot=${slot} today(KST)=${kstToday} day=${day} inPeriod=${inPeriod}`)
if (slot !== 'test' && !inPeriod) {
  console.log('테스트 기간이 아니라 발송하지 않아요.')
  process.exit(0)
}

// 예약 실행이 늦게 시작되면(GitHub 예약 실행은 몇 시간씩 밀리기도 함) 엉뚱한 시간에 알림이 가지 않게 건너뛴다.
// reward는 19:00, deadline은 22:00 (KST) 기준으로 -10분 ~ +40분 안에서만 보낸다.
const SLOT_MIN = { reward: 19 * 60, deadline: 22 * 60 }
if (slot in SLOT_MIN) {
  const now = new Date(Date.now() + 9 * 3600e3)
  const diff = now.getUTCHours() * 60 + now.getUTCMinutes() - SLOT_MIN[slot]
  if (diff < -10 || diff > 40) {
    console.log(`발송 시간대를 벗어나 건너뛰어요. (예정 시각과 ${diff}분 차이)`)
    process.exit(0)
  }
}

const rpc = async (fn, body) => {
  const r = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const t = await r.text()
  if (!r.ok) throw new Error(`${fn} ${r.status} ${t}`)
  return t ? JSON.parse(t) : null
}

function message(t) {
  if (slot === 'test') return { title: ROUTINE, body: '알림 테스트예요. 이 알림이 보이면 설정 완료!' }
  if (slot === 'deadline') return { title: ROUTINE, body: '오늘 인증 마감까지 1시간 30분 남았어요' }
  if (day === DAYS) return { title: ROUTINE, body: '오늘이 마지막 날이에요' }
  const remain = COST - (t.post_count * PER + PER)
  return { title: ROUTINE, body: remain <= 0 ? `+${PER}N 받으면 ${GIFT} 달성!` : `+${PER}N 받고 ${GIFT.replace(/ .*/, '')}까지 ${remain}N!` }
}

// 2시간 안에 같은 알림을 이미 보냈으면 다시 보내지 않는다 (Supabase 예약과 GitHub 예약이 둘 다 실행될 때 대비)
if (slot !== 'test') {
  const sent = await rpc('push_sent_today', { p_secret: SECRET, p_kind: slot }).catch((e) => {
    console.log('중복 확인 함수 없음, 계속 진행:', e.message.slice(0, 80))
    return false
  })
  if (sent) {
    console.log('방금 보낸 알림이라 건너뛰어요.')
    process.exit(0)
  }
}

const targets = await rpc('push_targets', { p_secret: SECRET })
if (!targets.length) {
  console.log('구독자가 없어요.')
  process.exit(0)
}
webpush.setVapidDetails(APP_URL.replace(/\/$/, ''), VAPID_PUBLIC, targets[0].vapid_private_key)

const rows = []
for (const t of targets) {
  if (slot !== 'test' && t.posted_today) continue // 그날 인증한 사람은 제외
  const id = crypto.randomUUID()
  const msg = message(t)
  const payload = JSON.stringify({ ...msg, url: `${APP_URL}#/home?push=${id}`, push_id: id, user_id: t.user_id, kind: slot })
  const row = { id, user_id: t.user_id, endpoint: t.endpoint, kind: slot, title: msg.title, body: msg.body, routine_day: day, status: 'sent' }
  try {
    await webpush.sendNotification({ endpoint: t.endpoint, keys: { p256dh: t.p256dh, auth: t.auth } }, payload, { TTL: 3600, urgency: 'high' })
  } catch (e) {
    row.status = e.statusCode === 404 || e.statusCode === 410 ? 'gone' : 'failed'
    row.error = `${e.statusCode ?? ''} ${e.body ?? e.message}`.slice(0, 300)
  }
  console.log(`${t.name}: ${row.status} ${row.error ?? ''} — ${msg.body}`)
  rows.push(row)
}
if (rows.length) await rpc('log_push', { p_secret: SECRET, p_rows: rows })
console.log(`보냄 ${rows.filter((r) => r.status === 'sent').length} / 대상 ${rows.length} / 구독 ${targets.length}`)
