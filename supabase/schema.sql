-- Youth-it 사용성 테스트 DB 스키마
-- Supabase 대시보드 → SQL Editor에 전체를 붙여넣고 Run. 여러 번 실행해도 안전합니다.

-- 1) 참가자 (로그인 = 이름만)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 20),
  created_at timestamptz not null default now()
);

-- 2) 인증글
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  body text not null,
  image_url text not null,
  photo_source text not null check (photo_source in ('camera', 'album')),
  photo_taken_at timestamptz,          -- 타임스탬프로 찍힌 시각
  created_at timestamptz not null default now()
);
create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_user_idx on public.posts (user_id);

-- 3) 공감 (게시글당 1인 1개)
create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  kind smallint not null check (kind between 0 and 4), -- 멋져요, 축하해요, 좋아요, 놀라워요, 슬퍼요
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 4) 사용성 테스트 이벤트 로그 (어드민 추이 확인용, 앱에서는 쓰기만)
create table if not exists public.events (
  id bigint generated always as identity primary key,
  user_id uuid references public.users(id) on delete set null,
  name text not null,
  props jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists events_user_time_idx on public.events (user_id, created_at);

-- 권한 (Data API로 노출)
grant usage on schema public to anon, authenticated;
grant select, insert on public.users to anon, authenticated;
grant select, insert on public.posts to anon, authenticated;
grant select, insert, update, delete on public.reactions to anon, authenticated;
grant insert on public.events to anon, authenticated;

-- RLS
alter table public.users enable row level security;
alter table public.posts enable row level security;
alter table public.reactions enable row level security;
alter table public.events enable row level security;

drop policy if exists "users read" on public.users;
drop policy if exists "users insert" on public.users;
create policy "users read" on public.users for select to anon, authenticated using (true);
create policy "users insert" on public.users for insert to anon, authenticated with check (true);

drop policy if exists "posts read" on public.posts;
drop policy if exists "posts insert" on public.posts;
create policy "posts read" on public.posts for select to anon, authenticated using (true);
create policy "posts insert" on public.posts for insert to anon, authenticated with check (true);

drop policy if exists "reactions all" on public.reactions;
create policy "reactions all" on public.reactions for all to anon, authenticated using (true) with check (true);

drop policy if exists "events insert" on public.events;
create policy "events insert" on public.events for insert to anon, authenticated with check (true);

-- 5) 인증 사진 저장소 (공개 읽기, 업로드 허용, 5MB·이미지만)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "photos upload" on storage.objects;
drop policy if exists "photos read" on storage.objects;
create policy "photos upload" on storage.objects for insert to anon, authenticated with check (bucket_id = 'photos');
create policy "photos read" on storage.objects for select to anon, authenticated using (bucket_id = 'photos');
