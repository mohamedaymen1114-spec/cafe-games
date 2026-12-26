/* دارت: ٢٠ قطاع، تصويب بالتايمر (أفقي ثم رأسي)، ٣ رميات × ٣ أدوار. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var SECTORS = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
var CSS = `
.dt-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% 0%,#241a10,#070403 78%)!important;
  background-color:#070403!important;
  color:#F6EEE2;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.dt-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.dt-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.dt-scores{display:flex;gap:8px;justify-content:center}
.dt-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(12,8,4,.72)}
.dt-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.dt-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6E6;direction:ltr}
.dt-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.dt-wrap{position:relative;width:100%;max-width:min(100%,50vh);aspect-ratio:1/1;touch-action:manipulation}
.dt-wrap svg{width:100%;height:100%;display:block;filter:drop-shadow(0 16px 28px rgba(0,0,0,.6))}
.dt-h{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#FFE9A8,transparent);
  box-shadow:0 0 10px rgba(255,233,168,.9);display:none}
.dt-v{position:absolute;top:0;bottom:0;width:2px;background:linear-gradient(180deg,transparent,#FFE9A8,transparent);
  box-shadow:0 0 10px rgba(255,233,168,.9);display:none}
.dt-dart{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;
  background:#FFD166;box-shadow:0 0 10px rgba(255,209,102,.95);display:none}
.dt-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.dt-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(8,5,3,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(250,240,228,.82);line-height:1.5}
.dt-acts{flex:0 0 auto;display:flex;gap:8px}
.dt-act{flex:1 1 0;padding:12px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#4a3218,#20150a);color:#FFF6E6;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.dt-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(6,4,2,.9);border-radius:16px;z-index:9}
.dt-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(14,9,5,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.dt-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.dt-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#F7EEDF}
`;
function inject(){
  if (document.getElementById('dt-css')) return;
  var st = document.createElement('style'); st.id = 'dt-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function num(v){ return String(v).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function boardSVG(){
  var cx = 100, cy = 100, R = 96;
  var out = '<svg viewBox="0 0 200 200">';
  out += '<defs><radialGradient id="dtwire" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#3a2a18"/><stop offset="100%" stop-color="#1a1209"/></radialGradient></defs>';
  out += '<circle cx="100" cy="100" r="99" fill="url(#dtwire)"/>';
  // 20 قطاع
  for (var i = 0; i < 20; i++){
    var a0 = (i * 18 - 9 - 90) * Math.PI / 180, a1 = (i * 18 + 9 - 90) * Math.PI / 180;
    var x0 = cx + R * Math.cos(a0), y0 = cy + R * Math.sin(a0);
    var x1 = cx + R * Math.cos(a1), y1 = cy + R * Math.sin(a1);
    var dark = i % 2 === 0;
    out += '<path d="M' + cx + ' ' + cy + ' L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z" fill="' + (dark ? '#1d1712' : '#2a2118') + '" stroke="#0c0906" stroke-width=".6"/>';
    // خانات مضاعفة وثلاثية
    out += '<path d="M' + (cx + R * 0.94 * Math.cos(a0)).toFixed(2) + ' ' + (cy + R * 0.94 * Math.sin(a0)).toFixed(2)
      + ' A' + (R * 0.94) + ' ' + (R * 0.94) + ' 0 0 1 ' + (cx + R * 0.94 * Math.cos(a1)).toFixed(2) + ' ' + (cy + R * 0.94 * Math.sin(a1)).toFixed(2)
      + ' L' + (cx + R * 0.84 * Math.cos(a1)).toFixed(2) + ' ' + (cy + R * 0.84 * Math.sin(a1)).toFixed(2)
      + ' A' + (R * 0.84) + ' ' + (R * 0.84) + ' 0 0 0 ' + (cx + R * 0.84 * Math.cos(a0)).toFixed(2) + ' ' + (cy + R * 0.84 * Math.sin(a0)).toFixed(2)
      + ' Z" fill="' + (dark ? '#b8342c' : '#1f6b3a') + '" opacity=".92"/>';
    out += '<path d="M' + (cx + R * 0.60 * Math.cos(a0)).toFixed(2) + ' ' + (cy + R * 0.60 * Math.sin(a0)).toFixed(2)
      + ' A' + (R * 0.60) + ' ' + (R * 0.60) + ' 0 0 1 ' + (cx + R * 0.60 * Math.cos(a1)).toFixed(2) + ' ' + (cy + R * 0.60 * Math.sin(a1)).toFixed(2)
      + ' L' + (cx + R * 0.50 * Math.cos(a1)).toFixed(2) + ' ' + (cy + R * 0.50 * Math.sin(a1)).toFixed(2)
      + ' A' + (R * 0.50) + ' ' + (R * 0.50) + ' 0 0 0 ' + (cx + R * 0.50 * Math.cos(a0)).toFixed(2) + ' ' + (cy + R * 0.50 * Math.sin(a0)).toFixed(2)
      + ' Z" fill="' + (dark ? '#b8342c' : '#1f6b3a') + '" opacity=".92"/>';
    var nx = cx + (R * 0.90) * Math.cos((i * 18 - 90) * Math.PI / 180);
    var ny = cy + (R * 0.90) * Math.sin((i * 18 - 90) * Math.PI / 180);
    out += '<text x="' + nx.toFixed(2) + '" y="' + (ny + 3).toFixed(2) + '" font-size="9" fill="#f2e6cf" text-anchor="middle" font-family="Tajawal,sans-serif">' + SECTORS[i] + '</text>';
  }
  out += '<circle cx="100" cy="100" r="' + (R * 0.5) + '" fill="none" stroke="#d9d2c4" stroke-width="1.6"/>';
  out += '<circle cx="100" cy="100" r="' + (R * 0.14) + '" fill="#1f6b3a" stroke="#d9d2c4" stroke-width="1.4"/>';
  out += '<circle cx="100" cy="100" r="' + (R * 0.06) + '" fill="#b8342c" stroke="#d9d2c4" stroke-width="1.2"/>';
  out += '</svg>';
  return out;
}
var S = { darts:9, thrown:0, score:0, locked:false, done:false, phase:'x', x:0, y:0, dir:1,
          raf:null, t0:0, hEl:null, vEl:null, dartEl:null, msgEl:null, scoreEl:null, dartBoxEl:null,
          rootEl:null, wrapEl:null, hits:[] };
function loop(){
  if (S.done) return;
  var t = (Date.now() - S.t0) / 1400;
  var v = (Math.sin(t) + 1) / 2; // 0..1
  if (S.phase === 'x'){
    S.x = v;
    if (S.hEl){ S.hEl.style.display = 'block'; S.hEl.style.top = (v * 100) + '%'; }
  } else {
    S.y = v;
    if (S.vEl){ S.vEl.style.display = 'block'; S.vEl.style.left = (v * 100) + '%'; }
  }
  S.raf = requestAnimationFrame(loop);
}
function scoreFor(px, py){
  // px,py نسب 0..1 من مركز اللوحة
  var dx = px - 0.5, dy = py - 0.5;
  var d = Math.sqrt(dx * dx + dy * dy) / 0.5; // 0 مركز، 1 حرف
  if (d > 1) return { pts:0, label:'برّه' };
  var ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
  if (ang < 0) ang += 360;
  var idx = Math.floor(((ang + 9) % 360) / 18) % 20;
  var base = SECTORS[idx];
  if (d <= 0.06) return { pts:50, label:'القرص' };
  if (d <= 0.14) return { pts:25, label:'نص القرص' };
  if (d >= 0.84 && d <= 0.94) return { pts:base * 2, label:base + ' مضاعف' };
  if (d >= 0.50 && d <= 0.60) return { pts:base * 3, label:base + ' ثلاثي' };
  return { pts:base, label:'' + base };
}
function throwDart(){
  if (S.locked || S.done) return;
  if (S.phase === 'x'){
    S.phase = 'y'; S.t0 = Date.now();
    if (S.hEl) S.hEl.style.display = 'none';
    if (S.msgEl) S.msgEl.textContent = 'دوس تاني للرأسي';
    return;
  }
  S.locked = true;
  if (S.vEl) S.vEl.style.display = 'none';
  if (S.raf) cancelAnimationFrame(S.raf);
  var hit = scoreFor(S.y, S.x); // x أفقي (يسار→يمين)، y رأسي (فوق→تحت)
  S.thrown++; S.score += hit.pts;
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  if (S.dartBoxEl) S.dartBoxEl.textContent = num(S.thrown) + ' / ' + num(S.darts);
  if (S.dartEl){ S.dartEl.style.display = 'block'; S.dartEl.style.left = (S.x * 100) + '%'; S.dartEl.style.top = (S.y * 100) + '%'; }
  snd(hit.pts >= 25 ? 'win' : 'tap');
  if (S.msgEl) S.msgEl.textContent = hit.label + (hit.pts ? ' · +' + num(hit.pts) : '');
  setTimeout(function(){
    if (S.dartEl) S.dartEl.style.display = 'none';
    S.phase = 'x'; S.t0 = Date.now();
    if (S.thrown >= S.darts){ finish(); return; }
    S.locked = false;
    if (S.msgEl) S.msgEl.textContent = 'دوس للتصويب الأفقي';
    loop();
  }, 620);
}
function finish(){
  S.done = true; S.locked = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var best = Number(store('cafe.darts.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.darts.best', S.score);
  var ov = document.createElement('div'); ov.className = 'dt-over';
  var card = document.createElement('div'); card.className = 'dt-card';
  var h = document.createElement('h3'); h.textContent = num(S.score) + ' نقطة';
  var p = document.createElement('p'); p.textContent = better ? 'أحسن نتيجة ليك' : 'أحسن نتيجة: ' + num(best);
  var b = document.createElement('button'); b.className = 'dt-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.dt-over'); if (ov) ov.remove();
  S.thrown = 0; S.score = 0; S.locked = false; S.done = false; S.phase = 'x'; S.x = 0; S.y = 0;
  if (S.scoreEl) S.scoreEl.textContent = '٠';
  if (S.dartBoxEl) S.dartBoxEl.textContent = '٠ / ' + num(S.darts);
  if (S.msgEl) S.msgEl.textContent = 'دوس للتصويب الأفقي';
  if (S.hEl) S.hEl.style.display = 'none';
  if (S.vEl) S.vEl.style.display = 'none';
  if (S.dartEl) S.dartEl.style.display = 'none';
  S.t0 = Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  loop();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('darts'); if (go && go.count) S.darts = Number(go.count); } catch(e){}
  var root = document.createElement('div'); root.className = 'dt-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'dt-top';
  var nm = document.createElement('div'); nm.className = 'dt-name'; nm.textContent = 'دارت';
  var sc = document.createElement('div'); sc.className = 'dt-scores';
  var b1 = document.createElement('div'); b1.className = 'dt-box';
  b1.innerHTML = '<span>رمية</span><b>٠ / ٩</b>'; S.dartBoxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'dt-box';
  b2.innerHTML = '<span>نقط</span><b>٠</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'dt-stage';
  var wrap = document.createElement('div'); wrap.className = 'dt-wrap'; S.wrapEl = wrap;
  wrap.innerHTML = boardSVG();
  var hEl = document.createElement('div'); hEl.className = 'dt-h'; S.hEl = hEl;
  var vEl = document.createElement('div'); vEl.className = 'dt-v'; S.vEl = vEl;
  var dartEl = document.createElement('div'); dartEl.className = 'dt-dart'; S.dartEl = dartEl;
  wrap.appendChild(hEl); wrap.appendChild(vEl); wrap.appendChild(dartEl);
  wrap.onclick = function(){ throwDart(); };
  stage.appendChild(wrap);

  var msg = document.createElement('div'); msg.className = 'dt-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'dt-tip';
  tip.textContent = 'دوسة تظبط الأفقي ودوسة تظبط الرأسي. ٩ رميات، والمضاعف والثلاثي بيضاعفوا نقط القطاع.';
  var acts = document.createElement('div'); acts.className = 'dt-acts';
  var again = document.createElement('button'); again.className = 'dt-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'darts', name:'دارت',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>',
  tagline:'٩ رميات · القرص والمضاعف والثلاثي',
  mount: mount
});
window.DartsGame = { state: S, throwDart: throwDart, start: start, scoreFor: scoreFor };
})(typeof window !== 'undefined' ? window : this);
