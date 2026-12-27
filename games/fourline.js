/* أربعة في صف: شبكة 7×6، بتنزّل كورة في عمود، أول واحد يعمل 4 في صف بيكسب.
   لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.fl-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.fl-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.fl-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.fl-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.fl-turn{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:70px;text-align:left}
.fl-board{flex:1 1 auto;position:relative;aspect-ratio:1/1;max-height:100%;height:100%;width:auto;margin:auto;border-radius:10px;
  background:url(assets/c4/board.webp) center/100% 100% no-repeat;border:0;box-shadow:0 16px 30px rgba(0,0,0,.55);min-height:0}
.fl-cell{position:absolute;width:9.2%;height:9.2%;border-radius:50%;background:none;box-shadow:none;display:grid;place-items:center}
.fl-cell img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
.fl-cell.win{box-shadow:0 0 0 3px #5FE0A8,0 0 12px rgba(95,224,168,.7);border-radius:50%}
.fl-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;padding:2px 14px 6px}
.fl-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.fl-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.fl-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}

/* shared: the cafe scene behind every game screen */
.fl-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}

@media (orientation:landscape) and (max-height:560px){
 .fl-root{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"board top" "board msg" "board act";gap:8px 14px;padding:8px 12px;}
 .fl-board{grid-area:board;height:100%;width:auto;max-height:100%;margin:0;justify-self:center;align-self:center;}
 .fl-top{grid-area:top;padding:0;justify-content:flex-start;}
 .fl-msg{grid-area:msg;align-self:center;padding:0;min-height:0;display:flex;align-items:center;justify-content:center;font-size:15px;}
 .fl-actions{grid-area:act;padding:0;}
 .fl-btn{padding:12px 10px;}
}
`;
function inject(){ if (document.getElementById('fl-css')) return; var s=document.createElement('style'); s.id='fl-css'; s.textContent=CSS; document.head.appendChild(s); }
var ROWS = 6, COLS = 7;
var S = { board:null, turn:0, done:false, win:null, msgEl:null, turnEl:null, grid:null };
function fresh(){ S.grid = []; for (var r=0;r<ROWS;r++){ S.grid.push([]); for (var c=0;c<COLS;c++) S.grid[r].push(0); } S.turn = 0; S.done = false; S.win = null; }
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function dropRow(c){ for (var r=ROWS-1;r>=0;r--) if (!S.grid[r][c]) return r; return -1; }
function fours(){
  var dirs = [[0,1],[1,0],[1,1],[1,-1]];
  for (var r=0;r<ROWS;r++) for (var c=0;c<COLS;c++){
    var v = S.grid[r][c]; if (!v) continue;
    for (var d=0;d<dirs.length;d++){
      var dr = dirs[d][0], dc = dirs[d][1], cells = [[r,c]], ok = true;
      for (var k=1;k<4;k++){
        var rr = r + dr*k, cc = c + dc*k;
        if (rr<0||rr>=ROWS||cc<0||cc>=COLS||S.grid[rr][cc]!==v){ ok = false; break; }
        cells.push([rr,cc]);
      }
      if (ok) return { v:v, cells:cells };
    }
  }
  return null;
}
function paint(){
  if (!S.board) return;
  S.board.innerHTML = '';
  var winSet = {};
  if (S.win) S.win.cells.forEach(function(c){ winSet[c[0] + ',' + c[1]] = 1; });
  for (var r=0;r<ROWS;r++) for (var c=0;c<COLS;c++){
    var d = document.createElement('div');
    var v = S.grid[r][c];
    d.className = 'fl-cell' + (winSet[r + ',' + c] ? ' win' : '');
    d.setAttribute('data-c', c);
    d.style.left = (15.93 + c * 11.11 - 4.6) + '%';
    d.style.top  = (21.48 + r * 11.11 - 4.6) + '%';
    if (v){ var im = document.createElement('img'); im.alt = ''; im.src = 'assets/c4/' + (v === 1 ? 'red' : 'yellow') + '.webp'; d.appendChild(im); }
    S.board.appendChild(d);
  }
  if (S.turnEl) S.turnEl.textContent = S.turn === 0 ? 'دورك' : 'دور خصمك...';
}
function play(c){
  if (S.done) return;
  var r = dropRow(c); if (r < 0) { snd('invalid'); say('العمود ملي'); return; }
  snd('place');
  S.grid[r][c] = S.turn === 0 ? 1 : 2;
  var w = fours();
  if (w){ S.win = w; S.done = true; snd(w.v === 1 ? 'win' : 'lose'); paint(); say(w.v === 1 ? 'أربعة في صف — كسبت!' : 'الخصم عمل أربعة في صف'); return; }
  if (S.grid[0].every(function(v){ return v; })){ S.done = true; paint(); say('تعادل — الشبكة اتملت'); return; }
  S.turn = 1 - S.turn; paint();
  if (S.turn === 0) say('دورك');
  if (S.turn === 1) setTimeout(ai, 600);
}
function ai(){
  if (S.done) return;
  say('دور خصمك...');
  /* win if possible, else block, else random */
  var c;
  for (c=0;c<COLS;c++){ var r1=dropRow(c); if (r1>=0){ S.grid[r1][c]=2; var w=fours(); S.grid[r1][c]=0; if (w&&w.v===2){ play(c); return; } } }
  for (c=0;c<COLS;c++){ var r2=dropRow(c); if (r2>=0){ S.grid[r2][c]=1; var w2=fours(); S.grid[r2][c]=0; if (w2&&w2.v===1){ play(c); return; } } }
  var opts = []; for (c=0;c<COLS;c++) if (dropRow(c)>=0) opts.push(c);
  play(opts[Math.floor(Math.random()*opts.length)]);
}
function mount(host, ctx){
  inject(); fresh();
  var root = document.createElement('div'); root.className = 'fl-root';
  var top = document.createElement('div'); top.className = 'fl-top';
  var back = document.createElement('button'); back.className = 'fl-back'; back.textContent = 'خروج';
  back.onclick = function(){ if (ctx && ctx.onExit) ctx.onExit(); };
  var nm = document.createElement('div'); nm.className = 'fl-name'; nm.textContent = 'أربعة في صف';
  var tn = document.createElement('div'); tn.className = 'fl-turn'; S.turnEl = tn;
  top.appendChild(back); top.appendChild(nm); top.appendChild(tn);
  var board = document.createElement('div'); board.className = 'fl-board'; S.board = board;
  board.onclick = function(e){
    var cell = e.target.closest('.fl-cell'); if (!cell) return;
    if (S.turn !== 0 || S.done) return;
    play(+cell.getAttribute('data-c'));
  };
  var msg = document.createElement('div'); msg.className = 'fl-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'fl-actions';
  var again = document.createElement('button'); again.className = 'fl-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ fresh(); paint(); say('دوس على عمود تنزّل كورة'); };
  acts.appendChild(again);
  root.appendChild(top); root.appendChild(board); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  paint(); say('دوس على عمود تنزّل كورة');
}
window.CafeGames.register({
  id:'fourline', name:'أربعة في صف',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="9" r="2.4"/><circle cx="12" cy="9" r="2.4"/><circle cx="18" cy="9" r="2.4"/><circle cx="6" cy="16" r="2.4"/><circle cx="12" cy="16" r="2.4"/><circle cx="18" cy="16" r="2.4"/></svg>',
  tagline:'7×6 · أربعة في صف',
  mount: mount
});
window.FourLineGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
