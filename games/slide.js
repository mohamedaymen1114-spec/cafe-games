/* انزلاق المربعات: 15-بازل كلاسيك. المربعات قطع حقيقية بملمس،
   والفراغ بيتحرك. دوس على قطعة جنب الفراغ تزحلق مكانه. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.sl-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#141b26,#04060a 76%)!important;
  background-color:#04060a!important;
  color:#E8EEF6;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.sl-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.sl-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FD3FF}
.sl-scores{display:flex;gap:8px;justify-content:center}
.sl-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,211,255,.28);background:rgba(8,12,18,.72)}
.sl-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,211,255,.85)}
.sl-box b{font:900 15px 'Tajawal',sans-serif;color:#F2F9FF;direction:ltr}
.sl-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.sl-board.sl-board.sl-board{position:relative;display:grid;gap:6px;padding:9px;border-radius:18px;width:auto;max-width:min(100%,68vh) !important;max-height:100% !important;aspect-ratio:1/1;margin:0 auto;
  background:linear-gradient(180deg,#1c2532,#0b1016);
  box-shadow:inset 0 0 0 2px rgba(143,211,255,.18),0 14px 30px rgba(0,0,0,.55);touch-action:manipulation}
.sl-t{position:relative;border:0;border-radius:11px;padding:0;cursor:pointer;display:grid;place-items:center;
  background:linear-gradient(180deg,#9fb6cc,#6a8399 52%,#4b6274);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.5),inset 0 -4px 0 rgba(0,0,0,.4),0 3px 7px rgba(0,0,0,.45);
  color:#101820;font:900 22px 'Tajawal',sans-serif;text-shadow:0 1px 0 rgba(255,255,255,.35);
  transition:transform .09s ease,box-shadow .12s ease}
.sl-t:active{transform:translateY(1px)}
.sl-t.hole{background:rgba(0,0,0,.45);box-shadow:inset 0 3px 10px rgba(0,0,0,.75);cursor:default;color:transparent}
.sl-t.mv{box-shadow:inset 0 0 0 3px #8FD3FF,0 0 12px rgba(143,211,255,.5)}
.sl-t.ok{background:linear-gradient(180deg,#b9f5cf,#5ec98a 52%,#3a9a63);color:#08210f}
.sl-bar{width:100%;max-width:min(100%,54vh);display:flex;flex-direction:column;gap:5px}
.sl-bar-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(143,211,255,.9)}
.sl-bar-l b{font:900 13px 'Tajawal',sans-serif;color:#F2F9FF;margin-inline-start:auto;direction:ltr}
.sl-track{height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(143,211,255,.25)}
.sl-track i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#2f6fa8,#8FD3FF);transition:width .18s ease}
.sl-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.sl-tip{flex:0 0 auto;padding:4px 10px;max-height:none;overflow:visible;border-radius:13px;border:1px solid rgba(143,211,255,.2);background:rgba(5,8,12,.6);
  font:700 11.5px 'Tajawal',sans-serif;color:rgba(236,244,252,.82);line-height:1.55}
.sl-acts{flex:0 0 auto;display:flex;gap:8px}
.sl-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,211,255,.4);
  background:linear-gradient(180deg,#20364d,#0e1a26);color:#EEF7FF;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.sl-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,5,8,.86);border-radius:18px;z-index:5}
.sl-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,211,255,.4);
  background:rgba(10,16,22,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.sl-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FD3FF}
.sl-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E9F3FA}
`;
function inject(){
  if (document.getElementById('sl-css')) return;
  var st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { n:4, tiles:[], moves:0, t0:0, timer:null, secs:0, done:false,
          cells:[], boardEl:null, msgEl:null, movesEl:null, timeEl:null, barEl:null, barLbl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function solvedIdx(){
  var c = 0;
  for (var i = 0; i < S.tiles.length - 1; i++) if (S.tiles[i] === i + 1) c++;
  return c;
}
function holeIdx(){ return S.tiles.indexOf(0); }
function canMove(pos){
  var h = holeIdx(), n = S.n;
  var r1 = Math.floor(pos / n), c1 = pos % n, r2 = Math.floor(h / n), c2 = h % n;
  return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
}
function paint(){
  S.tiles.forEach(function(v, pos){
    var el = S.cells[pos];
    if (!el) return;
    el.className = 'sl-t' + (v === 0 ? ' hole' : '') + (v !== 0 && v === pos + 1 ? ' ok' : '');
    el.textContent = v === 0 ? '' : num(v);
  });
  var ok = solvedIdx();
  if (S.barEl) S.barEl.style.width = Math.round(ok / (S.tiles.length - 1) * 100) + '%';
  if (S.barLbl) S.barLbl.textContent = num(ok) + ' / ' + num(S.tiles.length - 1);
  if (S.movesEl) S.movesEl.textContent = num(S.moves);
  if (S.timeEl) S.timeEl.textContent = num(S.secs);
}
function tick(){ S.secs = Math.floor((Date.now() - S.t0) / 1000); if (S.timeEl) S.timeEl.textContent = num(S.secs); }
function stopTimer(){ if (S.timer){ clearInterval(S.timer); S.timer = null; } }
function shuffle(){
  S.tiles = [];
  for (var i = 1; i < S.n * S.n; i++) S.tiles.push(i);
  S.tiles.push(0);
  /* خلط بحركات قانونية بس، فالحل مضمون */
  var steps = 120 + S.n * S.n * 14, prev = -1;
  for (var k = 0; k < steps; k++){
    var h = holeIdx(), cand = [];
    var r = Math.floor(h / S.n), c = h % S.n;
    if (r > 0) cand.push(h - S.n);
    if (r < S.n - 1) cand.push(h + S.n);
    if (c > 0) cand.push(h - 1);
    if (c < S.n - 1) cand.push(h + 1);
    cand = cand.filter(function(p){ return p !== prev; });
    var pick = cand[Math.floor(Math.random() * cand.length)];
    S.tiles[h] = S.tiles[pick]; S.tiles[pick] = 0;
    prev = h;
  }
  if (solvedIdx() === S.tiles.length - 1) shuffle();
}
function checkWin(){
  if (solvedIdx() !== S.tiles.length - 1) return;
  S.done = true; stopTimer();
  var key = 'cafe.slide.best.' + S.n;
  var best = Number(store(key)) || 0;
  var better = best === 0 || S.moves < best;
  if (better) store(key, S.moves);
  var ov = document.createElement('div'); ov.className = 'sl-over';
  var card = document.createElement('div'); card.className = 'sl-card';
  var h = document.createElement('h3'); h.textContent = 'رتّبتها كلها';
  var p = document.createElement('p'); p.textContent = num(S.moves) + ' حركة في ' + num(S.secs) + ' ثانية' + (better ? ' · أحسن نتيجة ليك' : '');
  var b = document.createElement('button'); b.className = 'sl-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.boardEl.appendChild(ov);
  if (S.msgEl) S.msgEl.textContent = 'خلصتها';
  snd('win');
}
function move(pos){
  if (S.done || !canMove(pos)) return;
  if (!S.t0){ S.t0 = Date.now(); S.timer = setInterval(tick, 250); }
  var h = holeIdx();
  S.tiles[h] = S.tiles[pos]; S.tiles[pos] = 0;
  S.moves++; paint(); snd('tap');
  checkWin();
}
function start(){
  stopTimer();
  S.moves = 0; S.secs = 0; S.t0 = 0; S.done = false;
  shuffle();
  S.boardEl.innerHTML = '';
  S.cells = [];
  for (var i = 0; i < S.n * S.n; i++){
    var b = document.createElement('button');
    b.className = 'sl-t'; b.type = 'button'; b.setAttribute('data-pos', i);
    b.style.fontSize = (S.n >= 5 ? 17 : S.n >= 4 ? 22 : 27) + 'px';
    S.boardEl.appendChild(b); S.cells.push(b);
  }
  S.boardEl.style.gridTemplateColumns = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.boardEl.style.gridTemplateRows = 'repeat(' + S.n + ',minmax(0,1fr))';
  if (S.msgEl) S.msgEl.textContent = '';
  paint();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('slide'); if (go && go.size) S.n = Number(go.size); } catch(e){}
  var root = document.createElement('div'); root.className = 'sl-root';
  var top = document.createElement('div'); top.className = 'sl-top';
  var nm = document.createElement('div'); nm.className = 'sl-name'; nm.textContent = 'انزلاق المربعات';
  var sc = document.createElement('div'); sc.className = 'sl-scores';
  var b1 = document.createElement('div'); b1.className = 'sl-box';
  b1.innerHTML = '<span>حركات</span><b>0</b>'; S.movesEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'sl-box';
  b2.innerHTML = '<span>الوقت</span><b>0</b>'; S.timeEl = b2.querySelector('b');
  var b3 = document.createElement('div'); b3.className = 'sl-box';
  b3.innerHTML = '<span>أحسن حركات</span><b>—</b>'; S.bestEl = b3.querySelector('b');
  var bst = Number(store('cafe.slide.best.' + S.n)) || 0;
  S.bestEl.textContent = bst ? num(bst) : '—';
  sc.appendChild(b1); sc.appendChild(b2); sc.appendChild(b3);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'sl-stage';
  var board = document.createElement('div'); board.className = 'sl-board'; S.boardEl = board;
  stage.appendChild(board);

  var bar = document.createElement('div'); bar.className = 'sl-bar';
  var bl = document.createElement('div'); bl.className = 'sl-bar-l';
  bl.appendChild(document.createTextNode('قطع في مكانها'));
  S.barLbl = document.createElement('b'); bl.appendChild(S.barLbl);
  var track = document.createElement('div'); track.className = 'sl-track';
  S.barEl = document.createElement('i'); track.appendChild(S.barEl);
  bar.appendChild(bl); bar.appendChild(track);
  stage.appendChild(bar);

  var msg = document.createElement('div'); msg.className = 'sl-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'sl-tip';
  tip.textContent = 'الفراغ هو المكان الفاضي. دوس على أي قطعة جنبه وهي بتزحلق مكانه. رتّب الأرقام من 1 لآخر رقم والفراغ يبقى في الركن. القطعة اللي في مكانها بتبقى خضرا.';
  var acts = document.createElement('div'); acts.className = 'sl-acts';
  var again = document.createElement('button'); again.className = 'sl-act'; again.textContent = 'خلط من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  board.addEventListener('click', function(e){
    var c = e.target.closest('.sl-t');
    if (!c) return;
    move(+c.getAttribute('data-pos'));
  });
  start();
  return { destroy: function(){ stopTimer(); } };
}
window.CafeGames.register({
  id:'slide', name:'انزلاق المربعات',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="13" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="13" width="7" height="7" rx="1.6"/><path d="M14 16.5h5"/></svg>',
  tagline:'15-بازل · 3×3 لحد 5×5 · حركات ووقت',
  mount: mount
});
window.SlideGame = { state: S, move: move, start: start };
})(typeof window !== 'undefined' ? window : this);
