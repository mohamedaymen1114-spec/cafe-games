/* سلم وتعبان: 100 خانة، سلم يطلعك وتعبان ينزلك، والفوز لما توصل 100 بالظبط.
   اللعبة مهارة وحظ بلا فلوس: مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
var LADDERS = { 3:22, 8:30, 28:55, 36:70, 50:73, 71:92, 88:99 };
var SNAKES  = { 17:7, 54:34, 62:19, 64:60, 87:24, 93:73, 95:75 };
var CSS = `
.sn-root{position:absolute;inset:0;display:flex;flex-direction:column;padding:0;
  background:radial-gradient(120% 90% at 50% 0%,#1d3a5c,#0a1524 70%,#050a12 100%) !important;
  color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif;overflow:hidden}
/* the blue geometric wall behind the board, like the reference clip */
.sn-root::before{content:'';position:absolute;inset:0;pointer-events:none;opacity:.5;
  background-image:linear-gradient(135deg,rgba(120,190,255,.10) 25%,transparent 25%,transparent 50%,rgba(120,190,255,.10) 50%,rgba(120,190,255,.10) 75%,transparent 75%);
  background-size:26px 26px}
.sn-top{position:relative;z-index:5;display:flex;align-items:center;gap:8px;padding:6px 10px 2px}
.sn-back{display:none;border:1px solid rgba(243,197,106,.32);border-radius:999px;padding:5px 12px;background:rgba(8,20,34,.75);color:#F3E3BE;font:800 11.5px 'Tajawal',sans-serif}
.sn-tries{white-space:nowrap;font:800 11px 'Tajawal',sans-serif;color:#C9BFA8}
/* one tile per player: colour dot, name and the square they stand on */
.sn-tiles{flex:1 1 auto;display:flex;gap:6px;justify-content:center;min-width:0}
.sn-tile{display:flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;
  background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(0,0,0,.32));
  border:1px solid rgba(255,255,255,.18);box-shadow:0 3px 8px rgba(0,0,0,.5)}
.sn-tile b{font:900 11.5px 'Tajawal',sans-serif;color:#F6EEDC}
.sn-tile i{width:10px;height:10px;border-radius:50%;display:block;box-shadow:inset 0 -2px 3px rgba(0,0,0,.5),0 0 6px rgba(255,255,255,.25)}
.sn-tile span{font:800 10px 'Tajawal',sans-serif;color:#C9BFA8;direction:ltr}
.sn-tile.on{box-shadow:0 0 0 2px #FFD37A,0 3px 12px rgba(255,211,122,.45)}
.sn-main{position:relative;z-index:2;flex:1 1 auto;min-height:0;padding:0;overflow:hidden}
.sn-stage{position:absolute;inset:0;display:grid;place-items:center;perspective:1500px}
/* الشريط السفلي: الزهر والأزرار بره اللوحة، بارتفاع ثابت بيتحسب منه مقاس اللوحة */
.sn-bottom{position:relative;z-index:6;flex:0 0 auto;display:flex;flex-direction:column;gap:4px;padding:8px 24px 10px}
.sn-bottom .sn-msg{min-height:18px;padding:0}
/* the board is a real plank seen from above and a little in front: wood frame,
   a bevel and a soft shadow under it */
.sn-board{position:relative;width:320px;height:320px;max-width:100%;max-height:100%;
  border-radius:14px;padding:9px;
  background:linear-gradient(180deg,#7a4a22,#4d2c12 55%,#331b0a);
  box-shadow:0 26px 40px -12px rgba(0,0,0,.85),0 0 0 2px rgba(255,214,140,.35),
             inset 0 2px 0 rgba(255,220,160,.35),inset 0 -4px 8px rgba(0,0,0,.6)}
.sn-grid{position:relative;width:100%;height:100%;display:grid;
  grid-template-columns:repeat(10,minmax(0,1fr));grid-template-rows:repeat(10,minmax(0,1fr));gap:1.5px;
  border-radius:7px;overflow:hidden;box-shadow:inset 0 0 22px rgba(0,0,0,.65)}
.sn-cell{position:relative;min-height:0;display:block;border-radius:2px;
  background:linear-gradient(160deg,#f7efd8,#dccfae 70%,#c8b98f);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 3px rgba(0,0,0,.22)}
.sn-cell.alt{background:linear-gradient(160deg,#e9dcbb,#cbbb92 70%,#b3a279)}
.sn-cell b{position:absolute;top:1px;right:1px;font:900 11.5px 'Tajawal',sans-serif;color:#3d2f16;
  letter-spacing:0;line-height:1.05;padding:0 3px;border-radius:4px;z-index:2;
  background:rgba(255,252,240,.86);box-shadow:0 1px 2px rgba(0,0,0,.18)}
.sn-cell.up b{color:#1d6b45}
.sn-cell.down b{color:#a12b1f}
.sn-cell.here{box-shadow:inset 0 0 0 2px #FFD37A,inset 0 0 12px rgba(255,211,122,.55)}
.sn-links{position:absolute;inset:0;pointer-events:none;z-index:3}
.sn-nums{position:absolute;inset:0;pointer-events:none;z-index:4}
/* the two pawns: a turned wooden piece with a base, a body and a head */
.sn-pawn{position:absolute;width:19px;height:26px;margin:-24px 0 0 -9.5px;z-index:6;pointer-events:none;
  transition:left .18s ease,top .18s ease}
.sn-pawn .base{position:absolute;left:50%;bottom:0;width:19px;height:6px;margin-left:-9.5px;border-radius:50%;
  background:radial-gradient(50% 50% at 50% 40%,rgba(0,0,0,.55),rgba(0,0,0,0) 70%)}
.sn-pawn .body{position:absolute;left:50%;bottom:1px;width:14px;height:19px;margin-left:-7px;border-radius:7px 7px 5px 5px;
  box-shadow:inset -2px -2px 4px rgba(0,0,0,.45),inset 2px 2px 3px rgba(255,255,255,.55),0 3px 5px rgba(0,0,0,.5)}
.sn-pawn .head{position:absolute;left:50%;bottom:16px;width:10px;height:10px;margin-left:-5px;border-radius:50%;
  box-shadow:inset -2px -2px 3px rgba(0,0,0,.4),inset 1px 1px 2px rgba(255,255,255,.6)}
.sn-pawn.p0 .body,.sn-pawn.p0 .head{background:radial-gradient(60% 60% at 35% 30%,#ff8a72,#c32b1c 70%,#7d1409)}
.sn-pawn.p1 .body,.sn-pawn.p1 .head{background:radial-gradient(60% 60% at 35% 30%,#7fb6ff,#1f5fc4 70%,#0d2f70)}
/* the dice: a real cube that tumbles and settles on the face that was rolled */
.sn-dicebox{flex:0 0 auto;width:44px;height:44px;align-self:center;margin-inline-end:4px}
.sn-dice{position:relative;width:100%;height:100%;border-radius:11px;
  background:linear-gradient(155deg,#ffffff 0%,#f4f0e4 46%,#d9d2bf 78%,#bdb49c 100%);
  box-shadow:0 10px 18px rgba(0,0,0,.55),inset 0 2px 0 rgba(255,255,255,.95),
             inset 0 -5px 8px rgba(0,0,0,.22),inset 0 0 0 1px rgba(0,0,0,.18);
  background-repeat:no-repeat;background-position:center;background-size:74% 74%}
.sn-dice.roll{animation:snTumble .8s cubic-bezier(.32,.9,.3,1) both}
@keyframes snTumble{
  0%{transform:rotate(0deg) scale(1)}
  30%{transform:rotate(-190deg) scale(1.18)}
  62%{transform:rotate(150deg) scale(.92)}
  100%{transform:rotate(360deg) scale(1)}
}
.sn-msg{position:relative;z-index:5;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE9A8;min-height:18px;padding:1px 14px 4px;text-shadow:0 2px 6px #000}
.sn-actions{position:relative;z-index:5;display:flex;gap:8px;padding:0;align-items:center}
.sn-btn{flex:1 1 0;border:0;border-radius:13px;padding:11px 10px;font:900 13.5px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.45)}
.sn-btn.ghost{background:rgba(8,20,34,.8);border:1px solid rgba(243,197,106,.3);color:#F3E3BE;box-shadow:none}
.sn-btn:disabled{opacity:.5}

/* shared: the cafe scene behind every game screen */
.sn-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;
function inject(){ if (document.getElementById('sn-css')) return; var s=document.createElement('style'); s.id='sn-css'; s.textContent=CSS; document.head.appendChild(s); }
var S = { el:null, ctx:null, pos:[0,0], turn:0, tries:0, busy:false, grid:null, dice:null, tiles:null, rollB:null };

function cellNumber(r, c){ /* row 0 is the top row and holds 100..91 */
  var rowFromBottom = 9 - r;
  var base = rowFromBottom * 10;
  return (rowFromBottom % 2 === 0) ? base + (10 - c) : base + c + 1;
}
function paint(){
  if (!S.grid) return;
  S.grid.innerHTML = '';
  for (var r = 0; r < 10; r++){
    for (var c = 0; c < 10; c++){
      var n = cellNumber(r, c);
      var cell = document.createElement('div');
      var here = (S.pos[0] === n || S.pos[1] === n);
      cell.className = 'sn-cell' + (((r + c) % 2) ? ' alt' : '') + (LADDERS[n] ? ' up' : '') +
                       (SNAKES[n] ? ' down' : '') + (here ? ' here' : '');
      var b = document.createElement('b'); b.textContent = n; cell.appendChild(b);
      S.grid.appendChild(cell);
    }
  }
  drawLinks();
  paintNums();
  paintPawns();
  paintTiles();
  if (S.triesEl) S.triesEl.textContent = 'رميات ' + S.tries;
}
/* the square numbers sit on their own layer above the ladders and snakes, so a long
   ladder crossing a corner can never hide the number again */
function paintNums(){
  if (!S.grid) return;
  var old = S.grid.querySelector('.sn-nums'); if (old && old.parentNode) old.parentNode.removeChild(old);
  var layer = document.createElement('div'); layer.className = 'sn-nums';
  for (var i = 0; i < S.grid.children.length; i++){
    var el = S.grid.children[i];
    if (typeof el.className !== 'string' || el.className.indexOf('sn-cell') !== 0) continue;
    var n = parseInt(el.firstChild.textContent, 10);
    var b = document.createElement('b');
    b.textContent = n;
    b.style.position = 'absolute';
    b.style.left = (el.offsetLeft + el.offsetWidth - 2) + 'px';
    b.style.top = (el.offsetTop + 1) + 'px';
    b.style.transform = 'translateX(-100%)';
    b.style.font = "900 11.5px 'Tajawal',sans-serif";
    b.style.color = LADDERS[n] ? '#1d6b45' : (SNAKES[n] ? '#a12b1f' : '#3d2f16');
    b.style.padding = '0 3px';
    b.style.borderRadius = '4px';
    b.style.background = 'rgba(255,252,240,.9)';
    b.style.boxShadow = '0 1px 2px rgba(0,0,0,.25)';
    b.style.lineHeight = '1.1';
    layer.appendChild(b);
  }
  S.grid.appendChild(layer);
}
function cellEl(n){
  if (!S.grid) return null;
  for (var i = 0; i < S.grid.children.length; i++){
    var el = S.grid.children[i];
    if (typeof el.className === 'string' && el.className.indexOf('sn-cell') === 0 && parseInt(el.firstChild.textContent, 10) === n) return el;
  }
  return null;
}
/* the pawns stand on their square: a little shadow at the foot and the body above it,
   so a piece reads as a piece on a board and not as a dot on a picture */
function paintPawns(){
  if (!S.grid) return;
  var old = S.grid.querySelectorAll('.sn-pawn');
  for (var k = 0; k < old.length; k++) old[k].parentNode.removeChild(old[k]);
  [0, 1].forEach(function(pi){
    var n = S.pos[pi];
    var cell = cellEl(n === 0 ? 1 : n);
    if (!cell) return;
    var p = document.createElement('div');
    p.className = 'sn-pawn p' + pi;
    p.innerHTML = '<span class="base"></span><span class="body"></span><span class="head"></span>';
    var off = pi === 0 ? -5 : 5;
    p.style.left = (cell.offsetLeft + cell.offsetWidth / 2 + off) + 'px';
    p.style.top = (cell.offsetTop + cell.offsetHeight - 1) + 'px';
    S.grid.appendChild(p);
  });
}
function paintTiles(){
  if (!S.tiles) return;
  S.tiles.innerHTML = '';
  [{n:'أنت',c:'#c32b1c',p:0},{n:'الكمبيوتر',c:'#1f5fc4',p:1}].forEach(function(t){
    var d = document.createElement('div');
    d.className = 'sn-tile' + (S.turn === t.p ? ' on' : '');
    var dot = document.createElement('i'); dot.style.background = t.c;
    var nm = document.createElement('b'); nm.textContent = t.n;
    var sq = document.createElement('span'); sq.textContent = S.pos[t.p] === 0 ? '—' : String(S.pos[t.p]);
    d.appendChild(dot); d.appendChild(nm); d.appendChild(sq);
    S.tiles.appendChild(d);
  });
}

/* the ladders and the snakes are drawn on the board itself: the ladder gets two rails,
   rungs and a shadow under it, the snake gets a tapering body, a head and a shadow, and
   both stay translucent so the square numbers never disappear under them */
function drawLinks(){
  if (!S.grid) return;
  var old = S.grid.querySelector('.sn-links'); if (old && old.parentNode) old.parentNode.removeChild(old);
  var w = S.grid.clientWidth, h = S.grid.clientHeight;
  if (!w || !h) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'sn-links');
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  function center(n){
    var el = cellEl(n);
    if (!el) return null;
    return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
  }
  function add(tag, attrs){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    svg.appendChild(e);
    return e;
  }
  Object.keys(LADDERS).forEach(function(from){
    var a = center(parseInt(from, 10)), b = center(LADDERS[from]);
    if (!a || !b) return;
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len * 5.2, ny = dx / len * 5.2;
    /* the shadow first, so the ladder stands off the board */
    add('line', {x1:a.x+nx-2, y1:a.y+ny+4, x2:b.x+nx-2, y2:b.y+ny+4, stroke:'rgba(0,0,0,.42)', 'stroke-width':5.4, 'stroke-linecap':'round'});
    add('line', {x1:a.x-nx-2, y1:a.y-ny+4, x2:b.x-nx-2, y2:b.y-ny+4, stroke:'rgba(0,0,0,.42)', 'stroke-width':5.4, 'stroke-linecap':'round'});
    add('line', {x1:a.x+nx, y1:a.y+ny, x2:b.x+nx, y2:b.y+ny, stroke:'#B87A2E', 'stroke-width':5.2, 'stroke-linecap':'round'});
    add('line', {x1:a.x-nx, y1:a.y-ny, x2:b.x-nx, y2:b.y-ny, stroke:'#B87A2E', 'stroke-width':5.2, 'stroke-linecap':'round'});
    add('line', {x1:a.x+nx, y1:a.y+ny, x2:b.x+nx, y2:b.y+ny, stroke:'#F0C070', 'stroke-width':3.2, 'stroke-linecap':'round'});
    add('line', {x1:a.x-nx, y1:a.y-ny, x2:b.x-nx, y2:b.y-ny, stroke:'#F0C070', 'stroke-width':3.2, 'stroke-linecap':'round'});
    var steps = Math.max(3, Math.round(len / 12));
    for (var i = 1; i < steps; i++){
      var t = i / steps, px = a.x + dx * t, py = a.y + dy * t;
      add('line', {x1:px+nx, y1:py+ny+3, x2:px-nx, y2:py-ny+3, stroke:'rgba(0,0,0,.34)', 'stroke-width':3.4, 'stroke-linecap':'round'});
      add('line', {x1:px+nx, y1:py+ny, x2:px-nx, y2:py-ny, stroke:'#FFE0A0', 'stroke-width':2.8, 'stroke-linecap':'round'});
    }
  });
  Object.keys(SNAKES).forEach(function(from){
    var a = center(parseInt(from, 10)), b = center(SNAKES[from]);
    if (!a || !b) return;
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len, amp = Math.min(16, len * 0.26);
    /* a snake, not a scribble: the spine waves, the body is fat behind the head and
       thins to the tail, and every segment is drawn as a round-capped stroke so the
       silhouette is smooth */
    var N = 26, pts = [];
    for (var i = 0; i <= N; i++){
      var t = i / N;
      var sway = Math.sin(t * Math.PI * 3.2) * amp * Math.sin(t * Math.PI);
      pts.push({ x: a.x + dx * t + nx * sway, y: a.y + dy * t + ny * sway, t: t });
    }
    function w(t){ return 13.4 - 9.4 * Math.pow(t, 0.62); }
    for (var k = 0; k < N; k++){
      var p0 = pts[k], p1 = pts[k + 1], wd = w(p0.t);
      add('line', {x1:p0.x + 2, y1:p0.y + 3, x2:p1.x + 2, y2:p1.y + 3,
        stroke:'rgba(0,0,0,.38)', 'stroke-width':wd, 'stroke-linecap':'round'});
    }
    for (var k2 = 0; k2 < N; k2++){
      var q0 = pts[k2], q1 = pts[k2 + 1], wd2 = w(q0.t);
      add('line', {x1:q0.x, y1:q0.y, x2:q1.x, y2:q1.y,
        stroke: (k2 % 2 ? '#2e8f68' : '#37a97b'), 'stroke-width':wd2, 'stroke-linecap':'round'});
    }
    for (var k3 = 0; k3 < N; k3 += 2){
      var r0 = pts[k3], r1 = pts[k3 + 1], wd3 = Math.max(1, w(r0.t) * 0.34);
      add('line', {x1:r0.x, y1:r0.y - w(r0.t) * 0.22, x2:r1.x, y2:r1.y - w(r1.t) * 0.22,
        stroke:'#8ff0c4', 'stroke-width':wd3, 'stroke-linecap':'round', opacity:.55});
    }
    /* the head: an oval turned along the body, with two eyes and a forked tongue */
    var hx = pts[0].x, hy = pts[0].y, h2 = pts[2];
    var ang = Math.atan2(hy - h2.y, hx - h2.x) * 180 / Math.PI;
    var g = add('g', {transform:'translate(' + hx + ' ' + hy + ') rotate(' + ang + ')'});
    var eh = document.createElementNS(NS, 'ellipse');
    eh.setAttribute('rx', 11.6); eh.setAttribute('ry', 8.4); eh.setAttribute('fill', '#2e8f68');
    eh.setAttribute('stroke', '#12513a'); eh.setAttribute('stroke-width', '1.2');
    g.appendChild(eh);
    [[3.4,-2.4],[3.4,2.4]].forEach(function(e){
      var c1 = document.createElementNS(NS, 'circle');
      c1.setAttribute('cx', e[0]); c1.setAttribute('cy', e[1]); c1.setAttribute('r', '2.3');
      c1.setAttribute('fill', '#fff8d8'); g.appendChild(c1);
      var c2 = document.createElementNS(NS, 'circle');
      c2.setAttribute('cx', e[0] + 0.7); c2.setAttribute('cy', e[1]); c2.setAttribute('r', '1.1');
      c2.setAttribute('fill', '#0b1a14'); g.appendChild(c2);
    });
    var tg = document.createElementNS(NS, 'path');
    tg.setAttribute('d', 'M9 0 L15 0 M15 0 L19 -2.6 M15 0 L19 2.6');
    tg.setAttribute('stroke', '#e8503a'); tg.setAttribute('stroke-width', '1.6');
    tg.setAttribute('fill', 'none'); tg.setAttribute('stroke-linecap', 'round');
    g.appendChild(tg);
    add('circle', {cx:b.x, cy:b.y, r:2.2, fill:'#2e8f68', opacity:.9});
  });
  S.grid.appendChild(svg);
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }

/* the dice: a real cube that tumbles through the air and settles showing the number */
var PIPS = {
  1:[[1,1]], 2:[[0,0],[2,2]], 3:[[0,0],[1,1],[2,2]],
  4:[[0,0],[2,0],[0,2],[2,2]], 5:[[0,0],[2,0],[1,1],[0,2],[2,2]],
  6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]
};
function pipURI(n){
  var dots = PIPS[n].map(function(d){
    return '<circle cx="' + (6 + d[0] * 12) + '" cy="' + (6 + d[1] * 12) + '" r="3.6" fill="#1b1b1b"/>';
  }).join('');
  return 'url("data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36">' + dots + '</svg>') + '")';
}
var FACE_TURN = {1:'', 2:'rotateY(180deg)', 3:'rotateY(-90deg)', 4:'rotateY(90deg)', 5:'rotateX(-90deg)', 6:'rotateX(90deg)'};
var DICE_BASE = 'rotateX(-18deg) rotateY(24deg)';
function showDice(n){
  if (!S.dice) return;
  /* the pips are one layer over the ivory face: setting the image alone would wipe
     the face and leave a transparent cube */
  S.dice.style.backgroundImage = pipURI(n) + ', ' + DICE_FACE;
  S.dice.style.backgroundSize = '74% 74%, 100% 100%';
  S.dice.style.backgroundPosition = 'center, center';
  S.dice.style.backgroundRepeat = 'no-repeat, no-repeat';
}
var DICE_FACE = 'linear-gradient(155deg,#ffffff 0%,#f4f0e4 46%,#d9d2bf 78%,#bdb49c 100%)';
function throwDice(n, done){
  if (!S.dice){
    if (done) done();
    return;
  }
  S.dice.classList.remove('roll');
  void S.dice.offsetWidth;
  S.dice.classList.add('roll');
  setTimeout(function(){
    S.dice.classList.remove('roll');
    showDice(n);
    if (done) done();
  }, 820);
}

function movePiece(pi, from, to, done){
  var steps = Math.abs(to - from), dir = to > from ? 1 : -1;
  if (steps > 12 || to < from){ S.pos[pi] = to; paintPawns(); paintTiles(); if (done) done(); return; }
  var i = 0;
  (function walk(){
    if (i >= steps){ if (done) done(); return; }
    i++; S.pos[pi] = from + dir * i;
    paintPawns(); paintTiles();
    if (i % 1 === 0) sfx('tap');
    setTimeout(walk, 130);
  })();
}
function sfx(name){ try { if (window.CafeAudio && CafeAudio.sfx) CafeAudio.sfx(name); } catch(e){} }

function roll(){
  if (S.busy) return;
  S.busy = true;
  if (S.rollB) S.rollB.disabled = true;
  var pi = S.turn, d = 1 + Math.floor(Math.random() * 6);
  S.tries++;
  if (S.triesEl) S.triesEl.textContent = 'رميات ' + S.tries;
  throwDice(d, function(){
    var from = S.pos[pi], next = from + d;
    if (next > 100){
      say((pi ? 'الكمبيوتر' : 'أنت') + ': الزهر ' + d + ' — محتاج رقم مظبوط عشان توصل 100');
      return endTurn();
    }
    movePiece(pi, from, next, function(){
      var note = (pi ? 'الكمبيوتر' : 'أنت') + ' · الزهر ' + d + ' · وصلت لـ ' + next;
      var jump = 0;
      if (LADDERS[next]){ jump = LADDERS[next]; note += ' · سلم! طلعت لـ' + jump; }
      else if (SNAKES[next]){ jump = SNAKES[next]; note += ' · تعبان! نزلت لـ' + jump; }
      if (jump){
        setTimeout(function(){
          S.pos[pi] = jump;
          paintPawns(); paintTiles(); paint();
          afterJump(note);
        }, 320);
        return;
      }
      afterJump(note);
    });
  });
  function afterJump(note){
    say(note);
    if (S.pos[pi] === 100){
      say((pi ? 'الكمبيوتر وصل 100' : 'وصلت 100') + ' في ' + S.tries + ' رمية');
      S.busy = false; if (S.rollB) S.rollB.disabled = false;
      return;
    }
    endTurn();
  }
  function endTurn(){
    S.turn = 1 - S.turn;
    paintTiles();
    S.busy = false;
    if (S.rollB) S.rollB.disabled = (S.turn === 1);
    if (S.turn === 1) setTimeout(function(){ if (S.turn === 1) roll(); }, 620);
  }
}

function layout(){
  if (!S.board) return;
  var hw = (S.host && S.host.clientWidth) || window.innerWidth;
  var hh = (S.host && S.host.clientHeight) || window.innerHeight;
  var topH = S.topEl ? S.topEl.offsetHeight : 46;
  var botH = S.botEl ? S.botEl.offsetHeight : 96;
  var availW = hw - 48;                       /* هامش آمن ٢٤ من كل حرف */
  var availH = hh - topH - botH - 6;
  var side = Math.max(220, Math.floor(Math.min(availW, availH)));
  S.board.style.width = side + 'px';
  S.board.style.height = side + 'px';
  if (S.grid){
    var inner = Math.max(120, side - 18);   /* اللوحة فيها padding ٩ من كل ناحية */
    S.grid.style.width = inner + 'px';
    S.grid.style.height = inner + 'px';
  }
}
function relayout(){
  layout();
  paint();
}

function mount(host, ctx){
  inject();
  S.ctx = ctx; S.host = host;
  var root = document.createElement('div'); root.className = 'sn-root'; S.el = root;
  var top = document.createElement('div'); top.className = 'sn-top'; S.topEl = top;
  var back = document.createElement('button'); back.className = 'sn-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var tiles = document.createElement('div'); tiles.className = 'sn-tiles'; S.tiles = tiles;
  var tr = document.createElement('div'); tr.className = 'sn-tries'; S.triesEl = tr;
  top.appendChild(back); top.appendChild(tiles); top.appendChild(tr);
  var main = document.createElement('div'); main.className = 'sn-main';
  var stage = document.createElement('div'); stage.className = 'sn-stage';
  var board = document.createElement('div'); board.className = 'sn-board';
  var grid = document.createElement('div'); grid.className = 'sn-grid'; S.grid = grid; S.board = board;
  board.appendChild(grid);
  stage.appendChild(board);
  main.appendChild(stage);
  var bottom = document.createElement('div'); bottom.className = 'sn-bottom'; S.botEl = bottom;
  var dbox = document.createElement('div'); dbox.className = 'sn-dicebox';
  var dice = document.createElement('div'); dice.className = 'sn-dice'; S.dice = dice;
  dbox.appendChild(dice);
  var msg = document.createElement('div'); msg.className = 'sn-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'sn-actions';
  var rollB = document.createElement('button'); rollB.className = 'sn-btn'; rollB.textContent = 'ارمي الزهر';
  rollB.addEventListener('click', roll);
  S.rollB = rollB;
  var again = document.createElement('button'); again.className = 'sn-btn ghost'; again.textContent = 'من الأول';
  again.addEventListener('click', function(){
    S.pos = [0,0]; S.tries = 0; S.turn = 0; S.busy = false;
    if (S.rollB) S.rollB.disabled = false;
    showDice(1); say('ارمي الزهر ووصل 100'); relayout();
  });
  acts.appendChild(dbox); acts.appendChild(again); acts.appendChild(rollB);
  bottom.appendChild(msg); bottom.appendChild(acts);
  root.appendChild(top); root.appendChild(main); root.appendChild(bottom);
  host.appendChild(root);
  S.pos = [0,0]; S.turn = 0; S.tries = 0; S.busy = false;
  showDice(1);
  layout(); paint(); say('ارمي الزهر ووصل 100');
  setTimeout(relayout, 120);
  setTimeout(relayout, 500);
  window.addEventListener('resize', function(){ setTimeout(relayout, 60); });
}

window.CafeGames.register({
  id: 'snakeladder',
  name: 'سلم وتعبان',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M6 20V6a3 3 0 0 1 6 0v12a3 3 0 0 0 6 0V4"/><path d="M3.5 20h5M15.5 4h5"/></svg>',
  tagline: 'مية خانة · سلم وتعبان',
  mount: mount
});
window.SnakeLadderGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
