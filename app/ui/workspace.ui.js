// UI LAYER - WORKSPACE HELPERS
// Owns repeated ModuleCard/status/metric/toast helpers used by screen layers.

/* WORKSPACE UI HELPERS */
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

/* Client workspace screen renderers moved to app/screens/client-workspace.screen.js */

/* WORKSPACE TOAST HELPER */
function ordoToast(msg, tone){
  const el = document.createElement('div');
  const bg = tone==='crit'?'#EF4444':(tone==='ok'?'#10B981':'#1F2937');
  el.style.cssText = `position:fixed;left:50%;bottom:100px;transform:translateX(-50%);background:${bg};color:#fff;padding:10px 16px;border-radius:10px;font-size:13px;font-weight:600;z-index:140;box-shadow:0 10px 25px rgba(0,0,0,0.2);max-width:90vw;`;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=>{ el.style.transition='opacity .3s'; el.style.opacity='0'; setTimeout(()=>el.remove(),300); }, 2600);
}
window.ordoToast = ordoToast;
