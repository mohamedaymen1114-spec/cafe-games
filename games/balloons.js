/* البالونات — كتلة بالونات ملوّنة، عندك ٣ دقايق. تدوس بالونة فتنفجر مع كل اللي
   حواليها من نفس اللون، والكومبو بيزوّد النقاط كل ما تفجّر ورا بعض. الشكل هنا مرسوم
   بـSVG جوه التطبيق (مفيش ملف من أي لعبة تانية)، والألوان نفس ألوان الرف. */
(function(){
'use strict';

var COLORS = [
  { key:'red',    a:'#FF8A8A', b:'#D01F2E', c:'#7C0B14' },
  { key:'orange', a:'#FFC46B', b:'#F07C10', c:'#8A3E00' },
  { key:'yellow', a:'#FFF08A', b:'#E8B500', c:'#7A5A00' },
  { key:'green',  a:'#9BEFB0', b:'#1FA84E', c:'#0A5227' },
  { key:'blue',   a:'#9FD2FF', b:'#1E63D6', c:'#0B2F73' },
  { key:'purple', a:'#D8B4FF', b:'#7B2FD6', c:'#3D0F73' }
];
var COLS = 8, ROWS = 7, SECONDS = 180;

var CSS = ''
+ '.bl-wrap{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;padding:46px 10px 10px;'
+ '  font-family:Tajawal,Cairo,system-ui,sans-serif;color:#F6EEDC;'
+ '  background:radial-gradient(120% 80% at 50% 0%,#3aa0d8,#0d2b45 62%,#07131f 100%)}'
+ '.bl-top{display:flex;flex-direction:column;align-items:center;gap:5px;flex:0 0 auto}'
+ '.bl-title{font:900 17px Tajawal,sans-serif;color:#FFE9B8;text-shadow:0 2px 8px rgba(0,0,0,.5)}'
+ '.bl-stats{display:flex;gap:8px;align-items:center}'
+ '.bl-chip{font:800 12px Tajawal,sans-serif;color:#FFF3D0;background:rgba(4,20,34,.6);'
+ '  border:1px solid rgba(255,233,184,.35);border-radius:999px;padding:5px 11px;direction:ltr}'
+ '.bl-chip.hot{background:linear-gradient(180deg,#FFD98A,#E08A10);color:#3A1A02;border-color:#FFE9B8}'
+ '.bl-field{position:relative;flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(8,minmax(0,1fr));'
+ '  grid-template-rows:repeat(7,minmax(0,1fr));gap:2px}'
+ '.bl-b{position:relative;border:0;background:transparent;padding:0;cursor:pointer;display:grid;place-items:center;'
+ '  transition:transform .12s ease}'
+ '.bl-b svg{width:86%;height:86%;display:block;filter:drop-shadow(0 3px 4px rgba(0,0,0,.45))}'
+ '.bl-b:active{transform:scale(.92)}'
+ '.bl-b.pop{animation:blPop .26s ease forwards}'
+ '@keyframes blPop{to{transform:scale(.2);opacity:0}}'
+ '.bl-b.gone{visibility:hidden}'
+ '.bl-bar{display:flex;gap:8px;flex:0 0 auto}'
+ '.bl-btn{flex:1 1 auto;border:0;border-radius:12px;padding:11px 8px;font:900 13px Tajawal,sans-serif;cursor:pointer;'
+ '  color:#08243a;background:linear-gradient(180deg,#BEE7FF,#54B6EA);box-shadow:0 4px 0 #1d6d94}'
+ '.bl-btn.ghost{background:rgba(255,255,255,.12);color:#EAF6FF;box-shadow:inset 0 0 0 1px rgba(190,231,255,.45)}'
+ '.bl-btn:active{transform:translateY(2px)}'
+ '.bl-over{position:absolute;inset:0;z-index:6;display:grid;place-items:center;background:rgba(4,10,16,.86);'
+ '  border-radius:14px;text-align:center;padding:18px}'
+ '.bl-over h3{margin:0 0 6px;font:900 20px Tajawal,sans-serif;color:#FFE9B8}'
+ '.bl-over p{margin:0 0 14px;font:700 13px Tajawal,sans-serif;color:#DCEBF5;line-height:1.8}';

function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

/* a glossy balloon: a lit top half, a shaded bottom, a knot and a short string */
function balloonSvg(col){
  return '<svg viewBox="0 0 40 52" xmlns="http://www.w3.org/2000/svg">'
    + '<defs><radialGradient id="bg' + col.key + '" cx="36%" cy="28%" r="72%">'
    + '<stop offset="0%" stop-color="' + col.a + '"/><stop offset="58%" stop-color="' + col.b + '"/>'
    + '<stop offset="100%" stop-color="' + col.c + '"/></radialGradient></defs>'
    + '<path d="M20 3c9 0 16 7.4 16 16.6C36 29 29 36 20 36S4 29 4 19.6C4 10.4 11 3 20 3Z" fill="url(#bg' + col.key + ')"/>'
    + '<ellipse cx="14" cy="14" rx="5" ry="7" fill="#fff" opacity=".38"/>'
    + '<path d="M17 36h6l-3 4Z" fill="' + col.c + '"/>'
    + '<path d="M20 40c3 4-3 6 0 10" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.4"/>'
    + '</svg>';
}

function mount(host, ctx){
  var S = { grid: [], popped: 0, score: 0, combo: 0, left: SECONDS, over: false, busy: false,
            stake: 0, paidIn: false, timer: null, startedAt: 0 };

  var root = el('div','bl-wrap'); root.setAttribute('dir','rtl');
  var style = document.createElement('style'); style.textContent = CSS; root.appendChild(style);

  var top = el('div','bl-top');
  top.appendChild(el('div','bl-title','البالونات'));
  var stats = el('div','bl-stats');
  var timeChip = el('span','bl-chip','3:00');
  var scoreChip = el('span','bl-chip','0');
  var comboChip = el('span','bl-chip hot','×1');
  stats.appendChild(timeChip); stats.appendChild(scoreChip); stats.appendChild(comboChip);
  top.appendChild(stats); root.appendChild(top);

  var field = el('div','bl-field'); root.appendChild(field);

  var bar = el('div','bl-bar');
  var again = el('button','bl-btn ghost','من جديد');
  var exit = el('button','bl-btn','خروج');
  bar.appendChild(again); bar.appendChild(exit); root.appendChild(bar);
  host.appendChild(root);
  function hideShellExit(){ var b = document.getElementById('cafe-exit-btn'); if (b) b.style.display = 'none'; }
  hideShellExit(); setTimeout(hideShellExit, 0); setTimeout(hideShellExit, 300);

  function deal(){
    S.grid = [];
    for (var c=0;c<COLS;c++){
      var col = [];
      for (var r=0;r<ROWS;r++) col.push(Math.floor(Math.random() * COLORS.length));
      S.grid.push(col);
    }
    S.popped = 0; S.score = 0; S.combo = 0; S.left = SECONDS; S.over = false; S.busy = false;
    paint(); paintStats();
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
          b.innerHTML = balloonSvg(COLORS[v]);
          b.addEventListener('click', function(cc, rr){ return function(){ tap(cc, rr); }; }(c, r));
        }
        field.appendChild(b);
      }
    }
  }

  function paintStats(){
    var m = Math.floor(S.left / 60), s = S.left % 60;
    timeChip.textContent = m + ':' + (s < 10 ? '0' + s : s);
    scoreChip.textContent = String(S.score);
    comboChip.textContent = '×' + Math.max(1, S.combo);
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
    cells.forEach(function(p){ S.grid[p.c][p.r] = null; });
    S.popped += cells.length;
    S.score += cells.length * Math.max(1, S.combo);
    if (window.CafeAudio){ try { CafeAudio.sfx('tap'); } catch(e){} }
    paint(); paintStats();
    var left = S.grid.reduce(function(n, col){ return n + col.filter(function(x){ return x != null; }).length; }, 0);
    setTimeout(function(){
      S.busy = false;
      if (left === 0) finish('win');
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
    if (S.paidIn && window.CafeGames && CafeGames.settleGame){
      try { if (CafeGames.recordResult) CafeGames.recordResult('balloons', 'normal', outcome); } catch(e){}
      try { CafeGames.settleGame('balloons', 'normal', outcome, S.stake); } catch(e){}
    }
    var wallet = (ctx && ctx.coins) || (window.CafeGames && CafeGames.coins && CafeGames.coins()) || null;
    if (!signed && outcome === 'win' && bonus && wallet && wallet.add){ try { wallet.add(bonus); } catch(e){} }
    var over = el('div','bl-over');
    over.appendChild(el('h3', null, outcome === 'win' ? 'فرّغت البالونات' : 'الوقت خلص'));
    over.appendChild(el('p', null, 'نقطك ' + S.score + ' · فرّغت ' + S.popped + ' بالونة'
      + (outcome === 'win' && bonus ? (' · كسبت ' + bonus + ' كوينز') : '')));
    var b = el('button','bl-btn','العب تاني');
    b.addEventListener('click', function(){ root.removeChild(over); start(false); });
    over.appendChild(b);
    root.appendChild(over);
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
    var b = document.getElementById('cafe-exit-btn'); if (b) b.style.display = '';
  } };
}

if (window.CafeGames && window.CafeGames.register){
  window.CafeGames.register({
    id:'balloons',
    name:'البالونات',
    icon:'assets/items/honey.webp',
    tagline:'٣ دقايق · فجّر نفس اللون وكمّل الكومبو',
    mount: mount
  });
}
})();
