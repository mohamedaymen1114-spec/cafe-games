/* الشاشة الرئيسية: شبكة مرتبة، تايلات أقسام شكلها 3D، وشريط سفلي مش راكب على الكروت */
(function(){
'use strict';
var CSS = [
/* the lobby scrolls: nothing is allowed to sit under the bottom bar */
'.cafe-home.cafe-lobby{overflow-y:auto !important;-webkit-overflow-scrolling:touch;',
'  padding-bottom:calc(92px + env(safe-area-inset-bottom)) !important}',
'.cafe-lobby .lb-secs{height:auto !important;overflow:visible !important;display:flex !important;',
'  flex-direction:column !important;gap:12px !important}',

/* section doors: two columns of gold-framed 3D tiles with a name plate */
'.cafe-lobby .lb-chips{display:grid !important;grid-template-columns:1fr 1fr !important;gap:10px !important;height:auto !important}',
'.cafe-lobby .lb-chips>*{position:relative !important;height:74px !important;min-height:0 !important;',
'  border-radius:16px !important;border:2px solid #F5C451 !important;padding:0 12px !important;',
'  display:flex !important;align-items:center !important;justify-content:center !important;',
'  font:900 14.5px/1.2 Tajawal,sans-serif !important;color:#FFF3D2 !important;text-align:center !important;',
'  background:linear-gradient(180deg,#3A63E8 0%,#23409F 55%,#1A2F7C 100%) !important;',
'  box-shadow:0 6px 0 rgba(0,0,0,.34),0 12px 22px rgba(0,0,0,.42),inset 0 2px 0 rgba(255,255,255,.32) !important;',
'  text-shadow:0 2px 5px rgba(0,0,0,.55) !important;overflow:hidden !important}',
'.cafe-lobby .lb-chips>*:active{transform:translateY(2px) !important;box-shadow:0 3px 0 rgba(0,0,0,.34) !important}',

/* the games grid: three compact cards per row, name on a plate, picture above */
'.cafe-lobby .lb-groups{display:flex !important;flex-direction:column !important;gap:14px !important;height:auto !important}',
'.cafe-lobby .lb-groups .lb-row,.cafe-lobby .lb-groups .lb-grid{display:grid !important;',
'  grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:10px !important;height:auto !important;overflow:visible !important}',
'.cafe-lobby .lb-groups .lb-card{flex:none !important;width:auto !important;min-width:0 !important;',
'  height:auto !important;min-height:0 !important;aspect-ratio:1/1.12 !important;border-radius:14px !important;',
'  overflow:hidden !important;border:1px solid rgba(245,196,81,.45) !important;',
'  box-shadow:0 8px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18) !important}',
'.cafe-lobby .lb-groups .lb-card .lb-plate,.cafe-lobby .lb-groups .lb-card .lb-name{',
'  font-size:11.5px !important;line-height:1.15 !important;padding:4px 6px !important}',

/* the bottom bar: one clean row of icons, never on top of the content */
'.cafe-lobby .lb-foot{position:fixed !important;left:0 !important;right:0 !important;bottom:0 !important;',
'  display:grid !important;grid-template-columns:repeat(6,1fr) !important;gap:2px 0 !important;',
'  padding:6px 4px calc(6px + env(safe-area-inset-bottom)) !important;height:auto !important;',
'  background:linear-gradient(180deg,rgba(8,14,34,.86),rgba(5,9,22,.98)) !important;',
'  border-top:2px solid rgba(245,196,81,.45) !important;z-index:40 !important}',
'.cafe-lobby .lb-foot .lb-fbtn{height:auto !important;padding:3px 0 !important;gap:2px !important}',
'.cafe-lobby .lb-foot .cafe-3d-ico{width:26px !important;height:26px !important}',
'.cafe-lobby .lb-foot .lb-flab{font-size:9px !important;line-height:1.1 !important}',

/* doors wear their section picture behind a dark scrim, so they read as doors not words */
'.cafe-lobby .lb-chips>*{background-size:cover !important;background-position:center !important}',

'.cafe-lobby .lb-chips>*:nth-child(1){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-tables.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(2){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-cards.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(3){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-cards.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(4){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-mini.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(5){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-mini.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(6){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-tables.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(7){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-all.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(8){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-all.webp") !important}',

/* the name plate is a bar of its own, so the text never sits on the picture */
'.cafe-lobby .lb-groups .lb-card{display:flex !important;flex-direction:column !important}',
'.cafe-lobby .lb-groups .lb-card .lb-plate,.cafe-lobby .lb-groups .lb-card .lb-name{',
'  position:relative !important;z-index:3 !important;margin-top:auto !important;width:100% !important;',
'  background:linear-gradient(180deg,rgba(6,10,20,.10),rgba(6,10,20,.88) 45%,rgba(4,7,15,.97)) !important;',
'  color:#FFF3D2 !important;font-weight:900 !important;text-shadow:0 2px 5px rgba(0,0,0,.9) !important}',
/* nothing hides under the bottom bar */
'.cafe-lobby .lb-groups{padding-bottom:104px !important}',
'.ge-root .ge-mid{max-height:30vh !important}',
/* a game takes the whole screen: the lobby's own bars get out of its way instead of
   sitting on top of the board */
'body.cg-playing .cafe-gbar{display:none !important}',
'body.cg-playing .cafe-lobby{display:none !important}',
'body.cg-playing .lb-rail{display:none !important}',
'body.cg-playing .cafe-practice-badge{bottom:8px !important}',
/* the player-stat quick icons are lobby furniture: inside a game the board owns the screen */
'body.cg-playing .ps-col,body.cg-playing .ps-row-btns{display:none !important}',
/* board games: the board takes every pixel it can, and the turn line rides on top of it
   instead of being pushed under the buttons */
'.rv-root{padding-bottom:0 !important;justify-content:center !important;gap:12px !important}',
/* محمد ٧:٢٤ص: أي لعبة لوحتها مربعة — اللوحة تاخد عرض الشاشة (هوامش ٢-٣٪) ومربعة،
   ومفيش فراغ ميت فوقها أو تحتها */
'.ch-board,.dr-board,.sd-board,.g2-board{flex:0 0 auto !important;width:min(97vw,calc(100vh - 200px)) !important;',
'  height:min(97vw,calc(100vh - 200px)) !important;max-width:97vw !important;max-height:calc(100vh - 200px) !important;',
'  aspect-ratio:1/1 !important;margin:0 auto !important;align-self:center !important}',
'.ch-root,.dr-root{justify-content:flex-start !important;gap:6px !important;padding:0 0 6px !important}',
'.sd-root{justify-content:flex-start !important;gap:6px !important;padding:0 0 6px !important}',
'html body .g2-root.g2-root{justify-content:space-between !important;gap:6px !important;padding:calc(46px + env(safe-area-inset-top)) 4px calc(8px + env(safe-area-inset-bottom)) !important}',
'html body .g2-stage.g2-stage{align-content:start !important;place-items:start center !important;gap:10px !important}',
'html body .g2-board.g2-board{width:min(97vw,calc(100vh - 300px)) !important;height:min(97vw,calc(100vh - 300px)) !important;',
'  max-width:none !important;max-height:none !important;aspect-ratio:1/1 !important;margin:0 auto !important}',
'html body .g2-stage.g2-stage{align-content:start !important;place-items:start center !important;gap:10px !important}',
'.rv-board{flex:0 0 auto !important;height:auto !important;width:min(97vw,calc(100vh - 190px)) !important;min-height:0 !important;',
'  max-height:100% !important;aspect-ratio:1/1 !important;margin:0 auto !important}',
'.rv-msg{position:relative !important;left:auto !important;transform:none !important;bottom:auto !important;',
'  z-index:9 !important;margin:0 auto !important;',
'  background:rgba(5,10,7,.74) !important;border:1px solid rgba(243,197,106,.45) !important;',
'  border-radius:999px !important;padding:6px 16px !important;white-space:nowrap !important}',
'.rv-tools{position:relative !important;left:auto !important;right:auto !important;transform:none !important;',
'  bottom:auto !important;z-index:9 !important;padding:0 !important;display:grid !important;',
'  grid-template-columns:repeat(3,1fr) !important;gap:8px !important;width:min(97vw,420px) !important}',
'.rv-btn{flex:0 0 auto !important;padding:11px 16px !important;border-radius:999px !important;font-size:13px !important}',
'.rv-score{position:absolute !important;left:14px !important;top:10px !important}',
/* the game's name sits on its own bar above the board, never behind it */
'.rv-top{position:absolute !important;top:0 !important;left:0 !important;right:0 !important;z-index:12 !important;min-height:48px !important;',
'  background:linear-gradient(180deg,rgba(4,8,6,.94),rgba(4,8,6,.66)) !important;',
'  border-bottom:1px solid rgba(243,197,106,.32) !important;padding:8px 12px 10px !important;',
'  box-shadow:0 8px 18px rgba(0,0,0,.45) !important}',
'.rv-name{font:900 17px \'Tajawal\',sans-serif !important;color:#FFD966 !important;',
'  text-shadow:0 2px 6px rgba(0,0,0,.85) !important;letter-spacing:.3px !important}',
'.rv-board{max-height:calc(100% - 120px) !important;margin:0 auto !important}',
/* every board game leaves room for its own status line and buttons: the board may never
   grow past the screen and push them off the bottom */
'.cafe-host [class*="-board"]{max-height:calc(100% - 84px) !important}',
'.cafe-host [class*="-msg"]:not(.rv-msg){position:relative !important;z-index:9 !important;',
'  background:rgba(4,8,6,.58) !important;border-radius:10px !important;margin:2px auto !important;',
'  max-width:min(92vw,520px) !important}',
'.cafe-host [class*="-actions"]{position:relative !important;z-index:9 !important}',




/* the action bar sits on its own opaque plate, so a scrolled settings row can never
   show through it and read as two things stacked */
'.ge-root .ge-bot{position:relative !important;z-index:6 !important;background:#070a09 !important}',

/* short screens: the game page becomes one scrolling sheet (flex column, every row at
   its natural height) so its settings and shop are always reachable, never clipped */
'@media (max-height:560px){',
'.ge-root{display:flex !important;flex-direction:column !important;align-items:stretch !important;',
'  overflow-y:auto !important;-webkit-overflow-scrolling:touch !important;gap:8px !important}',
'.ge-root>*{flex:0 0 auto !important}',
'.ge-root .ge-fill{overflow:visible !important;max-height:none !important;min-height:0 !important;height:auto !important}',
'.ge-root .ge-mid{max-height:16vh !important;min-height:0 !important}',
'.ge-root .ge-hero-wrap{min-height:0 !important}',
'}',
'@media (max-height:430px){.ge-root .ge-mid{display:none !important}}',
,

/* أربعة في صف على الشاشة الواسعة: البورد في النص تحت العنوان، زي الشطرنج والداما،
   مش مزنوق على حرف الشاشة وسايب نص الشاشة فاضي */
'@media (orientation:landscape) and (max-height:560px){',
'  .fl-root{display:flex !important;flex-direction:column !important;align-items:center !important;',
'    gap:4px !important;padding:6px 10px 4px !important}',
'  .fl-top{width:100% !important;padding:0 !important;justify-content:flex-start !important}',
'  .fl-board{grid-area:auto !important;flex:0 0 auto !important;',
'    height:calc(100vh - 96px) !important;max-height:calc(100% - 78px) !important;',
'    width:auto !important;aspect-ratio:1/1 !important;',
'    margin:0 auto !important;justify-self:auto !important;align-self:auto !important}',
'  .fl-msg{width:100% !important;padding:0 !important;min-height:0 !important;font-size:14px !important}',
'  .fl-actions{width:100% !important;padding:0 !important;margin-top:2px !important}',
'}',

/* إكس أو على الشاشة الواسعة: البورد في النص وواخد الارتفاع كله، وشريط الإيموجي مش ظاهر جوه اللعب */
'@media (orientation:landscape) and (max-height:560px){',
'  .xo-chat{display:none !important}',
'  .xo-stack{display:flex !important;flex-direction:column !important;align-items:center !important;',
'    justify-content:center !important;height:100% !important;max-height:100% !important;gap:6px !important}',
'  .xo-board{grid-column:auto !important;grid-row:auto !important;height:calc(100vh - 112px) !important;',
'    max-height:none !important;width:auto !important;aspect-ratio:1/1 !important;margin:0 auto !important}',
'  .xo-status{grid-column:auto !important;grid-row:auto !important;align-self:center !important;',
'    text-align:center !important;min-height:0 !important}',
'}',

/* دومينو على الشاشة الواسعة: شريط عدّاد الأرقام (pipStrip) كان قاعد على أزرار «ترتيب/اسحب»،
   اتنقل فوق فوق البورد في مكان فاضي ولبس خلفية عشان يتقرأ كعدّاد مش كأحجار */
'@media (orientation:landscape) and (max-height:560px){',
'  .dm-board .dm-strip{top:23% !important;left:50% !important;right:auto !important;',
'    transform:translateX(-50%) !important;z-index:5 !important;padding:3px 6px !important;',
'    border-radius:8px !important;background:rgba(4,10,8,.55) !important;',
'    box-shadow:0 2px 8px rgba(0,0,0,.35) !important}',
'}',

/* لودو: البورد كان بيتقص 84px زيادة عشان قاعدة «سيب مساحة لسطر الحالة» — لودو أصلاً
   حاطط الحالة والزهر في عمود جانبي، فمش محتاج المساحة دي. وكمان الإيموجي جوه اللعب */
'@media (orientation:landscape) and (max-height:560px){',
'  .cafe-host .ld-board{max-height:none !important}',
'}',
'body.cg-playing .cafe-emo-btn{display:none !important}',

].join('\n');
function inject(){
  if (document.getElementById('cg-homefix-css')) return;
  var st=document.createElement('style'); st.id='cg-homefix-css'; st.textContent=CSS;
  document.head.appendChild(st);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
else inject();
/* the lobby is repainted on every return, so keep the sheet at the end of <head> */
try {
  var mo = new MutationObserver(function(){ inject(); var st=document.getElementById('cg-homefix-css');
    if (st && st.parentNode && st.parentNode.lastChild !== st) st.parentNode.appendChild(st); });
  mo.observe(document.head, { childList:true });
} catch(e){}


/* محمد: مفيش حاجة اسمها «جيم جديد» جوه اللعبة — الزرار بيتشال من أي لعبة، والانسحاب بس هو اللي يفضل */
try {
  function killNewGame(){
    var host = document.querySelector('.cafe-host');
    if (!host) return;
    var bs = host.querySelectorAll('button');
    for (var i=0;i<bs.length;i++){
      var t = (bs[i].textContent || '').replace(/\s+/g,' ').trim();
      if (t === 'لعبة جديدة' || t === 'جولة جديدة' || t === '⟲ لعبة جديدة'){
        bs[i].parentNode && bs[i].parentNode.removeChild(bs[i]);
      }
    }
  }
  var host0 = document.querySelector('.cafe-host');
  if (host0){
    new MutationObserver(killNewGame).observe(host0, { childList:true, subtree:true });
  }
  setInterval(killNewGame, 900);
} catch(e){}

/* the game host is display:flex exactly while a game is on screen */
try {
  function syncPlaying(){
    var h = document.querySelector('.cafe-host');
    var on = !!(h && h.children.length && getComputedStyle(h).display !== 'none');
    if (document.body.classList.contains('cg-playing') !== on) document.body.classList.toggle('cg-playing', on);
  }
  var h0 = document.querySelector('.cafe-host');
  if (h0){
    new MutationObserver(syncPlaying).observe(h0, { attributes:true, attributeFilter:['style','class'], childList:true });
  }
  document.addEventListener('DOMContentLoaded', syncPlaying);
  setInterval(syncPlaying, 700);
} catch(e){}
})();
