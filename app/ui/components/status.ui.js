// UI COMPONENT LAYER - STATUS / TONE
// Canonical ModuleCard tone rules and status badge factories.
// moduleTone/moduleLabel/moduleToneClass/moduleDot moved from app/ui/workspace.ui.js.
// statusBadgeHtml moved from app/screens/client-workspace.screen.js (ownership fix).
// moduleDays stays in workspace.ui.js (demo base-date logic) and is only called at render time.

function moduleTone(c){const st=String(c?.status||''),d=moduleDays(c?.dueDate);if(/revision|rejected/.test(st)||(d!=null&&d<0&&!/done|approved/.test(st)))return'crit';if(d!=null&&d<=2&&!/done|approved/.test(st))return'warn';if(/review|in_progress/.test(st))return'pend';if(/done|approved/.test(st))return'ok';return c?.assignedTo?'rej':'crit';}
function moduleLabel(st){return({approved:'승인완료',done:'완료',in_progress:'진행중',pending:'대기',review:'검토중',revision:'수정요청'})[st]||st||'대기';}
function moduleToneClass(t){return({crit:'bg-st-critbg border-st-critbd text-st-critfg',warn:'bg-st-warnbg border-st-warnbd text-st-warnfg',pend:'bg-st-pendbg border-st-pendbd text-st-pendfg',ok:'bg-st-okbg border-st-okbd text-st-okfg',rej:'bg-st-rejbg border-st-rejbd text-st-rejfg'})[t]||'bg-bg-tertiary border-bd-default text-tx-secondary';}
function moduleDot(t){return({crit:'bg-st-critfg',warn:'bg-st-warnfg',pend:'bg-st-pendfg',ok:'bg-st-okfg',rej:'bg-st-rejfg'})[t]||'bg-tx-tertiary';}

function StatusBadge(label, tone){
  return '<span class="ordo-c-status-badge inline-flex items-center gap-1.5 h-6 px-2 rounded-md border text-[11px] font-semibold ' + moduleToneClass(tone) + '"><span class="dot ' + moduleDot(tone) + '"></span>' + window.ORDO_UI_COMPONENTS.escapeHtml(label) + '</span>';
}

function PriorityBar(tone){
  return '<span class="bar-l ' + moduleDot(tone) + '"></span>';
}

// Compat wrapper: keeps the existing statusBadgeHtml(status, tone) signature used by all screens.
function statusBadgeHtml(status, tone){
  return StatusBadge(moduleLabel(status), tone || moduleTone({ status: status }));
}

window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
  StatusBadge,
  PriorityBar,
  moduleTone,
  moduleLabel,
  moduleToneClass,
  moduleDot,
  statusBadgeHtml
});
