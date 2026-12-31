/* مطابقة الحلويات: شبكة 8×8، تبدّل حلويتين متجاورتين، 3 وأكتر في صف أو عمود بيتشالوا،
   اللي فوق بينزل والفراغ بيتملى من فوق. عدد حركات محدود وهدف نقاط. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.cd-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#2a1220,#08050a 76%)!important;
  background-color:#08050a!important;
  color:#F6E7C8;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
html body .cafe-host .cd-root.cd-root{padding-top:46px!important;padding-bottom:8px!important;padding-left:8px!important;padding-right:8px!important}
.cd-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.cd-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFD9E8}
.cd-scores{display:flex;gap:8px;justify-content:center}
.cd-box{display:flex;flex-direction:column;align-items:center;padding:5px 14px;border-radius:12px;
  border:1px solid rgba(255,217,232,.28);background:rgba(14,8,14,.72)}
.cd-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(255,217,232,.85)}
.cd-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF3F8;direction:ltr}
.cd-stage{flex:1 1 auto;min-height:0;display:grid;place-items:center}
.cd-grid{position:relative;display:grid;gap:4px;padding:7px;border-radius:18px;width:auto;height:100%;max-width:100%;aspect-ratio:1/1;
  background:rgba(24,10,20,.75);box-shadow:inset 0 0 0 2px rgba(255,217,232,.25),0 14px 30px rgba(0,0,0,.5);touch-action:manipulation}
.cd-cell{position:relative;border-radius:10px;background:rgba(255,255,255,.05);border:0;padding:0;display:grid;place-items:center}
.cd-cell.on{box-shadow:inset 0 0 0 3px #FFF3F8}
.cd-cd{width:86%;height:86%;border-radius:50%;position:relative;
  box-shadow:inset 0 3px 0 rgba(255,255,255,.65),inset 0 -4px 0 rgba(0,0,0,.25),0 3px 7px rgba(0,0,0,.45);
  transition:transform .12s ease}
.cd-cd.pop{transform:scale(.2);opacity:0}
.cd-0{background:radial-gradient(circle at 34% 30%,#FFE2C8,#F0743A 62%,#A83A12)}
.cd-1{background:radial-gradient(circle at 34% 30%,#FFF0C0,#FFC63A 62%,#C98A00)}
.cd-2{background:radial-gradient(circle at 34% 30%,#D8F6E4,#3FD98A 62%,#1B8A50)}
.cd-3{background:radial-gradient(circle at 34% 30%,#FFF7E4,#E3C68C 62%,#96743A)}
.cd-4{background:radial-gradient(circle at 34% 30%,#E8D6BC,#B98A46 62%,#6E4A18)}
.cd-cd:after{content:'';position:absolute;left:22%;top:16%;width:26%;height:20%;border-radius:50%;
  background:rgba(255,255,255,.85);filter:blur(.5px)}
.cd-prog{flex:0 0 auto;display:flex;flex-direction:column;gap:5px;padding:0 2px}
.cd-prog-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(255,217,232,.9)}
.cd-prog-l b{font:900 13px 'Tajawal',sans-serif;color:#FFF3F8;margin-inline-start:auto;direction:ltr}
.cd-bar{height:7px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,217,232,.25)}
.cd-bar i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#E85C96,#FFD9E8);transition:width .18s ease}
.cd-tip{flex:0 0 auto;padding:7px 10px;border-radius:13px;border:1px solid rgba(255,217,232,.2);background:rgba(10,5,10,.55);
  font:700 10.5px 'Tajawal',sans-serif;color:rgba(255,240,246,.82);line-height:1.4}
.cd-msg{flex:0 0 auto;text-align:center;font:900 12px 'Tajawal',sans-serif;color:#FFD9E8;min-height:14px}
.cd-acts{flex:0 0 auto;display:flex;gap:8px}
.cd-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE0EC,#E85C96);color:#3A0618}
.cd-btn.ghost{background:rgba(255,217,232,.1);border:1px solid rgba(255,217,232,.3);color:#FFE0EC}
.cd-over{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(6,3,8,.9);border-radius:18px;padding:18px;text-align:center}
.cd-over h3{margin:0 0 6px;font:900 22px 'Tajawal',sans-serif;color:#FFD9E8}
.cd-over p{margin:0 0 12px;font:800 13px 'Tajawal',sans-serif;color:#EFDCE4}
/* الوضع الأفقي: اللوحة تاخد ارتفاع الشاشة، والنقط والأزرار على الجنبين */
@media (min-aspect-ratio:4/3){
  .cd-root{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);
    grid-template-rows:auto auto auto 1fr;align-items:start;column-gap:20px;row-gap:10px;padding:14px 20px}
  .cd-top{grid-column:1;grid-row:1 / span 2}
  .cd-stage{grid-column:2;grid-row:1 / span 4;align-self:center}
  .cd-grid{width:84vh;max-width:84vh;height:auto}
  .cd-prog{grid-column:3;grid-row:1}
  .cd-msg{grid-column:3;grid-row:2}
  .cd-tip{grid-column:3;grid-row:3}
  .cd-acts{grid-column:3;grid-row:4;align-self:end}
}
`;
function inject(){ if (document.getElementById('cd-css')) return; var s=document.createElement('style'); s.id='cd-css'; s.textContent=CSS; document.head.appendChild(s); }
var N = 8, COLORS = 5;
var S = { progEl:null, progB:null, grid:[], sel:null, score:0, best:0, moves:20, target:1000, busy:false,
  gridEl:null, scoreEl:null, bestEl:null, movesEl:null, msgEl:null, overEl:null };
var KEY = 'cg.candy.best';
function num(v){ try { return fmtNum(v); } catch(e){ return String(v); } }
function rnd(){ return Math.floor(Math.random()*COLORS); }
function makeGrid(){
  S.grid = [];
  for (var r=0;r<N;r++){
    S.grid.push([]);
    for (var c=0;c<N;c++){
      var v = rnd(), guard = 0;
      while (guard++ < 30 && ((c>=2 && S.grid[r][c-1] === v && S.grid[r][c-2] === v) || (r>=2 && S.grid[r-1][c] === v && S.grid[r-2][c] === v))) v = rnd();
      S.grid[r].push(v);
    }
  }
}
function matches(){
  var out = {};
  var r, c, k;
  for (r=0;r<N;r++){
    c = 0;
    while (c < N){
      var v = S.grid[r][c], j = c;
      while (j < N && S.grid[r][j] === v) j++;
      if (v >= 0 && j - c >= 3) for (k=c;k<j;k++) out[r + ',' + k] = 1;
      c = j;
    }
  }
  for (c=0;c<N;c++){
    r = 0;
    while (r < N){
      var v2 = S.grid[r][c], j2 = r;
      while (j2 < N && S.grid[j2][c] === v2) j2++;
      if (v2 >= 0 && j2 - r >= 3) for (k=r;k<j2;k++) out[k + ',' + c] = 1;
      r = j2;
    }
  }
  return Object.keys(out);
}
function paint(){
  if (!S.gridEl) return;
  S.gridEl.innerHTML = '';
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var cell = document.createElement('button');
    cell.className = 'cd-cell' + (S.sel && S.sel[0] === r && S.sel[1] === c ? ' on' : '');
    cell.setAttribute('data-r', r); cell.setAttribute('data-c', c);
    var v = S.grid[r][c];
    if (v >= 0){
      var d = document.createElement('span');
      d.className = 'cd-cd cd-' + v;
      cell.appendChild(d);
    }
    S.gridEl.appendChild(cell);
  }
  if (S.progEl) S.progEl.textContent = num(S.score) + ' / ' + num(S.target);
  if (S.progB) S.progB.style.width = Math.max(2, Math.min(100, Math.round(S.score / S.target * 100))) + '%';
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  if (S.movesEl) S.movesEl.textContent = num(S.moves);
  if (S.best < S.score){ S.best = S.score; try { store(KEY, S.best); } catch(e){} }
  if (S.bestEl) S.bestEl.textContent = num(S.best);
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function collapse(){
  for (var c=0;c<N;c++){
    var write = N-1;
    for (var r=N-1;r>=0;r--){
      if (S.grid[r][c] >= 0){ S.grid[write][c] = S.grid[r][c]; write--; }
    }
    for (var rr=write;rr>=0;rr--) S.grid[rr][c] = rnd();
  }
}
function resolve(cb){
  var m = matches();
  if (!m.length){ cb(); return; }
  m.forEach(function(k){ var p = k.split(','); S.grid[+p[0]][+p[1]] = -1; });
  S.score += m.length * 10;
  snd('win');
  paint();
  setTimeout(function(){
    collapse();
    paint();
    setTimeout(function(){ resolve(cb); }, 130);
  }, 150);
}
function trySwap(a, b){
  if (S.busy) return;
  var ar = a[0], ac = a[1], br = b[0], bc = b[1];
  if (Math.abs(ar-br) + Math.abs(ac-bc) !== 1) return;
  S.busy = true;
  var tmp = S.grid[ar][ac]; S.grid[ar][ac] = S.grid[br][bc]; S.grid[br][bc] = tmp;
  paint();
  var m = matches();
  if (!m.length){
    setTimeout(function(){
      var t2 = S.grid[ar][ac]; S.grid[ar][ac] = S.grid[br][bc]; S.grid[br][bc] = t2;
      paint(); S.busy = false; say('التبديل ده مش بيعمل 3');
      snd('tap');
    }, 180);
    return;
  }
  S.moves--;
  say('');
  resolve(function(){
    S.busy = false;
    paint();
    if (S.moves <= 0 || S.score >= S.target) endGame();
  });
}
function endGame(){
  var won = S.score >= S.target;
  /* the shared end screen: card, cream text, gold button, never under the bar */
  if (S.overEl){ S.overEl.innerHTML = ''; S.overEl.style.display = 'none'; }
  snd(won ? 'win' : 'lose');
  var again = function(){ try { start(); } catch(e){} };
  if (window.CafeEndScreen && CafeEndScreen.show){
    CafeEndScreen.show({
      win: won,
      title: won ? 'وصلت للهدف' : 'خلصت الحركات',
      sub: won ? 'أداء جامد' : 'قرّبت',
      stats: [{ label:'مجموعك', value: S.score }, { label:'الهدف', value: S.target }],
      button: 'من جديد',
      onClose: again
    });
  } else { again(); }
}
function start(){
  makeGrid();
  S.sel = null; S.score = 0; S.moves = S.movesMax || 20; S.busy = false;
  if (S.overEl) S.overEl.style.display = 'none';
  paint(); say('بدّل حلويتين متجاورتين تعمل 3');
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('candy'); if (go){ if (go.moves) S.movesMax = Number(go.moves); if (go.target) S.target = Number(go.target); } } catch(e){}
  var root = document.createElement('div'); root.className = 'cd-root';
  var top = document.createElement('div'); top.className = 'cd-top';
  var nm = document.createElement('div'); nm.className = 'cd-name'; nm.textContent = 'مطابقة الحلويات';
  var sc = document.createElement('div'); sc.className = 'cd-scores';
  var b1 = document.createElement('div'); b1.className = 'cd-box';
  b1.innerHTML = '<span>مجموعك</span><b>0</b>'; S.scoreEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'cd-box';
  b2.innerHTML = '<span>حركات</span><b>0</b>'; S.movesEl = b2.querySelector('b');
  var b3 = document.createElement('div'); b3.className = 'cd-box';
  b3.innerHTML = '<span>أحسن</span><b>0</b>'; S.bestEl = b3.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2); sc.appendChild(b3);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'cd-stage';
  var grid = document.createElement('div'); grid.className = 'cd-grid'; S.gridEl = grid;
  grid.style.gridTemplateColumns = 'repeat(' + N + ',minmax(0,1fr))';
  grid.style.gridTemplateRows = 'repeat(' + N + ',minmax(0,1fr))';
  var over = document.createElement('div'); over.className = 'cd-over'; over.style.display = 'none'; S.overEl = over;
  grid.appendChild(over);
  stage.appendChild(grid);

  var prog = document.createElement('div'); prog.className = 'cd-prog';
  var pl = document.createElement('div'); pl.className = 'cd-prog-l';
  pl.appendChild(document.createTextNode('تقدمك للهدف'));
  S.progEl = document.createElement('b'); pl.appendChild(S.progEl);
  var bar = document.createElement('div'); bar.className = 'cd-bar';
  S.progB = document.createElement('i'); bar.appendChild(S.progB);
  prog.appendChild(pl); prog.appendChild(bar);
  var tip = document.createElement('div'); tip.className = 'cd-tip';
  tip.textContent = 'دوس على حلويتين متجاورتين تبدّلهم. لو التبديل عمل 3 في صف أو عمود بيتشالوا والنقط بتزيد، واللي فوق بينزل. الحركات محدودة فخلي كل حركة بتحسب.';

  var msg = document.createElement('div'); msg.className = 'cd-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'cd-acts';
  var again = document.createElement('button'); again.className = 'cd-btn'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(prog); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  /* اللمس والماوس الاتنين: pointerdown بيغطي التليفون والكمبيوتر،
     والـclick فاضل للكيبورد والمتصفحات القديمة، ومش بيتنفذ مرتين */
  function pickAt(t){
    var cell = t && t.closest ? t.closest('.cd-cell') : null;
    if (!cell) return;
    var r = +cell.getAttribute('data-r'), c = +cell.getAttribute('data-c');
    if (!S.sel){ S.sel = [r,c]; paint(); return; }
    if (S.sel[0] === r && S.sel[1] === c){ S.sel = null; paint(); return; }
    var prev = S.sel; S.sel = null;
    trySwap(prev, [r,c]);
    paint();
  }
  var lastPick = 0;
  grid.addEventListener('pointerdown', function(e){
    if (e.pointerType === 'mouse' && e.button > 0) return;
    lastPick = Date.now();
    pickAt(e.target);
  });
  grid.addEventListener('click', function(e){
    if (Date.now() - lastPick < 700) return;
    pickAt(e.target);
  });

  try { S.best = Number(store(KEY)) || 0; } catch(e){ S.best = 0; }
  if (!S.movesMax) S.movesMax = 20;
  if (!S.target) S.target = 1000;
  start();
  return {};
}
window.CafeGames.register({
  id:'candy', name:'مطابقة الحلويات',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="9" r="3.2"/><circle cx="16" cy="9" r="3.2"/><circle cx="8" cy="16.5" r="3.2"/><circle cx="16" cy="16.5" r="3.2"/></svg>',
  tagline:'8×8 · 3 في صف · حركات محدودة',
  mount: mount
});
window.CandyGame = { state: S, start: start, swap: trySwap };
})(typeof window !== 'undefined' ? window : this);
