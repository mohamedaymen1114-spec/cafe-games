/* ترتيب الأرقام: شبكة أرقام مبعترة، دوس عليها بالترتيب من 1 لآخر رقم.
   الوقت بيتحسب وأحسن وقت بيتخزن. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
html body .cafe-host .nb-root{gap:6px!important}
html body .cafe-host.cafe-host .nb-root{padding-top:calc(20px + env(safe-area-inset-top))!important}
html body .cafe-host.cafe-host .nb-board{max-width:min(100%,64vh)!important;aspect-ratio:auto!important;height:calc(100vh - 356px)!important;max-height:64vh!important}
html body .cafe-host.cafe-host .nb-bar{max-width:min(100%,64vh)!important}
html body .cafe-host.cafe-host .nb-t{font-size:28px!important;border-radius:12px!important;height:auto!important;min-height:0!important}
html body .cafe-host.cafe-host .nb-tip{flex:0 0 auto!important;align-self:center!important;width:auto!important;
  max-width:min(100%,64vh)!important;margin:0 auto!important;padding:7px 12px!important;font-size:11.5px!important;
  line-height:1.45!important;min-height:0!important;height:auto!important}
.nb-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1d1a12,#070604 76%)!important;
  background-color:#0B3326!important;
  color:#F6EEDC;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.nb-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.nb-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.nb-scores{display:flex;gap:8px;justify-content:center}
.nb-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(12,10,6,.72)}
.nb-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.nb-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF8EA;direction:ltr}
.nb-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.nb-board{position:relative;display:grid;gap:5px;padding:8px;border-radius:16px;width:100%;max-width:min(100%,54vh);aspect-ratio:1/1;
  background:linear-gradient(180deg,#2b2418,#120e07);
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.2),0 14px 30px rgba(0,0,0,.55);touch-action:manipulation}
.nb-t{position:relative;border:0;border-radius:10px;padding:0;cursor:pointer;display:grid;place-items:center;
  background:radial-gradient(circle at 34% 28%,#fff6e0,#e8d3a8 52%,#b89a63);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.75),inset 0 -4px 0 rgba(120,95,50,.55),0 3px 7px rgba(0,0,0,.5);
  color:#3b2c12;font:900 20px 'Tajawal',sans-serif;text-shadow:0 1px 0 rgba(255,255,255,.6);
  transition:transform .09s ease,box-shadow .12s ease,opacity .2s ease}
.nb-t:active{transform:translateY(1px)}
.nb-t.done{background:radial-gradient(circle at 34% 28%,#d8f7e2,#8fe0a8 52%,#3f9a5f);color:#08280f;
  box-shadow:inset 0 3px 0 rgba(255,255,255,.6),inset 0 -4px 0 rgba(20,80,40,.5),0 3px 7px rgba(0,0,0,.45)}
.nb-t.next{box-shadow:inset 0 0 0 3px #F3C56A,0 0 16px rgba(243,197,106,.6)}
.nb-t.bad{animation:nbshake .22s}
@keyframes nbshake{0%,100%{transform:translateX(0)}25%{transform:translateX(-4px)}75%{transform:translateX(4px)}}
.nb-bar{width:100%;max-width:min(100%,54vh);display:flex;flex-direction:column;gap:5px}
.nb-bar-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.nb-bar-l b{font:900 13px 'Tajawal',sans-serif;color:#FFF8EA;margin-inline-start:auto;direction:ltr}
.nb-track{height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(243,197,106,.25)}
.nb-track i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#9a6f1e,#F3C56A);transition:width .15s ease}
.nb-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.nb-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(9,7,4,.6);
  font:700 11.5px 'Tajawal',sans-serif;color:rgba(250,242,228,.82);line-height:1.55}
.nb-acts{flex:0 0 auto;display:flex;gap:8px}
.nb-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#3a2c18,#1d1509);color:#FFF3DE;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.nb-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,2,.86);border-radius:16px;z-index:5}
.nb-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(18,13,8,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.nb-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.nb-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#F6EBD8}
`;
function inject(){
  if (document.getElementById('nb-css')) return;
  var st = document.createElement('style'); st.id = 'nb-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { n:4, nums:[], next:1, t0:0, timer:null, ms:0, done:false, errors:0,
          cells:[], boardEl:null, msgEl:null, timeEl:null, nextEl:null, barEl:null, barLbl:null, bestEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function fmt(ms){
  var s = Math.floor(ms / 1000), d = Math.floor((ms % 1000) / 100);
  return num(s) + '.' + num(d) + ' ث';
}
function paint(){
  var total = S.n * S.n;
  S.nums.forEach(function(v, pos){
    var el = S.cells[pos];
    if (!el) return;
    el.textContent = num(v);
    el.className = 'nb-t' + (v < S.next ? ' done' : '') + (v === S.next ? ' next' : '');
  });
  if (S.nextEl) S.nextEl.textContent = S.next > total ? '—' : num(S.next);
  if (S.barEl) S.barEl.style.width = Math.round((S.next - 1) / total * 100) + '%';
  if (S.barLbl) S.barLbl.textContent = num(Math.min(S.next - 1, total)) + ' / ' + num(total);
  if (S.timeEl) S.timeEl.textContent = fmt(S.ms);
}
function tick(){ S.ms = Date.now() - S.t0; if (S.timeEl) S.timeEl.textContent = fmt(S.ms); }
function stopTimer(){ if (S.timer){ clearInterval(S.timer); S.timer = null; } }
function bestKey(){ return 'cafe.numbers.best.' + S.n; }
function win(){
  S.done = true; stopTimer();
  var best = Number(store(bestKey())) || 0;
  var better = best === 0 || S.ms < best;
  if (better) store(bestKey(), S.ms);
  if (S.bestEl) S.bestEl.textContent = fmt(better ? S.ms : best);
  var ov = document.createElement('div'); ov.className = 'nb-over';
  var card = document.createElement('div'); card.className = 'nb-card';
  var h = document.createElement('h3'); h.textContent = 'رتّبتها كلها';
  var p = document.createElement('p');
  p.textContent = fmt(S.ms) + (S.errors ? ' · ' + num(S.errors) + ' غلطة' : ' · من غير ولا غلطة') + (better ? ' · أحسن وقت ليك' : '');
  var b = document.createElement('button'); b.className = 'nb-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.boardEl.appendChild(ov);
  if (S.msgEl) S.msgEl.textContent = 'تم';
  snd('win');
}
function tap(pos){
  if (S.done) return;
  var v = S.nums[pos];
  if (!S.t0){ S.t0 = Date.now(); S.timer = setInterval(tick, 100); }
  if (v !== S.next){
    S.errors++;
    var el = S.cells[pos];
    if (el){ el.classList.add('bad'); setTimeout(function(){ el.classList.remove('bad'); }, 240); }
    snd('lose');
    return;
  }
  S.next++;
  paint(); snd('tap');
  if (S.next > S.n * S.n) win();
}
function shuffle(){
  var total = S.n * S.n, a = [], i;
  for (i = 1; i <= total; i++) a.push(i);
  for (i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  S.nums = a;
}
function start(){
  stopTimer();
  S.next = 1; S.ms = 0; S.t0 = 0; S.done = false; S.errors = 0;
  shuffle();
  S.boardEl.innerHTML = '';
  S.cells = [];
  for (var i = 0; i < S.n * S.n; i++){
    var b = document.createElement('button');
    b.className = 'nb-t'; b.type = 'button'; b.setAttribute('data-pos', i);
    b.style.fontSize = (S.n >= 5 ? 17 : S.n >= 4 ? 21 : 26) + 'px';
    S.boardEl.appendChild(b); S.cells.push(b);
  }
  S.boardEl.style.gridTemplateColumns = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.boardEl.style.gridTemplateRows = 'repeat(' + S.n + ',minmax(0,1fr))';
  if (S.msgEl) S.msgEl.textContent = '';
  paint();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('numbers'); if (go && go.size) S.n = Number(go.size); } catch(e){}
  var root = document.createElement('div'); root.className = 'nb-root';
  var top = document.createElement('div'); top.className = 'nb-top';
  var nm = document.createElement('div'); nm.className = 'nb-name'; nm.textContent = 'ترتيب الأرقام';
  var sc = document.createElement('div'); sc.className = 'nb-scores';
  var b1 = document.createElement('div'); b1.className = 'nb-box';
  b1.innerHTML = '<span>الرقم المطلوب</span><b>1</b>'; S.nextEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'nb-box';
  b2.innerHTML = '<span>الوقت</span><b>0.0 ث</b>'; S.timeEl = b2.querySelector('b');
  var b3 = document.createElement('div'); b3.className = 'nb-box';
  b3.innerHTML = '<span>أحسن وقت</span><b>—</b>'; S.bestEl = b3.querySelector('b');
  var best = Number(store(bestKey())) || 0;
  S.bestEl.textContent = best ? fmt(best) : '—';
  sc.appendChild(b1); sc.appendChild(b2); sc.appendChild(b3);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'nb-stage';
  var board = document.createElement('div'); board.className = 'nb-board'; S.boardEl = board;
  stage.appendChild(board);

  var bar = document.createElement('div'); bar.className = 'nb-bar';
  var bl = document.createElement('div'); bl.className = 'nb-bar-l';
  bl.appendChild(document.createTextNode('أرقام خلصت'));
  S.barLbl = document.createElement('b'); bl.appendChild(S.barLbl);
  var track = document.createElement('div'); track.className = 'nb-track';
  S.barEl = document.createElement('i'); track.appendChild(S.barEl);
  bar.appendChild(bl); bar.appendChild(track);
  stage.appendChild(bar);

  var msg = document.createElement('div'); msg.className = 'nb-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'nb-tip';
  tip.textContent = 'الأرقام مبعترة. دوس عليها بالترتيب من 1 لآخر رقم، والوقت بيبدأ من أول دوسة. الرقم اللي في مكانه بيبقى أخضر، واللي عليك الدور عليه بيلمع دهبي.';
  var acts = document.createElement('div'); acts.className = 'nb-acts';
  var again = document.createElement('button'); again.className = 'nb-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  board.addEventListener('click', function(e){
    var c = e.target.closest('.nb-t');
    if (!c) return;
    tap(+c.getAttribute('data-pos'));
  });
  start();
  return { destroy: function(){ stopTimer(); } };
}
window.CafeGames.register({
  id:'numbers', name:'ترتيب الأرقام',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><path d="M5 8h6M5 12h9M5 16h5"/><path d="M17 6l3 3-3 3"/></svg>',
  tagline:'4×4 أو 5×5 · دوس بالترتيب · أحسن وقت',
  mount: mount
});
window.NumbersGame = { state: S, tap: tap, start: start };
})(typeof window !== 'undefined' ? window : this);
