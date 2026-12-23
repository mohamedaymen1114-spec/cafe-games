/* بلياردو 3D: ترابيزة حقيقية بمحرك WebGL (three.js محلي)، كور بخامات، لمبة وظلال،
   كاميرا بتتحرك، عصاية بتيجي من بره الكادر، وخط تصويب أبيض رفيع.
   الفيزياء هي نفس أرقام النسخة 2D (احتكاك الجوخ، ارتداد الحواف، تصادم متساوي الكتلة). */
(function(){
'use strict';
var W = 2.54, H = 1.27, R = 0.0286, CUSH = 0.05;
var ROLL = 0.994, DECEL = 0.00042, REST = 0.94, CUSHION = 0.88;
var S = { on:false, scene:null, cam:null, ren:null, balls:[], run:false, aim:0, pw:0, t:0 };

function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }

function texFor(name){
  var t = new THREE.TextureLoader().load('assets/pool3d/' + name + '.webp');
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
var COL = { 1:'#F2C81E',2:'#1D5FC4',3:'#C8261D',4:'#5B2A86',5:'#E8751A',6:'#1E7A46',7:'#7C1D22',8:'#161616' };
function ballColour(id){ return COL[id > 8 ? id - 8 : id] || '#dddddd'; }

function build(){
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0f0c);
  scene.fog = new THREE.Fog(0x0a0f0c, 5.5, 9);

  var cam = new THREE.PerspectiveCamera(40, 16/9, 0.05, 40);
  cam.position.set(0, 1.52, 2.02);
  cam.lookAt(0, 0, -0.02);

  var ren = new THREE.WebGLRenderer({ antialias:true, alpha:false });
  ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 0.98;

  /* the cloth: a dark green plane with a woven normal map made in a canvas */
  var feltCanvas = document.createElement('canvas'); feltCanvas.width = feltCanvas.height = 128;
  var fc = feltCanvas.getContext('2d');
  fc.fillStyle = '#0d5c37'; fc.fillRect(0,0,128,128);
  for (var i=0;i<5000;i++){
    fc.fillStyle = 'rgba(255,255,255,' + (Math.random()*0.05) + ')';
    fc.fillRect(Math.random()*128, Math.random()*128, 1, 1);
    fc.fillStyle = 'rgba(0,0,0,' + (Math.random()*0.07) + ')';
    fc.fillRect(Math.random()*128, Math.random()*128, 1, 1);
  }
  var feltTex = new THREE.CanvasTexture(feltCanvas);
  feltTex.wrapS = feltTex.wrapT = THREE.RepeatWrapping;
  feltTex.repeat.set(6, 3);
  feltTex.colorSpace = THREE.SRGBColorSpace;

  var felt = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.02, H),
    new THREE.MeshStandardMaterial({ map: feltTex, color: 0x1a5636, roughness: 0.95, metalness: 0.0 })
  );
  felt.position.y = 0; felt.receiveShadow = true;
  scene.add(felt);

  /* the wooden frame: four rails, thick and bevelled, standing above the cloth */
  var wood = new THREE.MeshStandardMaterial({ color: 0x5a3316, roughness: 0.55, metalness: 0.08 });
  var rw = 0.13, rh = 0.075;
  function rail(w, d, x, z){
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, rh, d), wood);
    m.position.set(x, rh/2 - 0.005, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  }
  rail(W + rw*2, rw, 0,  H/2 + rw/2);
  rail(W + rw*2, rw, 0, -H/2 - rw/2);
  rail(rw, H,  W/2 + rw/2, 0);
  rail(rw, H, -W/2 - rw/2, 0);

  /* six pockets: dark holes sunk into the cloth */
  var pockMat = new THREE.MeshStandardMaterial({ color: 0x08090a, roughness: 0.9, metalness: 0.0 });
  var pocketR = R * 2.15;
  var pockets = [[-W/2,-H/2],[0,-H/2],[W/2,-H/2],[-W/2,H/2],[0,H/2],[W/2,H/2]];
  pockets.forEach(function(p){
    var c = new THREE.Mesh(new THREE.CylinderGeometry(pocketR, pocketR*0.8, 0.09, 24), pockMat);
    c.position.set(p[0], -0.012, p[1]);
    scene.add(c);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(pocketR, 0.012, 8, 26),
      new THREE.MeshStandardMaterial({ color: 0x2a1a0e, roughness: 0.6, metalness: 0.2 }));
    rim.rotation.x = Math.PI/2; rim.position.set(p[0], 0.004, p[1]);
    scene.add(rim);
  });
  S.pockets = pockets.map(function(p){ return new THREE.Vector3(p[0], 0, p[1]); });

  /* the lamp over the table and a soft fill, with a real shadow map */
  var amb = new THREE.HemisphereLight(0xbfd9ff, 0x123018, 0.38);
  scene.add(amb);
  var lamp = new THREE.SpotLight(0xfff4d6, 55, 7, Math.PI/3.1, 0.35, 1.4);
  lamp.position.set(0, 2.35, 0.15);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(1024, 1024);
  lamp.shadow.bias = -0.0009;
  lamp.shadow.camera.near = 0.6; lamp.shadow.camera.far = 6;
  scene.add(lamp);
  var lamp2 = new THREE.SpotLight(0xffe6b8, 18, 5, Math.PI/3.0, 0.5, 1.8);
  lamp2.position.set(-0.9, 1.9, -0.6);
  scene.add(lamp2);

  /* sixteen balls: real spheres, cloth-textured, each with its number on the face */
  var order = [1,9,2,10,8,3,11,7,14,4,5,13,15,6,12];
  var geo = new THREE.SphereGeometry(R, 40, 28);
  var cue = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: texFor('cue'), color: 0xffffff, roughness: 0.18, metalness: 0.05, envMapIntensity: 0.9
  }));
  cue.position.set(-W*0.30, R + 0.011, 0);
  cue.rotation.x = -Math.PI/2;
  cue.castShadow = true; cue.receiveShadow = true;
  scene.add(cue);
  S.balls = [{ m:cue, id:0, cue:true, vx:0, vz:0 }];

  var spacing = R*2 + 0.0025, idx = 0;
  for (var col=0; col<5; col++){
    for (var row=0; row<=col; row++){
      var id = order[idx++];
      var name = 'b' + (id < 10 ? '0' + id : id);
      var mat = new THREE.MeshStandardMaterial({
        map: texFor(name), color: new THREE.Color(ballColour(id)),
        roughness: 0.16, metalness: 0.06, envMapIntensity: 1.0
      });
      var b = new THREE.Mesh(geo, mat);
      b.position.set(W*0.30 + col*spacing*0.866, R + 0.011, (row - col/2)*spacing);
      b.rotation.x = -Math.PI/2;
      b.castShadow = true; b.receiveShadow = true;
      scene.add(b);
      S.balls.push({ m:b, id:id, vx:0, vz:0 });
    }
  }

  /* the cue: a long tapered stick that comes in from outside the frame */
  var cueGroup = new THREE.Group();
  var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0125, 1.15, 16),
    new THREE.MeshStandardMaterial({ color: 0xC79A56, roughness: 0.42, metalness: 0.05 }));
  shaft.rotation.z = Math.PI/2;
  shaft.position.x = -0.60;
  cueGroup.add(shaft);
  var butt = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.012, 0.42, 14),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.5, metalness: 0.1 }));
  butt.rotation.z = Math.PI/2; butt.position.x = -1.36;
  cueGroup.add(butt);
  var tip = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 12),
    new THREE.MeshStandardMaterial({ color: 0x2a6fa8, roughness: 0.6 }));
  tip.rotation.z = Math.PI/2; tip.position.x = -0.02;
  cueGroup.add(tip);
  cueGroup.visible = false;
  scene.add(cueGroup);
  S.cue = cueGroup;

  /* the aim line: a thin white line with a small circle where the cue ball would land */
  var aimGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(1,0,0)]);
  var aimLine = new THREE.Line(aimGeo, new THREE.LineBasicMaterial({ color: 0xffffff, transparent:true, opacity:0.9 }));
  aimLine.visible = false;
  scene.add(aimLine);
  S.aimLine = aimLine;
  var ghost = new THREE.Mesh(new THREE.RingGeometry(R*0.82, R, 28),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent:true, opacity:0.85, side: THREE.DoubleSide }));
  ghost.rotation.x = -Math.PI/2; ghost.visible = false;
  scene.add(ghost);
  S.ghost = ghost;

  S.scene = scene; S.cam = cam; S.ren = ren;
  S.halfW = W/2 - R; S.halfH = H/2 - R;
}
function resize(){
  if (!S.ren) return;
  var box = S.ren.domElement.getBoundingClientRect();
  if (!box.width || !box.height) return;
  S.ren.setSize(box.width, box.height, false);
  S.cam.aspect = box.width / box.height;
  S.cam.updateProjectionMatrix();
}
function place(){
  S.balls.forEach(function(b){ b.m.position.x = b.px; b.m.position.z = b.pz; });
}
function step(dt){
  var moving = false;
  S.balls.forEach(function(b){
    if (b.gone) return;
    var sp = Math.hypot(b.vx, b.vz);
    if (sp > 0){
      b.px += b.vx * dt; b.pz += b.vz * dt;
      var fr = Math.pow(ROLL, dt * 60);
      b.vx *= fr; b.vz *= fr;
      var cut = DECEL * dt * 60 * 60;
      if (sp > cut){ b.vx -= b.vx/sp*cut; b.vz -= b.vz/sp*cut; }
      else { b.vx = 0; b.vz = 0; }
      if (b.px < -S.halfW){ b.px = -S.halfW; b.vx = Math.abs(b.vx)*CUSHION; }
      if (b.px >  S.halfW){ b.px =  S.halfW; b.vx = -Math.abs(b.vx)*CUSHION; }
      if (b.pz < -S.halfH){ b.pz = -S.halfH; b.vz = Math.abs(b.vz)*CUSHION; }
      if (b.pz >  S.halfH){ b.pz =  S.halfH; b.vz = -Math.abs(b.vz)*CUSHION; }
      moving = true;
    }
  });
  for (var i=0;i<S.balls.length;i++){
    for (var j=i+1;j<S.balls.length;j++){
      var a = S.balls[i], b2 = S.balls[j];
      if (a.gone || b2.gone) continue;
      var dx = b2.px - a.px, dz = b2.pz - a.pz, d = Math.hypot(dx,dz), min = R*2;
      if (d && d < min){
        var nx = dx/d, nz = dz/d, overlap = min - d;
        a.px -= nx*overlap/2; a.pz -= nz*overlap/2;
        b2.px += nx*overlap/2; b2.pz += nz*overlap/2;
        var va = a.vx*nx + a.vz*nz, vb = b2.vx*nx + b2.vz*nz;
        if (va - vb > 0){
          var imp = (va - vb) * (1 + REST) / 2;
          a.vx -= imp*nx; a.vz -= imp*nz;
          b2.vx += imp*nx; b2.vz += imp*nz;
        }
        moving = true;
      }
    }
  }
  S.pockets.forEach(function(p){
    S.balls.forEach(function(b){
      if (b.gone) return;
      if (Math.hypot(b.px - p.x, b.pz - p.z) < R*1.25){
        b.gone = true; b.vx = 0; b.vz = 0; b.m.visible = false;
        if (b.cue){ setTimeout(function(){ b.gone=false; b.m.visible=true; b.px=-W*0.30; b.pz=0; b.vx=b.vz=0; place(); }, 600); }
      }
    });
  });
  place();
  return moving;
}
function aimUpdate(){
  var c = S.balls[0];
  var a = S.aim;
  var ux = Math.cos(a), uz = Math.sin(a);
  /* where the cue ball would first touch another ball, or the cushion */
  var best = 3, hit = null;
  S.balls.forEach(function(b){
    if (b.cue || b.gone) return;
    var dx = b.px - c.px, dz = b.pz - c.pz;
    var proj = dx*ux + dz*uz;
    if (proj <= 0) return;
    var perp2 = dx*dx + dz*dz - proj*proj;
    var rr = (R*2)*(R*2);
    if (perp2 > rr) return;
    var t = proj - Math.sqrt(rr - perp2);
    if (t > 0 && t < best){ best = t; hit = b; }
  });
  var ex = c.px + ux*best, ez = c.pz + uz*best;
  S.aimLine.geometry.setFromPoints([ new THREE.Vector3(c.px, R*0.95, c.pz), new THREE.Vector3(ex, R*0.95, ez) ]);
  S.aimLine.visible = true;
  S.ghost.position.set(ex, R*0.96, ez);
  S.ghost.visible = !!hit;
  /* the cue waits behind the ball on the same line, tilted and coming from off frame */
  var back = 0.34 + S.pw * 0.42;
  S.cue.position.set(c.px - ux*back, R + 0.035, c.pz - uz*back);
  S.cue.rotation.y = Math.atan2(-uz, ux);
  S.cue.rotation.z = 0.03;
  S.cue.visible = true;
}
function loop(){
  if (!S.on) return;
  requestAnimationFrame(loop);
  var now = performance.now(), dt = Math.min(0.033, (now - (S.t || now))/1000);
  S.t = now;
  if (S.run){
    if (!step(dt)) S.run = false;
    camFollow();
  }
  S.ren.render(S.scene, S.cam);
}
function camFollow(){
  var c = S.balls[0];
  var moving = S.balls.some(function(b){ return !b.gone && (b.vx || b.vz); });
  if (!moving) return;
  var cx = c.px*0.45, cz = c.pz*0.45;
  S.cam.position.x += (cx - S.cam.position.x) * 0.05;
  S.cam.position.z += (1.95 + cz*0.35 - S.cam.position.z) * 0.05;
  S.cam.position.y += (1.62 - S.cam.position.y) * 0.05;
  S.cam.lookAt(cx*0.7, 0, cz*0.7);
}

function mount(host, ctx){
  var root = el('div','b3-root');
  root.style.cssText = 'position:absolute;inset:0;background:#070b09;overflow:hidden';
  var canvasHost = el('div','b3-canvas');
  canvasHost.style.cssText = 'position:absolute;inset:40px 0 0 0';
  var top = el('div','b3-top');
  top.style.cssText = 'position:absolute;top:0;left:0;right:0;height:40px;display:flex;align-items:center;gap:8px;padding:0 10px;background:linear-gradient(180deg,rgba(6,10,8,.96),rgba(6,10,8,.7));z-index:5';
  var back = el('button', null, 'خروج');
  back.style.cssText = 'border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:4px 12px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 11.5px Tajawal,sans-serif';
  back.addEventListener('click', function(){ S.on = false; if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = el('div', null, 'بلياردو 3D');
  nm.style.cssText = 'flex:1;text-align:center;font:900 14px Tajawal,sans-serif;color:#FFE9A8';
  top.appendChild(back); top.appendChild(nm);
  root.appendChild(canvasHost); root.appendChild(top);
  host.appendChild(root);
  try {
    build();
    canvasHost.appendChild(S.ren.domElement);
    S.ren.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
    S.balls.forEach(function(b){ b.px = b.m.position.x; b.pz = b.m.position.z; });
    S.on = true; S.t = performance.now();
    setTimeout(function(){ resize(); }, 40);
    window.addEventListener('resize', resize);
    /* aim: drag on the cloth; power: drag the side bar (kept from the 2D build) */
    var drag = null;
    S.ren.domElement.addEventListener('pointerdown', function(e){
      if (S.run) return;
      var r = S.ren.domElement.getBoundingClientRect();
      drag = { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
      e.preventDefault();
    });
    S.ren.domElement.addEventListener('pointermove', function(e){
      if (!drag) return;
      var r = S.ren.domElement.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width * 2 - 1;
      var y = (e.clientY - r.top) / r.height * 2 - 1;
      S.aim = Math.atan2(-y * 0.6, x * 1.2) + Math.PI;
      aimUpdate();
      e.preventDefault();
    });
    S.ren.domElement.addEventListener('pointerup', function(e){
      if (!drag) return;
      drag = null;
      var c = S.balls[0];
      var power = 2.2;
      c.vx = Math.cos(S.aim) * power; c.vz = Math.sin(S.aim) * power;
      S.run = true;
      S.cue.visible = false; S.aimLine.visible = false; S.ghost.visible = false;
      e.preventDefault();
    });
    aimUpdate();
    loop();
  } catch(err){
    try { window.__b3dErr = String(err && (err.message || err)) + ' @ ' + String((err && err.stack) || '').split('\n').slice(0,3).join(' | '); } catch(e){}
    /* a phone without WebGL still gets a game: hand the player the 2D table instead
       of an error card */
    try { if (ctx && ctx.onExit) ctx.onExit(); } catch(e){}
    setTimeout(function(){ try { window.dispatchEvent(new CustomEvent('cafe-billiards-2d')); } catch(e){} }, 60);
  }
}

window.CafeGames.register({
  id: 'billiards3d',
  name: 'بلياردو 3D',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2" fill="#F3C56A"/></svg>',
  tagline: 'طاولة حقيقية 3D',
  mount: mount
});
window.Billiards3D = { state: S };
})();
