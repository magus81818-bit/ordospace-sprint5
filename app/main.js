// SERVICE / ROUTER / SCREEN LAYER - TEMPORARY MIXED FILE
// 기존 단일 HTML 하단의 앱 동작 코드를 1차로 분리한 파일이다.
// 지금은 라우터, 역할 서비스, localStorage 상태, 화면 렌더링, UI 조립 코드가 아직 섞여 있다.
// 다음 단계에서 app/router, app/services, app/repos, app/screens, app/ui로 조금씩 이동한다.
// 기능 변경 목적이 아니라 "어떤 코드가 무엇을 담당하는지 보이게 만드는" 관리 목적의 분리다.
/* ============== Lucide 초기화 ============== */
function refreshIcons(){ if (window.lucide) lucide.createIcons(); }
refreshIcons();

/* Role, route, menu, and label config moved to app/config/app.config.js */

/* ============== 쉘 표시/숨김 제어 (role + authOff) ============== */
function setShell(role, authOff) {
  document.body.classList.toggle('auth-off', authOff);
  document.body.classList.toggle('auth-on',  !authOff);
  // role-* 클래스: 항상 하나만
  ROLES.forEach(r => document.body.classList.toggle('role-' + r, r === role));
}

/* ============== 사이드바 / 드로어 메뉴 동적 렌더 ============== */
function badgeClass(tone){
  return ({
    crit:'bg-st-critbg text-st-critfg border-st-critbd',
    warn:'bg-st-warnbg text-st-warnfg border-st-warnbd',
    pend:'bg-st-pendbg text-st-pendfg border-st-pendbd',
    ok:  'bg-st-okbg text-st-okfg border-st-okbd',
    rej: 'bg-st-rejbg text-st-rejfg border-st-rejbd',
  })[tone] || 'bg-bg-tertiary text-tx-secondary border-bd-default';
}
function renderSideMenu(role){
  const nav = document.getElementById('sideMenu');
  if (!nav) return;
  const items = MENU[role] || [];
  nav.innerHTML = items.map(it => {
    const badge = it.badge ? `<span class="ml-auto text-[11px] font-semibold border rounded px-1.5 py-0.5 ${badgeClass(it.badge.tone)}">${it.badge.text}</span>` : '';
    const profileTab = it.profileTab ? ` data-profile-tab="${it.profileTab}"` : '';
    return `<a href="#${it.to}"${profileTab} class="side-link flex items-center gap-3 px-3 py-2 rounded-lg text-tx-secondary hover:bg-bg-secondary" data-match="${it.to}">
      <i data-lucide="${it.icon}" class="w-4 h-4"></i><span>${it.label}</span>${badge}
    </a>`;
  }).join('');
}
function renderDrawerMenu(role){
  const nav = document.getElementById('drawerMenu');
  if (!nav) return;
  const items = MENU[role] || [];
  nav.innerHTML = items.map(it => {
    const badge = it.badge ? `<span class="ml-auto text-[11px] font-semibold border rounded px-1.5 py-0.5 ${badgeClass(it.badge.tone)}">${it.badge.text}</span>` : '';
    const profileTab = it.profileTab ? ` data-profile-tab="${it.profileTab}"` : '';
    return `<a href="#${it.to}"${profileTab} class="drawer-link flex items-center gap-3 px-3 py-3 rounded-lg hover:bg-bg-secondary" data-match="${it.to}">
      <i data-lucide="${it.icon}" class="w-4 h-4"></i>${it.label}${badge}
    </a>`;
  }).join('');
}
function renderProfileBlock(role){
  const p = ROLE_PROFILE[role] || ROLE_PROFILE.client;
  const el1 = document.getElementById('sideProfileInitial'); if (el1) el1.textContent = p.initial;
  const el2 = document.getElementById('sideProfileName');    if (el2) el2.textContent = p.name;
  const el3 = document.getElementById('sideProfileRole');    if (el3) el3.textContent = p.sub;
  // [v2.1.0 — T8] 탑바 / 모바일헤더 아바타 이니셜 동기화
  const tAv = document.getElementById('topbarAvatarInitial'); if (tAv) tAv.textContent = p.initial;
  const mAv = document.getElementById('mHeaderAvatarInitial'); if (mAv) mAv.textContent = p.initial;
  const ppInitial = document.getElementById('profilePanelInitial'); if (ppInitial) ppInitial.textContent = p.initial;
  const ppName = document.getElementById('profilePanelName'); if (ppName) ppName.textContent = p.name;
  const ppRole = document.getElementById('profilePanelRole'); if (ppRole) ppRole.textContent = p.sub;
}

/* [v2.1.0 — T8] 탑바 Primary CTA 렌더 */
function renderTopbarCTA(role){
  const wrap = document.getElementById('topbarPrimaryCta');
  if (!wrap) return;
  const c = ROLE_CTA[role] || ROLE_CTA.client;
  const btnClass = 'h-9 px-3.5 text-[13px] font-semibold bg-brand-primary hover:bg-brand-hover text-white rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap shrink-0';
  if (c.href) {
    wrap.innerHTML = `<a href="${c.href}" class="${btnClass}" aria-label="${c.aria}"><i data-lucide="${c.icon}" class="w-4 h-4"></i><span>${c.label}</span></a>`;
  } else {
    wrap.innerHTML = `<button type="button" data-cta-action="${c.action}" class="${btnClass}" aria-label="${c.aria}"><i data-lucide="${c.icon}" class="w-4 h-4"></i><span>${c.label}</span></button>`;
  }
}

/* [v2.1.0 — T8] 알림 드롭다운 렌더 (#notifList) */
function getNotificationTarget(role, n){
  const category = n?.category || '';
  const maps = {
    admin: { intake:'#admin-cards', escalation:'#admin-cards', partner_onboarding:'#admin-team', contract_expiry:'#admin-projects', system:'#profile' },
    client: { approval_request:'#approvals', change_request:'#approvals', submission:'#approvals', system:'#profile' },
    worker: { assignment:'#worker-cards', submission_feedback:'#worker-cards', blocker_response:'#worker-cards', system:'#profile' }
  };
  return maps[role]?.[category] || '#profile';
}

function renderNotifList(role){
  const ul = document.getElementById('notifList');
  if (!ul) return;
  const items = (window.ORDO_NOTIFICATIONS && window.ORDO_NOTIFICATIONS[role]) || [];
  const toneColor = { crit:'text-st-critfg', warn:'text-st-warnfg', pend:'text-st-pendfg', ok:'text-st-okfg' };
  ul.innerHTML = items.map(n => {
    const iconColor = toneColor[n.tone] || 'text-tx-secondary';
    const unreadBg = n.unread ? 'bg-st-pendbg/30' : '';
    const href = getNotificationTarget(role, n);
    const profileTab = href === '#profile' ? ' data-profile-tab="notif"' : '';
    return `<li class="${unreadBg}" data-notif-category="${n.category||''}">
      <a href="${href}"${profileTab} class="flex gap-2 p-3 hover:bg-bg-secondary">
        <i data-lucide="${n.icon}" class="w-4 h-4 ${iconColor} shrink-0 mt-0.5"></i>
        <div class="flex-1 min-w-0">
          <div class="truncate">${n.title}</div>
          <div class="text-[11px] text-tx-tertiary">${n.sub}</div>
        </div>
      </a>
    </li>`;
  }).join('');
}

/* [v2.1.0 — T8] 모바일 하단 탭바 렌더 (MTAB_MENU[role]) */
function renderMobileTab(role){
  const nav = document.getElementById('mtab');
  if (!nav) return;
  const items = MTAB_MENU[role] || [];
  const badgeTone = { crit:'bg-st-critfg', warn:'bg-st-warnfg', pend:'bg-st-pendfg', ok:'bg-st-okfg' };
  nav.innerHTML = items.map(it => {
    const badge = it.badge ? `<span class="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full ${badgeTone[it.badgeTone]||'bg-st-critfg'} text-white text-[10px] font-semibold inline-flex items-center justify-center">${it.badge}</span>` : '';
    const iconWrap = it.badge
      ? `<div class="relative"><i data-lucide="${it.icon}" class="w-5 h-5"></i>${badge}</div>`
      : `<i data-lucide="${it.icon}" class="w-5 h-5"></i>`;
    const goMy = it.goMy ? 'data-go-my="1"' : '';
    const profileTab = it.profileTab ? `data-profile-tab="${it.profileTab}"` : '';
    const match = it.matchExtra || it.to;
    return `<a href="#${it.to}" data-tab-bar="${match}" ${goMy} ${profileTab} class="mtab-link flex-1 min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-tx-tertiary relative">
      ${iconWrap}<span class="text-[10px] font-medium">${it.label}</span>
    </a>`;
  }).join('');
  // 재바인딩: '더보기' 탭 클릭 시 window._goMy 설정
  nav.querySelectorAll('[data-go-my]').forEach(a => {
    a.addEventListener('click', () => { window._goMy = true; });
  });
}

/* ============== 역할 적용 (UI 전체 갱신) ============== */
function applyRoleUI(){
  const role = window.ORDO_ROLE;
  // [v2.1.0 — T8] FOUC 방지: 렌더 전에 최소 쉘 상태 확정
  if (!document.body.classList.contains('auth-on') && !document.body.classList.contains('auth-off')) {
    setShell(role, true);
  }
  renderSideMenu(role);
  renderDrawerMenu(role);
  renderProfileBlock(role);
  renderTopbarCTA(role);
  renderNotifList(role);
  renderMobileTab(role);
  // DEV role pill 활성화 표시
  document.querySelectorAll('[data-role-switch]').forEach(b => {
    b.classList.toggle('active', b.getAttribute('data-role-switch') === role);
  });
  refreshIcons();
}

/* [v2.1.0 — T8] 탑바 CTA 클릭 핸들러 (이벤트 위임) */
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-cta-action]');
  if (!btn) return;
  const act = btn.getAttribute('data-cta-action');
  if (act === 'openInvitePartner') {
    const sheet = document.getElementById('invitePartnerSheet');
    if (sheet) { sheet.classList.remove('hidden'); sheet.setAttribute('aria-hidden','false'); }
    else { location.hash = 'admin-team'; }
  } else if (act === 'openWorkerAsk') {
    const sheet = document.getElementById('wkAskSheet');
    if (sheet) { sheet.classList.remove('hidden'); sheet.setAttribute('aria-hidden','false'); }
    else { window.ordoToast?.('질문 등록 시트를 준비 중입니다','warn'); }
  }
});
// 동적 렌더되는 #drawerMenu 내부 링크도 드로어 닫기 — 이벤트 위임 사용 (중복 바인딩 방지)
document.getElementById('drawerMenu')?.addEventListener('click', (e) => {
  if (e.target.closest('.drawer-link')) closeDrawerSafe();
});
function closeDrawerSafe(immediate){
  const d = document.getElementById('drawerOverlay');
  const p = d?.querySelector('.drawer');
  p?.classList.remove('open');
  if (immediate) {
    d?.classList.add('hidden');
    if (d) d.style.display = 'none';
    return;
  }
  setTimeout(() => {
    d?.classList.add('hidden');
    if (d) d.style.display = 'none';
  }, 200);
}

/* ============== 해시 기반 라우팅 (가드 포함) ============== */
function isRoleAllowed(id){
  if (AUTH_OFF.has(id)) return true;         // 인증 전은 무시
  if (id === 'forbidden-403') return true;
  if (id === 'components-gallery') {
    // [v2.5.0] DEV 모드 ON일 때만 접근 가능
    return localStorage.getItem('dev_mode') === 'on';
  }
  const el = document.getElementById('screen-' + id);
  if (!el) return false;
  const allowed = (el.getAttribute('data-allowed-roles') || '').trim();
  if (!allowed) return true; // 미지정 → 통과
  return allowed.split(/\s+/).includes(window.ORDO_ROLE);
}

const LANDING_SECTION_HASHES = new Set(['odds','chain','gap','breaks','how','adoption','faq']);
const LANDING_NAV_GROUPS = {
  odds: ['odds', 'chain', 'gap'],
  breaks: ['breaks'],
  how: ['how', 'adoption'],
  faq: ['faq']
};

function getLandingHeaderOffset(){
  const header = document.querySelector('#screen-landing [data-landing-header]');
  return (header?.offsetHeight || 64) + 20;
}

function getLandingNavActivationOffset(){
  return Math.max(getLandingHeaderOffset() + 120, window.innerHeight * 0.42);
}

function getLandingNavRoot(sectionId){
  const id = String(sectionId || '').replace('#','').split('?')[0];
  return Object.keys(LANDING_NAV_GROUPS).find(key => LANDING_NAV_GROUPS[key].includes(id)) || id;
}

function syncLandingNavActive(sectionId){
  const root = getLandingNavRoot(sectionId);
  document.querySelectorAll('#screen-landing .landing-nav-link[href^="#"]').forEach(link => {
    const key = (link.getAttribute('href') || '').replace('#','').split('?')[0];
    link.classList.toggle('is-active', key === root);
    if (key === root) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function scrollLandingSection(hash, options = {}) {
  const raw = (hash || '').replace('#','').split('?')[0];
  if (!LANDING_SECTION_HASHES.has(raw)) return false;
  const landing = document.getElementById('screen-landing');
  const target = document.getElementById(raw);
  if (!landing || !target) return false;

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  landing.classList.add('active');
  setShell(window.ORDO_ROLE, AUTH_OFF.has('landing'));
  document.getElementById('notifPanel')?.classList.add('hidden');

  requestAnimationFrame(() => {
    const top = Math.max(0, window.pageYOffset + target.getBoundingClientRect().top - getLandingHeaderOffset());
    window.__ordoLandingScrollTarget = raw;
    syncLandingNavActive(raw);
    window.scrollTo({ top, behavior: options.instant ? 'auto' : 'smooth' });
    clearTimeout(window.__ordoLandingScrollTargetTimer);
    window.__ordoLandingScrollTargetTimer = setTimeout(() => {
      if (window.__ordoLandingScrollTarget === raw) window.__ordoLandingScrollTarget = '';
      window.dispatchEvent(new Event('ordo:landing-nav-sync'));
    }, options.instant ? 120 : 1100);
  });
  return true;
}

const ROUTE_ALIASES = {};
const SIDE_MATCH_PARENT = {};
function isShellNavMatch(id, match){
  if (!match) return false;
  const parentMatch = SIDE_MATCH_PARENT[id];
  return (match === id) || (parentMatch === match);
}
function getRouteRootFromHref(href){
  return String(href || '').replace(/^#/, '').split('?')[0];
}
function resolveRouteAlias(raw, query){
  const target = ROUTE_ALIASES[raw];
  if (!target) return null;
  const params = new URLSearchParams(query || '');
  if (raw === 'project-timeline-feed') {
    const selectedProject = params.get('selectedProject');
    if (!params.has('projectId') && selectedProject) params.set('projectId', selectedProject);
    params.delete('selectedProject');
  }
  const qs = params.toString();
  return '#' + target + (qs ? '?' + qs : '');
}
function normalizeRouteHash(raw, query){
  const next = resolveRouteAlias(raw, query);
  if (!next) return false;
  location.replace(next);
  return true;
}
function getReportsChangesFallbackHash(id, query){
  return '';
}

function navigate(hash){
  const hashText = (hash || '').replace('#','');
  const raw = hashText.split('?')[0];
  if (raw === 'inquiry') {
    if (document.querySelector('.screen.active') && typeof window.openInquiryModal === 'function') {
      window.openInquiryModal({ syncHash: false });
      return;
    }
  }
  if (scrollLandingSection(raw, { instant: true })) return;
  const query = hashText.split('?').slice(1).join('?');
  if (normalizeRouteHash(raw, query)) return;
  let id = SCREENS.includes(raw) ? raw : 'landing';

  // 가드: 권한 없으면 403
  if (!isRoleAllowed(id)) {
    const fb = document.getElementById('forbiddenRole');
    const roleLabel = ROLE_PROFILE[window.ORDO_ROLE]?.roleLabel || window.ORDO_ROLE || '-';
    if (fb) fb.textContent = roleLabel;
    const fu = document.getElementById('forbiddenUrl');
    if (fu) fu.textContent = '#' + id;
    // [v2.5.0] 멀티롤 계정만 전환 힌트 노출
    const hint = document.getElementById('forbiddenMultiRoleHint');
    const rolesCount = (window._ordoSession?.roles || []).length || 1;
    if (hint) hint.classList.toggle('hidden', rolesCount < 2);
    id = 'forbidden-403';
  }

  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.classList.add('hidden');
  });
  const target = document.getElementById('screen-' + id);
  if (target) {
    target.classList.add('active');
    target.classList.remove('hidden');
  }

  // [v2.1.0 — T8] placeholder 화면은 원칙적으로 존재하지 않음.
  // 혹시라도 .placeholder-screen 이 남아있다면 안내 박스를 렌더(다음 턴 문구 없이).
  if (target?.classList.contains('placeholder-screen') && !target.dataset.rendered) {
    target.innerHTML = `
      <div class="max-w-[680px] mx-auto px-4 py-16 text-center">
        <div class="w-16 h-16 mx-auto rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center mb-5">
          <i data-lucide="layout-dashboard" class="w-8 h-8 text-tx-tertiary"></i>
        </div>
        <h1 class="text-[22px] lg:text-[26px] font-semibold mt-1">${TITLES[id] || id}</h1>
        <p class="text-[12px] text-tx-tertiary mt-1">screen id: <code class="font-mono">${id}</code></p>
      </div>
    `;
    target.dataset.rendered = '1';
  }

  // 쉘 제어
  setShell(window.ORDO_ROLE, AUTH_OFF.has(id));

  // 타이틀/브레드크럼 갱신
  const crumbTrail = ROUTE_BREADCRUMBS[id] || String(CRUMBS[id] || TITLES[id] || '').split(/\s*›\s*/).filter(Boolean);
  const routeTitle = crumbTrail[crumbTrail.length - 1] || TITLES[id] || '';
  const mt = document.getElementById('mTitle'); if (mt) mt.textContent = routeTitle;
  const bc = document.getElementById('breadcrumbTail'); if (bc) bc.textContent = crumbTrail.join(' › ');

  // 사이드바 active
  document.querySelectorAll('.side-link').forEach(a => {
    const m = a.getAttribute('data-match');
    const isMatch = isShellNavMatch(id, m);
    if (isMatch) { a.classList.add('active','bg-bg-tertiary','text-tx-primary','font-semibold'); a.classList.remove('text-tx-secondary'); }
    else { a.classList.remove('active','bg-bg-tertiary','text-tx-primary','font-semibold'); a.classList.add('text-tx-secondary'); }
  });
  // 드로어 active
  document.querySelectorAll('#drawerMenu .drawer-link').forEach(a => {
    const m = a.getAttribute('data-match');
    const isMatch = isShellNavMatch(id, m);
    a.classList.toggle('active', isMatch);
    a.classList.toggle('bg-bg-tertiary', isMatch);
    a.classList.toggle('text-tx-primary', isMatch);
    a.classList.toggle('font-semibold', isMatch);
    a.classList.toggle('text-tx-secondary', !isMatch);
  });
  // 하단 탭바 active (클라이언트 전용 하드코딩)
  document.querySelectorAll('.mtab-link').forEach(a => {
    const m = a.getAttribute('data-tab-bar');
    const match = isShellNavMatch(id, m) || (id === 'profile' && (m === 'profile-notif' || m === 'profile-my'));
    if (match) { a.classList.remove('text-tx-tertiary'); a.classList.add('active','text-brand-primary','font-semibold'); }
    else { a.classList.add('text-tx-tertiary'); a.classList.remove('active','text-brand-primary','font-semibold'); }
  });

  // 문서 진입 시 기본 상세
  if (id === 'documents') {
    const initial = window._pendingDocItem || '1';
    window._pendingDocItem = null;
    selectDoc(initial, window.matchMedia('(min-width:1024px)').matches);
  }
  // [v2.5.0] 진입 훅 통합
  if (id === 'dashboard' && window.ORDO_CLIENT_RENDER_READY && typeof renderDashboard === 'function') {
    renderDashboard();
  }
  if (window.ORDO_CLIENT_RENDER_READY && ['project','approvals','worker-home','worker-cards','admin-home','admin-projects','admin-cards','admin-team','admin-audit'].includes(id) && typeof renderModuleRouteScreens === 'function') {
    renderModuleRouteScreens(id);
  }
  if (id === 'admin-home') {
    const el = document.getElementById('adminKpiWorkCards');
    if (el) {
      const n = (window.ORDO_WORK_CARDS || []).filter(c =>
        ['client-confirm-pending','client-approval','pm-review'].includes(c.state)
      ).length;
      el.textContent = String(n);
    }
  }
  // 프로필 진입 시 출처별 기본 탭 지정
  if (id === 'profile') {
    applyProfileEntryTab();
  }

  // 드롭다운 닫기
  document.getElementById('notifPanel')?.classList.add('hidden');

  window.scrollTo({ top: 0, behavior: 'instant' });
}
window.navigate = navigate;
window.addEventListener('hashchange', () => {
  const raw = (location.hash || '').replace('#','').split('?')[0];
  if (raw === 'inquiry') {
    if (typeof window.openInquiryModal === 'function') window.openInquiryModal({ syncHash: false });
    return;
  }
  if (typeof window.closeInquiryModal === 'function' && window.isInquiryModalOpen?.()) {
    window.closeInquiryModal({ restoreHash: false, restoreFocus: false });
  }
  if (scrollLandingSection(location.hash)) return;
  navigate(location.hash);
});

document.querySelectorAll('#screen-landing a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    const href = link.getAttribute('href') || '';
    const raw = href.replace('#','').split('?')[0];
    if (!LANDING_SECTION_HASHES.has(raw)) return;
    event.preventDefault();
    if (location.hash !== '#' + raw) {
      history.pushState(null, '', '#' + raw);
    }
    scrollLandingSection(raw);
  });
});

/* ============== DEV 네비 (localStorage 토글) ============== */
document.querySelectorAll('.dev-btn').forEach(b =>
  b.addEventListener('click', () => { location.hash = b.getAttribute('data-goto'); })
);

/* ============== [v1.1.0] DEV 역할 스위처 ============== */
document.querySelectorAll('[data-role-switch]').forEach(b => {
  b.addEventListener('click', () => {
    const r = b.getAttribute('data-role-switch');
    window.ORDO_ROLE = r; // setter가 applyRoleUI 호출
    // 해당 역할의 홈으로 이동
    location.hash = ROLE_HOME[r];
  });
});

/* ============== [v1.1.0] 워크스페이스 선택 카드 ============== */
document.querySelectorAll('[data-ws-role]').forEach(b => {
  b.addEventListener('click', () => {
    const r = b.getAttribute('data-ws-role');
    window.ORDO_ROLE = r;
    location.hash = ROLE_HOME[r];
  });
});

/* ============== [v1.1.0] 403 화면 "내 홈" ============== */
document.getElementById('forbiddenGoHome')?.addEventListener('click', () => {
  location.hash = ROLE_HOME[window.ORDO_ROLE] || 'landing';
});
(function initDevNav(){
  /* [v2.1.0 — T8] dev_mode 토글 정책
     기본값: 'off'. localStorage 'dev_mode' 기준.
     - body.dev-mode-on 클래스를 통해 CSS가 devNav/devNavReopen/캡션 전체를 on/off.
     - body.auth-off 에서는 CSS가 강제로 숨김(프로덕션 보호).
   */
  const DEV_KEY = 'dev_mode';
  if (localStorage.getItem(DEV_KEY) === null) localStorage.setItem(DEV_KEY, 'off');
  // [v2.5.0] 시연 시 빠른 토글: URL에 ?dev=1 이 있으면 dev_mode를 'on'으로 강제
  if (new URLSearchParams(location.search).get('dev') === '1') localStorage.setItem(DEV_KEY, 'on');
  const applyDevMode = () => {
    const on = localStorage.getItem(DEV_KEY) === 'on';
    document.body.classList.toggle('dev-mode-on', on);
  };
  applyDevMode();
  window.toggleDevMode = function(){
    const next = localStorage.getItem(DEV_KEY) === 'on' ? 'off' : 'on';
    localStorage.setItem(DEV_KEY, next);
    applyDevMode();
    return next;
  };

  const nav = document.getElementById('devNav');
  const toggle = document.getElementById('devNavToggle');
  const closeBtn = document.getElementById('devNavClose');
  if (!nav) return;
  const KEY = 'dev_nav_hidden';
  const hidden = localStorage.getItem(KEY) === '1';
  if (hidden) nav.style.display = 'none';
  // Floating reopener pill (id=devNavReopen 로 지정 → CSS가 격리 관리)
  const reopen = document.createElement('button');
  reopen.id = 'devNavReopen';
  reopen.textContent = 'DEV';
  reopen.className = 'no-print fixed top-2 left-2 z-[60] bg-white border border-bd-emphasis rounded-md shadow-subtle px-2 py-0.5 text-[10px] font-semibold text-tx-tertiary hover:text-tx-primary';
  reopen.style.display = hidden ? 'block' : 'none';
  document.body.appendChild(reopen);
  const hide = () => { nav.style.display = 'none'; reopen.style.display = 'block'; localStorage.setItem(KEY,'1'); };
  const show = () => { nav.style.display = 'flex';  reopen.style.display = 'none';  localStorage.setItem(KEY,'0'); };
  toggle?.addEventListener('click', hide);
  closeBtn?.addEventListener('click', hide);
  reopen.addEventListener('click', show);
})();

/* ============== [v2.6.0] Theme Toggle (다크/라이트/시스템) ============== */
(function initThemeToggle(){
  const THEME_KEY = 'ordo_theme';
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function resolveTheme(pref) {
    if (pref === 'dark') return 'dark';
    if (pref === 'light') return 'light';
    return systemDarkQuery.matches ? 'dark' : 'light';
  }

  function applyTheme(pref) {
    const resolved = resolveTheme(pref);
    document.documentElement.setAttribute('data-theme', resolved);
    // 토글 버튼 active 상태 업데이트
    document.querySelectorAll('.theme-toggle-btn').forEach(btn => {
      btn.classList.toggle('is-active', btn.getAttribute('data-theme-val') === pref);
    });
  }

  // 초기화: 저장된 값이 없으면 'dark' 기본값 (랜딩과 연속성)
  const saved = localStorage.getItem(THEME_KEY) || 'dark';
  localStorage.setItem(THEME_KEY, saved);
  applyTheme(saved);

  // 토글 클릭
  document.getElementById('themeToggleWrap')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-toggle-btn');
    if (!btn) return;
    const val = btn.getAttribute('data-theme-val');
    localStorage.setItem(THEME_KEY, val);
    applyTheme(val);
  });

  // system 모드일 때 OS 설정 변경 감지
  const onSystemChange = () => {
    if (localStorage.getItem(THEME_KEY) === 'system') applyTheme('system');
  };
  if (typeof systemDarkQuery.addEventListener === 'function') {
    systemDarkQuery.addEventListener('change', onSystemChange);
  } else if (typeof systemDarkQuery.addListener === 'function') {
    systemDarkQuery.addListener(onSystemChange);
  }

  window._ordoSetTheme = (v) => { localStorage.setItem(THEME_KEY, v); applyTheme(v); };
})();

/* ============== [v2.6.1] Auth View State Machine ============== */
const AUTH_VIEWS = ['login', 'forgot', 'forgot-sent', 'reset', 'reset-done'];
let authCurrentView = 'login';
window.authCurrentView = authCurrentView;

function focusAuthView(viewEl) {
  const target = viewEl?.querySelector('input:not([type="hidden"]), button:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])');
  if (!target) return;
  setTimeout(() => {
    const active = document.activeElement;
    if (active && active !== document.body && active !== document.documentElement) return;
    target.focus({ preventScroll: true });
  }, 120);
}

function switchAuthView(next, data = {}) {
  if (!AUTH_VIEWS.includes(next)) return;
  const root = document.getElementById('screen-auth');
  if (!root) return;
  const currentEl = root.querySelector('.auth-view.is-active');
  const nextEl = root.querySelector('[data-auth-view="' + next + '"]');
  if (!nextEl) return;

  if (data.email) {
    const sentEmail = document.getElementById('authSentEmail');
    if (sentEmail) sentEmail.textContent = data.email;
  }

  root.querySelectorAll('.auth-view').forEach(view => {
    if (view === nextEl) {
      view.classList.add('is-active');
      view.classList.remove('is-leaving');
    } else if (view === currentEl) {
      view.classList.remove('is-active');
      view.classList.add('is-leaving');
      setTimeout(() => view.classList.remove('is-leaving'), 220);
    } else {
      view.classList.remove('is-active', 'is-leaving');
    }
  });

  authCurrentView = next;
  window.authCurrentView = authCurrentView;
  focusAuthView(nextEl);
  refreshIcons();
}
window.switchAuthView = switchAuthView;

function hasAuthResetToken() {
  return new URLSearchParams(location.search).has('reset_token') || /reset_token=/.test(location.hash || '');
}
window.syncAuthRoute = function syncAuthRoute() {
  if ((location.hash || '').replace('#','').split('?')[0] !== 'auth') return;
  switchAuthView(hasAuthResetToken() ? 'reset' : 'login');
};

/* ============== [v2.5.0] 대시보드 Work Card 렌더 ============== */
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


/* Room sample data moved to app/data/room.data.js */

function getProjectPriorityCode(project){
  return project?.priorityCode || String(project?.priority || '').match(/P[1-4]/)?.[0] || 'P4';
}
function isProjectActive(project){
  const status = String(project?.status || '').trim().toLowerCase();
  return !/(완료|종료|archive|archived|closed|done)/i.test(status);
}
function isProjectInProgress(project){
  return String(project?.status || '').trim() === '진행 중';
}
function getRoomProjectById(projectId, projects){
  const list = projects || ORDO_ROOM_DATA.projects || [];
  return list.find(function(p){ return p.projectId === projectId || p.id === projectId; }) || null;
}
function getActionStatusLabel(action){
  const status = action?.statusLabel || action?.status || '';
  if (ORDO_ACTION_STATUS_CODE[status]) return status;
  const codeMatch = Object.keys(ORDO_ACTION_STATUS_CODE).find(function(label){ return ORDO_ACTION_STATUS_CODE[label] === status; });
  return codeMatch || String(status || '');
}
function isActionDone(action){
  const text = [getActionStatusLabel(action), action?.status, action?.kind, action?.title].join(' ');
  return /(완료|종료|closed|resolved|done|delivered|uploaded|approved)/i.test(text) &&
    !/(승인 대기|컨펌 대기|변경 요청|응답 필요|보완 요청|client-approval|client-confirm-pending|client-change-request|client-response-required)/i.test(text);
}
function isActionInformational(action){
  const label = getActionStatusLabel(action);
  const status = String(action?.status || '');
  const text = [label, status, action?.kind, action?.title].join(' ');
  const explicitPending = /(승인 대기|컨펌 대기|변경 요청|응답 필요|보완 요청|client response required|client-approval|client-confirm-pending|client-change-request|client-response-required)/i.test(text);
  if (explicitPending) return false;
  if (action?.tone === 'ok') return true;
  return /(산출물 확인|확인|정보|참고|client-deliverable-review)/i.test(text);
}
function isPendingAction(action){
  if (!action || isActionDone(action) || isActionInformational(action)) return false;
  const label = getActionStatusLabel(action);
  const status = String(action.status || '');
  const text = [label, status, action.kind, action.title].join(' ');
  return /(승인 대기|컨펌 대기|변경 요청|응답 필요|보완 요청|client response required|client-approval|client-confirm-pending|client-change-request|client-response-required)/i.test(text);
}
function getProjectPendingActionsCount(project, actions){
  const projectId = project?.projectId || project?.id;
  return (actions || ORDO_ROOM_DATA.actions || []).filter(function(action){
    return isPendingAction(action) && action.projectId === projectId;
  }).length;
}
function getProjectOpenRisksCount(project){
  const explicit = Number(project?.openRisksCount);
  if (Number.isFinite(explicit)) return explicit;
  return getProjectPriorityCode(project) === 'P1' ? 1 : 0;
}
function getActionPriorityCode(action, projects){
  const direct = action?.priorityCode || String(action?.priority || '').match(/P[1-4]/)?.[0];
  if (direct) return direct;
  return getProjectPriorityCode(getRoomProjectById(action?.projectId, projects));
}
function getProjectRoomMetrics(projects){
  const list = projects || ORDO_ROOM_DATA.projects || [];
  const actions = ORDO_ROOM_DATA.actions || [];
  return {
    totalProjects: list.length,
    activeProjects: list.filter(isProjectActive).length,
    inProgressProjects: list.filter(isProjectInProgress).length,
    p1ImmediateProjects: list.filter(function(p){ return getProjectPriorityCode(p) === 'P1'; }).length,
    projectsWithPendingActions: list.filter(function(p){ return getProjectPendingActionsCount(p, actions) > 0; }).length
  };
}
function getActionRoomMetrics(actions, projects){
  const list = actions || ORDO_ROOM_DATA.actions || [];
  const projectList = projects || ORDO_ROOM_DATA.projects || [];
  const pendingActions = list.filter(isPendingAction);
  const approvalPendingActions = pendingActions.filter(function(action){
    return /승인 대기|client-approval/i.test([getActionStatusLabel(action), action.status].join(' '));
  });
  const p1ImmediateActions = pendingActions.filter(function(action){ return getActionPriorityCode(action, projectList) === 'P1'; });
  const oldPendingActions = pendingActions.filter(function(action){ return /([7-9]|\d{2,})일 전/.test(String(action.relative || '')); });
  return {
    pendingActions: pendingActions.length,
    approvalPendingActions: approvalPendingActions.length,
    p1ImmediateActions: p1ImmediateActions.length,
    informationalActions: list.filter(isActionInformational).length,
    oldPendingActions: oldPendingActions.length
  };
}
const ORDO_DEMO_NOW = new Date('2026-04-28T12:00:00+09:00');
function parseRoomDate(value){
  const raw = String(value || '');
  const m = raw.match(/(\d{1,2})월\s*(\d{1,2})일(?:\s*(\d{1,2}):(\d{2}))?/);
  if (!m) return 0;
  return new Date(ORDO_DEMO_NOW.getFullYear(), Number(m[1]) - 1, Number(m[2]), Number(m[3] || 0), Number(m[4] || 0)).getTime();
}
function parseDemoDate(value){
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  const raw = String(value || '').trim();
  if (!raw) return null;
  const direct = new Date(raw);
  if (!Number.isNaN(direct.getTime())) return direct;
  const stamp = parseRoomDate(raw);
  return stamp ? new Date(stamp) : null;
}
function formatRelativeKo(isoOrDate, options){
  options = options || {};
  const date = parseDemoDate(isoOrDate);
  if (!date) return '';
  const diff = ORDO_DEMO_NOW.getTime() - date.getTime();
  const abs = Math.abs(diff);
  const hour = 60 * 60 * 1000;
  const day = 24 * hour;
  if (diff < 0) {
    const daysUntil = Math.ceil(abs / day);
    return daysUntil <= 1 ? '예정' : 'D-' + daysUntil;
  }
  if (options.showHours !== false && abs < hour) return '방금 전';
  if (options.showHours !== false && abs < day) return Math.max(1, Math.floor(abs / hour)) + '시간 전';
  if (abs < day * 2) return '어제';
  return Math.floor(abs / day) + '일 전';
}
function formatRequestedLabel(isoOrDate){
  const relative = formatRelativeKo(isoOrDate);
  return relative ? relative + ' 요청' : '';
}
function formatUpdatedLabel(isoOrDate){
  return formatRelativeKo(isoOrDate);
}
function getSortedPendingActions(actions, projects){
  const projectList = projects || ORDO_ROOM_DATA.projects || [];
  const priorityRank = { P1: 0, P2: 1, P3: 2, P4: 3 };
  const toneRank = { crit: 0, warn: 1, pend: 2, ok: 3 };
  return (actions || ORDO_ROOM_DATA.actions || []).filter(isPendingAction).slice().sort(function(a, b){
    const priorityDelta = (priorityRank[getActionPriorityCode(a, projectList)] ?? 9) - (priorityRank[getActionPriorityCode(b, projectList)] ?? 9);
    if (priorityDelta) return priorityDelta;
    const toneDelta = (toneRank[a.tone] ?? 9) - (toneRank[b.tone] ?? 9);
    if (toneDelta) return toneDelta;
    return (parseRoomDate(a.requestedAt || a.requested) || 0) - (parseRoomDate(b.requestedAt || b.requested) || 0);
  });
}
function getDashboardPendingActionCards(limit){
  return getSortedPendingActions(ORDO_ROOM_DATA.actions || [], ORDO_ROOM_DATA.projects || []).slice(0, limit || 3);
}
function getReportWeekNumber(report){
  const match = String(report?.title || '').match(/Week\s*(\d+)/i);
  return match ? Number(match[1]) : 0;
}
function getDashboardReports(limit){
  return (ORDO_ROOM_DATA.reports || []).slice().sort(function(a, b){
    const weekDelta = getReportWeekNumber(b) - getReportWeekNumber(a);
    if (weekDelta) return weekDelta;
    return (parseRoomDate(b.publishedAt || b.published) || 0) - (parseRoomDate(a.publishedAt || a.published) || 0);
  }).slice(0, limit || 2);
}
function formatReportDateLabel(report){
  return (report?.statusLabel || report?.status || '리포트') + ' · ' + (report?.publishedAt || report?.published || '일정 확인');
}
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
function roomEsc(v){ return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]; }); }
document.addEventListener('click', function(e){
  const btn = e.target.closest?.('[data-pm-connect]');
  if (!btn) return;
  e.preventDefault();
  e.stopPropagation();
  const pmId = btn.getAttribute('data-pm-id') || '';
  const pm = (ORDO_ROOM_DATA.pms || []).find(function(p){ return p.id === pmId; });
  // Phase 2 can replace this toast with:
  // location.hash = '#project?pmId=' + encodeURIComponent(pmId)
  if (pm) window.ordoToast?.(pm.name + ' 연결 페이지가 준비 중입니다.', 'warn');
  else window.ordoToast?.('PM 연결 페이지가 준비 중입니다.', 'warn');
});
function roomTone(tone){ return ({ crit:'bg-st-critbg border-st-critbd text-st-critfg', warn:'bg-st-warnbg border-st-warnbd text-st-warnfg', pend:'bg-st-pendbg border-st-pendbd text-st-pendfg', rej:'bg-st-rejbg border-st-rejbd text-st-rejfg', ok:'bg-st-okbg border-st-okbd text-st-okfg' })[tone] || 'bg-bg-tertiary border-bd-default text-tx-secondary'; }
function roomDot(tone){ return ({ crit:'bg-st-critfg', warn:'bg-st-warnfg', pend:'bg-st-pendfg', rej:'bg-st-rejfg', ok:'bg-st-okfg' })[tone] || 'bg-tx-tertiary'; }
function roomLabel(label){ return ({ 'client-approval':'승인 대기', 'client-confirm-pending':'컨펌 대기', 'client-change-request':'변경 요청', 'client-deliverable-review':'산출물 확인', 'client-response-required':'응답 필요' })[label] || label; }
function roomBadge(label, tone){ return '<span class="inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-semibold whitespace-nowrap '+roomTone(tone)+'"><span class="dot '+roomDot(tone)+'"></span>'+roomEsc(roomLabel(label))+'</span>'; }
function roomMetric(label, value, sub, tone){ return '<article class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle"><div class="text-[11px] text-tx-tertiary font-medium">'+roomEsc(label)+'</div><div class="text-[24px] lg:text-[28px] font-semibold tabular mt-1 '+(tone?roomEsc(tone):'')+'">'+roomEsc(value)+'</div><div class="text-[12px] text-tx-tertiary mt-1">'+roomEsc(sub)+'</div></article>'; }
function getRoomTabFilterValue(label){
  const compact = String(label || '').replace(/\s+/g, '');
  return ({
    '전체':'all', '전체PM':'all', '활성프로젝트':'active', '프로젝트선택':'active', '진행중':'in-progress',
    '승인대기':'approval', '승인':'approval', '컨펌대기':'confirm', '응답필요':'response', '변경요청':'change',
    '완료':'completed', '완료된작업':'completed', '승인완료':'completed', '오래된요청':'old', '이번주':'this-week',
    '반려/보류':'hold', '보류':'hold', 'P1즉시':'p1', '주간리포트':'weekly', '변경영향':'change',
    '산출물':'deliverable', '리스크':'risk', '후속업무':'follow-up', '운영개선':'ops', '자동화후보':'automation',
    '최근응답':'recent', '연결필요':'needs-contact'
  })[compact] || compact.toLowerCase();
}
function roomFilterAttr(tokens){
  const values = Array.from(new Set((tokens || []).filter(Boolean).map(function(v){ return String(v); }))).join(' ');
  return ' data-room-filter-values="'+roomEsc(values || 'all')+'"';
}
function roomFilterTokens(kind, item){
  const tokens = ['all'];
  if (kind === 'project') {
    const code = getProjectPriorityCode(item).toLowerCase();
    const status = String(item?.status || '');
    if (isProjectActive(item)) tokens.push('active');
    if (isProjectInProgress(item)) tokens.push('in-progress');
    if (/승인/.test(status)) tokens.push('approval');
    if (/변경/.test(status)) tokens.push('change');
    if (!isProjectActive(item) || /완료|종료/.test(status)) tokens.push('completed');
    tokens.push(code);
  }
  if (kind === 'action') {
    const label = getActionStatusLabel(item);
    const text = [label, item?.status, item?.kind, item?.title].join(' ');
    if (/승인 대기|client-approval/i.test(text)) tokens.push('approval');
    if (/컨펌 대기|client-confirm-pending/i.test(text)) tokens.push('confirm');
    if (/변경 요청|client-change-request/i.test(text)) tokens.push('change');
    if (/응답 필요|보완 요청|client-response-required/i.test(text)) tokens.push('response');
    if (/([7-9]|\d{2,})일 전/.test(String(item?.relative || ''))) tokens.push('old');
    tokens.push(getActionPriorityCode(item, ORDO_ROOM_DATA.projects || []).toLowerCase());
  }
  if (kind === 'report') {
    const text = [item?.title, item?.type, item?.status, item?.statusLabel].join(' ');
    if (/Week|주간/.test(text)) tokens.push('this-week','weekly');
    if (/승인 대기/.test(text)) tokens.push('approval');
    if (/승인 완료|완료/.test(text)) tokens.push('completed');
    if (/보류|반려/.test(text) || item?.tone === 'warn') tokens.push('hold');
    if (/변경/.test(text)) tokens.push('change');
    if (/산출물/.test(text)) tokens.push('deliverable');
    if (/리스크/.test(text)) tokens.push('risk');
  }
  if (kind === 'pm') {
    if (!/프로젝트 종료/.test(String(item?.status || ''))) tokens.push('active');
    if (/시간|오늘|어제/.test(String(item?.last || ''))) tokens.push('recent');
    if (item?.tone === 'warn' || item?.tone === 'crit' || !/^0건$/.test(String(item?.delayed || ''))) tokens.push('needs-contact');
  }
  if (kind === 'suggestion') {
    const type = String(item?.type || '');
    if (/후속 업무/.test(type)) tokens.push('follow-up');
    if (/운영 개선/.test(type)) tokens.push('ops');
    if (/자동화 후보/.test(type)) tokens.push('automation');
    if (/보류/.test(String(item?.status || '')) || /P4/.test(String(item?.priority || ''))) tokens.push('hold');
  }
  if (kind === 'event') {
    const type = String(item?.type || '');
    if (/승인/.test(type)) tokens.push('approval');
    if (/변경/.test(type)) tokens.push('change');
    if (/산출물/.test(type)) tokens.push('deliverable');
    if (/리스크/.test(type)) tokens.push('risk');
    if (isCompletedActivityEvent(item)) tokens.push('completed');
  }
  return tokens;
}
function roomTabs(labels){ return '<div data-room-tabs class="flex gap-2 overflow-x-auto no-scrollbar pb-1">'+labels.map(function(label, i){ return '<button type="button" data-room-tab data-room-filter="'+roomEsc(getRoomTabFilterValue(label))+'" class="ordo-c-filter-tab whitespace-nowrap h-8 px-3 text-[12px] rounded-full inline-flex items-center justify-center '+(i===0?'active bg-brand-primary text-white font-semibold':'bg-white border border-bd-default text-tx-secondary hover:border-bd-emphasis font-medium')+'">'+roomEsc(label)+'</button>'; }).join('')+'</div>'; }
function roomSwitcher(active){ return '<nav class="flex flex-wrap gap-2" aria-label="페이지 전환">'+ORDO_ROOM_LINKS.map(function(r){ return '<a href="#'+r.id+'" class="h-8 px-3 rounded-full text-[12px] font-semibold inline-flex items-center justify-center '+(r.id===active?'bg-brand-primary text-white':'border border-bd-default hover:bg-bg-secondary text-tx-secondary')+'">'+roomEsc(r.label)+'</a>'; }).join('')+'</nav>'; }
function roomHeader(active, kicker, title, desc, cta){ return '<header class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-5"><div class="max-w-[760px]"><p class="text-[11px] font-semibold text-tx-tertiary tracking-wide uppercase">'+roomEsc(kicker)+'</p><h1 class="text-[24px] lg:text-[30px] font-semibold mt-1">'+roomEsc(title)+'</h1><p class="text-[13px] lg:text-[14px] text-tx-secondary mt-2 leading-relaxed">'+roomEsc(desc)+'</p></div>'+(cta?'<a href="'+roomEsc(cta.href)+'" class="h-9 px-3.5 rounded-lg border border-bd-default bg-white hover:bg-bg-secondary inline-flex items-center justify-center gap-1.5 text-[12px] font-semibold shrink-0"><i data-lucide="'+roomEsc(cta.icon)+'" class="w-3.5 h-3.5"></i>'+roomEsc(cta.label)+'</a>':'')+'</header><div class="mb-6">'+roomSwitcher(active)+'</div>'; }
function crossLinks(items){ return '<div class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle"><div class="text-[12px] font-semibold text-tx-primary mb-3">관련 페이지</div><div class="flex flex-wrap gap-2">'+items.map(function(it){ return '<a href="'+roomEsc(it.href)+'" class="h-8 px-3 rounded-lg border border-bd-default hover:bg-bg-secondary text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="'+roomEsc(it.icon)+'" class="w-3.5 h-3.5"></i>'+roomEsc(it.label)+'</a>'; }).join('')+'</div></div>'; }
function roomWrap(id, html){ var mount = document.querySelector('[data-room-shell="'+id+'"]'); if (mount) mount.innerHTML = '<div class="max-w-[1200px] mx-auto px-4 lg:px-6 py-6 lg:py-8">'+html+'</div>'; }
function progressBar(n){ return '<div class="progress-track"><div class="progress-fill" style="width:'+Number(n||0)+'%"></div></div>'; }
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

/* ============== [v2.6.1] 로그인 Role Resolver + Auth Flow ==============
   프로토타입 전용 이메일 기반 role 해석기. 실서비스에서는 서버의
   사용자 role 필드 + 초대 토큰 기반으로 대체된다. 규칙 명세:

   1) 이메일 local-part에 'admin' 포함  → admin (ORDO 내부 PM/운영)
   2) 이메일이 '@ordo.systems'로 끝남   → admin (ORDO 내부 PM/운영)
   3) local-part에 'worker'/'partner'/'engineer' 포함 → worker (파트너 실무자)
   4) 그 외                             → client (프로젝트 의뢰 클라이언트)
*/
function resolveRoleFromAccount(email){
  const v = String(email || '').toLowerCase();
  const local = v.split('@')[0] || '';
  if (local.includes('admin') || v.endsWith('@ordo.systems')) return 'admin';
  if (local.includes('worker') || local.includes('partner') || local.includes('engineer')) return 'worker';
  return 'client';
}

(function initAuthFlow(){
  const loginForm = document.getElementById('authLoginForm');
  const forgotForm = document.getElementById('authForgotForm');
  const resetForm = document.getElementById('authResetForm');
  const loginEmail = document.getElementById('loginEmail');
  const forgotEmail = document.getElementById('forgotEmail');
  const resetPw = document.getElementById('resetPw');
  const resetPwConfirm = document.getElementById('resetPwConfirm');
  const loginError = document.getElementById('authLoginError');
  const resendBtn = document.getElementById('authResendBtn');
  let forgotEmailValue = '';
  let resendTimer = null;

  const DEV_EMAIL = 'ceo@techcompus.co.kr';
  const syncDevPrefill = () => {
    if (!loginEmail) return;
    const devOn = document.body.classList.contains('dev-mode-on');
    if (devOn && !String(loginEmail.value || '').trim()) {
      loginEmail.value = DEV_EMAIL;
      loginEmail.dataset.devPrefilled = '1';
    }
    if (!devOn && loginEmail.dataset.devPrefilled === '1') {
      loginEmail.value = '';
      delete loginEmail.dataset.devPrefilled;
    }
  };
  loginEmail?.addEventListener('input', () => {
    if (loginEmail.dataset.devPrefilled === '1' && loginEmail.value !== DEV_EMAIL) delete loginEmail.dataset.devPrefilled;
  });
  syncDevPrefill();
  new MutationObserver(syncDevPrefill).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  document.querySelectorAll('[data-auth-go-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = btn.getAttribute('data-auth-go-view');
      if (next === 'forgot' && loginEmail && forgotEmail && loginEmail.value) forgotEmail.value = loginEmail.value;
      switchAuthView(next || 'login');
    });
  });

  document.querySelectorAll('[data-password-toggle]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.getAttribute('data-password-toggle'));
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-label', show ? '비밀번호 숨기기' : '비밀번호 표시');
      btn.innerHTML = '<i data-lucide="' + (show ? 'eye-off' : 'eye') + '" class="w-4 h-4"></i>';
      refreshIcons();
    });
  });

  function setLoginLoading(on) {
    const submit = document.getElementById('authLoginSubmit');
    const label = submit?.querySelector('[data-auth-login-label]');
    const spinner = submit?.querySelector('[data-auth-login-spinner]');
    const icon = submit?.querySelector('.auth-submit-icon');
    if (submit) submit.disabled = on;
    if (label) label.textContent = on ? '확인 중' : '로그인';
    spinner?.classList.toggle('hidden', !on);
    icon?.classList.toggle('hidden', on);
  }

  function moveToRoute(route) {
    const nextHash = '#' + route;
    if (location.hash === nextHash) navigate(nextHash);
    else location.hash = route;
  }

  function completeMockLogin(email, resolvedRole, multi) {
    if (multi) {
      window._mockUserRoles = ['admin','client','worker'];
      window._ordoSession = { email, roles: window._mockUserRoles };
      window.ORDO_ROLE = resolvedRole;
      const hasWorkspaceScreen = !!document.getElementById('screen-select-workspace');
      moveToRoute(hasWorkspaceScreen ? 'select-workspace' : (ROLE_HOME[resolvedRole] || 'dashboard'));
      return;
    }
    window._ordoSession = { email, roles: [resolvedRole] };
    window.ORDO_ROLE = resolvedRole;
    moveToRoute(ROLE_HOME[resolvedRole] || 'dashboard');
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!loginForm.checkValidity()) {
      loginForm.reportValidity?.();
      return;
    }
    loginError?.classList.add('hidden');
    setLoginLoading(true);
    const email = loginEmail?.value || 'demo@ordo.systems';
    setTimeout(() => {
      if (/fail|wrong|invalid/i.test(email)) {
        loginError?.classList.remove('hidden');
        setLoginLoading(false);
        return;
      }
      const resolvedRole = resolveRoleFromAccount(email);
      const multi = document.getElementById('devMultiRoleToggle')?.checked;
      completeMockLogin(email, resolvedRole, multi);
      setLoginLoading(false);
    }, 800);
  });

  function startAuthResendCooldown(seconds = 60) {
    if (!resendBtn) return;
    if (resendTimer) clearInterval(resendTimer);
    let remain = seconds;
    resendBtn.disabled = true;
    resendBtn.textContent = remain + '초 후 다시 보내기';
    resendTimer = setInterval(() => {
      remain -= 1;
      if (remain <= 0) {
        clearInterval(resendTimer);
        resendTimer = null;
        resendBtn.disabled = false;
        resendBtn.textContent = '다시 보내기';
      } else {
        resendBtn.textContent = remain + '초 후 다시 보내기';
      }
    }, 1000);
  }
  window.startAuthResendCooldown = startAuthResendCooldown;

  function handleForgotSubmit(e) {
    e?.preventDefault?.();
    if (!forgotForm?.checkValidity()) {
      forgotForm?.reportValidity?.();
      return;
    }
    forgotEmailValue = forgotEmail?.value || 'name@company.com';
    switchAuthView('forgot-sent', { email: forgotEmailValue });
    startAuthResendCooldown(60);
  }
  forgotForm?.addEventListener('submit', handleForgotSubmit);
  document.getElementById('authForgotSubmit')?.addEventListener('click', handleForgotSubmit);

  resendBtn?.addEventListener('click', () => {
    window.ordoToast?.('재설정 링크를 다시 보냈습니다', 'ok');
    startAuthResendCooldown(60);
  });

  document.getElementById('authResetDevBtn')?.addEventListener('click', () => switchAuthView('reset'));
  document.getElementById('authDoneLoginBtn')?.addEventListener('click', () => switchAuthView('login'));

  function setRule(el, pass) {
    el?.classList.toggle('auth-rule-ok', pass);
    el?.classList.toggle('auth-rule-muted', !pass);
  }

  function updateResetValidation() {
    const pw = resetPw?.value || '';
    const confirm = resetPwConfirm?.value || '';
    const passLength = pw.length >= 8;
    const passCombo = /[A-Za-z]/.test(pw) && /\d/.test(pw);
    const match = !!confirm && pw === confirm;
    setRule(document.getElementById('resetRuleLength'), passLength);
    setRule(document.getElementById('resetRuleCombo'), passCombo);
    const feedback = document.getElementById('resetMatchFeedback');
    if (feedback) {
      if (!confirm) {
        feedback.textContent = '비밀번호 확인을 입력하세요.';
        feedback.className = 'mt-2 text-[12px] text-white/35';
      } else if (match) {
        feedback.textContent = '비밀번호가 일치합니다.';
        feedback.className = 'mt-2 text-[12px] text-[#6EE7B7]';
      } else {
        feedback.textContent = '비밀번호가 일치하지 않습니다.';
        feedback.className = 'mt-2 text-[12px] text-[#F87171]';
      }
    }
    return passLength && passCombo && match;
  }
  window.updateAuthResetValidation = updateResetValidation;
  resetPw?.addEventListener('input', updateResetValidation);
  resetPwConfirm?.addEventListener('input', updateResetValidation);

  function handleResetSubmit(e) {
    e?.preventDefault?.();
    if (!updateResetValidation()) return;
    switchAuthView('reset-done');
  }
  resetForm?.addEventListener('submit', handleResetSubmit);
  document.getElementById('authResetSubmit')?.addEventListener('click', handleResetSubmit);

  document.querySelectorAll('[data-social-login]').forEach(btn => {
    btn.addEventListener('click', () => {
      const provider = btn.getAttribute('data-social-login') || 'social';
      const typedEmail = String(loginEmail?.value || '').trim();
      const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(typedEmail)
        ? typedEmail
        : `client@${provider}.demo`;
      const resolvedRole = resolveRoleFromAccount(email);
      const multi = document.getElementById('devMultiRoleToggle')?.checked;
      completeMockLogin(email, resolvedRole, multi);
      window.ordoToast?.(provider === 'naver' ? '네이버 계정으로 로그인했습니다' : 'Google 계정으로 로그인했습니다', 'ok');
    });
  });
  document.querySelectorAll('a[data-coming-soon], a[href="#coming-soon"]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      window.ordoToast?.('준비 중입니다', 'warn');
    });
  });

  if (hasAuthResetToken()) switchAuthView('reset');
  window.addEventListener('hashchange', () => {
    const raw = (location.hash || '').replace('#','').split('?')[0];
    if (raw === 'auth') switchAuthView(hasAuthResetToken() ? 'reset' : 'login');
  });
})();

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
const drawerOverlay = document.getElementById('drawerOverlay');
const drawerPanel = drawerOverlay?.querySelector('.drawer');
document.getElementById('openDrawer')?.addEventListener('click', () => {
  if (!drawerOverlay || !drawerPanel) return;
  drawerOverlay.style.display = 'block';
  drawerOverlay.classList.remove('hidden');
  requestAnimationFrame(() => drawerPanel.classList.add('open'));
});
drawerOverlay?.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-drawer]')) {
    closeDrawerSafe();
  }
});
document.querySelectorAll('.drawer-link').forEach(a => a.addEventListener('click', () => {
  closeDrawerSafe();
}));

/* ============== 알림 드롭다운 ============== */
const notifTrig = document.getElementById('notifTrigger');
const notifPanel = document.getElementById('notifPanel');
notifTrig?.addEventListener('click', (e) => {
  e.stopPropagation();
  const open = !notifPanel.classList.contains('hidden');
  notifPanel.classList.toggle('hidden');
  notifTrig.setAttribute('aria-expanded', String(!open));
});
document.addEventListener('click', (e) => {
  if (!notifPanel?.contains(e.target) && !notifTrig?.contains(e.target)) {
    notifPanel?.classList.add('hidden');
    notifTrig?.setAttribute('aria-expanded','false');
  }
});
/* ============== 프로젝트룸 탭 ============== */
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

/* ============== 리포트 센터: 샘플 데이터 (R2에서 계승) ============== */
const REPORT_DATA = {
  '1': { type:'approval', subtype:'document',
    title:'요구사항 명세서 v2.1 — 결제 모듈', project:'(주)테크컴퍼스 ERP 개편',
    submitter:'이지원 PM', submittedAt:'2시간 전', deadline:'승인 기한 4/18 18:00 · 18h 남음 (긴급)',
    critical:true, prevVersion:'v2.0',
    changeSummary:'결제 게이트웨이 연동 구조를 단일 벤더 → 복수 벤더 라우팅 방식으로 변경',
    impact:{ schedule:'+3일', cost:'+15%', quality:'중립', deps:['재무 모듈 결제 연동','배송 모듈 환불 처리']},
    reason:'단일 벤더 장애 시 결제 중단 리스크를 제거하고, 벤더 협상력 확보를 위해 복수 라우팅 구조를 도입합니다.',
    linked:[{name:'요구사항 명세서 v2.0', meta:'승인됨 · 4월 10일'},{name:'PG 벤더 비교 분석 v0.3', meta:'초안 · 3일 전'}],
    history:[{date:'4월 10일', who:'김대표', result:'승인', target:'v2.0'},{date:'4월 5일', who:'김대표', result:'반려', target:'v1.3', comment:'세무 코드 체계 미반영'}]
  },
  '2': { type:'report', title:'Week 5 주간 리포트', project:'고객 포털 리뉴얼',
    submitter:'박준호 PM', submittedAt:'어제 발행', weekNo:5,
    goals:[{text:'IA 구조안 v3 확정', done:true},{text:'핵심 5개 화면 와이어프레임 완료', done:true},{text:'디자인 시스템 토큰 초안 리뷰', done:false}],
    completed:['IA 3depth 구조 확정','메인/검색/상세/마이/문의 와이어프레임 완료','레거시 데이터 이관 범위 정의'],
    progressing:[{name:'디자인 시스템 토큰 정의', pct:60},{name:'접근성 체크리스트 작성', pct:30}],
    risks:[{name:'모바일 비율 높은 일부 화면 레이아웃 전면 재검토 필요', level:'Medium', plan:'다음 주 초 UX 리뷰 세션 진행'}],
    nextWeek:['디자인 시안 v1 발행','고객 리뷰 세션 (4/24)','컴포넌트 라이브러리 구조 확정'],
    clientTodo:['디자인 방향 A/B 중 선호 방향 회신','모바일 우선 여부 재확인']
  },
  '3': { type:'approval', subtype:'change',
    title:'범위 확장 요청 — 결제 수단 추가', project:'물류 관리 시스템',
    submitter:'최유진 PM', submittedAt:'3일 전', deadline:'승인 기한 4/20 18:00 · 2d 남음',
    critical:false, prevVersion:'범위 정의서 v1.1',
    changeSummary:'거래처 결제 수단에 기업 간 외상 거래(B2B Net 30) 옵션을 추가합니다.',
    impact:{ schedule:'+5일', cost:'+22%', quality:'상향', deps:['정산 모듈','채권 리포트']},
    reason:'최근 영업팀 요청으로 주요 거래처 3곳이 Net 30 결제 조건을 요구하고 있으며, 이를 지원하지 못할 경우 계약 이탈 리스크가 있습니다.',
    linked:[{name:'범위 정의서 v1.1', meta:'승인됨'},{name:'영업팀 요청서', meta:'첨부'}],
    history:[{date:'4월 2일', who:'김대표', result:'승인', target:'범위 정의서 v1.1'}]
  },
  '4': { type:'approval', subtype:'document',
    title:'입고 프로세스 산출물 v1.2', project:'물류 관리 시스템',
    submitter:'최유진 PM', submittedAt:'어제 제출', deadline:'승인 기한 4/20 18:00 · 2d 남음',
    critical:false, prevVersion:'v1.1',
    changeSummary:'입고 검수 단계에 이중 확인 프로세스 추가 및 예외 처리 흐름 정교화',
    impact:{ schedule:'0일', cost:'0%', quality:'상향', deps:['재고 모듈']},
    reason:'입고 누락 이슈 재발 방지를 위해 검수자·감독자 이중 확인 단계를 추가했습니다.',
    linked:[{name:'입고 프로세스 산출물 v1.1', meta:'승인됨'}],
    history:[{date:'4월 8일', who:'김대표', result:'승인', target:'v1.1'}]
  },
  '5': { type:'info', title:'IA 구조안 v2 — 보류 중', project:'고객 포털 리뉴얼',
    body:'당신이 5일 전 보류 처리한 항목입니다. 박준호 PM이 추가 검토 후 v3로 재제출 예정.'},
  '6': { type:'report', title:'Week 3 주간 리포트', project:'(주)테크컴퍼스 ERP 개편',
    submitter:'이지원 PM', submittedAt:'2일 전 발행', weekNo:3,
    goals:[{text:'요구사항 명세서 v1.0 확정', done:true},{text:'PG 벤더 후보 3개 추림', done:true}],
    completed:['요구사항 워크숍 완료','재무/인사 모듈 범위 확정'],
    progressing:[{name:'결제 모듈 설계', pct:45}],
    risks:[], nextWeek:['결제 모듈 설계 완료','인사 DB 스키마 v1'], clientTodo:['세무 코드 체계 회신']
  },
  '7': { type:'info', title:'디자인 시안 v3 — 승인 완료', project:'고객 포털 리뉴얼', body:'어제 승인된 항목입니다.'},
  '8': { type:'approval', subtype:'schedule',
    title:'일정 연장 요청 — 결제 모듈 +3일', project:'(주)테크컴퍼스 ERP 개편',
    submitter:'이지원 PM', submittedAt:'오늘 제출', deadline:'승인 기한 4/18 10:00 · 12h 32m 남음',
    critical:true, prevVersion:'일정표 v3',
    changeSummary:'결제 모듈 설계 완료일을 4/21 → 4/24로 3일 연장합니다.',
    impact:{ schedule:'+3일', cost:'0%', quality:'중립', deps:['UAT 시작','통합테스트']},
    reason:'PG 벤더 B의 기술문서 회신 지연으로 인해 설계 검증 시간이 추가로 필요합니다.',
    linked:[{name:'일정표 v3', meta:'승인됨'}],
    history:[{date:'3월 28일', who:'김대표', result:'승인', target:'일정표 v3'}]
  }
};

/* ============== 공통 badge ============== */
function badge(text, tone){
  const tones = {
    crit: 'bg-st-critbg border-st-critbd text-st-critfg',
    warn: 'bg-st-warnbg border-st-warnbd text-st-warnfg',
    pend: 'bg-st-pendbg border-st-pendbd text-st-pendfg',
    ok:   'bg-st-okbg border-st-okbd text-st-okfg',
    rej:  'bg-st-rejbg border-st-rejbd text-st-rejfg',
  }[tone] || 'bg-bg-tertiary border-bd-default text-tx-secondary';
  return `<span class="inline-flex items-center gap-1 h-6 px-2 rounded-md border ${tones} text-[11px] font-semibold">${text}</span>`;
}

/* ============== 리포트 상세 렌더 ============== */
const detailBody = document.getElementById('detailBody');
const detailPane = document.getElementById('reportDetailPane');
const listPane   = document.getElementById('reportListPane');
const approvalBar = document.getElementById('approvalActionBar');
const reportBar   = document.getElementById('reportActionBar');

function selectReport(id, autoOpenDetail){
  const d = REPORT_DATA[id]; if (!d) return;
  document.querySelectorAll('.report-item').forEach(b => {
    if (b.getAttribute('data-item') === id) b.classList.add('border-brand-primary','bg-bg-secondary');
    else b.classList.remove('border-brand-primary','bg-bg-secondary');
  });
  document.getElementById('detailMobileTitle').textContent = d.title;

  if (d.type === 'approval') renderApproval(d);
  else if (d.type === 'report') renderReport(d);
  else renderInfo(d);

  approvalBar.classList.toggle('hidden', d.type !== 'approval');
  reportBar.classList.toggle('hidden', d.type !== 'report');

  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    listPane.classList.add('hidden');
    listPane.classList.remove('lg:block');
    detailPane.classList.remove('hidden');
  }
  refreshIcons();
  detailPane.scrollTo?.({top:0, behavior:'instant'});
}

function renderApproval(d){
  const sub = ({document:'문서 승인', change:'범위 변경', schedule:'일정 변경', artifact:'산출물 승인'})[d.subtype] || '승인';
  detailBody.innerHTML = `
    <header class="mb-5">
      <div class="flex flex-wrap items-center gap-2 mb-2">
        ${badge(sub, d.critical ? 'crit' : 'pend')}
        <a href="#project" class="text-[12px] text-tx-secondary hover:text-tx-primary">${d.project}</a>
      </div>
      <h1 class="text-[22px] lg:text-[28px] font-semibold leading-tight">${d.title}</h1>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-[12px] text-tx-secondary">
        <span>제출자 · <span class="text-tx-primary font-medium">${d.submitter}</span></span>
        <span>제출일 · ${d.submittedAt}</span>
        <span class="${d.critical ? 'text-st-critfg font-semibold' : ''}">검토 기한 · ${d.deadline}</span>
      </div>
    </header>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-5">
      <div class="flex items-center justify-between mb-2">
        <div class="text-[12px] font-semibold text-tx-secondary">승인 대상 요약</div>
        <a href="#project" class="text-[12px] text-tx-secondary hover:text-tx-primary">이전 버전 (${d.prevVersion})</a>
      </div>
      <div class="text-[14px] text-tx-primary leading-relaxed">${d.changeSummary}</div>
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-5">
      <h3 class="text-[15px] font-semibold mb-3">영향 분석</h3>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="p-3 rounded-lg border border-bd-default">
          <div class="text-[11px] text-tx-secondary">일정 영향</div>
          <div class="text-[18px] font-semibold tabular mt-0.5">${d.impact.schedule}</div>
        </div>
        <div class="p-3 rounded-lg border border-bd-default">
          <div class="text-[11px] text-tx-secondary">비용 영향</div>
          <div class="text-[18px] font-semibold tabular mt-0.5">${d.impact.cost}</div>
        </div>
        <div class="p-3 rounded-lg border border-bd-default">
          <div class="text-[11px] text-tx-secondary">품질 영향</div>
          <div class="mt-1">${badge(d.impact.quality, d.impact.quality==='상향'?'ok':(d.impact.quality==='하향'?'crit':'rej'))}</div>
        </div>
        <div class="p-3 rounded-lg border border-bd-default col-span-2 lg:col-span-1">
          <div class="text-[11px] text-tx-secondary">의존성</div>
          <div class="text-[12px] text-tx-primary mt-1 leading-snug">${d.impact.deps.map(x=>`· ${x}`).join('<br>')}</div>
        </div>
      </div>
      <div class="mt-4 pt-4 border-t border-bd-default">
        <div class="text-[12px] font-semibold text-tx-secondary mb-1">변경 이유</div>
        <p class="text-[14px] text-tx-primary leading-relaxed">${d.reason}</p>
      </div>
    </section>
    <section class="bg-white border border-bd-default rounded-xl shadow-subtle mb-5 overflow-hidden">
      <div class="flex items-center justify-between px-5 py-3 border-b border-bd-default">
        <div class="text-[13px] font-semibold">문서 프리뷰</div>
        <label class="inline-flex items-center gap-2 text-[12px] text-tx-secondary cursor-pointer">
          <input id="diffToggle" type="checkbox" class="w-4 h-4 accent-brand-primary">이전 버전과 비교
        </label>
      </div>
      <div id="previewView" class="p-5">
        <div class="preview-ph rounded-lg h-72 lg:h-96 border border-bd-default flex items-center justify-center text-[12px] text-tx-tertiary">
          <div class="text-center">
            <i data-lucide="file-text" class="w-6 h-6 mx-auto mb-2"></i>
            ${d.prevVersion} → ${d.title} (프리뷰)
          </div>
        </div>
      </div>
      <div id="diffView" class="p-5 hidden">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-3 text-[12px] leading-relaxed">
          <div>
            <div class="text-[11px] text-tx-tertiary mb-1">이전 (${d.prevVersion})</div>
            <div class="rounded-lg border border-bd-default overflow-hidden">
              <div class="px-3 py-2 diff-del">· 결제 게이트웨이: 단일 벤더(A)</div>
              <div class="px-3 py-2">· 이중 실패 시 수동 전환</div>
            </div>
          </div>
          <div>
            <div class="text-[11px] text-tx-tertiary mb-1">현재</div>
            <div class="rounded-lg border border-bd-default overflow-hidden">
              <div class="px-3 py-2 diff-add">· 결제 게이트웨이: A(주) / B(백업) / C(백업)</div>
              <div class="px-3 py-2">· 이중 실패 시 수동 전환</div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <section class="bg-white border border-bd-default rounded-xl shadow-subtle mb-5">
      <div class="px-5 py-3 border-b border-bd-default text-[13px] font-semibold">관련 문서</div>
      <ul class="divide-y divide-bd-default">
        ${d.linked.map(x => `
          <li class="flex items-center gap-3 px-5 py-3">
            <i data-lucide="file-text" class="w-4 h-4 text-tx-secondary"></i>
            <div class="flex-1 min-w-0">
              <div class="text-[13px] font-medium truncate">${x.name}</div>
              <div class="text-[11px] text-tx-tertiary">${x.meta}</div>
            </div>
            <a href="#project" aria-label="문서로 이동"><i data-lucide="external-link" class="w-4 h-4 text-tx-tertiary"></i></a>
          </li>`).join('')}
      </ul>
    </section>
    <section>
      <h3 class="text-[15px] font-semibold mb-3">승인 히스토리</h3>
      <div class="bg-white border border-bd-default rounded-xl shadow-subtle divide-y divide-bd-default">
        ${d.history.map(h => `
          <div class="p-4 flex items-start gap-3">
            <div class="w-7 h-7 rounded-full ${h.result==='승인'?'bg-st-okbg border-st-okbd':'bg-st-critbg border-st-critbd'} border flex items-center justify-center shrink-0">
              <i data-lucide="${h.result==='승인'?'check':'x'}" class="w-3.5 h-3.5 ${h.result==='승인'?'text-st-okfg':'text-st-critfg'}"></i>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-[11px] text-tx-tertiary">${h.date} · ${h.who}</div>
              <div class="text-[13px] font-medium">${h.target} — ${h.result}</div>
              ${h.comment ? `<div class="text-[12px] text-tx-secondary mt-0.5">"${h.comment}"</div>` : ''}
            </div>
          </div>`).join('')}
      </div>
    </section>
  `;
  const tog = document.getElementById('diffToggle');
  tog?.addEventListener('change', () => {
    document.getElementById('previewView').classList.toggle('hidden', tog.checked);
    document.getElementById('diffView').classList.toggle('hidden', !tog.checked);
  });
}

function renderReport(d){
  detailBody.innerHTML = `
    <header class="mb-5">
      <div class="flex flex-wrap items-center gap-2 mb-2">
        ${badge('주간 리포트','pend')}
        <a href="#project" class="text-[12px] text-tx-secondary hover:text-tx-primary">${d.project}</a>
      </div>
      <h1 class="text-[22px] lg:text-[28px] font-semibold leading-tight">${d.title}</h1>
      <div class="text-[12px] text-tx-secondary mt-2">Week ${d.weekNo} · ${d.submitter} · ${d.submittedAt}</div>
    </header>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">1. 이번 주 목표</h3>
      <ul class="space-y-2">
        ${d.goals.map(g => `
          <li class="flex items-start gap-2 text-[14px] ${g.done?'text-tx-primary':'text-tx-secondary'}">
            <i data-lucide="${g.done?'check-circle-2':'circle'}" class="w-4 h-4 ${g.done?'text-st-okfg':'text-tx-tertiary'} mt-0.5 shrink-0"></i>
            ${g.text}
          </li>`).join('')}
      </ul>
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">2. 완료된 작업</h3>
      <ul class="space-y-1.5 text-[14px]">
        ${d.completed.map(x => `<li class="flex gap-2"><i data-lucide="check" class="w-4 h-4 text-st-okfg shrink-0 mt-0.5"></i>${x}</li>`).join('')}
      </ul>
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">3. 진행 중 작업</h3>
      <div class="space-y-3">
        ${d.progressing.map(p => `
          <div>
            <div class="flex items-center justify-between text-[13px] mb-1">
              <span>${p.name}</span><span class="tabular text-tx-secondary">${p.pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${p.pct}%"></div></div>
          </div>`).join('')}
      </div>
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">4. 이슈 및 리스크</h3>
      ${d.risks.length ? d.risks.map(r => `
        <div class="p-3 rounded-lg border border-bd-default mb-2 last:mb-0">
          <div class="flex items-start justify-between gap-2">
            <div class="text-[13px] font-medium">${r.name}</div>
            ${badge(r.level, r.level==='High'?'crit':(r.level==='Medium'?'warn':'pend'))}
          </div>
          <div class="text-[12px] text-tx-secondary mt-1">대응: ${r.plan}</div>
        </div>`).join('') : `<div class="text-[13px] text-tx-tertiary">이번 주 신규 리스크 없음</div>`}
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">5. 다음 주 계획</h3>
      <ul class="space-y-1.5 text-[14px] text-tx-primary">
        ${d.nextWeek.map(x => `<li class="flex gap-2"><i data-lucide="arrow-right" class="w-4 h-4 text-tx-tertiary mt-0.5"></i>${x}</li>`).join('')}
      </ul>
    </section>
    <section class="rounded-xl p-5 mb-4 bg-st-pendbg border border-st-pendbd">
      <div class="flex items-center gap-2 mb-2">
        <i data-lucide="user-check" class="w-4 h-4 text-st-pendfg"></i>
        <h3 class="text-[14px] font-semibold">6. 고객 확인 필요 항목</h3>
      </div>
      <ul class="space-y-1.5 text-[14px] text-tx-primary">
        ${d.clientTodo.map(x => `<li class="flex gap-2"><span class="dot bg-st-pendfg mt-2 shrink-0"></span>${x}</li>`).join('')}
      </ul>
    </section>
  `;
}

function renderInfo(d){
  detailBody.innerHTML = `
    <header class="mb-5">
      <div class="text-[12px] text-tx-secondary mb-1">${d.project}</div>
      <h1 class="text-[22px] lg:text-[28px] font-semibold leading-tight">${d.title}</h1>
    </header>
    <div class="bg-white border border-bd-default rounded-xl p-6 shadow-subtle text-[14px] text-tx-primary leading-relaxed">
      ${d.body || '추가 정보가 없습니다.'}
    </div>
  `;
}

document.querySelectorAll('.report-item').forEach(b => {
  b.addEventListener('click', () => selectReport(b.getAttribute('data-item'), true));
});
document.getElementById('detailBack')?.addEventListener('click', () => {
  detailPane.classList.add('hidden');
  listPane.classList.remove('hidden');
  listPane.classList.add('lg:block');
});

/* ============== Bottom Sheet (반려/보류) ============== */
const sheet = document.getElementById('sheetRoot');
const sheetPanel = document.getElementById('sheetPanel');
const sheetTitle = document.getElementById('sheetTitle');
function openReportDecisionSheet(kind){
  sheetTitle.textContent = kind === 'reject' ? '반려 사유' : '보류 사유';
  sheet.classList.remove('hidden');
  sheet.setAttribute('aria-hidden','false');
  requestAnimationFrame(() => sheetPanel.classList.add('open'));
}
function closeReportDecisionSheet(){
  sheetPanel.classList.remove('open');
  setTimeout(() => { sheet.classList.add('hidden'); sheet.setAttribute('aria-hidden','true'); }, 220);
}
let decisionConfirmLastFocus = null;
function ensureDecisionConfirm(){
  let modal = document.getElementById('decisionConfirmModal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'decisionConfirmModal';
  modal.className = 'fixed inset-0 z-[80] hidden items-center justify-center bg-black/50 px-4';
  modal.setAttribute('role','dialog');
  modal.setAttribute('aria-modal','true');
  modal.setAttribute('aria-labelledby','decisionConfirmTitle');
  modal.setAttribute('aria-describedby','decisionConfirmMessage');
  modal.setAttribute('data-confirm-backdrop','');
  modal.innerHTML = `
    <div class="w-full max-w-sm rounded-2xl border border-bd-default bg-white p-5 shadow-elevated">
      <div class="flex items-start gap-3">
        <div id="decisionConfirmIcon" class="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-st-warnbg text-st-warnfg">
          <i data-lucide="circle-alert" class="w-5 h-5"></i>
        </div>
        <div class="min-w-0">
          <h2 id="decisionConfirmTitle" class="text-[17px] font-semibold text-tx-primary"></h2>
          <p id="decisionConfirmMessage" class="mt-1 text-[13px] leading-relaxed text-tx-secondary"></p>
        </div>
      </div>
      <div class="mt-5 grid grid-cols-2 gap-2">
        <button type="button" data-confirm-cancel class="h-10 rounded-lg border border-bd-default bg-white text-[13px] font-semibold text-tx-primary hover:bg-bg-secondary">취소</button>
        <button type="button" data-confirm-ok class="h-10 rounded-lg text-[13px] font-semibold text-white">확인</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => {
    if (e.target.matches('[data-confirm-backdrop], [data-confirm-cancel]')) closeDecisionConfirm();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeDecisionConfirm();
  });
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
  return modal;
}
function closeDecisionConfirm(){
  const modal = document.getElementById('decisionConfirmModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
  if (decisionConfirmLastFocus) {
    decisionConfirmLastFocus.focus?.();
    decisionConfirmLastFocus = null;
  }
}
function openDecisionConfirm({ title, message, tone = 'crit', onConfirm }){
  const modal = ensureDecisionConfirm();
  decisionConfirmLastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  modal.querySelector('#decisionConfirmTitle').textContent = title;
  modal.querySelector('#decisionConfirmMessage').textContent = message;
  const icon = modal.querySelector('#decisionConfirmIcon');
  const confirmBtn = modal.querySelector('[data-confirm-ok]');
  const toneClass = tone === 'ok'
    ? 'bg-st-okfg hover:brightness-95'
    : 'bg-st-critfg hover:brightness-95';
  const iconClass = tone === 'ok'
    ? 'mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-st-okbg text-st-okfg'
    : 'mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-st-critbg text-st-critfg';
  icon.className = iconClass;
  confirmBtn.className = `h-10 rounded-lg text-[13px] font-semibold text-white ${toneClass}`;
  confirmBtn.onclick = () => {
    closeDecisionConfirm();
    onConfirm?.();
  };
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => confirmBtn.focus());
  if (window.refreshIcons) window.refreshIcons(); else if (window.lucide) window.lucide.createIcons();
}
function completeReportApprove(){
  const btn = document.getElementById('btnApprove');
  if (!btn) return;
  const orig = btn.innerHTML;
  btn.innerHTML = '<i data-lucide="check-circle-2" class="w-4 h-4"></i>승인 완료';
  refreshIcons();
  setTimeout(()=> { btn.innerHTML = orig; refreshIcons(); }, 1400);
}
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => openReportDecisionSheet(b.dataset.act)));
document.getElementById('btnApprove')?.addEventListener('click', () => {
  openDecisionConfirm({
    title: '승인하시겠습니까?',
    message: '확인하면 이 리포트가 승인 처리되고 승인 기록에 남습니다.',
    tone: 'ok',
    onConfirm: completeReportApprove
  });
});
document.getElementById('btnReject')?.addEventListener('click', () => {
  openDecisionConfirm({
    title: '반려하시겠습니까?',
    message: '확인하면 반려 사유 입력 단계로 이동합니다.',
    tone: 'crit',
    onConfirm: () => openReportDecisionSheet('reject')
  });
});
sheet?.addEventListener('click', (e) => { if (e.target.matches('[data-close-sheet]')) closeReportDecisionSheet(); });
document.getElementById('sheetSubmit')?.addEventListener('click', closeReportDecisionSheet);

/* ============================================================
   [R3] 이슈 · 변경 센터
   ============================================================ */
const CHANGE_DATA = {
  // 이슈
  'IS-0089': { kind:'issue', title:'로그인 시 간헐적 타임아웃 발생',
    status:'신규', statusTone:'pend', severity:'중요', severityTone:'crit',
    project:'(주)테크컴퍼스 ERP 개편', requester:'김대표', assignee:'이지원 PM', createdAt:'2시간 전',
    repro:'하루 10회 중 1~2회 로그인 직후 403 응답. 세션 만료 처리 흐름에서 발생.',
    impact:'일부 사용자 ERP 접근 불가. 재로그인 시 정상화.',
    attachments:[{name:'timeout-log.txt', size:'42KB'},{name:'screenshot.png', size:'128KB'}],
    comments:[
      {who:'이지원 PM', at:'1시간 전', body:'재현 시도 중입니다. 로그 확보 부탁드립니다.'},
      {who:'김대표', at:'2시간 전', body:'프로덕션에서 오늘 오전 2건 발생했습니다.'}
    ],
    history:[{at:'2시간 전', who:'김대표', text:'이슈 등록'}]
  },
  'IS-0087': { kind:'issue', title:'PDF 리포트 포맷 깨짐',
    status:'처리 중', statusTone:'warn', severity:'보통', severityTone:'rej',
    project:'고객 포털 리뉴얼', requester:'박준호 PM', assignee:'박준호 PM', createdAt:'3일 전',
    repro:'한글 폰트 미포함으로 페이지 하단 텍스트가 잘림.',
    impact:'주간 리포트 PDF 가독성 저하.',
    attachments:[{name:'broken.pdf', size:'1.1MB'}],
    comments:[{who:'박준호 PM', at:'어제', body:'폰트 임베딩 파이프라인 수정 중.'}],
    history:[{at:'어제', who:'박준호 PM', text:'처리 중으로 상태 변경'},{at:'3일 전', who:'박준호 PM', text:'이슈 등록'}]
  },
  'IS-0085': { kind:'issue', title:'메일 발송 지연',
    status:'해결', statusTone:'ok', severity:'낮음', severityTone:'rej',
    project:'물류 관리 시스템', requester:'최유진 PM', assignee:'최유진 PM', createdAt:'1주일 전',
    repro:'SMTP 큐가 5분 이상 적재되는 현상.',
    impact:'알림 메일 수신 지연 최대 10분.',
    attachments:[],
    comments:[{who:'최유진 PM', at:'3일 전', body:'SMTP 큐 워커 수 조정하여 해결.'}],
    history:[{at:'3일 전', who:'최유진 PM', text:'해결 처리'},{at:'1주일 전', who:'최유진 PM', text:'이슈 등록'}]
  },
  // 변경 요청
  'CH-0124': { kind:'change', title:'결제 수단 PayPal 추가 요청',
    status:'확인 필요', statusTone:'pend', severity:'중요', severityTone:'crit',
    project:'(주)테크컴퍼스 ERP 개편', requester:'이지원 PM', assignee:'김대표', createdAt:'어제',
    reason:'해외 거래처 요청으로 PayPal 결제 수단 추가.',
    proposal:'체크아웃 흐름에 PayPal 옵션을 추가하고 환불 케이스 대응 정책 수립.',
    impact:{ schedule:'+5일', cost:'+20%', quality:'중립', deps:['결제 모듈','정산 모듈','환불 정책'] },
    attachments:[{name:'paypal-spec.pdf', size:'640KB'}],
    comments:[{who:'이지원 PM', at:'어제', body:'영향 분석 완료. 김대표님 검토 부탁드립니다.'}],
    history:[{at:'어제', who:'이지원 PM', text:'확인 필요로 상태 변경'},{at:'2일 전', who:'이지원 PM', text:'변경 요청 등록'}]
  },
  'CH-0122': { kind:'change', title:'PM 대시보드 추가 그래프 요구',
    status:'영향 분석 중', statusTone:'warn', severity:'보통', severityTone:'rej',
    project:'고객 포털 리뉴얼', requester:'박준호 PM', assignee:'박준호 PM', createdAt:'2일 전',
    reason:'운영팀 KPI 가시성 개선 요청.',
              proposal:'PM 대시보드에 전환율·이탈률 그래프 2종 추가.',
    impact:{ schedule:'+2일', cost:'+5%', quality:'상향', deps:['대시보드 컴포넌트']},
    attachments:[],
    comments:[],
    history:[{at:'2일 전', who:'박준호 PM', text:'변경 요청 등록'}]
  },
  'CH-0120': { kind:'change', title:'사용자 역할 1개 추가 — "감사자" 역할',
    status:'승인', statusTone:'ok', severity:'낮음', severityTone:'rej',
    project:'물류 관리 시스템', requester:'최유진 PM', assignee:'김대표', createdAt:'5일 전',
    reason:'감사 대응을 위한 읽기 전용 역할 필요.',
    proposal:'감사자 역할을 추가하고 권한 매트릭스 업데이트.',
    impact:{ schedule:'+1일', cost:'0%', quality:'상향', deps:['권한 매트릭스']},
    attachments:[],
    comments:[{who:'김대표', at:'4일 전', body:'승인합니다.'}],
    history:[{at:'4일 전', who:'김대표', text:'승인으로 상태 변경'},{at:'5일 전', who:'최유진 PM', text:'변경 요청 등록'}]
  }
};

const chListPane = document.getElementById('changesListPane');
const chDetailPane = document.getElementById('changesDetailPane');
const chDetailBody = document.getElementById('changesDetailBody');
const issueBar = document.getElementById('issueActionBar');
const changeBar = document.getElementById('changeActionBar');

function switchChTab(tab){
  window._chTab = tab;
  const l1 = document.getElementById('chTabIssue'), l2 = document.getElementById('chTabChange');
  const isIssue = tab === 'issue';
  l1.classList.toggle('tab-active', isIssue); l2.classList.toggle('tab-active', !isIssue);
  l1.classList.toggle('border-brand-primary', isIssue); l1.classList.toggle('text-tx-primary', isIssue);
  l1.classList.toggle('border-transparent', !isIssue); l1.classList.toggle('text-tx-tertiary', !isIssue);
  l2.classList.toggle('border-brand-primary', !isIssue); l2.classList.toggle('text-tx-primary', !isIssue);
  l2.classList.toggle('border-transparent', isIssue); l2.classList.toggle('text-tx-tertiary', isIssue);
  document.getElementById('issueList').classList.toggle('hidden', !isIssue);
  document.getElementById('changeList').classList.toggle('hidden', isIssue);
  // 기본 상세 렌더
  selectChange(isIssue ? 'IS-0089' : 'CH-0124', window.matchMedia('(min-width:1024px)').matches);
}
document.querySelectorAll('[data-ch-tab]').forEach(b => b.addEventListener('click', () => switchChTab(b.dataset.chTab)));

function selectChange(id, autoOpenDetail){
  const d = CHANGE_DATA[id]; if (!d) return;
  document.querySelectorAll('.change-item').forEach(b => {
    if (b.getAttribute('data-change-item') === id) b.classList.add('border-brand-primary','bg-bg-secondary');
    else b.classList.remove('border-brand-primary','bg-bg-secondary');
  });
  document.getElementById('changesMobileTitle').textContent = `#${id}`;

  const isChange = d.kind === 'change';
  issueBar.classList.toggle('hidden', isChange);
  changeBar.classList.toggle('hidden', !isChange);

  chDetailBody.innerHTML = `
    <header class="mb-5">
      <div class="flex flex-wrap items-center gap-2 mb-2">
        <span class="text-[11px] font-semibold text-tx-tertiary tabular">#${id}</span>
        ${badge(isChange ? '변경 요청' : '이슈', isChange ? 'warn' : 'pend')}
        ${badge(d.severity, d.severityTone)}
        <a href="#project" class="text-[12px] text-tx-secondary hover:text-tx-primary">${d.project}</a>
      </div>
      <h1 class="text-[22px] lg:text-[28px] font-semibold leading-tight">${d.title}</h1>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-[12px] text-tx-secondary">
        <span>요청자 · <span class="text-tx-primary font-medium">${d.requester}</span></span>
        <span>담당 · ${d.assignee}</span>
        <span>등록일 · ${d.createdAt}</span>
        <span>상태 · ${badge(d.status, d.statusTone)}</span>
      </div>
    </header>

    ${isChange ? `
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-2">변경 이유</h3>
      <p class="text-[14px] text-tx-primary leading-relaxed">${d.reason}</p>
      <h3 class="text-[14px] font-semibold mt-4 mb-2">제안 내용</h3>
      <p class="text-[14px] text-tx-primary leading-relaxed">${d.proposal}</p>
    </section>
    <section class="rounded-xl p-5 mb-4 bg-st-pendbg border border-st-pendbd">
      <h3 class="text-[14px] font-semibold mb-3">영향 분석</h3>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div class="p-3 rounded-lg border border-st-pendbd bg-white">
          <div class="text-[11px] text-tx-secondary">일정 영향</div>
          <div class="text-[18px] font-semibold tabular mt-0.5">${d.impact.schedule}</div>
        </div>
        <div class="p-3 rounded-lg border border-st-pendbd bg-white">
          <div class="text-[11px] text-tx-secondary">비용 영향</div>
          <div class="text-[18px] font-semibold tabular mt-0.5">${d.impact.cost}</div>
        </div>
        <div class="p-3 rounded-lg border border-st-pendbd bg-white">
          <div class="text-[11px] text-tx-secondary">품질 영향</div>
          <div class="mt-1">${badge(d.impact.quality, d.impact.quality==='상향'?'ok':(d.impact.quality==='하향'?'crit':'rej'))}</div>
        </div>
        <div class="p-3 rounded-lg border border-st-pendbd bg-white col-span-2 lg:col-span-1">
          <div class="text-[11px] text-tx-secondary">의존성</div>
          <div class="text-[12px] text-tx-primary mt-1 leading-snug">${d.impact.deps.map(x=>`· ${x}`).join('<br>')}</div>
        </div>
      </div>
    </section>
    ` : `
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-2">재현 조건</h3>
      <p class="text-[14px] text-tx-primary leading-relaxed">${d.repro}</p>
      <h3 class="text-[14px] font-semibold mt-4 mb-2">영향 범위</h3>
      <p class="text-[14px] text-tx-primary leading-relaxed">${d.impact}</p>
    </section>
    `}

    <section class="bg-white border border-bd-default rounded-xl shadow-subtle mb-4">
      <div class="px-5 py-3 border-b border-bd-default text-[13px] font-semibold">첨부 파일</div>
      ${d.attachments.length ? `
        <ul class="divide-y divide-bd-default">
          ${d.attachments.map(a=>`
            <li class="flex items-center gap-3 px-5 py-3">
              <i data-lucide="paperclip" class="w-4 h-4 text-tx-secondary"></i>
              <div class="flex-1 min-w-0">
                <div class="text-[13px] font-medium truncate">${a.name}</div>
                <div class="text-[11px] text-tx-tertiary">${a.size}</div>
              </div>
              <i data-lucide="download" class="w-4 h-4 text-tx-tertiary"></i>
            </li>`).join('')}
        </ul>` : `<div class="px-5 py-4 text-[13px] text-tx-tertiary">첨부 파일 없음</div>`}
    </section>

    <section class="bg-white border border-bd-default rounded-xl shadow-subtle mb-4">
      <div class="px-5 py-3 border-b border-bd-default text-[13px] font-semibold">댓글 · ${d.comments.length}</div>
      <ul class="divide-y divide-bd-default">
        ${d.comments.length ? d.comments.map(c=>`
          <li class="p-4 flex items-start gap-3">
            <div class="w-8 h-8 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[12px] font-semibold shrink-0">${c.who[0]}</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center gap-2 text-[12px] text-tx-tertiary"><span class="font-semibold text-tx-primary">${c.who}</span><span>· ${c.at}</span></div>
              <p class="text-[14px] text-tx-primary leading-relaxed mt-1">${c.body}</p>
            </div>
          </li>`).join('') : `<li class="px-5 py-4 text-[13px] text-tx-tertiary">아직 댓글이 없습니다.</li>`}
      </ul>
      <div class="p-4 border-t border-bd-default">
        <textarea rows="3" placeholder="댓글을 입력하세요" class="w-full px-3 py-2.5 text-[14px] bg-bg-secondary border border-bd-default rounded-lg focus:outline-none focus:bg-white focus:border-brand-primary resize-none"></textarea>
        <div class="flex items-center justify-between mt-2">
          <button class="h-9 px-3 text-[12px] rounded-md hover:bg-bg-secondary inline-flex items-center gap-1.5"><i data-lucide="paperclip" class="w-4 h-4"></i>첨부</button>
          <button class="h-9 px-4 rounded-md bg-brand-primary text-white text-[12px] font-semibold hover:bg-brand-hover">댓글</button>
        </div>
      </div>
    </section>

    <section>
      <h3 class="text-[15px] font-semibold mb-3">상태 변경 히스토리</h3>
      <div class="bg-white border border-bd-default rounded-xl shadow-subtle">
        <ol class="p-4 space-y-3">
          ${d.history.map(h=>`
            <li class="flex gap-3">
              <div class="w-2 h-2 rounded-full bg-brand-primary mt-1.5 shrink-0"></div>
              <div>
                <div class="text-[11px] text-tx-tertiary">${h.at} · ${h.who}</div>
                <div class="text-[13px] text-tx-primary">${h.text}</div>
              </div>
            </li>`).join('')}
        </ol>
      </div>
    </section>
  `;

  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    chListPane.classList.add('hidden');
    chListPane.classList.remove('lg:block');
    chDetailPane.classList.remove('hidden');
  }
  refreshIcons();
  chDetailPane.scrollTo?.({top:0, behavior:'instant'});
}

document.querySelectorAll('.change-item').forEach(b => {
  b.addEventListener('click', () => selectChange(b.getAttribute('data-change-item'), true));
});
document.getElementById('changesDetailBack')?.addEventListener('click', () => {
  chDetailPane.classList.add('hidden');
  chListPane.classList.remove('hidden');
  chListPane.classList.add('lg:block');
});

/* ============================================================
   [R3] 문서 · 산출물 허브
   ============================================================ */
const DOC_DATA = {
  '1': { name:'요구사항 명세서', ver:'v2.1', type:'PDF', cls:'ft-pdf',
    cat:'요구사항', project:'(주)테크컴퍼스 ERP 개편', size:'2.1MB',
    uploader:'이지원 PM', uploadedAt:'2일 전', milestone:'요구사항 정의',
    status:'승인됨', statusTone:'ok',
    versions:[
      {v:'v2.1', status:'승인됨', statusTone:'ok', by:'김대표', at:'2일 전', note:'결제 모듈 구조 반영 확인'},
      {v:'v2.0', status:'반려', statusTone:'crit', by:'김대표', at:'4일 전', note:'요구사항 2번 항목 보강 필요'},
      {v:'v1.2', status:'승인됨', statusTone:'ok', by:'김대표', at:'1주일 전', note:''},
      {v:'v1.0', status:'초안', statusTone:'rej', by:'이지원 PM', at:'2주일 전', note:''}
    ],
    linked:[
      {kind:'approval', name:'요구사항 명세서 v2.1 — 결제 모듈 승인', href:'#approvals'},
      {kind:'change', name:'#CH-0124 결제 수단 PayPal 추가', href:'#approvals?section=changes'}
    ]
  },
  '2': { name:'결제 모듈 설계도', ver:'v0.3', type:'FIG', cls:'ft-fig',
    cat:'디자인', project:'(주)테크컴퍼스 ERP 개편', size:'—',
    uploader:'이지원 PM', uploadedAt:'5시간 전', milestone:'결제 모듈 설계',
    status:'검토 중', statusTone:'warn',
    versions:[{v:'v0.3', status:'검토 중', statusTone:'warn', by:'이지원 PM', at:'5시간 전', note:'PG 3개 라우팅 반영'}],
    linked:[]
  },
  '3': { name:'Week 5 주간 리포트', ver:'v1.0', type:'PDF', cls:'ft-pdf',
    cat:'회의록', project:'고객 포털 리뉴얼', size:'1.2MB',
    uploader:'박준호 PM', uploadedAt:'어제', milestone:'디자인 단계',
    status:'완료', statusTone:'ok',
    versions:[{v:'v1.0', status:'완료', statusTone:'ok', by:'박준호 PM', at:'어제', note:''}],
    linked:[{kind:'report', name:'Week 5 주간 리포트', href:'#approvals'}]
  },
  '4': { name:'데이터 마이그레이션 계획', ver:'v0.5', type:'XLS', cls:'ft-xls',
    cat:'개발', project:'물류 관리 시스템', size:'420KB',
    uploader:'최유진 PM', uploadedAt:'1주일 전', milestone:'마이그레이션 준비',
    status:'반려됨', statusTone:'crit',
    versions:[
      {v:'v0.5', status:'반려됨', statusTone:'crit', by:'김대표', at:'1주일 전', note:'다운타임 계획 보완 필요'},
      {v:'v0.3', status:'초안', statusTone:'rej', by:'최유진 PM', at:'2주일 전', note:''}
    ],
    linked:[]
  },
  '5': { name:'킥오프 회의록', ver:'v1.0', type:'DOC', cls:'ft-doc',
    cat:'회의록', project:'(주)테크컴퍼스 ERP 개편', size:'180KB',
    uploader:'이지원 PM', uploadedAt:'2주일 전', milestone:'준비 단계',
    status:'승인됨', statusTone:'ok',
    versions:[{v:'v1.0', status:'승인됨', statusTone:'ok', by:'김대표', at:'2주일 전', note:''}],
    linked:[]
  },
  '6': { name:'UI 스타일 가이드', ver:'v1.3', type:'FIG', cls:'ft-fig',
    cat:'디자인', project:'고객 포털 리뉴얼', size:'—',
    uploader:'박준호 PM', uploadedAt:'3주일 전', milestone:'디자인 기준 수립',
    status:'승인됨', statusTone:'ok',
    versions:[{v:'v1.3', status:'승인됨', statusTone:'ok', by:'김대표', at:'3주일 전', note:''}],
    linked:[]
  }
};

const docListViewEl = document.getElementById('docListView');
const docGridViewEl = document.getElementById('docGridView');
const docDetailPane = document.getElementById('docDetailPane');
const docDetailBody = document.getElementById('docDetailBody');
const docListPaneEl = document.getElementById('docListPane');

function selectDoc(id, autoOpenDetail){
  const d = DOC_DATA[id]; if (!d) return;
  document.querySelectorAll('.doc-item').forEach(b => {
    if (b.getAttribute('data-doc-item') === id) b.classList.add('bg-bg-secondary');
    else b.classList.remove('bg-bg-secondary');
  });
  document.getElementById('docMobileTitle').textContent = d.name;

  docDetailBody.innerHTML = `
    <!-- 프리뷰 -->
    <section class="bg-white border border-bd-default rounded-xl shadow-subtle mb-4 overflow-hidden">
      <div class="preview-ph h-48 flex items-center justify-center border-b border-bd-default">
        <span class="text-[11px] font-bold px-2.5 py-1 rounded ${d.cls} border">${d.type}</span>
      </div>
      <div class="flex items-center gap-2 p-3">
        <button class="h-9 px-3 rounded-md bg-brand-primary text-white text-[12px] font-semibold hover:bg-brand-hover inline-flex items-center gap-1.5"><i data-lucide="download" class="w-3.5 h-3.5"></i>다운로드</button>
        <button class="h-9 px-3 rounded-md border border-bd-default text-[12px] font-semibold hover:bg-bg-secondary inline-flex items-center gap-1.5"><i data-lucide="share-2" class="w-3.5 h-3.5"></i>공유</button>
        <button class="h-9 px-3 rounded-md border border-bd-default text-[12px] font-semibold hover:bg-bg-secondary inline-flex items-center gap-1.5"><i data-lucide="message-square" class="w-3.5 h-3.5"></i>코멘트</button>
      </div>
    </section>

    <!-- 메타 -->
    <section class="bg-white border border-bd-default rounded-xl shadow-subtle mb-4 p-5">
      <div class="flex items-start justify-between gap-2 mb-2">
        <h2 class="text-[17px] font-semibold leading-snug">${d.name}</h2>
        ${badge(d.status, d.statusTone)}
      </div>
      <div class="text-[12px] text-tx-secondary grid grid-cols-2 gap-y-1.5 mt-3">
        <span>현재 버전</span><span class="text-tx-primary font-medium tabular">${d.ver}</span>
        <span>유형</span><span class="text-tx-primary font-medium">${d.type}</span>
        <span>크기</span><span class="text-tx-primary font-medium">${d.size}</span>
        <span>업로드자</span><span class="text-tx-primary font-medium">${d.uploader}</span>
        <span>업로드일</span><span class="text-tx-primary font-medium">${d.uploadedAt}</span>
        <span>프로젝트</span><a href="#project" class="text-brand-primary font-medium hover:underline">${d.project}</a>
        <span>단계</span><span class="text-tx-primary font-medium">${d.milestone}</span>
      </div>
    </section>

    <!-- 버전 히스토리 -->
    <section class="mb-4">
      <h3 class="text-[14px] font-semibold mb-3">버전 히스토리</h3>
      <div class="bg-white border border-bd-default rounded-xl shadow-subtle">
        <ol class="divide-y divide-bd-default">
          ${d.versions.map((v,i)=>`
            <li class="p-4">
              <div class="flex items-center gap-2">
                <span class="text-[13px] font-semibold tabular">${v.v}</span>
                ${i===0 ? '<span class="text-[10px] font-semibold text-tx-tertiary">(현재)</span>' : ''}
                ${badge(v.status, v.statusTone)}
              </div>
              <div class="text-[11px] text-tx-tertiary mt-1">${v.by} · ${v.at}</div>
              ${v.note ? `<div class="text-[12px] text-tx-secondary mt-1">"${v.note}"</div>` : ''}
              ${i!==0 ? `<div class="flex items-center gap-2 mt-2">
                <button class="h-7 px-2 text-[11px] rounded border border-bd-default hover:bg-bg-secondary">이전과 비교</button>
                <button class="h-7 px-2 text-[11px] rounded border border-bd-default hover:bg-bg-secondary inline-flex items-center gap-1"><i data-lucide="download" class="w-3 h-3"></i>다운로드</button>
              </div>` : ''}
            </li>`).join('')}
        </ol>
      </div>
    </section>

    <!-- 연결된 항목 -->
    <section>
      <h3 class="text-[14px] font-semibold mb-3">연결된 항목</h3>
      <div class="bg-white border border-bd-default rounded-xl shadow-subtle">
        ${d.linked.length ? `<ul class="divide-y divide-bd-default">
          ${d.linked.map(l=>`
            <li><a href="${l.href}" class="flex items-center gap-3 px-5 py-3 hover:bg-bg-secondary">
              <i data-lucide="${l.kind==='approval'?'file-check-2':l.kind==='change'?'git-pull-request':'file-text'}" class="w-4 h-4 text-tx-secondary"></i>
              <div class="flex-1 min-w-0"><div class="text-[13px] font-medium truncate">${l.name}</div></div>
              <i data-lucide="external-link" class="w-4 h-4 text-tx-tertiary"></i>
            </a></li>`).join('')}
        </ul>` : `<div class="px-5 py-4 text-[13px] text-tx-tertiary">연결된 항목이 없습니다.</div>`}
      </div>
    </section>
  `;

  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    // 모바일에서는 상세 전체 화면
    if (!window.matchMedia('(min-width:1024px)').matches) {
      docListPaneEl.classList.add('hidden');
    }
    docDetailPane.classList.remove('hidden');
  }
  refreshIcons();
}

document.querySelectorAll('.doc-item').forEach(b => {
  b.addEventListener('click', () => selectDoc(b.getAttribute('data-doc-item'), true));
});
document.getElementById('docDetailBack')?.addEventListener('click', () => {
  docDetailPane.classList.add('hidden');
  docListPaneEl.classList.remove('hidden');
});

// 문서 뷰 토글
document.getElementById('docViewList')?.addEventListener('click', () => {
  docListViewEl.classList.remove('hidden');
  docGridViewEl.classList.add('hidden');
  docGridViewEl.classList.remove('grid');
  document.getElementById('docViewList').classList.add('bg-white','shadow-subtle','active');
  document.getElementById('docViewList').classList.remove('text-tx-secondary');
  document.getElementById('docViewGrid').classList.remove('bg-white','shadow-subtle','active');
  document.getElementById('docViewGrid').classList.add('text-tx-secondary');
});
document.getElementById('docViewGrid')?.addEventListener('click', () => {
  docListViewEl.classList.add('hidden');
  docGridViewEl.classList.remove('hidden');
  docGridViewEl.classList.add('grid');
  document.getElementById('docViewGrid').classList.add('bg-white','shadow-subtle','active');
  document.getElementById('docViewGrid').classList.remove('text-tx-secondary');
  document.getElementById('docViewList').classList.remove('bg-white','shadow-subtle','active');
  document.getElementById('docViewList').classList.add('text-tx-secondary');
});

/* ============================================================
   [R3] 알림 · 마이페이지 탭
   ============================================================ */
function switchProfTab(which){
  const isNotif = which === 'notif';
  document.getElementById('profPanelNotif')?.classList.toggle('hidden', !isNotif);
  document.getElementById('profPanelMy')?.classList.toggle('hidden', isNotif);
  const t1 = document.getElementById('profTabNotif'), t2 = document.getElementById('profTabMy');
  t1?.classList.toggle('tab-active', isNotif);
  t1?.classList.toggle('border-brand-primary', isNotif); t1?.classList.toggle('text-tx-primary', isNotif);
  t1?.classList.toggle('border-transparent', !isNotif); t1?.classList.toggle('text-tx-tertiary', !isNotif);
  t2?.classList.toggle('tab-active', !isNotif);
  t2?.classList.toggle('border-brand-primary', !isNotif); t2?.classList.toggle('text-tx-primary', !isNotif);
  t2?.classList.toggle('border-transparent', isNotif); t2?.classList.toggle('text-tx-tertiary', isNotif);
}
document.querySelectorAll('[data-prof-tab]').forEach(b => b.addEventListener('click', () => switchProfTab(b.dataset.profTab)));

function applyProfileEntryTab(){
  const tab = window._pendingProfileTab || (window._goMy ? 'my' : null);
  window._pendingProfileTab = null;
  window._goMy = false;
  if (tab === 'my' || tab === 'notif') {
    switchProfTab(tab);
  }
}

document.addEventListener('click', (e) => {
  const entry = e.target.closest('[data-profile-tab]');
  if (!entry) return;
  const tab = entry.getAttribute('data-profile-tab');
  if (tab !== 'notif' && tab !== 'my') return;
  window._pendingProfileTab = tab;
  const current = (location.hash || '').replace('#','').split('?')[0];
  if (current === 'profile') {
    applyProfileEntryTab();
  }
});

/* ============== 뷰포트 전환 감지 — 드로어/드롭다운 자동 정리 ============== */
(function(){
  const mq = window.matchMedia('(min-width: 1024px)');
  const onChange = () => {
    // 데스크톱 진입 시 모바일 드로어 자동 닫기 (768↔1024 전환 버그 방지)
    if (mq.matches && drawerOverlay && !drawerOverlay.classList.contains('hidden')) {
      drawerPanel?.classList.remove('open');
      drawerOverlay.classList.add('hidden');
      drawerOverlay.style.display = 'none';
    }
    // 뷰포트 변경 시 알림 드롭다운 닫기 (탑바 숨김/표시 경계)
    notifPanel?.classList.add('hidden');
    notifTrig?.setAttribute('aria-expanded','false');
  };
  if (mq.addEventListener) mq.addEventListener('change', onChange);
  else if (mq.addListener) mq.addListener(onChange);
})();

/* ============== [v1.1.0] 초기 role UI 적용 + 라우팅 ============== */
applyRoleUI();
navigate(location.hash || '#landing');
refreshIcons();

/* ============================================================
   [v1.3.0 — T3] 관리자 의뢰 접수함 데이터 + 렌더
   ============================================================ */
const INTAKE_DATA = [
  { id:'IN-2041', urgency:'crit', company:'(주)테크컴퍼스', title:'CRM 고도화 — 세일즈포스 연동',
    period:'3개월', budget:'1.5억', elapsed:'접수 3시간 경과', status:'신규',
    contact:'김대표 · ceo@techcompus.co.kr',
    summary:'기존 레거시 CRM에서 세일즈포스 라이선스로 이관. 데이터 마이그레이션 + 영업 BPM 재설계.',
    attachments:['요구사항 초안.pdf','ROI 분석.xlsx'],
    requirements:['기존 CRM 5년치 데이터 마이그레이션','영업팀 BPM 재설계','세일즈포스 권한 체계 수립','모바일 영업 앱 대응'] },
  { id:'IN-2040', urgency:'crit', company:'(주)블루로지', title:'WMS — 창고 3개 확장 프로젝트',
    period:'4개월', budget:'2.2억', elapsed:'접수 26시간 경과 (SLA 위반)', status:'신규',
    contact:'안상무 · ahn@bluelogi.kr',
    summary:'분당·오산·평택 창고 3개소 동시 WMS 도입. 실시간 재고 가시성 확보가 최대 목표.',
    attachments:['창고 Layout.pdf','현행 프로세스 분석.docx'],
    requirements:['창고 3개소 동시 구축','실시간 재고 가시성','본사 ERP와 2-way 연동','RF 스캐너 30대 연동'] },
  { id:'IN-2039', urgency:'warn', company:'(주)그린핀테크', title:'모바일 송금 앱 MVP',
    period:'5개월', budget:'3.0억', elapsed:'접수 1일 12시간 경과', status:'신규',
    contact:'정CTO · cto@greenfin.io',
    summary:'간편 송금 + 환전 기능의 MVP. 금융감독원 마이데이터 사업자 등록 완료.',
    attachments:['서비스 기획서 v0.8.pdf'],
    requirements:['iOS/Android 동시 런칭','FIDO 생체 인증','트랜잭션 감사 로그','7일 내 보안 감사 대응'] },
  { id:'IN-2038', urgency:'warn', company:'(주)휴먼센트릭', title:'HR 분석 대시보드',
    period:'2개월', budget:'0.8억', elapsed:'접수 2일 경과', status:'검토중',
    contact:'최이사 · choi@humancentric.com',
    summary:'HR 데이터 기반 이직 예측 + 조직 건강도 대시보드.',
    attachments:['요구사항서.pdf','샘플 데이터.xlsx'],
    requirements:['데이터 가명처리','Looker/Metabase 중 택1','월 단위 자동 집계','경영진 모바일 뷰'] },
  { id:'IN-2037', urgency:'ok', company:'(주)코어바이오', title:'임상시험 문서 관리 시스템',
    period:'6개월', budget:'4.5억', elapsed:'접수 3일 경과', status:'검토중',
    contact:'박본부장 · park@corebio.co',
    summary:'GxP 규제 준수 문서 관리 시스템. 21 CFR Part 11 준수 필요.',
    attachments:['규제 체크리스트.pdf','현행 시스템 분석서.pdf'],
    requirements:['21 CFR Part 11 준수','전자서명 기반 승인 워크플로','감사 추적 로그 10년 보관','검증(IQ/OQ/PQ) 문서 산출'] },
  { id:'IN-2036', urgency:'ok', company:'(주)이커머스탑', title:'상품 추천 엔진 고도화',
    period:'3개월', budget:'1.2억', elapsed:'접수 4일 경과', status:'견적발송',
    contact:'한팀장 · han@ectop.kr',
    summary:'기존 룰 기반 추천을 ML 기반으로 교체. 개인화 구매 전환율 +20% 목표.',
    attachments:['견적 요청서.pdf'],
    requirements:['실시간 추천 (<200ms)','A/B 테스트 프레임워크','Cold-start 대응','월 5천만 이벤트 처리'] }
];

function renderIntakeList(){
  const wrap = document.getElementById('intakeList');
  if (!wrap) return;
  wrap.innerHTML = INTAKE_DATA.map(it => {
    const toneBar = {crit:'bg-st-critfg', warn:'bg-st-warnfg', ok:'bg-st-okfg'}[it.urgency];
    const statusBadge = it.status === '신규'
      ? `<span class="inline-flex items-center gap-1 h-5 px-1.5 rounded bg-st-critbg border border-st-critbd text-st-critfg text-[10px] font-semibold ordo-c-status-badge">신규</span>`
      : `<span class="inline-flex items-center gap-1 h-5 px-1.5 rounded bg-st-pendbg border border-st-pendbd text-st-pendfg text-[10px] font-semibold ordo-c-status-badge">${it.status}</span>`;
    const elapsedCls = it.elapsed.includes('SLA 위반') ? 'text-st-critfg font-semibold' : 'text-tx-secondary';
    return `<button data-intake="${it.id}" class="intake-item w-full text-left relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis transition block">
      <span class="bar-l ${toneBar}"></span>
      <div class="flex items-center gap-2 mb-1.5 flex-wrap">
        ${statusBadge}
        <span class="text-[11px] text-tx-tertiary truncate">${it.company}</span>
      </div>
      <div class="text-[14px] font-semibold leading-snug">${it.title}</div>
      <div class="text-[11px] text-tx-secondary mt-1.5">예상 규모: ${it.period} · ${it.budget}</div>
      <div class="flex items-center justify-between mt-2">
        <span class="text-[11px] ${elapsedCls}">${it.elapsed}</span>
        <i data-lucide="chevron-right" class="w-4 h-4 text-tx-tertiary"></i>
      </div>
    </button>`;
  }).join('');
  refreshIcons();
  wrap.querySelectorAll('.intake-item').forEach(b => {
    b.addEventListener('click', () => selectIntake(b.getAttribute('data-intake'), window.matchMedia('(min-width:1024px)').matches));
  });
}

function selectIntake(id, autoOpenDetail){
  const d = INTAKE_DATA.find(x => x.id === id); if (!d) return;
  document.querySelectorAll('.intake-item').forEach(b => {
    b.classList.toggle('border-brand-primary', b.getAttribute('data-intake') === id);
    b.classList.toggle('bg-bg-secondary', b.getAttribute('data-intake') === id);
  });
  const mt = document.getElementById('intakeDetailMobileTitle'); if (mt) mt.textContent = d.title;

  const body = document.getElementById('intakeDetailBody');
  body.innerHTML = `
    <div class="max-w-3xl mx-auto">
      <div class="flex items-center gap-2 flex-wrap mb-3">
        <span class="inline-flex items-center gap-1 h-6 px-2 rounded bg-bg-tertiary border border-bd-default text-[11px] font-mono text-tx-secondary">${d.id}</span>
        <span class="inline-flex items-center gap-1.5 h-6 px-2 rounded-md bg-st-critbg border border-st-critbd text-st-critfg text-[11px] font-semibold ordo-c-status-badge"><span class="dot bg-st-critfg"></span>${d.status}</span>
        <span class="text-[12px] text-tx-tertiary">· ${d.elapsed}</span>
      </div>
      <h1 class="text-[22px] lg:text-[26px] font-semibold leading-tight">${d.title}</h1>
      <div class="text-[13px] text-tx-secondary mt-1">${d.company} · ${d.contact}</div>

      <!-- 의뢰서 요약 -->
      <section class="mt-6 bg-white border border-bd-default rounded-xl p-5 shadow-subtle">
        <h2 class="text-[14px] font-semibold mb-3">의뢰서 요약</h2>
        <dl class="grid grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
          <div><dt class="text-[11px] text-tx-tertiary">예상 기간</dt><dd class="font-semibold mt-0.5">${d.period}</dd></div>
          <div><dt class="text-[11px] text-tx-tertiary">예상 예산</dt><dd class="font-semibold mt-0.5 tabular">${d.budget}</dd></div>
          <div><dt class="text-[11px] text-tx-tertiary">회사</dt><dd class="font-semibold mt-0.5 truncate">${d.company}</dd></div>
          <div><dt class="text-[11px] text-tx-tertiary">담당자</dt><dd class="font-semibold mt-0.5 truncate">${d.contact.split(' · ')[0]}</dd></div>
        </dl>
        <div class="mt-4 pt-4 border-t border-bd-default">
          <div class="text-[11px] text-tx-tertiary mb-1">범위·목적</div>
          <p class="text-[13px] leading-relaxed">${d.summary}</p>
        </div>
      </section>

      <!-- 첨부 문서 -->
      <section class="mt-4 bg-white border border-bd-default rounded-xl p-5 shadow-subtle">
        <h2 class="text-[14px] font-semibold mb-3">첨부 문서</h2>
        <ul class="space-y-2">
          ${d.attachments.map(a => `<li class="flex items-center gap-2 p-2 rounded-lg border border-bd-default hover:bg-bg-secondary">
            <i data-lucide="file-text" class="w-4 h-4 text-tx-secondary"></i>
            <span class="text-[13px] truncate flex-1">${a}</span>
            <button class="text-[11px] text-tx-secondary hover:text-tx-primary">다운로드</button>
          </li>`).join('')}
        </ul>
      </section>

      <!-- 초기 요구사항 -->
      <section class="mt-4 bg-white border border-bd-default rounded-xl p-5 shadow-subtle">
        <h2 class="text-[14px] font-semibold mb-3">클라이언트 초기 요구사항</h2>
        <ul class="space-y-2 text-[13px]">
          ${d.requirements.map(r => `<li class="flex items-start gap-2"><i data-lucide="check" class="w-4 h-4 text-st-okfg mt-0.5 shrink-0"></i><span>${r}</span></li>`).join('')}
        </ul>
      </section>

      <!-- 의뢰 히스토리 (감사 Timeline) -->
      <section class="mt-4 bg-white border border-bd-default rounded-xl p-5 shadow-subtle">
        <h2 class="text-[14px] font-semibold mb-3">접수 경과</h2>
        <ol class="ordo-c-timeline space-y-3 border-l-2 border-bd-default pl-5 ml-1">
          <li class="relative">
            <span class="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-st-okfg"></span>
            <div class="text-[13px] font-semibold">의뢰 접수</div>
            <div class="text-[11px] text-tx-tertiary">${d.elapsed} · 자동 알림 발송됨</div>
          </li>
          <li class="relative">
            <span class="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-brand-primary ring-4 ring-brand-primary/15"></span>
            <div class="text-[13px] font-semibold">PM 검토 중</div>
            <div class="text-[11px] text-tx-tertiary">지금 · 본인 열람 중</div>
          </li>
          <li class="relative">
            <span class="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full border-2 border-bd-emphasis bg-white"></span>
            <div class="text-[13px] text-tx-secondary">PM 지정 → 견적 / 거절</div>
            <div class="text-[11px] text-tx-tertiary">예정 · SLA 24h 이내</div>
          </li>
        </ol>
      </section>
    </div>
  `;
  refreshIcons();
  window._currentIntakeId = id;

  const listPane = document.getElementById('intakeListPane');
  const detailPane = document.getElementById('intakeDetailPane');
  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    listPane?.classList.add('hidden');
    detailPane?.classList.remove('hidden');
  }
  detailPane?.scrollTo?.({top:0, behavior:'instant'});
}

// intake 바인딩
document.getElementById('intakeDetailBack')?.addEventListener('click', () => {
  document.getElementById('intakeListPane')?.classList.remove('hidden');
  document.getElementById('intakeDetailPane')?.classList.add('hidden');
});
document.getElementById('btnIntakeAssignPM')?.addEventListener('click', () => {
  document.getElementById('pmAssignModal')?.classList.remove('hidden');
  refreshIcons();
});
document.getElementById('pmAssignModal')?.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-pm-modal]')) {
    document.getElementById('pmAssignModal')?.classList.add('hidden');
  }
});
document.querySelectorAll('.pm-pick').forEach(b => {
  b.addEventListener('click', () => {
    const pm = b.getAttribute('data-pm');
    document.getElementById('pmAssignModal')?.classList.add('hidden');
    alert(`${pm} PM을 배정했습니다. 검토 착수 알림을 클라이언트에 발송합니다.`);
  });
});
document.getElementById('btnIntakeQuote')?.addEventListener('click', () => {
  alert('견적 제출 단계로 전환했습니다. 클라이언트 대시보드에 견적 카드가 노출됩니다.');
});
document.getElementById('btnIntakeReject')?.addEventListener('click', () => {
  document.getElementById('intakeRejectSheet')?.classList.remove('hidden');
  setTimeout(() => document.querySelector('#intakeRejectSheet .sheet')?.classList.add('open'), 10);
});
document.getElementById('intakeRejectSheet')?.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-reject-sheet]')) {
    document.querySelector('#intakeRejectSheet .sheet')?.classList.remove('open');
    setTimeout(() => document.getElementById('intakeRejectSheet')?.classList.add('hidden'), 200);
  }
});
document.getElementById('intakeRejectSubmit')?.addEventListener('click', () => {
  document.querySelector('#intakeRejectSheet .sheet')?.classList.remove('open');
  setTimeout(() => document.getElementById('intakeRejectSheet')?.classList.add('hidden'), 200);
  alert('의뢰 거절 메시지를 클라이언트에 발송했습니다.');
});

/* ============================================================
   [v1.3.0 — T3] 관리자 승인 감독 데이터 + 렌더
   ============================================================ */
const ADM_APPR_DATA = [
  { id:'AP-0108', type:'SLA 위반', tone:'warn', client:'(주)테크컴퍼스', project:'ERP 개편',
    title:'요구사항 명세서 v2.1 — 결제 모듈 구조 변경', pm:'이지원 PM', submitted:'2시간 전 제출', wait:'3일 초과', sla:'72h' },
  { id:'AP-0107', type:'SLA 위반', tone:'warn', client:'(주)블루로지', project:'물류 관리 시스템',
    title:'범위 확장 요청 — 결제 수단 추가', pm:'최유진 PM', submitted:'3일 전 제출', wait:'2일 초과', sla:'48h' },
  { id:'AP-0106', type:'승인 대기', tone:'crit', client:'(주)테크컴퍼스', project:'ERP 개편',
    title:'일정 연장 요청 — 결제 모듈 +3일', pm:'이지원 PM', submitted:'오늘 제출', wait:'18h 남음' },
  { id:'AP-0105', type:'승인 대기', tone:'crit', client:'(주)코어바이오', project:'임상시험 관리',
    title:'산출물 승인 — GxP 문서 v1.2', pm:'김민재 PM', submitted:'어제 제출', wait:'30h 남음' },
  { id:'AP-0104', type:'리포트', tone:'pend', client:'(주)블루로지', project:'고객 포털 리뉴얼',
    title:'Week 5 주간 리포트', pm:'박준호 PM', submitted:'어제 발행', wait:'대기 없음' },
  { id:'AP-0103', type:'리포트', tone:'pend', client:'(주)그린핀테크', project:'송금 앱 MVP',
    title:'Week 3 주간 리포트', pm:'박준호 PM', submitted:'2일 전 발행', wait:'대기 없음' },
  { id:'AP-0102', type:'변경', tone:'warn', client:'(주)테크컴퍼스', project:'ERP 개편',
    title:'PG 벤더 추가 — KG이니시스 라우팅', pm:'이지원 PM', submitted:'4일 전 제출', wait:'24h 남음' }
];

function renderAdmApprList(){
  const wrap = document.getElementById('admApprList');
  if (!wrap) return;
  wrap.innerHTML = ADM_APPR_DATA.map(it => {
    const bar = { crit:'bg-st-critfg', warn:'bg-st-warnfg', pend:'bg-st-pendfg' }[it.tone];
    const typeBg = {
      crit:'bg-st-critbg border-st-critbd text-st-critfg',
      warn:'bg-st-warnbg border-st-warnbd text-st-warnfg',
      pend:'bg-st-pendbg border-st-pendbd text-st-pendfg'
    }[it.tone];
    const waitCls = it.wait.includes('초과') ? 'text-st-critfg font-semibold' : 'text-tx-secondary';
    return `<button data-adm-appr="${it.id}" class="adm-appr-item w-full text-left relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis transition block">
      <span class="bar-l ${bar}"></span>
      <div class="flex items-center gap-2 mb-1.5 flex-wrap">
        <span class="inline-flex items-center gap-1 h-5 px-1.5 rounded border ${typeBg} text-[10px] font-semibold ordo-c-status-badge">${it.type}</span>
        <span class="inline-flex items-center gap-1 h-5 px-1.5 rounded bg-bg-tertiary border border-bd-default text-[10px] font-semibold text-tx-secondary">${it.client}</span>
        <span class="text-[11px] text-tx-tertiary truncate">· ${it.project}</span>
      </div>
      <div class="text-[14px] font-semibold leading-snug">${it.title}</div>
      <div class="text-[11px] text-tx-secondary mt-1.5">${it.pm} · ${it.submitted}</div>
      <div class="flex items-center justify-between mt-2">
        <span class="text-[11px] ${waitCls}">클라이언트 대기: ${it.wait}${it.sla ? ' · SLA ' + it.sla : ''}</span>
        <i data-lucide="chevron-right" class="w-4 h-4 text-tx-tertiary"></i>
      </div>
    </button>`;
  }).join('');
  refreshIcons();
  wrap.querySelectorAll('.adm-appr-item').forEach(b => {
    b.addEventListener('click', () => selectAdmAppr(b.getAttribute('data-adm-appr'), window.matchMedia('(min-width:1024px)').matches));
  });
}

function selectAdmAppr(id, autoOpenDetail){
  const d = ADM_APPR_DATA.find(x => x.id === id); if (!d) return;
  document.querySelectorAll('.adm-appr-item').forEach(b => {
    b.classList.toggle('border-brand-primary', b.getAttribute('data-adm-appr') === id);
    b.classList.toggle('bg-bg-secondary', b.getAttribute('data-adm-appr') === id);
  });
  const mt = document.getElementById('admApprDetailMobileTitle'); if (mt) mt.textContent = d.title;

  const body = document.getElementById('admApprDetailBody');
  const isSla = d.wait.includes('초과');
  body.innerHTML = `
    <div class="max-w-3xl mx-auto">
      <!-- 관리자 감독 뱃지 -->
      <div class="flex items-center gap-2 flex-wrap mb-3">
        <span class="inline-flex items-center gap-1 h-6 px-2 rounded bg-bg-tertiary border border-bd-default text-[11px] font-mono text-tx-secondary">${d.id}</span>
        <span class="inline-flex items-center gap-1 h-6 px-2 rounded bg-bg-tertiary border border-bd-default text-[11px] font-semibold text-tx-primary">${d.client}</span>
        <span class="text-[12px] text-tx-tertiary">· ${d.project}</span>
      </div>
      <h1 class="text-[22px] lg:text-[26px] font-semibold leading-tight">${d.title}</h1>
      <div class="text-[13px] text-tx-secondary mt-1">${d.pm} · ${d.submitted}</div>

      ${isSla ? `
      <div class="mt-5 p-4 rounded-xl bg-st-warnbg border border-st-warnbd flex items-start gap-3">
        <i data-lucide="alarm-clock" class="w-5 h-5 text-st-warnfg mt-0.5 shrink-0"></i>
        <div>
          <div class="text-[13px] font-semibold text-st-warnfg">SLA 위반 · 클라이언트 대기 ${d.wait}</div>
          <div class="text-[12px] text-tx-secondary mt-0.5">SLA 기준 ${d.sla} · 최종 승인/반려는 클라이언트 권한이며 PM은 보완 요청·클라이언트 전달·에스컬레이션으로 1차 검토를 수행합니다.</div>
        </div>
      </div>` : ''}

      <!-- 현재 상태 -->
      <section class="mt-5 bg-white border border-bd-default rounded-xl p-5 shadow-subtle">
        <h2 class="text-[14px] font-semibold mb-3">현재 상태</h2>
        <dl class="grid grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
          <div><dt class="text-[11px] text-tx-tertiary">유형</dt><dd class="font-semibold mt-0.5">${d.type}</dd></div>
          <div><dt class="text-[11px] text-tx-tertiary">승인 대기자</dt><dd class="font-semibold mt-0.5">${d.client} 결재권자</dd></div>
          <div><dt class="text-[11px] text-tx-tertiary">제출 PM</dt><dd class="font-semibold mt-0.5">${d.pm}</dd></div>
          <div><dt class="text-[11px] text-tx-tertiary">대기 시간</dt><dd class="font-semibold mt-0.5 ${isSla ? 'text-st-critfg' : ''}">${d.wait}</dd></div>
        </dl>
      </section>

      <!-- 독촉 히스토리 -->
      <section class="mt-4 bg-white border border-bd-default rounded-xl p-5 shadow-subtle">
        <h2 class="text-[14px] font-semibold mb-3">PM 감독 기록</h2>
        <ol class="ordo-c-timeline space-y-3 border-l-2 border-bd-default pl-5 ml-1">
          <li class="relative">
            <span class="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-st-okfg"></span>
            <div class="text-[13px] font-semibold">제출 완료</div>
            <div class="text-[11px] text-tx-tertiary">${d.submitted} · ${d.pm}</div>
          </li>
          ${isSla ? `
          <li class="relative">
            <span class="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-st-warnfg"></span>
            <div class="text-[13px] font-semibold">SLA 임박 자동 알림</div>
            <div class="text-[11px] text-tx-tertiary">SLA ${d.sla} 도달 시점 · 시스템 자동</div>
          </li>
          <li class="relative">
            <span class="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-brand-primary ring-4 ring-brand-primary/15"></span>
            <div class="text-[13px] font-semibold">PM 개입 필요 (지금)</div>
            <div class="text-[11px] text-tx-tertiary">보완 요청 / 클라이언트 전달 / 에스컬레이션 선택</div>
          </li>` : `
          <li class="relative">
            <span class="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-brand-primary ring-4 ring-brand-primary/15"></span>
            <div class="text-[13px] font-semibold">클라이언트 검토 중</div>
            <div class="text-[11px] text-tx-tertiary">지금 · SLA 이내</div>
          </li>`}
        </ol>
      </section>

      <!-- PM 권한 명시 -->
      <section class="mt-4 p-4 rounded-xl bg-bg-tertiary border border-bd-default">
        <div class="flex items-start gap-2">
          <i data-lucide="shield" class="w-4 h-4 text-tx-tertiary mt-0.5 shrink-0"></i>
          <div class="text-[12px] text-tx-secondary leading-relaxed">
            <strong class="text-tx-primary">PM 권한 범위:</strong>
            클라이언트의 최종 승인 결정을 대신할 수 없습니다. PM은 1차 검토에서 보완 요청 또는 클라이언트 전달을 수행하며,
            필요 시 상위 에스컬레이션으로 대응합니다.
            모든 개입 기록은 감사 로그에 남습니다.
          </div>
        </div>
      </section>
    </div>
  `;
  refreshIcons();
  window._currentAdmApprId = id;

  const listPane = document.querySelector('#screen-admin-approvals .list-pane');
  const detailPane = document.querySelector('#screen-admin-approvals .detail-pane');
  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    listPane?.classList.add('hidden');
    detailPane?.classList.remove('hidden');
  }
  detailPane?.scrollTo?.({top:0, behavior:'instant'});
}

document.getElementById('admApprDetailBack')?.addEventListener('click', () => {
  document.querySelector('#screen-admin-approvals .list-pane')?.classList.remove('hidden');
  document.querySelector('#screen-admin-approvals .detail-pane')?.classList.add('hidden');
});
document.getElementById('admApprBounce')?.addEventListener('click', () => {
  const id = window._currentAdmApprId;
  const d = ADM_APPR_DATA.find(x => x.id === id);
  if (!d) { window.ordoToast?.('감독 항목을 먼저 선택하세요','warn'); return; }
  window.ordoToast?.('작업자에게 보완 요청이 전달되었습니다','warn');
});
document.getElementById('admApprForward')?.addEventListener('click', () => {
  const id = window._currentAdmApprId;
  const d = ADM_APPR_DATA.find(x => x.id === id);
  if (!d) { window.ordoToast?.('감독 항목을 먼저 선택하세요','warn'); return; }
  window.ordoToast?.('클라이언트에게 전달되었습니다. 승인을 대기합니다','ok');
});
document.getElementById('admApprEscalate')?.addEventListener('click', () => {
  document.getElementById('admEscSheet')?.classList.remove('hidden');
  setTimeout(() => document.querySelector('#admEscSheet .sheet')?.classList.add('open'), 10);
});
document.getElementById('admEscSheet')?.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-esc-sheet]')) {
    document.querySelector('#admEscSheet .sheet')?.classList.remove('open');
    setTimeout(() => document.getElementById('admEscSheet')?.classList.add('hidden'), 200);
  }
});
document.getElementById('admEscSubmit')?.addEventListener('click', () => {
  document.querySelector('#admEscSheet .sheet')?.classList.remove('open');
  setTimeout(() => document.getElementById('admEscSheet')?.classList.add('hidden'), 200);
  window.ordoToast?.('상위 에스컬레이션이 발송되었습니다','warn');
});

// 필터 탭 활성 토글 (admin 접수함 / 승인감독)
document.querySelectorAll('.intake-filter, .adm-filter').forEach(btn => {
  btn.addEventListener('click', (e) => {
    const siblings = btn.parentElement.querySelectorAll(btn.classList.contains('intake-filter') ? '.intake-filter' : '.adm-filter');
    siblings.forEach(b => {
      b.classList.remove('bg-brand-primary','text-white','active');
      b.classList.add('bg-white','border','border-bd-default','text-tx-secondary');
    });
    btn.classList.add('bg-brand-primary','text-white','active');
    btn.classList.remove('bg-white','border','border-bd-default','text-tx-secondary');
  });
});

/* ============================================================
   [v1.4.0 — T4] 관리자 프로젝트 감독 데이터 + 렌더
   ============================================================ */
const PROJECT_DATA = [
  // 제안
  { id:'P-041', stage:'proposal', title:'(주)코어바이오 임상시험 DMS', client:'(주)코어바이오', pm:'정시윤', health:'ok', progress:5, next:'견적 검토 (4/22)', amount:'4.5억', updated:'2시간 전' },
  { id:'P-040', stage:'proposal', title:'(주)휴먼센트릭 HR 분석', client:'(주)휴먼센트릭', pm:'김민재', health:'ok', progress:10, next:'범위 확정 회의 (4/21)', amount:'0.8억', updated:'어제' },
  { id:'P-039', stage:'proposal', title:'(주)이커머스탑 추천 엔진', client:'(주)이커머스탑', pm:'박준호', health:'warn', progress:15, next:'견적 재제출 (4/23)', amount:'1.2억', updated:'3일 전' },
  // 계약
  { id:'P-038', stage:'contract', title:'(주)그린핀테크 송금 앱 MVP', client:'(주)그린핀테크', pm:'이지원', health:'ok', progress:25, next:'계약 서명 (4/25)', amount:'3.0억', updated:'어제' },
  { id:'P-037', stage:'contract', title:'(주)스마트팩토리 MES 연동', client:'(주)스마트팩토리', pm:'최유진', health:'warn', progress:20, next:'법무 검토 (4/24)', amount:'2.8억', updated:'2일 전' },
  // 실행 (8건 — 3건은 위험 포함)
  { id:'P-032', stage:'execution', title:'(주)테크컴퍼스 ERP 개편', client:'(주)테크컴퍼스', pm:'이지원', health:'crit', progress:62, next:'결제모듈 설계 완료 (4/24)', amount:'5.2억', updated:'30분 전' },
  { id:'P-031', stage:'execution', title:'고객 포털 리뉴얼', client:'(주)리테일킹', pm:'박준호', health:'crit', progress:38, next:'시안 재확정 (4/28)', amount:'1.8억', updated:'1시간 전' },
  { id:'P-030', stage:'execution', title:'(주)블루로지 물류 UAT', client:'(주)블루로지', pm:'최유진', health:'crit', progress:82, next:'UAT 재개 (4/22)', amount:'2.2억', updated:'오늘' },
  { id:'P-029', stage:'execution', title:'(주)알파뱅크 오픈뱅킹 연동', client:'(주)알파뱅크', pm:'김민재', health:'warn', progress:55, next:'API 계약 검토', amount:'3.5억', updated:'어제' },
  { id:'P-028', stage:'execution', title:'(주)헬스플러스 건강앱', client:'(주)헬스플러스', pm:'정시윤', health:'warn', progress:45, next:'1차 데모 (4/25)', amount:'1.5억', updated:'어제' },
  { id:'P-027', stage:'execution', title:'(주)에듀클래스 LMS', client:'(주)에듀클래스', pm:'박준호', health:'ok', progress:70, next:'QA 시작', amount:'1.1억', updated:'어제' },
  { id:'P-026', stage:'execution', title:'(주)푸드테크 주문 시스템', client:'(주)푸드테크', pm:'이지원', health:'ok', progress:60, next:'API 완성', amount:'0.9억', updated:'2일 전' },
  { id:'P-025', stage:'execution', title:'(주)리걸파트너 계약 자동화', client:'(주)리걸파트너', pm:'최유진', health:'ok', progress:50, next:'템플릿 엔진 PoC', amount:'1.4억', updated:'3일 전' },
  // 검수
  { id:'P-022', stage:'qa', title:'(주)트래블루 예약 시스템', client:'(주)트래블루', pm:'박준호', health:'ok', progress:92, next:'최종 인수 (4/26)', amount:'2.1억', updated:'어제' },
  { id:'P-021', stage:'qa', title:'(주)미디어캐스트 CMS', client:'(주)미디어캐스트', pm:'김민재', health:'ok', progress:95, next:'라이브 전환 (4/30)', amount:'1.3억', updated:'어제' },
  { id:'P-020', stage:'qa', title:'(주)서플라이맥스 SCM', client:'(주)서플라이맥스', pm:'최유진', health:'warn', progress:88, next:'버그 수정 재검토', amount:'3.2억', updated:'오늘' },
  // 종료
  { id:'P-015', stage:'closed', title:'(주)페이먼트허브 정산 개편', client:'(주)페이먼트허브', pm:'이지원', health:'ok', progress:100, next:'완료 (3/28)', amount:'4.0억', updated:'3주 전' },
  { id:'P-014', stage:'closed', title:'(주)콘텐츠렌즈 영상 플랫폼', client:'(주)콘텐츠렌즈', pm:'박준호', health:'ok', progress:100, next:'완료 (3/15)', amount:'2.5억', updated:'1개월 전' },
  { id:'P-013', stage:'closed', title:'(주)스마트시티 IoT 대시보드', client:'(주)스마트시티', pm:'정시윤', health:'ok', progress:100, next:'완료 (2/28)', amount:'1.7억', updated:'2개월 전' },
  { id:'P-012', stage:'closed', title:'(주)애드테크 DSP 플랫폼', client:'(주)애드테크', pm:'김민재', health:'ok', progress:100, next:'완료 (2/20)', amount:'2.3억', updated:'2개월 전' },
  { id:'P-011', stage:'closed', title:'(주)펫케어 앱 v2', client:'(주)펫케어', pm:'최유진', health:'ok', progress:100, next:'완료 (1/30)', amount:'0.8억', updated:'3개월 전' },
  { id:'P-010', stage:'closed', title:'(주)부동산테크 매물 검색', client:'(주)부동산테크', pm:'박준호', health:'ok', progress:100, next:'완료 (1/15)', amount:'1.2억', updated:'3개월 전' }
];

function healthVisual(h){
  return ({
    ok:   { bar:'bg-st-okfg',   badge:'bg-st-okbg border-st-okbd text-st-okfg',     dot:'bg-st-okfg',   label:'정상', fill:'#10B981' },
    warn: { bar:'bg-st-warnfg', badge:'bg-st-warnbg border-st-warnbd text-st-warnfg', dot:'bg-st-warnfg', label:'주의', fill:'#F59E0B' },
    crit: { bar:'bg-st-critfg', badge:'bg-st-critbg border-st-critbd text-st-critfg', dot:'bg-st-critfg', label:'위험', fill:'#EF4444' },
  })[h] || { bar:'bg-bd-default', badge:'bg-bg-tertiary border-bd-default text-tx-secondary', dot:'bg-bd-emphasis', label:'-', fill:'#1F2937' };
}

function renderProjectBoard(){
  const cols = { proposal:'col-proposal', contract:'col-contract', execution:'col-execution', qa:'col-qa', closed:'col-closed' };
  Object.keys(cols).forEach(k => {
    const el = document.getElementById(cols[k]);
    if (!el) return;
    const items = PROJECT_DATA.filter(p => p.stage === k);
    el.innerHTML = items.map(p => {
      const hv = healthVisual(p.health);
      return `<a href="#admin-projects" class="prj-card relative block bg-white border border-bd-default rounded-lg pl-4 pr-3 py-3 hover:border-bd-emphasis shadow-subtle">
        <span class="bar-l ${hv.bar}"></span>
        <div class="flex items-center gap-1.5 mb-1.5">
          <span class="inline-flex items-center gap-1 h-5 px-1.5 rounded border ${hv.badge} text-[10px] font-semibold ordo-c-status-badge">
            <span class="dot ${hv.dot}"></span>${hv.label}
          </span>
          <span class="text-[10px] font-mono text-tx-tertiary ml-auto">${p.id}</span>
        </div>
        <div class="text-[13px] font-semibold leading-snug truncate">${p.title}</div>
        <div class="text-[11px] text-tx-tertiary mt-0.5 truncate">${p.client}</div>
        <div class="mt-2.5">
          <div class="flex items-center justify-between text-[10px] text-tx-secondary mb-1">
            <span class="truncate">${p.pm} PM</span>
            <span class="tabular font-semibold text-tx-primary shrink-0 ml-2">${p.progress}%</span>
          </div>
          <div class="progress-track ordo-c-progress-track" style="height:4px;"><div class="progress-fill" style="width:${p.progress}%; background:${hv.fill};"></div></div>
        </div>
        <div class="flex items-center justify-between mt-2.5 pt-2 border-t border-bd-default text-[10px]">
          <span class="text-tx-tertiary truncate">${p.next}</span>
          <span class="tabular font-semibold shrink-0 ml-2">${p.amount}</span>
        </div>
      </a>`;
    }).join('') || `<div class="text-[11px] text-tx-tertiary text-center py-6">항목 없음</div>`;
  });
  refreshIcons();
}

function renderProjectTable(){
  const tbody = document.getElementById('prjTableBody');
  if (!tbody) return;
  const stageLabel = { proposal:'제안', contract:'계약', execution:'실행', qa:'검수', closed:'종료' };
  tbody.innerHTML = PROJECT_DATA.map(p => {
    const hv = healthVisual(p.health);
    return `<tr class="hover:bg-bg-secondary cursor-pointer" onclick="location.hash='admin-projects'">
      <td class="px-4 py-3 font-semibold whitespace-nowrap">
        <span class="inline-block w-1 h-4 align-middle mr-2 rounded ${hv.bar}"></span>
        <span class="align-middle">${p.title}</span>
      </td>
      <td class="px-4 py-3 text-tx-secondary whitespace-nowrap">${p.client}</td>
      <td class="px-4 py-3 text-tx-secondary whitespace-nowrap">${p.pm}</td>
      <td class="px-4 py-3 text-tx-secondary whitespace-nowrap">${stageLabel[p.stage]}</td>
      <td class="px-4 py-3 whitespace-nowrap">
        <span class="inline-flex items-center gap-1 h-5 px-1.5 rounded border ${hv.badge} text-[10px] font-semibold ordo-c-status-badge">
          <span class="dot ${hv.dot}"></span>${hv.label}
        </span>
      </td>
      <td class="px-4 py-3 whitespace-nowrap">
        <div class="flex items-center gap-2 min-w-[120px]">
          <div class="progress-track ordo-c-progress-track flex-1" style="height:5px;"><div class="progress-fill" style="width:${p.progress}%; background:${hv.fill};"></div></div>
          <span class="tabular text-[12px] font-semibold">${p.progress}%</span>
        </div>
      </td>
      <td class="px-4 py-3 text-tx-secondary whitespace-nowrap text-[12px]">${p.next}</td>
      <td class="px-4 py-3 text-right font-semibold tabular whitespace-nowrap">${p.amount}</td>
      <td class="px-4 py-3 text-tx-tertiary whitespace-nowrap text-[12px]">${p.updated}</td>
    </tr>`;
  }).join('');
}

document.addEventListener('click', (e) => {
  if (e.target.closest('#prjViewBoard')) {
    document.getElementById('prjBoardView')?.classList.remove('hidden');
    document.getElementById('prjTableView')?.classList.add('hidden');
    document.getElementById('prjViewBoard')?.classList.add('bg-white','shadow-subtle');
    document.getElementById('prjViewBoard')?.classList.remove('text-tx-secondary');
    document.getElementById('prjViewTable')?.classList.remove('bg-white','shadow-subtle');
    document.getElementById('prjViewTable')?.classList.add('text-tx-secondary');
  }
  if (e.target.closest('#prjViewTable')) {
    document.getElementById('prjBoardView')?.classList.add('hidden');
    document.getElementById('prjTableView')?.classList.remove('hidden');
    document.getElementById('prjViewTable')?.classList.add('bg-white','shadow-subtle');
    document.getElementById('prjViewTable')?.classList.remove('text-tx-secondary');
    document.getElementById('prjViewBoard')?.classList.remove('bg-white','shadow-subtle');
    document.getElementById('prjViewBoard')?.classList.add('text-tx-secondary');
  }
});

/* ============================================================
   [v1.4.0 — T4] 파트너·작업자 데이터 + 렌더
   ============================================================ */
const PARTNER_DATA = [
  { id:'W-101', name:'박개발', initial:'박', role:'백엔드 개발자',     skills:['Node.js','PostgreSQL','AWS'],    util:90, status:'active',  rating:4.8, projects:12 },
  { id:'W-102', name:'김디자인', initial:'김', role:'UX/UI 디자이너',   skills:['Figma','Design System','UX Research'], util:75, status:'active',  rating:4.7, projects:18 },
  { id:'W-103', name:'이프론트', initial:'이', role:'프론트엔드 개발자', skills:['React','TypeScript','Next.js'], util:85, status:'active',  rating:4.9, projects:15 },
  { id:'W-104', name:'최큐에이', initial:'최', role:'QA 엔지니어',       skills:['Selenium','Cypress','Postman'],  util:60, status:'active',  rating:4.5, projects:20 },
  { id:'W-105', name:'정데브옵스', initial:'정', role:'DevOps 엔지니어', skills:['Kubernetes','Terraform','GitOps'], util:70, status:'active',  rating:4.6, projects:9 },
  { id:'W-106', name:'한풀스택', initial:'한', role:'풀스택 개발자',     skills:['Vue','Go','MongoDB'],          util:95, status:'active',  rating:4.7, projects:14 },
  { id:'W-107', name:'윤데이터', initial:'윤', role:'데이터 엔지니어',   skills:['Airflow','Spark','BigQuery'],   util:50, status:'active',  rating:4.4, projects:6 },
  { id:'W-108', name:'강모바일', initial:'강', role:'모바일 개발자',     skills:['iOS','Swift','Flutter'],        util:80, status:'active',  rating:4.8, projects:11 },
  { id:'W-201', name:'신입백엔드', initial:'신', role:'백엔드 개발자',   skills:['Java','Spring','MySQL'],        util:0,  status:'pending', rating:null, projects:0 },
  { id:'W-202', name:'김디자인주니어', initial:'김', role:'UX/UI 디자이너', skills:['Figma','프로토타이핑'],       util:0,  status:'pending', rating:null, projects:0 },
  { id:'W-203', name:'박QA경력', initial:'박', role:'QA 엔지니어',       skills:['Playwright','성능 테스트'],     util:0,  status:'pending', rating:null, projects:0 },
  { id:'W-301', name:'조휴직자', initial:'조', role:'프론트엔드 개발자', skills:['React','Vue'],                 util:0,  status:'leave',   rating:4.5, projects:8 },
  { id:'W-401', name:'노블랙', initial:'노', role:'백엔드 개발자',       skills:['Python'],                       util:0,  status:'blacklist', rating:2.1, projects:2 }
];

function statusVisual(s){
  return ({
    active:    { label:'활성',     cls:'bg-st-okbg text-st-okfg border-st-okbd',     dot:'bg-st-okfg' },
    pending:   { label:'대기',     cls:'bg-st-pendbg text-st-pendfg border-st-pendbd', dot:'bg-st-pendfg' },
    leave:     { label:'휴직',     cls:'bg-st-rejbg text-st-rejfg border-st-rejbd',   dot:'bg-st-rejfg' },
    blacklist: { label:'블랙리스트', cls:'bg-st-critbg text-st-critfg border-st-critbd', dot:'bg-st-critfg' }
  })[s] || { label:'-', cls:'bg-bg-tertiary', dot:'bg-bd-emphasis' };
}

function renderPartnerTable(){
  const tbody = document.getElementById('partnerTableBody');
  if (!tbody) return;
  tbody.innerHTML = PARTNER_DATA.map(p => {
    const sv = statusVisual(p.status);
    const utilColor = p.util >= 95 ? '#EF4444' : (p.util >= 80 ? '#F59E0B' : '#10B981');
    const rating = p.rating ? `<span class="tabular">${p.rating.toFixed(1)}</span><span class="text-tx-tertiary text-[11px]">/5.0</span>` : '<span class="text-tx-tertiary">–</span>';
    const actionMain = p.status === 'pending'
      ? `<button onclick="alert('${p.name}에게 초대 메일을 재발송했습니다.')" class="h-7 px-2.5 text-[11px] font-semibold rounded-md border border-bd-default hover:bg-bg-secondary">초대 재발송</button>`
      : (p.status === 'active'
        ? `<button onclick="if(confirm('${p.name} 작업자를 휴직 처리할까요?')) alert('${p.name}의 상태가 휴직으로 전환되었습니다.')" class="h-7 px-2.5 text-[11px] font-semibold rounded-md border border-bd-default hover:bg-bg-secondary">휴직 전환</button>`
        : `<button onclick="alert('${p.name} 상세 화면으로 이동')" class="h-7 px-2.5 text-[11px] font-semibold rounded-md border border-bd-default hover:bg-bg-secondary">복귀 요청</button>`);
    return `<tr class="hover:bg-bg-secondary">
      <td class="px-4 py-3 whitespace-nowrap">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[12px] font-semibold shrink-0">${p.initial}</div>
          <div>
            <div class="text-[13px] font-semibold">${p.name}</div>
            <div class="text-[11px] text-tx-tertiary font-mono">${p.id}</div>
          </div>
        </div>
      </td>
      <td class="px-4 py-3 text-tx-secondary whitespace-nowrap">${p.role}</td>
      <td class="px-4 py-3">
        <div class="flex flex-wrap gap-1 max-w-[260px]">
          ${p.skills.map(s => `<span class="inline-flex items-center h-5 px-1.5 rounded bg-bg-tertiary border border-bd-default text-[10px] font-medium text-tx-secondary">${s}</span>`).join('')}
        </div>
      </td>
      <td class="px-4 py-3 whitespace-nowrap">
        ${p.util > 0 ? `<div class="flex items-center gap-2 w-32">
          <div class="progress-track ordo-c-progress-track flex-1" style="height:5px;"><div class="progress-fill" style="width:${p.util}%; background:${utilColor};"></div></div>
          <span class="tabular text-[11px] font-semibold w-8 text-right">${p.util}%</span>
        </div>` : '<span class="text-[11px] text-tx-tertiary">–</span>'}
      </td>
      <td class="px-4 py-3 whitespace-nowrap">
        <span class="inline-flex items-center gap-1 h-5 px-1.5 rounded border ${sv.cls} text-[10px] font-semibold ordo-c-status-badge">
          <span class="dot ${sv.dot}"></span>${sv.label}
        </span>
      </td>
      <td class="px-4 py-3 text-right font-semibold whitespace-nowrap">${rating}</td>
      <td class="px-4 py-3 text-right tabular whitespace-nowrap">${p.projects}</td>
      <td class="px-4 py-3 whitespace-nowrap text-right">
        <div class="inline-flex items-center gap-1">
          ${actionMain}
          <button onclick="window.openPartnerDetailSheet && window.openPartnerDetailSheet('${p.name.replace(/'/g,"\\'")}')" class="h-7 px-2.5 text-[11px] font-semibold rounded-md bg-brand-primary text-white hover:bg-brand-hover">상세</button>
        </div>
      </td>
    </tr>`;
  }).join('');
  refreshIcons();
}

// 파트너 초대 바텀시트
document.getElementById('btnInvitePartner')?.addEventListener('click', () => {
  document.getElementById('invitePartnerSheet')?.classList.remove('hidden');
  setTimeout(() => document.querySelector('#invitePartnerSheet .sheet')?.classList.add('open'), 10);
  refreshIcons();
});
document.getElementById('invitePartnerSheet')?.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-invite]')) {
    document.querySelector('#invitePartnerSheet .sheet')?.classList.remove('open');
    setTimeout(() => document.getElementById('invitePartnerSheet')?.classList.add('hidden'), 200);
  }
});
document.getElementById('invitePartnerSubmit')?.addEventListener('click', () => {
  document.querySelector('#invitePartnerSheet .sheet')?.classList.remove('open');
  setTimeout(() => document.getElementById('invitePartnerSheet')?.classList.add('hidden'), 200);
  alert('초대 메일을 발송했습니다. 온보딩 대기 목록에 추가됩니다.');
});

/* ============================================================
   [v1.4.0 — T4] 인력 배정 히트맵 데이터 + 렌더
   ============================================================ */
const WORKERS = [
  { id:'W-101', name:'박개발',   role:'BE',    initial:'박' },
  { id:'W-102', name:'김디자인', role:'UX/UI', initial:'김' },
  { id:'W-103', name:'이프론트', role:'FE',    initial:'이' },
  { id:'W-104', name:'최큐에이', role:'QA',    initial:'최' },
  { id:'W-105', name:'정데브옵스', role:'DevOps', initial:'정' },
  { id:'W-106', name:'한풀스택', role:'Full',  initial:'한' },
  { id:'W-107', name:'윤데이터', role:'Data',  initial:'윤' },
  { id:'W-108', name:'강모바일', role:'Mobile',initial:'강' }
];

// 8명 × 5일 = 40셀. 요구사항: 유휴 15% (6셀), 과배정 17% (7셀), 적정 68% (27셀)
// 각 셀: [hours, project]
const HEATMAP_DATA = [
  // 박개발 (백엔드) - 과배정
  [[8,'ERP'],   [9,'ERP'],   [10,'ERP'],  [9,'ERP'],   [8,'ERP']],     // 44h 경계
  // 김디자인
  [[7,'포털'], [6,'포털'], [8,'포털'], [0,''],      [6,'헬스앱']],     // 27h 적정
  // 이프론트 - 과배정
  [[9,'포털'], [10,'포털'],[10,'포털'],[9,'포털'],  [8,'포털']],      // 46h 과배정
  // 최큐에이 - 유휴 많음
  [[0,''],      [4,'MES'], [6,'MES'], [0,''],      [5,'물류']],      // 15h 적정 (유휴 2셀)
  // 정데브옵스
  [[6,'ERP'],  [8,'송금'], [7,'송금'], [6,'송금'],  [0,'']],           // 27h 적정 (유휴 1셀)
  // 한풀스택 - 과배정
  [[10,'물류'],[9,'물류'], [10,'물류'],[10,'물류'], [8,'물류']],      // 47h 과배정
  // 윤데이터 - 유휴 많음
  [[4,'LMS'], [0,''],       [3,'LMS'], [0,''],      [0,'']],           // 7h 적정 (유휴 3셀)
  // 강모바일
  [[7,'송금'], [8,'송금'], [9,'송금'], [8,'송금'],  [8,'송금']]       // 40h 적정
];

function cellVisual(h){
  if (h === 0) return { bg:'bg-bg-tertiary', border:'border-bd-default', text:'text-tx-tertiary', label:'–' };
  if (h <= 6)  return { bg:'bg-st-okbg',      border:'border-st-okbd',    text:'text-st-okfg',     label:h+'h' };
  if (h <= 8)  return { bg:'',                border:'',                  text:'',                 label:h+'h', custom:'background:#D1FAE5;border:1px solid #6EE7B7;color:#047857;' };
  if (h <= 9)  return { bg:'bg-st-warnbg',    border:'border-st-warnbd',  text:'text-st-warnfg',   label:h+'h' };
  return         { bg:'bg-st-critbg',    border:'border-st-critbd',  text:'text-st-critfg',   label:h+'h' };
}

function renderHeatmap(){
  const tbody = document.getElementById('heatmapBody');
  if (!tbody) return;
  tbody.innerHTML = WORKERS.map((w, wi) => {
    const row = HEATMAP_DATA[wi];
    const total = row.reduce((s, c) => s + c[0], 0);
    const totalColor = total >= 46 ? 'text-st-critfg' : (total >= 41 ? 'text-st-warnfg' : (total === 0 ? 'text-tx-tertiary' : 'text-tx-primary'));
    const cells = row.map((c, di) => {
      const v = cellVisual(c[0]);
      const inlineStyle = v.custom ? `style="${v.custom}"` : '';
      const title = c[0] > 0 ? `${w.name} · ${c[1]} · ${c[0]}h` : `${w.name} · 유휴`;
      return `<td class="px-2 py-2 text-center">
        <button class="heat-cell w-full h-12 rounded-md border text-[12px] font-semibold flex flex-col items-center justify-center transition hover:scale-[1.03] ${v.bg} ${v.border} ${v.text}" ${inlineStyle}
          data-worker="${w.name}" data-worker-initial="${w.initial}" data-day="${di}" data-hours="${c[0]}" data-project="${c[1]}" title="${title}">
          <span>${v.label}</span>
          ${c[1] ? `<span class="text-[9px] font-medium opacity-80 truncate w-full px-1">${c[1]}</span>` : ''}
        </button>
      </td>`;
    }).join('');
    return `<tr class="hover:bg-bg-secondary">
      <td class="px-4 py-2 whitespace-nowrap sticky left-0 bg-white z-10 border-r border-bd-default">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[12px] font-semibold">${w.initial}</div>
          <div>
            <div class="text-[13px] font-semibold">${w.name}</div>
            <div class="text-[10px] text-tx-tertiary">${w.role}</div>
          </div>
        </div>
      </td>
      ${cells}
      <td class="px-4 py-2 text-right font-semibold tabular whitespace-nowrap ${totalColor}">${total}h</td>
    </tr>`;
  }).join('');

  // 셀 클릭 → 재배정 모달
  tbody.querySelectorAll('.heat-cell').forEach(btn => {
    btn.addEventListener('click', () => {
      const DAYS = ['월 4/20','화 4/21','수 4/22','목 4/23','금 4/24'];
      document.getElementById('reassignWorkerName').textContent = btn.dataset.worker;
      document.getElementById('reassignWorkerInitial').textContent = btn.dataset.workerInitial;
      document.getElementById('reassignSlot').textContent = DAYS[parseInt(btn.dataset.day)];
      const cur = parseInt(btn.dataset.hours) || 0;
      document.getElementById('reassignCurrent').textContent = cur + 'h';
      const range = document.getElementById('reassignHoursRange');
      range.value = cur;
      document.getElementById('reassignHoursLabel').textContent = cur + 'h';
      document.getElementById('reassignWarn').classList.toggle('hidden', cur < 10);
      document.getElementById('reassignModal').classList.remove('hidden');
      refreshIcons();
    });
  });
}

document.addEventListener('input', (e) => {
  if (e.target.id === 'reassignHoursRange') {
    const v = parseInt(e.target.value);
    document.getElementById('reassignHoursLabel').textContent = v + 'h';
    document.getElementById('reassignWarn').classList.toggle('hidden', v < 10);
  }
});
document.getElementById('reassignModal')?.addEventListener('click', (e) => {
  if (e.target.matches('[data-close-reassign]')) {
    document.getElementById('reassignModal')?.classList.add('hidden');
  }
});
document.getElementById('reassignSubmit')?.addEventListener('click', () => {
  document.getElementById('reassignModal')?.classList.add('hidden');
  alert('배정이 저장되었습니다. 작업자에게 변경 알림이 발송됩니다.');
});

/* ============================================================
   [v1.4.0 — T4] 감사 로그 데이터 + Timeline 렌더
   ============================================================ */
const AUDIT_DATA = [
  { time:'방금 전',      actor:{initial:'이', name:'이대표',     role:'PM'},       action:'독촉',      icon:'megaphone',     tone:'pend',
    desc:'(주)테크컴퍼스 결재권자에게 독촉 메시지 발송',  target:'AP-0108',   targetLabel:'요구사항 명세서 v2.1', change:null },
  { time:'32분 전',      actor:{initial:'김', name:'김대표',     role:'클라이언트'}, action:'승인',     icon:'check-circle-2',tone:'ok',
    desc:'입고 프로세스 산출물 v1.2 승인',              target:'AP-0091',   targetLabel:'물류 관리 시스템',  change:{from:'검토 중',to:'승인 완료'} },
  { time:'1시간 전',     actor:{initial:'시', name:'시스템',     role:'자동'},     action:'상태 전환', icon:'refresh-cw',    tone:'pend',
    desc:'의뢰 IN-2040 SLA 24h 초과 · 긴급 플래그 자동 부여', target:'IN-2040', targetLabel:'(주)블루로지 WMS 확장', change:{from:'신규',to:'SLA 위반'} },
  { time:'2시간 전',     actor:{initial:'이', name:'이지원',     role:'PM'},       action:'제출',     icon:'upload',        tone:'pend',
    desc:'요구사항 명세서 v2.1 제출 (승인 요청)',        target:'DOC-2104',  targetLabel:'ERP 개편',         change:{from:'v2.0 승인',to:'v2.1 제출'} },
  { time:'3시간 전',     actor:{initial:'이', name:'이대표',     role:'PM'},       action:'PM 배정',  icon:'user-check',    tone:'ok',
    desc:'IN-2041 의뢰에 이지원 PM 배정 (가동률 고려)', target:'IN-2041',   targetLabel:'(주)테크컴퍼스 CRM 고도화', change:{from:'미배정',to:'이지원 PM'} },
  { time:'5시간 전',     actor:{initial:'시', name:'시스템',     role:'자동'},     action:'의뢰 접수', icon:'inbox',        tone:'pend',
    desc:'(주)테크컴퍼스 CRM 고도화 의뢰 접수',         target:'IN-2041',   targetLabel:'(주)테크컴퍼스', change:null },
  { time:'오늘 09:12',   actor:{initial:'박', name:'박준호',     role:'PM'},       action:'반려',     icon:'x-circle',      tone:'crit',
    desc:'디자인 시안 v2 반려 · 모바일 우선 기준 미충족', target:'AP-0089',   targetLabel:'고객 포털 리뉴얼', change:{from:'승인 대기',to:'반려'} },
  { time:'어제 18:45',   actor:{initial:'이', name:'이대표',     role:'PM'},       action:'견적 발송', icon:'send',          tone:'ok',
    desc:'(주)이커머스탑 추천 엔진 견적 송부',          target:'Q-2039',    targetLabel:'(주)이커머스탑',  change:null },
  { time:'어제 15:30',   actor:{initial:'이', name:'이대표',     role:'PM'},       action:'계약 체결', icon:'file-signature',tone:'ok',
    desc:'(주)그린핀테크 송금 앱 MVP 계약 체결 (3.0억)',  target:'C-2038',    targetLabel:'(주)그린핀테크',  change:{from:'계약 대기',to:'계약 체결'} },
  { time:'어제 11:00',   actor:{initial:'최', name:'최유진',     role:'PM'},       action:'상태 전환', icon:'refresh-cw',    tone:'warn',
    desc:'물류 UAT 건강도 "주의 → 위험" 전환 (테스트 환경 불안정)', target:'P-030', targetLabel:'(주)블루로지', change:{from:'주의',to:'위험'} },
  { time:'2일 전',       actor:{initial:'이', name:'이대표',     role:'PM'},       action:'권한 변경', icon:'shield',        tone:'warn',
    desc:'박개발 작업자의 물류 프로젝트 문서 접근 권한 부여', target:'W-101', targetLabel:'박개발 · 물류 PJ', change:{from:'읽기',to:'편집'} },
  { time:'3일 전',       actor:{initial:'노', name:'노블랙',     role:'작업자'},   action:'로그인',   icon:'log-in',        tone:'crit',
    desc:'블랙리스트 계정 로그인 시도 차단',              target:'W-401',    targetLabel:'노블랙',          change:null },
  { time:'4일 전',       actor:{initial:'김', name:'김대표',     role:'클라이언트'}, action:'승인',    icon:'check-circle-2',tone:'ok',
    desc:'범위 정의서 v1.1 승인',                        target:'AP-0083',   targetLabel:'물류 관리 시스템', change:{from:'승인 대기',to:'승인 완료'} },
  { time:'5일 전',       actor:{initial:'안', name:'안상무',     role:'클라이언트'}, action:'로그인', icon:'log-in',        tone:'pend',
    desc:'(주)블루로지 안상무 SSO 로그인',               target:'U-anshim',  targetLabel:'블루로지',        change:null }
];

(function seedModuleCardAuditEvents(){
  const moduleAuditEvents = [
    {eventType:'card.created', time:'6월 1일 09:00', occurredAt:'2026-06-01T09:00:00+09:00', actor:'이매니저 PM', visibility:'internal', milestoneId:'m2', target:'mc-004', title:'ModuleCard 생성', summary:'UI Design / 커스텀 디자인 ModuleCard가 생성되었습니다.', tone:'pend'},
    {eventType:'card.assigned', time:'6월 1일 10:20', occurredAt:'2026-06-01T10:20:00+09:00', actor:'이매니저 PM', visibility:'internal', milestoneId:'m2', target:'mc-004', title:'담당자 배정', summary:'커스텀 디자인 ModuleCard가 이디자인에게 배정되었습니다.', tone:'ok'},
    {eventType:'card.review_requested', time:'6월 8일 10:00', occurredAt:'2026-06-08T10:00:00+09:00', actor:'박개발', visibility:'internal', milestoneId:'m3', target:'mc-011', title:'리뷰 요청', summary:'TOTP 2FA ModuleCard가 PM 리뷰 상태로 전환되었습니다.', tone:'pend'},
    {eventType:'card.revision_requested', time:'6월 8일 10:40', occurredAt:'2026-06-08T10:40:00+09:00', actor:'이매니저 PM', visibility:'internal', milestoneId:'m3', target:'mc-011', title:'수정 요청', summary:'만료 테스트와 에러 핸들링 QC 보강이 요청되었습니다.', tone:'warn'},
    {eventType:'card.done', time:'6월 7일 18:10', occurredAt:'2026-06-07T18:10:00+09:00', actor:'이디자인', visibility:'public', milestoneId:'m3', target:'mc-004', title:'작업 완료', summary:'커스텀 디자인 산출물이 승인 대기 상태로 제출되었습니다.', tone:'pend'},
    {eventType:'card.approved', time:'6월 5일 14:30', occurredAt:'2026-06-05T14:30:00+09:00', actor:'클라이언트', visibility:'public', milestoneId:'m3', target:'mc-009', title:'Module 승인', summary:'브랜드 가이드북 ModuleCard가 승인 처리되었습니다.', tone:'ok'},
    {eventType:'gate.passed', time:'6월 5일 17:00', occurredAt:'2026-06-05T17:00:00+09:00', actor:'시스템', visibility:'public', milestoneId:'m3', target:'gate-design-lock', title:'Gate 통과', summary:'Design Lock Gate 기준 산출물이 통과 처리되었습니다.', tone:'ok'}
  ];
  window.ORDO_TIMELINE_EVENTS = (window.ORDO_TIMELINE_EVENTS || []).concat(moduleAuditEvents);
  AUDIT_DATA.unshift(
    {time:'6월 5일 17:00', actor:{initial:'시',name:'시스템',role:'자동'}, action:'gate.passed', icon:'milestone', tone:'ok', desc:'Design Lock Gate 통과', target:'gate-design-lock', targetLabel:'Gate 2: Design Lock', change:{from:'미통과',to:'통과'}, auditAt:'2026-06-05T17:00:00+09:00'},
    {time:'6월 5일 14:30', actor:{initial:'클',name:'클라이언트',role:'Client'}, action:'card.approved', icon:'check-circle-2', tone:'ok', desc:'브랜드 가이드북 ModuleCard 승인', target:'mc-009', targetLabel:'Brand / 풀 가이드북', change:{from:'done',to:'approved'}, auditAt:'2026-06-05T14:30:00+09:00'},
    {time:'6월 7일 18:10', actor:{initial:'이',name:'이디자인',role:'Worker'}, action:'card.done', icon:'upload', tone:'pend', desc:'커스텀 디자인 산출물 제출', target:'mc-004', targetLabel:'UI Design / 커스텀 디자인', change:{from:'in_progress',to:'done'}, auditAt:'2026-06-07T18:10:00+09:00'},
    {time:'6월 8일 10:40', actor:{initial:'이',name:'이매니저',role:'PM'}, action:'card.revision_requested', icon:'rotate-ccw', tone:'warn', desc:'TOTP 2FA QC 보강 요청', target:'mc-011', targetLabel:'Auth / TOTP 2FA', change:{from:'review',to:'revision'}, auditAt:'2026-06-08T10:40:00+09:00'},
    {time:'6월 8일 10:00', actor:{initial:'박',name:'박개발',role:'Worker'}, action:'card.review_requested', icon:'send', tone:'pend', desc:'TOTP 2FA 리뷰 요청', target:'mc-011', targetLabel:'Auth / TOTP 2FA', change:{from:'in_progress',to:'review'}, auditAt:'2026-06-08T10:00:00+09:00'},
    {time:'6월 1일 10:20', actor:{initial:'이',name:'이매니저',role:'PM'}, action:'card.assigned', icon:'user-check', tone:'ok', desc:'커스텀 디자인 ModuleCard 담당자 배정', target:'mc-004', targetLabel:'UI Design / 커스텀 디자인', change:{from:'미배정',to:'이디자인'}, auditAt:'2026-06-01T10:20:00+09:00'},
    {time:'6월 1일 09:00', actor:{initial:'이',name:'이매니저',role:'PM'}, action:'card.created', icon:'plus-circle', tone:'pend', desc:'커스텀 디자인 ModuleCard 생성', target:'mc-004', targetLabel:'UI Design / 커스텀 디자인', change:null, auditAt:'2026-06-01T09:00:00+09:00'}
  );
})();

const ORDO_AUDIT_AT_BY_TARGET = {
  'AP-0108':'2026-04-28T11:58:00+09:00',
  'AP-0091':'2026-04-28T11:28:00+09:00',
  'IN-2040':'2026-04-28T11:00:00+09:00',
  'DOC-2104':'2026-04-28T10:00:00+09:00',
  'IN-2041':'2026-04-28T07:00:00+09:00',
  'AP-0089':'2026-04-28T09:12:00+09:00',
  'Q-2039':'2026-04-27T18:45:00+09:00',
  'C-2038':'2026-04-27T15:30:00+09:00',
  'P-030':'2026-04-27T11:00:00+09:00',
  'W-101':'2026-04-26T12:00:00+09:00',
  'W-401':'2026-04-25T12:00:00+09:00',
  'AP-0083':'2026-04-24T12:00:00+09:00',
  'U-anshim':'2026-04-23T12:00:00+09:00'
};
const ORDO_AUDIT_AT_BY_KEY = {
  'IN-2041|PM 배정':'2026-04-28T09:00:00+09:00',
  'IN-2041|의뢰 접수':'2026-04-28T07:00:00+09:00'
};
AUDIT_DATA.forEach(e => { e.auditAt = e.auditAt || ORDO_AUDIT_AT_BY_KEY[e.target + '|' + e.action] || ORDO_AUDIT_AT_BY_TARGET[e.target] || null; });

function auditToneColor(t){
  return ({
    ok:   'bg-st-okfg',
    warn: 'bg-st-warnfg',
    crit: 'bg-st-critfg',
    pend: 'bg-st-pendfg',
    rej:  'bg-st-rejfg'
  })[t] || 'bg-brand-primary';
}
function auditToneBadge(t){
  return ({
    ok:   'bg-st-okbg text-st-okfg border-st-okbd',
    warn: 'bg-st-warnbg text-st-warnfg border-st-warnbd',
    crit: 'bg-st-critbg text-st-critfg border-st-critbd',
    pend: 'bg-st-pendbg text-st-pendfg border-st-pendbd',
    rej:  'bg-st-rejbg text-st-rejfg border-st-rejbd'
  })[t] || 'bg-bg-tertiary';
}
function getAuditTargetHref(e){
  const id = String(e?.target || '');
  if (/^AP-/.test(id)) return '#admin-cards?approvalId=' + encodeURIComponent(id);
  if (/^IN-/.test(id)) return '#admin-cards?intakeId=' + encodeURIComponent(id);
  if (/^Q-/.test(id)) return '#admin-cards?quoteId=' + encodeURIComponent(id);
  if (/^DOC-/.test(id)) return '#project?docId=' + encodeURIComponent(id);
  if (/^P-/.test(id) || /^PRJ-/.test(id)) return '#admin-projects?projectId=' + encodeURIComponent(id);
  if (/^C-/.test(id) || /^CT-/.test(id)) return '#admin-projects?contractId=' + encodeURIComponent(id);
  if (/^W-/.test(id) || /^U-/.test(id)) return '#admin-team?subjectId=' + encodeURIComponent(id);
  return '';
}
function renderAuditTarget(e){
  const href = getAuditTargetHref(e);
  const label = `${e.targetLabel} <span class="font-mono ml-1">(${e.target})</span>`;
  if (!href) return `<span class="text-tx-secondary">${label}</span>`;
  return `<a href="${href}" class="text-tx-secondary hover:text-tx-primary underline underline-offset-2">${label}</a>`;
}

function renderAuditTimeline(){
  const ol = document.getElementById('auditTimeline');
  if (!ol) return;
  ol.innerHTML = AUDIT_DATA.map(e => {
    const dotColor = auditToneColor(e.tone);
    const badgeCls = auditToneBadge(e.tone);
    const changeBlock = e.change ? `
      <div class="mt-2 flex items-center gap-1.5 text-[11px] text-tx-secondary flex-wrap">
        <span class="inline-flex items-center h-5 px-2 rounded bg-bg-tertiary border border-bd-default font-mono">${e.change.from}</span>
        <i data-lucide="arrow-right" class="w-3 h-3 text-tx-tertiary"></i>
        <span class="inline-flex items-center h-5 px-2 rounded ${badgeCls} border font-mono font-semibold">${e.change.to}</span>
      </div>` : '';
    return `<li class="relative">
      <span class="absolute -left-[29px] lg:-left-[38px] top-1 w-3.5 h-3.5 rounded-full ${dotColor} ring-4 ring-white"></span>
      <div class="flex items-start justify-between gap-3 flex-wrap">
        <div class="flex items-center gap-2 flex-wrap">
          <div class="w-7 h-7 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[11px] font-semibold">${e.actor.initial}</div>
          <div>
            <span class="text-[13px] font-semibold">${e.actor.name}</span>
            <span class="text-[11px] text-tx-tertiary ml-1">· ${e.actor.role}</span>
          </div>
          <span class="inline-flex items-center gap-1 h-5 px-1.5 rounded border ${badgeCls} text-[10px] font-semibold ordo-c-status-badge">
            <i data-lucide="${e.icon}" class="w-3 h-3"></i>${e.action}
          </span>
        </div>
        <div class="text-[11px] text-tx-tertiary whitespace-nowrap">${formatUpdatedLabel(e.auditAt) || e.time}</div>
      </div>
      <div class="mt-1.5 text-[13px] text-tx-primary leading-relaxed">${e.desc}</div>
      <div class="mt-1 text-[11px] text-tx-tertiary">
        대상: ${renderAuditTarget(e)}
      </div>
      ${changeBlock}
    </li>`;
  }).join('');
  refreshIcons();
}

document.getElementById('auditCsvExport')?.addEventListener('click', () => {
  window.ordoToast?.('CSV 내보내기 요청을 접수했습니다 — 암호화 ZIP으로 이메일 전송됩니다','ok');
});

// 현재 화면이 admin 화면이면 즉시 렌더
if (/^#?admin-(intake-queue|approvals|projects|partners|assignments|audit)/.test(location.hash)) {
  window.navigate(location.hash);
}

/* ================================================================
   [v1.5.0 — T5] 작업자 데이터 + 렌더
   ================================================================ */
const WK_TASK_DATA = [
  { id:'WT-301', priority:'crit', status:'Doing', project:'ERP 개편', title:'결제 모듈 API 스펙 v2.1 작성',
    due:'오늘 18:00', dueTag:'today', attachments:3,
    requirement:'PG 벤더 A/B/C 각각의 승인·실패·타임아웃 시나리오를 API 스펙으로 정의한다. 실패 시 자동 전환 정책 포함.',
    files:[{name:'PG 벤더 비교 v0.3.pdf', ft:'pdf'},{name:'API 스펙 템플릿.docx', ft:'doc'},{name:'시퀀스 다이어그램 초안.png', ft:'png'}],
    discussion:[
      {who:'이지원 PM', role:'PM', when:'오늘 10:14', msg:'실패 시 자동 전환 조건 명확히 부탁드립니다. 3초 타임아웃 기준 맞나요?'},
      {who:'나', role:'작업자', when:'오늘 11:02', msg:'3초 기준 맞고, 추가로 벤더별 retry 전략 포함했습니다.'}
    ] },
  { id:'WT-302', priority:'crit', status:'Review', project:'고객 포털', title:'IA 구조안 v3 보완',
    due:'오늘 20:00', dueTag:'today', attachments:2,
    requirement:'v2 반려 사유(모바일 비율 반영)를 반영해 3depth 구조 → 2depth로 단축.',
    files:[{name:'IA v2 피드백.pdf', ft:'pdf'},{name:'IA v3 초안.fig', ft:'fig'}],
    discussion:[{who:'박준호 PM', role:'PM', when:'어제 17:20', msg:'모바일 우선 정책으로 가겠습니다. depth 축소 확인 부탁드려요.'}] },
  { id:'WT-303', priority:'warn', status:'Todo', project:'물류 시스템', title:'입고 프로세스 테스트 케이스 작성',
    due:'오늘 23:59', dueTag:'today', attachments:1,
    requirement:'이중 확인 검수 로직에 대한 positive/negative/edge case 각 5건 이상.',
    files:[{name:'입고 프로세스 v1.2.docx', ft:'doc'}],
    discussion:[] },
  { id:'WT-304', priority:'normal', status:'Todo', project:'ERP 개편', title:'재무 모듈 ERD 초안',
    due:'4/21 18:00', dueTag:'week', attachments:0,
    requirement:'재무 모듈 엔티티 15개 기준 ERD 초안 작성.', files:[], discussion:[] },
  { id:'WT-305', priority:'normal', status:'Blocked', project:'고객 포털', title:'마이페이지 API 연동',
    due:'4/22 18:00', dueTag:'blocker', attachments:0,
    requirement:'백엔드 API 스펙 확정 대기. PM 통해 스펙 받은 뒤 착수.',
    files:[], discussion:[{who:'박준호 PM', role:'PM', when:'2일 전', msg:'백엔드 파트너 응답 지연 중입니다. 4/19까지 확정하겠습니다.'}] },
  { id:'WT-306', priority:'normal', status:'Blocked', project:'물류 시스템', title:'출고 화면 디자인 적용',
    due:'4/23 18:00', dueTag:'blocker', attachments:0,
    requirement:'디자이너 시안 수신 후 Figma → HTML 퍼블리싱.',
    files:[], discussion:[] },
  { id:'WT-307', priority:'normal', status:'Doing', project:'ERP 개편', title:'재고 모듈 유닛 테스트',
    due:'4/19 18:00', dueTag:'week', attachments:1, requirement:'유닛 테스트 커버리지 80% 목표.', files:[], discussion:[] },
  { id:'WT-201', priority:'normal', status:'Done', project:'ERP 개편', title:'요구사항 워크숍 정리',
    due:'4/10 완료', dueTag:'done', attachments:2, requirement:'(완료)', files:[], discussion:[] },
  { id:'WT-202', priority:'normal', status:'Done', project:'고객 포털', title:'IA 구조안 v1 작성',
    due:'4/08 완료', dueTag:'done', attachments:1, requirement:'(완료)', files:[], discussion:[] },
  { id:'WT-203', priority:'normal', status:'Done', project:'물류 시스템', title:'현행 시스템 분석',
    due:'4/05 완료', dueTag:'done', attachments:3, requirement:'(완료)', files:[], discussion:[] },
  { id:'WT-204', priority:'normal', status:'Done', project:'ERP 개편', title:'PG 벤더 후보 조사',
    due:'4/03 완료', dueTag:'done', attachments:2, requirement:'(완료)', files:[], discussion:[] },
  { id:'WT-205', priority:'normal', status:'Done', project:'고객 포털', title:'레거시 데이터 이관 범위 정의',
    due:'4/01 완료', dueTag:'done', attachments:1, requirement:'(완료)', files:[], discussion:[] },
];

function wkStatusBadge(s){
  const m = {
    Todo:{bg:'bg-bg-tertiary', bd:'border-bd-default', fg:'text-tx-secondary'},
    Doing:{bg:'bg-st-pendbg', bd:'border-st-pendbd', fg:'text-st-pendfg'},
    Review:{bg:'bg-st-warnbg', bd:'border-st-warnbd', fg:'text-st-warnfg'},
    Done:{bg:'bg-st-okbg', bd:'border-st-okbd', fg:'text-st-okfg'},
    Blocked:{bg:'bg-st-critbg', bd:'border-st-critbd', fg:'text-st-critfg'},
  }[s] || {bg:'bg-bg-tertiary', bd:'border-bd-default', fg:'text-tx-secondary'};
  return `<span class="inline-flex items-center gap-1 h-5 px-1.5 rounded ${m.bg} border ${m.bd} ${m.fg} text-[10px] font-semibold ordo-c-status-badge">${s}</span>`;
}
function wkPriorityBar(p){
  return {crit:'bg-st-critfg', warn:'bg-st-warnfg', normal:'bg-bd-emphasis'}[p] || 'bg-bd-emphasis';
}

let _wkTaskFilter = 'all';
function renderWkTaskList(filter){
  _wkTaskFilter = filter || _wkTaskFilter;
  const wrap = document.getElementById('wkTaskList');
  if (!wrap) return;
  const list = WK_TASK_DATA.filter(t => {
    if (_wkTaskFilter === 'all') return true;
    if (_wkTaskFilter === 'today') return t.dueTag === 'today';
    if (_wkTaskFilter === 'week') return t.dueTag === 'week' || t.dueTag === 'today';
    if (_wkTaskFilter === 'blocker') return t.status === 'Blocked';
    if (_wkTaskFilter === 'done') return t.status === 'Done';
    return true;
  });
  const cnt = document.getElementById('wkTaskCount'); if (cnt) cnt.textContent = list.length;
  wrap.innerHTML = list.map(t => `
    <button data-wk-task="${t.id}" class="wk-task-item w-full text-left relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis transition block">
      <span class="bar-l ${wkPriorityBar(t.priority)}"></span>
      <div class="flex items-center gap-2 mb-1.5 flex-wrap">
        ${wkStatusBadge(t.status)}
        <span class="text-[11px] text-tx-tertiary truncate">${t.project}</span>
      </div>
      <div class="text-[14px] font-semibold leading-snug">${t.title}</div>
      <div class="flex items-center justify-between mt-2">
        <span class="text-[11px] ${t.priority==='crit'?'text-st-critfg font-semibold':'text-tx-secondary'}">마감: ${t.due}</span>
        <span class="inline-flex items-center gap-1 text-[11px] text-tx-tertiary">
          ${t.attachments?`<i data-lucide="paperclip" class="w-3.5 h-3.5"></i>${t.attachments}`:''}
        </span>
      </div>
    </button>
  `).join('') || `<div class="py-8 text-center text-[12px] text-tx-tertiary">해당 조건의 Task가 없습니다</div>`;
  // 바인딩
  wrap.querySelectorAll('.wk-task-item').forEach(b => {
    b.addEventListener('click', () => selectWkTask(b.getAttribute('data-wk-task'), window.matchMedia('(min-width:1024px)').matches));
  });
  refreshIcons();
}

function selectWkTask(id, autoOpenDetail){
  const t = WK_TASK_DATA.find(x => x.id === id); if (!t) return;
  document.querySelectorAll('.wk-task-item').forEach(b => {
    if (b.getAttribute('data-wk-task') === id) b.classList.add('border-brand-primary','bg-bg-secondary');
    else b.classList.remove('border-brand-primary','bg-bg-secondary');
  });
  const body = document.getElementById('wkTaskDetailBody'); if (!body) return;
  const mt = document.getElementById('wkTaskDetailMobileTitle'); if (mt) mt.textContent = t.title;
  body.innerHTML = `
    <header class="mb-5">
      <div class="flex flex-wrap items-center gap-2 mb-2">
        ${wkStatusBadge(t.status)}
        <span class="text-[12px] text-tx-secondary">${t.project}</span>
      </div>
      <h1 class="text-[22px] lg:text-[28px] font-semibold leading-tight">${t.title}</h1>
      <div class="text-[12px] text-tx-secondary mt-2">마감: <span class="${t.priority==='crit'?'text-st-critfg font-semibold':'text-tx-primary font-medium'}">${t.due}</span></div>
    </header>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-2">요구사항</h3>
      <p class="text-[14px] text-tx-primary leading-relaxed">${t.requirement}</p>
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">첨부 파일 (${t.files.length})</h3>
      ${t.files.length ? `<ul class="divide-y divide-bd-default -mx-1">
        ${t.files.map(f => `<li class="flex items-center gap-3 px-1 py-2.5">
          <span class="w-8 h-8 rounded-md ft-${f.ft} border flex items-center justify-center text-[10px] font-bold uppercase">${f.ft}</span>
          <span class="flex-1 text-[13px] truncate">${f.name}</span>
          <i data-lucide="download" class="w-4 h-4 text-tx-tertiary"></i>
        </li>`).join('')}
      </ul>` : `<div class="text-[12px] text-tx-tertiary">첨부 파일이 없습니다</div>`}
    </section>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">토론 스레드</h3>
      ${t.discussion.length ? `<ul class="space-y-4">
        ${t.discussion.map(c => `<li class="flex gap-3">
          <div class="w-8 h-8 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[11px] font-semibold shrink-0">${c.who.charAt(0)}</div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 text-[11px] text-tx-tertiary">
              <span class="text-tx-primary font-semibold text-[12px]">${c.who}</span> · ${c.role} · ${c.when}
            </div>
            <div class="text-[13px] mt-0.5 leading-relaxed">${c.msg}</div>
          </div>
        </li>`).join('')}
      </ul>` : `<div class="text-[12px] text-tx-tertiary">아직 코멘트가 없습니다</div>`}
    </section>
  `;
  refreshIcons();
  const listPane = document.getElementById('wkTasksListPane');
  const detailPane = document.getElementById('wkTaskDetailPane');
  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    listPane?.classList.add('hidden');
    detailPane?.classList.remove('hidden');
  }
  detailPane?.scrollTo?.({top:0, behavior:'instant'});
}

// 작업자 필터 바인딩
document.querySelectorAll('.wk-task-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.wk-task-filter').forEach(b => {
      b.classList.remove('bg-brand-primary','text-white','active');
      b.classList.add('bg-white','border','border-bd-default','text-tx-secondary');
    });
    btn.classList.add('bg-brand-primary','text-white','active');
    btn.classList.remove('bg-white','border','border-bd-default','text-tx-secondary');
    renderWkTaskList(btn.getAttribute('data-wk-filter'));
  });
});
document.getElementById('wkTaskDetailBack')?.addEventListener('click', () => {
  document.getElementById('wkTasksListPane')?.classList.remove('hidden');
  document.getElementById('wkTaskDetailPane')?.classList.add('hidden');
});
// 작업자 ActionBar 바인딩
function openSheet(id){ const el = document.getElementById(id); if (!el) return; el.classList.remove('hidden'); setTimeout(()=>el.querySelector('.sheet')?.classList.add('open'),10); refreshIcons(); }
function closeSheet(id){ const el = document.getElementById(id); if (!el) return; el.querySelector('.sheet')?.classList.remove('open'); setTimeout(()=>el.classList.add('hidden'),200); }
document.getElementById('wkBtnSubmit')?.addEventListener('click', () => openSheet('wkSubmitSheet'));
document.getElementById('wkBtnAsk')?.addEventListener('click', () => openSheet('wkAskSheet'));
document.getElementById('wkBtnBlocker')?.addEventListener('click', () => openSheet('wkBlockerSheet'));
document.getElementById('wkSubmitSheet')?.addEventListener('click', (e)=>{ if (e.target.matches('[data-close-wk-submit]')) closeSheet('wkSubmitSheet'); });
document.getElementById('wkAskSheet')?.addEventListener('click', (e)=>{ if (e.target.matches('[data-close-wk-ask]')) closeSheet('wkAskSheet'); });
document.getElementById('wkBlockerSheet')?.addEventListener('click', (e)=>{ if (e.target.matches('[data-close-wk-blocker]')) closeSheet('wkBlockerSheet'); });
// 작업자 "오늘 마감" Hero Action → 필터 자동 활성
document.querySelectorAll('[data-wk-action="today"]').forEach(a => {
  a.addEventListener('click', () => { window._wkPendingFilter = 'today'; });
});
document.querySelectorAll('[data-wk-action="rejected"]').forEach(a => {
  a.addEventListener('click', () => { window._wkPendingSubFilter = 'rejected'; });
});

/* ============== 작업자 제출함 데이터 + 렌더 ============== */
const WK_SUB_DATA = [
  { id:'WS-501', status:'submitting', title:'재무 모듈 ERD v0.5', version:'v0.5', submittedAt:'오늘 09:12', remaining:'' ,
    files:['ERD v0.5.pdf','엔티티 정의.docx'], comment:'초안 검토 요청드립니다.',
    feedback:null, history:[{v:'v0.5', date:'오늘 09:12', who:'나', what:'최초 제출', state:'current'}] },
  { id:'WS-502', status:'submitting', title:'마이페이지 화면 설계 v1.0', version:'v1.0', submittedAt:'어제 17:40', remaining:'',
    files:['설계서 v1.0.pdf'], comment:'',
    feedback:null, history:[{v:'v1.0', date:'어제 17:40', who:'나', what:'최초 제출', state:'current'}] },
  { id:'WS-503', status:'reviewing', title:'결제 모듈 API 스펙 v2.0', version:'v2.0', submittedAt:'3시간 전', remaining:'검토 기한 18h 32m 남음',
    files:['API 스펙 v2.0.pdf'], comment:'PG 벤더 3곳 스펙 통합',
    feedback:null, history:[{v:'v2.0', date:'3시간 전', who:'나', what:'제출 (검토중)', state:'current'},{v:'v1.3', date:'2일 전', who:'나', what:'반려 → 수정', state:'done'}] },
  { id:'WS-504', status:'reviewing', title:'IA 구조안 v3 초안', version:'v3.0', submittedAt:'어제 11:00', remaining:'검토 기한 1d 6h 남음',
    files:['IA v3 초안.fig'], comment:'3depth → 2depth 단축',
    feedback:null, history:[{v:'v3.0', date:'어제', who:'나', what:'제출 (검토중)', state:'current'}] },
  { id:'WS-505', status:'reviewing', title:'입고 프로세스 TC 초안', version:'v0.3', submittedAt:'2일 전', remaining:'검토 기한 4h 남음',
    files:['TC 초안.xlsx'], comment:'negative case 5건 포함',
    feedback:null, history:[{v:'v0.3', date:'2일 전', who:'나', what:'제출 (검토중)', state:'current'}] },
  { id:'WS-506', status:'approved', title:'요구사항 워크숍 정리', version:'v1.2', submittedAt:'4/10 승인', remaining:'',
    files:['워크숍 노트.pdf'], comment:'',
    feedback:{by:'김대표', when:'4/10', msg:'좋습니다. 이대로 진행.'},
    history:[{v:'v1.2', date:'4/10', who:'김대표', what:'승인', state:'done'},{v:'v1.1', date:'4/09', who:'나', what:'재제출', state:'done'},{v:'v1.0', date:'4/07', who:'나', what:'최초 제출', state:'done'}] },
  { id:'WS-507', status:'rejected', title:'요구사항 명세서 v2.0 — 결제 모듈', version:'v2.0', submittedAt:'4/05 반려', remaining:'',
    files:['명세서 v2.0.pdf'], comment:'',
    feedback:{by:'김대표', when:'4/05', msg:'세무 코드 체계가 누락되었습니다. 해당 섹션 추가 후 재제출 바랍니다.'},
    history:[{v:'v2.0', date:'4/05', who:'김대표', what:'반려', state:'current'},{v:'v1.3', date:'4/02', who:'나', what:'최초 제출', state:'done'}] },
];

let _wkSubFilter = 'all';
function wkSubStateBadge(s){
  const map = {
    submitting: ['제출중','pend'], reviewing:['검토중','warn'], approved:['승인','ok'], rejected:['반려','crit']
  };
  const [label, tone] = map[s] || ['?','rej'];
  return `<span class="inline-flex items-center gap-1 h-5 px-1.5 rounded bg-st-${tone}bg border border-st-${tone}bd text-st-${tone}fg text-[10px] font-semibold ordo-c-status-badge">${label}</span>`;
}
function renderWkSubList(){
  const wrap = document.getElementById('wkSubList');
  if (!wrap) return;
  const list = WK_SUB_DATA.filter(x => _wkSubFilter === 'all' ? true : x.status === _wkSubFilter);
  wrap.innerHTML = list.map(s => `
    <button data-wk-sub="${s.id}" class="wk-sub-item w-full text-left relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis transition block">
      <span class="bar-l ${({submitting:'bg-st-pendfg', reviewing:'bg-st-warnfg', approved:'bg-st-okfg', rejected:'bg-st-critfg'})[s.status]}"></span>
      <div class="flex items-center gap-2 mb-1.5 flex-wrap">
        ${wkSubStateBadge(s.status)}
        <span class="text-[11px] text-tx-tertiary">${s.version}</span>
      </div>
      <div class="text-[14px] font-semibold leading-snug">${s.title}</div>
      <div class="text-[11px] text-tx-secondary mt-1.5">${s.submittedAt}</div>
      ${s.remaining ? `<div class="text-[11px] text-st-warnfg font-semibold mt-1">${s.remaining}</div>` : ''}
    </button>
  `).join('') || `<div class="py-8 text-center text-[12px] text-tx-tertiary">해당 조건의 제출이 없습니다</div>`;
  wrap.querySelectorAll('.wk-sub-item').forEach(b => {
    b.addEventListener('click', () => selectWkSub(b.getAttribute('data-wk-sub'), window.matchMedia('(min-width:1024px)').matches));
  });
  refreshIcons();
}
function selectWkSub(id, autoOpenDetail){
  const s = WK_SUB_DATA.find(x => x.id === id); if (!s) return;
  document.querySelectorAll('.wk-sub-item').forEach(b => {
    if (b.getAttribute('data-wk-sub') === id) b.classList.add('border-brand-primary','bg-bg-secondary');
    else b.classList.remove('border-brand-primary','bg-bg-secondary');
  });
  const body = document.getElementById('wkSubDetailBody'); if (!body) return;
  body.innerHTML = `
    <header class="mb-5">
      <div class="flex items-center gap-2 mb-2">${wkSubStateBadge(s.status)}<span class="text-[12px] text-tx-secondary">${s.version}</span></div>
      <h1 class="text-[22px] lg:text-[28px] font-semibold leading-tight">${s.title}</h1>
      <div class="text-[12px] text-tx-secondary mt-2">${s.submittedAt}${s.remaining?` · <span class="text-st-warnfg font-semibold">${s.remaining}</span>`:''}</div>
    </header>
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">제출 내역</h3>
      <ul class="divide-y divide-bd-default -mx-1 mb-3">
        ${s.files.map(f => `<li class="flex items-center gap-3 px-1 py-2.5 text-[13px]"><i data-lucide="file-text" class="w-4 h-4 text-tx-secondary"></i>${f}</li>`).join('')}
      </ul>
      ${s.comment ? `<div class="text-[12px] text-tx-secondary">제출 코멘트: "${s.comment}"</div>` : ''}
    </section>
    ${s.feedback ? `<section class="rounded-xl p-5 mb-4 ${s.status==='rejected'?'bg-st-critbg border border-st-critbd':'bg-st-okbg border border-st-okbd'}">
      <h3 class="text-[14px] font-semibold mb-2 ${s.status==='rejected'?'text-st-critfg':'text-st-okfg'}">${s.status==='rejected'?'반려 사유':'승인 코멘트'}</h3>
      <div class="text-[11px] text-tx-tertiary mb-1">${s.feedback.by} · ${s.feedback.when}</div>
      <div class="text-[14px] leading-relaxed">${s.feedback.msg}</div>
    </section>` : ''}
    <section class="bg-white border border-bd-default rounded-xl p-5 shadow-subtle mb-4">
      <h3 class="text-[14px] font-semibold mb-3">버전 히스토리</h3>
      <ol class="ordo-c-timeline space-y-3">
        ${s.history.map(h => `<li class="flex gap-3">
          <span class="mt-1 w-2.5 h-2.5 rounded-full ${h.state==='current'?'bg-brand-primary ring-4 ring-brand-primary/15':'bg-st-okfg'}"></span>
          <div>
            <div class="text-[13px] font-semibold">${h.v} — ${h.what}</div>
            <div class="text-[11px] text-tx-tertiary">${h.date} · ${h.who}</div>
          </div>
        </li>`).join('')}
      </ol>
    </section>
  `;
  // ActionBar 상태별 활성화
  const btnResub = document.getElementById('wkBtnResubmit');
  const btnCancel = document.getElementById('wkBtnCancelSub');
  if (btnResub) btnResub.disabled = (s.status !== 'rejected');
  if (btnCancel) btnCancel.disabled = (s.status !== 'submitting');
  refreshIcons();
  const listPane = document.getElementById('wkSubListPane');
  const detailPane = document.getElementById('wkSubDetailPane');
  if (autoOpenDetail || !window.matchMedia('(min-width:1024px)').matches) {
    listPane?.classList.add('hidden');
    detailPane?.classList.remove('hidden');
  }
  detailPane?.scrollTo?.({top:0, behavior:'instant'});
}
document.querySelectorAll('.wk-sub-filter').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.wk-sub-filter').forEach(b => {
      b.classList.remove('bg-brand-primary','text-white','active');
      b.classList.add('bg-white','border','border-bd-default','text-tx-secondary');
    });
    btn.classList.add('bg-brand-primary','text-white','active');
    btn.classList.remove('bg-white','border','border-bd-default','text-tx-secondary');
    _wkSubFilter = btn.getAttribute('data-wk-sub-filter');
    renderWkSubList();
  });
});
document.getElementById('wkSubDetailBack')?.addEventListener('click', () => {
  document.getElementById('wkSubListPane')?.classList.remove('hidden');
  document.getElementById('wkSubDetailPane')?.classList.add('hidden');
});

/* ================================================================
   [v1.6.0 — T6] 크로스-롤 mock pub-sub
   ================================================================ */
window.ORDO_INTAKES = window.ORDO_INTAKES || [];
window.ORDO_PROJECTS = window.ORDO_PROJECTS || [];
window.ORDO_SUBMISSIONS = window.ORDO_SUBMISSIONS || [];
window.ORDO_MODULE_CARDS = [
  {id:'mc-001',projectId:'proj-001',spec:'Auth',specCode:'dev.auth',dial:'인증 방식',module:'이메일+비밀번호',chain:'dev',step:3,gateRef:'Build Complete',status:'approved',assignedTo:'worker-001',assignedBy:'admin-001',mhEstimate:'32~40',mhActual:28,createdAt:'2026-06-01',startedAt:'2026-06-02',dueDate:'2026-06-05',completedAt:'2026-06-04',approvedAt:'2026-06-05',attachments:[{name:'auth-email.ts',url:'#',size:'16KB',date:'2026-06-04'}],comments:[{role:'admin',author:'이매니저',text:'비밀번호 8자 규칙 추가',date:'2026-06-03'}],qcChecklist:[{label:'회원가입 유효성',passed:true},{label:'JWT 발급/갱신',passed:true},{label:'비번 찾기 이메일',passed:true},{label:'이메일 인증 플로우',passed:true},{label:'에러 핸들링',passed:true}]},
  {id:'mc-002',projectId:'proj-001',spec:'Auth',specCode:'dev.auth',dial:'인증 방식',module:'소셜—Google',chain:'dev',step:3,gateRef:'Build Complete',status:'approved',assignedTo:'worker-001',assignedBy:'admin-001',mhEstimate:'8~12',mhActual:8,createdAt:'2026-06-01',startedAt:'2026-06-02',dueDate:'2026-06-04',completedAt:'2026-06-03',approvedAt:'2026-06-04',attachments:[],comments:[],qcChecklist:[{label:'OAuth 플로우',passed:true},{label:'토큰 갱신',passed:true},{label:'에러 핸들링',passed:true}]},
  {id:'mc-003',projectId:'proj-001',spec:'Auth',specCode:'dev.auth',dial:'인증 방식',module:'소셜—Kakao',chain:'dev',step:3,gateRef:'Build Complete',status:'approved',assignedTo:'worker-001',assignedBy:'admin-001',mhEstimate:'8~12',mhActual:7,createdAt:'2026-06-01',startedAt:'2026-06-03',dueDate:'2026-06-05',completedAt:'2026-06-04',approvedAt:'2026-06-05',attachments:[],comments:[],qcChecklist:[{label:'OAuth 플로우',passed:true},{label:'토큰 갱신',passed:true}]},
  {id:'mc-004',projectId:'proj-001',spec:'UI Design',specCode:'design.ui',dial:'비주얼 디자인',module:'커스텀 디자인',chain:'design',step:3,gateRef:'Design Lock',status:'done',assignedTo:'worker-002',assignedBy:'admin-001',mhEstimate:'80~140',mhActual:96,createdAt:'2026-06-01',startedAt:'2026-06-01',dueDate:'2026-06-08',completedAt:'2026-06-07',attachments:[{name:'main-ui-v2.fig',url:'#',size:'4.2MB',date:'2026-06-07'}],comments:[{role:'admin',author:'이매니저',text:'헤더 여백 조정 반영됨',date:'2026-06-07'}],qcChecklist:[{label:'전 페이지 시안',passed:true},{label:'반응형 확인',passed:true},{label:'디자인 토큰 적용',passed:true},{label:'접근성 대비',passed:false}]},
  {id:'mc-005',projectId:'proj-001',spec:'Data Schema',specCode:'dev.data',dial:'데이터 모델',module:'관계형',chain:'dev',step:3,gateRef:'Build Complete',status:'in_progress',assignedTo:'worker-001',assignedBy:'admin-001',mhEstimate:'기반',mhActual:12,createdAt:'2026-06-03',startedAt:'2026-06-04',dueDate:'2026-06-10',attachments:[],comments:[],qcChecklist:[{label:'ERD 작성',passed:true},{label:'마이그레이션',passed:false},{label:'시드 데이터',passed:false}]},
  {id:'mc-006',projectId:'proj-001',spec:'Frontend',specCode:'dev.frontend',dial:'렌더링 아키텍처',module:'SPA (React)',chain:'dev',step:3,gateRef:'Build Complete',status:'pending',assignedTo:'worker-003',assignedBy:'admin-001',mhEstimate:'기반',mhActual:0,createdAt:'2026-06-03',dueDate:'2026-06-15',attachments:[],comments:[],qcChecklist:[]},
  {id:'mc-007',projectId:'proj-001',spec:'Frontend',specCode:'dev.frontend',dial:'페이지/화면',module:'대시보드',chain:'dev',step:3,gateRef:'Build Complete',status:'pending',assignedTo:'worker-003',assignedBy:'admin-001',mhEstimate:'16~24',mhActual:0,createdAt:'2026-06-03',dueDate:'2026-06-18',attachments:[],comments:[],qcChecklist:[]},
  {id:'mc-008',projectId:'proj-001',spec:'Search',specCode:'dev.search',dial:'검색 기능',module:'키워드 검색',chain:'dev',step:3,gateRef:'Build Complete',status:'pending',assignedTo:null,assignedBy:'admin-001',mhEstimate:'8~12',mhActual:0,createdAt:'2026-06-03',dueDate:'2026-06-20',attachments:[],comments:[],qcChecklist:[]},
  {id:'mc-009',projectId:'proj-001',spec:'Brand',specCode:'design.brand',dial:'브랜드 가이드북',module:'풀 가이드북',chain:'design',step:3,gateRef:'Design Lock',status:'approved',assignedTo:'worker-002',assignedBy:'admin-001',mhEstimate:'32~48',mhActual:36,createdAt:'2026-06-01',startedAt:'2026-06-01',dueDate:'2026-06-05',completedAt:'2026-06-04',approvedAt:'2026-06-05',attachments:[{name:'brand-guide-v1.pdf',url:'#',size:'8.5MB',date:'2026-06-04'}],comments:[],qcChecklist:[{label:'로고 가이드',passed:true},{label:'컬러 시스템',passed:true},{label:'타이포 규칙',passed:true}]},
  {id:'mc-010',projectId:'proj-001',spec:'UX Design',specCode:'design.ux',dial:'정보 구조',module:'기본 사이트맵',chain:'design',step:3,gateRef:'Design Lock',status:'approved',assignedTo:'worker-002',assignedBy:'admin-001',mhEstimate:'8~12',mhActual:10,createdAt:'2026-06-01',startedAt:'2026-06-01',dueDate:'2026-06-03',completedAt:'2026-06-02',approvedAt:'2026-06-03',attachments:[{name:'sitemap-v1.pdf',url:'#',size:'1.2MB',date:'2026-06-02'}],comments:[],qcChecklist:[{label:'IA 구조',passed:true},{label:'네비게이션',passed:true}]},
  {id:'mc-011',projectId:'proj-001',spec:'Auth',specCode:'dev.auth',dial:'보안 강화',module:'TOTP 2FA',chain:'dev',step:3,gateRef:'Build Complete',status:'review',assignedTo:'worker-001',assignedBy:'admin-001',mhEstimate:'20~28',mhActual:22,createdAt:'2026-06-05',startedAt:'2026-06-05',dueDate:'2026-06-09',attachments:[{name:'2fa-setup.ts',url:'#',size:'8KB',date:'2026-06-08'}],comments:[{role:'worker',author:'박개발',text:'TOTP 구현 완료, 리뷰 부탁드립니다',date:'2026-06-08'}],qcChecklist:[{label:'코드 생성',passed:true},{label:'복구 코드',passed:true},{label:'만료 테스트',passed:false},{label:'다기기 테스트',passed:false},{label:'에러 핸들링',passed:false}]},
  {id:'mc-012',projectId:'proj-001',spec:'Infra',specCode:'ops.infra',dial:'CI/CD',module:'GitHub Actions',chain:'ops',step:3,gateRef:'Build Complete',status:'pending',assignedTo:null,assignedBy:'admin-001',mhEstimate:'8~16',mhActual:0,createdAt:'2026-06-03',dueDate:'2026-06-22',attachments:[],comments:[],qcChecklist:[]}
];

// SLA 포맷 유틸 — "승인 기한 4/21 18:00 · 12h 32m 남음"
function formatSLA(deadline){
  try {
    const d = (deadline instanceof Date) ? deadline : new Date(deadline);
    if (isNaN(d.getTime())) return String(deadline);
    const mo = d.getMonth()+1, dy = d.getDate();
    const hh = String(d.getHours()).padStart(2,'0'), mm = String(d.getMinutes()).padStart(2,'0');
    const diffMs = d.getTime() - Date.now();
    let remain;
    if (diffMs <= 0) {
      const over = Math.abs(diffMs);
      const hOver = Math.floor(over/36e5);
      remain = hOver >= 24 ? `${Math.floor(hOver/24)}d 초과` : `${hOver}h 초과`;
    } else {
      const h = Math.floor(diffMs/36e5), m = Math.floor((diffMs%36e5)/6e4);
      if (h >= 24) remain = `${Math.floor(h/24)}d 남음`;
      else remain = `${h}h ${m}m 남음`;
    }
    return `승인 기한 ${mo}/${dy} ${hh}:${mm} · ${remain}`;
  } catch(e){ return String(deadline); }
}

/* ================================================================
   [Route Reset] ModuleCard 기반 신규 라우트 렌더
   ================================================================ */
const ORDO_MODULE_PEOPLE = {'worker-001':{name:'박개발',role:'Backend',load:'집중 투입',tone:'warn'},'worker-002':{name:'이디자인',role:'Design',load:'검수 대기',tone:'ok'},'worker-003':{name:'최프론트',role:'Frontend',load:'배정 예정',tone:'pend'},unassigned:{name:'미배정',role:'대기',load:'배정 필요',tone:'crit'}};
function moduleEsc(v){return typeof roomEsc==='function'?roomEsc(v):String(v==null?'':v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function moduleDays(d){if(!d)return null;const base=new Date('2026-06-08T00:00:00+09:00'),x=new Date(d+'T00:00:00+09:00');return Number.isNaN(x.getTime())?null:Math.ceil((x-base)/86400000);}
function moduleTone(c){const st=String(c?.status||''),d=moduleDays(c?.dueDate);if(/revision|rejected/.test(st)||(d!=null&&d<0&&!/done|approved/.test(st)))return'crit';if(d!=null&&d<=2&&!/done|approved/.test(st))return'warn';if(/review|in_progress/.test(st))return'pend';if(/done|approved/.test(st))return'ok';return c?.assignedTo?'rej':'crit';}
function moduleLabel(st){return({approved:'승인완료',done:'완료',in_progress:'진행중',pending:'대기',review:'검토중',revision:'수정요청'})[st]||st||'대기';}
function moduleToneClass(t){return({crit:'bg-st-critbg border-st-critbd text-st-critfg',warn:'bg-st-warnbg border-st-warnbd text-st-warnfg',pend:'bg-st-pendbg border-st-pendbd text-st-pendfg',ok:'bg-st-okbg border-st-okbd text-st-okfg',rej:'bg-st-rejbg border-st-rejbd text-st-rejfg'})[t]||'bg-bg-tertiary border-bd-default text-tx-secondary';}
function moduleDot(t){return({crit:'bg-st-critfg',warn:'bg-st-warnfg',pend:'bg-st-pendfg',ok:'bg-st-okfg',rej:'bg-st-rejfg'})[t]||'bg-tx-tertiary';}
function moduleMetric(label,value,sub,cls){return '<article class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle ordo-c-kpi-card"><div class="text-[11px] text-tx-tertiary font-medium">'+moduleEsc(label)+'</div><div class="text-[24px] lg:text-[28px] font-semibold tabular mt-1 '+(cls||'')+'">'+moduleEsc(value)+'</div><div class="text-[12px] text-tx-tertiary mt-1">'+moduleEsc(sub)+'</div></article>';}
function moduleCard(c){const t=moduleTone(c),p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned,q=c.qcChecklist||[],pass=q.filter(x=>x.passed).length,d=moduleDays(c.dueDate),due=d==null?'D-?':(d<0?'D+'+Math.abs(d):'D-'+d);return '<article class="ordo-c-module-card action-card group relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle"><span class="bar-l '+moduleDot(t)+'"></span><div class="flex items-center gap-2 mb-1 flex-wrap"><span class="ordo-c-status-badge inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-semibold '+moduleToneClass(t)+'"><span class="dot '+moduleDot(t)+'"></span>'+moduleEsc(moduleLabel(c.status))+'</span><span class="text-[12px] text-tx-tertiary truncate">'+moduleEsc(c.spec)+' · '+moduleEsc(c.dial)+'</span></div><h3 class="text-[14px] text-tx-primary font-semibold leading-snug">'+moduleEsc(c.module)+'</h3><div class="flex items-center justify-between gap-2 mt-2 text-[12px] text-tx-secondary"><span>'+moduleEsc(p.name)+' · MH '+moduleEsc(c.mhActual)+'/'+moduleEsc(c.mhEstimate)+' · '+moduleEsc(due)+'</span><span class="text-tx-tertiary whitespace-nowrap">QC '+pass+'/'+q.length+' · 📎'+((c.attachments||[]).length)+' · 💬'+((c.comments||[]).length)+'</span></div></article>';}
function moduleCards(){return Array.isArray(window.ORDO_MODULE_CARDS)?window.ORDO_MODULE_CARDS:[];}
function setHtml(id,html){const el=document.getElementById(id);if(el)el.innerHTML=html;}

const ORDO_CLIENT_PROJECT_META = {id:'proj-001',name:'○○커머스 리빌드',pm:'이매니저',contractMh:480,nextGate:'Design Lock'};
const ORDO_CHAIN_LABELS = {design:'Design',dev:'Dev',ops:'Ops'};
const ORDO_STEP_LABELS = {1:'스코핑',2:'계약',3:'제작',4:'납품'};
let _clientProjectChainFilter = 'all';
let _clientProjectStatusFilter = 'all';
let _clientProjectTab = 'timeline';
let _clientProjectModalBound = false;
function clientProjectCards(){return moduleCards().filter(c=>c.projectId===ORDO_CLIENT_PROJECT_META.id);}
function safePct(part,total){return total?Math.round((part/total)*100):0;}
function todayDateText(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function nowDisplayText(){const d=new Date();return todayDateText()+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function dateRank(v){const t=Date.parse(String(v||''));return Number.isFinite(t)?t:0;}
function displayDate(v){if(!v)return '-';return String(v).slice(0,16).replace('T',' ');}
function statusBadgeHtml(status,tone){const t=tone||moduleTone({status:status});return '<span class="ordo-c-status-badge inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-semibold '+moduleToneClass(t)+'"><span class="dot '+moduleDot(t)+'"></span>'+moduleEsc(moduleLabel(status))+'</span>';}
function progressTrackHtml(label,approved,total,caption){const pct=safePct(approved,total);return '<div><div class="flex items-center justify-between gap-3 mb-1.5 text-[12px]"><span class="font-semibold text-tx-primary">'+moduleEsc(label)+'</span><span class="tabular text-tx-secondary">'+approved+'/'+total+' · '+pct+'%</span></div><div class="progress-track"><div class="progress-fill" style="width:'+pct+'%"></div></div>'+(caption?'<p class="text-[11px] text-tx-tertiary mt-1.5">'+moduleEsc(caption)+'</p>':'')+'</div>';}
function clientProjectProgress(){const cards=clientProjectCards();const approved=cards.filter(c=>c.status==='approved').length;return {total:cards.length,approved:approved,pct:safePct(approved,cards.length)};}
function clientStepProgressHtml(){const p=clientProjectProgress();const steps=[['스코핑','✓','완료',100],['계약','✓','완료',100],['제작','◉',p.pct+'%',p.pct],['납품','○','대기',0]];return '<div class="grid grid-cols-4 gap-2">'+steps.map((s,i)=>'<div class="rounded-xl border '+(i<2?'border-st-okbd bg-st-okbg':(i===2?'border-st-pendbd bg-st-pendbg':'border-bd-default bg-bg-secondary'))+' p-3"><div class="flex items-center justify-between gap-2 text-[12px] font-semibold"><span>'+moduleEsc(s[0])+'</span><span>'+moduleEsc(s[1])+'</span></div><div class="mt-2 text-[18px] font-semibold tabular '+(i<2?'text-st-okfg':(i===2?'text-st-pendfg':'text-tx-tertiary'))+'">'+moduleEsc(s[2])+'</div><div class="mt-2 progress-track"><div class="progress-fill" style="width:'+s[3]+'%"></div></div></div>').join('')+'</div>';}
function renderDashboard(){const cards=clientProjectCards();const total=cards.length;const inProgress=cards.filter(c=>['in_progress','review','revision'].includes(c.status)).length;const pending=cards.filter(c=>c.status==='done');const approved=cards.filter(c=>c.status==='approved').length;setHtml('clientDashboardKpis',moduleMetric('전체 카드',total+'건','proj-001 Module 전체')+moduleMetric('진행중',inProgress+'건','진행/검토/수정요청','text-st-pendfg')+moduleMetric('승인 대기',pending.length+'건','완료 후 승인 필요',pending.length?'text-st-warnfg':'text-st-okfg')+moduleMetric('완료',approved+'건','클라이언트 승인 완료','text-st-okfg'));const prog=clientProjectProgress();setHtml('clientDashboardStepProgress',clientStepProgressHtml());setHtml('clientDashboardChainProgress',['design','dev','ops'].map(chain=>{const list=cards.filter(c=>c.chain===chain);return progressTrackHtml(ORDO_CHAIN_LABELS[chain],list.filter(c=>c.status==='approved').length,list.length,ORDO_CHAIN_LABELS[chain]+' Chain 승인 완료 기준');}).join(''));setHtml('clientDashboardApprovalCards',pending.slice(0,3).map(moduleCard).join('')||'<div class="rounded-xl border border-dashed border-bd-default bg-bg-secondary p-5 text-[13px] text-tx-secondary">현재 승인 대기 Module이 없습니다.</div>');const rate=document.getElementById('clientDashboardProgressRate');if(rate)rate.textContent=prog.pct+'%';const pm=document.getElementById('clientDashboardPmMeta');if(pm)pm.textContent='오늘 리뷰 처리: '+cards.filter(c=>['done','review'].includes(c.status)).length+'건 │ 다음 Gate: '+ORDO_CLIENT_PROJECT_META.nextGate;if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function projectModuleCard(c){const t=moduleTone(c),p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned,q=c.qcChecklist||[],pass=q.filter(x=>x.passed).length,d=moduleDays(c.dueDate),due=d==null?'D-?':(d<0?'D+'+Math.abs(d):'D-'+d);return '<article data-project-card-id="'+moduleEsc(c.id)+'" role="button" tabindex="0" class="ordo-c-module-card action-card group relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"><span class="bar-l '+moduleDot(t)+'"></span><div class="flex items-center gap-2 mb-1 flex-wrap">'+statusBadgeHtml(c.status,t)+'<span class="text-[12px] text-tx-tertiary truncate">'+moduleEsc(ORDO_CHAIN_LABELS[c.chain]||c.chain)+' · '+moduleEsc(c.spec)+' · '+moduleEsc(c.gateRef)+'</span></div><h3 class="text-[14px] text-tx-primary font-semibold leading-snug">'+moduleEsc(c.module)+'</h3><div class="flex items-center justify-between gap-2 mt-2 text-[12px] text-tx-secondary"><span>'+moduleEsc(p.name)+' · MH '+moduleEsc(c.mhActual)+'/'+moduleEsc(c.mhEstimate)+' · '+moduleEsc(due)+'</span><span class="text-tx-tertiary whitespace-nowrap">QC '+pass+'/'+q.length+' · 📎'+((c.attachments||[]).length)+' · 💬'+((c.comments||[]).length)+'</span></div></article>';}
function renderProjectTimeline(){const status=document.getElementById('clientProjectStatusFilter');if(status&&status.value!==_clientProjectStatusFilter)status.value=_clientProjectStatusFilter;document.querySelectorAll('[data-project-chain-filter]').forEach(btn=>{const active=btn.getAttribute('data-project-chain-filter')===_clientProjectChainFilter;btn.classList.toggle('bg-brand-primary',active);btn.classList.toggle('text-white',active);btn.classList.toggle('border',!active);btn.classList.toggle('border-bd-default',!active);btn.classList.toggle('bg-white',!active);btn.classList.toggle('text-tx-secondary',!active);});let cards=clientProjectCards().slice().sort((a,b)=>(Number(a.step||0)-Number(b.step||0))||(dateRank(a.createdAt)-dateRank(b.createdAt)));if(_clientProjectChainFilter!=='all')cards=cards.filter(c=>c.chain===_clientProjectChainFilter);if(_clientProjectStatusFilter!=='all')cards=cards.filter(c=>c.status===_clientProjectStatusFilter);const steps=[...new Set(cards.map(c=>c.step||3))];const designCards=clientProjectCards().filter(c=>c.chain==='design');const gatePassed=designCards.length>0&&designCards.every(c=>c.status==='approved');const timelineHtml=steps.map(step=>{const group=cards.filter(c=>(c.step||3)===step);return '<section><div class="flex items-center gap-3 mb-3"><span class="text-[13px] font-semibold text-tx-primary whitespace-nowrap">Step '+moduleEsc(step)+': '+moduleEsc(ORDO_STEP_LABELS[step]||'진행')+'</span><span class="h-px bg-bd-default flex-1"></span></div><div class="grid grid-cols-1 lg:grid-cols-2 gap-3">'+group.map(projectModuleCard).join('')+'</div><div class="flex items-center gap-3 mt-5"><span class="h-px bg-bd-default flex-1"></span><span class="text-[12px] font-semibold text-tx-secondary whitespace-nowrap">Gate 2: Design Lock</span><span class="text-[12px] font-semibold '+(gatePassed?'text-st-okfg':'text-st-warnfg')+'">'+(gatePassed?'통과':'미통과')+'</span><span class="h-px bg-bd-default flex-1"></span></div></section>';}).join('');setHtml('clientProjectTimeline',timelineHtml||'<div class="rounded-xl border border-dashed border-bd-default bg-bg-secondary p-6 text-[13px] text-tx-secondary">조건에 맞는 Module이 없습니다.</div>');document.querySelectorAll('[data-project-card-id]').forEach(card=>{card.onclick=()=>openCardDetail(card.getAttribute('data-project-card-id'));card.onkeydown=(event)=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openCardDetail(card.getAttribute('data-project-card-id'));}};});if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function renderProjectArtifacts(){const rows=clientProjectCards().filter(c=>c.status==='approved').flatMap(c=>(c.attachments||[]).map(a=>({card:c,asset:a}))).sort((a,b)=>dateRank(b.asset.date)-dateRank(a.asset.date));setHtml('clientProjectArtifacts',rows.map(row=>'<a href="'+moduleEsc(row.asset.url||'#')+'" class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 p-4 bg-white hover:bg-bg-secondary text-[13px]"><span class="font-semibold text-tx-primary">📎 '+moduleEsc(row.asset.name)+' — '+moduleEsc(row.card.spec)+' '+moduleEsc(row.card.module)+'</span><span class="text-tx-tertiary">'+moduleEsc(row.asset.date||row.card.approvedAt||'-')+'</span></a>').join('')||'<div class="p-6 bg-bg-secondary text-[13px] text-tx-secondary">승인 완료 산출물이 없습니다.</div>');}
function updateProjectTabView(){const timeline=document.getElementById('clientProjectTimelinePanel'),assets=document.getElementById('clientProjectAssetsPanel');if(timeline)timeline.classList.toggle('hidden',_clientProjectTab!=='timeline');if(assets)assets.classList.toggle('hidden',_clientProjectTab!=='assets');document.querySelectorAll('[data-project-tab]').forEach(btn=>{const active=btn.getAttribute('data-project-tab')===_clientProjectTab;btn.classList.toggle('border-brand-primary',active);btn.classList.toggle('border-transparent',!active);btn.classList.toggle('text-tx-primary',active);btn.classList.toggle('text-tx-tertiary',!active);btn.classList.toggle('font-semibold',active);btn.classList.toggle('font-medium',!active);});if(_clientProjectTab==='assets')renderProjectArtifacts();else renderProjectTimeline();}
function bindProjectControls(){document.querySelectorAll('[data-project-tab]').forEach(btn=>{btn.onclick=()=>{_clientProjectTab=btn.getAttribute('data-project-tab')||'timeline';updateProjectTabView();};});document.querySelectorAll('[data-project-chain-filter]').forEach(btn=>{btn.onclick=()=>{_clientProjectChainFilter=btn.getAttribute('data-project-chain-filter')||'all';renderProjectTimeline();};});const status=document.getElementById('clientProjectStatusFilter');if(status)status.onchange=()=>{_clientProjectStatusFilter=status.value||'all';renderProjectTimeline();};bindCardDetailModal();}
function renderProject(){const prog=clientProjectProgress();setHtml('clientProjectStepProgress',clientStepProgressHtml());const rate=document.getElementById('clientProjectProgressRate');if(rate)rate.textContent=prog.pct+'%';bindProjectControls();updateProjectTabView();if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function cardDetailBodyHtml(c){const p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned;const qc=(c.qcChecklist||[]).map(item=>'<li class="flex items-center justify-between gap-3 py-2 text-[13px]"><span>'+moduleEsc(item.label)+'</span><span class="text-[11px] font-semibold '+(item.passed?'text-st-okfg':'text-st-critfg')+'">'+(item.passed?'✓ 체크':'미체크')+'</span></li>').join('')||'<li class="py-2 text-[13px] text-tx-tertiary">등록된 QC 체크리스트가 없습니다.</li>';const files=(c.attachments||[]).map(a=>'<a href="'+moduleEsc(a.url||'#')+'" class="flex items-center justify-between gap-3 py-2 text-[13px] hover:text-brand-primary"><span>📎 '+moduleEsc(a.name)+'</span><span class="text-[11px] text-tx-tertiary">'+moduleEsc(a.date||'-')+'</span></a>').join('')||'<div class="py-2 text-[13px] text-tx-tertiary">첨부 산출물이 없습니다.</div>';const comments=(c.comments||[]).slice().sort((a,b)=>dateRank(a.date)-dateRank(b.date)).map(cm=>'<article class="py-3"><div class="flex items-center justify-between gap-3 text-[11px] text-tx-tertiary"><span>'+moduleEsc(cm.author||cm.role||'comment')+'</span><span>'+moduleEsc(displayDate(cm.date))+'</span></div><p class="text-[13px] text-tx-secondary mt-1 leading-relaxed">'+moduleEsc(cm.text)+'</p></article>').join('')||'<div class="py-3 text-[13px] text-tx-tertiary">아직 코멘트가 없습니다.</div>';return '<div class="flex items-start justify-between gap-3 mb-5"><div><p class="text-[12px] text-tx-tertiary">'+moduleEsc(c.spec)+' · '+moduleEsc(c.dial)+'</p><h3 class="text-[20px] font-semibold mt-1">'+moduleEsc(c.module)+'</h3></div>'+statusBadgeHtml(c.status)+'</div><dl class="grid grid-cols-2 lg:grid-cols-3 gap-3 mb-5"><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">담당</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(p.name)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">PM</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(ORDO_CLIENT_PROJECT_META.pm)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">MH</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.mhActual)+' / '+moduleEsc(c.mhEstimate)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">마감</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.dueDate||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">Gate</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.gateRef||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">Chain</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(ORDO_CHAIN_LABELS[c.chain]||c.chain||'-')+'</dd></div></dl><div class="grid grid-cols-1 lg:grid-cols-2 gap-4"><section class="rounded-xl border border-bd-default p-4"><h4 class="text-[13px] font-semibold mb-2">QC 체크리스트</h4><ul class="divide-y divide-bd-default">'+qc+'</ul></section><section class="rounded-xl border border-bd-default p-4"><h4 class="text-[13px] font-semibold mb-2">산출물</h4><div class="divide-y divide-bd-default">'+files+'</div></section></div><section class="rounded-xl border border-bd-default p-4 mt-4"><h4 class="text-[13px] font-semibold mb-1">코멘트 스레드</h4><div class="divide-y divide-bd-default">'+comments+'</div></section>';}
function openCardDetail(cardId){const card=clientProjectCards().find(c=>c.id===cardId);if(!card)return;window._clientActiveCardId=cardId;const modal=document.getElementById('cardDetailModal'),title=document.getElementById('cardDetailTitle'),body=document.getElementById('cardDetailBody'),approve=document.getElementById('cardDetailApprove'),comment=document.getElementById('cardDetailComment');if(title)title.textContent=card.module;if(body)body.innerHTML=cardDetailBodyHtml(card);if(approve){approve.disabled=card.status==='approved';approve.classList.toggle('opacity-50',card.status==='approved');approve.classList.toggle('cursor-not-allowed',card.status==='approved');approve.innerHTML=card.status==='approved'?'<i data-lucide="check-circle" class="w-4 h-4"></i>승인됨':'<i data-lucide="check" class="w-4 h-4"></i>승인';approve.onclick=()=>{if(card.status==='approved')return;card.status='approved';card.approvedAt=nowDisplayText();closeCardDetail();renderDashboard();renderProject();if(typeof renderApprovalsScreen==='function')renderApprovalsScreen();window.ordoToast?.('승인 처리되었습니다','ok');};}if(comment){comment.onclick=()=>{const text=prompt('추가할 코멘트를 입력하세요.');if(!text||!text.trim())return;card.comments=Array.isArray(card.comments)?card.comments:[];card.comments.push({role:'client',author:'클라이언트',text:text.trim(),date:nowDisplayText()});openCardDetail(card.id);renderDashboard();renderProjectArtifacts();window.ordoToast?.('코멘트가 추가되었습니다','ok');};}if(modal){modal.classList.remove('hidden');modal.setAttribute('aria-hidden','false');document.body.classList.add('overflow-hidden');}if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function closeCardDetail(){const modal=document.getElementById('cardDetailModal');if(modal){modal.classList.add('hidden');modal.setAttribute('aria-hidden','true');}document.body.classList.remove('overflow-hidden');window._clientActiveCardId=null;}
function bindCardDetailModal(){if(_clientProjectModalBound)return;_clientProjectModalBound=true;document.getElementById('cardDetailClose')?.addEventListener('click',closeCardDetail);const modal=document.getElementById('cardDetailModal');modal?.addEventListener('click',event=>{if(event.target===modal)closeCardDetail();});document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!document.getElementById('cardDetailModal')?.classList.contains('hidden'))closeCardDetail();});}
window.openCardDetail=openCardDetail;
window.closeCardDetail=closeCardDetail;

function renderProjectScreen(){renderProject();}
const ORDO_CURRENT_WORKER = 'worker-001';
const ORDO_WORKER_WEEKLY_MH = {'worker-001':{logged:28,target:40}};
let _approvalSelectedCardId = null;
let _workerCardFilter = 'all';
let _workerSelectedCardId = null;
let _workerRouteKey = '';
function renderApprovalsScreen(){renderApprovals();}
function approvalCards(){return clientProjectCards().filter(c=>c.status==='done').sort((a,b)=>dateRank(b.completedAt||b.createdAt)-dateRank(a.completedAt||a.createdAt));}
function attachmentPreviewHtml(file){const name=file?.name||'file',url=file?.url||'#',date=file?.date||'-';const isImage=/\.(png|jpe?g|webp|gif|svg)$/i.test(name)||/\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url);if(isImage&&url!=='#')return '<figure class="rounded-xl border border-bd-default overflow-hidden bg-bg-secondary"><img src="'+moduleEsc(url)+'" alt="'+moduleEsc(name)+'" class="w-full max-h-[240px] object-contain bg-white"><figcaption class="px-3 py-2 text-[12px] text-tx-secondary flex items-center justify-between gap-2"><span>'+moduleEsc(name)+'</span><span>'+moduleEsc(date)+'</span></figcaption></figure>';return '<a href="'+moduleEsc(url)+'" download class="flex items-center justify-between gap-3 rounded-lg border border-bd-default bg-bg-secondary px-3 py-2 text-[13px] hover:bg-white"><span>📎 '+moduleEsc(name)+'</span><span class="text-[11px] text-tx-tertiary">'+moduleEsc(date)+' · 다운로드</span></a>';}
function approvalDetailHtml(c){if(!c)return '<div class="h-full min-h-[420px] flex items-center justify-center rounded-xl border border-dashed border-bd-default bg-bg-secondary text-[14px] font-semibold text-tx-secondary">모든 항목을 확인했습니다 ✓</div>';const p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned;const qc=(c.qcChecklist||[]).map(item=>'<li class="flex items-center justify-between gap-3 py-2 text-[13px]"><span>'+moduleEsc(item.label)+'</span><span class="text-[11px] font-semibold '+(item.passed?'text-st-okfg':'text-st-critfg')+'">'+(item.passed?'✓ 체크':'미체크')+'</span></li>').join('')||'<li class="py-2 text-[13px] text-tx-tertiary">등록된 QC 체크리스트가 없습니다.</li>';const files=(c.attachments||[]).map(attachmentPreviewHtml).join('')||'<div class="rounded-lg border border-dashed border-bd-default bg-bg-secondary p-4 text-[13px] text-tx-tertiary">등록된 산출물이 없습니다.</div>';const comments=(c.comments||[]).slice().sort((a,b)=>dateRank(a.date)-dateRank(b.date)).map(cm=>'<article class="py-3"><div class="flex items-center justify-between gap-3 text-[11px] text-tx-tertiary"><span>'+moduleEsc(cm.author||cm.role||'comment')+'</span><span>'+moduleEsc(displayDate(cm.date))+'</span></div><p class="text-[13px] text-tx-secondary mt-1 leading-relaxed">'+moduleEsc(cm.text)+'</p></article>').join('')||'<div class="py-3 text-[13px] text-tx-tertiary">아직 코멘트가 없습니다.</div>';return '<div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">'+moduleEsc(c.specCode)+' · '+moduleEsc(c.gateRef)+'</p><h2 class="text-[20px] lg:text-[22px] font-semibold mt-1">'+moduleEsc(c.module)+'</h2><p class="text-[13px] text-tx-secondary mt-2">'+moduleEsc(c.dial)+' 완료본의 QC와 산출물을 확인합니다.</p></div>'+statusBadgeHtml(c.status)+'</div><dl class="grid grid-cols-2 lg:grid-cols-3 gap-3 mt-5"><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">담당</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(p.name)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">PM</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(ORDO_CLIENT_PROJECT_META.pm)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">MH</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.mhActual)+' / '+moduleEsc(c.mhEstimate)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">마감</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.dueDate||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">Gate</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.gateRef||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">완료일</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.completedAt||'-')+'</dd></div></dl><section class="rounded-xl border border-bd-default p-4 mt-5"><h3 class="text-[13px] font-semibold mb-3">산출물 미리보기</h3><div class="space-y-2">'+files+'</div></section><div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4"><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-2">QC 체크리스트</h3><ul class="divide-y divide-bd-default">'+qc+'</ul></section><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-1">코멘트 스레드</h3><div class="divide-y divide-bd-default">'+comments+'</div></section></div><div class="mt-5 flex flex-col sm:flex-row sm:justify-end gap-2"><button type="button" data-approval-comment="'+moduleEsc(c.id)+'" class="h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="message-square-plus" class="w-4 h-4"></i>코멘트</button><button type="button" data-approval-approve="'+moduleEsc(c.id)+'" class="h-10 px-4 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="check" class="w-4 h-4"></i>승인</button></div>';}
function renderApprovals(){const cards=approvalCards();const count=document.getElementById('clientApprovalCount');if(count)count.textContent=cards.length+'건';if(!_approvalSelectedCardId||!cards.some(c=>c.id===_approvalSelectedCardId))_approvalSelectedCardId=cards[0]?.id||null;const left=document.getElementById('clientApprovalList');if(left)left.innerHTML=cards.map(c=>'<button type="button" data-approval-card="'+moduleEsc(c.id)+'" class="w-full text-left p-4 hover:bg-bg-secondary '+(c.id===_approvalSelectedCardId?'bg-bg-secondary':'')+'"><div class="flex items-start justify-between gap-3"><div class="min-w-0"><div class="text-[13px] font-semibold text-tx-primary truncate">'+moduleEsc(c.module)+'</div><div class="text-[11px] text-tx-tertiary mt-1 truncate">'+moduleEsc(c.spec)+' · '+moduleEsc(c.gateRef)+' · '+moduleEsc(c.completedAt||c.createdAt||'-')+'</div></div>'+statusBadgeHtml(c.status,'warn')+'</div></button>').join('')||'<div class="p-6 text-center text-[13px] font-semibold text-st-okfg">모든 항목을 확인했습니다 ✓</div>';const current=cards.find(c=>c.id===_approvalSelectedCardId);setHtml('clientApprovalDetail',approvalDetailHtml(current));left?.querySelectorAll('[data-approval-card]').forEach(btn=>btn.addEventListener('click',()=>{_approvalSelectedCardId=btn.getAttribute('data-approval-card');renderApprovals();}));document.querySelectorAll('[data-approval-approve]').forEach(btn=>btn.addEventListener('click',()=>{const card=moduleCards().find(c=>c.id===btn.getAttribute('data-approval-approve'));if(!card)return;card.status='approved';card.approvedAt=nowDisplayText();_approvalSelectedCardId=null;renderApprovals();renderDashboard();renderProject();window.ordoToast?.('승인 처리되었습니다','ok');}));document.querySelectorAll('[data-approval-comment]').forEach(btn=>btn.addEventListener('click',()=>{const card=moduleCards().find(c=>c.id===btn.getAttribute('data-approval-comment'));if(!card)return;const text=prompt('코멘트를 입력하세요.');if(!text||!text.trim())return;card.comments=Array.isArray(card.comments)?card.comments:[];card.comments.push({role:'client',author:'클라이언트',text:text.trim(),date:nowDisplayText()});renderApprovals();window.ordoToast?.('코멘트가 추가되었습니다','ok');}));if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function currentWorkerCards(){return moduleCards().filter(c=>c.assignedTo===ORDO_CURRENT_WORKER);}
function routeParams(){return new URLSearchParams((location.hash||'').split('?').slice(1).join('?'));}
function sortByDueSoon(cards){return cards.slice().sort((a,b)=>(dateRank(a.dueDate||'2999-12-31')-dateRank(b.dueDate||'2999-12-31'))||(dateRank(b.createdAt)-dateRank(a.createdAt)));}
function workerFilterCards(cards,filter){if(filter==='revision')return cards.filter(c=>c.status==='revision');if(filter==='in_progress')return cards.filter(c=>c.status==='in_progress');if(filter==='review')return cards.filter(c=>c.status==='review');if(filter==='pending')return cards.filter(c=>c.status==='pending');if(filter==='done')return cards.filter(c=>['done','approved'].includes(c.status));if(filter==='today')return cards.filter(c=>c.dueDate===todayDateText()&&!['done','approved'].includes(c.status));return cards;}
function workerCardSummaryHtml(c,selected,attr){const t=moduleTone(c),q=c.qcChecklist||[],pass=q.filter(x=>x.passed).length,d=moduleDays(c.dueDate),due=d==null?'D-?':(d<0?'D+'+Math.abs(d):'D-'+d),p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned;return '<button type="button" '+attr+'="'+moduleEsc(c.id)+'" class="w-full text-left ordo-c-module-card action-card group relative border '+(selected?'border-brand-primary bg-bg-secondary':'border-bd-default bg-white')+' rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"><span class="bar-l '+moduleDot(t)+'"></span><div class="flex items-center gap-2 mb-1 flex-wrap">'+statusBadgeHtml(c.status,t)+'<span class="text-[12px] text-tx-tertiary truncate">'+moduleEsc(ORDO_CHAIN_LABELS[c.chain]||c.chain)+' · '+moduleEsc(c.spec)+' · '+moduleEsc(c.gateRef)+'</span></div><h3 class="text-[14px] text-tx-primary font-semibold leading-snug">'+moduleEsc(c.module)+'</h3><div class="flex items-center justify-between gap-2 mt-2 text-[12px] text-tx-secondary"><span>'+moduleEsc(p.name)+' · MH '+moduleEsc(c.mhActual)+'/'+moduleEsc(c.mhEstimate)+' · '+moduleEsc(due)+'</span><span class="text-tx-tertiary whitespace-nowrap">QC '+pass+'/'+q.length+' · 📎'+((c.attachments||[]).length)+' · 💬'+((c.comments||[]).length)+'</span></div></button>';}
function renderWorkerHome(){const cards=currentWorkerCards();const weekly=ORDO_WORKER_WEEKLY_MH[ORDO_CURRENT_WORKER]||{logged:0,target:0};const inProgress=cards.filter(c=>c.status==='in_progress');const revisions=cards.filter(c=>c.status==='revision');const todayDue=cards.filter(c=>c.dueDate===todayDateText()&&!['done','approved'].includes(c.status));const pending=cards.filter(c=>c.status==='pending');setHtml('workerHomeKpis',moduleMetric('진행중',inProgress.length+'건','현재 작업 중')+moduleMetric('수정 필요',revisions.length+'건','PM 수정 요청',revisions.length?'text-st-critfg':'')+moduleMetric('오늘 마감',todayDue.length+'건','완료/승인 제외',todayDue.length?'text-st-warnfg':'')+moduleMetric('이번주 MH',weekly.logged+'/'+weekly.target,'workLogs 합산 샘플'));setHtml('workerHomeRevisions',revisions.map(c=>{const last=(c.comments||[]).slice().reverse().find(cm=>cm.role==='admin'||cm.author);return '<div>'+workerCardSummaryHtml(c,false,'data-worker-home-card')+'<div class="mt-2 rounded-lg border border-st-critbd bg-st-critbg px-3 py-2 text-[12px] text-st-critfg">PM 코멘트: '+moduleEsc(last?.text||'수정 요청 코멘트를 확인하세요.')+'</div></div>';}).join('')||'<div class="lg:col-span-2 rounded-xl border border-dashed border-bd-default bg-bg-secondary p-5 text-[13px] text-tx-secondary">수정 필요 Module이 없습니다.</div>');setHtml('workerHomeInProgress',inProgress.map(c=>workerCardSummaryHtml(c,false,'data-worker-home-card')).join('')||'<div class="lg:col-span-2 rounded-xl border border-dashed border-bd-default bg-bg-secondary p-5 text-[13px] text-tx-secondary">진행 중 Module이 없습니다.</div>');setHtml('workerHomePending',pending.map(c=>'<button type="button" data-worker-home-card="'+moduleEsc(c.id)+'" class="w-full flex items-center justify-between gap-3 px-4 lg:px-5 py-3 text-left hover:bg-bg-secondary"><span class="text-[13px] font-semibold text-tx-primary">'+moduleEsc(c.spec)+' — '+moduleEsc(c.module)+'</span><span class="text-[12px] text-tx-tertiary whitespace-nowrap">'+moduleEsc(c.dueDate||'-')+'</span></button>').join('')||'<div class="px-4 lg:px-5 py-5 text-[13px] text-tx-secondary">대기 중인 Module이 없습니다.</div>');document.querySelectorAll('[data-worker-home-card]').forEach(btn=>btn.addEventListener('click',()=>{const id=btn.getAttribute('data-worker-home-card');location.hash='#worker-cards?card='+encodeURIComponent(id);if(typeof navigate==='function')navigate(location.hash);}));if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function workerDetailHtml(c){if(!c)return '<div class="h-full min-h-[420px] flex items-center justify-center rounded-xl border border-dashed border-bd-default bg-bg-secondary text-[13px] font-semibold text-tx-secondary">표시할 작업이 없습니다.</div>';const q=c.qcChecklist||[],qc=q.map((item,i)=>'<label class="flex items-center justify-between gap-3 py-2 text-[13px]"><span>'+moduleEsc(item.label)+'</span><input type="checkbox" data-worker-qc-index="'+i+'" '+(item.passed?'checked':'')+' class="w-4 h-4 rounded border-bd-default text-brand-primary"></label>').join('')||'<div class="py-2 text-[13px] text-tx-tertiary">등록된 QC 체크리스트가 없습니다.</div>';const logs=(c.workLogs||[]).map(log=>'<li class="py-2 text-[13px]"><div class="text-[11px] text-tx-tertiary">'+moduleEsc(displayDate(log.date))+'</div><div class="text-tx-secondary mt-0.5">'+moduleEsc(log.text||log.hours+'h 기록')+'</div></li>').join('')||'<li class="py-2 text-[13px] text-tx-tertiary">아직 작업 기록이 없습니다.</li>';const files=(c.attachments||[]).map(a=>'<a href="'+moduleEsc(a.url||'#')+'" class="flex items-center justify-between gap-3 py-2 text-[13px] hover:text-brand-primary"><span>📎 '+moduleEsc(a.name)+'</span><span class="text-[11px] text-tx-tertiary">'+moduleEsc(a.date||'-')+'</span></a>').join('')||'<div class="py-2 text-[13px] text-tx-tertiary">첨부 파일이 없습니다.</div>';const comments=(c.comments||[]).slice().sort((a,b)=>dateRank(a.date)-dateRank(b.date)).map(cm=>'<article class="py-3"><div class="flex items-center justify-between gap-3 text-[11px] text-tx-tertiary"><span>'+moduleEsc(cm.author||cm.role||'comment')+'</span><span>'+moduleEsc(displayDate(cm.date))+'</span></div><p class="text-[13px] text-tx-secondary mt-1 leading-relaxed">'+moduleEsc(cm.text)+'</p></article>').join('')||'<div class="py-3 text-[13px] text-tx-tertiary">코멘트가 없습니다.</div>';return '<div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">'+moduleEsc(c.specCode)+' · '+moduleEsc(c.gateRef)+'</p><h2 class="text-[20px] lg:text-[22px] font-semibold mt-1">'+moduleEsc(c.module)+'</h2><p class="text-[13px] text-tx-secondary mt-2">'+moduleEsc(c.dial)+' · 마감 '+moduleEsc(c.dueDate||'-')+' · MH '+moduleEsc(c.mhActual)+'/'+moduleEsc(c.mhEstimate)+'</p></div>'+statusBadgeHtml(c.status)+'</div><details class="mt-5 rounded-xl border border-bd-default bg-bg-secondary p-4" open><summary class="cursor-pointer text-[13px] font-semibold">Recipe 참조</summary><p class="text-[13px] text-tx-secondary mt-3 leading-relaxed">도구: Claude Code → Cursor │ 공정: 스키마→API→UI→테스트 │ <a href="#" class="text-brand-primary font-semibold">전체 보기</a></p></details><div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4"><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-2">QC 체크리스트</h3><div class="divide-y divide-bd-default">'+qc+'</div></section><section class="rounded-xl border border-bd-default p-4"><div class="flex items-center justify-between gap-3 mb-2"><h3 class="text-[13px] font-semibold">작업 기록</h3><button type="button" data-worker-action="log" class="text-[12px] font-semibold text-tx-secondary hover:text-tx-primary">+ 기록 추가</button></div><ul class="divide-y divide-bd-default">'+logs+'</ul></section><section class="rounded-xl border border-bd-default p-4"><div class="flex items-center justify-between gap-3 mb-2"><h3 class="text-[13px] font-semibold">산출물</h3><button type="button" data-worker-action="attach" class="text-[12px] font-semibold text-tx-secondary hover:text-tx-primary">+ 첨부</button></div><div class="divide-y divide-bd-default">'+files+'</div></section><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-1">코멘트 스레드</h3><div class="divide-y divide-bd-default">'+comments+'</div></section></div><div class="mt-5 flex flex-col sm:flex-row sm:justify-end gap-2"><button type="button" data-worker-action="log" class="h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="clock-plus" class="w-4 h-4"></i>작업 기록 추가</button><button type="button" data-worker-action="attach" class="h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="paperclip" class="w-4 h-4"></i>파일 첨부</button><button type="button" data-worker-action="review" class="h-10 px-4 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="send" class="w-4 h-4"></i>리뷰 요청</button></div>';}
function bindWorkerDetailActions(card){document.querySelectorAll('[data-worker-qc-index]').forEach(input=>input.addEventListener('change',()=>{const i=Number(input.getAttribute('data-worker-qc-index'));if(card.qcChecklist?.[i])card.qcChecklist[i].passed=input.checked;renderWorkerCards();renderWorkerHome();}));document.querySelectorAll('[data-worker-action="log"]').forEach(btn=>btn.addEventListener('click',()=>{const text=prompt('작업 기록을 입력하세요.');if(!text||!text.trim())return;card.workLogs=Array.isArray(card.workLogs)?card.workLogs:[];card.workLogs.push({date:nowDisplayText(),text:text.trim()});renderWorkerCards();window.ordoToast?.('작업 기록이 추가되었습니다','ok');}));document.querySelectorAll('[data-worker-action="attach"]').forEach(btn=>btn.addEventListener('click',()=>{const name=prompt('첨부할 파일명을 입력하세요.');if(!name||!name.trim())return;card.attachments=Array.isArray(card.attachments)?card.attachments:[];card.attachments.push({name:name.trim(),url:'#',size:'-',date:todayDateText()});renderWorkerCards();window.ordoToast?.('파일 첨부가 추가되었습니다','ok');}));document.querySelectorAll('[data-worker-action="review"]').forEach(btn=>btn.addEventListener('click',()=>{card.status='review';card.comments=Array.isArray(card.comments)?card.comments:[];card.comments.push({role:'worker',author:(ORDO_MODULE_PEOPLE[ORDO_CURRENT_WORKER]?.name||'작업자'),text:'리뷰 요청: PM 알림 전송',date:nowDisplayText()});renderWorkerCards();renderWorkerHome();window.ordoToast?.('PM에게 리뷰 요청 알림을 보냈습니다','ok');}));}
function renderWorkerCards(){const params=routeParams();if(_workerRouteKey!==location.hash){const f=params.get('filter');_workerCardFilter=f||'all';_workerSelectedCardId=params.get('card')||_workerSelectedCardId;_workerRouteKey=location.hash;}const all=sortByDueSoon(currentWorkerCards());const revisions=all.filter(c=>c.status==='revision');const list=workerFilterCards(all,_workerCardFilter);if(!_workerSelectedCardId||!all.some(c=>c.id===_workerSelectedCardId))_workerSelectedCardId=list[0]?.id||all[0]?.id||null;const active=list.find(c=>c.id===_workerSelectedCardId)||all.find(c=>c.id===_workerSelectedCardId)||list[0]||all[0];if(active)_workerSelectedCardId=active.id;const badge=document.getElementById('workerRevisionBadge');if(badge)badge.textContent=String(revisions.length);const count=document.getElementById('workerCardCount');if(count)count.textContent=list.length+'건';document.querySelectorAll('[data-worker-filter]').forEach(btn=>{const activeFilter=btn.getAttribute('data-worker-filter')===_workerCardFilter;btn.classList.toggle('bg-brand-primary',activeFilter);btn.classList.toggle('text-white',activeFilter);if(btn.getAttribute('data-worker-filter')!=='revision'){btn.classList.toggle('border',!activeFilter);btn.classList.toggle('border-bd-default',!activeFilter);btn.classList.toggle('bg-white',!activeFilter);btn.classList.toggle('text-tx-secondary',!activeFilter);}});setHtml('workerCardList',list.map(c=>'<div class="p-3">'+workerCardSummaryHtml(c,c.id===_workerSelectedCardId,'data-worker-card')+'</div>').join('')||'<div class="p-6 text-center text-[13px] text-tx-secondary">조건에 맞는 작업이 없습니다.</div>');setHtml('workerCardDetail',workerDetailHtml(active));document.querySelectorAll('[data-worker-filter]').forEach(btn=>btn.onclick=()=>{_workerCardFilter=btn.getAttribute('data-worker-filter')||'all';_workerRouteKey=location.hash;renderWorkerCards();});document.querySelectorAll('[data-worker-card]').forEach(btn=>btn.addEventListener('click',()=>{_workerSelectedCardId=btn.getAttribute('data-worker-card');renderWorkerCards();}));if(active)bindWorkerDetailActions(active);if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function renderWorkerCardsScreen(){renderWorkerCards();}

let _adminProjectView = 'board';
let _adminProjectSelectedId = 'proj-001';
let _adminProjectDetailTab = 'timeline';
let _adminTeamTab = 'partners';
function adminTodayText(){return '2026-06-08';}
function adminDateTime(v){if(!v)return 0;const s=String(v);const raw=/^\d{4}-\d{2}-\d{2}$/.test(s)?s+'T00:00:00+09:00':s;const t=Date.parse(raw);return Number.isFinite(t)?t:0;}
function adminHoursSince(v){const base=Date.parse(adminTodayText()+'T12:00:00+09:00'),t=adminDateTime(v);return t?Math.max(0,Math.floor((base-t)/3600000)):0;}
function adminMhActual(v){const n=Number(v);if(Number.isFinite(n))return n;const m=String(v||'').match(/\d+(?:\.\d+)?/);return m?Number(m[0]):0;}
function adminMhCap(v){const nums=String(v||'').match(/\d+(?:\.\d+)?/g);return nums?Number(nums[nums.length-1]):0;}
function adminBadge(label,tone){return '<span class="ordo-c-status-badge inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-semibold '+moduleToneClass(tone)+'"><span class="dot '+moduleDot(tone)+'"></span>'+moduleEsc(label)+'</span>';}
function adminProjectCards(projectId){return moduleCards().filter(function(c){return c.projectId===projectId;});}
function adminProjectProgress(project){const cards=adminProjectCards(project.id);if(cards.length){const approved=cards.filter(function(c){return c.status==='approved';}).length;return {approved:approved,total:cards.length,pct:safePct(approved,cards.length)};}const total=project.total||10,approved=project.approved||Math.round((project.progress||0)/10);return {approved:approved,total:total,pct:safePct(approved,total)};}
function adminRemainingDays(project){if(project.id==='proj-001'){const open=adminProjectCards(project.id).filter(function(c){return !['done','approved'].includes(c.status)&&c.dueDate;}).map(function(c){return moduleDays(c.dueDate);}).filter(function(v){return v!==null;}).sort(function(a,b){return a-b;});return open.length?open[0]:0;}return project.remainingDays;}
function adminProjects(){const live=adminProjectCards('proj-001');const prog=adminProjectProgress({id:'proj-001'});return [
{id:'proj-001',name:ORDO_CLIENT_PROJECT_META.name,client:'○○커머스',pm:ORDO_CLIENT_PROJECT_META.pm,stage:'execution',step:'Step 3: 제작',gate:'Design Lock',contractMh:ORDO_CLIENT_PROJECT_META.contractMh,status:'진행',tone:'pend',summary:'Client ModuleCard 기반 실시간 프로젝트',progress:prog.pct,total:live.length,approved:live.filter(function(c){return c.status==='approved';}).length,remainingDays:adminRemainingDays({id:'proj-001'})},
{id:'proj-002',name:'고객 포털 고도화',client:'테크컴퍼스',pm:'박준호 PM',stage:'proposal',step:'Step 1: 스코핑',gate:'Proposal Fit',contractMh:320,status:'검토',tone:'warn',summary:'IA 재정의와 디자인 벤더 투입 검토',progress:25,total:8,approved:2,remainingDays:12},
{id:'proj-003',name:'정산 자동화 MVP',client:'그린핀테크',pm:'정시윤 PM',stage:'contract',step:'Step 2: 계약',gate:'Contract Lock',contractMh:260,status:'계약',tone:'pend',summary:'정산 정책 범위 확정 대기',progress:40,total:10,approved:4,remainingDays:9},
{id:'proj-004',name:'물류 UAT 안정화',client:'블루로지',pm:'최유진 PM',stage:'qa',step:'Step 4: 납품검수',gate:'Release Gate',contractMh:180,status:'위험',tone:'crit',summary:'테스트 환경 안정화와 결함 재검증 필요',progress:82,total:11,approved:9,remainingDays:-2},
{id:'proj-005',name:'문서 아카이브 전환',client:'코어바이오',pm:'김민재 PM',stage:'closed',step:'Step 4: 납품',gate:'Closeout',contractMh:140,status:'완료',tone:'ok',summary:'인수인계와 읽기 전용 전환 완료',progress:100,total:6,approved:6,remainingDays:0}
];}
function adminProjectStatusLabel(p){const remain=adminRemainingDays(p);if(p.tone==='crit'||remain<0)return '위험';if(p.tone==='warn')return '주의';if(p.tone==='ok')return '완료';return '진행';}
function adminProjectSummaryRows(){return adminProjects().slice(0,3);}
function adminActionCard(title,count,sub,tone,icon,href){return '<a href="'+moduleEsc(href||'#admin-cards')+'" class="action-card group relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis transition shadow-subtle block ordo-c-action-card"><span class="bar-l '+moduleDot(tone)+'"></span><div class="flex items-center gap-2 mb-2">'+adminBadge(title,tone)+'<span class="text-[12px] text-tx-tertiary">즉시 조치</span></div><div class="flex items-end justify-between gap-3"><div><p class="text-[24px] font-semibold tabular">'+moduleEsc(count)+'<span class="text-[13px] text-tx-secondary font-medium ml-0.5">건</span></p><p class="text-[12px] text-tx-secondary mt-1 leading-relaxed">'+moduleEsc(sub)+'</p></div><i data-lucide="'+moduleEsc(icon||'chevron-right')+'" class="w-4 h-4 text-tx-tertiary group-hover:text-tx-primary"></i></div></a>';}
function renderAdminHome(){const cards=moduleCards(),todayMs=adminDateTime(adminTodayText());const open=function(c){return !['done','approved'].includes(c.status);};const overdue=cards.filter(function(c){return c.dueDate&&adminDateTime(c.dueDate)<todayMs&&open(c);});const reviewBacklog=cards.filter(function(c){return c.status==='review'&&adminHoursSince(c.reviewRequestedAt||c.startedAt||c.createdAt)>=48;});const review3d=cards.filter(function(c){return c.status==='review'&&adminHoursSince(c.reviewRequestedAt||c.startedAt||c.createdAt)>=72;});const mhRows=cards.map(function(c){const cap=adminMhCap(c.mhEstimate),actual=adminMhActual(c.mhActual);return {card:c,cap:cap,actual:actual,ratio:cap?actual/cap:0};});const mhActual=mhRows.reduce(function(s,r){return s+r.actual;},0);const mhCap=mhRows.reduce(function(s,r){return s+r.cap;},0);const overburn=mhRows.filter(function(r){return r.cap&&r.ratio>1.5;}).map(function(r){return r.card;});const byProject={};cards.forEach(function(c){if(!c.projectId)return;byProject[c.projectId]=byProject[c.projectId]||[];byProject[c.projectId].push(c);});const activeProjects=Object.keys(byProject).filter(function(id){return byProject[id].some(open);}).length;setHtml('adminHomeKpis',moduleMetric('마감 초과',overdue.length+'건','dueDate < 기준일 · 완료/승인 제외',overdue.length?'text-st-critfg':'')+moduleMetric('리뷰 적체',reviewBacklog.length+'건','review 상태 48h+ 경과',reviewBacklog.length?'text-st-warnfg':'')+moduleMetric('MH 소진율',safePct(mhActual,mhCap)+'%','Σ 실제 MH / Σ estimate 상한')+moduleMetric('진행 프로젝트',activeProjects+'건','ModuleCard가 남아 있는 프로젝트'));const today=document.getElementById('adminHomeToday');if(today)today.textContent=adminTodayText()+' 기준';const actions=[];if(overdue.length)actions.push(adminActionCard('마감 초과',overdue.length,overdue[0].spec+' · '+overdue[0].module+' 포함', 'crit','alarm-clock','#admin-cards'));if(overburn.length)actions.push(adminActionCard('MH 150% 초과',overburn.length,overburn[0].spec+' · '+overburn[0].module+' 포함', 'crit','gauge','#admin-cards'));if(review3d.length)actions.push(adminActionCard('리뷰 3일+ 적체',review3d.length,review3d[0].spec+' · '+review3d[0].module+' 리뷰 대기', 'warn','message-square-warning','#admin-cards'));setHtml('adminHomeActions',actions.slice(0,3).join('')||'<div class="lg:col-span-3 rounded-xl border border-dashed border-bd-default bg-bg-secondary p-6 text-[13px] font-semibold text-st-okfg">즉시 조치가 필요한 ModuleCard가 없습니다.</div>');setHtml('adminHomeProjectRows',adminProjectSummaryRows().map(function(p){const prog=adminProjectProgress(p),remain=adminRemainingDays(p),tone=remain<0?'crit':p.tone;return '<tr data-admin-home-project="'+moduleEsc(p.id)+'" class="hover:bg-bg-secondary cursor-pointer"><td class="px-4 py-3"><div class="font-semibold text-tx-primary">'+moduleEsc(p.name)+'</div><div class="text-[11px] text-tx-tertiary mt-0.5">'+moduleEsc(p.pm)+' · '+moduleEsc(p.client)+'</div></td><td class="px-4 py-3 text-tx-secondary">'+moduleEsc(p.step)+'</td><td class="px-4 py-3"><div class="flex items-center gap-2"><div class="progress-track ordo-c-progress-track flex-1" style="height:6px;"><div class="progress-fill" style="width:'+prog.pct+'%"></div></div><span class="text-[12px] tabular font-semibold w-10 text-right">'+prog.pct+'%</span></div></td><td class="px-4 py-3 text-right tabular font-semibold '+(remain<0?'text-st-critfg':'text-tx-primary')+'">'+(remain<0?'D+'+Math.abs(remain):'D-'+remain)+'</td><td class="px-4 py-3">'+adminBadge(adminProjectStatusLabel(p),tone)+'</td></tr>';}).join(''));document.querySelectorAll('[data-admin-home-project]').forEach(function(row){row.onclick=function(){location.hash='#admin-projects?projectId='+encodeURIComponent(row.getAttribute('data-admin-home-project'));if(typeof navigate==='function')navigate(location.hash);};});const people=Object.entries(ORDO_MODULE_PEOPLE).filter(function(x){return x[0]!=='unassigned';}).slice(0,3);setHtml('adminHomeResourceRows',people.map(function(entry){const id=entry[0],p=entry[1],mine=cards.filter(function(c){return c.assignedTo===id;}),progress=mine.filter(function(c){return ['in_progress','review','revision'].includes(c.status);}).length,pending=mine.filter(function(c){return c.status==='pending';}).length,weekly=mine.reduce(function(sum,c){return sum+(c.workLogs||[]).reduce(function(s,l){return s+adminMhActual(l.hours||l.text);},0);},0)||mine.reduce(function(sum,c){return sum+adminMhActual(c.mhActual);},0);return '<button type="button" data-admin-home-worker="'+moduleEsc(id)+'" class="w-full px-4 lg:px-5 py-4 text-left hover:bg-bg-secondary"><div class="flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><div class="w-9 h-9 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[12px] font-semibold shrink-0">'+moduleEsc(p.name.slice(0,1))+'</div><div class="min-w-0"><div class="text-[13px] font-semibold truncate">'+moduleEsc(p.name)+'</div><div class="text-[11px] text-tx-tertiary truncate">'+moduleEsc(p.role)+'</div></div></div><div class="grid grid-cols-3 gap-3 text-right text-[12px] shrink-0"><span><b class="tabular">'+progress+'</b><em class="block not-italic text-[10px] text-tx-tertiary">진행</em></span><span><b class="tabular">'+pending+'</b><em class="block not-italic text-[10px] text-tx-tertiary">대기</em></span><span><b class="tabular">'+weekly+'</b><em class="block not-italic text-[10px] text-tx-tertiary">MH</em></span></div></div></button>';}).join(''));document.querySelectorAll('[data-admin-home-worker]').forEach(function(btn){btn.onclick=function(){location.hash='#admin-team?worker='+encodeURIComponent(btn.getAttribute('data-admin-home-worker'));if(typeof navigate==='function')navigate(location.hash);};});if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function adminProjectCardHtml(p){const prog=adminProjectProgress(p),remain=adminRemainingDays(p),tone=remain<0?'crit':p.tone;return '<button type="button" data-admin-project-card="'+moduleEsc(p.id)+'" class="w-full text-left bg-white border '+(p.id===_adminProjectSelectedId?'border-brand-primary':'border-bd-default')+' rounded-xl p-4 shadow-subtle hover:border-bd-emphasis transition"><div class="flex items-start justify-between gap-3"><div class="min-w-0"><h3 class="text-[14px] font-semibold leading-snug truncate">'+moduleEsc(p.name)+'</h3><p class="text-[11px] text-tx-tertiary mt-1 truncate">'+moduleEsc(p.pm)+' · '+moduleEsc(p.client)+'</p></div>'+adminBadge(adminProjectStatusLabel(p),tone)+'</div><p class="text-[12px] text-tx-secondary mt-3 leading-relaxed">'+moduleEsc(p.summary)+'</p><div class="mt-4">'+progressTrackHtml('Module 진행률',prog.approved,prog.total,'approved / total 기준')+'</div><div class="mt-3 flex items-center justify-between text-[11px] text-tx-tertiary"><span>'+moduleEsc(p.step)+'</span><span class="tabular '+(remain<0?'text-st-critfg font-semibold':'')+'">'+(remain<0?'D+'+Math.abs(remain):'D-'+remain)+'</span></div></button>';}
function renderAdminProjects(){const projects=adminProjects();const requested=new URLSearchParams((location.hash.split('?')[1]||'')).get('projectId');if(requested&&projects.some(function(p){return p.id===requested;}))_adminProjectSelectedId=requested;document.querySelectorAll('[data-admin-project-view]').forEach(function(btn){const active=btn.getAttribute('data-admin-project-view')===_adminProjectView;btn.classList.toggle('bg-white',active);btn.classList.toggle('shadow-subtle',active);btn.classList.toggle('text-tx-secondary',!active);btn.onclick=function(){_adminProjectView=btn.getAttribute('data-admin-project-view');renderAdminProjects();};});document.getElementById('adminProjectBoardView')?.classList.toggle('hidden',_adminProjectView!=='board');document.getElementById('adminProjectTableView')?.classList.toggle('hidden',_adminProjectView!=='table');const columns=[['proposal','제안','pend'],['contract','계약','warn'],['execution','실행','pend'],['qa','검수','ok'],['closed','종료','default']];setHtml('adminProjectBoard',columns.map(function(col){const list=projects.filter(function(p){return p.stage===col[0];});return '<section class="bg-bg-tertiary/60 border border-bd-default rounded-xl p-3"><div class="flex items-center justify-between mb-3 px-1"><div class="flex items-center gap-2"><span class="w-2 h-2 rounded-full '+moduleDot(col[2])+'"></span><h2 class="text-[13px] font-semibold">'+moduleEsc(col[1])+'</h2><span class="text-[11px] text-tx-tertiary tabular">('+list.length+')</span></div></div><div class="space-y-2">'+(list.map(adminProjectCardHtml).join('')||'<div class="rounded-lg border border-dashed border-bd-default bg-white/60 p-4 text-[12px] text-tx-tertiary">해당 단계 프로젝트 없음</div>')+'</div></section>';}).join(''));setHtml('adminProjectTableBody',projects.map(function(p){const prog=adminProjectProgress(p),remain=adminRemainingDays(p),tone=remain<0?'crit':p.tone;return '<tr data-admin-project-row="'+moduleEsc(p.id)+'" class="hover:bg-bg-secondary cursor-pointer"><td class="px-4 py-3"><div class="font-semibold">'+moduleEsc(p.name)+'</div><div class="text-[11px] text-tx-tertiary mt-0.5">'+moduleEsc(p.client)+'</div></td><td class="px-4 py-3 text-tx-secondary">'+moduleEsc(p.pm)+'</td><td class="px-4 py-3 text-tx-secondary">'+moduleEsc(p.step)+'</td><td class="px-4 py-3"><div class="flex items-center gap-2"><div class="progress-track ordo-c-progress-track flex-1" style="height:6px;"><div class="progress-fill" style="width:'+prog.pct+'%"></div></div><span class="text-[12px] font-semibold tabular w-10 text-right">'+prog.pct+'%</span></div></td><td class="px-4 py-3 text-right tabular font-semibold '+(remain<0?'text-st-critfg':'')+'">'+(remain<0?'D+'+Math.abs(remain):'D-'+remain)+'</td><td class="px-4 py-3">'+adminBadge(adminProjectStatusLabel(p),tone)+'</td><td class="px-4 py-3 text-tx-secondary">'+moduleEsc(p.gate)+'</td><td class="px-4 py-3 text-right tabular">'+moduleEsc(p.contractMh)+'</td></tr>';}).join(''));document.querySelectorAll('[data-admin-project-card], [data-admin-project-row]').forEach(function(el){el.onclick=function(){_adminProjectSelectedId=el.getAttribute('data-admin-project-card')||el.getAttribute('data-admin-project-row');_adminProjectDetailTab='timeline';renderAdminProjects();document.getElementById('adminProjectDetail')?.scrollIntoView({block:'nearest'});};});renderAdminProjectDetail(projects.find(function(p){return p.id===_adminProjectSelectedId;})||projects[0]);if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function adminProjectTimelineHtml(p){if(p.id!=='proj-001')return '<div class="rounded-xl border border-dashed border-bd-default bg-bg-secondary p-6 text-[13px] text-tx-secondary">샘플 프로젝트입니다. 상세 ModuleCard는 proj-001 기준 화면에서 확인합니다.</div>';const cards=adminProjectCards(p.id).slice().sort(function(a,b){return (Number(a.step||0)-Number(b.step||0))||(dateRank(a.createdAt)-dateRank(b.createdAt));});const steps=[...new Set(cards.map(function(c){return c.step||3;}))];const design=cards.filter(function(c){return c.chain==='design';});const gatePassed=design.length&&design.every(function(c){return c.status==='approved';});return steps.map(function(step){const group=cards.filter(function(c){return (c.step||3)===step;});return '<section><div class="flex items-center gap-3 mb-3"><span class="text-[13px] font-semibold text-tx-primary whitespace-nowrap">Step '+moduleEsc(step)+': '+moduleEsc(ORDO_STEP_LABELS[step]||'제작')+'</span><span class="h-px bg-bd-default flex-1"></span></div><div class="grid grid-cols-1 lg:grid-cols-2 gap-3">'+group.map(moduleCard).join('')+'</div><div class="flex items-center gap-3 mt-5"><span class="h-px bg-bd-default flex-1"></span><span class="text-[12px] font-semibold text-tx-secondary whitespace-nowrap">Gate 2: Design Lock</span><span class="text-[12px] font-semibold '+(gatePassed?'text-st-okfg':'text-st-warnfg')+'">'+(gatePassed?'통과':'미통과')+'</span><span class="h-px bg-bd-default flex-1"></span></div></section>';}).join('');}
function adminScopedPlaceholder(title,body){return '<section data-role-scope="admin" class="rounded-xl border border-bd-default bg-white p-5 shadow-subtle"><h3 class="text-[15px] font-semibold">'+moduleEsc(title)+'</h3><p class="text-[13px] text-tx-secondary mt-2 leading-relaxed">'+moduleEsc(body)+'</p></section>';}
function renderAdminProjectDetail(p){if(!p)return;const tabs=[['timeline','타임라인'],['finance','재무'],['resource','투입'],['contract','계약']];const body=_adminProjectDetailTab==='timeline'?adminProjectTimelineHtml(p):_adminProjectDetailTab==='finance'?adminScopedPlaceholder('재무',p.name+'의 계약 MH, 소진 MH, 추가비 정산 위험을 확인하는 관리자 전용 영역입니다.'): _adminProjectDetailTab==='resource'?adminScopedPlaceholder('투입',p.name+'의 PM/Worker 배정, 가동률, 병목을 확인하는 관리자 전용 영역입니다.'):adminScopedPlaceholder('계약',p.name+'의 계약 범위, 변경 요청, Gate 조건을 확인하는 관리자 전용 영역입니다.');setHtml('adminProjectDetail','<article class="bg-white border border-bd-default rounded-xl shadow-subtle overflow-hidden"><div class="px-4 lg:px-5 py-4 border-b border-bd-default flex items-start justify-between gap-3 flex-wrap"><div><p class="text-[11px] text-tx-tertiary">'+moduleEsc(p.client)+' · '+moduleEsc(p.pm)+' · 계약 MH '+moduleEsc(p.contractMh)+'</p><h2 class="text-[20px] lg:text-[22px] font-semibold mt-1">'+moduleEsc(p.name)+'</h2></div>'+adminBadge(adminProjectStatusLabel(p),p.tone)+'</div><div class="px-4 lg:px-5 pt-4 flex items-center gap-1 border-b border-bd-default overflow-x-auto">'+tabs.map(function(t){const active=t[0]===_adminProjectDetailTab;return '<button type="button" data-admin-project-detail-tab="'+t[0]+'" class="h-9 px-3 text-[13px] font-semibold border-b-2 whitespace-nowrap '+(active?'border-brand-primary text-tx-primary':'border-transparent text-tx-tertiary hover:text-tx-primary')+'">'+t[1]+'</button>';}).join('')+'</div><div class="p-4 lg:p-5">'+body+'</div></article>');document.querySelectorAll('[data-admin-project-detail-tab]').forEach(function(btn){btn.onclick=function(){_adminProjectDetailTab=btn.getAttribute('data-admin-project-detail-tab');renderAdminProjectDetail(p);if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();};});}
function adminWorkerMappedId(worker){return ({'W-101':'worker-001','W-102':'worker-002','W-103':'worker-003'})[worker.id]||'';}
function renderAdminTeamHeatmap(){const tbody=document.getElementById('heatmapBody');if(!tbody||typeof WORKERS==='undefined')return;tbody.innerHTML=WORKERS.map(function(w,wi){const row=(typeof HEATMAP_DATA!=='undefined'&&HEATMAP_DATA[wi])||[[0,''],[0,''],[0,''],[0,''],[0,'']];const total=row.reduce(function(s,c){return s+c[0];},0);const mapped=adminWorkerMappedId(w),count=mapped?moduleCards().filter(function(c){return c.assignedTo===mapped;}).length:0;const totalColor=total>=46?'text-st-critfg':(total>=41?'text-st-warnfg':(total===0?'text-tx-tertiary':'text-tx-primary'));const cells=row.map(function(c,di){const v=typeof cellVisual==='function'?cellVisual(c[0]):{bg:'bg-bg-tertiary',border:'border-bd-default',text:'text-tx-tertiary',label:c[0]+'h'};const inlineStyle=v.custom?'style="'+v.custom+'"':'';return '<td class="px-2 py-2 text-center"><button class="heat-cell w-full h-12 rounded-md border text-[12px] font-semibold flex flex-col items-center justify-center transition hover:scale-[1.03] '+(v.bg||'')+' '+(v.border||'')+' '+(v.text||'')+'" '+inlineStyle+' data-worker="'+moduleEsc(w.name)+'" data-worker-initial="'+moduleEsc(w.initial)+'" data-day="'+di+'" data-hours="'+c[0]+'" data-project="'+moduleEsc(c[1]||'')+'"><span>'+moduleEsc(v.label)+'</span>'+(c[1]?'<span class="text-[9px] font-medium opacity-80 truncate w-full px-1">'+moduleEsc(c[1])+'</span>':'')+'</button></td>';}).join('');return '<tr class="hover:bg-bg-secondary"><td class="px-4 py-2 whitespace-nowrap sticky left-0 bg-white z-10 border-r border-bd-default"><div class="flex items-center gap-2.5"><div class="w-8 h-8 rounded-full bg-bg-tertiary border border-bd-default flex items-center justify-center text-[12px] font-semibold">'+moduleEsc(w.initial)+'</div><div><div class="text-[13px] font-semibold">'+moduleEsc(w.name)+'</div><div class="text-[10px] text-tx-tertiary">'+moduleEsc(w.role)+' · Module '+count+'건</div></div></div></td>'+cells+'<td class="px-4 py-2 text-right font-semibold tabular whitespace-nowrap '+totalColor+'">'+total+'h</td></tr>';}).join('');tbody.querySelectorAll('.heat-cell').forEach(function(btn){btn.addEventListener('click',function(){const days=['월 6/8','화 6/9','수 6/10','목 6/11','금 6/12'];const cur=parseInt(btn.dataset.hours,10)||0;const ids=['reassignWorkerName','reassignWorkerInitial','reassignSlot','reassignCurrent','reassignHoursLabel'];if(!ids.every(function(id){return document.getElementById(id);}))return;document.getElementById('reassignWorkerName').textContent=btn.dataset.worker;document.getElementById('reassignWorkerInitial').textContent=btn.dataset.workerInitial;document.getElementById('reassignSlot').textContent=days[parseInt(btn.dataset.day,10)]||'';document.getElementById('reassignCurrent').textContent=cur+'h';const range=document.getElementById('reassignHoursRange');if(range)range.value=cur;document.getElementById('reassignHoursLabel').textContent=cur+'h';document.getElementById('reassignWarn')?.classList.toggle('hidden',cur<10);document.getElementById('reassignModal')?.classList.remove('hidden');if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();});});}
function renderAdminTeam(){const partners=typeof PARTNER_DATA!=='undefined'?PARTNER_DATA:[];setHtml('adminTeamPartnerKpis',moduleMetric('활성','28','가동 가능 파트너')+moduleMetric('대기','3','초대/검증 대기','text-st-pendfg')+moduleMetric('이번 달','5','신규 온보딩'));const allCells=typeof HEATMAP_DATA!=='undefined'?HEATMAP_DATA.flat():[];const over=allCells.filter(function(c){return c[0]>=10;}).length,idle=allCells.filter(function(c){return c[0]===0;}).length;setHtml('adminTeamHeatmapKpis',moduleMetric('Worker','8명','월~금 히트맵')+moduleMetric('과배정',over+'칸','10h 이상','text-st-critfg')+moduleMetric('유휴',idle+'칸','0h 슬롯','text-tx-secondary')+moduleMetric('Module',moduleCards().filter(function(c){return c.assignedTo;}).length+'건','담당자 지정'));document.querySelectorAll('[data-admin-team-tab]').forEach(function(btn){const active=btn.getAttribute('data-admin-team-tab')===_adminTeamTab;btn.classList.toggle('bg-white',active);btn.classList.toggle('shadow-subtle',active);btn.classList.toggle('text-tx-secondary',!active);btn.onclick=function(){_adminTeamTab=btn.getAttribute('data-admin-team-tab');renderAdminTeam();};});document.querySelectorAll('[data-admin-team-panel]').forEach(function(panel){panel.classList.toggle('hidden',panel.getAttribute('data-admin-team-panel')!==_adminTeamTab);});if(typeof renderPartnerTable==='function')renderPartnerTable();renderAdminTeamHeatmap();if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
const SAMPLE_MODULES = [
  {spec:'Auth',specCode:'dev.auth',dial:'인증 방식',module:'이메일+비밀번호',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'32~40',qcChecklist:[{label:'회원가입 유효성',passed:false},{label:'JWT 발급/갱신',passed:false},{label:'비번 찾기',passed:false},{label:'이메일 인증',passed:false},{label:'에러 핸들링',passed:false}]},
  {spec:'Auth',specCode:'dev.auth',dial:'인증 방식',module:'소셜—Google',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'8~12',qcChecklist:[{label:'OAuth 플로우',passed:false},{label:'토큰 갱신',passed:false},{label:'에러 핸들링',passed:false}]},
  {spec:'Auth',specCode:'dev.auth',dial:'인증 방식',module:'소셜—Kakao',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'8~12',qcChecklist:[{label:'OAuth 플로우',passed:false},{label:'토큰 갱신',passed:false}]},
  {spec:'UI Design',specCode:'design.ui',dial:'비주얼 디자인',module:'커스텀 디자인',chain:'design',step:3,gateRef:'Design Lock',mhEstimate:'80~140',qcChecklist:[{label:'전 페이지 시안',passed:false},{label:'반응형',passed:false},{label:'토큰 적용',passed:false},{label:'접근성 대비',passed:false}]},
  {spec:'Frontend',specCode:'dev.frontend',dial:'렌더링 아키텍처',module:'SPA (React)',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'기반',qcChecklist:[]},
  {spec:'Frontend',specCode:'dev.frontend',dial:'페이지/화면',module:'대시보드',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'16~24',qcChecklist:[]},
  {spec:'Data Schema',specCode:'dev.data',dial:'데이터 모델',module:'관계형',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'기반',qcChecklist:[{label:'ERD',passed:false},{label:'마이그레이션',passed:false},{label:'시드 데이터',passed:false}]},
  {spec:'Search',specCode:'dev.search',dial:'검색 기능',module:'키워드 검색',chain:'dev',step:3,gateRef:'Build Complete',mhEstimate:'8~12',qcChecklist:[]},
  {spec:'Brand',specCode:'design.brand',dial:'브랜드 가이드북',module:'풀 가이드북',chain:'design',step:3,gateRef:'Design Lock',mhEstimate:'32~48',qcChecklist:[{label:'로고 가이드',passed:false},{label:'컬러 시스템',passed:false},{label:'타이포 규칙',passed:false}]},
  {spec:'Infra',specCode:'ops.infra',dial:'CI/CD',module:'GitHub Actions',chain:'ops',step:3,gateRef:'Build Complete',mhEstimate:'8~16',qcChecklist:[]}
];
let _adminCardFilter = 'all';
let _adminCardProjectFilter = 'all';
let _adminCardWorkerFilter = 'all';
let _adminCardChainFilter = 'all';
let _adminSelectedCardId = null;
function adminCardIsOpen(c){return !['done','approved'].includes(c.status);}
function adminCardIsOverdue(c){return c.dueDate&&adminDateTime(c.dueDate)<adminDateTime(adminTodayText())&&adminCardIsOpen(c);}
function adminCardStatusFilters(cards){return [
  {id:'all',label:'전체',count:cards.length,tone:'default'},
  {id:'review',label:'리뷰요청',count:cards.filter(function(c){return c.status==='review';}).length,tone:'warn'},
  {id:'overdue',label:'마감초과',count:cards.filter(adminCardIsOverdue).length,tone:'crit'},
  {id:'in_progress',label:'진행중',count:cards.filter(function(c){return c.status==='in_progress';}).length,tone:'pend'},
  {id:'pending',label:'대기',count:cards.filter(function(c){return c.status==='pending';}).length,tone:'default'},
  {id:'done',label:'완료',count:cards.filter(function(c){return ['done','approved'].includes(c.status);}).length,tone:'ok'}
];}
function adminFilterCards(cards){return adminSortCards(cards.filter(function(c){if(_adminCardFilter==='review'&&c.status!=='review')return false;if(_adminCardFilter==='overdue'&&!adminCardIsOverdue(c))return false;if(_adminCardFilter==='in_progress'&&c.status!=='in_progress')return false;if(_adminCardFilter==='pending'&&c.status!=='pending')return false;if(_adminCardFilter==='done'&&!['done','approved'].includes(c.status))return false;if(_adminCardProjectFilter!=='all'&&c.projectId!==_adminCardProjectFilter)return false;if(_adminCardWorkerFilter==='unassigned'&&c.assignedTo)return false;if(_adminCardWorkerFilter!=='all'&&_adminCardWorkerFilter!=='unassigned'&&c.assignedTo!==_adminCardWorkerFilter)return false;if(_adminCardChainFilter!=='all'&&c.chain!==_adminCardChainFilter)return false;return true;}));}
function adminSortCards(cards){return cards.slice().sort(function(a,b){return (adminDateTime(a.dueDate||'2999-12-31')-adminDateTime(b.dueDate||'2999-12-31'))||(dateRank(b.createdAt)-dateRank(a.createdAt));});}
function adminFilterPillHtml(item){const active=item.id===_adminCardFilter,tone=item.tone==='crit'?'crit':(item.tone==='warn'?'warn':(item.tone==='ok'?'ok':'default'));const activeCls=active?'bg-brand-primary text-white border-brand-primary':(tone==='crit'?'bg-st-critbg text-st-critfg border-st-critbd':tone==='warn'?'bg-st-warnbg text-st-warnfg border-st-warnbd':tone==='ok'?'bg-st-okbg text-st-okfg border-st-okbd':'bg-white text-tx-secondary border-bd-default');return '<button type="button" data-admin-card-filter="'+item.id+'" class="h-8 px-3 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 '+activeCls+'">'+moduleEsc(item.label)+'<span class="tabular">'+item.count+'</span></button>';}
function adminSelectOptionsHtml(type,cards){if(type==='project'){const ids=[...new Set(cards.map(function(c){return c.projectId;}).filter(Boolean))];return '<option value="all">프로젝트: 전체</option>'+ids.map(function(id){const p=adminProjects().find(function(x){return x.id===id;});return '<option value="'+moduleEsc(id)+'">'+moduleEsc(p?p.name:id)+'</option>';}).join('');}if(type==='worker'){const people=Object.entries(ORDO_MODULE_PEOPLE).filter(function(x){return x[0]!=='unassigned';});return '<option value="all">Worker: 전체</option><option value="unassigned">미배정</option>'+people.map(function(entry){return '<option value="'+moduleEsc(entry[0])+'">'+moduleEsc(entry[1].name)+'</option>';}).join('');}return '<option value="all">Chain: 전체</option>'+['design','dev','ops'].map(function(chain){return '<option value="'+chain+'">'+moduleEsc(ORDO_CHAIN_LABELS[chain]||chain)+'</option>';}).join('');}
function adminCardListItemHtml(c,selected){const t=adminCardIsOverdue(c)?'crit':moduleTone(c),p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned,q=c.qcChecklist||[],pass=q.filter(function(x){return x.passed;}).length,d=moduleDays(c.dueDate),due=d==null?'D-?':(d<0?'D+'+Math.abs(d):'D-'+d);return '<button type="button" data-admin-card-id="'+moduleEsc(c.id)+'" class="w-full text-left ordo-c-module-card action-card group relative border '+(selected?'border-brand-primary bg-bg-secondary':'border-bd-default bg-white')+' rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50"><span class="bar-l '+moduleDot(t)+'"></span><div class="flex items-center gap-2 mb-1 flex-wrap">'+statusBadgeHtml(c.status,t)+'<span class="text-[12px] text-tx-tertiary truncate">'+moduleEsc(c.spec)+' · '+moduleEsc(c.gateRef||'-')+'</span></div><h3 class="text-[14px] text-tx-primary font-semibold leading-snug">'+moduleEsc(c.module)+'</h3><div class="flex items-center justify-between gap-2 mt-2 text-[12px] text-tx-secondary"><span class="truncate">'+moduleEsc(p.name)+' · MH '+moduleEsc(c.mhActual)+'/'+moduleEsc(c.mhEstimate)+' · '+moduleEsc(due)+'</span><span class="text-tx-tertiary whitespace-nowrap">QC '+pass+'/'+q.length+' · 📎'+((c.attachments||[]).length)+' · 💬'+((c.comments||[]).length)+'</span></div></button>';}
function adminCardDetailHtml(c){if(!c)return '<div class="h-full min-h-[520px] flex items-center justify-center rounded-xl border border-dashed border-bd-default bg-bg-secondary text-[13px] font-semibold text-tx-secondary">표시할 ModuleCard가 없습니다.</div>';const p=ORDO_MODULE_PEOPLE[c.assignedTo||'unassigned']||ORDO_MODULE_PEOPLE.unassigned;const qc=(c.qcChecklist||[]).map(function(item){return '<li class="flex items-center justify-between gap-3 py-2 text-[13px]"><span>'+moduleEsc(item.label)+'</span><span class="text-[11px] font-semibold '+(item.passed?'text-st-okfg':'text-st-critfg')+'">'+(item.passed?'체크':'미체크')+'</span></li>';}).join('')||'<li class="py-2 text-[13px] text-tx-tertiary">등록된 QC 체크리스트가 없습니다.</li>';const logs=(c.workLogs||[]).map(function(log){return '<li class="py-2 text-[13px]"><div class="text-[11px] text-tx-tertiary">'+moduleEsc(displayDate(log.date))+'</div><div class="text-tx-secondary mt-0.5">'+moduleEsc(log.text||((log.hours||0)+'h 기록'))+'</div></li>';}).join('')||'<li class="py-2 text-[13px] text-tx-tertiary">작업 기록이 없습니다.</li>';const files=(c.attachments||[]).map(function(a){return '<a href="'+moduleEsc(a.url||'#')+'" class="flex items-center justify-between gap-3 py-2 text-[13px] hover:text-brand-primary"><span>📎 '+moduleEsc(a.name)+'</span><span class="text-[11px] text-tx-tertiary">'+moduleEsc(a.date||'-')+'</span></a>';}).join('')||'<div class="py-2 text-[13px] text-tx-tertiary">첨부 산출물이 없습니다.</div>';const comments=(c.comments||[]).slice().sort(function(a,b){return dateRank(a.date)-dateRank(b.date);}).map(function(cm){return '<article class="py-3"><div class="flex items-center justify-between gap-3 text-[11px] text-tx-tertiary"><span>'+moduleEsc(cm.author||cm.role||'comment')+'</span><span>'+moduleEsc(displayDate(cm.date))+'</span></div><p class="text-[13px] text-tx-secondary mt-1 leading-relaxed">'+moduleEsc(cm.text)+'</p></article>';}).join('')||'<div class="py-3 text-[13px] text-tx-tertiary">코멘트가 없습니다.</div>';return '<div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">'+moduleEsc(c.specCode||'-')+' · '+moduleEsc(c.gateRef||'-')+'</p><h2 class="text-[20px] lg:text-[22px] font-semibold mt-1">'+moduleEsc(c.module)+'</h2><p class="text-[13px] text-tx-secondary mt-2">'+moduleEsc(c.dial||'-')+' · 마감 '+moduleEsc(c.dueDate||'-')+' · MH '+moduleEsc(c.mhActual)+'/'+moduleEsc(c.mhEstimate)+'</p></div>'+statusBadgeHtml(c.status,adminCardIsOverdue(c)?'crit':null)+'</div><dl class="grid grid-cols-2 lg:grid-cols-3 gap-3 mt-5"><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">담당 Worker</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(p.name)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">PM</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(ORDO_CLIENT_PROJECT_META.pm)+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">Chain</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(ORDO_CHAIN_LABELS[c.chain]||c.chain||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">Step</dt><dd class="text-[13px] font-semibold mt-1">Step '+moduleEsc(c.step||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">마감</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.dueDate||'-')+'</dd></div><div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">Gate</dt><dd class="text-[13px] font-semibold mt-1">'+moduleEsc(c.gateRef||'-')+'</dd></div></dl><details class="mt-5 rounded-xl border border-bd-default bg-bg-secondary p-4" open><summary class="cursor-pointer text-[13px] font-semibold">Recipe</summary><p class="text-[13px] text-tx-secondary mt-3 leading-relaxed">도구: Claude Code → Cursor │ 공정: 스키마→API→UI→테스트 │ <a href="#" class="text-brand-primary font-semibold">전체 보기</a></p></details><div class="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4"><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-2">QC 체크리스트</h3><ul class="divide-y divide-bd-default">'+qc+'</ul></section><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-2">작업 기록</h3><ul class="divide-y divide-bd-default">'+logs+'</ul></section><section class="rounded-xl border border-bd-default p-4"><h3 class="text-[13px] font-semibold mb-2">산출물</h3><div class="divide-y divide-bd-default">'+files+'</div></section><section class="rounded-xl border border-bd-default p-4"><div class="flex items-center justify-between gap-3 mb-1"><h3 class="text-[13px] font-semibold">코멘트</h3><button type="button" data-admin-card-action="comment" class="text-[12px] font-semibold text-tx-secondary hover:text-tx-primary">+ 코멘트</button></div><div class="divide-y divide-bd-default">'+comments+'</div></section></div><div class="mt-5 flex flex-wrap justify-end gap-2"><button type="button" data-admin-card-action="reassign" class="h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center gap-1.5"><i data-lucide="user-cog" class="w-4 h-4"></i>Worker 재할당</button><button type="button" data-admin-card-action="due" class="h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center gap-1.5"><i data-lucide="calendar-clock" class="w-4 h-4"></i>마감 변경</button><button type="button" data-admin-card-action="done" class="h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center gap-1.5"><i data-lucide="check-circle-2" class="w-4 h-4"></i>완료 처리</button><button type="button" data-admin-card-action="revision" class="h-10 px-4 rounded-lg border border-st-warnbd bg-st-warnbg text-st-warnfg hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center gap-1.5"><i data-lucide="rotate-ccw" class="w-4 h-4"></i>수정 요청</button><button type="button" data-admin-card-action="client" class="h-10 px-4 rounded-lg bg-brand-primary text-white hover:bg-brand-hover text-[13px] font-semibold inline-flex items-center gap-1.5"><i data-lucide="send" class="w-4 h-4"></i>Client 전달</button></div>';}
function adminGateReadyGroup(){const cards=moduleCards(),selected=cards.find(function(c){return c.id===_adminSelectedCardId;});const groups={};cards.forEach(function(c){if(!c.projectId||!c.gateRef)return;const key=c.projectId+'|'+c.gateRef;groups[key]=groups[key]||[];groups[key].push(c);});const keys=Object.keys(groups);const preferred=selected?[selected.projectId+'|'+selected.gateRef]:[];return preferred.concat(keys).filter(Boolean).map(function(key){const list=groups[key]||[],parts=key.split('|'),projectId=parts[0],gateRef=parts.slice(1).join('|');return {key:key,projectId:projectId,gateRef:gateRef,cards:list,approved:list.filter(function(c){return c.status==='approved';}).length,total:list.length};}).find(function(g){return g.total>0&&g.approved===g.total&&!adminIsGatePassed(g.projectId,g.gateRef);})||null;}
function adminIsGatePassed(projectId,gateRef){const p=(window.ORDO_PROJECTS||[]).find(function(x){return x.id===projectId;});return !!(p&&p.gates&&p.gates[gateRef]&&p.gates[gateRef].status==='passed');}
function renderAdminGateBanner(){const g=adminGateReadyGroup();if(!g){setHtml('adminGateBanner','');return;}setHtml('adminGateBanner','<article class="rounded-xl border border-st-okbd bg-st-okbg p-4 shadow-subtle flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"><div class="flex items-start gap-3"><div class="w-9 h-9 rounded-full bg-st-okfg text-white flex items-center justify-center shrink-0"><i data-lucide="check" class="w-4 h-4"></i></div><div><h2 class="text-[15px] font-semibold text-st-okfg">'+moduleEsc(g.gateRef)+' 통과 가능</h2><p class="text-[12px] text-tx-secondary mt-1">연결 카드 '+g.approved+'/'+g.total+' approved</p></div></div><button type="button" data-admin-gate-pass="'+moduleEsc(g.key)+'" class="h-10 px-4 rounded-lg bg-brand-primary text-white hover:bg-brand-hover text-[13px] font-semibold inline-flex items-center justify-center gap-1.5"><i data-lucide="milestone" class="w-4 h-4"></i>Gate 통과 처리</button></article>');document.querySelector('[data-admin-gate-pass]')?.addEventListener('click',function(){if(!confirm(g.gateRef+' Gate를 통과 처리할까요?'))return;let project=(window.ORDO_PROJECTS||[]).find(function(p){return p.id===g.projectId;});if(!project){project={id:g.projectId,gates:{}};window.ORDO_PROJECTS.push(project);}project.gates=project.gates||{};project.gates[g.gateRef]={status:'passed',passedAt:nowDisplayText(),approved:g.approved,total:g.total};window.ORDO_TIMELINE_EVENTS=window.ORDO_TIMELINE_EVENTS||[];window.ORDO_TIMELINE_EVENTS.push({eventType:'gate.passed',time:nowDisplayText(),occurredAt:new Date().toISOString(),actor:'이매니저 PM',visibility:'public',milestoneId:'m3',target:'gate-'+g.gateRef.toLowerCase().replace(/\s+/g,'-'),title:'Gate 통과',summary:g.gateRef+' Gate가 PM에 의해 통과 처리되었습니다.',tone:'ok'});renderAdminCards();renderAdminProjects();window.ordoToast?.('Gate 통과 처리되었습니다','ok');});if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function adminAfterCardMutation(message,tone){renderAdminCards();if(typeof renderAdminHome==='function')renderAdminHome();if(typeof renderAdminProjects==='function')renderAdminProjects();if(typeof renderDashboard==='function')renderDashboard();if(typeof renderProject==='function')renderProject();if(typeof renderApprovalsScreen==='function')renderApprovalsScreen();if(typeof renderWorkerHome==='function')renderWorkerHome();if(typeof renderWorkerCards==='function')renderWorkerCards();if(message)window.ordoToast?.(message,tone||'ok');}
function bindAdminCardActions(card){document.querySelectorAll('[data-admin-card-action]').forEach(function(btn){btn.onclick=function(){const action=btn.getAttribute('data-admin-card-action');if(action==='comment'){const text=prompt('PM 코멘트를 입력하세요.');if(!text||!text.trim())return;card.comments=Array.isArray(card.comments)?card.comments:[];card.comments.push({role:'admin',author:ORDO_CLIENT_PROJECT_META.pm,text:text.trim(),date:nowDisplayText()});adminAfterCardMutation('코멘트가 추가되었습니다','ok');}if(action==='reassign'){const people=Object.entries(ORDO_MODULE_PEOPLE).filter(function(x){return x[0]!=='unassigned';});const input=prompt('Worker ID를 입력하세요: '+people.map(function(x){return x[0]+'('+x[1].name+')';}).join(', ')+' / unassigned');if(!input)return;const value=input.trim();let workerId=value==='unassigned'?null:value;if(workerId&&!ORDO_MODULE_PEOPLE[workerId]){const found=people.find(function(x){return x[1].name===value;});workerId=found?found[0]:null;}if(value!=='unassigned'&&!workerId){alert('일치하는 Worker가 없습니다.');return;}card.assignedTo=workerId;card.assignedBy='admin-001';adminAfterCardMutation('Worker 배정이 변경되었습니다','ok');}if(action==='due'){const next=prompt('새 마감일을 YYYY-MM-DD 형식으로 입력하세요.',card.dueDate||adminTodayText());if(!next)return;if(!/^\d{4}-\d{2}-\d{2}$/.test(next.trim())){alert('YYYY-MM-DD 형식으로 입력하세요.');return;}card.dueDate=next.trim();adminAfterCardMutation('마감일이 변경되었습니다','ok');}if(action==='done'){card.status='done';card.completedAt=adminTodayText();adminAfterCardMutation('완료 처리되었습니다. Client 승인 필요 카드로 전환되었습니다.','ok');}if(action==='revision'){const text=prompt('수정 요청 코멘트를 입력하세요.');if(!text||!text.trim())return;card.status='revision';card.comments=Array.isArray(card.comments)?card.comments:[];card.comments.push({role:'admin',author:ORDO_CLIENT_PROJECT_META.pm,text:text.trim(),date:nowDisplayText()});adminAfterCardMutation('수정 요청으로 전환되었습니다','warn');}if(action==='client'){card.status='done';card.completedAt=adminTodayText();card.comments=Array.isArray(card.comments)?card.comments:[];card.comments.push({role:'admin',author:ORDO_CLIENT_PROJECT_META.pm,text:'Client 전달: 승인 검토 요청',date:nowDisplayText()});window.ORDO_NOTIFICATIONS=window.ORDO_NOTIFICATIONS||{};window.ORDO_NOTIFICATIONS.client=window.ORDO_NOTIFICATIONS.client||[];window.ORDO_NOTIFICATIONS.client.unshift({icon:'file-check-2',title:card.module+' 승인 요청',sub:card.spec+' · 방금 전',category:'approval_request',tone:'pend',unread:true});adminAfterCardMutation('Client에게 전달되었습니다','ok');}};});}
function renderAdminCards(){const cards=moduleCards();const params=routeParams();const routeCard=params.get('card');if(routeCard&&cards.some(function(c){return c.id===routeCard;}))_adminSelectedCardId=routeCard;const filtered=adminFilterCards(cards);if(!_adminSelectedCardId||!filtered.some(function(c){return c.id===_adminSelectedCardId;}))_adminSelectedCardId=(filtered[0]||cards[0]||{}).id||null;let active=filtered.find(function(c){return c.id===_adminSelectedCardId;})||cards.find(function(c){return c.id===_adminSelectedCardId;})||filtered[0]||cards[0]||null;if(active)_adminSelectedCardId=active.id;setHtml('adminCardFilterPills',adminCardStatusFilters(cards).map(adminFilterPillHtml).join(''));const projectSel=document.getElementById('adminCardProjectFilter'),workerSel=document.getElementById('adminCardWorkerFilter'),chainSel=document.getElementById('adminCardChainFilter');if(projectSel){projectSel.innerHTML=adminSelectOptionsHtml('project',cards);projectSel.value=[...projectSel.options].some(function(o){return o.value===_adminCardProjectFilter;})?_adminCardProjectFilter:'all';}if(workerSel){workerSel.innerHTML=adminSelectOptionsHtml('worker',cards);workerSel.value=[...workerSel.options].some(function(o){return o.value===_adminCardWorkerFilter;})?_adminCardWorkerFilter:'all';}if(chainSel){chainSel.innerHTML=adminSelectOptionsHtml('chain',cards);chainSel.value=[...chainSel.options].some(function(o){return o.value===_adminCardChainFilter;})?_adminCardChainFilter:'all';}const count=document.getElementById('adminCardListCount');if(count)count.textContent=filtered.length+'건';setHtml('adminCardList',filtered.map(function(c){return '<div class="p-3">'+adminCardListItemHtml(c,c.id===_adminSelectedCardId)+'</div>';}).join('')||'<div class="p-6 text-center text-[13px] text-tx-secondary">조건에 맞는 ModuleCard가 없습니다.</div>');setHtml('adminCardDetail',adminCardDetailHtml(active));renderAdminGateBanner();document.querySelectorAll('[data-admin-card-filter]').forEach(function(btn){btn.onclick=function(){_adminCardFilter=btn.getAttribute('data-admin-card-filter')||'all';_adminSelectedCardId=null;renderAdminCards();};});projectSel&&(projectSel.onchange=function(){_adminCardProjectFilter=projectSel.value||'all';_adminSelectedCardId=null;renderAdminCards();});workerSel&&(workerSel.onchange=function(){_adminCardWorkerFilter=workerSel.value||'all';_adminSelectedCardId=null;renderAdminCards();});chainSel&&(chainSel.onchange=function(){_adminCardChainFilter=chainSel.value||'all';_adminSelectedCardId=null;renderAdminCards();});document.querySelectorAll('[data-admin-card-id]').forEach(function(btn){btn.onclick=function(){_adminSelectedCardId=btn.getAttribute('data-admin-card-id');renderAdminCards();};});document.getElementById('adminBulkCreateOpen')&&(document.getElementById('adminBulkCreateOpen').onclick=openAdminBulkCreate);if(active)bindAdminCardActions(active);if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function renderAdminBulkCreate(){setHtml('adminBulkModuleList',SAMPLE_MODULES.map(function(m,i){return '<label class="flex items-center gap-3 px-4 py-3 hover:bg-bg-secondary"><input type="checkbox" data-admin-bulk-module="'+i+'" checked class="w-4 h-4 rounded border-bd-default text-brand-primary"><span class="min-w-0 flex-1"><span class="block text-[13px] font-semibold text-tx-primary truncate">'+moduleEsc(m.spec)+' · '+moduleEsc(m.module)+'</span><span class="block text-[11px] text-tx-tertiary">'+moduleEsc(m.dial)+' · '+moduleEsc(ORDO_CHAIN_LABELS[m.chain]||m.chain)+' · '+moduleEsc(m.gateRef)+'</span></span><span class="text-[12px] text-tx-secondary whitespace-nowrap">MH: '+moduleEsc(m.mhEstimate)+'</span></label>';}).join(''));const worker=document.getElementById('adminBulkWorker');if(worker)worker.innerHTML='<option value="">Worker 선택 안 함</option>'+Object.entries(ORDO_MODULE_PEOPLE).filter(function(x){return x[0]!=='unassigned';}).map(function(entry){return '<option value="'+moduleEsc(entry[0])+'">'+moduleEsc(entry[1].name)+'</option>';}).join('');document.querySelectorAll('[data-admin-bulk-module]').forEach(function(input){input.onchange=updateAdminBulkCount;});document.getElementById('adminBulkToggleAll')&&(document.getElementById('adminBulkToggleAll').onclick=function(){const boxes=[...document.querySelectorAll('[data-admin-bulk-module]')];const shouldCheck=boxes.some(function(box){return !box.checked;});boxes.forEach(function(box){box.checked=shouldCheck;});updateAdminBulkCount();});document.getElementById('adminBulkCreateSubmit')&&(document.getElementById('adminBulkCreateSubmit').onclick=submitAdminBulkCreate);updateAdminBulkCount();if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
function updateAdminBulkCount(){const n=document.querySelectorAll('[data-admin-bulk-module]:checked').length;const btn=document.getElementById('adminBulkCreateSubmit');if(btn)btn.textContent='일괄 생성 ('+n+'건)';}
function openAdminBulkCreate(){renderAdminBulkCreate();const sheet=document.getElementById('adminBulkCreateSheet');if(sheet){sheet.classList.remove('hidden');sheet.setAttribute('aria-hidden','false');}document.querySelectorAll('[data-close-admin-bulk]').forEach(function(btn){btn.onclick=closeAdminBulkCreate;});}
function closeAdminBulkCreate(){const sheet=document.getElementById('adminBulkCreateSheet');if(sheet){sheet.classList.add('hidden');sheet.setAttribute('aria-hidden','true');}}
function adminNextModuleCardId(){let n=moduleCards().length+1,id='mc-'+String(n).padStart(3,'0');while(moduleCards().some(function(c){return c.id===id;})){n++;id='mc-'+String(n).padStart(3,'0');}return id;}
function submitAdminBulkCreate(){const selected=[...document.querySelectorAll('[data-admin-bulk-module]:checked')].map(function(input){return SAMPLE_MODULES[Number(input.getAttribute('data-admin-bulk-module'))];}).filter(Boolean);if(!selected.length){alert('생성할 Module을 선택하세요.');return;}const projectId=document.getElementById('adminBulkProject')?.value||'proj-001',worker=document.getElementById('adminBulkWorker')?.value||null,due=document.getElementById('adminBulkDueDate')?.value||'';selected.forEach(function(m){moduleCards().push({id:adminNextModuleCardId(),projectId:projectId,spec:m.spec,specCode:m.specCode,dial:m.dial,module:m.module,chain:m.chain,step:m.step,gateRef:m.gateRef,status:'pending',assignedTo:worker||null,assignedBy:'admin-001',mhEstimate:m.mhEstimate,mhActual:0,createdAt:adminTodayText(),dueDate:due,attachments:[],comments:[],workLogs:[],qcChecklist:(m.qcChecklist||[]).map(function(q){return {label:q.label,passed:!!q.passed};})});});closeAdminBulkCreate();_adminSelectedCardId=moduleCards()[moduleCards().length-1]?.id||_adminSelectedCardId;adminAfterCardMutation(selected.length+'건의 ModuleCard가 생성되었습니다','ok');}
function renderAdminCardsScreen(){renderAdminCards();}
function renderAdminTeamScreen(){renderAdminTeam();}
function renderModuleRouteScreens(id){if(!moduleCards().length)return;if(!id||id==='dashboard')renderDashboard();if(!id||id==='project')renderProject();if(!id||id==='approvals')renderApprovalsScreen();if(!id||id==='worker-home')renderWorkerHome();if(!id||id==='worker-cards')renderWorkerCardsScreen();if(!id||id==='admin-home')renderAdminHome();if(!id||id==='admin-projects')renderAdminProjects();if(!id||id==='admin-cards')renderAdminCardsScreen();if(!id||id==='admin-team')renderAdminTeam();if(!id||id==='admin-audit')renderAuditTimeline();if(window.refreshIcons)window.refreshIcons();else if(window.lucide)window.lucide.createIcons();}
window.ORDO_CLIENT_RENDER_READY = true;
renderModuleRouteScreens((location.hash||'').replace('#','').split('?')[0]);

window.formatSLA = formatSLA;

// 간단 토스트
function ordoToast(msg, tone){
  const el = document.createElement('div');
  const bg = tone==='crit'?'#EF4444':(tone==='ok'?'#10B981':'#1F2937');
  el.style.cssText = `position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:${bg};color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;z-index:140;box-shadow:0 10px 25px rgba(0,0,0,0.2);max-width:90vw;`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=>{ el.style.transition='opacity .3s'; el.style.opacity='0'; setTimeout(()=>el.remove(),300); }, 2600);
}
window.ordoToast = ordoToast;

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
  [v3.0 — Dashboard Hub IA] ORDO_QA.run() — 통합 회귀 검증
  ================================================================ */
window.ORDO_ROOM_QA = {
  run(){
    if (typeof renderRound2Rooms === 'function') {
      try { renderRound2Rooms(); } catch(e) {}
    }
    const results = [];
    const push = (pass, label, detail) => results.push({ pass, label, detail: detail || '' });
    const textOf = (root) => root ? (root.textContent || '') : '';
    const controlText = Array.from(document.querySelectorAll('a, button, [aria-label]')).map(el => {
      return ((el.textContent || '') + ' ' + (el.getAttribute('aria-label') || '')).trim();
    }).join(' ');

    push(Array.isArray(ORDO_ROOM_LINKS) && ORDO_ROOM_LINKS.some(r => r.id === 'report-room'), 'ORDO_ROOM_LINKS에 report-room 포함', JSON.stringify(ORDO_ROOM_LINKS || []));
    const legacyReportLabel = '리포트' + ' 룸';
    push(!controlText.includes(legacyReportLabel), '공식 메뉴/스위처에 legacy report label 없음', controlText.includes(legacyReportLabel) ? 'legacy report label 잔존' : 'OK');
    const crossHtml = typeof crossLinks === 'function' ? crossLinks([{href:'#project', icon:'folder-kanban', label:'프로젝트'}]) : '';
    push(crossHtml.includes('관련 페이지'), 'crossLinks 제목은 관련 페이지', crossHtml.includes('관련 페이지') ? 'OK' : '제목 불일치');
    push(!(document.body.textContent || '').includes('연결된 ' + '룸'), '사용자 노출 주요 화면에 legacy linked-room 없음', 'DOM text 기준');
    push(ORDO_PRIORITY_META?.P3?.tone === 'pend', 'P3 priority tone은 pend', ORDO_PRIORITY_META?.P3?.tone || 'missing');
    push(ORDO_PRIORITY_META?.P4?.tone === 'rej', 'P4 priority tone은 rej', ORDO_PRIORITY_META?.P4?.tone || 'missing');
    push(resolveRouteAlias('report-room', '') === null, 'report-room 역방향 alias 없음', resolveRouteAlias('report-room', '') || 'OK');
    push(resolveRouteAlias('reports', 'selectedProject=abc') === '#approvals?selectedProject=abc' && resolveRouteAlias('changes', '') === '#approvals', 'legacy reports/changes alias가 report-room으로 정규화됨', resolveRouteAlias('reports', 'selectedProject=abc') || 'missing');
    push(resolveRouteAlias('project-timeline-feed', '') === '#approvals' && resolveRouteAlias('project-timeline-feed', 'projectId=abc') === '#approvals?projectId=abc' && resolveRouteAlias('project-timeline-feed', 'selectedProject=abc') === '#approvals?projectId=abc', 'legacy timeline alias가 #approvals으로 정규화됨', resolveRouteAlias('project-timeline-feed', 'selectedProject=abc') || 'missing');

    const pmRoot = document.getElementById('screen-pm-room');
    const pmText = textOf(pmRoot);
    const pmControlTexts = Array.from(pmRoot?.querySelectorAll('[data-room-pm-card] button, [data-room-pm-card] a') || []).map(el => (el.textContent || '').trim());
    const pmOld = ['최근'+' 처리','연락'+' 이력','최근'+' 기록'].filter(label => pmText.includes(label));
    if (pmControlTexts.includes('연락')) pmOld.push('연락');
    push(pmOld.length === 0, 'PM 카드에 구버전 문구/버튼 없음', pmOld.length ? pmOld.join(', ') : 'OK');
    const pmAriaOk = Array.from(pmRoot?.querySelectorAll('[data-room-pm-card]') || []).every(card => /담당 PM 상세 보기/.test(card.getAttribute('aria-label') || ''));
    push(pmAriaOk, 'PM 카드 aria-label이 상세 보기로 명확함', pmAriaOk ? 'OK' : 'aria-label 확인 필요');

    const sugRoot = document.getElementById('screen-work-suggestion-room');
    const sugText = textOf(sugRoot);
    const sugHoldButtons = Array.from(sugRoot?.querySelectorAll('article button') || []).filter(btn => (btn.textContent || '').trim() === '보류');
    push(!sugText.includes('PM에게'+' 검토 요청') && sugHoldButtons.length === 0, '업무 제안 카드에 구버전 CTA 없음', sugHoldButtons.length ? `보류 버튼 ${sugHoldButtons.length}개` : 'OK');
    const sugCtaMaxTwo = Array.from(sugRoot?.querySelectorAll('article') || []).every(card => card.querySelectorAll('button, a').length <= 2);
    push(sugCtaMaxTwo, '업무 제안 카드 CTA 최대 2개', sugCtaMaxTwo ? 'OK' : 'CTA 개수 초과');

    const supportScope = [document.getElementById('screen-support'), document.getElementById('inquiryModal')].map(textOf).join(' ');
    const legacyContactBrand = new RegExp(('카'+'카오') + '|'+('KA'+'KAO')+'|'+('카'+'카오톡'));
    push(!legacyContactBrand.test(supportScope), '공식 채널 문의 영역에 외부 브랜드명 없음', legacyContactBrand.test(supportScope) ? '외부 브랜드명 잔존' : 'OK');
    const legacyReportHrefHits = Array.from(document.querySelectorAll('a')).filter(a => {
      const href = a.getAttribute('href') || '';
      return href.startsWith('#'+'reports') || href.startsWith('#'+'changes');
    });
    push(legacyReportHrefHits.length === 0, 'legacy reports/changes 공식 href 없음', legacyReportHrefHits.length ? `${legacyReportHrefHits.length}개` : 'OK');
    const legacyTimelineLinks = Array.from(document.querySelectorAll('a[href^="#project-timeline-feed"], button[data-goto="project-timeline-feed"]'));
    push(legacyTimelineLinks.length === 0, 'project-timeline-feed 공식 메뉴/CTA 노출 없음', legacyTimelineLinks.length ? `${legacyTimelineLinks.length}개` : 'OK');

    try { console.table(results.map(r => ({PASS: r.pass?'✔':'✘', 항목: r.label, 상세: r.detail}))); } catch(e) {}
    return results;
  }
};

window.ORDO_QA = {
  run(){
    const results = [];
    const push = (pass, label, detail) => results.push({pass, label, detail: detail || ''});

    // (a) data-allowed-roles 누락 체크
    const expected = {
      // admin 전용
      'admin-home':'admin','admin-intake-queue':'admin','admin-projects':'admin','admin-project-detail':'admin',
      'admin-partners':'admin','admin-assignments':'admin','admin-approvals':'admin','admin-audit':'admin',
      // client 전용
      'dashboard':'client','project-room':'client','action-room':'client','report-room':'client','pm-room':'client','work-suggestion-room':'client','activity-room':'client',
      'project-detail':'client','project-timeline-feed':'client','pm-event-compose':'admin',
      'reports':'client','changes':'client','documents':'client',
      // worker 전용
      'worker-home':'worker','worker-tasks':'worker','worker-task-detail':'worker','worker-submissions':'worker',
      'worker-project':'worker','worker-documents':'worker',
      // 공유
      'profile':/admin.*client.*worker|worker.*client.*admin|.*worker.*|.*admin.*/
    };
    const missing = [];
    Object.keys(expected).forEach(id => {
      const el = document.getElementById('screen-' + id);
      if (!el) { missing.push(id + '(none)'); return; }
      const v = el.getAttribute('data-allowed-roles');
      if (!v) { missing.push(id+'(empty)'); return; }
      const exp = expected[id];
      if (exp instanceof RegExp) { if (!exp.test(v)) missing.push(id+'(mismatch)'); }
      else { if (!v.split(/\s+/).includes(exp)) missing.push(id+'(mismatch)'); }
    });
    push(missing.length === 0, '(a) 모든 screen에 data-allowed-roles 부여', missing.length?`누락/불일치: ${missing.join(', ')}`:'OK');

    // (b) 작업자 화면에 "승인" "반려" 버튼 0개
    const workerScreens = ['screen-worker-home','screen-worker-tasks','screen-worker-task-detail','screen-worker-submissions','screen-worker-project','screen-worker-documents'];
    let forbCnt = 0; const forbList = [];
    workerScreens.forEach(sid => {
      const root = document.getElementById(sid); if (!root) return;
      root.querySelectorAll('button, a').forEach(el => {
        const t = (el.textContent || '').trim();
        if (/^(승인|반려)$/.test(t) || /\s승인\b|\s반려\b/.test(t)) { forbCnt++; forbList.push(`${sid}:${t}`); }
      });
    });
    push(forbCnt === 0, '(b) 작업자 화면에 승인/반려 버튼 0개', forbCnt?`발견: ${forbList.join(', ')}`:'OK');

    // (c) 클라이언트에서 관리자 전용 탭 숨김
    const wasRole = window.ORDO_ROLE;
    // body 클래스 직접 체크(현재 role)
    const adminTabs = document.querySelectorAll('#screen-project-detail [data-role-scope="admin"]');
    // CSS 규칙이 제대로 적용되는지: role-client일 때 offsetParent === null
    document.body.classList.remove('role-admin','role-worker');
    document.body.classList.add('role-client');
    let hiddenAll = true; const shown = [];
    adminTabs.forEach(t => {
      const cs = window.getComputedStyle(t);
      if (cs.display !== 'none') { hiddenAll = false; shown.push(t.textContent.trim()); }
    });
    // 원복
    document.body.classList.remove('role-client');
    document.body.classList.add('role-' + wasRole);
    push(hiddenAll && adminTabs.length >= 3, '(c) 클라이언트에서 재무/투입/계약 탭 숨김', adminTabs.length<3?`admin-only 탭 ${adminTabs.length}개(필요 3+)`:(hiddenAll?'OK':`표시됨: ${shown.join(', ')}`));

    // (d) 관리자 승인 감독: 최종 승인/반려 없음, 보완/전달/에스컬 3버튼
    const apRoot = document.getElementById('screen-admin-approvals');
    let hasApRej = false, hasBounce = false, hasForward = false, hasEsc = false;
    apRoot?.querySelectorAll('button').forEach(el => {
      const t = (el.textContent || '').trim();
      if (/^승인$|^반려$/.test(t)) hasApRej = true;
      if (/보완 요청/.test(t)) hasBounce = true;
      if (/클라이언트로 전달/.test(t)) hasForward = true;
      if (/에스컬/.test(t)) hasEsc = true;
    });
    const apActionBar = document.querySelector('#screen-admin-approvals .ordo-c-action-bar');
    const apBtnCount = apActionBar ? apActionBar.querySelectorAll('button').length : 0;
    const dPass = !hasApRej && hasBounce && hasForward && hasEsc && apBtnCount === 3;
    push(dPass, '(d) 관리자 승인감독: 보완/전달/에스컬 3버튼', hasApRej ? '승인/반려 버튼 발견' : `보완:${hasBounce} 전달:${hasForward} 에스컬:${hasEsc} 버튼수:${apBtnCount}`);

    // (e) 3역할 홈의 Action Card 3개 이상
    const homes = {admin:'screen-admin-home', client:'screen-dashboard', worker:'screen-worker-home'};
    const eList = [];
    Object.keys(homes).forEach(r => {
      const root = document.getElementById(homes[r]); if (!root) { eList.push(r+':none'); return; }
      const cnt = root.querySelectorAll('.ordo-c-action-card, .action-card').length;
      if (cnt < 3) eList.push(`${r}:${cnt}`);
    });
    push(eList.length === 0, '(e) 각 홈 Action Card 3개 이상', eList.length?`부족: ${eList.join(', ')}`:'OK');

    // (f) 각 홈 KPI 4장이 역할별 내용이 다름
    const kpiTexts = {};
    Object.keys(homes).forEach(r => {
      const root = document.getElementById(homes[r]); if (!root) return;
      const cards = root.querySelectorAll('.ordo-c-kpi-card, [class*="border-bd-default rounded-xl p-5 shadow-subtle"]');
      const labels = [];
      cards.forEach(c => {
        const lbl = c.querySelector('.text-\\[12px\\].text-tx-secondary, .font-medium');
        if (lbl) labels.push(lbl.textContent.trim());
      });
      kpiTexts[r] = labels.slice(0,4).join('|');
    });
    const roles = Object.keys(kpiTexts);
    let unique = true;
    for (let i=0;i<roles.length;i++) for (let j=i+1;j<roles.length;j++) {
      if (kpiTexts[roles[i]] && kpiTexts[roles[i]] === kpiTexts[roles[j]]) unique = false;
    }
    push(unique, '(f) 3역할 홈 KPI 내용 차별화', unique?'OK':'동일 KPI 세트 감지');

    // (g) 크로스-롤 전역 변수
    const okG = Array.isArray(window.ORDO_INTAKES) && Array.isArray(window.ORDO_PROJECTS) && Array.isArray(window.ORDO_SUBMISSIONS);
    push(okG, '(g) 크로스-롤 전역(ORDO_INTAKES/PROJECTS/SUBMISSIONS)', okG?'OK':'일부 미선언');

    // (h) 공통 컴포넌트 7종 실사용 체크
    const compClasses = ['ordo-c-action-card','ordo-c-kpi-card','ordo-c-status-badge','ordo-c-filter-tab','ordo-c-list-detail','ordo-c-timeline','ordo-c-progress-track'];
    const missing2 = compClasses.filter(c => document.querySelectorAll('.'+c).length === 0);
    push(missing2.length === 0, '(h) 공통 컴포넌트 7종 실사용', missing2.length?`미사용: ${missing2.join(', ')}`:'OK');

    // [v2.1.0 — T8 신규 4종]
    // (i) placeholder-screen 0개 (모두 실구현)
    const phCount = document.querySelectorAll('.placeholder-screen').length;
    push(phCount === 0, '(i) placeholder 화면 0개 (전수 실구현)', phCount?`잔여 placeholder: ${phCount}개`:'OK');

    // (j) auth-off 일 때 #devNav / #devNavReopen 숨김 (CSS 격리)
    const dev = document.getElementById('devNav');
    const devRe = document.getElementById('devNavReopen');
    // 일시적으로 auth-off 시뮬레이션
    const wasAuthOff = document.body.classList.contains('auth-off');
    document.body.classList.add('auth-off');
    const devHiddenInAuthOff = !dev || window.getComputedStyle(dev).display === 'none';
    const devReHiddenInAuthOff = !devRe || window.getComputedStyle(devRe).display === 'none';
    if (!wasAuthOff) document.body.classList.remove('auth-off');
    push(devHiddenInAuthOff && devReHiddenInAuthOff, '(j) auth-off에서 DEV 네비 격리', (devHiddenInAuthOff && devReHiddenInAuthOff)?'OK':'DEV 잔존');

    // (k) 탑바 Primary CTA 텍스트가 역할별로 일치
    const wasRole2 = window.ORDO_ROLE;
    const ctaExpect = { admin:/파트너 초대/, client:/승인 검토/, worker:/질문 등록/ };
    const ctaMis = [];
    ['admin','client','worker'].forEach(r => {
      try {
        // applyRoleUI는 ORDO_ROLE 세터에서 자동 호출
        window.ORDO_ROLE = r;
        const txt = (document.getElementById('topbarPrimaryCta')?.textContent || '').trim();
        if (!ctaExpect[r].test(txt)) ctaMis.push(`${r}:"${txt}"`);
      } catch(e){ ctaMis.push(`${r}:err`); }
    });
    window.ORDO_ROLE = wasRole2;
    push(ctaMis.length === 0, '(k) 탑바 Primary CTA 역할별 일치', ctaMis.length?`불일치: ${ctaMis.join(' / ')}`:'OK');

    // (l) 모바일 탭바 링크가 MTAB_MENU 와 일치
    const wasRole3 = window.ORDO_ROLE;
    const tabMis = [];
    ['admin','client','worker'].forEach(r => {
      try {
        window.ORDO_ROLE = r;
        const hrefs = Array.from(document.querySelectorAll('#mtab a.mtab-link')).map(a => a.getAttribute('href'));
        const expected = (MTAB_MENU[r]||[]).map(it => '#' + it.to);
        if (hrefs.length !== expected.length || hrefs.some((h,i) => h !== expected[i])) {
          tabMis.push(`${r}: [${hrefs.join(',')}] ≠ [${expected.join(',')}]`);
        }
      } catch(e){ tabMis.push(`${r}:err`); }
    });
    window.ORDO_ROLE = wasRole3;
    push(tabMis.length === 0, '(l) 모바일 탭바 링크 = MTAB_MENU', tabMis.length?tabMis.join(' | '):'OK');

    try { window.ORDO_ROLE = 'client'; } catch(e) {}
    const staleClientReportBadge = Array.from(document.querySelectorAll('#mtab a[href="#approvals"] .absolute')).map(el => (el.textContent || '').trim()).filter(Boolean);
    try { window.ORDO_ROLE = wasRole3; } catch(e) {}
    push(staleClientReportBadge.length === 0, '(l-1) mobile report-room stale badge 제거', staleClientReportBadge.join(', ') || 'OK');

    // [Round 2 Navigation Context] parent active + actual location context
    const sideParentOk = typeof SIDE_MATCH_PARENT === 'object' &&
      SIDE_MATCH_PARENT['action-room'] === 'dashboard' &&
      SIDE_MATCH_PARENT['pm-room'] === 'dashboard' &&
      SIDE_MATCH_PARENT['work-suggestion-room'] === 'dashboard' &&
      SIDE_MATCH_PARENT['activity-room'] === 'dashboard';
    push(sideParentOk, '(l-2) SIDE_MATCH_PARENT room parent map', sideParentOk ? 'OK' : JSON.stringify(typeof SIDE_MATCH_PARENT === 'object' ? SIDE_MATCH_PARENT : null));

    const roleBeforeNavQa = window.ORDO_ROLE;
    try { window.ORDO_ROLE = 'client'; } catch(e) {}
    const navChecks = [];
    const checkShellActive = (route, expectedMatch) => {
      try { navigate('#' + route); } catch(e) {}
      const sideActive = document.querySelector('#sideMenu .side-link.active')?.getAttribute('data-match') || '';
      const drawerActive = document.querySelector('#drawerMenu .drawer-link.active')?.getAttribute('data-match') || '';
      const tabActive = document.querySelector('#mtab .mtab-link.active')?.getAttribute('data-tab-bar') || '';
      if (sideActive !== expectedMatch || drawerActive !== expectedMatch || tabActive !== expectedMatch) {
        navChecks.push(`${route}:side=${sideActive},drawer=${drawerActive},tab=${tabActive},expected=${expectedMatch}`);
      }
    };
    ['action-room','pm-room','work-suggestion-room','activity-room'].forEach(route => checkShellActive(route, 'dashboard'));
    checkShellActive('report-room', 'report-room');
    checkShellActive('project-room', 'project-room');
    push(navChecks.length === 0, '(l-3) sidebar/drawer/mobile parent active matching', navChecks.join(' | ') || 'OK');

    try { navigate('#approvals'); } catch(e) {}
    const actionCrumbText = ((document.getElementById('breadcrumbTail')?.textContent || '') + ' ' + (document.getElementById('mTitle')?.textContent || '')).trim();
    const actionCrumbOk = actionCrumbText.includes('홈') && actionCrumbText.includes('조치 대기중');
    push(actionCrumbOk, '(l-4) action-room breadcrumb actual context', actionCrumbText || 'breadcrumb 없음');

    try { navigate('#approvals'); } catch(e) {}
    const activityCrumbText = ((document.getElementById('breadcrumbTail')?.textContent || '') + ' ' + (document.getElementById('mTitle')?.textContent || '')).trim();
    const activityCrumbOk = activityCrumbText.includes('홈') && activityCrumbText.includes('최근 활동');
    push(activityCrumbOk, '(l-5) activity-room breadcrumb actual context', activityCrumbText || 'breadcrumb 없음');

    const reportsFallbackOk = getReportsChangesFallbackHash('reports', 'selectedProject=prj-ercerp') === '#approvals?selectedProject=prj-ercerp' &&
      resolveRouteAlias('reports', 'selectedProject=prj-ercerp') === '#approvals?selectedProject=prj-ercerp';
    const changesFallbackOk = getReportsChangesFallbackHash('changes', 'projectId=x') === '#approvals?projectId=x' &&
      resolveRouteAlias('changes', 'projectId=x') === '#approvals?projectId=x';
    push(reportsFallbackOk, '(l-6) reports fallback redirect preserves query', reportsFallbackOk ? 'OK' : resolveRouteAlias('reports', 'selectedProject=prj-ercerp'));
    push(changesFallbackOk, '(l-7) changes fallback redirect preserves query', changesFallbackOk ? 'OK' : resolveRouteAlias('changes', 'projectId=x'));

    try { navigate('#dashboard'); } catch(e) {}
    try { window.ORDO_ROLE = roleBeforeNavQa; } catch(e) {}

    // [v2.5.0 신규]
    // (m) client 타임라인 공개 이벤트 4건
    try {
      if (typeof window._applyClientTimelineFilter === 'function') window._applyClientTimelineFilter('all');
      else if (typeof window._renderClientTimeline === 'function') window._renderClientTimeline();
    } catch(e){}
    const mCnt = document.querySelectorAll('#clientTimelineMount [data-tl-event]').length;
    push(mCnt === 4, '(m) clientTimeline 공개 이벤트 4건', `found ${mCnt}`);

    // (n) 내부 리스크 문구는 데이터 소스에 존재 + client/admin 화면 구조 분리 확인
    const nIdx = document.body.innerHTML.indexOf('레거시 DB 정합성 리스크');
    const nClientCnt = document.querySelectorAll('#screen-project-timeline-feed [data-tl-event]').length;
    const nAdminExists = !!document.getElementById('screen-admin-timeline-view');
    const nPass = nIdx > 0 && nClientCnt === 4 && nAdminExists;
    push(nPass, '(n) 타임라인 데이터 소스/화면 분리 정합성', `idx:${nIdx} clientEvents:${nClientCnt} adminView:${nAdminExists}`);

    // (o) admin-approvals ActionBar 3버튼
    const oBar = document.querySelector('#screen-admin-approvals .ordo-c-action-bar');
    const oBtnCnt = oBar ? oBar.querySelectorAll('button').length : 0;
    push(oBtnCnt === 3, '(o) admin-approvals ActionBar 3버튼', `found ${oBtnCnt}`);

    // (p) SCREENS에서 intake/partner-waitlist 제거
    const pPass = Array.isArray(SCREENS) && !SCREENS.includes('intake') && !SCREENS.includes('partner-waitlist');
    push(pPass, '(p) SCREENS 배열 고아 라우트 제거', pPass ? 'OK' : `SCREENS=${JSON.stringify(SCREENS)}`);

    // (q) dev_mode 정책 확인: 기본값은 off, QA 실행 중에는 dev UI가 on일 수 있으므로 키/클래스 정합성을 검증한다.
    const qVal = localStorage.getItem('dev_mode');
    const qClassOk = document.body.classList.contains('dev-mode-on') === (qVal === 'on');
    push((qVal === 'off' || qVal === 'on') && qClassOk, '(q) dev_mode 정책 키/클래스 정합성', `dev_mode=${qVal} classOk=${qClassOk}`);

    // (r) dashboardUrgentCards 렌더 수 3건
    try { if (typeof renderDashboardUrgentCards === 'function') renderDashboardUrgentCards(); } catch(e){}
    const rMount = document.querySelector('#dashboardUrgentCards');
    const rCnt = rMount ? rMount.children.length : 0;
    push(rCnt === 3, '(r) dashboardUrgentCards 3건', `found ${rCnt}`);

    // (s) dashboardSuggestions 최소 1건
    try { if (typeof renderDashboardSuggestions === 'function') renderDashboardSuggestions(); } catch(e){}
    const sMount = document.querySelector('#dashboardSuggestions');
    const sCnt = sMount ? sMount.children.length : 0;
    push(sCnt >= 1, '(s) dashboardSuggestions 1건 이상', `found ${sCnt}`);

    // [v2.6.1 auth-screen 신규]
    // (t) auth 화면 다크 배경 적용 확인
    const authRoot = document.getElementById('screen-auth');
    const authBg = authRoot ? window.getComputedStyle(authRoot).backgroundColor : '';
    push(!!authRoot && /rgb\(7, 9, 18\)|rgba?\(/.test(authBg), '(t) auth 화면 다크 배경 적용', authBg || 'screen-auth 없음');

    // (u) auth 소셜 로그인 버튼 2종 (Google, Naver) 확인
    const socialProviders = Array.from(document.querySelectorAll('#screen-auth [data-social-login]')).map(b => b.getAttribute('data-social-login')).sort();
    push(socialProviders.length === 2 && socialProviders.join(',') === 'google,naver', '(u) auth 소셜 로그인 Google/Naver 2종', socialProviders.join(',') || '없음');

    // (v) auth 회원가입 탭/폼 DOM 부재 확인
    const signupDomMissing = !document.getElementById('authSignupForm') && !document.getElementById('authTabSignup');
    push(signupDomMissing, '(v) auth 회원가입 탭/폼 DOM 부재', signupDomMissing ? 'OK' : '회원가입 DOM 잔존');

    // (w) auth-forgot 4스텝 전환 정상 동작
    const authViewIds = ['login','forgot','forgot-sent','reset','reset-done'];
    const authViewsExist = authViewIds.every(v => document.querySelector('#screen-auth [data-auth-view="' + v + '"]'));
    let authSwitchOk = authViewsExist && typeof window.switchAuthView === 'function';
    const beforeAuthView = window.authCurrentView || 'login';
    try {
      if (authSwitchOk) {
        window.switchAuthView('forgot');
        window.switchAuthView('forgot-sent', { email: 'qa@ordo.systems' });
        window.switchAuthView('reset');
        window.switchAuthView('reset-done');
        window.switchAuthView(beforeAuthView);
      }
    } catch(e) { authSwitchOk = false; }
    push(authSwitchOk, '(w) auth-forgot 4스텝 전환 정상 동작', authSwitchOk ? 'OK' : '전환 실패 또는 DOM 누락');

    // (x) auth 비밀번호 유효성 체크 동작
    const resetPwEl = document.getElementById('resetPw');
    const resetPwConfirmEl = document.getElementById('resetPwConfirm');
    let resetValidOk = false;
    if (resetPwEl && resetPwConfirmEl && typeof window.updateAuthResetValidation === 'function') {
      resetPwEl.value = 'ordo1234';
      resetPwConfirmEl.value = 'ordo1234';
      resetValidOk = window.updateAuthResetValidation() &&
        document.getElementById('resetRuleLength')?.classList.contains('auth-rule-ok') &&
        document.getElementById('resetRuleCombo')?.classList.contains('auth-rule-ok');
    }
    push(resetValidOk, '(x) auth 비밀번호 유효성 체크 동작', resetValidOk ? 'OK' : '체크 실패');

    // [Round 1] 사용자 표시명/라우팅/우선순위 회귀 체크
    const roomLinksOk = Array.isArray(ORDO_ROOM_LINKS) &&
      ORDO_ROOM_LINKS.length === 6 &&
      ['project-room','action-room','report-room','pm-room','work-suggestion-room','activity-room'].every(id => ORDO_ROOM_LINKS.some(r => r.id === id));
    push(roomLinksOk, '(y) ORDO_ROOM_LINKS 공식 채널 6개', roomLinksOk ? 'OK' : JSON.stringify(ORDO_ROOM_LINKS));

    const roomSuffix = ' 룸';
    const forbiddenRoomLabels = ['프로젝트','대기 조치','담당 PM','업무 제안','운영 타임라인'].map(label => label + roomSuffix);
    const bodyText = document.body.textContent || '';
    const roomLabelHits = forbiddenRoomLabels.filter(label => bodyText.includes(label));
    push(roomLabelHits.length === 0, '(z) 사용자 노출 룸 명칭 제거', roomLabelHits.length ? roomLabelHits.join(', ') : 'OK');

    const legacyReportHash = '#' + 'reports';
    const legacyChangeHash = '#' + 'changes';
    const officialReportHrefHits = Array.from(document.querySelectorAll('a')).filter(a => {
      const href = a.getAttribute('href') || '';
      return href.startsWith(legacyReportHash) || href.startsWith(legacyChangeHash);
    }).map(a => a.outerHTML.slice(0, 120));
    push(officialReportHrefHits.length === 0, '(aa) legacy reports/changes href 제거', officialReportHrefHits.length ? officialReportHrefHits.join(' | ') : 'OK');

    push(ORDO_PRIORITY_META?.P3?.tone === 'pend', '(ab) P3 priority tone = pend', ORDO_PRIORITY_META?.P3?.tone || 'missing');
    push(ORDO_PRIORITY_META?.P4?.tone === 'rej', '(ac) P4 priority tone = rej', ORDO_PRIORITY_META?.P4?.tone || 'missing');

    const crossHtml = typeof crossLinks === 'function' ? crossLinks([{href:'#project',icon:'folder-kanban',label:'프로젝트'}]) : '';
    push(crossHtml.includes('관련 페이지') && !crossHtml.includes('연결된 ' + '룸'), '(ad) crossLinks 제목 관련 페이지', crossHtml.includes('관련 페이지') ? 'OK' : '제목 불일치');

    // [Round 2] 대시보드/PM/업무 제안/공식 채널 회귀 체크
    const visibleText = document.body.textContent || '';
    const legacyContactBrand = new RegExp(('카' + '카오') + '|'+('KA' + 'KAO'));
    push(!legacyContactBrand.test(visibleText), '(ae) 외부 브랜드 사용자 노출 문자열 제거', legacyContactBrand.test(visibleText) ? '외부 브랜드명 잔존' : 'OK');

    const oldPmLabels = ['연락'+' 이력','최근'+' 처리','최근 응답'+' 보기','PM에게'+' 검토 요청'];
    const oldPmHits = oldPmLabels.filter(label => visibleText.includes(label));
    const pmLegacyProjectBtn = Array.from(document.querySelectorAll('#screen-pm-room button, #screen-pm-room a')).some(el => (el.textContent || '').trim() === '프로젝트'+' 보기');
    if (pmLegacyProjectBtn) oldPmHits.push('프로젝트'+' 보기');
    push(oldPmHits.length === 0, '(af) PM/업무 제안 구버전 라벨 제거', oldPmHits.length ? oldPmHits.join(', ') : 'OK');

    const pmCardCount = document.querySelectorAll('[data-room-pm-card][data-pm-id]').length;
    const expectedPmCount = Array.isArray(ORDO_ROOM_DATA?.pms) ? ORDO_ROOM_DATA.pms.length : 0;
    push(pmCardCount === expectedPmCount && pmCardCount > 0, '(ag) PM 카드 전체 클릭 대상 구성', `cards:${pmCardCount} expected:${expectedPmCount}`);

    const suggestionCards = Array.from(document.querySelectorAll('#screen-work-suggestion-room article'));
    const suggestionCtasOk = suggestionCards.length > 0 && suggestionCards.every(card => {
      const ctas = Array.from(card.querySelectorAll('button, a')).filter(el => {
        const text = (el.textContent || '').trim();
        return text === '담당자 연결' || text === '관련 프로젝트 보기' || text === '보류';
      });
      return ctas.length <= 2 && !ctas.some(el => (el.textContent || '').trim() === '보류');
    });
    push(suggestionCtasOk, '(ah) 업무 제안 카드 CTA 최대 2개 / 보류 버튼 제거', suggestionCtasOk ? 'OK' : `cards:${suggestionCards.length}`);

    // [Round 2 Dashboard Hub IA] 네비/alias/KPI 회귀 체크
    const dashboardSubtitle = (document.querySelector('#screen-dashboard header p.text-tx-tertiary')?.textContent || '').trim();
    const expectedDashboardSubtitle = '요약 홈에서 흐름을 파악하고, 각 항목의 페이지로 이동하세요.';
    push(dashboardSubtitle === expectedDashboardSubtitle, '(ai) 대시보드 안내 문구 정확도', dashboardSubtitle || '문구 없음');

    try { if (typeof computeDashboardKpi === 'function') computeDashboardKpi(); } catch(e){}
    try { if (typeof syncDashboardKpiFromSummary === 'function') syncDashboardKpiFromSummary(); } catch(e){}
    try { if (typeof syncDashboardProjectCards === 'function') syncDashboardProjectCards(); } catch(e){}
    try { if (typeof renderDashboardActivityFeed === 'function') renderDashboardActivityFeed(); } catch(e){}
    try { if (typeof renderDashboardReports === 'function') renderDashboardReports(); } catch(e){}

    const dashProjects = ORDO_ROOM_DATA?.projects || [];
    const dashActions = ORDO_ROOM_DATA?.actions || [];
    const readKpi = (key) => Array.from(document.querySelectorAll('#screen-dashboard [data-dashboard-kpi="' + key + '"]')).map(card => ({
      label: (card.querySelector('[data-dashboard-kpi-label]')?.textContent || '').trim(),
      value: (card.querySelector('[data-dashboard-kpi-value]')?.textContent || '').trim(),
      route: card.getAttribute('data-dashboard-route') || '',
      query: card.getAttribute('data-dashboard-query') || ''
    }));
    const activeKpis = readKpi('activeProjects');
    const activeDashboardCount = dashProjects.filter(isProjectActive).length;
    const activeKpiOk = activeKpis.length === 2 &&
      activeKpis.every(kpi => kpi.label === '활성 프로젝트' && Number(String(kpi.value).replace(/\D/g, '')) === activeDashboardCount && kpi.route === 'project-room');
    push(activeKpiOk, '(ai-1) dashboard 첫 KPI 활성 프로젝트 산식', activeKpis.map(k => `${k.label}:${k.value}:${k.route}`).join(' | '));

    const pendingKpis = readKpi('pendingApprovals');
    const pendingHelperCount = typeof getSortedPendingActions === 'function'
      ? getSortedPendingActions(dashActions, dashProjects).length
      : dashActions.filter(isPendingAction).length;
    const pendingKpiOk = pendingKpis.length === 2 &&
      pendingKpis.every(kpi => kpi.label === '조치 대기중' && Number(String(kpi.value).replace(/\D/g, '')) === pendingHelperCount && kpi.route === 'action-room');
    push(pendingKpiOk, '(ai-2) dashboard 두번째 KPI 조치 대기중 산식', pendingKpis.map(k => `${k.label}:${k.value}:${k.route}`).join(' | '));

    const completedKpiCards = Array.from(document.querySelectorAll('#screen-dashboard [data-dashboard-kpi="completedWork"]'));
    const desktopCompletedKpi = completedKpiCards.find(card => !!card.querySelector('[data-dashboard-kpi-caption]'));
    const mobileCompletedKpi = completedKpiCards.find(card => !card.querySelector('[data-dashboard-kpi-caption]'));
    const desktopCompletedInfo = {
      label: (desktopCompletedKpi?.querySelector('[data-dashboard-kpi-label]')?.textContent || '').trim(),
      value: (desktopCompletedKpi?.querySelector('[data-dashboard-kpi-value]')?.textContent || '').trim(),
      caption: (desktopCompletedKpi?.querySelector('[data-dashboard-kpi-caption]')?.textContent || '').trim()
    };
    const desktopCompletedOk = desktopCompletedInfo.label === '완료된 작업' &&
      desktopCompletedInfo.value === '7 / 12' &&
      /^(전체 작업 기준|전체 작업 12개 중 7개 완료)$/.test(desktopCompletedInfo.caption);
    push(desktopCompletedOk, '(aj) desktop KPI 4번째 완료된 작업', JSON.stringify(desktopCompletedInfo));

    const mobileCompletedInfo = {
      label: (mobileCompletedKpi?.querySelector('[data-dashboard-kpi-label]')?.textContent || '').trim(),
      value: (mobileCompletedKpi?.querySelector('[data-dashboard-kpi-value]')?.textContent || '').trim(),
      route: mobileCompletedKpi?.getAttribute('data-dashboard-route') || '',
      query: mobileCompletedKpi?.getAttribute('data-dashboard-query') || ''
    };
    const mobileCompletedOk = mobileCompletedInfo.label === '완료된 작업' &&
      mobileCompletedInfo.value === '7 / 12' &&
      mobileCompletedInfo.route === 'activity-room' &&
      mobileCompletedInfo.query === 'filter=completed';
    push(mobileCompletedOk, '(ak) mobile KPI 4번째 완료된 작업', JSON.stringify(mobileCompletedInfo));

    const completedHash = typeof getDashboardRouteHash === 'function' ? getDashboardRouteHash(desktopCompletedKpi || mobileCompletedKpi) : '';
    push(completedHash === '#approvals?filter=completed', '(al) 완료된 작업 KPI 이동 hash', completedHash || 'hash 없음');

    const qaRoleBefore = window.ORDO_ROLE;
    try { window.ORDO_ROLE = 'client'; } catch(e) {}
    const primaryNavText = ['sideMenu','drawerMenu','mtab'].map(id => document.getElementById(id)?.textContent || '').join(' ');
    try { window.ORDO_ROLE = qaRoleBefore; } catch(e) {}
    push(!primaryNavText.includes('이슈·변경'), '(am) primary sidebar/drawer/mobile tab changes 비노출', primaryNavText.includes('이슈·변경') ? primaryNavText : 'OK');

    const userFacingChangeHrefHits = Array.from(document.querySelectorAll('a[href^="#approvals"]')).filter(a => !a.closest('#devNav') && !a.closest('#screen-changes'));
    push(userFacingChangeHrefHits.length === 0, '(an) user-facing href="#approvals" 제거', userFacingChangeHrefHits.length ? `${userFacingChangeHrefHits.length}개` : 'OK');

    const changesAliasOk = typeof resolveRouteAlias === 'function' && resolveRouteAlias('changes', 'selectedProject=prj-portal') === '#approvals?selectedProject=prj-portal';
    push(changesAliasOk, '(ao) #approvals deprecated alias → #approvals', typeof resolveRouteAlias === 'function' ? resolveRouteAlias('changes', 'selectedProject=prj-portal') : 'resolveRouteAlias 없음');

    const reportsAliasOk = typeof resolveRouteAlias === 'function' && resolveRouteAlias('reports', 'selectedProject=prj-portal') === '#approvals?selectedProject=prj-portal';
    push(reportsAliasOk, '(ap) #approvals legacy alias → #approvals', typeof resolveRouteAlias === 'function' ? resolveRouteAlias('reports', 'selectedProject=prj-portal') : 'resolveRouteAlias 없음');

    const reportHrefHits = Array.from(document.querySelectorAll('a[href*="report"]')).map(a => a.getAttribute('href') || '');
    const reportHrefOk = reportHrefHits.some(href => href.startsWith('#approvals')) &&
      reportHrefHits.every(href => !href.startsWith('#approvals') && !href.startsWith('#approvals'));
    push(reportHrefOk, '(aq) user-facing report 링크 #approvals 사용', reportHrefOk ? 'OK' : reportHrefHits.join(' | '));

    let activityFilterOk = false;
    try {
      if (typeof renderActivityRoom === 'function') renderActivityRoom({ filter: 'completed' });
      activityFilterOk = !!document.querySelector('#screen-activity-room [data-activity-filter-context]') &&
        /완료된 작업/.test(document.getElementById('screen-activity-room')?.textContent || '');
    } catch(e) { activityFilterOk = false; }
    push(activityFilterOk, '(ar) activity-room completed filter context', activityFilterOk ? 'OK' : '완료 필터 컨텍스트 없음');

    push(typeof window.ORDO_QA?.run === 'function', '(as) JS runtime active / syntax ok', 'ORDO_QA.run executed');

    const idCounts = new Map();
    Array.from(document.querySelectorAll('[id]')).forEach(el => idCounts.set(el.id, (idCounts.get(el.id) || 0) + 1));
    const duplicateIds = Array.from(idCounts.entries()).filter(([, count]) => count > 1).map(([id, count]) => `${id}:${count}`);
    push(duplicateIds.length === 0, '(at) 중복 id 없음', duplicateIds.length ? duplicateIds.join(', ') : 'OK');

    const knownModalRoutes = new Set(['inquiry']);
    const isKnownRouteTarget = (target) => {
      const rawTarget = String(target || '').replace(/^#/, '').split('?')[0];
      return !!rawTarget && (
        SCREENS.includes(rawTarget) ||
        !!ROUTE_ALIASES[rawTarget] ||
        AUTH_OFF.has(rawTarget) ||
        LANDING_SECTION_HASHES.has(rawTarget) ||
        knownModalRoutes.has(rawTarget)
      );
    };
    const badGotoTargets = Array.from(document.querySelectorAll('[data-goto]')).map(el => el.getAttribute('data-goto')).filter(target => !isKnownRouteTarget(target));
    const badDashboardRouteTargets = Array.from(document.querySelectorAll('[data-dashboard-route]')).map(el => el.getAttribute('data-dashboard-route')).filter(target => !isKnownRouteTarget(target));
    push(badGotoTargets.length === 0 && badDashboardRouteTargets.length === 0, '(au) data-goto/data-dashboard-route 대상 해석', badGotoTargets.concat(badDashboardRouteTargets).join(', ') || 'OK');

    // [Round 2 Data/KPI consistency] room data 기반 KPI/대시보드 카드 회귀 체크
    const qaProjects = ORDO_ROOM_DATA?.projects || [];
    const qaActions = ORDO_ROOM_DATA?.actions || [];
    const projectMetrics = typeof getProjectRoomMetrics === 'function' ? getProjectRoomMetrics(qaProjects) : null;
    const dataP1Projects = qaProjects.filter(p => getProjectPriorityCode(p) === 'P1').length;
    push(!!projectMetrics && projectMetrics.p1ImmediateProjects === dataP1Projects && projectMetrics.p1ImmediateProjects === 1, '(av) project-room P1 즉시 데이터 산식', projectMetrics ? `metric:${projectMetrics.p1ImmediateProjects} data:${dataP1Projects}` : 'helper 없음');

    const activeProjectCount = qaProjects.filter(isProjectActive).length;
    const inProgressProjectCount = qaProjects.filter(isProjectInProgress).length;
    push(!!projectMetrics && projectMetrics.activeProjects === activeProjectCount && projectMetrics.inProgressProjects === inProgressProjectCount && activeProjectCount !== inProgressProjectCount, '(aw) project-room 활성/진행 중 산식 분리', projectMetrics ? `active:${projectMetrics.activeProjects} inProgress:${projectMetrics.inProgressProjects}` : 'helper 없음');

    try { if (typeof renderProjectRoom === 'function') renderProjectRoom(); } catch(e){}
    const projectRoomText = document.getElementById('screen-project-room')?.textContent || '';
    push(projectRoomText.includes('활성 프로젝트') && projectRoomText.includes('진행 중') && !projectRoomText.includes('P1 즉시2건'), '(ax) project-room KPI 라벨/값 렌더 정합성', projectRoomText.includes('활성 프로젝트') ? 'OK' : '활성 프로젝트 라벨 없음');

    const actionMetrics = typeof getActionRoomMetrics === 'function' ? getActionRoomMetrics(qaActions, qaProjects) : null;
    const pendingActionCount = qaActions.filter(isPendingAction).length;
    push(!!actionMetrics && actionMetrics.pendingActions === pendingActionCount && actionMetrics.pendingActions === 4, '(ay) action-room 전체 대기 조치 정보성 제외', actionMetrics ? `pending:${actionMetrics.pendingActions} expected:${pendingActionCount}` : 'helper 없음');

    const p1PendingActions = qaActions.filter(a => isPendingAction(a) && getActionPriorityCode(a, qaProjects) === 'P1').length;
    push(!!actionMetrics && actionMetrics.p1ImmediateActions === p1PendingActions && actionMetrics.p1ImmediateActions === 1, '(az) action-room P1 즉시 대기 조치 산식', actionMetrics ? `metric:${actionMetrics.p1ImmediateActions} data:${p1PendingActions}` : 'helper 없음');

    push(!!actionMetrics && actionMetrics.informationalActions === qaActions.filter(isActionInformational).length && actionMetrics.informationalActions >= 1, '(ba) action-room 정보성/ok 항목 분리', actionMetrics ? `informational:${actionMetrics.informationalActions}` : 'helper 없음');

    try { if (typeof renderDashboardUrgentCards === 'function') renderDashboardUrgentCards(); } catch(e){}
    const dashboardUrgentText = document.getElementById('dashboardUrgentCards')?.textContent || '';
    const dashboardUrgentIds = Array.from(document.querySelectorAll('#dashboardUrgentCards [data-action-room-card]')).map(el => el.getAttribute('data-project-id'));
    push(dashboardUrgentIds.includes('prj-finops') && /정산 정책 확정 회신 요청|그린핀테크/.test(dashboardUrgentText), '(bb) dashboard pending flow prj-finops 포함', dashboardUrgentIds.join(', ') || '카드 없음');

    try { if (typeof renderDashboardActivityFeed === 'function') renderDashboardActivityFeed(); } catch(e){}
    try { if (typeof renderDashboardReports === 'function') renderDashboardReports(); } catch(e){}
    const activityMount = document.getElementById('dashboardActivityFeed');
    const weeklyMount = document.getElementById('dashboardWeeklyReports');
    const activityTitle = (activityMount?.closest('section')?.querySelector('h2')?.textContent || '').trim();
    const weeklyTitle = (weeklyMount?.closest('section')?.querySelector('h2')?.textContent || '').trim();
    push(!!activityMount && activityTitle === '최근 활동', '(bc) dashboardActivityFeed 최근 활동 mount', activityTitle || 'mount 없음');
    push(!!weeklyMount && weeklyTitle === '이번 주 리포트', '(bd) dashboardWeeklyReports 이번 주 리포트 mount', weeklyTitle || 'mount 없음');
    push(!document.getElementById('dashboardReportCards'), '(be) dashboardReportCards recent mount 미사용', document.getElementById('dashboardReportCards') ? '잔존' : 'OK');
    const reportRendererSrc = typeof renderDashboardReports === 'function' ? String(renderDashboardReports) : '';
    push(reportRendererSrc.includes('dashboardWeeklyReports') && !reportRendererSrc.includes('dashboardReportCards'), '(bf) renderDashboardReports target=dashboardWeeklyReports', reportRendererSrc.includes('dashboardWeeklyReports') ? 'OK' : 'target 없음');
    push(typeof renderDashboardActivityFeed === 'function', '(bg) renderDashboardActivityFeed exists', typeof renderDashboardActivityFeed);
    const dashboardActivityLinksOk = Array.from(document.querySelectorAll('#dashboardActivityFeed a')).every(a => (a.getAttribute('href') || '').startsWith('#approvals?eventId='));
    push(dashboardActivityLinksOk && (activityMount?.children.length || 0) > 0, '(bh) dashboard 최근 활동 = activity event cards', `cards:${activityMount?.children.length || 0}`);

    const dashboardReportText = weeklyMount?.textContent || '';
    const erpReport = (ORDO_ROOM_DATA?.reports || []).find(r => r.projectId === 'prj-ercerp');
    const dashboardReportDateOk = !!erpReport && dashboardReportText.includes(erpReport.publishedAt || erpReport.published) && !dashboardReportText.includes('4/19');
    push(dashboardReportDateOk, '(bi) dashboard weekly report 날짜 데이터 동기화', dashboardReportDateOk ? (erpReport.publishedAt || erpReport.published) : dashboardReportText);

    const dashboardReportLinksOk = Array.from(document.querySelectorAll('#dashboardWeeklyReports a')).every(a => (a.getAttribute('href') || '').startsWith('#approvals'));
    push(dashboardReportLinksOk, '(bj) dashboard weekly report 링크 canonical', dashboardReportLinksOk ? 'OK' : 'legacy href 발견');

    const dashboardPmRows = document.querySelectorAll('#screen-dashboard [data-dashboard-route="project"][role="button"]').length;
    const dashboardPmTitle = (document.querySelector('[data-dashboard-pm-title]')?.textContent || '').trim();
    const dashboardPmScopeOk = dashboardPmRows < expectedPmCount ? /활성|진행 중/.test(dashboardPmTitle) : dashboardPmRows === expectedPmCount;
    push(dashboardPmScopeOk, '(bk) dashboard PM 위젯 scope 라벨', `title:${dashboardPmTitle} rows:${dashboardPmRows} pmRoom:${expectedPmCount}`);

    // [Round 3 UX/data trust] room filter / audit link / relative time checks
    let roomFilterOk = false;
    try {
      renderProjectRoom();
      const projectShell = document.querySelector('[data-room-shell="project-room"]');
      const projectTab = Array.from(projectShell.querySelectorAll('[data-room-tab]')).find(t => (t.textContent || '').trim() === '진행 중');
      bindRoomFilterTabs(projectShell, { tab: projectTab });
      const visibleProjectCards = Array.from(projectShell.querySelectorAll('[data-room-project-card]')).filter(el => !el.classList.contains('hidden')).length;
      renderActionRoom();
      const actionShell = document.querySelector('[data-room-shell="action-room"]');
      const actionTab = Array.from(actionShell.querySelectorAll('[data-room-tab]')).find(t => (t.textContent || '').trim() === '승인 대기');
      bindRoomFilterTabs(actionShell, { tab: actionTab });
      const visibleActionItems = Array.from(actionShell.querySelectorAll('[data-room-item]')).filter(el => !el.classList.contains('hidden')).length;
      renderReportRoom();
      const reportShell = document.querySelector('[data-room-shell="report-room"]');
      const reportTab = Array.from(reportShell.querySelectorAll('[data-room-tab]')).find(t => (t.textContent || '').trim() === '산출물');
      bindRoomFilterTabs(reportShell, { tab: reportTab });
      const visibleReportItems = Array.from(reportShell.querySelectorAll('[data-room-item]')).filter(el => !el.classList.contains('hidden')).length;
      renderSuggestionRoom();
      const suggestionShell = document.querySelector('[data-room-shell="work-suggestion-room"]');
      const suggestionTab = Array.from(suggestionShell.querySelectorAll('[data-room-tab]')).find(t => (t.textContent || '').trim() === '자동화 후보');
      bindRoomFilterTabs(suggestionShell, { tab: suggestionTab });
      const visibleSuggestionCards = Array.from(suggestionShell.querySelectorAll('[data-room-filter-values]')).filter(el => !el.classList.contains('hidden')).length;
      renderPmRoom();
      const pmShell = document.querySelector('[data-room-shell="pm-room"]');
      const pmTab = Array.from(pmShell.querySelectorAll('[data-room-tab]')).find(t => (t.textContent || '').trim() === '연결 필요');
      bindRoomFilterTabs(pmShell, { tab: pmTab });
      const visiblePmCards = Array.from(pmShell.querySelectorAll('[data-room-pm-card]')).filter(el => !el.classList.contains('hidden')).length;
      renderActivityRoom();
      const activityShell = document.querySelector('[data-room-shell="activity-room"]');
      const activityTab = Array.from(activityShell.querySelectorAll('[data-room-tab]')).find(t => (t.textContent || '').trim() === '리스크');
      bindRoomFilterTabs(activityShell, { tab: activityTab });
      const visibleActivityItems = Array.from(activityShell.querySelectorAll('li[data-room-filter-values]')).filter(el => !el.classList.contains('hidden')).length;
      roomFilterOk = visibleProjectCards === inProgressProjectCount && visibleActionItems === actionMetrics.approvalPendingActions && visibleReportItems === 1 && visibleSuggestionCards === 1 && visiblePmCards === 2 && visibleActivityItems === 1;
    } catch(e) { roomFilterOk = false; }
    push(roomFilterOk, '(bf) room filter tabs 실제 필터링', roomFilterOk ? 'project/action/report/pm/suggestion/activity OK' : '필터 결과 불일치');

    try { renderAuditTimeline(); } catch(e) {}
    const auditPlaceholderLinks = Array.from(document.querySelectorAll('#auditTimeline a[href="#"]'));
    const auditTargetLinks = Array.from(document.querySelectorAll('#auditTimeline a')).map(a => a.getAttribute('href') || '');
    const auditAdminWorkerLinks = auditTargetLinks.filter(href => getRouteRootFromHref(href) === 'admin-workers');
    const adminWorkersHrefHits = Array.from(document.querySelectorAll('a[href^="#admin-workers"]')).map(a => a.getAttribute('href') || '');
    const auditBrokenRoutes = auditTargetLinks
      .map(href => getRouteRootFromHref(href))
      .filter(route => route && !SCREENS.includes(route) && !(ROUTE_ALIASES && ROUTE_ALIASES[route]));
    const auditSampleHrefOk = getAuditTargetHref({ target: 'W-101' }) === '#admin-team?subjectId=W-101' &&
      getAuditTargetHref({ target: 'W-401' }) === '#admin-team?subjectId=W-401' &&
      getAuditTargetHref({ target: 'U-anshim' }) === '#admin-team?subjectId=U-anshim';
    push(auditPlaceholderLinks.length === 0 && auditTargetLinks.length > 0, '(bg) admin audit href="#" 제거', auditPlaceholderLinks.length ? `${auditPlaceholderLinks.length}개` : auditTargetLinks.slice(0,3).join(', '));
    push(auditAdminWorkerLinks.length === 0 && adminWorkersHrefHits.length === 0 && auditSampleHrefOk, '(bg-1) no #admin-workers href / W-U → admin-assignments', adminWorkersHrefHits.concat(auditAdminWorkerLinks).length ? adminWorkersHrefHits.concat(auditAdminWorkerLinks).join(', ') : (auditSampleHrefOk ? 'OK' : 'W/U sample href 불일치'));
    push(auditBrokenRoutes.length === 0, '(bg-2) admin audit target route 유효성', auditBrokenRoutes.length ? auditBrokenRoutes.join(', ') : 'OK');

    const relativeHelperOk = typeof ORDO_DEMO_NOW !== 'undefined' &&
      typeof parseDemoDate === 'function' &&
      typeof formatRelativeKo === 'function' &&
      typeof formatRequestedLabel === 'function' &&
      qaActions.every(a => !a.requestedAtIso || a.relative === formatRequestedLabel(a.requestedAtIso));
    push(relativeHelperOk, '(bh) relative time demo helper 적용', relativeHelperOk ? `base:${ORDO_DEMO_NOW.toISOString()}` : '상대시간 helper/데이터 불일치');

    const actionSummaryCopy = (document.querySelector('#actHead')?.nextElementSibling?.textContent || '').trim();
    const urgentCountText = (document.getElementById('dashboardUrgentCount')?.textContent || '').trim();
    const urgentBadgeEl = document.getElementById('dashboardUrgentBadge');
    const critPendingCount = (typeof getSortedPendingActions === 'function' ? getSortedPendingActions(qaActions, qaProjects) : []).filter(a => a.tone === 'crit').length;
    const urgentBadgeOk = critPendingCount > 0
      ? (urgentBadgeEl?.textContent || '').trim() === '긴급 ' + critPendingCount && !urgentBadgeEl?.classList.contains('hidden')
      : !urgentBadgeEl || urgentBadgeEl.classList.contains('hidden');
    const summaryCopyOk = actionSummaryCopy === '응답 필요 항목 중 우선순위 상위를 표시합니다.' && !/3건/.test(actionSummaryCopy);
    push(summaryCopyOk && urgentCountText === pendingActionCount + '건' && urgentBadgeOk, '(bi) dashboard action summary dynamic count/copy', `copy:${actionSummaryCopy} count:${urgentCountText} urgent:${urgentBadgeEl?.textContent || ''}`);

    const pmConnectButtons = Array.from(document.querySelectorAll('[data-pm-connect]'));
    const pmConnectMissingIds = pmConnectButtons.filter(btn => !btn.getAttribute('data-pm-id'));
    const pmConnectInlineHandlers = pmConnectButtons.filter(btn => btn.getAttribute('onclick'));
    let pmConnectToastOk = false;
    try {
      const previousToast = window.ordoToast;
      let toastMessage = '';
      let toastTone = '';
      window.ordoToast = function(message, tone){ toastMessage = message; toastTone = tone; };
      const samplePmConnect = document.querySelector('[data-pm-connect][data-pm-id="pm-lee"]') || pmConnectButtons[0];
      samplePmConnect?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      window.ordoToast = previousToast;
      const samplePm = (ORDO_ROOM_DATA.pms || []).find(p => p.id === samplePmConnect?.getAttribute('data-pm-id'));
      pmConnectToastOk = !!samplePm && toastMessage === samplePm.name + ' 연결 페이지가 준비 중입니다.' && toastTone === 'warn';
    } catch(e) { pmConnectToastOk = false; }
    push(pmConnectButtons.length > 0 && pmConnectMissingIds.length === 0 && pmConnectInlineHandlers.length === 0 && pmConnectToastOk, '(bk-1) PM connect personalized delegation', `buttons:${pmConnectButtons.length} missingId:${pmConnectMissingIds.length} inline:${pmConnectInlineHandlers.length} toast:${pmConnectToastOk ? 'OK' : 'FAIL'}`);

    const officialContactHashAnchors = Array.from(document.querySelectorAll('a[data-official-contact][href="#"]'));
    const officialContactButtons = Array.from(document.querySelectorAll('button[data-official-contact]'));
    push(officialContactHashAnchors.length === 0 && officialContactButtons.length > 0, '(bk-2) official contact empty hash 방지', officialContactHashAnchors.length ? `${officialContactHashAnchors.length}개 href="#"` : `buttons:${officialContactButtons.length}`);

    const openDrawerBtn = document.getElementById('openDrawer');
    const drawer = document.getElementById('drawerOverlay');
    const drawerPane = drawer?.querySelector('.drawer');
    let drawerOk = false;
    try {
      openDrawerBtn?.click();
      drawerOk = !!drawer && drawer.style.display === 'block' && !drawer.classList.contains('hidden');
      closeDrawerSafe(true);
      drawerOk = drawerOk && drawer.classList.contains('hidden') && drawer.style.display === 'none' && !drawerPane?.classList.contains('open');
    } catch(e) { drawerOk = false; }
    push(drawerOk, '(bj) mobile drawer open/close 동작', drawerOk ? 'OK' : `display:${drawer?.style.display} hidden:${drawer?.classList.contains('hidden')}`);

    renderRound2Rooms();

    if (window.ORDO_ROOM_QA?.run) {
      window.ORDO_ROOM_QA.run().forEach(r => push(r.pass, '(room) ' + r.label, r.detail));
    }

    // 콘솔 표 출력
    try { console.table(results.map(r => ({PASS: r.pass?'✔':'✘', 항목: r.label, 상세: r.detail}))); } catch(e){ console.log(results); }
    return results;
  },
  showToast(results){
    const pass = results.every(r => r.pass);
    const old = document.getElementById('ordoQaToast'); old?.remove();
    const el = document.createElement('div');
    el.id = 'ordoQaToast'; el.className = pass ? 'pass' : 'fail';
    el.innerHTML = `
      <div class="qa-head">
        <span>${pass ? '✔ QA 전체 PASS' : '✘ QA FAIL 있음'} (${results.filter(r=>r.pass).length}/${results.length})</span>
        <button class="qa-close" aria-label="닫기">✕</button>
      </div>
      <div class="qa-body">
        ${results.map(r => `<div class="qa-row"><span class="${r.pass?'qa-ok':'qa-ng'}">${r.pass?'PASS':'FAIL'}</span><span class="qa-msg"><b>${r.label}</b><br>${r.detail||''}</span></div>`).join('')}
      </div>`;
    document.body.appendChild(el);
    el.querySelector('.qa-close').addEventListener('click', () => el.remove());
  }
};
// DEV 바 [QA] 버튼 바인딩
document.getElementById('devQaBtn')?.addEventListener('click', () => {
  const res = window.ORDO_QA.run();
  window.ORDO_QA.showToast(res);
});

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


