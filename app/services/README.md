# services

업무 규칙을 담당한다.

## 현재 파일

- `session.service.js`
  - 현재 역할을 `localStorage`에 저장한다.
  - `window.ORDO_ROLE`을 통해 현재 역할을 읽고 바꾼다.
  - 역할을 바꾸면 해당 역할 홈으로 이동한다.
  - 로그인 프로토타입에서 이메일을 보고 `admin`, `client`, `worker` 역할을 추론한다.
  - mock 세션(`window._ordoSession`)을 만든다.

## 이후 이동 후보

- auth form submit, 비밀번호 재설정, 소셜 로그인 같은 인증 흐름
- 승인/반려/보류 같은 approval 상태 변경 규칙
- 문의 모달 제출 후 처리 규칙
- 작업자/관리자/고객이 볼 수 있는 화면 판단

비유하면 담당 직원이다. 화면은 버튼을 누를 뿐이고, 실제 판단은 service가 한다.
