/* بلياردو: طاولة على الكانفس، تدوس على الكورة البيضاء وتشد عكس اتجاه الرمي وتفلت.
   فيزيا بسيطة (احتكاك + ارتداد من الحواف + تصادم كور). مفيش كوينز ولا فلوس في اللعبة دي. */
(function(){
'use strict';
var CSS = `
.bi-root{position:absolute;inset:0;overflow:hidden;background:#070C0A;color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bi-top{position:absolute;top:0;left:0;right:0;height:40px;z-index:6;display:flex;flex-wrap:wrap;align-items:center;align-content:center;gap:2px 8px;padding:0 10px;background:linear-gradient(180deg,rgba(4,8,6,.96),rgba(4,8,6,.82));border-bottom:1px solid rgba(243,197,106,.22)}
.bi-back{border:1px solid rgba(243,197,106,.32);border-radius:999px;padding:4px 11px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 11.5px 'Tajawal',sans-serif;flex:0 0 auto}
.bi-name{flex:1 1 auto;text-align:center;font:900 14px 'Tajawal',sans-serif;color:#FFE9A8}
.bi-score{font:800 11.5px 'Tajawal',sans-serif;color:#C9BFA8;flex:0 0 auto;text-align:center;direction:ltr}
/* the turn clock sits in the header the way the café table shows it: a gold ring with
   the seconds left inside */
/* the ball strip: the balls still out for each side, in a row above the felt. a ball
   that has dropped keeps its place in the row and goes dark, so nothing is counted */
.bi-strip{flex:0 0 100%;order:9;height:24px;display:flex;align-items:center;justify-content:center;gap:4px;direction:rtl}
.bi-strip:empty{display:none}
.bi-strip .bi-half{display:flex;align-items:center;gap:2px}
.bi-strip .bi-sep{width:1px;height:16px;background:linear-gradient(180deg,rgba(243,197,106,0),rgba(243,197,106,.85),rgba(243,197,106,0))}
.bi-strip i{width:clamp(15px,1.35vw,21px);height:clamp(15px,1.35vw,21px);border-radius:50%;display:block;
  background-size:cover;background-position:center;
  box-shadow:0 1px 3px rgba(0,0,0,.6),inset 0 0 0 1px rgba(0,0,0,.4),0 0 0 1px rgba(255,255,255,.08)}
.bi-strip i.out{opacity:.16;filter:grayscale(1);box-shadow:none}
.bi-strip .bi-gl{font:900 10px 'Tajawal',sans-serif;color:#8B8676;padding:0 7px;white-space:nowrap}
.bi-strip .bi-gl.mine{color:#FFD37A;text-shadow:0 0 10px rgba(255,211,122,.55)}
.bi-clock{flex:0 0 auto;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;
  font:900 12px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(12,18,14,.72);
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.55);letter-spacing:.5px}
.bi-clock.low{color:#FFB4A2;box-shadow:inset 0 0 0 2px rgba(255,120,90,.7)}
.bi-top.has-strip{height:66px}
.bi-top.has-strip ~ .bi-stage{inset:66px 0 0 0}
.bi-stage{position:absolute;inset:40px 0 0 0;z-index:0;overflow:hidden;background:radial-gradient(90% 80% at 50% 30%,#1b2a22,#0a120e 70%,#050806 100%);
  perspective:1400px;perspective-origin:50% 38%}
/* the table is a real plane tilted away from the camera: rails get thickness from the
   shadow, the felt is lit by the two lamps, and the balls sit in the same plane */
.bi-plane{position:absolute;inset:0;transform-origin:50% 50%;transform:rotateX(22deg) scale(0.93) scaleY(1.06);
  transform-style:preserve-3d}
/* the table's front edge: without it a tilted plane is still a flat picture */
.bi-edge{position:absolute;left:2%;right:2%;bottom:-13px;height:16px;border-radius:0 0 8px 8px;
  background:linear-gradient(180deg,#6b4423 0%,#4a2c14 45%,#25150a 100%);
  box-shadow:0 10px 18px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,214,150,.45)}
.bi-light{position:absolute;inset:0;z-index:4;pointer-events:none;
  background:radial-gradient(26% 34% at 28% 6%,rgba(255,248,220,.62),rgba(255,248,220,0) 72%),
             radial-gradient(26% 34% at 72% 6%,rgba(255,248,220,.62),rgba(255,248,220,0) 72%),
             radial-gradient(70% 55% at 50% 40%,rgba(255,252,235,.10),rgba(0,0,0,0) 70%),
             radial-gradient(120% 100% at 50% 45%,rgba(0,0,0,0) 45%,rgba(0,0,0,.55) 100%)}
.bi-shadow{position:absolute;left:-2%;right:-2%;bottom:-4%;height:14%;z-index:-1;
  background:radial-gradient(60% 100% at 50% 0%,rgba(0,0,0,.75),rgba(0,0,0,0) 72%);filter:blur(6px)}
/* the table is a real photograph: the canvas is laid exactly over the felt */
.bi-table{position:absolute;inset:0;width:100%;height:100%;background:url(assets/billiards/table-top.webp) center center / 100% 100% no-repeat;
  filter:drop-shadow(0 26px 30px rgba(0,0,0,.72)) brightness(1.06) saturate(1.14) contrast(1.04)}
/* a real cue: dark butt, maple shaft, white ferrule, blue tip - drawn, not a photo line */
.bi-cue{position:absolute;z-index:3;pointer-events:none;display:none;transform-origin:100% 50%;
  border-radius:4px;
  background:linear-gradient(90deg,#4a2c14 0%,#6b4423 14%,#8a5a2b 26%,#b98a4e 40%,#d9b483 52%,#efdfc2 68%,#fbf6ea 76%,#ffffff 79%,#f4f8ff 81%,#2f6ea8 82.5%,#1b466f 85%,#2f6ea8 87%,rgba(0,0,0,0) 87.5%);
  box-shadow:0 3px 7px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -1px 0 rgba(0,0,0,.45)}
.bi-canvas{display:block;width:100%;height:100%;touch-action:none;border-radius:10px}
.bi-balls{position:absolute;inset:0;pointer-events:none;overflow:visible}
.bi-balls img{position:absolute;display:block;image-rendering:auto;will-change:transform}
.bi-balls .bi-shd{position:absolute;border-radius:50%;pointer-events:none;
  background:radial-gradient(50% 50% at 50% 50%,rgba(0,0,0,.50),rgba(0,0,0,.26) 55%,rgba(0,0,0,0) 100%)}
.bi-cue{position:absolute;z-index:3;pointer-events:none;display:none;transform-origin:100% 50%}
.bi-canvas{position:absolute;left:8px;right:8px;top:4px;bottom:4px;width:calc(100% - 16px);height:calc(100% - 8px);display:block;border-radius:14px;touch-action:none}
.bi-msg{position:absolute;left:120px;top:10px;z-index:5;text-align:center;font:900 12px 'Tajawal',sans-serif;color:#FFE9A8;padding:5px 14px;border-radius:999px;background:rgba(4,8,6,.72);border:1px solid rgba(243,197,106,.28);white-space:nowrap;max-width:calc(100% - 136px);overflow:hidden;text-overflow:ellipsis}
.bi-actions{display:flex;gap:6px;flex:0 0 auto}
.bi-btn{flex:0 0 auto;border:0;border-radius:999px;padding:5px 13px;font:900 11.5px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.bi-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
/* the power bar: a vertical gauge on the side of the screen. it rises with the pull
   and its colour goes green -> yellow -> red, so the strength is read at a glance */
.bi-msg:empty{display:none}
.bi-power{position:absolute;right:12px;top:50%;transform:translateY(-50%);width:46px;height:64%;z-index:8;opacity:1;pointer-events:auto;touch-action:none;cursor:ns-resize}
.bi-power.on .bi-power-track{box-shadow:inset 0 0 12px rgba(0,0,0,.75),0 0 16px rgba(255,190,80,.55)}
.bi-power-track{position:absolute;inset:0;border-radius:999px;background:rgba(3,7,5,.80);border:1px solid rgba(243,197,106,.5);
  box-shadow:inset 0 0 12px rgba(0,0,0,.75),0 2px 12px rgba(0,0,0,.5);overflow:hidden}
.bi-power-fill{position:absolute;left:3px;right:3px;bottom:3px;height:0;overflow:hidden;border-radius:999px}
.bi-power-fill i{position:absolute;left:0;right:0;bottom:0;height:0;display:block;
  background:linear-gradient(0deg,#35D07C 0%,#7BE06A 22%,#FFD24A 52%,#FF8A2B 78%,#FF3B2F 100%);
  box-shadow:0 0 14px rgba(255,180,60,.55)}
.bi-power-cap{position:absolute;left:50%;top:-24px;transform:translateX(-50%);font:800 11px 'Tajawal',sans-serif;color:#C9BFA8;white-space:nowrap}
.bi-power-num{position:absolute;left:50%;bottom:-28px;transform:translateX(-50%);direction:ltr;z-index:2;

  font:900 12px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(4,8,6,.85);
  border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:2px 7px;white-space:nowrap}
/* the spin control: a white ball you drag on, the red dot is where the tip hits.
   up = top spin (follow), down = back spin (draw), left/right = side spin */
.bi-spin{position:absolute;left:0;top:0;width:46px;height:46px;border-radius:50%;z-index:7;
  transform:translate(-50%,-50%);transition:opacity .18s ease;
  background:radial-gradient(circle at 34% 28%,#FFFFFF,#FFFBF0 56%,#E4DCC8 100%);
  box-shadow:0 6px 18px rgba(0,0,0,.6),inset 0 -6px 14px rgba(0,0,0,.28);
  border:2px solid rgba(243,197,106,.8);touch-action:none;cursor:crosshair}
.bi-spin i{position:absolute;width:11px;height:11px;border-radius:50%;background:#D8262A;left:50%;top:50%;
  margin:-5.5px 0 0 -5.5px;box-shadow:0 0 8px rgba(216,38,42,.95);pointer-events:none}
.bi-spin.dim{opacity:1;box-shadow:0 6px 18px rgba(0,0,0,.6),inset 0 -6px 14px rgba(0,0,0,.18),0 0 0 1px rgba(243,197,106,.35)}
.bi-spin b{position:absolute;left:50%;top:-13px;transform:translateX(-50%);font:800 9.5px 'Tajawal',sans-serif;
  color:#C9BFA8;white-space:nowrap;text-shadow:0 1px 3px #000}
/* the winner card at the end of a frame */
.bi-end{position:absolute;inset:0;z-index:8;display:none;place-items:center;background:rgba(2,6,4,.72)}
.bi-end.on{display:grid}
.bi-end-card{min-width:230px;padding:18px 28px;border-radius:20px;text-align:center;
  background:linear-gradient(180deg,rgba(30,24,11,.97),rgba(9,7,3,.97));
  border:1px solid rgba(243,197,106,.6);box-shadow:0 18px 50px rgba(0,0,0,.65),inset 0 0 0 1px rgba(243,197,106,.16);
  animation:biEnd .34s cubic-bezier(.2,1.3,.4,1)}
@keyframes biEnd{from{transform:scale(.82);opacity:0}to{transform:scale(1);opacity:1}}
.bi-end-t{font:900 25px 'Tajawal',sans-serif;color:#FFE9A8;text-shadow:0 2px 14px rgba(243,197,106,.5)}
.bi-end-s{margin-top:6px;font:900 16px 'Tajawal',sans-serif;color:#C9BFA8;direction:ltr}
.bi-end-b{margin-top:15px;border:0;border-radius:999px;padding:9px 24px;font:900 13px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
`;
function inject(){ if (document.getElementById('bi-css')) return; var s=document.createElement('style'); s.id='bi-css'; s.textContent=CSS; document.head.appendChild(s); }

var COLORS = ['#E0C24F','#4F7FE0','#E05A4F','#8E6FD8','#E08A3C','#4FA36F','#C0507A','#7A5230','#2F8FB0'];
var R = 0.0112; /* ball radius: a real 57 mm ball on a 2.54 m table is 2.24% of the length across */
var S = { el:null, ctx:null, cv:null, g:null, balls:[], running:false, potted:[0,0], turn:0, aim:null, done:false, msg:null, clockEl:null, clockLeft:20, clockId:null, pw:null, pwFill:null, pwGrad:null, pwNum:null, pwTok:0, endEl:null, lastBallSfx:0, spin:{x:0,y:0} };
/* the clock counts the seconds of the turn down and stops at zero. what should happen at
   zero is not decided yet, so nothing is taken away from the player */
function resetClock(){
  S.clockLeft = 20;
  if (S.clockEl){ S.clockEl.textContent = '20'; S.clockEl.classList.remove('low'); }
  if (S.clockId) clearInterval(S.clockId);
  S.clockId = setInterval(function(){
    S.clockLeft = Math.max(0, S.clockLeft - 1);
    if (S.clockEl){
      S.clockEl.textContent = String(S.clockLeft);
      if (S.clockLeft <= 5) S.clockEl.classList.add('low');
    }
    if (S.clockLeft <= 0){
      clearInterval(S.clockId);
      /* running out of time passes the turn on; it never costs the player a coin */
      if (!S.running && !S.done){
        S.turn = 1 - S.turn;
        say('الوقت خلص — الدور عدّى');
        resetClock();
      }
    }
  }, 1000);
}

function tableGeom(w, h){
  /* the table keeps its own 2:1 shape and turns with the screen: tall on a phone held
     upright, long across a phone held sideways, and never cut off */
  /* the felt in the photograph starts at 3.4% from the left and 6.6% from the top,
     and ends at 96.6% of the width and 92.9% of the height */
  /* the photograph is 16:9 and it is drawn with contain inside this box, so the felt
     is measured inside the drawn rectangle, never inside the box itself */
  /* the photograph is stretched over the whole stage so the table fills the screen:
     the felt is measured inside that same box */
  return { x: w * 0.034, y: h * 0.066, w: w * 0.932, h: h * 0.863, wide: w >= h, ox: 0, oy: 0, dw: w, dh: h };
}
/* the ball strip: every ball in play is a dot in its own colour, and a ball that has
   dropped is greyed out, so the player can see what is left without counting the felt */
function stripIds(grp){
  var out = [];
  for (var id = 1; id <= 15; id++) if (ballGroup(id) === grp) out.push(id);
  return out;
}
function paintStrip(){
  if (!S.stripEl) return;
  var G = S.group || [], B = S.balls || [];
  var g0 = G[0] || 'solid';
  var g1 = G[1] || (g0 === 'solid' ? 'stripe' : 'solid');
  S.stripEl.innerHTML = '';
  function label(txt, mine){
    var sp = document.createElement('span');
    sp.className = 'bi-gl' + (mine ? ' mine' : '');
    sp.textContent = txt;
    return sp;
  }
  function dot(id){
    var b = null, i;
    for (i = 0; i < B.length; i++) if (!B[i].cue && B[i].id === id) b = B[i];
    var d = document.createElement('i');
    d.style.backgroundImage = "url('assets/pool3d/b" + (id < 10 ? '0' + id : id) + ".webp')";
    if (!b || b.potted) d.className = 'out';
    return d;
  }
  /* nothing is shown until a group belongs to each side: one row of every ball told
     nobody which ball was whose */
  if (!G[0] || !G[1]){ if (S.topEl) S.topEl.classList.remove('has-strip'); return; }
  if (S.topEl) S.topEl.classList.add('has-strip');
  var mine = document.createElement('span'); mine.className = 'bi-half';
  var theirs = document.createElement('span'); theirs.className = 'bi-half';
  var sep = document.createElement('span'); sep.className = 'bi-sep';
  mine.appendChild(label('أنت', S.turn === 0));
  stripIds(g0).forEach(function(id){ mine.appendChild(dot(id)); });
  theirs.appendChild(label('الخصم', S.turn === 1));
  stripIds(g1).forEach(function(id){ theirs.appendChild(dot(id)); });
  S.stripEl.appendChild(mine);
  S.stripEl.appendChild(sep);
  S.stripEl.appendChild(dot(8));
  S.stripEl.appendChild(sep.cloneNode(false));
  S.stripEl.appendChild(theirs);
}
/* eight ball: the first ball a player pots owns their group, and the black is only
   live once that whole group is off the table */
function ballGroup(id){ return id < 8 ? 'solid' : (id > 8 ? 'stripe' : 'eight'); }
function groupLeft(grp){
  if (!grp) return 7;
  return S.balls.filter(function(b){
    return !b.cue && !b.potted && b.id !== 8 && ballGroup(b.id) === grp;
  }).length;
}
function groupName(grp){ return grp === 'solid' ? 'الكور الصلدة 1-7' : (grp === 'stripe' ? 'الكور المخططة 9-15' : ''); }
function paintGroups(){
  if (S.pottedEl) S.pottedEl.textContent = groupLeft(S.group[0]) + ' - ' + groupLeft(S.group[1]);
  paintStrip();
}
function setup(){
  if (S.spinEl) S.spinEl.classList.remove('dim');
  var g = S.g, r = g.w * R;
  S.balls = [];
  if (S.ballLayer) S.ballLayer.innerHTML = '';
  var cue = { x: g.x + g.w / 2, y: g.y + g.h * 0.78, vx:0, vy:0, r:r, cue:true };
  cue.x = g.x + g.w * 0.20; cue.y = g.y + g.h / 2;
  S.balls.push(cue);
  /* the fifteen object balls in the usual triangle, apex towards the cue ball */
  var order = [1,9,2,10,8,3,11,7,14,4,5,13,15,6,12];
  var spacing = r * 2 + Math.max(4, r * 0.5), idx = 0, col, row;
  for (col = 0; col < 5; col++){
    for (row = 0; row <= col; row++){
      var px = g.x + g.w * 0.72 + col * spacing * 0.866;
      var py = g.y + g.h / 2 + (row - col / 2) * spacing;
      S.balls.push({ x:px, y:py, vx:0, vy:0, r:r, id: order[idx] });
      idx++;
    }
  }
  /* one <img> per ball; nothing is drawn with circles any more */
  if (S.ballLayer){
    S.balls.forEach(function(b){
      var im = document.createElement('img');
      im.src = 'assets/pool3d/' + (b.cue ? 'cue' : 'b' + (b.id < 10 ? '0' + b.id : b.id)) + '.webp';
      im.alt = '';
      im.draggable = false;
      im.style.filter = 'none';
      b.el = im;
      var shd = document.createElement('div');
      shd.className = 'bi-shd';
      b.shd = shd;
      S.ballLayer.appendChild(shd);
      S.ballLayer.appendChild(im);
    });
  }
  S.potted = [0,0]; S.turn = 0; S.done = false; S.aim = null;
  S.group = [null,null]; S.keepTurn = false;
  hideEnd(); updatePower(0);
  paintStrip(); paintBalls(); paintGroups();
}
/* the photograph is 128 px wide with the ball itself 116 px across and its centre at
   (63.5, 60), so a ball of diameter D is drawn at D * 128 / 116 */
function paintBalls(){
  var g = S.g; if (!g) return;
  /* the photograph is 128 px wide and the ball inside it is 116 px across, so a ball
     of diameter D is drawn at D * 128 / 116 — the picture then matches the circle the
     physics uses, and a rack of touching balls looks touching */
  var D = g.w * R * 2, size = D * 256 / 254;
  S.balls.forEach(function(b){
    if (!b.el) return;
    if (b.potted){ b.el.style.display = 'none'; return; }
    b.el.style.display = 'block';
    var drop = b.sinkDrop || 0;
    var sc = drop ? Math.max(0.06, 1 - drop * 0.94) : 1;
    b.el.style.width = size + 'px'; b.el.style.height = size + 'px';
    if (b.shd){
      b.shd.style.width = (size * 0.70) + 'px';
      b.shd.style.height = (size * 0.16) + 'px';
      b.shd.style.left = (b.x - size * 0.35) + 'px';
      b.shd.style.top = (b.y + size * 0.30) + 'px';
      b.shd.style.opacity = drop ? String(Math.max(0, 1 - drop * 1.8)) : '1';
    }
    b.el.style.left = (b.x - size * 0.5) + 'px';
    b.el.style.top = (b.y - size * 0.5) + 'px';
    b.el.style.transformOrigin = '50% 50%';
    b.el.style.transform = 'rotate(' + (b.rot || 0) + 'rad) scale(' + sc + ')';
    b.el.style.opacity = drop ? String(Math.max(0, 1 - drop * 0.92)) : '1';
  });
}
function draw(){
  var cv = S.cv; if (!cv) return;
  var dpr = window.devicePixelRatio || 1;
  var box = cv.getBoundingClientRect();
  if (cv.width !== Math.round(box.width * dpr) || cv.height !== Math.round(box.height * dpr)){
    cv.width = Math.round(box.width * dpr); cv.height = Math.round(box.height * dpr);
  }
  if (S.tb){
    var tr = S.tb.getBoundingClientRect();
    S.ins = { x: box.left - tr.left, y: box.top - tr.top };
  }
  var g2 = cv.getContext('2d');
  g2.setTransform(dpr, 0, 0, dpr, 0, 0);
  var W = box.width, H = box.height;
  S.g = tableGeom(W, H);
  var g = S.g;
  /* the spin ball belongs on the cloth, not on the wooden rail: its place comes from
     the canvas rectangle, which is the felt as the camera sees it */
  if (S.spinEl && S.stage){
    var sr = S.stage.getBoundingClientRect();
    S.spinEl.style.left = (box.left - sr.left + box.width * 0.148) + 'px';
    S.spinEl.style.top = (box.top - sr.top + box.height * 0.735) + 'px';
  }
  if (S._stripTurn !== S.turn){ S._stripTurn = S.turn; paintStrip(); }
  g2.clearRect(0, 0, W, H);
  /* the felt, the rails, the pockets and the light all live in the photograph behind
     this canvas, so nothing is painted here */
  var pr = g.h * 0.042;
  void pr;
  /* the cloth is a photograph, but it reads flat: a pool of lamp light over the middle
     and a fine woven texture on top of it give it depth without hiding the felt */
  var lg2 = g2.createRadialGradient(g.x + g.w*0.50, g.y + g.h*0.16, g.w*0.04,
                                    g.x + g.w*0.50, g.y + g.h*0.34, g.w*0.82);
  lg2.addColorStop(0, 'rgba(255,240,196,.16)');
  lg2.addColorStop(0.45, 'rgba(255,240,196,.06)');
  lg2.addColorStop(1, 'rgba(0,0,0,.14)');
  g2.fillStyle = lg2;
  g2.fillRect(g.x, g.y, g.w, g.h);
  if (!S.weave){
    var wc = document.createElement('canvas'); wc.width = 4; wc.height = 4;
    var wx = wc.getContext('2d');
    wx.fillStyle = 'rgba(255,255,255,.10)'; wx.fillRect(0, 0, 4, 1);
    wx.fillStyle = 'rgba(0,0,0,.10)'; wx.fillRect(0, 2, 4, 1);
    wx.fillStyle = 'rgba(255,255,255,.06)'; wx.fillRect(0, 0, 1, 4);
    wx.fillStyle = 'rgba(0,0,0,.06)'; wx.fillRect(2, 0, 1, 4);
    S.weave = g2.createPattern(wc, 'repeat');
  }
  if (S.weave){
    g2.save(); g2.globalAlpha = 0.34; g2.fillStyle = S.weave;
    g2.fillRect(g.x, g.y, g.w, g.h);
    g2.restore();
  }
  /* aim line, and the ghost ball where the cue ball would first touch another ball */
  if (!S.running && !S.done && S.balls.length && typeof S.aimAngle === 'number'){
    var c0 = S.balls[0];
    var dx = Math.cos(S.aimAngle), dy = Math.sin(S.aimAngle);
    /* one angle for the line and for the cue, so they can never disagree */
    S._ang = Math.atan2(dy, dx);
    /* nearest ball along the line: project each centre onto the ray and keep the first
       one the cue ball would actually reach */
    var best = null, bestT = Infinity;
    S.balls.forEach(function(b){
      if (b.cue || b.potted) return;
      var vx = b.x - c0.x, vy = b.y - c0.y;
      var t = vx*dx + vy*dy;
      if (t <= 0) return;
      var perp2 = (vx*vx + vy*vy) - t*t;
      var reach = (b.r + c0.r); reach = reach*reach;
      if (perp2 > reach) return;
      var hit = t - Math.sqrt(reach - perp2);
      if (hit < bestT){ bestT = hit; best = b; }
    });
    /* the line stops at the first ball, and otherwise at the cushion, never past the table */
    var ex = dx > 0 ? (g.x + g.w - c0.x) / dx : (dx < 0 ? (g.x - c0.x) / dx : Infinity);
    var ey = dy > 0 ? (g.y + g.h - c0.y) / dy : (dy < 0 ? (g.y - c0.y) / dy : Infinity);
    var len = Math.min(best ? bestT : Infinity, Math.min(ex, ey) - c0.r);
    /* a thin dotted guide from the cue ball to the first contact — not a thick bar */
    g2.save();
    g2.setLineDash([2, 6]); g2.lineWidth = 1.2;
    g2.strokeStyle = 'rgba(255,255,255,.55)';
    g2.beginPath(); g2.moveTo(c0.x + dx*c0.r, c0.y + dy*c0.r);
    g2.lineTo(c0.x + dx*len, c0.y + dy*len); g2.stroke();
    g2.restore();
    if (best){
      var gx = c0.x + dx*len, gy = c0.y + dy*len;
      /* the ghost ball where the cue ball arrives */
      g2.save();
      g2.setLineDash([3,4]);
      g2.strokeStyle = 'rgba(255,255,255,.50)'; g2.lineWidth = 1.1;
      g2.beginPath(); g2.arc(gx, gy, c0.r, 0, 7); g2.stroke();
      g2.restore();
      /* line of centres: this is where the object ball goes */
      var nx = best.x - gx, ny = best.y - gy, nl = Math.sqrt(nx*nx + ny*ny) || 1;
      nx /= nl; ny /= nl;
      /* the cue ball keeps only what is left after the hit: the tangent component */
      var dot = dx*nx + dy*ny;
      var cx = dx - nx*dot, cy = dy - ny*dot, cl = Math.sqrt(cx*cx + cy*cy);
      if (cl > 0.0001){ cx /= cl; cy /= cl; }
      var tLen = Math.min(g.h * 0.22, 90), cLen = Math.min(g.h * 0.16, 64);
      /* the object ball: solid gold line, it is the ball the player aims at */
      g2.save();
      g2.lineCap = 'round';
      g2.strokeStyle = 'rgba(255,211,122,.95)'; g2.lineWidth = 2.4;
      g2.beginPath(); g2.moveTo(best.x + nx*best.r, best.y + ny*best.r);
      g2.lineTo(best.x + nx*(best.r + tLen), best.y + ny*(best.r + tLen)); g2.stroke();
      g2.fillStyle = 'rgba(255,211,122,.95)';
      g2.beginPath();
      var ax = best.x + nx*(best.r + tLen), ay = best.y + ny*(best.r + tLen);
      g2.moveTo(ax + nx*7, ay + ny*7);
      g2.lineTo(ax - ny*4.2, ay + nx*4.2);
      g2.lineTo(ax + ny*4.2, ay - nx*4.2);
      g2.closePath(); g2.fill();
      g2.restore();
      /* the cue ball after the hit: dashed ice-blue, it shows the deflection */
      if (cl > 0.0001){
        g2.save();
        g2.lineCap = 'round';
        g2.setLineDash([7, 5]);
        g2.strokeStyle = 'rgba(150,214,255,.92)'; g2.lineWidth = 2.2;
        g2.beginPath(); g2.moveTo(gx + cx*c0.r, gy + cy*c0.r);
        g2.lineTo(gx + cx*(c0.r + cLen), gy + cy*(c0.r + cLen)); g2.stroke();
        g2.restore();
      }
    }
  }
  /* the balls are photographs in their own layer */
  paintBalls();
  /* the cue is drawn, not photographed: a real tapered stick, thick at the butt and
     thin at the tip, with wood grain, a sheen along the top and its own shadow on the
     felt. drawing it keeps every edge clean at any tilt */
  if (!S.running && !S.done && S.balls.length && !S.balls[0].potted){
    var cc = S.balls[0];
    var frac = S.pwCur || 0;
    var ang = (typeof S._ang === 'number') ? S._ang : (S.aimAngle || 0);
    var clen = Math.min(g.w * 0.78, g.dw * 0.86);
    var half = Math.max(6.5, Math.min(11.5, clen * 0.026));   /* butt half-thickness */
    var pull = cc.r + 2 + frac * pullMax() * 0.13;
    var tipR = Math.max(1.9, half * 0.30);
    var fer = Math.max(7, clen * 0.045);
    var tipp = Math.max(3, clen * 0.020);
    var splice = -clen * 0.42;
    g2.save();
    g2.translate(cc.x - Math.cos(ang) * pull, cc.y - Math.sin(ang) * pull);
    g2.rotate(ang);
    /* shaft: maple, light in the middle and dark at both edges */
    var sg2 = g2.createLinearGradient(0, -half * 0.62, 0, half * 0.62);
    sg2.addColorStop(0, '#6B4520');
    sg2.addColorStop(0.16, '#C89A5E');
    sg2.addColorStop(0.40, '#F6E2BC');
    sg2.addColorStop(0.52, '#FFF6E4');
    sg2.addColorStop(0.68, '#E3C08A');
    sg2.addColorStop(0.86, '#A9763E');
    sg2.addColorStop(1, '#5E3A18');
    g2.fillStyle = sg2;
    g2.beginPath();
    g2.moveTo(0, -tipR);
    g2.lineTo(splice, -half * 0.60);
    g2.lineTo(splice, half * 0.60);
    g2.lineTo(0, tipR);
    g2.closePath(); g2.fill();
    /* grain: a few fine lines that follow the taper */
    g2.save();
    g2.globalAlpha = 0.16; g2.strokeStyle = '#4A2C10'; g2.lineWidth = Math.max(0.7, half * 0.055);
    [-0.34, -0.10, 0.16, 0.40].forEach(function(k){
      g2.beginPath();
      g2.moveTo(0, tipR * k * 1.6);
      g2.lineTo(splice, half * 0.60 * k);
      g2.stroke();
    });
    g2.restore();
    /* butt: dark rosewood with a leather wrap and a gold joint ring */
    var bg2 = g2.createLinearGradient(0, -half, 0, half);
    bg2.addColorStop(0, '#1B0C04');
    bg2.addColorStop(0.18, '#5E2A0C');
    bg2.addColorStop(0.44, '#9A5320');
    bg2.addColorStop(0.56, '#B0642A');
    bg2.addColorStop(0.80, '#5A2708');
    bg2.addColorStop(1, '#180A02');
    g2.fillStyle = bg2;
    g2.beginPath();
    g2.moveTo(splice, -half * 0.60);
    g2.lineTo(-clen + half, -half);
    g2.arc(-clen + half, 0, half, -Math.PI/2, Math.PI/2, false);
    g2.lineTo(splice, half * 0.60);
    g2.closePath(); g2.fill();
    /* the wrap sits over the middle of the butt */
    g2.fillStyle = 'rgba(24,12,6,.55)';
    g2.beginPath();
    g2.moveTo(splice - clen * 0.03, -half * 0.62);
    g2.lineTo(splice - clen * 0.20, -half * 0.88);
    g2.lineTo(splice - clen * 0.20, half * 0.88);
    g2.lineTo(splice - clen * 0.03, half * 0.62);
    g2.closePath(); g2.fill();
    /* gold ring where the shaft meets the butt */
    var rg = g2.createLinearGradient(0, -half * 0.66, 0, half * 0.66);
    rg.addColorStop(0, '#8A6A20'); rg.addColorStop(0.45, '#FFE9A8'); rg.addColorStop(1, '#7A5A18');
    g2.fillStyle = rg;
    g2.fillRect(splice - Math.max(2, clen * 0.008), -half * 0.63, Math.max(3, clen * 0.014), half * 1.26);
    /* white ferrule, then the blue tip */
    var fg2 = g2.createLinearGradient(0, -tipR * 1.3, 0, tipR * 1.3);
    fg2.addColorStop(0, '#CFC7B4'); fg2.addColorStop(0.35, '#FFFFFF'); fg2.addColorStop(1, '#BDB4A0');
    g2.fillStyle = fg2;
    g2.beginPath();
    g2.moveTo(-fer, -tipR * 1.42); g2.lineTo(0, -tipR);
    g2.lineTo(0, tipR); g2.lineTo(-fer, tipR * 1.42);
    g2.closePath(); g2.fill();
    var tg = g2.createLinearGradient(0, -tipR, 0, tipR);
    tg.addColorStop(0, '#1B3E9C'); tg.addColorStop(0.45, '#3E74E8'); tg.addColorStop(1, '#12296B');
    g2.fillStyle = tg;
    g2.beginPath();
    g2.moveTo(-tipp, -tipR * 1.02); g2.lineTo(0, -tipR);
    g2.lineTo(0, tipR); g2.lineTo(-tipp, tipR * 1.02);
    g2.closePath(); g2.fill();
    /* the sheen: one bright line along the top of the whole stick */
    g2.strokeStyle = 'rgba(255,255,255,.55)';
    g2.lineWidth = Math.max(1, half * 0.14);
    g2.beginPath();
    g2.moveTo(-clen * 0.98, -half * 0.55);
    g2.lineTo(splice, -half * 0.36);
    g2.lineTo(-fer * 0.9, -tipR * 0.9);
    g2.stroke();
    g2.restore();
  }
  /* the chip counts the balls each side still has to clear, not raw pots */
  if (S.pottedEl && S.group) S.pottedEl.textContent = groupLeft(S.group[0]) + ' - ' + groupLeft(S.group[1]);
}
/* the gauge and the shot read the same fraction, so what the bar shows is exactly
   the strength that leaves the cue */
function pullMax(){ return (S.g ? S.g.w : 800) * 0.20; }
function powerFrac(mag){ return Math.max(0, Math.min(1, mag / pullMax())); }
function updatePower(frac){
  if (!S.pwFill) return;
  frac = Math.max(0, Math.min(1, frac || 0));
  S.pwCur = frac;
  S.pwFill.style.height = (frac * 100) + '%';
  if (S.pwGrad){
    var th = S.pwFill.parentNode ? S.pwFill.parentNode.clientHeight : 0;
    if (th > 0) S.pwGrad.style.height = th + 'px';
  }
  if (S.pwNum) S.pwNum.textContent = Math.round(frac * 100) + '%';
}
function decayPower(){
  var tok = ++S.pwTok, start = 0, from = S.pwCur || 0;
  function tick(t){
    if (S.pwTok !== tok) return;
    if (!start) start = t;
    var k = Math.min(1, (t - start) / 520);
    updatePower(from * (1 - k));
    if (k < 1) requestAnimationFrame(tick); else powerOn(false);
  }
  requestAnimationFrame(tick);
}
function powerOn(on){
  if (!S.pw) return;
  if (on) S.pw.classList.add('on'); else S.pw.classList.remove('on');
}
function sfx(name){ try { if (window.CafeAudio && CafeAudio.sfx) CafeAudio.sfx(name); } catch(e){} }
function showEnd(title, sub, sound){
  if (!S.endEl) return;
  S.endEl.querySelector('.bi-end-t').textContent = title;
  S.endEl.querySelector('.bi-end-s').textContent = sub || '';
  S.endEl.classList.add('on');
  if (sound) sfx(sound);
}
function hideEnd(){ if (S.endEl) S.endEl.classList.remove('on'); }

function say(t){ if (S.msg) S.msg.textContent = t || ''; }

/* the table's physics: a ball loses speed to the cloth, the cushion throws it back at
   the angle it came in, two balls swap the speed along the line between them, and a
   ball that reaches a pocket slides in and shrinks away instead of stopping on the lip */
var REST = 0.94;      /* ball on ball: a little energy goes into the click */
var CUSHION = 0.88;   /* cushion: the angle is kept, the speed drops */
var ROLL = 0.994;     /* air drag: a light, speed-proportional loss every frame */
var DECEL = 0.42;     /* cloth friction: a constant drag, so the ball really stops */

function step(){
  if (!S.running) return;
  var g = S.g, moving = false;
  var rad = g.w * R;
  var vmax = 0;
  S.balls.forEach(function(b){
    if (b.potted) return;
    var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    if (sp > vmax) vmax = sp;
  });
  /* a fast ball is walked in small steps: at full power it moves more than a ball's
     width in one frame, and a single step would jump clean over a ball or a cushion */
  var n = Math.max(1, Math.min(12, Math.ceil(vmax / (rad * 0.55))));
  var fr = Math.pow(ROLL, 1 / n);
  var bL = g.x + rad, bR = g.x + g.w - rad, bT = g.y + rad, bB = g.y + g.h - rad;
  for (var sub = 0; sub < n; sub++){
    S.balls.forEach(function(b){
      if (b.potted || b.sinking) return;
      var mx = b.vx / n, my = b.vy / n;
      b.x += mx; b.y += my;
      /* rolling, not sliding: the picture turns as far as the ball travels */
      if (!b.cue){
        /* a ball rolling to the right turns clockwise, one rolling left turns the other
           way, so the sign follows the travel and the step is capped to stop strobing */
        var rstep = Math.min(0.55, Math.abs(mx) / rad);
        b.rot = (b.rot || 0) + (mx >= 0 ? rstep : -rstep);
      }
      b.vx *= fr; b.vy *= fr;
      /* real cloth drags the ball at a steady rate, not a percentage: without this the
         speed only ever halves and the ball creeps about for ever */
      var spd = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
      if (spd > 0){
        var cut = Math.min(spd, DECEL / n);
        b.vx -= (b.vx / spd) * cut;
        b.vy -= (b.vy / spd) * cut;
        spd -= cut;
      }
      if (spd < 0.34){ b.vx = 0; b.vy = 0; }
      if (b.vx || b.vy) moving = true;
      /* side spin bends a rolling ball a little; it fades as the ball slows */
      if (b.cue && b.spinLive && b.spinX){
        var pl = Math.sqrt(b.vx * b.vx + b.vy * b.vy) || 1;
        b.vx += (-b.vy / pl) * b.spinX * 0.55;
        b.vy += (b.vx / pl) * b.spinX * 0.55;
      }
      var railHit = 0;
      if (b.x < bL){ railHit = Math.abs(b.vx); b.x = bL; b.vx = Math.abs(b.vx) * CUSHION; }
      else if (b.x > bR){ railHit = Math.abs(b.vx); b.x = bR; b.vx = -Math.abs(b.vx) * CUSHION; }
      if (b.y < bT){ railHit = Math.max(railHit, Math.abs(b.vy)); b.y = bT; b.vy = Math.abs(b.vy) * CUSHION; }
      else if (b.y > bB){ railHit = Math.max(railHit, Math.abs(b.vy)); b.y = bB; b.vy = -Math.abs(b.vy) * CUSHION; }
      if (railHit > 1.2){
        var rn = Date.now();
        if (rn - (S.lastRailSfx || 0) > 70){ S.lastRailSfx = rn; sfx('rail'); }
      }
    });
    /* ball on ball: equal masses, so the pair swaps the part of the speed that runs
       along the line between the two centres, and the hit ball carries it away */
    for (var i = 0; i < S.balls.length; i++){
      for (var j = i + 1; j < S.balls.length; j++){
        var a = S.balls[i], b = S.balls[j];
        if (a.potted || b.potted || a.sinking || b.sinking) continue;
        var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy), min = a.r + b.r;
        if (d && d < min){
          var nx = dx / d, ny = dy / d, push = (min - d) / 2 + 0.01;
          a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
          var p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (p > 0){
            var imp = p * (1 + REST) / 2;
            a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
            var now = Date.now();
            if (p > 1.1 && now - S.lastBallSfx > 45){ S.lastBallSfx = now; sfx('ball'); }
            /* the tip's spin pays out here: top spin follows through, back spin draws
               the white ball back, side spin throws it off the line */
            var cueB = a.cue ? a : (b.cue ? b : null);
            if (cueB && cueB.spinLive){
              cueB.vx += cueB.dirx * cueB.spinY * 15 + (-cueB.diry) * cueB.spinX * 9;
              cueB.vy += cueB.diry * cueB.spinY * 15 + (cueB.dirx) * cueB.spinX * 9;
              cueB.spinLive = false;
            }
          }
        }
      }
    }
  }
  /* pockets: the ball rolls into the hole, shrinks and goes, then the point is counted */
  var pr = g.h * 0.06;
  var pockets = [[g.x, g.y], [g.x + g.w / 2, g.y], [g.x + g.w, g.y], [g.x, g.y + g.h], [g.x + g.w / 2, g.y + g.h], [g.x + g.w, g.y + g.h]];
  S.balls.forEach(function(b){
    if (b.potted) return;
    if (b.sinking){
      /* the ball rolls the last few pixels into the mouth at full size, slowing as the
         cloth and the jaw eat the speed, and only then drops: the fall is short, quick
         and it fades as it goes under the rail */
      b.sinkT = Math.min(1, (b.sinkT || 0) + 0.062);
      var st = b.sinkT, se = 0.62;
      var sl = st < se ? 1 - Math.pow(1 - st / se, 2.1) : 1;
      var dp = st <= se ? 0 : (st - se) / (1 - se);
      b.x = b.sx + (b.tx - b.sx) * sl;
      b.y = b.sy + (b.ty - b.sy) * sl + dp * dp * g.h * 0.030;
      b.sinkDrop = dp;
      b.sinkP = st;
      moving = true;
      if (st >= 1){
        b.potted = true; b.sinking = false; b.sinkP = 0; b.sinkT = 0; b.sinkDrop = 0;
        b.vx = 0; b.vy = 0;
        if (b.cue){ say('الكورة البيضاء وقعت — رجعت مكانها'); respotCue(); }
        else {
          var shooter = S.turn;
          if (b.id === 8){
            /* the black is only a win once the shooter's own group is clear */
            var clear = S.group[shooter] && groupLeft(S.group[shooter]) === 0;
            S.done = true; S.running = false;
            var t8 = clear ? (shooter === 0 ? 'كسبت!' : 'الخصم كسب') : (shooter === 0 ? 'خسرت' : 'الخصم خسر');
            var s8 = clear ? 'كرة الـ8 في الجيب' : 'الـ8 وقعت بدري';
            say(t8 + ' — ' + s8);
            showEnd(t8, s8, clear ? (shooter === 0 ? 'win' : 'lose') : (shooter === 0 ? 'lose' : 'win'));
            paintGroups();
            return;
          }
          if (!S.group[shooter]){
            S.group[shooter] = ballGroup(b.id);
            S.group[1 - shooter] = ballGroup(b.id) === 'solid' ? 'stripe' : 'solid';
            say('مجموعتك: ' + groupName(S.group[shooter]));
          }
          if (ballGroup(b.id) === S.group[shooter]){ S.potted[shooter]++; S.keepTurn = true; }
          else { S.potted[1 - shooter]++; }
          paintStrip(); paintGroups();
          say('كورة جوه! فاضل لك ' + groupLeft(S.group[shooter]) + ' كورة');
        }
      }
      return;
    }
    for (var k = 0; k < pockets.length; k++){
      var ddx = b.x - pockets[k][0], ddy = b.y - pockets[k][1];
      if (Math.sqrt(ddx * ddx + ddy * ddy) < pr * 1.05){
        b.sinking = true; b.sinkP = 0; b.sinkT = 0; b.sinkDrop = 0;
        b.sx = b.x; b.sy = b.y; b.tx = pockets[k][0]; b.ty = pockets[k][1];
        b.vx *= 0.3; b.vy *= 0.3;
        moving = true;
        sfx('pocket');
        break;
      }
    }
  });
  if (!moving && !S.done){
    S.running = false;
    if (S.spinEl) S.spinEl.classList.remove('dim');
    /* your own ball in the pocket buys another shot, exactly like the real game */
    if (!S.keepTurn) S.turn = 1 - S.turn;
    S.keepTurn = false;
    resetClock();
    if (S.turnEl) S.turnEl.textContent = S.turn ? 'دور خصمك...' : 'دورك';
    paintGroups();
    say('دور ' + (S.turn ? 'الخصم' : 'أنت') + ' — اسحب وفلت');
  }
  draw();
  if (S.running) requestAnimationFrame(step);
}
function respotCue(){
  var g = S.g, c = S.balls[0];
  c.potted = false; c.sinking = false; c.sinkP = 0; c.sinkT = 0; c.sinkDrop = 0; c.vx = 0; c.vy = 0;
  c.x = g.x + g.w / 2; c.y = g.y + g.h * 0.80;
}

function mount(host, ctx){
  inject();
  S.ctx = ctx;
  var root = document.createElement('div'); root.className = 'bi-root';
  var top = document.createElement('div'); top.className = 'bi-top';
  var back = document.createElement('button'); back.className = 'bi-back'; back.textContent = 'خروج';
  back.onclick = function(){ S.running = false; if (ctx && ctx.onExit) ctx.onExit(); };
  var nm = document.createElement('div'); nm.className = 'bi-name'; nm.textContent = 'بلياردو';
  var sc = document.createElement('div'); sc.className = 'bi-score'; S.pottedEl = sc; sc.textContent = '0 - 0';
  var clk = document.createElement('div'); clk.className = 'bi-clock'; clk.textContent = '20';
  S.clockEl = clk;
  top.appendChild(back); top.appendChild(nm); top.appendChild(clk); top.appendChild(sc);

  var strip = document.createElement('div'); strip.className = 'bi-strip'; S.stripEl = strip;

  var stage = document.createElement('div'); stage.className = 'bi-stage';
  var tableBox = document.createElement('div'); tableBox.className = 'bi-table';
  var cv = document.createElement('canvas'); cv.className = 'bi-canvas'; S.cv = cv;
  tableBox.appendChild(cv);
  var ballLayer = document.createElement('div'); ballLayer.className = 'bi-balls'; S.ballLayer = ballLayer;
  tableBox.appendChild(ballLayer);
  var cueImg = document.createElement('img'); cueImg.className = 'bi-cue'; cueImg.alt = '';
  cueImg.src = 'assets/billiards/cue1.webp'; cueImg.draggable = false;
  S.cueImg = cueImg; tableBox.appendChild(cueImg);
  S.tb = tableBox; S.ins = null;
  var plane = document.createElement('div'); plane.className = 'bi-plane';
  var shade = document.createElement('div'); shade.className = 'bi-shadow';
  var lamp = document.createElement('div'); lamp.className = 'bi-light';
  var edge = document.createElement('div'); edge.className = 'bi-edge';
  tableBox.appendChild(lamp);
  plane.appendChild(tableBox); plane.appendChild(edge);
  stage.appendChild(shade); stage.appendChild(plane);
  S.plane = plane;

  /* the power gauge on the side of the table */
  var pw = document.createElement('div'); pw.className = 'bi-power';
  pw.innerHTML = '<div class="bi-power-cap">القوة</div>' +
                 '<div class="bi-power-track"><div class="bi-power-fill"><i></i></div></div>' +
                 '<div class="bi-power-num">0%</div>';
  S.pw = pw;
  S.pwFill = pw.querySelector('.bi-power-fill');
  S.pwGrad = pw.querySelector('.bi-power-fill i');
  S.pwNum = pw.querySelector('.bi-power-num');
  stage.appendChild(pw);

  /* the spin ball, bottom-left of the felt */
  var sp = document.createElement('div'); sp.className = 'bi-spin';
  sp.innerHTML = '<b>الدوران</b><i></i>';
  S.spinEl = sp; S.spinDot = sp.querySelector('i');
  stage.appendChild(sp);
  function spinAt(e){
    var box = sp.getBoundingClientRect(), t0 = e.touches ? e.touches[0] : e;
    var nx = ((t0.clientX - box.left) / box.width) * 2 - 1;
    var ny = ((t0.clientY - box.top) / box.height) * 2 - 1;
    var d = Math.sqrt(nx * nx + ny * ny); if (d > 1){ nx /= d; ny /= d; }
    S.spin.x = nx; S.spin.y = -ny;
    S.spinDot.style.left = (50 + nx * 38) + '%';
    S.spinDot.style.top = (50 + ny * 38) + '%';
    if (e.cancelable) e.preventDefault();
  }
  sp.addEventListener('pointerdown', function(e){ sp._on = true; try{ sp.setPointerCapture(e.pointerId); }catch(err){} spinAt(e); e.stopPropagation(); });
  sp.addEventListener('pointermove', function(e){ if (sp._on){ spinAt(e); e.stopPropagation(); } });
  sp.addEventListener('pointerup', function(e){ sp._on = false; e.stopPropagation(); });
  sp.addEventListener('pointercancel', function(){ sp._on = false; });

  /* the winner card */
  var endEl = document.createElement('div'); endEl.className = 'bi-end';
  var endCard = document.createElement('div'); endCard.className = 'bi-end-card';
  var endT = document.createElement('div'); endT.className = 'bi-end-t';
  var endS = document.createElement('div'); endS.className = 'bi-end-s';
  var endB = document.createElement('button'); endB.className = 'bi-end-b'; endB.textContent = 'لعبة جديدة';
  endB.onclick = function(){ setup(); S.turn = 0; hideEnd(); draw(); say('اسحب على الترابيزة للتوجيه، واسحب شريط القوة للضرب'); resetClock(); };
  endCard.appendChild(endT); endCard.appendChild(endS); endCard.appendChild(endB);
  endEl.appendChild(endCard);
  S.endEl = endEl;
  stage.appendChild(endEl);

  var msg = document.createElement('div'); msg.className = 'bi-msg'; S.msg = msg;
  var acts = document.createElement('div'); acts.className = 'bi-actions';
  var again = document.createElement('button'); again.className = 'bi-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ setup(); S.turn = 0; draw(); say('اسحب على الترابيزة للتوجيه، واسحب شريط القوة للضرب'); };
  var hint = document.createElement('button'); hint.className = 'bi-btn ghost'; hint.textContent = 'دورك';
  hint.onclick = function(){ S.turn = 1 - S.turn; say('دور ' + (S.turn ? 'الخصم' : 'أنت')); };
  acts.appendChild(again); acts.appendChild(hint);
  top.appendChild(acts);
  top.appendChild(strip);
  S.topEl = top;

  S.stage = stage;
  root.appendChild(top);
  root.appendChild(stage); stage.appendChild(msg);
  host.appendChild(root);

  /* the table is tilted in 3D, so the screen rectangle is not the felt rectangle:
     offsetX/offsetY are already in the element's own untilted space */
  function pos(e){
    var t = e.touches ? e.touches[0] : e;
    if (typeof t.offsetX === 'number' && (t.offsetX || t.offsetY)) return { x: t.offsetX, y: t.offsetY };
    var box = cv.getBoundingClientRect();
    return { x: t.clientX - box.left, y: t.clientY - box.top };
  }
  /* a drag anywhere on the felt aims the cue: pull back from the white ball and let go.
     the whole table is the control, so a thumb never has to find the ball itself */
  /* the table aims, the bar is the power: dragging on the felt only turns the cue,
     and the shot leaves when the finger lifts off the gauge */
  function down(e){
    if (S.running || S.done || !S.balls.length) return;
    if (S.aim && S.aim.active) return;
    var p = pos(e), c = S.balls[0];
    S.aim = { active:true, sx:p.x, sy:p.y };
    var dx = c.x - p.x, dy = c.y - p.y;
    S.aimAngle = Math.atan2(dy, dx);
    draw();
    if (e.cancelable) e.preventDefault();
  }
  function move(e){
    if (!S.aim || !S.aim.active) return;
    var p = pos(e), c = S.balls[0];
    var dx = c.x - p.x, dy = c.y - p.y;
    if (Math.abs(dx) + Math.abs(dy) > 1) S.aimAngle = Math.atan2(dy, dx);
    draw();
    if (e.cancelable) e.preventDefault();
  }
  function up(){
    if (!S.aim || !S.aim.active) return;
    S.aim.active = false;
    draw();
  }
  /* the gauge: drag up and down on it, the cue pulls back on its own axis and the
     shot leaves at exactly the strength the gauge shows */
  function pwPos(e){
    var t = S.pwTrack.getBoundingClientRect();
    var y = e.touches ? e.touches[0].clientY : e.clientY;
    return Math.max(0, Math.min(1, 1 - (y - t.top) / (t.height || 1)));
  }
  function pwDown(e){
    if (S.running || S.done || !S.balls.length) return;
    S.pwDrag = true; S.pwTok++;
    powerOn(true); updatePower(pwPos(e)); draw();
    if (e.cancelable) e.preventDefault();
  }
  function pwMove(e){
    if (!S.pwDrag) return;
    updatePower(pwPos(e)); draw();
    if (e.cancelable) e.preventDefault();
  }
  function pwUp(){
    if (!S.pwDrag) return;
    S.pwDrag = false;
    var frac = S.pwCur || 0;
    if (frac < 0.05 || S.running || S.done){ decayPower(); draw(); return; }
    shoot(frac);
  }
  function shoot(frac){
    var c = S.balls[0];
    var ang = (typeof S.aimAngle === 'number') ? S.aimAngle : 0;
    var ux = Math.cos(ang), uy = Math.sin(ang);
    var speed = 4 + 66 * frac;
    c.vx = ux * speed; c.vy = uy * speed;
    c.spinX = S.spin.x; c.spinY = S.spin.y; c.spinLive = true;
    if (S.spinEl) S.spinEl.classList.add('dim');
    c.dirx = ux; c.diry = uy;
    updatePower(frac); powerOn(true);
    var tok = S.pwTok;
    setTimeout(function(){ if (S.pwTok === tok) decayPower(); }, 1100);
    sfx('cue');
    S.running = true; say(''); requestAnimationFrame(step);
  }
  S.pwTrack = pw.querySelector('.bi-power-track');
  if (window.PointerEvent){
    pw.addEventListener('pointerdown', pwDown);
    pw.addEventListener('pointermove', pwMove);
    window.addEventListener('pointerup', pwUp);
    window.addEventListener('pointercancel', pwUp);
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  } else {
    cv.addEventListener('touchstart', down, {passive:true});
    cv.addEventListener('touchmove', move, {passive:false});
    cv.addEventListener('touchend', up);
    cv.addEventListener('mousedown', down);
    cv.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    pw.addEventListener('mousedown', pwDown);
    pw.addEventListener('mousemove', pwMove);
    window.addEventListener('mouseup', pwUp);
    pw.addEventListener('touchstart', pwDown, {passive:true});
    pw.addEventListener('touchmove', pwMove, {passive:false});
    window.addEventListener('touchend', pwUp);
  }

  requestAnimationFrame(function(){ draw(); setup(); draw(); say('اسحب على الترابيزة للتوجيه، واسحب شريط القوة للضرب'); resetClock(); });
  setTimeout(function(){ draw(); }, 200);
}

window.CafeGames.register({
  id: 'billiards',
  name: 'بلياردو',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="15" r="3"/><circle cx="16.5" cy="8.5" r="2.2"/><path d="M2.5 21.5L21.5 2.5"/></svg>',
  tagline: 'طاولة · اسحب وفلت',
  mount: mount
});
window.BilliardsGame = { state: S, showEnd: showEnd, hideEnd: hideEnd, sfx: sfx };
})(typeof window !== 'undefined' ? window : this);
