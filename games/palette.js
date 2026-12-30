/* بالِت واحد للتطبيق كله: جوخ أخضر + دهبي + كريمي.
   محمد شكواه الأساسية «الألوان وحشة» — كل لعبة كانت بتحل ألوانها لوحدها،
   فالنتيجة كانت خليط: أسود، بمبي، ليلكي، كحلي. الملف ده بيوحّدهم من مكان واحد. */
(function(){
'use strict';
var VARS = ':root{'+
  '--felt-1:#1E6B4A;--felt-2:#14533A;--felt-3:#0B3326;'+
  '--gold:#F3C56A;--gold-deep:#D9A94C;--gold-soft:#FFE9A8;'+
  '--cream:#FFF6E2;--cream-2:#F0DFBA;--ink:#22160A;'+
  '--felt-grad:linear-gradient(180deg,#2E9068 0%,#1E6B4A 55%,#124A35 100%);'+
  '--gold-grad:linear-gradient(180deg,#FFE9A8 0%,#E7B24E 62%,#C9922F 100%);'+
'}';

/* الألعاب اللي كانت خلفيتها سودا/قريبة من السودا */
var P = ['fg','cu','dn','ws','ch','wsp','nb','gp','hg','tf','sy','an','wl','ml','sp','wh','pz','sm','hr','mm','mn','pp','bk','g2','cd','mz','rv','dr','sn','sl'];

var css = '';
P.forEach(function(p){
  css += 'html body .'+p+'-root.'+p+'-root.'+p+'-root{background-color:var(--felt-3) !important;'+
         'background-image:var(--felt-grad) !important;box-shadow:inset 0 0 0 2000px transparent !important}'+
         'html body .'+p+'-root::before{background:none !important;opacity:0 !important}'+
         /* الطبقات الداخلية كانت بتحط أسود فوق الجوخ */
         'html body .'+p+'-root .'+p+'-stage.'+p+'-stage,html body .'+p+'-root .'+p+'-top.'+p+'-top,'+
         'html body .'+p+'-root .'+p+'-wrap.'+p+'-wrap,html body .'+p+'-root .'+p+'-area.'+p+'-area{'+
           'background:transparent !important;background-image:none !important}'+
         'html body .'+p+'-root .'+p+'-name{color:var(--gold) !important;text-shadow:0 2px 6px rgba(0,0,0,.55) !important}'+
         'html body .'+p+'-root .'+p+'-box{background:rgba(11,51,38,.72) !important;border:1px solid rgba(243,197,106,.45) !important}'+
         'html body .'+p+'-root .'+p+'-box span{color:var(--gold-soft) !important}'+
         'html body .'+p+'-root .'+p+'-box b{color:var(--cream) !important}';
});

/* الهوم واللوبي: الجوخ بدل البمبي/البنفسجي */
css +=
  '.cafe-lobby{background:linear-gradient(180deg,rgba(20,83,58,.55) 0%,rgba(8,40,29,.92) 100%),url("assets/hall.webp") center/cover no-repeat !important}'+
  '.cafe-lobby .lb-id,.cafe-lobby .lb-coins,.cafe-lobby .lb-foot,.cafe-lobby .lb-fbtn,'+
  '.cafe-lobby .lb-tab:not(.on){background:rgba(11,51,38,.82) !important;border-color:rgba(243,197,106,.45) !important}'+
  '.cafe-lobby .lb-coins,.cafe-lobby .lb-coins b{color:var(--gold-soft) !important}'+
  '.cafe-lobby .lb-tab.on{background:var(--gold-grad) !important;color:var(--ink) !important}'+
  /* أي لوحة أو شريط في التطبيق لسه بيلون نفسه بمزاجه */
  '.cafe-host [class$="-tip"]{background:linear-gradient(180deg,rgba(11,51,38,.95),rgba(6,26,18,.95)) !important;'+
  'border:1px solid rgba(243,197,106,.5) !important;color:var(--cream) !important;font-size:16px !important}'+
  '.cafe-host [class$="-msg"]{color:var(--gold-soft) !important;font-size:16px !important}';

var st=document.createElement('style');
st.id='cafe-palette';
st.textContent = VARS + css;
document.head.appendChild(st);
})();
