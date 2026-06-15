# app

이 폴더는 ORDOSPACE 스프린트 5 정적 프론트엔드의 실제 실행 코드를 책임별로 나눈 영역입니다.

공개 랜딩 페이지는 그대로 `index.html`에서 시작하지만, 로그인 이후 대시보드와 업무 화면은 한 파일에 계속 쌓지 않도록 `config`, `data`, `repos`, `services`, `router`, `layout`, `screens`, `ui`, `qa`로 분리했습니다.

| 폴더 | 담당 영역 | 쉽게 말하면 |
|---|---|---|
| `config/` | 역할, 메뉴, 경로, CTA, 디자인 토큰 | 운영 규칙 |
| `data/` | 정적 샘플 데이터 | 임시 저장소 |
| `repos/` | 데이터 조회, 정렬, 지표 계산 | 데이터 창구 |
| `services/` | 세션, 역할 전환, 로그인 mock | 업무 흐름 |
| `router/` | hash 경로 전환, 화면 표시 | 길 안내 |
| `layout/` | 사이드바, 드로어, 알림, 테마, 탑바 CTA | 앱 껍데기 |
| `screens/` | 사용자가 보는 화면 렌더링 | 화면 본문 |
| `ui/` | 배지, 카드, 시트, 토스트, row helper | 조립 블록 |
| `styles/` | 전체 CSS | 시각 표현 |
| `qa/` | smoke check, 개발자 QA helper | 점검 장치 |

## 현재 분리된 영역

- 라우터: `router/hash-router.js`
- 세션 서비스: `services/session.service.js`
- 룸 데이터: `data/room.data.js`
- workspace 샘플 데이터: `data/workspace.data.js`
- 룸 repo helper: `repos/room.repo.js`
- 앱 셸: `layout/app-shell.js`
- 룸 UI helper: `ui/room.ui.js`
- workspace UI helper: `ui/workspace.ui.js`
- 인증 화면: `screens/auth.screen.js`
- 클라이언트 화면: `screens/client-workspace.screen.js`
- 리포트 센터 화면: `screens/report-center.screen.js`
- 문서/변경 화면: `screens/documents.screen.js`
- 관리자 화면: `screens/admin-workspace.screen.js`
- 작업자 화면: `screens/worker-workspace.screen.js`
- 룸 대시보드 화면: `screens/room-dashboard.screen.js`
- 브라우저 내부 QA helper: `qa/runtime-qa.js`
- 자동 smoke harness: `qa/smoke-check.js`

## `main.js`의 현재 역할

`main.js`는 더 이상 전체 앱을 담는 단일 파일이 아닙니다. 현재는 앱 초기화, 남은 route 접착 코드, 문의/지원 폼, 일부 이벤트 연결을 담당하는 얇은 런타임 파일입니다.

새 기능을 넣을 때는 먼저 아래 기준으로 위치를 고릅니다.

- 새 샘플 데이터: `data/`
- 데이터 조회나 계산: `repos/`
- 로그인/역할/업무 흐름 helper: `services/`
- 새 화면 본문: `screens/`
- 반복 UI 조립 함수: `ui/`
- 셸이나 전역 레이아웃 동작: `layout/`

## 이번 범위에서 제외한 것

- React/Vite 같은 프레임워크 전환.
- `package.json` 생성.
- CSS 대분할.
- `index.html` partial 분리.

이 네 가지는 지금 과제 제출과 대시보드 확장 준비에는 필수 비용이 아니어서 보류했습니다.
