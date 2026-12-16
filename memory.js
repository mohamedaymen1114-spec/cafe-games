/* ============================================================
   لعبة الذاكرة — memory match
   Same shell contract as the other games: photographic cover,
   options row, 50-coin entry, fixed win bonus through the server.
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
.mm-root{position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;
  font-family:'Cairo',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:#F2EFE6;font-size:15px;
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;direction:rtl;
  background-color:#2E1C10;}
.mm-root *{box-sizing:border-box;}
.mm-root::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:radial-gradient(125% 95% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,.34) 100%);}
.mm-root>*{position:relative;z-index:1;}
.mm-home{flex:1;display:flex;flex-direction:column;min-height:0;overflow-y:auto;}
.mm-game{position:relative;flex:1;display:flex;flex-direction:column;min-height:0;padding:10px 12px calc(10px + env(safe-area-inset-bottom));}
.mm-game::before{content:"";position:absolute;left:0;right:0;top:0;height:96px;pointer-events:none;z-index:0;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 30%,transparent) 0%,transparent 100%);}
.mm-game > *{position:relative;z-index:1;}
.mm-hud{display:flex;align-items:center;gap:8px;}
.mm-icon-btn{width:40px;height:40px;border-radius:13px;border:1px solid rgba(255,255,255,.12);background:rgba(26,17,10,.82);
  color:#F2EFE6;font-size:19px;cursor:pointer;display:grid;place-items:center;flex:0 0 auto;}
.mm-icon-btn:active{transform:scale(.94);}
.mm-stats{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;}
.mm-pill{display:flex;align-items:center;gap:6px;background:rgba(18,11,6,.74);border:1px solid rgba(255,255,255,.12);
  border-radius:999px;padding:6px 12px;font-size:12px;font-weight:800;color:#E9E2D4;}
.mm-pill b{font-family:'Tajawal','Cairo',sans-serif;font-size:15px;color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.mm-pill.mm-warn{border-color:rgba(240,113,94,.8);background:rgba(74,20,12,.8);}
.mm-pill.mm-warn b{color:#FFB4A5;}
.mm-mid{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;min-height:0;}
.mm-status{font-size:13px;font-weight:800;color:#E4DCCB;text-align:center;min-height:20px;}
.mm-status b{color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.mm-board{position:relative;display:grid;grid-template-columns:repeat(var(--mm-cols),1fr);
  gap:8px;padding:10px;border-radius:22px;aspect-ratio:var(--mm-ar);
  width:min(94vw, calc(58vh * var(--mm-ar)), 430px);
  background:linear-gradient(160deg,rgba(30,20,13,.72),rgba(14,9,5,.82));
  border:1px solid rgba(255,255,255,.1);box-shadow:0 18px 40px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.07);}
.mm-card{position:relative;border-radius:12px;cursor:pointer;background:transparent;border:0;padding:0;
  aspect-ratio:1;}
.mm-face{position:absolute;inset:0;border-radius:12px;display:grid;place-items:center;overflow:hidden;
  transition:opacity .14s ease,transform .2s ease;}
.mm-back{background:linear-gradient(160deg,#2F5A42,#152F22);border:1.5px solid rgba(203,164,76,.85);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 3px 8px rgba(0,0,0,.4);}
.mm-back::before{content:"";position:absolute;inset:14%;border-radius:7px;
  background-image:repeating-linear-gradient(45deg,rgba(206,168,82,.5) 0 2px,transparent 2px 12px),
    repeating-linear-gradient(-45deg,rgba(206,168,82,.5) 0 2px,transparent 2px 12px);
  opacity:.55;}
.mm-back::after{content:"";position:absolute;width:26%;height:26%;transform:rotate(45deg);
  background:rgba(206,168,82,.9);border-radius:2px;}
.mm-front{opacity:0;transform:scale(.84);background:linear-gradient(170deg,#FBF4E3,#E7D6B7);
  border:1.5px solid rgba(196,164,108,.95);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 3px 8px rgba(0,0,0,.35);}
.mm-front svg{width:66%;height:66%;}
.mm-card.mm-up .mm-front{opacity:1;transform:scale(1);}
.mm-card.mm-up .mm-back{opacity:0;transform:scale(.84);}
.mm-card.mm-done .mm-front{background:linear-gradient(170deg,#EAF6EA,#CBE6CC);border-color:rgba(143,231,176,.95);}
.mm-card.mm-done .mm-front svg{animation:mm-pop .3s ease;}
@keyframes mm-pop{0%{transform:scale(1);}45%{transform:scale(1.16);}100%{transform:scale(1);}}
.mm-foot{display:flex;gap:8px;margin-top:6px;}
.mm-btn{flex:1;border:0;border-radius:14px;padding:13px;font-family:'Tajawal','Cairo',sans-serif;font-size:15.5px;font-weight:800;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));color:#2A1B04;cursor:pointer;}
.mm-btn.mm-ghost{background:rgba(255,255,255,.08);color:#EDE6D8;border:1px solid rgba(255,255,255,.14);}
.mm-ov{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:18px;background:rgba(6,4,2,.74);}
.mm-sheet{width:100%;max-width:400px;border-radius:22px;padding:20px;background:linear-gradient(160deg,#241811,#150E09);
  border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 60px rgba(0,0,0,.6);display:flex;flex-direction:column;gap:10px;text-align:center;}
.mm-sheet h2{margin:0;font-family:'Tajawal','Cairo',sans-serif;font-size:22px;color:#FFE3A8;}
.mm-sheet p{margin:0;font-size:13.5px;line-height:1.9;color:#C6BCAB;}
.mm-sheet .mm-pts{font-size:13px;font-weight:800;color:#FFE2A8;}
.mm-sheet .mm-list{text-align:right;margin:0;padding:0 18px 0 0;font-size:13px;line-height:2;color:#D3C9B7;}
.mm-sheet .mm-list li{margin-bottom:2px;}
@media (orientation:landscape) and (max-height:560px){
  .mm-game{padding:6px 10px;position:relative;}
  .mm-mid{position:relative;flex-direction:column;gap:8px;justify-content:center;align-items:center;}
  .mm-board{width:min(68vh,52vw,430px);gap:6px;padding:7px;border-radius:16px;}
  .mm-status{position:static;transform:none;max-width:62vw;font-size:12px;min-height:16px;}
  .mm-foot{position:static;width:auto;margin:0;display:flex;gap:8px;justify-content:center;}
  .mm-btn{flex:0 0 auto;padding:9px 20px;font-size:13.5px;border-radius:11px;}
  .mm-card,.mm-face{border-radius:9px;}
}
`;

function injectStyles(){
  if (document.getElementById('mm-styles')) return;
  var s = document.createElement('style');
  s.id = 'mm-styles';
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

var GRIDS = {
  easy:   { cols:3, rows:4, pairs:6,  time:90,  bonus:25 },
  medium: { cols:4, rows:4, pairs:8,  time:120, bonus:25 },
  hard:   { cols:5, rows:4, pairs:10, time:150, bonus:50 }
};

/* coffee-house props, drawn once and reused on every card */
var MOTIF = {
  cup:    '<svg viewBox="0 0 100 100" fill="none"><path d="M24 34h44v26a22 22 0 0 1-22 22h0a22 22 0 0 1-22-22z" fill="#6B3F22"/><path d="M68 40h6a11 11 0 0 1 0 22h-6" stroke="#6B3F22" stroke-width="7"/><ellipse cx="46" cy="34" rx="22" ry="7" fill="#8A5530"/><ellipse cx="46" cy="34" rx="15" ry="4.4" fill="#3B2113"/><rect x="22" y="80" width="48" height="6" rx="3" fill="#C4A46C"/></svg>',
  bean:   '<svg viewBox="0 0 100 100" fill="none"><ellipse cx="50" cy="50" rx="26" ry="34" transform="rotate(-22 50 50)" fill="#5C3520"/><path d="M34 26c14 12 18 34 10 52" stroke="#2E1A0E" stroke-width="6" stroke-linecap="round"/><ellipse cx="62" cy="44" rx="6" ry="12" transform="rotate(-22 62 44)" fill="#7A4A2B" opacity=".7"/></svg>',
  sugar:  '<svg viewBox="0 0 100 100" fill="none"><path d="M28 40l24-14 24 14-24 14z" fill="#FFFDF7"/><path d="M28 40v22l24 14V54z" fill="#E8E0CE"/><path d="M76 40v22L52 76V54z" fill="#D6CBB4"/><path d="M36 46l12-7 12 7-12 7z" fill="#F6F1E4" opacity=".8"/></svg>',
  saucer: '<svg viewBox="0 0 100 100" fill="none"><ellipse cx="50" cy="62" rx="34" ry="14" fill="#B98F52"/><ellipse cx="50" cy="58" rx="34" ry="14" fill="#D9B072"/><ellipse cx="50" cy="56" rx="24" ry="9" fill="#8A5A32"/><path d="M20 58c6 10 54 10 60 0" stroke="#F1DCB0" stroke-width="3" fill="none"/></svg>',
  dice:   '<svg viewBox="0 0 100 100" fill="none"><rect x="20" y="20" width="60" height="60" rx="12" fill="#F6EEDC"/><rect x="20" y="20" width="60" height="60" rx="12" stroke="#B99C68" stroke-width="3"/><circle cx="36" cy="36" r="6" fill="#3B2A18"/><circle cx="64" cy="64" r="6" fill="#3B2A18"/><circle cx="50" cy="50" r="6" fill="#B03A2B"/></svg>',
  domino: '<svg viewBox="0 0 100 100" fill="none"><rect x="24" y="16" width="52" height="68" rx="8" fill="#F3E8CE"/><rect x="24" y="16" width="52" height="68" rx="8" stroke="#C0A470" stroke-width="3"/><path d="M24 50h52" stroke="#C0A470" stroke-width="3"/><circle cx="40" cy="34" r="6" fill="#2F2116"/><circle cx="60" cy="34" r="6" fill="#2F2116"/><circle cx="40" cy="66" r="6" fill="#2F2116"/><circle cx="60" cy="66" r="6" fill="#2F2116"/><circle cx="50" cy="66" r="6" fill="#B03A2B"/></svg>',
  star:   '<svg viewBox="0 0 100 100" fill="none"><path d="M50 14l10.4 22.6 24.6 3.2-18 17.2 4.6 24.6L50 69.6 28.4 81.6 33 57 15 39.8l24.6-3.2z" fill="#D9A648"/><path d="M50 26l7 15.2 16.6 2.2-12.2 11.6 3.2 16.6L50 63.4 35.4 71.6l3.2-16.6L26.4 43.4 43 41.2z" fill="#F6DDA6"/></svg>',
  lantern:'<svg viewBox="0 0 100 100" fill="none"><path d="M50 12v10" stroke="#B08A46" stroke-width="5"/><path d="M34 22h32l-4 8H38z" fill="#C79B4E"/><path d="M36 30h28l6 40H30z" fill="#D9A648" opacity=".85"/><path d="M42 34h16l4 30H38z" fill="#FFE9B8"/><path d="M30 70h40l-5 10H35z" fill="#C79B4E"/><path d="M50 82v6" stroke="#B08A46" stroke-width="4"/></svg>',
  spoon:  '<svg viewBox="0 0 100 100" fill="none"><ellipse cx="50" cy="30" rx="17" ry="21" fill="#CFD6DB"/><ellipse cx="50" cy="30" rx="11" ry="14" fill="#9AA5AC"/><path d="M50 50v34" stroke="#CFD6DB" stroke-width="9" stroke-linecap="round"/><path d="M50 52v28" stroke="#F2F6F8" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>',
  rose:   '<svg viewBox="0 0 100 100" fill="none"><circle cx="50" cy="40" r="20" fill="#A8372F"/><circle cx="50" cy="40" r="13" fill="#C94A3E"/><circle cx="50" cy="40" r="6" fill="#8E2A24"/><path d="M50 60v24" stroke="#3F6B3A" stroke-width="5"/><path d="M50 70c-10 0-16-6-18-12 10-1 16 4 18 12z" fill="#4A7C42"/><path d="M50 78c10 0 16-6 18-12-10-1-16 4-18 12z" fill="#4A7C42"/></svg>'
};
var KEYS = Object.keys(MOTIF);

var S = {
  root:null, ctx:null, homeEl:null, gameEl:null, els:{}, overlay:null,
  difficulty:'medium', grid:null, layout:[], up:[], matched:[], busy:false,
  over:false, moves:0, left:0, timer:null, awarded:false, started:0
};

/* ---------------- sound (its own palette) ---------------- */
var Sound = (function(){
  var actx = null, on = true;
  function ensure(){
    if (!on) return null;
    try{
      if (!actx){ var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
      if (actx.state === 'suspended' && actx.resume) actx.resume();
      return actx;
    }catch(e){ return null; }
  }
  function tone(f, dur, gain, type, to){
    if (window.CafeAudio && window.CafeAudio.tone){ window.CafeAudio.tone(f, dur, gain, type, to); return; }
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, c.currentTime);
    if (to) o.frequency.exponentialRampToValueAtTime(Math.max(60, to), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + dur + .02);
  }
  return {
    setOn: function(v){ on = !!v; },
    unlock: function(){ ensure(); },
    flip: function(){ tone(660, .06, .07, 'sine', 880); },
    match: function(){ tone(784, .12, .1, 'triangle'); setTimeout(function(){ tone(1046,.16,.1,'triangle'); }, 90); },
    miss: function(){ tone(300, .12, .08, 'sine', 220); },
    win: function(){ [523,659,784,1047,1319].forEach(function(f,i){ setTimeout(function(){ tone(f,.18,.12,'triangle'); }, i*95); }); },
    lose: function(){ [392,330,262,196].forEach(function(f,i){ setTimeout(function(){ tone(f,.22,.11,'sine'); }, i*140); }); }
  };
})();

/* the recorded sounds, through the one audio engine (respects the mute switch) */
if (window.CafeAudio){
  Sound.flip = function(){ window.CafeAudio.sfx('flip'); };
  Sound.match = function(){ window.CafeAudio.sfx('match'); };
  Sound.miss = function(){ window.CafeAudio.sfx('miss'); };
  Sound.win = function(){ window.CafeAudio.sfx('win'); };
  Sound.lose = function(){ window.CafeAudio.sfx('lose'); };
}

function coins(){ return (S.ctx && S.ctx.coins) ? S.ctx.coins : { balance:function(){return 999;}, add:function(){}, can:function(){return true;}, topupUrl:function(){return 'https://wa.me/201112494998';} }; }
function openOverlay(card){
  closeOverlay();
  var ov = el('div','mm-ov');
  ov.appendChild(card);
  S.root.appendChild(ov);
  S.overlay = ov;
}
function closeOverlay(){
  if (S.overlay && S.overlay.parentNode) S.overlay.parentNode.removeChild(S.overlay);
  S.overlay = null;
}

/* ---------------- lobby ---------------- */
function renderLobby(){
  var h = S.homeEl;
  h.innerHTML = '';
  var g = GRIDS[S.difficulty] || GRIDS.medium;
  var cv = window.CafeGames.cover({
    photo: 'memory',
    title: 'لعبة الذاكرة',
    tagline: 'اقلب كرتين · لاقي كل زوج · اخلّص قبل الوقت',
    modes: [
      canResume() ? { label:'كمّل اللعبة اللي فاتت', sub:'نفس الكروت ونفس الوقت اللي فاضل',
        icon:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 12a8 8 0 1 1 2.4 5.7"/><path d="M4 19v-5h5"/></svg>',
        onClick:function(){ resumeMatch(); } } : null,
      { label:'ابدأ اللعب', primary:true,
        icon:'<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="5" width="9" height="14" rx="2"/><rect x="12" y="5" width="9" height="14" rx="2"/></svg>',
        sub:'كوينز الدخول تختارها قبل الماتش' + ' · ' + g.pairs + ' أزواج · ' + g.time + ' ثانية',
        onClick:function(){ startGame(); } }
    ].filter(Boolean),
    difficulty: {
      value: S.difficulty,
      options: [{value:'easy',label:'سهل'},{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
      onChange: function(v){ S.difficulty = v; renderLobby(); }
    },
    optionsRow: {
      label: window.CafeGames.t('opts.rowLabel'),
      summary: function(){
        var o = window.CafeGames.gopts('memory');
        var tb = {green:'أخضر',blue:'أزرق',red:'أحمر',night:'ليلي'}[o.table] || 'أخضر';
        var lv = {easy:'سهل',medium:'متوسط',hard:'صعب'}[o.difficulty || S.difficulty] || 'متوسط';
        var gg = GRIDS[o.difficulty || S.difficulty] || GRIDS.medium;
        return lv + ' · ' + gg.pairs + ' أزواج · طاولة ' + tb;
      },
      onClick: function(){
        window.CafeGames.showGameOptions({
          game:'memory', title:'إعدادات لعبة الذاكرة',
          difficulties: [{value:'easy',label:'سهل'},{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
          onDifficulty: function(v){ S.difficulty = v; },
          canResume: canResume, onResume: resumeMatch,
          onClose: renderLobby
        });
      }
    },
    foot: 'اقلب كرتين في الدور · لو الاتنين زي بعض يفضلوا مكشوفين · اخلّص كل الأزواج قبل ما الوقت يخلص',
    onRules: showRules
  });
  h.appendChild(cv);
}

function showRules(){
  var card = el('div','mm-sheet');
  card.appendChild(el('h2', null, 'قواعد لعبة الذاكرة'));
  var ul = el('ul','mm-list');
  [
    'كل الكروت مقلوبة، وكل شكل ليه كرتين متطابقين.',
    'كل دور بتقلب كرتين: لو متطابقين بيفضلوا مكشوفين.',
    'لو مش متطابقين بيرجعوا مقلوبين تاني بعد لحظة.',
    'بتكسب لما تلاقي كل الأزواج قبل ما الوقت يخلص.',
    'دخول اللعبة ٥٠ كوينز، والفوز بيرجّعهم ويزود مكافأة.',
    'المستوى بيحدد عدد الأزواج والوقت: سهل ٦ أزواج، متوسط ٨، صعب ١٠.'
  ].forEach(function(t){ ul.appendChild(el('li', null, t)); });
  card.appendChild(ul);
  var ok = el('button','mm-btn','تمام');
  ok.addEventListener('click', closeOverlay);
  card.appendChild(ok);
  openOverlay(card);
}

function showNoCoins(fee){
  var card = el('div','mm-sheet');
  card.appendChild(el('h2', null, 'الكوينز خلصت'));
  card.appendChild(el('p', null, 'محتاج ' + fee + ' كوينز تدخل بيها، ومعاك ' + coins().balance() + '. الكوينز مجانية — الهدية اليومية بترجع كل يوم.'));
  var a = el('a','mm-btn','اطلب شحن كوينز');
  a.setAttribute('href', coins().topupUrl());
  a.setAttribute('target','_blank');
  a.setAttribute('rel','noopener noreferrer');
  card.appendChild(a);
  var b = el('button','mm-btn mm-ghost','رجوع');
  b.addEventListener('click', closeOverlay);
  card.appendChild(b);
  openOverlay(card);
}

/* ---------------- game ---------------- */
function setStatus(t){ if (practiceMode() && t) t = 'تدريب · ' + t; if (S.els.status) S.els.status.textContent = t; }

function fmtTime(sec){
  sec = Math.max(0, Math.round(sec));
  var m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function paintStats(){
  if (S.els.moves) S.els.moves.textContent = String(S.moves);
  if (S.els.time) S.els.time.textContent = fmtTime(S.left);
  if (S.els.timePill) S.els.timePill.classList.toggle('mm-warn', S.left <= 15 && !S.over);
  if (S.els.pairs) S.els.pairs.textContent = String(matchedCount() / 2) + '/' + (S.grid ? S.grid.pairs : 0);
}

function matchedCount(){
  var n = 0;
  for (var i=0;i<S.matched.length;i++) if (S.matched[i]) n++;
  return n;
}

function buildBoard(){
  var g = S.grid;
  var board = S.els.board;
  board.innerHTML = '';
  board.style.setProperty('--mm-cols', String(g.cols));
  board.style.setProperty('--mm-ar', String(g.cols / g.rows));
  S.els.cards = [];
  for (var i=0;i<S.layout.length;i++){
    (function(idx){
      var c = el('button','mm-card');
      c.setAttribute('type','button');
      c.setAttribute('aria-label','كرت ' + (idx + 1));
      var back = el('div','mm-face mm-back');
      var front = el('div','mm-face mm-front');
      front.innerHTML = MOTIF[S.layout[idx]] || MOTIF.cup;
      c.appendChild(back); c.appendChild(front);
      c.addEventListener('click', function(){ onFlip(idx); });
      board.appendChild(c);
      S.els.cards.push(c);
    })(i);
  }
  syncBoard();
}

function syncBoard(){
  for (var i=0;i<S.els.cards.length;i++){
    var c = S.els.cards[i];
    var isUp = S.matched[i] || S.up.indexOf(i) >= 0;
    c.classList.toggle('mm-up', !!isUp);
    c.classList.toggle('mm-done', !!S.matched[i]);
  }
  paintStats();
}

function shuffle(a){
  for (var i=a.length-1;i>0;i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}

function startGame(free){
  closeOverlay();
  stopTimer();
  var g = GRIDS[S.difficulty] || GRIDS.medium;
  S.grid = g;
  if (!free && !practiceMode() && !S.paidIn && window.CafeGames && CafeGames.pickStake){
    return CafeGames.pickStake('memory', S.difficulty, function(stake){ S.stake = stake; S.paidIn = true; startGame(true); });
  }
  if (!free && !practiceMode()){
    var fee = S.stake || 0;
    S.paidIn = false;
    if (fee && !(window.CafeGames && CafeGames.chargeEntry && CafeGames.chargeEntry(fee))){ showNoCoins(fee); return; }
  }
  S.awarded = false;
  S.moves = 0; S.up = []; S.over = false; S.busy = false;
  S.left = g.time; S.started = Date.now();
  var deck = [];
  for (var p=0;p<g.pairs;p++){ var k = KEYS[p % KEYS.length]; deck.push(k, k); }
  S.layout = shuffle(deck);
  S.matched = S.layout.map(function(){ return false; });
  S.homeEl.style.display = 'none';
  S.gameEl.style.display = '';
  buildBoard();
  Sound.unlock();
  setStatus('اقلب كرتين');
  saveState();
  startTimer();
}

function startTimer(){
  stopTimer();
  S.timer = setInterval(function(){
    if (S.over) return;
    S.left = Math.max(0, (S.grid.time * 1000 - (Date.now() - S.started)) / 1000);
    paintStats();
    if (S.left <= 0) endGame(false);
  }, 250);
}
function stopTimer(){ if (S.timer){ clearInterval(S.timer); S.timer = null; } }

function onFlip(i){
  if (S.over || S.busy) return;
  if (S.matched[i] || S.up.indexOf(i) >= 0) return;
  if (S.up.length >= 2) return;
  S.up.push(i);
  Sound.flip();
  syncBoard();
  if (S.up.length === 2){
    S.moves++;
    paintStats();
    var a = S.up[0], b = S.up[1];
    if (S.layout[a] === S.layout[b]){
      S.matched[a] = S.matched[b] = true;
      S.up = [];
      Sound.match();
      setStatus('زوج صح');
      syncBoard();
      saveState();
      if (matchedCount() === S.layout.length){ endGame(true); }
      else setTimeout(function(){ if (!S.over) setStatus('كمّل'); }, 650);
    } else {
      S.busy = true;
      setStatus('مش متطابقين');
      Sound.miss();
      setTimeout(function(){
        S.up = [];
        S.busy = false;
        syncBoard();
        saveState();
        if (!S.over) setStatus('جرّب تاني');
      }, 720);
    }
  }
}

function endGame(won){
  if (S.over) return;
  S.over = true;
  stopTimer();
  clearSaved();
  S.busy = false;
  if (won){ Sound.win(); setStatus('خلصت كل الأزواج!'); } else { Sound.lose(); setStatus('الوقت خلص'); }
  if (!S.awarded){
    S.awarded = true;
    var outcome = won ? 'win' : 'loss';
    if (practiceMode()) { /* training: nothing charged, nothing paid */ }
    else if (window.CafeGames && window.CafeGames.settleGame) { if (window.CafeGames.recordResult) window.CafeGames.recordResult('memory', outcome);
      window.CafeGames.settleGame('memory', S.difficulty, outcome, S.stake); }
  }
  setTimeout(function(){ showResult(won); }, 520);
}

function showResult(won){
  var g = S.grid || GRIDS[S.difficulty] || GRIDS.medium;
  var bonus = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
  var card = el('div','mm-sheet');
  card.appendChild(el('h2', null, won ? 'كسبت!' : 'الوقت خلص'));
  card.appendChild(el('p', null, won
    ? 'لقيت كل الـ' + g.pairs + ' أزواج في ' + fmtTime(g.time - Math.max(0, S.left)) + ' بـ' + S.moves + ' محاولة.'
    : 'لقيت ' + (matchedCount() / 2) + ' من ' + g.pairs + ' أزواج. جرّب تاني، الوقت بيكفي لو ركّزت.'));
  card.appendChild(el('div','mm-pts', practiceMode() ? ('تدريب · مفيش كوينز اتحركت · رصيدك ' + coins().balance())
    : (won ? ('كسبت ' + bonus + ' كوينز · رصيدك ' + coins().balance())
    : ('خسرت كوينز الدخول ' + (S.stake || 0) + ' · رصيدك ' + coins().balance()))));
  var again = el('button','mm-btn','لعبة جديدة');
  again.addEventListener('click', function(){ startGame(); });
  card.appendChild(again);
  var home = el('button','mm-btn mm-ghost','الألعاب');
  home.addEventListener('click', function(){ closeOverlay(); if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  card.appendChild(home);
  if (window.CafeGames && window.CafeGames.presenter){
    try { window.CafeGames.presenter.say(won ? 'مبروك! ذاكرة حديد' : 'قربت! جرّب تاني', won ? 'win' : 'lose'); } catch(e){}
  }
  openOverlay(card);
}

/* ---------------- saved game ---------------- */
var SAVE_KEY = 'memory-saved';
function saveState(){
  try{
    if (S.over || !S.layout.length) return;
    store(SAVE_KEY, { difficulty:S.difficulty, layout:S.layout.slice(), matched:S.matched.slice(),
      moves:S.moves, left:Math.round(S.left), grid:S.grid });
  }catch(e){}
}
function clearSaved(){ try{ store(SAVE_KEY, null); }catch(e){} }
function canResume(){
  try{
    var d = store(SAVE_KEY);
    return !!(d && d.layout && d.layout.length && d.matched && d.matched.indexOf(false) >= 0);
  }catch(e){ return false; }
}
function resumeMatch(){
  var d = store(SAVE_KEY);
  if (!d){ if (window.CafeGames) window.CafeGames.notice('مفيش لعبة محفوظة'); return; }
  closeOverlay();
  stopTimer();
  S.difficulty = d.difficulty || S.difficulty;
  S.grid = GRIDS[S.difficulty] || GRIDS.medium;
  S.layout = d.layout.slice();
  S.matched = d.matched.slice();
  S.moves = Number(d.moves) || 0;
  S.up = []; S.busy = false; S.over = false; S.awarded = false;
  S.left = Number(d.left) || S.grid.time;
  S.started = Date.now() - (S.grid.time - S.left) * 1000;
  S.homeEl.style.display = 'none';
  S.gameEl.style.display = '';
  buildBoard();
  setStatus('كمّل اللي بدأته');
  startTimer();
}

/* ---------------- mount ---------------- */
function mountModule(host, ctx){
  injectStyles();
  S.root = host;
  S.ctx = ctx || {};
  Sound.setOn((ctx && ctx.settings && ctx.settings.sound) !== false);
  if (window.CafeGames && window.CafeGames.gopts){
    var go = window.CafeGames.gopts('memory');
    if (go.difficulty) S.difficulty = go.difficulty;
    window.CafeGames.applyTable(go.table);
  }
  host.classList.add('mm-root');
  host.setAttribute('dir','rtl');
  host.innerHTML = '';

  S.homeEl = el('div','mm-home');
  S.gameEl = el('div','mm-game');
  S.gameEl.style.display = 'none';

  var hud = el('div','mm-hud');
  var back = el('button','mm-icon-btn','‹');
  back.setAttribute('aria-label','رجوع');
  back.addEventListener('click', function(){ stopTimer(); if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  hud.appendChild(back);
  if (window.CafeGames && CafeGames.avatarNode){ try { hud.appendChild(CafeGames.avatarNode(null,'ava-node')); } catch(e){} }

  var stats = el('div','mm-stats');
  var tPill = el('div','mm-pill');
  tPill.appendChild(el('span', null, 'الوقت'));
  S.els.time = el('b', null, '0:00');
  tPill.appendChild(S.els.time);
  S.els.timePill = tPill;
  var mPill = el('div','mm-pill');
  mPill.appendChild(el('span', null, 'محاولات'));
  S.els.moves = el('b', null, '0');
  mPill.appendChild(S.els.moves);
  var pPill = el('div','mm-pill');
  pPill.appendChild(el('span', null, 'أزواج'));
  S.els.pairs = el('b', null, '0/0');
  pPill.appendChild(S.els.pairs);
  stats.appendChild(tPill); stats.appendChild(mPill); stats.appendChild(pPill);
  hud.appendChild(stats);
  S.gameEl.appendChild(hud);

  var mid = el('div','mm-mid');
  S.els.status = el('div','mm-status','');
  S.els.board = el('div','mm-board');
  mid.appendChild(S.els.status);
  mid.appendChild(S.els.board);
  S.gameEl.appendChild(mid);

  var foot = el('div','mm-foot');
  var restart = el('button','mm-btn mm-ghost','لعبة جديدة');
  restart.addEventListener('click', function(){ startGame(); });
  foot.appendChild(restart);
  mid.appendChild(foot);

  host.appendChild(S.homeEl);
  host.appendChild(S.gameEl);
  renderLobby();
  return { destroy: function(){ stopTimer(); closeOverlay(); S.layout = []; S.els.cards = []; } };
}

if (typeof window !== 'undefined' && window.CafeGames){
  window.CafeGames.register({
    id: 'memory',
    name: 'لعبة الذاكرة',
    art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/></svg>',
    tagline: 'اقلب كرتين · لاقي كل زوج',
    mount: mountModule
  });
}
if (typeof window !== 'undefined') window.MemoryGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
