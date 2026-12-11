# Youth-it 사용성 테스트용 웹 프로토타입 — DESIGN.md

Figma 원본: `Portfolio_Private` › 페이지 **유스잇 화면 모음** (node `3471:5163`)
구현 기준 프레임: **수정안_플로우** (node `3471:50624`) + 스플래시(`3471:18778`) + 로그인02(`3471:18895`)

이 문서는 Figma의 디자인 시스템(Variables)과 플로우 프레임에서 읽은 값을 코드 기준으로 정리한 레퍼런스입니다.
코드의 토큰은 `src/styles/tokens.css`에 같은 이름으로 들어 있습니다.

---

## 1. 구현 범위

| # | 화면 | Figma 노드 | 라우트 | 비고 |
|---|------|-----------|--------|------|
| 0 | 스플래시 | 3471:18778 | `/` | 1.4초 후 자동 이동 |
| 1 | 로그인 | 3471:18895 | `/login` | 비어 있던 버튼 자리에 CTA **"시작하기"** 추가. 최초 1회 이름만 입력 |
| 2 | 홈 | 3471:54279 | `/home` | "인증글 작성하기" → 에디터 |
| 3 | 피드 | 3471:50781 | `/feed` | "작성하기" FAB → 에디터 |
| 4 | 인증글 에디터 (인증 방법 펼침) | 3471:54507 | `/write` | 진입 시 인증 방법 아코디언 펼친 상태(디폴트) |
| 5 | 에디터 (제목/본문 입력) | 3471:54614 | `/write` | 15자 이상 → 조건 칩 활성 |
| 6 | 사진 바텀시트 | 3471:50625 | `/write` (오버레이) | 직접 촬영(타임 스탬프) / 앨범에서 사진 선택 |
| 7 | 타임스탬프 카메라 | 3471:50708 | `/camera` | 브라우저 카메라 + 실시간 타임스탬프, 촬영 시 사진에 합성 |
| 8 | 사진 업로드 (앨범) | 3471:50680 | `/upload` | 타임 스탬프 추가 스위치(기본 ON) |
| 9 | 에디터 (사진 첨부, 완료 활성) | 3471:54712 | `/write` | 두 조건 충족 시 "완료" 파란색 |
| 10 | 인증 완료 (게시글 상세 + 토스트) | 3471:51480 | `/post/:id` | 토스트 "인증 완료! +10N 모았어요" |

**미구현(의도적)**: 마이 탭, 알림, 스토어, 검색/필터, 프로그램 상세, 후기, 댓글 등록 등 플로우에 없는 화면.
해당 버튼은 눌러도 아무 화면으로 이동하지 않습니다.

### 로그인 정책 (이번 테스트 전용)
- 최초 방문: 로그인 화면 → "시작하기" → 이름 입력 바텀시트 → 홈
- 재방문: 스플래시 후 `localStorage`의 사용자 정보로 자동 로그인 → 홈
- 저장 키: `youthit.user` (`{ name, createdAt }`), 작성한 인증글: `youthit.posts`
- 초기화: 주소 뒤에 `#/reset` 을 붙여 열면 저장 데이터가 지워지고 로그인 화면으로 돌아갑니다.

---

## 2. 컬러

### Primitive — Main (Key color: main/500)
| 토큰 | 값 |
|------|----|
| main/50 | `#EBF0F9` |
| main/100 | `#C4D4F3` |
| main/200 | `#98B6F1` |
| main/500 | `#0055FF` ← Key Color |
| (디자인 내 사용) main-disabled | `#B2CCFF` (비활성 "완료") |
| (디자인 내 사용) navy | `#0E2758` (카드 타이틀·보조 버튼) |
| (디자인 내 사용) card-blue | `#D2E1FF` |
| (디자인 내 사용) blue/500 | `#2B7FFF` (토스트 강조) |

### Gray scale
| 토큰 | 값 |
|------|----|
| gray/50 | `#F9FAFB` |
| gray/100 | `#F3F4F6` |
| gray/200 | `#E5E7EB` |
| gray/300 | `#D1D5DC` |
| gray/400 | `#99A1AF` |
| gray/500 | `#6A7282` |
| gray/600 | `#4A5565` |
| gray/700 | `#364153` |
| gray/800 | `#1E2939` |
| gray/900 | `#111827` |
| gray/950 | `#030712` (*black 대체) |
| white | `#FFFFFF` |
| slate/100 | `#F1F5F9` (GNB 상단 보더) |

### Semantic
| 토큰 | 값 |
|------|----|
| Background/Normal/Normal | `#FFFFFF` |
| Label/Strong | `#000000` |
| primary-foreground | `#FAFAFA` |
| Red/85 | `#CA0B4A` |
| red/500 (Warning-high) | `#FB2C36` |
| GNB 비활성 아이콘/라벨 | `#A9B0BC` / `#9CA3AF` |

---

## 3. 타이포그래피

기본 서체: **Noto Sans KR**, line-height 1.5, letter-spacing 0.
브랜드 서체: **Poppins Black**(로고 "Youth-it"), **Paperlogy 7 Bold**(카드 타이틀·로그인 슬로건).

| 토큰 | size / weight |
|------|---------------|
| Heading/2/med | 18 / 500 |
| Heading/3/bold | 16 / 700 |
| Heading/3/med | 16 / 500 |
| Body/1/bold | 16 / 700 |
| Body/1/reg | 16 / 400 |
| Body/2/bold | 14 / 700 |
| Body/2/med | 14 / 500 |
| Body/2/reg | 14 / 400 |
| Body/3/med | 13 / 500 |
| Body/3/reg | 13 / 400 |
| Label/1/med | 12 / 500 |
| Label/1/reg | 12 / 400 |
| Label/2/bold | 11 / 700 |
| Label/2/med | 11 / 500 |
| Label/2/reg | 11 / 400 |
| 홈 카드 헤드라인 | 20 / 700, tracking -0.316px |

---

## 4. 간격 · 라운드 · 그림자

- 화면 좌우 여백 **20px**, 기준 폭 375px (콘텐츠 335px)
- Spacing: `px-3`=12, `px-4`=16, `py-2`=8, `py-3`=12, `gap-3`=12, `gap-y-0.5`=2
- Radius: `rounded-md`=6, `rounded-lg`/`Corner/Small`=8, 카드 10, 메인 카드 16, 바텀시트 상단 28, `rounded-full`=9999
- Stroke: `stroke-1`=1, `stroke-2`=2, 활성 조건 칩 1.5
- Shadow
  - `shadow-xs`: 0 1px 2px `#0000001A` (버튼)
  - 카드: 0 1px 4px 2px `#0000000A`
  - GNB: 0 -2px 3px `#0000001A`
  - FAB: 0 2px 2px `#00000033`
  - 이모지 칩: 0 1px 2px `#00000040`

---

## 5. 컴포넌트

| 컴포넌트 | 스펙 |
|----------|------|
| **Top bar** | 높이 48, 좌우 20, 하단 보더 gray/200. 좌 chevron-left 24, 가운데 타이틀 Heading/3/med gray/900, 우 텍스트 버튼 Body/2/med (활성 main/500, 비활성 `#B2CCFF`) |
| **GNB** | 높이 76, 상단 보더 slate/100, 아이콘 28 + 라벨 Label/2/med, 간격 56. 활성 main/500 |
| **CTA** | 컨테이너 패딩 12/20, 버튼 높이 44, main/500, radius 8, Body/1/bold white, shadow-xs |
| **Buttons (small)** | 높이 34, 패딩 4/10, radius 8, Label/2/bold `#FAFAFA`, 배경 gray/700 또는 navy |
| **badge** | 패딩 4/6, radius 4, Label/2/med gray/400, 배경 white (+보더 gray/100) |
| **badge (category)** | 높이 26, 패딩 4, radius 6, main/50 배경, Label/1/med main/500 |
| **input_default** | gray/100 배경, radius 6, 패딩 8/12, Body/2/med, placeholder gray/400, 우측 아이콘 24 |
| **accordion (인증 방법)** | main/50 배경, main/100 보더, radius 8, 패딩 16/20, 제목 Label 12 bold gray/800, 본문 Body/3/reg 번호 목록 |
| **조건 칩** | 164×44, radius 8, 기본: white + gray/200 보더, 아이콘/텍스트/체크 gray/400 · 충족: main/500 1.5px 보더, 아이콘/텍스트/체크 main/500 |
| **Bottom Sheet/list** | 상단 radius 28, drag handle 32×4 gray/400, 항목 높이 48 (아이콘 24 + Body/2/med gray/800 + chevron 20) |
| **Switch** | 44×24, on: main/500, knob 20 `#FAFAFA` |
| **toast** | `#000000CC`, radius 8, 패딩 12/16, alert 아이콘 16 + Label/1/med white, 강조 blue/500 bold |
| **타임스탬프** | 사진 좌하단(좌 6%), 로고 마크 20×11 + "YYYY년 M월 D일(요일)" / "오전·오후 h:mm", Body/2/med white |
| **FAB 작성하기** | main/500, 패딩 14, pill, pen-line 16 + Body/2/bold white |

---

## 6. 인터랙션 메모 (Figma 주석 반영)

- 인증글 에디터: 제목 칸을 누르면 오늘 날짜(`M/D `)가 자동 입력되고, 날짜도 키패드로 직접 수정할 수 있음
- 인증 방법 드롭다운은 디폴트로 펼친 상태. 제목·본문 입력을 시작하면 접힘(Figma 54614·54712 상태), 다시 눌러 펼칠 수 있음
- 타임스탬프 카메라 구현 필수 → 브라우저 카메라(getUserMedia)로 미리보기와 타임스탬프를 보여 주고, 촬영하면 타임스탬프를 사진에 합성. 카메라를 쓸 수 없는 기기는 기본 카메라 앱으로 대체
- 앨범 사진은 사진 메타데이터(EXIF DateTimeOriginal → CreateDate)의 촬영 시각을 타임스탬프로 사용하며, 스위치로 끌 수 있음
- 메타데이터에 촬영 시각이 없으면 에러 상태: 스위치 꺼짐·비활성, gray/100 배경 radius 16 안내 박스(경고 아이콘 + red/500 Label 12 med, 설명 gray/500 12 reg), CTA 비활성
- "15자 이상 작성"은 본문 글자 수(공백 제외 아님, 전체) 15자 이상일 때 충족
- "완료"는 두 조건(15자 이상 + 사진)이 모두 충족되어야 활성화
- 완료 시 게시글 상세로 이동하며 상단에 토스트 표시(3초)

## 7. 실제 기기 대응
- Figma의 iOS 상태바(9:41)·홈 인디케이터는 실제 기기와 겹치므로 그리지 않음
- 가로 반응형: 기준 375pt(iPhone mini), 최소 320pt, 최대 470pt. 세로는 콘텐츠 길이대로
  - 홈 캘린더 7칸은 카드 폭을 나눠 쓰는 정사각형(375에서 40pt, 320에서 약 33pt, 470에서 약 53pt)
  - 나다움 선물 진행 바는 썸네일 왼쪽까지 늘어나고, 110N 표시는 같은 비율 위치
  - 프로그램 배너 일러스트는 오른쪽 기준으로 고정
  - 인증 조건 칩은 2등분, 360 미만에서는 칩 안 여백·체크 아이콘을 줄임
  - 공감 이모지 5개는 최대 314pt 폭 안에서 간격만 줄어듦
- 데스크톱에서는 가운데 470px 폭 모바일 뷰로 표시
- 하단 GNB·CTA는 safe-area inset을 반영
