/* البالونات — كتلة بالونات ملوّنة، عندك 3 دقايق. تدوس بالونة فتنفجر مع كل اللي
   حواليها من نفس اللون، والكومبو بيزوّد النقاط كل ما تفجّر ورا بعض. الشكل هنا مرسوم
   بـSVG جوه التطبيق (مفيش ملف من أي لعبة تانية)، والألوان نفس ألوان الرف. */
(function(){
'use strict';

var COLORS = [
  { key:'red',    hex:'#E23A2E', dark:'#8E1B14', img:'assets/balloons/red.webp?v=1675' },
  { key:'orange', hex:'#F0862A', dark:'#A34C0C', img:'assets/balloons/orange.webp?v=1675' },
  { key:'yellow', hex:'#F5C518', dark:'#A37A00', img:'assets/balloons/yellow.webp?v=1675' },
  { key:'green',  hex:'#3FAE4A', dark:'#1D6B25', img:'assets/balloons/green.webp?v=1675' },
  { key:'teal',   hex:'#17B3A6', dark:'#0A6B63', img:'assets/balloons/teal.webp?v=1675' },
  { key:'blue',   hex:'#2E7FE0', dark:'#15498C', img:'assets/balloons/blue.webp?v=1675' },
  { key:'purple', hex:'#9B5BE0', dark:'#5A2A93', img:'assets/balloons/purple.webp?v=1675' },
  { key:'pink',   hex:'#EE6FA8', dark:'#A33166', img:'assets/balloons/pink.webp?v=1675' }
];
var COLS = 8, ROWS = 5, SECONDS = 60, TARGET = 70, COMBO_CAP = 5;   /* r=0 is the top row: gravity drops to r=ROWS-1 */

var CSS = ''
+ '.bl-wrap{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:36px 10px calc(106px + env(safe-area-inset-bottom,0px));'
+ '  font-family:Tajawal,Cairo,system-ui,sans-serif;color:#F6EEDC;'
+ '  background:radial-gradient(85% 62% at 50% 0%,#1C5233 0%,#123A25 42%,#0A1F15 78%,#07150E 100%);overflow:hidden}'
+ '.bl-bg{position:absolute;inset:0 0 106px 0;overflow:hidden;pointer-events:none;z-index:0}'
+ '.bl-far{position:absolute;opacity:.26;filter:blur(2.5px) saturate(.9)}'
+ '.bl-star{position:absolute;border-radius:50%;background:#FFF6E0}'
+ '.bl-conf{position:absolute;border-radius:2px;opacity:.45}'
+ '.bl-wrap>.bl-top,.bl-wrap>.bl-field{position:relative;z-index:1}'
+ '/* شريط الخروج يفضل فوق شاشة نهاية الجولة، عشان اللاعب يخرج في أي لحظة */'
+ '.bl-wrap>.bl-bar{position:relative;z-index:40!important}'
+ '.bl-wrap::after{content:"";position:absolute;left:0;right:0;bottom:0;height:78px;background:linear-gradient(180deg,rgba(8,23,16,0) 0%,#0B2418 45%,#0B2418 100%);z-index:41;pointer-events:none}'
+ '.bl-top{display:flex;flex-direction:column;align-items:center;gap:5px;flex:0 0 auto}'
+ '.bl-title{font:900 17px Tajawal,sans-serif;color:#3A2110;background:rgba(246,238,220,.82);border:1px solid rgba(243,197,106,.65);border-radius:999px;padding:2px 14px;text-shadow:none}'
+ '.bl-stats{display:flex;gap:8px;align-items:center}'
+ '.bl-chip{font:800 12px Tajawal,sans-serif;color:#FFF3D0;background:rgba(4,20,34,.6);'
+ '  border:1px solid rgba(255,233,184,.35);border-radius:999px;padding:5px 11px;direction:ltr}'
+ '.bl-chip.hot{background:linear-gradient(180deg,#FFD98A,#E08A10);color:#3A1A02;border-color:#FFE9B8}'
+ '.bl-field{position:relative;flex:1 1 auto;min-height:0;overflow:hidden!important;padding:4px 8px 18px;box-sizing:border-box;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);align-content:stretch;'
+ '  grid-template-rows:repeat(5,minmax(0,1fr));gap:2px}'
+ '.bl-b{position:relative;border:0;background:transparent;padding:0;cursor:pointer;display:grid;place-items:center;'
+ '  transition:transform .12s ease}'
+ '.bl-b::before{content:"";position:absolute;width:46%;height:46%;border-radius:50%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.62),rgba(255,255,255,0) 62%);opacity:.42;pointer-events:none;z-index:2}'
+ '.bl-b img{width:auto;height:78%;max-width:100%;display:block;object-fit:contain;'
+ '  filter:saturate(1.5) brightness(1.12) drop-shadow(0 6px 8px rgba(0,0,0,.5));animation:blSway 3.6s ease-in-out infinite;will-change:transform}'
+ '.bl-b::after{content:"";position:absolute;left:50%;top:88%;width:1px;height:14%;margin-left:-.5px;z-index:1;pointer-events:none;'
+ '  background:linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,.12) 55%,rgba(255,255,255,0))}'
+ '@keyframes blSway{0%,100%{transform:translateY(0) rotate(-2.2deg)}50%{transform:translateY(-3px) rotate(2.2deg)}}'
+ '.bl-rib{position:absolute;width:3px;height:8px;border-radius:1px;pointer-events:none;z-index:5}'
+ '.bl-rib.go{animation:blRib .44s ease-out forwards}'
+ '@keyframes blRib{to{transform:translate(var(--dx),var(--dy)) rotate(var(--rot));opacity:0}}'
+ '.bl-b:active{transform:scale(.92)}'
+ '.bl-b.pop img,.bl-b.pop .bl-bub{animation:blPop .3s ease forwards}'
+ '.bl-bub{display:block;width:auto;height:78%;aspect-ratio:205/256;border-radius:50% 50% 47% 47%/55% 55% 45% 45%;'
+ '  box-shadow:inset -6px -10px 18px rgba(0,0,0,.32),inset 5px 7px 14px rgba(255,255,255,.35),0 8px 12px rgba(0,0,0,.45);'
+ '  animation:blSway 3.6s ease-in-out infinite;will-change:transform}'
+ '@keyframes blPop{to{transform:scale(.2);opacity:0}}'
+ '.bl-b.gone{visibility:hidden}'
+ '.bl-bar{display:flex;gap:10px;flex:0 0 54px;height:54px;align-items:center;justify-content:center;padding:6px 10px;border-radius:15px;background:linear-gradient(180deg,rgba(6,22,36,.88),rgba(2,10,18,.95));border:1px solid rgba(190,231,255,.32);box-shadow:0 10px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12)}'
+ 'body.bl-open #cafe-exit-btn{display:none!important}'
+ '.bl-bar .bl-btn{min-width:132px;max-width:190px;flex:0 1 auto}'
+ '.bl-btn{flex:1 1 auto;border:1px solid rgba(243,197,106,.55);border-radius:12px;padding:11px 8px;font:900 13px Tajawal,sans-serif;cursor:pointer;background:linear-gradient(180deg,#F6EEDC,#E4D3AE) !important;color:#2B1A0E !important;'
+ '  color:#08243a;background:linear-gradient(180deg,#BEE7FF,#54B6EA);box-shadow:0 4px 0 #1d6d94}'
+ '.bl-btn.ghost{background:linear-gradient(180deg,#F3C56A,#B9772A) !important;color:#22160A !important;box-shadow:inset 0 2px 0 rgba(255,255,255,.4)}'
+ '.bl-btn:active{transform:translateY(2px)}'
+ '.bl-over{position:absolute;inset:0 0 138px 0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:rgba(4,10,16,.86);'
+ '  border-radius:14px;text-align:center;padding:18px}'
+ '.bl-over h3{margin:0 0 6px;font:900 20px Tajawal,sans-serif;color:#FFE9B8}'
+ '.bl-over p{margin:0 0 14px;font:700 13px Tajawal,sans-serif;color:#DCEBF5;line-height:1.8}'
+ '.bl-over .bl-net{margin:0 0 14px;font:900 16px Tajawal,sans-serif;color:#FFE9A8;letter-spacing:.2px}';

function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* the balloon art: eight real images, one per colour, from the artist */
function balloonImg(col, i){
  /* the real balloon picture, with the drawn balloon kept only as a fallback if the
     picture never arrives (so the board can never turn into a dark grid) */
  var im = document.createElement('img');
  im.src = col.img; im.alt = ''; im.draggable = false; im.loading = 'eager';
  im.style.animationDelay = ((i * 137) % 1000 / 1000 * 3.6).toFixed(2) + 's';
  var done = false;
  function fallback(){
    if (done || !im.parentNode) return;
    done = true;
    var d = document.createElement('span');
    d.className = 'bl-bub';
    d.style.background = 'radial-gradient(circle at 34% 26%,#FFFFFF 0%,' + col.hex + ' 34%,' + col.dark + ' 100%)';
    d.style.animationDelay = im.style.animationDelay;
    im.parentNode.replaceChild(d, im);
  }
  im.addEventListener('error', fallback);
  setTimeout(function(){ if (!(im.complete && im.naturalWidth > 0)) fallback(); }, 1500);
  return im;
}

/* the celebration sky behind the board: distant blurred balloons, stars, confetti */
function decor(){
  var bg = el('div','bl-bg');
  var i, d;
  for (i=0;i<11;i++){
    d = document.createElement('img');
    d.src = COLORS[i % COLORS.length].img; d.alt = ''; d.className = 'bl-far';
    d.style.left = (3 + (i * 29) % 92) + '%';
    var tp = (2 + (i * 41) % 88); if (tp > 70) tp = 70 - (i % 3) * 4;
    d.style.top = tp + '%';
    d.style.width = (22 + (i * 13) % 26) + 'px';
    bg.appendChild(d);
  }
  for (i=0;i<34;i++){
    d = el('div','bl-star');
    var sz = (i % 3 === 0) ? 3 : 2;
    d.style.width = sz + 'px'; d.style.height = sz + 'px';
    d.style.left = ((i * 37) % 97) + '%'; d.style.top = ((i * 53) % 96) + '%';
    d.style.opacity = (0.25 + (i % 4) * 0.15).toFixed(2);
    bg.appendChild(d);
  }
  var cols = ['#FFD98A','#8FE3FF','#FF9AB0','#B6F0A0','#E7C4FF'];
  for (i=0;i<22;i++){
    d = el('div','bl-conf');
    d.style.left = ((i * 61) % 98) + '%'; d.style.top = ((i * 79) % 97) + '%';
    d.style.background = cols[i % cols.length];
    d.style.transform = 'rotate(' + ((i * 47) % 180) + 'deg)';
    bg.appendChild(d);
  }
  return bg;
}

function mount(host, ctx){
  var S = { grid: [], popped: 0, score: 0, combo: 0, left: SECONDS, over: false, busy: false,
            stake: 0, paidIn: false, timer: null, startedAt: 0, seed: 0, log: [], t0: 0 };

  /* one seeded stream for the whole round: the server replays it and gets the same board */
  function rngOf(seed){
    if (window.CafeGames && CafeGames.rng) return CafeGames.rng(seed);
    return { int: function(n){ return Math.floor(Math.random() * n); } };
  }
  var RNG = null;

  var root = el('div','bl-wrap'); root.setAttribute('dir','rtl');
  var style = document.createElement('style'); style.textContent = CSS; root.appendChild(style);

  var top = el('div','bl-top');
  top.appendChild(el('div','bl-title','البالونات'));
  var stats = el('div','bl-stats');
  var timeChip = el('span','bl-chip','1:00');
  var scoreChip = el('span','bl-chip','0 / ' + TARGET);
  var comboChip = el('span','bl-chip hot','×1');
  stats.appendChild(timeChip); stats.appendChild(scoreChip); stats.appendChild(comboChip);
  top.appendChild(stats); root.appendChild(top);

  root.appendChild(decor());
  var field = el('div','bl-field'); root.appendChild(field);

  var bar = el('div','bl-bar');
  var again = el('button','bl-btn ghost','من جديد');
  var exit = el('button','bl-btn','خروج');
  bar.appendChild(again); bar.appendChild(exit); root.appendChild(bar);
  host.appendChild(root);
  document.body.classList.add('bl-open');
  function hideShellExit(){ var b = document.getElementById('cafe-exit-btn'); if (b) b.style.display = 'none'; }
  hideShellExit(); setTimeout(hideShellExit, 0); setTimeout(hideShellExit, 300);

  function deal(){
    S.seed = (ctx && ctx.seed) || (window.CafeGames && CafeGames.ticketSeed && CafeGames.ticketSeed()) || Math.floor(Math.random() * 4294967296);
    RNG = rngOf(S.seed);
    S.grid = [];
    for (var c=0;c<COLS;c++){
      var col = [];
      for (var r=0;r<ROWS;r++) col.push(RNG.int(COLORS.length));
      S.grid.push(col);
    }
    S.popped = 0; S.score = 0; S.combo = 0; S.left = SECONDS; S.over = false; S.busy = false;
    S.log = []; S.t0 = Date.now();
    paint(); paintStats();
  }

  /* what falls in after a pop: the survivors drop to the floor of their column and new
     balloons fill the top, so the board never runs dry and the score keeps coming */
  function settle(){
    for (var c=0;c<COLS;c++){
      var col = S.grid[c], keep = [];
      for (var r=0;r<ROWS;r++) if (col[r] != null) keep.push(col[r]);
      var next = [];
      for (var i=0;i<ROWS-keep.length;i++) next.push(RNG.int(COLORS.length));
      S.grid[c] = next.concat(keep);
    }
  }

  function paint(){
    field.innerHTML = '';
    for (var r=0;r<ROWS;r++){
      for (var c=0;c<COLS;c++){
        var v = S.grid[c] ? S.grid[c][r] : null;
        var b = el('button','bl-b');
        b.type = 'button';
        if (v == null){ b.className = 'bl-b gone'; }
        else {
          b.appendChild(balloonImg(COLORS[v], r * COLS + c));
          b.addEventListener('click', function(cc, rr){ return function(){ tap(cc, rr); }; }(c, r));
        }
        field.appendChild(b);
      }
    }
  }

  var RIB = ['#FFD98A','#8FE3FF','#FF9AB0','#B6F0A0','#E7C4FF'];
  function ribbons(p, v){
    var cell = field.children[p.r * COLS + p.c];
    if (!cell) return;
    var rect = cell.getBoundingClientRect(), fr = field.getBoundingClientRect();
    for (var i=0;i<4;i++){
      var r = el('div','bl-rib');
      r.style.left = (rect.left - fr.left + rect.width/2) + 'px';
      r.style.top = (rect.top - fr.top + rect.height/2) + 'px';
      r.style.background = RIB[(i + p.c + p.r) % RIB.length];
      r.style.setProperty('--dx', ((i - 1.5) * 14).toFixed(0) + 'px');
      r.style.setProperty('--dy', (-14 - (i % 3) * 9) + 'px');
      r.style.setProperty('--rot', ((i * 47) % 120 - 60) + 'deg');
      field.appendChild(r);
      (function(node){ setTimeout(function(){ if (node.parentNode) node.parentNode.removeChild(node); }, 460); }(r));
      r.className = 'bl-rib go';
    }
  }

  function paintStats(){
    var m = Math.floor(S.left / 60), s = S.left % 60;
    timeChip.textContent = m + ':' + (s < 10 ? '0' + s : s);
    scoreChip.textContent = S.score + ' / ' + TARGET;
    comboChip.textContent = '×' + Math.min(COMBO_CAP, Math.max(1, S.combo));
  }

  function group(c, r, seen){
    var v = S.grid[c] && S.grid[c][r];
    if (v == null) return [];
    var key = c + ':' + r;
    if (seen[key]) return [];
    seen[key] = 1;
    var out = [{ c:c, r:r }];
    [[1,0],[-1,0],[0,1],[0,-1]].forEach(function(d){
      var nc = c + d[0], nr = r + d[1];
      if (nc < 0 || nr < 0 || nc >= COLS || nr >= ROWS) return;
      if (S.grid[nc] && S.grid[nc][nr] === v) out = out.concat(group(nc, nr, seen));
    });
    return out;
  }

  function tap(c, r){
    if (S.over || S.busy) return;
    var cells = group(c, r, {});
    if (cells.length < 2){
      /* a single balloon is not worth a move: it just wobbles */
      S.combo = 0; paintStats(); return;
    }
    S.combo++;
    S.busy = true;
    var v = S.grid[c][r];
    S.log.push({ a:'t', i:[c, r], t: Date.now() - S.t0 });
    cells.forEach(function(p){
      S.grid[p.c][p.r] = null;
      var node = field.children[p.r * COLS + p.c];
      if (node){ node.className = 'bl-b pop'; }
      ribbons(p, v);
    });
    S.popped += cells.length;
    S.score += cells.length * Math.min(COMBO_CAP, Math.max(1, S.combo));
    settle();
    if (window.CafeAudio){ try { CafeAudio.sfx('pop'); } catch(e){} }
    paintStats();
    setTimeout(paint, 300);
    setTimeout(function(){
      S.busy = false;
      if (S.score >= TARGET) finish('win');
    }, 160);
  }

  function tick(){
    if (S.over) return;
    S.left--;
    paintStats();
    if (S.left <= 0) finish('lose');
  }

  function finish(outcome){
    if (S.over) return;
    S.over = true;
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    var bonus = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
    var signed = !!(window.CafeBackend && window.CafeBackend.signedIn && window.CafeBackend.signedIn());
    if (S.paidIn && window.CafeGames && CafeGames.settleRun){
      /* the taps go to the server, which rebuilds the grid and scores the run itself */
      try { CafeGames.settleRun('balloons', S.log); } catch(e){}
    } else if (S.paidIn && window.CafeGames && CafeGames.settleGame){
      try { if (CafeGames.recordResult) CafeGames.recordResult('balloons', 'normal', outcome); } catch(e){}
      try { CafeGames.settleGame('balloons', 'normal', outcome, S.stake); } catch(e){}
    }
    var wallet = (ctx && ctx.coins) || (window.CafeGames && CafeGames.coins && CafeGames.coins()) || null;
    if (!signed && outcome === 'win' && bonus && wallet && wallet.add){ try { wallet.add(bonus); } catch(e){} }
    /* the shared end screen, like every other game: dark-green card, cream text,
       gold button. The private overlay here drew pale-blue text on a blue-black
       veil and its button sat on the bottom bar. */
    var _win = outcome === 'win';
    var _net = null;
    if (S.stake) _net = (_win ? (bonus || 0) : 0) - S.stake;
    var _stats = [{ label:'نقطك', value:S.score }, { label:'فرّغت', value:S.popped }];
    if (_net !== null) _stats.push({ label:'صافي', value:(_net >= 0 ? '+' : '−') + Math.abs(_net) });
    var _again = function(){ try { start(false); } catch(e){} };
    if (window.CafeEndScreen && CafeEndScreen.show){
      CafeEndScreen.show({
        win: _win,
        title: _win ? 'وصلت للهدف' : 'الوقت خلص',
        sub: 'الهدف ' + TARGET + ' بالونة',
        stats: _stats,
        button: 'العب تاني',
        onClose: _again
      });
    } else { _again(); }
  }

  function begin(){
    var fee = S.stake || 0;
    if (fee && !(window.CafeGames && CafeGames.chargeEntry && CafeGames.chargeEntry(fee))) return;
    deal();
    S.startedAt = Date.now();
    if (S.timer) clearInterval(S.timer);
    S.timer = setInterval(tick, 1000);
  }

  function start(paid){
    if (paid && window.CafeGames && CafeGames.pickStake){
      return CafeGames.pickStake('balloons', 'normal', function(stake){
        S.stake = stake; S.paidIn = true; begin();
      });
    }
    begin();
  }

  again.addEventListener('click', function(){
    if (S.over) return;
    if (window.CafeAudio){ try { CafeAudio.sfx('tap'); } catch(e){} }
    /* free replay until the paid entry is approved: no stake bar, no coins move */
    start(false);
  });
  exit.addEventListener('click', function(){
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    if (ctx && ctx.onExit) ctx.onExit();
  });

  deal();
  S.timer = setInterval(tick, 1000);

  return { destroy: function(){
    if (S.timer){ clearInterval(S.timer); S.timer = null; }
    if (root.parentNode) root.parentNode.removeChild(root);
    document.body.classList.remove('bl-open');
    var b = document.getElementById('cafe-exit-btn'); if (b) b.style.display = '';
  } };
}

if (window.CafeGames && window.CafeGames.register){
  window.CafeGames.register({
    id:'balloons',
    name:'البالونات',
    icon:'assets/items/honey.webp',
    tagline:'دقيقة · فجّر نفس اللون وكمّل الكومبو لحد الهدف',
    mount: mount
  });
}
})();
