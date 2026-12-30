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
var P = ['fg','cu','dn','ws','ch','wsp','nb','gp','hg','tf','sy','an','wl','ml','sp','wh','pz','sm','hr','mm','mn','pp','bk','g2','cd','mz','rv','dr','sn','sl','cp','bn','fx','cv'];

var css = '';
P.forEach(function(p){
  css += 'html body .'+p+'-root.'+p+'-root.'+p+'-root{background-color:var(--felt-3) !important;'+
         'background-image:var(--felt-grad) !important;box-shadow:inset 0 0 0 2000px transparent !important}'+
         'html body .'+p+'-root::before{background:none !important;opacity:0 !important}'+
         /* الطبقات الداخلية كانت بتحط أسود فوق الجوخ */
         'html body .'+p+'-root .'+p+'-stage.'+p+'-stage,html body .'+p+'-root .'+p+'-top.'+p+'-top,'+
         'html body .'+p+'-root .'+p+'-wrap.'+p+'-wrap,html body .'+p+'-root .'+p+'-area.'+p+'-area{'+
           'background:transparent !important;background-image:none !important}'+
         /* الشريط العلوي كان أسود فحمي وبيفصل الشاشة نصين */
         'html body .'+p+'-root .'+p+'-top.'+p+'-top{background:linear-gradient(180deg,rgba(20,83,58,.92),rgba(11,51,38,.98)) !important;'+
           'background-image:linear-gradient(180deg,rgba(20,83,58,.92),rgba(11,51,38,.98)) !important;border-bottom:1px solid rgba(243,197,106,.35) !important}'+
         'html body .'+p+'-root .'+p+'-name{color:var(--gold) !important;text-shadow:0 2px 6px rgba(0,0,0,.55) !important;'+
           'margin-top:10px !important;font-size:clamp(19px,2.6vh,24px) !important;line-height:1.5 !important}'+
         /* الشريط المكرر تحت: شريط التقدّم بيتكرر مع شريحة «سؤال ٢/١٠» */
         'html body .'+p+'-root .'+p+'-track.'+p+'-track{display:none !important}'+
         'html body .'+p+'-root .'+p+'-o.'+p+'-o{font-size:clamp(30px,4.2vh,36px) !important;line-height:1.2 !important}'+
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

/* ---------- الهوم: ترتيب وألوان، مش تجميل ---------- */
css +=
  /* الخلفية: جوخ غامق دافي بدل التدرج البمبي */
  'html body .cafe-root.cafe-root{background:linear-gradient(180deg,#14533A 0%,#0B3326 100%) !important;'+
  'background-image:linear-gradient(180deg,#14533A 0%,#0B3326 100%) !important}'+
  'html body .cafe-home.cafe-home,html body .cafe-lobby.cafe-lobby{background:transparent !important;background-image:none !important}'+
  /* البانر الكبير كان بيكرر «ألعاب الطاولة ١٤» وفيه «العب دلوقتي» */
  'html body .lb-hero.lb-hero{display:none !important}'+
  /* كروت الفئات: خلفية صلبة + إطار دهبي + خط كبير، مش صورة ورا النص */
  'html body .lb-chip.lb-chip{background:linear-gradient(180deg,#1E6B4A,#14533A) !important;'+
  'background-image:linear-gradient(180deg,#1E6B4A,#14533A) !important;'+
  'border:2px solid rgba(243,197,106,.6) !important;border-radius:18px !important;'+
  'min-height:88px !important;color:#FFF6E2 !important;display:flex !important;'+
  'align-items:center !important;justify-content:center !important;'+
  'font:900 24px Tajawal,Cairo,system-ui,sans-serif !important;'+
  'box-shadow:0 10px 24px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.16) !important}'+
  'html body .lb-chip.lb-chip.on{background:linear-gradient(180deg,#FFE9A8,#E7B24E) !important;'+
  'background-image:linear-gradient(180deg,#FFE9A8,#E7B24E) !important;color:#22160A !important;'+
  'border-color:#B8862B !important}'+
  /* الشريط السفلي: صف واحد بيتزحلق بدل صفين مزدحمين */
  'html body .lb-foot.lb-foot{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;'+
  'gap:10px !important;padding-bottom:6px !important;-webkit-overflow-scrolling:touch !important}'+
  'html body .lb-foot.lb-foot .lb-fbtn{flex:0 0 auto !important;min-width:104px !important;'+
  'background:rgba(11,51,38,.92) !important;border:1px solid rgba(243,197,106,.45) !important;'+
  'color:#FFE9A8 !important;border-radius:14px !important;font-weight:800 !important}'+
  'html body .lb-foot.lb-foot .lb-fbtn.on{background:linear-gradient(180deg,#FFE9A8,#E7B24E) !important;color:#22160A !important}';

var st=document.createElement('style');
st.id='cafe-palette';
st.textContent = VARS + css;
document.head.appendChild(st);
})();
