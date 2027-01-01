/* بازل صور: صورة حقيقية بتتقسم مربعات ومبعترة. دوس على مربعين يتبدلوا
   لحد ما الصورة ترجع زي ما هي. عدد الحركات والوقت بيتحسبوا. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var PICS = [
  { src:'assets/art/card_domino.jpg', name:'دومينو وقهوة' },
  { src:'assets/bg-a.jpg',            name:'طاولة القهوة' },
  { src:'assets/card-memory.jpg',     name:'الكوتشينة' }
];
var CSS = `
.pz-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1b1524,#06040a 76%)!important;
  background-color:#06040a!important;
  color:#F3E9D6;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.pz-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.pz-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.pz-scores{display:flex;gap:8px;justify-content:center}
.pz-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(12,9,6,.72)}
.pz-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.pz-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6E6;direction:ltr}
.pz-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.pz-board{position:relative;display:grid;gap:3px;padding:7px;border-radius:16px;width:100%;max-width:min(100%,calc(100vh - 250px));aspect-ratio:1/1;
  background:linear-gradient(180deg,#2a2118,#120d08);
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.22),0 14px 30px rgba(0,0,0,.55);touch-action:manipulation}
.pz-t{position:relative;border:0;padding:0;border-radius:7px;overflow:hidden;cursor:pointer;
  background-repeat:no-repeat;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35),0 2px 5px rgba(0,0,0,.4);
  transition:transform .1s ease,box-shadow .12s ease}
.pz-t.sel{box-shadow:inset 0 0 0 3px #F3C56A,0 0 14px rgba(243,197,106,.6);transform:scale(.97);z-index:2}
.pz-t.ok:after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 2px rgba(140,255,170,.5);border-radius:7px}
.pz-prev{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,2,.86);border-radius:16px;z-index:6}
.pz-prev img{max-width:92%;max-height:92%;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.6)}
.pz-bar{width:100%;max-width:min(100%,calc(100vh - 120px));display:flex;flex-direction:column;gap:5px}
.pz-bar-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.pz-bar-l b{font:900 13px 'Tajawal',sans-serif;color:#FFF6E6;margin-inline-start:auto;direction:ltr}
.pz-track{height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(243,197,106,.25)}
.pz-track i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#B98726,#F3C56A);transition:width .18s ease}
.pz-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.pz-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(8,6,4,.6);
  font:700 11.5px 'Tajawal',sans-serif;color:rgba(250,242,228,.82);line-height:1.55}
.pz-acts{flex:0 0 auto;display:flex;gap:8px}
.pz-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#3a2c18,#1d1509);color:#FFF3DE;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.pz-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,2,.86);border-radius:16px;z-index:5}
.pz-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(18,13,8,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.pz-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.pz-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#F6EBD8}
`;
function inject(){
  if (document.getElementById('pz-css')) return;
  var st = document.createElement('style'); st.id = 'pz-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { n:3, pic:0, order:[], sel:-1, moves:0, t0:0, timer:null, secs:0, done:false,
          cells:[], boardEl:null, msgEl:null, movesEl:null, timeEl:null, barEl:null, barLbl:null, prevEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function shuffle(){
  var a = [], i;
  for (i = 0; i < S.n * S.n; i++) a.push(i);
  do {
    for (i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  } while (solvedCount(a) === a.length);
  S.order = a;
}
function solvedCount(ord){
  var c = 0;
  for (var i = 0; i < ord.length; i++) if (ord[i] === i) c++;
  return c;
}
function paint(){
  var pic = PICS[S.pic] || PICS[0];
  S.order.forEach(function(v, pos){
    var el = S.cells[pos];
    if (!el) return;
    var col = v % S.n, row = Math.floor(v / S.n);
    el.style.backgroundImage = 'url("' + pic.src + '")';
    el.style.backgroundSize = (S.n * 100) + '% ' + (S.n * 100) + '%';
    el.style.backgroundPosition = (S.n > 1 ? (col / (S.n - 1) * 100) : 0) + '% ' + (S.n > 1 ? (row / (S.n - 1) * 100) : 0) + '%';
    el.classList.toggle('ok', v === pos);
    el.classList.toggle('sel', S.sel === pos);
  });
  var ok = solvedCount(S.order);
  if (S.barEl) S.barEl.style.width = Math.round(ok / S.order.length * 100) + '%';
  if (S.barLbl) S.barLbl.textContent = num(ok) + ' / ' + num(S.order.length);
  if (S.movesEl) S.movesEl.textContent = num(S.moves);
  if (S.timeEl) S.timeEl.textContent = num(S.secs);
}
function tick(){ S.secs = Math.floor((Date.now() - S.t0) / 1000); if (S.timeEl) S.timeEl.textContent = num(S.secs); }
function stopTimer(){ if (S.timer){ clearInterval(S.timer); S.timer = null; } }
function checkWin(){
  if (solvedCount(S.order) !== S.order.length) return;
  S.done = true; stopTimer();
  var best = Number(store('cafe.puzzle.best')) || 0;
  var key = best === 0 || S.moves < best;
  if (key){ store('cafe.puzzle.best', S.moves); }
  var ov = document.createElement('div'); ov.className = 'pz-over';
  var card = document.createElement('div'); card.className = 'pz-card';
  var h = document.createElement('h3'); h.textContent = 'الصورة رجعت زي ما هي';
  var p = document.createElement('p'); p.textContent = num(S.moves) + ' حركة في ' + num(S.secs) + ' ثانية' + (key ? ' · أحسن نتيجة ليك' : '');
  var b = document.createElement('button'); b.className = 'pz-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.boardEl.appendChild(ov);
  if (S.msgEl) S.msgEl.textContent = 'خلصتها';
  snd('win');
}
function tap(pos){
  if (S.done) return;
  if (!S.t0){ S.t0 = Date.now(); S.timer = setInterval(tick, 250); }
  if (S.sel < 0){ S.sel = pos; paint(); return; }
  if (S.sel === pos){ S.sel = -1; paint(); return; }
  var a = S.sel; S.sel = -1;
  var t = S.order[a]; S.order[a] = S.order[pos]; S.order[pos] = t;
  S.moves++; paint(); snd('tap');
  checkWin();
}
function start(){
  stopTimer();
  S.sel = -1; S.moves = 0; S.secs = 0; S.t0 = 0; S.done = false;
  shuffle();
  S.boardEl.innerHTML = '';
  S.cells = [];
  var i;
  for (i = 0; i < S.n * S.n; i++){
    var b = document.createElement('button');
    b.className = 'pz-t'; b.type = 'button'; b.setAttribute('data-pos', i);
    S.boardEl.appendChild(b); S.cells.push(b);
  }
  S.boardEl.style.gridTemplateColumns = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.boardEl.style.gridTemplateRows = 'repeat(' + S.n + ',minmax(0,1fr))';
  if (S.msgEl) S.msgEl.textContent = '';
  paint();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('puzzle'); if (go){ if (go.size) S.n = Number(go.size); if (typeof go.pic !== 'undefined') S.pic = Number(go.pic) % PICS.length; } } catch(e){}
  var root = document.createElement('div'); root.className = 'pz-root';
  var top = document.createElement('div'); top.className = 'pz-top';
  var nm = document.createElement('div'); nm.className = 'pz-name'; nm.textContent = 'بازل صور';
  var sc = document.createElement('div'); sc.className = 'pz-scores';
  var b1 = document.createElement('div'); b1.className = 'pz-box';
  b1.innerHTML = '<span>حركات</span><b>0</b>'; S.movesEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'pz-box';
  b2.innerHTML = '<span>الوقت</span><b>0</b>'; S.timeEl = b2.querySelector('b');
  var b3 = document.createElement('div'); b3.className = 'pz-box';
  b3.innerHTML = '<span>الصورة</span><b style="font-size:12px">' + (PICS[S.pic] || PICS[0]).name + '</b>';
  sc.appendChild(b1); sc.appendChild(b2); sc.appendChild(b3);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'pz-stage';
  var board = document.createElement('div'); board.className = 'pz-board'; S.boardEl = board;
  /* a blanket max-width:100% rule from the shared shim let the 3x3 board run off the stage */
  board.style.setProperty('width','min(100%,calc(100vh - 120px))','important');
  board.style.setProperty('height','min(100%,calc(100vh - 120px))','important');
  board.style.setProperty('max-width','min(100%,calc(100vh - 120px))','important');
  board.style.setProperty('max-height','min(100%,calc(100vh - 120px))','important');
  board.style.setProperty('aspect-ratio','1 / 1','important');
  stage.appendChild(board);

  var bar = document.createElement('div'); bar.className = 'pz-bar';
  var bl = document.createElement('div'); bl.className = 'pz-bar-l';
  bl.appendChild(document.createTextNode('مربعات في مكانها'));
  S.barLbl = document.createElement('b'); bl.appendChild(S.barLbl);
  var track = document.createElement('div'); track.className = 'pz-track';
  S.barEl = document.createElement('i'); track.appendChild(S.barEl);
  bar.appendChild(bl); bar.appendChild(track);
  stage.appendChild(bar);

  var msg = document.createElement('div'); msg.className = 'pz-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'pz-tip';
  tip.textContent = 'دوس على مربع وبعده على مربع تاني وهما يتبدلوا. لما كل مربع يرجع مكانه الصورة تكتمل. المربع اللي في مكانه بيلمع أخضر خفيف.';
  var acts = document.createElement('div'); acts.className = 'pz-acts';
  var show = document.createElement('button'); show.className = 'pz-act'; show.textContent = 'شوف الصورة';
  show.onclick = function(){
    if (S.prevEl){ S.prevEl.remove(); S.prevEl = null; return; }
    var pv = document.createElement('div'); pv.className = 'pz-prev';
    var img = document.createElement('img'); img.src = (PICS[S.pic] || PICS[0]).src; img.alt = 'الصورة الأصلية';
    pv.appendChild(img); pv.onclick = function(){ pv.remove(); S.prevEl = null; };
    board.appendChild(pv); S.prevEl = pv;
  };
  var again = document.createElement('button'); again.className = 'pz-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(show); acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  board.addEventListener('click', function(e){
    var c = e.target.closest('.pz-t');
    if (!c) return;
    tap(+c.getAttribute('data-pos'));
  });
  start();
  return { destroy: function(){ stopTimer(); } };
}
window.CafeGames.register({
  id:'puzzle', name:'بازل صور',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="8" height="8" rx="1.6"/><rect x="13" y="3" width="8" height="8" rx="1.6"/><rect x="3" y="13" width="8" height="8" rx="1.6"/><path d="M16 13h2v2h-2z"/></svg>',
  tagline:'صورة حقيقية · 3×3 لحد 5×5 · حركات ووقت',
  mount: mount
});
window.PuzzleGame = { state: S, tap: tap, start: start, pics: PICS };
})(typeof window !== 'undefined' ? window : this);
