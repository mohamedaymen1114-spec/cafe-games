/* ============================================================
   الستايل العام: خلفيات ملونة غنية، حواف دهبي، لمعة، وأنيميشن.
   بيتحمّل آخر حاجة عشان يغلب أي ستايل قديم.
   ============================================================ */
(function(){
'use strict';
var CSS = `
/* ---------- خلفية ملونة غنية لكل شاشة ---------- */
.cafe-root,.cafe-home,.cafe-lobby,[class$="-root"],.cg-app{
  background-color:#5B1330 !important;
  background-image:
    radial-gradient(120% 80% at 50% -10%, rgba(255,226,150,.34) 0%, rgba(255,170,80,.10) 40%, rgba(0,0,0,0) 70%),
    radial-gradient(90% 70% at 100% 110%, rgba(190,40,95,.55) 0%, rgba(0,0,0,0) 62%),
    radial-gradient(80% 60% at 0% 105%, rgba(96,36,150,.50) 0%, rgba(0,0,0,0) 64%),
    repeating-linear-gradient(45deg, rgba(255,255,255,.035) 0 2px, rgba(255,255,255,0) 2px 9px),
    linear-gradient(160deg,#8A1B3E 0%,#9C2249 20%,#6E1A57 50%,#4A1470 76%,#2A0C46 100%) !important;
  background-attachment:fixed !important;
}
/* فينييت خفيف فوق كل شاشة */
.cafe-root::after,[class$="-root"]::after{
  content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:radial-gradient(125% 95% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.38) 100%);
}
/* everything inside a screen sits above its plate - except the plate itself, which must
   keep the absolute placement it was given, or it takes up layout room and pushes the
   screen's content off the bottom */
/* the selector stays at its original weight on purpose: a heavier one would beat the
   screens' own rules and turn their absolutely placed parts into normal flow */
.cafe-root>*,[class$="-root"]>*{position:relative;z-index:1;}
.cafe-plate,[class$="-plate"]{position:absolute !important;z-index:0 !important}

/* ---------- عنوان كل شاشة: دهبي متدرّج + حد غامق + توهج ---------- */
.lb-title,.h2-title,.fw-name,.rv-name,.fl-name,.sd-name,.ld-name,.mm-name,.cv-title,.game-title,
[class$="-name"]{
  font-weight:900 !important;
  line-height:1.45 !important;padding-block:.14em !important;overflow:visible !important;
  background:none !important;
  -webkit-background-clip:border-box !important;background-clip:border-box !important;
  color:#FFD75A !important;-webkit-text-fill-color:#FFD75A !important;
  -webkit-text-stroke:0 !important;
  text-shadow:0 2px 3px rgba(0,0,0,.65),0 0 10px rgba(255,196,80,.35);
}

/* ---------- بانل/كارت بحواف دهبي ولمعة ---------- */
.lb-sec,.lb-card,.lb-fbtn,.lb-railtab,.lb-coins,.lb-promo-card,.sec-card,.sec-intro,
.cv-mode,.cv-rowbtn,.ld-card,.mm-card,.fw-side,.rv-actions .rv-btn,.fl-btn,.sd-num{
  border:1.5px solid rgba(255,214,130,.78) !important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28), inset 0 -2px 6px rgba(0,0,0,.28),
             0 10px 22px rgba(0,0,0,.45), 0 0 0 1px rgba(0,0,0,.35) !important;
  border-radius:18px !important;
  position:relative;
  overflow:hidden;
}
.lb-sec::after,.lb-card::after,.lb-fbtn::after,.lb-railtab::after,.lb-promo-card::after,
.sec-card::after,.cv-mode::after,.ld-card::after{
  content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;
  background:linear-gradient(105deg,rgba(255,255,255,0) 36%,rgba(255,246,214,.30) 50%,rgba(255,255,255,0) 64%);
  transform:translateX(-130%);animation:cafeSweep 5.5s ease-in-out infinite;
}
@keyframes cafeSweep{0%,72%{transform:translateX(-130%)}88%,100%{transform:translateX(130%)}}

/* ---------- أزرار: ضغطة + لمعة ---------- */
.lb-fbtn,.lb-railtab,.cv-mode,.rv-btn,.fl-btn,.sd-num,.fw-btn,.mm-btn{
  transition:transform .12s ease, box-shadow .18s ease, filter .18s ease !important;
}
.lb-fbtn:active,.lb-railtab:active,.cv-mode:active,.rv-btn:active,.fl-btn:active,
.sd-num:active,.fw-btn:active,.mm-btn:active{transform:translateY(2px) scale(.985) !important;filter:brightness(1.12)}

/* ---------- دخول الكروت والباقلات بحركة ---------- */
@keyframes cafeIn{from{opacity:0;transform:translateY(16px) scale(.96)}to{opacity:1;transform:none}}
.lb-sec,.lb-card,.sec-card,.h2card,.cv-mode{animation:cafeIn .42s cubic-bezier(.2,.9,.3,1.2) both}
.lb-sec:nth-child(2),.lb-card:nth-child(2),.cv-mode:nth-child(2){animation-delay:.06s}
.lb-sec:nth-child(3),.lb-card:nth-child(3),.cv-mode:nth-child(3){animation-delay:.12s}
.lb-sec:nth-child(4),.lb-card:nth-child(4),.cv-mode:nth-child(4){animation-delay:.18s}
.lb-sec:nth-child(5),.lb-card:nth-child(5){animation-delay:.24s}

/* ---------- شريط الكوينز دهبي ---------- */
.lb-coins,.cv-chip{
  background:linear-gradient(180deg,rgba(255,231,160,.22),rgba(120,60,10,.35)) !important;
  border-color:rgba(255,214,130,.9) !important;
}
.lb-coins b,.cv-chip b{color:#FFE9A8 !important;text-shadow:0 0 10px rgba(255,196,80,.5)}

/* ---------- أسماء الكروت: دهبي واضح ----------
   القاعدة العامة فوق بتقصّ التدرّج على الحروف، وده بيشتغل مع النص العادي.
   اسم الكارت مقصوص بسطرين (display:-webkit-box + line-clamp)، وفي الحالة دي
   التدرّج مبيترسمش جوه الحروف فبتطلع غامقة. هنا الاسم بياخد لون دهبي صريح
   وظل غامق، فيبقى مقروء على البليتة الغامقة. */
.sec-card-name{
  background:none !important;-webkit-background-clip:border-box !important;background-clip:border-box !important;
  color:#FFE9A8 !important;-webkit-text-fill-color:#FFE9A8 !important;-webkit-text-stroke:0 !important;
  text-shadow:0 1px 2px rgba(0,0,0,.95),0 3px 10px rgba(0,0,0,.85) !important;
  filter:none !important;
}

/* ---------- كروت الألعاب: الصورة تملأ الكارت، والاسم مقروء فوقها ---------- */
.lb-gcard{overflow:hidden}
.lb-gcard-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;z-index:1;display:block}
/* no black bar under the picture any more: the name sits on the picture over a soft
   shadow, so the whole card is the game's own art */
.lb-gcard-plate{z-index:2 !important;height:46% !important;min-height:0 !important;align-items:flex-end !important;
  padding:0 6px 3px !important;
  background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.30) 42%,rgba(0,0,0,.78) 100%) !important;
  border-top:0 !important}
.lb-gcard-name{font-size:13px !important;background:none !important;
  -webkit-background-clip:border-box !important;background-clip:border-box !important;
  color:#FFF3D2 !important;-webkit-text-fill-color:#FFF3D2 !important;-webkit-text-stroke:0 !important;
  text-shadow:0 1px 2px #000,0 2px 8px rgba(0,0,0,.95) !important;filter:none !important}
/* six across and two rows: all twelve games on the screen at once, no row cut in
   half at the bottom, and each card is close to the shape of its own picture */
.lb-gamegrid{grid-template-columns:repeat(4,minmax(0,1fr)) !important;
  grid-template-rows:none !important;grid-auto-rows:150px !important;
  gap:10px !important;overflow-y:auto !important;overflow-x:hidden !important;
  align-content:start !important;padding-bottom:10px !important}
/* the home is a stack of family groups now: each group's grid is laid out by the rule
   above but the scrolling belongs to the wrapper, not to every group */
.lb-groups .lb-gamegrid{overflow:visible !important;flex:0 0 auto !important}
.lb-groups{scrollbar-width:thin}

@media (max-width:700px){
  .lb-gamegrid{grid-template-columns:repeat(3,minmax(0,1fr)) !important;
    grid-auto-rows:132px !important;gap:9px !important}
}

/* ---------- شاشة الدخول على الشاشات القصيرة ---------- */
/* the app is landscape: on a phone held sideways there are only about 430px of height,
   and the sign-in form has to fit inside them without being cut */
@media (max-height:600px){
  .au-wrap{padding:2px 12px 6px !important;gap:2px !important;max-height:100% !important;overflow:hidden !important;justify-content:flex-start !important}
  .au-wrap img{height:34px !important;width:auto !important;margin:0 auto !important}
  .au-title{font-size:17px !important;margin:0 !important;line-height:1.1 !important}
  .au-sub{font-size:10.5px !important;margin:0 0 3px !important}
  .au-tabs{margin:1px 0 5px !important}
  .au-tab{font-size:11.5px !important;padding:4px 10px !important}
  .cafe-input{height:31px !important;font-size:12.5px !important;margin:2px 0 !important;padding:0 10px !important}
  .au-wrap .cafe-btn{height:33px !important;font-size:14px !important;margin:4px 0 0 !important}
  .au-or{margin:4px 0 !important;font-size:10.5px !important}
  .au-note,.au-err{font-size:10.5px !important;margin:2px 0 !important}
}

/* ---------- الشريط السفلي: كل الأيقونات جوه العرض ---------- */
.cafe-lobby .lb-foot{overflow:hidden !important;gap:3px !important;padding:0 4px !important}
.cafe-lobby .lb-foot>.lb-fbtn{flex:1 1 0 !important;min-width:0 !important;padding:5px 2px !important;gap:2px !important}
.cafe-lobby .lb-foot .lb-flab{font-size:8.8px !important;max-width:100%;overflow:hidden;text-overflow:ellipsis;line-height:1.1}
.cafe-lobby .lb-foot .cafe-3d-ico{width:21px !important;height:21px !important}
.cafe-lobby .lb-foot .lb-fico{width:19px !important;height:19px !important}

/* ---------- قاعدة محمد: مفيش لون مسطّح ياخد أكتر من ربع الشاشة في أي لعبة ----------
   التدرّج العنابي فوق كان بيغطّي خلفية كل لعبة (لأنه بيستهدف [class$="-root"] بـ!important)
   فكان بيغلب صورة الترابيزة اللي كل لعبة بتحطها بنفسها. هنا بنرجّع الصورة الحقيقية
   لكل شاشات الألعاب، واللوبي والرئيسية بيفضلوا بهويتهم. */
[class$="-root"]{
  background-color:#2A1A10 !important;
  background-image:url(assets/tex/cafe-table.jpg) !important;
  background-size:cover !important;
  background-position:center !important;
  background-repeat:no-repeat !important;
  background-attachment:fixed !important;
}
`;

/* إصلاح عام لكل صفوف الـHUD في كل الألعاب: صف ٣ كروت لازم يدخل في ٣٦٠px
   (كان بيخرج من الشمال في السباق والأماكن والرماية وغيرهم) */
var HUD_FIX = [
  /* زرار الانسحاب: أيقونة + كلمة صغيرة بدل الزرار الضخم اللي بياكل نص العرض ويغطي اسم اللعبة */
  'html body.in-game #cafe-exit-btn{min-width:48px!important;max-width:94px!important;padding:0 8px!important;',
  '  gap:5px!important;font-size:9.5px!important;line-height:1.05!important}',
  'html body.in-game #cafe-exit-btn span{font-size:9.5px!important;line-height:1.05!important;max-width:54px!important;',
  '  white-space:normal!important;text-align:center!important}',
  /* مكوّن مشترك: أي شبكة أزرار إجابة — الأعمدة تدخل في الشاشة والنص يلتف بدل ما يخرج */
  '[class$="-opts"],[class$="-btns"]{max-width:100%!important;box-sizing:border-box!important;width:100%!important;padding:0 8px!important}',
  '[class$="-opts"]>*,[class$="-btns"]>*{min-width:0!important;max-width:100%!important;box-sizing:border-box!important;overflow-wrap:break-word!important;',
  '  word-break:break-word!important;white-space:normal!important;text-align:center!important}',
  '[class$="-opts"]>*{font-size:clamp(13px,3.6vw,17px)!important;line-height:1.3!important}',
  /* زرار الصوت: في الهيدر فوق شمال في كل لعبة، مش فوق اللوحة */
  'html body .cafe-sound,html body .cafe-snd,html body .cafe-icon.cafe-sound{position:fixed!important;',
  '  top:8px!important;bottom:auto!important;left:8px!important;right:auto!important;z-index:9999!important}',

  '.rc-hud,.ar-hud,.hk-row,.pn-row,.plc-hud,.ld3-top,.sm-row,.b3-hud,.rs-hud,.pl-hud,.gp-hud,.mm3-top,.mj3-top,.sd3-top{',
  '  display:flex!important;gap:6px!important;padding:0 10px!important;',
  '  left:0!important;right:0!important;max-width:100%!important;box-sizing:border-box!important;',
  '  justify-content:center!important;flex-wrap:wrap!important;top:64px!important}',
  '.rc-pill,.ar-pill,.hk-box,.pn-box,.plc-pill,.ld3-pill,.rs-pill,.pl-pill,.gp-pill,.mj3-pill,.sd3-pill{',
  '  flex:1 1 0!important;min-width:0!important;overflow:hidden!important;',
  '  text-overflow:ellipsis!important;white-space:nowrap!important;',
  '  padding-left:6px!important;padding-right:6px!important}',
  /* كارت الذاكرة فيه ٣ إحصائيات في بيل واحد — يلتف على سطرين بدل ما يتقص */
  '.mm3-top{flex-wrap:wrap!important}',
  '.mm3-pill{flex:0 1 auto!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important;font-size:12px!important}'
].join('\n');
function inject(){
  if (document.getElementById('cafe-theme')) return;
  var s = document.createElement('style');
  s.id = 'cafe-theme'; s.textContent = CSS;
  document.head.appendChild(s);
  var f = document.createElement('style');
  f.id = 'cafe-hud-fix'; f.textContent = HUD_FIX;
  document.head.appendChild(f);
}

/* ---------- كونفيتي على أي فوز ---------- */
function confetti(n){
  n = n || 90;
  var host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden';
  document.body.appendChild(host);
  /* باليت الكافيه: دهبي + كريمي + أخضر — شيلنا الأحمر #FF6B6B والأزرق #7AB8FF والبمبي #FF9DE0 */
  var cols = ['#FFD75A','#F3C56A','#5FE0A8','#FFE9A8','#4ADE80','#FFF3C4'];
  for (var i=0;i<n;i++){
    var d = document.createElement('i');
    var w = 6 + Math.random()*8, h = 8 + Math.random()*10;
    d.style.cssText = 'position:absolute;top:-24px;left:' + (Math.random()*100) + '%;width:' + w + 'px;height:' + h +
      'px;background:' + cols[i % cols.length] + ';border-radius:2px;opacity:.95;transform:rotate(' + (Math.random()*360) + 'deg)';
    host.appendChild(d);
    var dur = 1800 + Math.random()*1600, drift = (Math.random()-.5)*220;
    try{
      d.animate([
        {transform:'translate3d(0,0,0) rotate(0deg)', opacity:1},
        {transform:'translate3d(' + drift + 'px,' + (window.innerHeight + 80) + 'px,0) rotate(' + (540 + Math.random()*540) + 'deg)', opacity:.85}
      ], {duration:dur, easing:'cubic-bezier(.25,.6,.35,1)', fill:'forwards'});
    }catch(e){}
  }
  setTimeout(function(){ host.remove(); }, 3800);
}
window.CafeFx = { confetti: confetti };

/* رصد أي شاشة فوز جديدة في أي لعبة → كونفيتي */
var seen = new WeakSet();
var _touched=[];
function scan(){
  /* سقف عام لكل ألعاب 3D: ١.٥ بكسل/نقطة كحد أقصى (كانت بتوصل ٢ وده بيهدّي الأجهزة الضعيفة) */
  try{ if(window.THREE && THREE.WebGLRenderer && !THREE.WebGLRenderer.__cafeCapped){
    var _spr=THREE.WebGLRenderer.prototype.setPixelRatio;
    THREE.WebGLRenderer.prototype.setPixelRatio=function(v){ return _spr.call(this, Math.min(v||1,1.5)); };
    THREE.WebGLRenderer.__cafeCapped=true;
  } }catch(e){}
  /* أي لعبة 3D بتحسب كاميرتها أول مرة قبل ما الحاوية تاخد مقاسها الحقيقي (بترجع لـ900×480)،
     فالمشهد بيطلع مقصوص. بنبعت resize مرة واحدة بعد ما التخطيط يستقر عشان كل لعبة تعيد الحساب. */
  try{
    if(document.body && document.body.classList.contains('in-game')){
      if(!window.__cafeRefit){ window.__cafeRefit=1;
        setTimeout(function(){ try{ window.dispatchEvent(new Event('resize')); }catch(e){} }, 150); }
    } else if(window.__cafeRefit){ window.__cafeRefit=0; }
  }catch(e){}
  /* HUD مشترك: «رجوع» (#cafe-exit-btn) ثابت فوق يمين — بنحجز له مساحته في صف الهيدر
     بدل ما صف الكروت يمتد تحته ويركب عليه. الكروت تاخد الباقي، والرجوع ميشيلش مكان كارت */
  try{ if(document.body && document.body.classList.contains('in-game')){
    var _ex=document.getElementById('cafe-exit-btn');
    if(_ex && _ex.getClientRects().length){
      var _ew=Math.round(_ex.getBoundingClientRect().width)+10;
      var _rows=document.querySelectorAll('[class$="-top"],[class$="-hud"],.hk-row,.pn-row');
      for(var _i=0;_i<_rows.length;_i++){
        var _r=_rows[_i];
        if(_r===_ex||_r.contains(_ex)) continue;
        if(_r.closest('.cafe-exit')) continue;
        var _pr=parseFloat(getComputedStyle(_r).paddingRight)||0;
        if(Math.abs(_pr-_ew)>0.5) _r.style.setProperty('padding-right',_ew+'px','important');
        /* نفس الحكاية على الشمال: زرار الصوت (48+8) كان بيركب على أول شريحة في الصف */
        var _mb2=document.getElementById('cafe-mute-btn');
        var _pw=_mb2&&_mb2.getClientRects().length ? Math.round(_mb2.getBoundingClientRect().right)+8 : 0;
        if(_pw>0){ var _pl=parseFloat(getComputedStyle(_r).paddingLeft)||0;
          if(Math.abs(_pl-_pw)>0.5) _r.style.setProperty('padding-left',_pw+'px','important'); }
        if(_touched.indexOf(_r)<0) _touched.push(_r);
      }
    }
  }else{
    /* بره اللعبة: نرجّع أي صف لمسناه لحاله (اللوبي بيفضل في الـDOM تحت شاشة اللعبة) */
    for(var _k=0;_k<_touched.length;_k++){ try{ _touched[_k].style.removeProperty('padding-right'); _touched[_k].style.removeProperty('padding-left'); }catch(e2){} }
    _touched.length=0;
  } }catch(e){}
  /* زرار الصوت: جوه أي لعبة يروح الهيدر فوق شمال. بعض الألعاب بتحط inset inline بـ!important
     فمفيش CSS بيقدر يغيّره — بنكتبه إحنا inline بـ!important بعدهم */
  /* صفوف الأجوبة: الخط بيتحسب من عرض الشاشة. القيمة الكبيرة جاية من مكان مش بيتغلب بـCSS،
     فبنكتبها inline بـ!important (نفس طريقة زرار الصوت) */
  try{ if(document.body && document.body.classList.contains('in-game')){
    var _og=document.querySelectorAll('[class$="-opts"]');
    for(var _oi=0;_oi<_og.length;_oi++){
      var _ch=_og[_oi].children;
      for(var _ci=0;_ci<_ch.length;_ci++){
        var _ce=_ch[_ci];
        var _fs=parseFloat(getComputedStyle(_ce).fontSize)||0;
        var _want=Math.max(13,Math.min(17,Math.round(window.innerWidth*0.036)));
        if(_fs>_want+1){ _ce.style.setProperty('font-size',_want+'px','important'); _ce.style.setProperty('line-height','1.3','important'); }
      }
    }
  } }catch(e){}
  try{ if(document.body && document.body.classList.contains('in-game')){
    var _mb=document.getElementById('cafe-mute-btn');
    if(_mb && _mb.style.getPropertyValue('inset')!=='8px auto auto 8px'){
      _mb.style.setProperty('inset','8px auto auto 8px','important');
      _mb.style.setProperty('transform','none','important');
    }
  } }catch(e){}
  var wins = document.querySelectorAll('.ld-win,.mm-win,.cv-win,[class*="win-sheet"],[class*="winScreen"],[class*="win-screen"],[class$="-win"]');
  for (var i=0;i<wins.length;i++){
    var w = wins[i];
    if (seen.has(w)) continue;
    seen.add(w);
    if (w.offsetParent === null && w.getClientRects().length === 0) continue;
    confetti(110);
  }
}
function boot(){
  inject();
  setInterval(scan, 700);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
