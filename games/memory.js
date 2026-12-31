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
  aspect-ratio:200/290;}
.mm-face{position:absolute;inset:0;border-radius:12px;display:grid;place-items:center;overflow:hidden;
  transition:opacity .14s ease,transform .2s ease;}
.mm-back{background:#152F22 url("assets/memory/back.webp") center/100% 100% no-repeat;background-size:100% 100%;border:0;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 3px 8px rgba(0,0,0,.4);}
.mm-front{opacity:0;transform:scale(.84);background:#F7EAD0;border:0;box-shadow:0 3px 8px rgba(0,0,0,.35);}
.mm-face-img{position:relative;z-index:1;width:100%;height:100%;object-fit:cover;display:block;pointer-events:none;}
.mm-front::after{content:none;}
.mm-card.mm-up .mm-front{opacity:1;transform:scale(1);}
.mm-card.mm-up .mm-back{opacity:0;transform:scale(.84);}
.mm-card.mm-done .mm-front{background:#FBF1DC;box-shadow:0 0 0 2px rgba(226,190,108,.45),0 6px 14px rgba(0,0,0,.35);}
.mm-card.mm-done .mm-face-img{animation:mm-pop .3s ease;}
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
  .mm-mid{position:relative;flex-direction:row;gap:16px;justify-content:center;align-items:center;}
  .mm-board{width:auto;height:100%;max-height:100%;max-width:60vw;aspect-ratio:var(--mm-ar);gap:7px;padding:8px;border-radius:18px;}
  .mm-side{display:flex;flex-direction:column;gap:9px;align-items:stretch;justify-content:center;width:132px;}
  .mm-stats{display:flex;flex-direction:column;gap:6px;align-items:stretch;}
  .mm-pill{justify-content:space-between;}
  .mm-mid::before{content:"";width:132px;flex:0 0 auto;}
  .mm-status{position:static;transform:none;max-width:132px;font-size:12.5px;min-height:16px;text-align:center;}
  .mm-foot{position:static;width:auto;margin:0;display:flex;flex-direction:column;gap:8px;}
  .mm-btn{flex:0 0 auto;padding:11px 14px;font-size:14px;border-radius:12px;}
  .mm-card,.mm-face{border-radius:9px;}
}

/* shared: the cafe scene behind every game screen */
.mm-root{background:linear-gradient(rgba(16,10,6,.10),rgba(16,10,6,.24)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
.mm-root::before{background:none !important;}
.mm-home,.mm-game{background:transparent !important;}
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
  apple:      'assets/memory/f1.webp',
  orange:     'assets/memory/f2.webp',
  banana:     'assets/memory/f3.webp',
  grapes:     'assets/memory/f4.webp',
  strawberry: 'assets/memory/f5.webp',
  watermelon: 'assets/memory/f6.webp',
  cherry:     'assets/memory/f7.webp',
  pineapple:  'assets/memory/f8.webp'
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
    'دخول اللعبة 50 كوينز، والفوز بيرجّعهم ويزود مكافأة.',
    'المستوى بيحدد عدد الأزواج والوقت: سهل 6 أزواج، متوسط 8، صعب 10.'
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
  board.style.setProperty('--mm-ar', String((g.cols * 200) / (g.rows * 290)));
  S.els.cards = [];
  for (var i=0;i<S.layout.length;i++){
    (function(idx){
      var c = el('button','mm-card');
      c.setAttribute('type','button');
      c.setAttribute('aria-label','كرت ' + (idx + 1));
      var back = el('div','mm-face mm-back');
      var front = el('div','mm-face mm-front');
      var faceImg = document.createElement('img');
      faceImg.className = 'mm-face-img';
      faceImg.alt = '';
      faceImg.src = MOTIF[S.layout[idx]] || MOTIF.cup;
      front.appendChild(faceImg);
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
  /* the result is the shared end screen; the .mm-ov overlay stays for the menus */
  var newGame = function(){ try { closeOverlay(); startGame(); } catch(e){} };
  var toLobby = function(){ try { closeOverlay(); if (S.ctx && S.ctx.onExit) S.ctx.onExit(); } catch(e){} };
  var pairs = won ? g.pairs : Math.round(matchedCount() / 2);
  var secs = won ? Math.max(0, g.time - Math.max(0, S.left)) : 0;
  if (window.CafeEndScreen && CafeEndScreen.show){
    CafeEndScreen.show({
      win: !!won,
      title: won ? 'كسبت!' : 'الوقت خلص',
      sub: won ? 'لقيت كل الأزواج' : 'قربت — جرّب تاني',
      stats: [{ label:'أزواج', value: pairs + '/' + g.pairs },
              { label:'محاولات', value: S.moves },
              won ? { label:'الوقت', value: fmtTime(secs) } : null].filter(Boolean),
      note: practiceMode()
        ? ('تدريب · مفيش كوينز اتحركت · رصيدك ' + coins().balance())
        : (won ? ('كسبت ' + bonus + ' كوينز · رصيدك ' + coins().balance())
               : ('خسرت كوينز الدخول ' + (S.stake || 0) + ' · رصيدك ' + coins().balance())),
      button: 'لعبة جديدة',
      onClose: newGame,
      secondary: { label:'الألعاب', onClick: toLobby }
    });
  } else { newGame(); }
  if (window.CafeGames && window.CafeGames.presenter){
    try { window.CafeGames.presenter.say(won ? 'مبروك! ذاكرة حديد' : 'قربت! جرّب تاني', won ? 'win' : 'lose'); } catch(e){}
  }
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
  S.gameEl.appendChild(hud);

  var mid = el('div','mm-mid');
  S.els.status = el('div','mm-status','');
  S.els.board = el('div','mm-board');
  S.els.side = el('div','mm-side');
  S.els.side.appendChild(stats);
  S.els.side.appendChild(S.els.status);
  mid.appendChild(S.els.board);
  mid.appendChild(S.els.side);
  S.gameEl.appendChild(mid);

  var foot = el('div','mm-foot');
  var restart = el('button','mm-btn mm-ghost','لعبة جديدة');
  restart.addEventListener('click', function(){ startGame(); });
  foot.appendChild(restart);
  S.els.side.appendChild(foot);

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
