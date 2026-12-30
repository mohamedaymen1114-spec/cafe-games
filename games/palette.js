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


/* ---------- الهوم: صور الفئات + سكرول رأسي نضيف ---------- */
css +=
  'html body .lb-chip.lb-chip{display:flex !important;align-items:center !important;justify-content:flex-start !important;'+
  'gap:14px !important;text-align:right !important;padding:10px 14px !important;min-height:88px !important}'+
  'html body .lb-chip .lb-cat-art{width:64px;height:64px;flex:0 0 64px;border-radius:16px;object-fit:cover;display:block;'+
  'border:1px solid rgba(243,197,106,.6);box-shadow:0 6px 14px rgba(0,0,0,.45)}'+
  'html body .lb-chip .lb-cat-tx{display:flex;flex-direction:column;gap:2px;align-items:flex-start;min-width:0}'+
  'html body .lb-chip .lb-cat-tx b{font:900 24px/1.25 Tajawal,Cairo,sans-serif;color:#FFF6E2;white-space:nowrap}'+
  'html body .lb-chip .lb-cat-sub{font:700 13px/1.2 Tajawal,Cairo,sans-serif;color:rgba(255,246,226,.74);font-style:normal;white-space:nowrap}'+
  'html body .lb-rowwrap.lb-rowwrap{overflow-y:auto !important;overflow-x:hidden !important;height:auto !important;'+
  'flex:1 1 auto !important;min-height:0 !important;padding-bottom:12px !important;-webkit-overflow-scrolling:touch}'+
  'html body .lb-promo.lb-promo{display:grid !important;grid-template-columns:1fr 1fr !important;gap:10px !important;'+
  'width:100% !important;max-width:none !important;box-sizing:border-box !important;padding:0 10px !important;'+
  'height:auto !important;flex:0 0 auto !important}'+
  'html body .lb-promo .lb-promo-card{width:100% !important;max-width:none !important;box-sizing:border-box !important}'+
  'html body .cafe-home .lb-stage,html body .cafe-home .lb-rowwrap{width:100% !important;max-width:100% !important;'+
  'box-sizing:border-box !important;overflow-x:hidden !important}'+
  'html body .cafe-home .lb-promo,html body .cafe-home .lb-promo *{max-width:100% !important;box-sizing:border-box !important}'+
  'html body .cafe-snd,html body .cafe-sound,html body [class*="snd-btn"]{top:auto !important;bottom:80px !important;'+
  'left:8px !important;opacity:.75 !important}';

var CATS = [
  ['ألعاب الطاولة','assets/cards/card-backgammon.webp','شيش، دومينو، لودو'],
  ['ألعاب الورق','assets/cards/card-tarneeb.webp','طرنيب، كوتشينة، ورق'],
  ['مسابقات','assets/cards/card-flags.webp','عواصم، أعلام، معلومات'],
  ['ألعاب الكلمات','assets/cards/card-wordle.webp','كلمة، حروف، وصل'],
  ['أركيد ورياضة','assets/cards/card-bowling.webp','بولينج، دارت، كرة'],
  ['ألعاب مصغرة','assets/cards/card-xo.webp','إكس أو، ذاكرة، ألغاز'],
  ['كل الألعاب','assets/cards/card-memory.webp','كل حاجة في مكان واحد']
];
function decorateCats(){
  var chips = document.querySelectorAll('.lb-chip');
  for (var i=0;i<chips.length;i++){
    var c = chips[i];
    if (c.getAttribute('data-cat') === '1') continue;
    var t = (c.textContent||'').trim();
    for (var j=0;j<CATS.length;j++){
      if (t.indexOf(CATS[j][0]) === 0){
        var img = document.createElement('img');
        img.className='lb-cat-art'; img.src=CATS[j][1]; img.alt=''; img.loading='lazy';
        var tx = document.createElement('span'); tx.className='lb-cat-tx';
        var b = document.createElement('b'); b.textContent = t;
        var it = document.createElement('i'); it.className='lb-cat-sub'; it.textContent = CATS[j][2];
        tx.appendChild(b); tx.appendChild(it);
        c.textContent = ''; c.appendChild(img); c.appendChild(tx);
        c.setAttribute('data-cat','1');
        break;
      }
    }
  }
}
function watchHome(){
  decorateCats();
  try{ new MutationObserver(function(){ decorateCats(); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setTimeout(decorateCats,800); setTimeout(decorateCats,2500);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchHome);
else watchHome();

var st=document.createElement('style');
st.id='cafe-palette';
st.textContent = VARS + css;
document.head.appendChild(st);
})();
