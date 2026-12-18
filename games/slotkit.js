/* slotkit.js - one slot shell, every game a config. the shell owns the screen, the
   intro, the grid, the win presentation, the free counter, the music and the balance
   line; a game brings its symbols, its paytable, its grid shape and its server call.
   nothing here decides a win: the server returns the steps and this paints them. */
(function(){
'use strict';

var NS = 'http://www.w3.org/2000/svg';

function el(t, c, txt){ var n=document.createElement(t); if (c) n.className=c; if (txt!=null) n.textContent=txt; return n; }
function fmt(n){ try { return Number(n||0).toLocaleString('en-US'); } catch(e){ return String(n||0); } }
function sfx(n){ try { if (window.CafeAudio && CafeAudio.sfx) CafeAudio.sfx(n); } catch(e){} }
function bal(){ try { return window.Coins ? Coins.balance() : 0; } catch(e){ return 0; } }
function uid(){
  try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
    var r = Math.random()*16|0, v = c==='x'?r:(r&0x3|0x8); return v.toString(16);
  });
}

var DEFS = '<defs>'
 + '<linearGradient id="skGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#F0C24B"/><stop offset=".75" stop-color="#B67A16"/><stop offset="1" stop-color="#FFE9A8"/></linearGradient>'
 + '<linearGradient id="skRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9AA2"/><stop offset=".5" stop-color="#E2263C"/><stop offset="1" stop-color="#7A0A18"/></linearGradient>'
 + '<linearGradient id="skPurple" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9A6FF"/><stop offset=".5" stop-color="#8B2FD6"/><stop offset="1" stop-color="#3B0A63"/></linearGradient>'
 + '<linearGradient id="skBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A8E6FF"/><stop offset=".5" stop-color="#1E8FD6"/><stop offset="1" stop-color="#08325A"/></linearGradient>'
 + '<linearGradient id="skGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B7F7C4"/><stop offset=".5" stop-color="#1FA85A"/><stop offset="1" stop-color="#07401F"/></linearGradient>'
 + '<linearGradient id="skAmber" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE7A8"/><stop offset=".5" stop-color="#E8A020"/><stop offset="1" stop-color="#7A4A05"/></linearGradient>'
 + '<linearGradient id="skTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9FFF1"/><stop offset=".5" stop-color="#12A594"/><stop offset="1" stop-color="#05403A"/></linearGradient>'
 + '<radialGradient id="skGlow" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
 + '</defs>';

/* the shape library a game picks from: each has its own silhouette and one colour */
var SHAPES = {
  gemRed:    function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skRed)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemPurple: function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skPurple)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemBlue:   function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemGreen:  function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skGreen)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  bolt:      function(){ return '<path d="M56 6 26 52h18l-8 42 36-52H54z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3" stroke-linejoin="round"/><path d="M50 24 38 44h8l-4 16 14-24h-8z" fill="#fff" opacity=".35"/>'; },
  ring:      function(){ return '<circle cx="50" cy="56" r="28" fill="none" stroke="url(#skGold)" stroke-width="9"/><path d="M50 14 62 30 50 42 38 30Z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M44 22 50 17 56 22 50 27Z" fill="#fff" opacity=".5"/>'; },
  cup:       function(){ return '<path d="M28 20h44c0 20-8 34-22 34S28 40 28 20z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3"/><ellipse cx="50" cy="20" rx="22" ry="6" fill="#FFF3C4" stroke="#6B4405" stroke-width="2"/><path d="M50 54v16" stroke="url(#skGold)" stroke-width="7" stroke-linecap="round"/><path d="M34 78c0-5 7-8 16-8s16 3 16 8z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3"/><path d="M36 26c2 10 6 16 11 20" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  zeus:      function(){ return '<circle cx="50" cy="50" r="43" fill="#1a1030" stroke="url(#skGold)" stroke-width="4"/><path d="M32 30c10-8 24-8 32 2 5 6 4 14 1 19-3 5-9 8-9 14l4 4c-8 6-20 7-28 1l4-6c-2-6-6-10-7-17-1-6 0-12 3-17z" fill="url(#skGold)" stroke="#6B4405" stroke-width="2"/><path d="M40 58c3 8 8 12 14 12s11-4 13-11c-5 4-9 6-13 6s-9-2-14-7z" fill="#F7DFA0" opacity=".95"/><path d="M36 34c4-3 9-4 13-2" stroke="#fff" stroke-width="3" opacity=".55" fill="none" stroke-linecap="round"/>'; },
  fish:      function(){ return '<path d="M18 50c14-20 44-24 62-6-18 18-48 14-62 6z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M78 44 92 32v36L78 56z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><circle cx="34" cy="46" r="4" fill="#08131f"/><path d="M30 34c8-6 20-8 30-6" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  hook:      function(){ return '<path d="M60 10v34c0 16-10 26-24 26s-22-8-22-20" fill="none" stroke="url(#skGold)" stroke-width="7" stroke-linecap="round"/><path d="M14 50l-8-12 14 4z" fill="url(#skGold)" stroke="#6B4405" stroke-width="2"/><path d="M64 14h10" stroke="url(#skGold)" stroke-width="6" stroke-linecap="round"/>'; },
  chest:     function(){ return '<rect x="18" y="38" width="64" height="42" rx="6" fill="url(#skAmber)" stroke="#6B4405" stroke-width="3"/><path d="M18 44c0-10 8-16 32-16s32 6 32 16" fill="url(#skAmber)" stroke="#6B4405" stroke-width="3"/><rect x="44" y="52" width="12" height="14" rx="3" fill="#FFE9A8" stroke="#6B4405" stroke-width="2"/>'; },
  card:      function(c){ return '<rect x="24" y="12" width="52" height="76" rx="8" fill="#12141d" stroke="url(#skGold)" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="34" font-weight="900" fill="url(#skGold)" font-family="Tajawal,system-ui,sans-serif">' + (c || 'J') + '</text>'; },
  scatter:   function(){ return '<circle cx="50" cy="50" r="40" fill="none" stroke="#7FE3FF" stroke-width="4" stroke-dasharray="8 6"/><path d="M50 14 62 42 90 50 62 58 50 86 38 58 10 50 38 42Z" fill="url(#skBlue)" stroke="#D7F6FF" stroke-width="2"/><text x="50" y="56" text-anchor="middle" font-size="13" font-weight="900" fill="#EAFBFF" font-family="Tajawal,system-ui,sans-serif">SCATTER</text>'; },
  orb:       function(){ return '<circle cx="50" cy="50" r="38" fill="url(#skPurple)" stroke="#F5D27A" stroke-width="4"/><circle cx="50" cy="50" r="26" fill="url(#skGlow)" opacity=".7"/><text x="50" y="60" text-anchor="middle" font-size="28" font-weight="900" fill="#FFF6CF" font-family="Tajawal,system-ui,sans-serif">x</text>'; }
};

function svgFor(shape, arg){
  var inner = SHAPES[shape] ? SHAPES[shape](arg) : SHAPES.gemRed();
  return '<svg xmlns="' + NS + '" viewBox="0 0 100 100">' + DEFS + inner + '</svg>';
}

var CSS = `
.sk-room{position:absolute;inset:0;display:flex;flex-direction:column;color:#F6EEDC;
  font-family:Tajawal,system-ui,sans-serif;overflow:hidden;background:#0b0710 center/cover no-repeat}
.sk-room::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(0,0,0,.08),rgba(0,0,0,.78) 78%);pointer-events:none}
.sk-top{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:8px 14px 2px}
.sk-back{font:900 12px Tajawal,system-ui,sans-serif;color:#2a1b04;border:0;border-radius:10px;padding:6px 14px;
  background:linear-gradient(180deg,#FFD982,#E0A93E);box-shadow:0 3px 0 #7A5312}
.sk-title{font-weight:900;font-size:15px;letter-spacing:.04em;text-shadow:0 2px 8px #000}
.sk-bal{margin-inline-start:auto;font-weight:900;font-size:13px;background:rgba(0,0,0,.5);
  border:1px solid rgba(243,197,106,.45);border-radius:10px;padding:5px 12px}
.sk-free{margin-inline-start:8px;font-weight:900;font-size:12px;color:#2a1b04;border-radius:10px;
  padding:5px 12px;background:linear-gradient(180deg,#B8F0FF,#4FC3E8);display:none}
.sk-stage{position:relative;z-index:2;flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding:6px}
.sk-grid{display:grid;gap:4px;margin:auto;width:min(96%,900px);height:min(100%,560px)}
.sk-cell{position:relative;border-radius:9px;background:rgba(8,4,14,.55);
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.16);display:grid;place-items:center;overflow:hidden;
  transition:transform .16s ease,box-shadow .16s ease,opacity .18s ease}
.sk-art{width:88%;height:88%;display:grid;place-items:center;filter:drop-shadow(0 4px 6px rgba(0,0,0,.65))}
.sk-art svg{width:100%;height:100%;display:block}
.sk-cell.win{box-shadow:inset 0 0 0 2px #FFD964,0 0 16px rgba(255,217,100,.55);transform:scale(1.04)}
.sk-cell.pop{animation:skPop .22s ease forwards}
@keyframes skPop{to{transform:scale(.2);opacity:0}}
.sk-bar{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:6px 14px 12px;flex-wrap:wrap}
.sk-chip{font:900 13px Tajawal,system-ui,sans-serif;color:#F3E7CE;border:1px solid rgba(243,197,106,.45);
  background:rgba(0,0,0,.45);border-radius:11px;padding:8px 14px}
.sk-spin{margin-inline-start:auto;width:74px;height:74px;border-radius:50%;border:0;color:#2a1b04;
  font:900 15px Tajawal,system-ui,sans-serif;background:radial-gradient(circle at 40% 30%,#FFE9A8,#E0A93E 70%);
  box-shadow:0 6px 0 #7A5312,0 0 22px rgba(255,214,120,.35)}
.sk-spin:disabled{opacity:.6}
.sk-msg{font-weight:900;font-size:13px;min-height:18px;color:#FFEFC9}
.sk-intro{position:absolute;inset:0;z-index:9;display:grid;place-items:center;background:rgba(4,2,8,.92);
  animation:skIntro 1.6s ease forwards}
@keyframes skIntro{0%{opacity:0}18%{opacity:1}82%{opacity:1}100%{opacity:0;visibility:hidden}}
.sk-intro b{font-size:clamp(26px,6.4vw,60px);letter-spacing:.08em;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 40%,#C98A18 70%,#FFE79B);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 3px 0 #5b3304) drop-shadow(0 8px 18px rgba(0,0,0,.8));
  transform:perspective(400px) rotateX(10deg)}
.sk-celeb{position:absolute;inset:0;z-index:8;display:grid;place-items:center;pointer-events:none;background:rgba(0,0,0,.45);
  animation:skCeleb 2.6s ease forwards}
@keyframes skCeleb{0%{opacity:0}12%{opacity:1}80%{opacity:1}100%{opacity:0;visibility:hidden}}
.sk-celeb b{display:block;font-size:clamp(24px,5.6vw,54px);font-weight:900;text-align:center;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 45%,#C98A18);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 0 #5b3304)}
.sk-celeb span{display:block;margin-top:6px;font-size:clamp(18px,4vw,34px);font-weight:900;color:#FFEFC9;text-align:center}
`;

function inject(){
  if (document.getElementById('sk-css')) return;
  var s = document.createElement('style'); s.id='sk-css'; s.textContent = CSS;
  document.head.appendChild(s);
}

/* cfg: id, name, cols, rows, rpc, stake, symbol(v)->shape key, scatter, freeField,
   tier (multiplier bands), music, room (background image) */
function create(cfg){
  inject();
  var S = { cfg:cfg, stake:cfg.stake||50, busy:false, free:0, grid:[], el:null, host:null, ctx:null };

  function mount(host, ctx){
    S.host = host; S.ctx = ctx;
    try { if (window.CafeAudio && CafeAudio.startMusic) CafeAudio.startMusic(); } catch(e){}
    render();
  }

  function render(){
    var host = S.host;
    if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
    var root = el('div','sk-room');
    if (cfg.room) root.style.backgroundImage = 'url("' + cfg.room + '")';
    var top = el('div','sk-top');
    var back = el('button','sk-back','رجوع');
    back.addEventListener('click', function(){ try { if (S.ctx && S.ctx.onExit) S.ctx.onExit(); } catch(e){} });
    top.appendChild(back);
    top.appendChild(el('div','sk-title', cfg.name));
    var balEl = el('div','sk-bal','الرصيد ' + fmt(bal()));
    top.appendChild(balEl);
    var freeEl = el('div','sk-free',''); top.appendChild(freeEl);

    var stage = el('div','sk-stage');
    var grid = el('div','sk-grid');
    grid.style.gridTemplateColumns = 'repeat(' + cfg.cols + ',1fr)';
    grid.style.gridTemplateRows = 'repeat(' + cfg.rows + ',1fr)';
    grid.style.aspectRatio = cfg.cols + '/' + cfg.rows;
    for (var i=0;i<cfg.cols*cfg.rows;i++) grid.appendChild(el('div','sk-cell'));
    stage.appendChild(grid);

    var bar = el('div','sk-bar');
    var chip = el('button','sk-chip','قيمة اللفة ' + fmt(S.stake));
    var steps = cfg.stakes || [10,20,30,50,75,100,150,200,300,500,1000];
    chip.addEventListener('click', function(){
      var k = steps.indexOf(S.stake); S.stake = steps[(k+1)%steps.length];
      chip.textContent = 'قيمة اللفة ' + fmt(S.stake);
    });
    bar.appendChild(chip);
    var msg = el('div','sk-msg','');
    bar.appendChild(msg);
    var spin = el('button','sk-spin','لف');
    spin.addEventListener('click', doSpin);
    bar.appendChild(spin);

    root.appendChild(top); root.appendChild(stage); root.appendChild(bar);
    host.appendChild(root);
    S.el = root; S.gridEl = grid; S.msg = msg; S.balEl = balEl; S.freeEl = freeEl; S.spinBtn = spin;
    paintEmpty();
    intro();
    refreshFree();
  }

  function intro(){
    var ov = el('div','sk-intro');
    ov.appendChild(el('b', null, cfg.name));
    S.el.appendChild(ov);
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 1700);
  }

  function paintEmpty(){
    var cells = S.gridEl.children;
    for (var i=0;i<cells.length;i++){ cells[i].className='sk-cell'; cells[i].innerHTML=''; }
  }

  function idx(c, r){ return r*cfg.cols + c; }

  function paintGrid(grid, lit){
    var cells = S.gridEl.children;
    for (var r=0;r<cfg.rows;r++){
      for (var c=0;c<cfg.cols;c++){
        var v = grid[c][r];
        var cell = cells[idx(c,r)];
        cell.className = 'sk-cell';
        cell.innerHTML = '';
        var box = document.createElement('div');
        box.className = 'sk-art';
        box.innerHTML = svgFor(cfg.symbol(v), cfg.label ? cfg.label(v) : null);
        cell.appendChild(box);
        if (lit && lit.indexOf(v) >= 0) cell.classList.add('win');
      }
    }
  }

  function refreshFree(){
    if (!S.freeEl) return;
    if (S.free > 0){
      S.freeEl.style.display='';
      var extra = cfg.freeExtra ? cfg.freeExtra(S) : '';
      S.freeEl.textContent = 'لفات مجانية ' + fmt(S.free) + extra;
    } else S.freeEl.style.display='none';
  }

  function celebrate(win, stake){
    var mult = stake > 0 ? win/stake : 0;
    var bands = cfg.tiers || [[10,'BIG WIN'],[25,'MEGA WIN'],[50,'SUPER WIN'],[100,'EPIC WIN'],[500,'LEGENDARY']];
    var label = null;
    for (var i=0;i<bands.length;i++) if (mult >= bands[i][0]) label = bands[i][1];
    if (!label) return;
    var ov = el('div','sk-celeb');
    var box = el('div');
    box.appendChild(el('b', null, label));
    var amount = el('span', null, fmt(win));
    box.appendChild(amount);
    ov.appendChild(box);
    S.el.appendChild(ov);
    var t0 = performance.now(), dur = 900;
    (function tick(t){
      var k = Math.min(1, (t - t0)/dur);
      amount.textContent = fmt(Math.round(win*k));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 2700);
    sfx('win');
  }

  function doSpin(){
    if (S.busy) return;
    if (!window.CafeBackend || !CafeBackend.signedIn || !CafeBackend.signedIn()){ S.msg.textContent='محتاج إنترنت'; return; }
    var stake = Number(S.stake) || 0;
    var free = S.free > 0;
    if (!free && bal() < stake){ S.msg.textContent='الكوينز مش كافية'; try { showCoins(); } catch(e){} return; }
    S.busy = true; S.spinBtn.disabled = true; S.msg.textContent = '...';
    if (!free && S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(Math.max(0, bal() - stake));
    sfx('tap');
    var args = { p_stake: stake, p_spin_id: uid() };
    if (cfg.machine) args.p_machine = cfg.machine;
    if (cfg.extraArgs) cfg.extraArgs(args, S);
    CafeBackend.rpc(cfg.rpc, args).then(function(res){
      if (!res || !res.steps || !res.steps.length) throw new Error('bad result');
      var fl = cfg.freeField || 'free_left';
      S.free = Number(res[fl]) || 0;
      if (cfg.onResult) cfg.onResult(res, S);
      refreshFree();
      playSteps(res, stake);
    }).catch(function(err){
      S.busy = false; S.spinBtn.disabled = false;
      S.msg.textContent = 'محتاج إنترنت · جرّب تاني';
      if (S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(bal());
      try { if (window.CafeWarn) CafeWarn(cfg.id + ' call failed', err); } catch(e){}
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
        var win = Number(res.win != null ? res.win : res.payout) || 0;
        if (win > 0){ S.msg.textContent = 'كسبت ' + fmt(win); celebrate(win, stake); }
        else { S.msg.textContent = S.free > 0 ? 'لفة مجانية · جرّب تاني' : 'جرّب تاني'; sfx('lose'); }
        S.busy = false; S.spinBtn.disabled = false;
        return;
      }
      var step = steps[i++];
      var grid = step.grid;
      var lit = [];
      if (cfg.litFor) lit = cfg.litFor(grid, step) || [];
      paintGrid(grid, lit);
      if (lit.length){
        sfx('win');
        var cells = S.gridEl.children;
        for (var c=0;c<cfg.cols;c++) for (var r=0;r<cfg.rows;r++){
          if (lit.indexOf(grid[c][r]) >= 0) cells[idx(c,r)].classList.add('pop');
        }
      } else sfx('flip');
      setTimeout(next, lit.length ? 420 : 220);
    }
    next();
  }

  return { mount: mount, state: S, cfg: cfg, paint: paintGrid };
}

window.SlotKit = { create: create, shapes: SHAPES, svgFor: svgFor, fmt: fmt };
})(typeof window !== 'undefined' ? window : this);
