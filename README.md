# ORDOSPACE 스프린트 5

ORDOSPACE 스프린트 미션 5 제출용 정적 프론트엔드입니다.

처음 배포한 버전은 하나의 `index.html` 중심 구조였지만, 현재는 같은 랜딩 문구, CTA, 로그인 흐름, 배포 URL을 유지하면서 실제 실행 코드를 책임별로 나눈 상태입니다. 프레임워크 전환은 하지 않았고 HTML, CSS, JavaScript만 사용합니다.

## 실행 진입점

- `index.html`
  - 공개 랜딩 페이지와 앱 화면의 마크업 진입점입니다.
  - CDN 의존성과 `app/` 아래 JavaScript 파일을 순서대로 불러옵니다.
- `app/styles/app.css`
  - 전체 화면 스타일입니다.
  - 이번 4라운드에서는 CSS 분리는 하지 않았습니다. CSS 분리는 추후 후보입니다.

## 코드 구조

### UI

- `app/layout/app-shell.js`
  - 사이드바, 모바일 드로어, 알림 패널, 탑바 CTA, 역할별 셸 표시/숨김, 테마 토글을 담당합니다.
- `app/ui/room.ui.js`
  - 룸 대시보드에서 반복되는 카드, 배지, 링크, 패널 UI 조립을 담당합니다.
- `app/ui/workspace.ui.js`
  - workspace 화면의 공통 배지, 카드, 바텀시트, 토스트, 테이블 row 보조 함수를 담당합니다.

### Service

- `app/main.js`
  - 현재는 앱 초기화, 남은 라우트 접착 코드, 문의/지원 폼 같은 작은 런타임 연결을 담당합니다.
  - 데이터, 화면 렌더러, 셸 동작, 공통 UI helper, QA 런타임은 분리했습니다.
- `app/services/session.service.js`
  - 역할 저장, 역할 전환, 역할별 이동, 가짜 로그인 세션 생성을 담당합니다.
- `app/router/hash-router.js`
  - `#landing`, `#auth`, `#dashboard`, `#project`, `#approvals` 같은 hash 경로 전환을 담당합니다.
- `app/screens/`
  - 실제 사용자가 보는 화면 렌더링을 업무 영역별로 담당합니다.
  - `auth.screen.js`: 로그인, 비밀번호 찾기, 회원가입 mock 진입.
  - `client-workspace.screen.js`: 클라이언트 대시보드, 프로젝트, 승인 화면.
  - `report-center.screen.js`: 리포트 센터와 승인/반려 시트.
  - `documents.screen.js`: 문서, 변경 요청, 프로필 탭.
  - `admin-workspace.screen.js`: 관리자 접수, 승인감독, 프로젝트, 파트너, 감사 화면.
  - `worker-workspace.screen.js`: 작업자 태스크, 제출함, ModuleCard 화면.
  - `room-dashboard.screen.js`: 룸 대시보드 허브 화면.

### Repo / Data

- `app/repos/room.repo.js`
  - 룸 데이터 조회, 정렬, 지표 계산을 담당합니다.
  - 나중에 API나 DB가 붙으면 이 계층을 먼저 바꾸는 구조입니다.
- `app/data/room.data.js`
  - 룸 대시보드용 샘플 데이터입니다.
- `app/data/workspace.data.js`
  - 리포트, 문서, 관리자, 작업자, ModuleCard 샘플 데이터입니다.
- `app/config/app.config.js`
  - 역할, 메뉴, 경로 별칭, CTA, Tailwind 토큰 같은 전역 설정입니다.

### QA

- `app/qa/smoke-check.js`
  - 외부 패키지 없이 Chrome 또는 Edge를 띄워 주요 라우트를 자동 점검합니다.
- `app/qa/runtime-qa.js`
  - 브라우저 안에서 실행하는 개발자용 QA helper입니다.
- `app/qa/smoke-checklist.md`
  - 수동/자동 점검 기준입니다.

## 검증 기준

구조 변경 후에는 먼저 로컬 smoke check를 실행합니다.

```powershell
node app/qa/smoke-check.js
```

배포 상태까지 확인해야 할 때는 Vercel URL을 지정합니다.

```powershell
node app/qa/smoke-check.js --url https://ordospace-sprint5.vercel.app/
```

최종 확인 기준은 다음과 같습니다.

```powershell
Get-ChildItem app -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName }
node app/qa/smoke-check.js
node app/qa/smoke-check.js --url https://ordospace-sprint5.vercel.app/
git diff --check
```

## 유지보수 원칙

- 랜딩 문구, CTA, 로그인 흐름은 명시 요청 없이는 바꾸지 않습니다.
- 새 기능은 먼저 해당 책임 영역을 고른 뒤 작은 단위로 추가합니다.
- UI 조립은 `app/ui/`, 화면 렌더링은 `app/screens/`, 데이터 조회는 `app/repos/`, 샘플 데이터는 `app/data/`에 둡니다.
- CSS 분리는 이번 범위에서 제외했습니다. 화면 변화가 많아지는 시점에 별도 라운드로 진행합니다.
