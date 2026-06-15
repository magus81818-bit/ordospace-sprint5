// SERVICE / SCREEN / UI LAYER - TEMPORARY MIXED FILE
// Router config moved to app/router/hash-router.js.
// Role/session helpers moved to app/services/session.service.js.
// Room data moved to app/data/room.data.js.
// Room data query helpers moved to app/repos/room.repo.js.
// Room dashboard renderers moved to app/screens/room-dashboard.screen.js.
// Auth view/form workflow moved to app/screens/auth.screen.js.
// Room repeated UI helpers moved to app/ui/room.ui.js.
// This file still owns admin/worker screen rendering, global shell UI, and QA helpers.
// Goal: keep splitting by ownership without changing behavior.
/* ============== Lucide 초기화 ============== */
/* Auth screen state machine moved to app/screens/auth.screen.js */

/* ============== [v2.5.0] 대시보드 Work Card 렌더 ============== */
/* Room dashboard screen renderers moved to app/screens/room-dashboard.screen.js */

/* Room sample data moved to app/data/room.data.js */

/* Read-only room data query helpers moved to app/repos/room.repo.js */

function normalizeRound3RoomData(){
  const priorityFallback = ['P1','P1','P3','P2','P4'];
  (ORDO_ROOM_DATA.projects || []).forEach(function(p, index){
    const code = p.priorityCode || String(p.priority || '').match(/P[1-4]/)?.[0] || priorityFallback[index] || 'P4';
    const meta = ORDO_PRIORITY_META[code] || ORDO_PRIORITY_META.P4;
    p.projectId = p.projectId || p.id;
    p.title = p.title || p.name;
    p.name = p.title;
    p.priorityCode = code;
    p.priorityLabel = meta.label;
    p.priority = meta.label;
    p.priorityTone = meta.tone;
    p.importance = p.importance || meta.importance;
    p.urgency = p.urgency || meta.urgency;
    p.axis = meta.axis;
    p.pmId = p.pmId || ORDO_PM_ID_BY_NAME[p.pm] || null;
    p.nextMilestone = p.nextMilestone || p.milestone;
    p.milestone = p.nextMilestone;
    p.lastUpdatedAt = p.lastUpdatedAt || p.updated;
    p.updated = p.lastUpdatedAt;
    p.pendingActionsCount = Number(p.pendingActionsCount ?? p.pending ?? 0);
    p.pending = p.pendingActionsCount;
    p.openRisksCount = Number(p.openRisksCount ?? (code === 'P1' ? 1 : 0));
  });
  (ORDO_ROOM_DATA.actions || []).forEach(function(a, index){
    const statusLabel = a.statusLabel || a.status || '응답 필요';
    a.actionId = a.actionId || a.id;
    a.statusLabel = statusLabel;
    a.status = a.statusCode || ORDO_ACTION_STATUS_CODE[statusLabel] || 'client-response-required';
    a.projectId = a.projectId || null;
    a.pmId = a.pmId || ORDO_PM_ID_BY_NAME[a.pm] || null;
    a.requesterId = a.requesterId || a.pmId;
    a.requestedAt = a.requestedAt || a.requested;
    var requestedDate = parseDemoDate(a.requestedAt);
    a.requestedAtIso = a.requestedAtIso || (requestedDate ? requestedDate.toISOString() : null);
    a.requested = a.requestedAt;
    a.createdAt = a.createdAt || a.requestedAt;
    a.submittedAt = a.submittedAt || a.requestedAt;
    if (a.requestedAtIso) a.relative = formatRequestedLabel(a.requestedAtIso);
    a.slaDeadline = a.slaDeadline || (index < 2 ? '권장 응답 마감 확인 필요' : '프로젝트 상세에서 확인');
    a.reportId = a.reportId || (/리포트\s+(RP-\d+)/.exec(a.link || '')?.[1] || '').toLowerCase() || null;
    a.documentId = a.documentId || (/문서\s+(DOC-\d+)/.exec(a.link || '')?.[1] || '').toLowerCase() || null;
    a.eventId = a.eventId || 'ev-action-' + String(index + 1).padStart(2,'0');
  });
  (ORDO_ROOM_DATA.reports || []).forEach(function(r){
    r.reportId = r.reportId || r.id;
    r.pmId = r.pmId || ORDO_PM_ID_BY_NAME[r.pm] || null;
    r.requestedAt = r.requestedAt || r.requested;
    r.publishedAt = r.publishedAt || r.published;
    var publishedDate = parseDemoDate(r.publishedAt);
    r.publishedAtIso = r.publishedAtIso || (publishedDate ? publishedDate.toISOString() : null);
    r.statusLabel = r.statusLabel || r.status;
  });
  (ORDO_ROOM_DATA.projects || []).forEach(function(p){
    p.pendingActionsCount = getProjectPendingActionsCount(p, ORDO_ROOM_DATA.actions || []);
    p.pending = p.pendingActionsCount;
    p.openRisksCount = getProjectOpenRisksCount(p);
  });
}
normalizeRound3RoomData();
const ORDO_DASHBOARD_KPI = {
  activeProjects: { value: 4, label: '활성 프로젝트', caption: '완료/종료 제외', route: 'project-room' },
  pendingApprovals: { value: 4, label: '조치 대기중', caption: 'P1 즉시 1건 포함', route: 'action-room' },
  publishedReports: { value: 4, label: '발행된 리포트', caption: '5주차 리포트 발행됨', route: 'report-room' },
  // completedWork는 현재 dashboard summary 전용 수치다. 실제 집계 기준이 확정되면 ORDO_WORK_CARDS 또는 activity event 기반 계산식으로 대체한다.
  completedWork: { done: 7, total: 12, label: '완료된 작업', caption: '전체 작업 기준', route: 'activity-room', filter: 'completed' }
};
function computeDashboardKpi(){
  const projects = ORDO_ROOM_DATA.projects || [];
  const actions = ORDO_ROOM_DATA.actions || [];

  const activeProjectCount = projects.filter(isProjectActive).length;
  ORDO_DASHBOARD_KPI.activeProjects.value = activeProjectCount;
  ORDO_DASHBOARD_KPI.activeProjects.label = '활성 프로젝트';
  ORDO_DASHBOARD_KPI.activeProjects.caption = '완료/종료 제외';
  ORDO_DASHBOARD_KPI.activeProjects.route = 'project-room';

  const pending = typeof getSortedPendingActions === 'function'
    ? getSortedPendingActions(actions, projects)
    : actions.filter(function(a){ return typeof isPendingAction === 'function' ? isPendingAction(a) : true; });
  const metrics = typeof getActionRoomMetrics === 'function'
    ? getActionRoomMetrics(actions, projects)
    : null;

  ORDO_DASHBOARD_KPI.pendingApprovals.value = pending.length;
  ORDO_DASHBOARD_KPI.pendingApprovals.label = '조치 대기중';
  ORDO_DASHBOARD_KPI.pendingApprovals.route = 'action-room';

  const p1Count = metrics && typeof metrics.p1ImmediateActions === 'number'
    ? metrics.p1ImmediateActions
    : pending.filter(function(a){ return typeof getActionPriorityCode === 'function' ? getActionPriorityCode(a, projects) === 'P1' : (a.priorityCode === 'P1' || /^P1\b/.test(String(a.priority || ''))); }).length;
  const critCount = pending.filter(function(a){ return a.tone === 'crit'; }).length;

  ORDO_DASHBOARD_KPI.pendingApprovals.caption = p1Count > 0
    ? 'P1 즉시 ' + p1Count + '건 포함'
    : (critCount > 0 ? '긴급 ' + critCount + '건 포함' : '검토 필요 항목');

  ORDO_DASHBOARD_KPI.publishedReports.label = '발행된 리포트';
  ORDO_DASHBOARD_KPI.publishedReports.route = 'report-room';
}
function getDashboardKpiDisplay(kpi, key, compact){
  if (!kpi) return '';
  if (key === 'completedWork') return kpi.done + ' / ' + kpi.total;
  return compact ? kpi.value + '건' : String(kpi.value);
}
function syncDashboardKpiFromSummary(){
  document.querySelectorAll('[data-dashboard-kpi]').forEach(function(card){
    const key = card.getAttribute('data-dashboard-kpi');
    const kpi = ORDO_DASHBOARD_KPI[key];
    if (!kpi) return;
    const route = kpi.route || '';
    const filter = kpi.filter ? 'filter=' + encodeURIComponent(kpi.filter) : '';
    if (route) card.setAttribute('data-dashboard-route', route);
    if (filter) card.setAttribute('data-dashboard-query', filter);
    else card.removeAttribute('data-dashboard-query');
    const label = card.querySelector('[data-dashboard-kpi-label]');
    const value = card.querySelector('[data-dashboard-kpi-value]');
    const caption = card.querySelector('[data-dashboard-kpi-caption]');
    const compact = value && value.className.includes('text-[24px]') && key !== 'completedWork';
    if (label) label.textContent = kpi.label;
    if (value) value.textContent = getDashboardKpiDisplay(kpi, key, compact);
    if (caption) caption.textContent = kpi.caption || '';
  });
}
function syncDashboardProjectCards(){
  document.querySelectorAll('#screen-dashboard [data-project-card]').forEach(function(card){
    const prjId = card.getAttribute('data-project-id');
    const prj = typeof getRoomProjectById === 'function'
      ? getRoomProjectById(prjId)
      : (ORDO_ROOM_DATA.projects || []).find(function(p){ return p.id === prjId; });
    card.classList.toggle('hidden', !!prj && !isProjectActive(prj));
  });
}
computeDashboardKpi();
syncDashboardKpiFromSummary();
syncDashboardProjectCards();
/* Room UI helper builders moved to app/ui/room.ui.js */

function renderProjectRoom(){
  var projects = ORDO_ROOM_DATA.projects || [];
  var metrics = getProjectRoomMetrics(projects);
  var body = '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">'+projects.map(function(p){
    var pending = Number(p.pendingActionsCount || 0);
    var risks = Number(p.openRisksCount || 0);
    var filters = roomFilterAttr(roomFilterTokens('project', p));
    return '<article'+filters+' data-room-project-card data-project-id="'+roomEsc(p.projectId)+'" role="button" tabindex="0" aria-label="'+roomEsc(p.title)+' 상세 열기" class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle hover:border-bd-emphasis cursor-pointer transition"><div class="flex items-start justify-between gap-3"><h2 class="text-[15px] font-semibold leading-snug">'+roomEsc(p.title)+'</h2>'+roomBadge(p.priorityLabel, p.priorityTone)+'</div><div class="mt-2 flex flex-wrap gap-2 text-[11px] text-tx-tertiary"><span>'+roomEsc(p.status)+'</span><span>'+roomEsc(p.axis)+'</span></div><div class="mt-3"><div class="flex items-center justify-between text-[12px] text-tx-secondary mb-1.5"><span>'+roomEsc(p.phase)+'</span><span class="tabular font-semibold text-tx-primary">'+roomEsc(p.progress)+'%</span></div>'+progressBar(p.progress)+'</div><dl class="mt-4 grid grid-cols-2 gap-2 text-[12px]"><div><dt class="text-tx-tertiary">담당 PM</dt><dd class="font-semibold text-tx-primary">'+roomEsc(p.pm)+'</dd></div><div><dt class="text-tx-tertiary">응답/리스크</dt><dd class="font-semibold text-tx-primary">대기 조치 '+roomEsc(pending)+'건 · 리스크 '+roomEsc(risks)+'건</dd></div><div class="col-span-2"><dt class="text-tx-tertiary">다음 마일스톤</dt><dd class="font-semibold text-tx-primary truncate">'+roomEsc(p.nextMilestone)+'</dd></div><div class="col-span-2"><dt class="text-tx-tertiary">최근 업데이트</dt><dd>'+roomEsc(p.lastUpdatedAt)+' · '+roomEsc(p.report)+'</dd></div></dl><div class="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-bd-default"><a data-room-card-link data-card-action href="#approvals?selectedProject='+roomEsc(p.projectId)+'" class="h-8 px-3 rounded-md hover:bg-bg-secondary text-[12px] inline-flex items-center gap-1.5"><i data-lucide="file-text" class="w-3.5 h-3.5"></i>리포트</a><a data-room-card-link data-card-action href="#approvals?projectId='+roomEsc(p.projectId)+'" class="h-8 px-3 rounded-md hover:bg-bg-secondary text-[12px] inline-flex items-center gap-1.5"><i data-lucide="activity" class="w-3.5 h-3.5"></i>타임라인</a><a data-room-card-link data-card-action href="#project?selectedProject='+roomEsc(p.projectId)+'" class="h-8 px-3 rounded-md hover:bg-bg-secondary text-[12px] inline-flex items-center gap-1.5"><i data-lucide="user-round" class="w-3.5 h-3.5"></i>PM</a></div></article>';
  }).join('')+'</div>';
  roomWrap('project-room', roomHeader('project-room','PROJECT HUB','프로젝트','전체 프로젝트의 상태와 우선순위를 확인합니다.',{href:'#approvals', icon:'circle-alert', label:'대기 조치 확인'})+'<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+roomMetric('전체 프로젝트',metrics.totalProjects+'건','등록된 클라이언트 프로젝트')+roomMetric('활성 프로젝트',metrics.activeProjects+'건','완료/종료 제외')+roomMetric('진행 중',metrics.inProgressProjects+'건','status=진행 중')+roomMetric('P1 즉시',metrics.p1ImmediateProjects+'건','중요↑ · 긴급↑','text-st-critfg')+'</section><section class="mb-5">'+roomTabs(['전체','활성 프로젝트','진행 중','승인 대기','변경 요청','완료','P1 즉시'])+'</section>'+body+'<section class="mt-5">'+crossLinks([{href:'#approvals',icon:'file-check-2',label:'리포트'},{href:'#approvals',icon:'activity',label:'운영 타임라인'},{href:'#project',icon:'users',label:'담당 PM'}])+'</section>');
}
function renderActionRoom(){
  var allActions = ORDO_ROOM_DATA.actions || [];
  var actions = allActions.filter(isPendingAction);
  var metrics = getActionRoomMetrics(allActions, ORDO_ROOM_DATA.projects || []);
  var list = actions.map(function(a, i){ var filters = roomFilterAttr(roomFilterTokens('action', a)); return '<button type="button"'+filters+' data-room-item data-room-target="action-'+roomEsc(a.id)+'" class="w-full text-left p-4 hover:bg-bg-secondary '+(i===0?'bg-bg-secondary':'')+'"><div class="flex items-start justify-between gap-2"><div><div class="text-[13px] font-semibold text-tx-primary">'+roomEsc(a.title)+'</div><div class="text-[11px] text-tx-tertiary mt-1">'+roomEsc(a.project)+' · '+roomEsc(a.pm)+'</div></div>'+roomBadge(a.status,a.tone)+'</div><div class="mt-2 text-[12px] text-tx-secondary">'+roomEsc(a.requested)+' · '+roomEsc(a.relative)+'</div></button>'; }).join('');
  var details = actions.map(function(a, i){ var filters = roomFilterAttr(roomFilterTokens('action', a)); return '<article'+filters+' data-room-detail="action-'+roomEsc(a.id)+'" class="'+(i===0?'':'hidden')+' p-5 lg:p-6"><div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">'+roomEsc(a.kind)+'</p><h2 class="text-[20px] font-semibold mt-1">'+roomEsc(a.title)+'</h2><p class="text-[13px] text-tx-secondary mt-2">'+roomEsc(a.pm)+'이 '+roomEsc(a.requested)+'에 요청했습니다. 요청 발생 시점과 경과 시간을 우선 확인하고, 권장 마감은 상세 상태에서만 보조로 확인합니다.</p></div>'+roomBadge(a.status,a.tone)+'</div><dl class="mt-5 grid grid-cols-2 gap-3 text-[13px]"><div class="rounded-lg border border-bd-default bg-bg-secondary p-3"><dt class="text-tx-tertiary">프로젝트</dt><dd class="font-semibold mt-1">'+roomEsc(a.project)+'</dd></div><div class="rounded-lg border border-bd-default bg-bg-secondary p-3"><dt class="text-tx-tertiary">연결 항목</dt><dd class="font-semibold mt-1">'+roomEsc(a.link)+'</dd></div><div class="rounded-lg border border-bd-default bg-bg-secondary p-3"><dt class="text-tx-tertiary">요청일</dt><dd class="font-semibold mt-1">'+roomEsc(a.requested)+'</dd></div><div class="rounded-lg border border-bd-default bg-bg-secondary p-3"><dt class="text-tx-tertiary">상대시간</dt><dd class="font-semibold mt-1">'+roomEsc(a.relative)+'</dd></div></dl><div class="mt-5 flex flex-wrap gap-2"><a href="#approvals?item='+roomEsc(a.id)+'" class="h-9 px-3.5 rounded-lg bg-brand-primary text-white text-[12px] font-semibold inline-flex items-center">자세히 보기</a><a href="#approvals?selectedProject='+roomEsc(a.projectId)+'" class="h-9 px-3.5 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center">리포트 열기</a><a href="#project?id='+roomEsc(a.projectId)+'" class="h-9 px-3.5 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center">프로젝트 열기</a><a href="#approvals?projectId='+roomEsc(a.projectId)+'" class="h-9 px-3.5 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center">타임라인</a></div></article>'; }).join('');
  roomWrap('action-room', roomHeader('action-room','ACTION QUEUE','대기 조치','클라이언트 응답이 필요한 항목만 모아 봅니다.',{href:'#approvals',icon:'file-check-2',label:'승인 리포트 보기'})+'<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+roomMetric('전체 대기 조치',metrics.pendingActions+'건','응답 필요 항목')+roomMetric('P1 즉시',metrics.p1ImmediateActions+'건','오늘 우선 확인','text-st-critfg')+roomMetric('승인 대기',metrics.approvalPendingActions+'건','승인 또는 반려 필요')+roomMetric('정보성 항목',metrics.informationalActions+'건','대기 조치 제외','text-tx-tertiary')+'</section><section class="mb-5">'+roomTabs(['전체','승인 대기','컨펌 대기','변경 요청','응답 필요','오래된 요청'])+'</section><section class="ordo-c-list-detail grid grid-cols-1 lg:grid-cols-[420px_1fr] bg-white border border-bd-default rounded-xl overflow-hidden shadow-subtle"><div class="divide-y divide-bd-default">'+list+'</div><div class="border-t lg:border-t-0 lg:border-l border-bd-default bg-white">'+details+'</div></section><section class="mt-5">'+crossLinks([{href:'#approvals',icon:'file-check-2',label:'리포트'},{href:'#project?id=prj-ercerp',icon:'folder-open',label:'프로젝트 상세'},{href:'#approvals',icon:'activity',label:'운영 타임라인'}])+'</section>');
}
function renderReportRoom(){
  var reports = ORDO_ROOM_DATA.reports;
  var list = reports.map(function(r, i){ var filters = roomFilterAttr(roomFilterTokens('report', r)); return '<button type="button"'+filters+' data-room-item data-room-target="report-'+roomEsc(r.id)+'" class="w-full text-left p-4 hover:bg-bg-secondary '+(i===0?'bg-bg-secondary':'')+'"><div class="flex items-start justify-between gap-2"><div><div class="text-[13px] font-semibold text-tx-primary">'+roomEsc(r.title)+'</div><div class="text-[11px] text-tx-tertiary mt-1">'+roomEsc(r.type)+' · '+roomEsc(r.project)+'</div></div>'+roomBadge(r.status,r.tone)+'</div><div class="mt-2 text-[12px] text-tx-secondary">'+roomEsc(r.pm)+' · 발행 '+roomEsc(r.published)+' · '+roomEsc(r.requested)+'</div></button>'; }).join('');
  var details = reports.map(function(r, i){ var filters = roomFilterAttr(roomFilterTokens('report', r)); return '<article'+filters+' data-room-detail="report-'+roomEsc(r.id)+'" class="'+(i===0?'':'hidden')+' p-5 lg:p-6"><div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">'+roomEsc(r.type)+'</p><h2 class="text-[20px] font-semibold mt-1">'+roomEsc(r.title)+'</h2><p class="text-[13px] text-tx-secondary mt-2">'+roomEsc(r.project)+' · '+roomEsc(r.pm)+'</p></div>'+roomBadge(r.status,r.tone)+'</div><div class="mt-5 grid gap-3"><section class="rounded-lg border border-bd-default bg-bg-secondary p-4"><h3 class="text-[13px] font-semibold">요약</h3><p class="text-[13px] text-tx-secondary mt-2">'+roomEsc(r.summary)+'</p></section><section class="rounded-lg border border-bd-default bg-bg-secondary p-4"><h3 class="text-[13px] font-semibold">주요 변경</h3><p class="text-[13px] text-tx-secondary mt-2">'+roomEsc(r.changes)+'</p></section><section class="rounded-lg border border-bd-default bg-bg-secondary p-4"><h3 class="text-[13px] font-semibold">리스크</h3><p class="text-[13px] text-tx-secondary mt-2">'+roomEsc(r.risk)+'</p></section><section class="rounded-lg border border-bd-default bg-bg-secondary p-4"><h3 class="text-[13px] font-semibold">첨부</h3><p class="text-[13px] text-tx-secondary mt-2">'+roomEsc(r.attach)+' · 연결 산출물: '+roomEsc(r.asset)+'</p></section></div><div class="mt-5 flex flex-wrap gap-2"><button type="button" onclick="window.ordoToast?.(\'승인 처리 흐름을 열었습니다\',\'ok\')" class="h-9 px-3.5 rounded-lg bg-brand-primary text-white text-[12px] font-semibold">승인</button><button type="button" onclick="window.ordoToast?.(\'반려 사유 입력 영역으로 이동합니다\',\'warn\')" class="h-9 px-3.5 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold">반려</button><button type="button" onclick="window.ordoToast?.(\'보류 상태로 검토합니다\',\'warn\')" class="h-9 px-3.5 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold">보류</button><a href="#project?selectedProject='+roomEsc(r.projectId)+'" class="h-9 px-3.5 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center">프로젝트</a></div></article>'; }).join('');
  roomWrap('report-room', roomHeader('report-room','REPORT ROOM','리포트','주간 리포트, 산출물 리포트, 변경 영향 리포트, 리스크 리포트를 한 화면 안에서 분류해 검토합니다.',{href:'#approvals',icon:'circle-alert',label:'대기 조치 보기'})+'<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+roomMetric('전체 리포트','5','검토 가능한 리포트')+roomMetric('이번 주','2','발행 또는 예정')+roomMetric('승인 대기','1','클라이언트 승인 필요','text-st-critfg')+roomMetric('반려/보류','1','추가 판단 필요','text-st-warnfg')+'</section><section class="mb-5">'+roomTabs(['전체','이번 주','승인 대기','승인 완료','반려/보류','주간 리포트','변경 영향','산출물','리스크'])+'</section><section class="ordo-c-list-detail grid grid-cols-1 lg:grid-cols-[420px_1fr] bg-white border border-bd-default rounded-xl overflow-hidden shadow-subtle"><div class="divide-y divide-bd-default">'+list+'</div><div class="border-t lg:border-t-0 lg:border-l border-bd-default bg-white">'+details+'</div></section><section class="mt-5">'+crossLinks([{href:'#project',icon:'folder-kanban',label:'프로젝트'},{href:'#approvals',icon:'circle-alert',label:'대기 조치'},{href:'#project',icon:'file-text',label:'문서 허브'}])+'</section>');
}
function renderPmRoom(){
  var query = (location.hash || '').split('?')[1] || '';
  var params = new URLSearchParams(query);
  var selectedPmId = params.get('pmId') || '';
  var isDetailView = params.get('view') === 'detail';
  var responseHref = selectedPmId ? '#approvals?pmId='+roomEsc(selectedPmId) : '#approvals';
  var body = '<div class="grid grid-cols-1 md:grid-cols-2 gap-3">'+ORDO_ROOM_DATA.pms.map(function(pm){
    var pmId = pm.id || pm.pmId || ('pm-'+String(pm.name || 'unknown').replace(/\s+/g,'-').toLowerCase());
    var active = isDetailView && selectedPmId === pmId;
    var activeClass = active ? ' border-brand-primary ring-2 ring-brand-primary/30 bg-brand-primary/5' : ' hover:border-bd-emphasis';
    var detailExtra = active ? '<dl class="mt-3 grid grid-cols-2 gap-2 text-[12px]"><div class="rounded-md border border-bd-default bg-white p-2"><dt class="text-tx-tertiary">선택 PM</dt><dd class="font-semibold text-tx-primary">'+roomEsc(pm.name)+'</dd></div><div class="rounded-md border border-bd-default bg-white p-2"><dt class="text-tx-tertiary">최근 작업</dt><dd class="font-semibold text-tx-primary">'+roomEsc(pm.recent)+'</dd></div></dl>' : '';
    var filters = roomFilterAttr(roomFilterTokens('pm', pm));
    return '<article'+filters+' data-room-pm-card data-pm-id="'+roomEsc(pmId)+'" role="button" tabindex="0" aria-pressed="'+(active?'true':'false')+'" aria-label="'+roomEsc(pm.name)+' 담당 PM 상세 보기" class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle cursor-pointer transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary'+activeClass+'"><div class="flex items-start justify-between gap-3"><div class="flex items-center gap-3"><div class="w-11 h-11 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[14px] font-semibold">'+roomEsc(pm.name.slice(0,1))+'</div><div><h2 class="text-[15px] font-semibold">'+roomEsc(pm.name)+'</h2><p class="text-[11px] text-tx-tertiary mt-0.5">'+roomEsc(pm.role)+'</p></div></div>'+roomBadge(pm.status, pm.tone)+'</div><dl class="mt-4 grid grid-cols-2 gap-2 text-[12px]"><div><dt class="text-tx-tertiary">담당 프로젝트</dt><dd class="font-semibold">'+roomEsc(pm.count)+'건 · '+roomEsc(pm.projects)+'</dd></div><div><dt class="text-tx-tertiary">마지막 응답</dt><dd class="font-semibold">'+roomEsc(pm.last)+'</dd></div><div><dt class="text-tx-tertiary">최근 작업</dt><dd class="font-semibold">'+roomEsc(pm.recent)+'</dd></div><div><dt class="text-tx-tertiary">미응답/지연</dt><dd class="font-semibold">'+roomEsc(pm.delayed)+'</dd></div></dl><div class="mt-4 rounded-lg border border-bd-default bg-bg-secondary p-3"><div class="text-[12px] font-semibold">최근 작업 상세</div><p class="text-[12px] text-tx-secondary mt-1">프로젝트별 최근 응답과 처리 흐름을 요약합니다.</p>'+detailExtra+'</div><div class="mt-4 flex flex-wrap gap-2"><button type="button" data-card-action data-pm-connect data-pm-id="'+roomEsc(pmId)+'" class="h-8 px-3 rounded-lg border border-bd-default bg-white hover:bg-bg-secondary text-[12px] font-semibold">연결</button><a data-card-action href="#project?pmId='+roomEsc(pmId)+'" class="h-8 px-3 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center">진행 프로젝트</a></div></article>';
  }).join('')+'</div>';
  roomWrap('pm-room', roomHeader('pm-room','PM OPERATIONS','담당 PM','프로젝트별 담당자와 최근 작업 내역을 확인합니다.',{href:responseHref,icon:'activity',label:'응답 이력 확인'})+'<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+roomMetric('담당 PM','5명','프로젝트 운영 담당자')+roomMetric('진행 프로젝트','4건','활성 담당 프로젝트')+roomMetric('최근 응답','2시간 전','가장 최근 PM 응답')+roomMetric('미응답/지연','2건','확인 필요','text-st-warnfg')+'</section><section class="mb-5">'+roomTabs(['전체 PM','활성 프로젝트','최근 응답','연결 필요'])+'</section>'+body+'<section class="mt-5">'+crossLinks([{href:'#project',icon:'folder-kanban',label:'프로젝트'},{href:'#approvals',icon:'file-check-2',label:'리포트'},{href:'#approvals',icon:'activity',label:'운영 타임라인'}])+'</section>');
}
function renderSuggestionRoom(){
  var body = '<div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">'+ORDO_ROOM_DATA.suggestions.map(function(s){ var pCode = String(s.priority || '').match(/P[1-4]/)?.[0] || 'P4'; var tone = (ORDO_PRIORITY_META[pCode] || ORDO_PRIORITY_META.P4).tone; var filters = roomFilterAttr(roomFilterTokens('suggestion', s)); var pmId = ORDO_PM_ID_BY_NAME[s.pm] || ''; return '<article'+filters+' class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle"><div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">'+roomEsc(s.type)+'</p><h2 class="text-[15px] font-semibold mt-1 leading-snug">'+roomEsc(s.title)+'</h2></div>'+roomBadge(s.priority,tone)+'</div><dl class="mt-4 space-y-3 text-[12px]"><div><dt class="text-tx-tertiary">연결 프로젝트</dt><dd class="font-semibold text-tx-primary">'+roomEsc(s.project)+'</dd></div><div><dt class="text-tx-tertiary">제안 사유</dt><dd class="text-tx-secondary leading-relaxed">'+roomEsc(s.reason)+'</dd></div><div><dt class="text-tx-tertiary">예상 효과</dt><dd class="text-tx-secondary leading-relaxed">'+roomEsc(s.effect)+'</dd></div><div><dt class="text-tx-tertiary">담당 PM</dt><dd class="font-semibold text-tx-primary">'+roomEsc(s.pm)+' · '+roomEsc(s.status)+'</dd></div></dl><div class="mt-4 flex flex-wrap gap-2"><button type="button" data-card-action data-pm-connect data-pm-id="'+roomEsc(pmId)+'" class="h-8 px-3 rounded-lg border border-bd-default bg-white hover:bg-bg-secondary text-[12px] font-semibold">담당자 연결</button><a data-card-action href="#project?selectedProject='+roomEsc(s.projectId)+'" class="h-8 px-3 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center">관련 프로젝트 보기</a></div></article>'; }).join('')+'</div>';
  roomWrap('work-suggestion-room', roomHeader('work-suggestion-room','WORK SUGGESTIONS','업무 제안','ORDO가 제안한 후속 업무와 개선 후보를 검토합니다.',{href:'#project',icon:'users',label:'담당 PM 보기'})+'<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+roomMetric('전체 제안','5','검토 가능한 업무 제안')+roomMetric('검토 필요','2','판단 대기','text-st-critfg')+roomMetric('PM 추천','2','담당 PM 추천')+roomMetric('보류','1','낮은 우선도','text-st-rejfg')+'</section><section class="mb-5">'+roomTabs(['전체','후속 업무','운영 개선','자동화 후보','보류'])+'</section>'+body+'<section class="mt-5">'+crossLinks([{href:'#project',icon:'folder-kanban',label:'프로젝트'},{href:'#project',icon:'users',label:'담당 PM'}])+'</section>');
}
function parseHashQuery(hash){
  var qs = String(hash || location.hash || '').split('?').slice(1).join('?');
  return new URLSearchParams(qs);
}
function getActivityFilterFromHash(hash){
  return parseHashQuery(hash).get('filter') || '';
}
function isCompletedActivityEvent(event){
  var text = [event?.type, event?.status, event?.category, event?.summary, event?.link, event?.tone].join(' ');
  return /(done|completed|approved|uploaded|delivered|closed|resolved|승인 완료|업로드 완료|완료|반영|연결되었습니다|업로드)/i.test(text);
}
function renderActivityRoom(options){
  options = options || {};
  var filter = options.filter || getActivityFilterFromHash(location.hash);
  var allEvents = ORDO_ROOM_DATA.events || [];
  var events = filter === 'completed' ? allEvents.filter(isCompletedActivityEvent) : allEvents;
  var timeline = events.length ? '<ol class="relative border-l border-bd-default ml-3 space-y-0">'+events.map(function(ev){ var filters = roomFilterAttr(roomFilterTokens('event', ev)); return '<li'+filters+' class="relative pl-6 pb-5"><span class="absolute -left-[7px] top-1 w-3.5 h-3.5 rounded-full '+roomDot(ev.tone)+' ring-4 ring-white"></span><a href="'+roomEsc(ev.target)+'" class="block bg-white border border-bd-default rounded-xl p-4 shadow-subtle hover:border-bd-emphasis"><div class="flex items-start justify-between gap-3"><div><div class="flex items-center gap-2 flex-wrap">'+roomBadge(ev.type, ev.tone)+'<span class="text-[12px] text-tx-tertiary">'+roomEsc(ev.time)+' · '+roomEsc(ev.actor)+'</span></div><h2 class="text-[14px] font-semibold mt-2">'+roomEsc(ev.project)+'</h2></div><i data-lucide="chevron-right" class="w-4 h-4 text-tx-tertiary"></i></div><p class="text-[13px] text-tx-secondary mt-2 leading-relaxed">'+roomEsc(ev.summary)+'</p><div class="mt-2 text-[11px] text-tx-tertiary">연결 항목: '+roomEsc(ev.link)+'</div></a></li>'; }).join('')+'</ol>' : '<div class="rounded-xl border border-dashed border-bd-default bg-bg-secondary p-5 text-[13px] text-tx-secondary">완료된 작업 기록이 없습니다.</div>';
  var filterContext = filter === 'completed' ? '<section data-activity-filter-context class="mb-5 flex flex-wrap items-center gap-2"><span class="inline-flex items-center h-8 px-3 rounded-full bg-brand-primary text-white text-[12px] font-semibold">완료된 작업</span><span class="text-[12px] text-tx-tertiary">완료, 승인, 업로드, 종료 계열 기록을 우선 표시합니다.</span></section>' : '';
  var tabs = filter === 'completed' ? roomTabs(['완료된 작업','승인','산출물']) : roomTabs(['전체','승인','변경 요청','산출물','리스크','완료']);
  roomWrap('activity-room', roomHeader('activity-room','OPERATIONS TIMELINE','운영 타임라인','승인, 변경, 산출물, 리스크 기록을 한 흐름에서 확인합니다.',{href:'#project',icon:'folder-kanban',label:'프로젝트 선택'})+'<section class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">'+roomMetric('오늘 기록','2','오늘 발생한 이벤트')+roomMetric('승인/변경 기록','3','승인 및 변경 요청')+roomMetric('산출물 기록','2','문서와 리포트 연결')+roomMetric('리스크 기록','1','High 추적','text-st-critfg')+'</section>'+filterContext+'<section class="mb-5">'+tabs+'</section><section class="bg-white border border-bd-default rounded-xl shadow-subtle p-4 lg:p-5">'+timeline+'</section><section class="mt-5">'+crossLinks([{href:'#project',icon:'folder-kanban',label:'프로젝트 선택'},{href:'#approvals',icon:'file-check-2',label:'리포트'},{href:'#approvals?section=changes',icon:'alert-octagon',label:'변경 요청'}])+'</section>');
}
function roomFilterMatches(el, filter){
  if (!filter || filter === 'all') return true;
  return String(el.getAttribute('data-room-filter-values') || '').split(/\s+/).includes(filter);
}
function setRoomEmptyState(container, show, label){
  if (!container) return;
  var empty = Array.from(container.children).find(function(child){ return child.hasAttribute('data-room-empty-state'); });
  if (!empty) {
    empty = document.createElement(container.tagName === 'OL' ? 'li' : 'div');
    empty.setAttribute('data-room-empty-state','');
    empty.className = (container.tagName === 'OL' ? 'relative pl-6 pb-2 ' : 'col-span-full ') + 'rounded-xl border border-dashed border-bd-default bg-bg-secondary p-5 text-[13px] text-tx-secondary';
    container.appendChild(empty);
  }
  empty.textContent = label || '조건에 맞는 항목이 없습니다.';
  empty.classList.toggle('hidden', !show);
}
function bindRoomFilterTabs(rootSelector, options){
  options = options || {};
  var root = typeof rootSelector === 'string' ? document.querySelector(rootSelector) : rootSelector;
  if (!root) return false;
  var tab = options.tab || root.querySelector('[data-room-tab].active') || root.querySelector('[data-room-tab]');
  if (!tab) return false;
  var filter = tab.getAttribute('data-room-filter') || getRoomTabFilterValue(tab.textContent);
  var label = (tab.textContent || '').trim();
  var listDetail = root.querySelector('.ordo-c-list-detail');
  if (listDetail) {
    var items = Array.from(listDetail.querySelectorAll('[data-room-item]'));
    var details = Array.from(listDetail.querySelectorAll('[data-room-detail]'));
    var visibleTargets = [];
    items.forEach(function(item){
      var visible = roomFilterMatches(item, filter);
      item.classList.toggle('hidden', !visible);
      item.classList.remove('bg-bg-secondary');
      if (visible) visibleTargets.push(item.getAttribute('data-room-target'));
    });
    var firstTarget = visibleTargets[0] || '';
    items.forEach(function(item){ if (item.getAttribute('data-room-target') === firstTarget) item.classList.add('bg-bg-secondary'); });
    details.forEach(function(panel){
      var target = panel.getAttribute('data-room-detail');
      panel.classList.toggle('hidden', target !== firstTarget);
    });
    setRoomEmptyState(listDetail.children[0], visibleTargets.length === 0, label + ' 항목이 없습니다.');
    setRoomEmptyState(listDetail.children[1], visibleTargets.length === 0, label + ' 상세가 없습니다.');
    return true;
  }
  var cards = Array.from(root.querySelectorAll('[data-room-filter-values]')).filter(function(el){
    return !el.matches('[data-room-item],[data-room-detail]') && !el.closest('.ordo-c-list-detail');
  });
  if (!cards.length) return false;
  var visibleCount = 0;
  cards.forEach(function(card){
    var visible = roomFilterMatches(card, filter);
    card.classList.toggle('hidden', !visible);
    if (visible) visibleCount += 1;
  });
  var parent = cards[0].parentElement;
  setRoomEmptyState(parent, visibleCount === 0, label + ' 항목이 없습니다.');
  return true;
}
function bindRoomInteractions(){
  if (window._ordoRoomInteractionsBound) return;
  window._ordoRoomInteractionsBound = true;
  document.addEventListener('click', function(e){
    var tab = e.target.closest('[data-room-tab]');
    if (tab) {
      var wrap = tab.closest('[data-room-tabs]');
      if (wrap) wrap.querySelectorAll('[data-room-tab]').forEach(function(btn){ btn.classList.remove('active','bg-brand-primary','text-white','font-semibold'); btn.classList.add('bg-white','border','border-bd-default','text-tx-secondary','font-medium'); });
      tab.classList.add('active','bg-brand-primary','text-white','font-semibold');
      tab.classList.remove('bg-white','border','border-bd-default','text-tx-secondary','font-medium');
      bindRoomFilterTabs(tab.closest('[data-room-shell]') || tab.closest('.screen'), { tab: tab });
    }
    var item = e.target.closest('[data-room-item]');
    if (item) {
      var shell = item.closest('.ordo-c-list-detail');
      var target = item.getAttribute('data-room-target');
      if (shell && target) {
        shell.querySelectorAll('[data-room-item]').forEach(function(btn){ btn.classList.remove('bg-bg-secondary'); });
        item.classList.add('bg-bg-secondary');
        shell.querySelectorAll('[data-room-detail]').forEach(function(panel){ panel.classList.toggle('hidden', panel.getAttribute('data-room-detail') !== target); });
      }
    }
    var projectCard = e.target.closest('[data-room-project-card]');
    if (projectCard) {
      if (e.target.closest('a, button, [data-card-action], [data-room-card-link]')) return;
      location.hash = 'project-detail?id=' + encodeURIComponent(projectCard.getAttribute('data-project-id'));
    }
    var pmCard = e.target.closest('[data-room-pm-card]');
    if (pmCard) {
      if (e.target.closest('a, button, [data-card-action], [data-room-card-link]')) return;
      location.hash = 'pm-room?pmId=' + encodeURIComponent(pmCard.getAttribute('data-pm-id')) + '&view=detail';
    }
  });
  document.addEventListener('keydown', function(e){
    var projectCard = e.target.closest && e.target.closest('[data-room-project-card]');
    if (projectCard && e.target === projectCard && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      location.hash = 'project-detail?id=' + encodeURIComponent(projectCard.getAttribute('data-project-id'));
    }
    var pmCard = e.target.closest && e.target.closest('[data-room-pm-card]');
    if (pmCard && e.target === pmCard && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      location.hash = 'pm-room?pmId=' + encodeURIComponent(pmCard.getAttribute('data-pm-id')) + '&view=detail';
    }
  });
}
function renderRound2Rooms(){
  renderProjectRoom();
  renderActionRoom();
  renderReportRoom();
  renderPmRoom();
  renderSuggestionRoom();
  renderActivityRoom({ filter: getActivityFilterFromHash(location.hash) });
  bindRoomInteractions();
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}
renderRound2Rooms();

/* ============== 대시보드 Action Card → 리포트 상세 ============== */
document.querySelectorAll('[data-goto-report]').forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    window._pendingReportItem = a.getAttribute('data-goto-report');
    location.hash = 'approvals';
  });
});

/* ============== 더보기 탭 → 마이페이지 ============== */
document.querySelectorAll('[data-go-my]').forEach(a => {
  a.addEventListener('click', () => { window._goMy = true; });
});

/* Auth form workflow moved to app/screens/auth.screen.js */

/* [v2.1.0 — T8] 파트너 상세 시트 (읽기 전용) */
window.openPartnerDetailSheet = function(name){
  const sheet = document.getElementById('partnerDetailSheet');
  if (!sheet) { window.ordoToast?.('파트너 상세를 준비 중입니다','warn'); return; }
  const n = document.getElementById('pdName'); if (n) n.textContent = name || '파트너';
  sheet.classList.remove('hidden'); sheet.setAttribute('aria-hidden','false');
};
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-close-pd]')) {
    const s = document.getElementById('partnerDetailSheet');
    s?.classList.add('hidden'); s?.setAttribute('aria-hidden','true');
  }
});

/* [v2.1.0 — T8] 파트너 대기 명단 등록 */


/* ============== 햄버거 드로어 ============== */
document.querySelectorAll('.prj-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-tab');
    document.querySelectorAll('.prj-tab').forEach(b => {
      b.classList.remove('border-brand-primary','text-tx-primary','active');
      b.classList.add('border-transparent','text-tx-tertiary');
    });
    btn.classList.add('border-brand-primary','text-tx-primary','active');
    btn.classList.remove('border-transparent','text-tx-tertiary');
    document.querySelectorAll('.prj-panel').forEach(p => p.classList.add('hidden'));
    document.getElementById('tab-' + id)?.classList.remove('hidden');
    refreshIcons();
  });
});

/* ============== [v2.5.0] 클라이언트 타임라인 — 공개 이벤트만 렌더 ============== */
function renderClientTimeline(currentFilter){
  const mount = document.getElementById('clientTimelineMount');
  const empty = document.getElementById('clientTimelineEmpty');
  if (!mount) return;
  const filter = currentFilter || 'all';
  const events = (window.ORDO_TIMELINE_EVENTS || []).filter(e => e.visibility === 'public');
  const milestones = (window.ORDO_TIMELINE_MILESTONES || []);
  const msHtml = milestones.map(ms => {
    const msEvents = events.filter(e =>
      e.milestoneId === ms.id && (filter === 'all' || e.eventType === filter)
    );
    if (msEvents.length === 0) return '';
    const eventsHtml = msEvents.map(ev =>
      window.__ordoRenderTimelineLi(ev, { showVisBadge: false })
    ).join('');
    return window.__ordoRenderMilestoneShell(ms, eventsHtml);
  }).join('');
  mount.innerHTML = msHtml;
  const hasAny = mount.querySelector('[data-tl-event]');
  empty?.classList.toggle('hidden', !!hasAny);
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}

(function initTimelineFeedControls(){
  const root = document.getElementById('screen-project-timeline-feed');
  if (!root) return;
  const filterRoot = root.querySelector('[data-tl-feed-filter]');
  let currentFilter = 'all';

  const applyFilter = (nextFilter) => {
    currentFilter = nextFilter || 'all';
    filterRoot?.querySelectorAll('[data-tl-chip]').forEach((chip) => {
      const active = chip.getAttribute('data-tl-filter') === currentFilter;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    renderClientTimeline(currentFilter);
  };

  if (filterRoot) {
    filterRoot.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-tl-chip]');
      if (!chip || !filterRoot.contains(chip)) return;
      applyFilter(chip.getAttribute('data-tl-filter') || 'all');
    });
  }
  window._applyClientTimelineFilter = applyFilter;
  window._renderClientTimeline = () => renderClientTimeline(currentFilter);
})();

/* ============== [v2.5.0] PM 타임라인 (admin-timeline-view) — 전체 이벤트 ============== */
function renderPMTimeline(typeFilter, visFilter){
  const mount = document.getElementById('pmTimelineMount');
  const empty = document.getElementById('pmTimelineEmpty');
  if (!mount) return;
  const type = typeFilter || 'all';
  const vis  = visFilter  || 'all';

  const all = (window.ORDO_TIMELINE_EVENTS || []);
  const filtered = all.filter(e =>
    (vis === 'all'  || e.visibility === vis) &&
    (type === 'all' || e.eventType  === type)
  );
  const milestones = (window.ORDO_TIMELINE_MILESTONES || []);
  const msHtml = milestones.map(ms => {
    const msEvents = filtered.filter(e => e.milestoneId === ms.id);
    if (msEvents.length === 0) return '';
    const eventsHtml = msEvents.map(ev =>
      window.__ordoRenderTimelineLi(ev, { showVisBadge: true })
    ).join('');
    return window.__ordoRenderMilestoneShell(ms, eventsHtml);
  }).join('');
  mount.innerHTML = msHtml;
  empty?.classList.toggle('hidden', !!mount.querySelector('[data-tl-event]'));

  // 카운트 업데이트 (현재 프로젝트 기준 — 1개 프로젝트만 있으므로 전체 배열로 계산)
  const total = all.length;
  const countBy = (v) => all.filter(e => e.visibility === v).length;
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  setText('pmTlCountTotal',    total);
  setText('pmTlCountPublic',   countBy('public'));
  setText('pmTlCountInternal', countBy('internal'));
  setText('pmTlCountAdmin',    countBy('admin'));
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}

(function initPMTimelineControls(){
  const root = document.getElementById('screen-admin-timeline-view');
  if (!root) return;
  const typeRoot = root.querySelector('[data-tl-feed-type-filter]');
  const visRoot  = root.querySelector('[data-tl-feed-vis-filter]');
  let currentType = 'all', currentVis = 'all';

  const setActive = (group, attr, value) => {
    group?.querySelectorAll('[' + attr + ']').forEach(chip => {
      const active = chip.getAttribute(attr) === value;
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  };

  typeRoot?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-tl-filter]');
    if (!chip) return;
    currentType = chip.getAttribute('data-tl-filter');
    setActive(typeRoot, 'data-tl-filter', currentType);
    renderPMTimeline(currentType, currentVis);
  });
  visRoot?.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-tl-vis]');
    if (!chip) return;
    currentVis = chip.getAttribute('data-tl-vis');
    setActive(visRoot, 'data-tl-vis', currentVis);
    renderPMTimeline(currentType, currentVis);
  });

  window._renderPMTimeline = () => renderPMTimeline(currentType, currentVis);
})();

/* ============== [R2-EXT] PM 이벤트 작성 화면 컨트롤 ============== */
(function initPmEventComposeControls(){
  const root = document.getElementById('screen-pm-event-compose');
  if (!root) return;

  const typeMeta = {
    'project-start': { label:'프로젝트 시작', icon:'flag', tone:'ordo-pm-preview-type-project-start' },
    'request':       { label:'요청 정리', icon:'list-checks', tone:'ordo-pm-preview-type-request' },
    'discussion':    { label:'논의 기록', icon:'messages-square', tone:'ordo-pm-preview-type-discussion' },
    'progress':      { label:'진행 상태 변경', icon:'refresh-cw', tone:'ordo-pm-preview-type-progress' },
    'revision':      { label:'수정 요청', icon:'rotate-ccw', tone:'ordo-pm-preview-type-revision' },
    'deliver':       { label:'결과물 등록', icon:'package-check', tone:'ordo-pm-preview-type-deliver' },
    'report':        { label:'리포트 발행', icon:'file-chart-column', tone:'ordo-pm-preview-type-report' }
  };
  const visMeta = {
    'client': { label:'클라이언트 공개', icon:'eye', tone:'ordo-pm-preview-vis-client' },
    'pm':     { label:'PM 내부 기록', icon:'shield', tone:'ordo-pm-preview-vis-pm' },
  'admin':  { label:'PM 전용',     icon:'shield-check', tone:'ordo-pm-preview-vis-admin' }
  };
  const templateMeta = {
    request: {
      type:'request',
      vis:'client',
      title:'요청사항 우선순위 재정렬 및 범위 확정',
      description:'클라이언트 요청사항을 운영 관점에서 재분류하고 범위를 확정하기 위한 정리 이벤트입니다. 승인 필요 항목과 후속 액션을 함께 기록합니다.',
      details:'- 변경 배경: 결제/정산 흐름 중복 요청 다수 발생\n- 결정 포인트: 필수 3건, 차주 검토 2건으로 분리\n- 요청 사항: 클라이언트 확인 코멘트 회신 필요'
    },
    discussion: {
      type:'discussion',
      vis:'pm',
      title:'결제 재시도 예외 케이스 내부 논의 기록',
      description:'PM·개발 리드·QA 담당 간 논의 결과를 내부 기록으로 남깁니다. 외부 공유 전 운영 가설과 리스크 대응안을 먼저 정리합니다.',
      details:'- 확인 사항: Safari 토큰 만료 시 세션 갱신 실패\n- 내부 합의: 재시도 1회 후 재로그인 유도\n- 후속 작업: QA 재현 스크립트 보강'
    },
    progress: {
      type:'progress',
      vis:'client',
      title:'진행 상태 변경: 결제 예외 처리 작업 착수',
      description:'결제 실패 예외 처리 보강 항목을 착수 상태로 전환했습니다. 진행 경과와 영향 범위를 클라이언트에게 공유합니다.',
      details:'- 이전 상태: 검토 대기\n- 현재 상태: 개발 착수\n- 예상 완료: 2026.04.24'
    },
    deliver: {
      type:'deliver',
      vis:'client',
      title:'결과물 등록: 결제 예외 처리 가이드 v1.0',
      description:'예외 처리 시나리오와 운영 대응 절차를 정리한 가이드 문서를 등록합니다. 다음 리포트 발행 시 요약본으로 연계 예정입니다.',
      details:'- 등록 문서: Payment_Exception_Guide_v1.0\n- 포함 항목: 재시도 정책, 오류코드 맵, 운영 체크리스트\n- 클라이언트 확인: 승인 코멘트 요청'
    }
  };
  const typeToneClasses = Object.values(typeMeta).map(v => v.tone);
  const visToneClasses = Object.values(visMeta).map(v => v.tone);

  const setActiveChip = (groupName, attrName, value) => {
    const group = root.querySelector(`[data-pm-chip-group="${groupName}"]`);
    if (!group) return;
    let target = null;
    group.querySelectorAll('[data-pm-chip]').forEach(btn => {
      const active = btn.getAttribute(attrName) === value;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
      if (active) target = btn;
    });
    return target;
  };

  const syncPreview = () => {
    const activeType = root.querySelector('[data-pm-chip-group="event-type"] [data-pm-chip].is-active');
    const activeVis = root.querySelector('[data-pm-chip-group="visibility"] [data-pm-chip].is-active');
    const typeKey = activeType?.getAttribute('data-preview-event-type') || 'request';
    const visKey = activeVis?.getAttribute('data-preview-visibility') || 'client';
    const t = typeMeta[typeKey] || typeMeta.request;
    const v = visMeta[visKey] || visMeta.client;

    const typeBadge = root.querySelector('[data-pm-preview-type]');
    const typeIcon = root.querySelector('[data-pm-preview-type-icon]');
    const typeLabel = root.querySelector('[data-pm-preview-type-label]');
    if (typeBadge) {
      typeBadge.classList.remove(...typeToneClasses);
      typeBadge.classList.add(t.tone);
    }
    if (typeIcon) typeIcon.setAttribute('data-lucide', t.icon);
    if (typeLabel) typeLabel.textContent = t.label;

    const visBadge = root.querySelector('[data-pm-preview-vis]');
    const visIcon = root.querySelector('[data-pm-preview-vis-icon]');
    const visLabel = root.querySelector('[data-pm-preview-vis-label]');
    if (visBadge) {
      visBadge.classList.remove(...visToneClasses);
      visBadge.classList.add(v.tone);
    }
    if (visIcon) visIcon.setAttribute('data-lucide', v.icon);
    if (visLabel) visLabel.textContent = v.label;

    const titleVal = (root.querySelector('[data-pm-field="title"]')?.value || '').trim();
    const descVal = (root.querySelector('[data-pm-field="description"]')?.value || '').trim();
    const detailVal = (root.querySelector('[data-pm-field="details"]')?.value || '').trim();
    const previewTitle = root.querySelector('[data-pm-preview-title]');
    const previewDesc = root.querySelector('[data-pm-preview-desc]');
    const previewStructured = root.querySelector('[data-pm-preview-structured]');
    const previewStructuredWrap = root.querySelector('[data-pm-preview-structured-wrap]');
    if (previewTitle) previewTitle.textContent = titleVal || '이벤트 제목을 입력하세요';
    if (previewDesc) previewDesc.textContent = descVal || '이벤트 설명이 여기에 표시됩니다.';
    if (previewStructured) previewStructured.textContent = detailVal || '';
    if (previewStructuredWrap) previewStructuredWrap.classList.toggle('hidden', !detailVal);

    refreshIcons();
  };

  root.querySelectorAll('[data-pm-chip-group]').forEach(group => {
    group.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-pm-chip]');
      if (!chip || !group.contains(chip)) return;
      group.querySelectorAll('[data-pm-chip]').forEach(btn => {
        btn.classList.remove('is-active');
        btn.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('is-active');
      chip.setAttribute('aria-pressed', 'true');
      syncPreview();
    });
  });

  root.querySelectorAll('[data-pm-template]').forEach(btn => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('[data-pm-template]').forEach(el => el.classList.remove('is-active'));
      btn.classList.add('is-active');
      const key = btn.getAttribute('data-pm-template');
      const tpl = templateMeta[key];
      if (!tpl) return;

      const titleInput = root.querySelector('[data-pm-field="title"]');
      const descInput = root.querySelector('[data-pm-field="description"]');
      const detailInput = root.querySelector('[data-pm-field="details"]');
      if (titleInput) titleInput.value = tpl.title;
      if (descInput) descInput.value = tpl.description;
      if (detailInput) detailInput.value = tpl.details;

      setActiveChip('event-type', 'data-preview-event-type', tpl.type);
      setActiveChip('visibility', 'data-preview-visibility', tpl.vis);
      syncPreview();
    });
  });

  root.querySelectorAll('[data-pm-field="title"], [data-pm-field="description"], [data-pm-field="details"]').forEach(el => {
    el.addEventListener('input', syncPreview);
  });

  root.querySelector('[data-pm-action="draft"]')?.addEventListener('click', () => {
    window.ordoToast?.('임시 저장되었습니다(프로토타입)', 'ok');
  });

  root.querySelector('[data-pm-action="publish"]')?.addEventListener('click', () => {
    window.ordoToast?.('타임라인에 반영되었습니다', 'ok');
    setTimeout(() => { location.hash = 'admin-audit'; }, 600);
  });

  syncPreview();
})();

/* ============== 리포트 센터: 필터 탭 ============== */
document.querySelectorAll('.filter-tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-tab').forEach(b => {
      b.classList.remove('bg-brand-primary','text-white','active');
      b.classList.add('bg-white','border','border-bd-default','text-tx-secondary');
    });
    btn.classList.add('bg-brand-primary','text-white','active');
    btn.classList.remove('bg-white','border','border-bd-default','text-tx-secondary');
  });
});

/* ============== 뷰포트 전환 감지 — 드로어/드롭다운 자동 정리 ============== */


/* ============== [v1.1.0] 초기 role UI 적용 + 라우팅 ============== */
applyRoleUI();
navigate(location.hash || '#landing');
refreshIcons();

/* ============================================================
   [v1.3.0 — T3] 관리자 의뢰 접수함 데이터 + 렌더
   ============================================================ */


if (/^#?admin-(intake-queue|approvals|projects|partners|assignments|audit)/.test(location.hash)) {
  window.navigate(location.hash);
}

/* ================================================================
   [v1.5.0 — T5] 작업자 데이터 + 렌더
   ================================================================ */


function renderModuleRouteScreens(id){if(!moduleCards().length)return;if(!id||id==='dashboard')renderDashboard();if(!id||id==='project')renderProject();if(!id||id==='approvals')renderApprovalsScreen();if(!id||id==='worker-home')renderWorkerHome();if(!id||id==='worker-cards')renderWorkerCardsScreen();if(!id||id==='admin-home')renderAdminHome();if(!id||id==='admin-projects')renderAdminProjects();if(!id||id==='admin-cards')renderAdminCardsScreen();if(!id||id==='admin-team')renderAdminTeam();if(!id||id==='admin-audit')renderAuditTimeline();if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
renderModuleRouteScreens((location.hash||'').replace('#','').split('?')[0]);

window.formatSLA = formatSLA;

// 간단 토스트


const ORDO_OFFICIAL_CONTACT_URL = '';
let inquiryReturnHash = '#landing';
let inquiryLastTrigger = null;
let inquiryBodyOverflow = '';

function initInquiryForms(){
  const inquiryMessage = '도입 문의 접수 기능은 준비 중입니다. 임시 운영 단계에서는 공식 문의 채널 또는 확정된 고객지원 채널로 연결됩니다.';
  const officialContactMessage = '공식 채널 연결 URL이 준비 중입니다.';
  const notify = (message, tone = 'ok') => {
    if (window.ordoToast) window.ordoToast(message, tone);
    else alert(message);
  };

  const getReturnHash = () => {
    const current = location.hash || '';
    if (current && current !== '#inquiry') return current;
    const active = document.querySelector('.screen.active');
    const activeId = active?.id?.replace(/^screen-/, '');
    return activeId && activeId !== 'inquiry' ? `#${activeId}` : '#landing';
  };

  const modal = document.getElementById('inquiryModal');
  const isOpen = () => !!modal && !modal.classList.contains('hidden');

  window.isInquiryModalOpen = isOpen;
  window.openInquiryModal = (options = {}) => {
    if (!modal) return;
    inquiryLastTrigger = options.trigger || document.activeElement;
    inquiryReturnHash = options.returnHash || getReturnHash();
    if (options.syncHash !== false && location.hash !== '#inquiry') {
      history.pushState(null, '', '#inquiry');
    }
    if (!isOpen()) {
      inquiryBodyOverflow = document.body.style.overflow || '';
      document.body.style.overflow = 'hidden';
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');
    modal.setAttribute('aria-hidden', 'false');
    if (typeof refreshIcons === 'function') refreshIcons();
    else if (window.lucide?.createIcons) window.lucide.createIcons();
    setTimeout(() => {
      modal.querySelector('input, select, textarea, button, a')?.focus();
    }, 0);
  };

  window.closeInquiryModal = (options = {}) => {
    if (!modal || !isOpen()) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = inquiryBodyOverflow;
    if (options.restoreHash !== false && location.hash === '#inquiry') {
      history.replaceState(null, '', inquiryReturnHash || '#landing');
    }
    if (options.restoreFocus !== false && inquiryLastTrigger?.focus) {
      inquiryLastTrigger.focus();
    }
  };

  document.querySelectorAll('[data-inquiry-modal]').forEach(link => {
    if (link.dataset.inquiryModalInit === '1') return;
    link.dataset.inquiryModalInit = '1';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.openInquiryModal({ trigger: link, syncHash: true });
    });
  });

  modal?.querySelectorAll('[data-inquiry-close]').forEach(close => {
    if (close.dataset.inquiryCloseInit === '1') return;
    close.dataset.inquiryCloseInit = '1';
    close.addEventListener('click', () => window.closeInquiryModal());
  });

  if (!window._inquiryModalKeyInit) {
    window._inquiryModalKeyInit = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && window.isInquiryModalOpen?.()) {
        window.closeInquiryModal();
      }
    });
  }

  document.querySelectorAll('[data-official-contact]').forEach(link => {
    if (link.dataset.officialContactInit === '1') return;
    link.dataset.officialContactInit = '1';
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (ORDO_OFFICIAL_CONTACT_URL.trim()) {
        window.open(ORDO_OFFICIAL_CONTACT_URL, '_blank', 'noopener,noreferrer');
        return;
      }
      notify(officialContactMessage, 'warn');
    });
  });

  document.querySelectorAll('form[data-inquiry-form]').forEach(form => {
    if (form.dataset.inquiryFormInit === '1') return;
    form.dataset.inquiryFormInit = '1';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      notify(inquiryMessage, 'ok');
    });
  });

  if (location.hash === '#inquiry') {
    if (!document.querySelector('.screen.active')) navigate('#landing');
    window.openInquiryModal({ syncHash: false, returnHash: getReturnHash() });
  }
}
window.initInquiryForms = initInquiryForms;

function initSupportForms(){
  const message = '문의 접수 기능은 준비 중입니다. 고객지원 채널 확정 후 연결됩니다.';
  document.querySelectorAll('form[data-support-form]').forEach(form => {
    if (form.dataset.supportFormInit === '1') return;
    form.dataset.supportFormInit = '1';
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (window.ordoToast) window.ordoToast(message, 'ok');
      else alert(message);
    });
  });
}
window.initSupportForms = initSupportForms;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    initSupportForms();
    initInquiryForms();
  });
} else {
  initSupportForms();
  initInquiryForms();
}
// (2) 관리자 "PM 지정" → ORDO_PROJECTS push + 클라이언트 홈 동기화
// pm-pick 클릭 핸들러 재정의
(function rewirePmPick(){
  document.querySelectorAll('.pm-pick').forEach(b => {
    const clone = b.cloneNode(true); b.parentNode.replaceChild(clone, b);
    clone.addEventListener('click', () => {
      const pm = clone.getAttribute('data-pm');
      document.getElementById('pmAssignModal')?.classList.add('hidden');
      // 현재 선택된 intake → project로 전환
      const curId = window._currentIntakeId;
      let cur = null;
      try { cur = (typeof INTAKE_DATA !== 'undefined') ? INTAKE_DATA.find(x => x.id === curId) : null; } catch(e){}
      if (cur) {
        const newPrj = {
          id: 'PJ-' + (9000 + window.ORDO_PROJECTS.length),
          name: cur.title, company: cur.company, pm: pm + ' PM',
          health:'ok', stage:'제안', progress: 5, contract: cur.budget,
          _createdAt: Date.now()
        };
        window.ORDO_PROJECTS.push(newPrj);
        // intake 상태 갱신
        cur.status = '계약대기'; cur.assignedPm = pm + ' PM';
      }
      ordoToast(`${pm} PM을 배정했습니다. 클라이언트 홈에 프로젝트 카드가 추가됩니다.`, 'ok');
    });
  });
})();

// (3) 작업자 제출 → ORDO_SUBMISSIONS push + 리포트 센터 / 승인 감독 반영
document.getElementById('wkSubmitConfirm')?.addEventListener('click', () => {
  const t = WK_TASK_DATA.find(x => window._currentWkTaskId ? x.id === window._currentWkTaskId : true) || WK_TASK_DATA[0];
  const newSub = {
    id: 'WS-' + (600 + window.ORDO_SUBMISSIONS.length),
    status:'reviewing', title: t.title + ' (제출본)', version:'v1.0',
    submittedAt: '방금 전', remaining:'검토 기한 24h 남음',
    files:['제출본.pdf'], comment:'작업자 제출',
    feedback:null,
    history:[{v:'v1.0', date:'방금', who:'나', what:'제출 (검토중)', state:'current'}],
    project: t.project
  };
  window.ORDO_SUBMISSIONS.push(newSub);
  WK_SUB_DATA.unshift(newSub);
  closeSheet('wkSubmitSheet');
    ordoToast('제출되었습니다. 클라이언트·PM 양쪽에 동기화됩니다.', 'ok');
});

// 작업자 Task 선택 시 현재 ID 저장
(function _hookWkTaskId(){
  const _orig = selectWkTask;
  window.selectWkTask = function(id, auto){ window._currentWkTaskId = id; return _orig(id, auto); };
})();

/* ================================================================
   [v1.6.0 — T6] 알림 category 프리셋 (역할별 default 필터)
   ================================================================ */
window.ORDO_NOTIF_CATEGORIES = {
  admin:  ['intake','escalation','partner_onboarding','contract_expiry'],
  client: ['approval_request','change_request','submission'],
  worker: ['assignment','submission_feedback','blocker_response']
};


/* ================================================================
   [v2.1.0 — T8] screen-admin-project-detail 탭 전환
   ================================================================ */
document.querySelectorAll('#screen-admin-project-detail [data-apd-tab]').forEach(btn => {
  btn.addEventListener('click', () => {
    const id = btn.getAttribute('data-apd-tab');
    document.querySelectorAll('#screen-admin-project-detail .apd-tab').forEach(b => {
      b.classList.remove('active','text-tx-primary','border-brand-primary');
      b.classList.add('text-tx-tertiary','border-transparent','font-medium');
      b.classList.remove('font-semibold');
    });
    btn.classList.add('active','text-tx-primary','border-brand-primary','font-semibold');
    btn.classList.remove('text-tx-tertiary','border-transparent','font-medium');
    document.querySelectorAll('#screen-admin-project-detail .apd-panel').forEach(p => p.classList.add('hidden'));
    document.querySelector(`#screen-admin-project-detail [data-apd-panel="${id}"]`)?.classList.remove('hidden');
    refreshIcons();
  });
});
document.getElementById('apdSwapPm')?.addEventListener('click', () => window.ordoToast?.('PM 교체 제안을 접수했습니다','ok'));
document.getElementById('apdExtendContract')?.addEventListener('click', () => window.ordoToast?.('계약 연장 검토를 요청했습니다','ok'));
document.getElementById('apdEmergencyIntervene')?.addEventListener('click', () => window.ordoToast?.('긴급 개입이 발동되었습니다 — PM/클라이언트에 즉시 통보','crit'));

/* ================================================================
   [v2.1.0 — T8] screen-worker-task-detail 딥링크/액션
   - 작업자 Task 클릭 → window._currentTaskId 저장
   - #worker-cards 진입 시 상세 타이틀 갱신
   ================================================================ */
(function hookTaskDetailNav(){
  // wk-task-item 클릭 시 _currentTaskId 저장
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.wk-task-item');
    if (btn) {
      const id = btn.getAttribute('data-wk-task');
      window._currentTaskId = id;
    }
  });
  // 해시 변경 시 task-detail 진입 → 타이틀 갱신
  function updateTaskDetail(){
    const raw = (location.hash || '').replace('#','').split('?')[0];
    if (raw !== 'worker-task-detail') return;
    const id = window._currentTaskId;
    try {
      if (id && typeof WK_TASK_DATA !== 'undefined') {
        const t = WK_TASK_DATA.find(x => x.id === id);
        if (t) {
          const titleEl = document.getElementById('wkTaskDetailTitle'); if (titleEl) titleEl.textContent = t.title;
          const metaEl = document.getElementById('wkTaskDetailMeta'); if (metaEl) metaEl.textContent = `마감 ${t.deadline||'—'} · PM ${t.pm||'—'}`;
        }
      }
    } catch(e){}
  }
  window.addEventListener('hashchange', updateTaskDetail);
  updateTaskDetail();
})();
document.getElementById('wkTdSubmit')?.addEventListener('click', () => {
  const sheet = document.getElementById('wkSubmitSheet');
  if (sheet) sheet.classList.remove('hidden');
  else window.ordoToast?.('제출 시트를 준비 중입니다','warn');
});
document.getElementById('wkTdAsk')?.addEventListener('click', () => {
  const sheet = document.getElementById('wkAskSheet');
  if (sheet) sheet.classList.remove('hidden');
  else window.ordoToast?.('질문 시트를 준비 중입니다','warn');
});
document.getElementById('wkTdBlocker')?.addEventListener('click', () => {
  const sheet = document.getElementById('wkBlockerSheet');
  if (sheet) sheet.classList.remove('hidden');
  else window.ordoToast?.('블로커 시트를 준비 중입니다','warn');
});

/* ================================================================
  [Landing] Floating header scroll state
  ================================================================ */
(function initLandingFloatingHeader(){
  if (window.__ordoLandingFloatingHeaderInit) return;
  window.__ordoLandingFloatingHeaderInit = true;

  const landing = document.querySelector('#screen-landing.landing-dark');
  const header = landing?.querySelector('[data-landing-header]');
  const inner = header?.querySelector('.landing-floating-header-inner');
  const navLinks = Array.from(landing?.querySelectorAll('.landing-nav-link[href^="#"]') || []);
  if (!landing || !header || !inner) return;

  const navGroups = LANDING_NAV_GROUPS;
  const sections = [...new Set(Object.values(navGroups).flat())]
    .map(id => document.getElementById(id))
    .filter(Boolean);
  let ticking = false;

  function updateActiveNav() {
    if (!sections.length) return;
    const forcedId = window.__ordoLandingScrollTarget;
    if (forcedId && LANDING_SECTION_HASHES.has(forcedId)) {
      syncLandingNavActive(forcedId);
      return;
    }
    const headerOffset = getLandingNavActivationOffset();
    let currentId = sections[0].id;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= headerOffset) currentId = section.id;
    }
    syncLandingNavActive(currentId);
  }

  function updateHeaderState() {
    const visible = landing.getClientRects().length > 0 && getComputedStyle(landing).display !== 'none';
    if (visible && window.scrollY > 24) document.body.classList.add('landing-header-scrolled');
    else if (!visible || window.scrollY <= 12) document.body.classList.remove('landing-header-scrolled');
    if (visible) updateActiveNav();
    ticking = false;
  }

  function requestHeaderStateUpdate() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(updateHeaderState);
  }

  window.addEventListener('scroll', requestHeaderStateUpdate, { passive: true });
  window.addEventListener('resize', updateHeaderState, { passive: true });
  window.addEventListener('hashchange', updateHeaderState);
  window.addEventListener('ordo:landing-nav-sync', updateHeaderState);
  updateHeaderState();

  inner.addEventListener('pointermove', (event) => {
    const rect = inner.getBoundingClientRect();
    inner.style.setProperty('--header-mx', `${event.clientX - rect.left}px`);
    inner.style.setProperty('--header-my', `${event.clientY - rect.top}px`);
  });
  inner.addEventListener('pointerleave', () => {
    inner.style.setProperty('--header-mx', '50%');
    inner.style.setProperty('--header-my', '50%');
  });
})();

/* ================================================================
  [Landing] Liquid-glass pointer reactive layer (scoped to landing)
  ================================================================ */
(function initLandingLiquidReactive(){
  const landing = document.querySelector('#screen-landing.landing-dark');
  if (!landing) return;

  const interactiveSelector = [
    '.landing-cta',
    '.landing-demo-shell',
    '.landing-demo-browserbar',
    '[data-liquid-card]',
    '.landing-pain-card',
    '.landing-odds-card',
    '.landing-chain-card',
    '.landing-gap-card',
    '.landing-stage-card',
    '.landing-rail-item',
    '.landing-principle-compact',
    '.landing-adoption-panel',
    '.landing-faq-item'
  ].join(', ');
  const interactiveNodes = Array.from(landing.querySelectorAll(interactiveSelector))
    .filter((node) => !node.closest('#odds'));
  if (!interactiveNodes.length) return;
  interactiveNodes.forEach((node) => node.classList.add('landing-liquid-interactive'));

  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerQuery = window.matchMedia('(hover: none), (pointer: coarse)');
  const hasPointerSupport = 'PointerEvent' in window;

  let reactiveEnabled = false;
  let landingRaf = 0;
  let landingPointerX = window.innerWidth * 0.62;
  let landingPointerY = window.innerHeight * 0.24;

  const cardStates = new WeakMap();
  interactiveNodes.forEach((node) => {
    cardStates.set(node, { raf: 0, x: 0, y: 0 });
  });

  const setLandingVars = (mx, my, rx, ry) => {
    landing.style.setProperty('--landing-mx', `${mx.toFixed(2)}%`);
    landing.style.setProperty('--landing-my', `${my.toFixed(2)}%`);
    landing.style.setProperty('--landing-rx', rx.toFixed(4));
    landing.style.setProperty('--landing-ry', ry.toFixed(4));
  };

  const resetLandingVars = () => {
    setLandingVars(62, 24, 0, 0);
  };

  const queueLandingUpdate = () => {
    if (landingRaf) return;
    landingRaf = requestAnimationFrame(() => {
      landingRaf = 0;
      if (!reactiveEnabled) return;
      const rect = landing.getBoundingClientRect();
      const width = Math.max(rect.width, 1);
      const height = Math.max(rect.height, 1);
      const px = ((landingPointerX - rect.left) / width) * 100;
      const py = ((landingPointerY - rect.top) / height) * 100;
      const mx = Math.max(0, Math.min(100, px));
      const my = Math.max(0, Math.min(100, py));
      const rx = (mx - 50) / 50;
      const ry = (my - 50) / 50;
      setLandingVars(mx, my, rx, ry);
    });
  };

  const resetCardVars = (node) => {
    node.style.setProperty('--card-mx', '50%');
    node.style.setProperty('--card-my', '50%');
    node.style.setProperty('--card-rx', '0');
    node.style.setProperty('--card-ry', '0');
    if (node.classList.contains('landing-cta')) {
      node.style.removeProperty('--cta-lx');
      node.style.removeProperty('--cta-ly');
    }
  };

  const applyCardVars = (node, state) => {
    state.raf = 0;
    if (!reactiveEnabled) return;
    const rect = node.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    const px = ((state.x - rect.left) / width) * 100;
    const py = ((state.y - rect.top) / height) * 100;
    const mx = Math.max(0, Math.min(100, px));
    const my = Math.max(0, Math.min(100, py));
    const rx = (mx - 50) / 50;
    const ry = (my - 50) / 50;

    node.style.setProperty('--card-mx', `${mx.toFixed(2)}%`);
    node.style.setProperty('--card-my', `${my.toFixed(2)}%`);
    node.style.setProperty('--card-rx', rx.toFixed(4));
    node.style.setProperty('--card-ry', ry.toFixed(4));

    if (node.classList.contains('landing-cta')) {
      const lx = Math.max(0, Math.min(rect.width, state.x - rect.left));
      const ly = Math.max(0, Math.min(rect.height, state.y - rect.top));
      node.style.setProperty('--cta-lx', `${lx.toFixed(1)}px`);
      node.style.setProperty('--cta-ly', `${ly.toFixed(1)}px`);
    }
  };

  const queueCardUpdate = (node, state) => {
    if (state.raf) return;
    state.raf = requestAnimationFrame(() => applyCardVars(node, state));
  };

  const onLandingPointerMove = (event) => {
    if (!reactiveEnabled) return;
    landingPointerX = event.clientX;
    landingPointerY = event.clientY;
    queueLandingUpdate();
  };

  const onLandingPointerLeave = () => {
    if (!reactiveEnabled) return;
    const rect = landing.getBoundingClientRect();
    landingPointerX = rect.left + rect.width * 0.62;
    landingPointerY = rect.top + rect.height * 0.24;
    queueLandingUpdate();
  };

  const onCardPointerMove = (event) => {
    if (!reactiveEnabled) return;
    const node = event.currentTarget;
    const state = cardStates.get(node);
    if (!state) return;
    state.x = event.clientX;
    state.y = event.clientY;
    node.classList.add('is-liquid-active');
    queueCardUpdate(node, state);
  };

  const onCardPointerLeave = (event) => {
    const node = event.currentTarget;
    node.classList.remove('is-liquid-active');
    resetCardVars(node);
  };

  const setReactiveState = (enabled) => {
    reactiveEnabled = enabled;
    landing.classList.toggle('landing-reactive-disabled', !enabled);
    if (!enabled) {
      resetLandingVars();
      interactiveNodes.forEach((node) => {
        node.classList.remove('is-liquid-active');
        resetCardVars(node);
      });
      return;
    }
    queueLandingUpdate();
  };

  const evaluateMotionPolicy = () => {
    const shouldDisable = !hasPointerSupport || reduceMotionQuery.matches || coarsePointerQuery.matches;
    setReactiveState(!shouldDisable);
  };

  const bindMediaChange = (mql, handler) => {
    if (typeof mql.addEventListener === 'function') mql.addEventListener('change', handler);
    else if (typeof mql.addListener === 'function') mql.addListener(handler);
  };

  landing.addEventListener('pointermove', onLandingPointerMove, { passive: true });
  landing.addEventListener('pointerenter', onLandingPointerMove, { passive: true });
  landing.addEventListener('pointerleave', onLandingPointerLeave, { passive: true });
  window.addEventListener('resize', queueLandingUpdate, { passive: true });
  interactiveNodes.forEach((node) => {
    node.addEventListener('pointermove', onCardPointerMove, { passive: true });
    node.addEventListener('pointerenter', onCardPointerMove, { passive: true });
    node.addEventListener('pointerleave', onCardPointerLeave, { passive: true });
  });
  bindMediaChange(reduceMotionQuery, evaluateMotionPolicy);
  bindMediaChange(coarsePointerQuery, evaluateMotionPolicy);

  evaluateMotionPolicy();
})();

/* ================================================================
  [Landing] Hero cinematic demo autoplay sequence
  ================================================================ */
(function initLandingDemoAutoplay(){
  const landing = document.querySelector('#screen-landing.landing-dark');
  if (!landing) return;
  const demos = Array.from(landing.querySelectorAll('.landing-demo-shell[data-demo-autoplay]'));
  if (!demos.length) return;

  const stageCount = 5;
  const cycleMs = 2600;
  const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerQuery = window.matchMedia('(hover: none), (pointer: coarse)');
  const timers = new Map();
  let autoplayEnabled = true;

  const applyStage = (demo, stage) => {
    const normalized = ((stage % stageCount) + stageCount) % stageCount;
    demo.dataset.demoStage = String(normalized);
    demo.dataset.demoIndex = String(normalized);
    demo.querySelectorAll('.landing-demo-step').forEach((pill, index) => {
      pill.classList.toggle('is-active', index === normalized);
    });
  };

  const tick = (demo) => {
    const current = Number(demo.dataset.demoIndex || '0');
    applyStage(demo, current + 1);
  };

  const stop = (demo) => {
    const timerId = timers.get(demo);
    if (timerId) {
      clearInterval(timerId);
      timers.delete(demo);
    }
  };

  const start = (demo) => {
    stop(demo);
    if (!autoplayEnabled) return;
    const timerId = setInterval(() => tick(demo), cycleMs);
    timers.set(demo, timerId);
  };

  const bindMediaChange = (mql, handler) => {
    if (typeof mql.addEventListener === 'function') mql.addEventListener('change', handler);
    else if (typeof mql.addListener === 'function') mql.addListener(handler);
  };

  const updatePolicy = () => {
    autoplayEnabled = !(reduceMotionQuery.matches || coarsePointerQuery.matches);
    demos.forEach((demo) => {
      if (!autoplayEnabled) {
        stop(demo);
        applyStage(demo, 4);
      } else {
        if (!timers.has(demo)) start(demo);
      }
    });
  };

  demos.forEach((demo) => {
    applyStage(demo, 0);
    demo.addEventListener('pointerenter', () => stop(demo), { passive: true });
    demo.addEventListener('pointerleave', () => start(demo), { passive: true });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) demos.forEach(stop);
    else updatePolicy();
  });

  bindMediaChange(reduceMotionQuery, updatePolicy);
  bindMediaChange(coarsePointerQuery, updatePolicy);
  updatePolicy();
})();

/* ================================================================
  [Landing] Fat-tail dice interaction
  ================================================================ */
(function initOddsDice(){
  const section = document.getElementById('odds');
  if (!section) return;

  const diceEl = section.querySelector('.odds-dice');
  const resultEl = section.querySelector('.odds-result');
  const counterEl = section.querySelector('.odds-counter');
  const rerollBtn = section.querySelector('.odds-reroll');
  if (!diceEl || !resultEl || !counterEl || !rerollBtn) return;

  const OUTCOMES = [
  { face: 1, probability: 0.205, label: '비용 약 347% 이상 초과', multiplier: 'x4.47+', color: '#EF4444', severity: 'critical', copy: '폭주 확률은 6분의 1보다 크며, 이 때의 손실 크기가 4·5·6이 나왔을 때의 절감분을 합친 것보다 훨씬 큽니다.' },
    { face: 2, probability: 0.175, label: '비용 50~200% 초과', multiplier: 'x1.5~3.0', color: '#F97316', severity: 'high', copy: '인접 파급이 시작되는 구간입니다. 작은 지연이 여러 모듈의 재작업으로 번집니다.' },
    { face: 3, probability: 0.195, label: '비용 20~50% 초과', multiplier: 'x1.2~1.5', color: '#EAB308', severity: 'medium', copy: '통제 가능한 초과처럼 보이지만, 명세와 검수 기준이 없으면 쉽게 확장됩니다.' },
    { face: 4, probability: 0.195, label: '비용 10~20% 초과', multiplier: 'x1.1~1.2', color: '#FACC15', severity: 'low', copy: '조기 감지와 승인 기준이 있다면 여기서 멈출 수 있는 구간입니다.' },
    { face: 5, probability: 0.225, label: '예산 내 완료', multiplier: 'x1.0', color: '#22C55E', severity: 'ok', copy: '구조화된 범위와 중간 검수가 작동할 때 가능한 결과입니다.' },
    { face: 6, probability: 0.005, label: '예산+일정 모두 충족', multiplier: '✦ PERFECT', color: '#FFD700', severity: 'perfect', copy: '0.5%의 완전 성공 구간입니다. 운이 아니라 운영 구조가 받쳐줘야 반복됩니다.' }
  ];

  const FACE_TRANSFORMS = {
    1: 'rotateX(-18deg) rotateY(24deg)',
    2: 'rotateX(-18deg) rotateY(204deg)',
    3: 'rotateX(-18deg) rotateY(114deg)',
    4: 'rotateX(-18deg) rotateY(-66deg)',
    5: 'rotateX(-108deg) rotateY(24deg)',
    6: 'rotateX(72deg) rotateY(24deg)'
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let totalRolls = 0;
  let budgetOk = 0;
  let perfectOk = 0;
  let rolling = false;

  function weightedRandom(){
    const r = Math.random();
    let cumulative = 0;
    for (const outcome of OUTCOMES) {
      cumulative += outcome.probability;
      if (r <= cumulative) return outcome;
    }
    return OUTCOMES[OUTCOMES.length - 1];
  }

  function updateCounter(){
    counterEl.textContent = `${totalRolls}회 중, 예산 내 완료: ${budgetOk}회 · 예산+일정 동시 달성: ${perfectOk}회`;
  }

  function showResult(outcome){
    resultEl.hidden = false;
    resultEl.style.setProperty('--odds-result-color', outcome.color);
    resultEl.querySelector('.odds-face').textContent = outcome.face;
    resultEl.querySelector('.odds-label').textContent = outcome.label;
    resultEl.querySelector('.odds-multiplier').textContent = outcome.multiplier;
    resultEl.querySelector('.odds-copy').textContent = outcome.copy;
    diceEl.dataset.face = String(outcome.face);
    diceEl.style.transform = FACE_TRANSFORMS[outcome.face] || FACE_TRANSFORMS[5];
  }

  function finishRoll(outcome){
    diceEl.classList.remove('is-rolling');
    totalRolls += 1;
    if (outcome.face >= 5) budgetOk += 1;
    if (outcome.face === 6) perfectOk += 1;
    showResult(outcome);
    updateCounter();
    rolling = false;
  }

  function roll(){
    if (rolling) return;
    rolling = true;
    const outcome = weightedRandom();
    resultEl.hidden = true;
    if (reduceMotion.matches) {
      finishRoll(outcome);
      return;
    }
    diceEl.classList.add('is-rolling');
    window.setTimeout(() => finishRoll(outcome), 800);
  }

  showResult(OUTCOMES[2]);

  rerollBtn.addEventListener('click', roll);
  updateCounter();
})();

/* ================================================================
  [Landing] Chain reaction scroll interaction
  ================================================================ */
(function initChainReaction(){
  const section = document.getElementById('chain');
  if (!section) return;
  const diagram = section.querySelector('.chain-diagram');
  const caption = section.querySelector('.chain-caption');
  const costText = section.querySelector('.chain-cost-text');
  if (!diagram || !caption) return;

  const stages = [
    { threshold: 0, className: 'chain-stage-1', cost: 'x1.0', caption: '단일 장애 — 인증 모듈에서 버그가 발생합니다. 아직은 국소적 문제입니다.' },
    { threshold: 0.42, className: 'chain-stage-2', cost: 'x1.5~2.0', caption: '인접 파급 — API 서버와 DB 스키마로 영향이 번집니다. 비용이 1.5~2배로 뛰기 시작합니다.' },
    { threshold: 0.68, className: 'chain-stage-3', cost: 'x4.47+', caption: '전면 확산 — 프론트엔드, 결제 시스템, 배치 처리까지 전부 건드려야 합니다. 비용은 4배 이상, 최악의 경우 20배.' }
  ];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let ticking = false;

  function getProgress(){
    const rect = section.getBoundingClientRect();
    const viewH = window.innerHeight || document.documentElement.clientHeight;
    const total = rect.height + viewH;
    const scrolled = viewH - rect.top;
    return Math.max(0, Math.min(1, scrolled / total));
  }

  function applyStage(stage){
    diagram.classList.remove('chain-stage-0', 'chain-stage-1', 'chain-stage-2', 'chain-stage-3');
    diagram.classList.add(stage.className);
    if (costText) costText.textContent = stage.cost;
    caption.textContent = stage.caption;
  }

  function update(){
    if (reduceMotion.matches) {
      applyStage(stages[2]);
      return;
    }
    const progress = getProgress();
    let active = stages[0];
    stages.forEach((stage) => {
      if (progress >= stage.threshold) active = stage;
    });
    applyStage(active);
  }

  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      update();
      ticking = false;
    });
  }, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
})();

/* ================================================================
  [Landing] FAQ accordion
  ================================================================ */
(function initFaqAccordion(){
  const faqItems = Array.from(document.querySelectorAll('#faq details.landing-faq-item'));
  if (!faqItems.length) return;

  faqItems.forEach((item, index) => {
    if (index === 0) item.open = true;
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });
})();

/* ================================================================
  [Landing] Gap dual-chain entry animation
  ================================================================ */
(function initGapAnimation(){
  const section = document.getElementById('gap');
  if (!section) return;
  const svg = section.querySelector('.landing-gap-flow');
  const conclusion = section.querySelector('.gap-conclusion');
  if (!svg) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (reduceMotion.matches) {
    svg.classList.remove('gap-anim-idle');
    svg.classList.add('gap-anim-active');
    if (conclusion) conclusion.classList.add('gap-conclusion-visible');
    return;
  }

  let hasPlayed = false;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasPlayed) {
          hasPlayed = true;
          svg.classList.remove('gap-anim-idle');
          svg.classList.add('gap-anim-active');
          if (conclusion) {
            window.setTimeout(() => {
              conclusion.classList.add('gap-conclusion-visible');
            }, 2000);
          }
          observer.disconnect();
        }
      });
    }, { threshold: 0.4 });
    observer.observe(section);
  } else {
    svg.classList.remove('gap-anim-idle');
    svg.classList.add('gap-anim-active');
    if (conclusion) conclusion.classList.add('gap-conclusion-visible');
  }
})();

/* ================================================================
   [v2.0.0 — T7] 테스트 시나리오 힌트 (주석)
   ================================================================
  [시나리오 1] 외부 채널 의뢰 구조화 등록 → 접수함 반영
    1. DEV 바 role=admin → #admin-cards 진입
    2. 좌측 리스트 신규 건 선택 후 상세 확인
    3. 상단 "신규 카드 작성" 클릭 시 #admin-cards 진입 확인
    4. 취소/돌아가기 시 관리자 타임라인으로 복귀 확인
   [시나리오 2] PM 지정 → 클라이언트 홈 프로젝트 카드 추가
     1. role=admin → 접수함 → 아이템 선택 → [PM 지정] → PM 선택
     2. 토스트 확인
     3. role=client → 홈 → 진행 프로젝트 리스트 확인
   [시나리오 3] 작업자 Task 제출 → 양쪽 반영
     1. role=worker → 내 작업 → Task 선택 → [제출하기] → 제출
     2. 토스트 확인
     3. role=worker → 제출함 → 리스트 최상단 확인 (reviewing)
   ================================================================ */


