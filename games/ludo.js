/* ============================================================
   لودو — UI module (rules + AI live in games/ludo-engine.js)
   ============================================================ */
(function (global) {
'use strict';

function store(key, val){
  try{
    if (val === undefined){ var v = window.localStorage.getItem(key); return v === null ? null : JSON.parse(v); }
    if (val === null){ window.localStorage.removeItem(key); return null; }
    window.localStorage.setItem(key, JSON.stringify(val));
  }catch(e){ return null; }
  return null;
}

var CSS = `
.ld-root{position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;
  font-family:'Cairo',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#EEF3F7;font-size:15px;
  background:radial-gradient(120% 80% at 50% -10%,#16202C 0%,#0E141C 45%,#080B10 100%);
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;direction:rtl;}
.ld-root *{box-sizing:border-box;}
/* the assistant figure is a floating overlay, not a grid row: as a grid item it was
   stealing 76px from the bottom of the board and keeping it small */
.ld-root .pp-wrap{position:absolute !important;}
/* ---- cafe table: wood surface, warm lamp, contact shadows ---- */
.dm-root,.ld-root,.xo-root{
  background-color:#3A2415;
  background-image:
    radial-gradient(120% 62% at 50% -18%, rgba(255,214,150,.30) 0%, rgba(255,205,140,.10) 38%, rgba(255,200,130,0) 66%),
    radial-gradient(80% 50% at 50% 118%, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 62%),
    repeating-linear-gradient(91deg, rgba(0,0,0,.13) 0px, rgba(0,0,0,.13) 2px, rgba(255,255,255,.045) 2px, rgba(255,255,255,.045) 4px, rgba(0,0,0,.06) 4px, rgba(0,0,0,.06) 9px, rgba(255,255,255,.02) 9px, rgba(255,255,255,.02) 13px),
    repeating-linear-gradient(89deg, rgba(0,0,0,.16) 0px, rgba(0,0,0,0) 26px, rgba(0,0,0,.16) 54px),
    linear-gradient(168deg,#6B4526 0%,#4A2E19 38%,#33200F 72%,#22150A 100%);
  background-blend-mode:normal,normal,overlay,multiply,normal;
}
.dm-root::before,.ld-root::before,.xo-root::before{
  content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:
    radial-gradient(38% 22% at 50% 0%, rgba(255,226,170,.20), rgba(255,226,170,0) 70%),
    radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%);
}
.dm-root>*,.ld-root>*,.xo-root>*{position:relative;z-index:1;}

.ld-home{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;justify-content:safe center;gap:14px;padding:18px 18px 34px;overflow-y:auto;-webkit-overflow-scrolling:touch;
  animation:ld-in .3s cubic-bezier(.22,1,.36,1);}
@keyframes ld-in{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
.ld-top{display:flex;align-items:center;gap:10px;width:100%;}
.ld-icon-btn{width:42px;height:42px;border-radius:14px;border:1px solid rgba(255,255,255,.08);background:#151D27;color:#EEF3F7;
  font-size:20px;cursor:pointer;display:grid;place-items:center;transition:transform .12s ease;}
.ld-icon-btn:active{transform:scale(.94);}
.ld-spacer{flex:1;}
.ld-title{font-size:32px;font-weight:800;background:linear-gradient(180deg,#FFFFFF,#F3C56A 75%);
  -webkit-background-clip:text;background-clip:text;color:transparent;}
.ld-sub{font-size:12.5px;color:#8FA0AE;font-weight:600;margin-top:-8px;}
.ld-modes{display:flex;flex-direction:column;gap:12px;width:100%;max-width:400px;margin-top:4px;}
.ld-mode{display:flex;align-items:center;gap:14px;padding:16px;border-radius:20px;border:1px solid rgba(255,255,255,.08);
  background:linear-gradient(160deg,#1C2632,#151D27);color:#EEF3F7;font-family:inherit;font-size:17px;font-weight:800;
  cursor:pointer;text-align:right;box-shadow:0 10px 26px rgba(0,0,0,.32);transition:transform .14s ease;}
.ld-mode:active{transform:scale(.98);}
.ld-mode .ld-mode-ico{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;flex:0 0 auto;
  background:rgba(255,255,255,.07);}
.ld-mode .ld-mode-sub{display:block;font-size:12px;font-weight:600;color:#8FA0AE;margin-top:4px;line-height:1.6;}
.ld-mode.ld-primary{border-color:rgba(243,197,106,.5);
  background:linear-gradient(160deg,rgba(243,197,106,.2),rgba(243,197,106,.05) 60%,#151D27);}
.ld-mode.ld-primary .ld-mode-ico{background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.ld-seg{display:flex;gap:4px;background:rgba(0,0,0,.32);padding:4px;border-radius:14px;border:1px solid rgba(255,255,255,.08);}
.ld-seg button{border:0;background:transparent;color:#8FA0AE;font-family:inherit;font-size:12.5px;font-weight:700;
  padding:8px 14px;border-radius:10px;cursor:pointer;}
.ld-seg button.ld-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.ld-row{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;max-width:400px;}
.ld-label{font-size:12.5px;font-weight:700;color:#8FA0AE;}
.ld-hint{font-size:11.5px;color:#6F8394;text-align:center;max-width:340px;line-height:1.9;}

/* ---------- board ---------- */
.ld-game{position:relative;flex:1;display:flex;flex-direction:column;min-height:0;animation:ld-in .3s cubic-bezier(.22,1,.36,1);}
.ld-game::before{content:"";position:absolute;left:0;right:0;top:0;height:96px;pointer-events:none;z-index:0;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 30%,transparent) 0%,transparent 100%);}
.ld-game > *{position:relative;z-index:1;}
.ld-hud{display:flex;align-items:center;gap:8px;padding:10px 12px 6px;}
.ld-chip{display:flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.08);font-size:12.5px;font-weight:700;}
.ld-chip .ld-chip-v{font-size:14px;font-weight:800;color:#FFE2A8;}
.ld-seatbar{display:flex;gap:6px;justify-content:center;flex:1;flex-wrap:wrap;}
.ld-pill{display:flex;align-items:center;gap:6px;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.08);font-size:11.5px;font-weight:800;color:#B9C8D4;}
.ld-pill.ld-active{border-color:color-mix(in srgb,var(--acc,#F3C56A) 60%,transparent);background:color-mix(in srgb,var(--acc,#F3C56A) 15%,transparent);color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.ld-dot{width:9px;height:9px;border-radius:50%;}

.ld-boardwrap{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:4px 4px 2px;position:relative;}
/* the die sits on the board, bottom centre, like the café table */
.ld-boardwrap > .ld-dice{position:absolute;left:50%;bottom:6px;margin-left:-26px;width:52px;height:52px;z-index:6;}
.ld-boardwrap > .ld-dice::before{display:none;}
.ld-boardwrap::before{content:none;}
.ld-board::before{content:"";position:absolute;inset:-16px -14px -18px;border-radius:26px;z-index:-1;
  background:
    radial-gradient(70% 55% at 50% 34%,rgba(255,255,255,.07),rgba(0,0,0,.28) 78%),
    repeating-linear-gradient(45deg,rgba(0,0,0,.03) 0 7px,rgba(255,255,255,.018) 7px 14px),
    linear-gradient(160deg,#0F4A38,#07281E);
  box-shadow:inset 0 0 0 7px rgba(255,255,255,.05),inset 0 0 0 8px rgba(243,197,106,.25),
    inset 0 2px 26px rgba(0,0,0,.5),0 16px 30px rgba(0,0,0,.55);}
.ld-board{z-index:1;}
.ld-board{position:relative;width:100%;max-width:min(99vw,640px);aspect-ratio:1/1;border-radius:16px;
  background:
    repeating-linear-gradient(45deg, rgba(120,96,60,.035) 0 2px, rgba(120,96,60,0) 2px 5px),
    linear-gradient(168deg,#FCF7EA 0%,#F5EDD8 55%,#EADFC4 100%);
  border:1px solid #CBB68C;
  box-shadow:
    inset 0 0 0 4px #FFFDF6, inset 0 0 0 5px #C9563F, inset 0 0 0 6px rgba(120,96,60,.25),
    inset 0 3px 10px rgba(120,90,50,.18),
    0 34px 56px -12px rgba(0,0,0,.82), 0 14px 24px rgba(0,0,0,.55), 0 5px 0 #2A1B0E, 0 7px 0 #1A1007;}
/* the wooden frame the board sits in: bevel on top, shadow underneath */
.ld-board::after{content:"";position:absolute;inset:-13px;border-radius:24px;z-index:-1;
  background:
    linear-gradient(180deg, rgba(255,236,196,.55) 0%, rgba(196,150,90,.0) 18%),
    repeating-linear-gradient(92deg, rgba(0,0,0,.10) 0 2px, rgba(255,255,255,.05) 2px 5px, rgba(0,0,0,.06) 5px 9px),
    linear-gradient(170deg,#8A5A2E 0%,#6B4020 46%,#4A2A12 100%);
  box-shadow:
    inset 0 2px 0 rgba(255,228,180,.55), inset 0 -3px 0 rgba(0,0,0,.5),
    inset 0 0 0 1px rgba(0,0,0,.35),
    0 3px 0 #33200F, 0 6px 0 #241505, 0 26px 40px -10px rgba(0,0,0,.75);}
.ld-cell{position:absolute;width:calc(5.8667% + .8px);height:calc(5.8667% + .8px);border-radius:0;box-sizing:border-box;}
.ld-cell.ld-track{background:linear-gradient(180deg,#FFFEFA 0%,#FBF4E4 62%,#F0E6D0 100%);
  border:1px solid rgba(120,96,60,.20);border-radius:2px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(120,96,60,.22), 0 1px 1px rgba(0,0,0,.10);}
.ld-cell.ld-safe{background:linear-gradient(180deg,#FFF8E4 0%,#FFEFC8 70%,#F6E1AC 100%);border:1px solid rgba(196,150,64,.55);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.95), inset 0 -1px 0 rgba(150,110,40,.30), 0 1px 1px rgba(0,0,0,.10);}
.ld-cell.ld-safe::after{content:"";position:absolute;inset:22%;border-radius:50%;
  background:radial-gradient(circle at 40% 35%,#FFE9B0,#D9A63F);
  box-shadow:inset 0 -1px 2px rgba(120,80,20,.5),0 1px 2px rgba(120,90,40,.35);}
.ld-cell.ld-hp{box-shadow:inset 0 0 0 1px rgba(255,255,255,.28),inset 0 -2px 4px rgba(0,0,0,.14);}
.ld-yard{position:absolute;width:40%;height:40%;border-radius:16px;border:1px solid rgba(120,96,60,.45);
  overflow:hidden;
  box-shadow:
    inset 0 10px 22px rgba(0,0,0,.34),
    inset 0 -8px 16px rgba(255,255,255,.22),
    inset 0 0 0 2px rgba(255,255,255,.55),
    0 2px 3px rgba(0,0,0,.30);}
/* raised rim around the well */
.ld-yard::before{content:"";position:absolute;inset:0;border-radius:16px;pointer-events:none;
  box-shadow:inset 0 0 0 7px rgba(255,255,255,.92), inset 0 0 0 8px rgba(120,96,60,.22),
    inset 0 0 0 9px rgba(255,255,255,.35);
  background:linear-gradient(180deg, rgba(255,255,255,.35) 0%, rgba(255,255,255,0) 26%, rgba(0,0,0,.10) 100%);}
/* four recessed slots the pieces sit in */
.ld-yard::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:
    radial-gradient(circle at 20% 22%, rgba(0,0,0,.32) 0 13.5%, rgba(255,255,255,.32) 14.2% 15.4%, rgba(0,0,0,0) 16%),
    radial-gradient(circle at 68% 22%, rgba(0,0,0,.32) 0 13.5%, rgba(255,255,255,.32) 14.2% 15.4%, rgba(0,0,0,0) 16%),
    radial-gradient(circle at 20% 66%, rgba(0,0,0,.32) 0 13.5%, rgba(255,255,255,.32) 14.2% 15.4%, rgba(0,0,0,0) 16%),
    radial-gradient(circle at 68% 66%, rgba(0,0,0,.32) 0 13.5%, rgba(255,255,255,.32) 14.2% 15.4%, rgba(0,0,0,0) 16%);}
.ld-board.ld-render .ld-yard{width:38.2%;height:38.2%;}
.ld-yard.ld-yard-0{right:0;top:0;} .ld-yard.ld-yard-1{left:0;top:0;}
/* ---- rendered board surface (1536 render: frame 93 px, grid 1350 at 93,93) ---- */
.ld-board.ld-render{
  box-sizing:border-box;
  background-color:#F3EAD3;
  background-image:url(assets/ludo/board-flat.png);
  background-repeat:no-repeat;
  background-position:center center;
  background-size:100% 100%;
  padding:6%;
  border:0;
  box-shadow:0 34px 56px -12px rgba(0,0,0,.82), 0 14px 24px rgba(0,0,0,.55), 0 5px 0 #2A1B0E, 0 7px 0 #1A1007;}
/* the render carries its own wooden frame and its own surface, so the CSS frame
   and the CSS felt are switched off, and the padding box becomes the 15x15 grid
   the children are positioned against. Colour is soaked in with multiply so the
   carved sockets, the tile seams and the ivory floor all stay visible. */
.ld-board.ld-render::after,
.ld-board.ld-render::before{content:none;}
.ld-board.ld-render .ld-cell{background:none;border:0;box-shadow:none;}
.ld-board.ld-render .ld-yard{display:none;}
/* the seat colour is painted as four clipped background layers, each exactly the
   size of its well, so the wash can never spill onto the wooden frame */
.ld-wells{display:none;}
.ld-board.ld-render .ld-wells{display:none;position:absolute;inset:6.055%;z-index:1;pointer-events:none;
  mix-blend-mode:color;opacity:.92;border-radius:10px;overflow:hidden;}
.ld-board.ld-render .ld-yard::before,
.ld-board.ld-render .ld-yard::after{content:none;}
.ld-board.ld-render .ld-cell.ld-hp{background:none;opacity:0;border:0;box-shadow:none;}
.ld-board.ld-render .ld-cell.ld-track.ld-safe{background:none;box-shadow:none;}
.ld-board.ld-render .ld-cell.ld-safe::after{content:none;
  background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 7 61.8 37.6 94.5 38.6 68.8 59.2 78.5 91.4 50 73 21.5 91.4 31.2 59.2 5.5 38.6 38.2 37.6Z' fill='%239B6A2B'/></svg>") center/contain no-repeat;
  filter:drop-shadow(0 1px 0 rgba(255,255,255,.55)) drop-shadow(0 -1px 0 rgba(0,0,0,.18));}
.ld-board.ld-render .ld-cell.ld-block::after{content:none;
  background:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='36' fill='%23FBF3DF' stroke='%23AE4736' stroke-width='9'/><path d='M26 74 74 26' stroke='%23AE4736' stroke-width='9' stroke-linecap='round'/></svg>") center/contain no-repeat;}
.ld-board.ld-render .ld-center{display:none;
  clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);
  background:conic-gradient(from 0deg,#E3A93C 0 25%,#2F6FC0 25% 50%,#C0392B 50% 75%,#3E9E63 75% 100%);
  box-shadow:none;}
.ld-board.ld-render .ld-center::after{content:none;}
.ld-render .ld-center{background:conic-gradient(from 0deg,rgba(38,132,66,.34) 0 25%,rgba(196,158,34,.34) 25% 50%,rgba(36,78,176,.34) 50% 75%,rgba(186,36,36,.34) 75% 100%);box-shadow:inset 0 0 0 1px rgba(90,64,28,.35),inset 0 6px 14px rgba(60,40,10,.28);border-radius:3px;}
.ld-board.ld-render .ld-yard.ld-yard-0{right:.7%;top:.7%;}
.ld-board.ld-render .ld-yard.ld-yard-1{left:.7%;top:.7%;}
.ld-board.ld-render .ld-yard.ld-yard-2{left:.7%;bottom:.7%;}
.ld-board.ld-render .ld-yard.ld-yard-3{right:.7%;bottom:.7%;}
.ld-yard.ld-yard-2{left:0;bottom:0;} .ld-yard.ld-yard-3{right:0;bottom:0;}
.ld-center{position:absolute;left:40%;top:40%;width:20%;height:20%;border-radius:6px;
  background:conic-gradient(from 45deg,#F3C56A 0 25%,#63C08A 0 50%,#5AA9E6 0 75%,#E2685C 0 100%);
  border:1px solid rgba(120,96,60,.4);display:grid;place-items:center;
  box-shadow:inset 0 0 0 3px #FFFDF6,inset 0 0 0 4px rgba(120,96,60,.25),inset 0 2px 10px rgba(0,0,0,.18);}
.ld-center::after{content:"";position:absolute;width:34%;height:34%;border-radius:50%;
  background:radial-gradient(circle at 38% 32%,#FFF3CE,#D9A63F);box-shadow:0 2px 5px rgba(90,60,20,.5);}
.ld-center span{display:none;}

.ld-tok{position:absolute;width:8.6%;height:8.6%;border-radius:0;background:none;border:0;
  transform:none;transition:left .09s linear,top .09s linear,transform .12s ease;
  filter:drop-shadow(0 2px 1px rgba(0,0,0,.35)) drop-shadow(0 6px 6px rgba(0,0,0,.45));z-index:3;}
.ld-tok::after{content:none;}
.ld-tok img{display:block;width:100%;height:100%;object-fit:contain;-webkit-user-drag:none;user-select:none;}
.ld-tok.ld-playable{
  filter:drop-shadow(0 0 6px rgba(255,208,120,.95)) drop-shadow(0 3px 3px rgba(0,0,0,.45));
  animation:ld-pulse 1.15s infinite;z-index:5;}
.ld-tok.ld-playable::before{content:"";position:absolute;left:50%;bottom:-9%;width:120%;height:46%;
  transform:translateX(-50%);border-radius:50%;pointer-events:none;
  background:radial-gradient(ellipse at center,rgba(255,214,130,.75) 0%,rgba(255,214,130,.25) 45%,rgba(255,214,130,0) 72%);}
@keyframes ld-pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.12);}}
.ld-tok.ld-captured{animation:ld-hit .4s ease;}
@keyframes ld-hit{0%{transform:scale(1.3);}60%{transform:scale(.8);}100%{transform:scale(1);}}
.ld-tok.ld-homein{animation:ld-home .5s ease;}
@keyframes ld-home{0%{transform:scale(1);}50%{transform:scale(1.5);}100%{transform:scale(1);}}

.ld-foot{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 18px calc(8px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(3,6,9,0) 0%,rgba(3,6,9,.42) 34%,rgba(3,6,9,.72) 100%);}
.ld-status{font-size:13.5px;font-weight:800;color:#CFE0EA;line-height:1.6;}
.ld-status b{color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.ld-dice{--d:clamp(66px,19.5vw,84px);position:relative;width:var(--d);height:var(--d);flex:0 0 auto;cursor:pointer;border:0;padding:0;background:none;
  -webkit-tap-highlight-color:transparent;}

.ld-dice::before{content:"";position:absolute;left:50%;bottom:-12px;width:calc(var(--d) + 8px);height:20px;transform:translateX(-50%);
  border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.6),rgba(0,0,0,0) 72%);z-index:0;}
.ld-dice{perspective:700px;}
.ld-cube-tilt{position:absolute;inset:0;z-index:2;transform:rotateX(-14deg) rotateY(17deg) rotateZ(-3deg);transform-style:preserve-3d;}
.ld-cube{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .45s cubic-bezier(.2,.8,.3,1);}
.ld-cf{position:absolute;inset:0;border-radius:13px;box-sizing:border-box;
  display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:11px;gap:2px;
  background:linear-gradient(155deg,#FFFDF7 0%,#FAF4E6 48%,#EFE5CC 76%,#E2D6B8 100%);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.95), inset 0 -3px 0 rgba(150,125,80,.20),
    inset 0 0 0 1.5px rgba(112,88,52,.5);backface-visibility:hidden;}
.ld-cf i{width:76%;height:76%;margin:auto;border-radius:50%;opacity:0;
  background:radial-gradient(circle at 36% 28%,#5A6574 0%,#1E2733 52%,#0A0E14 100%);
  box-shadow:inset 0 2px 3px rgba(0,0,0,.85), inset 0 -1px 1px rgba(255,255,255,.22);}
.ld-cf i.on{opacity:1;}
.ld-dieimg{width:100%;height:100%;display:block;object-fit:contain;
  filter:drop-shadow(0 7px 10px rgba(0,0,0,.55));transition:transform .14s}
.ld-dice:active .ld-dieimg{transform:scale(.94)}
.ld-dice.ld-rolling .ld-dieimg{animation:ld-toss .82s cubic-bezier(.3,.7,.4,1);}
.ld-dice.ld-rolling{animation:ld-toss .82s cubic-bezier(.3,.7,.4,1);}
@keyframes ld-tumble{
  0%{transform:rotateX(-14deg) rotateY(17deg) rotateZ(-3deg) translateY(0);}
  22%{transform:rotateX(190deg) rotateY(150deg) rotateZ(55deg) translateY(-22px);}
  46%{transform:rotateX(360deg) rotateY(300deg) rotateZ(-35deg) translateY(-4px);}
  68%{transform:rotateX(540deg) rotateY(470deg) rotateZ(28deg) translateY(-14px);}
  86%{transform:rotateX(660deg) rotateY(640deg) rotateZ(-8deg) translateY(2px);}
  100%{transform:rotateX(706deg) rotateY(737deg) rotateZ(-3deg) translateY(0);}}
.ld-cube-tilt.ld-tumble{animation:ld-tumble .8s cubic-bezier(.32,.68,.42,1);}
@keyframes ld-toss{
  0%{transform:translateY(0) scale(1);}
  22%{transform:translateY(-26px) scale(1.07);}
  46%{transform:translateY(-6px) scale(1.02);}
  62%{transform:translateY(-14px) scale(1.03);}
  80%{transform:translateY(2px) scale(.99);}
  100%{transform:translateY(0) scale(1);}}
.ld-dice:active .ld-cube{transform:scale(.96);}
.ld-dice.ld-six .ld-face{box-shadow:0 10px 20px rgba(0,0,0,.5),0 0 0 2px rgba(243,197,106,.55),0 0 22px rgba(243,197,106,.55),
  inset 0 3px 6px rgba(255,255,255,.95),inset 0 -7px 12px rgba(126,104,70,.28);}
.ld-dice.ld-six::after{content:"6";position:absolute;top:-6px;left:-6px;width:24px;height:24px;border-radius:50%;
  display:grid;place-items:center;font-family:'Tajawal',sans-serif;font-weight:800;font-size:14px;color:#2A1B04;z-index:2;
  background:linear-gradient(180deg,#FFE08F,#E3AE44);box-shadow:0 5px 12px rgba(0,0,0,.5);}
.ld-dice.ld-disabled{opacity:.55;pointer-events:none;}

.ld-ov{position:absolute;inset:0;background:rgba(3,6,10,.74);display:flex;align-items:flex-end;
  justify-content:center;z-index:20;animation:ld-fade .2s ease;}
@keyframes ld-fade{from{opacity:0}to{opacity:1}}
.ld-card{width:100%;max-width:440px;max-height:92%;overflow-y:auto;border-radius:26px 26px 0 0;
  padding:12px 18px calc(20px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#1B2532,#121A24);
  border:1px solid rgba(255,255,255,.08);border-bottom:0;box-shadow:0 -20px 50px rgba(0,0,0,.65);
  animation:ld-up .3s cubic-bezier(.22,1,.36,1);}
@keyframes ld-up{from{transform:translateY(48px);opacity:.4;}to{transform:none;opacity:1;}}
.ld-card::before{content:"";display:block;width:44px;height:4px;border-radius:999px;background:rgba(255,255,255,.18);margin:2px auto 14px;}
.ld-card h2{margin:0 0 6px;font-size:22px;font-weight:800;text-align:center;}
.ld-card p{margin:0 0 10px;font-size:13px;line-height:1.85;color:#B9C8D4;font-weight:600;}
.ld-pts{text-align:center;font-size:16px;font-weight:800;color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);margin:10px 0;}
.ld-btn{display:flex;align-items:center;justify-content:center;width:100%;border:0;border-radius:15px;padding:13px 16px;
  font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));
  color:#2A1B04;box-shadow:0 6px 16px color-mix(in srgb,var(--acc,#F3C56A) 30%,transparent);margin-top:10px;transition:transform .12s ease;}
.ld-btn:active{transform:translateY(1px) scale(.99);box-shadow:none;}
.ld-btn.ld-ghost{background:#1C2632;color:#EEF3F7;box-shadow:none;border:1px solid rgba(255,255,255,.08);}
/* the win screen: burst backdrop, gold YOU WIN, the amount, a timer, exit/continue */
.ld-win{position:absolute;inset:0;z-index:60;display:grid;place-items:center;overflow:hidden;
  background:radial-gradient(ellipse at 50% 42%,#B52711 0%,#82180B 42%,#400D06 100%);animation:ld-fade .22s ease;}
.ld-win::before{content:"";position:absolute;inset:-40%;pointer-events:none;
  background:repeating-conic-gradient(from 0deg at 50% 42%,rgba(255,206,110,.20) 0deg 8deg,rgba(255,206,110,0) 8deg 16deg);
  animation:ld-win-spin 22s linear infinite;}
.ld-win::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(ellipse at 50% 42%,rgba(255,214,120,.20) 0%,rgba(255,214,120,0) 55%);}
@keyframes ld-win-spin{to{transform:rotate(360deg);}}
.ld-win-in{position:relative;z-index:1;width:100%;max-width:420px;padding:18px 20px calc(16px + env(safe-area-inset-bottom));
  display:flex;flex-direction:column;align-items:center;text-align:center;}
.ld-win-time{position:absolute;top:10px;right:18px;font-size:13px;font-weight:900;color:#FFDE9E;letter-spacing:.5px;
  background:rgba(0,0,0,.30);border:1px solid rgba(255,214,130,.42);border-radius:999px;padding:4px 11px;}
.ld-win-title{font-size:clamp(30px,10vw,46px);font-weight:900;letter-spacing:2px;line-height:1.05;
  font-family:"Arial Black","Segoe UI Black",Impact,system-ui,sans-serif;text-transform:uppercase;
  background:linear-gradient(180deg,#FFF6CE 0%,#FFD64F 36%,#F0A21C 64%,#FFE58A 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #6E3300;
  filter:drop-shadow(0 4px 0 #7A3A05) drop-shadow(0 9px 14px rgba(0,0,0,.55));}
.ld-win-lose .ld-win-title{background:linear-gradient(180deg,#F2F5F8 0%,#C6D2DC 40%,#8B9BA8 70%,#DCE4EA 100%);
  -webkit-text-stroke:2px #2B3640;filter:drop-shadow(0 4px 0 #2B3640) drop-shadow(0 9px 14px rgba(0,0,0,.5));}
.ld-win-ava{width:72px;height:72px;border-radius:50%;overflow:hidden;margin:12px 0 0;
  border:3px solid #FFD24A;box-shadow:0 0 0 4px rgba(0,0,0,.30),0 6px 16px rgba(0,0,0,.5);background:#2A1B04;}
.ld-win-ava > *{width:100%;height:100%;display:block;}
.ld-win-lbl{margin-top:12px;font-size:12px;font-weight:800;color:#FFC98A;letter-spacing:1.5px;}
.ld-win-amt{margin-top:2px;font-size:clamp(36px,12.5vw,56px);font-weight:900;line-height:1.08;
  font-family:"Arial Black","Segoe UI Black",Impact,system-ui,sans-serif;
  background:linear-gradient(180deg,#FFF8D6 0%,#FFD64F 34%,#F5A81B 66%,#FFEC9C 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-stroke:2px #6E3300;
  filter:drop-shadow(0 5px 0 #7A3A05) drop-shadow(0 10px 16px rgba(0,0,0,.5));}
.ld-win-lose .ld-win-amt{background:linear-gradient(180deg,#F2F5F8 0%,#C6D2DC 40%,#8B9BA8 70%,#DCE4EA 100%);
  -webkit-text-stroke:2px #2B3640;filter:drop-shadow(0 5px 0 #2B3640) drop-shadow(0 10px 16px rgba(0,0,0,.5));}
.ld-win-sub{margin-top:10px;font-size:12.5px;font-weight:700;color:#FFD9B0;line-height:1.75;}
.ld-win-rule{width:78%;height:1px;margin:16px 0 0;background:linear-gradient(90deg,rgba(255,214,130,0),rgba(255,214,130,.65),rgba(255,214,130,0));}
.ld-win-btns{display:flex;gap:10px;width:100%;margin-top:14px;}
.ld-win-btns .ld-btn{margin-top:0;}
.ld-win-btns .ld-btn.ld-ghost{background:rgba(0,0,0,.34);border:1px solid rgba(255,214,130,.45);color:#FFE3B8;}
.ld-list{margin:8px 0;padding-inline-start:20px;font-size:13px;line-height:2;color:#C6D5E0;font-weight:600;}
.ld-list li::marker{color:#F3C56A;}




.ld-hud .cafe-emo{position:static !important;margin-inline-start:6px}
@media (min-aspect-ratio:4/3){
  .cafe-emo-btn{width:34px;height:34px;font-size:17px}
}
.ld-me{display:flex;align-items:center;gap:8px;justify-content:center;width:100%}
.ld-me-ava{width:52px;height:52px;border-radius:50%;overflow:hidden;border:2px solid #F3C56A;display:grid;place-items:center;
  background:#1b0620;font-size:20px;box-shadow:0 0 12px rgba(243,197,106,.45)}
.ld-me-ava img{width:100%;height:100%;object-fit:cover}
.ld-me-txt{display:flex;flex-direction:column;align-items:flex-start;min-width:0}
.ld-me-txt b{font:800 13.5px 'Tajawal','Cairo',system-ui,sans-serif;color:#3A2405;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:120px}
.ld-me-coins{font:800 12px 'Tajawal','Cairo',system-ui,sans-serif;color:#8A5A12}
.ld-roll{width:100%;max-width:160px;padding:9px 0;border-radius:12px;border:0;cursor:pointer;
  font:900 14px 'Tajawal','Cairo',system-ui,sans-serif;color:#231703;
  background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);
  box-shadow:0 6px 14px rgba(0,0,0,.45),inset 0 1px 0 #FFF6D8}
.ld-roll:active{transform:scale(.97)}
@media (min-aspect-ratio:4/3){
  /* wide layout: square board takes the full height on one side, seats stay on top
     and the status + dice move to a side column instead of eating board height */
  .ld-game{display:grid;grid-template-columns:210px minmax(0,1fr) 210px;grid-template-rows:auto minmax(0,1fr);
           grid-template-areas:"hud hud hud" "side board foot";height:100%;padding:0;gap:0;}
  /* a second panel on the far side: the board sits dead centre and neither half is empty */
  .ld-side{grid-area:side;min-height:0;display:flex;flex-direction:column;gap:10px;margin:46px 0 6px 6px;padding:14px 10px 12px;border-radius:18px;
    background:linear-gradient(168deg,#FFF4D6,#F0DDB0 62%,#E2C687) !important;border:3px solid #B8862B;
    box-shadow:inset 0 0 0 1px rgba(255,235,190,.35),0 14px 30px rgba(0,0,0,.6),0 0 26px rgba(243,197,106,.28);}
  .ld-side-t{font:800 13px 'Tajawal','Cairo',system-ui,sans-serif;color:#7A4E12;text-align:center;letter-spacing:.2px}
  .ld-side .ld-seatbar{flex-direction:column;align-items:stretch;gap:8px;justify-content:flex-start}
  .ld-side .ld-pill{justify-content:center;padding:9px 10px;font-size:12.5px;background:rgba(255,255,255,.6) !important;
    border:1px solid rgba(150,110,40,.45) !important;color:#3A2405 !important;}
  .ld-side .ld-pill.ld-active{background:linear-gradient(180deg,#FFE9A8,#F3C56A) !important;border-color:#B8862B !important;}
  .ld-boardwrap{position:relative;}
  /* the die is small and lives in the side card, not on the board */
  .ld-dice{--d:104px;position:static;width:104px;height:104px;margin:2px auto 0;transform:none;z-index:6;}
  .ld-dice::before{display:none;}
  .ld-hud{grid-area:hud;padding:2px 10px 0;gap:6px;}
  .ld-hud .ld-chip{padding:4px 9px;font-size:11px;}
  .ld-hud .ld-chip .ld-chip-v{font-size:12px;}
  .ld-hud .ld-pill{padding:4px 8px;font-size:10.5px;}
  .ld-boardwrap{grid-area:board;min-height:0;padding:0 4px 4px;display:flex;align-items:center;justify-content:center;}
  .ld-board{width:auto;height:min(100%,600px);max-height:min(100%,600px);max-width:100%;aspect-ratio:1/1;border-radius:14px;}
  .ld-game{background:url(assets/style1/ludo/ludo-scene.png) center center / cover no-repeat !important;}
  .ld-hud .ld-chip{background:rgba(18,10,6,.78) !important;color:#FFE9C0 !important;border:1px solid rgba(243,197,106,.5) !important;}
  .ld-foot{grid-area:foot;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:14px;
           margin:0 6px 6px 0;padding:16px 8px 12px;border-radius:18px;
           background:linear-gradient(168deg,#FFF4D6,#F0DDB0 62%,#E2C687) !important;
           border:3px solid #B8862B;
           box-shadow:inset 0 0 0 1px rgba(255,235,190,.35),0 14px 30px rgba(0,0,0,.6),0 0 26px rgba(243,197,106,.28);}
  .ld-boardwrap{padding:0 2px 2px;}
  /* the café host's floating figure was landing on top of the roll button */
  .ld-game .pp-wrap{display:none !important;}
  .ld-status{font-size:13.5px;line-height:1.6;text-align:center;max-width:190px;color:#3A2405;font-weight:800;}
}`;

/* the rendered board surface. Flip to false to fall back to the CSS board. */
var RENDER_BOARD = true;
/* the café board's order: green top-left, yellow top-right, red bottom-left, blue bottom-right */
var COLORS = ['#B21A22', '#166E3A', '#F0B214', '#B05B33'];
var PAWNS = ['red', 'green', 'yellow', 'terracotta'];
/* the four home slots in each well, as % of the 15x15 grid box (from the board map) */
/* the four painted sockets of each well, in % of the 15x15 grid box, measured on the
   new 1500px board the owner sent */
var YARD_PCT = [
  [[20.7,20.7],[32.4,20.7],[20.7,32.4],[32.4,32.4]],
  [[67.6,20.7],[79.3,20.7],[67.6,32.4],[79.3,32.4]],
  [[67.6,67.6],[79.3,67.6],[67.6,79.3],[79.3,79.3]],
  [[20.7,67.6],[32.4,67.6],[20.7,79.3],[32.4,79.3]]
];

function pawnSvg(col, id){
  var light = shade(col, .42), dark = shade(col, -.38), mid = col;
  return '<svg viewBox="0 0 24 34" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet">' +
    '<defs>' +
      '<radialGradient id="ph' + id + '" cx="38%" cy="30%" r="70%">' +
        '<stop offset="0%" stop-color="' + light + '"/><stop offset="55%" stop-color="' + mid + '"/><stop offset="100%" stop-color="' + dark + '"/>' +
      '</radialGradient>' +
      '<linearGradient id="pb' + id + '" x1="0" y1="0" x2="1" y2="0">' +
        '<stop offset="0%" stop-color="' + dark + '"/><stop offset="35%" stop-color="' + mid + '"/>' +
        '<stop offset="70%" stop-color="' + light + '"/><stop offset="100%" stop-color="' + dark + '"/>' +
      '</linearGradient>' +
    '</defs>' +
    '<ellipse cx="12" cy="31.4" rx="7.2" ry="2.2" fill="rgba(40,24,8,.35)"/>' +
    '<ellipse cx="12" cy="29.6" rx="7.6" ry="3.1" fill="url(#pb' + id + ')"/>' +
    '<path d="M8.4 26.6 C8.9 20.5 9.6 16.8 10.6 14.2 L13.4 14.2 C14.4 16.8 15.1 20.5 15.6 26.6 Z" fill="url(#pb' + id + ')"/>' +
    '<ellipse cx="12" cy="14.6" rx="4.6" ry="1.9" fill="' + light + '"/>' +
    '<ellipse cx="12" cy="14.2" rx="4.2" ry="1.5" fill="' + mid + '"/>' +
    '<circle cx="12" cy="8.4" r="4.5" fill="url(#ph' + id + ')"/>' +
    '<ellipse cx="10.4" cy="6.6" rx="1.5" ry="1.1" fill="rgba(255,255,255,.55)"/>' +
  '</svg>';
}
var NAMES = ['أنت', 'عم صابر', 'سلمى', 'كريم'];

function injectStyles(){
  if (document.getElementById('ld-styles')) return;
  var s = document.createElement('style');
  s.id = 'ld-styles';
  s.textContent = CSS;
  document.head.appendChild(s);
}
function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

var ENTRY = 0, SPEED = 1.35, BASE_SPEED = 1.35, MODE = 'normal';
var TURN_SECS = 20, turnClock = null, turnLeft = 0;
/* ?dbg=1 leaves a step-by-step trace of the paid start in window.__log */
var DBG = (typeof location !== 'undefined') && /[?&]dbg=1/.test(location.search);
function dbg(){ if (!DBG) return; try { (window.__log = window.__log || []).push(Array.prototype.slice.call(arguments).join(' ')); } catch(e){} }
function practiceMode(){ return !!(window.CafeGames && CafeGames.practice && CafeGames.practice.on()); }

var ENTRY_FEE = 0;
var BONUS = { medium: 25, hard: 50 };   // on top of the entry fee coming back
var WIN_BONUS = 75;   // entry fee back + medium bonus
try { if (typeof location !== 'undefined' && /[?&]fast=1/.test(location.search)) SPEED = 0.05; } catch (e) {}

var S = {
  root: null, ctx: null, g: null, homeEl: null, gameEl: null, els: {},
  busy: false, sel: null, moves: [], timers: [], difficulty: 'medium', overlay: null, awarded: false,
  rounds: 1, series: [0, 0]
};

function schedule(fn, ms){
  var id = setTimeout(fn, Math.max(0, ms * SPEED));
  S.timers.push(id);
  return id;
}
function clearTimers(){ for (var i=0;i<S.timers.length;i++) clearTimeout(S.timers[i]); S.timers = []; }

/* ---------------- sound ---------------- */
var Sound = (function(){
  var ctx = null, on = true;
  function ensure(){
    if (!on) return null;
    try {
      if (!ctx){ var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(f, dur, gain, type, to){
    if (window.CafeAudio && window.CafeAudio.tone){ window.CafeAudio.tone(f, dur, gain, type, to); return; }
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(40,to), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur + .02);
  }
  return {
    setOn: function(v){ on = !!v; },
    unlock: function(){ ensure(); },
    roll: function(){ tone(320, .07, .1, 'square', 180); setTimeout(function(){ tone(240, .06, .08, 'square', 160); }, 70); },
    step: function(){ tone(660, .04, .05, 'triangle'); },
    hit:  function(){ tone(150, .18, .16, 'sawtooth', 70); },
    home: function(){ [660, 880].forEach(function(f,i){ setTimeout(function(){ tone(f, .14, .12, 'triangle'); }, i*90); }); },
    win:  function(){ [523,659,784,1047].forEach(function(f,i){ setTimeout(function(){ tone(f, .18, .13, 'triangle'); }, i*110); }); },
    lose: function(){ [392,330,262].forEach(function(f,i){ setTimeout(function(){ tone(f, .2, .12, 'triangle'); }, i*130); }); }
  };
})();

/* the recorded sounds, through the one audio engine (respects the mute switch) */
if (window.CafeAudio){
  Sound.roll = function(){ window.CafeAudio.sfx('dice'); };
  Sound.step = function(){ window.CafeAudio.sfx('step'); };
  Sound.hit = function(){ window.CafeAudio.sfx('hit'); };
  Sound.home = function(){ window.CafeAudio.sfx('home'); };
  Sound.win = function(){ window.CafeAudio.sfx('win'); };
  Sound.lose = function(){ window.CafeAudio.sfx('lose'); };
}

/* ---------------- board ---------------- */
var CELL = 88 / 1500 * 100;   /* the owner's flat board: 88px cells inside a 1500px square */
var GRID_ORIGIN = 90 / 1500 * 100;

function cellStyle(node, row, col, pad){
  node.style.left = (GRID_ORIGIN + col * CELL + (pad || 0)) + '%';
  node.style.top = (GRID_ORIGIN + row * CELL + (pad || 0)) + '%';
}

function buildBoard(){
  var b = el('div','ld-board' + (RENDER_BOARD ? ' ld-render' : '')), i, p, y, c;
  S.els.board = b;
  for (p=0;p<4;p++){
    y = el('div','ld-yard ld-yard-' + p);
    y.style.background = 'linear-gradient(165deg,' + hexA(COLORS[p], .95) + ',' + shade(COLORS[p], -.18) + ')';
    b.appendChild(y);
  }
  /* four washes, one per well, clipped to exactly the well rectangle */
  var wells = el('div','ld-wells');
  wells.style.background =
    'linear-gradient(' + COLORS[0] + ',' + COLORS[0] + ') right top/40% 40% no-repeat,' +
    'linear-gradient(' + COLORS[1] + ',' + COLORS[1] + ') left top/40% 40% no-repeat,' +
    'linear-gradient(' + COLORS[2] + ',' + COLORS[2] + ') left bottom/40% 40% no-repeat,' +
    'linear-gradient(' + COLORS[3] + ',' + COLORS[3] + ') right bottom/40% 40% no-repeat';
  b.appendChild(wells);
  var track = global.LudoEngine.TRACK, HOME_COL = global.LudoEngine.HOME_COL, SAFE = global.LudoEngine.SAFE;
  /* the circled square in front of each player's home entrance: also a protected square */
  var BLOCK = global.LudoEngine.CIRCLED || global.LudoEngine.START.map(function(st){ return (st + 50) % 52; });
  for (i=0;i<track.length;i++){
    c = el('div','ld-cell ld-track' + (SAFE.indexOf(i) >= 0 ? ' ld-safe' : '') + (BLOCK.indexOf(i) >= 0 ? ' ld-block' : ''));
    cellStyle(c, track[i][0], track[i][1]);
    b.appendChild(c);
  }
  for (p=0;p<4;p++){
    for (i=0;i<HOME_COL[p].length;i++){
      c = el('div','ld-cell ld-track ld-hp');
      c.style.background = 'linear-gradient(180deg,' + hexA(COLORS[p], .92) + ',' + shade(COLORS[p], -.12) + ')';
      c.style.borderColor = shade(COLORS[p], -.3);
      cellStyle(c, HOME_COL[p][i][0], HOME_COL[p][i][1]);
      b.appendChild(c);
    }
  }
  var center = el('div','ld-center');
  center.appendChild(el('span', null, 'HOME'));
  b.appendChild(center);
  S.els.toks = [[],[],[],[]];
  for (p=0;p<4;p++){
    for (i=0;i<4;i++){
      var t = el('div','ld-tok');
      t.innerHTML = '<img src="assets/ludo/' + PAWNS[p] + '.webp" alt="">';
      t.setAttribute('data-p', p);
      t.setAttribute('data-t', i);
      (function(pp, tt){ t.addEventListener('click', function(){ onTokenTap(pp, tt); }); })(p, i);
      b.appendChild(t);
      S.els.toks[p][i] = t;
    }
  }
  return b;
}

function hexA(hex, a){
  var h = hex.replace('#','');
  var r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), bl = parseInt(h.slice(4,6),16);
  return 'rgba(' + r + ',' + g + ',' + bl + ',' + a + ')';
}
function shade(hex, amt){
  var h = hex.replace('#','');
  var r = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(0,2),16) * (1 + amt))));
  var g = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(2,4),16) * (1 + amt))));
  var b = Math.max(0, Math.min(255, Math.round(parseInt(h.slice(4,6),16) * (1 + amt))));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}

function placeTokens(){
  var g = S.g, p, t, pos, coord, node, occ = {}, key, n, pad;
  for (p=0;p<4;p++){
    for (t=0;t<4;t++){
      pos = g.tokens[p][t];
      node = S.els.toks[p][t];
      if (pos < 0){
        node.style.left = (YARD_PCT[p][t][0] - 4.3) + '%';
        node.style.top  = (YARD_PCT[p][t][1] - 8.24) + '%';
        node.style.zIndex = 3;
        node.style.display = 'block';
        continue;
      }
      coord = (pos === global.LudoEngine.FINISH) ? [6 + Math.floor(t/2), 6 + (t % 2)] : g.coordOf(p, pos);
      key = coord[0] + ':' + coord[1];
      n = occ[key] || 0;
      occ[key] = n + 1;
      pad = n * 1.1;
      node.style.left = (coord[1] * CELL + CELL/2 - 4.3 + pad) + '%';
      node.style.top = (coord[0] * CELL + CELL/2 - 8.24 + pad) + '%';
      node.style.zIndex = 3 + n;
      node.style.display = 'block';
    }
  }
}

var DIE_PIPS = {1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8]};
/* a real die: six faces on a cube, thrown and settled on the value the game rolled */
var FACE_TF = {
  1:'translateZ(calc(var(--d) / 2))',
  6:'rotateY(180deg) translateZ(calc(var(--d) / 2))',
  3:'rotateY(90deg) translateZ(calc(var(--d) / 2))',
  4:'rotateY(-90deg) translateZ(calc(var(--d) / 2))',
  2:'rotateX(90deg) translateZ(calc(var(--d) / 2))',
  5:'rotateX(-90deg) translateZ(calc(var(--d) / 2))'
};
var FACE_SHOW = { 1:[0,0], 2:[-90,0], 3:[0,-90], 4:[0,90], 5:[90,0], 6:[0,-180] };
function buildDie(node){
  /* a real die: six ivory faces on a cube, each face carrying its own pips, so the
     face that lands is the number that was rolled */
  node.innerHTML = '';
  var tilt = document.createElement('div'); tilt.className = 'ld-cube-tilt';
  var cube = document.createElement('div'); cube.className = 'ld-cube';
  var n, k, f, i;
  for (n = 1; n <= 6; n++){
    f = document.createElement('div'); f.className = 'ld-cf';
    f.style.transform = FACE_TF[n];
    var on = DIE_PIPS[n] || [];
    for (k = 0; k < 9; k++){
      i = document.createElement('i');
      if (on.indexOf(k) >= 0) i.className = 'on';
      f.appendChild(i);
    }
    cube.appendChild(f);
  }
  tilt.appendChild(cube);
  node.appendChild(tilt);
  node._img = null;
  node._face = null;
  node._tilt = tilt;
  node._cube = cube;
  node._spins = 0;
  setPips(node, 1);
}
/* the flat die: the pips of the rolled number are switched on */
function setPips(node, n){
  if (!node) return;
  if (node._cube){
    var sh = FACE_SHOW[n] || [0,0];
    node._cube.style.transform = 'rotateX(' + sh[0] + 'deg) rotateY(' + sh[1] + 'deg)';
    return;
  }
  if (node._img){ node._img.src = 'assets/ludo/die-' + n + '.png'; return; }
  var face = node._face; if (!face) return;
  var on = DIE_PIPS[n] || [], dots = face.children, i;
  for (i=0;i<dots.length;i++) dots[i].className = (on.indexOf(i) >= 0 ? 'on' : '');
}
function renderDice(n){
  var node = S.els.dice; if (!node || (!node._face && !node._img)) return;
  node.classList.toggle('ld-six', n === 6);
  setPips(node, n);
}
/* the roll: the pips flick through the numbers, then settle on the rolled one */
function spinCube(node, value, ms){
  if (!node) return;
  if (node._cube && node._tilt){
    /* the die tumbles in the air, then settles on the rolled face */
    if (node._spinTimer){ clearTimeout(node._spinTimer); node._spinTimer = null; }
    node._tilt.classList.remove('ld-tumble');
    void node._tilt.offsetWidth;
    node._tilt.classList.add('ld-tumble');
    node._spinTimer = setTimeout(function(){
      node._tilt.classList.remove('ld-tumble');
      setPips(node, value);
      node._spinTimer = null;
    }, Math.max(200, Math.min(ms || 800, 800)));
    return;
  }
  if (!node._face && !node._img) return;
  if (node._spinTimer){ clearInterval(node._spinTimer); node._spinTimer = null; }
  var t0 = Date.now();
  node._spinTimer = setInterval(function(){
    if (Date.now() - t0 >= ms){ clearInterval(node._spinTimer); node._spinTimer = null; setPips(node, value); return; }
    setPips(node, 1 + Math.floor(Math.random() * 6));
  }, 70);
}
function renderPills(){
  saveBoard();
  var bar = S.els.seatbar, p, i, home, pill, dot;
  bar.innerHTML = '';
  for (p=0;p<4;p++){
    pill = el('div','ld-pill' + (S.g.turn === p ? ' ld-active' : ''));
    dot = el('span','ld-dot');
    dot.style.background = COLORS[p];
    pill.appendChild(dot);
    if (p === 0 && window.CafeGames && CafeGames.avatarNode){
      try { var av = CafeGames.avatarNode(null,'ava-node'); av.classList.add('ld-ava'); pill.appendChild(av); } catch(e){}
    }
    home = S.g.homeCount(p);
    pill.appendChild(el('span', null, NAMES[p] + ' ' + home + '/4'));
    bar.appendChild(pill);
  }
}

function renderStatus(txt){
  if (practiceMode() && txt) txt = '<span style="color:#8FE7B0">تدريب · </span>' + txt;
  S.els.status.innerHTML = txt;
}

/* ---------------- lobby ---------------- */
var ART_LUDO = '<svg width="300" height="170" viewBox="0 0 300 170">'
  + '<rect x="30" y="6" width="240" height="158" rx="20" fill="#1A2432" stroke="rgba(255,255,255,.08)"/>'
  + '<rect x="118" y="6" width="64" height="158" fill="#2B3949"/>'
  + '<rect x="30" y="53" width="240" height="64" fill="#2B3949"/>'
  + '<rect x="42" y="18" width="64" height="24" rx="6" fill="rgba(243,197,106,.35)"/>'
  + '<rect x="194" y="18" width="64" height="24" rx="6" fill="rgba(226,104,92,.35)"/>'
  + '<rect x="42" y="128" width="64" height="24" rx="6" fill="rgba(99,192,138,.35)"/>'
  + '<rect x="194" y="128" width="64" height="24" rx="6" fill="rgba(90,169,230,.35)"/>'
  + '<rect x="132" y="18" width="36" height="118" rx="6" fill="rgba(226,104,92,.30)"/>'
  + '<rect x="54" y="70" width="192" height="30" rx="6" fill="rgba(255,255,255,.06)"/>'
  + '<rect x="132" y="70" width="36" height="30" fill="rgba(243,197,106,.45)"/>'
  + '<circle cx="66" cy="30" r="7" fill="#F3C56A"/><circle cx="86" cy="30" r="7" fill="#F3C56A"/>'
  + '<circle cx="214" cy="30" r="7" fill="#E2685C"/><circle cx="234" cy="30" r="7" fill="#E2685C"/>'
  + '<circle cx="66" cy="140" r="7" fill="#63C08A"/><circle cx="214" cy="140" r="7" fill="#5AA9E6"/>'
  + '<circle cx="150" cy="85" r="8" fill="#F3C56A" stroke="#2A1B04" stroke-width="1.5"/>'
  + '<circle cx="196" cy="85" r="8" fill="#E2685C" stroke="#2A1B04" stroke-width="1.5"/>'
  + '<g transform="translate(232,96) rotate(-12)"><rect width="40" height="40" rx="10" fill="#FCFBF6" stroke="#E4DDCB" stroke-width="2"/>'
  + '<circle cx="13" cy="13" r="3.4" fill="#1B2230"/><circle cx="27" cy="13" r="3.4" fill="#1B2230"/>'
  + '<circle cx="20" cy="20" r="3.4" fill="#1B2230"/><circle cx="13" cy="27" r="3.4" fill="#1B2230"/>'
  + '<circle cx="27" cy="27" r="3.4" fill="#1B2230"/></g>'
  + '</svg>';

function renderLobby(){
  var h = S.homeEl;
  h.innerHTML = '';
  var bonus = BONUS[S.difficulty] || 15;
  var cv = window.CafeGames.cover({
    photo: 'ludo',
    title: 'لودو',
    tagline: '4 لاعبين (أقصى عدد للودو) · 4 حجارة · أول واحد يوصّل كل حجارته',
    modes: [
      canResumeBoard() ? { label: 'كمّل الجولة اللي فاتت', icon: ICO_LUDO, sub: 'نفس الحجارة ونفس الدور زي ما سيبتها',
        onClick: function(){ resumeBoard(); } } : null,
      { label: 'العب لودو', primary: true, icon: ICO_LUDO,
        sub: 'أنت و3 كمبيوتر · كوينز الدخول تختارها قبل الماتش' + (S.rounds > 1 ? (' · أحسن من ' + S.rounds) : ''),
        onClick: function(){ startGame(); } }
    ].filter(Boolean),
    difficulty: {
      value: S.difficulty,
      options: [{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
      onChange: function(v){ S.difficulty = v; renderLobby(); }
    },
    optionsRow: {
      label: window.CafeGames.t('opts.rowLabel'),
      summary: function(){
        var o = window.CafeGames.gopts('ludo');
        var tb = {green:'أخضر',blue:'ذهبي',red:'أحمر',night:'كريمي'}[o.table] || 'أخضر';
        return (o.difficulty === 'hard' ? 'صعب' : 'متوسط') + ' · ' + (Number(o.rounds) > 1 ? ('أحسن من ' + o.rounds) : 'جولة واحدة') + ' · طاولة ' + tb;
      },
      onClick: function(){
        window.CafeGames.showGameOptions({
          game: 'ludo', title: window.CafeGames.t('opts.titleLudo'),
          difficulties: [{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
          onDifficulty: function(v){ S.difficulty = v; },
          choices: { field:'rounds', label:'عدد الجولات',
            options: [{value:1,label:window.CafeGames.fmtNum(1)},{value:3,label:window.CafeGames.fmtNum(3)},{value:5,label:window.CafeGames.fmtNum(5)}],
            onChange: function(v){ S.rounds = Number(v) || 1; } },
          canResume: canResume, onResume: resumeMatch,
          onClose: renderLobby
        });
      }
    },
    foot: '6 تطلّع الحجر من البيت · الرقم بالظبط لدخول البيت · الأكل يرجّع حجر الخصم',
    onRules: showRules
  });
  h.appendChild(cv);
}

var ICO_LUDO = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9h6M15 3v6M9 21v-6M21 15h-6"/><circle cx="7.5" cy="7.5" r="1.4" fill="currentColor" stroke="none"/><circle cx="16.5" cy="16.5" r="1.4" fill="currentColor" stroke="none"/></svg>';

/* ---------------- game ---------------- */
function startGame(free){
  dbg('startGame enter free=' + free + ' paidIn=' + S.paidIn + ' stake=' + S.stake + ' practice=' + practiceMode());
  clearTimers();
  closeOverlay();
  if (practiceMode()) free = true;
  if (!free && !S.paidIn && window.CafeGames && CafeGames.pickStake){
    dbg('-> pickStake');
    return CafeGames.pickStake('ludo', S.difficulty, function(stake){
      dbg('pickStake cb stake=' + stake);
      S.stake = stake; S.paidIn = true; startGame(true);
    });
  }
  dbg('past pickStake free=' + free);
  if (!free){
    var fee = S.stake || 0;
    S.paidIn = false;
    if (fee && !(window.CafeGames && CafeGames.chargeEntry && CafeGames.chargeEntry(fee))){ showNoCoins(fee); return; }
    S.series = [0, 0];
    clearSaved();
  }
  S.awarded = false;
  WIN_BONUS = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
  dbg('WIN_BONUS=' + WIN_BONUS);
  S.g = new global.LudoEngine.Ludo({ players:4, difficulty:S.difficulty });
  S.busy = false; S.sel = null; S.moves = [];
  S.homeEl.style.display = 'none';
  S.gameEl.style.display = '';
  Sound.unlock();
  dbg('engine made tokens=' + JSON.stringify(S.g.tokens[0]));
  mountOpponent();
  dbg('after mountOpponent');
  renderPills();
  dbg('after renderPills');
  renderDice(1);
  placeTokens();
  dbg('after placeTokens board=' + !!S.els.board + ' gameDisplay=' + (S.gameEl && S.gameEl.style.display));
  renderStatus('دورك — ارمي الزهر');
  updateDiceEnabled(true);
  try { requestAnimationFrame(function(){
    var b = document.querySelector('.ld-board'); var r = b ? b.getBoundingClientRect() : null;
    dbg('raf board=' + (r ? [Math.round(r.width), Math.round(r.height), Math.round(r.x), Math.round(r.y)].join(',') : 'none'));
  }); } catch(e){}
  turnStart();
}

function updateDiceEnabled(on){
  if (on) S.els.dice.classList.remove('ld-disabled');
  else S.els.dice.classList.add('ld-disabled');
}

function paintClock(){
  if (!S.els.clock) return;
  S.els.clock.textContent = turnLeft + ' ث';
  S.els.clock.style.color = turnLeft <= 5 ? '#FF8A7A' : '#FFE9A8';
  S.els.clock.style.borderColor = turnLeft <= 5 ? 'rgba(255,138,122,.75)' : 'rgba(243,197,106,.55)';
}
function stopTurnClock(){
  if (turnClock){ clearInterval(turnClock); turnClock = null; }
  if (S.els.clock) S.els.clock.style.display = 'none';
}
/* the clock only runs on your own turn: when it hits zero the table plays for you -
   the die if you have not rolled, the first legal stone if you have */
function startTurnClock(){
  stopTurnClock();
  if (MODE !== 'timed' || !S.g || S.g.turn !== 0 || S.g.winner >= 0) return;
  turnLeft = TURN_SECS;
  if (S.els.clock) S.els.clock.style.display = '';
  paintClock();
  turnClock = setInterval(function(){
    if (!S.g || S.g.turn !== 0 || S.g.winner >= 0){ stopTurnClock(); return; }
    turnLeft--;
    paintClock();
    if (turnLeft > 0) return;
    stopTurnClock();
    if (S.moves && S.moves.length){
      var mv = S.moves[0];
      clearHighlights(); S.moves = [];
      renderStatus('خلص الوقت — اتحركت أول حجر');
      playMove(mv);
    } else if (!S.busy){
      renderStatus('خلص الوقت — الزهر بيرمي لوحده');
      humanRoll();
    }
  }, 1000);
}

function turnStart(){
  var g = S.g;
  if (g.winner >= 0) return showWin();
  stopTurnClock();
  renderPills();
  if (g.turn === 0){
    S.busy = false;
    updateDiceEnabled(true);
    renderStatus('دورك — ارمي الزهر');
    startTurnClock();
    /* the bubble is the opponent's voice; the status line already says it is your turn */
  } else {
    S.busy = true;
    updateDiceEnabled(false);
    renderStatus('دور <b>' + NAMES[g.turn] + '</b>...');
    schedule(aiTurn, 620);
  }
}

function rollAnimation(cb){
  var d = S.els.dice, fast = SPEED < 1;
  var value = 1 + Math.floor(Math.random() * 6);
  d.classList.remove('ld-rolling');
  void d.offsetWidth;
  d.classList.add('ld-rolling');
  Sound.roll();
  spinCube(d, value, fast ? 140 : 820);
  setTimeout(function(){
    d.classList.remove('ld-rolling');
    renderDice(value);
    cb(value);
  }, fast ? 150 : 840);
}

function humanRoll(){
  var g = S.g;
  if (!g || S.busy || g.turn !== 0 || g.winner >= 0) return;
  S.busy = true;
  updateDiceEnabled(false);
  rollAnimation(function(value){
    g.dice = value;
    renderDice(value);
    afterRoll();
  });
}

function afterRoll(){
  var g = S.g, moves;
  if (g.dice === 6) g.sixStreak++; else g.sixStreak = 0;
  if (g.sixStreak >= 3){
    g.sixStreak = 0;
    renderStatus('3 ستات ورا بعض — الدور بيروح للي بعده');
    g.turn = (g.turn + 1) % 4;
    S.busy = true;
    schedule(turnStart, 900);
    return;
  }
  moves = g.legalMoves(g.turn, g.dice);
  if (!moves.length){
    var extra = (g.dice === 6);
    renderStatus(extra ? 'الزهر 6 بس مفيش حركة — ارمي تاني' : 'مفيش حركة بالزهر ده');
    if (!extra){ g.turn = (g.turn + 1) % 4; S.busy = true; schedule(turnStart, 800); }
    else { S.busy = false; updateDiceEnabled(g.turn === 0); if (g.turn !== 0) schedule(aiTurn, 700); }
    return;
  }
  if (g.turn === 0){
    S.moves = moves;
    if (moves.length === 1){ schedule(function(){ playMove(moves[0]); }, 260); return; }
    highlightMoves(moves);
    renderStatus('اختار الحجر اللي تحرّكه');
    S.busy = false;
    startTurnClock();
  } else {
    var mv = g.aiMove(g.turn, g.dice);
    /* a beat that changes with the choice in front of them, not a fixed tick */
    var think = 380 + Math.min(moves.length, 4) * 110 + Math.random() * 320;
    schedule(function(){ playMove(mv); }, think);
  }
}

function highlightMoves(moves){
  var i, node;
  clearHighlights();
  for (i=0;i<moves.length;i++){
    node = S.els.toks[S.g.turn][moves[i].token];
    if (node) node.classList.add('ld-playable');
  }
}
function clearHighlights(){
  var all = S.els.board.querySelectorAll('.ld-tok.ld-playable'), i;
  for (i=0;i<all.length;i++) all[i].classList.remove('ld-playable');
}

function onTokenTap(p, t){
  var g = S.g, i, mv = null;
  dbg('tap p=' + p + ' t=' + t + ' busy=' + S.busy + ' turn=' + (g && g.turn) + ' moves=' + S.moves.length + ' winner=' + (g && g.winner));
  if (!g || S.busy || g.turn !== 0 || p !== 0) { dbg('tap ignored'); return; }
  for (i=0;i<S.moves.length;i++) if (S.moves[i].token === t) mv = S.moves[i];
  if (!mv) { dbg('tap no matching move'); return; }
  dbg('tap -> playMove token=' + t);
  clearHighlights();
  S.moves = [];
  playMove(mv);
}

function pickLine(arr){ return arr[Math.floor(Math.random() * arr.length)]; }

/* The opponent's face in the corner. Without this the presenter lines above had
   nowhere to appear, which is why لودو felt silent. */
function mountOpponent(){
  try {
    var P = window.CafeGames && window.CafeGames.presenter;
    if (!P || !P.mount || !S.gameEl) return;
    if (P.el && P.el.parentNode === S.gameEl) return;
    P.mount(S.gameEl, { bottom: 150 });
  } catch(e){}
}

function playMove(move){
  var g = S.g, p = g.turn, t = move.token, steps, i;
  stopTurnClock();
  clearHighlights();
  S.busy = true;
  S.moves = [];
  updateDiceEnabled(false);
  steps = move.enter ? 1 : (move.to - move.from);
  var seq = [];
  if (move.enter) seq.push(0);
  else for (i=1;i<=steps;i++) seq.push(move.from + i);

  var idx = 0;
  function step(){
    if (idx >= seq.length){
      var hits = g.capturesOf(p, move);
      g.tokens[p][t] = move.to;
      for (var k=0;k<hits.length;k++){
        g.tokens[hits[k].player][hits[k].token] = -1;
        var hn = S.els.toks[hits[k].player][hits[k].token];
        hn.classList.add('ld-captured');
        (function(node){ setTimeout(function(){ node.classList.remove('ld-captured'); }, 450); })(hn);
      }
      if (hits.length) Sound.hit();
      if (window.CafeGames && window.CafeGames.presenter){
        var sayer = window.CafeGames.presenter.say;
        if (hits.length && p === 0) sayer('أكلت واحد منك يا ' + NAMES[0] + '!', 'lose');
        else if (hits.length) sayer(pickLine(['خد الحجر ده', 'واحد رجع البيت', 'معلش، الدور جاي']), 'react');
        else if (move.to === global.LudoEngine.FINISH) sayer(pickLine(['حجر وصل', 'واحد في البيت', 'قربت أخلص']), 'react');
      }
      placeTokens();
      if (hits.length) renderStatus('أكلت حجر <b>' + NAMES[hits[0].player] + '</b>!');
      if (move.to === global.LudoEngine.FINISH){
        Sound.home();
        var tn = S.els.toks[p][t];
        tn.classList.add('ld-homein');
        setTimeout(function(){ tn.classList.remove('ld-homein'); }, 520);
      }
      g.log.push({ player:p, move:move, captured:hits });
      if (g.allHome(p)){
        g.ranking.push(p);
        if (g.winner < 0) g.winner = p;
        renderPills();
        return schedule(showWin, 500);
      }
      renderPills();
      if (g.dice === 6){
        renderStatus(g.turn === 0 ? 'الزهر 6 — ارمي تاني' : 'الزهر 6 لـ <b>' + NAMES[g.turn] + '</b>');
        S.busy = false;
        if (g.turn === 0){ updateDiceEnabled(true); }
        else { S.busy = true; schedule(aiTurn, 700); }
        return;
      }
      g.turn = (g.turn + 1) % 4;
      S.busy = true;
      schedule(turnStart, 420);
      return;
    }
    g.tokens[p][t] = seq[idx];
    placeTokens();
    Sound.step();
    idx++;
    schedule(step, 105);
  }
  step();
}

function aiTurn(){
  var g = S.g;
  if (!g || g.winner >= 0 || g.turn === 0) return;
  S.busy = true;
  updateDiceEnabled(false);
  rollAnimation(function(value){
    g.dice = value;
    renderDice(value);
    renderStatus('دور <b>' + NAMES[g.turn] + '</b> — الزهر ' + g.dice);
    afterRoll();
  });
}

/* ---------------- overlays ---------------- */
function coins(){ return (S.ctx && S.ctx.coins) ? S.ctx.coins : { balance:function(){return 999;}, add:function(){}, can:function(){return true;}, topupUrl:function(){return 'https://wa.me/201112494998';} }; }

function openOverlay(card){
  closeOverlay();
  var ov = el('div','ld-ov');
  ov.appendChild(card);
  S.root.appendChild(ov);
  S.overlay = ov;
}
/* the win screen owns the whole screen: the top bar and the exit button step aside */
function winChrome(hide){
  var nodes = document.querySelectorAll('.ld-hud, .cafe-exit');
  for (var i=0;i<nodes.length;i++) nodes[i].style.visibility = hide ? 'hidden' : '';
}
function closeOverlay(){
  if (S.overlay && S.overlay.parentNode) S.overlay.parentNode.removeChild(S.overlay);
  S.overlay = null;
  winChrome(false);
}

function showNoCoins(fee){
  var card = el('div','ld-card');
  card.appendChild(el('h2', null, 'الكوينز خلصت'));
  card.appendChild(el('p', null, 'محتاج ' + fee + ' كوينز تدخل بيها، ومعاك ' + coins().balance() + '. الكوينز مجانية — اطلب شحن من محمد على واتساب.'));
  var a = el('a','ld-btn','اطلب شحن كوينز');
  a.setAttribute('href', coins().topupUrl());
  a.setAttribute('target','_blank');
  a.setAttribute('rel','noopener noreferrer');
  card.appendChild(a);
  var b = el('button','ld-btn ld-ghost','رجوع');
  b.addEventListener('click', closeOverlay);
  card.appendChild(b);
  openOverlay(card);
}

var SAVE_KEY = 'ld-saved';
var BOARD_KEY = 'ld-board';

/* The round itself, not just the series: a dropped connection or a closed app
   must not throw away a game in progress. Written on every board render. */
function saveBoard(){
  try {
    if (!S.g) return;
    if (S.g.winner >= 0){ store(BOARD_KEY, null); return; }
    store(BOARD_KEY, {
      tokens: S.g.tokens, turn: S.g.turn, six: S.g.sixStreak, players: S.g.players,
      difficulty: S.difficulty, rounds: S.rounds, series: (S.series || [0,0]).slice()
    });
  } catch(e){}
}
function savedBoard(){ try { return store(BOARD_KEY); } catch(e){ return null; } }
function canResumeBoard(){ var d = savedBoard(); return !!(d && d.tokens); }
function resumeBoard(){
  var d = savedBoard();
  if (!d){ if (window.CafeGames) window.CafeGames.notice('مفيش جولة محفوظة'); return; }
  S.rounds = Number(d.rounds) || 1;
  S.difficulty = d.difficulty || S.difficulty;
  S.series = [Number(d.series && d.series[0]) || 0, Number(d.series && d.series[1]) || 0];
  startGame(true);
  if (!S.g) return;
  S.g.tokens = d.tokens;
  S.g.turn = Number(d.turn) || 0;
  S.g.sixStreak = Number(d.six) || 0;
  placeTokens(); renderPills(); renderDice(1);
  turnStart();
}
function saveSeries(){
  try { store(SAVE_KEY, { rounds:S.rounds, difficulty:S.difficulty, series:S.series.slice() }); } catch(e){}
}
function clearSaved(){ try { store(SAVE_KEY, null); store(BOARD_KEY, null); } catch(e){} }
function canResume(){
  try { var d = store(SAVE_KEY); return !!(d && d.series && (d.series[0] + d.series[1]) > 0); } catch(e){ return false; }
}
function resumeMatch(){
  var d = store(SAVE_KEY);
  if (!d){ if (window.CafeGames) window.CafeGames.notice('مفيش ماتش محفوظ'); return; }
  S.rounds = Number(d.rounds) || 1;
  S.difficulty = d.difficulty || S.difficulty;
  S.series = [Number(d.series[0]) || 0, Number(d.series[1]) || 0];
  startGame(true);
}

function fmtNum(n){ try { return Number(n || 0).toLocaleString('en-US'); } catch(e){ return String(n || 0); } }

function showWin(){
  stopTurnClock();
  var g = S.g, won = g.winner === 0;
  S.series[won ? 0 : 1]++;
  var need = Math.ceil((S.rounds || 1) / 2);
  var seriesOver = (S.rounds || 1) <= 1 || S.series[0] >= need || S.series[1] >= need;
  var matchWon = S.series[0] > S.series[1];
  if (seriesOver && !S.awarded){ S.awarded = true;
    clearSaved();
    if (practiceMode()) { /* training: nothing charged, nothing paid */ }
    else if (window.CafeGames && window.CafeGames.settleGame) { if (window.CafeGames.recordResult) window.CafeGames.recordResult('ludo', matchWon ? 'win' : 'loss');
      window.CafeGames.settleGame('ludo', S.difficulty, matchWon ? 'win' : 'loss', S.stake); }
    else if (matchWon) coins().add(WIN_BONUS); }
  if (!seriesOver) saveSeries();

  var ov = el('div','ld-win' + (won ? '' : ' ld-win-lose'));
  var inner = el('div','ld-win-in');
  var clock = el('div','ld-win-time', '8S');
  inner.appendChild(clock);
  inner.appendChild(el('div','ld-win-title', won ? 'YOU WIN' : 'GAME OVER'));

  if (won && window.CafeGames && CafeGames.avatarNode){
    try { var box = el('div','ld-win-ava'); box.appendChild(CafeGames.avatarNode(null,'ava-node')); inner.appendChild(box); } catch(e){}
  }

  var amount = seriesOver ? (practiceMode() ? 0 : (matchWon ? WIN_BONUS : 0)) : 0;
  inner.appendChild(el('div','ld-win-lbl', practiceMode() ? 'تدريب' : (won ? 'كسبت' : 'خسرت')));
  inner.appendChild(el('div','ld-win-amt', practiceMode() ? '0' : fmtNum(amount)));
  var sub = practiceMode()
    ? 'مفيش كوينز اتحركت · رصيدك ' + fmtNum(coins().balance())
    : (won ? 'كل حجارك في البيت · رصيدك ' + fmtNum(coins().balance())
           : 'الفايز: ' + NAMES[g.winner] + ' · رصيدك ' + fmtNum(coins().balance()));
  if (!seriesOver) sub = 'النتيجة ' + S.series[0] + ' — ' + S.series[1] + ' · الجولة ' + (S.series[0] + S.series[1] + 1) + ' من ' + S.rounds;
  inner.appendChild(el('div','ld-win-sub', sub));
  inner.appendChild(el('div','ld-win-rule'));

  var done = false;
  function leave(){ if (done) return; done = true; if (S.ctx && S.ctx.onExit) S.ctx.onExit(); }
  var row = el('div','ld-win-btns');
  var again = el('button','ld-btn', seriesOver ? 'لعبة جديدة' : 'الجولة الجاية');
  again.addEventListener('click', function(){ if (done) return; done = true; closeOverlay(); startGame(!seriesOver); });
  var home = el('button','ld-btn ld-ghost','خروج');
  home.addEventListener('click', function(){ done = true; closeOverlay(); leave(); });
  row.appendChild(again); row.appendChild(home);
  inner.appendChild(row);
  ov.appendChild(inner);
  closeOverlay();
  S.root.appendChild(ov);
  S.overlay = ov;
  winChrome(true);

  /* the clock on the reference win screen: when it runs out the screen closes back to the games list */
  var left = 8;
  (function tick(){
    if (done) return;
    if (left <= 0){ clock.textContent = '0S'; done = true; closeOverlay(); leave(); return; }
    clock.textContent = left + 'S';
    left--;
    schedule(tick, 1000);
  })();

  if (won) Sound.win(); else Sound.lose();
  if (window.CafeGames && window.CafeGames.presenter)
    window.CafeGames.presenter.say(won ? 'مبروك! كل حجارتك في البيت' : 'قربت! جرب تاني', won ? 'win' : 'lose');
}

function showRules(){
  var card = el('div','ld-card'), ul = el('ul','ld-list');
  card.appendChild(el('h2', null, 'قواعد اللودو'));
  [
    '4 لاعبين، كل واحد معاه 4 حجارة، وزهرة واحدة.',
    'عشان تطلّع حجر من البيت لازم ترمي 6.',
    'الحجر بيمشي عدد خطوات الزهر، ولازم الرقم بالظبط عشان يدخل البيت.',
    'لو نزلت على حجر خصم مش في خانة آمنة، بيرجع البيت من الأول.',
    'الخانات الآمنة والنجوم والبيت بتاعتك مش بيتاكل فيها.',
    '6 بيدي دور تاني، لكن 3 ستات ورا بعض بيضيعوا الدور.',
    'أول واحد يوصّل كل حجارته للبيت يكسب.'
  ].forEach(function(t){ ul.appendChild(el('li', null, t)); });
  card.appendChild(ul);
  var ok = el('button','ld-btn','تمام');
  ok.addEventListener('click', closeOverlay);
  card.appendChild(ok);
  openOverlay(card);
}

/* ---------------- mount ---------------- */
function mountModule(host, ctx){
  injectStyles();
  S.root = host;
  S.ctx = ctx || {};
  Sound.setOn((ctx && ctx.settings && ctx.settings.sound) !== false);
  if (window.CafeGames && window.CafeGames.gopts){
    var go = window.CafeGames.gopts('ludo');
    if (go.difficulty) S.difficulty = go.difficulty;
    S.rounds = Number(go.rounds) || 1;
    /* the play style picked on the lobby sheet: fast and slow are the same game at a
       different pace, timed adds a clock on every one of your decisions */
    /* the launch passes the style it just asked for; the stored one is only a fallback */
    MODE = (ctx && ctx.mode) || go.mode || 'normal';
    SPEED = BASE_SPEED;
    if (MODE === 'fast') SPEED = BASE_SPEED * 0.45;
    else if (MODE === 'slow') SPEED = BASE_SPEED * 1.7;
    window.CafeGames.applyTable(go.table);
  }
  host.classList.add('ld-root');
  host.setAttribute('dir','rtl');
  host.innerHTML = '';
  S.homeEl = el('div','ld-home');
  S.gameEl = el('div','ld-game');
  S.gameEl.style.display = 'none';

  var hud = el('div','ld-hud');
  var back = el('button','ld-icon-btn','‹');
  back.addEventListener('click', function(){ if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  hud.appendChild(back);
  S.els.seatbar = el('div','ld-seatbar');
  hud.appendChild(S.els.seatbar);
  S.gameEl.appendChild(hud);

  var wrap = el('div','ld-boardwrap');
  wrap.appendChild(buildBoard());
  S.gameEl.appendChild(wrap);
  if (window.CafeGames && window.CafeGames.emoji) hud.appendChild(window.CafeGames.emoji.picker(wrap));

  var foot = el('div','ld-foot');
  /* the side card is the player's card: photo, name, coins, then the die and a roll
     button, so the column is never an empty panel */
  try {
    var me = el('div','ld-me');
    var av = el('div','ld-me-ava');
    var photo = null;
    try { photo = (window.CafeBackend && CafeBackend.playerPhoto && CafeBackend.playerPhoto()) || null; } catch(e0){}
    if (photo){ var pim = document.createElement('img'); pim.src = photo; pim.alt = ''; av.appendChild(pim); }
    else av.textContent = '☕';
    me.appendChild(av);
    var col = el('div','ld-me-txt');
    var prof = null; try { prof = (window.Profile && Profile.current && Profile.current()) || null; } catch(e1){}
    col.appendChild(el('b', null, (prof && prof.name) || 'لاعب القهوة'));
    var coinTxt = '';
    try { coinTxt = fmtNum(Coins.balance()) + ' كوينز'; } catch(e2){}
    if (coinTxt) col.appendChild(el('span','ld-me-coins', coinTxt));
    me.appendChild(col);
    foot.appendChild(me);
  } catch(e){}
  S.els.status = el('div','ld-status');
  S.els.dice = el('div','ld-dice');
  buildDie(S.els.dice);
  for (var i=0;i<9;i++) S.els.dice.appendChild(el('span'));
  S.els.dice.addEventListener('click', humanRoll);
  foot.appendChild(S.els.status);
  foot.appendChild(S.els.dice);
  S.els.roll = el('button','ld-roll','ارمي');
  S.els.roll.type = 'button';
  S.els.roll.addEventListener('click', humanRoll);
  foot.appendChild(S.els.roll);
  /* the clock chip only exists in the timed style */
  if (MODE === 'timed'){
    S.els.clock = el('div','ld-clock');
    S.els.clock.style.cssText = 'font:900 13px Tajawal,sans-serif;color:#FFE9A8;background:linear-gradient(180deg,rgba(96,60,20,.95),rgba(56,34,12,.95));border:1px solid rgba(243,197,106,.55);border-radius:999px;padding:4px 12px;margin:0 8px;display:none;direction:ltr';
    hud.appendChild(S.els.clock);
  }
  S.gameEl.appendChild(foot);
  /* wide layout: the players panel takes the far side so the board is exactly centred */
  if (window.innerWidth > window.innerHeight * 1.15){
    var side = el('div','ld-side');
    side.appendChild(el('div','ld-side-t','اللاعبين'));
    side.appendChild(S.els.seatbar);
    S.gameEl.appendChild(side);
  }

  host.appendChild(S.homeEl);
  host.appendChild(S.gameEl);
  if (window.CafeGames && window.CafeGames.presenter && window.CafeGames.flags.presenter) window.CafeGames.presenter.mount(host, { bottom: 112 });
  renderLobby();
  return { destroy: function(){ clearTimers(); closeOverlay(); S.g = null; } };
}

if (typeof window !== 'undefined' && window.CafeGames){
  window.CafeGames.register({
    id: 'ludo',
    name: 'لودو',
    art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 9h6M15 3v6M9 21v-6M21 15h-6"/><circle cx="7.5" cy="7.5" r="1.5" fill="#F3C56A" stroke="none"/><circle cx="16.5" cy="16.5" r="1.5" fill="#F3C56A" stroke="none"/></svg>',
    tagline: '4 لاعبين (أقصى عدد للودو) · 4 حجارة · أول واحد يوصّل كل حجارته',
    mount: mountModule
  });
}
if (typeof window !== 'undefined') window.LudoGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
