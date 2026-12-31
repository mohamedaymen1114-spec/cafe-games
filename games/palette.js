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
  /* كارت الفئة: الصورة تغطي جنب الكارت بالكامل + تدرّج غامق من ناحية النص */
  'html body .lb-chip.lb-chip{position:relative !important;display:block !important;overflow:hidden !important;'+
  'min-height:150px !important;height:150px !important;padding:0 !important;text-align:right !important;'+
  'border-radius:20px !important}'+
  'html body .lb-chip .lb-cat-art{position:absolute !important;top:0 !important;right:0 !important;bottom:0 !important;'+
  'left:auto !important;width:42% !important;height:100% !important;max-width:none !important;object-fit:cover !important;'+
  'border:0 !important;border-radius:0 !important;box-shadow:none !important;display:block !important}'+
  'html body .lb-chip::after{content:"" !important;position:absolute !important;inset:0 !important;pointer-events:none !important;'+
  'background:linear-gradient(90deg,rgba(9,44,32,.97) 0%,rgba(9,44,32,.88) 34%,rgba(9,44,32,.35) 62%,rgba(9,44,32,0) 84%) !important}'+
  'html body .lb-chip .lb-cat-tx{position:absolute !important;top:0 !important;left:0 !important;width:60% !important;'+
  'height:100% !important;display:flex !important;flex-direction:column !important;justify-content:center !important;'+
  'align-items:flex-start !important;gap:6px !important;padding:0 20px !important;z-index:2 !important;box-sizing:border-box !important}'+
  'html body .lb-chip .lb-cat-tx b{font:900 26px/1.25 Tajawal,Cairo,sans-serif !important;color:#FFF6E2 !important;'+
  'text-shadow:0 2px 8px rgba(0,0,0,.6) !important;white-space:nowrap !important}'+
  'html body .lb-chip .lb-cat-sub{font:700 14px/1.3 Tajawal,Cairo,sans-serif !important;color:rgba(255,246,226,.82) !important;'+
  'font-style:normal !important;white-space:normal !important;display:block !important;max-width:100% !important;'+
  'overflow-wrap:break-word !important}'+
  /* الشريط العلوي: خلفية الصفحة كانت سودة (#0B0803) وباينة من ورا .lb-top */
  'html.cafe-nobuild,html.cafe-nobuild body,body{background:#0B3326 !important;background-image:none !important}'+
  'html body .lb-top.lb-top{background:linear-gradient(180deg,rgba(30,107,74,.96),rgba(11,51,38,.98)) !important;'+
  'border-bottom:1px solid rgba(243,197,106,.35) !important;border-radius:0 0 18px 18px !important}'+
  /* سكرول رأسي حقيقي: المحتوى يكبر والحاوية هي اللي بتسكرول */
  /* الهوم كله سكرول رأسي واحد: الشريط العلوي ثابت فوق، والشريط السفلي ثابت تحت */
  /* الهوم: إطار ثابت بين الشريطين، والمحتوى بيسكرول جواه — مفيش حاجة بتمر من ورا الشريط */
  'html body .cafe-home.cafe-home{display:flex !important;flex-direction:column !important;position:fixed !important;'+
  'top:64px !important;bottom:82px !important;left:0 !important;right:0 !important;overflow-y:auto !important;overflow-x:hidden !important;'+
  'height:auto !important;max-height:none !important;box-sizing:border-box !important;z-index:1 !important}'+
  'html body .lb-top.lb-top{position:fixed !important;top:0 !important;left:0 !important;right:0 !important;z-index:60 !important;'+
  'flex:0 0 auto !important;background:#0B3326 !important;background-image:linear-gradient(180deg,#14533A,#0B3326) !important;'+
  'box-shadow:0 3px 14px rgba(0,0,0,.55) !important;border-bottom:1px solid rgba(243,197,106,.4) !important}'+
  'html body .lb-foot.lb-foot{position:fixed !important;bottom:0 !important;left:0 !important;right:0 !important;z-index:60 !important;'+
  'flex:0 0 auto !important;background:#0B3326 !important;background-image:linear-gradient(0deg,#0B3326,#14533A) !important;'+
  'border-top:1px solid rgba(243,197,106,.4) !important;box-shadow:0 -3px 14px rgba(0,0,0,.55) !important;padding:8px 12px !important}'+
  'html body .lb-stage.lb-stage{height:auto !important;max-height:none !important;flex:0 0 auto !important;overflow:visible !important}'+
  'html body .lb-top.lb-top::before{content:"Money Cafe Games" !important;order:-1 !important;flex:0 0 auto !important;'+
  'font:900 17px/1.2 Tajawal,Cairo,sans-serif !important;color:#FFE9A8 !important;direction:ltr !important;'+
  'white-space:nowrap !important;letter-spacing:.2px !important;text-shadow:0 2px 6px rgba(0,0,0,.6) !important;'+
  'margin:0 10px 0 0 !important}'+
  'html body .lb-promo.lb-promo{margin-top:0 !important;margin-bottom:8px !important}'+
  'html body .lb-groups.lb-groups{padding-bottom:0 !important;margin-bottom:0 !important}'+
  'html body .lb-groups.lb-groups > *:empty{display:none !important}'+
  'html body .lb-chips.lb-chips > .lb-chip:last-child{grid-column:1 / -1 !important}'+
  'html body .lb-groups.lb-groups{padding-top:0 !important;margin-top:0 !important;gap:14px !important}'+
  'html body .lb-secs.lb-secs{gap:12px !important;padding-bottom:6px !important}'+
  'html body .lb-rowwrap.lb-rowwrap{overflow:visible !important;height:auto !important;max-height:none !important;'+
  'flex:0 0 auto !important;min-height:0 !important;padding-bottom:8px !important}'+
  '@media (min-width:900px) and (orientation:landscape){html body .lb-chips.lb-chips{grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:12px !important}}'+
  'html body .lb-secs.lb-secs{height:auto !important;max-height:none !important;overflow:visible !important}'+
  'html body .lb-promo.lb-promo{display:grid !important;grid-template-columns:1fr 1fr !important;gap:10px !important;'+
  'width:100% !important;max-width:100% !important;box-sizing:border-box !important;padding:0 10px !important;'+
  'height:auto !important;flex:0 0 auto !important;overflow:hidden !important}'+
  'html body .lb-promo .lb-promo-card{width:100% !important;max-width:100% !important;box-sizing:border-box !important;overflow:hidden !important}'+
  'html body .cafe-home .lb-stage,html body .cafe-home .lb-rowwrap{width:100% !important;max-width:100% !important;'+
  'box-sizing:border-box !important;overflow-x:hidden !important}'+
  'html body .cafe-home .lb-promo,html body .cafe-home .lb-promo *{max-width:100% !important;box-sizing:border-box !important}'+
  'html body .cafe-snd,html body .cafe-sound,html body [class*="snd-btn"]{top:8px !important;bottom:auto !important;'+
  'left:8px !important;opacity:.75 !important}';

var CATS = [
  ['ألعاب الطاولة','assets/cards/card-backgammon.webp','شيش، دومينو، لودو'],
  ['ألعاب الورق','assets/cards/card-tarneeb.webp','طرنيب، كوتشينة، ورق'],
  ['مسابقات','assets/cab-wheel.webp','عواصم، أعلام، معلومات'],
  ['ألعاب الكلمات','assets/art/card_memory.jpg','كلمة، حروف، وصل'],
  ['أركيد ورياضة','assets/cab-kora.webp','بولينج، دارت، كرة'],
  ['ألعاب مصغرة','assets/cards/card-xo.webp','إكس أو، ذاكرة، ألغاز'],
  ['كل الألعاب','assets/art/hero_domino.jpg','كل حاجة في مكان واحد']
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

function fixSoundBtn(){
  var bs = document.querySelectorAll('button,div[role="button"]');
  for (var i=0;i<bs.length;i++){
    var b = bs[i], c = getComputedStyle(b), r = b.getBoundingClientRect();
    if (c.position === 'fixed' && r.width > 8 && r.width < 70 && r.height < 70){
      b.style.setProperty('top','auto','important');
      b.style.setProperty('bottom','84px','important');
      b.style.setProperty('left','10px','important');
      b.style.setProperty('right','auto','important');
    }
  }
}
function moreSheet(){
  var s = document.createElement('div'); s.className='lb-more-sheet';
  var box = document.createElement('div'); box.className='lb-more-box';
  var h = document.createElement('div'); h.className='lb-more-h'; h.textContent='المزيد';
  var grid = document.createElement('div'); grid.className='lb-more-grid';
  var cl = document.createElement('button'); cl.className='lb-more-close'; cl.textContent='إغلاق';
  box.appendChild(h); box.appendChild(grid); box.appendChild(cl); s.appendChild(box);
  document.body.appendChild(s);
  cl.addEventListener('click', function(){ s.remove(); });
  s.addEventListener('click', function(e){ if (e.target === s) s.remove(); });
  return grid;
}
function trimFoot(){
  var foot = document.querySelector('.lb-foot');
  if (!foot || foot.getAttribute('data-trim') === '1') return;
  var btns = [].slice.call(foot.querySelectorAll('.lb-fbtn'));
  if (btns.length <= 5) return;
  var keep = btns.slice(0,4), rest = btns.slice(4);
  rest.forEach(function(b){ b.style.setProperty('display','none','important'); });
  var more = document.createElement('button');
  more.className = 'lb-fbtn lb-more';
  more.innerHTML = '<span>المزيد</span>';
  more.addEventListener('click', function(){
    var g = moreSheet();
    rest.forEach(function(b){ b.style.setProperty('display','flex','important'); g.appendChild(b); });
  });
  foot.appendChild(more);
  foot.setAttribute('data-trim','1');
}

function brandTop(){
  var top = document.querySelector('.lb-top');
  if (!top || top.querySelector('.lb-brand')) return;
  var b = document.createElement('div');
  b.className = 'lb-brand';
  b.innerHTML = '<b>Money Cafe Games</b><i>ألعاب الكافيه</i>';
  top.insertBefore(b, top.firstChild);
}


function frameHome(){
  var t=document.querySelector('.lb-top'), f=document.querySelector('.lb-foot'), h=document.querySelector('.cafe-home');
  if(!t||!h) return;
  var th=Math.round(t.getBoundingClientRect().height)||52;
  var fh=f?Math.round(f.getBoundingClientRect().height):64;
  h.style.setProperty('top',(th+1)+'px','important');
  h.style.setProperty('bottom',(fh+1)+'px','important');
  h.style.setProperty('background','#0B3326','important');
}

function homeBits(){ fixSoundBtn(); trimFoot(); frameHome(); }

function watchHome(){
  decorateCats(); homeBits();
  try{ new MutationObserver(function(){ decorateCats(); }).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setTimeout(function(){decorateCats();homeBits();},800); setTimeout(function(){decorateCats();homeBits();},2500);
  try{window.addEventListener('resize',frameHome);}catch(e){}
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchHome);
else watchHome();

css +=
  '.lb-more-sheet{position:fixed;inset:0;z-index:9998;background:rgba(4,20,14,.82);display:grid;place-items:center;padding:20px}'+
  '.lb-more-box{width:min(92vw,720px);max-height:80vh;overflow:auto;background:linear-gradient(180deg,#1E6B4A,#0B3326);'+
  'border:1px solid rgba(243,197,106,.55);border-radius:22px;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.6)}'+
  '.lb-more-h{font:900 20px/1.4 Tajawal,Cairo,sans-serif;color:#FFE9A8;text-align:center;margin-bottom:12px}'+
  '.lb-more-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}'+
  '.lb-more-grid .lb-fbtn{display:flex !important;min-width:0 !important;padding:14px 8px !important;'+
  'background:rgba(11,51,38,.92) !important;border:1px solid rgba(243,197,106,.45) !important;color:#FFE9A8 !important;'+
  'border-radius:14px !important;font-weight:800 !important;justify-content:center !important}'+
  '.lb-more-close{margin-top:14px;width:100%;padding:12px;border-radius:14px;border:1px solid rgba(243,197,106,.5);'+
  'background:linear-gradient(180deg,#FFE9A8,#E7B24E);color:#22160A;font:900 16px Tajawal,Cairo,sans-serif;cursor:pointer}';

var st=document.createElement('style');
st.id='cafe-palette';
css += '\n/* the home bar never sits on top of a game: the game owns the full screen */\n'
     + 'html body.in-game .lb-foot{display:none !important}\n'
     + 'html body.in-game .cafe-host{padding-bottom:0 !important}\n'
     /* النقطة الصغيرة بتاعة الاتصال كانت بتقعد فوق آخر كل لعبة */
     + 'html body.in-game .cafe-net-on{display:none !important}\n';
st.textContent = VARS + css;
document.head.appendChild(st);
})();
