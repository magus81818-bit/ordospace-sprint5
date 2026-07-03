// UI COMPONENT LAYER - SHEET/MODAL CONTROLLER
// Behavior helper for the hidden/aria-hidden overlay pattern used by index.html sheets
// (e.g. adminBulkCreateSheet). Markup shells stay static in index.html; this owns
// open/close state and close-button wiring only.

function SheetController(id){
  function el(){ return document.getElementById(id); }
  return {
    open: function(){
      const sheet = el();
      if (!sheet) return false;
      sheet.classList.remove('hidden');
      sheet.setAttribute('aria-hidden', 'false');
      return true;
    },
    close: function(){
      const sheet = el();
      if (!sheet) return false;
      sheet.classList.add('hidden');
      sheet.setAttribute('aria-hidden', 'true');
      return true;
    },
    bindClose: function(selector, handler){
      document.querySelectorAll(selector).forEach(function(btn){
        btn.onclick = handler;
      });
    }
  };
}

window.ORDO_UI_COMPONENTS = Object.assign(window.ORDO_UI_COMPONENTS || {}, {
  SheetController
});
