// SERVICE LAYER - SESSION / ROLE
// 브라우저 저장소(localStorage)에 현재 역할을 보관하고, 로그인 후 어느 홈으로 보낼지 결정한다.
// 화면은 버튼과 폼을 보여주는 일에 집중하고, 역할/세션 판단은 이 파일을 통한다.
// 실제 백엔드가 생기면 이 파일의 mock 세션 생성 부분이 API 로그인 응답 처리로 바뀐다.

const ORDO_SESSION_KEYS = {
  activeRole: 'ordo_active_role',
};

function isOrdoRole(role) {
  return ROLES.includes(role);
}

function getStoredOrdoRole() {
  const stored = localStorage.getItem(ORDO_SESSION_KEYS.activeRole);
  return isOrdoRole(stored) ? stored : 'client';
}

function persistOrdoRole(role) {
  if (!isOrdoRole(role)) return false;
  localStorage.setItem(ORDO_SESSION_KEYS.activeRole, role);
  return true;
}

(function initOrdoRoleState(){
  let activeRole = getStoredOrdoRole();
  Object.defineProperty(window, 'ORDO_ROLE', {
    get(){ return activeRole; },
    set(nextRole){
      if (!persistOrdoRole(nextRole)) return;
      activeRole = nextRole;
      if (typeof applyRoleUI === 'function') applyRoleUI();
    },
    configurable: false
  });
})();

function setActiveRole(role) {
  window.ORDO_ROLE = role;
  return window.ORDO_ROLE;
}

function getRoleHomeRoute(role = window.ORDO_ROLE) {
  return ROLE_HOME[role] || 'landing';
}

function moveToRoute(route) {
  const nextRoute = route || 'landing';
  const nextHash = '#' + nextRoute;
  if (location.hash === nextHash && typeof window.navigate === 'function') {
    window.navigate(nextHash);
  } else {
    location.hash = nextRoute;
  }
  return nextRoute;
}

function goRoleHome(role = window.ORDO_ROLE) {
  return moveToRoute(getRoleHomeRoute(role));
}

function setActiveRoleAndGoHome(role) {
  setActiveRole(role);
  return goRoleHome(role);
}

function resolveRoleFromAccount(email) {
  const value = String(email || '').toLowerCase();
  const localPart = value.split('@')[0] || '';
  if (localPart.includes('admin') || value.endsWith('@ordo.systems')) return 'admin';
  if (localPart.includes('worker') || localPart.includes('partner') || localPart.includes('engineer')) return 'worker';
  return 'client';
}

function createMockSession(email, roles) {
  const validRoles = (roles || []).filter(isOrdoRole);
  const session = {
    email: email || 'demo@ordo.systems',
    roles: validRoles.length ? validRoles : ['client'],
  };
  window._ordoSession = session;
  return session;
}

function completeMockLogin(email, resolvedRole, multi) {
  const role = isOrdoRole(resolvedRole) ? resolvedRole : resolveRoleFromAccount(email);
  if (multi) {
    window._mockUserRoles = ['admin','client','worker'];
    createMockSession(email, window._mockUserRoles);
    setActiveRole(role);
    const hasWorkspaceScreen = !!document.getElementById('screen-select-workspace');
    return moveToRoute(hasWorkspaceScreen ? 'select-workspace' : getRoleHomeRoute(role));
  }
  createMockSession(email, [role]);
  setActiveRole(role);
  return goRoleHome(role);
}

window.ORDO_SESSION_SERVICE = {
  keys: ORDO_SESSION_KEYS,
  isRole: isOrdoRole,
  getActiveRole: () => window.ORDO_ROLE,
  setActiveRole,
  getRoleHomeRoute,
  moveToRoute,
  goRoleHome,
  setActiveRoleAndGoHome,
  resolveRoleFromAccount,
  createMockSession,
  completeMockLogin,
};

document.querySelectorAll('[data-role-switch]').forEach(button => {
  button.addEventListener('click', () => {
    window.ORDO_SESSION_SERVICE.setActiveRoleAndGoHome(button.getAttribute('data-role-switch'));
  });
});

document.querySelectorAll('[data-ws-role]').forEach(button => {
  button.addEventListener('click', () => {
    window.ORDO_SESSION_SERVICE.setActiveRoleAndGoHome(button.getAttribute('data-ws-role'));
  });
});
