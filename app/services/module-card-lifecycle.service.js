// SERVICE LAYER: ModuleCard lifecycle and local persistence for the static UI.
// Keeps the existing ORDOSPACE screens while centralizing MVP state rules.
(function(){
  const STORAGE_KEY = 'ordospace.static.moduleCards.v1';
  const REMOTE_API_PATH = '/api/module-cards';
  const STATUSES = {
    PENDING: 'pending',
    IN_PROGRESS: 'in_progress',
    REVIEW: 'review',
    CLIENT_REVIEW: 'done',
    APPROVED: 'approved',
    REVISION: 'revision'
  };
  const VALID_STATUSES = Object.values(STATUSES);
  const remoteState = {
    enabled: false,
    syncing: false,
    saving: false,
    pendingSave: false,
    lastError: '',
    lastStatus: 'local-cache',
    lastSyncedAt: '',
    lastSavedAt: ''
  };
  let remoteSaveTimer = 0;
  let remoteSaveInFlight = false;

  function cards(){
    return Array.isArray(window.ORDO_MODULE_CARDS) ? window.ORDO_MODULE_CARDS : [];
  }

  function clone(value){
    return JSON.parse(JSON.stringify(value));
  }

  function today(){
    if (typeof window.todayDateText === 'function') return window.todayDateText();
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function nowText(){
    if (typeof window.nowDisplayText === 'function') return window.nowDisplayText();
    const d = new Date();
    return today() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function modulePeople(){
    if (typeof ORDO_MODULE_PEOPLE !== 'undefined') return ORDO_MODULE_PEOPLE;
    return window.ORDO_MODULE_PEOPLE || {};
  }

  function projectMeta(){
    if (typeof ORDO_CLIENT_PROJECT_META !== 'undefined') return ORDO_CLIENT_PROJECT_META;
    return window.ORDO_CLIENT_PROJECT_META || {};
  }

  function normalizeCard(card){
    const next = Object.assign({}, card);
    if (!VALID_STATUSES.includes(next.status)) next.status = STATUSES.PENDING;
    next.attachments = Array.isArray(next.attachments) ? next.attachments : [];
    next.comments = Array.isArray(next.comments) ? next.comments : [];
    next.qcChecklist = Array.isArray(next.qcChecklist) ? next.qcChecklist : [];
    next.workLogs = Array.isArray(next.workLogs) ? next.workLogs : [];
    next.revisionCount = Number.isFinite(Number(next.revisionCount)) ? Number(next.revisionCount) : 0;
    return next;
  }

  function normalizeCards(list){
    if (!Array.isArray(list)) return null;
    const normalized = list.map(normalizeCard);
    return normalized.every(function(card){ return card && card.id && card.projectId && card.module; }) ? normalized : null;
  }

  function canUseRemote(){
    return Boolean(
      typeof window.fetch === 'function' &&
      window.location &&
      window.location.protocol !== 'file:' &&
      !window.ORDO_DISABLE_MODULE_CARD_REMOTE
    );
  }

  function publishRemoteState(eventName, extra){
    if (typeof window.dispatchEvent !== 'function' || typeof window.CustomEvent !== 'function') return;
    window.dispatchEvent(new CustomEvent(eventName, {
      detail: Object.assign({ apiPath: REMOTE_API_PATH }, remoteState, extra || {})
    }));
  }

  function setRemoteState(patch){
    Object.assign(remoteState, patch || {});
    publishRemoteState('ordo:module-cards-backend-state');
  }

  function backendInfo(){
    return Object.assign({ apiPath: REMOTE_API_PATH, canUseRemote: canUseRemote() }, remoteState);
  }

  function currentRouteId(){
    return (window.location && window.location.hash ? window.location.hash : '#dashboard')
      .replace('#', '')
      .split('?')[0] || 'dashboard';
  }

  function rerenderWorkspaceScreens(){
    if (typeof window.renderModuleRouteScreens === 'function') {
      window.renderModuleRouteScreens(currentRouteId());
    } else if (typeof renderModuleRouteScreens === 'function') {
      renderModuleRouteScreens(currentRouteId());
    }
  }

  function readStoredCards(){
    try {
      const raw = window.localStorage && window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return normalizeCards(parsed && parsed.cards);
    } catch (error) {
      return null;
    }
  }

  function hydrate(){
    const stored = readStoredCards();
    if (stored) window.ORDO_MODULE_CARDS = stored;
    else window.ORDO_MODULE_CARDS = normalizeCards(cards()) || cards();
  }

  function persistLocal(normalized){
    try {
      window.localStorage && window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        version: 1,
        savedAt: new Date().toISOString(),
        cards: normalized
      }));
      return true;
    } catch (error) {
      return false;
    }
  }

  function scheduleRemoteSave(cardsSnapshot){
    if (!canUseRemote()) return;
    const normalized = normalizeCards(cardsSnapshot || cards()) || [];
    const snapshot = clone(normalized);
    if (remoteSaveTimer) window.clearTimeout(remoteSaveTimer);
    remoteSaveTimer = window.setTimeout(function(){
      remoteSaveTimer = 0;
      saveRemoteNow(snapshot);
    }, 400);
  }

  async function saveRemoteNow(cardsSnapshot){
    if (remoteSaveTimer) {
      window.clearTimeout(remoteSaveTimer);
      remoteSaveTimer = 0;
    }

    if (!canUseRemote()) {
      setRemoteState({ enabled: false, lastStatus: 'local-cache' });
      return { ok: false, skipped: true, reason: 'remote-unavailable' };
    }

    if (remoteSaveInFlight) {
      setRemoteState({ enabled: true, pendingSave: true });
      return { ok: false, skipped: true, reason: 'save-in-flight' };
    }

    const normalized = normalizeCards(cardsSnapshot || cards()) || [];
    remoteSaveInFlight = true;
    setRemoteState({ enabled: true, saving: true, lastError: '', lastStatus: 'saving' });

    try {
      const response = await window.fetch(REMOTE_API_PATH, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ cards: normalized })
      });
      const payload = await response.json().catch(function(){ return {}; });
      if (!response.ok || !payload.ok) {
        throw new Error(payload.message || ('ModuleCard API save failed with ' + response.status));
      }
      setRemoteState({
        saving: false,
        lastError: '',
        lastStatus: 'saved',
        lastSavedAt: new Date().toISOString()
      });
      publishRemoteState('ordo:module-cards-saved', { saved: payload.saved || normalized.length });
      return { ok: true, saved: payload.saved || normalized.length };
    } catch (error) {
      setRemoteState({
        saving: false,
        lastError: error.message || 'ModuleCard API save failed.',
        lastStatus: 'save-failed'
      });
      return { ok: false, error: error };
    } finally {
      remoteSaveInFlight = false;
      if (remoteState.pendingSave) {
        setRemoteState({ pendingSave: false });
        scheduleRemoteSave(cards());
      }
    }
  }

  async function hydrateRemote(){
    if (!canUseRemote()) {
      setRemoteState({ enabled: false, lastStatus: 'local-cache' });
      return { ok: false, skipped: true, reason: 'remote-unavailable' };
    }

    setRemoteState({ enabled: true, syncing: true, lastError: '', lastStatus: 'loading' });

    try {
      const response = await window.fetch(REMOTE_API_PATH, {
        headers: { 'Accept': 'application/json' },
        cache: 'no-store'
      });
      const payload = await response.json().catch(function(){ return {}; });
      if (!response.ok || !payload.ok) {
        const message = payload.message || ('ModuleCard API load failed with ' + response.status);
        setRemoteState({
          syncing: false,
          lastError: message,
          lastStatus: response.status === 503 ? 'needs-database' : 'load-failed'
        });
        return { ok: false, status: response.status, payload: payload };
      }

      const normalized = normalizeCards(payload.cards);
      if (!normalized) throw new Error('ModuleCard API returned invalid cards.');

      if (!normalized.length && cards().length) {
        setRemoteState({ syncing: false, lastStatus: 'seeding' });
        return saveRemoteNow(cards());
      }

      window.ORDO_MODULE_CARDS = normalized;
      persist({ remote: false });
      setRemoteState({
        syncing: false,
        lastError: '',
        lastStatus: 'synced',
        lastSyncedAt: new Date().toISOString()
      });
      rerenderWorkspaceScreens();
      publishRemoteState('ordo:module-cards-synced', { cards: normalized.length });
      return { ok: true, cards: normalized };
    } catch (error) {
      setRemoteState({
        syncing: false,
        lastError: error.message || 'ModuleCard API load failed.',
        lastStatus: 'load-failed'
      });
      return { ok: false, error: error };
    }
  }

  function persist(options){
    const normalized = normalizeCards(cards()) || [];
    const saved = persistLocal(normalized);
    if (!options || options.remote !== false) scheduleRemoteSave(normalized);
    return saved;
  }

  function reset(){
    try {
      window.localStorage && window.localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      return false;
    }
  }

  function storageInfo(){
    const stored = readStoredCards();
    return {
      key: STORAGE_KEY,
      persistedCards: stored ? stored.length : 0,
      liveCards: cards().length,
      hasStorage: !!stored
    };
  }

  function bindAutoPersist(){
    if (window.__ordoModuleLifecycleAutoPersistBound) return;
    window.__ordoModuleLifecycleAutoPersistBound = true;
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', persist);
      window.addEventListener('beforeunload', persist);
    }
    if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
      document.addEventListener('visibilitychange', function(){
        if (document.visibilityState === 'hidden') persist();
      });
    }
  }

  function actorName(role, workerId){
    if (role === 'worker') {
      const person = modulePeople()[workerId];
      return (person && person.name) || 'Worker';
    }
    if (role === 'client') return 'Client';
    return projectMeta().pm || 'Admin';
  }

  function ensureStarted(card){
    if ([STATUSES.PENDING, STATUSES.REVISION].includes(card.status)) {
      card.status = STATUSES.IN_PROGRESS;
      card.startedAt = card.startedAt || today();
    }
  }

  function addComment(card, role, text, author){
    const body = String(text || '').trim();
    if (!body) return null;
    card.comments = Array.isArray(card.comments) ? card.comments : [];
    const comment = { role: role, author: author || actorName(role, card.assignedTo), text: body, date: nowText() };
    card.comments.push(comment);
    return comment;
  }

  function timelineTone(status){
    if (status === STATUSES.APPROVED) return 'ok';
    if (status === STATUSES.REVISION) return 'warn';
    if (status === STATUSES.CLIENT_REVIEW) return 'pend';
    return 'pend';
  }

  function addTimeline(card, options){
    window.ORDO_TIMELINE_EVENTS = window.ORDO_TIMELINE_EVENTS || [];
    window.ORDO_TIMELINE_EVENTS.push({
      eventType: options.eventType,
      time: nowText(),
      occurredAt: new Date().toISOString(),
      actor: options.actor,
      visibility: options.visibility || 'internal',
      milestoneId: 'm3',
      target: card.id,
      title: options.title,
      summary: options.summary,
      tone: options.tone || timelineTone(card.status)
    });
  }

  function addAudit(card, options){
    if (typeof AUDIT_DATA === 'undefined' || !Array.isArray(AUDIT_DATA)) return;
    AUDIT_DATA.unshift({
      time: nowText(),
      actor: options.actorInfo || { initial: 'O', name: options.actor || 'ORDO', role: options.role || 'System' },
      action: options.action,
      icon: options.icon || 'activity',
      tone: options.tone || timelineTone(card.status),
      desc: options.desc,
      target: card.id,
      targetLabel: card.spec + ' / ' + card.module,
      change: options.change || null,
      auditAt: new Date().toISOString()
    });
  }

  function recordStatusChange(card, fromStatus, toStatus, options){
    const actor = options.actor || actorName(options.role || 'admin', card.assignedTo);
    addTimeline(card, {
      eventType: options.eventType,
      actor: actor,
      visibility: options.visibility,
      title: options.title,
      summary: options.summary,
      tone: options.tone
    });
    addAudit(card, {
      actor: actor,
      actorInfo: options.actorInfo,
      role: options.role,
      action: options.eventType,
      icon: options.icon,
      tone: options.tone,
      desc: options.summary,
      change: { from: fromStatus, to: toStatus }
    });
  }

  function qcComplete(card){
    const list = Array.isArray(card.qcChecklist) ? card.qcChecklist : [];
    return list.length > 0 && list.every(function(item){ return !!item.passed; });
  }

  function canWorkerSubmit(card, workerId){
    return Boolean(card && card.assignedTo === workerId && qcComplete(card) && [STATUSES.IN_PROGRESS, STATUSES.REVISION, STATUSES.PENDING].includes(card.status));
  }

  function updateQc(card, index, passed){
    if (!card || !Array.isArray(card.qcChecklist) || !card.qcChecklist[index]) return false;
    ensureStarted(card);
    card.qcChecklist[index].passed = !!passed;
    persist();
    return true;
  }

  function addWorkLog(card, text, workerId){
    if (!card) return null;
    ensureStarted(card);
    card.workLogs = Array.isArray(card.workLogs) ? card.workLogs : [];
    const log = { date: nowText(), text: String(text || '').trim(), actor: actorName('worker', workerId) };
    if (!log.text) return null;
    card.workLogs.push(log);
    persist();
    return log;
  }

  function addAttachment(card, name){
    if (!card) return null;
    ensureStarted(card);
    card.attachments = Array.isArray(card.attachments) ? card.attachments : [];
    const attachment = { name: String(name || '').trim(), url: '#', size: '-', date: today() };
    if (!attachment.name) return null;
    card.attachments.push(attachment);
    persist();
    return attachment;
  }

  function submitWorkerReview(card, workerId, note){
    if (!canWorkerSubmit(card, workerId)) throw new Error('QC checklist must be complete before review request.');
    const from = card.status;
    const author = actorName('worker', workerId);
    card.status = STATUSES.REVIEW;
    card.reviewRequestedAt = nowText();
    addComment(card, 'worker', note || 'Review requested for PM.', author);
    recordStatusChange(card, from, card.status, {
      role: 'worker',
      actor: author,
      actorInfo: { initial: author.slice(0, 1), name: author, role: 'Worker' },
      eventType: 'card.review_requested',
      icon: 'send',
      title: 'Review requested',
      summary: card.module + ' moved to PM review.',
      tone: 'pend'
    });
    persist();
    return card;
  }

  function canAdminSendToClient(card){
    return Boolean(card && card.status === STATUSES.REVIEW);
  }

  function sendAdminToClient(card, note){
    if (!canAdminSendToClient(card)) throw new Error('Only PM review cards can be sent to client approval.');
    const from = card.status;
    const actor = actorName('admin');
    card.status = STATUSES.CLIENT_REVIEW;
    card.completedAt = nowText();
    addComment(card, 'admin', note || 'Client review requested.', actor);
    window.ORDO_NOTIFICATIONS = window.ORDO_NOTIFICATIONS || {};
    window.ORDO_NOTIFICATIONS.client = window.ORDO_NOTIFICATIONS.client || [];
    window.ORDO_NOTIFICATIONS.client.unshift({
      icon: 'file-check-2',
      title: card.module + ' approval request',
      sub: card.spec + ' · just now',
      category: 'approval_request',
      tone: 'pend',
      unread: true
    });
    recordStatusChange(card, from, card.status, {
      role: 'PM',
      actor: actor,
      actorInfo: { initial: actor.slice(0, 1), name: actor, role: 'PM' },
      eventType: 'card.sent_to_client',
      icon: 'send',
      visibility: 'public',
      title: 'Sent to client',
      summary: card.module + ' moved to client approval.',
      tone: 'pend'
    });
    persist();
    return card;
  }

  function requestRevision(card, options){
    const note = String((options && options.note) || '').trim();
    if (!note) throw new Error('Revision note is required.');
    const role = (options && options.role) || 'admin';
    if (role === 'client' && card.status !== STATUSES.CLIENT_REVIEW) throw new Error('Only client review cards can receive client revision requests.');
    const from = card.status;
    const actor = actorName(role, card.assignedTo);
    card.status = STATUSES.REVISION;
    card.revisionCount = (Number(card.revisionCount) || 0) + 1;
    addComment(card, role, note, actor);
    recordStatusChange(card, from, card.status, {
      role: role === 'client' ? 'Client' : 'PM',
      actor: actor,
      actorInfo: { initial: actor.slice(0, 1), name: actor, role: role === 'client' ? 'Client' : 'PM' },
      eventType: 'card.revision_requested',
      icon: 'rotate-ccw',
      visibility: role === 'client' ? 'public' : 'internal',
      title: 'Revision requested',
      summary: card.module + ' revision requested.',
      tone: 'warn'
    });
    persist();
    return card;
  }

  function approveClient(card, note){
    if (!card || card.status !== STATUSES.CLIENT_REVIEW) throw new Error('Only client review cards can be approved.');
    const from = card.status;
    const actor = actorName('client');
    card.status = STATUSES.APPROVED;
    card.approvedAt = nowText();
    if (note) addComment(card, 'client', note, actor);
    recordStatusChange(card, from, card.status, {
      role: 'Client',
      actor: actor,
      actorInfo: { initial: 'C', name: actor, role: 'Client' },
      eventType: 'card.approved',
      icon: 'check-circle-2',
      visibility: 'public',
      title: 'Approved',
      summary: card.module + ' approved by client.',
      tone: 'ok'
    });
    persist();
    return card;
  }

  function addFreeComment(card, role, text, author){
    const comment = addComment(card, role, text, author || actorName(role, card && card.assignedTo));
    if (comment) persist();
    return comment;
  }

  function reassign(card, workerId){
    if (!card) return null;
    const from = card.assignedTo || 'unassigned';
    card.assignedTo = workerId || null;
    card.assignedBy = 'admin-001';
    if (card.assignedTo && card.status === STATUSES.PENDING) card.assignedAt = nowText();
    addAudit(card, {
      actor: actorName('admin'),
      role: 'PM',
      action: 'card.assigned',
      icon: 'user-check',
      tone: 'ok',
      desc: card.module + ' assignment changed.',
      change: { from: from, to: card.assignedTo || 'unassigned' }
    });
    persist();
    return card;
  }

  function nextModuleCardId(){
    let n = cards().length + 1;
    let id = 'mc-' + String(n).padStart(3, '0');
    while (cards().some(function(card){ return card.id === id; })) {
      n += 1;
      id = 'mc-' + String(n).padStart(3, '0');
    }
    return id;
  }

  function cloneChecklist(list){
    return Array.isArray(list) ? list.map(function(item){
      return { label: item.label, passed: !!item.passed };
    }) : [];
  }

  function createAdminCards(templates, options){
    const selected = Array.isArray(templates) ? templates.filter(Boolean) : [];
    if (!selected.length) return [];

    const config = options || {};
    const created = selected.map(function(template){
      const card = {
        id: nextModuleCardId(),
        projectId: config.projectId || 'proj-001',
        spec: template.spec,
        specCode: template.specCode,
        dial: template.dial,
        module: template.module,
        chain: template.chain,
        step: template.step,
        gateRef: template.gateRef,
        status: STATUSES.PENDING,
        assignedTo: config.assignedTo || null,
        assignedBy: 'admin-001',
        mhEstimate: template.mhEstimate,
        mhActual: 0,
        createdAt: today(),
        dueDate: config.dueDate || '',
        attachments: [],
        comments: [],
        workLogs: [],
        qcChecklist: cloneChecklist(template.qcChecklist)
      };
      cards().push(card);
      addAudit(card, {
        actor: actorName('admin'),
        role: 'PM',
        action: 'card.created',
        icon: 'plus-circle',
        tone: 'pend',
        desc: card.module + ' created from admin bulk create.'
      });
      return card;
    });

    persist();
    return created;
  }

  function setDueDate(card, dueDate){
    if (!card || !/^\d{4}-\d{2}-\d{2}$/.test(String(dueDate || '').trim())) return false;
    card.dueDate = String(dueDate).trim();
    persist();
    return true;
  }

  function markDone(card){
    if (!canAdminSendToClient(card)) throw new Error('Only PM review cards can be marked done.');
    const from = card.status;
    card.status = STATUSES.CLIENT_REVIEW;
    card.completedAt = nowText();
    recordStatusChange(card, from, card.status, {
      role: 'PM',
      actor: actorName('admin'),
      eventType: 'card.done',
      icon: 'check-circle-2',
      visibility: 'public',
      title: 'Ready for approval',
      summary: card.module + ' moved to client approval.',
      tone: 'pend'
    });
    persist();
    return card;
  }

  hydrate();
  bindAutoPersist();
  window.ORDO_MODULE_CARD_LIFECYCLE = {
    STATUSES,
    STORAGE_KEY,
    REMOTE_API_PATH,
    addAttachment,
    addFreeComment,
    addWorkLog,
    approveClient,
    canAdminSendToClient,
    canWorkerSubmit,
    backendInfo,
    createAdminCards,
    hydrateRemote,
    markDone,
    persist,
    qcComplete,
    reassign,
    requestRevision,
    reset,
    sendAdminToClient,
    saveRemoteNow,
    setDueDate,
    storageInfo,
    submitWorkerReview,
    updateQc
  };
  hydrateRemote();
})();
