-- 리마인더 푸시를 Supabase가 정시에 실행하도록 설정
-- GitHub 예약 실행은 몇 시간씩 밀릴 수 있어서, Supabase의 pg_cron이 매일 19:00 / 22:00(KST)에
-- GitHub Actions의 'Reminder push' 워크플로를 직접 실행한다.
-- 사용법: 아래 'github_pat_여기에_토큰' 부분만 발급받은 토큰으로 바꾸고 SQL Editor에서 전체 실행.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- 1) GitHub 토큰 저장 (private 스키마라 앱에서는 읽을 수 없음)
insert into private.settings (key, value) values ('github_token', 'github_pat_여기에_토큰')
on conflict (key) do update set value = excluded.value;

-- 2) 워크플로 실행 함수
create or replace function private.dispatch_push(p_slot text) returns void
language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://api.github.com/repos/mistismooist/youthit-test/actions/workflows/push.yml/dispatches',
    headers := jsonb_build_object(
      'Authorization', 'Bearer ' || (select value from private.settings where key = 'github_token'),
      'Accept', 'application/vnd.github+json',
      'User-Agent', 'youthit-push-cron',
      'Content-Type', 'application/json'),
    body := jsonb_build_object('ref', 'main', 'inputs', jsonb_build_object('slot', p_slot))
  );
$$;

-- 3) 매일 실행 예약 (pg_cron은 UTC 기준: 10:00 UTC = 19:00 KST, 13:00 UTC = 22:00 KST)
select cron.unschedule(jobname) from cron.job where jobname in ('push-reward', 'push-deadline');
select cron.schedule('push-reward', '0 10 * * *', $$ select private.dispatch_push('reward') $$);
select cron.schedule('push-deadline', '0 13 * * *', $$ select private.dispatch_push('deadline') $$);

-- 4) 같은 날 같은 알림이 두 번 가지 않게 확인하는 함수 (발송 스크립트가 사용)
create or replace function public.push_sent_today(p_secret text, p_kind text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_secret is distinct from (select value from private.settings where key = 'push_secret') then raise exception 'forbidden'; end if;
  return exists (select 1 from public.push_log
                 where kind = p_kind and status = 'sent'
                   and (sent_at at time zone 'Asia/Seoul')::date = (now() at time zone 'Asia/Seoul')::date);
end $$;
revoke all on function public.push_sent_today from public;
grant execute on function public.push_sent_today to anon, authenticated;

-- 확인용: 예약 목록
select jobname, schedule, active from cron.job where jobname like 'push-%';
