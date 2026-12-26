/* ضربات الترجيح: تختار ركن وتضرب، والحارس بيطير. ٥ تسديدات. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.pk-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% 0%,#0d2418,#030806 78%)!important;
  background-color:#030806!important;
  color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.pk-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.pk-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#9BE8B8}
.pk-scores{display:flex;gap:8px;justify-content:center}
.pk-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(155,232,184,.28);background:rgba(4,12,8,.72)}
.pk-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(155,232,184,.85)}
.pk-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.pk-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.pk-field{position:relative;width:100%;max-width:min(100%,54vh);aspect-ratio:4/5;border-radius:14px;
  background:
    repeating-linear-gradient(180deg,rgba(255,255,255,.045) 0 8%,transparent 8% 16%),
    radial-gradient(120% 70% at 50% 0%,#12522c,#0a3320 55%,#061c12 100%);
  border:1px solid rgba(155,232,184,.22);overflow:hidden;touch-action:manipulation;
  box-shadow:inset 0 30px 60px rgba(0,0,0,.55)}
.pk-goal{position:absolute;left:6%;right:6%;top:9%;height:34%}
.pk-goal svg{width:100%;height:100%;display:block}
.pk-zones{position:absolute;left:8%;right:8%;top:10%;height:32%;display:grid;
  grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:3px;z-index:5}
.pk-zone{border-radius:6px;background:rgba(255,255,255,.02);border:1px dashed rgba(255,255,255,.1);cursor:pointer}
.pk-zone:active{background:rgba(255,255,255,.14)}
.pk-zone.hit{background:rgba(255,214,102,.22);border-color:rgba(255,214,102,.75)}
.pk-keeper{position:absolute;width:24%;left:38%;top:12%;z-index:6;
  transition:transform .3s cubic-bezier(.3,1.5,.5,1);filter:drop-shadow(0 10px 16px rgba(0,0,0,.5))}
.pk-keeper svg{width:100%;height:auto;display:block}
.pk-ball{position:absolute;width:9%;aspect-ratio:1/1;left:45.5%;bottom:13%;z-index:7;
  transition:transform .5s cubic-bezier(.25,.9,.4,1),opacity .2s;filter:drop-shadow(0 8px 12px rgba(0,0,0,.55))}
.pk-ball svg{width:100%;height:100%;display:block}
.pk-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.pk-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(155,232,184,.2);background:rgba(3,8,6,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.pk-acts{flex:0 0 auto;display:flex;gap:8px}
.pk-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(155,232,184,.4);
  background:linear-gradient(180deg,#1d4a33,#0a2016);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.pk-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,6,4,.9);border-radius:16px;z-index:9}
.pk-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(155,232,184,.4);
  background:rgba(6,14,10,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.pk-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#9BE8B8}
.pk-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
`;
function inject(){
  if (document.getElementById('pk-css')) return;
  var st = document.createElement('style'); st.id = 'pk-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function num(v){ return String(v).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }

var GOAL_SVG = '<svg viewBox="0 0 300 120" preserveAspectRatio="none">'
 + '<defs><linearGradient id="pkpost" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d3ce"/></linearGradient>'
 + '<pattern id="pknet" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 0h9v9" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/></pattern></defs>'
 + '<rect x="6" y="6" width="288" height="108" fill="url(#pknet)" opacity=".9"/>'
 + '<rect x="6" y="6" width="288" height="108" fill="none" stroke="url(#pkpost)" stroke-width="9" rx="3"/>'
 + '<rect x="2" y="2" width="296" height="6" fill="#ffffff" opacity=".85" rx="3"/></svg>';

var KEEPER_SVG = '<svg viewBox="0 0 100 120">'
 + '<g stroke="rgba(0,0,0,.35)" stroke-width="1.2" stroke-linejoin="round">'
 + '<path d="M26 62 L14 44 L10 40 L16 34 L26 44 Z" fill="#f2c04b"/>'      /* arm left */
 + '<path d="M74 62 L86 44 L90 40 L84 34 L74 44 Z" fill="#f2c04b"/>'      /* arm right */
 + '<circle cx="13" cy="36" r="7" fill="#e8e8e8" stroke="#b9b9b9"/>'      /* glove */
 + '<circle cx="87" cy="36" r="7" fill="#e8e8e8" stroke="#b9b9b9"/>'
 + '<path d="M34 58 q16 -10 32 0 l4 34 q-20 8 -40 0 Z" fill="#f2c04b"/>'  /* torso */
 + '<path d="M34 66 h32 v6 h-32 z" fill="#2f7a4a" opacity=".55"/>'
 + '<path d="M40 92 l-4 24 h10 l4 -24 z" fill="#20303a"/>'                /* legs */
 + '<path d="M60 92 l4 24 h-10 l-4 -24 z" fill="#20303a"/>'
 + '<rect x="33" y="114" width="16" height="6" rx="3" fill="#101a20"/>'
 + '<rect x="51" y="114" width="16" height="6" rx="3" fill="#101a20"/>'
 + '<circle cx="50" cy="46" r="11" fill="#e8c39b"/>'                      /* head */
 + '<path d="M39 44 q11 -14 22 0 q-11 -6 -22 0" fill="#3a2a1c"/>'
 + '</g></svg>';

var BALL_SVG = '<svg viewBox="0 0 100 100">'
 + '<defs><radialGradient id="pkball" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="65%" stop-color="#e7ecea"/><stop offset="100%" stop-color="#a9b4ae"/></radialGradient></defs>'
 + '<circle cx="50" cy="50" r="48" fill="url(#pkball)"/>'
 + '<path d="M50 22 l14 10 -5 17h-18l-5 -17z" fill="#1e2a26"/>'
 + '<path d="M18 46 l12 -8 8 12 -8 12 -12 -6z" fill="#1e2a26" opacity=".85"/>'
 + '<path d="M82 46 l-12 -8 -8 12 8 12 12 -6z" fill="#1e2a26" opacity=".85"/>'
 + '<path d="M50 78 l-12 -8 4 -10h16l4 10z" fill="#1e2a26" opacity=".85"/></svg>';

var S = { shots:5, taken:0, goals:0, score:0, locked:false, done:false,
          keeperEl:null, ballEl:null, msgEl:null, scoreEl:null, shotEl:null, rootEl:null, zones:[] };
function keeperSpot(zone){
  // 6 خانات: 0..2 فوق (شمال/وسط/يمين)، 3..5 تحت
  var col = zone % 3, row = Math.floor(zone / 3);
  var dx = (col - 1) * 30; // نسبة من عرض المرمى
  var dy = row === 0 ? -6 : 8;
  return 'translate(' + dx + '%,' + dy + '%)';
}
function ballSpot(zone){
  var col = zone % 3, row = Math.floor(zone / 3);
  var tx = (col - 1) * 34;
  var ty = row === 0 ? -118 : -70;
  return 'translate(' + tx + '%,' + ty + '%) scale(.8)';
}
function shoot(zone){
  if (S.locked || S.done) return;
  S.locked = true;
  var keep = Math.floor(Math.random() * 6);
  var saved = keep === zone || (Math.random() < 0.12);
  if (S.keeperEl) S.keeperEl.style.transform = keeperSpot(keep);
  if (S.ballEl) S.ballEl.style.transform = ballSpot(zone);
  var z = S.zones[zone]; if (z) z.classList.add('hit');
  S.taken++;
  setTimeout(function(){
    if (saved){
      snd('lose');
      if (S.msgEl) S.msgEl.textContent = 'الحارس صدّها';
    } else {
      S.goals++; S.score += 10; snd('win');
      if (S.msgEl) S.msgEl.textContent = 'جووول';
    }
    if (S.scoreEl) S.scoreEl.textContent = num(S.score);
    if (S.shotEl) S.shotEl.textContent = num(S.taken) + ' / ' + num(S.shots);
    setTimeout(function(){
      if (S.keeperEl) S.keeperEl.style.transform = keeperSpot(1);
      if (S.ballEl){ S.ballEl.style.opacity = '0'; }
      S.zones.forEach(function(zz){ zz.classList.remove('hit'); });
      setTimeout(function(){
        if (S.ballEl){ S.ballEl.style.transform = 'translate(0,0) scale(1)'; S.ballEl.style.opacity = '1'; }
        if (S.done) return;
        if (S.taken >= S.shots){ finish(); return; }
        S.locked = false;
      }, 220);
    }, 520);
  }, 520);
}
function finish(){
  S.done = true; S.locked = true;
  var best = Number(store('cafe.penalty.best')) || 0;
  var better = S.goals > best;
  if (better) store('cafe.penalty.best', S.goals);
  var ov = document.createElement('div'); ov.className = 'pk-over';
  var card = document.createElement('div'); card.className = 'pk-card';
  var h = document.createElement('h3'); h.textContent = num(S.goals) + ' جول من ' + num(S.shots);
  var p = document.createElement('p'); p.textContent = better ? 'أحسن نتيجة ليك' : 'أحسن نتيجة: ' + num(best) + ' جول';
  var b = document.createElement('button'); b.className = 'pk-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.pk-over'); if (ov) ov.remove();
  S.taken = 0; S.goals = 0; S.score = 0; S.locked = false; S.done = false;
  if (S.scoreEl) S.scoreEl.textContent = '٠';
  if (S.shotEl) S.shotEl.textContent = '٠ / ' + num(S.shots);
  if (S.msgEl) S.msgEl.textContent = '';
  if (S.keeperEl) S.keeperEl.style.transform = keeperSpot(1);
  if (S.ballEl){ S.ballEl.style.transform = 'translate(0,0) scale(1)'; S.ballEl.style.opacity = '1'; }
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('penalty'); if (go && go.count) S.shots = Number(go.count); } catch(e){}
  var root = document.createElement('div'); root.className = 'pk-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'pk-top';
  var nm = document.createElement('div'); nm.className = 'pk-name'; nm.textContent = 'ضربات الترجيح';
  var sc = document.createElement('div'); sc.className = 'pk-scores';
  var b1 = document.createElement('div'); b1.className = 'pk-box';
  b1.innerHTML = '<span>تسديدة</span><b>٠ / ٥</b>'; S.shotEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'pk-box';
  b2.innerHTML = '<span>نقط</span><b>٠</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'pk-stage';
  var field = document.createElement('div'); field.className = 'pk-field';
  var zones = document.createElement('div'); zones.className = 'pk-zones'; S.zones = [];
  for (var i = 0; i < 6; i++){
    (function(k){
      var z = document.createElement('div'); z.className = 'pk-zone'; z.setAttribute('data-z', k);
      z.onclick = function(){ shoot(k); };
      zones.appendChild(z); S.zones.push(z);
    })(i);
  }
  var goal = document.createElement('div'); goal.className = 'pk-goal';
  goal.innerHTML = GOAL_SVG;
  var keeper = document.createElement('div'); keeper.className = 'pk-keeper'; S.keeperEl = keeper;
  keeper.innerHTML = KEEPER_SVG;
  keeper.style.transform = keeperSpot(1);
  var ball = document.createElement('div'); ball.className = 'pk-ball'; S.ballEl = ball;
  ball.innerHTML = BALL_SVG;
  field.appendChild(goal); field.appendChild(zones); field.appendChild(keeper); field.appendChild(ball);
  stage.appendChild(field);

  var msg = document.createElement('div'); msg.className = 'pk-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'pk-tip';
  tip.textContent = 'دوس على أي ركن في المرمى وضرب. ٥ تسديدات، وكل جول +١٠.';
  var acts = document.createElement('div'); acts.className = 'pk-acts';
  var again = document.createElement('button'); again.className = 'pk-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return { destroy: function(){} };
}
window.CafeGames.register({
  id:'penalty', name:'ضربات الترجيح',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#9BE8B8" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l2.6 1.9-1 3.1h-3.2l-1-3.1z"/><path d="M12 12v5M9 17h6"/></svg>',
  tagline:'٥ تسديدات · اختار ركن والحارس بيطير',
  mount: mount
});
window.PenaltyGame = { state: S, shoot: shoot, start: start };
})(typeof window !== 'undefined' ? window : this);
