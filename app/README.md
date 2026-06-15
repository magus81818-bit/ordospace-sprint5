# app

ORDOSPACE 구조화 작업의 앱 코드 영역이다.

현재는 단계별 분리 중이라 `main.js`에 아직 많은 코드가 남아 있다. 라우터는 `router/hash-router.js`로, 역할/세션 서비스는 `services/session.service.js`로, 방 데이터 조회/집계 helper는 `repos/room.repo.js`로, 방 대시보드 위젯 렌더링은 `screens/room-dashboard.screen.js`로, room 반복 UI helper는 `ui/room.ui.js`로 먼저 옮겼고, 이후 작업의 목표는 남은 화면 렌더링과 반복 UI 조립 코드를 아래 폴더들로 더 나누는 것이다.

| 폴더 | 역할 | 비유 |
|---|---|---|
| `config/` | 메뉴, 권한, 디자인 토큰, 문구 같은 설정 | 운영표 |
| `data/` | 샘플 데이터와 초기 데이터 | 임시 장부 |
| `domain/` | Role, Project, Approval 같은 핵심 개념 | 용어 사전 |
| `layout/` | 헤더, 사이드바, 모바일 드로어 | 건물 골조 |
| `repos/` | mock 데이터 조회, 집계, 정렬 helper | 창고 직원 |
| `router/` | hash route와 화면 전환, active navigation 동기화 | 안내 표지판 |
| `screens/` | 사용자가 보는 큰 화면과 화면별 렌더링 | 방 |
| `services/` | 역할/세션, 로그인, 승인 같은 업무 규칙 | 담당 직원 |
| `styles/` | CSS와 화면 외형 | 인테리어 |
| `ui/` | 버튼, 카드, 배지, 탭, wrapper 등 반복 부품 | 레고 블록 |
| `qa/` | 배포/화면 확인 체크리스트 | 점검표 |
