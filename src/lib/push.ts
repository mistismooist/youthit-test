import { VAPID_PUBLIC_KEY } from '../config'
import { supabase } from './supabase'
import { getUser, logEvent } from '../store'

export const isIOS = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true
export const pushSupported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

/** 알림을 받으려면 먼저 홈 화면에 추가해야 하는 경우 (iOS 사파리 브라우저) */
export const needsInstall = () => isIOS() && !isStandalone()

export function registerSW() {
  if (!('serviceWorker' in navigator)) return
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((e) => console.warn('sw', e))
}

function keyBytes(base64: string) {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

async function save(sub: PushSubscription) {
  const user = getUser()
  if (!user) return
  const j = sub.toJSON()
  const { error } = await supabase.rpc('save_push_subscription', {
    p_user: user.id,
    p_endpoint: sub.endpoint,
    p_p256dh: j.keys?.p256dh,
    p_auth: j.keys?.auth,
    p_ua: navigator.userAgent.slice(0, 300),
    p_standalone: isStandalone(),
  })
  if (error) throw error
}

/** 버튼 클릭 안에서 호출해야 함 (iOS는 사용자 동작 없이 권한 요청 불가) */
export async function enablePush(): Promise<NotificationPermission | 'unsupported' | 'error'> {
  if (!pushSupported()) return 'unsupported'
  try {
    const perm = await Notification.requestPermission()
    logEvent('push_permission', { result: perm, standalone: isStandalone() })
    if (perm !== 'granted') return perm
    const reg = await navigator.serviceWorker.ready
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }))
    await save(sub)
    return 'granted'
  } catch (e) {
    console.error(e)
    logEvent('push_subscribe_error', { message: String((e as Error)?.message ?? e) })
    return 'error'
  }
}

/** 이미 허용한 기기는 앱을 열 때마다 구독 정보를 서버와 맞춤 */
export async function syncPush() {
  if (!pushSupported() || Notification.permission !== 'granted' || !getUser()) return
  try {
    const reg = await navigator.serviceWorker.ready
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID_PUBLIC_KEY) }))
    await save(sub)
  } catch (e) {
    console.warn('push sync', e)
  }
}

const ASKED_KEY = 'youthit.pushAsked'
export const pushAsked = () => localStorage.getItem(ASKED_KEY) === '1'
export const markPushAsked = () => localStorage.setItem(ASKED_KEY, '1')

/** 이 기기에 푸시 구독이 있는지 */
export async function pushEnabled(): Promise<boolean> {
  if (!pushSupported() || Notification.permission !== 'granted') return false
  const reg = await navigator.serviceWorker.getRegistration()
  return !!(await reg?.pushManager.getSubscription())
}

/** 알림 끄기: 기기 구독 해제. 서버의 구독 정보는 다음 발송 때 '만료'로 확인되어 자동 삭제됨 */
export async function disablePush() {
  const reg = await navigator.serviceWorker.getRegistration()
  const sub = await reg?.pushManager.getSubscription()
  await sub?.unsubscribe()
  logEvent('push_toggle', { on: false })
}
