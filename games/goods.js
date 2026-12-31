/* ترتيب العناصر — رف منتجات: تدوس 3 حاجات متشابهة فتنزل من الرف، واللي فوقهم يقع
   مكانهم. الرف يخلص قبل ما الحركات تخلص. الميكانيكا هنا، والصور من فن التطبيق نفسه
   (سِت فواكه من ماكينة الفواكه) عشان مفيش عنصر مخترع. */
(function(){
'use strict';

var COLS = 4, ROWS = 6, TRIPLE = 3;
var ITEMS = [
  { key:'honey',   src:'assets/items/honey.webp',   label:'عسل' },
  { key:'biscuit', src:'assets/items/biscuit.webp', label:'بسكويت' },
  { key:'pickle',  src:'assets/items/pickle.webp',  label:'مخلل' },
  { key:'tea',     src:'assets/items/tea.webp',     label:'شاي' }
];
var MOVES = 9, SECONDS = 45;

var CSS = ''
+ '.gd-wrap{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:46px 12px 12px;'
+ '  font-family:Tajawal,Cairo,system-ui,sans-serif;color:#F6EEDC;background:radial-gradient(120% 90% at 50% 0%,#1b2a1a,#0a0f0a 78%)}'
+ '.gd-top{display:flex;flex-direction:column;align-items:center;gap:5px;flex:0 0 auto;padding-top:2px}'
+ '.gd-title{font:900 17px Tajawal,sans-serif;color:#FFE2A8;text-align:center}'
+ '.gd-chip{font:800 12px Tajawal,sans-serif;color:#FFE2A8;background:rgba(8,12,18,.7);'
+ '  border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:5px 11px;direction:ltr}'
+ '.gd-shelf{position:relative;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));'
+ '  grid-template-rows:repeat(6,minmax(0,1fr));gap:6px;padding:8px;border-radius:14px;'
+ '  background:linear-gradient(180deg,rgba(60,38,16,.55),rgba(28,16,6,.9));'
+ '  box-shadow:inset 0 0 0 2px rgba(243,197,106,.35),inset 0 0 40px rgba(0,0,0,.6)}'
+ '.gd-cell{position:relative;border-radius:9px;background:linear-gradient(180deg,rgba(255,246,220,.07),rgba(0,0,0,.35));'
+ '  display:grid;place-items:center;border:0;padding:2px;cursor:pointer;transition:transform .12s ease}'
+ '.gd-cell img{width:100%;height:100%;object-fit:contain;pointer-events:none;transform:scale(1.14);filter:drop-shadow(0 3px 5px rgba(0,0,0,.6))}'
+ '.gd-cell.on{transform:translateY(-3px);box-shadow:inset 0 0 0 2px #FFD964,0 0 14px rgba(255,217,100,.55)}'
+ '.gd-cell.gone{opacity:0;transform:scale(.6);pointer-events:none}'
+ '.gd-cell.empty{visibility:hidden}'
+ '.gd-bar{display:flex;gap:8px;flex:0 0 auto;position:relative;z-index:9!important}'
+ '.gd-btn{flex:1 1 auto;border:0;border-radius:12px;padding:11px 8px;font:900 13px Tajawal,sans-serif;cursor:pointer;'
+ '  color:#2a1b04;background:linear-gradient(180deg,#FFE9A8,#E0A63A);box-shadow:0 4px 0 #8a5a10}'
+ '.gd-btn:active{transform:translateY(2px);box-shadow:0 2px 0 #8a5a10}'
+ '.gd-btn.ghost{background:rgba(255,255,255,.1);color:#F6EEDC;box-shadow:inset 0 0 0 1px rgba(243,197,106,.4)}'
+ '.gd-msg{flex:0 0 auto;text-align:center;font:800 12.5px Tajawal,sans-serif;color:#CFE8D6;min-height:18px}'
+ '.gd-over{position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:rgba(4,7,10,.86);'
+ '  border-radius:14px;text-align:center;padding:18px}'
+ '.gd-over h3{margin:0 0 6px;font:900 20px Tajawal,sans-serif;color:#FFE2A8}'
+ '.gd-over p{margin:0 0 14px;font:700 13px Tajawal,sans-serif;color:#D8E4DA;line-height:1.8}'
+ '.gd-over .gd-net{margin:0 0 14px;font:900 16px Tajawal,sans-serif;color:#FFE9A8;letter-spacing:.2px}';

function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function mount(host, ctx){
  var S = {
    board: [],          /* the items per column, bottom first, so a clear can fall */
    picked: [],
    moves: MOVES,
    left: SECONDS,
    timer: null,
    seed: 0,
    log: [],            /* every tap with its millisecond, so the server can replay the run */
    t0: 0,
    over: false,
    busy: false,
    stake: 0,
    paidIn: false
  };
  var root = el('div','gd-wrap');
  root.setAttribute('dir','rtl');
  var style = document.createElement('style');
  style.textContent = CSS;
  root.appendChild(style);

  var top = el('div','gd-top');
  var title = el('div','gd-title','ترتيب العناصر');
  var moves = el('span','gd-chip','0');
  var clock = el('span','gd-chip','0:' + SECONDS);
  top.appendChild(title); top.appendChild(moves); top.appendChild(clock);
  root.appendChild(top);

  var shelf = el('div','gd-shelf');
  root.appendChild(shelf);
  var msg = el('div','gd-msg','دوس 3 حاجات متشابهة');
  root.appendChild(msg);
  var bar = el('div','gd-bar');
  var again = el('button','gd-btn ghost','من جديد');
  var exit = el('button','gd-btn','خروج');
  bar.appendChild(again); bar.appendChild(exit);
  root.appendChild(bar);
  host.appendChild(root);
  /* the shell draws its own exit in the corner; this game carries its own at the
     bottom, and two exits on one screen read as a mistake */
  function hideShellExit(){
    var b = document.getElementById('cafe-exit-btn');
    if (b) b.style.display = 'none';
  }
  hideShellExit();
  /* the shell mounts its exit after the game does, so it has to be caught again */
  setTimeout(hideShellExit, 0);
  setTimeout(hideShellExit, 300);

  function deal(){
    /* a paid round carries the ticket seed; a free round takes a fresh one */
    S.seed = (ctx && ctx.seed) || (window.CafeGames && CafeGames.ticketSeed && CafeGames.ticketSeed()) || Math.floor(Math.random() * 4294967296);
    /* six of each of the four items, shuffled into the four columns: every clear has
       a partner, and the shelf can actually be emptied */
    var pool = [];
    ITEMS.forEach(function(it, i){ for (var n=0;n<6;n++) pool.push(i); });
    /* the board comes from the ticket seed, never from Math.random(): the server
       rebuilds the same shelf and replays the taps */
    var rng = (window.CafeGames && CafeGames.rng) ? CafeGames.rng(S.seed) : null;
    if (rng) rng.shuffle(pool);
    else for (var i=pool.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
    S.board = [];
    for (var c=0;c<COLS;c++){
      var col = [];
      for (var r=0;r<ROWS;r++) col.push(pool.pop());
      S.board.push(col);   /* index 0 is the bottom of the column */
    }
    S.picked = []; S.moves = MOVES; S.over = false; S.busy = false;
    S.left = SECONDS; S.log = []; S.t0 = Date.now();
    if (S.timer){ clearInterval(S.timer); }
    S.timer = setInterval(tick, 1000);
    paint(); setMsg('دوس 3 حاجات متشابهة');
  }

  function paint(){
    shelf.innerHTML = '';
    /* paint from the top row down so the visual order matches the array order */
    for (var r=ROWS-1;r>=0;r--){
      for (var c=0;c<COLS;c++){
        var cell = el('button','gd-cell');
        cell.type = 'button';
        var col = S.board[c] || [];
        var v = col[r];
        if (v == null){ cell.className = 'gd-cell empty'; }
        else {
          var img = document.createElement('img');
          img.src = ITEMS[v].src; img.alt = ITEMS[v].label; img.draggable = false;
          cell.appendChild(img);
          if (S.picked.indexOf(c + ':' + r) >= 0) cell.className = 'gd-cell on';
          cell.addEventListener('click', function(cc, rr){ return function(){ tap(cc, rr); }; }(c, r));
        }
        shelf.appendChild(cell);
      }
    }
    moves.textContent = S.moves + ' حركة';
  }

  function setMsg(t){ msg.textContent = t; }

  function tick(){
    if (S.over) return;
    S.left--;
    var m = Math.floor(Math.max(0,S.left) / 60), ss = Math.max(0,S.left) % 60;
    clock.textContent = m + ':' + (ss < 10 ? '0' + ss : ss);
    if (S.left <= 0) finish('lose');
  }

  function stamp(){ return Date.now() - S.t0; }

  function tap(c, r){
    if (S.over || S.busy) return;
    var col = S.board[c]; if (!col || col[r] == null) return;
    var key = c + ':' + r;
    var at = S.picked.indexOf(key);
    if (at >= 0){ S.picked.splice(at,1); paint(); return; }
    var v = col[r];
    if (S.picked.length && S.board[+S.picked[0].split(':')[0]][+S.picked[0].split(':')[1]] !== v){
      S.picked = []; /* a different item starts a new triple */
    }
    S.picked.push(key);
    if (window.CafeAudio) { try { CafeAudio.sfx('pick'); } catch(e){} }
    paint();
    if (S.picked.length === TRIPLE) clearTriple();
  }

  function clearTriple(){
    S.busy = true;
    var cells = S.picked.map(function(k){ var p = k.split(':'); return { c:+p[0], r:+p[1] }; });
    /* remove from the highest row first, so the lower indices stay valid */
    cells.sort(function(a,b){ return b.r - a.r; });
    /* the run log carries the finished triple, not the raw taps: the server checks the
       three cells are really the same item on the seeded shelf, then takes them off */
    S.log.push({ a:'x', i: cells.map(function(p){ return [p.c, p.r]; }), t: stamp() });
    cells.forEach(function(p){ S.board[p.c].splice(p.r,1); });
    S.picked = [];
    S.moves--;
    paint();
    if (window.CafeAudio) { try { CafeAudio.sfx('place'); } catch(e){} }
    var left = S.board.reduce(function(n, col){ return n + col.length; }, 0);
    setTimeout(function(){
      S.busy = false;
      if (left === 0){ finish('win'); return; }
      if (S.moves <= 0){ finish('lose'); return; }
      setMsg('فاضل ' + left + ' حاجة · ' + S.moves + ' حركة');
    }, 160);
  }

  function finish(outcome){
    S.over = true;
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    var bonus = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
    var signed = !!(window.CafeBackend && window.CafeBackend.signedIn && window.CafeBackend.signedIn());
    if (S.paidIn && window.CafeGames && CafeGames.settleRun){
      /* the shelf and the triples go to the server, which rebuilds the shelf from the
         ticket seed and decides the win itself */
      try { CafeGames.settleRun('goods', S.log); } catch(e){}
    } else if (S.paidIn && window.CafeGames && CafeGames.settleGame){
      try { if (CafeGames.recordResult) CafeGames.recordResult('goods', 'normal', outcome); } catch(e){}
      /* the server owns the coins: the ticket is settled there and it pays the win.
         a local credit on top of that would show the player money the ledger never
         received, so it is only used when nobody is signed in */
      try { CafeGames.settleGame('goods', 'normal', outcome, S.stake); } catch(e){}
    }
    var wallet = (ctx && ctx.coins) || (window.CafeGames && CafeGames.coins && CafeGames.coins()) || null;
    if (!signed && outcome === 'win' && bonus && wallet && wallet.add){ try { wallet.add(bonus); } catch(e){} }
    if (outcome === 'win' && window.CafeAudio){ try { CafeAudio.sfx('fanfare'); } catch(e){} }
    /* the shared end screen: card, cream text, gold button, never under the bar */
    var _gw = outcome === 'win';
    var _gstats = _gw
      ? [{ label:'كسبت', value:(bonus || 0) }, { label:'حركات فاضلة', value:(MOVES - S.moves) }]
      : [{ label:'فاضل على الرف', value:S.board.reduce(function(n,col){ return n+col.length; },0) }];
    if (S.stake){
      var _gdNet = (_gw ? (bonus || 0) : 0) - S.stake;
      _gstats.push({ label:'صافي', value:(_gdNet >= 0 ? '+' : '−') + Math.abs(_gdNet) });
    }
    var _gagain = function(){ try { start(true); } catch(e){} };
    if (window.CafeEndScreen && CafeEndScreen.show){
      CafeEndScreen.show({
        win: _gw,
        title: _gw ? 'الرف خلص' : 'الحركات خلصت',
        sub: _gw ? 'شلت الرف كله' : 'جرّب تاني',
        stats: _gstats,
        button: 'العب تاني',
        onClose: _gagain
      });
    } else { _gagain(); }
  }

  function start(free){
    if (S.over === false && S.board.length){ /* first start only */ }
    if (!free && window.CafeGames && CafeGames.pickStake){
      return CafeGames.pickStake('goods', 'normal', function(stake){
        S.stake = stake; S.paidIn = true; begin();
      });
    }
    begin();
  }

  function begin(){
    var fee = S.stake || 0;
    if (fee && !(window.CafeGames && CafeGames.chargeEntry && CafeGames.chargeEntry(fee))){
      setMsg('الكوينز مش كافية');
      return;
    }
    deal();
  }

  again.addEventListener('click', function(){
    if (S.over) return;
    if (window.CafeAudio){ try { CafeAudio.sfx('tap'); } catch(e){} }
    start(false);
  });
  exit.addEventListener('click', function(){
    if (window.CafeAudio){ try { CafeAudio.sfx('tap'); } catch(e){} }
    if (ctx && ctx.onExit) ctx.onExit();
  });

  deal();
  /* the first round is free practice: the stake is picked when the player asks for a
     paid round, so nobody is charged before he sees the board */
  setMsg('لفّة تجريبية · دوس 3 حاجات متشابهة');

  return { destroy: function(){
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    if (root.parentNode) root.parentNode.removeChild(root);
    var b = document.getElementById('cafe-exit-btn');
    if (b) b.style.display = '';
  } };
}

if (window.CafeGames && window.CafeGames.register){
  window.CafeGames.register({
    id:'goods',
    name:'ترتيب العناصر',
    icon:'assets/items/honey.webp',
    tagline:'دوس 3 حاجات متشابهة وفضّي الرف',
    mount: mount
  });
}
})();
