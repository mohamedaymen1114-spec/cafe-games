/* سودوكو: شبكة 9×9، تدوس على خانة وتختار رقم، والأرقام الغلط بتتلوّن أحمر.
   لعبة مهارة بلا فلوس: مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.sd-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.sd-top{position:relative;display:flex;align-items:center;gap:8px;min-height:50px;padding:14px 96px 12px 14px;
  background:linear-gradient(180deg,#15241C,#0B1410);border-bottom:1px solid rgba(243,197,106,.30);box-shadow:0 8px 20px rgba(0,0,0,.5)}
.sd-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.sd-name{position:absolute;left:0;right:0;text-align:center;font:900 17px 'Tajawal',sans-serif;color:#FFE9A8;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,.75)}
.sd-tries{position:relative;font:900 12.5px 'Tajawal',sans-serif;color:#F3E3BE;text-align:left}
.sd-board{flex:1 1 auto;position:relative;aspect-ratio:1/1;max-height:100%;height:100%;width:auto;margin:auto;
  background:url(assets/sudoku/board.webp) center/100% 100% no-repeat;border-radius:10px;
  box-shadow:0 16px 30px rgba(0,0,0,.55);min-height:0}
.sd-cell{position:absolute;width:9.5556%;height:9.5556%;display:grid;place-items:center;border-radius:3px;
  background:none;user-select:none}
.sd-cell img{width:74%;height:74%;object-fit:contain;display:block;filter:drop-shadow(0 1px 2px rgba(0,0,0,.4))}
.sd-cell.sel{background:rgba(255,233,168,.22);box-shadow:inset 0 0 0 2px rgba(255,233,168,.85)}
.sd-cell.peer{background:rgba(255,255,255,.07)}
.sd-cell.same{background:rgba(255,233,168,.10)}
.sd-cell.bad{background:rgba(255,80,60,.30)}
.sd-cell.br,.sd-cell.bb{border:0}
/* grid lines aligned to the cells (cells sit at 7% + k*9.5556%) */
.sd-board::before{content:'';position:absolute;inset:0;pointer-events:none;z-index:3;border-radius:10px;
  background-image:
    linear-gradient(to right, rgba(28,14,4,.90) 0 3px, transparent 3px),
    linear-gradient(to right, rgba(28,14,4,.90) 0 3px, transparent 3px),
    linear-gradient(to bottom, rgba(28,14,4,.90) 0 3px, transparent 3px),
    linear-gradient(to bottom, rgba(28,14,4,.90) 0 3px, transparent 3px),
    linear-gradient(to right, rgba(52,30,12,.34) 0 1px, transparent 1px),
    linear-gradient(to bottom, rgba(52,30,12,.34) 0 1px, transparent 1px);
  background-position:35.6668% 0, 64.3334% 0, 0 35.6668%, 0 64.3334%, 7% 0, 0 7%;
  background-size:3px 100%, 3px 100%, 100% 3px, 100% 3px, 9.5556% 100%, 100% 9.5556%;
  background-repeat:no-repeat, no-repeat, no-repeat, no-repeat, repeat-x, repeat-y;}
.sd-msg:empty{display:none}
.sd-msg{text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE9A8;min-height:30px;margin:0 12px;
  padding:6px 12px;background:#0E1913;border:1px solid rgba(243,197,106,.22);border-radius:12px}
.sd-pad{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;padding:0 12px 8px;direction:ltr}
.sd-num{border:0;border-radius:12px;padding:12px 0;font:900 17px 'Tajawal',sans-serif;
  background:rgba(243,197,106,.12);border:1px solid rgba(243,197,106,.28);color:#FFE9A8}
.sd-num:active{background:rgba(243,197,106,.26)}
.sd-num.erase{font:900 12.5px 'Tajawal',sans-serif;color:#F3E3BE}
.sd-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.sd-left{flex:1 1 auto;min-height:0;margin:0 12px 8px;padding:26px 12px 10px;background:#0E1913;
  border:1px solid rgba(243,197,106,.22);border-radius:12px;position:relative;
  display:grid;grid-template-columns:repeat(3,1fr);gap:7px;align-content:start;overflow:hidden}
.sd-left::before{content:'الرقم : الباقي';position:absolute;top:6px;right:12px;font:900 11px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.sd-chip{display:flex;align-items:center;justify-content:center;gap:7px;height:36px;border-radius:10px;
  background:rgba(243,197,106,.08);border:1px solid rgba(243,197,106,.22);font:900 13px 'Tajawal',sans-serif;color:#FFE9A8}
.sd-chip.done{opacity:.42}
.sd-chip b{font:900 13px 'Tajawal',sans-serif;color:#FFF3D2;direction:ltr}
.sd-side{display:flex;flex-direction:column;gap:6px;min-height:0}
@media (orientation:landscape) and (max-height:560px){
  .sd-root{display:grid;grid-template-columns:minmax(0,1fr) 250px;grid-template-rows:auto minmax(0,1fr);
           grid-template-areas:"top top" "board side";height:100%}
  .sd-top{grid-area:top;padding:4px 10px 2px}
  .sd-board{grid-area:board;height:min(97%,84vh);max-height:84vh;width:auto;margin:0 auto;justify-self:center}
  .sd-side{grid-area:side;padding:4px 8px 8px;justify-content:center}
  .sd-pad{grid-template-columns:repeat(3,1fr);gap:6px;padding:0}
  .sd-num{padding:9px 0;font-size:15px}
  .sd-msg{padding:0 0 2px}
  .sd-actions{padding:0;gap:6px}
}
.sd-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.sd-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
`;
function inject(){ if (document.getElementById('sd-css')) return; var s=document.createElement('style'); s.id='sd-css'; s.textContent=CSS; document.head.appendChild(s); }

/* ---------- puzzle generation: build a full valid grid, then take cells away ---------- */
function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function pattern(r,c){ return (3*(r%3) + Math.floor(r/3) + c) % 9; }
function bands(){ /* shuffle whole 3-row bands and the rows inside each band: keeps the grid valid */
  var b = shuffle([0,1,2]), out = [];
  for (var i=0;i<3;i++){ var w = shuffle([0,1,2]); for (var j=0;j<3;j++) out.push(b[i]*3 + w[j]); }
  return out;
}
function fullGrid(){
  var rows = bands();
  var cols = bands();
  var nums = shuffle([1,2,3,4,5,6,7,8,9]);
  var g = [];
  for (var r=0;r<9;r++){ g.push([]); for (var c=0;c<9;c++) g[r].push(nums[pattern(rows[r], cols[c])]); }
  return g;
}
function solvableCount(g, limit){ /* count solutions up to limit, cheap backtracking */
  var best = null, bestOpts = 10;
  for (var r=0;r<9;r++) for (var c=0;c<9;c++) if (!g[r][c]){
    var opts = [];
    for (var v=1;v<=9;v++) if (ok(g,r,c,v)) opts.push(v);
    if (!opts.length) return 0;
    if (opts.length < bestOpts){ bestOpts = opts.length; best = [r,c,opts]; }
  }
  if (!best) return 1;
  var total = 0, r0 = best[0], c0 = best[1];
  for (var i=0;i<best[2].length;i++){
    g[r0][c0] = best[2][i];
    total += solvableCount(g, limit - total);
    g[r0][c0] = 0;
    if (total >= limit) break;
  }
  return total;
}
function ok(g,r,c,v){
  for (var i=0;i<9;i++){ if (g[r][i]===v || g[i][c]===v) return false; }
  var br = Math.floor(r/3)*3, bc = Math.floor(c/3)*3;
  for (var rr=br;rr<br+3;rr++) for (var cc=bc;cc<bc+3;cc++) if (g[rr][cc]===v) return false;
  return true;
}
function puzzle(givens){
  var sol = fullGrid();
  var puz = sol.map(function(row){ return row.slice(); });
  var cells = shuffle(Array.from({length:81}, function(_,i){ return i; }));
  var removed = 0, want = 81 - givens;
  for (var i=0;i<cells.length && removed<want;i++){
    var k = cells[i], r = Math.floor(k/9), c = k%9;
    var keep = puz[r][c];
    puz[r][c] = 0;
    if (solvableCount(puz.map(function(row){return row.slice();}), 2) !== 1){ puz[r][c] = keep; }
    else removed++;
  }
  return { sol: sol, puz: puz };
}

var S = { el:null, ctx:null, sol:null, grid:null, fixed:null, sel:null, tries:0, done:false };

function say(t){ if (S.msg) S.msg.textContent = t || ''; }
function conflicts(){
  var bad = {};
  for (var r=0;r<9;r++) for (var c=0;c<9;c++){
    var v = S.grid[r][c]; if (!v) continue;
    for (var i=0;i<9;i++){
      if (i!==c && S.grid[r][i]===v){ bad[r+','+c]=1; bad[r+','+i]=1; }
      if (i!==r && S.grid[i][c]===v){ bad[r+','+c]=1; bad[i+','+c]=1; }
    }
    var br = Math.floor(r/3)*3, bc = Math.floor(c/3)*3;
    for (var rr=br;rr<br+3;rr++) for (var cc=bc;cc<bc+3;cc++){
      if ((rr!==r || cc!==c) && S.grid[rr][cc]===v){ bad[r+','+c]=1; bad[rr+','+cc]=1; }
    }
  }
  return bad;
}
function solved(){
  for (var r=0;r<9;r++) for (var c=0;c<9;c++) if (S.grid[r][c] !== S.sol[r][c]) return false;
  return true;
}
function paint(){
  if (!S.board) return;
  var bad = conflicts();
  var sel = S.sel;
  var selV = sel ? S.grid[sel[0]][sel[1]] : 0;
  S.board.innerHTML = '';
  for (var r=0;r<9;r++) for (var c=0;c<9;c++){
    var d = document.createElement('div');
    var cls = 'sd-cell';
    if (S.fixed[r][c]) cls += ' fixed';
    if (c===2||c===5) cls += ' br';
    if (r===2||r===5) cls += ' bb';
    if (sel){
      if (sel[0]===r && sel[1]===c) cls += ' sel';
      else if (sel[0]===r || sel[1]===c || (Math.floor(sel[0]/3)===Math.floor(r/3) && Math.floor(sel[1]/3)===Math.floor(c/3))) cls += ' peer';
      if (selV && S.grid[r][c]===selV) cls += ' same';
    }
    if (bad[r+','+c]) cls += ' bad';
    d.className = cls;
    d.setAttribute('data-r', r); d.setAttribute('data-c', c);
    d.style.left = (7.0 + c * 9.5556) + '%';
    d.style.top  = (7.0 + r * 9.5556) + '%';
    var v = S.grid[r][c];
    if (v){ var im = document.createElement('img'); im.alt=''; im.src = 'assets/sudoku/d' + v + '.webp'; d.appendChild(im); }
    S.board.appendChild(d);
  }
  paintLeft();
}
/* الأرقام المتبقية: كام مرة لسه محتاج تحط كل رقم */
function paintLeft(){
  if (!S.leftEl) return;
  var cnt = [0,0,0,0,0,0,0,0,0,0];
  for (var r=0;r<9;r++) for (var c=0;c<9;c++){ var v = S.grid[r][c]; if (v) cnt[v]++; }
  S.leftEl.innerHTML = '';
  for (var n=1;n<=9;n++){
    var left = 9 - cnt[n];
    var ch = document.createElement('div'); ch.className = 'sd-chip' + (left === 0 ? ' done' : '');
    var b = document.createElement('b'); b.textContent = n + ' : ' + (left ? left : 'خلص');
    b.style.direction = 'ltr'; ch.appendChild(b); S.leftEl.appendChild(ch);
  }
}
function place(v){
  if (S.done) { say('خلصت اللوحة — «لعبة جديدة»'); return; }
  if (!S.sel) { say('دوس على خانة الأول'); return; }
  var r = S.sel[0], c = S.sel[1];
  if (S.fixed[r][c]) { snd('invalid'); say('الخانة دي ثابتة'); return; }
  S.grid[r][c] = v;
  S.tries++;
  paint();
  if (solved()){ S.done = true; snd('win'); say('اللوحة كاملة صح · محاولات ' + S.tries); }
  else if (v) say('');
}

function mount(host, ctx){
  inject();
  S.ctx = ctx; S.tries = 0; S.done = false; S.sel = null;
  var made = puzzle(38);
  S.sol = made.sol; S.grid = made.puz.map(function(r){return r.slice();});
  S.fixed = made.puz.map(function(r){ return r.map(function(v){ return v ? 1 : 0; }); });

  var root = document.createElement('div'); root.className = 'sd-root';
  var top = document.createElement('div'); top.className = 'sd-top';
  var name = document.createElement('div'); name.className = 'sd-name'; name.textContent = 'سودوكو';
  var tries = document.createElement('div'); tries.className = 'sd-tries'; tries.textContent = '';
  top.appendChild(tries); top.appendChild(name);

  var board = document.createElement('div'); board.className = 'sd-board';
  board.onclick = function(e){
    var t = e.target.closest('.sd-cell'); if (!t) return;
    var r = +t.getAttribute('data-r'), c = +t.getAttribute('data-c');
    S.sel = [r, c]; paint();
  };
  var msg = document.createElement('div'); msg.className = 'sd-msg';

  var pad = document.createElement('div'); pad.className = 'sd-pad';
  for (var n=1;n<=9;n++){
    (function(n){
      var b = document.createElement('button'); b.className = 'sd-num'; b.textContent = String(n);
      b.onclick = function(){ place(n); };
      pad.appendChild(b);
    })(n);
  }
  var er = document.createElement('button'); er.className = 'sd-num erase'; er.textContent = 'مسح';
  er.onclick = function(){ place(0); };
  pad.appendChild(er);

  var acts = document.createElement('div'); acts.className = 'sd-actions';
  var check = document.createElement('button'); check.className = 'sd-btn ghost'; check.textContent = 'تحقق';
  check.onclick = function(){
    var bad = conflicts(), n = 0;
    for (var k in bad) n++;
    if (solved()) { S.done = true; say('اللوحة كاملة صح · محاولات ' + S.tries); }
    else if (n) say('فيه ' + n + ' خانة غلط');
    else say('مفيش تعارض، كمّل');
  };
  var again = document.createElement('button'); again.className = 'sd-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ if (ctx && ctx.onRestart) ctx.onRestart(); else mount(host, ctx); };
  acts.appendChild(check); acts.appendChild(again);

  var side = document.createElement('div'); side.className = 'sd-side';
  side.appendChild(msg); side.appendChild(pad); side.appendChild(acts);
  var left = document.createElement('div'); left.className = 'sd-left'; S.leftEl = left;
  root.appendChild(top); root.appendChild(board); root.appendChild(side); root.appendChild(left);
  host.appendChild(root);

  S.root = root; S.board = board; S.msg = msg; S.triesEl = tries;
  paint(); say('');
}

window.CafeGames.register({
  id: 'sudoku',
  name: 'سودوكو',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
  tagline: '9×9 · اختار الرقم',
  mount: mount
});
window.SudokuGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
