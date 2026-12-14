-- Youth-it 사용성 테스트 분석 쿼리
-- Supabase SQL Editor에서 쿼리 하나씩 선택해 실행하세요. 시간은 모두 한국 시간(KST) 기준.
-- 테스트 시작일을 바꾸면 아래 params의 start_date만 고치면 돼요.
-- 모든 쿼리는 맨 위 users 줄의 not in (...)에 적힌 계정(관리자 등)을 빼고 계산해요.
--   중복 가입 계정을 뺄 때는 각 쿼리의 그 목록에 이름을 추가하면 돼요. 예: not in ('현나(관리자)', '최얘원')

-- ============================================================
-- 0. 공통: 테스트 기간 (모든 쿼리 위에 붙여 쓰는 CTE)
--    with params as (select date '2026-12-13' as start_date, 7 as days)
-- ============================================================


-- ============================================================
-- 1. 인증 현황
-- ============================================================

-- 1-1. 참가자 × 일차 인증표 (O = 인증, 빈칸 = 미인증)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
params as (select date '2026-12-13' as start_date, 7 as days),
p as (
  select user_id, ((created_at at time zone 'Asia/Seoul')::date - (select start_date from params) + 1) as day
  from posts
)
select u.name,
  max(case when p.day = 1 then 'O' end) d1, max(case when p.day = 2 then 'O' end) d2,
  max(case when p.day = 3 then 'O' end) d3, max(case when p.day = 4 then 'O' end) d4,
  max(case when p.day = 5 then 'O' end) d5, max(case when p.day = 6 then 'O' end) d6,
  max(case when p.day = 7 then 'O' end) d7,
  count(distinct p.day) filter (where p.day between 1 and 7) as cert_days
from users u left join p on p.user_id = u.id
group by u.id, u.name order by cert_days desc, u.name;

-- 1-2. 일차별 인증률 (그날 인증한 참가자 / 전체 참가자)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
params as (select date '2026-12-13' as start_date, 7 as days),
d as (select generate_series(1, (select days from params)) as day),
p as (select distinct user_id, ((created_at at time zone 'Asia/Seoul')::date - (select start_date from params) + 1) as day from posts)
select d.day, count(p.user_id) as certified, (select count(*) from users) as participants,
  round(100.0 * count(p.user_id) / nullif((select count(*) from users), 0), 1) as rate_pct
from d left join p on p.day = d.day group by d.day order by d.day;

-- 1-3. 완주(7일 모두 인증) 비율과 인증일수 분포
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
params as (select date '2026-12-13' as start_date, 7 as days),
c as (
  select u.id, count(distinct (p.created_at at time zone 'Asia/Seoul')::date)
    filter (where (p.created_at at time zone 'Asia/Seoul')::date between (select start_date from params) and (select start_date + days - 1 from params)) as cert_days
  from users u left join posts p on p.user_id = u.id group by u.id
)
select cert_days, count(*) as people,
  round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from c group by cert_days order by cert_days desc;

-- 1-4. 참가자별 최장 연속 인증일 (streak)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
params as (select date '2026-12-13' as start_date),
d as (select distinct user_id, (created_at at time zone 'Asia/Seoul')::date as day from posts),
g as (select user_id, day, day - (row_number() over (partition by user_id order by day))::int as grp from d)
select u.name, coalesce(max(cnt), 0) as longest_streak
from users u left join (select user_id, grp, count(*) as cnt from g group by user_id, grp) s on s.user_id = u.id
group by u.name order by longest_streak desc;

-- 1-5. 밤 11시 30분 마감 준수 (인증 시각 분포와 마감 후 인증)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select
  count(*) as posts,
  count(*) filter (where (created_at at time zone 'Asia/Seoul')::time >= time '23:30') as after_deadline,
  round(100.0 * count(*) filter (where (created_at at time zone 'Asia/Seoul')::time < time '23:30') / nullif(count(*), 0), 1) as on_time_pct
from posts;

-- 1-6. 인증 시각대 분포 (몇 시에 많이 인증하나)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select extract(hour from created_at at time zone 'Asia/Seoul')::int as hour_kst, count(*) as posts
from posts group by 1 order by 1;


-- ============================================================
-- 2. 사진: 직접 촬영 vs 앨범, 메타데이터 에러
-- ============================================================

-- 2-1. 사진 첨부 방식 비율
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select photo_source, count(*) as posts, round(100.0 * count(*) / sum(count(*)) over (), 1) as pct
from posts group by photo_source;

-- 2-2. 앨범 사진: 찍은 시각과 업로드 시각의 차이 (분)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select u.name, p.title,
  round(extract(epoch from (p.created_at - p.photo_taken_at)) / 60) as minutes_after_taken
from posts p join users u on u.id = p.user_id
where p.photo_source = 'album' order by p.created_at;

-- 2-3. 메타데이터 없는 사진(에러) 발생 수와, 같은 작성 세션에서 결국 인증까지 했는지
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
s as (
  select props->>'sid' as sid, user_id,
    count(*) filter (where name = 'album_metadata_error') as meta_errors,
    bool_or(name = 'post_created') as posted,
    (array_agg(props->>'source') filter (where name = 'post_created'))[1] as final_source
  from events where props ? 'sid' group by 1, 2
)
select count(*) filter (where meta_errors > 0) as sessions_with_error,
  sum(meta_errors) as total_errors,
  count(*) filter (where meta_errors > 0 and posted) as recovered_and_posted,
  count(*) filter (where meta_errors > 0 and posted and final_source = 'camera') as recovered_via_camera,
  count(*) filter (where meta_errors > 0 and not posted) as gave_up
from s;


-- ============================================================
-- 3. 에디터: 단계별 이탈과 작성 시간
--    한 번의 작성 = sid (에디터를 열고 완료/나가기까지)
-- ============================================================

-- 3-1. 단계별 퍼널 (몇 개의 작성 세션이 각 단계까지 갔나)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
s as (
  select props->>'sid' as sid, array_agg(distinct name) as steps
  from events where props ? 'sid' group by 1
)
select step, ord, count(*) filter (where step = any(steps)) as sessions,
  round(100.0 * count(*) filter (where step = any(steps)) / nullif(count(*), 0), 1) as pct_of_opened
from s cross join (values
  ('editor_open', 1), ('editor_title_focus', 2), ('editor_body_start', 3), ('editor_body_ok', 4),
  ('photo_sheet_open', 5), ('photo_choose', 6), ('editor_photo_ok', 7), ('editor_submit', 8), ('post_created', 9)
) as f(step, ord)
group by step, ord order by ord;

-- 3-2. 사진 단계 상세: 시트 열기 → 방법 선택 → 첨부 성공
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select
  count(*) filter (where name = 'photo_sheet_open') as sheet_open,
  count(*) filter (where name = 'photo_choose' and props->>'method' = 'camera') as chose_camera,
  count(*) filter (where name = 'photo_choose' and props->>'method' = 'album') as chose_album,
  count(*) filter (where name = 'camera_capture') as camera_captured,
  count(*) filter (where name = 'camera_error') as camera_errors,
  count(*) filter (where name = 'album_pick') as album_picked,
  count(*) filter (where name = 'album_metadata_error') as album_meta_errors,
  count(*) filter (where name = 'album_upload') as album_uploaded
from events;

-- 3-3. 작성 완료까지 걸린 시간 (초): 전체 / 참가자별 첫 인증 (이전 흐름 첫 인증 2분 43초와 비교)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
done as (
  select user_id, created_at, (props->>'elapsed_ms')::numeric / 1000 as sec,
    row_number() over (partition by user_id order by created_at) as nth
  from events where name = 'post_created'
)
select 'all' as scope, count(*) as n,
  round(percentile_cont(0.5) within group (order by sec)) as median_sec,
  round(avg(sec)) as avg_sec, round(min(sec)) as min_sec, round(max(sec)) as max_sec
from done
union all
select 'first_post', count(*), round(percentile_cont(0.5) within group (order by sec)), round(avg(sec)), round(min(sec)), round(max(sec))
from done where nth = 1;

-- 3-4. 단계별 소요 시간 중앙값 (작성 시작 후 몇 초에 도달했나)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select name, count(*) as n,
  round(percentile_cont(0.5) within group (order by (props->>'elapsed_ms')::numeric / 1000)) as median_sec
from events
where name in ('editor_title_focus', 'editor_body_start', 'editor_body_ok', 'photo_sheet_open', 'editor_photo_ok', 'editor_submit', 'post_created')
group by name order by median_sec;

-- 3-5. 이탈한 작성 세션: 마지막으로 도달한 단계
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
s as (
  select props->>'sid' as sid,
    (array_agg(name order by created_at desc))[1] as last_step,
    bool_or(name = 'post_created') as posted
  from events where props ? 'sid' group by 1
)
select last_step, count(*) as sessions from s where not posted group by last_step order by sessions desc;

-- 3-6. 인증 방법 안내를 다시 펼쳐본 횟수
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select count(*) filter (where (props->>'open')::boolean) as reopened_guide from events where name = 'method_toggle';


-- ============================================================
-- 4. 리마인더 푸시
-- ============================================================

-- 4-1. 알림 동의: 바텀시트 반응과 권한 결과, 현재 구독 기기 수
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select
  (select count(*) from events where name = 'push_prompt' and props->>'action' = 'accept') as tapped_accept,
  (select count(*) from events where name = 'push_prompt' and props->>'action' in ('later', 'dismiss')) as declined,
  (select count(*) from events where name = 'push_prompt' and props->>'action' = 'install_ok') as ios_install_guide_seen,
  (select count(*) from events where name = 'push_permission' and props->>'result' = 'granted') as granted,
  (select count(*) from events where name = 'push_permission' and props->>'result' = 'denied') as denied,
  (select count(distinct user_id) from push_subscriptions) as subscribed_people;

-- 4-2. 발송별: 수신 → 열기 → 60분 안에 인증
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
l as (
  select pl.*, u.name from push_log pl left join users u on u.id = pl.user_id where pl.status = 'sent'
)
select (l.sent_at at time zone 'Asia/Seoul')::date as day_kst, l.kind, count(*) as sent,
  count(*) filter (where exists (select 1 from events e where e.name = 'push_received' and e.props->>'push_id' = l.id::text)) as received,
  count(*) filter (where exists (select 1 from events e where e.name = 'push_open' and e.props->>'push_id' = l.id::text)) as opened,
  count(*) filter (where exists (select 1 from posts p where p.user_id = l.user_id and p.created_at between l.sent_at and l.sent_at + interval '60 minutes')) as posted_within_60m,
  count(*) filter (where exists (select 1 from posts p where p.user_id = l.user_id
    and (p.created_at at time zone 'Asia/Seoul')::date = (l.sent_at at time zone 'Asia/Seoul')::date and p.created_at > l.sent_at)) as posted_same_day
from l group by 1, 2 order by 1, 2;

-- 4-3. 푸시 받은 뒤 인증까지 걸린 시간 (분)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select u.name, pl.kind, (pl.sent_at at time zone 'Asia/Seoul') as sent_kst,
  round(extract(epoch from (min(p.created_at) - pl.sent_at)) / 60) as minutes_to_post
from push_log pl join users u on u.id = pl.user_id
join posts p on p.user_id = pl.user_id and p.created_at > pl.sent_at
  and (p.created_at at time zone 'Asia/Seoul')::date = (pl.sent_at at time zone 'Asia/Seoul')::date
where pl.status = 'sent'
group by u.name, pl.kind, pl.sent_at order by pl.sent_at;

-- 4-4. 알림을 켠 사람 vs 안 켠 사람의 인증일수 비교
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users)),
params as (select date '2026-12-13' as start_date, 7 as days),
c as (
  select u.id, exists (select 1 from push_subscriptions s where s.user_id = u.id) as push_on,
    count(distinct (p.created_at at time zone 'Asia/Seoul')::date)
      filter (where (p.created_at at time zone 'Asia/Seoul')::date between (select start_date from params) and (select start_date + days - 1 from params)) as cert_days
  from users u left join posts p on p.user_id = u.id group by u.id
)
select push_on, count(*) as people, round(avg(cert_days), 2) as avg_cert_days,
  count(*) filter (where cert_days = 7) as completed_7
from c group by push_on;


-- ============================================================
-- 5. 이용 활동
-- ============================================================

-- 5-1. 참가자별 일자별 앱 방문(화면 진입) 수
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select u.name, (e.created_at at time zone 'Asia/Seoul')::date as day_kst, count(*) as screen_views,
  count(*) filter (where e.props->>'path' = '/feed') as feed_views
from events e join users u on u.id = e.user_id
where e.name = 'screen_view' group by 1, 2 order by 1, 2;

-- 5-2. 공감 수 (참가자별 보낸 공감 / 받은 공감)
with users as (select * from public.users where name not in ('현나(관리자)')),  -- 분석에서 뺄 계정
posts as (select * from public.posts where user_id in (select id from users)),
events as (select * from public.events where user_id is null or user_id in (select id from users)),
reactions as (select * from public.reactions where user_id in (select id from users)),
push_log as (select * from public.push_log where user_id in (select id from users)),
push_subscriptions as (select * from public.push_subscriptions where user_id in (select id from users))
select u.name,
  (select count(*) from reactions r where r.user_id = u.id) as given,
  (select count(*) from reactions r join posts p on p.id = r.post_id where p.user_id = u.id) as received
from users u order by u.name;
