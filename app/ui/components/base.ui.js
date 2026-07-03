// UI COMPONENT LAYER - BASE HELPERS
// Canonical escape/format/date/route utilities shared by ORDO_UI_COMPONENTS factories
// and the existing screen layers. Loaded before workspace.ui.js and all screen files.
// Screen files keep their original global function names as thin delegates to this file,
// so load-order coupling between screen files is removed without changing behavior.
(function(){
  function escapeHtml(v){
    return String(v == null ? '' : v).replace(/[&<>"']/g, function(ch){
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[ch];
    });
  }

  function cx(){
    return Array.prototype.filter.call(arguments, Boolean).join(' ');
  }

  function fallbackText(v, fallback){
    const text = String(v == null ? '' : v).trim();
    return text || (fallback == null ? '-' : fallback);
  }

  function safePct(part, total){
    return total ? Math.round((part / total) * 100) : 0;
  }

  function todayDateText(){
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function nowDisplayText(){
    const d = new Date();
    return todayDateText() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function dateRank(v){
    const t = Date.parse(String(v || ''));
    return Number.isFinite(t) ? t : 0;
  }

  function displayDate(v){
    if (!v) return '-';
    return String(v).slice(0, 16).replace('T', ' ');
  }

  function routeParams(){
    return new URLSearchParams((location.hash || '').split('?').slice(1).join('?'));
  }

  window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
    escapeHtml,
    cx,
    fallbackText,
    safePct,
    todayDateText,
    nowDisplayText,
    dateRank,
    displayDate,
    routeParams
  });
})();
