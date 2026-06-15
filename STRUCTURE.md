# ORDOSPACE 구조화된 소스

이 프로젝트는 하나의 `index.html`로 배포 가능한 형태에서 시작했습니다. 현재 작업은 같은 랜딩 페이지와 CTA 동작을 유지하면서, 이후 대시보드 업데이트를 안전하게 관리할 수 있도록 코드 소유 영역을 나누는 것입니다.

## 현재 분리 현황

- `index.html`
  - 런타임 진입점과 페이지 마크업입니다.
  - `app/` 아래의 로컬 CSS와 JavaScript 파일을 불러옵니다.

- `app/config/`
  - 역할, 메뉴, 경로 라벨, 역할 라벨, CTA 라벨, Tailwind 토큰 같은 앱 전역 상수를 둡니다.

- `app/data/`
  - 정적 프로토타입에서 쓰는 로컬 목업/샘플 데이터를 둡니다.
  - `room.data.js`: 룸 대시보드 기준 데이터를 둡니다.
  - `workspace.data.js`: 리포트, 문서, 관리자/작업자, ModuleCard 샘플 데이터를 둡니다.

- `app/repos/`
  - 목업 데이터 조회와 집계 보조 함수를 둡니다.
  - 나중에 API나 데이터베이스 호출로 교체할 지점입니다.

- `app/services/`
  - 특정 시각 컴포넌트에 묶이지 않는 업무 흐름 helper를 둡니다.
  - 현재 서비스는 활성 역할, 역할 전환, 가짜 로그인 세션 생성, 역할별 홈 이동을 담당합니다.

- `app/screens/`
  - 사용자가 실제로 보는 페이지나 화면 단위 동작을 둡니다.
  - `auth.screen.js`: 로그인, 비밀번호 찾기, 비밀번호 재설정, 소셜 로그인 mock 진입, 인증 화면 전환을 담당합니다.
  - `client-workspace.screen.js`: 클라이언트 대시보드, 프로젝트 타임라인/상세 모달, 승인 검토 렌더링을 담당합니다.
  - `report-center.screen.js`: 리포트 센터 상세 렌더링과 승인/반려 시트를 담당합니다.
  - `documents.screen.js`: 변경/이슈, 문서/산출물, 프로필 탭 흐름을 담당합니다.
  - `admin-workspace.screen.js`: 관리자 접수/승인감독/프로젝트/파트너/감사/ModuleCard 화면을 담당합니다.
  - `worker-workspace.screen.js`: 작업자 태스크/제출함/ModuleCard 화면을 담당합니다.
  - `room-dashboard.screen.js`: 대시보드 허브 위젯과 대시보드 문맥 라벨을 담당합니다.

- `app/ui/`
  - 룸 배지, 지표 카드, 탭, 헤더, 래퍼, 교차 링크, escape 보조 함수처럼 재사용 가능한 화면 조립 부품을 둡니다.

- `app/styles/`
  - 기존 단일 HTML에서 분리한 CSS를 둡니다.

- `app/main.js`
  - 아직 남아 있는 임시 혼합 레이어입니다.
  - 이미 분리된 영역: config, room/workspace data, router, session service, room repo helper, room dashboard widget, room UI helper, auth workflow, workspace screen renderers.
  - 아직 남은 영역: 전역 셸 UI 연결, 공통 workspace UI helper, 일부 일회성 UI handler, QA 보조 코드.

## 분리 순서

1. 완료: 앱 설정을 `app/config/`로 이동.
2. 완료: 목업 데이터를 `app/data/`로 이동.
3. 완료: hash 라우팅을 `app/router/`로 이동.
4. 완료: 역할/세션 흐름을 `app/services/`로 이동.
5. 완료: 룸 조회/지표 보조 함수를 `app/repos/`로 이동.
6. 완료: 대시보드 허브 렌더링을 `app/screens/room-dashboard.screen.js`로 이동.
7. 완료: 반복되는 룸 UI builder를 `app/ui/room.ui.js`로 이동.
8. 완료: 인증 화면/폼 흐름을 `app/screens/auth.screen.js`로 이동.
9. 완료: 클라이언트 대시보드/프로젝트/승인 렌더링을 `app/screens/client-workspace.screen.js`로 이동.
10. 완료: 리포트/문서/관리자/작업자 렌더링을 업무별 screen 파일로 이동.

현재 구조화 라운드는 제출용 랜딩 동작을 유지하면서 `main.js`의 실제 코드 덩어리를 줄이는 작업입니다. 다음 분리 후보는 공통 셸/UI helper입니다.

## 안전 규칙

이 리팩터링은 코드 정리 작업입니다. 사용자가 명시적으로 요청하지 않는 한 랜딩 문구, CTA, 로그인 동작은 바꾸지 않습니다.
