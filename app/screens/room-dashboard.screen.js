// SCREEN LAYER - ROOM DASHBOARD
// 대시보드 허브에서 보이는 긴급 조치, 활동 피드, 주간 리포트, 추천 카드 렌더링을 담당한다.
// 데이터 조회와 집계는 app/repos/room.repo.js helper를 사용하고, 이 파일은 화면에 그리는 일만 맡는다.
// 기존 라우터와 main.js 호출부 호환을 위해 함수 이름은 전역에 유지한다.
function formatDashboardToday(date = new Date()){
  try {
    return new Intl.DateTimeFormat('ko-KR', {
      timeZone: 'Asia/Seoul',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  } catch (e) {
    return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일`;
  }
}

function updateDashboardActionSummary(count){
  const dateEl = document.getElementById('dashboardCurrentDate');
  const countEl = document.getElementById('dashboardUrgentCount');
  if (dateEl) dateEl.textContent = '오늘';
  if (countEl) countEl.textContent = `${count}건`;
  const urgentBadge = document.getElementById('dashboardUrgentBadge');
  if (urgentBadge) {
    const pending = typeof getSortedPendingActions === 'function'
      ? getSortedPendingActions(ORDO_ROOM_DATA.actions || [], ORDO_ROOM_DATA.projects || [])
      : [];
    const critCount = pending.filter(a => a.tone === 'crit').length;
    if (critCount > 0) {
      urgentBadge.innerHTML = '<span class="dot bg-st-critfg"></span>긴급 ' + critCount;
      urgentBadge.classList.remove('hidden');
    } else {
      urgentBadge.classList.add('hidden');
    }
  }
}

function renderDashboardUrgentCards(){
  const mount = document.getElementById('dashboardUrgentCards');
  if (!mount) return;
  const pendingActions = typeof getSortedPendingActions === 'function' ? getSortedPendingActions(ORDO_ROOM_DATA.actions || [], ORDO_ROOM_DATA.projects || []) : [];
  const cards = typeof getDashboardPendingActionCards === 'function' ? getDashboardPendingActionCards(3) : pendingActions.slice(0, 3);
  updateDashboardActionSummary(pendingActions.length);
  const toneMap = {
    crit: { badgeBg:'bg-st-critbg', badgeBd:'border-st-critbd', badgeFg:'text-st-critfg', bar:'bg-st-critfg', label:'승인 대기' },
    warn: { badgeBg:'bg-st-warnbg', badgeBd:'border-st-warnbd', badgeFg:'text-st-warnfg', bar:'bg-st-warnfg', label:'변경 요청' },
    pend: { badgeBg:'bg-st-pendbg', badgeBd:'border-st-pendbd', badgeFg:'text-st-pendfg', bar:'bg-st-pendfg', label:'피드백' }
  };
  const stateLabel = (c) => (c.statusLabel || ((c.status || c.state) === 'client-confirm-pending' ? '컨펌 대기' : (toneMap[c.tone]?.label || '검토')));
  const requestedMeta = (c) => {
    const raw = c.requestedAt || c.createdAt || c.submittedAt;
    const owner = c.owner || c.pm || 'PM';
    return { desktop: owner + ' · ' + (raw || '요청 시점 확인') + ' · ' + (c.relative || '상대시간 확인'), mobile: owner + ' · ' + (c.relative || '요청 시점 확인') };
  };
  if (!cards.length) {
    mount.innerHTML = '<div class="lg:col-span-3 text-center py-8 text-[12px] text-tx-tertiary bg-white border border-bd-default rounded-xl shadow-subtle">현재 응답이 필요한 대기 조치가 없습니다.</div>';
    return;
  }
  mount.innerHTML = cards.map(c => {
    const t = toneMap[c.tone] || toneMap.pend;
    const meta = requestedMeta(c);
    return '<a href="#approvals?item=' + encodeURIComponent(c.id) + '" data-action-room-card="' + c.id + '" data-project-id="' + (c.projectId || '') + '" data-sla-deadline="' + (c.slaDeadline || '') + '" class="action-card group relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis transition shadow-subtle block ordo-c-action-card">' +
      '<span class="bar-l ' + t.bar + '"></span>' +
      '<div class="flex items-center gap-2 mb-2">' +
        '<span class="inline-flex items-center gap-1.5 h-6 px-2 rounded-md ' + t.badgeBg + ' border ' + t.badgeBd + ' ' + t.badgeFg + ' text-[11px] font-semibold">' +
          '<span class="dot ' + t.bar + '"></span>' + stateLabel(c) +
        '</span>' +
        '<span class="text-[12px] text-tx-tertiary truncate">' + (c.project || c.client || '') + '</span>' +
      '</div>' +
      '<p class="text-[14px] lg:text-[15px] text-tx-primary leading-snug">' + c.title + '</p>' +
      '<div class="flex items-center justify-between mt-3 text-[12px] text-tx-secondary">' +
        '<span><span class="hidden sm:inline">' + meta.desktop + '</span><span class="sm:hidden">' + meta.mobile + '</span></span>' +
        '<i data-lucide="chevron-right" class="w-4 h-4 text-tx-tertiary"></i>' +
      '</div>' +
    '</a>';
  }).join('');
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}

function getDashboardEventTimeScore(ev){
  const raw = ev?.occurredAt || ev?.createdAt || ev?.updatedAt || ev?.timestamp || ev?.time || ev?.relative || '';
  const parsed = typeof parseDemoDate === 'function' ? parseDemoDate(raw) : null;
  if (parsed) return parsed.getTime();
  const text = String(raw || '').trim();
  const base = typeof ORDO_DEMO_NOW !== 'undefined' ? ORDO_DEMO_NOW : new Date();
  let m = text.match(/^오늘(?:\s+(\d{1,2}):(\d{2}))?/);
  if (m) return new Date(base.getFullYear(), base.getMonth(), base.getDate(), Number(m[1] || 0), Number(m[2] || 0)).getTime();
  m = text.match(/^어제(?:\s+(\d{1,2}):(\d{2}))?/);
  if (m) return new Date(base.getFullYear(), base.getMonth(), base.getDate() - 1, Number(m[1] || 0), Number(m[2] || 0)).getTime();
  m = text.match(/^(\d+)일 전/);
  if (m) return new Date(base.getFullYear(), base.getMonth(), base.getDate() - Number(m[1]), 0, 0).getTime();
  m = text.match(/^(\d+)주 전/);
  if (m) return new Date(base.getFullYear(), base.getMonth(), base.getDate() - Number(m[1]) * 7, 0, 0).getTime();
  return NaN;
}

function renderDashboardActivityFeed(){
  const mount = document.getElementById('dashboardActivityFeed');
  if (!mount) return;

  const source = ORDO_ROOM_DATA.events || [];
  const ranked = source.map(function(ev, index){
    return { ev, index, score: getDashboardEventTimeScore(ev) };
  });
  const sortable = ranked.length && ranked.every(function(item){ return Number.isFinite(item.score); });
  const events = (sortable
    ? ranked.slice().sort(function(a, b){ return (b.score - a.score) || (a.index - b.index); })
    : ranked).slice(0, 3).map(function(item){ return item.ev; });

  if (!events.length) {
    mount.innerHTML = '<div class="p-4 text-[12px] text-tx-tertiary">표시할 활동이 없습니다.</div>';
    return;
  }

  const iconMap = { '승인':'check-circle-2', '산출물':'file-plus', '리스크':'alert-triangle', '변경 요청':'git-pull-request' };
  const fgMap = { ok:'text-st-okfg', pend:'text-st-pendfg', crit:'text-st-critfg', warn:'text-st-warnfg' };

  mount.innerHTML = events.map(function(ev){
    const eventId = ev.id || ev.eventId || '';
    const projectId = ev.projectId || '';
    const href = '#approvals?eventId=' + encodeURIComponent(eventId) +
      (projectId ? '&projectId=' + encodeURIComponent(projectId) : '');
    return '<a href="' + href + '" data-event-id="' + roomEsc(eventId) + '" data-project-id="' + roomEsc(projectId) + '" class="flex items-start gap-3 p-4 hover:bg-bg-secondary">' +
      '<i data-lucide="' + (iconMap[ev.type] || 'activity') + '" class="w-4 h-4 ' + (fgMap[ev.tone] || 'text-tx-tertiary') + ' mt-0.5"></i>' +
      '<div class="flex-1 min-w-0">' +
        '<div class="text-[11px] text-tx-tertiary">' + roomEsc(ev.time || ev.relative || ev.createdAt || '') + ' · ' + roomEsc(ev.actor || ev.pm || '') + '</div>' +
        '<div class="text-[13px]">' + roomEsc(ev.summary || ev.title || '') + '</div>' +
      '</div>' +
    '</a>';
  }).join('');

  if (window.refreshIcons) window.refreshIcons();
  else if (window.lucide) window.lucide.createIcons();
}

function renderDashboardReports(){
  const mount = document.getElementById('dashboardWeeklyReports');
  if (!mount || typeof getDashboardReports !== 'function') return;
  const reports = getDashboardReports(2);
  if (!reports.length) {
    mount.innerHTML = '<div class="p-4 text-[12px] text-tx-tertiary">표시할 리포트가 없습니다.</div>';
    return;
  }
  const tone = {
    crit: { bg:'bg-st-critbg', bd:'border-st-critbd', fg:'text-st-critfg', icon:'file-warning' },
    warn: { bg:'bg-st-warnbg', bd:'border-st-warnbd', fg:'text-st-warnfg', icon:'file-warning' },
    pend: { bg:'bg-st-pendbg', bd:'border-st-pendbd', fg:'text-st-pendfg', icon:'file-text' },
    ok: { bg:'bg-st-okbg', bd:'border-st-okbd', fg:'text-st-okfg', icon:'file-check-2' }
  };
  mount.innerHTML = reports.map(function(report){
    const t = tone[report.tone] || { bg:'bg-bg-tertiary', bd:'border-bd-default', fg:'text-tx-secondary', icon:'file-text' };
    return '<a href="#approvals?selectedProject=' + encodeURIComponent(report.projectId || '') + '&section=this-week" data-dashboard-report-card data-project-id="' + roomEsc(report.projectId || '') + '" class="flex items-center gap-3 p-4 hover:bg-bg-secondary">' +
      '<div class="w-8 h-8 rounded-md ' + t.bg + ' border ' + t.bd + ' flex items-center justify-center shrink-0"><i data-lucide="' + t.icon + '" class="w-4 h-4 ' + t.fg + '"></i></div>' +
      '<div class="flex-1 min-w-0"><div class="text-[13px] font-semibold truncate">' + roomEsc(report.title) + '</div><div class="text-[11px] text-tx-tertiary">' + roomEsc(report.pm) + ' · ' + roomEsc(formatReportDateLabel(report)) + '</div></div>' +
      '<i data-lucide="chevron-right" class="w-4 h-4 text-tx-tertiary"></i>' +
    '</a>';
  }).join('');
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}

function renderDashboardSuggestions(){
  const mount = document.getElementById('dashboardSuggestions');
  if (!mount) return;
  // 진행 중/대기 카드의 successors 모두 평탄화해서 상위 4개만 노출
  const cards = (window.ORDO_WORK_CARDS || []).filter(c => c.state !== 'done' && c.state !== 'archived');
  const flat = [];
  cards.forEach(c => (c.successors || []).forEach(s => flat.push({
    parentTitle: c.title, parentClient: c.client, parentId: c.id,
    title: s.title, reason: s.reason, pmId: c.pmId || c.requesterId || ORDO_PM_ID_BY_NAME[c.owner] || ''
  })));
  const top = flat.slice(0, 4);
  if (top.length === 0) {
    mount.innerHTML = '<div class="col-span-full text-center py-8 text-[12px] text-tx-tertiary">현재 추천 가능한 후속 업무가 없습니다.</div>';
    return;
  }
  mount.innerHTML = top.map(s => `
    <article data-dashboard-suggestion-card role="button" tabindex="0" aria-label="${s.title} 업무 제안 전체 보기" class="relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 shadow-subtle cursor-pointer transition hover:border-brand-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/60">
      <span class="bar-l bg-st-okfg"></span>
      <div class="flex items-center gap-2 mb-2">
        <span class="inline-flex items-center gap-1.5 h-6 px-2 rounded-md bg-st-okbg border border-st-okbd text-st-okfg text-[11px] font-semibold">
          <span class="dot bg-st-okfg"></span>제안
        </span>
        <span class="text-[12px] text-tx-tertiary truncate">${s.parentClient}</span>
      </div>
      <p class="text-[14px] text-tx-primary leading-snug">${s.title}</p>
      <p class="text-[12px] text-tx-secondary mt-2 leading-relaxed">${s.reason}</p>
      <div class="mt-3 pt-3 border-t border-bd-default flex items-center justify-between">
        <span class="text-[11px] text-tx-tertiary truncate">연관: ${s.parentTitle}</span>
        <button type="button" data-card-action data-pm-connect data-pm-id="${s.pmId || ''}"
          class="h-7 px-2.5 rounded-md text-[11px] font-semibold border border-bd-default bg-white hover:bg-bg-secondary">
          담당자 연결
        </button>
      </div>
    </article>
  `).join('');
  mount.querySelectorAll('[data-dashboard-suggestion-card]').forEach(card => {
    const goSuggestionRoom = () => { location.hash = 'project'; };
    card.addEventListener('click', (e) => {
      if (e.target.closest('a, button, [data-card-action]')) return;
      goSuggestionRoom();
    });
    card.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      goSuggestionRoom();
    });
  });
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}

/* ============== 대시보드 프로젝트 카드 3분화 게이트 ============== */
function openDashboardProjectDetail(card){
  const projectId = card?.getAttribute('data-project-id');
  if (!projectId) return;
  location.hash = 'project-detail?id=' + encodeURIComponent(projectId);
}
document.addEventListener('click', (e) => {
  const card = e.target.closest('[data-project-card]');
  if (!card) return;
  if (e.target.closest('a, button, input, textarea, select, [role="link"], [data-card-action], [data-project-card-link]')) return;
  openDashboardProjectDetail(card);
});
document.addEventListener('keydown', (e) => {
  const card = e.target.closest?.('[data-project-card]');
  if (!card || e.target !== card) return;
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    openDashboardProjectDetail(card);
  }
});
document.addEventListener('click', (e) => {
  const link = e.target.closest('[data-card-action], [data-project-card-link]');
  if (link) e.stopPropagation();
});
function getDashboardRouteHash(el){
  const route = el?.getAttribute?.('data-dashboard-route');
  if (!route) return '';
  const query = (el.getAttribute('data-dashboard-query') || '').replace(/^\?/, '');
  return '#' + route + (query ? '?' + query : '');
}
document.addEventListener('click', (e) => {
  const card = e.target.closest?.('[data-dashboard-route]');
  if (!card) return;
  const actionTarget = e.target.closest('a, button, input, textarea, select, [data-card-action]');
  if (actionTarget && actionTarget !== card) return;
  const next = getDashboardRouteHash(card);
  if (next) location.hash = next;
});
document.addEventListener('keydown', (e) => {
  const card = e.target.closest?.('[data-dashboard-route]');
  if (!card || e.target !== card || card.matches('a, button')) return;
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  const next = getDashboardRouteHash(card);
  if (next) location.hash = next;
});

function renderRoomContext(hash){
  if (typeof renderRound2Rooms === 'function') renderRound2Rooms();
  const query = (hash || location.hash || '').split('?')[1] || '';
  const params = new URLSearchParams(query);
  const selectedProject = params.get('selectedProject') || params.get('projectId');
  const eventId = params.get('eventId');
  const item = params.get('item');
  document.querySelectorAll('[data-room-context]').forEach(el => {
    const parts = [];
    if (selectedProject) parts.push('선택 프로젝트: ' + selectedProject);
    if (eventId) parts.push('연결 이벤트: ' + eventId);
    if (item) parts.push('대기 조치: ' + item);
    el.textContent = parts.join(' · ');
    el.classList.toggle('hidden', parts.length === 0);
  });
}
window.ORDO_ROOM_DASHBOARD_SCREEN = {
  formatDashboardToday,
  updateDashboardActionSummary,
  renderDashboardUrgentCards,
  getDashboardEventTimeScore,
  renderDashboardActivityFeed,
  renderDashboardReports,
  renderDashboardSuggestions,
  openDashboardProjectDetail,
  getDashboardRouteHash,
  renderRoomContext,
};