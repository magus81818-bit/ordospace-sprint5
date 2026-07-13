// UI COMPONENT LAYER - MODULE CARD LIST ITEM
// Single factory for the ModuleCard summary card that previously existed in four copies:
//   moduleCard (workspace.ui.js), adminCardListItemHtml (admin screen),
//   workerCardSummaryHtml (worker screen), projectModuleCard (client screen).
// Options absorb the differences between those copies:
//   tone              - precomputed tone; defaults to moduleTone(card) (admin passes overdue-aware tone)
//   tag               - 'button' (list panes) | 'article' (dashboard/timeline cards)
//   interactive       - article only: adds role="button"/tabindex/cursor/focus ring (client timeline)
//   dataAttr          - attribute name that receives the card id (e.g. 'data-admin-card-id')
//   selected          - button only: selected border/background state
//   metaParts         - array of plain strings for the meta line; default [spec, dial]
//   truncateFooterLeft- admin list adds `truncate` to the footer left span
// Class lists are complete literals (Tailwind content scan safe). Output is byte-identical
// to the legacy renderers for each option combination.

function ModuleCardListItem(card, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const t = o.tone || moduleTone(card);
  const person = ORDO_MODULE_PEOPLE[card.assignedTo || 'unassigned'] || ORDO_MODULE_PEOPLE.unassigned;
  const qc = card.qcChecklist || [];
  const pass = qc.filter(function(x){ return x.passed; }).length;
  const d = moduleDays(card.dueDate);
  const due = d == null ? 'D-?' : (d < 0 ? 'D+' + Math.abs(d) : 'D-' + d);
  const meta = (o.metaParts || [card.spec, card.dial]).map(esc).join(' · ');
  const dataAttr = o.dataAttr ? ' ' + o.dataAttr + '="' + esc(card.id) + '"' : '';

  let open, close;
  if ((o.tag || 'button') === 'button') {
    const stateCls = o.selected ? 'border-brand-primary bg-bg-secondary' : 'border-bd-default bg-white';
    open = '<button type="button"' + dataAttr + ' class="w-full text-left ordo-c-module-card action-card group relative border ' + stateCls + ' rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50">';
    close = '</button>';
  } else if (o.interactive) {
    open = '<article' + dataAttr + ' role="button" tabindex="0" class="ordo-c-module-card action-card group relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/50">';
    close = '</article>';
  } else {
    open = '<article class="ordo-c-module-card action-card group relative bg-white border border-bd-default rounded-xl pl-5 pr-4 py-4 hover:border-bd-emphasis shadow-subtle">';
    close = '</article>';
  }

  const footerLeftOpen = o.truncateFooterLeft ? '<span class="truncate">' : '<span>';

  return open
    + '<span class="bar-l ' + moduleDot(t) + '"></span>'
    + '<div class="flex items-center gap-2 mb-1 flex-wrap">' + statusBadgeHtml(card.status, t) + '<span class="text-[12px] text-tx-tertiary truncate">' + meta + '</span></div>'
    + '<h3 class="text-[14px] text-tx-primary font-semibold leading-snug">' + esc(card.module) + '</h3>'
    + '<div class="flex items-center justify-between gap-2 mt-2 text-[12px] text-tx-secondary">' + footerLeftOpen + esc(person.name) + ' · MH ' + esc(card.mhActual) + '/' + esc(card.mhEstimate) + ' · ' + esc(due) + '</span><span class="text-tx-tertiary whitespace-nowrap">QC ' + pass + '/' + qc.length + ' · 📎' + ((card.attachments || []).length) + ' · 💬' + ((card.comments || []).length) + '</span></div>'
    + close;
}

window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
  ModuleCardListItem
});
