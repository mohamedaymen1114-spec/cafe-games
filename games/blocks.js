/* بلوك بلاست: شبكة 8×8، تلات قطع في السفل، تختار قطعة وتحطها في الشبكة.
   أي صف أو عمود يتملى بيتمسح، واللعبة تخلص لما مفيش قطعة تتحط. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.bk-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#16241b,#050907 74%)!important;
  background-color:#050907!important;
  color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
html body .cafe-host .bk-body{flex-direction:column!important;gap:10px!important;align-items:center!important;justify-content:flex-start!important}
html body .cafe-host .bk-stage{width:100%!important;max-width:none!important;flex:1 1 auto!important;min-height:0!important;place-items:center!important}
html body .cafe-host .bk-tray{flex-direction:row!important;width:100%!important;height:auto!important;flex:0 0 auto!important;justify-content:center!important;gap:8px!important;box-sizing:border-box!important}
html body .cafe-host .bk-tray .bk-piece{flex:0 0 auto!important;width:auto!important;height:auto!important;align-items:center!important}
html body .cafe-host .bk-root.bk-root{padding-top:46px!important;padding-bottom:8px!important;padding-left:8px!important;padding-right:8px!important}
.bk-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.bk-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFE9A8}
.bk-scores{display:flex;gap:8px;justify-content:center}
.bk-box{display:flex;flex-direction:column;align-items:center;padding:5px 12px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(8,14,10,.72)}
.bk-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.bk-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF3D2;direction:ltr}
.bk-stage{flex:1 1 auto;min-height:0;display:grid;place-items:center}
.bk-grid{position:relative;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));
  gap:3px;padding:6px;border-radius:16px;width:auto;height:100%;max-height:100%;max-width:100%;aspect-ratio:1/1;
  background:linear-gradient(180deg,#0F4A2F,#0A3A24);box-shadow:inset 0 0 0 2px rgba(243,197,106,.25),0 14px 30px rgba(0,0,0,.5);touch-action:manipulation}
.bk-cell{position:relative;border-radius:7px;background:rgba(255,246,220,.045);border:0;padding:0}
.bk-cell.hint{background:rgba(243,197,106,.20);box-shadow:inset 0 0 0 2px rgba(243,197,106,.6)}
.bk-blk{position:absolute;inset:0;border-radius:7px;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.55),inset 0 -3px 0 rgba(0,0,0,.28),0 2px 5px rgba(0,0,0,.4)}
.bk-c0{background:linear-gradient(180deg,#FFE9A8,#D9A33C)}
.bk-c1{background:linear-gradient(180deg,#A6C081,#4E6B34)}
.bk-c2{background:linear-gradient(180deg,#F2E4C2,#CBB68C)}
.bk-c3{background:linear-gradient(180deg,#E8A87C,#B03A2E)}
.bk-c4{background:linear-gradient(180deg,#8A5A2B,#4A2C13)}
.bk-c5{background:linear-gradient(180deg,#F3C56A,#B9772A)}
.bk-body{flex:1 1 auto;display:flex;gap:18px;min-height:0;align-items:center;justify-content:center}
.bk-tray{flex:0 0 auto;display:flex;flex-direction:column;justify-content:center;gap:10px;height:auto;
  padding:8px;border-radius:14px;border:1px solid rgba(243,197,106,.2);background:rgba(8,14,10,.55)}
.bk-piece{display:grid;place-items:center;height:100%;border-radius:12px;border:1.5px solid transparent;background:none}
.bk-piece.on{border-color:#FFE9A8;background:rgba(243,197,106,.14)}
.bk-piece.gone{opacity:.25}
.bk-mini{display:grid;gap:3px}
.bk-mini i{display:block;border-radius:5px;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.5),inset 0 -2px 0 rgba(0,0,0,.25)}
.bk-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;margin-top:6px;margin-bottom:10px}   /* فوق الشريط السفلي — كان راكب على «تراجع» */
.bk-acts{flex:0 0 auto;display:flex;gap:8px}
.bk-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.bk-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
.bk-over{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(4,7,10,.9);border-radius:16px;padding:18px;text-align:center}
.bk-over h3{margin:0 0 6px;font:900 22px 'Tajawal',sans-serif;color:#FFE9A8}
.bk-over p{margin:0 0 12px;font:800 13px 'Tajawal',sans-serif;color:#E7DCC4}
`;
function inject(){ if (document.getElementById('bk-css')) return; var s=document.createElement('style'); s.id='bk-css'; s.textContent=CSS; document.head.appendChild(s); }
var N = 8;
var SHAPES = [
  [[0,0]],
  [[0,0],[0,1]],
  [[0,0],[1,0]],
  [[0,0],[0,1],[0,2]],
  [[0,0],[1,0],[2,0]],
  [[0,0],[0,1],[1,0]],
  [[0,0],[0,1],[1,1]],
  [[0,0],[1,0],[1,1]],
  [[0,1],[1,0],[1,1]],
  [[0,0],[0,1],[0,2],[0,3]],
  [[0,0],[1,0],[2,0],[3,0]],
  [[0,0],[0,1],[1,0],[1,1]],
  [[0,0],[0,1],[0,2],[1,0]],
  [[0,0],[1,0],[1,1],[1,2]],
  [[0,2],[1,0],[1,1],[1,2]],
  [[0,0],[0,1],[1,1],[1,2]],
  [[0,0],[0,1],[0,2],[1,1]],
  [[0,1],[1,0],[1,1],[1,2]],
  [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],
  [[0,0],[1,0],[2,0],[2,1],[2,2]],
  [[0,0],[0,1],[0,2],[1,2],[2,2]],
  [[0,0],[0,1],[1,0],[2,0],[2,1]],
  [[0,2],[1,2],[2,0],[2,1],[2,2]],
  [[0,0],[1,0],[2,0],[2,1],[2,2],[1,2],[0,2]],
  [[0,0],[0,1],[0,2],[1,0],[2,0]]
];
var S = { grid:[], tray:[], sel:-1, score:0, best:0, prev:null, done:false,
  gridEl:null, trayEl:null, scoreEl:null, bestEl:null, msgEl:null, overEl:null };
var KEY = 'cg.blocks.best';
function num(v){ try { return fmtNum(v); } catch(e){ return String(v); } }
function freshGrid(){ S.grid = []; for (var r=0;r<N;r++){ S.grid.push([]); for (var c=0;c<N;c++) S.grid[r].push(-1); } }
function rndPiece(){
  var sh = SHAPES[Math.floor(Math.random()*SHAPES.length)];
  return { cells: sh, color: Math.floor(Math.random()*6) };
}
function canPlace(cells, r0, c0){
  for (var i=0;i<cells.length;i++){
    var r = r0 + cells[i][0], c = c0 + cells[i][1];
    if (r<0||r>=N||c<0||c>=N) return false;
    if (S.grid[r][c] !== -1) return false;
  }
  return true;
}
function anyFit(piece){
  for (var r=0;r<N;r++) for (var c=0;c<N;c++) if (canPlace(piece.cells, r, c)) return true;
  return false;
}
function paint(){
  if (!S.gridEl) return;
  S.gridEl.innerHTML = '';
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var cell = document.createElement('button');
    cell.className = 'bk-cell';
    cell.setAttribute('data-r', r); cell.setAttribute('data-c', c);
    var v = S.grid[r][c];
    if (v >= 0){
      var b = document.createElement('span');
      b.className = 'bk-blk bk-c' + v;
      cell.appendChild(b);
    } else if (S.sel >= 0 && S.tray[S.sel]){
      /* a quiet preview of where the piece would land */
      var p = S.tray[S.sel];
      for (var k=0;k<p.cells.length;k++) if (r === p.cells[k][0] && c === p.cells[k][1]) cell.classList.add('hint');
    }
    S.gridEl.appendChild(cell);
  }
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  if (S.best < S.score){ S.best = S.score; try { store(KEY, S.best); } catch(e){} }
  /* طبقة النهاية بتتشال مع مسح الشبكة، فلازم ترجع تتحط تاني */
  if (S.overEl && S.overEl.parentNode !== S.gridEl) S.gridEl.appendChild(S.overEl);
  if (S.bestEl) S.bestEl.textContent = num(S.best);
  paintTray();
}
function paintTray(){
  if (!S.trayEl) return;
  S.trayEl.innerHTML = '';
  S.tray.forEach(function(p, idx){
    var b = document.createElement('button');
    b.className = 'bk-piece' + (S.sel === idx ? ' on' : '') + (p ? '' : ' gone');
    if (p){
      var rows = 0, cols = 0;
      p.cells.forEach(function(cc){ if (cc[0]+1 > rows) rows = cc[0]+1; if (cc[1]+1 > cols) cols = cc[1]+1; });
      var mini = document.createElement('div');
      mini.className = 'bk-mini';
      var cs = S.cell || 16;
      mini.setAttribute('data-cols', cols); mini.setAttribute('data-rows', rows);
      mini.style.gridTemplateColumns = 'repeat(' + cols + ',' + cs + 'px)';
      mini.style.gridTemplateRows = 'repeat(' + rows + ',' + cs + 'px)';
      for (var r=0;r<rows;r++) for (var c=0;c<cols;c++){
        var on = p.cells.some(function(cc){ return cc[0] === r && cc[1] === c; });
        var i = document.createElement('i');
        if (on) i.className = 'bk-c' + p.color; else i.style.background = 'transparent', i.style.boxShadow = 'none';
        mini.appendChild(i);
      }
      b.appendChild(mini);
    }
    b.addEventListener('click', function(){
      if (!p) return;
      S.sel = (S.sel === idx ? -1 : idx);
      snd('tap');
      paint();
    });
    S.trayEl.appendChild(b);
  });
  if (typeof layout === 'function') layout();
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function snapshot(){ return { grid: S.grid.map(function(r){ return r.slice(); }), tray: S.tray.map(function(p){ return p ? { cells:p.cells, color:p.color } : null; }), score:S.score }; }
function restore(s){ S.grid = s.grid.map(function(r){ return r.slice(); }); S.tray = s.tray; S.score = s.score; S.sel = -1; S.done = false; if (S.overEl) S.overEl.style.display = 'none'; }
function clearLines(){
  var rows = [], cols = [], r, c, full;
  for (r=0;r<N;r++){ full = true; for (c=0;c<N;c++) if (S.grid[r][c] === -1) full = false; if (full) rows.push(r); }
  for (c=0;c<N;c++){ full = true; for (r=0;r<N;r++) if (S.grid[r][c] === -1) full = false; if (full) cols.push(c); }
  var n = rows.length + cols.length;
  if (!n) return 0;
  rows.forEach(function(rr){ for (var cc=0;cc<N;cc++) S.grid[rr][cc] = -1; });
  cols.forEach(function(cc){ for (var rr=0;rr<N;rr++) S.grid[rr][cc] = -1; });
  return n;
}
function place(r, c){
  if (S.done) return;
  if (S.sel < 0){ say('اختار قطعة من تحت الأول'); return; }
  var p = S.tray[S.sel];
  if (!p) return;
  if (!canPlace(p.cells, r, c)){ say('القطعة مش داخلة هنا'); snd('tap'); return; }
  S.prev = snapshot();
  p.cells.forEach(function(cc){ S.grid[r + cc[0]][c + cc[1]] = p.color; });
  S.score += p.cells.length;
  S.tray[S.sel] = null;
  S.sel = -1;
  var cleared = clearLines();
  if (cleared){ S.score += cleared * 10; snd('win'); say(cleared > 1 ? ('مسحت ' + num(cleared) + ' خطوط!') : 'خط كامل اتمسح'); }
  else { snd('place'); say(''); }
  if (!S.tray.some(Boolean)){ S.tray = [rndPiece(), rndPiece(), rndPiece()]; }
  paint();
  if (!S.tray.some(function(pc){ return pc && anyFit(pc); })){
    S.done = true;
    showOver();
  }
}
function showOver(){
  if (!S.gridEl) return;
  /* the shared end screen: card, cream text, gold button, and it never sits under the bar */
  if (S.overEl){ S.overEl.innerHTML = ''; S.overEl.style.display = 'none'; }
  snd('lose');
  var again = function(){ try { start(); } catch(e){} };
  if (window.CafeEndScreen && CafeEndScreen.show){
    CafeEndScreen.show({
      win: false,
      title: 'مفيش مكان',
      sub: 'الشبكة اتملت',
      stats: [{ label:'مجموعك', value: S.score }, { label:'أحسن مجموع', value: S.best }],
      button: 'من جديد',
      onClose: again
    });
  } else { again(); }
}
function start(){
  freshGrid();
  S.tray = [rndPiece(), rndPiece(), rndPiece()];
  S.sel = -1; S.score = 0; S.prev = null; S.done = false;
  if (S.overEl) S.overEl.style.display = 'none';
  paint(); say('اختار قطعة وحطها في الشبكة');
}
function layout(){
  if (!S.gridEl || !S.stageEl) return;
  var host = S.bodyEl || S.stageEl;
  var h = host.clientHeight || 0;
  if (!h) return;
  /* الأول بنحسب خلية من الارتفاع، ومنها عرض الشريط، وبعدها اللوح = أصغر الاتنين */
  var hostW = (host.clientWidth || 0);
  /* الشريط بقى تحت اللوح (عمود) — اللوح مربع بياخد أصغر الاتنين */
  /* اللوح بيتقاس بارتفاع منطقته هو، مش بارتفاع الجسم كله — كان بيطلع 338 في ستيدج 292 فيركب على الشريط */
  var stageH = (S.stageEl && S.stageEl.clientHeight) || h;
  var side = Math.max(180, Math.floor(Math.min(hostW, stageH)));
  S.gridEl.style.width = side + 'px';
  S.gridEl.style.height = side + 'px';
  S.gridEl.style.maxWidth = 'none';
  if (S.stageEl){ S.stageEl.style.maxWidth = 'none'; }
  /* خلية الشريط = خلية اللوح، عشان اللاعب يشوف القطعة بمقاسها الحقيقي */
  var cell = Math.max(8, Math.floor((side - 12) / 8) - 2);
  S.cell = cell;
  /* خلية الشريط أصغر من خلية اللوح عشان الـ3 قطع يسعوا في صف واحد */
  var tcell = Math.max(8, Math.min(cell, Math.floor((hostW - 44) / 13)));
  S.tcell = tcell;
  if (S.trayEl){ S.trayEl.style.width = '100%'; }
  var minis = S.trayEl ? S.trayEl.querySelectorAll('.bk-mini') : [];
  for (var i = 0; i < minis.length; i++){
    var g = minis[i];
    var cols = Number(g.getAttribute('data-cols')) || 1, rows = Number(g.getAttribute('data-rows')) || 1;
    g.style.gridTemplateColumns = 'repeat(' + cols + ',' + tcell + 'px)';
    g.style.gridTemplateRows = 'repeat(' + rows + ',' + tcell + 'px)';
  }
}
function mount(host, ctx){
  inject();
  var root = document.createElement('div'); root.className = 'bk-root';
  var top = document.createElement('div'); top.className = 'bk-top';
  var nm = document.createElement('div'); nm.className = 'bk-name'; nm.textContent = 'بلوك بلاست';
  var sc = document.createElement('div'); sc.className = 'bk-scores';
  var b1 = document.createElement('div'); b1.className = 'bk-box';
  b1.innerHTML = '<span>مجموعك</span><b>0</b>'; S.scoreEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'bk-box';
  b2.innerHTML = '<span>أحسن</span><b>0</b>'; S.bestEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  try { var go = window.CafeGames.gopts('blocks'); if (go && go.size) N = Number(go.size) || 8; } catch(e){}
  var stage = document.createElement('div'); stage.className = 'bk-stage'; S.stageEl = stage;
  var grid = document.createElement('div'); grid.className = 'bk-grid'; S.gridEl = grid;
  grid.style.gridTemplateColumns = 'repeat(' + N + ',minmax(0,1fr))';
  grid.style.gridTemplateRows = 'repeat(' + N + ',minmax(0,1fr))';
  var over = document.createElement('div'); over.className = 'bk-over'; over.style.display = 'none'; S.overEl = over;
  grid.appendChild(over);
  stage.appendChild(grid);

  var tray = document.createElement('div'); tray.className = 'bk-tray'; S.trayEl = tray;
  var msg = document.createElement('div'); msg.className = 'bk-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'bk-acts';
  var again = document.createElement('button'); again.className = 'bk-btn'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  var undo = document.createElement('button'); undo.className = 'bk-btn ghost'; undo.textContent = 'تراجع';
  undo.onclick = function(){ if (!S.prev){ say('مفيش حركة ترجعها'); return; } var snap = S.prev; S.prev = null; restore(snap); paint(); say('رجعت حركة'); };
  acts.appendChild(again); acts.appendChild(undo);

  var body = document.createElement('div'); body.className = 'bk-body'; S.bodyEl = body;
  body.appendChild(stage); body.appendChild(tray);
  root.appendChild(top); root.appendChild(body); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);

  grid.addEventListener('click', function(e){
    var cell = e.target.closest('.bk-cell');
    if (!cell) return;
    place(+cell.getAttribute('data-r'), +cell.getAttribute('data-c'));
  });

  try { S.best = Number(store(KEY)) || 0; } catch(e){ S.best = 0; }
  layout(); start();
  setTimeout(layout, 80); setTimeout(layout, 400);
  window.addEventListener('resize', function(){ setTimeout(layout, 60); });
  return {};
}
window.CafeGames.register({
  id:'blocks', name:'بلوك بلاست',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="6" height="6" rx="1.4"/><rect x="10.5" y="3" width="6" height="6" rx="1.4"/><rect x="3" y="10.5" width="6" height="6" rx="1.4"/><rect x="10.5" y="10.5" width="6" height="6" rx="1.4"/><rect x="18" y="18" width="3" height="3" rx="1"/></svg>',
  tagline:'8×8 · املأ الصفوف والخطوط · من غير وقت',
  mount: mount
});
window.BlocksGame = { state: S, place: place, start: start };
})(typeof window !== 'undefined' ? window : this);
