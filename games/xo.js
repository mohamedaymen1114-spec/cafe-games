/* ============================================================
   إكس أو — XO (three in a row) UI module
   Same shell contract as the other games: cover, options row,
   50-coin entry, fixed win bonus through the server.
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
.xo-root{position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;
  font-family:'Cairo',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#EEF3F7;font-size:15px;
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;direction:rtl;
  background-color:#3A2415;
  background-image:
    radial-gradient(120% 62% at 50% -18%, rgba(255,214,150,.30) 0%, rgba(255,205,140,.10) 38%, rgba(255,200,130,0) 66%),
    radial-gradient(80% 50% at 50% 118%, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 62%),
    repeating-linear-gradient(91deg, rgba(0,0,0,.13) 0px, rgba(0,0,0,.13) 2px, rgba(255,255,255,.045) 2px, rgba(255,255,255,.045) 4px, rgba(0,0,0,.06) 4px, rgba(0,0,0,.06) 9px, rgba(255,255,255,.02) 9px, rgba(255,255,255,.02) 13px),
    repeating-linear-gradient(89deg, rgba(0,0,0,.16) 0px, rgba(0,0,0,0) 26px, rgba(0,0,0,.16) 54px),
    linear-gradient(168deg,#6B4526 0%,#4A2E19 38%,#33200F 72%,#22150A 100%);
  background-blend-mode:normal,normal,overlay,multiply,normal;}
.xo-root *{box-sizing:border-box;}
/* a real cafe room behind the board, the same scene Ludo sits in */
.xo-root{background-color:#120b07 !important;
  background-image:
    linear-gradient(180deg, rgba(8,12,16,.42) 0%, rgba(8,12,16,.66) 62%, rgba(6,9,12,.86) 100%),
    url(assets/style1/ludo/ludo-scene.png) !important;
  background-size:cover,cover !important;background-position:center,center !important;
  background-repeat:no-repeat !important;background-blend-mode:normal,normal !important;}
.xo-root::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:radial-gradient(125% 95% at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,.32) 100%);}
.xo-root>*{position:relative;z-index:1;}
/* ---- lobby ---- */
.xo-home{flex:1;display:flex;flex-direction:column;min-height:0;overflow-y:auto;}
/* ---- game ---- */
.xo-game{position:relative;flex:1;display:flex;flex-direction:column;min-height:0;padding:10px 12px calc(10px + env(safe-area-inset-bottom));}
.xo-game::before{content:"";position:absolute;left:0;right:0;top:0;height:96px;pointer-events:none;z-index:0;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 30%,transparent) 0%,transparent 100%);}
.xo-game > *{position:relative;z-index:1;}
.xo-hud{display:flex;align-items:center;gap:8px;}
.xo-icon-btn{width:40px;height:40px;border-radius:13px;border:1px solid rgba(255,255,255,.1);background:rgba(18,25,34,.85);
  color:#EEF3F7;font-size:19px;cursor:pointer;display:grid;place-items:center;flex:0 0 auto;}
.xo-icon-btn:active{transform:scale(.94);}
.xo-score{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;}
.xo-pill{display:flex;align-items:center;gap:6px;background:rgba(10,15,21,.72);border:1px solid rgba(255,255,255,.1);
  border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:800;}
.xo-pill b{font-family:'Tajawal','Cairo',sans-serif;font-size:16px;}
.xo-pill.xo-turn{border-color:color-mix(in srgb,var(--acc,#F3C56A) 72%,transparent);background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 22%,transparent),color-mix(in srgb,var(--acc,#F3C56A) 6%,transparent));}
.xo-mark{width:16px;height:16px;border-radius:4px;display:grid;place-items:center;font-size:13px;font-weight:800;line-height:1;}
.xo-mark.x{color:#F0715E;} .xo-mark.o{color:#F6E7C8;}
.xo-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:0;}
.xo-stack{display:flex;flex-direction:column;align-items:center;gap:8px;min-height:0;max-width:100%;}
.xo-chat{display:flex;gap:6px;justify-content:center;flex-wrap:nowrap;}
.xo-emo{width:40px;height:34px;border-radius:11px;border:1px solid rgba(255,255,255,.12);background:rgba(12,17,24,.72);
  font-size:17px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;
  font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji","Noto Emoji",sans-serif;}
.xo-emo:active{transform:scale(.93);}
.xo-bub{position:absolute;top:-46px;inset-inline-end:0;z-index:5;pointer-events:none;opacity:0;transform:translateY(4px) scale(.9);
  transition:opacity .18s ease,transform .18s ease;font-size:26px;line-height:1;padding:6px 10px;border-radius:14px;
  background:rgba(10,15,21,.92);border:1px solid rgba(243,197,106,.55);box-shadow:0 6px 16px rgba(0,0,0,.45);
  font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji","Noto Emoji",sans-serif;}
.xo-bub.on{opacity:1;transform:translateY(0) scale(1);}
.xo-bub.me{border-color:rgba(143,231,176,.6);}
.xo-board{position:relative;overflow:visible;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:8px;
  width:min(96vw,58vh,404px);aspect-ratio:1;padding:12px;border-radius:18px;
  background:linear-gradient(165deg,#FBF4E4 0%,#F0E4CB 55%,#E2D2B2 100%);
  border:1px solid #C9A96A;
  box-shadow:inset 0 0 0 5px #FFFFFF, inset 0 0 0 6px rgba(150,124,80,.35),
    inset 0 2px 12px rgba(120,90,50,.18), 0 20px 38px -10px rgba(0,0,0,.72), 0 6px 0 #2A1B0E;}
.xo-cell{position:relative;border-radius:10px;border:1px solid rgba(120,96,60,.28);
  background:linear-gradient(160deg,#FFFDF7,#F3E9D5);
  display:grid;place-items:center;cursor:pointer;overflow:hidden;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -2px 4px rgba(120,90,50,.10);}
.xo-cell:active{transform:scale(.98);}
/* rendered board surface: 1536 render, frame 93, field (138,138)-(1398,1398) = 1260,
   cell 420, marks inside a 408 box */
.xo-board.xo-render{box-sizing:border-box;padding:7.833%;gap:0;border:0;border-radius:14px;
  background-color:#F3EAD3;
  background-image:url(assets/xo/board.webp);
  background-repeat:no-repeat;background-position:center center;background-size:100% 100%;
  box-shadow:0 20px 38px -10px rgba(0,0,0,.72), 0 6px 0 #2A1B0E;}
.xo-board.xo-render .xo-cell{border:0;border-radius:11px;overflow:visible;
  background:linear-gradient(180deg,rgba(255,255,255,.13) 0%,rgba(255,255,255,.02) 42%,rgba(0,0,0,.07) 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.62), inset 0 -2px 0 rgba(90,55,20,.30),
    inset 2px 0 0 rgba(255,255,255,.16), inset -2px 0 0 rgba(90,55,20,.18),
    0 3px 7px rgba(0,0,0,.26);}
.xo-board.xo-render .xo-cell:active{box-shadow:inset 0 2px 6px rgba(0,0,0,.28), inset 0 -1px 0 rgba(255,255,255,.30);}
.xo-board.xo-render .xo-cell img{width:82%;height:82%;object-fit:contain;display:block;filter:drop-shadow(0 5px 7px rgba(0,0,0,.5)) saturate(1.18) contrast(1.05);}
.xo-board.xo-render .xo-cell.xo-win{background:radial-gradient(circle at 50% 50%,rgba(63,160,122,.34),rgba(63,160,122,0) 72%);}
.xo-cell.xo-win{border-color:#3FA07A;background:linear-gradient(160deg,#DFF6EA,#B9E8D2);}
.xo-cell.xo-dead{cursor:default;}
.xo-cell svg{width:64%;height:64%;}
.xo-cell.xo-pop svg{animation:xo-pop .22s cubic-bezier(.2,1.5,.4,1);}
@keyframes xo-pop{from{transform:scale(.55);opacity:0;}to{transform:scale(1);opacity:1;}}
.xo-line{position:absolute;inset:0;pointer-events:none;}
.xo-status{font-size:13px;font-weight:800;color:#F3E3BE;text-align:center;min-height:20px;padding:7px 16px;border-radius:999px;background:rgba(8,12,16,.78);border:1px solid rgba(243,197,106,.34);box-shadow:0 6px 16px rgba(0,0,0,.45);}
.xo-status b{color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.xo-foot{display:flex;gap:8px;margin-top:6px;}
.xo-btn{flex:1;border:0;border-radius:14px;padding:13px;font-family:'Tajawal','Cairo',sans-serif;font-size:15.5px;font-weight:800;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));color:#2A1B04;cursor:pointer;}
.xo-btn.xo-ghost{background:rgba(255,255,255,.07);color:#DCE7F0;border:1px solid rgba(255,255,255,.12);}
.xo-ov{position:absolute;inset:0;z-index:20;display:grid;place-items:end center;padding:18px;background:rgba(4,7,10,.34);}
/* the result sits low so the board and the winning line stay in view */
.xo-card{animation:xoCardIn .26s cubic-bezier(.22,1,.36,1);}
@keyframes xoCardIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}
.xo-line svg{filter:drop-shadow(0 0 9px rgba(255,211,122,.85)) drop-shadow(0 0 18px rgba(255,180,60,.5));}
.xo-card{width:100%;max-width:400px;border-radius:22px;padding:20px;background:linear-gradient(160deg,#1A2430,#121A24);
  border:1px solid rgba(255,255,255,.1);box-shadow:0 24px 60px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:10px;text-align:center;}
.xo-card h2{margin:0;font-family:'Tajawal','Cairo',sans-serif;font-size:22px;}
.xo-card p{margin:0;font-size:13.5px;line-height:1.9;color:#B9C8D4;}
.xo-card .xo-pts{font-size:13px;font-weight:800;color:#FFE2A8;}
.xo-card .xo-list{text-align:right;margin:0;padding:0 18px 0 0;font-size:13px;line-height:2;color:#C7D4DF;}
.xo-card .xo-list li{margin-bottom:2px;}
@media (orientation:landscape) and (max-height:560px){
  .xo-game{padding:6px 10px;position:relative;}
  .xo-foot{position:absolute;inset-inline-start:12px;bottom:10px;width:170px;margin:0;}
  .xo-mid{flex-direction:row;gap:16px;}
  .xo-board{width:min(74vh,46vw);padding:8px;gap:7px;border-radius:18px;}
  .xo-mid{position:relative;justify-content:center;}
  .xo-status{position:static;inset-inline-end:auto;top:auto;transform:none;max-width:none;min-height:0;}
  .xo-cell{border-radius:11px;}
  .xo-status{font-size:12px;}
  .xo-chat{gap:5px;background:rgba(8,12,16,.62);border:1px solid rgba(243,197,106,.22);border-radius:16px;padding:7px 9px;box-shadow:0 8px 20px rgba(0,0,0,.45);}
  .xo-emo{width:34px;height:28px;font-size:15px;border-radius:9px;}
  .xo-bub{font-size:22px;padding:4px 8px;top:6px;inset-inline-end:auto;left:-74px;}
  .xo-stack{gap:8px;max-height:100%;}
  .xo-stack{display:grid;grid-template-columns:1fr auto;grid-template-rows:auto 1fr;align-items:center;justify-items:center;gap:8px 16px;height:100%;max-height:100%;}
  .xo-status{grid-column:1;grid-row:1;align-self:end;}
  .xo-chat{grid-column:1;grid-row:2;align-self:start;}
  .xo-board{grid-column:2;grid-row:1 / span 2;width:auto;height:min(100%,90vh);max-height:90vh;aspect-ratio:1/1;max-width:none;flex:none;}
  .xo-stack{max-height:76vh;align-content:center;}
  .xo-mid{align-items:center;justify-content:center;}
  .xo-status{font-size:12.5px;padding:2px 0 4px;}
  .xo-foot{margin-top:0;align-self:center;min-width:170px;}
}
`;

function injectStyles(){
  if (document.getElementById('xo-styles')) return;
  var s = document.createElement('style');
  s.id = 'xo-styles';
  s.textContent = CSS;
  document.head.appendChild(s);
}
function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

var ENTRY = 0, ENTRY_FEE = 0;
function practiceMode(){ return !!(window.CafeGames && CafeGames.practice && CafeGames.practice.on()); }

var BONUS = { medium: 25, hard: 50 };
var WIN_BONUS = 75;

var S = {
  root:null, ctx:null, homeEl:null, gameEl:null, els:{}, overlay:null,
  board:null, turn:0, over:false, busy:false, winLine:null,
  difficulty:'medium', rounds:3, series:[0,0], mode:'ai', awarded:false, moves:0
};

/* ---------------- sound (its own palette) ---------------- */
var Sound = (function(){
  var ctx = null, on = true;
  function ensure(){
    if (!on) return null;
    try{
      if (!ctx){ var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return ctx;
    }catch(e){ return null; }
  }
  function tone(f, dur, gain, type, to){
    if (window.CafeAudio && window.CafeAudio.tone){ window.CafeAudio.tone(f, dur, gain, type, to); return; }
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(40, to), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur + .02);
  }
  return {
    setOn: function(v){ on = !!v; },
    unlock: function(){ ensure(); },
    place: function(){ tone(520, .07, .09, 'triangle', 660); },
    ai:    function(){ tone(400, .07, .07, 'sine', 330); },
    win:   function(){ [523,659,784,1047].forEach(function(f,i){ setTimeout(function(){ tone(f,.18,.13,'triangle'); }, i*105); }); },
    lose:  function(){ [392,330,262].forEach(function(f,i){ setTimeout(function(){ tone(f,.2,.12,'sine'); }, i*130); }); },
    draw:  function(){ [440,440].forEach(function(f,i){ setTimeout(function(){ tone(f,.16,.1,'sine'); }, i*150); }); }
  };
})();

/* the recorded sounds, through the one audio engine (respects the mute switch) */
if (window.CafeAudio){
  Sound.place = function(){ window.CafeAudio.sfx('place'); };
  Sound.ai = function(){ window.CafeAudio.sfx('step'); };
  Sound.win = function(){ window.CafeAudio.sfx('win'); };
  Sound.lose = function(){ window.CafeAudio.sfx('lose'); };
  Sound.draw = function(){ window.CafeAudio.sfx('draw'); };
}

function coins(){ return (S.ctx && S.ctx.coins) ? S.ctx.coins : { balance:function(){return 999;}, add:function(){}, can:function(){return true;}, topupUrl:function(){return 'https://wa.me/201112494998';} }; }
function openOverlay(card){
  closeOverlay();
  var ov = el('div','xo-ov');
  ov.appendChild(card);
  S.root.appendChild(ov);
  S.overlay = ov;
}
function closeOverlay(){
  if (S.overlay && S.overlay.parentNode) S.overlay.parentNode.removeChild(S.overlay);
  S.overlay = null;
}

/* ---------------- marks + rules ---------------- */
var X_SVG = '<svg viewBox="0 0 100 100" fill="none" stroke="#F0715E" stroke-width="13" stroke-linecap="round"><path d="M25 25 L75 75"/><path d="M75 25 L25 75"/></svg>';
var O_SVG = '<svg viewBox="0 0 100 100" fill="none" stroke="#F6E7C8" stroke-width="12"><circle cx="50" cy="50" r="26"/></svg>';
var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function winnerOf(b){
  for (var i=0;i<LINES.length;i++){
    var L = LINES[i];
    if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[1]] === b[L[2]]) return { who:b[L[0]], line:L };
  }
  return null;
}
function emptyCells(b){ var a=[]; for (var i=0;i<9;i++) if (!b[i]) a.push(i); return a; }

/* ---------------- computer ---------------- */
function pickWin(b, me){
  var e = emptyCells(b);
  for (var i=0;i<e.length;i++){ b[e[i]] = me; var w = winnerOf(b); b[e[i]] = ''; if (w) return e[i]; }
  return -1;
}
function minimax(b, me, turn){
  var w = winnerOf(b);
  if (w) return (w.who === me) ? 10 : -10;
  var e = emptyCells(b);
  if (!e.length) return 0;
  var best = (turn === me) ? -99 : 99;
  for (var i=0;i<e.length;i++){
    b[e[i]] = turn;
    var v = minimax(b, me, turn === 'X' ? 'O' : 'X');
    b[e[i]] = '';
    if (turn === me) { if (v > best) best = v; } else { if (v < best) best = v; }
  }
  return best;
}
function bestMove(b, me){
  var e = emptyCells(b), bestV = -99, moves = [];
  for (var i=0;i<e.length;i++){
    b[e[i]] = me;
    var v = minimax(b, me, me === 'X' ? 'O' : 'X');
    b[e[i]] = '';
    if (v > bestV){ bestV = v; moves = [e[i]]; } else if (v === bestV) moves.push(e[i]);
  }
  return moves[Math.floor(Math.random() * moves.length)];
}
function aiMove(b, level){
  var e = emptyCells(b);
  if (!e.length) return -1;
  if (level === 'easy'){
    if (Math.random() < 0.65){ var w = pickWin(b,'O'); if (w >= 0) return w; }
    return e[Math.floor(Math.random() * e.length)];
  }
  if (level === 'medium'){
    var win = pickWin(b,'O'); if (win >= 0) return win;
    var block = pickWin(b,'X'); if (block >= 0) return block;
    if (!b[4]) return 4;
    var corners = [0,2,6,8].filter(function(i){ return !b[i]; });
    if (corners.length) return corners[Math.floor(Math.random()*corners.length)];
    return e[Math.floor(Math.random() * e.length)];
  }
  if (Math.random() < 0.12) return e[Math.floor(Math.random() * e.length)];
  return bestMove(b, 'O');
}

/* ---------------- lobby ---------------- */
function renderLobby(){
  var h = S.homeEl;
  h.innerHTML = '';
  var bonus = BONUS[S.difficulty] || 25;
  var cv = window.CafeGames.cover({
    photo: 'xo',
    title: 'إكس أو',
    tagline: 'ثلاثة على التوالي · X و O · أول واحد يكمّل صف',
    modes: [
      canResumeBoard() ? { label:'كمّل الجولة اللي فاتت', sub:'نفس اللوحة ونفس الدور زي ما سيبتها',
        icon:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 19v-5h5"/></svg>',
        onClick:function(){ resumeBoard(); } } : null,
      { label:'العب مع الكمبيوتر', primary:true, icon:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 5l6 6M11 5l-6 6"/><circle cx="17" cy="17" r="3.4"/><path d="M4.5 19.5h6"/></svg>',
        sub:'كوينز الدخول تختارها قبل الماتش' + ' · أحسن من ' + S.rounds,
        onClick:function(){ S.mode = 'ai'; startGame(); } },
      { label:'اتنين على نفس الموبايل', icon:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3.5 19c0-2.8 2-4.6 4.5-4.6S12.5 16.2 12.5 19M11.5 19c0-2.8 2-4.6 4.5-4.6S20.5 16.2 20.5 19"/></svg>',
        sub:'بدون كوينز · للتمرين مع صاحبك',
        onClick:function(){ S.mode = 'local'; startGame(true); } }
    ].filter(Boolean),
    difficulty: {
      value: S.difficulty,
      options: [{value:'easy',label:'سهل'},{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
      onChange: function(v){ S.difficulty = v; renderLobby(); }
    },
    optionsRow: {
      label: window.CafeGames.t('opts.rowLabel'),
      summary: function(){
        var o = window.CafeGames.gopts('xo');
        var tb = {green:'أخضر',blue:'أزرق',red:'أحمر',night:'ليلي'}[o.table] || 'أخضر';
        var lv = {easy:'سهل',medium:'متوسط',hard:'صعب'}[o.difficulty || S.difficulty] || 'متوسط';
        return lv + ' · أحسن من ' + (Number(o.rounds) || 3) + ' · طاولة ' + tb;
      },
      onClick: function(){
        window.CafeGames.showGameOptions({
          game:'xo', title:'إعدادات إكس أو',
          difficulties: [{value:'easy',label:'سهل'},{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
          onDifficulty: function(v){ S.difficulty = v; },
          choices: { field:'rounds', label:'عدد الجولات',
            options:[{value:1,label:window.CafeGames.fmtNum(1)},{value:3,label:window.CafeGames.fmtNum(3)},{value:5,label:window.CafeGames.fmtNum(5)}],
            onChange: function(v){ S.rounds = Number(v) || 3; } },
          canResume: canResume, onResume: resumeMatch,
          onClose: renderLobby
        });
      }
    },
    foot: '3 في صف واحد أفقي أو رأسي أو مايل · لو اللوحة اتملت تعادل',
    onRules: showRules
  });
  h.appendChild(cv);
}

function showRules(){
  var card = el('div','xo-card'), ul = el('ul','xo-list');
  card.appendChild(el('h2', null, 'قواعد إكس أو'));
  [
    'اللوحة 3×3، انت X والكمبيوتر O.',
    'اللي يكمّل 3 في صف أفقي أو رأسي أو مايل يكسب الجولة.',
    'لو اللوحة اتملت ومحدش كمّل صف، الجولة تعادل.',
    'الماتش أحسن من 3 جولات، واللي يكسب جولتين ياخد الماتش.',
    'دخول الماتش 50 كوينز، والفوز بيرجّعهم ويزود مكافأة.',
    'وضع الاتنين على نفس الموبايل من غير كوينز، للتمرين.'
  ].forEach(function(t){ ul.appendChild(el('li', null, t)); });
  card.appendChild(ul);
  var ok = el('button','xo-btn','تمام');
  ok.addEventListener('click', closeOverlay);
  card.appendChild(ok);
  openOverlay(card);
}

function showNoCoins(fee){
  var card = el('div','xo-card');
  card.appendChild(el('h2', null, 'الكوينز خلصت'));
  card.appendChild(el('p', null, 'محتاج ' + fee + ' كوينز تدخل بيها، ومعاك ' + coins().balance() + '. الكوينز مجانية — الهدية اليومية بترجع كل يوم.'));
  var a = el('a','xo-btn','اطلب شحن كوينز');
  a.setAttribute('href', coins().topupUrl());
  a.setAttribute('target','_blank');
  a.setAttribute('rel','noopener noreferrer');
  card.appendChild(a);
  var b = el('button','xo-btn xo-ghost','رجوع');
  b.addEventListener('click', closeOverlay);
  card.appendChild(b);
  openOverlay(card);
}

/* ---------------- game ---------------- */
/* ---------------- reactions ---------------- */
var EMO = ['\u{1F600}','\u{1F602}','\u{1F621}','\u{1F62E}','\u{1F44D}','\u2764\uFE0F'];
var AI_CASUAL = ['\u{1F600}','\u{1F44D}','\u{1F602}','\u{1F62E}'];

function bubble(txt, mine){
  if (!S.els.bub) return;
  S.els.bub.textContent = txt;
  S.els.bub.className = 'xo-bub on' + (mine ? ' me' : '');
  clearTimeout(S.bubTimer);
  S.bubTimer = setTimeout(function(){ if (S.els.bub) S.els.bub.className = 'xo-bub'; }, 2200);
}
function aiSay(txt, delay){
  setTimeout(function(){ if (!S.over || S.aiLine) bubble(txt, false); }, delay || 700);
}
function playerEmoji(e){
  bubble(e, true);
  var reply = AI_CASUAL[Math.floor(Math.random() * AI_CASUAL.length)];
  setTimeout(function(){ bubble(reply, false); }, 900);
}

function setStatus(t){ if (practiceMode() && t) t = 'تدريب · ' + t; if (S.els.status) S.els.status.textContent = t; }

function paint(){
  saveBoard();
  var b = S.board || [];
  for (var i=0;i<9;i++){
    var c = S.els.cells[i]; if (!c) continue;
    var v = b[i];
    c.innerHTML = v === 'X' ? '<img src="assets/xo/x.webp" alt="">' : (v === 'O' ? '<img src="assets/xo/o.webp" alt="">' : '');
    c.classList.toggle('xo-dead', !!v || S.over);
  }
  if (S.els.pillX) S.els.pillX.classList.toggle('xo-turn', !S.over && S.turn === 0);
  if (S.els.pillO) S.els.pillO.classList.toggle('xo-turn', !S.over && S.turn === 1 && S.mode === 'ai');
  if (S.els.scoreX) S.els.scoreX.textContent = String(S.series[0]);
  if (S.els.scoreO) S.els.scoreO.textContent = String(S.series[1]);
  if (S.els.line) S.els.line.innerHTML = S.winLine ? winLineSvg(S.winLine) : '';
}

function center(i){
  var col = i % 3, row = Math.floor(i / 3);
  return { x: 16.667 + col * 33.333, y: 16.667 + row * 33.333 };
}
function winLineSvg(line){
  var a = center(line[0]), b = center(line[2]);
  return '<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="width:100%;height:100%">'
    + '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(120,70,10,.55)" stroke-width="9" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
    + '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#FFD37A" stroke-width="5" stroke-linecap="round" vector-effect="non-scaling-stroke"/>'
    + '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="rgba(255,247,220,.95)" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
}

function markCells(line){
  line.forEach(function(i){ if (S.els.cells[i]) S.els.cells[i].classList.add('xo-win'); });
}

function startGame(free){
  closeOverlay();
  if (practiceMode()) free = true;
  if (!free && S.mode === 'ai' && !S.paidIn && window.CafeGames && CafeGames.pickStake){
    return CafeGames.pickStake('xo', S.difficulty, function(stake){ S.stake = stake; S.paidIn = true; startGame(true); });
  }
  if (!free && S.mode === 'ai'){
    var fee = S.stake || 0;
    S.paidIn = false;
    if (fee && !(window.CafeGames && CafeGames.chargeEntry && CafeGames.chargeEntry(fee))){ showNoCoins(fee); return; }
    S.series = [0,0];
    clearSaved();
  }
  if (S.mode === 'local') S.series = [0,0];
  S.awarded = false;
  WIN_BONUS = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
  S.board = ['','','','','','','','',''];
  S.turn = 0; S.over = false; S.busy = false; S.winLine = null; S.moves = 0;
  for (var i=0;i<9;i++){ S.els.cells[i].classList.remove('xo-win','xo-pop','xo-dead'); }
  S.homeEl.style.display = 'none';
  S.gameEl.style.display = '';
  Sound.unlock();
  paint();
  setStatus(S.mode === 'local' ? 'X يبدأ' : 'دورك');
}

function onCell(i){
  if (S.over || S.busy) return;
  if (S.mode === 'ai' && S.turn !== 0) return;
  if (S.board[i]) return;
  place(i, S.turn === 0 ? 'X' : 'O');
}

function place(i, who){
  if (S.over || S.board[i]) return;
  S.board[i] = who; S.moves++;
  paint();
  S.els.cells[i].classList.add('xo-pop');
  if (who === 'X') Sound.place(); else Sound.ai();
  var w = winnerOf(S.board);
  if (w){ S.winLine = w.line; markCells(w.line); paint(); return roundEnd(w.who, w.line); }
  if (!emptyCells(S.board).length){ paint(); return roundEnd('', null); }
  S.turn = who === 'X' ? 1 : 0;
  paint();
  if (S.mode === 'ai' && S.turn === 1) aiTurn();
  else setStatus(S.mode === 'local' ? (S.turn === 0 ? 'دور X' : 'دور O') : 'دورك');
}

function aiTurn(){
  S.busy = true;
  setStatus('دور خصمك...');
  setTimeout(function(){
    S.busy = false;
    if (S.over || !S.board) return;
    var i = aiMove(S.board.slice(), S.difficulty);
    if (i >= 0){
      place(i, 'O');
      if (!S.over) setStatus('دورك');
      if (S.mode === 'ai' && !S.over && Math.random() < 0.3){
        setTimeout(function(){ if (!S.over) bubble(AI_CASUAL[Math.floor(Math.random() * AI_CASUAL.length)], false); }, 500);
      }
    } else setStatus('دورك');
  }, 340);
}

function roundEnd(who, line){
  S.over = true;
  var need = Math.ceil((S.rounds || 3) / 2);
  if (who === 'X') S.series[0]++;
  else if (who === 'O') S.series[1]++;
  paint();
  setStatus(who === 'X' ? 'كمّلت الصف! كسبت الجولة' : (who === 'O' ? 'الكمبيوتر كسب الجولة' : 'تعادل — اللوحة اتملت'));
  if (who === 'X') Sound.win(); else if (who === 'O') Sound.lose(); else Sound.draw();
  if (S.mode === 'ai'){
    if (who === 'O') aiSay('\u{1F602}', 260);
    else if (who === 'X') aiSay('\u{1F62E}', 260);
    else aiSay('\u{1F44D}', 260);
  }

  var played = S.series[0] + S.series[1];
  var decided = S.series[0] >= need || S.series[1] >= need || played >= (S.rounds || 3);
  if (!decided) saveSeries();
  setTimeout(function(){ showRound(who, decided, need); }, 900);
}

function showRound(who, decided, need){
  var card = el('div','xo-card');
  var won = S.series[0] > S.series[1];
  if (!decided){
    card.appendChild(el('h2', null, who === 'X' ? 'كسبت الجولة' : (who === 'O' ? 'خسرت الجولة' : 'تعادل')));
    card.appendChild(el('p', null, 'النتيجة ' + S.series[0] + ' — ' + S.series[1] + ' · الجولة ' + (S.series[0] + S.series[1] + 1) + ' من ' + S.rounds));
    var next = el('button','xo-btn','الجولة الجاية');
    next.addEventListener('click', function(){ nextRound(); });
    card.appendChild(next);
  } else {
    if (S.mode === 'ai' && !S.awarded){
      S.awarded = true;
      clearSaved();
      var outcome = S.series[0] > S.series[1] ? 'win' : (S.series[0] === S.series[1] ? 'draw' : 'loss');
      if (practiceMode()) { /* training: nothing is charged and nothing is paid */ }
      else if (window.CafeGames && window.CafeGames.settleGame) { if (window.CafeGames.recordResult) window.CafeGames.recordResult('xo', outcome);
        window.CafeGames.settleGame('xo', S.difficulty, outcome, S.stake); }
      else if (outcome === 'win') coins().add(WIN_BONUS);
    }
    card.appendChild(el('h2', null, S.mode === 'local' ? (won ? 'إكس كسب' : 'أو كسب') : (won ? 'كسبت الماتش' : (S.series[0] === S.series[1] ? 'تعادل' : 'خسرت الماتش'))));
    if (S.mode === 'ai'){
      card.appendChild(el('div','xo-pts', practiceMode() ? 'تدريب · مفيش كوينز اتحركت · رصيدك ' + coins().balance()
        : (won ? 'كسبت ' + WIN_BONUS + ' كوينز (الدخول رجع + المكافأة)' : (S.series[0] === S.series[1] ? 'تعادل — الدخول بيرجع' : 'خسرت كوينز الدخول ' + (S.stake || 0))) + ' · رصيدك ' + coins().balance()));
    } else {
      card.appendChild(el('div','xo-pts', 'النتيجة ' + S.series[0] + ' — ' + S.series[1]));
    }
    var again = el('button','xo-btn','لعبة جديدة');
    again.addEventListener('click', function(){ startGame(S.mode !== 'ai'); });
    card.appendChild(again);
    if (window.CafeGames && window.CafeGames.presenter){
      try { window.CafeGames.presenter.say(won ? 'مبروك! كمّلت الصف' : 'قربت! جرب تاني', won ? 'win' : 'lose'); } catch(e){}
    }
  }
  var home = el('button','xo-btn xo-ghost','الألعاب');
  home.addEventListener('click', function(){ closeOverlay(); if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  card.appendChild(home);
  openOverlay(card);
}

function nextRound(){
  closeOverlay();
  S.board = ['','','','','','','','',''];
  S.turn = 0; S.over = false; S.busy = false; S.winLine = null;
  for (var i=0;i<9;i++) S.els.cells[i].classList.remove('xo-win','xo-pop','xo-dead');
  paint();
  setStatus(S.mode === 'local' ? 'X يبدأ' : 'دورك');
}

var SAVE_KEY = 'xo-saved';
/* the rendered board surface. Flip to false to fall back to the CSS board. */
var RENDER_BOARD = true;
var BOARD_KEY = 'xo-board';

/* The round itself, so a closed app or a dropped connection does not lose it. */
function saveBoard(){
  try {
    if (!S.board || S.over){ store(BOARD_KEY, null); return; }
    store(BOARD_KEY, {
      board: S.board.slice(), turn: S.turn, moves: S.moves, mode: S.mode,
      difficulty: S.difficulty, rounds: S.rounds, series: (S.series || [0,0]).slice()
    });
  } catch(e){}
}
function savedBoard(){ try { return store(BOARD_KEY); } catch(e){ return null; } }
function canResumeBoard(){ var d = savedBoard(); return !!(d && d.board); }
function resumeBoard(){
  var d = savedBoard();
  if (!d){ if (window.CafeGames) window.CafeGames.notice('مفيش جولة محفوظة'); return; }
  S.mode = d.mode === 'local' ? 'local' : 'ai';
  S.difficulty = d.difficulty || S.difficulty;
  S.rounds = Number(d.rounds) || 3;
  S.series = [Number(d.series && d.series[0]) || 0, Number(d.series && d.series[1]) || 0];
  startGame(true);
  S.board = d.board.slice();
  S.turn = Number(d.turn) || 0;
  S.moves = Number(d.moves) || 0;
  S.over = false;
  paint();
  setStatus(S.mode === 'local' ? (S.turn === 0 ? 'X يلعب' : 'O يلعب') : (S.turn === 0 ? 'دورك' : 'دور الكمبيوتر'));
  if (S.mode === 'ai' && S.turn === 1) setTimeout(aiTurn, 600);
}
function saveSeries(){ try { store(SAVE_KEY, { rounds:S.rounds, difficulty:S.difficulty, series:S.series.slice(), mode:S.mode }); } catch(e){} }
function clearSaved(){ try { store(SAVE_KEY, null); store(BOARD_KEY, null); } catch(e){} }
function canResume(){
  try { var d = store(SAVE_KEY); return !!(d && d.series && (d.series[0] + d.series[1]) > 0); } catch(e){ return false; }
}
function resumeMatch(){
  var d = store(SAVE_KEY);
  if (!d){ if (window.CafeGames) window.CafeGames.notice('مفيش ماتش محفوظ'); return; }
  S.rounds = Number(d.rounds) || 3;
  S.difficulty = d.difficulty || S.difficulty;
  S.mode = d.mode === 'local' ? 'local' : 'ai';
  S.series = [Number(d.series[0]) || 0, Number(d.series[1]) || 0];
  startGame(true);
  paint();
}

/* ---------------- mount ---------------- */
function mountModule(host, ctx){
  injectStyles();
  S.root = host;
  S.ctx = ctx || {};
  Sound.setOn((ctx && ctx.settings && ctx.settings.sound) !== false);
  if (window.CafeGames && window.CafeGames.gopts){
    var go = window.CafeGames.gopts('xo');
    if (go.difficulty) S.difficulty = go.difficulty;
    S.rounds = Number(go.rounds) || 3;
    window.CafeGames.applyTable(go.table);
  }
  host.classList.add('xo-root');
  host.setAttribute('dir','rtl');
  host.innerHTML = '';

  S.homeEl = el('div','xo-home');
  S.gameEl = el('div','xo-game');
  S.gameEl.style.display = 'none';

  var hud = el('div','xo-hud');
  var back = el('button','xo-icon-btn','‹');
  back.setAttribute('aria-label','رجوع');
  back.addEventListener('click', function(){ if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  hud.appendChild(back);
  if (window.CafeGames && CafeGames.avatarNode){ try { hud.appendChild(CafeGames.avatarNode(null,'ava-node')); } catch(e){} }

  var score = el('div','xo-score');
  var px = el('div','xo-pill');
  px.appendChild(el('span','xo-mark x','X'));
  px.appendChild(el('b','xo-mark x','0'));
  var py = el('div','xo-pill');
  py.appendChild(el('span','xo-mark o','O'));
  py.appendChild(el('b','xo-mark o','0'));
  S.els.scoreX = px.querySelector('b');
  S.els.scoreO = py.querySelector('b');
  S.els.pillX = px; S.els.pillO = py;
  score.appendChild(px); score.appendChild(py);
  hud.appendChild(score);
  S.gameEl.appendChild(hud);

  var mid = el('div','xo-mid');
  var board = el('div','xo-board' + (RENDER_BOARD ? ' xo-render' : ''));
  S.els.cells = [];
  for (var i=0;i<9;i++){
    (function(idx){
      var c = el('div','xo-cell');
      c.addEventListener('click', function(){ onCell(idx); });
      board.appendChild(c);
      S.els.cells.push(c);
    })(i);
  }
  S.els.line = el('div','xo-line');
  board.appendChild(S.els.line);
  S.els.bub = el('div','xo-bub','');
  board.appendChild(S.els.bub);
  S.els.status = el('div','xo-status','');
  var stack = el('div','xo-stack');
  stack.appendChild(S.els.status);
  stack.appendChild(board);
  var chat = el('div','xo-chat');
  EMO.forEach(function(e){
    var b = el('button','xo-emo',e);
    b.setAttribute('type','button');
    b.addEventListener('click', function(){ playerEmoji(e); });
    chat.appendChild(b);
  });
  stack.appendChild(chat);
  mid.appendChild(stack);
  S.gameEl.appendChild(mid);

  var foot = el('div','xo-foot');
  var restart = el('button','xo-btn xo-ghost','جولة جديدة');
  restart.addEventListener('click', function(){ startGame(true); });
  foot.appendChild(restart);
  S.gameEl.appendChild(foot);

  host.appendChild(S.homeEl);
  host.appendChild(S.gameEl);
  renderLobby();
  return { destroy: function(){ closeOverlay(); S.board = null; } };
}

if (typeof window !== 'undefined' && window.CafeGames){
  window.CafeGames.register({
    id: 'xo',
    name: 'إكس أو',
    art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l6 6M10 4L4 10"/><circle cx="17" cy="16.5" r="4"/><path d="M4 19.5h6"/></svg>',
    tagline: 'ثلاثة على التوالي · X و O',
    mount: mountModule
  });
}
if (typeof window !== 'undefined') window.XOGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
