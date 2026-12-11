// 테스트 운영 설정 — 이 파일만 고치면 됩니다.
export const ROUTINE_NAME = '일주일 간 매일 묵상하기'
export const PROGRAM_NAME = '한끗루틴'
export const ROUTINE_DAYS = 7

/**
 * 테스트 시작일 (YYYY-MM-DD, 한국 시간). 이 날이 1일차.
 * null이면 시작 전: 캘린더에 오늘 표시가 없고 1~7칸이 모두 비어 있음.
 */
export const TEST_START_DATE: string | null = '2026-12-13'

export const POINT_PER_POST = 10 // 인증 1회 = 10N
export const POINT_PER_COMMENT = 1 // 댓글 1개 = 1N

export const GIFT_NAME = '문화상품권 5천원'
export const GIFT_COST = 70 // 필요한 나다움 포인트

// Supabase (publishable key는 공개용 키라 코드에 들어가도 됩니다)
export const SUPABASE_URL = 'https://cnymqbhyrhhfigduxwnw.supabase.co'
export const SUPABASE_KEY = 'sb_publishable_6QDvWAT00KvNlLp16R55Mg_rTl-ajEx'

// 웹 푸시 공개 키 (VAPID public key, 공개용)
export const VAPID_PUBLIC_KEY = 'BGZhmwwtx_aP_IzWequ9KBs3EuPnQq1iZFOkuMfu9YRF9ikCmFw-uhv41yacj5TI_wUsvLL6pyySVmGuJeCsRxE'
