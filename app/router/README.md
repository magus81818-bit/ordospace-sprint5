# router

화면 이동을 담당하는 영역이다.

## 현재 파일

- `hash-router.js`: `#landing`, `#auth`, `#dashboard`, `#inquiry`처럼 URL hash를 읽고 어떤 화면을 보여줄지 결정한다.

## 담당 범위

- hash 기반 화면 전환
- route alias 정리
- 권한 없는 화면 접근 시 403 화면으로 보내는 guard
- 랜딩 페이지 내부 섹션 스크롤 이동
- 사이드바, 드로어, 모바일 탭의 active 상태 동기화

## 아직 하지 않는 일

- 로그인 여부 판단은 다음 라운드에서 `services/`로 분리한다.
- 실제 데이터 조회는 다음 단계에서 `repos/`로 분리한다.
- 화면 HTML 조립은 이후 `screens/`와 `ui/`로 분리한다.