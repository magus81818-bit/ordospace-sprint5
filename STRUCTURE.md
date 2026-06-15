# ORDOSPACE 구조화 노트

이 문서는 ORDOSPACE 스프린트 5 정적 웹앱의 실제 코드 소유 영역을 설명합니다.

목표는 문서만 나누는 것이 아니라, `main.js`에 몰려 있던 실제 데이터, 화면 렌더러, 셸 동작, 공통 UI helper, QA 런타임을 파일 단위로 분리해서 이후 대시보드 확장을 관리하기 쉽게 만드는 것입니다.

## 현재 파일 구조

```text
.
├─ index.html
├─ README.md
├─ STRUCTURE.md
└─ app/
   ├─ README.md
   ├─ config/
   │  └─ app.config.js
   ├─ data/
   │  ├─ room.data.js
   │  └─ workspace.data.js
   ├─ layout/
   │  └─ app-shell.js
   ├─ repos/
   │  └─ room.repo.js
   ├─ router/
   │  └─ hash-router.js
   ├─ screens/
   │  ├─ auth.screen.js
   │  ├─ client-workspace.screen.js
   │  ├─ report-center.screen.js
   │  ├─ documents.screen.js
   │  ├─ admin-workspace.screen.js
   │  ├─ worker-workspace.screen.js
   │  └─ room-dashboard.screen.js
   ├─ services/
   │  └─ session.service.js
   ├─ styles/
   │  └─ app.css
   ├─ ui/
   │  ├─ room.ui.js
   │  └─ workspace.ui.js
   ├─ qa/
   │  ├─ runtime-qa.js
   │  ├─ smoke-check.js
   │  └─ smoke-checklist.md
   └─ main.js
```

## 책임 구분

### `index.html`

- 정적 배포의 진입 파일입니다.
- 화면 마크업의 기준점과 script 연결 순서를 관리합니다.
- 이번 라운드에서는 HTML partial 분리를 하지 않았습니다.

### `app/main.js`

- 앱 초기화와 남은 접착 코드를 담당합니다.
- 현재 남은 주요 영역은 룸 route 진입, 문의/지원 폼, 일부 런타임 이벤트 연결입니다.
- 데이터, 화면 렌더링, 셸, 공통 UI helper, QA helper는 분리했습니다.

### `app/config/`

- 역할, 메뉴, CTA, 경로 alias, Tailwind 디자인 토큰을 관리합니다.
- 서비스 정책이나 IA가 바뀔 때 가장 먼저 확인할 위치입니다.

### `app/data/`

- 정적 프로토타입용 샘플 데이터를 관리합니다.
- 실제 API가 붙기 전까지는 이 파일들이 임시 데이터 저장소 역할을 합니다.

### `app/repos/`

- 데이터 조회와 지표 계산을 담당합니다.
- 나중에 서버/API/DB가 붙을 때 화면 코드를 크게 흔들지 않고 이 계층부터 교체합니다.

### `app/services/`

- 세션, 역할 전환, 로그인 mock, 역할별 이동 같은 업무 흐름 helper를 담당합니다.

### `app/router/`

- hash 기반 화면 전환과 권한 체크를 담당합니다.
- 기존 전역 함수명은 호환을 위해 유지합니다.

### `app/layout/`

- 앱 전체 셸 동작을 담당합니다.
- 사이드바, 모바일 드로어, 알림 패널, 탑바 CTA, 테마 토글, 역할별 셸 표시/숨김이 여기에 있습니다.

### `app/screens/`

- 사용자가 보는 업무 화면 렌더러입니다.
- 화면 단위로만 분리했고, 과도하게 작은 파일로 쪼개지 않았습니다.

### `app/ui/`

- 여러 화면에서 반복되는 UI 조립 함수를 담당합니다.
- 화면의 “내용”이 아니라 배지, 카드, 시트, 토스트, row 같은 재사용 조각을 둡니다.

### `app/qa/`

- 자동 smoke harness와 브라우저 내부 QA helper를 담당합니다.
- 구조 변경 후 로컬과 배포 URL을 같은 기준으로 확인합니다.

## 4라운드 결과

1. Round 1: `app/qa/smoke-check.js`로 자동 smoke harness 생성.
2. Round 2: `app/data/workspace.data.js`로 큰 샘플 데이터 분리.
3. Round 3: 업무 화면 렌더러를 `app/screens/`로 분리.
4. Round 4: 셸 동작, 공통 workspace UI, QA 런타임을 분리.

`main.js`는 기존 약 4,477줄에서 약 1,540줄 수준으로 줄었습니다.

## 추후 후보

- CSS를 `layout`, `screens`, `components` 기준으로 분리.
- `index.html`의 대형 마크업을 source partial과 생성 스크립트로 관리.
- 대시보드 기능이 실제 데이터와 연결될 때 repo/service 계층을 API 기반으로 교체.

위 후보는 별도 검증 비용이 있으므로, 이번 4라운드 범위에서는 제외했습니다.
