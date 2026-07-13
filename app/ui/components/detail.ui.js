// UI COMPONENT LAYER - MODULE CARD DETAIL PRIMITIVES
// Shared detail-pane fragments previously duplicated across admin/worker/client screens:
// header, meta grid, QC list, work log list, attachment list, comment list,
// section wrapper, and action toolbar. Admin consumes these first (round 6);
// worker/client migrate in rounds 8-10. Class lists are complete literals.

function DetailHeader(card, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const badge = o.badgeHtml || statusBadgeHtml(card.status);
  const sub = o.subText ? '<p class="text-[13px] text-tx-secondary mt-2">' + esc(o.subText) + '</p>' : '';
  return '<div class="flex items-start justify-between gap-3"><div><p class="text-[11px] text-tx-tertiary">' + esc(o.topText || '') + '</p><h2 class="text-[20px] lg:text-[22px] font-semibold mt-1">' + esc(card.module) + '</h2>' + sub + '</div>' + badge + '</div>';
}

function MetaGrid(pairs, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const wrapCls = o.margin === 'bottom'
    ? 'grid grid-cols-2 lg:grid-cols-3 gap-3 mb-5'
    : 'grid grid-cols-2 lg:grid-cols-3 gap-3 mt-5';
  const tiles = (pairs || []).map(function(pair){
    return '<div class="rounded-xl border border-bd-default bg-bg-secondary p-3"><dt class="text-[11px] text-tx-tertiary">' + esc(pair[0]) + '</dt><dd class="text-[13px] font-semibold mt-1">' + esc(pair[1]) + '</dd></div>';
  }).join('');
  return '<dl class="' + wrapCls + '">' + tiles + '</dl>';
}

function QcList(items, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const list = Array.isArray(items) ? items : [];
  const empty = '<li class="py-2 text-[13px] text-tx-tertiary">' + esc(o.emptyText || '등록된 QC 체크리스트가 없습니다.') + '</li>';
  if (o.editable) {
    const attr = o.inputAttr || 'data-worker-qc-index';
    return list.map(function(item, i){
      return '<label class="flex items-center justify-between gap-3 py-2 text-[13px]"><span>' + esc(item.label) + '</span><input type="checkbox" ' + attr + '="' + i + '" ' + (item.passed ? 'checked' : '') + ' class="w-4 h-4 rounded border-bd-default text-brand-primary"></label>';
    }).join('') || '<div class="py-2 text-[13px] text-tx-tertiary">' + esc(o.emptyText || '등록된 QC 체크리스트가 없습니다.') + '</div>';
  }
  const checkedLabel = o.checkedLabel || '체크';
  return list.map(function(item){
    return '<li class="flex items-center justify-between gap-3 py-2 text-[13px]"><span>' + esc(item.label) + '</span><span class="text-[11px] font-semibold ' + (item.passed ? 'text-st-okfg' : 'text-st-critfg') + '">' + (item.passed ? checkedLabel : '미체크') + '</span></li>';
  }).join('') || empty;
}

function WorkLogList(logs, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const displayDate = window.ORDO_UI_COMPONENTS.displayDate;
  const list = Array.isArray(logs) ? logs : [];
  return list.map(function(log){
    const text = log.text || ((log.hours || 0) + 'h 기록');
    return '<li class="py-2 text-[13px]"><div class="text-[11px] text-tx-tertiary">' + esc(displayDate(log.date)) + '</div><div class="text-tx-secondary mt-0.5">' + esc(text) + '</div></li>';
  }).join('') || '<li class="py-2 text-[13px] text-tx-tertiary">' + esc(o.emptyText || '작업 기록이 없습니다.') + '</li>';
}

// Preview item (image inline / download row) — absorbed from the client approvals
// attachmentPreviewHtml helper.
function AttachmentPreviewItem(file){
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const name = file?.name || 'file';
  const url = file?.url || '#';
  const date = file?.date || '-';
  const isImage = /\.(png|jpe?g|webp|gif|svg)$/i.test(name) || /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(url);
  if (isImage && url !== '#') return '<figure class="rounded-xl border border-bd-default overflow-hidden bg-bg-secondary"><img src="' + esc(url) + '" alt="' + esc(name) + '" class="w-full max-h-[240px] object-contain bg-white"><figcaption class="px-3 py-2 text-[12px] text-tx-secondary flex items-center justify-between gap-2"><span>' + esc(name) + '</span><span>' + esc(date) + '</span></figcaption></figure>';
  return '<a href="' + esc(url) + '" download class="flex items-center justify-between gap-3 rounded-lg border border-bd-default bg-bg-secondary px-3 py-2 text-[13px] hover:bg-white"><span>📎 ' + esc(name) + '</span><span class="text-[11px] text-tx-tertiary">' + esc(date) + ' · 다운로드</span></a>';
}

function AttachmentList(files, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const list = Array.isArray(files) ? files : [];
  if (o.preview) {
    return list.map(AttachmentPreviewItem).join('')
      || '<div class="rounded-lg border border-dashed border-bd-default bg-bg-secondary p-4 text-[13px] text-tx-tertiary">' + esc(o.emptyText || '등록된 산출물이 없습니다.') + '</div>';
  }
  return list.map(function(a){
    return '<a href="' + esc(a.url || '#') + '" class="flex items-center justify-between gap-3 py-2 text-[13px] hover:text-brand-primary"><span>📎 ' + esc(a.name) + '</span><span class="text-[11px] text-tx-tertiary">' + esc(a.date || '-') + '</span></a>';
  }).join('') || '<div class="py-2 text-[13px] text-tx-tertiary">' + esc(o.emptyText || '첨부 산출물이 없습니다.') + '</div>';
}

function CommentList(comments, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const dateRank = window.ORDO_UI_COMPONENTS.dateRank;
  const displayDate = window.ORDO_UI_COMPONENTS.displayDate;
  const list = Array.isArray(comments) ? comments : [];
  return list.slice().sort(function(a, b){ return dateRank(a.date) - dateRank(b.date); }).map(function(cm){
    return '<article class="py-3"><div class="flex items-center justify-between gap-3 text-[11px] text-tx-tertiary"><span>' + esc(cm.author || cm.role || 'comment') + '</span><span>' + esc(displayDate(cm.date)) + '</span></div><p class="text-[13px] text-tx-secondary mt-1 leading-relaxed">' + esc(cm.text) + '</p></article>';
  }).join('') || '<div class="py-3 text-[13px] text-tx-tertiary">' + esc(o.emptyText || '코멘트가 없습니다.') + '</div>';
}

function DetailSection(title, bodyHtml, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  // Margin variants match the existing screens: admin comment header uses mb-1,
  // worker action headers use mb-2; plain titles default to mb-2 (worker comments use mb-1).
  const headerRowCls = o.headerMargin === 'mb-2'
    ? 'flex items-center justify-between gap-3 mb-2'
    : 'flex items-center justify-between gap-3 mb-1';
  const titleCls = o.titleMargin === 'mb-1'
    ? 'text-[13px] font-semibold mb-1'
    : (o.titleMargin === 'mb-3' ? 'text-[13px] font-semibold mb-3' : 'text-[13px] font-semibold mb-2');
  const tag = o.titleTag || 'h3'; // client modal sections use h4
  const header = o.headerActionHtml
    ? '<div class="' + headerRowCls + '"><' + tag + ' class="text-[13px] font-semibold">' + esc(title) + '</' + tag + '>' + o.headerActionHtml + '</div>'
    : '<' + tag + ' class="' + titleCls + '">' + esc(title) + '</' + tag + '>';
  const sectionCls = o.className ? 'rounded-xl border border-bd-default p-4 ' + o.className : 'rounded-xl border border-bd-default p-4';
  return '<section class="' + sectionCls + '">' + header + bodyHtml + '</section>';
}

// Action toolbar. layout 'wrap' (admin detail) or 'stack' (worker/client detail).
// Button variants keep the exact class lists used by each screen today.
const ORDO_ACTION_BUTTON_CLASSES = {
  wrap: {
    default: 'h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center gap-1.5',
    warn: 'h-10 px-4 rounded-lg border border-st-warnbd bg-st-warnbg text-st-warnfg hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center gap-1.5',
    primary: 'h-10 px-4 rounded-lg bg-brand-primary text-white hover:bg-brand-hover text-[13px] font-semibold inline-flex items-center gap-1.5'
  },
  stack: {
    default: 'h-10 px-4 rounded-lg border border-bd-default hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5',
    warn: 'h-10 px-4 rounded-lg border border-st-warnbd bg-st-warnbg text-st-warnfg hover:bg-bg-secondary text-[13px] font-semibold inline-flex items-center justify-center gap-1.5',
    primary: 'h-10 px-4 rounded-lg bg-brand-primary hover:bg-brand-hover text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5'
  }
};
const ORDO_ACTION_TOOLBAR_CLASSES = {
  wrap: 'mt-5 flex flex-wrap justify-end gap-2',
  stack: 'mt-5 flex flex-col sm:flex-row sm:justify-end gap-2'
};

function ActionToolbar(buttons, opts){
  const o = opts || {};
  const esc = window.ORDO_UI_COMPONENTS.escapeHtml;
  const layout = o.layout === 'stack' ? 'stack' : 'wrap';
  const items = (buttons || []).map(function(btn){
    const cls = ORDO_ACTION_BUTTON_CLASSES[layout][btn.variant || 'default'] || ORDO_ACTION_BUTTON_CLASSES[layout].default;
    const attr = btn.attr ? ' ' + btn.attr + '="' + esc(btn.value) + '"' : '';
    const icon = btn.icon ? '<i data-lucide="' + esc(btn.icon) + '" class="w-4 h-4"></i>' : '';
    return '<button type="button"' + attr + ' class="' + cls + '">' + icon + esc(btn.label) + '</button>';
  }).join('');
  return '<div class="' + ORDO_ACTION_TOOLBAR_CLASSES[layout] + '">' + items + '</div>';
}

window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
  DetailHeader,
  MetaGrid,
  QcList,
  WorkLogList,
  AttachmentList,
  AttachmentPreviewItem,
  CommentList,
  DetailSection,
  ActionToolbar
});
