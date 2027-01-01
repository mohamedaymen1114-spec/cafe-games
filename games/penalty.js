/* ضربات الترجيح: مشهد three.js حقيقي — مرمى بعمود وشبكة، حارس مجسّم، كورة بلمعة. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.pk-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% 0%,#0d2418,#030806 78%)!important;
  background-color:#030806!important;color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(var(--hudh,51px) + 14px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.pk-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.pk-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#9BE8B8}
.pk-scores{display:flex;gap:8px;justify-content:center}
.pk-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(155,232,184,.28);background:rgba(4,12,8,.72)}
.pk-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(155,232,184,.85)}
.pk-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.pk-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.pk-field{position:relative;width:100%;max-width:min(100%,54vh);aspect-ratio:4/5;border-radius:14px;
  overflow:hidden;border:1px solid rgba(155,232,184,.22);background:#04120b;touch-action:manipulation}
.pk-field canvas{display:block;width:100%;height:100%}
.pk-zones{position:absolute;left:13%;right:13%;top:31%;height:23%;display:grid;
  grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:4px;z-index:5}
.pk-zone{border-radius:8px;background:rgba(255,255,255,.02);border:1px dashed rgba(255,255,255,.22);cursor:pointer}
.pk-zone:active{background:rgba(255,255,255,.16)}
.pk-zone.hit{background:rgba(255,214,102,.22);border-color:rgba(255,214,102,.8)}
.pk-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.pk-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(155,232,184,.2);background:rgba(3,8,6,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.pk-acts{flex:0 0 auto;display:flex;gap:8px}
.pk-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(155,232,184,.4);
  background:linear-gradient(180deg,#1d4a33,#0a2016);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
@media (min-aspect-ratio:4/3){
  .pk-root{display:grid;grid-template-columns:340px minmax(0,1fr);grid-template-rows:auto auto auto 1fr;
    gap:8px 14px;padding:calc(var(--hudh,51px) + 14px) 14px 12px}
  .pk-stage{grid-column:2;grid-row:1 / span 4;min-height:0;min-width:0}
  .pk-field{height:100%;width:auto;max-width:100% !important;aspect-ratio:4/5}
  .pk-top{grid-column:1;grid-row:1}
  .pk-tip{grid-column:1;grid-row:2}
  .pk-msg{grid-column:1;grid-row:3;min-height:0}
  .pk-acts{grid-column:1;grid-row:4;align-self:end}
}
.pk-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,6,4,.9);border-radius:16px;z-index:9}
.pk-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(155,232,184,.4);
  background:rgba(6,14,10,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.pk-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#9BE8B8}
.pk-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
`;
function inject(){
  if (document.getElementById('pk3-css')) return;
  var st = document.createElement('style'); st.id='pk3-css'; st.textContent = CSS; document.head.appendChild(st);
}
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }

/* ---------- نجيل بخطوط ---------- */
function grassTexture(){
  var c = document.createElement('canvas'); c.width = 512; c.height = 512;
  var g = c.getContext('2d');
  g.fillStyle = '#14532b'; g.fillRect(0,0,512,512);
  for (var i = 0; i < 8; i++){
    g.fillStyle = i % 2 ? '#166034' : '#125229';
    g.fillRect(0, i*64, 512, 64);
  }
  var img = g.getImageData(0,0,512,512), d = img.data;
  for (var p = 0; p < d.length; p += 4){
    var n = (Math.random()-0.5)*22;
    d[p] += n; d[p+1] += n; d[p+2] += n;
  }
  g.putImageData(img,0,0);
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3,3); t.anisotropy = 4;
  return t;
}
/* ---------- شبكة المرمى ---------- */
function netTexture(){
  var c = document.createElement('canvas'); c.width = 256; c.height = 256;
  var g = c.getContext('2d');
  g.clearRect(0,0,256,256);
  g.strokeStyle = 'rgba(245,250,247,.85)'; g.lineWidth = 2.4;
  for (var i = 0; i <= 256; i += 16){
    g.beginPath(); g.moveTo(i,0); g.lineTo(i,256); g.stroke();
    g.beginPath(); g.moveTo(0,i); g.lineTo(256,i); g.stroke();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6,3);
  return t;
}
/* ---------- كورة بنقشة ---------- */
function ballTexture(){
  var c = document.createElement('canvas'); c.width = 256; c.height = 128;
  var g = c.getContext('2d');
  g.fillStyle = '#f7faf8'; g.fillRect(0,0,256,128);
  g.fillStyle = '#1d2a24';
  for (var i = 0; i < 12; i++){
    var x = (i % 6) * 44 + 18, y = Math.floor(i/6) * 62 + 22;
    g.beginPath();
    for (var k = 0; k < 5; k++){
      var a = -Math.PI/2 + k * 2*Math.PI/5;
      var px = x + Math.cos(a)*13, py = y + Math.sin(a)*13;
      k ? g.lineTo(px,py) : g.moveTo(px,py);
    }
    g.closePath(); g.fill();
  }
  var t = new THREE.CanvasTexture(c); t.anisotropy = 4;
  return t;
}
/* ---------- الحارس ---------- */
function makeKeeper(){
  var g = new THREE.Group();
  var kit = new THREE.MeshStandardMaterial({ color:0xF2C14B, roughness:0.55, metalness:0.12 });
  var kit2 = new THREE.MeshStandardMaterial({ color:0x2F7A4A, roughness:0.6, metalness:0.08 });
  var skin = new THREE.MeshStandardMaterial({ color:0xD9A876, roughness:0.72, metalness:0.02 });
  var glove = new THREE.MeshStandardMaterial({ color:0xE8ECEA, roughness:0.45, metalness:0.05 });
  var boot = new THREE.MeshStandardMaterial({ color:0x1B2429, roughness:0.5, metalness:0.25 });

  var torso = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 0.62, 20), kit);
  torso.position.y = 0.86; g.add(torso);
  var shorts = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.22, 18), kit2);
  shorts.position.y = 0.50; g.add(shorts);
  var head = new THREE.Mesh(new THREE.SphereGeometry(0.145, 22, 18), skin);
  head.position.y = 1.28; g.add(head);
  var hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 22, 14, 0, Math.PI*2, 0, Math.PI*0.55),
    new THREE.MeshStandardMaterial({ color:0x2A1F16, roughness:0.85 }));
  hair.position.y = 1.30; g.add(hair);

  var arms = [];
  for (var s = -1; s <= 1; s += 2){
    var arm = new THREE.Group();
    var upper = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.055, 0.34, 12), kit);
    upper.position.y = -0.17; arm.add(upper);
    var fore = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.32, 12), skin);
    fore.position.y = -0.48; arm.add(fore);
    var gl = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), glove);
    gl.position.y = -0.66; gl.scale.set(1, 1.25, 0.8); arm.add(gl);
    arm.position.set(s*0.26, 1.10, 0);
    arm.rotation.z = s * 0.9;
    g.add(arm); arms.push(arm);
  }
  var legs = [];
  for (var s2 = -1; s2 <= 1; s2 += 2){
    var leg = new THREE.Group();
    var thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.32, 12), kit2);
    thigh.position.y = -0.16; leg.add(thigh);
    var shin = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.05, 0.34, 12), skin);
    shin.position.y = -0.48; leg.add(shin);
    var bt = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.22), boot);
    bt.position.set(0, -0.68, 0.05); leg.add(bt);
    leg.position.set(s2*0.115, 0.40, 0);
    g.add(leg); legs.push(leg);
  }
  g.traverse(function(o){ if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
  return { group: g, arms: arms, legs: legs };
}
/* ---------- المرمى ---------- */
function makeGoal(){
  var g = new THREE.Group();
  var postMat = new THREE.MeshStandardMaterial({ color:0xF4F8F6, roughness:0.32, metalness:0.18 });
  var W = 3.4, H = 1.95, R = 0.062;
  var left = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 20), postMat);
  left.position.set(-W/2, H/2, 0); g.add(left);
  var right = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 20), postMat);
  right.position.set(W/2, H/2, 0); g.add(right);
  var bar = new THREE.Mesh(new THREE.CylinderGeometry(R, R, W, 20), postMat);
  bar.rotation.z = Math.PI/2; bar.position.set(0, H, 0); g.add(bar);
  var netMat = new THREE.MeshStandardMaterial({ map: netTexture(), transparent:true, opacity:0.5,
    side: THREE.DoubleSide, roughness:0.9, metalness:0.0, depthWrite:false });
  var back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), netMat);
  back.position.set(0, H/2, -0.95); g.add(back);
  var top = new THREE.Mesh(new THREE.PlaneGeometry(W, 0.95), netMat);
  top.rotation.x = -Math.PI/2; top.position.set(0, H, -0.475); g.add(top);
  var sideL = new THREE.Mesh(new THREE.PlaneGeometry(0.95, H), netMat);
  sideL.rotation.y = Math.PI/2; sideL.position.set(-W/2, H/2, -0.475); g.add(sideL);
  var sideR = sideL.clone(); sideR.position.x = W/2; g.add(sideR);
  g.traverse(function(o){ if (o.isMesh && o.material === postMat){ o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

var S = { shots:5, taken:0, goals:0, score:0, locked:false, done:false,
          keeperEl:null, msgEl:null, scoreEl:null, shotEl:null, rootEl:null, zones:[], three:null };

function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('penalty'); if (go && go.count) S.shots = Number(go.count); } catch(e){}
  var root = document.createElement('div'); root.className='pk-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className='pk-top';
  var nm = document.createElement('div'); nm.className='pk-name'; nm.textContent='ضربات الترجيح';
  var sc = document.createElement('div'); sc.className='pk-scores';
  var b1 = document.createElement('div'); b1.className='pk-box';
  b1.innerHTML = '<span>تسديدة</span><b>0 / 5</b>'; S.shotEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className='pk-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2); top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className='pk-stage';
  var field = document.createElement('div'); field.className='pk-field';
  var zones = document.createElement('div'); zones.className='pk-zones'; S.zones=[];
  for (var i=0;i<6;i++){ (function(k){
    var z=document.createElement('div'); z.className='pk-zone'; z.onclick=function(){ shoot(k); };
    zones.appendChild(z); S.zones.push(z);
  })(i); }
  field.appendChild(zones); stage.appendChild(field);

  var msg = document.createElement('div'); msg.className='pk-msg'; S.msgEl=msg;
  var tip = document.createElement('div'); tip.className='pk-tip';
  tip.textContent='دوس على أي ركن في المرمى وضرب. 5 تسديدات، وكل جول +10.';
  var acts = document.createElement('div'); acts.className='pk-acts';
  var again = document.createElement('button'); again.className='pk-act'; again.textContent='من جديد';
  again.onclick=function(){ start(); };
  acts.appendChild(again);
  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  S.three = buildScene(field);
  start();
  return { destroy: function(){ if (S.three) S.three.dispose(); } };
}

function buildScene(field){
  if (!window.THREE) return null;
  var cv = document.createElement('canvas');
  field.insertBefore(cv, field.firstChild);
  var ren;
  try { ren = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:false }); } catch(e){ return null; }
  ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping){ ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.08; }
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x061a10);
  scene.fog = new THREE.Fog(0x061a10, 9, 20);
  var cam = new THREE.PerspectiveCamera(42, 0.8, 0.1, 60);
  cam.position.set(0, 1.75, 6.9);
  cam.lookAt(0, 1.02, 0.4);

  scene.add(new THREE.AmbientLight(0xffffff, 0.42));
  var key = new THREE.DirectionalLight(0xFFF3D2, 2.0); key.position.set(3.4, 6.2, 4.6);
  key.castShadow = true; key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left = -6; key.shadow.camera.right = 6; key.shadow.camera.top = 6; key.shadow.camera.bottom = -2;
  scene.add(key);
  var fill = new THREE.DirectionalLight(0x8FE8B8, 0.55); fill.position.set(-4, 2.2, 3.0); scene.add(fill);
  var rim = new THREE.DirectionalLight(0xF3C56A, 1.1); rim.position.set(-1.6, 3.4, -4.2); scene.add(rim);

  var pitch = new THREE.Mesh(new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ map: grassTexture(), roughness:0.92, metalness:0.02 }));
  pitch.rotation.x = -Math.PI/2; pitch.receiveShadow = true; scene.add(pitch);

  var spot = new THREE.Mesh(new THREE.CircleGeometry(0.10, 24),
    new THREE.MeshStandardMaterial({ color:0xf2f6f4, roughness:0.6 }));
  spot.rotation.x = -Math.PI/2; spot.position.set(0, 0.012, 3.1); scene.add(spot);
  var arc = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.62, 48, 1, Math.PI*0.15, Math.PI*0.7),
    new THREE.MeshStandardMaterial({ color:0xf2f6f4, roughness:0.6, side:THREE.DoubleSide }));
  arc.rotation.x = -Math.PI/2; arc.position.set(0, 0.012, 3.1); scene.add(arc);

  var goal = makeGoal(); goal.position.set(0, 0, 0); scene.add(goal);
  var keeper = makeKeeper(); keeper.group.position.set(0, 0, -0.35); scene.add(keeper.group);

  var ball = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 24),
    new THREE.MeshStandardMaterial({ map: ballTexture(), roughness:0.28, metalness:0.06 }));
  ball.castShadow = true; ball.receiveShadow = true;
  ball.position.set(0, 0.115, 3.1); scene.add(ball);

  var W = 3.4, H = 1.95;
  function resize(){
    var w = field.clientWidth || 300, h = field.clientHeight || 380;
    ren.setSize(w, h, false);
    var _A=(w>0&&h>0)?(w/h):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=cam.userData._fov||cam.fov; cam.userData._fov=_base;
    cam.fov=(_A<1.0)?Math.min(78, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.0/_A)*180/Math.PI):_base;
    cam.aspect=_A; cam.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);
  var running = true;
  function frame(){ if (!running) return; ren.render(scene, cam); requestAnimationFrame(frame); }
  frame();

  var anim = null;
  function tween(from, to, ms, onDone){
    var t0 = Date.now();
    function step(){
      if (!running) return;
      var p = Math.min(1, (Date.now() - t0) / ms);
      var e = p < 0.5 ? 2*p*p : 1 - Math.pow(-2*p+2, 2)/2;
      from(e);
      if (p < 1) requestAnimationFrame(step); else if (onDone) onDone();
    }
    step();
  }
  return {
    shootAt: function(col, row, saved, done){
      var fired = false;
      function once(){ if (fired) return; fired = true; done(); }
      setTimeout(once, 620);
      var tx = [-W*0.33, 0, W*0.33][col];
      var ty = [H*0.78, H*0.34][row];
      var sx = ball.position.x, sy = ball.position.y, sz = ball.position.z;
      var diveX = [-0.62, 0, 0.62][saved ? col : (col + 1) % 3];
      var diveY = [0.34, 0.12][row];
      var k0 = { x: keeper.group.position.x, ry: keeper.group.rotation.z };
      tween(function(e){
        ball.position.set(sx + (tx - sx)*e, sy + (ty - sy)*e + Math.sin(e*Math.PI)*0.22, sz + (0 - sz)*e);
        ball.rotation.x += 0.32; ball.rotation.z -= 0.14;
        keeper.group.position.x = k0.x + (diveX - k0.x) * e;
        keeper.group.position.y = 0 + diveY * e;
        keeper.group.rotation.z = k0.ry + (-diveX * 0.55) * e;
        keeper.arms[0].rotation.z = -0.9 - 1.1 * e;
        keeper.arms[1].rotation.z = 0.9 + 1.1 * e;
      }, 520, function(){ once(); });
    },
    reset: function(){
      ball.position.set(0, 0.115, 3.1); ball.rotation.set(0,0,0);
      keeper.group.position.set(0, 0, -0.35); keeper.group.rotation.z = 0;
      keeper.arms[0].rotation.z = -0.9; keeper.arms[1].rotation.z = 0.9;
    },
    dispose: function(){ running = false; window.removeEventListener('resize', resize); try { ren.dispose(); } catch(e){} }
  };
}

function shoot(zone){
  if (S.locked || S.done) return;
  S.locked = true;
  var col = zone % 3, row = Math.floor(zone / 3);
  var keep = Math.floor(Math.random() * 6);
  var saved = keep === zone || Math.random() < 0.10;
  var z = S.zones[zone]; if (z) z.classList.add('hit');
  S.taken++;
  var guard = setTimeout(function(){ if (S.locked && !S.done){ S.locked = false; } }, 2200);
  var finish = function(){
    if (saved){ snd('lose'); if (S.msgEl) S.msgEl.textContent = 'الحارس صدّها'; }
    else { S.goals++; S.score += 10; snd('win'); if (S.msgEl) S.msgEl.textContent = 'جووول'; }
    if (S.scoreEl) S.scoreEl.textContent = num(S.score);
    if (S.shotEl) S.shotEl.textContent = num(S.taken) + ' / ' + num(S.shots);
    setTimeout(function(){
      S.zones.forEach(function(zz){ zz.classList.remove('hit'); });
      if (S.three) S.three.reset();
      clearTimeout(guard);
      if (S.done) return;
      if (S.taken >= S.shots){ finish2(); return; }
      S.locked = false;
    }, 620);
  };
  if (S.three) S.three.shootAt(col, row, saved, finish);
  else setTimeout(finish, 300);
}
function finish2(){
  S.done = true; S.locked = true;
  var best = Number(store('cafe.penalty.best')) || 0;
  var better = S.goals > best;
  if (better) store('cafe.penalty.best', S.goals);
  var ov = document.createElement('div'); ov.className='pk-over';
  var card = document.createElement('div'); card.className='pk-card';
  var h = document.createElement('h3'); h.textContent = num(S.goals) + ' جول من ' + num(S.shots);
  var p = document.createElement('p'); p.textContent = better ? 'أحسن نتيجة ليك' : 'أحسن نتيجة: ' + num(best) + ' جول';
  var b = document.createElement('button'); b.className='pk-act'; b.textContent='من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.pk-over'); if (ov) ov.remove();
  S.taken = 0; S.goals = 0; S.score = 0; S.locked = false; S.done = false;
  if (S.scoreEl) S.scoreEl.textContent='0';
  if (S.shotEl) S.shotEl.textContent='0 / ' + num(S.shots);
  if (S.msgEl) S.msgEl.textContent='';
  if (S.three) S.three.reset();
}
window.CafeGames.register({
  id:'penalty', name:'ضربات الترجيح',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#9BE8B8" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7l2.6 1.9-1 3.1h-3.2l-1-3.1z"/><path d="M12 12v5M9 17h6"/></svg>',
  tagline:'5 تسديدات · اختار ركن والحارس بيطير',
  mount: mount
});
window.PenaltyGame = { state: S, shoot: shoot, start: start };
})(typeof window !== 'undefined' ? window : this);
