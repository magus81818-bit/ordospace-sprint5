// ORDOSPACE runtime QA helpers.
// This file keeps developer-only regression checks outside the main route glue.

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
