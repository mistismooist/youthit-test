// Youth-it 서비스 워커: 리마인더 푸시 표시 + 알림 열기 기록
const SUPABASE_URL = 'https://cnymqbhyrhhfigduxwnw.supabase.co'
const SUPABASE_KEY = 'sb_publishable_6QDvWAT00KvNlLp16R55Mg_rTl-ajEx'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))

function log(name, data) {
  return fetch(`${SUPABASE_URL}/rest/v1/events`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ user_id: data.user_id || null, name, props: { push_id: data.push_id, kind: data.kind } }),
  }).catch(() => {})
}

self.addEventListener('push', (e) => {
  let data = {}
  try {
    data = e.data ? e.data.json() : {}
  } catch {
    data = { body: e.data && e.data.text() }
  }
  e.waitUntil(
    Promise.all([
      self.registration.showNotification(data.title || 'Youth-it', {
        body: data.body || '',
        icon: 'icon-192.png',
        badge: 'icon-192.png',
        tag: 'youthit-reminder',
        data,
      }),
      log('push_received', data),
    ]),
  )
})

self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const data = e.notification.data || {}
  const url = data.url || self.registration.scope
  e.waitUntil(
    Promise.all([
      log('push_open', data),
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
        const win = list.find((c) => c.url.startsWith(self.registration.scope))
        if (win) return win.navigate(url).then((c) => (c || win).focus())
        return self.clients.openWindow(url)
      }),
    ]),
  )
})
