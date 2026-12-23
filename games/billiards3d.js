/* بلياردو 3D: ترابيزة حقيقية بمحرك WebGL (three.js محلي)، كور بخامات، لمبة وظلال،
   كاميرا بتتحرك، عصاية بتيجي من بره الكادر، وخط تصويب أبيض رفيع.
   الفيزياء هي نفس أرقام النسخة 2D (احتكاك الجوخ، ارتداد الحواف، تصادم متساوي الكتلة). */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var W = 2.54, H = 1.27, R = 0.0365, CUSH = 0.05;
var ROLL = 0.994, DECEL = 0.00042, REST = 0.94, CUSHION = 0.88;
/* the play styles: a fast table runs longer, a slow one checks up sooner, and the
   clock style puts a shot clock on the player */
var MODE = 'normal', DECEL_M = 1, SHOT_SECS = 0;
var clockReset = function(){};
var S = { on:false, scene:null, cam:null, ren:null, balls:[], run:false, aim:0, pw:0, t:0,
          turn:0, potted:[], onEndShot:null, paintTurn:null };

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
  var bgC = document.createElement('canvas'); bgC.width = 512; bgC.height = 256;
  var bgx = bgC.getContext('2d');
  var bgg = bgx.createRadialGradient(256, 120, 30, 256, 130, 300);
  bgg.addColorStop(0, '#2b3b31'); bgg.addColorStop(0.55, '#141d18'); bgg.addColorStop(1, '#070a09');
  bgx.fillStyle = bgg; bgx.fillRect(0, 0, 512, 256);
  var bgTex = new THREE.CanvasTexture(bgC);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  scene.background = bgTex;
  scene.fog = new THREE.Fog(0x0a0f0c, 5.5, 9);

  var cam = new THREE.PerspectiveCamera(45, 16/9, 0.05, 40);
  cam.position.set(0, 2.42, 1.02);
  cam.lookAt(0, 0, 0.16);

  var ren = new THREE.WebGLRenderer({ antialias:true, alpha:false });
  ren.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 0.86;

  /* the cloth: a dark green plane with a woven normal map made in a canvas */
  var feltCanvas = document.createElement('canvas'); feltCanvas.width = feltCanvas.height = 256;
  var fc = feltCanvas.getContext('2d');
  fc.fillStyle = '#0e5f39'; fc.fillRect(0,0,256,256);
  /* the weave: coarse warp and weft - each thread is 4px wide in the tile so it
     still reads as a thread on a phone screen, with a light and a dark side */
  for (var ty = 0; ty < 256; ty += 8){
    fc.fillStyle = 'rgba(255,255,255,.085)'; fc.fillRect(0, ty, 256, 2);
    fc.fillStyle = 'rgba(0,0,0,.150)'; fc.fillRect(0, ty + 4, 256, 2);
    fc.fillStyle = 'rgba(255,255,255,.035)'; fc.fillRect(0, ty + 6, 256, 1);
  }
  for (var tx = 0; tx < 256; tx += 8){
    fc.fillStyle = 'rgba(255,255,255,.075)'; fc.fillRect(tx, 0, 2, 256);
    fc.fillStyle = 'rgba(0,0,0,.130)'; fc.fillRect(tx + 4, 0, 2, 256);
    fc.fillStyle = 'rgba(255,255,255,.030)'; fc.fillRect(tx + 6, 0, 1, 256);
  }
  /* fibre speckle so the threads never look printed */
  for (var i=0;i<9000;i++){
    var lum = Math.random();
    fc.fillStyle = lum > 0.55 ? 'rgba(255,255,255,' + (Math.random()*0.10) + ')' : 'rgba(0,0,0,' + (Math.random()*0.10) + ')';
    fc.fillRect(Math.random()*256, Math.random()*256, 1, 1);
  }
  var nmC = document.createElement('canvas'); nmC.width = 128; nmC.height = 128;
  var nmx = nmC.getContext('2d');
  nmx.fillStyle = '#8080ff'; nmx.fillRect(0, 0, 128, 128);
  for (var ny = 0; ny < 128; ny += 2){
    for (var nx = 0; nx < 128; nx += 2){
      var up = ((nx + ny) % 4 === 0);
      var v = up ? 148 : 118;
      nmx.fillStyle = 'rgb(' + v + ',' + v + ',255)';
      nmx.fillRect(nx, ny, 1, 1);
      nmx.fillStyle = 'rgb(' + (v - 18) + ',' + (v - 18) + ',255)';
      nmx.fillRect(nx + 1, ny + 1, 1, 1);
    }
  }
  var feltNorm = new THREE.CanvasTexture(nmC);
  feltNorm.wrapS = feltNorm.wrapT = THREE.RepeatWrapping;
  feltNorm.repeat.set(7, 4);
  var feltTex = new THREE.CanvasTexture(feltCanvas);
  feltTex.wrapS = feltTex.wrapT = THREE.RepeatWrapping;
  feltTex.repeat.set(7, 4);
  feltTex.colorSpace = THREE.SRGBColorSpace;

  var felt = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.02, H),
    new THREE.MeshStandardMaterial({ map: feltTex, normalMap: feltNorm, normalScale: new THREE.Vector2(1.7, 1.7), color: 0x2f8156, roughness: 0.74, metalness: 0.0 })
  );
  felt.position.y = 0; felt.receiveShadow = true;
  scene.add(felt);

  /* the wooden frame: four rails, thick and bevelled, standing above the cloth */
  var woodC = document.createElement('canvas'); woodC.width = 256; woodC.height = 256;
  var wx2 = woodC.getContext('2d');
  var wg = wx2.createLinearGradient(0, 0, 0, 256);
  wg.addColorStop(0, '#6b3d1b'); wg.addColorStop(0.5, '#4a2610'); wg.addColorStop(1, '#301607');
  wx2.fillStyle = wg; wx2.fillRect(0, 0, 256, 256);
  for (var gi = 0; gi < 190; gi++){
    wx2.strokeStyle = 'rgba(' + (20 + Math.random()*40) + ',' + (10 + Math.random()*20) + ',4,' + (0.10 + Math.random()*0.22) + ')';
    wx2.lineWidth = 0.6 + Math.random()*2.2;
    wx2.beginPath();
    var yy = Math.random()*256;
    wx2.moveTo(0, yy);
    for (var xx = 0; xx <= 256; xx += 16) wx2.lineTo(xx, yy + Math.sin((xx/256)*Math.PI*3 + gi)*3.2);
    wx2.stroke();
  }
  for (var ki = 0; ki < 5; ki++){
    wx2.fillStyle = 'rgba(255,220,170,.10)';
    wx2.beginPath(); wx2.ellipse(Math.random()*256, Math.random()*256, 6+Math.random()*10, 3+Math.random()*5, Math.random()*3, 0, 7); wx2.fill();
  }
  /* fine grain streaks on top of the wide bands */
  for (var fi = 0; fi < 420; fi++){
    wx2.strokeStyle = 'rgba(' + (10 + Math.random()*30) + ',' + (6 + Math.random()*16) + ',2,' + (0.06 + Math.random()*0.20) + ')';
    wx2.lineWidth = 0.4 + Math.random()*0.9;
    wx2.beginPath();
    var fy = Math.random()*256;
    wx2.moveTo(0, fy);
    for (var fx = 0; fx <= 256; fx += 8) wx2.lineTo(fx, fy + Math.sin((fx/256)*Math.PI*7 + fi)*1.4);
    wx2.stroke();
  }
  var woodTex = new THREE.CanvasTexture(woodC);
  woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
  woodTex.repeat.set(2, 1);
  woodTex.colorSpace = THREE.SRGBColorSpace;
  /* the same grain, one stop lighter, for the top face of the rail */
  var woodTopC = document.createElement('canvas'); woodTopC.width = 256; woodTopC.height = 256;
  var wtx = woodTopC.getContext('2d');
  wtx.drawImage(woodC, 0, 0);
  wtx.globalCompositeOperation = 'lighten';
  wtx.fillStyle = 'rgba(150,96,44,.30)'; wtx.fillRect(0,0,256,256);
  wtx.globalCompositeOperation = 'source-over';
  var woodTopTex = new THREE.CanvasTexture(woodTopC);
  woodTopTex.wrapS = woodTopTex.wrapT = THREE.RepeatWrapping;
  woodTopTex.repeat.set(2, 1);
  woodTopTex.colorSpace = THREE.SRGBColorSpace;
  var woodSide = new THREE.MeshStandardMaterial({ map: woodTex, color: 0x9a6a38, roughness: 0.80, metalness: 0.05 });
  var woodTop  = new THREE.MeshStandardMaterial({ map: woodTopTex, color: 0xc79a5c, roughness: 0.55, metalness: 0.07 });
  var wood = woodSide;
  var woodMats = [woodSide, woodSide, woodTop, woodSide, woodSide, woodSide];
  var rw = 0.13, rh = 0.075;
  function rail(w, d, x, z){
    var m = new THREE.Mesh(new THREE.BoxGeometry(w, rh, d), woodMats);
    m.position.set(x, rh/2 - 0.005, z);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  }
  /* contact shadow: the rails throw a soft dark band onto the cloth */
  (function(){
    var sc = document.createElement('canvas'); sc.width = sc.height = 256;
    var sx = sc.getContext('2d');
    sx.clearRect(0,0,256,256);
    var band = 34;
    function edge(x0,y0,x1,y1){
      var g = sx.createLinearGradient(x0,y0,x1,y1);
      g.addColorStop(0,'rgba(0,0,0,.62)'); g.addColorStop(0.55,'rgba(0,0,0,.20)'); g.addColorStop(1,'rgba(0,0,0,0)');
      sx.fillStyle = g;
      if (x0===x1) sx.fillRect(0, Math.min(y0,y1), 256, band);
      else sx.fillRect(Math.min(x0,x1), 0, band, 256);
    }
    edge(0,0,0,band); edge(0,255,0,255-band); edge(0,0,band,0); edge(255,0,255-band,0);
    var st = new THREE.CanvasTexture(sc);
    var sh = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.10, H - 0.10),
      new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0.95 }));
    sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.0112, 0);
    scene.add(sh);
  })();

  /* the cushions: a real pool-table profile - a sloped face with a nose at the top, so the
     light catches an edge instead of a flat painted strip */
  var cushMat = new THREE.MeshStandardMaterial({ map: feltTex, color: 0x1e5c3a, roughness: 0.95, metalness: 0.0 });
  var cushShape = new THREE.Shape();
  cushShape.moveTo(0, 0);
  cushShape.lineTo(0.054, 0);
  cushShape.lineTo(0.054, 0.029);
  cushShape.lineTo(0.020, 0.035);
  cushShape.lineTo(0, 0.0315);
  cushShape.lineTo(0, 0);
  var cushGeoLong = new THREE.ExtrudeGeometry(cushShape, { depth: W, bevelEnabled: false, curveSegments: 1 });
  var cushGeoShort = new THREE.ExtrudeGeometry(cushShape, { depth: H, bevelEnabled: false, curveSegments: 1 });
  function cushionMesh(geo, x, z, ry){
    var m = new THREE.Mesh(geo, cushMat);
    m.position.set(x, 0.010, z);
    m.rotation.y = ry;
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  }
  cushionMesh(cushGeoLong, -W/2, -H/2, Math.PI/2);    /* far rail, face toward +z */
  cushionMesh(cushGeoLong, -W/2,  H/2, -Math.PI/2);   /* near rail, face toward -z */
  cushionMesh(cushGeoShort, -W/2,  H/2, Math.PI);     /* left rail, face toward +x */
  cushionMesh(cushGeoShort,  W/2, -H/2, 0);           /* right rail, face toward -x */
  rail(W + rw*2, rw, 0,  H/2 + rw/2);
  rail(W + rw*2, rw, 0, -H/2 - rw/2);
  rail(rw, H,  W/2 + rw/2, 0);
  rail(rw, H, -W/2 - rw/2, 0);

  /* six pockets: dark holes sunk into the cloth */
  var pockMat = new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 1.0, metalness: 0.0 });
  var lipMat = new THREE.MeshBasicMaterial({ color: 0x0a0c0d });
  var pocketR = R * 2.15;
  var pockets = [[-W/2,-H/2],[0,-H/2],[W/2,-H/2],[-W/2,H/2],[0,H/2],[W/2,H/2]];
  pockets.forEach(function(p){
    var c = new THREE.Mesh(new THREE.CylinderGeometry(pocketR, pocketR*0.72, 0.12, 28), pockMat);
    c.position.set(p[0], -0.048, p[1]);
    c.receiveShadow = true;
    scene.add(c);
    var lip = new THREE.Mesh(new THREE.RingGeometry(pocketR*0.55, pocketR, 28), lipMat);
    lip.rotation.x = -Math.PI/2; lip.position.set(p[0], 0.0122, p[1]);
    scene.add(lip);
    var inner = new THREE.Mesh(new THREE.TorusGeometry(pocketR*0.80, 0.011, 8, 26),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.75 }));
    inner.rotation.x = Math.PI/2; inner.position.set(p[0], 0.0142, p[1]);
    scene.add(inner);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(pocketR*0.98, 0.019, 12, 34),
      new THREE.MeshStandardMaterial({ color: 0xe2e8ec, roughness: 0.18, metalness: 1.0 }));
    rim.rotation.x = Math.PI/2; rim.position.set(p[0], 0.0152, p[1]);
    scene.add(rim);
  });
  S.pockets = pockets.map(function(p){ return new THREE.Vector3(p[0], 0, p[1]); });

  /* the lamp over the table and a soft fill, with a real shadow map */
  var amb = new THREE.HemisphereLight(0x9fc4ff, 0x0c1f12, 0.26);
  scene.add(amb);
  try {
    var pmrem = new THREE.PMREMGenerator(ren);
    var envS = new THREE.Scene();
    envS.background = new THREE.Color(0x111a15);
    var glow = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 12), new THREE.MeshBasicMaterial({ color: 0xfff4d8 }));
    glow.position.set(0, 2.4, 0.2); envS.add(glow);
    var glow2 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 10), new THREE.MeshBasicMaterial({ color: 0x9fc4ff }));
    glow2.position.set(-2, 1.2, -1.4); envS.add(glow2);
    var envRT = pmrem.fromScene(envS, 0.05);
    scene.environment = envRT.texture;
    pmrem.dispose();
  } catch(e){}
  var lamp = new THREE.SpotLight(0xfff4d6, 88, 6.5, Math.PI/4.6, 0.55, 2.0);
  lamp.position.set(0, 1.62, 0.10);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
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
    map: texFor('cue'), color: 0xffffff, roughness: 0.09, metalness: 0.10, envMapIntensity: 1.2
  }));
  cue.position.set(-W*0.30, R + 0.011, 0);
  cue.rotation.x = -Math.PI/2;
  cue.castShadow = true; cue.receiveShadow = true;
  scene.add(cue);
  S.balls = [{ m:cue, id:0, cue:true, vx:0, vz:0, px:cue.position.x, pz:0 }];
  contactShadow(S.balls[0]);

  var shGeo1 = new THREE.CircleGeometry(R*1.05, 20);
  var shGeo2 = new THREE.CircleGeometry(R*1.95, 24);
  var shMat1 = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.34, depthWrite: false });
  var shMat2 = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.16, depthWrite: false });
  function contactShadow(b){
    var g = new THREE.Group();
    var a = new THREE.Mesh(shGeo1, shMat1); a.rotation.x = -Math.PI/2; a.position.y = 0.0109;
    var c2 = new THREE.Mesh(shGeo2, shMat2); c2.rotation.x = -Math.PI/2; c2.position.y = 0.0108;
    g.add(a); g.add(c2);
    g.position.set(b.px, 0, b.pz);
    scene.add(g); b.sh = g;
  }
  var spacing = R*2 + 0.0025, idx = 0;
  for (var col=0; col<5; col++){
    for (var row=0; row<=col; row++){
      var id = order[idx++];
      var name = 'b' + (id < 10 ? '0' + id : id);
      var mat = new THREE.MeshStandardMaterial({
        map: texFor(name), color: new THREE.Color(ballColour(id)),
        roughness: 0.08, metalness: 0.12, envMapIntensity: 1.3
      });
      var b = new THREE.Mesh(geo, mat);
      b.position.set(W*0.30 + col*spacing*0.866, R + 0.011, (row - col/2)*spacing);
      b.rotation.x = -Math.PI/2;
      b.castShadow = true; b.receiveShadow = true;
      scene.add(b);
      var bb = { m:b, id:id, vx:0, vz:0, px:b.position.x, pz:b.position.z };
      S.balls.push(bb); contactShadow(bb);
    }
  }

  S.start = S.balls.map(function(b){ return { x: b.px, z: b.pz }; });
  S.look = new THREE.Vector3(0, 0, 0.12);
  /* the cue: a long tapered stick that comes in from outside the frame */
  var cueGroup = new THREE.Group();
  var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0165, 1.15, 18),
    new THREE.MeshStandardMaterial({ color: 0xC79A56, roughness: 0.42, metalness: 0.05 }));
  shaft.rotation.z = Math.PI/2;
  shaft.position.x = -0.60;
  cueGroup.add(shaft);
  var butt = new THREE.Mesh(new THREE.CylinderGeometry(0.0155, 0.0175, 0.42, 16),
    new THREE.MeshStandardMaterial({ color: 0x2a1a10, roughness: 0.5, metalness: 0.1 }));
  butt.rotation.z = Math.PI/2; butt.position.x = -1.36;
  cueGroup.add(butt);
  var tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0098, 0.0098, 0.03, 14),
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
  S.balls.forEach(function(b){ b.m.position.x = b.px; b.m.position.z = b.pz; if (b.sh){ b.sh.position.x = b.px; b.sh.position.z = b.pz; b.sh.visible = !b.gone; } });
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
      var cut = DECEL * DECEL_M * dt * 60 * 60;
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
        if (va - vb > 0.05){
          snd('ball');
          var imp = (va - vb) * (1 + REST) / 2;
          a.vx -= imp*nx; a.vz -= imp*nz;
          b2.vx += imp*nx; b2.vz += imp*nz;
          /* only a real hit keeps the shot alive: balls that merely touch in the rack
             were counted as moving, so the table never came to rest and the turn never
             came back */
          moving = true;
        }
      }
    }
  }
  S.pockets.forEach(function(p){
    S.balls.forEach(function(b){
      if (b.gone) return;
      if (Math.hypot(b.px - p.x, b.pz - p.z) < R*1.25){
        b.gone = true; b.vx = 0; b.vz = 0; b.m.visible = false; snd('pocket');
        try { S.potted.push(b.id); } catch(e){}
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
  var cx2 = W/2 + 0.55, cz2 = H/2 + 0.55;
  var dx = cx2 - c.px, dz = cz2 - c.pz, dl = Math.hypot(dx, dz) || 1;
  dx /= dl; dz /= dl;
  var gap = R + 0.012 + S.pw * 0.26;
  S.cue.position.set(c.px + dx*gap, R + 0.040, c.pz + dz*gap);
  S.cue.rotation.y = Math.atan2(dz, -dx);
  S.cue.rotation.z = 0.02;
  S.cue.visible = true;
}
function loop(){
  if (!S.on) return;
  requestAnimationFrame(loop);
  var now = performance.now(), dt = Math.min(0.033, (now - (S.t || now))/1000);
  S.t = now;
  if (S.run){
    /* a shot that keeps rolling forever would hold the turn: after nine seconds the
       cloth bites harder so the table always comes to rest */
    S.shotT = (S.shotT || 0) + dt;
    if (S.shotT > 9) S.balls.forEach(function(b){ b.vx *= 0.93; b.vz *= 0.93; });
    if (!step(dt)){ S.run = false; S.shotT = 0; if (S.onEndShot) setTimeout(S.onEndShot, 260); }
    camFollow();
  }
  if (S.chips) S.balls.forEach(function(b){ var ch = S.chips[b.id]; if (ch) ch.style.opacity = (b.gone ? '.18' : '1'); });
  S.ren.render(S.scene, S.cam);
}
/* while aiming, the camera drops in behind the cue ball on the shot line, like the
   reference clip; it pulls back and follows once the ball is moving */
function aimCam(){
  var c = S.balls[0];
  if (!c || c.gone) return;
  var ux = Math.cos(S.aim), uz = Math.sin(S.aim);
  var px = c.px - ux*1.05, pz = c.pz - uz*1.05;
  px = Math.max(-W/2 - 0.55, Math.min(W/2 + 0.55, px));
  pz = Math.max(-H/2 - 0.85, Math.min(H/2 + 0.85, pz));
  var py = 0.66;
  S.cam.position.x += (px - S.cam.position.x) * 0.09;
  S.cam.position.y += (py - S.cam.position.y) * 0.09;
  S.cam.position.z += (pz - S.cam.position.z) * 0.09;
  S.look.x += (c.px + ux*0.95 - S.look.x) * 0.09;
  S.look.y += (0.01 - S.look.y) * 0.09;
  S.look.z += (c.pz + uz*0.95 - S.look.z) * 0.09;
  S.cam.lookAt(S.look);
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

function shoot(power){
  if (S.run) return;
  snd('cue');
  var c = S.balls[0];
  if (!c || c.gone) return;
  c.vx = Math.cos(S.aim) * power; c.vz = Math.sin(S.aim) * power;
  S.run = true; S.shotT = 0;
  clockReset();
  S.cue.visible = false; S.aimLine.visible = false; S.ghost.visible = false;
}
function resetRack(){
  if (!S.start) return;
  S.run = false;
  S.balls.forEach(function(b, i){
    b.px = S.start[i].x; b.pz = S.start[i].z;
    b.vx = 0; b.vz = 0; b.gone = false;
    b.m.visible = true; b.m.position.y = R + 0.011;
  });
  S.potted = []; S.turn = 0; if (S.paintTurn) S.paintTurn();
  place(); aimUpdate();
}
function mount(host, ctx){
  MODE = (ctx && ctx.mode) || 'normal';
  DECEL_M = MODE === 'fast' ? 0.62 : (MODE === 'slow' ? 1.7 : 1);
  SHOT_SECS = MODE === 'timed' ? 15 : 0;
  var root = el('div','b3-root');
  root.style.cssText = 'position:absolute;inset:0;background:#070b09;overflow:hidden';
  var canvasHost = el('div','b3-canvas');
  canvasHost.style.cssText = 'position:absolute;inset:0 0 0 0';
  root.appendChild(canvasHost);

  /* ---- the bar across the top: two players, their ball rows, the turn dots, two gold buttons ---- */
  var GOLD = 'linear-gradient(180deg,#FFE7A8,#E7B54E 55%,#B8862E)';
  var bar = el('div','b3-bar');
  bar.style.cssText = 'position:absolute;top:0;left:0;right:0;height:50px;display:flex;align-items:center;gap:10px;padding:0 10px;direction:rtl;background:linear-gradient(180deg,rgba(4,8,6,.92),rgba(4,8,6,.35) 70%,rgba(4,8,6,0));z-index:6';
  function goldBtn(txt, title, fn){
    var b = el('button', null, txt);
    b.title = title;
    b.style.cssText = 'width:38px;height:38px;flex:0 0 38px;border-radius:11px;border:1px solid #8a6a24;background:' + GOLD + ';color:#3a2405;font:900 17px Tajawal,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.65)';
    b.addEventListener('click', fn);
    return b;
  }
  function playerBox(name, ids, av){
    var box = el('div','b3-pl');
    box.style.cssText = 'display:flex;align-items:center;gap:7px;min-width:0';
    var a = el('div', null, av);
    a.style.cssText = 'width:30px;height:30px;flex:0 0 30px;border-radius:50%;background:linear-gradient(160deg,#3b2a12,#12100b);border:2px solid #E7B54E;color:#FFE9A8;font:900 13px Tajawal,sans-serif;display:flex;align-items:center;justify-content:center';
    var col = el('div');
    col.style.cssText = 'display:flex;flex-direction:column;gap:3px;min-width:0';
    var nmn = el('div', null, name);
    nmn.style.cssText = 'font:800 11px Tajawal,sans-serif;color:#F3E3BE;white-space:nowrap';
    var row = el('div');
    row.style.cssText = 'display:flex;gap:2px';
    var chipMap = {};
    ids.forEach(function(id){
      var c = el('span');
      var cc = ballColour(id);
      c.style.cssText = 'width:9px;height:9px;border-radius:50%;border:1px solid rgba(0,0,0,.45);background:' +
        (id > 8 ? 'linear-gradient(180deg,#fff 0 28%,' + cc + ' 28% 72%,#fff 72%)' : cc);
      row.appendChild(c); chipMap[id] = c;
    });
    col.appendChild(nmn); col.appendChild(row);
    box.appendChild(a); box.appendChild(col);
    return { box: box, chips: chipMap };
  }
  var p1 = playerBox('أنت', [1,2,3,4,5,6,7], 'أ');
  var p2 = playerBox('الخصم', [9,10,11,12,13,14,15], 'خ');
  S.chips = Object.assign({}, p1.chips, p2.chips);
  var dots = el('div');
  dots.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;gap:6px';
  S.dots = [];
  for (var di = 0; di < 5; di++){
    var d = el('i');
    d.style.cssText = 'width:7px;height:7px;border-radius:50%;background:' + (di === 0 ? '#FFE7A8' : 'rgba(255,231,168,.22)') + ';box-shadow:' + (di === 0 ? '0 0 8px #E7B54E' : 'none');
    dots.appendChild(d); S.dots.push(d);
  }
  bar.appendChild(goldBtn('☰', 'خروج', function(){
    S.on = false;
    try { var eb = document.getElementById('cafe-exit-btn'); if (eb) eb.style.display = ''; } catch(e){}
    if (ctx && ctx.onExit) ctx.onExit();
  }));
  bar.appendChild(p1.box);
  bar.appendChild(dots);
  bar.appendChild(p2.box);
  bar.appendChild(goldBtn('⟲', 'لعبة جديدة', function(){ resetRack(); }));
  root.appendChild(bar);
  /* the clock chip: only the timed style has one, and it counts down the shot */
  if (SHOT_SECS){
    var chip = el('div','b3-clock');
    chip.style.cssText = 'position:absolute;top:56px;left:50%;transform:translateX(-50%);z-index:7;font:900 15px Tajawal,sans-serif;color:#FFE9A8;background:rgba(4,8,6,.78);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:5px 16px;box-shadow:0 6px 18px rgba(0,0,0,.55);direction:ltr';
    root.appendChild(chip);
    var left = SHOT_SECS, tick = null;
    function paintClock(){
      chip.textContent = left + ' ث';
      chip.style.color = left <= 5 ? '#FF8A7A' : '#FFE9A8';
      chip.style.borderColor = left <= 5 ? 'rgba(255,138,122,.7)' : 'rgba(243,197,106,.45)';
    }
    function stopClock(){ if (tick){ clearInterval(tick); tick = null; } }
    clockReset = function(){
      stopClock(); left = SHOT_SECS; paintClock();
      tick = setInterval(function(){
        if (!S.on) { stopClock(); return; }
        left--; paintClock();
        if (left <= 0){
          stopClock();
          /* out of time: the cue ball goes back to the head spot and the clock restarts */
          var c = S.balls[0];
          if (c){ c.px = -W*0.30; c.pz = 0; c.vx = 0; c.vz = 0; c.gone = false; c.m.visible = true; place(); aimUpdate(); }
          try { if (window.CafeAudio) CafeAudio.sfx('invalid'); } catch(e){}
          chip.textContent = 'خلص الوقت';
          setTimeout(function(){ clockReset(); }, 900);
        }
      }, 1000);
    };
    paintClock(); clockReset();
  }
  /* the shell adds its own exit pill after the game mounts: take it out once it is there,
     the gold button on this bar is the way out */
  function hideShellExit(){
    try { var _eb = document.getElementById('cafe-exit-btn'); if (_eb) _eb.style.display = 'none'; } catch(e){}
  }
  setTimeout(hideShellExit, 60); setTimeout(hideShellExit, 400); setTimeout(hideShellExit, 1200);

  /* ---- the power bar down the side: pull it, let go, the ball goes ---- */
  var pwWrap = el('div','b3-pw');
  pwWrap.style.cssText = 'position:absolute;right:10px;top:50%;transform:translateY(-50%);width:24px;height:44%;border-radius:13px;background:rgba(3,7,5,.62);border:1px solid rgba(243,197,106,.45);box-shadow:inset 0 0 10px rgba(0,0,0,.8);z-index:6;touch-action:none;overflow:hidden';
  var pwFill = el('div');
  pwFill.style.cssText = 'position:absolute;left:2px;right:2px;bottom:2px;height:0%;border-radius:11px;background:linear-gradient(180deg,#FFF0BE,#F0BE55 45%,#C0392B);transition:height .06s linear';
  pwWrap.appendChild(pwFill);
  var pwTxt = el('div','القوة');
  pwTxt.style.cssText = 'position:absolute;right:30px;top:50%;transform:translateY(-50%);font:800 10px Tajawal,sans-serif;color:#F3E3BE;text-shadow:0 1px 3px #000;z-index:6;pointer-events:none';
  root.appendChild(pwWrap); root.appendChild(pwTxt);
  function setPw(v){ S.pw = Math.max(0, Math.min(1, v)); pwFill.style.height = (S.pw * 96) + '%'; }
  var pwDrag = false;
  function pwAt(e){
    var r = pwWrap.getBoundingClientRect();
    setPw(1 - (e.clientY - r.top) / r.height);
  }
  pwWrap.addEventListener('pointerdown', function(e){ if (S.run || S.turn !== 0) return; pwDrag = true; pwAt(e); e.preventDefault(); });
  pwWrap.addEventListener('pointermove', function(e){ if (!pwDrag) return; pwAt(e); aimUpdate(); e.preventDefault(); });
  pwWrap.addEventListener('pointerup', function(e){
    if (!pwDrag) return; pwDrag = false;
    if (S.pw > 0.04){ shoot(2.2 + S.pw * 4.8); setPw(0); }
    e.preventDefault();
  });


  /* ---- the opponent: a plain shooter, not a genius. it picks a ball of its own
     colour, aims it at a pocket that is not blocked, and hits it with a power that
     matches the distance. miss it and the turn comes back to you ---- */
  S.turn = 0; S.potted = [];
  var turnChip = null;
  if (!SHOT_SECS){
    turnChip = el('div','b3-turn');
    turnChip.style.cssText = 'position:absolute;top:56px;left:50%;transform:translateX(-50%);z-index:7;font:900 13px Tajawal,sans-serif;color:#FFE9A8;background:rgba(4,8,6,.72);border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:4px 14px';
    root.appendChild(turnChip);
  }
  function say(t){ if (turnChip) turnChip.textContent = t; }
  function paintTurn(){
    if (turnChip && turnChip.textContent === '') say(S.turn === 0 ? 'دورك' : 'دور الخصم');
    if (turnChip) turnChip.textContent = S.turn === 0 ? 'دورك' : 'دور الخصم';
    if (S.dots) S.dots.forEach(function(d, i){
      var on = S.turn === 0 ? (i === 0) : (i === S.dots.length - 1);
      d.style.background = on ? '#FFE7A8' : 'rgba(255,231,168,.22)';
      d.style.boxShadow = on ? '0 0 8px #E7B54E' : 'none';
    });
    pwWrap.style.opacity = S.turn === 0 ? '1' : '.3';
    pwTxt.style.opacity = S.turn === 0 ? '1' : '.3';
  }
  S.paintTurn = paintTurn;
  function ownLeft(t){
    var want = t === 0 ? 0 : 1;
    return S.balls.filter(function(b){ return !b.cue && !b.gone && (b.id < 8 ? 0 : 1) === want; }).length;
  }
  function setTurn(t){ S.turn = t; paintTurn(); if (t === 1) setTimeout(cpuTurn, 900); }
  function endShot(){
    if (!S.on) return;
    var potted = S.potted.slice(0); S.potted = [];
    var shooter = S.turn, scratch = potted.indexOf(0) >= 0;
    var mine = potted.filter(function(id){ return id && id !== 8 && (id < 8 ? 0 : 1) === shooter; }).length;
    if (potted.indexOf(8) >= 0){
      say(ownLeft(shooter) === 0 && !scratch ? 'كسبت · الثمانية في الجيب' : 'الثمانية بدري · الدور عليك');
      setTimeout(function(){ if (S.on) resetRack(); }, 1500);
      return;
    }
    if (scratch || !mine) setTurn(shooter === 0 ? 1 : 0);
    else paintTurn();
  }
  S.onEndShot = endShot;
  function cpuTurn(){
    if (!S.on || S.turn !== 1 || S.run) return;
    var cue = S.balls[0];
    if (!cue || cue.gone){ setTimeout(cpuTurn, 700); return; }
    var targets = S.balls.filter(function(b){ return !b.cue && !b.gone && (b.id < 8 ? 0 : 1) === 1; });
    if (!targets.length) targets = S.balls.filter(function(b){ return b.id === 8 && !b.gone; });
    var best = null;
    targets.forEach(function(t){
      S.pockets.forEach(function(p){
        var dxp = p.x - t.px, dzp = p.z - t.pz, dp = Math.hypot(dxp, dzp) || 1;
        var ux = dxp/dp, uz = dzp/dp;
        var gx = t.px - ux*R*2, gz = t.pz - uz*R*2;
        var dcx = gx - cue.px, dcz = gz - cue.pz, dc = Math.hypot(dcx, dcz) || 1;
        if (dc < R*1.4) return;
        var cut = (dcx/dc)*ux + (dcz/dc)*uz;
        if (cut < 0.4) return;
        var blocked = S.balls.some(function(o){
          if (o === cue || o === t || o.gone) return false;
          var ox = o.px - cue.px, oz = o.pz - cue.pz;
          var proj = ox*(dcx/dc) + oz*(dcz/dc);
          if (proj <= 0 || proj >= dc) return false;
          return Math.abs(ox*(-dcz/dc) + oz*(dcx/dc)) < R*1.9;
        });
        if (blocked) return;
        var score = cut*2 - dp*0.5 - dc*0.2;
        if (!best || score > best.score) best = { score:score, aim:Math.atan2(dcz, dcx), dist:dc + dp };
      });
    });
    if (!best){
      say('الخصم مالوش ضربة');
      setTimeout(function(){ if (S.on && S.turn === 1) setTurn(0); }, 800);
      return;
    }
    S.aim = best.aim; aimUpdate();
    var pw = Math.max(0.16, Math.min(0.45, 0.14 + best.dist*0.07));
    setPw(pw);
    setTimeout(function(){
      if (!S.on || S.turn !== 1 || S.run) return;
      shoot(2.2 + pw*4.8); setPw(0);
    }, 650);
  }
  paintTurn();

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
      if (S.run || S.turn !== 0) return;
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
      shoot(2.2);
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
    /* no WebGL on this device: give the player the 2D table instead of the lobby */
    setTimeout(function(){ try { if (window.CafeGames && CafeGames.openGameById) CafeGames.openGameById('billiards'); } catch(e){} }, 200);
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
