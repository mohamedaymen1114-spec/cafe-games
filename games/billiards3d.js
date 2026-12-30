/* بلياردو 3D: ترابيزة حقيقية بمحرك WebGL (three.js محلي)، كور بخامات، لمبة وظلال،
   كاميرا بتتحرك، عصاية بتيجي من بره الكادر، وخط تصويب أبيض رفيع.
   الفيزياء هي نفس أرقام النسخة 2D (احتكاك الجوخ، ارتداد الحواف، تصادم متساوي الكتلة). */
(function(){
'use strict';
var POOL_SND = {};
function snd(n, lvl){
  try {
    if (n === 'ball' || n === 'pocket' || n === 'cue' || n === 'cushion'){
      var a = POOL_SND[n];
      if (!a){
        a = new Audio('assets/audio/pool/' + n + '.wav');
        a.preload = 'auto';
        POOL_SND[n] = a;
      }
      var c = a.cloneNode();
      c.volume = (n === 'ball' ? Math.min(0.78, 0.30 + (lvl || 0) * 0.062) : (n === 'cue' ? 0.52 : 0.62));
      var pr = c.play();
      if (pr && pr.catch) pr.catch(function(){});
      return;
    }
  } catch(e){}
  try { if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){}
}
var W = 2.54, H = 1.27, R = 0.0285, CUSH = 0.05;
var ROLL = 0.994, DECEL = 0.008, REST = 0.95, CUSHION = 0.93;
/* the play styles: a fast table runs longer, a slow one checks up sooner, and the
   clock style puts a shot clock on the player */
var MODE = 'normal', DECEL_M = 1, SHOT_SECS = 0;
/* no ball may travel faster than this: a hard shot used to tunnel through a rail */
var MAXV = 9.0, POT_R = 0.057, MOUTH_R = 0.082;
var clockReset = function(){};
/* the table is a photograph now. the picture carries the light, the wood, the cloth
   and the pockets; the balls are drawn over it through a homography built from the
   cloth's four corners, so the table itself is never drawn in code */
var PHOTO = {
  on: false,
  src: 'assets/pool/table1.jpg',
  /* cloth corners in image fractions, in table space: (u=0,v=0) is the near-left
     corner by the player, u runs down the table toward the far rail, v across it.
     the picture is seen from the head end, so the long axis is the screen's vertical */
  c: [[0.100,0.783],[0.297,0.231],[0.702,0.231],[0.898,0.783]]
};
var PH = { cv:null, ctx:null, img:null, M:null, box:null, w:0, h:0, dpr:1 };
var S = { on:false, scene:null, cam:null, ren:null, balls:[], run:false, aim:0, pw:0, t:0,
          turn:0, potted:[], onEndShot:null, paintTurn:null };

/* merge static parts into one geometry: every part keeps its own material group, so the
   table looks exactly the same and costs a handful of draw calls instead of dozens */
function mergeParts(parts){
  var pos = [], nor = [], uv = [], groups = [], off = 0, I = new THREE.Matrix4();
  parts.forEach(function(p){
    var g = p.geo.index ? p.geo.toNonIndexed() : p.geo.clone();
    g.applyMatrix4(p.m || I);
    var P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    for (var i = 0; i < P.count; i++){
      pos.push(P.getX(i), P.getY(i), P.getZ(i));
      if (N) nor.push(N.getX(i), N.getY(i), N.getZ(i)); else nor.push(0, 1, 0);
      if (U) uv.push(U.getX(i), U.getY(i)); else uv.push(0, 0);
    }
    var gs = (g.groups && g.groups.length) ? g.groups : [{ start: 0, count: P.count, materialIndex: 0 }];
    gs.forEach(function(gr){ groups.push({ start: gr.start + off, count: gr.count, materialIndex: gr.materialIndex }); });
    off += P.count;
    g.dispose();
  });
  var out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  groups.forEach(function(gr){ out.addGroup(gr.start, gr.count, gr.materialIndex); });
  return out;
}
function partOf(geo, x, y, z, ry){
  var o = new THREE.Object3D();
  o.position.set(x, y, z);
  if (ry) o.rotation.y = ry;
  o.updateMatrix();
  return { geo: geo, m: o.matrix };
}

function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }

function texFor(name){
  var t = new THREE.TextureLoader().load('assets/pool3d/' + name + '.webp');
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
var COL = { 1:'#EFB700',2:'#12459E',3:'#B81C12',4:'#481B70',5:'#DC6004',6:'#12703C',7:'#6B1418',8:'#080808' };
function ballColour(id){ return COL[id > 8 ? id - 8 : id] || '#dddddd'; }

function build(){
  var scene = new THREE.Scene();
  var bgC = document.createElement('canvas'); bgC.width = 512; bgC.height = 256;
  var bgx = bgC.getContext('2d');
  /* the cafe behind the table: warm walls, hanging lamps, coloured bokeh. it used to
     be a dark green haze and the whole screen read as black */
  var bgg = bgx.createLinearGradient(0, 0, 0, 256);
  bgg.addColorStop(0, '#8a5624'); bgg.addColorStop(0.42, '#c1832f');
  bgg.addColorStop(0.74, '#6a421f'); bgg.addColorStop(1, '#331f11');
  bgx.fillStyle = bgg; bgx.fillRect(0, 0, 512, 256);
  [[70,58,30,'255,222,150'],[150,38,17,'255,248,222'],[252,70,32,'255,186,96'],
   [344,42,19,'255,244,206'],[446,64,26,'255,204,128'],[104,122,15,'160,246,226'],
   [302,132,13,'255,158,196'],[418,126,17,'176,232,255']].forEach(function(b){
    var g = bgx.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
    g.addColorStop(0, 'rgba(' + b[3] + ',.95)');
    g.addColorStop(0.45, 'rgba(' + b[3] + ',.38)');
    g.addColorStop(1, 'rgba(' + b[3] + ',0)');
    bgx.fillStyle = g; bgx.beginPath(); bgx.arc(b[0], b[1], b[2], 0, 7); bgx.fill();
  });
  var halo = bgx.createRadialGradient(256, 150, 24, 256, 150, 310);
  halo.addColorStop(0, 'rgba(255,214,150,.60)'); halo.addColorStop(1, 'rgba(255,176,88,0)');
  bgx.fillStyle = halo; bgx.fillRect(0, 0, 512, 256);
  var bgTex = new THREE.CanvasTexture(bgC);
  bgTex.colorSpace = THREE.SRGBColorSpace;
  /* the room behind the table: a designed dark backdrop, not a photograph. a warm pool
     of light sits behind the table, fine pinstripes give it a surface, and a heavy
     vignette keeps the corners black so the table is the only bright thing on screen */
  scene.background = new THREE.Color(0x14533A);
  (function(){
    var bC = document.createElement('canvas'); bC.width = 1024; bC.height = 512;
    var b = bC.getContext('2d');
    var vg = b.createLinearGradient(0, 0, 0, 512);
    vg.addColorStop(0, '#3d2711'); vg.addColorStop(0.45, '#2a1a0c'); vg.addColorStop(1, '#150d06');
    b.fillStyle = vg; b.fillRect(0, 0, 1024, 512);
    /* a warm back wall, out of focus */
    var wall = b.createRadialGradient(512, 200, 40, 512, 210, 620);
    wall.addColorStop(0, 'rgba(196,140,70,.55)'); wall.addColorStop(0.55, 'rgba(120,78,34,.30)');
    wall.addColorStop(1, 'rgba(40,22,8,0)');
    b.fillStyle = wall; b.fillRect(0, 0, 1024, 512);
    /* three hanging lamps: a cord, a cone of light and a hot centre */
    [[300, 44],[560, 34],[790, 40]].forEach(function(l){
      b.strokeStyle = 'rgba(28,18,10,.9)'; b.lineWidth = 3;
      b.beginPath(); b.moveTo(l[0], 0); b.lineTo(l[0], l[1]); b.stroke();
      b.fillStyle = '#20140a';
      b.beginPath(); b.moveTo(l[0] - 34, l[1] + 26); b.lineTo(l[0] + 34, l[1] + 26);
      b.lineTo(l[0] + 16, l[1]); b.lineTo(l[0] - 16, l[1]); b.closePath(); b.fill();
      var cone = b.createLinearGradient(l[0], l[1] + 20, l[0], l[1] + 250);
      cone.addColorStop(0, 'rgba(255,206,140,.30)'); cone.addColorStop(1, 'rgba(255,180,90,0)');
      b.fillStyle = cone;
      b.beginPath(); b.moveTo(l[0] - 22, l[1] + 24); b.lineTo(l[0] + 22, l[1] + 24);
      b.lineTo(l[0] + 130, l[1] + 260); b.lineTo(l[0] - 130, l[1] + 260); b.closePath(); b.fill();
      var hot = b.createRadialGradient(l[0], l[1] + 30, 2, l[0], l[1] + 30, 46);
      hot.addColorStop(0, 'rgba(255,246,220,1)'); hot.addColorStop(0.35, 'rgba(255,206,140,.55)');
      hot.addColorStop(1, 'rgba(255,170,80,0)');
      b.fillStyle = hot; b.beginPath(); b.arc(l[0], l[1] + 30, 46, 0, 7); b.fill();
    });
    /* the far room: tables, chairs and a couple of people, all as dark shapes */
    [[110, 330],[880, 336],[400, 318]].forEach(function(t, i){
      b.fillStyle = 'rgba(12,8,4,.92)';
      b.beginPath(); b.ellipse(t[0], t[1], 96, 26, 0, 0, 7); b.fill();
      b.fillRect(t[0] - 8, t[1], 16, 120);
      b.fillStyle = 'rgba(255,186,96,.55)';
      b.beginPath(); b.arc(t[0] + 30, t[1] - 16, 5, 0, 7); b.fill();
      b.fillStyle = 'rgba(10,7,3,.95)';
      b.beginPath(); b.ellipse(t[0] - 120, t[1] + 40, 26, 46, 0, 0, 7); b.fill();
      b.beginPath(); b.ellipse(t[0] + 132, t[1] + 34, 24, 42, 0, 0, 7); b.fill();
    });
    /* two people standing at the bar, far left */
    [[196, 250],[236, 262]].forEach(function(p){
      b.fillStyle = 'rgba(9,6,3,.95)';
      b.beginPath(); b.arc(p[0], p[1] - 44, 13, 0, 7); b.fill();
      b.beginPath(); b.ellipse(p[0], p[1] + 14, 19, 52, 0, 0, 7); b.fill();
    });
    /* bokeh: the room's lamps seen wide open */
    [[70,150,26,'255,206,140'],[420,120,18,'255,180,110'],[660,160,30,'255,222,170'],
     [930,140,22,'255,196,130'],[540,250,14,'255,170,90'],[250,196,12,'255,230,190']].forEach(function(k){
      var g2 = b.createRadialGradient(k[0], k[1], 1, k[0], k[1], k[2]);
      g2.addColorStop(0, 'rgba(' + k[3] + ',.55)'); g2.addColorStop(0.6, 'rgba(' + k[3] + ',.16)');
      g2.addColorStop(1, 'rgba(' + k[3] + ',0)');
      b.fillStyle = g2; b.beginPath(); b.arc(k[0], k[1], k[2], 0, 7); b.fill();
    });
    /* a heavy vignette keeps the table the brightest thing on screen */
    var vg2 = b.createRadialGradient(512, 300, 170, 512, 300, 640);
    vg2.addColorStop(0, 'rgba(0,0,0,0)'); vg2.addColorStop(0.55, 'rgba(0,0,0,.42)');
    vg2.addColorStop(1, 'rgba(0,0,0,.92)');
    b.fillStyle = vg2; b.fillRect(0, 0, 1024, 512);
    var bT = new THREE.CanvasTexture(bC);
    bT.colorSpace = THREE.SRGBColorSpace;
    scene.background = bT;
    /* a real cafe photograph behind the table: blurred, darkened and vignetted so it
       stays a backdrop and never competes with the table. this replaces the painted
       silhouettes, which read as ghosts rather than people */
    (function(){
      var im = new Image();
      im.onload = function(){
        try {
          var c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 512;
          var x2 = c2.getContext('2d');
          x2.filter = 'blur(8px) brightness(0.22) saturate(1.10)';
          var k = Math.max(1024/im.width, 512/im.height);
          x2.drawImage(im, (1024 - im.width*k)/2, (512 - im.height*k)/2, im.width*k, im.height*k);
          x2.filter = 'none';
          var vg = x2.createRadialGradient(512, 300, 140, 512, 300, 620);
          vg.addColorStop(0, 'rgba(0,0,0,.06)'); vg.addColorStop(0.5, 'rgba(0,0,0,.42)');
          vg.addColorStop(1, 'rgba(0,0,0,.88)');
          x2.fillStyle = vg; x2.fillRect(0, 0, 1024, 512);
          var t2 = new THREE.CanvasTexture(c2); t2.colorSpace = THREE.SRGBColorSpace;
          scene.background = t2;
        } catch(e){}
      };
      im.src = 'assets/pool/cafe-bg.jpg';
    })();
  })();
  /* no fog: it dimmed the cafe and made the frame look black */

  var cam = new THREE.PerspectiveCamera(42, 16/9, 0.05, 40);
  /* far enough back that the near cushion and its rail are inside the frame */
  cam.position.set(-1.12, 0.72, 0.0);
  cam.lookAt(0.02, 0, 0.0);

  /* a weak GPU is decided before the context is made, because antialias can never be
     switched on a live WebGL context: a Mali-G52 with 2 cores is the phone this is for */
  var gpuStr = '';
  try {
    var gpc = document.createElement('canvas');
    var ggl = gpc.getContext('webgl') || gpc.getContext('experimental-webgl');
    if (ggl){
      var gex = ggl.getExtension('WEBGL_debug_renderer_info');
      gpuStr = String(gex ? ggl.getParameter(gex.UNMASKED_RENDERER_WEBGL) : ggl.getParameter(ggl.RENDERER)) || '';
      var glose = ggl.getExtension('WEBGL_lose_context'); if (glose) glose.loseContext();
    }
  } catch(e){}
  /* only the devices that really cannot draw this: a Mali-G52 with 8 draw calls for the
     whole table is fine, and it must never be pushed onto the light build by name */
  var WEAK_GPU = /mali-4|mali-t[0-9]|videocore|swiftshader|software|llvmpipe/i;
  var weakGpu = WEAK_GPU.test(gpuStr);
  try { console.log('[billiards3d] gpu=' + gpuStr + (weakGpu ? ' (weak)' : '')); } catch(e){}
  var ren = new THREE.WebGLRenderer({ antialias: !weakGpu, alpha:false, powerPreference: 'high-performance' });
  S.weakGpu = weakGpu;
  /* draw at the screen's own pixel ratio: pixelRatio 1 on a 2x phone meant a buffer of
     a quarter of the pixels, upscaled, and everything read soft and washed out */
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  ren.setPixelRatio(DPR);
  S.dpr = DPR;
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  ren.outputColorSpace = THREE.SRGBColorSpace;
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 1.00;

  /* the cloth: a dark green plane with a woven normal map made in a canvas */
  var feltCanvas = document.createElement('canvas'); feltCanvas.width = feltCanvas.height = 256;
  var fc = feltCanvas.getContext('2d');
  fc.fillStyle = '#1f9d55'; fc.fillRect(0,0,256,256);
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
  feltTex.repeat.set(2.6, 1.5);
  feltTex.colorSpace = THREE.SRGBColorSpace;

  var clothTex = new THREE.TextureLoader().load('assets/pool/cloth.jpg');
  clothTex.colorSpace = THREE.SRGBColorSpace;
  try { clothTex.anisotropy = 4; } catch(e){}
  var felt = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.02, H),
    new THREE.MeshPhysicalMaterial({
      map: clothTex, color: 0x0f7038, roughness: 0.74, metalness: 0.0,
      sheen: 0.22, sheenColor: new THREE.Color(0x2f9e63), sheenRoughness: 0.62,
      envMapIntensity: 0.14
    })
  );
  felt.position.y = 0; felt.receiveShadow = true;
  scene.add(felt);
  /* the cloth falls off to a darker green at the rails: a soft vignette painted over the
     bed, so the middle of the table reads bright and the edges sit back */
  (function(){
    var vc = document.createElement('canvas'); vc.width = vc.height = 256;
    var vx = vc.getContext('2d');
    var rg = vx.createRadialGradient(128, 128, 40, 128, 128, 186);
    rg.addColorStop(0, 'rgba(0,0,0,0)'); rg.addColorStop(0.55, 'rgba(3,26,15,.16)');
    rg.addColorStop(1, 'rgba(3,26,15,.52)');
    vx.fillStyle = rg; vx.fillRect(0, 0, 256, 256);
    var vt = new THREE.CanvasTexture(vc);
    var vm = new THREE.Mesh(new THREE.PlaneGeometry(W, H),
      new THREE.MeshBasicMaterial({ map: vt, transparent: true, depthWrite: false }));
    vm.rotation.x = -Math.PI/2; vm.position.set(0, 0.0118, 0);
    scene.add(vm);
  })();

  /* the wooden frame: four rails, thick and bevelled, standing above the cloth */
  var woodC = document.createElement('canvas'); woodC.width = 256; woodC.height = 256;
  var wx2 = woodC.getContext('2d');
  var wg = wx2.createLinearGradient(0, 0, 0, 256);
  wg.addColorStop(0, '#b0732f'); wg.addColorStop(0.5, '#8a4d18'); wg.addColorStop(1, '#63320d');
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
  var woodPhoto = new THREE.TextureLoader().load('assets/pool/wood.jpg');
  woodPhoto.colorSpace = THREE.SRGBColorSpace;
  woodPhoto.wrapS = woodPhoto.wrapT = THREE.RepeatWrapping;
  woodPhoto.repeat.set(1.6, 1);
  /* lacquer, but a soft one: at a grazing angle a mirror-clear coat blows the long rails
     out into a white streak, which reads as a glitch and not as shine */
  /* the rails are satin wood: a polished coat turns the key light into a white streak
     down the length of the rail, which is what kept reading as a glitch */
  /* plain satin wood: no clearcoat at all. any specular lobe on a long rail at this
     angle becomes a bright streak, and a rough diffuse surface is what real lacquered
     wood looks like under a lamp */
  var woodSide = new THREE.MeshStandardMaterial({ map: woodTex, color: 0xd2a97e, roughness: 0.58, metalness: 0.0, envMapIntensity: 0.0 });
  /* the top face of the rail is seen almost edge-on, so any gloss there blows out into a
     white band: it stays a matte lacquer while the side faces keep the shine */
  var woodTop  = new THREE.MeshStandardMaterial({ map: woodTopTex, color: 0xc79e75, roughness: 0.62, metalness: 0.0, envMapIntensity: 0.0 });
  var wood = woodSide;
  /* the grain has to read as lines along the rail, not as dots: the extrude's UVs are in
     world units, so the repeat is set to stretch one grain band down the whole length */
  woodTex.repeat.set(4.5, 0.55); woodTopTex.repeat.set(4.5, 0.55);
  var woodMats = [woodSide, woodSide, woodTop, woodSide, woodSide, woodSide];
  var rw = 0.13, rh = 0.075;
  /* every rail is a chamfered block: the 45 degree edge catches the lamp and the rail
     stops looking like a flat painted box */
  function railGeo(w, d){
    var sh = new THREE.Shape();
    var bev = 0.004;
    sh.moveTo(-w/2 + bev, -d/2);
    sh.lineTo(w/2 - bev, -d/2);
    sh.lineTo(w/2, -d/2 + bev);
    sh.lineTo(w/2, d/2 - bev);
    sh.lineTo(w/2 - bev, d/2);
    sh.lineTo(-w/2 + bev, d/2);
    sh.lineTo(-w/2, d/2 - bev);
    sh.lineTo(-w/2, -d/2 + bev);
    sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: rh - bev*2, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 1 });
  }
  var railParts = [];
  function rail(w, d, x, z){
    /* railGeo is extruded in the XY plane and laid flat by the mesh's x rotation */
    var o = new THREE.Object3D();
    o.position.set(x, -0.004, z);
    o.rotation.x = -Math.PI/2;
    o.updateMatrix();
    railParts.push({ geo: railGeo(w, d), m: o.matrix });
  }
  /* contact shadow: the rails throw a soft dark band onto the cloth */
  (function(){
    var sc = document.createElement('canvas'); sc.width = sc.height = 256;
    var sx = sc.getContext('2d');
    sx.clearRect(0,0,256,256);
    var band = 26;
    function edge(x0,y0,x1,y1){
      var g = sx.createLinearGradient(x0,y0,x1,y1);
      g.addColorStop(0,'rgba(0,0,0,.32)'); g.addColorStop(0.55,'rgba(0,0,0,.10)'); g.addColorStop(1,'rgba(0,0,0,0)');
      sx.fillStyle = g;
      if (x0===x1) sx.fillRect(0, Math.min(y0,y1), 256, band);
      else sx.fillRect(Math.min(x0,x1), 0, band, 256);
    }
    edge(0,0,0,band); edge(0,255,0,255-band); edge(0,0,band,0); edge(255,0,255-band,0);
    var st = new THREE.CanvasTexture(sc);
    var sh = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.10, H - 0.10),
      new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false, opacity: 0.75 }));
    sh.rotation.x = -Math.PI/2; sh.position.set(0, 0.0112, 0);
    scene.add(sh);
  })();

  /* the cushions: a real pool-table profile - a sloped face with a nose at the top, so the
     light catches an edge instead of a flat painted strip */
  /* the cushions are covered in the same cloth as the bed, so they take its material
     rather than a flat dark green of their own */
  var cushMat = felt.material.clone();
  var cushShape = new THREE.Shape();
  cushShape.moveTo(0, 0);
  cushShape.lineTo(0.054, 0);
  cushShape.lineTo(0.054, 0.029);
  cushShape.lineTo(0.020, 0.035);
  cushShape.lineTo(0, 0.0315);
  cushShape.lineTo(0, 0);
  function cushGeo(len){ return new THREE.ExtrudeGeometry(cushShape, { depth: len, bevelEnabled: false, curveSegments: 1 }); }
  var cushParts = [];
  function cushionMesh(len, x, z, ry){
    cushParts.push(partOf(cushGeo(len), x, 0.010, z, ry));
  }
  /* every cushion is cut at the pockets: a continuous rail buries half of each hole and
     the pocket reads as a dark crescent instead of a mouth */
  var GAP = 0.098;                       /* half the mouth left open at each pocket */
  var LSEG = W/2 - GAP, SSEG = H/2 - GAP;
  /* each profile must lean IN over the cloth: the rotation also decides which way the
     extrusion runs, so the anchor point is the segment's far end, not its near one */
  cushionMesh(LSEG, -GAP, -H/2, -Math.PI/2);   /* far rail, x -W/2..-GAP  (face +z) */
  cushionMesh(LSEG,  W/2, -H/2, -Math.PI/2);   /* far rail, x  GAP..W/2 */
  cushionMesh(LSEG, -W/2,  H/2,  Math.PI/2);   /* near rail, x -W/2..-GAP (face -z) */
  cushionMesh(LSEG,  GAP,  H/2,  Math.PI/2);   /* near rail, x  GAP..W/2 */
  cushionMesh(SSEG, -W/2, -H/2, 0);            /* left rail, z -H/2..-GAP (face +x) */
  cushionMesh(SSEG, -W/2,  GAP, 0);            /* left rail, z  GAP..H/2 */
  cushionMesh(SSEG,  W/2, -GAP, Math.PI);      /* right rail, z -H/2..-GAP (face -x) */
  cushionMesh(SSEG,  W/2,  H/2, Math.PI);      /* right rail, z  GAP..H/2 */
  /* eight cushions become one mesh */
  (function(){
    var m = new THREE.Mesh(mergeParts(cushParts), cushMat);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  })();
  /* the wooden frame is cut at the six pockets too, or the rail covers the outer half of
     every hole and the pocket reads as a dark crescent on the wood */
  var LRL = W/2 - 2*GAP, LRC = GAP + LRL/2, SRL = H - 2*GAP;
  rail(LRL, rw,  LRC,  H/2 + rw/2);
  rail(LRL, rw, -LRC,  H/2 + rw/2);
  rail(LRL, rw,  LRC, -H/2 - rw/2);
  rail(LRL, rw, -LRC, -H/2 - rw/2);
  rail(rw, SRL,  W/2 + rw/2, 0);
  rail(rw, SRL, -W/2 - rw/2, 0);
  /* the four corners of the frame, so the cut rails still read as one table */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){
    /* the corner blocks are cut like rails too: a plain box samples the wood at its own
       scale and shows up as a flat tan square in the frame */
    rail(rw, rw, c[0]*(W/2 + rw/2), c[1]*(H/2 + rw/2));
  });
  /* the six rails and the four corners become one mesh, wood grain untouched */
  (function(){
    var m = new THREE.Mesh(mergeParts(railParts), woodMats);
    m.castShadow = true; m.receiveShadow = true;
    scene.add(m);
  })();
  /* a gold band across the front panel, like the lobby's plates. it is merged with the
     pocket collars below into one gold mesh */
  var goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.24, metalness: 1.0, envMapIntensity: 1.6 });
  var goldParts = [];
  goldParts.push(partOf(new THREE.BoxGeometry(W + rw*2 - 0.10, 0.016, 0.012), 0, rh*0.52, H/2 + rw + 0.004, 0));
  /* a thin gold line printed on the top edge of all four rails */
  /* the gold line on the rail edge is painted on, not a metal strip: a 3D strip has a
     top face that catches the environment at a grazing angle and reads as a white band
     running the length of the table. a flat unlit quad cannot do that */
  (function(){
    var goldLineMat = new THREE.MeshBasicMaterial({ color: 0xc9a227 });
    var GLW = 0.013, GLY = rh - 0.0012;
    var parts = [];
    [[0,  H/2 + rw + 0.004, W + rw*2 - 0.03, GLW],
     [0, -H/2 - rw - 0.004, W + rw*2 - 0.03, GLW],
     [ W/2 + rw + 0.004, 0, GLW, H + rw*2 - 0.03],
     [-W/2 - rw - 0.004, 0, GLW, H + rw*2 - 0.03]].forEach(function(q){
      var o = new THREE.Object3D();
      o.position.set(q[0], GLY, q[1]);
      o.rotation.x = -Math.PI/2;
      o.updateMatrix();
      parts.push({ geo: new THREE.PlaneGeometry(q[2], q[3]), m: o.matrix });
    });
    scene.add(new THREE.Mesh(mergeParts(parts), goldLineMat));
  })();

  /* six pockets. the frame is cut at each one, so a dark casting fills the cut and the
     hole is drilled through the casting: without it the gap shows green cloth and the
     black mouth floats over the bed like a puck */
  var pockMat = new THREE.MeshStandardMaterial({ color: 0x16110c, roughness: 0.9, metalness: 0.05 });
  var castMat = new THREE.MeshStandardMaterial({ color: 0x1c1613, roughness: 0.45, metalness: 0.35, envMapIntensity: 0.8 });
  var lipMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
  var pocketR = R * 2.2;
  var castParts = [], wellParts = [], mouthParts = [];
  var pockets = [[-W/2,-H/2],[0,-H/2],[W/2,-H/2],[-W/2,H/2],[0,H/2],[W/2,H/2]];
  pockets.forEach(function(p){
    var corner = (p[0] !== 0);
    var cw, cd, cx, cz;
    if (corner){
      cw = cd = rw + GAP;
      cx = p[0] < 0 ? -(W/2 + (rw - GAP)/2) : (W/2 + (rw - GAP)/2);
      cz = p[1] < 0 ? -(H/2 + (rw - GAP)/2) : (H/2 + (rw - GAP)/2);
    } else {
      cw = 2*GAP; cd = rw + 0.02;
      cx = 0;
      cz = p[1] < 0 ? -(H/2 + rw/2 - 0.01) : (H/2 + rw/2 - 0.01);
    }
    /* the block that closes the rail at a pocket is cut like a rail, not a plain box:
       a box carries the wood as a flat rectangle painted on the frame */
    (function(){
      var bo = new THREE.Object3D();
      bo.position.set(cx, -0.004, cz);
      bo.rotation.x = -Math.PI/2;
      bo.updateMatrix();
      castParts.push({ geo: railGeo(cw, cd), m: bo.matrix });
    })();
    /* the hole itself: a black shaft whose mouth is flush with the top of the frame */
    wellParts.push(partOf(new THREE.CylinderGeometry(pocketR, pocketR*0.80, 0.15, 30), p[0], -0.005, p[1], 0));
    var mo = new THREE.Object3D();
    mo.position.set(p[0], rh - 0.004, p[1]); mo.rotation.x = -Math.PI/2; mo.updateMatrix();
    mouthParts.push({ geo: new THREE.CircleGeometry(pocketR*0.99, 30), m: mo.matrix });
    /* a thin steel collar on the casting, the way a real pocket is trimmed */
    var co = new THREE.Object3D();
    co.position.set(p[0], rh - 0.002, p[1]); co.rotation.x = Math.PI/2; co.updateMatrix();
    goldParts.push({ geo: new THREE.TorusGeometry(pocketR*1.02, 0.009, 10, 36), m: co.matrix });
  });
  /* six castings, six wells, six mouths and all the gold trim each become one mesh */
  (function(){
    /* no casting mesh: the gap the rails leave at a pocket is the pocket opening, and
       the black mouth and the gold collar sit in it. a block of any colour here read as
       a rectangle painted on the frame */
    scene.add(new THREE.Mesh(mergeParts(wellParts), pockMat));
    scene.add(new THREE.Mesh(mergeParts(mouthParts), lipMat));
    var g = new THREE.Mesh(mergeParts(goldParts), goldMat);
    g.castShadow = true; scene.add(g);
  })();
  S.pockets = pockets.map(function(p){ return new THREE.Vector3(p[0], 0, p[1]); });

  /* the lamp over the table and a soft fill, with a real shadow map */
  var amb = new THREE.HemisphereLight(0xffdcae, 0x2a1a0c, 0.10);
  amb.position.set(0, 2, 0);
  scene.add(amb);
  /* a real environment map, made once from a small painted sky: bright lamps at the top
     for the gold and the ball clearcoat to catch, a warm band at the horizon, a dark
     floor. without this every metal reads flat grey */
  try {
    var pmrem = new THREE.PMREMGenerator(ren);
    var eqC = document.createElement('canvas'); eqC.width = 512; eqC.height = 256;
    var eq = eqC.getContext('2d');
    var eg = eq.createLinearGradient(0, 0, 0, 256);
    /* a dark sky with a few small bright lamps: a bright sky makes every up-facing
       surface reflect white, which is what put a white band down both rails */
    eg.addColorStop(0, '#5e4d33'); eg.addColorStop(0.22, '#54422a');
    eg.addColorStop(0.44, '#7d5326'); eg.addColorStop(0.62, '#40260f');
    eg.addColorStop(0.82, '#150c05'); eg.addColorStop(1, '#050302');
    eq.fillStyle = eg; eq.fillRect(0, 0, 512, 256);
    [[128,34,17,'255,255,250'],[300,42,11,'255,236,190'],[430,30,13,'255,248,232'],
     [60,150,16,'150,196,255'],[250,168,12,'255,190,120']].forEach(function(sp){
      var g = eq.createRadialGradient(sp[0], sp[1], 0, sp[0], sp[1], sp[2]);
      g.addColorStop(0, 'rgba(' + sp[3] + ',1)');
      g.addColorStop(0.35, 'rgba(' + sp[3] + ',.55)');
      g.addColorStop(1, 'rgba(' + sp[3] + ',0)');
      eq.fillStyle = g; eq.beginPath(); eq.arc(sp[0], sp[1], sp[2], 0, 7); eq.fill();
    });
    var eqT = new THREE.CanvasTexture(eqC);
    eqT.mapping = THREE.EquirectangularReflectionMapping;
    eqT.colorSpace = THREE.SRGBColorSpace;
    var envRT = pmrem.fromEquirectangular(eqT);
    scene.environment = envRT.texture;
    pmrem.dispose(); eqT.dispose();
    S.envReady = true;
  } catch(e){}
  /* one warm lamp over the middle of the bed: the cloth is bright under it and falls off
     to the rails, which is what makes a pool table read as a lit room */
  var lamp = new THREE.SpotLight(0xffe3bb, 40, 7.0, Math.PI/5.2, 0.82, 1.45);
  lamp.position.set(0.10, 1.95, 0.10);
  lamp.castShadow = true;
  /* 512 is enough for this table on a phone screen; a desktop gets 1024 */
  var shadowRes = Math.min(screen.width, screen.height) <= 900 ? 512 : 1024;
  lamp.shadow.mapSize.set(shadowRes, shadowRes);
  lamp.shadow.bias = -0.0009;
  lamp.shadow.camera.near = 0.8; lamp.shadow.camera.far = 4.2;
  lamp.shadow.camera.left = -W/2 - 0.25; lamp.shadow.camera.right = W/2 + 0.25;
  lamp.shadow.camera.top = H/2 + 0.25; lamp.shadow.camera.bottom = -H/2 - 0.25;
  lamp.shadow.camera.updateProjectionMatrix();
  scene.add(lamp);
  S.lamp = lamp;
  var lamp2 = new THREE.SpotLight(0xa8c4f0, 3.2, 5.5, Math.PI/2.6, 0.6, 1.9);
  lamp2.position.set(1.75, 1.55, -1.15);
  scene.add(lamp2);
  S.lamp2 = lamp2;

  /* ---- what is left of the room: a dark glossy floor under the table, so the table
     stands on something instead of floating over the photograph ---- */
  (function(){
    /* the shadow the table drops on the cafe floor: a soft dark pool with no edge, so
       the photograph stays visible all around it */
    var poolC = document.createElement('canvas'); poolC.width = poolC.height = 256;
    var pcx = poolC.getContext('2d');
    var rg = pcx.createRadialGradient(128, 128, 20, 128, 128, 126);
    rg.addColorStop(0, 'rgba(6,3,1,.92)'); rg.addColorStop(0.55, 'rgba(6,3,1,.55)');
    rg.addColorStop(1, 'rgba(6,3,1,0)');
    pcx.fillStyle = rg; pcx.fillRect(0, 0, 256, 256);
    var poolT = new THREE.CanvasTexture(poolC);
    var fl = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.4),
      new THREE.MeshBasicMaterial({ map: poolT, transparent: true, depthWrite: false }));
    fl.rotation.x = -Math.PI/2; fl.position.set(0, -0.90, 0);
    scene.add(fl);
    var legMat = new THREE.MeshStandardMaterial({ color: 0x3a2312, roughness: 0.45, metalness: 0.2 });
    var legs = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), legMat, 4);
    var ld = new THREE.Object3D(), li = 0;
    [[-W/2 - 0.05, -H/2 - 0.05], [W/2 + 0.05, -H/2 - 0.05], [-W/2 - 0.05, H/2 + 0.05], [W/2 + 0.05, H/2 + 0.05]].forEach(function(c){
      ld.position.set(c[0], -0.46, c[1]); ld.updateMatrix(); legs.setMatrixAt(li++, ld.matrix);
    });
    legs.instanceMatrix.needsUpdate = true;
    legs.castShadow = true; legs.receiveShadow = true;
    scene.add(legs);
    var spill = new THREE.Mesh(new THREE.CircleGeometry(1.9, 32),
      new THREE.MeshBasicMaterial({ color: 0xffca86, transparent: true, opacity: 0.10, depthWrite: false }));
    spill.rotation.x = -Math.PI/2; spill.position.set(0, -0.915, 0);
    scene.add(spill);
  })();

  /* sixteen balls: real spheres, cloth-textured, each with its number on the face */
  var order = [1,9,2,10,8,3,11,7,14,4,5,13,15,6,12];
  /* the ball face: white base, the colour band, and the number in a white disc on both
     sides of the ball. a photo texture multiplied by the colour killed the number */
  function ballFace(id){
    var c = document.createElement('canvas'); c.width = 256; c.height = 128;
    var x = c.getContext('2d');
    var col = id === 0 ? '#f7f3e9' : ballColour(id);
    x.fillStyle = '#f7f3e9'; x.fillRect(0, 0, 256, 128);
    if (id !== 0){
      try { x.filter = 'saturate(1.25)'; } catch(e){}
      x.fillStyle = col;
      if (id > 8) x.fillRect(0, 30, 256, 68);
      else x.fillRect(0, 0, 256, 128);
      try { x.filter = 'none'; } catch(e){}
      [64, 192].forEach(function(cx){
        x.fillStyle = '#fdfbf4';
        x.beginPath(); x.arc(cx, 64, 46, 0, 7); x.fill();
        x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 3; x.stroke();
        x.font = '900 88px Tajawal, Arial Black, Arial, sans-serif';
        x.textAlign = 'center'; x.textBaseline = 'middle';
        x.lineWidth = 7; x.strokeStyle = '#000'; x.strokeText(String(id), cx, 66);
        x.fillStyle = '#fff';
        x.fillText(String(id), cx, 66);
      });
    }
    var t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    try { t.anisotropy = 4; } catch(e){}
    return t;
  }
  var geo = new THREE.SphereGeometry(R, 24, 16);
  var cue = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: ballFace(0), color: 0xffffff, roughness: 0.09, metalness: 0.10, envMapIntensity: 1.2
  }));
  cue.position.set(-W*0.30, R + 0.0075, 0);
  cue.rotation.x = -Math.PI/2;
  cue.castShadow = true; cue.receiveShadow = true;
  scene.add(cue);
  S.balls = [{ m:cue, id:0, cue:true, vx:0, vz:0, px:cue.position.x, pz:0 }];
  contactShadow(S.balls[0]);

  /* one soft shadow under every ball, drawn as a single instanced mesh: sixteen balls
     used to cost thirty-two draw calls just for their shadows */
  var shTex = (function(){
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(0,0,0,.78)'); g.addColorStop(0.42, 'rgba(0,0,0,.46)'); g.addColorStop(0.72, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.beginPath(); x.arc(32, 32, 31, 0, 7); x.fill();
    var t = new THREE.CanvasTexture(c); return t;
  })();
  var shInst = new THREE.InstancedMesh(
    new THREE.CircleGeometry(R*2.9, 24),
    new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false }),
    16
  );
  shInst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  shInst.frustumCulled = false;
  scene.add(shInst);
  S.shadowMesh = shInst;
  var shDummy = new THREE.Object3D();
  function contactShadow(b){ /* kept for the ball loop: the instanced mesh does the work */ }
  S.updateShadows = function(){
    for (var i = 0; i < S.balls.length && i < 16; i++){
      var b = S.balls[i];
      shDummy.position.set(b.px, 0.011, b.pz);
      shDummy.rotation.set(-Math.PI/2, 0, 0);
      var sk2 = b.gone ? (b.sink ? Math.max(0, 1 - Math.min(1, b.sink)) : 0) : 1;
      shDummy.scale.setScalar(sk2);
      shDummy.updateMatrix();
      shInst.setMatrixAt(i, shDummy.matrix);
    }
    shInst.instanceMatrix.needsUpdate = true;
  };
  /* a small light close to the bed puts one hard specular dot on every ball, which is
     what makes them read as glossy spheres instead of flat discs */
  var ballKey = new THREE.PointLight(0xfff0d2, 3.2, 3.2, 2.0);
  ballKey.position.set(0.25, 0.62, 0.42);
  scene.add(ballKey);
  S.ballKey = ballKey;

  /* the balls are drawn at life size now, so the rack is racked at life size too: the
     balls touch, the way they do on a real table, and a break passes the energy down
     the whole triangle instead of hitting the first ball and stopping */
  var spacing = R*2*1.02, idx = 0;
  for (var col=0; col<5; col++){
    for (var row=0; row<=col; row++){
      var id = order[idx++];
      var name = 'b' + (id < 10 ? '0' + id : id);
      var mat = new THREE.MeshPhysicalMaterial({
        map: ballFace(id), color: 0xffffff,
        roughness: 0.05, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.02,
        envMapIntensity: 0.95
      });
      var b = new THREE.Mesh(geo, mat);
      b.position.set(W*0.30 + col*spacing*0.866, R + 0.0075, (row - col/2)*spacing);
      b.rotation.x = -Math.PI/2;
      b.castShadow = true; b.receiveShadow = true;
      scene.add(b);
      var bb = { m:b, id:id, vx:0, vz:0, px:b.position.x, pz:b.position.z };
      S.balls.push(bb); contactShadow(bb);
    }
  }

  /* the v908 table picture is a real photo of a real table: the cloth, the wood and
     the black leather pockets come out of it instead of generated noise, which is what
     made the 3D table look flat */
  /* the old photo-crop pass that repainted the cloth and the wood is retired: the
     art direction lives in the materials above, and this loader used to overwrite them
     a second after the table appeared (white wood at roughness 0.28 - the bright band
     on the rails) */

  /* every ball gets a hard gloss and a real reflection: they read as circles when the
     surface is flat */
  S.balls.forEach(function(b){
    var m = b.m && b.m.material;
    if (!m) return;
    m.roughness = 0.06; m.metalness = 0.05; m.envMapIntensity = 1.8;
    try { m.clearcoat = 1; m.clearcoatRoughness = 0.04; } catch(e){}
    m.needsUpdate = true;
  });

  /* the materials come out of the real table photograph: the cloth, the polished wood
     and the black leather pockets are crops of it, not generated noise */
  /* second retired photo pass - see above */

  S.start = S.balls.map(function(b){ return { x: b.px, z: b.pz }; });
  /* six reusable sparks: the flash at the point where two balls meet */
  S.flashes = [];
  (function(){
    /* the flash is a soft glow, not a square: a flat plane with no texture read as a
       lit rectangle sitting on the cloth whenever two balls met */
    var fg = new THREE.PlaneGeometry(R*3.4, R*3.4);
    var sparkTex = (function(){
      var c = document.createElement('canvas'); c.width = c.height = 64;
      var x = c.getContext('2d');
      var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,248,222,0.95)');
      g.addColorStop(0.35, 'rgba(255,232,170,0.55)');
      g.addColorStop(1, 'rgba(255,232,170,0)');
      x.fillStyle = g; x.beginPath(); x.arc(32, 32, 32, 0, 7); x.fill();
      var t = new THREE.CanvasTexture(c); return t;
    })();
    for (var fi = 0; fi < 6; fi++){
      var fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: sparkTex, color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      fm.rotation.x = -Math.PI/2; fm.position.y = 0.014; fm.visible = false;
      scene.add(fm); S.flashes.push({ m: fm, t: 0 });
    }
    S.spark = function(x, z, str){
      var p = Math.max(0, Math.min(1, ((str || 2) - 1) / 7));
      for (var k = 0; k < S.flashes.length; k++){
        var f = S.flashes[k];
        if (f.t <= 0){
          f.t = 0.16; f.m.position.x = x; f.m.position.z = z;
          f.a = 0.45 + p * 0.45; f.k = 0.75 + p * 0.85;
          f.m.visible = true; f.m.material.opacity = f.a;
          f.m.scale.setScalar(f.k);
          return;
        }
      }
    };
  })();
  S.look = new THREE.Vector3(0.10, 0, 0.0);
  S.fixedLook = new THREE.Vector3(0.10, 0, 0.0);
  /* the cue: a long tapered stick that comes in from outside the frame */
  var cueGroup = new THREE.Group();
  /* a real cue: white tip, black ferrule, pale maple front, a gold joint ring and a dark
     rosewood butt with a light wrap */
  function cuePart(geo, col, rough, x, metal){
    var m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
      color: col, roughness: rough, metalness: metal || 0.0,
      clearcoat: 0.55, clearcoatRoughness: 0.18, envMapIntensity: 0.6
    }));
    m.rotation.z = Math.PI/2; m.position.x = x;
    cueGroup.add(m);
    return m;
  }
  cuePart(new THREE.CylinderGeometry(0.0075, 0.0075, 0.022, 16), 0xf4f1e6, 0.55, -0.011);   /* tip */
  cuePart(new THREE.CylinderGeometry(0.0077, 0.0077, 0.030, 16), 0x121110, 0.35, -0.037);   /* ferrule */
  cuePart(new THREE.CylinderGeometry(0.0081, 0.0106, 0.62, 18), 0xe4cb9a, 0.34, -0.363);    /* maple front */
  cuePart(new THREE.CylinderGeometry(0.0106, 0.0120, 0.42, 18), 0xd8b070, 0.36, -0.883);    /* maple back */
  cuePart(new THREE.CylinderGeometry(0.0122, 0.0122, 0.012, 18), 0xd4af37, 0.28, -1.100, 0.9); /* gold joint */
  cuePart(new THREE.CylinderGeometry(0.0124, 0.0136, 0.30, 18), 0x3a1c0e, 0.42, -1.260);    /* rosewood butt */
  cuePart(new THREE.CylinderGeometry(0.0137, 0.0137, 0.010, 18), 0x1a1310, 0.5, -1.415);    /* butt cap */
  cueGroup.visible = false;
  scene.add(cueGroup);
  S.cue = cueGroup;

  /* the cue's own shadow on the cloth: a soft dark streak under the stick */
  (function(){
    var shc = document.createElement('canvas'); shc.width = 128; shc.height = 16;
    var sx2 = shc.getContext('2d');
    var lg = sx2.createLinearGradient(0, 0, 128, 0);
    lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.5, 'rgba(0,0,0,.55)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    sx2.fillStyle = lg; sx2.fillRect(0, 0, 128, 16);
    var st2 = new THREE.CanvasTexture(shc);
    var sm = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.07),
      new THREE.MeshBasicMaterial({ map: st2, transparent: true, opacity: 0.5, depthWrite: false }));
    sm.rotation.x = -Math.PI/2; sm.position.y = 0.012; sm.visible = false;
    scene.add(sm); S.cueShadow = sm;
  })();

  /* the streak the white leaves when it is moving fast: a short fading line */
  (function(){
    var N = 12, geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N*3), 3));
    var ln = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xfff4d8, transparent: true, opacity: 0.28, depthWrite: false }));
    ln.frustumCulled = false; ln.visible = false;
    scene.add(ln);
    S.trail = { line: ln, geo: geo, n: N, pts: [] };
  })();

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
  try { window.__b3scene = scene; window.__b3cam = cam; } catch(e){}
  fitCamera();
  S.halfW = W/2 - R; S.halfH = H/2 - R;
}
/* the framing. landscape keeps the head-on view he approved. in portrait the table is
   fitted whole into the screen with a margin, seen from a steeper angle, so the wooden
   rails and the pockets are always inside the picture instead of a green field */
function fitCamera(){
  if (!S.cam || !S.ren) return;
  var asp = S.cam.aspect || 1;
  /* the whole table - rails, pockets and legs - has to be inside the picture in both
     orientations, so the distance is solved from the eight corners of its box */
  var target = new THREE.Vector3(0, 0, 0);
  /* portrait looks down the table from the head end. landscape looks across it, because
     a 2:1 table seen down its length can never fill 60-70% of a 2.28:1 screen: the length
     would run off both ends. across it, the long axis lies along the screen */
  var dir = (asp >= 0.85)
    ? new THREE.Vector3(0.0, 0.56, -0.83).normalize()
    : new THREE.Vector3(-0.60, 0.80, 0).normalize();
  var landscape = asp >= 0.85;
  var corners = [], hw = W/2 + 0.17, hh = H/2 + 0.17;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(c){
    /* portrait frames the table itself: the legs only push the table away from the
       camera and make it read small on a phone screen */
    /* the legs are in frame, but they are not what the fit is solved for */
    corners.push(new THREE.Vector3(c[0]*hw, 0.10, c[1]*hh));
  });
  /* portrait: everything in frame with a margin. landscape: the table has to fill the
     width, so the fit solves for width and only pulls back if the height would overflow */
  var d = 4.0, i, k;
  S.cam.fov = 42;
  function measure(dd){
    S.cam.position.copy(target).addScaledVector(dir, dd);
    S.cam.lookAt(target);
    S.cam.updateMatrixWorld(true);
    S.cam.updateProjectionMatrix();
    var mx = 0, my = 0;
    for (i = 0; i < corners.length; i++){
      var q = corners[i].clone().project(S.cam);
      mx = Math.max(mx, Math.abs(q.x)); my = Math.max(my, Math.abs(q.y));
    }
    return { x: mx, y: my };
  }
  if (landscape){
    var dW = 4.0, dH = 4.0;
    for (k = 0; k < 18; k++){ var mw = measure(dW); if (mw.x > 0.001) dW *= mw.x / 0.90; }
    for (k = 0; k < 18; k++){ var mh = measure(dH); if (mh.y > 0.001) dH *= mh.y / 0.94; }
    d = Math.max(dW, dH);
  } else {
    for (k = 0; k < 20; k++){
      var mm = measure(d);
      var m = Math.max(mm.x, mm.y);
      if (!isFinite(m) || m <= 0) break;
      if (Math.abs(m - 0.96) < 0.005) break;
      d *= m / 0.96;
    }
  }
  measure(d);
  S.camBase = S.cam.position.clone();
  S.fixedLook = target.clone();
  S.cam.lookAt(target);
  S.cam.updateProjectionMatrix();
}

function resize(){
  if (!S.ren){ photoResize(); return; }
  var box = S.ren.domElement.getBoundingClientRect();
  if (!box.width || !box.height) return;
  S.ren.setSize(box.width, box.height, false);
  S.cam.aspect = box.width / box.height;
  fitCamera();
}
/* the light build: for a phone that cannot hold 45 fps the table keeps its look but drops
   what costs the most per frame - the shadow map, the second lamp, the trail, the
   antialias and a third of the pixels */
function applyLowProfile(reason){
  if (S.lowProfile || !S.ren) return;
  S.lowProfile = true;
  try {
    S.ren.shadowMap.enabled = false;
    if (S.scene) S.scene.traverse(function(o){
      if (!o.material) return;
      var ms = Array.isArray(o.material) ? o.material : [o.material];
      for (var i = 0; i < ms.length; i++) ms[i].needsUpdate = true;
    });
    /* both lamps stay: turning the second one off darkened the cloth by a third and
       made the whole table read dead. it only comes down in intensity */
    if (S.lamp2) S.lamp2.intensity *= 0.6;
    if (S.lamp) S.lamp.intensity *= 1.1;
    if (S.trail){ S.trailOff = true; S.trail.line.visible = false; }
    /* the resolution never drops and the shadow stays: a soft picture is worse than a
       slow one. the savings come from the second lamp, the trail and a smaller shadow map */
    if (S.lamp && S.lamp.shadow && S.lamp.shadow.mapSize) S.lamp.shadow.mapSize.set(512, 512);
    resize();
  } catch(e){}
  try { console.log('[billiards3d] low profile on - ' + reason + ' (second lamp dimmed not removed, no trail, shadow map 512, full resolution kept)'); } catch(e){}
}
function place(){
  if (!S.ren) return;
  S.balls.forEach(function(b){ if (!b.m) return; b.m.position.x = b.px; b.m.position.z = b.pz; });
  if (S.updateShadows) S.updateShadows();
}

/* ---- the homography: the cloth's unit square onto four screen points ---- */
function hSolve(dst){
  var a = [], b = [];
  for (var i = 0; i < 4; i++){
    var u = (i === 1 || i === 2) ? 1 : 0, v = (i >= 2) ? 1 : 0;
    var X = dst[i][0], Y = dst[i][1];
    a.push([u, v, 1, 0, 0, 0, -u*X, -v*X]); b.push(X);
    a.push([0, 0, 0, u, v, 1, -u*Y, -v*Y]); b.push(Y);
  }
  for (var k = 0; k < 8; k++){
    var piv = k;
    for (var r = k + 1; r < 8; r++) if (Math.abs(a[r][k]) > Math.abs(a[piv][k])) piv = r;
    var t = a[k]; a[k] = a[piv]; a[piv] = t;
    var tb = b[k]; b[k] = b[piv]; b[piv] = tb;
    var d = a[k][k] || 1e-9;
    for (var c2 = k; c2 < 8; c2++) a[k][c2] /= d;
    b[k] /= d;
    for (var r2 = 0; r2 < 8; r2++){
      if (r2 === k) continue;
      var f = a[r2][k];
      if (!f) continue;
      for (var c3 = k; c3 < 8; c3++) a[r2][c3] -= f*a[k][c3];
      b[r2] -= f*b[k];
    }
  }
  return [b[0],b[1],b[2],b[3],b[4],b[5],b[6],b[7],1];
}
function hApply(u, v){
  var M = PH.M;
  if (!M) return [0, 0];
  var w2 = M[6]*u + M[7]*v + M[8];
  return [(M[0]*u + M[1]*v + M[2]) / w2, (M[3]*u + M[4]*v + M[5]) / w2];
}
function hInv(){
  var m = PH.M;
  if (!m) return null;
  var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i2 = m[8];
  var A =  (e*i2 - f*h), B = -(d*i2 - f*g), C =  (d*h - e*g);
  var det = a*A + b*B + c*C;
  if (!det) return null;
  var inv = [
     A/det, -(b*i2 - c*h)/det,  (b*f - c*e)/det,
    -B/det,  (a*i2 - c*g)/det, -(a*f - c*d)/det,
     C/det, -(a*h - b*g)/det,  (a*e - b*d)/det
  ];
  return inv;
}
function screenToTable(px2, py2){
  var inv = hInv();
  if (!inv) return null;
  var w2 = inv[6]*px2 + inv[7]*py2 + inv[8];
  if (!w2) return null;
  var u = (inv[0]*px2 + inv[1]*py2 + inv[2]) / w2;
  var v = (inv[3]*px2 + inv[4]*py2 + inv[5]) / w2;
  return [(u - 0.5) * W, (v - 0.5) * H];
}
function photoFit(){
  if (!PH.img || !PH.box || !PH.w || !PH.h) return;
  var bw = PH.w, bh = PH.h;
  var iw = PH.img.naturalWidth || 16, ih = PH.img.naturalHeight || 9;
  var sc = Math.max(bw / iw, bh / ih);
  var dw = iw*sc, dh = ih*sc, ox = (bw - dw)/2, oy = (bh - dh)/2;
  var pts = PHOTO.c.map(function(p){ return [ox + p[0]*dw, oy + p[1]*dh]; });
  PH.M = hSolve(pts);
  PH.refR = null;
  var m0 = hApply(0.5, 0.5), m1 = hApply(0.55, 0.5), m2 = hApply(0.5, 0.55);
  PH.refR = Math.max(2, ((Math.hypot(m1[0]-m0[0], m1[1]-m0[1]) / 0.05) * R / W +
                         (Math.hypot(m2[0]-m0[0], m2[1]-m0[1]) / 0.05) * R / H) / 2);
}
function photoBallR(u, v){
  var d = 0.02;
  var a = hApply(u, v), bx = hApply(Math.min(1, u + d), v), bz = hApply(u, Math.min(1, v + d));
  var su = Math.hypot(bx[0] - a[0], bx[1] - a[1]) / d;
  var sv = Math.hypot(bz[0] - a[0], bz[1] - a[1]) / d;
  /* the balls are drawn about twice their physical size: on a phone the true size
     makes the numbers unreadable */
  var local = ((su * R / W) + (sv * R / H)) / 2;
  /* depth still changes the size, but only partly: a fully perspective size made the
     far end of the rack look like one lump */
  var mid = (hApply(0.5, 0.5), local);
  var ref = PH.refR || local;
  return Math.max(3.2, (ref * 0.55 + local * 0.45) * 1.30);
}
function photoDraw(){
  if (!PH.ctx) return;
  /* the box is measured again every frame: the game opens before the layout settles,
     and a canvas sized once at that moment stays a thin strip */
  try {
    var rb = PH.box.getBoundingClientRect();
    if (Math.round(rb.width) !== PH.w || Math.round(rb.height) !== PH.h) photoResize();
  } catch(e){}
  if (!PH.M) return;
  var g = PH.ctx, w = PH.w, h = PH.h;
  g.setTransform(PH.dpr, 0, 0, PH.dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  var list = S.balls.filter(function(b){ return !b.gone; }).map(function(b){
    var u = (b.px + W/2) / W, v = (b.pz + H/2) / H;
    var pt = hApply(u, v);
    return { b:b, x:pt[0], y:pt[1], r:photoBallR(u, v), v:v };
  }).sort(function(p, q){ return p.v - q.v; });
  list.forEach(function(o){
    var b = o.b, x = o.x, y = o.y, r = o.r;
    g.save();
    g.globalAlpha = 0.17;
    g.fillStyle = '#000';
    g.beginPath();
    g.ellipse(x + r*0.12, y + r*0.30, r*0.96, r*0.52, 0, 0, 7);
    g.filter = 'blur(3px)';
    g.fill();
    g.restore();
    var base = b.cue ? '#f7f5ef' : ballColour(b.id);
    var stripe = !b.cue && b.id > 8;
    var grd = g.createRadialGradient(x - r*0.38, y - r*0.44, r*0.06, x, y, r*1.06);
    grd.addColorStop(0, '#ffffff');
    grd.addColorStop(0.14, '#ffffff');
    grd.addColorStop(0.30, stripe ? '#f4f1e8' : base);
    grd.addColorStop(0.66, base);
    grd.addColorStop(0.88, 'rgba(0,0,0,.55)');
    grd.addColorStop(1, 'rgba(0,0,0,.9)');
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = grd; g.fill();
    if (stripe){
      g.save();
      g.beginPath(); g.arc(x, y, r*0.995, 0, 7); g.clip();
      g.fillStyle = base;
      g.fillRect(x - r, y - r*0.56, r*2, r*1.12);
      g.restore();
    }
    if (!b.cue){
      g.beginPath(); g.arc(x, y, r*0.52, 0, 7); g.fillStyle = 'rgba(255,255,255,.94)'; g.fill();
      g.fillStyle = '#141414';
      g.font = '700 ' + Math.max(6, r*0.72) + 'px Tajawal,sans-serif';
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(String(b.id), x, y + r*0.04);
    }
    var sp = g.createRadialGradient(x - r*0.38, y - r*0.46, 0, x - r*0.38, y - r*0.46, r*0.40);
    sp.addColorStop(0, 'rgba(255,255,255,1)');
    sp.addColorStop(0.45, 'rgba(255,255,255,.55)');
    sp.addColorStop(1, 'rgba(255,255,255,0)');
    g.beginPath(); g.arc(x - r*0.38, y - r*0.46, r*0.40, 0, 7); g.fillStyle = sp; g.fill();
  });
  if (!S.run && S.balls[0] && !S.balls[0].gone){
    var c = S.balls[0];
    var cu = (c.px + W/2)/W, cv2 = (c.pz + H/2)/H;
    var cp = hApply(cu, cv2);
    var cr = photoBallR(cu, cv2);
    var ux = Math.cos(S.aim), uz = Math.sin(S.aim);
    var far = hApply((c.px + ux*1.6 + W/2)/W, (c.pz + uz*1.6 + H/2)/H);
    g.save();
    g.strokeStyle = 'rgba(255,255,255,.62)';
    g.lineWidth = Math.max(1, cr*0.10);
    g.setLineDash([Math.max(4, cr*0.5), Math.max(3, cr*0.42)]);
    g.beginPath(); g.moveTo(cp[0], cp[1]); g.lineTo(far[0], far[1]); g.stroke();
    g.setLineDash([]);
    g.strokeStyle = 'rgba(255,255,255,.5)';
    g.lineWidth = Math.max(1, cr*0.08);
    g.beginPath(); g.arc(far[0], far[1], cr*0.92, 0, 7); g.stroke();
    /* the cue comes in from the lower right, the way a player holds it: the whole
       stick is offset off the shot line so it never hides behind the ball */
    var px2 = -uz, pz2 = ux;                    /* perpendicular, in table space */
    function cuePt(dist, side){
      var tx = c.px - ux*dist + px2*side;
      var tz = c.pz - uz*dist + pz2*side;
      return hApply((tx + W/2)/W, (tz + H/2)/H);
    }
    var tipA = cuePt(0.085, 0), tipB = cuePt(0.12, 0.012);
    var shA = cuePt(0.12, 0.012), shB = cuePt(0.60, 0.20);
    var buA = cuePt(0.60, 0.20), buB = cuePt(1.00, 0.36);
    g.lineCap = 'round';
    g.strokeStyle = '#2a6fa8';
    g.lineWidth = Math.max(2, cr*0.22);
    g.beginPath(); g.moveTo(tipA[0], tipA[1]); g.lineTo(tipB[0], tipB[1]); g.stroke();
    g.strokeStyle = '#d9bd8c';
    g.lineWidth = Math.max(2, cr*0.26);
    g.beginPath(); g.moveTo(shA[0], shA[1]); g.lineTo(shB[0], shB[1]); g.stroke();
    g.strokeStyle = '#3a2412';
    g.lineWidth = Math.max(3, cr*0.34);
    g.beginPath(); g.moveTo(buA[0], buA[1]); g.lineTo(buB[0], buB[1]); g.stroke();
    g.strokeStyle = 'rgba(255,235,190,.35)';
    g.lineWidth = Math.max(1, cr*0.08);
    g.beginPath(); g.moveTo(shA[0], shA[1]); g.lineTo(shB[0], shB[1]); g.stroke();
    g.restore();
  }
}
function photoResize(){
  if (!PH.cv || !PH.box) return;
  var rb = PH.box.getBoundingClientRect();
  PH.w = Math.round(rb.width); PH.h = Math.round(rb.height);
  if (!PH.w || !PH.h) return;
  PH.dpr = Math.min(2, window.devicePixelRatio || 1);
  PH.cv.width = Math.round(PH.w * PH.dpr);
  PH.cv.height = Math.round(PH.h * PH.dpr);
  PH.cv.style.width = PH.w + 'px';
  PH.cv.style.height = PH.h + 'px';
  photoFit();
}
function photoInit(host){
  PH.box = host;
  var img = new Image();
  PH.img = img;
  img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block';
  host.appendChild(img);
  var cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;display:block;touch-action:none';
  host.appendChild(cv);
  PH.cv = cv; PH.ctx = cv.getContext('2d');
  img.onload = function(){ photoResize(); };
  try { new ResizeObserver(function(){ photoResize(); }).observe(host); } catch(e){}
  img.src = PHOTO.src;
  /* the six pockets in table space: without them the physics throws on the first
     shot and the table freezes with the shot still "running" */
  S.pockets = [[-W/2,-H/2],[0,-H/2],[W/2,-H/2],[-W/2,H/2],[0,H/2],[W/2,H/2]]
    .map(function(p){ return { x:p[0], z:p[1] }; });
  S.balls = [{ id:0, cue:true, vx:0, vz:0, px:-W*0.30, pz:0 }];
  var order = [1,9,2,10,8,3,11,7,14,4,5,13,15,6,12];
  var spacing = R*2 + 0.0017, idx = 0;
  for (var col = 0; col < 5; col++){
    for (var row = 0; row <= col; row++){
      var id = order[idx++];
      S.balls.push({ id:id, vx:0, vz:0,
        /* the rack is centred on the three quarter mark, its apex pointing at the
           far rail, so no ball ends up under the top bar */
        px: (0.72 - 0.5)*W - 2*spacing*0.866 + (4 - col)*spacing*0.866, pz: (row - col/2)*spacing });
    }
  }
  S.start = S.balls.map(function(b){ return { x: b.px, z: b.pz }; });
}
function inMouth(b){
  for (var i = 0; i < S.pockets.length; i++){
    var p = S.pockets[i];
    if (Math.hypot(b.px - p.x, b.pz - p.z) < MOUTH_R) return true;
  }
  return false;
}
function clampToTable(b){
  /* the table's outer edge is the rail line: nothing ever passes it. a ball that was
     pressed against it keeps its outward speed, so the edge turns it back the same way
     a rail would - otherwise it stays pinned there and the shot never comes to rest */
  if (b.px < -W/2){ if (b.vx < -1.2) snd('cushion'); b.px = -W/2; if (b.vx < 0) b.vx = -b.vx*CUSHION; }
  else if (b.px > W/2){ b.px = W/2; if (b.vx > 0) b.vx = -b.vx*CUSHION; }
  if (b.pz < -H/2){ b.pz = -H/2; if (b.vz < 0) b.vz = -b.vz*CUSHION; }
  else if (b.pz > H/2){ b.pz = H/2; if (b.vz > 0) b.vz = -b.vz*CUSHION; }
}
function step(dt){
  var moving = false;
  S.balls.forEach(function(b){
    if (b.gone) return;
    var sp = Math.hypot(b.vx, b.vz);
    if (sp > MAXV){ b.vx *= MAXV/sp; b.vz *= MAXV/sp; sp = MAXV; }
    if (sp > 0.02) moving = true;
    if (sp > 0){
      var ox2 = b.px, oz2 = b.pz;
    b.px += b.vx * dt; b.pz += b.vz * dt;
    if (b.m){
      /* a rolling ball turns about the axis across its path: that is what makes the
         number roll over instead of sliding along */
      var ddx = b.px - ox2, ddz = b.pz - oz2;
      var dd = Math.hypot(ddx, ddz);
      if (dd > 1e-5){
        var ax = new THREE.Vector3(ddz/dd, 0, -ddx/dd);
        b.m.rotateOnWorldAxis(ax, dd / R);
      }
    }
      var fr = Math.pow(ROLL, dt * 60);
      b.vx *= fr; b.vz *= fr;
      /* per-second loss must not depend on the frame rate: at 30 fps the old
         dt*60*60 form doubled the friction and every break died in half a second */
      var cut = DECEL * DECEL_M * dt * 60;
      if (sp > cut){ b.vx -= b.vx/sp*cut; b.vz -= b.vz/sp*cut; }
      else { b.vx = 0; b.vz = 0; }
    }
    clampToTable(b);
    if (false){
      /* a ball at a pocket mouth is not stopped by the cushion: that is what a mouth
         is for. everywhere else all four rails hold it in */
      if (!inMouth(b)){
        if (b.px < -S.halfW){ b.px = -S.halfW; b.vx = Math.abs(b.vx)*CUSHION; }
        if (b.px >  S.halfW){ b.px =  S.halfW; b.vx = -Math.abs(b.vx)*CUSHION; }
        if (b.pz < -S.halfH){ b.pz = -S.halfH; b.vz = Math.abs(b.vz)*CUSHION; }
        if (b.pz >  S.halfH){ b.pz =  S.halfH; b.vz = -Math.abs(b.vz)*CUSHION; }
      }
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
          var hitV = Math.abs(va - vb);
          snd('ball', hitV);
          if (S.run && hitV > 1.1 && S.spark) S.spark((a.px + b2.px)/2, (a.pz + b2.pz)/2, hitV);
          /* a hard hit kicks the camera for a tenth of a second: the table stays bolted
             down, but the strike lands */
          if (hitV > 3.0 && S.camBase){
            S.shakeT = 0.09;
            S.shakeA = Math.min(0.008, (hitV - 3.0) * 0.0016);
            S.shakeOn = true;
          }
          /* the first ball the white touches decides the foul: no contact at all is one */
          if (S.firstHit == null){
            if (a.cue) S.firstHit = b2.id;
            else if (b2.cue) S.firstHit = a.id;
          }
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
  S.balls.forEach(function(b){ if (!b.gone) clampToTable(b); });
  S.pockets.forEach(function(p){
    S.balls.forEach(function(b){
      if (b.gone) return;
      if (Math.hypot(b.px - p.x, b.pz - p.z) < POT_R){
        b.gone = true; b.vx = 0; b.vz = 0;
        if (b.m){
          /* it falls in: the ball keeps its size and drops through the mouth, the way a
             real ball disappears into a pocket */
          b.sink = 0.0001;
          b.dropTo = { x: p.x, z: p.z };
          try { b.m.material.transparent = false; } catch(e){}
        }
        /* the knock comes when the ball lands in the pocket, not when it crosses the lip */
        setTimeout(function(){ try { snd('pocket'); } catch(e){} }, 170);
        try { S.potted.push(b.id); } catch(e){}
        if (b.cue){
          /* a scratch is ball in hand: the white goes back where the player wants it.
             the fixed head spot could also land on top of another ball and blow the
             table up, so even the automatic drop looks for a free spot */
          setTimeout(function(){
            if (!S.on) return;
            b.vx = 0; b.vz = 0;
            if (PHOTO.on || S.turn !== 0){ dropCueAtHead(); return; }
            S.ballInHand = true;
            if (S.onBallInHand) S.onBallInHand();
          }, 600);
        }
      }
    });
  });
  place();
  return moving;
}
/* the nearest spot on the head line that no other ball is sitting on */
function freeHeadSpot(){
  var x0 = -W*0.30, tries = [0, 0.10, -0.10, 0.20, -0.20, 0.30, -0.30, 0.40, -0.40];
  for (var i=0;i<tries.length;i++){
    var z = tries[i], free = true;
    for (var j=1;j<S.balls.length;j++){
      var o = S.balls[j];
      if (o.gone) continue;
      if (Math.hypot(x0 - o.px, z - o.pz) < R*2.15){ free = false; break; }
    }
    if (free) return [x0, z];
  }
  return [x0, 0];
}
function dropCueAtHead(){
  var sp = freeHeadSpot();
  setCueBall(sp[0], sp[1]);
}
function setCueBall(tx, tz){
  var c = S.balls[0];
  if (!c) return false;
  var m = R + 0.004;
  tx = Math.max(-W/2 + m, Math.min(W/2 - m, tx));
  tz = Math.max(-H/2 + m, Math.min(H/2 - m, tz));
  /* never on top of another ball: nudge it clear along the line between them */
  for (var j=1;j<S.balls.length;j++){
    var o = S.balls[j];
    if (o.gone) continue;
    var dx = tx - o.px, dz = tz - o.pz, d = Math.hypot(dx, dz);
    if (d < R*2.05){
      if (d < 1e-4){ tx = o.px + R*2.1; }
      else { tx = o.px + dx/d*R*2.1; tz = o.pz + dz/d*R*2.1; }
    }
  }
  /* and never in a pocket mouth, or it drops again the moment the turn starts */
  for (var p=0;p<S.pockets.length;p++){
    var pk = S.pockets[p];
    var ddx = tx - pk.x, ddz = tz - pk.z, dd = Math.hypot(ddx, ddz);
    if (dd < POT_R*1.9){
      var cl = Math.hypot(pk.x, pk.z) || 1;
      tx = pk.x + (pk.x/cl)*POT_R*2.2;
      tz = pk.z + (pk.z/cl)*POT_R*2.2;
    }
  }
  c.px = tx; c.pz = tz; c.vx = 0; c.vz = 0; c.gone = false;
  if (c.m) c.m.visible = true;
  S.ballInHand = false;
  clampToTable(c);
  place(); aimUpdate();
  return true;
}
/* where a tap on the screen lands on the cloth, through the same camera that draws it */
function pickCloth(px2, py2, rect){
  if (!S.ren || !S.cam) return null;
  var ndc = new THREE.Vector2((px2 / rect.width) * 2 - 1, -(py2 / rect.height) * 2 + 1);
  var rc = new THREE.Raycaster();
  rc.setFromCamera(ndc, S.cam);
  var plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  var hit = new THREE.Vector3();
  if (!rc.ray.intersectPlane(plane, hit)) return null;
  return [hit.x, hit.z];
}
function aimUpdate(){
  if (!S.ren) return;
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
  /* the line must stop at the cushion: without this it ran past the frame to the screen edge */
  var tWall = Infinity;
  if (Math.abs(ux) > 1e-6){
    var wx = ux > 0 ? ((S.halfW - R) - c.px)/ux : ((-S.halfW + R) - c.px)/ux;
    if (wx > 0) tWall = Math.min(tWall, wx);
  }
  if (Math.abs(uz) > 1e-6){
    var wz = uz > 0 ? ((S.halfH - R) - c.pz)/uz : ((-S.halfH + R) - c.pz)/uz;
    if (wz > 0) tWall = Math.min(tWall, wz);
  }
  if (isFinite(tWall) && tWall < best) best = Math.max(0, tWall);
  var ex = c.px + ux*best, ez = c.pz + uz*best;
  S.aimLine.geometry.setFromPoints([ new THREE.Vector3(c.px, R*0.95, c.pz), new THREE.Vector3(ex, R*0.95, ez) ]);
  S.aimLine.visible = true;
  S.ghost.position.set(ex, R*0.96, ez);
  S.ghost.visible = !!hit;
  /* the cue waits behind the ball on the same line, tilted and coming from off frame */
  /* the stick lives on the shot line behind the white: it turns with the aim and pulls
     back as the power grows, the way a real cue does */
  var ax = Math.cos(a), az = Math.sin(a);
  var gap = R + 0.0095 + S.pw * 0.34;
  S.cue.position.set(c.px - ax*gap, R + 0.020, c.pz - az*gap);
  S.cue.rotation.y = Math.atan2(-az, ax);
  S.cue.rotation.z = 0;
  if (S.cueShadow){
    /* the stick runs off the table, but its shadow only exists where there is cloth:
       the shadow is clamped to the bed and shortened when the stick hangs off the end */
    var sx3 = c.px - ax*(gap + 0.45), sz3 = c.pz - az*(gap + 0.45);
    var inside = Math.abs(sx3) < W/2 - 0.05 && Math.abs(sz3) < H/2 - 0.05;
    S.cueShadow.position.set(
      Math.max(-W/2 + 0.06, Math.min(W/2 - 0.06, sx3)), 0.0125,
      Math.max(-H/2 + 0.06, Math.min(H/2 - 0.06, sz3))
    );
    S.cueShadow.rotation.z = -Math.atan2(az, ax);
    S.cueShadow.visible = S.cue.visible && inside;
  }
  S.cue.visible = true;
}
function loop(){
  if (!S.on) return;
  requestAnimationFrame(loop);
  var now = performance.now(), dt = Math.min(0.033, (now - (S.t || now))/1000);
  S.t = now;
  /* the first three seconds of play decide the profile. the first frames are thrown
     away: shader compile and texture upload are slow on every phone, and one hitchy
     start must not push a good device onto the light build */
  if (!S.profiled){
    S.pf = S.pf || { n: 0, t0: 0 };
    S.pf.n++;
    if (!S.pf.t0 && S.pf.n >= 12) S.pf.t0 = now;
    var pfMs = S.pf.t0 ? (now - S.pf.t0) : 0;
    if (pfMs > 3000){
      S.profiled = true;
      var startFps = (S.pf.n - 12) / (pfMs / 1000);
      S.startFps = startFps;
      if (startFps < 45) applyLowProfile('first 3s averaged ' + startFps.toFixed(1) + ' fps');
    }
  }
  /* the perf readout: only on ?perf=1, hidden completely otherwise */
  if (S.perfEl){
    S.ft = S.ft || [];
    if (S.prevNow) S.ft.push(now - S.prevNow);
    S.prevNow = now;
    if (S.ft.length > 60) S.ft.shift();
    if (!S.perfT || now - S.perfT > 500){
      S.perfT = now;
      var fsum = 0, fworst = 0, fi;
      for (fi = 0; fi < S.ft.length; fi++){ fsum += S.ft[fi]; if (S.ft[fi] > fworst) fworst = S.ft[fi]; }
      var curMs = S.ft.length ? S.ft[S.ft.length - 1] : 16.7;
      var avgMs = S.ft.length ? fsum / S.ft.length : 16.7;
      S.perfEl.textContent = 'FPS ' + (1000/Math.max(1,curMs)).toFixed(0) + ' · متوسط ' + (1000/Math.max(1,avgMs)).toFixed(0) + ' · أسوأ ' + fworst.toFixed(0) + 'ms' + (S.lowProfile ? ' · خفيف' : '');
      try{ window.__b3state = S; }catch(e){}
      window.__b3perf = { fps: 1000/Math.max(1,curMs), avg: 1000/Math.max(1,avgMs), worst: fworst, low: !!S.lowProfile, calls: (S.ren && S.ren.info) ? S.ren.info.render.calls : 0 };
    }
  }
  if (S.run){
    /* a shot that keeps rolling forever would hold the turn: after twelve seconds the
       cloth bites harder so the table always comes to rest */
    S.shotT = (S.shotT || 0) + dt;
    if (S.shotT > 12) S.balls.forEach(function(b){ b.vx *= 0.90; b.vz *= 0.90; });
    /* one frame is up to 33ms: a ball at full speed would cross its own diameter in a
       single step and pass through the rack, so the frame is cut into 5ms slices */
    var left = dt, alive = false, guard = 0;
    while (left > 0.0005 && guard++ < 14){
      var slice = Math.min(left, 0.005);
      if (step(slice)) alive = true;
      left -= slice;
    }
    if (!alive){ S.run = false; S.shotT = 0; if (S.onEndShot) setTimeout(S.onEndShot, 260); }
    camFollow();
  }
  if (S.flashes) S.flashes.forEach(function(f){
    if (f.t <= 0) return;
    f.t -= dt;
    if (f.t <= 0){ f.m.visible = false; f.m.material.opacity = 0; return; }
    f.m.material.opacity = (f.a || 0.85) * (f.t / 0.16);
    f.m.scale.setScalar((f.k || 1) * (1 + (0.16 - f.t) * 4));
  });
  if (S.cueShot && S.cue){
    S.cueShot.t += dt;
    var ct = S.cueShot.t, ax2 = Math.cos(S.aim), az2 = Math.sin(S.aim), c0b = S.balls[0];
    if (ct < 0.13 && c0b){
      var push = Math.min(0.30, ct * 3.2);
      S.cue.position.set(c0b.px - ax2*(R + 0.0095 + S.pw*0.34 - push), R + 0.020, c0b.pz - az2*(R + 0.0095 + S.pw*0.34 - push));
      S.cue.visible = true;
    } else { S.cue.visible = false; S.cueShot = null; }
  }
  S.balls.forEach(function(b){
    if (!b.sink || !b.m) return;
    b.sink += dt * 4.2;
    var k = Math.min(1, b.sink);
    if (b.dropTo){ b.px += (b.dropTo.x - b.px) * 0.30; b.pz += (b.dropTo.z - b.pz) * 0.30; }
    b.m.position.x = b.px; b.m.position.z = b.pz;
    /* it falls straight through the bed and is gone: no shrinking, no fading */
    b.m.position.y = (R + 0.0075) - k * (R * 4.0);
    if (k >= 1){ b.m.visible = false; b.sink = 0; b.m.position.y = R + 0.0075; b.dropTo = null; }
  });
  /* the strike shake: a couple of pixels for a tenth of a second */
  if (S.shakeOn && S.camBase && S.cam){
    S.shakeT -= dt;
    if (S.shakeT > 0){
      var sk = S.shakeA * (S.shakeT / 0.09);
      S.cam.position.set(S.camBase.x + (Math.random()-0.5)*sk, S.camBase.y + (Math.random()-0.5)*sk, S.camBase.z + (Math.random()-0.5)*sk);
      if (S.fixedLook) S.cam.lookAt(S.fixedLook);
    } else {
      S.cam.position.copy(S.camBase);
      if (S.fixedLook) S.cam.lookAt(S.fixedLook);
      S.shakeOn = false;
    }
  }
  if (S.trail && !S.trailOff){
    var tr = S.trail, cb = S.balls[0];
    var spd = cb && !cb.gone ? Math.hypot(cb.vx, cb.vz) : 0;
    if (spd > 2.2){
      tr.pts.push(cb.px, 0.02, cb.pz);
      while (tr.pts.length > tr.n * 3) tr.pts.splice(0, 3);
    } else if (tr.pts.length) {
      tr.pts.splice(0, 3);
    }
    if (tr.pts.length >= 6){
      var arr = tr.geo.attributes.position.array;
      for (var ti = 0; ti < tr.n; ti++){
        var pi = Math.min(tr.pts.length/3 - 1, ti);
        arr[ti*3] = tr.pts[pi*3]; arr[ti*3+1] = tr.pts[pi*3+1]; arr[ti*3+2] = tr.pts[pi*3+2];
      }
      tr.geo.attributes.position.needsUpdate = true;
      tr.line.visible = true;
      tr.line.material.opacity = 0.10 + Math.min(0.30, spd * 0.035);
    } else tr.line.visible = false;
  }
  /* the camera rides with the shot: it eases toward the cue ball while the balls
     are moving and slides back to its mark when they stop */
  if (S.run && S.cam && S.camBase){
    var cb0 = S.balls[0];
    var tx0 = (cb0 && !cb0.gone) ? cb0.px : 0, tz0 = (cb0 && !cb0.gone) ? cb0.pz : 0;
    var kf = Math.min(1, dt * 3.2);
    S.folX = (S.folX || 0) + (tx0 * 0.40 - (S.folX || 0)) * kf;
    S.folZ = (S.folZ || 0) + (tz0 * 0.40 - (S.folZ || 0)) * kf;
    S.cam.position.set(S.camBase.x + S.folX * 0.55, S.camBase.y, S.camBase.z + S.folZ * 0.55);
    if (S.fixedLook) S.cam.lookAt(S.fixedLook);
  } else if (S.cam && S.camBase && ((S.folX || 0) || (S.folZ || 0))){
    S.folX *= 0.90; S.folZ *= 0.90;
    if (Math.abs(S.folX) < 0.003) S.folX = 0;
    if (Math.abs(S.folZ) < 0.003) S.folZ = 0;
    S.cam.position.set(S.camBase.x + S.folX * 0.55, S.camBase.y, S.camBase.z + S.folZ * 0.55);
    if (S.fixedLook) S.cam.lookAt(S.fixedLook);
  }
  if (!S.run) aimCam();
  if (S.chips) S.balls.forEach(function(b){
    var ch = S.chips[b.id];
    if (!ch) return;
    var want = b.gone ? '.18' : '1';
    if (ch.style.opacity !== want){ ch.classList.add('b3-chip'); ch.style.opacity = want; }
  });
  if (S.ren) S.ren.render(S.scene, S.cam); else photoDraw();
}
/* the camera is bolted to one spot for the whole match: no tracking, no zoom, no
   shake. the movement the player feels comes from the table itself. */
function aimCam(){ if (S.ren && S.cam && S.fixedLook) S.cam.lookAt(S.fixedLook); }
function camFollow(){ if (S.ren && S.cam && S.fixedLook) S.cam.lookAt(S.fixedLook); }

function shoot(power){
  try { var tc=document.querySelector('.b3-turn'); if(tc) tc.textContent='الكورة اتضربت — استنى ترجعلك'; } catch(e){}
  if (S.run) return;
  snd('cue');
  var c = S.balls[0];
  if (!c || c.gone) return;
  c.vx = Math.cos(S.aim) * power; c.vz = Math.sin(S.aim) * power;
  S.run = true; S.shotT = 0; S.firstHit = null;
  S.cueShot = { t: 0 };
  clockReset();
  if (S.aimLine) S.aimLine.visible = false;
  if (S.ghost) S.ghost.visible = false;
}
function resetRack(){
  if (!S.start) return;
  S.run = false;
  S.balls.forEach(function(b, i){
    b.px = S.start[i].x; b.pz = S.start[i].z;
    b.vx = 0; b.vz = 0; b.gone = false;
    if (b.m){ b.m.visible = true; b.m.position.y = R + 0.0075; }
  });
  S.potted = []; S.turn = 0; S.ballInHand = false;
  S.groups = [null, null]; S.openTable = true; S.firstHit = null;
  if (S.bihTimer){ clearTimeout(S.bihTimer); S.bihTimer = null; }
  if (S.paintTurn) S.paintTurn();
  place(); aimUpdate();
}
function mount(host, ctx){
  MODE = (ctx && ctx.mode) || 'normal';
  DECEL_M = MODE === 'fast' ? 0.62 : (MODE === 'slow' ? 1.7 : 1);
  SHOT_SECS = MODE === 'timed' ? 15 : 0;
  if (!document.getElementById('b3-anim')){
    var st0 = document.createElement('style'); st0.id = 'b3-anim';
    st0.textContent = ''
      + '@keyframes b3pulse{0%,100%{box-shadow:0 0 0 0 rgba(255,231,168,.0),inset 0 0 10px rgba(0,0,0,.45)}50%{box-shadow:0 0 14px 4px rgba(255,231,168,.85),inset 0 0 10px rgba(0,0,0,.45)}}'
      + '.b3-pw-full{animation:b3pulse .7s ease-in-out infinite}'
      + '@keyframes b3pop{0%{transform:scale(.6);opacity:0}60%{transform:scale(1.06);opacity:1}100%{transform:scale(1)}}'
      + '.b3-pop{animation:b3pop .38s cubic-bezier(.2,.9,.3,1.2) both}'
      + '@keyframes b3fall{0%{transform:translateY(-40px) rotate(0);opacity:1}100%{transform:translateY(420px) rotate(540deg);opacity:0}}'
      + '.b3-conf{position:absolute;top:0;width:9px;height:14px;border-radius:2px;animation:b3fall 1.5s linear forwards;z-index:21}'
      + '.b3-chip{transition:opacity .25s, transform .25s}'
      + '.b3-pl{min-width:0}'
      + '@media (max-width:560px){'
      + '.b3-bar{height:52px!important;gap:4px!important;padding:0 4px!important}'
      + '.b3-bar button{width:36px!important;height:36px!important;flex:0 0 36px!important;font-size:13px!important;border-radius:9px!important}'
      + '.b3-pl>div:first-child{width:30px!important;height:30px!important;flex:0 0 30px!important;font-size:10px!important}'
      + '.b3-pl>div:last-child>div:first-child{font-size:11px!important}'
      + '.b3-pl>div:last-child>div:last-child{gap:1px!important}'
      + '.b3-pl span{width:7px!important;height:7px!important;flex:0 0 7px!important}'
      + '.b3-bar>div[style*="flex:1"] i{display:none}'
      + '.b3-turn{font-size:9px!important;padding:1px 5px!important;top:6px!important;border-radius:4px!important;max-width:84px!important;overflow:hidden!important;white-space:nowrap!important}'
      + '}';
    document.head.appendChild(st0);
  }
  var root = el('div','b3-root');
  root.style.cssText = 'position:absolute;inset:0;background:#14533A;overflow:hidden';
  var canvasHost = el('div','b3-canvas');
  canvasHost.style.cssText = 'position:absolute;inset:0 0 0 0';
  root.appendChild(canvasHost);
  /* the perf readout: behind ?perf=1 only, invisible in the normal game */
  if (/[?&]perf=1/.test(location.search + location.hash)){
    var perfEl = el('div', 'b3-perf');
    perfEl.style.cssText = 'position:absolute;bottom:6px;right:6px;z-index:40;font:700 11px ui-monospace,SFMono-Regular,monospace;color:#FFE9A8;background:rgba(0,0,0,.62);border:1px solid rgba(231,181,78,.5);border-radius:6px;padding:3px 7px;direction:ltr;pointer-events:none;white-space:nowrap';
    perfEl.textContent = 'FPS …';
    root.appendChild(perfEl);
    S.perfEl = perfEl;
  }

  /* ---- the bar across the top: two players, their ball rows, the turn dots, two gold buttons ---- */
  var GOLD = 'linear-gradient(180deg,#FFE7A8,#E7B54E 55%,#B8862E)';
  var bar = el('div','b3-bar');
  bar.style.cssText = 'position:absolute;top:0;left:0;right:0;height:68px;display:flex;align-items:center;gap:10px;padding:0 10px;direction:rtl;'
    + 'background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 46%),linear-gradient(180deg,#3d2610 0%,#241406 58%,#170d05 100%);'
    + 'border-bottom:1px solid rgba(212,175,55,.85);'
    + 'box-shadow:inset 0 1px 0 rgba(255,236,180,.55),inset 0 -1px 0 rgba(0,0,0,.6),0 10px 26px rgba(0,0,0,.55);z-index:6';
  function goldBtn(txt, title, fn){
    var b = el('button', null, txt);
    b.title = title;
    b.style.cssText = 'width:52px;height:52px;flex:0 0 52px;border-radius:13px;border:1px solid #7d5f1c;background:'
      + 'linear-gradient(180deg,rgba(255,255,255,.55),rgba(255,255,255,0) 42%),' + GOLD + ';color:#3a2405;font:900 17px Tajawal,sans-serif;'
      + 'box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 -3px 6px rgba(120,78,10,.45),0 3px 10px rgba(0,0,0,.6),0 0 12px rgba(212,175,55,.35)';
    b.addEventListener('click', fn);
    return b;
  }
  function playerBox(name, ids, av){
    var box = el('div','b3-pl');
    box.style.cssText = 'display:flex;align-items:center;gap:7px;min-width:0';
    var a = el('div', null, av);
    a.style.cssText = 'width:44px;height:44px;flex:0 0 44px;border-radius:50%;background:'
      + 'radial-gradient(circle at 32% 26%,rgba(255,240,200,.30),rgba(255,240,200,0) 55%),linear-gradient(160deg,#3b2a12,#12100b);'
      + 'border:2px solid #d4af37;color:#FFE9A8;font:900 13px Tajawal,sans-serif;display:flex;align-items:center;justify-content:center;'
      + 'box-shadow:inset 0 0 0 1px rgba(255,240,190,.35),0 0 12px rgba(212,175,55,.45)';
    var col = el('div');
    col.style.cssText = 'display:flex;flex-direction:column;gap:3px;min-width:0';
    var nmn = el('div', null, name);
    nmn.style.cssText = 'font:800 16px Tajawal,sans-serif;color:#FFE9A8;white-space:nowrap;text-shadow:0 1px 2px rgba(0,0,0,.65)';
    var row = el('div');
    row.style.cssText = 'display:flex;gap:2px';
    var chipMap = {};
    ids.forEach(function(id){
      var c = el('span');
      var cc = ballColour(id);
      c.style.cssText = 'width:20px;height:20px;flex:0 0 20px;border-radius:50%;border:1px solid rgba(255,226,160,.9);' +
        'box-shadow:inset -1px -2px 3px rgba(0,0,0,.45),inset 2px 2px 3px rgba(255,255,255,.6),0 1px 2px rgba(0,0,0,.45);background:' +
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
    chip.style.cssText = 'position:absolute;top:56px;left:50%;transform:translateX(-50%);z-index:7;font:900 15px Tajawal,sans-serif;color:#FFF0C8;background:linear-gradient(180deg,rgba(96,60,20,.95),rgba(56,34,12,.95));border:1px solid #E7B54E;border-radius:999px;padding:5px 16px;box-shadow:0 6px 18px rgba(0,0,0,.55);direction:ltr';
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
  pwWrap.style.cssText = 'position:absolute;right:24px;bottom:78px;width:26px;height:210px;border-radius:14px;border:1px solid rgba(243,197,106,.42);background:rgba(4,10,7,.72);box-shadow:inset 0 2px 10px rgba(0,0,0,.65),0 6px 18px rgba(0,0,0,.45);overflow:hidden;';
  var pwFill = el('div');
  pwFill.style.cssText = 'position:absolute;left:3px;right:3px;bottom:3px;height:0%;border-radius:11px;background:linear-gradient(180deg,#E2453A 0%,#F2C230 45%,#35C46A 100%);background-size:20px 204px;background-position:center bottom;background-repeat:no-repeat;box-shadow:0 0 14px rgba(53,196,106,.45);transition:height .06s linear;';
  pwWrap.appendChild(pwFill);
  var pwTxt = el('div','b3-pwtxt','القوة');
  pwTxt.style.cssText = 'position:absolute;right:18px;bottom:296px;width:38px;text-align:center;font:900 12px Tajawal,sans-serif;color:#F3E3BE;text-shadow:0 2px 6px rgba(0,0,0,.8);';
  var pwPct = el('div','b3-pwpct','0%');
  pwPct.style.cssText = 'position:absolute;right:10px;bottom:34px;width:54px;text-align:center;font:900 19px Tajawal,sans-serif;color:#0B1712;background:linear-gradient(180deg,#FFE9A8,#E7BE63);border-radius:10px;padding:4px 0;box-shadow:0 4px 12px rgba(0,0,0,.5);';
  root.appendChild(pwWrap); root.appendChild(pwTxt); root.appendChild(pwPct);
  function setPw(v){
    S.pw = Math.max(0, Math.min(1, v));
    pwFill.style.height = (S.pw * 96) + '%';
    pwPct.textContent = Math.round(S.pw * 100) + '%';
    if (S.pw >= 0.995) pwWrap.classList.add('b3-pw-full'); else pwWrap.classList.remove('b3-pw-full');
  }
  var pwDrag = false;
  function pwAt(e){
    var r = pwWrap.getBoundingClientRect();
    setPw(1 - (e.clientY - r.top) / r.height);
  }
  /* the bar is a control too: drag it up or down, let go and the ball goes.
     the cloth drag still works exactly as before. */
  pwWrap.style.pointerEvents = 'auto';
  pwWrap.style.touchAction = 'none';
  pwWrap.style.cursor = 'ns-resize';
  pwTxt.style.pointerEvents = 'none';
  var pwActive = false;
  /* the drag follows the finger even when it leaves the bar, and a touch that lands a
     few pixels beside the bar still counts: a thumb is wider than 26px */
  function winMove(e){ if (!pwActive) return; pwAt(e); try{ e.preventDefault(); }catch(x){} }
  function winUp(e){ if (!pwActive) return; pwEnd(e); }
  function pwStart(e){
    if (S.run || S.turn !== 0) return;
    pwActive = true; pwAt(e);
    try { window.addEventListener('pointermove', winMove, true); window.addEventListener('pointerup', winUp, true); } catch(err){}
    try { e.preventDefault(); e.stopPropagation(); } catch(err){}
  }
  root.addEventListener('pointerdown', function(e){
    var r = pwWrap.getBoundingClientRect();
    if (e.clientX >= r.left - 18 && e.clientX <= r.right + 18 && e.clientY >= r.top - 18 && e.clientY <= r.bottom + 18) pwStart(e);
  }, true);
  pwWrap.addEventListener('pointerdown', pwStart);
  /* the same drag for a plain mouse: some browsers and some automation paths deliver
     mousedown/mousemove without a pointerdown, and the bar has to answer both */
  var mouseActive = false;
  function mmove(e){ if (!mouseActive) return; pwAt(e); try{ e.preventDefault(); }catch(x){} }
  function mup(e){
    if (!mouseActive) return;
    mouseActive = false;
    try { window.removeEventListener('mousemove', mmove, true); window.removeEventListener('mouseup', mup, true); } catch(err){}
    var p = S.pw;
    setPw(0);
    if (p > 0.05) shoot(2.6 + p * 5.4);
    try{ e.preventDefault(); e.stopPropagation(); }catch(err){}
  }
  /* and for a finger: touch events are delivered even where pointer events are not,
     which is the path an Android phone actually uses */
  var touchActive = false;
  function tmove(e){ if (!touchActive) return; var t=(e.touches&&e.touches[0])||(e.changedTouches&&e.changedTouches[0]); if(!t) return; pwAt({clientY:t.clientY}); try{ e.preventDefault(); }catch(x){} }
  function tend(e){
    if (!touchActive) return;
    touchActive = false;
    try { window.removeEventListener('touchmove', tmove, true); window.removeEventListener('touchend', tend, true); window.removeEventListener('touchcancel', tend, true); } catch(err){}
    var p = S.pw;
    setPw(0);
    if (p > 0.05) shoot(2.6 + p * 5.4);
    try{ e.preventDefault(); }catch(err){}
  }
  pwWrap.addEventListener('touchstart', function(e){
    if (pwActive || mouseActive || S.run || S.turn !== 0) return;
    var t=(e.touches&&e.touches[0]); if(!t) return;
    touchActive = true; pwAt({clientY:t.clientY});
    try { window.addEventListener('touchmove', tmove, true); window.addEventListener('touchend', tend, true); window.addEventListener('touchcancel', tend, true); } catch(err){}
    try{ e.preventDefault(); }catch(err){}
  }, {passive:false});
  pwWrap.addEventListener('mousedown', function(e){
    if (pwActive || S.run || S.turn !== 0) return;
    mouseActive = true; pwAt(e);
    try { window.addEventListener('mousemove', mmove, true); window.addEventListener('mouseup', mup, true); } catch(err){}
    try{ e.preventDefault(); e.stopPropagation(); }catch(err){}
  });
  function pwEnd(e){
    if (!pwActive) return;
    pwActive = false;
    try { window.removeEventListener('pointermove', winMove, true); window.removeEventListener('pointerup', winUp, true); } catch(err){}
    var p = S.pw;
    setPw(0);
    if (p > 0.05) shoot(2.6 + p * 5.4);
    if (e){ e.preventDefault(); e.stopPropagation(); }
  }
  pwWrap.addEventListener('pointerup', pwEnd);
  pwWrap.addEventListener('pointercancel', pwEnd);


  /* ---- the opponent: a plain shooter, not a genius. it picks a ball of its own
     colour, aims it at a pocket that is not blocked, and hits it with a power that
     matches the distance. miss it and the turn comes back to you ---- */
  S.turn = 0; S.potted = [];
  S.groups = [null, null]; S.openTable = true; S.firstHit = null; S.ballInHand = false;
  var turnChip = null;
  if (!SHOT_SECS){
    turnChip = el('div','b3-turn');
    turnChip.style.cssText = 'position:absolute;top:16px;left:50%;transform:translateX(-50%);z-index:9;font:900 17px Tajawal,sans-serif;color:#3a2405;background:linear-gradient(180deg,#FFE7A8,#E7B54E 60%,#C08E2E);border:1px solid #8a6a24;border-radius:5px;padding:2px 12px;box-shadow:0 2px 6px rgba(0,0,0,.35)';
    root.appendChild(turnChip);
  }
  function say(t){ if (turnChip) turnChip.textContent = t; }
  function paintTurn(){
    /* the turn strip sits on the top edge now, so the row of dots is not needed */
    try { if (S.dots && S.dots[0] && S.dots[0].parentNode) S.dots[0].parentNode.style.visibility = 'hidden'; } catch(e){}
    var g0 = S.groups && S.groups[0];
    if (turnChip) turnChip.textContent = S.turn === 0
      ? ('دورك' + (g0 ? (' · ' + groupName(g0)) : ''))
      : ('دور خصمك...' + (g0 ? (' · ' + groupName(S.groups[1])) : ''));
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
  function setTurn(t){
    S.turn = t; paintTurn();
    if (t !== 1) return;
    setTimeout(cpuTurn, 900);
    /* a watchdog: if the opponent has not hit the ball a few seconds after its turn
       started, it plays again - the table can never sit on "دور الخصم" forever */
    if (S.cpuGuard) clearTimeout(S.cpuGuard);
    S.cpuGuard = setTimeout(function(){
      if (S.on && S.turn === 1 && !S.run) cpuTurn();
    }, 3000);
  }
  function groupOf(id){ return id === 8 ? 'eight' : (id < 8 ? 'solid' : 'stripe'); }
  function groupLeft(g){
    return S.balls.filter(function(b){ return !b.cue && !b.gone && groupOf(b.id) === g; }).length;
  }
  function groupName(g){ return g === 'solid' ? 'مصمت' : (g === 'stripe' ? 'مليّن' : ''); }
  function handOverBall(){
    S.ballInHand = true;
    if (S.onBallInHand) S.onBallInHand();
  }
  /* eight-ball, the way it is actually played:
     - the table is open until the first legal pot names the colours
     - the white in a pocket, or the white touching nothing, is a foul and the other
       side gets the white in hand
     - potting one of your own keeps the turn; anything else passes it
     - the eight only wins after your own colour is cleared, and a scratch on it loses */
  function endShot(){
    if (!S.on) return;
    var potted = S.potted.slice(0); S.potted = [];
    var shooter = S.turn;
    var cuePotted = potted.indexOf(0) >= 0;
    var eightPotted = potted.indexOf(8) >= 0;
    var pottedBalls = potted.filter(function(id){ return id && id !== 8; });
    var foul = cuePotted || (S.firstHit == null);
    var next = 1 - shooter;

    if (eightPotted){
      var g0 = S.groups[shooter];
      var cleared = !!g0 && groupLeft(g0) === 0;
      var won = cleared && !cuePotted;
      if (shooter === 0) showResult(won);
      else say(won ? 'الخصم كسب الماتش' : 'الثمانية بدري · الدور عليك');
      setTimeout(function(){ if (S.on) resetRack(); }, 1800);
      return;
    }
    if (S.openTable && pottedBalls.length && !foul){
      var g = groupOf(pottedBalls[0]);
      S.groups[shooter] = g;
      S.groups[next] = (g === 'solid' ? 'stripe' : 'solid');
      S.openTable = false;
    }
    var mine = S.groups[shooter]
      ? pottedBalls.filter(function(id){ return groupOf(id) === S.groups[shooter]; }).length
      : pottedBalls.length;

    if (foul){
      say(cuePotted ? 'فاول · البيضاء وقعت' : 'فاول · ملمستش كورة');
      setTurn(next);
      if (next === 0) handOverBall();
      else if (S.balls[0].gone) setTimeout(dropCueAtHead, 320);
      return;
    }
    if (!mine){ setTurn(next); return; }
    /* potting its own ball keeps the turn: the opponent has to be told to shoot again,
       it was waiting for a turn change that never came */
    paintTurn();
    if (shooter === 1) setTimeout(cpuTurn, 900);
  }
  S.onEndShot = endShot;
  S.onBallInHand = function(){
    try { say('الكورة في إيدك — دوس على الجوخ عشان تحطها'); } catch(e){}
    if (S.cue) S.cue.visible = false;
    if (S.cueShadow) S.cueShadow.visible = false;
    if (S.aimLine) S.aimLine.visible = false;
    if (S.ghost) S.ghost.visible = false;
    if (S.bihTimer) clearTimeout(S.bihTimer);
    S.bihTimer = setTimeout(function(){
      if (S.on && S.ballInHand){ dropCueAtHead(); try { say('دورك'); } catch(e){} }
    }, 15000);
  };
  S.cpuTurn = cpuTurn;
  S.showResult = showResult;
  S.askStake = askStake;
  function cpuTurn(){
    if (!S.on || S.turn !== 1 || S.run) return;
    var cue = S.balls[0];
    if (!cue || cue.gone){ setTimeout(cpuTurn, 700); return; }
    /* the opponent shoots at its own colour once the colours are named, and at the
       eight only when it has cleared them */
    var want = S.groups[1];
    var targets = S.balls.filter(function(b){
      return !b.cue && !b.gone && b.id !== 8 && (!want || groupOf(b.id) === want);
    });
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
        /* the target's own path to the pocket has to be clear too: a ball inside the
           rack has a neighbour in the way even when the cue can reach it */
        var tblocked = S.balls.some(function(o){
          if (o === t || o === cue || o.gone) return false;
          var ox = o.px - t.px, oz = o.pz - t.pz;
          var proj = ox*ux + oz*uz;
          if (proj <= 0 || proj >= dp) return false;
          return Math.abs(ox*(-uz) + oz*ux) < R*1.9;
        });
        if (tblocked) return;
        var score = cut*2 - dp*0.5 - dc*0.2;
        if (!best || score > best.score) best = { score:score, aim:Math.atan2(dcz, dcx), dist:dc + dp, cut:cut, target:t.id, pocket:[p.x, p.z] };
      });
    });
    if (!best){
      /* nothing clean: with the rack still standing the opponent breaks it open
         instead of handing the turn over for free */
      var rack = S.balls.filter(function(b){ return !b.cue && !b.gone; });
      if (rack.length > 6){
        var cx = 0, cz = 0;
        rack.forEach(function(b){ cx += b.px; cz += b.pz; });
        cx /= rack.length; cz /= rack.length;
        S.aim = Math.atan2(cz - cue.pz, cx - cue.px); aimUpdate();
        setPw(0.85);
        setTimeout(function(){ if (S.on && S.turn === 1 && !S.run){ shoot(3.4 + 0.85*8.6); setPw(0); } }, 650);
        return;
      }
      say('الخصم مالوش ضربة');
      setTimeout(function(){ if (S.on && S.turn === 1) setTurn(0); }, 800);
      return;
    }
    S.aim = best.aim; aimUpdate();
    S.lastCpu = { aim:best.aim, cut:best.cut, dist:best.dist, target:best.target, pocket:best.pocket };
    var pw = Math.max(0.16, Math.min(0.45, 0.14 + best.dist*0.07));
    setPw(pw);
    setTimeout(function(){
      if (!S.on || S.turn !== 1 || S.run) return;
      shoot(2.6 + pw*5.4); setPw(0);
    }, 650);
  }
  paintTurn();
  /* the build number is a debug badge, not part of the table */
  try { var _gv = document.querySelector('.game-ver'); if (_gv) _gv.style.display = 'none'; } catch(e){}

  /* ---- coins: the match is played for a stake. the balance is the server's; this
     only asks it to open a ticket before the first shot and settle once at the end ---- */
  var API = window.CafeGames || {};
  S.stake = 0; S.matchOver = false;
  function showResult(win){
    if (S.matchOver) return;
    S.matchOver = true;
    var st = Number(S.stake) || 0;
    var amt = win ? (st + Math.floor(st * 50 / 100)) : st;
    try { if (API.settleGame) API.settleGame('billiards3d', 'medium', win ? 'win' : 'lose', st); } catch(e){}
    var back = el('div','b3-res');
    back.style.cssText = 'position:absolute;inset:0;z-index:20;display:flex;align-items:center;justify-content:center;background:rgba(12,8,4,.74)';
    var card = el('div');
    card.style.cssText = 'min-width:290px;padding:24px 28px;border-radius:18px;text-align:center;direction:rtl;background:linear-gradient(180deg,#3d2611,#1d1208);border:2px solid #E7B54E;box-shadow:0 18px 44px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.25)';
    var t = el('div', null, win ? 'كسبت' : 'خسرت');
    t.style.cssText = 'font:900 32px Tajawal,sans-serif;color:' + (win ? '#7BE39A' : '#FF8A7A') + ';text-shadow:0 2px 12px rgba(0,0,0,.6)';
    var m = el('div', null, (win ? '+ ' : '− ') + amt + ' كوينز');
    m.style.cssText = 'margin-top:10px;font:900 24px Tajawal,sans-serif;color:#FFE9A8';
    var sub = el('div', null, st ? (win ? ('دخلت بـ ' + st + ' وخدت ' + amt) : ('دخلت بـ ' + st + ' وضاعوا')) : 'ماتش تدريب');
    sub.style.cssText = 'margin-top:8px;font:700 13px Tajawal,sans-serif;color:#E8D6AE;opacity:.92';
    var again = el('button', null, 'لعبة جديدة');
    again.style.cssText = 'margin-top:18px;padding:11px 24px;border-radius:12px;border:1px solid #8a6a24;background:linear-gradient(180deg,#FFE7A8,#E7B54E 55%,#B8862E);color:#3a2405;font:900 15px Tajawal,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.6)';
    again.addEventListener('click', function(){
      try { back.parentNode.removeChild(back); } catch(e){}
      S.matchOver = false; resetRack(); askStake();
    });
    card.className = 'b3-pop';
    card.appendChild(t); card.appendChild(m); card.appendChild(sub); card.appendChild(again);
    back.appendChild(card); root.appendChild(back);
    if (win){
      var cols = ['#E7B54E','#FFE7A8','#7BE39A','#FF8A7A','#8FD8A8'];
      for (var ci = 0; ci < 22; ci++){
        var cf = el('i','b3-conf');
        cf.style.left = (Math.random()*100) + '%';
        cf.style.background = cols[ci % cols.length];
        cf.style.animationDelay = (Math.random()*0.5) + 's';
        back.appendChild(cf);
      }
    }
  }
  function startMatch(st){
    S.stake = Number(st) || 0;
    S.matchOver = false;
    paintTurn();
    say(S.stake ? ('دورك · الدخول ' + S.stake) : 'دورك · تدريب');
  }
  function askStake(){
    if (!API.pickStake){ startMatch(0); return; }
    try {
      API.pickStake('billiards3d', 'medium', function(st){
        if (st && API.chargeEntry && !API.chargeEntry(st)){
          try { API.notice && API.notice('الكوينز مش كفاية'); } catch(e){}
          startMatch(0); return;
        }
        startMatch(st);
      });
    } catch(e){ startMatch(0); }
  }

  host.appendChild(root);
  try {
    var surf;
    if (PHOTO.on){
      /* the table is the photograph; only the balls, the cue and the aim line are drawn */
      photoInit(canvasHost);
      S.photoMode = true;
      surf = PH.cv;
    } else {
      build();
      canvasHost.appendChild(S.ren.domElement);
      S.ren.domElement.style.cssText = 'width:100%;height:100%;display:block;touch-action:none';
      S.balls.forEach(function(b){ b.px = b.m.position.x; b.pz = b.m.position.z; });
      surf = S.ren.domElement;
    }
    S.on = true; S.t = performance.now();
    setTimeout(function(){ resize(); }, 40);
    window.addEventListener('resize', resize);
    /* one gesture does everything, the way a phone pool game feels: the finger is the
       butt of the cue. dragging around the white turns the shot, pulling the finger away
       from the white loads the power, lifting the finger hits the ball. */
    function clothAt(cx, cy, r){
      if (S.photoMode){ var pt = screenToTable(cx - r.left, cy - r.top); return pt ? [pt[0], pt[1]] : null; }
      return pickCloth(cx - r.left, cy - r.top, r);
    }
    var drag = null, dragFrom = null;
    surf.addEventListener('pointerdown', function(e){
      if (S.run || S.turn !== 0) return;
      var r = surf.getBoundingClientRect();
      if (S.ballInHand){
        var spot = clothAt(e.clientX, e.clientY, r);
        if (spot){
          if (S.bihTimer) clearTimeout(S.bihTimer);
          setCueBall(spot[0], spot[1]);
          /* the tap that puts the ball down is not a shot: the same finger lifting
             must not send it off at zero power */
          S._bihT = Date.now();
          try { var tc2=document.querySelector('.b3-turn'); if(tc2) tc2.textContent='الكورة اتحطت — اسحب على الجوخ وحدد القوة'; } catch(x){}
        }
        e.preventDefault();
        return;
      }
      drag = true;
      dragFrom = { x: e.clientX, y: e.clientY, h: r.height };
      try { surf.setPointerCapture(e.pointerId); } catch(err){}
      var p0 = clothAt(e.clientX, e.clientY, r), c0 = S.balls[0];
      if (p0 && c0){
        var d0 = Math.hypot(p0[0] - c0.px, p0[1] - c0.pz);
        if (d0 > 0.05) S.aim = Math.atan2(c0.pz - p0[1], c0.px - p0[0]);
        dragFrom = { x: e.clientX, y: e.clientY, h: r.height };
        setPw(0);
        aimUpdate();
      }
      e.preventDefault();
    });
    surf.addEventListener('pointermove', function(e){
      if (!drag) return;
      var r = surf.getBoundingClientRect(), c0 = S.balls[0];
      var pt = clothAt(e.clientX, e.clientY, r);
      if (!pt || !c0) return;
      var dx = c0.px - pt[0], dz = c0.pz - pt[1];
      var d = Math.hypot(dx, dz);
      /* the direction is where the finger points the cue, not where it touches */
      if (d > 0.05) S.aim = Math.atan2(dz, dx);
      /* the power is how far the finger has been pulled back from where it landed, as a
         share of the screen height: 38% of the height is a full break, wherever on the
         table the white happens to be */
      var pulled = dragFrom ? Math.hypot(e.clientX - dragFrom.x, e.clientY - dragFrom.y) : 0;
      var hRef = (dragFrom && dragFrom.h) || r.height || 400;
      setPw(Math.max(0, Math.min(1, (pulled - 6) / (hRef * 0.38))));
      aimUpdate();
      e.preventDefault();
    });
    function endDrag(e){
      if (!drag) return;
      drag = null;
      if (S._bihT && Date.now() - S._bihT < 450){ S._bihT = 0; setPw(0); return; }
      var pw = S.pw;
      setPw(0);
      if (pw > 0.05){ shoot(2.6 + pw * 5.4); }
      if (e) e.preventDefault();
    }
    surf.addEventListener('pointerup', endDrag);
    surf.addEventListener('pointercancel', endDrag);
    aimUpdate();
    loop();
    setTimeout(askStake, 260);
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
window.Billiards3D = { state: S, cpu: function(){ try { if (S.cpuTurn) S.cpuTurn(); } catch(e){} },
  place: function(x,z){ try { return setCueBall(x,z); } catch(e){ return 'err:'+e; } },
  pick: function(cx,cy){ try { var c=S.ren&&S.ren.domElement; if(!c) return 'nocanvas'; var r=c.getBoundingClientRect(); return pickCloth(cx-r.left, cy-r.top, r); } catch(e){ return 'err:'+e; } },
  hit: function(a, p){ try { S.aim = a; shoot(p); return true; } catch(e){ return String(e); } },
  limits: function(){ return { W: W, H: H, halfW: S.halfW, halfH: S.halfH, potR: POT_R, mouthR: MOUTH_R, maxv: MAXV }; } };
})();
