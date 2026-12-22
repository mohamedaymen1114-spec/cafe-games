/* ما جونغ — بلاطات متراكبة على ٣ طوابق، تختار بلاطتين متطابقتين والبلاطة اللي
   متغطّية أو محشورة مايتلمسش. ٣ دقايق، والكومبو بيزوّد النقاط. الوجوه مرسومة
   بـSVG جوه التطبيق على وجوه الما جونغ المعروفة، والطاولة خضراء بإطار دهبي. */
(function(){
'use strict';

var UNITS = 2;                    /* a tile is 2x2 half-units */
var LAYERS = [
  { x0:0, x1:8, y0:0, y1:16 },   /* 5 x 9 = 45 */
  { x0:2, x1:6, y0:2, y1:14 },   /* 3 x 7 = 21, centred on the base */
  { x0:3, x1:5, y0:4, y1:12 }    /* 2 x 5 = 10, centred again */
];
var BASE_COLS = (LAYERS[0].x1 - LAYERS[0].x0) / UNITS + 1;
var BASE_ROWS = (LAYERS[0].y1 - LAYERS[0].y0) / UNITS + 1;
var SECONDS = 180, COMBO_WINDOW = 5000, SHUFFLES = 3;

var FACES = [];
['wan','pin','bam'].forEach(function(kind){
  for (var n=1;n<=9;n++) FACES.push({ id:kind + '-' + n, img:'assets/tiles/' + kind + '-' + n + '.webp' });
});
['e','s','w','n'].forEach(function(w){
  FACES.push({ id:'wind-' + w, img:'assets/tiles/wind-' + w + '.webp' });
});
['red','green','white'].forEach(function(c){
  FACES.push({ id:'dragon-' + c, img:'assets/tiles/dragon-' + c + '.webp' });
});

var CSS = ''
+ '.mj-wrap{position:absolute;inset:0;display:flex;flex-direction:column;gap:6px;padding:38px 6px calc(30px + env(safe-area-inset-bottom,0px));'
+ '  background:url(assets/v2/scenes/scene-mahjong.png) center center / cover no-repeat;'
+ '  font-family:Tajawal,Cairo,system-ui,sans-serif;color:#F6EEDC;overflow:hidden;'
+ '  background:radial-gradient(70% 44% at 50% 4%,rgba(255,224,150,.16),rgba(255,224,150,0) 70%),'
+ '  radial-gradient(120% 86% at 50% 0%,#1f7a4e 0%,#0f5236 38%,#08301f 70%,#04150d 100%)}'
+ '.mj-felt{position:absolute;inset:14px 6px 8px;border-radius:16px;pointer-events:none;'
+ '  background:radial-gradient(78% 60% at 50% 42%,rgba(46,168,110,.30),rgba(6,40,26,0) 72%);'
+ '  box-shadow:inset 0 0 0 2px rgba(255,214,138,.35),inset 0 0 40px rgba(0,0,0,.45)}'
+ '.mj-top{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:4px;flex:0 0 auto}'
+ '.mj-title{font:900 17px Tajawal,sans-serif;color:#FFE9B8;text-shadow:0 2px 8px rgba(0,0,0,.55)}'
+ '.mj-stats{display:flex;gap:8px;align-items:center}'
+ '.mj-chip{font:800 12px Tajawal,sans-serif;color:#FFF3D0;background:rgba(3,26,16,.62);'
+ '  border:1px solid rgba(255,233,184,.35);border-radius:999px;padding:4px 11px;direction:ltr}'
+ '.mj-chip.hot{background:linear-gradient(180deg,#FFD98A,#E08A10);color:#3A1A02;border-color:#FFE9B8}'
+ '.mj-board{position:relative;z-index:2;flex:1 1 auto;min-height:0;display:flex;align-items:flex-start;justify-content:center;padding-top:4px}'
+ '.mj-stage{position:relative}'
+ '.mj-tile{position:absolute;border:0;padding:0;background:none;cursor:pointer;transform-style:preserve-3d;'
+ '  transition:transform .1s ease,filter .1s ease}'
+ '.mj-face{position:absolute;inset:0;border-radius:6px;overflow:hidden;'
+ '  background:linear-gradient(180deg,#FFFDF4 0%,#F6EEDC 62%,#E8DCC2 100%);'
+ '  box-shadow:0 3px 0 #B9A783,0 5px 8px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.7)}'
+ '.mj-face img{width:100%;height:100%;display:block;object-fit:fill}'
+ '.mj-tile.locked .mj-face{filter:brightness(.74) saturate(.85)}'
+ '.mj-tile.sel .mj-face{box-shadow:0 0 0 2px #FFD166,0 0 12px rgba(255,209,102,.85),0 3px 0 #B9A783}'
+ '.mj-tile.shake{animation:mjShake .22s ease}'
+ '@keyframes mjShake{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}'
+ '.mj-tile.gone{visibility:hidden}'
+ '.mj-combo{position:absolute;left:0;right:0;top:44%;z-index:9;text-align:center;pointer-events:none;'
+ '  font:900 34px Tajawal,sans-serif;color:#FFE9A8;letter-spacing:1px;'
+ '  text-shadow:0 0 10px rgba(255,150,40,.95),0 3px 0 #B35400,0 6px 14px rgba(0,0,0,.6);opacity:0}'
+ '.mj-combo.on{animation:mjPop .85s ease-out}'
+ '@keyframes mjPop{0%{opacity:0;transform:scale(.6)}22%{opacity:1;transform:scale(1.12)}'
+ '  70%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.05) translateY(-14px)}}'
+ '.mj-bar{position:relative;z-index:3;display:flex;gap:8px;flex:0 0 auto;padding-bottom:4px}'
+ '.mj-btn{flex:1 1 auto;border:0;border-radius:12px;padding:11px 8px;font:900 13px Tajawal,sans-serif;cursor:pointer;'
+ '  color:#123; background:linear-gradient(180deg,#FFE3A8,#E7B44F);box-shadow:0 4px 0 #9C7420}'
+ '.mj-btn.ghost{background:rgba(255,255,255,.12);color:#EAF6FF;box-shadow:inset 0 0 0 1px rgba(255,233,184,.5)}'
+ '.mj-btn:active{transform:translateY(2px)}'
+ '.mj-over{position:absolute;inset:0;z-index:12;display:grid;place-items:center;background:rgba(3,14,9,.88);'
+ '  border-radius:14px;text-align:center;padding:18px}'
+ '.mj-over h3{margin:0 0 6px;font:900 20px Tajawal,sans-serif;color:#FFE9B8}'
+ '.mj-over p{margin:0 0 14px;font:700 13px Tajawal,sans-serif;color:#DCEBF5;line-height:1.8}';

function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* the classic mahjong faces, drawn here: dots, bamboo, characters, winds, dragons */
function faceSvg(f){
  var s = '<svg viewBox="0 0 48 62" xmlns="http://www.w3.org/2000/svg">';
  s += '<rect x="1.5" y="1.5" width="45" height="59" rx="5" fill="none" stroke="#D9C9A6" stroke-width="1.6"/>';
  var ink = '#123a2a', red = '#C0392B';
  if (f.kind === 'dots'){
    var pts = { 1:[[24,31]], 3:[[16,17],[32,17],[24,45]], 5:[[15,17],[33,17],[24,31],[15,45],[33,45]],
                7:[[14,14],[34,14],[24,25],[14,38],[34,38],[19,51],[29,51]],
                9:[[14,14],[24,14],[34,14],[14,31],[24,31],[34,31],[14,48],[24,48],[34,48]] }[f.n] || [[24,31]];
    pts.forEach(function(p, i){
      s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="5.4" fill="' + (i % 3 === 1 ? red : ink) + '"/>'
        +  '<circle cx="' + (p[0] - 1.4) + '" cy="' + (p[1] - 1.6) + '" r="1.7" fill="#fff" opacity=".55"/>';
    });
  } else if (f.kind === 'bamboo'){
    var cols = { 2:[[17,20],[31,20]], 4:[[15,18],[33,18],[15,42],[33,42]],
                 6:[[15,16],[24,16],[33,16],[15,40],[24,40],[33,40]],
                 8:[[14,14],[24,14],[34,14],[14,34],[24,34],[34,34],[19,52],[29,52]] }[f.n] || [[24,31]];
    cols.forEach(function(p, i){
      var col = (i === 0) ? red : ink;
      s += '<rect x="' + (p[0] - 3.4) + '" y="' + (p[1] - 8) + '" width="6.8" height="16" rx="3" fill="' + col + '"/>'
        +  '<rect x="' + (p[0] - 3.4) + '" y="' + (p[1] - 1) + '" width="6.8" height="1.8" fill="#FFFDF4" opacity=".8"/>';
    });
  } else if (f.kind === 'char'){
    var cn = ['', '一','二','三','四','五','六','七','八','九'][f.n] || '一';
    s += '<text x="24" y="26" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="20" font-weight="900" fill="' + red + '">' + cn + '</text>'
      +  '<text x="24" y="50" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="20" font-weight="900" fill="' + ink + '">萬</text>';
  } else {
    s += '<text x="24" y="43" text-anchor="middle" font-family="Tajawal,sans-serif" font-size="30" font-weight="900" fill="'
      +  (f.kind === 'dragon' ? red : ink) + '">' + f.t + '</text>';
  }
  return s + '</svg>';
}

function mount(host, ctx){
  var S = { tiles:[], sel:null, score:0, combo:0, lastMatch:0, left:SECONDS, over:false, timer:null,
            seed:0, shuffles:SHUFFLES, log:[], t0:0 };

  var root = el('div','mj-wrap'); root.setAttribute('dir','rtl');
  var style = document.createElement('style'); style.textContent = CSS; root.appendChild(style);
  root.appendChild(el('div','mj-felt'));

  var top = el('div','mj-top');
  top.appendChild(el('div','mj-title','ما جونغ'));
  var stats = el('div','mj-stats');
  var timeChip = el('span','mj-chip','3:00'), scoreChip = el('span','mj-chip','0'), comboChip = el('span','mj-chip hot','×1');
  stats.appendChild(timeChip); stats.appendChild(scoreChip); stats.appendChild(comboChip);
  top.appendChild(stats); root.appendChild(top);

  var board = el('div','mj-board'); root.appendChild(board);
  var stage = el('div','mj-stage'); board.appendChild(stage);
  var comboEl = el('div','mj-combo'); stage.appendChild(comboEl);

  var bar = el('div','mj-bar');
  var shuffleBtn = el('button','mj-btn ghost','خلط · ' + SHUFFLES);
  var again = el('button','mj-btn ghost','من جديد');
  var exit = el('button','mj-btn','خروج');
  bar.appendChild(shuffleBtn); bar.appendChild(again); bar.appendChild(exit); root.appendChild(bar);
  host.appendChild(root);
  function hideShellExit(){ var b = document.getElementById('cafe-exit-btn'); if (b) b.style.display = 'none'; }
  hideShellExit(); setTimeout(hideShellExit, 0); setTimeout(hideShellExit, 300);

  function positions(){
    var out = [];
    LAYERS.forEach(function(L, k){
      for (var x = L.x0; x <= L.x1; x += UNITS)
        for (var y = L.y0; y <= L.y1; y += UNITS)
          out.push({ id: k + ':' + x + ':' + y, layer:k, x:x, y:y, face:null, gone:false });
    });
    return out;
  }
  function covered(t, alive){
    for (var i=0;i<alive.length;i++){
      var o = alive[i];
      if (o.layer === t.layer + 1 && Math.abs(o.x - t.x) < UNITS && Math.abs(o.y - t.y) < UNITS) return true;
    }
    return false;
  }
  function sideFree(t, alive){
    var L = false, R = false;
    for (var i=0;i<alive.length;i++){
      var o = alive[i];
      if (o.layer !== t.layer) continue;
      if (o.y === t.y && o.x === t.x - UNITS) L = true;
      if (o.y === t.y && o.x === t.x + UNITS) R = true;
    }
    return !L || !R;
  }
  function isFree(t, alive){ return !covered(t, alive) && sideFree(t, alive); }

  /* the board is built backwards: two free tiles are taken off and given the same
     face, so the order they came off is always a way to clear the board */
  function deal(){
    if (!S.seed) S.seed = (ctx && ctx.seed) || (window.CafeGames && CafeGames.ticketSeed && CafeGames.ticketSeed()) || Math.floor(Math.random() * 4294967296);
    var rng = (window.CafeGames && CafeGames.rng) ? CafeGames.rng(S.seed) : null;
    var rnd = function(n){ return rng ? rng.int(n) : Math.floor(Math.random() * n); };
    var tiles = positions();
    var pool = tiles.slice();
    var deck = FACES.slice();
    for (var i = deck.length - 1; i > 0; i--){ var j = rnd(i + 1); var tmp = deck[i]; deck[i] = deck[j]; deck[j] = tmp; }
    var nextFace = 0;
    while (pool.length){
      var freeOnes = pool.filter(function(t){ return isFree(t, pool); });
      if (freeOnes.length < 2){
        freeOnes = pool.slice();                       /* never happens on these layouts */
      }
      var a = freeOnes.splice(rnd(freeOnes.length), 1)[0];
      var b = freeOnes.splice(rnd(freeOnes.length), 1)[0];
      var f = deck[nextFace++ % deck.length];
      a.face = f.id; b.face = f.id;
      pool = pool.filter(function(t){ return t !== a && t !== b; });
    }
    S.tiles = tiles; S.sel = null; S.score = 0; S.combo = 0; S.lastMatch = 0;
    S.left = SECONDS; S.over = false; S.shuffles = SHUFFLES; S.log = []; S.t0 = Date.now();
    shuffleBtn.textContent = 'خلط · ' + S.shuffles;
    render(); paintStats();
  }

  function render(){
    stage.innerHTML = '';
    stage.appendChild(comboEl);
    var alive = S.tiles.filter(function(t){ return !t.gone; });
    var PAD = 6, FLOOR = 12;
    var aw = (board.clientWidth || 360) - 2 * PAD;
    var ah = (board.clientHeight || 600) - PAD - FLOOR - 4;
    /* the layers sit on one grid, each inset by half a tile and centred, so the stack
       reads as one pile: no per-tile shift, no random look */
    var W = Math.floor(Math.min(aw / BASE_COLS, ah / BASE_ROWS));
    if (W < 24) W = 24;
    var H = W;
    stage.style.width = (BASE_COLS * W) + 'px';
    stage.style.height = (BASE_ROWS * H) + 'px';
    S.tiles.forEach(function(t){
      var b = el('button','mj-tile');
      b.type = 'button';
      b.dataset.id = t.id;
      b.style.width = W + 'px'; b.style.height = H + 'px';
      b.style.left = (t.x * W / 2) + 'px';
      b.style.top = (t.y * H / 2) + 'px';
      b.style.zIndex = String(t.layer * 40 + t.y * 2 + t.layer);
      var face = el('div','mj-face');
      var fdef = faceById(t.face);
      var im = document.createElement('img');
      im.src = fdef.img; im.alt = ''; im.draggable = false; im.decoding = 'async';
      face.appendChild(im); b.appendChild(face);
      if (t.gone) b.className = 'mj-tile gone';
      else {
        if (!isFree(t, alive)) b.className = 'mj-tile locked';
        if (S.sel && S.sel.id === t.id) b.className = 'mj-tile sel';
        b.addEventListener('click', function(){ tap(t); });
      }
      stage.appendChild(b);
    });
  }
  function faceById(id){ for (var i=0;i<FACES.length;i++) if (FACES[i].id === id) return FACES[i]; return FACES[0]; }

  function tap(t){
    if (S.over || t.gone) return;
    var alive = S.tiles.filter(function(x){ return !x.gone; });
    if (!isFree(t, alive)){
      var node = stage.querySelector('[data-id="' + t.id + '"]');
      if (node){ node.className = 'mj-tile locked shake'; setTimeout(function(){ node.className = 'mj-tile locked'; }, 240); }
      return;
    }
    if (!S.sel){ S.sel = t; render(); return; }
    if (S.sel.id === t.id){ S.sel = null; render(); return; }
    if (S.sel.face === t.face){
      var a = S.sel; S.sel = null;
      /* the pair goes in the run log, so the server can replay the board and decide */
      S.log.push({ a:'p', i:[S.tiles.indexOf(a), S.tiles.indexOf(t)], t: Date.now() - S.t0 });
      a.gone = true; t.gone = true;
      var now = Date.now();
      S.combo = (now - S.lastMatch <= COMBO_WINDOW) ? S.combo + 1 : 1;
      S.lastMatch = now;
      S.score += 10 * Math.max(1, S.combo);
      if (S.combo > 1) burst(S.combo);
      if (window.CafeAudio){ try { CafeAudio.sfx('tile'); } catch(e){} }
      render(); paintStats();
      if (!S.tiles.some(function(x){ return !x.gone; })) finish('win');
    } else {
      if (window.CafeAudio){ try { CafeAudio.sfx('invalid'); } catch(e){} }
      S.sel = t; render();
    }
  }

  /* three shuffles a round: the faces of the tiles still on the board are dealt again
     over the same slots, so a board that stalls can be opened up without a new game */
  function shuffleBoard(){
    if (S.over || S.shuffles <= 0) return;
    var alive = S.tiles.filter(function(t){ return !t.gone; });
    if (alive.length < 2) return;
    var faces = alive.map(function(t){ return t.face; });
    var rng = (window.CafeGames && CafeGames.rng) ? CafeGames.rng(S.seed + 7919 * (SHUFFLES - S.shuffles + 1)) : null;
    if (rng) rng.shuffle(faces);
    else for (var i = faces.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var tmp = faces[i]; faces[i] = faces[j]; faces[j] = tmp; }
    alive.forEach(function(t, k){ t.face = faces[k]; });
    S.sel = null; S.combo = 0;
    S.shuffles--;
    S.log.push({ a:'s', t: Date.now() - S.t0 });
    shuffleBtn.textContent = 'خلط · ' + S.shuffles;
    if (window.CafeAudio){ try { CafeAudio.sfx('tap'); } catch(e){} }
    render(); paintStats();
  }

  function burst(n){
    comboEl.textContent = 'كومبو ×' + n;
    comboEl.className = 'mj-combo';
    void comboEl.offsetWidth;
    comboEl.className = 'mj-combo on';
  }

  function paintStats(){
    var m = Math.floor(S.left / 60), s = S.left % 60;
    timeChip.textContent = m + ':' + (s < 10 ? '0' + s : s);
    scoreChip.textContent = String(S.score);
    comboChip.textContent = '×' + Math.max(1, S.combo);
  }

  function tick(){
    if (S.over) return;
    S.left--; paintStats();
    if (S.left <= 0) finish('lose');
  }

  function finish(outcome){
    if (S.over) return;
    S.over = true;
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    /* a paid run settles on the server, which replays the pairs from the ticket seed.
       with no ticket open this is a no-op, so free play never calls the server */
    if (window.CafeGames && CafeGames.settleRun){ try { CafeGames.settleRun('mahjong', S.log); } catch(e){} }
    if (outcome === 'win' && window.CafeAudio){ try { CafeAudio.sfx('fanfare'); } catch(e){} }
    var over = el('div','mj-over');
    over.appendChild(el('h3', null, outcome === 'win' ? 'خلّصت اللوحة' : 'الوقت خلص'));
    over.appendChild(el('p', null, 'نقطك ' + S.score + ' · فاضل ' + S.tiles.filter(function(t){ return !t.gone; }).length + ' بلاطة'));
    var b = el('button','mj-btn','العب تاني');
    b.addEventListener('click', function(){ root.removeChild(over); deal(); S.timer = setInterval(tick, 1000); });
    over.appendChild(b);
    root.appendChild(over);
  }

  shuffleBtn.addEventListener('click', shuffleBoard);
  again.addEventListener('click', function(){
    if (S.over) return;
    if (window.CafeAudio){ try { CafeAudio.sfx('tap'); } catch(e){} }
    /* free replay: no stake, no coins move */
    deal();
  });
  exit.addEventListener('click', function(){
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    if (ctx && ctx.onExit) ctx.onExit();
  });

  deal();
  S.timer = setInterval(tick, 1000);
  /* the board is measured before the shell has finished laying the game out, so the
     first fit can be too big: refit once the box is real, and on a resize */
  var lastBox = '';
  function refit(){
    var box = board.clientWidth + 'x' + board.clientHeight;
    if (!board.clientHeight) return;
    if (box === lastBox) return;
    lastBox = box;
    render();
  }
  setTimeout(refit, 40); setTimeout(refit, 260); setTimeout(refit, 800);
  window.addEventListener('resize', refit);

  return { destroy: function(){
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    try { window.removeEventListener('resize', refit); } catch(e){}
    if (root.parentNode) root.parentNode.removeChild(root);
    var b = document.getElementById('cafe-exit-btn'); if (b) b.style.display = '';
  } };
}

if (window.CafeGames && window.CafeGames.register){
  window.CafeGames.register({
    id:'mahjong',
    name:'ما جونغ',
    icon:'assets/items/tea.webp',
    tagline:'٣ دقايق · طابق البلاطات الحرة وكمّل الكومبو',
    mount: mount
  });
}
})();
