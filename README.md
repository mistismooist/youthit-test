# youthit-test

청소년 인증앱 **Youth-it** 사용성 테스트용 모바일 웹 프로토타입입니다.
Figma 수정안 핵심 플로우(홈 → 피드 → 인증글 작성 → 인증 완료)만 구현했고, 디자인 기준은 [DESIGN.md](./DESIGN.md)에 정리했습니다.

## 테스트 링크
GitHub Pages: https://mistismooist.github.io/youthit-test/

- 처음 열면 로그인 화면에서 "시작하기" → 이름 입력 → 홈
- 다시 열면 같은 기기·브라우저에 저장된 정보로 자동 로그인
- 참가자를 바꿀 때: 주소 끝에 `#/reset` 을 붙여 열면 저장 데이터가 지워집니다
  (예: https://mistismooist.github.io/youthit-test/#/reset)
- 카메라는 HTTPS에서만 동작하므로 Pages 링크로 테스트하세요. 브라우저 카메라 권한을 막은 경우 기기 기본 카메라로 대체됩니다.

## 개발
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
```

`main` 브랜치에 푸시하면 GitHub Actions가 빌드해 Pages로 배포합니다.

## 데이터 (Supabase)
- 스키마: `supabase/schema.sql` — users, posts, reactions, events 표와 사진 저장소(photos)
- 테스트 시작 전 초기화: `supabase/reset_test_data.sql` (Storage의 photos 폴더는 대시보드에서 비우기)
- 이벤트 기록(events): screen_view, signup, album_pick, album_upload, post_created, reaction
