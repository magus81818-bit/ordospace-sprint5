# screens

사용자가 실제로 보는 큰 화면 단위와 화면별 렌더링을 담당한다.

현재 파일:

- `room-dashboard.screen.js`
  - 대시보드 허브의 긴급 조치, 활동 피드, 주간 리포트, 추천 카드, 방 context 라벨을 그린다.
  - 데이터 조회와 집계는 `app/repos/room.repo.js` helper에 맡기고, 이 파일은 화면에 표시하는 일만 맡는다.

앞으로 옮길 후보:

- `client/dashboard`
- `client/project`
- `client/approvals`
- `admin/*`
- `worker/*`

다음 라운드에서는 `app/main.js`에 남아 있는 client 화면 렌더 함수를 더 작은 screen 파일로 옮긴다.
