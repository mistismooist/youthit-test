-- 테스트 시작 전 데이터 초기화 (참가자·인증글·공감·이벤트 기록 전부 삭제)
truncate table public.events, public.reactions, public.posts, public.users restart identity cascade;
