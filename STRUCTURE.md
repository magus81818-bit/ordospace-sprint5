# ORDOSPACE Structured Source

이 저장소는 처음에는 단일 `index.html`로 배포했지만, 이후 코드를 확인하고 유지보수하기 쉽도록 구조화한 작업본이다.

기능 목표는 그대로다. 랜딩 메시지, CTA, 로그인 흐름은 바꾸지 않고 코드 위치만 나눈다.

## 현재 분리 상태

- `index.html`
  - 현재 실행 진입점.
  - 큰 DOM 구조와 CDN 로드는 유지하되, CSS와 JS는 외부 파일로 분리했다.

- `app/styles/app.css`
  - 원래 `index.html` 안에 있던 4개 `<style>` 블록을 합친 파일.
  - 화면 색, 간격, 반응형, 컴포넌트 외형은 여기서 다룬다.

- `app/config/tailwind.config.js`
  - Tailwind 디자인 토큰 설정.
  - 색상, 폰트, 그림자 같은 디자인 시스템 기준을 다룬다.

- `app/main.js`
  - 원래 `index.html` 하단에 있던 앱 동작 코드.
  - hash 라우터는 `app/router/hash-router.js`로 1차 분리했다.
  - 역할/세션 서비스는 `app/services/session.service.js`로 1차 분리했다.
  - 방 데이터 조회/집계 helper는 `app/repos/room.repo.js`로 1차 분리했다.
  - 방 대시보드 위젯 렌더링은 `app/screens/room-dashboard.screen.js`로 1차 분리했다.
  - room 계열 반복 UI helper는 `app/ui/room.ui.js`로 1차 분리했다.
  - 아직 auth form UI, client/admin/worker 화면 렌더링, 일부 반복 UI 조립이 섞여 있다.
  - 다음 단계에서 이 파일을 `screens/`, `ui/`로 더 나누면 된다.

- `app/router/hash-router.js`
  - `#landing`, `#auth`, `#dashboard`, `#inquiry` 같은 hash 주소를 읽고 보여줄 화면을 결정한다.
  - 권한 없는 화면 접근을 403 화면으로 보내고, 사이드바/드로어/모바일 탭의 active 상태를 맞춘다.

- `app/services/session.service.js`
  - 현재 역할을 `localStorage`에 저장하고 `window.ORDO_ROLE`로 노출한다.
  - 로그인 후 역할별 홈 화면으로 보내는 규칙과 mock 세션 생성을 담당한다.

- `app/repos/room.repo.js`
  - `ORDO_ROOM_DATA`를 읽어 프로젝트/대기 조치/리포트 조회 값을 계산한다.
  - dashboard, project, approvals 화면에서 필요한 집계 값을 한 곳에서 만든다.
  - 지금은 mock 데이터를 읽지만, 나중에 서버 API가 생기면 이 레이어를 먼저 교체한다.

- `app/screens/room-dashboard.screen.js`
  - 대시보드 허브의 긴급 조치, 활동 피드, 주간 리포트, 추천 카드, 방 context 표시를 렌더링한다.
  - 데이터 조회는 repo helper를 사용하고, 이 파일은 화면에 그리는 일만 담당한다.

- `app/ui/room.ui.js`
  - room 계열 화면에서 반복되는 escape, 배지, KPI 카드, 탭, 헤더, cross-link, wrapper helper를 담당한다.
  - 여러 화면이 같은 작은 UI 조각을 재사용하도록 만드는 1차 분리다.

## 다음 구조화 순서

1. 완료: `app/main.js`에서 설정값을 `app/config/`로 이동했다.
2. 완료: 임시 데이터 배열을 `app/data/`로 이동했다.
3. 완료: hash 화면 전환 로직을 `app/router/`로 이동했다.
4. 완료: 역할 저장/전환과 mock 로그인 세션 생성을 `app/services/`로 이동했다.
5. 완료: 방 데이터 조회/집계 helper를 `app/repos/`로 이동했다.
6. 진행 중: 화면별 렌더 함수를 `app/screens/`로 이동한다. 현재 방 대시보드 위젯 렌더링을 먼저 이동했다.
7. 진행 중: 반복 UI 조각을 `app/ui/`로 이동한다. 현재 room 계열 반복 helper를 먼저 이동했다.

## 비유

현재 작업은 큰 창고 하나에 섞여 있던 물건을 방별 선반으로 옮기는 1차 정리다.

- `index.html`: 건물 출입문과 큰 방 배치도
- `styles/`: 인테리어와 마감재
- `config/`: 운영 규칙표
- `main.js`: 아직 정리 중인 중앙 작업실
- `router/`: 안내 표지판
- `services/`: 업무 담당 직원
- `repos/`: 창고와 장부
- `screens/`: 실제 방
- `ui/`: 레고 블록
- `qa/`: 점검표

## 안전 원칙

- 첫 배포 기준선은 Git 태그 `sprint5-submission-v1`에 남아 있다.
- 큰 기능 변경 전에 `/`, `/#auth`, `/#inquiry`를 먼저 확인한다.
- 역할별 화면을 건드린 뒤에는 client/admin/worker 진입을 각각 확인한다.
