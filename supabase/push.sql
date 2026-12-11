-- Youth-it 푸시 알림 표와 함수 (schema.sql 다음에 실행)
-- 비밀값(발송 키)은 별도 파일 push_secrets.sql로 넣어요.

create schema if not exists private;
revoke all on schema private from anon, authenticated;
create table if not exists private.settings (key text primary key, value text not null);

-- 참가자 기기의 푸시 구독 정보
create table if not exists public.push_subscriptions (
  endpoint text primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  p256dh text not null,
  auth text not null,
  user_agent text,
  standalone boolean,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

-- 발송 기록 (어드민·분석용)
create table if not exists public.push_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete set null,
  kind text not null,          -- reward(19시) / deadline(22시) / test
  title text,
  body text,
  routine_day int,
  status text not null,        -- sent / failed / gone
  error text,
  sent_at timestamptz not null default now()
);
alter table public.push_log enable row level security;
revoke all on public.push_log from anon, authenticated;

-- 앱: 구독 저장 (같은 기기면 갱신)
create or replace function public.save_push_subscription(p_user uuid, p_endpoint text, p_p256dh text, p_auth text, p_ua text, p_standalone boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.users where id = p_user) then raise exception 'unknown user'; end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth, user_agent, standalone)
  values (p_endpoint, p_user, p_p256dh, p_auth, p_ua, p_standalone)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
    user_agent = excluded.user_agent, standalone = excluded.standalone, updated_at = now();
end $$;
revoke all on function public.save_push_subscription from public;
grant execute on function public.save_push_subscription to anon, authenticated;

-- 발송기: 비밀값이 맞으면 구독 목록 + 오늘(한국 시간) 인증 여부 + 인증 수를 돌려줌
create or replace function public.push_targets(p_secret text)
returns table (user_id uuid, name text, endpoint text, p256dh text, auth text, posted_today boolean, post_count int, vapid_private_key text)
language plpgsql security definer set search_path = public as $$
begin
  if p_secret is distinct from (select value from private.settings where key = 'push_secret') then raise exception 'forbidden'; end if;
  return query
    select s.user_id, u.name, s.endpoint, s.p256dh, s.auth,
      exists (select 1 from public.posts p where p.user_id = s.user_id
              and (p.created_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date),
      (select count(*)::int from public.posts p where p.user_id = s.user_id),
      (select value from private.settings where key = 'vapid_private_key')
    from public.push_subscriptions s join public.users u on u.id = s.user_id;
end $$;
revoke all on function public.push_targets from public;
grant execute on function public.push_targets to anon, authenticated;

-- 발송기: 결과 기록, 만료된 구독 삭제
create or replace function public.log_push(p_secret text, p_rows jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_secret is distinct from (select value from private.settings where key = 'push_secret') then raise exception 'forbidden'; end if;
  insert into public.push_log (id, user_id, kind, title, body, routine_day, status, error)
  select coalesce((r->>'id')::uuid, gen_random_uuid()), (r->>'user_id')::uuid, r->>'kind', r->>'title', r->>'body', (r->>'routine_day')::int, r->>'status', r->>'error'
  from jsonb_array_elements(p_rows) r;
  delete from public.push_subscriptions where endpoint in
    (select r->>'endpoint' from jsonb_array_elements(p_rows) r where r->>'status' = 'gone');
end $$;
revoke all on function public.log_push from public;
grant execute on function public.log_push to anon, authenticated;
