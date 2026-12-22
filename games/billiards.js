/* بلياردو: طاولة على الكانفس، تدوس على الكورة البيضاء وتشد عكس اتجاه الرمي وتفلت.
   فيزيا بسيطة (احتكاك + ارتداد من الحواف + تصادم كور). مفيش كوينز ولا فلوس في اللعبة دي. */
(function(){
'use strict';
var CSS = `
.bi-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bi-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.bi-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.bi-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.bi-score{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:74px;text-align:left}
/* the turn clock sits in the header the way the café table shows it: a gold ring with
   the seconds left inside */
.bi-strip{display:flex;gap:5px;justify-content:center;align-items:center;padding:2px 10px 4px;flex:0 0 auto}
.bi-strip i{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;
  font:900 9px 'Tajawal',sans-serif;color:#20160a;box-shadow:inset 0 0 0 1px rgba(0,0,0,.4),0 1px 3px rgba(0,0,0,.45)}
.bi-strip i.cue{background:#FFF6E0}
.bi-strip i.out{opacity:.25;filter:grayscale(1)}
.bi-clock{flex:0 0 auto;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;
  font:900 15px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(12,18,14,.72);
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.55);letter-spacing:.5px}
.bi-clock.low{color:#FFB4A2;box-shadow:inset 0 0 0 2px rgba(255,120,90,.7)}
.bi-stage{flex:1 1 auto;position:relative;display:block;padding:0;min-height:0;overflow:hidden}
.bi-canvas{position:absolute;left:8px;right:8px;top:4px;bottom:4px;width:calc(100% - 16px);height:calc(100% - 8px);display:block;border-radius:14px;touch-action:none}
.bi-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;padding:4px 14px 6px}
.bi-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.bi-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.bi-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
`;
function inject(){ if (document.getElementById('bi-css')) return; var s=document.createElement('style'); s.id='bi-css'; s.textContent=CSS; document.head.appendChild(s); }

var COLORS = ['#E0C24F','#4F7FE0','#E05A4F','#8E6FD8','#E08A3C','#4FA36F','#C0507A','#7A5230','#2F8FB0'];
var R = 0.032; /* ball radius relative to table width */
var S = { el:null, ctx:null, cv:null, g:null, balls:[], running:false, potted:[0,0], turn:0, aim:null, done:false, msg:null, clockEl:null, clockLeft:20, clockId:null };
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
  var wide = w > h, tw, th;
  if (wide){
    th = h; tw = th * 2;
    if (tw > w){ tw = w; th = tw / 2; }
  } else {
    tw = w; th = w * 2;
    if (th > h){ th = h; tw = h / 2; }
  }
  return { x: (w - tw) / 2, y: (h - th) / 2, w: tw, h: th, wide: wide };
}
/* the ball strip: every ball in play is a dot in its own colour, and a ball that has
   dropped is greyed out, so the player can see what is left without counting the felt */
function paintStrip(){
  if (!S.stripEl) return;
  S.stripEl.innerHTML = '';
  S.balls.forEach(function(b){
    var d = document.createElement('i');
    d.style.background = b.c;
    if (b.cue) d.className = 'cue';
    if (b.potted) d.className += ' out';
    d.textContent = b.cue ? '' : String(b.id);
    S.stripEl.appendChild(d);
  });
}
function setup(){
  var g = S.g, r = g.w * R;
  S.balls = [];
  var cue = { x: g.x + g.w / 2, y: g.y + g.h * 0.80, vx:0, vy:0, r:r, c:'#FFF6E0', cue:true };
  if (g.wide){ cue.x = g.x + g.w * 0.18; cue.y = g.y + g.h / 2; }
  S.balls.push(cue);
  /* rack the nine object balls in a triangle at the far end of the table */
  var idx = 0, spacing = r * 2.05;
  for (var col = 0; col < 4; col++){
    for (var row = 0; row <= col; row++){
      var px, py;
      if (g.wide){
        px = g.x + g.w * 0.74 - col * spacing * 0.9;
        py = g.y + g.h / 2 + (row - col / 2) * spacing;
      } else {
        px = g.x + g.w / 2 + (row - col / 2) * spacing;
        py = g.y + g.h * 0.26 + col * spacing * 0.9;
      }
      S.balls.push({ x:px, y:py, vx:0, vy:0, r:r, c:COLORS[idx % COLORS.length], id:idx + 1 });
      idx++;
    }
  }
  S.potted = [0,0]; S.turn = 0; S.done = false; S.aim = null;
  paintStrip();
}
function draw(){
  var cv = S.cv; if (!cv) return;
  var dpr = window.devicePixelRatio || 1;
  var box = cv.getBoundingClientRect();
  if (cv.width !== Math.round(box.width * dpr) || cv.height !== Math.round(box.height * dpr)){
    cv.width = Math.round(box.width * dpr); cv.height = Math.round(box.height * dpr);
  }
  var g2 = cv.getContext('2d');
  g2.setTransform(dpr, 0, 0, dpr, 0, 0);
  var W = box.width, H = box.height;
  S.g = tableGeom(W, H);
  var g = S.g;
  g2.clearRect(0, 0, W, H);
  /* felt */
  var grd = g2.createLinearGradient(g.x, g.y, g.x, g.y + g.h);
  grd.addColorStop(0, '#1E5B3A'); grd.addColorStop(1, '#12402A');
  g2.fillStyle = grd; g2.fillRect(g.x, g.y, g.w, g.h);
  /* rails */
  g2.strokeStyle = '#8B5A2B'; g2.lineWidth = 8; g2.strokeRect(g.x, g.y, g.w, g.h);
  g2.strokeStyle = 'rgba(243,197,106,.55)'; g2.lineWidth = 1.5; g2.strokeRect(g.x + 5, g.y + 5, g.w - 10, g.h - 10);
  /* pockets, kept inside the rails and clipped to the table */
  var pr = g.h * 0.042;
  var inset = 7;
  var pockets = [
    [g.x + inset, g.y + inset], [g.x + g.w / 2, g.y + 3], [g.x + g.w - inset, g.y + inset],
    [g.x + inset, g.y + g.h - inset], [g.x + g.w / 2, g.y + g.h - 3], [g.x + g.w - inset, g.y + g.h - inset]
  ];
  g2.save();
  g2.beginPath(); g2.rect(g.x + 1, g.y + 1, g.w - 2, g.h - 2); g2.clip();
  pockets.forEach(function(p){
    g2.beginPath(); g2.arc(p[0], p[1], pr, 0, 7);
    g2.fillStyle = '#08120C'; g2.fill();
    g2.strokeStyle = 'rgba(243,197,106,.35)'; g2.lineWidth = 1; g2.stroke();
  });
  g2.restore();
  /* aim line, and the ghost ball where the cue ball would first touch another ball */
  if (S.aim && S.aim.active){
    var c0 = S.balls[0];
    var dx = S.aim.dx, dy = S.aim.dy, dl = Math.sqrt(dx*dx + dy*dy) || 1;
    dx /= dl; dy /= dl;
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
    var len = best ? bestT : 520;
    g2.strokeStyle = 'rgba(255,255,255,.92)'; g2.lineWidth = 2;
    g2.beginPath(); g2.moveTo(c0.x, c0.y);
    g2.lineTo(c0.x + dx*len, c0.y + dy*len); g2.stroke();
    if (best){
      var gx = c0.x + dx*len, gy = c0.y + dy*len;
      g2.save();
      g2.setLineDash([4,4]);
      g2.strokeStyle = 'rgba(255,255,255,.95)'; g2.lineWidth = 1.6;
      g2.beginPath(); g2.arc(gx, gy, c0.r, 0, 7); g2.stroke();
      g2.restore();
      /* the direction the object ball would take, a short dashed hint */
      var ox = best.x - gx, oy = best.y - gy, ol = Math.sqrt(ox*ox + oy*oy) || 1;
      g2.save();
      g2.setLineDash([3,5]);
      g2.strokeStyle = 'rgba(255,255,255,.55)'; g2.lineWidth = 1.4;
      g2.beginPath(); g2.moveTo(best.x, best.y);
      g2.lineTo(best.x + (ox/ol) * 46, best.y + (oy/ol) * 46); g2.stroke();
      g2.restore();
    }
  }
  /* balls */
  S.balls.forEach(function(b){
    var rg = g2.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.15, b.x, b.y, b.r);
    rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, b.c); rg.addColorStop(1, b.c);
    g2.beginPath(); g2.arc(b.x, b.y, b.r, 0, 7); g2.fillStyle = rg; g2.fill();
    g2.strokeStyle = 'rgba(0,0,0,.35)'; g2.lineWidth = 1; g2.stroke();
  });
  if (S.pottedEl) S.pottedEl.textContent = S.potted[0] + ' - ' + S.potted[1];
}
function say(t){ if (S.msg) S.msg.textContent = t || ''; }

function step(){
  if (!S.running) return;
  var g = S.g, moving = false;
  S.balls.forEach(function(b){
    if (b.potted) return;
    b.x += b.vx; b.y += b.vy;
    b.vx *= 0.988; b.vy *= 0.988;
    if (Math.abs(b.vx) < 0.02) b.vx = 0;
    if (Math.abs(b.vy) < 0.02) b.vy = 0;
    if (b.vx || b.vy) moving = true;
    var left = g.x + b.r, right = g.x + g.w - b.r, top = g.y + b.r, bot = g.y + g.h - b.r;
    if (b.x < left){ b.x = left; b.vx = -b.vx * 0.92; }
    if (b.x > right){ b.x = right; b.vx = -b.vx * 0.92; }
    if (b.y < top){ b.y = top; b.vy = -b.vy * 0.92; }
    if (b.y > bot){ b.y = bot; b.vy = -b.vy * 0.92; }
  });
  /* ball to ball */
  for (var i = 0; i < S.balls.length; i++){
    for (var j = i + 1; j < S.balls.length; j++){
      var a = S.balls[i], b = S.balls[j];
      if (a.potted || b.potted) continue;
      var dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy), min = a.r + b.r;
      if (d && d < min){
        var nx = dx / d, ny = dy / d, push = (min - d) / 2;
        a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
        var p = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (p > 0){
          a.vx -= p * nx; a.vy -= p * ny; b.vx += p * nx; b.vy += p * ny;
        }
      }
    }
  }
  /* pockets */
  var pr = g.h * 0.06;
  var pockets = [[g.x, g.y], [g.x + g.w / 2, g.y], [g.x + g.w, g.y], [g.x, g.y + g.h], [g.x + g.w / 2, g.y + g.h], [g.x + g.w, g.y + g.h]];
  S.balls.forEach(function(b){
    if (b.potted) return;
    for (var k = 0; k < pockets.length; k++){
      var dx = b.x - pockets[k][0], dy = b.y - pockets[k][1];
      if (Math.sqrt(dx * dx + dy * dy) < pr){
        b.potted = true; b.vx = 0; b.vy = 0;
        if (b.cue){ S.potted[1 - S.turn] += 0; say('الكورة البيضاء وقعت — رجعت مكانها'); respotCue(); }
        else { S.potted[S.turn]++; paintStrip(); say('كورة جوه! النتيجة ' + S.potted[0] + ' - ' + S.potted[1]); }
        break;
      }
    }
  });
  if (!moving && !S.done){
    S.running = false;
    var left = S.balls.filter(function(b){ return !b.potted && !b.cue; }).length;
    if (!left){
      S.done = true;
      say(S.potted[0] === S.potted[1] ? 'تعادل ' + S.potted[0] + ' - ' + S.potted[1] : (S.potted[0] > S.potted[1] ? 'كسبت ' : 'الخصم كسب ') + S.potted[0] + ' - ' + S.potted[1]);
    } else {
      S.turn = 1 - S.turn; resetClock();
      if (S.turnEl) S.turnEl.textContent = S.turn ? 'دور الخصم' : 'دورك';
      say('دور ' + (S.turn ? 'الخصم' : 'أنت') + ' — اسحب وفلت');
    }
  }
  draw();
  if (S.running) requestAnimationFrame(step);
}
function respotCue(){
  var g = S.g, c = S.balls[0];
  c.potted = false; c.vx = 0; c.vy = 0;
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
  var cv = document.createElement('canvas'); cv.className = 'bi-canvas'; S.cv = cv;
  stage.appendChild(cv);

  var msg = document.createElement('div'); msg.className = 'bi-msg'; S.msg = msg;
  var acts = document.createElement('div'); acts.className = 'bi-actions';
  var again = document.createElement('button'); again.className = 'bi-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ setup(); S.turn = 0; draw(); say('اسحب الكورة البيضاء وفلت'); };
  var hint = document.createElement('button'); hint.className = 'bi-btn ghost'; hint.textContent = 'دورك';
  hint.onclick = function(){ S.turn = 1 - S.turn; say('دور ' + (S.turn ? 'الخصم' : 'أنت')); };
  acts.appendChild(again); acts.appendChild(hint);

  root.appendChild(top);
  root.appendChild(strip); root.appendChild(stage); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);

  function pos(e){
    var box = cv.getBoundingClientRect();
    var t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - box.left, y: t.clientY - box.top };
  }
  function down(e){
    if (S.running || S.done) return;
    var p = pos(e), c = S.balls[0];
    var dx = p.x - c.x, dy = p.y - c.y;
    if (Math.sqrt(dx * dx + dy * dy) < c.r * 4) S.aim = { active:true, sx:p.x, sy:p.y, dx:0, dy:0 };
  }
  function move(e){
    if (!S.aim || !S.aim.active) return;
    var p = pos(e), c = S.balls[0];
    var dx = c.x - p.x, dy = c.y - p.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var cap = Math.min(len, S.g.w * 0.18);
    S.aim.dx = dx / len * cap; S.aim.dy = dy / len * cap;
    draw();
    if (e.cancelable) e.preventDefault();
  }
  function up(){
    if (!S.aim || !S.aim.active) return;
    var c = S.balls[0];
    var power = Math.sqrt(S.aim.dx * S.aim.dx + S.aim.dy * S.aim.dy);
    S.aim.active = false;
    if (power < 4){ draw(); return; }
    c.vx = S.aim.dx * 0.22; c.vy = S.aim.dy * 0.22;
    S.running = true; say(''); requestAnimationFrame(step);
  }
  cv.addEventListener('pointerdown', down);
  cv.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  cv.addEventListener('touchstart', down, {passive:true});
  cv.addEventListener('touchmove', move, {passive:false});
  cv.addEventListener('touchend', up);

  requestAnimationFrame(function(){ draw(); setup(); draw(); say('اسحب الكورة البيضاء وفلت'); resetClock(); });
  setTimeout(function(){ draw(); }, 200);
}

window.CafeGames.register({
  id: 'billiards',
  name: 'بلياردو',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="8" cy="15" r="3"/><circle cx="16.5" cy="8.5" r="2.2"/><path d="M2.5 21.5L21.5 2.5"/></svg>',
  tagline: 'طاولة · اسحب وفلت',
  mount: mount
});
window.BilliardsGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
