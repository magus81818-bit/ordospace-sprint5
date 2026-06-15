# app

이 폴더는 ORDOSPACE 스프린트 5 정적 프로토타입의 구조화된 소스 영역입니다.

공개 페이지는 여전히 정적 HTML 앱으로 실행됩니다. 다만 이후 대시보드 작업 때 거대한 스크립트 하나를 계속 수정하지 않도록, 책임별로 코드를 나누고 있습니다.

| 폴더 | 담당 영역 | 쉽게 말하면 |
|---|---|---|
| `config/` | 역할, 메뉴, 경로 라벨, 카피 상수, Tailwind 토큰 | 운영 규칙 |
| `data/` | 로컬 샘플 데이터 | 임시 저장소 |
| `domain/` | Role, Project, Approval 같은 향후 도메인 개념 | 용어 사전 |
| `layout/` | 향후 셸 레이아웃 부품 | 건물 골격 |
| `repos/` | 목업 데이터 조회, 정렬, 지표 계산, 향후 API 교체 지점 | 데이터 창구 |
| `router/` | hash 경로 전환, 화면 표시 전환, 활성 내비게이션 상태 | 길 안내판 |
| `screens/` | 사용자가 보는 화면 단위 흐름 | 방 |
| `services/` | 역할/세션/로그인 이동 같은 업무 흐름 보조 함수 | 운영 로직 |
| `styles/` | CSS 표현 | 인테리어 |
| `ui/` | 배지, 카드, 탭, 래퍼 같은 재사용 시각 조각 | 조립 블록 |
| `qa/` | 수동 화면 점검 메모 | 점검표 |

## 현재 상태

이미 분리된 영역:

- 라우터: `router/hash-router.js`
- 세션 서비스: `services/session.service.js`
- 룸 데이터: `data/room.data.js`
- 워크스페이스 샘플 데이터: `data/workspace.data.js`
- 룸 repo 보조 함수: `repos/room.repo.js`
- 대시보드 화면 위젯: `screens/room-dashboard.screen.js`
- 인증 화면 흐름: `screens/auth.screen.js`
- 클라이언트 워크스페이스 화면: `screens/client-workspace.screen.js`
- 리포트 센터 화면: `screens/report-center.screen.js`
- 문서/변경 화면: `screens/documents.screen.js`
- 관리자 워크스페이스 화면: `screens/admin-workspace.screen.js`
- 작업자 워크스페이스 화면: `screens/worker-workspace.screen.js`
- 룸 UI 보조 함수: `ui/room.ui.js`

아직 `main.js`에 남아 있는 영역:

- 전역 셸 UI 연결
- 공통 workspace UI helper
- 일부 일회성 UI handler
- QA 보조 코드

현재 구조화 라운드는 `main.js`에 남은 실제 코드 덩어리를 줄이는 방향으로 진행합니다. 데이터와 화면 렌더러는 분리했고, 다음 단계는 공통 셸/UI helper 분리입니다.
