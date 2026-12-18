/* olympus.js - six columns by five rows, pays anywhere from eight of a symbol, the
   winning symbols leave and the column tumbles until nothing pays, the orb is collected
   and lifts the cascade inside the free round, and four scatters open fifteen free spins.
   every result comes from play_olympus on the server: this file only paints what the
   server returned and never decides a win. */
(function(){
'use strict';

var COLS = 6, ROWS = 5;
var SYM = {
  1: { a:'temple',  n:'المعبد' },
  2: { a:'helmet',  n:'الخوذة' },
  3: { a:'owl',     n:'البومة' },
  4: { a:'shield',  n:'الدرع' },
  5: { a:'amphora', n:'الجرّة' },
  6: { a:'bolt',    n:'الصاعقة' },
  7: { a:'coin',    n:'العملة' },
  8: { a:'coin',    n:'العملة' },
  9: { a:'scatter', n:'SCATTER' },
  10:{ a:'bolt',    n:'المضاعف' }
};

var S = { el:null, ctx:null, grid:[], busy:false, stake:50, free:0, orb:0, mult:1, msg:null, balEl:null };

function el(t, c, txt){ var n=document.createElement(t); if (c) n.className=c; if (txt!=null) n.textContent=txt; return n; }
function fmt(n){ try { return Number(n||0).toLocaleString('en-US'); } catch(e){ return String(n||0); } }
function sfx(n){ try { if (window.CafeAudio && CafeAudio.sfx) CafeAudio.sfx(n); } catch(e){} }
function bal(){ try { return window.Coins ? Coins.balance() : 0; } catch(e){ return 0; } }
function setBal(v){ try { if (window.Coins && Coins.set) Coins.set(v); } catch(e){} }

var CSS = `
.ol-room{position:absolute;inset:0;display:flex;flex-direction:column;
  background:#0b0710 url("assets/machines/olympus/room-olympus.webp") center/cover no-repeat;color:#F6EEDC;
  font-family:Tajawal,system-ui,sans-serif;overflow:hidden}
.ol-room::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(0,0,0,.10),rgba(0,0,0,.78) 78%);pointer-events:none}
.ol-top{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:8px 14px 2px}
.ol-back{font:900 12px Tajawal,system-ui,sans-serif;color:#2a1b04;border:0;border-radius:10px;padding:6px 14px;
  background:linear-gradient(180deg,#FFD982,#E0A93E);box-shadow:0 3px 0 #7A5312}
.ol-title{font-weight:900;font-size:15px;text-shadow:0 2px 8px #000}
.ol-bal{margin-inline-start:auto;font-weight:900;font-size:13px;background:rgba(0,0,0,.5);
  border:1px solid rgba(243,197,106,.45);border-radius:10px;padding:5px 12px}
.ol-free{margin-inline-start:8px;font-weight:900;font-size:12px;color:#2a1b04;border-radius:10px;
  padding:5px 12px;background:linear-gradient(180deg,#B8F0FF,#4FC3E8);display:none}
.ol-stage{position:relative;z-index:2;flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding:6px}
.ol-grid{display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(5,1fr);
  gap:4px;width:min(96%,860px);height:min(100%,560px);aspect-ratio:6/5;margin:auto}
.ol-cell{position:relative;border-radius:9px;background:rgba(8,4,14,.55);
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.16);display:grid;place-items:center;overflow:hidden;
  transition:transform .16s ease,box-shadow .16s ease,opacity .18s ease}
.ol-cell img{width:88%;height:88%;object-fit:contain;display:block;filter:drop-shadow(0 3px 5px rgba(0,0,0,.6))}
.ol-cell.win{box-shadow:inset 0 0 0 2px #FFD964,0 0 16px rgba(255,217,100,.55);transform:scale(1.04)}
.ol-cell.pop{animation:olPop .22s ease forwards}
@keyframes olPop{to{transform:scale(.2);opacity:0}}
.ol-cell.fall{animation:olFall .26s cubic-bezier(.2,.8,.3,1)}
@keyframes olFall{from{transform:translateY(-42px);opacity:.2}to{transform:none;opacity:1}}
.ol-orbval{position:absolute;right:4px;bottom:3px;font-size:11px;font-weight:900;color:#2a1b04;
  background:linear-gradient(180deg,#FFE08A,#D9A23C);border-radius:7px;padding:0 5px}
.ol-bar{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:6px 14px 12px;flex-wrap:wrap}
.ol-chip{font:900 13px Tajawal,system-ui,sans-serif;color:#F3E7CE;border:1px solid rgba(243,197,106,.45);
  background:rgba(0,0,0,.45);border-radius:11px;padding:8px 14px}
.ol-spin{margin-inline-start:auto;width:74px;height:74px;border-radius:50%;border:0;color:#2a1b04;
  font:900 15px Tajawal,system-ui,sans-serif;background:radial-gradient(circle at 40% 30%,#FFE9A8,#E0A93E 70%);
  box-shadow:0 6px 0 #7A5312,0 0 22px rgba(255,214,120,.35)}
.ol-spin:disabled{opacity:.6}
.ol-msg{font-weight:900;font-size:13px;min-height:18px;color:#FFEFC9}
.ol-intro{position:absolute;inset:0;z-index:9;display:grid;place-items:center;background:rgba(4,2,8,.92);
  animation:olIntro 1.6s ease forwards}
@keyframes olIntro{0%{opacity:0}18%{opacity:1}82%{opacity:1}100%{opacity:0;visibility:hidden}}
.ol-intro b{font-size:clamp(28px,7vw,64px);letter-spacing:.08em;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 40%,#C98A18 70%,#FFE79B);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 3px 0 #5b3304) drop-shadow(0 8px 18px rgba(0,0,0,.8));
  transform:perspective(400px) rotateX(10deg)}
.ol-celeb{position:absolute;inset:0;z-index:8;display:grid;place-items:center;pointer-events:none;background:rgba(0,0,0,.45);
  animation:olCeleb 2.6s ease forwards}
@keyframes olCeleb{0%{opacity:0}12%{opacity:1}80%{opacity:1}100%{opacity:0;visibility:hidden}}
.ol-celeb div{text-align:center}
.ol-celeb b{display:block;font-size:clamp(26px,6vw,58px);font-weight:900;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 45%,#C98A18);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 0 #5b3304)}
.ol-celeb span{display:block;margin-top:6px;font-size:clamp(18px,4vw,34px);font-weight:900;color:#FFEFC9}
`;

function injectCSS(){
  if (document.getElementById('ol-css')) return;
  var s = document.createElement('style'); s.id='ol-css'; s.textContent = CSS; document.head.appendChild(s);
}

function mount(host, ctx){
  injectCSS();
  S.host = host; S.ctx = ctx;
  try { if (window.CafeAudio && CafeAudio.startMusic) CafeAudio.startMusic(); } catch(e){}
  render();
}

function render(){
  var host = S.host;
  if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
  var root = el('div','ol-room');
  var top = el('div','ol-top');
  var back = el('button','ol-back','رجوع');
  back.addEventListener('click', function(){ try { if (S.ctx && S.ctx.onExit) S.ctx.onExit(); } catch(e){} });
  top.appendChild(back);
  top.appendChild(el('div','ol-title','OLYMPUS'));
  var balEl = el('div','ol-bal','الرصيد ' + fmt(bal()));
  top.appendChild(balEl);
  var freeEl = el('div','ol-free',''); top.appendChild(freeEl);

  var stage = el('div','ol-stage');
  var grid = el('div','ol-grid');
  for (var i=0;i<COLS*ROWS;i++) grid.appendChild(el('div','ol-cell'));
  stage.appendChild(grid);

  var bar = el('div','ol-bar');
  var chip = el('button','ol-chip','قيمة اللفة ' + fmt(S.stake));
  chip.addEventListener('click', function(){
    var steps=[10,20,30,50,75,100,150,200,300,500,1000];
    var k=steps.indexOf(S.stake); S.stake = steps[(k+1)%steps.length];
    chip.textContent = 'قيمة اللفة ' + fmt(S.stake);
  });
  bar.appendChild(chip);
  var msg = el('div','ol-msg','');
  bar.appendChild(msg);
  var spin = el('button','ol-spin','لف');
  spin.addEventListener('click', doSpin);
  bar.appendChild(spin);

  root.appendChild(top); root.appendChild(stage); root.appendChild(bar);
  host.appendChild(root);
  S.el = root; S.gridEl = grid; S.msg = msg; S.balEl = balEl; S.freeEl = freeEl; S.spinBtn = spin;
  paintEmpty();
  intro();
  refreshFree();
}

/* the opening: the name in gold, then the board */
function intro(){
  var ov = el('div','ol-intro');
  ov.appendChild(el('b', null, 'OLYMPUS'));
  S.el.appendChild(ov);
  setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 1700);
}

function paintEmpty(){
  var cells = S.gridEl.children;
  for (var i=0;i<cells.length;i++){
    cells[i].className = 'ol-cell';
    cells[i].innerHTML = '';
  }
}

function cellIndex(c, r){ return r*COLS + c; }

function paintGrid(grid, lit){
  var cells = S.gridEl.children;
  for (var r=0;r<ROWS;r++){
    for (var c=0;c<COLS;c++){
      var v = grid[c][r];
      var cell = cells[cellIndex(c,r)];
      cell.className = 'ol-cell';
      cell.innerHTML = '';
      var img = document.createElement('img');
      var meta = SYM[v] || SYM[1];
      img.src = 'assets/machines/olympus/sym-olympus-' + meta.a + '.webp';
      img.alt = '';
      cell.appendChild(img);
      if (lit && lit.indexOf(v) >= 0 && v <= 8){
        cell.classList.add('win');
      }
      if (v === 9){
        var tag = el('span','ol-orbval','SCATTER');
        tag.style.background = 'linear-gradient(180deg,#B8F0FF,#4FC3E8)';
        cell.appendChild(tag);
      }
    }
  }
}

function refreshFree(){
  if (!S.freeEl) return;
  if (S.free > 0){ S.freeEl.style.display=''; S.freeEl.textContent = 'لفات مجانية ' + fmt(S.free); }
  else S.freeEl.style.display='none';
}

function celebrate(win, stake){
  var mult = stake > 0 ? win / stake : 0;
  var band = mult >= 100 ? 'EPIC WIN' : mult >= 50 ? 'SUPER WIN' : mult >= 25 ? 'MEGA WIN' : mult >= 10 ? 'BIG WIN' : null;
  if (!band) return;
  var ov = el('div','ol-celeb');
  var box = el('div');
  box.appendChild(el('b', null, band));
  var amount = el('span', null, fmt(win));
  box.appendChild(amount);
  ov.appendChild(box);
  S.el.appendChild(ov);
  /* the number climbs to the win instead of appearing at once */
  var t0 = performance.now(), dur = 900;
  (function tick(t){
    var k = Math.min(1, (t - t0) / dur);
    amount.textContent = fmt(Math.round(win * k));
    if (k < 1) requestAnimationFrame(tick);
  })(t0);
  setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 2700);
  sfx('win');
}

function doSpin(){
  if (S.busy) return;
  if (!window.CafeBackend || !CafeBackend.signedIn || !CafeBackend.signedIn()){
    S.msg.textContent = 'محتاج إنترنت'; return;
  }
  var stake = Number(S.stake) || 0;
  var free = S.free > 0;
  if (!free && bal() < stake){ S.msg.textContent = 'الكوينز مش كافية'; try { showCoins(); } catch(e){} return; }
  S.busy = true; S.spinBtn.disabled = true; S.msg.textContent = '...';
  if (!free && S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(Math.max(0, bal() - stake));
  sfx('tap');

  var id = (function(){
    try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
      var r = Math.random()*16|0, v = c==='x'?r:(r&0x3|0x8); return v.toString(16);
    });
  })();

  CafeBackend.rpc('play_olympus', { p_stake: stake, p_spin_id: id }).then(function(res){
    if (!res || !res.steps || !res.steps.length) throw new Error('bad result');
    S.free = Number(res.free_left) || 0;
    refreshFree();
    playSteps(res, stake);
  }).catch(function(err){
    S.busy = false; S.spinBtn.disabled = false;
    S.msg.textContent = 'محتاج إنترنت · جرّب تاني';
    if (S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(bal());
    try { if (window.CafeWarn) CafeWarn('olympus call failed', err); } catch(e){}
  });
}

function playSteps(res, stake){
  var steps = res.steps, i = 0;
  function next(){
    if (i >= steps.length){
      if (res.balance != null){
        try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(res.balance); } catch(e){}
      }
      if (S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(bal());
      if (res.win > 0){
        S.msg.textContent = 'كسبت ' + fmt(res.win);
        celebrate(res.win, stake);
      } else {
        S.msg.textContent = S.free > 0 ? 'لفة مجانية · جرّب تاني' : 'جرّب تاني';
        sfx('lose');
      }
      S.busy = false; S.spinBtn.disabled = false;
      return;
    }
    var step = steps[i++];
    var grid = step.grid;
    /* light what paid in this step, then let the winning cells leave and refill */
    var lit = [];
    var counts = {};
    for (var c=0;c<COLS;c++) for (var r=0;r<ROWS;r++){
      var v = grid[c][r];
      counts[v] = (counts[v]||0)+1;
    }
    for (var k in counts) if (Number(k) <= 8 && counts[k] >= 8) lit.push(Number(k));
    paintGrid(grid, lit);
    if (lit.length){
      sfx('win');
      var cells = S.gridEl.children;
      for (var c2=0;c2<COLS;c2++) for (var r2=0;r2<ROWS;r2++){
        if (lit.indexOf(grid[c2][r2]) >= 0) cells[cellIndex(c2,r2)].classList.add('pop');
      }
    } else {
      sfx('flip');
    }
    setTimeout(next, lit.length ? 420 : 220);
  }
  next();
}

window.CafeGames.register({
  id: 'olympus',
  name: 'ملك أوليمبوس',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
  tagline: 'كسب في أي مكان · تومبل · مضاعفات',
  mount: mount
});
window.OlympusGame = { state: S, stake: function(v){ S.stake = v; } };
})(typeof window !== 'undefined' ? window : this);
