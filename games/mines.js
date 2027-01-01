/* كاسحة الألغام: شبكة مربعات، أول ضغطة آمنة، أرقام بتقول عدد الألغام حوالين المربع،
   وضع العلم للتأشير على اللغم، والوقت بيتحسب. الحجم وعدد الألغام من الإعدادات. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.mn-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#16222a,#04080a 76%)!important;
  background-color:#060b0d!important;
  color:#E7F0F2;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.mn-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto;margin-bottom:12px}
.mn-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#9FE8D8}
.mn-scores{display:flex;gap:8px;justify-content:center}
.mn-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(159,232,216,.28);background:rgba(8,14,16,.72)}
.mn-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(159,232,216,.85)}
.mn-box b{font:900 15px 'Tajawal',sans-serif;color:#F0FFFB;direction:ltr}
.mn-stage{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:auto minmax(220px,420px);grid-template-rows:1fr 1fr;justify-content:center;align-items:center;justify-items:center;gap:12px 36px;padding:2px 4px}
.mn-prog{grid-column:2;grid-row:1;width:100%;max-width:100%;align-self:end;display:flex;flex-direction:column;gap:5px}
.mn-prog-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(159,232,216,.9)}
.mn-prog-l b{font:900 13px 'Tajawal',sans-serif;color:#F0FFFB;margin-inline-start:auto;direction:ltr}
.mn-bar{height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(159,232,216,.25)}
.mn-legend{grid-column:2;grid-row:2;width:100%;max-width:100%;align-self:start;display:flex;gap:8px}
.mn-lg{flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:5px;padding:9px 4px 8px;border-radius:13px;
  border:1px solid rgba(159,232,216,.18);background:rgba(8,16,18,.7)}
.mn-lg .box{width:30px;height:30px;border-radius:7px;display:grid;place-items:center;
  background:linear-gradient(180deg,#20303a,#0e1a20);box-shadow:inset 0 0 0 1px rgba(159,232,216,.18)}
.mn-lg .box.up{background:linear-gradient(180deg,#6a8595,#334852);box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.4)}
.mn-lg span{font:800 10.5px 'Tajawal',sans-serif;color:rgba(224,246,242,.85);text-align:center;line-height:1.3}
.mn-bar i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#1d7a68,#9FE8D8);transition:width .15s ease}
.mn-grid{grid-column:1;grid-row:1 / span 2;position:relative;display:grid;gap:3px;padding:7px;border-radius:16px;width:auto;height:100%;max-height:100%;max-width:100%;aspect-ratio:1/1;
  background:linear-gradient(180deg,#20303a,#101a20);
  box-shadow:inset 0 0 0 2px rgba(159,232,216,.22),0 14px 30px rgba(0,0,0,.55);touch-action:manipulation}
.mn-c{position:relative;border-radius:8px;border:0;padding:0;display:grid;place-items:center;
  background:linear-gradient(180deg,#6a8595,#44606e 55%,#334852);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.4),0 2px 4px rgba(0,0,0,.35);
  transition:transform .08s ease,box-shadow .12s ease;overflow:hidden}
.mn-c:active{transform:translateY(1px)}
.mn-c.rev{background:linear-gradient(180deg,#20303a,#0e1a20);
  box-shadow:inset 0 2px 6px rgba(0,0,0,.65),inset 0 0 0 1px rgba(159,232,216,.12);cursor:default}
.mn-c.rev span{font:900 16px 'Tajawal',sans-serif;line-height:1;text-shadow:0 0 6px rgba(0,0,0,.85),0 1px 1px rgba(0,0,0,.7)}
.mn-c.boom{background:linear-gradient(180deg,#5a1a1a,#2a0a0a);box-shadow:inset 0 0 0 2px #FF6B6B,0 0 14px rgba(255,107,107,.6)}
.mn-c.win{box-shadow:inset 0 0 0 2px #9FE8D8}
/* جسم اللغم: كورة معدنية بمسامير */
.mn-mine{position:relative;width:70%;height:70%;border-radius:50%;
  background:radial-gradient(circle at 34% 30%,#c3ced6,#5d6a74 56%,#232b31);
  box-shadow:inset 0 -2px 3px rgba(0,0,0,.7),0 2px 4px rgba(0,0,0,.55)}
.mn-mine:before,.mn-mine:after{content:'';position:absolute;left:50%;top:50%;width:132%;height:3px;margin:-1.5px 0 0 -66%;
  border-radius:2px;background:linear-gradient(90deg,#cdd8de,#4d585f)}
.mn-mine:after{transform:rotate(90deg)}
.mn-mine i{position:absolute;left:50%;top:50%;width:132%;height:3px;margin:-1.5px 0 0 -66%;border-radius:2px;
  background:linear-gradient(90deg,#cdd8de,#4d585f);transform:rotate(45deg)}
.mn-mine i.m2{transform:rotate(-45deg)}
.mn-mine u{position:absolute;left:26%;top:20%;width:24%;height:18%;border-radius:50%;background:rgba(255,255,255,.75);filter:blur(.6px)}
/* علم حقيقي: سارية + قماش */
.mn-flag{position:relative;width:60%;height:70%}
.mn-flag:before{content:'';position:absolute;right:34%;top:6%;width:3px;height:88%;border-radius:2px;
  background:linear-gradient(180deg,#e8e8e8,#8b939a)}
.mn-flag:after{content:'';position:absolute;right:37%;top:8%;width:52%;height:46%;
  background:linear-gradient(160deg,#FF7A6B,#C4232B);clip-path:polygon(0 0,100% 22%,0 100%)}
.mn-flag b{position:absolute;right:22%;bottom:0;width:34%;height:10%;border-radius:2px;background:#6b7378}
.mn-msg{flex:0 0 auto;text-align:center;font:800 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.mn-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(159,232,216,.2);background:rgba(4,8,10,.6);
  font:700 11.5px 'Tajawal',sans-serif;color:rgba(232,248,246,.82);line-height:1.55}
.mn-acts{flex:0 0 auto;display:flex;gap:8px}
.mn-btn{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(159,232,216,.4);
  background:linear-gradient(180deg,#1d4a45,#0f2a28);color:#E8FFF9;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.mn-btn.on{background:linear-gradient(180deg,#C4232B,#7a1218);border-color:#FF9B90;color:#FFF3F0}
.mn-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,7,9,.82);border-radius:16px;z-index:5}
.mn-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(159,232,216,.35);
  background:rgba(10,20,22,.95);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.mn-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#9FE8D8}
.mn-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#DCEFEA}
`;
function inject(){
  if (document.getElementById('mn-css')) return;
  var st = document.createElement('style'); st.id = 'mn-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { n:8, mines:10, grid:[], flags:0, opened:0, started:false, over:false, flagMode:false, progEl:null, progB:null,
          t0:0, timer:null, secs:0, best:0, cells:[], msgEl:null, gridEl:null, overEl:null,
          mineEl:null, timeEl:null, flagBtn:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function idx(r,c){ return r * S.n + c; }
function nb(r,c){
  var out = [];
  for (var dr=-1; dr<=1; dr++) for (var dc=-1; dc<=1; dc++){
    if (!dr && !dc) continue;
    var rr = r+dr, cc = c+dc;
    if (rr>=0 && rr<S.n && cc>=0 && cc<S.n) out.push([rr,cc]);
  }
  return out;
}
function plant(safeR, safeC){
  var banned = {}; banned[idx(safeR,safeC)] = 1;
  nb(safeR,safeC).forEach(function(p){ banned[idx(p[0],p[1])] = 1; });
  var spots = [], r, c;
  for (r=0; r<S.n; r++) for (c=0; c<S.n; c++) if (!banned[idx(r,c)]) spots.push([r,c]);
  for (var i=spots.length-1; i>0; i--){ var j = Math.floor(Math.random()*(i+1)); var t = spots[i]; spots[i]=spots[j]; spots[j]=t; }
  var m = Math.min(S.mines, spots.length);
  for (var k=0; k<m; k++) S.grid[idx(spots[k][0], spots[k][1])].mine = true;
  for (r=0; r<S.n; r++) for (c=0; c<S.n; c++){
    if (S.grid[idx(r,c)].mine) continue;
    var n = 0; nb(r,c).forEach(function(p){ if (S.grid[idx(p[0],p[1])].mine) n++; });
    S.grid[idx(r,c)].adj = n;
  }
}
function tick(){
  S.secs = Math.floor((Date.now() - S.t0) / 1000);
  if (S.timeEl) S.timeEl.textContent = num(S.secs);
}
function stopTimer(){ if (S.timer){ clearInterval(S.timer); S.timer = null; } }
function paintCell(r,c){
  var d = S.grid[idx(r,c)], el = S.cells[idx(r,c)];
  if (!el) return;
  el.className = 'mn-c';
  el.innerHTML = '';
  if (d.rev){
    el.className = 'mn-c rev' + (d.mine ? ' boom' : '');
    if (d.mine){ el.innerHTML = '<div class="mn-mine"><i></i><i class="m2"></i><u></u></div>'; }
    else if (d.adj){ var sp = document.createElement('span'); sp.textContent = num(d.adj);
      sp.style.color = ['','#7FD0FF','#8CFFA8','#FFD46A','#FFA99B','#CFA8FF','#8FFFF0','#FFFFFF','#FF9AD2'][d.adj] || '#FFFFFF';
      sp.style.fontWeight = '900';
      el.appendChild(sp); }
  } else if (d.flag){
    el.innerHTML = '<div class="mn-flag"><b></b></div>';
  }
}
function counters(){
  var total = S.n*S.n - S.mines;
  if (S.progEl) S.progEl.textContent = num(S.opened) + ' / ' + num(total);
  if (S.progB) S.progB.style.width = Math.max(1, Math.min(100, Math.round(S.opened / Math.max(1,total) * 100))) + '%';
  if (S.mineEl) S.mineEl.textContent = num(Math.max(0, S.mines - S.flags));
  if (S.timeEl) S.timeEl.textContent = num(S.secs);
}
function finish(win){
  S.over = true; stopTimer();
  var r, c;
  for (r=0; r<S.n; r++) for (c=0; c<S.n; c++) if (S.grid[idx(r,c)].mine && !S.grid[idx(r,c)].flag){
    S.grid[idx(r,c)].rev = true; paintCell(r,c);
  }
  if (win){
    for (r=0; r<S.n; r++) for (c=0; c<S.n; c++) if (!S.grid[idx(r,c)].mine) S.cells[idx(r,c)].className = 'mn-c rev win';
    if (S.best === 0 || S.secs < S.best){ S.best = S.secs; store('cafe.mines.best', S.best); }
  }
  var oc = S.overEl; oc.style.display = 'grid';
  oc.innerHTML = '';
  var card = document.createElement('div'); card.className = 'mn-card';
  var h = document.createElement('h3'); h.textContent = win ? 'خلصت الشبكة كلها' : 'دست على لغم';
  var p = document.createElement('p'); p.textContent = win ? ('وقتك ' + num(S.secs) + ' ثانية' + (S.best ? ' · أحسن وقت ' + num(S.best) : '')) : 'جرّب تاني، أول ضغطة دايمًا آمنة.';
  var b = document.createElement('button'); b.className = 'mn-btn'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); oc.appendChild(card);
  snd(win ? 'win' : 'lose');
}
function reveal(r,c){
  if (S.over) return;
  var d = S.grid[idx(r,c)];
  if (d.rev || d.flag) return;
  if (!S.started){
    S.started = true; plant(r,c); S.t0 = Date.now(); S.timer = setInterval(tick, 250);
  }
  var stack = [[r,c]];
  while (stack.length){
    var p = stack.pop(), rr = p[0], cc = p[1], dd = S.grid[idx(rr,cc)];
    if (dd.rev || dd.flag) continue;
    dd.rev = true; S.opened++; paintCell(rr,cc);
    if (dd.mine){ finish(false); return; }
    if (!dd.adj) nb(rr,cc).forEach(function(q){ var n2 = S.grid[idx(q[0],q[1])]; if (!n2.rev && !n2.flag && !n2.mine) stack.push(q); });
  }
  counters();
  if (S.opened >= S.n*S.n - S.mines) finish(true);
  else snd('tap');
}
function flag(r,c){
  if (S.over) return;
  var d = S.grid[idx(r,c)];
  if (d.rev) return;
  d.flag = !d.flag;
  S.flags += d.flag ? 1 : -1;
  paintCell(r,c); counters(); snd('tap');
}
function build(){
  S.grid = [];
  var r, c;
  for (r=0; r<S.n; r++) for (c=0; c<S.n; c++) S.grid.push({ mine:false, rev:false, flag:false, adj:0 });
}
function paintAll(){
  var r, c;
  for (r=0; r<S.n; r++) for (c=0; c<S.n; c++) paintCell(r,c);
}
function start(){
  stopTimer();
  S.started = false; S.over = false; S.flags = 0; S.opened = 0; S.secs = 0;
  build();
  S.overEl.style.display = 'none';
  S.gridEl.style.gridTemplateColumns = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.gridEl.style.gridTemplateRows = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.gridEl.innerHTML = '';
  S.cells = [];
  var r, c;
  for (r=0; r<S.n; r++) for (c=0; c<S.n; c++){
    var b = document.createElement('button');
    b.className = 'mn-c'; b.type = 'button';
    b.setAttribute('data-r', r); b.setAttribute('data-c', c);
    b.style.fontSize = (S.n >= 12 ? 12 : S.n >= 10 ? 13.5 : 15) + 'px';
    S.gridEl.appendChild(b); S.cells.push(b);
  }
  S.gridEl.appendChild(S.overEl);
  counters();
  if (S.msgEl) S.msgEl.textContent = '';
  if (S.flagBtn) S.flagBtn.classList.remove('on');
  S.flagMode = false;
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('mines'); if (go && go.size) S.n = Number(go.size); } catch(e){}
  S.mines = S.n >= 12 ? 28 : S.n >= 10 ? 18 : 10;
  try { S.best = Number(store('cafe.mines.best')) || 0; } catch(e){ S.best = 0; }

  var root = document.createElement('div'); root.className = 'mn-root';
  var top = document.createElement('div'); top.className = 'mn-top';
  var nm = document.createElement('div'); nm.className = 'mn-name'; nm.textContent = 'كاسحة الألغام';
  var sc = document.createElement('div'); sc.className = 'mn-scores';
  var b1 = document.createElement('div'); b1.className = 'mn-box';
  b1.innerHTML = '<span>ألغام باقية</span><b>0</b>'; S.mineEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'mn-box';
  b2.innerHTML = '<span>الوقت</span><b>0</b>'; S.timeEl = b2.querySelector('b');
  var b3 = document.createElement('div'); b3.className = 'mn-box';
  b3.innerHTML = '<span>أحسن وقت</span><b>0</b>'; b3.querySelector('b').textContent = S.best ? num(S.best) : '—';
  sc.appendChild(b1); sc.appendChild(b2); sc.appendChild(b3);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'mn-stage';
  var grid = document.createElement('div'); grid.className = 'mn-grid'; S.gridEl = grid;
  var over = document.createElement('div'); over.className = 'mn-over'; over.style.display = 'none'; S.overEl = over;
  grid.appendChild(over);
  stage.appendChild(grid);

  var prog = document.createElement('div'); prog.className = 'mn-prog';
  var pl = document.createElement('div'); pl.className = 'mn-prog-l';
  pl.appendChild(document.createTextNode('المربعات المفتوحة'));
  S.progEl = document.createElement('b'); pl.appendChild(S.progEl);
  var bar = document.createElement('div'); bar.className = 'mn-bar';
  S.progB = document.createElement('i'); bar.appendChild(S.progB);
  prog.appendChild(pl); prog.appendChild(bar);
  stage.appendChild(prog);

  var legend = document.createElement('div'); legend.className = 'mn-legend';
  function lgItem(inner, label){
    var d = document.createElement('div'); d.className = 'mn-lg';
    var bx = document.createElement('div'); bx.className = 'box'; bx.innerHTML = inner;
    var sp = document.createElement('span'); sp.textContent = label;
    d.appendChild(bx); d.appendChild(sp); return d;
  }
  legend.appendChild(lgItem('<div class="mn-mine" style="width:78%;height:78%"><i></i><i class="m2"></i><u></u></div>', 'ده اللغم'));
  legend.appendChild(lgItem('<div class="mn-flag" style="width:70%;height:80%"><b></b></div>', 'ده العلم'));
  legend.appendChild(lgItem('<span style="color:#FFD46A;font:900 15px Tajawal,sans-serif">3</span>', 'عدد الألغام حواليك'));
  stage.appendChild(legend);

  var msg = document.createElement('div'); msg.className = 'mn-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'mn-tip';
  tip.textContent = 'دوس على أي مربع يفتح. الرقم بيقول عدد الألغام حوالين المربع. علّم على اللغم بوضع العلم قبل ما تدوس. أول ضغطة في اللعبة مضمونة إنها مش لغم.';

  var acts = document.createElement('div'); acts.className = 'mn-acts';
  var fb = document.createElement('button'); fb.className = 'mn-btn'; fb.textContent = 'وضع العلم';
  fb.onclick = function(){ S.flagMode = !S.flagMode; fb.classList.toggle('on', S.flagMode);
    S.msgEl.textContent = S.flagMode ? 'وضع العلم شغال: دوس على المربع تحطّ عليه علم' : ''; };
  S.flagBtn = fb;
  var again = document.createElement('button'); again.className = 'mn-btn'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(fb); acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  grid.addEventListener('click', function(e){
    var cell = e.target.closest('.mn-c');
    if (!cell) return;
    var r = +cell.getAttribute('data-r'), c = +cell.getAttribute('data-c');
    if (S.flagMode) flag(r,c); else reveal(r,c);
  });
  grid.addEventListener('contextmenu', function(e){
    var cell = e.target.closest('.mn-c');
    if (!cell) return;
    e.preventDefault();
    flag(+cell.getAttribute('data-r'), +cell.getAttribute('data-c'));
  });

  start();
  return { destroy: function(){ stopTimer(); } };
}
window.CafeGames.register({
  id:'mines', name:'كاسحة الألغام',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#9FE8D8" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="13" r="5"/><path d="M12 3v3M4.5 8l2.2 2.2M19.5 8l-2.2 2.2M12 6.5V8"/></svg>',
  tagline:'شبكة مربعات · أرقام وأعلام · من غير وقت ضايع',
  mount: mount
});
window.MinesGame = { state: S, reveal: reveal, flag: flag, start: start };
})(typeof window !== 'undefined' ? window : this);
