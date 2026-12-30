/* أونو: 4 لاعبين (أنت + 3)، 108 كارت، +2 و+4 وتخطي وعكس وتغيير لون.
   لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.un-root{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);overflow:hidden;
  background:linear-gradient(rgba(10,6,3,.30),rgba(10,6,3,.45)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.un-table{position:absolute;left:1.5%;right:1.5%;top:2%;bottom:2%;z-index:0;pointer-events:none;
  border-radius:38px;border:9px solid transparent;
  background:
    linear-gradient(160deg,rgba(255,255,255,.10),rgba(0,0,0,.18) 45%,rgba(0,0,0,.34)) padding-box,
    radial-gradient(120% 90% at 50% 6%,#2C8A5F 0%,#1B6B49 42%,#0F4A33 74%,#082B1E 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 26px 60px rgba(0,0,0,.62),inset 0 0 90px rgba(0,0,0,.55),inset 0 2px 0 rgba(255,255,255,.10)}
.un-table::after{content:"";position:absolute;inset:0;border-radius:30px;opacity:.16;mix-blend-mode:overlay;
  background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,rgba(0,0,0,.07) 2px 4px)}
.un-top,.un-mid,.un-hand-wrap{position:relative;z-index:1}
.un-top{z-index:3;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 26px 0;overflow:hidden}
.un-seat{display:flex;align-items:center;gap:6px;background:rgba(8,20,14,.55);border:1px solid rgba(243,197,106,.22);
  border-radius:999px;padding:4px 9px 4px 5px;min-width:0;flex:0 1 auto;max-width:31%}
.un-fan{display:flex;gap:0;margin-right:-4px}.un-fan .un-card{margin-left:-8px;width:15px;height:22px;border-radius:3px;border-width:1.5px}
.un-fan .un-card:first-child{margin-left:0}
.un-seat.turn{border-color:#FFD873;box-shadow:0 0 0 2px rgba(255,216,115,.35),0 0 14px rgba(255,216,115,.35)}
.un-ava{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:900 11px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#D9A03A);color:#2A1B04;flex:0 0 auto}
.un-nm{font:800 11px 'Tajawal',sans-serif;color:#EFE0C4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:70px}
.un-cnt{font:900 11px 'Tajawal',sans-serif;color:#0E1A14;background:#F3C56A;border-radius:999px;padding:1px 7px;flex:0 0 auto}
.un-backrow{display:flex;gap:-6px}
.un-mid{width:100%;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;padding:8px 12px 0;min-height:0}
.un-piles{display:flex;align-items:center;gap:14px}
.un-stack{position:relative;width:calc(var(--pw, var(--cw)) * 1.30);height:calc(var(--pw, var(--cw)) * 1.95)}
.un-stack .un-card{position:absolute;inset:0;width:100%;height:100%}
.un-stack.draw{cursor:pointer}
.un-stack.draw:active{transform:scale(.97)}
.un-lbl{position:absolute;left:50%;transform:translateX(-50%);bottom:-19px;font:800 9.5px 'Tajawal',sans-serif;color:#CFE6D8;white-space:nowrap}
/* a long hand takes two rows: the rows overlap a hair and the felt mark steps aside so
   the piles keep the middle of the table to themselves */

.un-root.un-two .un-mark{display:none}
.un-root.un-two .un-mid{padding-top:2px;overflow:hidden}
.un-root.un-two .un-dir{position:absolute;left:6%;top:36%;transform:translateY(-50%);z-index:2;font-size:12px;padding:2px 12px;line-height:1.15}
.un-root.un-two .un-dir small{font-size:9px}
.un-root.un-two .un-lbl{display:none}

.un-mark{position:absolute;left:50%;top:60%;transform:translate(-50%,-50%);z-index:0;pointer-events:none;
  font:900 34px 'Tajawal',sans-serif;color:rgba(255,233,168,.10);letter-spacing:8px;border:2px solid rgba(255,233,168,.10);
  border-radius:50%;width:112px;height:112px;display:grid;place-items:center}
.un-dir{order:-1;font:900 15px 'Tajawal',sans-serif;color:#FFE9A8;text-shadow:0 2px 8px rgba(0,0,0,.75);text-align:center;background:rgba(6,20,13,.55);border:1px solid rgba(243,197,106,.30);border-radius:999px;padding:3px 14px;white-space:nowrap}
.un-dir small{display:block;font:800 9.5px 'Tajawal',sans-serif;color:#CFE6D8}
.un-hand-wrap{display:flex;flex-direction:column;gap:4px;padding:0 8px 6px}
.un-hand{display:flex;flex-wrap:wrap;direction:ltr;justify-content:center;align-items:flex-end;margin:0 auto;row-gap:calc(var(--cw) * .04);min-height:calc(var(--cw) * 1.56);max-height:calc(var(--cw) * 3.2);padding:2px 0 6px}
.un-hand .un-card{margin-left:calc(var(--cw) * -.30);transition:transform .12s}
.un-hand .un-card:first-child{margin-left:0}
.un-hand .un-card.ok{box-shadow:0 0 0 2px #FFE9A8,0 6px 14px rgba(0,0,0,.55)}
.un-hand .un-card.ok:hover{transform:translateY(-10px)}
.un-card{width:var(--cw);height:calc(var(--cw) * 1.5);border-radius:calc(var(--cw) * .10);position:relative;
  border:calc(var(--cw) * .05) solid #FFFDF6;box-sizing:border-box;flex:0 0 auto;
  box-shadow:0 calc(var(--cw)*.08) calc(var(--cw)*.18) rgba(0,0,0,.62),0 1px 0 rgba(255,255,255,.5) inset,
    inset 0 -6px 12px rgba(0,0,0,.22),inset 0 4px 8px rgba(255,255,255,.30);
  display:grid;place-items:center;overflow:hidden}
.un-card::after{content:"";position:absolute;left:6%;right:6%;top:4%;height:42%;border-radius:50%/60%;
  background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,0));pointer-events:none}
.un-card::before{content:"";position:absolute;inset:8%;border-radius:50%/40%;background:rgba(255,255,255,.16);transform:rotate(-20deg)}
.un-card .un-big{position:relative;font:900 calc(var(--cw) * .52)/1 'Tajawal',sans-serif;color:#FFFDF6;
  text-shadow:0 2px 4px rgba(0,0,0,.45);letter-spacing:-1px}
.un-card .un-cn{position:absolute;font:900 calc(var(--cw) * .19)/1 'Tajawal',sans-serif;color:#FFFDF6;text-shadow:0 1px 2px rgba(0,0,0,.45)}
.un-card .un-cn.tl{top:5%;left:8%}
.un-card .un-cn.br{bottom:5%;right:8%}
.un-card.un-r{background:linear-gradient(160deg,#E8384F,#B3142B)}
.un-card.un-y{background:linear-gradient(160deg,#FFC533,#D89400)}
.un-card.un-g{background:linear-gradient(160deg,#37B96C,#177A44)}
.un-card.un-b{background:linear-gradient(160deg,#3B7BE0,#17408F)}
.un-card.un-w{background:linear-gradient(140deg,#2A2A33,#111118)}
.un-card.un-w .un-big{background:conic-gradient(#E8384F,#FFC533,#37B96C,#3B7BE0,#E8384F);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:calc(var(--cw) * .40)}
.un-card.un-back{background:linear-gradient(150deg,#1B2233,#0B0F18);display:grid;place-items:center}
.un-card.un-back::after{content:"";position:absolute;inset:12%;border-radius:calc(var(--cw) * .08);
  background:repeating-linear-gradient(45deg,#F3C56A 0 2px,transparent 2px 7px);opacity:.55}
.un-card.un-back::before{display:none}
.un-card.un-mini{--cw:22px;box-shadow:0 2px 5px rgba(0,0,0,.5)}
.un-ctl{position:relative;z-index:4;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 10px 8px}
.un-btn{border:0;border-radius:12px;padding:9px 16px;font:900 12.5px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.un-btn.ghost{background:rgba(243,197,106,.14);border:1px solid rgba(243,197,106,.35);color:#F6E3B4;box-shadow:none}
.un-btn:disabled{opacity:.78;filter:grayscale(.15)}
.un-btn.uno{background:linear-gradient(180deg,#FF6B6B,#C31E1E);color:#FFF6E6;font-size:14px;box-shadow:0 3px 0 rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.35)}
.un-btn.uno.hot{animation:unpulse .7s infinite}
@keyframes unpulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.un-clock{position:absolute;left:50%;top:46px;transform:translateX(-50%);z-index:5;font:900 12px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(6,20,13,.6);border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:3px 11px;direction:rtl}
.un-clock.hot{color:#FF8A7A;border-color:rgba(255,138,122,.7)}
.un-msg{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);text-align:center;font:900 15px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(6,16,11,.72);border:1px solid rgba(243,197,106,.35);border-radius:14px;padding:10px 18px;
  box-shadow:0 10px 30px rgba(0,0,0,.6);z-index:5;display:none}
.un-msg.show{display:block}
.un-msg b{color:#FFE9A8}
.un-pick{position:absolute;inset:0;background:rgba(4,10,7,.72);display:none;place-items:center;z-index:6}
.un-pick.show{display:grid}
.un-pick-in{display:grid;grid-template-columns:repeat(2,84px);gap:10px;background:rgba(12,24,18,.96);
  border:1px solid rgba(243,197,106,.3);border-radius:16px;padding:14px}
.un-sw{height:52px;border-radius:12px;border:2px solid rgba(255,255,255,.7);box-shadow:0 4px 12px rgba(0,0,0,.5)}
.un-sw.r{background:linear-gradient(160deg,#E8384F,#B3142B)}
.un-sw.y{background:linear-gradient(160deg,#FFC533,#D89400)}
.un-sw.g{background:linear-gradient(160deg,#37B96C,#177A44)}
.un-sw.b{background:linear-gradient(160deg,#3B7BE0,#17408F)}
.un-toast{position:absolute;left:50%;top:12%;transform:translateX(-50%);font:900 12px 'Tajawal',sans-serif;
  color:#0E1A14;background:#FFE9A8;border-radius:999px;padding:5px 14px;opacity:0;transition:opacity .25s;z-index:7}
.un-toast.show{opacity:1}
@media (orientation:landscape) and (max-height:560px){
  .un-top{padding:4px 8px 0}
  .un-ava{width:20px;height:20px;font-size:10px}
  .un-nm{max-width:58px;font-size:10px}
  .un-ctl{padding:0 8px 4px}
  .un-btn{padding:7px 13px;font-size:11.5px}
  .un-hand .un-card{margin-left:calc(var(--cw) * -.30)}
}
@media (orientation:portrait){ .un-root{--cw:62px} }
`;
function inject(){ if (document.getElementById('un-css')) return; var s=document.createElement('style'); s.id='un-css'; s.textContent=CSS; document.head.appendChild(s); }
var COLORS = ['r','y','g','b'];
var NAMES = ['أنت','سامي','منى','كريم'];
var GLYPH = {'S':'⊘','R':'⇄','D2':'+2','W':'★','W4':'+4'};
var MODE = 'normal';
function pace(ms){ return MODE === 'fast' ? Math.round(ms*0.45) : (MODE === 'slow' ? Math.round(ms*1.6) : ms); }
var S = { deck:[], disc:[], hands:[[],[],[],[]], color:null, dir:1, turn:0, busy:false, over:false,
          said:[false,false,false,false], drawn:false, host:null, root:null, unoTimer:null, msgEl:null, toastEl:null };

function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function buildDeck(){
  var d=[], uid=0;
  COLORS.forEach(function(c){
    d.push({c:c,v:'0',id:uid++});
    for (var n=1;n<=9;n++){ d.push({c:c,v:String(n),id:uid++}); d.push({c:c,v:String(n),id:uid++}); }
    ['S','R','D2'].forEach(function(v){ d.push({c:c,v:v,id:uid++}); d.push({c:c,v:v,id:uid++}); });
  });
  for (var k=0;k<4;k++){ d.push({c:'w',v:'W',id:uid++}); d.push({c:'w',v:'W4',id:uid++}); }
  return shuffle(d);
}
function top(){ return S.disc[S.disc.length-1]; }
function label(card){ return GLYPH[card.v] || card.v; }

function fresh(){
  S.deck = buildDeck(); S.disc = []; S.hands = [[],[],[],[]];
  S.dir = 1; S.turn = 0; S.busy = false; S.over = false; S.drawn = false;
  S.said = [false,false,false,false];
  for (var k=0;k<7;k++) for (var p=0;p<4;p++) S.hands[p].push(S.deck.pop());
  var first = S.deck.pop();
  while (first && first.c === 'w'){ S.deck.unshift(first); first = S.deck.pop(); }
  S.disc.push(first); S.color = first.c;
  S.turn = 0;
}
function drawTo(p, n){
  for (var i=0;i<n;i++){
    if (!S.deck.length){
      var keep = S.disc.pop();
      S.deck = shuffle(S.disc.splice(0)); S.disc = [keep];
      if (!S.deck.length) return;
    }
    var c = S.deck.pop(); if (c) S.hands[p].push(c);
  }
}
function canPlay(card){
  var t = top(); if (!t) return false;
  if (card.c === 'w') return true;
  return card.c === S.color || card.v === t.v;
}
function nextIdx(p, step){ var n = ((p + S.dir * (step || 1)) % 4 + 4) % 4; return n; }

function toast(t){
  if (!S.toastEl) return;
  S.toastEl.textContent = t; S.toastEl.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(function(){ S.toastEl.classList.remove('show'); }, 1600);
}
function say(t, ms){
  if (!S.msgEl) return;
  S.msgEl.innerHTML = t; S.msgEl.classList.add('show');
  if (ms){ clearTimeout(say._t); say._t = setTimeout(function(){ S.msgEl.classList.remove('show'); }, ms); }
}
function hideSay(){ if (S.msgEl) S.msgEl.classList.remove('show'); }

function cardEl(card, extra){
  var d = document.createElement('div');
  d.className = 'un-card un-' + card.c + (extra ? ' ' + extra : '');
  var big = document.createElement('div'); big.className = 'un-big'; big.textContent = label(card);
  var a = document.createElement('div'); a.className = 'un-cn tl'; a.textContent = label(card);
  var b = document.createElement('div'); b.className = 'un-cn br'; b.textContent = label(card);
  d.appendChild(a); d.appendChild(big); d.appendChild(b);
  return d;
}
function backEl(extra){
  var d = document.createElement('div');
  d.className = 'un-card un-back' + (extra ? ' ' + extra : '');
  return d;
}

function render(){
  var root = S.root; if (!root) return;
  var top_ = top();
  /* seats */
  var seats = root.querySelector('.un-top');
  seats.innerHTML = '';
  for (var p=1;p<4;p++){
    var seat = document.createElement('div');
    seat.className = 'un-seat' + (S.turn === p && !S.over ? ' turn' : '');
    var av = document.createElement('div'); av.className = 'un-ava'; av.textContent = NAMES[p].charAt(0);
    var nm = document.createElement('div'); nm.className = 'un-nm'; nm.textContent = NAMES[p];
    var cnt = document.createElement('div'); cnt.className = 'un-cnt'; cnt.textContent = String(S.hands[p].length);
    seat.appendChild(av); seat.appendChild(nm); seat.appendChild(cnt);
    var fan = document.createElement('div'); fan.className = 'un-fan';
    for (var f=0; f<Math.min(3, S.hands[p].length); f++) fan.appendChild(backEl('un-mini'));
    seat.appendChild(fan);
    seats.appendChild(seat);
  }
  /* piles */
  var piles = root.querySelector('.un-piles'); piles.innerHTML = '';
  var drawStack = document.createElement('div'); drawStack.className = 'un-stack draw';
  drawStack.appendChild(backEl());
  var dl = document.createElement('div'); dl.className = 'un-lbl'; dl.textContent = 'اسحب (' + S.deck.length + ')';
  drawStack.appendChild(dl);
  drawStack.onclick = function(){ humanDraw(); };
  var discStack = document.createElement('div'); discStack.className = 'un-stack';
  if (top_) discStack.appendChild(cardEl(top_));
  var pl = document.createElement('div'); pl.className = 'un-lbl'; pl.textContent = 'الكومة';
  discStack.appendChild(pl);
  piles.appendChild(drawStack); piles.appendChild(discStack);
  /* turn + direction */
  var dirEl = root.querySelector('.un-dir');
  var who = S.over ? 'خلصت' : (S.turn === 0 ? 'دورك' : 'دور ' + NAMES[S.turn]);
  dirEl.innerHTML = (S.dir === 1 ? '↻' : '↺') + '<small>' + who + ' · لون ' + colorName(S.color) + '</small>';
  /* hand */
  var nHand = S.hands[0].length;
  var availW = (root.clientWidth || window.innerWidth) * 0.90;
  var availH = (root.clientHeight || window.innerHeight);
  /* the cards stay big: a long hand wraps onto a second row instead of shrinking the
     whole hand into a strip of stamps */
  var rows = nHand > 8 ? 2 : 1;
  var perRow = Math.ceil(Math.max(nHand,1) / rows);
  var byW = Math.floor(availW / (0.70 * perRow + 0.30));
  var byH = Math.floor((availH * 0.64) / (rows * 1.5 + (rows - 1) * 0.06));
  var cw = Math.max(46, Math.min(byW, byH, rows === 2 ? 104 : 152));
  root.style.setProperty('--cw', cw + 'px');
  var hand = root.querySelector('.un-hand'); hand.innerHTML = '';
  /* a two-row hand is only two rows if the strip is narrow enough to break: without
     this the browser keeps every card on one line and the size win is lost */
  hand.style.maxWidth = rows === 2 ? Math.min(Math.round(availW), Math.round(cw * (0.70 * (perRow - 1) + 1))) + 'px' : '';
  root.classList.toggle('un-two', rows === 2);
  root.style.setProperty('--pw', Math.round(cw * (rows === 2 ? 0.58 : 1)) + 'px');
  S.hands[0].forEach(function(card, i){
    var ok = !S.over && S.turn === 0 && !S.busy && canPlay(card);
    var el = cardEl(card, ok ? 'ok' : '');
    el.setAttribute('data-i', i);
    el.onclick = function(){ humanPlay(i); };
    hand.appendChild(el);
  });
  /* buttons */
  var uno = root.querySelector('.un-btn.uno');
  uno.classList.toggle('hot', !S.over && S.turn === 0 && S.hands[0].length === 1 && !S.said[0]);
  uno.disabled = S.over || S.hands[0].length !== 1 || S.said[0];
  root.querySelector('.un-btn.draw').disabled = S.over || S.turn !== 0 || S.busy || S.drawn;
  root.querySelector('.un-btn.sort').disabled = S.over;
}
function colorName(c){ return ({r:'أحمر',y:'أصفر',g:'أخضر',b:'أزرق'})[c] || '—'; }

function beginTurn(){
  render();
  if (S.over) return;
  if (S.turn !== 0){ S.busy = true; setTimeout(botTurn, pace(780)); }
  else { S.busy = false; S.drawn = false; render(); }
}
function advance(step){
  S.turn = nextIdx(S.turn, step || 1);
  beginTurn();
}
function afterPlay(card, p){
  snd('deal');
  S.disc.push(card);
  if (card.c !== 'w') S.color = card.c;
  if (!S.hands[p].length){
    S.over = true; render();
    snd(p === 0 ? 'win' : 'lose');
    say(p === 0 ? '<b>كسبت!</b><br>خلصت ورقك' : '<b>' + NAMES[p] + ' كسب</b><br>جرّب تاني', 0);
    return;
  }
  if (card.v === 'S'){ toast(NAMES[nextIdx(p)] + ' اتخطّى'); S.turn = nextIdx(p); advance(1); return; }
  if (card.v === 'R'){ S.dir *= -1; toast('العكس!'); advance(1); return; }
  if (card.v === 'D2'){
    var v = nextIdx(p); drawTo(v, 2); toast(NAMES[v] + ' سحب 2');
    S.turn = v; advance(1); return;
  }
  if (card.v === 'W4'){
    var w = nextIdx(p); drawTo(w, 4); toast(NAMES[w] + ' سحب 4');
    S.turn = w; advance(1); return;
  }
  advance(1);
}

function humanPlay(i){
  if (S.over || S.turn !== 0 || S.busy) return;
  var card = S.hands[0][i]; if (!card) return;
  if (!canPlay(card)){ snd('invalid'); toast('الكارت مش مطابق'); return; }
  S.hands[0].splice(i,1);
  if (card.c === 'w'){
    S.busy = true; render();
    pickColor(function(col){
      S.color = col; S.busy = false;
      afterPlay(card, 0);
      if (!S.over && S.hands[0].length === 1) startUnoWindow();
    });
    return;
  }
  afterPlay(card, 0);
  if (!S.over && S.hands[0].length === 1) startUnoWindow();
}
function startUnoWindow(){
  S.said[0] = false;
  clearTimeout(S.unoTimer);
  S.unoTimer = setTimeout(function(){
    if (S.over || S.hands[0].length !== 1 || S.said[0]) return;
    drawTo(0, 2); toast('مسكتش أونو · سحبت 2'); render();
  }, 3500);
}
function callUno(){
  if (S.hands[0].length !== 1 || S.said[0]) return;
  S.said[0] = true; clearTimeout(S.unoTimer); snd('coin'); toast('أونو!'); render();
}
function humanDraw(){
  if (S.over || S.turn !== 0 || S.busy || S.drawn) return;
  snd('draw'); drawTo(0, 1); S.drawn = true; render();
  var last = S.hands[0][S.hands[0].length-1];
  if (!canPlay(last)){ toast('مفيش مطابقة · الدور بيعدّي'); setTimeout(function(){ if (S.turn===0 && !S.over){ S.drawn=false; advance(1); } }, 900); }
  else toast('سحبت كارت ينفع تلعبه');
}
function passTurn(){ if (S.turn !== 0 || S.over) return; S.drawn = false; advance(1); }
function sortHand(){
  var order = {r:0,y:1,g:2,b:3,w:4}, val = function(c){ return c.v === '0' ? 0 : (parseInt(c.v,10) || 10); };
  S.hands[0].sort(function(a,b){ return (order[a.c]-order[b.c]) || (val(a)-val(b)); });
  render();
}

function pickColor(cb){
  var ov = S.root.querySelector('.un-pick');
  ov.classList.add('show');
  var done = false;
  Array.prototype.forEach.call(ov.querySelectorAll('.un-sw'), function(b){
    b.onclick = function(){ if (done) return; done = true; ov.classList.remove('show'); cb(b.getAttribute('data-c')); };
  });
}
function botColor(p){
  var cnt = {r:0,y:0,g:0,b:0};
  S.hands[p].forEach(function(c){ if (cnt[c.c] !== undefined) cnt[c.c]++; });
  var best = 'r'; Object.keys(cnt).forEach(function(k){ if (cnt[k] > cnt[best]) best = k; });
  return best;
}
function botTurn(){
  if (S.over || S.turn === 0) { S.busy = false; return; }
  var p = S.turn, hand = S.hands[p];
  var opts = hand.map(function(c,i){ return i; }).filter(function(i){ return canPlay(hand[i]); });
  if (!opts.length){
    drawTo(p, 1); toast(NAMES[p] + ' سحب');
    var drawn = S.hands[p][S.hands[p].length-1];
    if (canPlay(drawn)){ setTimeout(function(){ playBot(p, S.hands[p].length-1); }, pace(620)); }
    else { render(); setTimeout(function(){ S.busy = false; advance(1); }, pace(620)); }
    return;
  }
  var threat = Math.min.apply(null, [0,1,2,3].filter(function(x){ return x !== p; }).map(function(x){ return S.hands[x].length; }));
  var pick = opts[0];
  if (threat <= 2){
    var act = opts.filter(function(i){ return ['D2','W4','S','R'].indexOf(hand[i].v) >= 0; });
    if (act.length) pick = act[0];
  }
  var wild = opts.filter(function(i){ return hand[i].c === 'w'; });
  if (wild.length && opts.length > 1 && threat > 2) pick = opts.filter(function(i){ return hand[i].c !== 'w'; })[0];
  playBot(p, pick);
}
function playBot(p, i){
  if (S.over) return;
  var card = S.hands[p][i]; if (!card) return;
  S.hands[p].splice(i,1);
  if (card.c === 'w') S.color = botColor(p);
  if (S.hands[p].length === 1){ S.said[p] = true; toast(NAMES[p] + ': أونو!'); }
  S.busy = false;
  afterPlay(card, p);
}

function mount(host, ctx){
  MODE = (ctx && ctx.mode) || 'normal';
  inject();
  S.host = host;
  fresh();
  var root = document.createElement('div'); root.className = 'un-root'; S.root = root;
  var table = document.createElement('div'); table.className = 'un-table';
  var topRow = document.createElement('div'); topRow.className = 'un-top';
  var mid = document.createElement('div'); mid.className = 'un-mid';
  var leftSp = document.createElement('div');
  var piles = document.createElement('div'); piles.className = 'un-piles';
  var dirEl = document.createElement('div'); dirEl.className = 'un-dir';
  var rightSp = document.createElement('div');
  mid.appendChild(leftSp); mid.appendChild(piles); mid.appendChild(dirEl); mid.appendChild(rightSp);
  var wrap = document.createElement('div'); wrap.className = 'un-hand-wrap';
  var hand = document.createElement('div'); hand.className = 'un-hand';
  var ctl = document.createElement('div'); ctl.className = 'un-ctl';
  var bDraw = document.createElement('button'); bDraw.className = 'un-btn draw'; bDraw.textContent = 'اسحب';
  bDraw.onclick = humanDraw;
  var bUno = document.createElement('button'); bUno.className = 'un-btn uno'; bUno.textContent = 'أونو!';
  bUno.onclick = callUno;
  var bSort = document.createElement('button'); bSort.className = 'un-btn ghost sort'; bSort.textContent = 'ترتيب';
  bSort.onclick = sortHand;
  var bPass = document.createElement('button'); bPass.className = 'un-btn ghost pass'; bPass.textContent = 'عدّي';
  bPass.onclick = passTurn;
  var bNew = document.createElement('button'); bNew.className = 'un-btn ghost newgame'; bNew.textContent = 'لعبة جديدة';
  bNew.onclick = function(){ hideSay(); fresh(); beginTurn(); };
  ctl.appendChild(bDraw); ctl.appendChild(bUno); ctl.appendChild(bSort); ctl.appendChild(bPass); ctl.appendChild(bNew);
  wrap.appendChild(hand); wrap.appendChild(ctl);
  /* ضد الوقت: 20 ثانية لكل دور، ولما الوقت يخلص الكارت بيتسحب والدور بيعدّي */
  if (MODE === 'timed'){
    var clk = document.createElement('div'); clk.className = 'un-clock'; clk.textContent = '20';
    root.appendChild(clk);
    var left = 20;
    var paintClock = function(){ clk.textContent = left + ' ث'; clk.classList.toggle('hot', left <= 5); };
    paintClock();
    var iv = setInterval(function(){
      if (!S.root || !document.body.contains(S.root)){ clearInterval(iv); return; }
      if (S.over){ clearInterval(iv); return; }
      if (S.turn !== 0 || S.busy){ if (left !== 20){ left = 20; paintClock(); } return; }
      left--; paintClock();
      if (left <= 0){ left = 20; paintClock(); try { humanDraw(); } catch(e){} }
    }, 1000);
  }
  var msg = document.createElement('div'); msg.className = 'un-msg'; S.msgEl = msg;
  var toastEl = document.createElement('div'); toastEl.className = 'un-toast'; S.toastEl = toastEl;
  var pick = document.createElement('div'); pick.className = 'un-pick';
  var pin = document.createElement('div'); pin.className = 'un-pick-in';
  ['r','y','g','b'].forEach(function(c){
    var b = document.createElement('button'); b.className = 'un-sw ' + c; b.setAttribute('data-c', c); pin.appendChild(b);
  });
  pick.appendChild(pin);
  var mark = document.createElement('div'); mark.className = 'un-mark'; mark.textContent = 'UNO';
  root.appendChild(table); root.appendChild(mark); root.appendChild(topRow); root.appendChild(mid); root.appendChild(wrap);
  root.appendChild(msg); root.appendChild(toastEl); root.appendChild(pick);
  host.appendChild(root);
  beginTurn();
  setTimeout(function(){ if (!S.over && S.turn === 0) toast('دورك · العب كارت مطابق'); }, 350);
}
window.CafeGames.register({
  id:'uno', name:'أونو',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="6.5" y="3.5" width="11" height="17" rx="2" stroke="#F3C56A" stroke-width="1.6"/><path d="M9.5 17.5c2.2-2.6 2.2-6.4 0-9" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"/></svg>',
  tagline:'4 لاعبين · +2 · +4 · عكس',
  mount: mount
});
window.UnoGame = { state: S, fresh: fresh, render: render };
})(typeof window !== 'undefined' ? window : this);
