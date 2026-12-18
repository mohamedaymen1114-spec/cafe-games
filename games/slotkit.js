/* slotkit.js - one slot shell, every game a config. the shell owns the screen, the
   opening animation, the reels, the win presentation, the cascade, the free counter,
   the music and the balance line; a game brings its symbols, its paytable, its grid
   shape, its own opening and its server call. nothing here decides a win: the server
   returns the steps and this paints them. */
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
 + '<linearGradient id="skPink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC9EC"/><stop offset=".5" stop-color="#E23C9E"/><stop offset="1" stop-color="#6A0A46"/></linearGradient>'
 + '<radialGradient id="skGlow" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
 + '</defs>';

/* the shape library a game picks from: each has its own silhouette and one colour */
var SHAPES = {
  gemRed:    function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skRed)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemPurple: function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skPurple)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemBlue:   function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemGreen:  function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skGreen)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemPink:   function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skPink)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  bolt:      function(){ return '<path d="M56 6 26 52h18l-8 42 36-52H54z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3" stroke-linejoin="round"/><path d="M50 24 38 44h8l-4 16 14-24h-8z" fill="#fff" opacity=".35"/>'; },
  ring:      function(){ return '<circle cx="50" cy="56" r="28" fill="none" stroke="url(#skGold)" stroke-width="9"/><path d="M50 14 62 30 50 42 38 30Z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M44 22 50 17 56 22 50 27Z" fill="#fff" opacity=".5"/>'; },
  cup:       function(){ return '<path d="M28 20h44c0 20-8 34-22 34S28 40 28 20z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3"/><ellipse cx="50" cy="20" rx="22" ry="6" fill="#FFF3C4" stroke="#6B4405" stroke-width="2"/><path d="M50 54v16" stroke="url(#skGold)" stroke-width="7" stroke-linecap="round"/><path d="M34 78c0-5 7-8 16-8s16 3 16 8z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3"/><path d="M36 26c2 10 6 16 11 20" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  zeus:      function(){ return '<circle cx="50" cy="50" r="43" fill="url(#skPurple)" stroke="url(#skGold)" stroke-width="5"/>'
    + '<circle cx="50" cy="50" r="33" fill="none" stroke="#FFE9A8" stroke-width="1.4" opacity=".55"/>'
    + '<path d="M56 18 34 52h13l-6 30 25-36H52z" fill="url(#skGold)" stroke="#5B3304" stroke-width="2.2" stroke-linejoin="round"/>'
    + '<path d="M22 64c-7-13-4-30 8-40" fill="none" stroke="url(#skGold)" stroke-width="2.6" stroke-linecap="round"/>'
    + '<path d="M78 64c7-13 4-30-8-40" fill="none" stroke="url(#skGold)" stroke-width="2.6" stroke-linecap="round"/>'
    + '<ellipse cx="20" cy="56" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(-38 20 56)"/>'
    + '<ellipse cx="25" cy="44" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(-58 25 44)"/>'
    + '<ellipse cx="32" cy="34" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(-78 32 34)"/>'
    + '<ellipse cx="80" cy="56" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(38 80 56)"/>'
    + '<ellipse cx="75" cy="44" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(58 75 44)"/>'
    + '<ellipse cx="68" cy="34" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(78 68 34)"/>'; },
  fish:      function(){ return '<path d="M18 50c14-20 44-24 62-6-18 18-48 14-62 6z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M78 44 92 32v36L78 56z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><circle cx="34" cy="46" r="4" fill="#08131f"/><path d="M30 34c8-6 20-8 30-6" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  hook:      function(){ return '<path d="M60 10v34c0 16-10 26-24 26s-22-8-22-20" fill="none" stroke="url(#skGold)" stroke-width="7" stroke-linecap="round"/><path d="M14 50l-8-12 14 4z" fill="url(#skGold)" stroke="#6B4405" stroke-width="2"/><path d="M64 14h10" stroke="url(#skGold)" stroke-width="6" stroke-linecap="round"/>'; },
  chest:     function(){ return '<rect x="18" y="38" width="64" height="42" rx="6" fill="url(#skAmber)" stroke="#6B4405" stroke-width="3"/><path d="M18 44c0-10 8-16 32-16s32 6 32 16" fill="url(#skAmber)" stroke="#6B4405" stroke-width="3"/><rect x="44" y="52" width="12" height="14" rx="3" fill="#FFE9A8" stroke="#6B4405" stroke-width="2"/>'; },
  card:      function(c){ return '<rect x="24" y="12" width="52" height="76" rx="8" fill="#12141d" stroke="url(#skGold)" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="34" font-weight="900" fill="url(#skGold)" font-family="Tajawal,system-ui,sans-serif">' + (c || 'J') + '</text>'; },
  scatter:   function(){ return '<circle cx="50" cy="50" r="41" fill="url(#skBlue)" stroke="#D7F6FF" stroke-width="3"/>'
    + '<circle cx="50" cy="50" r="33" fill="none" stroke="#EAFBFF" stroke-width="1.6" stroke-dasharray="7 5" opacity=".85"/>'
    + '<path d="M50 18 59 41 82 50 59 59 50 82 41 59 18 50 41 41Z" fill="#FFF6CF" stroke="#0A4A6A" stroke-width="2"/>'
    + '<circle cx="50" cy="50" r="7" fill="#0A4A6A"/>'
    + '<path d="M50 12v-8M50 88v8M12 50h-8M88 50h8" stroke="#BFEFFF" stroke-width="3" stroke-linecap="round"/>'; },
  orb:       function(){ return '<circle cx="50" cy="50" r="38" fill="url(#skPurple)" stroke="#F5D27A" stroke-width="4"/><circle cx="50" cy="50" r="26" fill="url(#skGlow)" opacity=".7"/><text x="50" y="60" text-anchor="middle" font-size="28" font-weight="900" fill="#FFF6CF" font-family="Tajawal,system-ui,sans-serif">×</text>'; }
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
.sk-stage{position:relative;z-index:2;flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding:6px;container-type:size}
.sk-panel{position:relative;margin:auto;padding:7px;border-radius:16px;box-sizing:border-box;
  width:min(100%,900px,calc(100cqh * var(--sk-ratio)));aspect-ratio:var(--sk-ratio);
  background:linear-gradient(180deg,rgba(38,20,64,.9),rgba(8,5,16,.94));
  box-shadow:0 0 0 2px rgba(243,197,106,.4),0 0 26px rgba(243,197,106,.16),0 20px 44px rgba(0,0,0,.62);
  display:grid;place-items:center}
.sk-grid{display:grid;gap:4px;width:100%;height:100%;min-height:0;min-width:0}
.sk-cell{position:relative;border-radius:9px;background:linear-gradient(180deg,rgba(255,246,220,.1),rgba(0,0,0,.4));
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.16);display:grid;place-items:center;overflow:hidden;
  transition:box-shadow .16s ease}
.sk-art{width:88%;height:88%;min-width:0;min-height:0;display:grid;place-items:center;filter:drop-shadow(0 4px 6px rgba(0,0,0,.65))}
.sk-art svg{width:100%;height:100%;min-width:0;min-height:0;display:block}
.sk-grid.sk-rolling .sk-cell{filter:blur(.6px)}
.sk-cell.sk-drop{animation:skDrop .34s cubic-bezier(.2,1.35,.4,1) both}
@keyframes skDrop{0%{transform:translateY(-52px) scale(.82);opacity:0}70%{opacity:1}100%{transform:none;opacity:1}}
.sk-cell.win{box-shadow:inset 0 0 0 2px #FFD964,0 0 18px rgba(255,217,100,.6)}
.sk-cell.win .sk-art{animation:skThump .5s ease-in-out infinite alternate}
@keyframes skThump{from{transform:scale(1)}to{transform:scale(1.1)}}
.sk-cell.pop{animation:skPop .26s ease forwards}
@keyframes skPop{60%{transform:scale(1.12)}100%{transform:scale(.15);opacity:0}}
.sk-bar{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:6px 14px 12px;flex-wrap:wrap}
.sk-chip{font:900 13px Tajawal,system-ui,sans-serif;color:#F3E7CE;border:1px solid rgba(243,197,106,.45);
  background:rgba(0,0,0,.45);border-radius:11px;padding:8px 14px}
.sk-spin{margin-inline-start:auto;width:74px;height:74px;border-radius:50%;border:0;color:#2a1b04;
  font:900 15px Tajawal,system-ui,sans-serif;background:radial-gradient(circle at 40% 30%,#FFE9A8,#E0A93E 70%);
  box-shadow:0 6px 0 #7A5312,0 0 22px rgba(255,214,120,.35)}
.sk-spin:disabled{opacity:.6}
.sk-msg{font-weight:900;font-size:13px;min-height:18px;color:#FFEFC9}
.sk-intro{position:absolute;inset:0;z-index:9;display:grid;place-items:center;overflow:hidden;
  background:radial-gradient(circle at 50% 45%,#1b0d2c,#05030a 72%)}
.sk-intro.sk-out{animation:skOut .42s ease forwards}
@keyframes skOut{to{opacity:0;visibility:hidden;transform:scale(1.07)}}
.sk-rays{position:absolute;width:190%;aspect-ratio:1;opacity:.75;
  background:conic-gradient(from 0deg,rgba(255,214,120,0) 0deg,rgba(255,214,120,.26) 7deg,rgba(255,214,120,0) 16deg);
  animation:skRays 7s linear infinite}
@keyframes skRays{to{transform:rotate(360deg)}}
.sk-emblem{position:relative;width:min(34vh,180px);aspect-ratio:1;animation:skEmblem .95s cubic-bezier(.2,1.5,.4,1) both}
.sk-emblem svg,.sk-emblem img{width:100%;height:100%;object-fit:contain;display:block;
  filter:drop-shadow(0 0 26px rgba(255,206,110,.8))}
@keyframes skEmblem{0%{transform:scale(.18) rotate(-28deg);opacity:0}55%{opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
.sk-shock{position:absolute;width:min(34vh,180px);aspect-ratio:1;border-radius:50%;
  border:3px solid rgba(255,214,120,.85);animation:skShock 1.2s .3s ease-out both}
@keyframes skShock{0%{transform:scale(.4);opacity:.9}100%{transform:scale(5);opacity:0}}
.sk-introtitle{position:absolute;bottom:24%;animation:skSlam .55s .45s cubic-bezier(.2,1.6,.4,1) both;
  font-size:clamp(26px,6.4vw,60px);letter-spacing:.08em;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 40%,#C98A18 70%,#FFE79B);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 3px 0 #5b3304) drop-shadow(0 8px 18px rgba(0,0,0,.85))}
@keyframes skSlam{0%{transform:translateY(46px) scale(1.7);opacity:0;filter:blur(7px)}100%{transform:none;opacity:1;filter:none}}
.sk-bolt{position:absolute;inset:0;opacity:0;animation:skFlash 1.1s .1s ease-out 2}
@keyframes skFlash{0%{opacity:0}7%{opacity:.95}15%{opacity:.12}24%{opacity:.75}100%{opacity:0}}
.sk-coin{position:absolute;left:50%;top:50%;width:15px;height:15px;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle at 34% 30%,#FFF9DC,#E8A020 70%);box-shadow:0 0 12px rgba(255,214,120,.85);
  animation:skCoin .9s ease-out forwards}
@keyframes skCoin{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}
  100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.25);opacity:0}}
.sk-celeb{position:absolute;inset:0;z-index:8;display:grid;place-items:center;pointer-events:none;background:rgba(4,2,8,.62);
  animation:skCeleb 2.8s ease forwards}
@keyframes skCeleb{0%{opacity:0}10%{opacity:1}82%{opacity:1}100%{opacity:0;visibility:hidden}}
.sk-celeb>div{padding:16px 40px;border-radius:22px;text-align:center;
  background:radial-gradient(circle at 50% 40%,rgba(60,30,90,.92),rgba(10,5,18,.96));
  box-shadow:0 0 0 2px rgba(243,197,106,.55),0 0 40px rgba(255,196,90,.25),0 22px 60px rgba(0,0,0,.75)}
.sk-celeb b{display:block;font-size:clamp(30px,7vw,74px);font-weight:900;text-align:center;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 45%,#C98A18);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 0 #5b3304);
  animation:skSlam .4s cubic-bezier(.2,1.6,.4,1) both}
.sk-celeb span{display:block;margin-top:8px;font-size:clamp(22px,5vw,44px);font-weight:900;color:#FFEFC9;text-align:center}
`;

function inject(){
  if (document.getElementById('sk-css')) return;
  var s = document.createElement('style'); s.id='sk-css'; s.textContent = CSS;
  document.head.appendChild(s);
}


/* opening(host, o) paints the entrance every machine uses: rays, the game's own emblem
   (a shape key or an image), a shockwave and the name. o.done fires when it closes. */
function opening(host, o){
  o = o || {};
  var ov = el('div','sk-intro');
  if (o.tint){
    ov.style.background = 'radial-gradient(circle at 50% 45%,' + o.tint + ',#05030a 72%)';
  }
  ov.appendChild(el('div','sk-rays'));
  var scene = el('div','sk-scene');
  scene.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center';
  if (o.scene){ try { o.scene(scene); } catch(e){} }
  if (o.image || o.emblem){
    var em = el('div','sk-emblem');
    if (o.image){
      var im = document.createElement('img');
      im.src = o.image; im.alt = '';
      em.appendChild(im);
    } else em.innerHTML = svgFor(o.emblem);
    scene.appendChild(em);
    scene.appendChild(el('div','sk-shock'));
  }
  ov.appendChild(scene);
  ov.appendChild(el('b','sk-introtitle', o.name || ''));
  host.appendChild(ov);
  var closed = false;
  function close(){
    if (closed) return; closed = true;
    ov.classList.add('sk-out');
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); if (o.done) try{ o.done(); }catch(e){} }, 450);
  }
  ov.addEventListener('click', close);
  setTimeout(close, o.ms || 2700);
  return ov;
}

/* cfg: id, name, cols, rows, rpc, stake, symbol(v)->shape key, emblem (intro shape),
   roll (values the reels show while turning), tiers, freeField, room, introMs,
   introScene(sceneEl), onStep(step, S), litFor(grid, step), freeExtra(S) */
function create(cfg){
  inject();
  var S = { cfg:cfg, stake:cfg.stake||50, busy:false, free:0, grid:[], el:null, host:null, ctx:null,
            rollTimer:null, introOpen:false };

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
    grid.style.gridTemplateColumns = 'repeat(' + cfg.cols + ',minmax(0,1fr))';
    grid.style.gridTemplateRows = 'repeat(' + cfg.rows + ',minmax(0,1fr))';
    grid.style.aspectRatio = cfg.cols + '/' + cfg.rows;
    for (var i=0;i<cfg.cols*cfg.rows;i++) grid.appendChild(el('div','sk-cell'));
    var panel = el('div','sk-panel');
    panel.style.setProperty('--sk-ratio', cfg.cols / cfg.rows);
    panel.appendChild(grid);
    stage.appendChild(panel);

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
    idle();
    intro();
    refreshFree();
  }

  /* the opening: rays, the game's own emblem, a shockwave, then the name slams in.
     a game can add its own scene on top through cfg.introScene. tap to skip. */
  function intro(){
    S.introOpen = true;
    opening(S.el, {
      name: cfg.name, emblem: cfg.emblem, image: cfg.image, tint: cfg.tint,
      scene: cfg.introScene, ms: cfg.introMs,
      done: function(){ S.introOpen = false; }
    });
  }

  function idle(){
    var pool = cfg.roll || [1,2,3,4,5,6,7,8];
    var cells = S.gridEl.children;
    for (var i=0;i<cells.length;i++) cells[i].appendChild(cellArt(pool[i % pool.length]));
  }

  function idx(c, r){ return r*cfg.cols + c; }

  function cellArt(v){
    var box = document.createElement('div');
    box.className = 'sk-art';
    box.innerHTML = svgFor(cfg.symbol(v), cfg.label ? cfg.label(v) : null);
    return box;
  }

  function paintGrid(grid, lit, drop){
    var cells = S.gridEl.children;
    for (var c=0;c<cfg.cols;c++){
      for (var r=0;r<cfg.rows;r++){
        var v = grid[c][r];
        var cell = cells[idx(c,r)];
        cell.className = 'sk-cell';
        cell.innerHTML = '';
        cell.appendChild(cellArt(v));
        if (lit && lit.indexOf(v) >= 0) cell.classList.add('win');
        if (drop){
          cell.classList.add('sk-drop');
          cell.style.animationDelay = (c*26 + r*10) + 'ms';
        } else cell.style.animationDelay = '';
      }
    }
  }

  /* the reels turn while the server answers: every cell swaps art on its own beat */
  function startRoll(){
    if (S.rollTimer) return;
    S.gridEl.classList.add('sk-rolling');
    var cells = S.gridEl.children;
    var pool = cfg.roll || [1,2,3,4,5,6,7,8];
    S.rollTimer = setInterval(function(){
      for (var i=0;i<cells.length;i++){
        if (Math.random() < .5) continue;
        cells[i].className = 'sk-cell';
        cells[i].innerHTML = '';
        cells[i].appendChild(cellArt(pool[(Math.random()*pool.length)|0]));
      }
    }, 80);
  }
  function stopRoll(){
    if (S.rollTimer) clearInterval(S.rollTimer);
    S.rollTimer = null;
    S.gridEl.classList.remove('sk-rolling');
  }

  function refreshFree(){
    if (!S.freeEl) return;
    if (S.free > 0){
      S.freeEl.style.display='';
      var extra = cfg.freeExtra ? cfg.freeExtra(S) : '';
      S.freeEl.textContent = 'لفات مجانية ' + fmt(S.free) + extra;
    } else S.freeEl.style.display='none';
  }

  function coins(n){
    for (var i=0;i<n;i++){
      var k = el('div','sk-coin');
      var a = Math.random()*Math.PI*2, d = 90 + Math.random()*160;
      k.style.setProperty('--dx', Math.cos(a)*d + 'px');
      k.style.setProperty('--dy', Math.sin(a)*d - 40 + 'px');
      k.style.animationDelay = (i*18) + 'ms';
      S.el.appendChild(k);
      (function(node){ setTimeout(function(){ if (node.parentNode) node.parentNode.removeChild(node); }, 1100); })(k);
    }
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
    coins(14);
    var t0 = performance.now(), dur = 900;
    (function tick(t){
      var k = Math.min(1, (t - t0)/dur);
      amount.textContent = fmt(Math.round(win*k));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 2900);
    sfx('win');
  }

  function doSpin(){
    if (S.busy || S.introOpen) return;
    if (!window.CafeBackend || !CafeBackend.signedIn || !CafeBackend.signedIn()){ S.msg.textContent = navigator.onLine === false ? 'محتاج إنترنت' : 'سجّل دخول تاني عشان تلعب'; return; }
    var stake = Number(S.stake) || 0;
    var free = S.free > 0;
    if (!free && bal() < stake){ S.msg.textContent='الكوينز مش كافية'; try { showCoins(); } catch(e){} return; }
    S.busy = true; S.spinBtn.disabled = true; S.msg.textContent = '...';
    if (!free && S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(Math.max(0, bal() - stake));
    sfx('tap');
    startRoll();
    var args = { p_stake: stake, p_spin_id: uid() };
    if (cfg.machine) args.p_machine = cfg.machine;
    if (cfg.extraArgs) cfg.extraArgs(args, S);
    CafeBackend.rpc(cfg.rpc, args).then(function(res){
      if (!res || !res.steps || !res.steps.length) throw new Error('bad result');
      var fl = cfg.freeField || 'free_left';
      S.free = Number(res[fl]) || 0;
      if (cfg.onResult) cfg.onResult(res, S);
      refreshFree();
      stopRoll();
      playSteps(res, stake);
    }).catch(function(err){
      stopRoll();
      S.busy = false; S.spinBtn.disabled = false;
      S.msg.textContent = navigator.onLine === false ? 'محتاج إنترنت · جرّب تاني' : 'الجلسة انتهت · سجّل دخول تاني';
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
      paintGrid(grid, lit, i > 1);
      if (cfg.onStep){ try { cfg.onStep(step, S, grid); } catch(e){} }
      if (lit.length){
        sfx('win');
        var cells = S.gridEl.children;
        for (var c=0;c<cfg.cols;c++) for (var r=0;r<cfg.rows;r++){
          if (lit.indexOf(grid[c][r]) >= 0) cells[idx(c,r)].classList.add('pop');
        }
        setTimeout(next, 520);
      } else { sfx('flip'); setTimeout(next, 240); }
    }
    next();
  }

  return { mount: mount, state: S, cfg: cfg, paint: paintGrid };
}

window.SlotKit = { create: create, opening: opening, shapes: SHAPES, svgFor: svgFor, fmt: fmt };
})(typeof window !== 'undefined' ? window : this);
