/* 2048: شبكة 4×4، حرّك كل البلاطات في اتجاه واحد، البلاطتين المتساويين بيتجمعوا في واحدة
   بقيمة الضعف. الهدف اللي في الإعدادات (512 / 1024 / 2048). لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.g2-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#16241b,#050907 74%);
  color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(46px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))}
.g2-top{position:relative;display:flex;align-items:center;gap:8px;flex:0 0 auto;min-height:52px;
  padding:12px 96px 12px 14px;background:linear-gradient(180deg,#15241C,#0B1410);
  border-bottom:1px solid rgba(243,197,106,.30);box-shadow:0 8px 20px rgba(0,0,0,.45)}
.g2-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.g2-name{position:absolute;left:0;right:0;text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFE9A8;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,.75)}
.g2-scores{display:flex;gap:8px;flex:0 0 auto}
.g2-box{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 10px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(8,14,10,.72)}
.g2-box span{font:800 10.5px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.g2-box b{font:900 16px 'Tajawal',sans-serif;color:#FFF3D2;direction:ltr}
.g2-stage{flex:1 1 auto;min-height:0;display:grid;place-items:start center;gap:10px;align-content:start}
.g2-board{position:relative;width:100%;max-width:min(100%,62vh);aspect-ratio:1/1;display:grid;
  grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:repeat(4,minmax(0,1fr));gap:8px;padding:8px;
  border-radius:16px;background:rgba(6,12,9,.72);box-shadow:inset 0 0 0 2px rgba(243,197,106,.28),0 14px 30px rgba(0,0,0,.5);
  touch-action:none;user-select:none}
.g2-cell{position:relative;border-radius:11px;background:rgba(255,246,220,.05);display:grid;place-items:center;overflow:hidden}
.g2-tile{width:100%;height:100%;display:grid;place-items:center;border-radius:11px;
  font:900 30px 'Tajawal',system-ui,sans-serif;direction:ltr;color:#2A1B04;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.45),0 4px 10px rgba(0,0,0,.35);
  animation:g2pop .13s ease-out}
@keyframes g2pop{from{transform:scale(.72);opacity:.4}to{transform:scale(1);opacity:1}}
.g2-1{background:linear-gradient(180deg,#FFF6DC,#EADFC2);color:#4a3a18}
.g2-2{background:linear-gradient(180deg,#FFF0C0,#E8D08A);color:#4a3a18}
.g2-3{background:linear-gradient(180deg,#FFE39A,#E7B75A);color:#3a2a06}
.g2-4{background:linear-gradient(180deg,#FFD178,#E09B32);color:#33230a}
.g2-5{background:linear-gradient(180deg,#FFB45C,#D9752A);color:#2b1503}
.g2-6{background:linear-gradient(180deg,#FF9A5C,#C8542A);color:#2b0f03}
.g2-7{background:linear-gradient(180deg,#FF7A6A,#B93A2E);color:#fff6ef}
.g2-8{background:linear-gradient(180deg,#FFD24A,#E8A400);color:#2b1c02}
.g2-9{background:linear-gradient(180deg,#9BE86A,#4FA028);color:#0f2405}
.g2-10{background:linear-gradient(180deg,#5FE0A8,#1E8A5C);color:#04200f}
.g2-11{background:linear-gradient(180deg,#6AD8FF,#1F7FA8);color:#04202b}
.g2-12{background:linear-gradient(180deg,#B58CFF,#6B3FB8);color:#f6f0ff}
.g2-prog{flex:0 0 auto;display:flex;flex-direction:column;gap:5px;padding:0 2px}
.g2-prog-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.g2-prog-l b{font:900 13px 'Tajawal',sans-serif;color:#FFF3D2;margin-inline-start:auto;direction:ltr}
.g2-bar{height:9px;border-radius:999px;background:rgba(255,255,255,.09);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(243,197,106,.25)}
.g2-bar i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#E0A63A,#FFE9A8);transition:width .18s ease}
.g2-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:18px}
.g2-tip{flex:0 0 auto;display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:13px;
  border:1px solid rgba(243,197,106,.22);background:rgba(8,14,10,.55)}
.g2-tip b{font:900 12.5px 'Tajawal',sans-serif;color:#FFE9A8}
.g2-tip span{font:700 11.5px 'Tajawal',sans-serif;color:rgba(246,231,200,.8);line-height:1.55}
.g2-pad{flex:0 0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.g2-arrow{height:46px;border-radius:13px;border:1.5px solid rgba(243,197,106,.4);background:rgba(12,20,16,.85);
  color:#FFE9A8;font:900 19px 'Tajawal',sans-serif}
.g2-arrow:active{background:rgba(243,197,106,.24)}
.g2-acts{flex:0 0 auto;display:flex;gap:8px}
.g2-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.g2-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
.g2-over{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(4,7,10,.88);border-radius:16px;padding:18px;text-align:center}
.g2-over h3{margin:0 0 6px;font:900 22px 'Tajawal',sans-serif;color:#FFE9A8}
.g2-over p{margin:0 0 12px;font:800 13px 'Tajawal',sans-serif;color:#E7DCC4}
.g2-over .g2-row{display:flex;gap:8px;justify-content:center}
`;
function inject(){ if (document.getElementById('g2-css')) return; var s=document.createElement('style'); s.id='g2-css'; s.textContent=CSS; document.head.appendChild(s); }

var N = 4;
var S = { top:0, progEl:null, progB:null, grid:[], score:0, best:0, target:2048, won:false, keep:false, over:false, prev:null, boardEl:null, scoreEl:null, bestEl:null, msgEl:null, overEl:null };
var KEY = 'cg.g2048.best';

function num(v){ try { return fmtNum(v); } catch(e){ return String(v); } }
function cls(v){ var i = 0; while (v > 1){ v = v/2; i++; } return 'g2-' + Math.min(i, 12); }
function empty(){ var out=[]; for (var r=0;r<N;r++) for (var c=0;c<N;c++) if (!S.grid[r][c]) out.push([r,c]); return out; }
function addTile(){
  var e = empty(); if (!e.length) return;
  var p = e[Math.floor(Math.random()*e.length)];
  S.grid[p[0]][p[1]] = Math.random() < 0.9 ? 2 : 4;
}
function fresh(){
  S.grid = []; for (var r=0;r<N;r++){ S.grid.push([]); for (var c=0;c<N;c++) S.grid[r].push(0); }
  S.score = 0; S.won = false; S.keep = false; S.over = false; S.prev = null;
  addTile(); addTile();
}
function snapshot(){
  return { grid: S.grid.map(function(row){ return row.slice(); }), score: S.score, won: S.won, keep: S.keep };
}
function restore(snap){
  S.grid = snap.grid.map(function(row){ return row.slice(); });
  S.score = snap.score; S.won = snap.won; S.keep = snap.keep; S.over = false;
}
function slideLine(line){
  var out = line.filter(function(v){ return v; }), gained = 0, merged = [];
  for (var i=0;i<out.length-1;i++){
    if (out[i] === out[i+1]){ out[i] = out[i]*2; gained += out[i]; out.splice(i+1,1); merged.push(out[i]); }
  }
  while (out.length < N) out.push(0);
  return { line: out, gained: gained, merged: merged };
}
function move(dir){
  if (S.over) return;
  var before = snapshot();
  var gained = 0, moved = false, best = 0;
  for (var i=0;i<N;i++){
    var line = [];
    for (var j=0;j<N;j++){
      var r = dir === 'up' ? j : (dir === 'down' ? N-1-j : i);
      var c = dir === 'left' ? j : (dir === 'right' ? N-1-j : i);
      line.push(S.grid[r][c]);
    }
    var res = slideLine(line);
    gained += res.gained;
    res.merged.forEach(function(v){ if (v > best) best = v; });
    for (var k=0;k<N;k++){
      var r2 = dir === 'up' ? k : (dir === 'down' ? N-1-k : i);
      var c2 = dir === 'left' ? k : (dir === 'right' ? N-1-k : i);
      if (S.grid[r2][c2] !== res.line[k]) moved = true;
      S.grid[r2][c2] = res.line[k];
    }
  }
  if (!moved) return;
  S.prev = before;
  S.score += gained;
  if (best) snd('win'); else snd('tap');
  addTile();
  if (!S.won && S.score >= 0){
    var top = 0;
    for (var r=0;r<N;r++) for (var c=0;c<N;c++) if (S.grid[r][c] > top) top = S.grid[r][c];
    if (top >= S.target) S.won = true;
  }
  if (!canMove()) S.over = true;
  paint();
  if (S.won && !S.keep) showOver(true);
  else if (S.over) showOver(false);
}
function canMove(){
  if (empty().length) return true;
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var v = S.grid[r][c];
    if (c < N-1 && S.grid[r][c+1] === v) return true;
    if (r < N-1 && S.grid[r+1][c] === v) return true;
  }
  return false;
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function paint(){
  if (!S.boardEl) return;
  S.boardEl.innerHTML = '';
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var cell = document.createElement('div'); cell.className = 'g2-cell';
    var v = S.grid[r][c];
    if (v){
      var t = document.createElement('div');
      t.className = 'g2-tile ' + cls(v);
      t.textContent = num(v);
      if (v >= 1000) t.style.fontSize = '21px'; else if (v >= 100) t.style.fontSize = '26px';
      cell.appendChild(t);
    }
    S.boardEl.appendChild(cell);
  }
  var topTile = 0;
  for (var rr=0;rr<N;rr++) for (var cc=0;cc<N;cc++) if (S.grid[rr][cc] > topTile) topTile = S.grid[rr][cc];
  if (S.progEl) S.progEl.textContent = num(topTile) + ' / ' + num(S.target);
  if (S.progB) S.progB.style.width = Math.max(2, Math.min(100, Math.round(topTile / S.target * 100))) + '%';
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  if (S.best > 0){ try { store(KEY, S.best); } catch(e){} }
  if (S.bestEl) S.bestEl.textContent = num(S.best);
}
function showOver(won){
  if (!S.overEl || !S.boardEl) return;
  S.overEl.innerHTML = '';
  var h = document.createElement('h3'); h.textContent = won ? 'وصلت للهدف' : 'مفيش حركة';
  var p = document.createElement('p');
  p.textContent = won ? ('وصلت لـ ' + num(S.target) + ' · مجموعك ' + num(S.score)) : ('مجموعك ' + num(S.score));
  var row = document.createElement('div'); row.className = 'g2-row';
  var again = document.createElement('button'); again.className = 'g2-btn'; again.textContent = 'من جديد';
  again.onclick = function(){ hideOver(); fresh(); paint(); say('اسحب أو دوس على الأسهم'); };
  row.appendChild(again);
  if (won){
    var keep = document.createElement('button'); keep.className = 'g2-btn ghost'; keep.textContent = 'كمّل';
    keep.onclick = function(){ S.keep = true; hideOver(); paint(); };
    row.appendChild(keep);
  }
  S.overEl.appendChild(h); S.overEl.appendChild(p); S.overEl.appendChild(row);
  S.overEl.style.display = 'grid';
}
function hideOver(){ if (S.overEl) S.overEl.style.display = 'none'; }

function mount(host, ctx){
  inject();
  var root = document.createElement('div'); root.className = 'g2-root';

  var top = document.createElement('div'); top.className = 'g2-top';
  var nm = document.createElement('div'); nm.className = 'g2-name'; nm.textContent = '2048';
  top.appendChild(nm);

  var scores = document.createElement('div'); scores.className = 'g2-scores';
  var b1 = document.createElement('div'); b1.className = 'g2-box';
  b1.innerHTML = '<span>مجموعك</span><b>0</b>';
  S.scoreEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'g2-box';
  b2.innerHTML = '<span>أحسن مجموع</span><b>0</b>';
  S.bestEl = b2.querySelector('b');
  scores.appendChild(b1); scores.appendChild(b2);

  var board = document.createElement('div'); board.className = 'g2-board';
  S.boardEl = board;
  var over = document.createElement('div'); over.className = 'g2-over'; over.style.display = 'none';
  S.overEl = over;

  var prog = document.createElement('div'); prog.className = 'g2-prog';
  var pl = document.createElement('div'); pl.className = 'g2-prog-l';
  pl.appendChild(document.createTextNode('أعلى بلاطة'));
  S.progEl = document.createElement('b'); pl.appendChild(S.progEl);
  var bar = document.createElement('div'); bar.className = 'g2-bar';
  S.progB = document.createElement('i'); bar.appendChild(S.progB);
  prog.appendChild(pl); prog.appendChild(bar);

  var msg = document.createElement('div'); msg.className = 'g2-msg'; S.msgEl = msg;

  var pad = document.createElement('div'); pad.className = 'g2-pad';
  [['up','▲'],['left','◀'],['down','▼'],['right','▶']].forEach(function(p){
    var b = document.createElement('button'); b.className = 'g2-arrow'; b.textContent = p[1];
    b.setAttribute('aria-label', p[0]);
    b.onclick = function(){ move(p[0]); };
    pad.appendChild(b);
  });

  var acts = document.createElement('div'); acts.className = 'g2-acts';
  var again = document.createElement('button'); again.className = 'g2-btn'; again.textContent = 'من جديد';
  again.onclick = function(){ hideOver(); fresh(); paint(); say('اسحب أو دوس على الأسهم'); };
  var undo = document.createElement('button'); undo.className = 'g2-btn ghost'; undo.textContent = 'تراجع';
  undo.onclick = function(){
    if (!S.prev){ say('مفيش حركة ترجعها'); return; }
    var snap = S.prev; S.prev = null; restore(snap); hideOver(); paint(); say('رجعت حركة');
  };
  acts.appendChild(again); acts.appendChild(undo);

  var stage = document.createElement('div'); stage.className = 'g2-stage';
  stage.appendChild(board);
  root.appendChild(top); root.appendChild(scores); root.appendChild(stage);
  board.appendChild(over);
  var tip = document.createElement('div'); tip.className = 'g2-tip';
  var tb = document.createElement('b'); tb.textContent = 'إزاي تلعب';
  var ts = document.createElement('span'); ts.textContent = 'اسحب في أي اتجاه فكل البلاطات تتحرك مع بعض. البلاطتين اللي عليهم نفس الرقم بيتجموا في واحدة بالضعف، وكل ما تجمع أكتر الأرقام تكبر لحد ما توصل للهدف.';
  tip.appendChild(tb); tip.appendChild(ts);
  root.appendChild(prog); root.appendChild(msg); root.appendChild(tip); root.appendChild(pad); root.appendChild(acts);
  host.appendChild(root);

  /* target from the game's own settings */
  try { var go = window.CafeGames.gopts('g2048'); S.target = Number(go && go.target) || 2048; } catch(e){ S.target = 2048; }
  try { S.best = Number(store(KEY)) || 0; } catch(e){ S.best = 0; }

  /* swipe */
  var sx = 0, sy = 0, sw = false;
  board.addEventListener('touchstart', function(e){
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; sw = true;
  }, { passive:true });
  board.addEventListener('touchend', function(e){
    if (!sw) return; sw = false;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Math.abs(dx) < 24 && Math.abs(dy) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
    else move(dy > 0 ? 'down' : 'up');
  });
  function onKey(e){
    var k = e.key;
    if (k === 'ArrowUp') move('up');
    else if (k === 'ArrowDown') move('down');
    else if (k === 'ArrowLeft') move('left');
    else if (k === 'ArrowRight') move('right');
    else return;
    e.preventDefault();
  }
  document.addEventListener('keydown', onKey);

  fresh(); paint(); say('اسحب أو دوس على الأسهم · الهدف ' + num(S.target));
  return { destroy: function(){ document.removeEventListener('keydown', onKey); } };
}

window.CafeGames.register({
  id:'g2048', name:'2048',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/></svg>',
  tagline:'4×4 · اجمع الأرقام · الهدف من الإعدادات',
  mount: mount
});
window.Game2048 = { state: S, move: move, fresh: fresh };
})(typeof window !== 'undefined' ? window : this);
