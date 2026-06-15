# ui

반복해서 쓰는 작은 화면 부품과 HTML 조립 helper를 담당한다.

현재 파일:

- `room.ui.js`
  - room 계열 화면에서 반복되는 escape, 배지, KPI 카드, 필터 탭, room 헤더, cross-link, wrapper helper를 만든다.
  - 데이터 조회는 `app/repos/`, 화면 구성은 `app/screens/` 또는 `app/main.js`에 맡긴다.
  - 기존 호출부 호환을 위해 `roomEsc`, `roomBadge`, `roomMetric` 같은 함수 이름은 전역에 유지한다.

앞으로 옮길 후보:

- 공통 상태 배지
- module card / approval card builder
- modal body helper
- timeline row helper

비유하면 레고 블록이다. 여러 화면은 이 블록들을 조합해서 만든다.
