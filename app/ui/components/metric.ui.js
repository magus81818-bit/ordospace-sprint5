// UI COMPONENT LAYER - METRIC / PROGRESS / EMPTY STATE / NOTICE
// MetricCard moved from app/ui/workspace.ui.js (moduleMetric).
// ProgressTrack moved from app/screens/client-workspace.screen.js (progressTrackHtml).
// All class lists are complete literals so the Tailwind content scan keeps them in the build.

function MetricCard(label, value, sub, cls){
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  return '<article class="bg-white border border-bd-default rounded-xl p-4 shadow-subtle ordo-c-kpi-card"><div class="text-[11px] text-tx-tertiary font-medium">' + esc(label) + '</div><div class="text-[24px] lg:text-[28px] font-semibold tabular mt-1 ' + (cls || '') + '">' + esc(value) + '</div><div class="text-[12px] text-tx-tertiary mt-1">' + esc(sub) + '</div></article>';
}

function ProgressTrack(label, approved, total, caption){
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const pct = window.ORDO_UI_COMPONENTS.safePct(approved, total);
  return '<div><div class="flex items-center justify-between gap-3 mb-1.5 text-[12px]"><span class="font-semibold text-tx-primary">' + esc(label) + '</span><span class="tabular text-tx-secondary">' + approved + '/' + total + ' · ' + pct + '%</span></div><div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' + (caption ? '<p class="text-[11px] text-tx-tertiary mt-1.5">' + esc(caption) + '</p>' : '') + '</div>';
}

// Empty-state variants match the exact class lists already used by the screens.
const ORDO_EMPTY_STATE_VARIANTS = {
  // dashed info panel (dashboard/home sections)
  panel: 'rounded-xl border border-dashed border-bd-default bg-bg-secondary p-5 text-[13px] text-tx-secondary',
  // plain centered list placeholder (list panes)
  inline: 'p-6 text-center text-[13px] text-tx-secondary',
  // full-height detail placeholder (worker/client detail panes)
  detail: 'h-full min-h-[420px] flex items-center justify-center rounded-xl border border-dashed border-bd-default bg-bg-secondary text-[13px] font-semibold text-tx-secondary',
  // full-height detail placeholder, admin cards detail pane
  'detail-lg': 'h-full min-h-[520px] flex items-center justify-center rounded-xl border border-dashed border-bd-default bg-bg-secondary text-[13px] font-semibold text-tx-secondary',
  // full-height detail placeholder with emphasised text (client approvals "all clear")
  'detail-emphasis': 'h-full min-h-[420px] flex items-center justify-center rounded-xl border border-dashed border-bd-default bg-bg-secondary text-[14px] font-semibold text-tx-secondary'
};

function EmptyState(message, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const classes = ORDO_EMPTY_STATE_VARIANTS[o.variant] || ORDO_EMPTY_STATE_VARIANTS.panel;
  return '<div class="' + classes + (o.className ? ' ' + o.className : '') + '">' + esc(message) + '</div>';
}

// Inline tone-colored notice box (e.g. PM comment callouts). Toast stays window.ordoToast.
function Notice(message, tone){
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  return '<div class="rounded-lg border px-3 py-2 text-[12px] ' + moduleToneClass(tone) + '">' + esc(message) + '</div>';
}

// Compat wrapper: keeps the existing progressTrackHtml(label, approved, total, caption) global.
function progressTrackHtml(label, approved, total, caption){
  return ProgressTrack(label, approved, total, caption);
}

window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
  MetricCard,
  ProgressTrack,
  EmptyState,
  Notice,
  progressTrackHtml
});
