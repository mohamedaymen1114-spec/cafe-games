/* ============================================================
   دومينو القهوة — Domino Café
   Offline double-six dominoes (Egyptian café rules)
   Pure JS, no dependencies. Mount with: DominoGame.mount(element)
   ============================================================ */
(function (global) {
'use strict';

/* ------------------------------------------------------------
   Styles (injected so the game is one self-contained file)
   ------------------------------------------------------------ */
var CSS = `
.dm-root{--felt1:#0F4A38;--felt2:#07281E;--gold:#F3C56A;--gold2:#D8A43A;--ink:#EEF3F7;--muted:#8FA0AE;
  --card:#151D27;--card2:#1C2632;--line:rgba(255,255,255,.08);--ivory:#FCFBF6;--edge:#E4DDCB;--pip:#1A2231;
  position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;
  font-family:'Cairo',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);font-size:15px;line-height:1.5;
  background:radial-gradient(120% 80% at 50% -10%,#16202C 0%,#0E141C 45%,#080B10 100%);
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:manipulation;direction:rtl;}
.dm-root *{box-sizing:border-box;}
.dm-root.dm-theme-wood{background:radial-gradient(120% 80% at 50% -10%,#3A2A1C,#1E1610 60%,#120D09 100%);}
.dm-root.dm-theme-night{background:radial-gradient(120% 80% at 50% -10%,#1B2740,#101827 55%,#080B10 100%);}

/* ---------- lobby ---------- */
.dm-home{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:18px 18px 26px;overflow-y:auto;
  animation:dm-in .32s cubic-bezier(.22,1,.36,1);}
@keyframes dm-in{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
.dm-lobby-top{display:flex;align-items:center;gap:10px;width:100%;}
.dm-lobby-spacer{flex:1;}
.dm-icon-btn{width:42px;height:42px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);
  font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:0 0 auto;
  transition:transform .12s ease,background .18s ease;}
.dm-icon-btn:active{transform:scale(.94);background:var(--card2);}
.dm-chip{display:flex;align-items:center;gap:7px;padding:7px 13px;border-radius:999px;background:rgba(255,255,255,.05);
  border:1px solid var(--line);font-size:12.5px;font-weight:700;color:var(--ink);}
.dm-chip .dm-chip-v{font-size:14px;font-weight:800;color:#FFE2A8;}
.dm-chip-btn{cursor:pointer;font-family:inherit;background:rgba(243,197,106,.12);border-color:rgba(243,197,106,.32);color:#FFE9BE;}
.dm-logo{display:flex;gap:10px;margin-bottom:2px;}
.dm-cover-art{display:flex;align-items:center;justify-content:center;gap:-10px;height:150px;}
.dm-cover-art .dm-tile{margin:0 -6px;}
.dm-title{font-size:34px;font-weight:800;letter-spacing:.5px;text-align:center;line-height:1.2;
  background:linear-gradient(180deg,#FFFFFF,#F3C56A 75%);-webkit-background-clip:text;background-clip:text;color:transparent;}
.dm-sub{font-size:12.5px;color:var(--muted);text-align:center;margin-top:-10px;font-weight:600;}
.dm-modes{display:flex;flex-direction:column;gap:12px;width:100%;max-width:400px;margin-top:6px;}
.dm-mode{position:relative;display:flex;align-items:center;gap:14px;width:100%;padding:16px;border-radius:20px;
  border:1px solid var(--line);background:linear-gradient(160deg,var(--card2),var(--card));color:var(--ink);
  font-family:inherit;font-size:17px;font-weight:800;cursor:pointer;text-align:right;
  box-shadow:0 10px 26px rgba(0,0,0,.32);transition:transform .14s ease,box-shadow .18s ease;}
.dm-mode:active{transform:scale(.98);}
.dm-mode .dm-mode-ico{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;flex:0 0 auto;
  background:rgba(255,255,255,.07);color:#CFE0EA;}
.dm-mode .dm-mode-sub{display:block;font-size:12px;font-weight:600;color:var(--muted);margin-top:4px;line-height:1.6;}
.dm-mode.dm-primary{border-color:rgba(243,197,106,.5);
  background:linear-gradient(160deg,rgba(243,197,106,.22),rgba(243,197,106,.06) 60%,var(--card));}
.dm-mode.dm-primary .dm-mode-ico{background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.dm-mode.dm-primary .dm-mode-sub{color:#D9C39A;}
.dm-row{display:flex;align-items:center;gap:10px;width:100%;max-width:400px;justify-content:space-between;}
.dm-label{font-size:12.5px;font-weight:700;color:var(--muted);}
.dm-seg{display:flex;gap:4px;background:rgba(0,0,0,.32);padding:4px;border-radius:14px;border:1px solid var(--line);}
.dm-seg button{border:0;background:transparent;color:var(--muted);font-family:inherit;font-size:12.5px;font-weight:700;
  padding:8px 14px;border-radius:10px;cursor:pointer;transition:background .18s ease,color .18s ease;}
.dm-seg button.dm-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.dm-hint{font-size:11.5px;color:#6F8394;text-align:center;max-width:340px;line-height:1.9;}

/* ---------- game screen ---------- */
.dm-game{flex:1;display:flex;flex-direction:column;min-height:0;animation:dm-in .3s cubic-bezier(.22,1,.36,1);}
.dm-top{display:flex;align-items:center;gap:8px;padding:10px 12px 8px;position:relative;z-index:2;}
.dm-scores{display:flex;gap:6px;flex:1;justify-content:center;flex-wrap:wrap;}
.dm-chip.dm-me{border-color:rgba(243,197,106,.45);background:rgba(243,197,106,.14);color:#FFE9BE;}
.dm-round{font-size:11px;color:var(--muted);white-space:nowrap;font-weight:700;}

.dm-table{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;padding:2px 10px 0;}
.dm-mid{display:flex;flex:1;min-height:0;gap:6px;width:100%;align-items:center;}
.dm-seat{display:flex;align-items:center;justify-content:center;flex:0 0 auto;}
.dm-seat-side{width:44px;flex-direction:column;gap:4px;}
.dm-seat-top{padding:2px 0 4px;}
.dm-seat-head{display:flex;align-items:center;gap:6px;justify-content:center;}
.dm-ava{width:22px;height:22px;border-radius:8px;display:grid;place-items:center;font-size:11px;font-weight:800;
  background:rgba(255,255,255,.1);color:#CFE0EA;flex:0 0 auto;}
.dm-seat.dm-active .dm-ava{background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.dm-seat-name{font-size:10.5px;color:var(--muted);white-space:nowrap;font-weight:700;max-width:70px;overflow:hidden;text-overflow:ellipsis;}
.dm-seat.dm-active .dm-seat-name{color:#FFE2A8;}
.dm-count{font-size:10px;color:#6F8394;font-weight:800;}
.dm-seat.dm-active .dm-count{color:#FFE2A8;}
.dm-backstack{display:flex;gap:3px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:100%;}
.dm-seat-side .dm-backstack{flex-direction:column;max-height:100%;}
.dm-back{width:15px;height:26px;border-radius:4px;border:1px solid rgba(255,255,255,.22);
  background:linear-gradient(150deg,#3C6C9E,#1E3A57);box-shadow:0 2px 4px rgba(0,0,0,.45);}
.dm-seat-top .dm-back{width:17px;height:25px;}

.dm-board{flex:0 1 auto;width:100%;min-height:120px;max-height:52vh;margin:auto 0;position:relative;display:flex;align-items:center;justify-content:center;padding:8px;
  border-radius:22px;
  background:
    radial-gradient(70% 55% at 50% 40%,rgba(255,255,255,.09),rgba(0,0,0,.24) 75%),
    repeating-linear-gradient(45deg,rgba(0,0,0,.022) 0 8px,rgba(255,255,255,.014) 8px 16px),
    linear-gradient(160deg,var(--felt1),var(--felt2));
  border:1px solid rgba(255,255,255,.07);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.35), inset 0 2px 30px rgba(0,0,0,.45), 0 14px 34px rgba(0,0,0,.45);}
.dm-chain{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center;align-content:center;max-height:100%;overflow:hidden;}
.dm-empty{font-size:12.5px;color:#9FB3A9;text-align:center;line-height:1.8;padding:0 14px;font-weight:600;}

/* ---------- tiles ---------- */
.dm-tile{position:relative;display:flex;border-radius:9px;flex:0 0 auto;
  background:linear-gradient(170deg,#FFFFFF,var(--ivory) 55%,#F2EDE0);
  border:1px solid var(--edge);
  box-shadow:0 3px 0 #DCD4C0, 0 8px 16px rgba(0,0,0,.38), inset 0 1px 0 rgba(255,255,255,.9);
  transition:transform .16s cubic-bezier(.22,1,.36,1), box-shadow .16s ease, opacity .18s ease;}
.dm-tile.dm-v{flex-direction:column;}
.dm-tile.dm-h{flex-direction:row;}
.dm-tile.dm-v > .dm-half{width:100%;}
.dm-tile.dm-h > .dm-half{height:100%;}
.dm-half{position:relative;flex:1;min-width:0;min-height:0;}
.dm-div{position:absolute;background:linear-gradient(90deg,rgba(0,0,0,.02),#D9D1BD,rgba(0,0,0,.02));}
.dm-tile.dm-v .dm-div{left:14%;right:14%;height:1.5px;top:calc(50% - .75px);}
.dm-tile.dm-h .dm-div{top:14%;bottom:14%;width:1.5px;left:calc(50% - .75px);background:linear-gradient(180deg,rgba(0,0,0,.02),#D9D1BD,rgba(0,0,0,.02));}
.dm-pip{position:absolute;width:20%;height:20%;border-radius:50%;transform:translate(-50%,-50%);
  background:radial-gradient(circle at 34% 28%,#3B4557,#141B27 70%);
  box-shadow:inset 0 -1px 1px rgba(255,255,255,.28), 0 1px 1px rgba(0,0,0,.12);}

.dm-tile.dm-b{--w:60px;--h:30px;border-radius:8px;}
.dm-tile.dm-b.dm-h{width:var(--w);height:var(--h);}
.dm-tile.dm-b.dm-v{width:var(--h);height:var(--w);}
.dm-tile.dm-b.dm-double{box-shadow:0 3px 0 #DCD4C0, 0 8px 16px rgba(0,0,0,.38), 0 0 0 1px rgba(243,197,106,.35), inset 0 1px 0 rgba(255,255,255,.9);}
.dm-tile.dm-new{animation:dm-drop .38s cubic-bezier(.2,1.4,.45,1);}
@keyframes dm-drop{0%{transform:translateY(-22px) rotate(-6deg) scale(.85);opacity:.2;}
  60%{transform:translateY(2px) rotate(1deg) scale(1.02);opacity:1;}100%{transform:none;opacity:1;}}

.dm-handwrap{flex:0 0 auto;margin-top:auto;padding:8px 10px calc(12px + env(safe-area-inset-bottom));}
.dm-status{text-align:center;font-size:13px;font-weight:800;min-height:22px;padding:0 0 8px;color:#CFE0EA;}
.dm-status.dm-warn{color:#FFD98A;}
.dm-hand{display:flex;gap:6px;justify-content:center;align-items:flex-end;min-height:96px;flex-wrap:nowrap;}
.dm-tile.dm-hand{width:46px;height:92px;cursor:pointer;}
.dm-tile.dm-hand.dm-deal{animation:dm-deal .42s cubic-bezier(.2,1.2,.4,1) backwards;}
@keyframes dm-deal{from{transform:translateY(46px) rotate(9deg) scale(.8);opacity:0;}to{transform:none;opacity:1;}}
.dm-tile.dm-hand.dm-playable{box-shadow:0 3px 0 #DCD4C0, 0 10px 20px rgba(0,0,0,.4), 0 0 0 2px rgba(243,197,106,.95);}
.dm-tile.dm-hand.dm-playable:active{transform:translateY(-8px);}
.dm-tile.dm-hand.dm-sel{transform:translateY(-12px) scale(1.05);
  box-shadow:0 3px 0 #DCD4C0, 0 14px 26px rgba(0,0,0,.5), 0 0 0 3px rgba(243,197,106,1);}
.dm-tile.dm-hand.dm-dead{opacity:.42;filter:saturate(.35);}
.dm-tile.dm-hand.dm-out{animation:dm-play .2s ease forwards;}
@keyframes dm-play{to{transform:translateY(-30px) scale(.9);opacity:0;}}

.dm-actions{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:10px;min-height:40px;}
.dm-btn{border:0;border-radius:15px;padding:12px 22px;font-family:inherit;font-size:14.5px;font-weight:800;cursor:pointer;
  background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;box-shadow:0 6px 16px rgba(224,172,66,.32);
  transition:transform .12s ease,box-shadow .18s ease;}
.dm-btn:active{transform:translateY(1px) scale(.99);box-shadow:none;}
.dm-btn.dm-ghost{background:var(--card2);color:var(--ink);box-shadow:none;border:1px solid var(--line);}
.dm-btn[disabled]{opacity:.4;pointer-events:none;}

.dm-endbtn{position:absolute;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:50%;border:0;
  background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;font-family:inherit;font-size:19px;font-weight:800;cursor:pointer;z-index:5;
  display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px rgba(0,0,0,.5);animation:dm-pulse 1.3s infinite;}
.dm-endbtn.dm-left{left:8px;} .dm-endbtn.dm-right{right:8px;}
@keyframes dm-pulse{0%,100%{box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 0 rgba(243,197,106,.55);}50%{box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 14px rgba(243,197,106,0);}}

/* ---------- overlays ---------- */
.dm-ov{position:absolute;inset:0;background:rgba(3,6,10,.74);backdrop-filter:blur(7px);display:flex;align-items:flex-end;
  justify-content:center;z-index:20;animation:dm-fade .2s ease;}
@keyframes dm-fade{from{opacity:0;}to{opacity:1;}}
.dm-card{width:100%;max-width:440px;max-height:92%;overflow-y:auto;border-radius:26px 26px 0 0;
  padding:12px 18px calc(20px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,#1B2532,#121A24);border:1px solid var(--line);border-bottom:0;
  box-shadow:0 -20px 50px rgba(0,0,0,.65);animation:dm-up .3s cubic-bezier(.22,1,.36,1);}
@keyframes dm-up{from{transform:translateY(48px);opacity:.4;}to{transform:none;opacity:1;}}
.dm-card::before{content:"";display:block;width:44px;height:4px;border-radius:999px;background:rgba(255,255,255,.18);margin:2px auto 14px;}
.dm-card h2{margin:0 0 6px;font-size:22px;font-weight:800;text-align:center;}
.dm-card .dm-card-sub{font-size:12.5px;color:#A9BAC6;text-align:center;margin-bottom:12px;line-height:1.8;font-weight:600;}
.dm-rows{display:flex;flex-direction:column;gap:7px;margin:12px 0;}
.dm-rowline{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;
  background:rgba(255,255,255,.05);border:1px solid var(--line);font-size:13.5px;font-weight:700;}
.dm-rowline.dm-win{background:linear-gradient(120deg,rgba(243,197,106,.2),rgba(243,197,106,.05));border-color:rgba(243,197,106,.45);}
.dm-rowline .dm-pips{color:#FFE2A8;font-weight:800;}
.dm-pts{text-align:center;font-size:16px;font-weight:800;color:#FFE2A8;margin:12px 0;}
.dm-card-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:4px;}
.dm-card-actions .dm-btn{flex:1;min-width:130px;text-align:center;}
.dm-card-actions .dm-btn, .dm-card-actions a.dm-btn{display:flex;align-items:center;justify-content:center;}
.dm-list{margin:10px 0;padding-inline-start:20px;font-size:13px;line-height:2;color:#C6D5E0;font-weight:600;}
.dm-list li::marker{color:var(--gold);}
.dm-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:15px;
  background:rgba(255,255,255,.05);border:1px solid var(--line);font-size:14px;font-weight:700;margin-bottom:10px;}
.dm-switch{width:50px;height:29px;border-radius:999px;background:rgba(255,255,255,.16);position:relative;border:0;cursor:pointer;flex:0 0 auto;}
.dm-switch::after{content:"";position:absolute;top:3px;right:3px;width:23px;height:23px;border-radius:50%;background:#fff;transition:right .2s cubic-bezier(.22,1,.36,1);}
.dm-switch.dm-on{background:linear-gradient(180deg,#7BE3B6,#3FB98A);}
.dm-switch.dm-on::after{right:24px;}
.dm-banner{position:absolute;top:36%;left:50%;transform:translate(-50%,-50%) scale(.7);z-index:15;font-size:40px;font-weight:800;
  letter-spacing:1px;background:linear-gradient(180deg,#FFFFFF,#F3C56A);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 10px 26px rgba(0,0,0,.65));opacity:0;pointer-events:none;white-space:nowrap;}
.dm-banner.dm-show{animation:dm-pop 1.4s ease forwards;}
@keyframes dm-pop{0%{opacity:0;transform:translate(-50%,-50%) scale(.6);}22%{opacity:1;transform:translate(-50%,-50%) scale(1.08);}
  72%{opacity:1;transform:translate(-50%,-50%) scale(1);}100%{opacity:0;transform:translate(-50%,-60%) scale(1);}}
.dm-winart{display:block;margin:0 auto 6px;}

@media (max-height:660px){
  .dm-tile.dm-hand{width:36px;height:72px;}
  .dm-tile.dm-b{--w:48px;--h:24px;}
  .dm-hand{min-height:74px;}
  .dm-title{font-size:28px;}
}
@media (max-width:345px){
  .dm-tile.dm-hand{width:34px;height:68px;}
  .dm-tile.dm-b{--w:46px;--h:23px;}
}
@media (min-width:520px){
  .dm-tile.dm-hand{width:52px;height:104px;}
  .dm-tile.dm-b{--w:66px;--h:33px;}
  .dm-hand{min-height:106px;}
}
`;

function injectStyles(){
  if (document.getElementById('dm-styles')) return;
  var st = document.createElement('style');
  st.id = 'dm-styles';
  st.textContent = CSS;
  document.head.appendChild(st);
}

/* ------------------------------------------------------------
   Small helpers
   ------------------------------------------------------------ */
function $(sel, root){ return (root||document).querySelector(sel); }
function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function rnd(n){ return Math.floor(Math.random()*n); }
function shuffle(a){
  for (var i=a.length-1;i>0;i--){ var j=rnd(i+1); var t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
function store(key, val){
  try{
    if (val === undefined) { var v = window.localStorage.getItem(key); return v === null ? null : JSON.parse(v); }
    window.localStorage.setItem(key, JSON.stringify(val));
  }catch(e){ return null; }
  return null;
}

/* ------------------------------------------------------------
   Rules engine — double-six, Egyptian café rules
   ------------------------------------------------------------ */
var SUIT_MAX = 6;
function makeSet(){
  var t = [];
  for (var a=0;a<=SUIT_MAX;a++) for (var b=a;b<=SUIT_MAX;b++) t.push({a:a,b:b,id:a+'-'+b});
  return t;
}
function pips(t){ return t.a + t.b; }
function handPips(h){ var s=0; for (var i=0;i<h.length;i++) s += h[i].a + h[i].b; return s; }
function hasSuit(t,v){ return t.a===v || t.b===v; }
function tileName(t){ return t.a+'|'+t.b; }

function Game(opts){
  opts = opts || {};
  this.mode = opts.mode === 'teams' ? 'teams' : 'duo';
  this.difficulty = opts.difficulty || 'medium';
  this.players = this.mode === 'duo' ? 2 : 4;
  this.target = this.mode === 'duo' ? 101 : 151;
  this.scores = [0,0];            // team index: duo -> [me, opp]; teams -> [A,B]
  this.roundNo = 0;
  this.hands = [[],[],[],[]];
  this.boneyard = [];
  this.chain = [];                // {tile, l, r}
  this.left = null; this.right = null;
  this.turn = 0;
  this.lastWinner = null;         // player index, or 'tie'
  this.forcedOpen = null;         // tile id that must open this round
  this.passCount = 0;
  this.roundOver = false;
  this.matchOver = false;
  this.roundResult = null;
  this.voids = [{},{},{},{}];     // inferred: player -> {suit:true} they cannot hold
  this.playLog = [];              // {player, tile, end}
}
Game.prototype.teamOf = function(i){ return this.mode === 'duo' ? i : (i % 2); };
Game.prototype.myScore = function(){ return this.scores[0]; };
Game.prototype.oppScore = function(){ return this.scores[1]; };

Game.prototype.startRound = function(){
  this.roundNo++;
  var set = shuffle(makeSet());
  this.hands = [[],[],[],[]];
  for (var i=0;i<this.players;i++) this.hands[i] = set.splice(0,7);
  this.boneyard = this.mode === 'duo' ? set : [];
  this.chain = []; this.left = null; this.right = null;
  this.roundOver = false; this.roundResult = null;
  this.passCount = 0;
  this.voids = [{},{},{},{}];
  this.playLog = [];
  this.forcedOpen = null;

  var starter = -1, best = null;
  if (this.roundNo === 1 || this.lastWinner === null || this.lastWinner === 'tie'){
    // heaviest double in hand; if none, heaviest tile
    var bestD = -1, bestT = -1, dHolder = -1, tHolder = -1, dTile = null, tTile = null;
    for (var p=0;p<this.players;p++){
      for (var k=0;k<this.hands[p].length;k++){
        var t = this.hands[p][k];
        if (t.a === t.b && t.a > bestD){ bestD = t.a; dHolder = p; dTile = t; }
        if (pips(t) > bestT){ bestT = pips(t); tHolder = p; tTile = t; }
      }
    }
    if (dHolder >= 0){ starter = dHolder; this.forcedOpen = dTile.id; }
    else { starter = tHolder; this.forcedOpen = tTile.id; }
  } else {
    starter = this.lastWinner;
  }
  this.turn = starter;
  return starter;
};

Game.prototype.handOf = function(i){ return this.hands[i]; };

Game.prototype.legalMoves = function(i){
  var hand = this.hands[i], out = [], k, t;
  if (this.chain.length === 0){
    if (this.forcedOpen){
      for (k=0;k<hand.length;k++) if (hand[k].id === this.forcedOpen) return [{tile:hand[k], end:'c'}];
    }
    for (k=0;k<hand.length;k++) out.push({tile:hand[k], end:'c'});
    return out;
  }
  for (k=0;k<hand.length;k++){
    t = hand[k];
    if (hasSuit(t, this.left)) out.push({tile:t, end:'l'});
    if (hasSuit(t, this.right)) out.push({tile:t, end:'r'});
  }
  return out;
};
Game.prototype.canPlay = function(i){ return this.legalMoves(i).length > 0; };
Game.prototype.endsFor = function(i, tileId){
  var hand = this.hands[i], t = null, k;
  for (k=0;k<hand.length;k++) if (hand[k].id === tileId) t = hand[k];
  if (!t) return [];
  if (this.chain.length === 0){
    if (this.forcedOpen && this.forcedOpen !== tileId) return [];
    return ['c'];
  }
  var ends = [];
  if (hasSuit(t, this.left)) ends.push('l');
  if (hasSuit(t, this.right)) ends.push('r');
  return ends;
};

Game.prototype.nextPlayer = function(i){ return (i + 1) % this.players; };

Game.prototype.play = function(i, tileId, end){
  if (this.roundOver) return null;
  var hand = this.hands[i], idx = -1, k, t = null;
  for (k=0;k<hand.length;k++) if (hand[k].id === tileId) idx = k;
  if (idx < 0) return null;
  t = hand[idx];
  if (this.chain.length === 0){
    if (this.forcedOpen && this.forcedOpen !== tileId) return null;
    this.chain.push({tile:t, l:t.a, r:t.b});
    this.left = t.a; this.right = t.b;
  } else if (end === 'l'){
    if (!hasSuit(t, this.left)) return null;
    var lv = (t.a === this.left) ? t.b : t.a;
    this.chain.unshift({tile:t, l:lv, r:this.left});
    this.left = lv;
  } else {
    if (!hasSuit(t, this.right)) return null;
    var rv = (t.a === this.right) ? t.b : t.a;
    this.chain.push({tile:t, l:this.right, r:rv});
    this.right = rv;
  }
  hand.splice(idx,1);
  this.passCount = 0;
  this.forcedOpen = null;
  this.playLog.push({player:i, tile:t, end:end});
  if (hand.length === 0){ this.finishRound('domino', i); return t; }
  this.turn = this.nextPlayer(i);
  return t;
};

Game.prototype.draw = function(i){
  if (!this.boneyard.length) return null;
  var t = this.boneyard.pop();
  this.hands[i].push(t);
  return t;
};

Game.prototype.pass = function(i){
  this.passCount++;
  if (this.chain.length){
    this.voids[i][this.left] = true;
    this.voids[i][this.right] = true;
  }
  if (this.passCount >= this.players){ this.finishRound('blocked', null); return true; }
  this.turn = this.nextPlayer(i);
  return false;
};

Game.prototype.finishRound = function(kind, winner){
  var g = this, n = this.players, i, res;
  res = {kind:kind, winner:winner, points:0, rows:[], winnerTeam:-1, tie:false};
  for (i=0;i<n;i++) res.rows.push({player:i, tiles:this.hands[i].length, pips:handPips(this.hands[i])});
  if (kind === 'domino'){
    if (this.mode === 'duo'){
      res.points = handPips(this.hands[1-winner]);
      res.winnerTeam = winner;
    } else {
      var opp = 0;
      for (i=0;i<n;i++) if (this.teamOf(i) !== this.teamOf(winner)) opp += handPips(this.hands[i]);
      res.points = opp;
      res.winnerTeam = this.teamOf(winner);
    }
  } else if (this.mode === 'duo'){
    var p0 = handPips(this.hands[0]), p1 = handPips(this.hands[1]);
    if (p0 === p1){ res.tie = true; res.winner = 'tie'; }
    else {
      var w = p0 < p1 ? 0 : 1;
      res.winner = w; res.winnerTeam = w; res.points = handPips(this.hands[1-w]);
    }
  } else {
    var tA = handPips(this.hands[0]) + handPips(this.hands[2]);
    var tB = handPips(this.hands[1]) + handPips(this.hands[3]);
    if (tA === tB){ res.tie = true; res.winner = 'tie'; }
    else {
      var wt = tA < tB ? 0 : 1, cand = [], j;
      for (j=0;j<4;j++) if (this.teamOf(j) === wt) cand.push(j);
      cand.sort(function(x,y){ return handPips(g.hands[x]) - handPips(g.hands[y]); });
      res.winner = cand[0]; res.winnerTeam = wt; res.points = wt === 0 ? tB : tA;
    }
  }
  if (!res.tie) this.scores[res.winnerTeam] += res.points;
  res.scores = this.scores.slice();
  res.target = this.target;
  res.hands = this.hands.map(function(h){ return h.slice(); });
  this.lastWinner = res.tie ? 'tie' : res.winner;
  this.roundOver = true;
  this.roundResult = res;
  if (!res.tie && this.scores[res.winnerTeam] >= this.target) this.matchOver = true;
  return res;
};

/* how many tiles containing this number the viewer cannot see */
Game.prototype.unseenOf = function(suit, viewer){
  var seen = 0, i, t;
  for (i=0;i<this.chain.length;i++){ t = this.chain[i].tile; if (t.a===suit || t.b===suit) seen++; }
  for (i=0;i<this.hands[viewer].length;i++){ t = this.hands[viewer][i]; if (t.a===suit || t.b===suit) seen++; }
  return (SUIT_MAX + 1) - seen;
};
Game.prototype.isDeadEnd = function(suit, viewer){ return this.unseenOf(suit, viewer) <= 0; };
Game.prototype.opponentsOf = function(i){
  var out = [], k;
  for (k=0;k<this.players;k++) if (this.teamOf(k) !== this.teamOf(i)) out.push(k);
  return out;
};

/* ------------------------------------------------------------
   Computer opponent
   ------------------------------------------------------------ */
var AI_W = {
  easy:   {shed:0.45, flex:0.5, double:0.4, dead:0.8, voidEnd:0.8, risk:0.2},
  medium: {shed:0.95, flex:1.15, double:1.4, dead:2.7, voidEnd:2.2, risk:0.8},
  hard:   {shed:1.28, flex:1.95, double:1.9, dead:5.4, voidEnd:4.3, risk:1.85, hardExtra:1}
};
/* how much each level fears the opponent's best reply: 0 = no search */
var AI_SEARCH = { easy: 0, medium: 0.2, hard: 0.6 };

/* tiles neither I nor the table can see: how many copies of each value are
   still out there. Cached once per decision, which is close enough for the
   three plies the hard search looks ahead. */
var HARD_UNSEEN = null;
function unseenSuitCounts(g, i){
  var seen = {}, cnt = {}, k, t, all = makeSet();
  for (k = 0; k < g.hands[i].length; k++) seen[g.hands[i][k].id] = 1;
  for (k = 0; k < g.chain.length; k++) seen[g.chain[k].tile.id] = 1;
  for (k = 0; k < all.length; k++){
    t = all[k];
    if (seen[t.id]) continue;
    cnt[t.a] = (cnt[t.a] || 0) + 1;
    if (t.b !== t.a) cnt[t.b] = (cnt[t.b] || 0) + 1;
  }
  return cnt;
}
function hardBonus(g, i, rest, nl, nr, W){
  var un = HARD_UNSEEN || unseenSuitCounts(g, i), s = 0, k, v;
  var ends = (nl === nr) ? [nl] : [nl, nr];
  for (k = 0; k < ends.length; k++){
    v = ends[k];
    var left = un[v] || 0;
    if (left === 0) s += 3.4 * W.risk;                 // nobody can answer there
    else s += Math.min(2.2, 4.5 / left) * W.risk;      // few copies left = I control it
  }
  var opps = g.opponentsOf(i), minOpp = 99;
  for (k = 0; k < opps.length; k++) minOpp = Math.min(minOpp, g.hands[opps[k]].length);
  if (minOpp <= 2){
    for (k = 0; k < ends.length; k++) if ((un[ends[k]] || 0) === 0) s += 4.5;   // shut them out
  }
  if (rest.length === 1) s += 6;
  else if (rest.length === 2) s += 2;
  return s * (hardCfg().extraScale || 1);
}

function evalMove(g, i, mv, W){
  var t = mv.tile, rest = [], k, x, nl = g.left, nr = g.right;
  for (k=0;k<g.hands[i].length;k++) if (g.hands[i][k].id !== t.id) rest.push(g.hands[i][k]);
  if (mv.end === 'c'){ nl = t.a; nr = t.b; }
  else if (mv.end === 'l'){ nl = (t.a === g.left) ? t.b : t.a; }
  else { nr = (t.a === g.right) ? t.b : t.a; }

  var s = pips(t) * W.shed;
  var flex = 0;
  for (k=0;k<rest.length;k++){
    x = rest[k];
    if (hasSuit(x, nl)) flex++;
    if (nl !== nr && hasSuit(x, nr)) flex++;
  }
  s += flex * W.flex;
  if (t.a === t.b) s += W.double;

  var ends = [nl]; if (nl !== nr) ends.push(nr);
  var deadCount = 0, e;
  for (k=0;k<ends.length;k++) if (g.isDeadEnd(ends[k], i)) deadCount++;
  s += deadCount * W.dead;

  var opps = g.opponentsOf(i), j, vhits = 0, v = null;
  for (j=0;j<opps.length;j++){
    v = g.voids[opps[j]];
    if (v[nl]) vhits++;
    if (nl !== nr && v[nr]) vhits++;
  }
  s += vhits * W.voidEnd;

  // closing the table: only worth it when my hand is the lighter one
  if (deadCount === ends.length && rest.length > 0){
    var mine = handPips(rest);
    var unseenTiles = 28 - g.chain.length - 1 - g.hands[i].length;
    var expOpp = (unseenTiles / Math.max(1, opps.length)) * 7;
    s += (mine < expOpp ? 6 : -6) * W.risk;
  }
  if (rest.length === 0) s += 10000;
  else if (W.hardExtra && hardCfg().extra !== false) s += hardBonus(g, i, rest, nl, nr, W);
  return s;
}

function snapshot(g){
  return {
    hands: g.hands.map(function(h){ return h.slice(); }),
    chain: g.chain.slice(), left: g.left, right: g.right, turn: g.turn,
    passCount: g.passCount, voids: g.voids.map(function(v){ var o={},k; for(k in v) o[k]=v[k]; return o; }),
    roundOver: g.roundOver, playLogLen: g.playLog.length, scores: g.scores.slice(),
    roundResult: g.roundResult, matchOver: g.matchOver, lastWinner: g.lastWinner,
    forcedOpen: g.forcedOpen, boneyard: g.boneyard.slice()
  };
}
function restore(g, s){
  g.hands = s.hands.map(function(h){ return h.slice(); });
  g.chain = s.chain.slice(); g.left = s.left; g.right = s.right; g.turn = s.turn;
  g.passCount = s.passCount; g.voids = s.voids.map(function(v){ var o={},k; for(k in v) o[k]=v[k]; return o; });
  g.roundOver = s.roundOver; g.playLog.length = s.playLogLen; g.scores = s.scores.slice();
  g.roundResult = s.roundResult; g.matchOver = s.matchOver; g.lastWinner = s.lastWinner;
  g.forcedOpen = s.forcedOpen; g.boneyard = s.boneyard.slice();
}

/* deterministic best move for a given weight table, no lookahead, no blunder */
function bestMoveRaw(g, i, W){
  var moves = g.legalMoves(i);
  if (!moves.length) return null;
  var best = null, bestScore = -1e9, k, sc;
  for (k=0;k<moves.length;k++){
    sc = evalMove(g, i, moves[k], W);
    if (sc > bestScore){ bestScore = sc; best = moves[k]; }
  }
  return best;
}

/* how much the opponents can gain right after my move (two-ply, one reply deep) */
function replyPenalty(g, i, W){
  var opps = g.opponentsOf(i), worst = 0, k;
  for (k=0;k<opps.length;k++){
    if (g.roundOver) break;
    var o = opps[k];
    var mv = bestMoveRaw(g, o, W);
    if (mv){
      var sc = evalMove(g, o, mv, W);
      if (sc > 10000) sc = 400;          // they can go out: heavy, but not infinite
      if (sc > worst) worst = sc;
    }
  }
  return worst;
}

/* ---------------- hard: three-ply paranoid search ----------------
   For every legal move, play it, then price the opponent's best answer, then
   my best answer to that. Deterministic, no randomness, no dice or deal
   changes: it only sees further ahead than medium does. */
function hardCfg(){ return (typeof globalThis !== 'undefined' && globalThis.__hardCfg) || {}; }
function hardFear(){ return hardCfg().fear != null ? hardCfg().fear : 0.85; }

function evalBestFor(g, p, W, depth){
  var moves = g.legalMoves(p);
  if (!moves.length) return { sc: 0, mv: null };
  var best = -1e9, bestMv = null, k, sc, snap;
  for (k = 0; k < moves.length; k++){
    sc = evalMove(g, p, moves[k], W);
    if (sc >= 10000) return { sc: 10000, mv: moves[k] };   // this move ends the round
    if (depth > 1){
      snap = snapshot(g);
      g.play(p, moves[k].tile.id, moves[k].end);
      sc -= hardFear() * worstReply(g, p, W, depth - 1);
      restore(g, snap);
    }
    if (sc > best){ best = sc; bestMv = moves[k]; }
  }
  return { sc: best, mv: bestMv };
}

function worstReply(g, i, W, depth){
  var opps = g.opponentsOf(i), worst = 0, k, r, sc;
  for (k = 0; k < opps.length; k++){
    r = evalBestFor(g, opps[k], W, depth);
    sc = (r.sc >= 10000) ? 6000 : r.sc;   // they go out: heavy but not infinite
    if (sc > worst) worst = sc;
  }
  return worst;
}

function aiChoose(g, i){
  var moves = g.legalMoves(i);
  if (!moves.length) return null;
  var W = AI_W[g.difficulty] || AI_W.medium;
  if (g.difficulty === 'easy' && Math.random() < 0.45) return moves[rnd(moves.length)];
  if (g.difficulty === 'hard'){
    var cfg = hardCfg();
    if (cfg.weights) W = cfg.weights;
    HARD_UNSEEN = unseenSuitCounts(g, i);
    var hr = evalBestFor(g, i, W, cfg.depth || 3);
    if (hr.mv) return hr.mv;
  }

  var fear = AI_SEARCH[g.difficulty] || 0;
  if (!fear){
    var best0 = null, bestS0 = -1e9, k0, sc0;
    for (k0=0;k0<moves.length;k0++){
      sc0 = evalMove(g, i, moves[k0], W) + Math.random() * 0.35;
      if (sc0 > bestS0){ bestS0 = sc0; best0 = moves[k0]; }
    }
    return best0;
  }

  // medium and hard: for every legal move, play it on a snapshot, then price the
  // opponent's best answer and pick the move with the best worst case.
  var best = null, bestScore = -1e9, k, sc, base, pen, snap;
  for (k=0;k<moves.length;k++){
    base = evalMove(g, i, moves[k], W);
    if (base >= 10000){ return moves[k]; }        // this move wins the round
    snap = snapshot(g);
    g.play(i, moves[k].tile.id, moves[k].end);
    pen = replyPenalty(g, i, W);
    restore(g, snap);
    sc = base - fear * pen;
    if (sc > bestScore){ bestScore = sc; best = moves[k]; }
  }
  return best;
}

/* ------------------------------------------------------------
   Sound — synthesised, no audio files needed
   ------------------------------------------------------------ */
var Sound = (function(){
  var ctx = null, on = true, noiseBuf = null;
  function ensure(){
    if (!on) return null;
    try{
      if (!ctx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return ctx;
    }catch(e){ return null; }
  }
  function tone(freq, dur, gain, type, slideTo){
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur + 0.02);
  }
  function noise(dur, freq, gain, q){
    var c = ensure(); if (!c) return;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    if (!noiseBuf || noiseBuf.length !== len){
      noiseBuf = c.createBuffer(1, len, c.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i=0;i<len;i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 2.5);
    }
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    var bp = c.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = freq || 1800; bp.Q.value = q || 1.1;
    var g = c.createGain();
    g.gain.value = gain;
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start();
  }
  return {
    unlock: function(){ ensure(); },
    setOn: function(v){ on = !!v; },
    isOn: function(){ return on; },
    place: function(){ noise(0.075, 2500, 0.5, 1.4); tone(170, 0.09, 0.16, 'sine', 95); },
    draw:  function(){ noise(0.055, 1100, 0.3, 0.9); },
    deal:  function(){ noise(0.05, 1500, 0.22, 1.0); },
    pass:  function(){ tone(210, 0.13, 0.1, 'triangle', 150); },
    error: function(){ tone(110, 0.16, 0.14, 'square'); },
    win:   function(){ [523,659,784,1047].forEach(function(f, k){ setTimeout(function(){ tone(f, 0.16, 0.14, 'triangle'); }, k*95); }); },
    lose:  function(){ [392,330,262].forEach(function(f, k){ setTimeout(function(){ tone(f, 0.2, 0.13, 'triangle'); }, k*130); }); }
  };
})();
globalThis.__engine={Game:Game,aiChoose:aiChoose,AI_W:AI_W,bestMoveRaw:bestMoveRaw};
})(globalThis);
