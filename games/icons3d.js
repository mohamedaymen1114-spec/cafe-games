/* أيقونات شاشة اللعبة: مجسّمة بthree.js (دهب ولمعة) وبتتحوّل صور مرة واحدة. */
(function(){
'use strict';
var cache = null;
function gold(){ return new THREE.MeshStandardMaterial({ color:0xFFD24A, metalness:0.25, roughness:0.16, emissive:0x7A4E00, emissiveIntensity:0.28 }); }
function darkGold(){ return new THREE.MeshStandardMaterial({ color:0xC9922B, metalness:0.22, roughness:0.26, emissive:0x5A3600, emissiveIntensity:0.22 }); }
function coinMesh(){
  var g = new THREE.Mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.16, 48), gold());
  g.rotation.x = Math.PI/2;
  var inner = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 16, 40), darkGold());
  inner.position.z = 0.09;
  var grp = new THREE.Group(); grp.add(g); grp.add(inner);
  return grp;
}
function trophyMesh(){
  var grp = new THREE.Group();
  var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.30, 0.66, 40, 1, true), gold());
  cup.material.side = THREE.DoubleSide;
  cup.position.y = 0.30; grp.add(cup);
  var lip = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 14, 40), gold());
  lip.rotation.x = Math.PI/2; lip.position.y = 0.63; grp.add(lip);
  var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.30, 20), darkGold());
  stem.position.y = -0.10; grp.add(stem);
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.40, 0.14, 32), darkGold());
  base.position.y = -0.31; grp.add(base);
  for (var s=-1;s<=1;s+=2){
    var h = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.045, 12, 26, Math.PI), gold());
    h.position.set(s*0.62, 0.34, 0);
    h.rotation.z = s*Math.PI/2;
    grp.add(h);
  }
  return grp;
}
function tokenMesh(){
  var grp = new THREE.Group();
  var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.14, 40), gold());
  disc.rotation.x = Math.PI/2; grp.add(disc);
  var tri = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.30, 0.10, 3), darkGold());
  tri.rotation.x = Math.PI/2; tri.rotation.z = -Math.PI/2; tri.position.z = 0.12; grp.add(tri);
  return grp;
}
function podiumMesh(){
  var grp = new THREE.Group();
  var hs = [0.62, 0.95, 0.46];
  for (var i=0;i<3;i++){
    var b = new THREE.Mesh(new THREE.BoxGeometry(0.52, hs[i], 0.62), i===1 ? gold() : darkGold());
    b.position.set((i-1)*0.56, -0.62 + hs[i]/2, 0);
    grp.add(b);
    var num = new THREE.Mesh(new THREE.TorusGeometry(0.10, 0.032, 8, 18), new THREE.MeshStandardMaterial({color:0x3A2A08, roughness:0.7}));
    num.position.set((i-1)*0.56, -0.62 + hs[i] + 0.12, 0.33);
    grp.add(num);
  }
  return grp;
}
function stackMesh(){
  var grp = new THREE.Group();
  for (var i=0;i<3;i++){
    var c = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.15, 40), i===2 ? gold() : darkGold());
    c.rotation.x = Math.PI/2;
    c.position.set(0, -0.30 + i*0.30, -0.05*i);
    grp.add(c);
  }
  var plus1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.06), gold());
  plus1.position.set(0, -0.30+0.30, 0.30); grp.add(plus1);
  var plus2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.06), gold());
  plus2.position.set(0, -0.30+0.30, 0.30); grp.add(plus2);
  return grp;
}


function walletMesh(){
  var grp = new THREE.Group();
  var body = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.95, 0.28), new THREE.MeshStandardMaterial({color:0x8B3A2A, roughness:0.55, metalness:0.15}));
  grp.add(body);
  var flap = new THREE.Mesh(new THREE.BoxGeometry(1.20, 0.34, 0.10), new THREE.MeshStandardMaterial({color:0x6E2A1E, roughness:0.6, metalness:0.1}));
  flap.position.set(0, 0.30, 0.20); grp.add(flap);
  var clasp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.20, 0.12), gold());
  clasp.position.set(0, 0.28, 0.26); grp.add(clasp);
  for (var i=0;i<3;i++){
    var c = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.07, 26), gold());
    c.rotation.x = Math.PI/2; c.rotation.z = 0.2*i;
    c.position.set(-0.30 + i*0.30, 0.60 - i*0.06, 0.10);
    grp.add(c);
  }
  return grp;
}
function controllerMesh(){
  var grp = new THREE.Group();
  var mat = new THREE.MeshStandardMaterial({color:0x3A63E8, roughness:0.35, metalness:0.25});
  var body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 0.34), mat);
  body.geometry.translate(0,0,0); grp.add(body);
  for (var s=-1;s<=1;s+=2){
    var grip = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), mat);
    grip.position.set(s*0.70, -0.16, 0); grip.scale.set(1, 0.9, 0.9); grp.add(grip);
  }
  var d = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.11, 0.10), gold()); d.position.set(-0.42, 0.06, 0.20); grp.add(d);
  var d2 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.10), gold()); d2.position.set(-0.42, 0.06, 0.20); grp.add(d2);
  [[0.34,0.10],[0.50,0.10],[0.42,0.24]].forEach(function(pp){
    var b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), gold());
    b.position.set(pp[0], pp[1], 0.21); grp.add(b);
  });
  return grp;
}
function trophyBigMesh(){
  var grp = new THREE.Group();
  var cup = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.34, 0.78, 32, 1, false), gold());
  cup.position.y = 0.30; grp.add(cup);
  var rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.075, 14, 40), darkGold());
  rim.rotation.x = Math.PI/2; rim.position.y = 0.69; grp.add(rim);
  for (var s=-1;s<=1;s+=2){
    var h = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 12, 26, Math.PI*1.1), gold());
    h.position.set(s*0.66, 0.34, 0); h.rotation.y = Math.PI/2; h.rotation.z = s>0 ? -0.5 : 0.5; grp.add(h);
  }
  var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.28, 18), darkGold());
  stem.position.y = -0.24; grp.add(stem);
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.16, 30), darkGold());
  base.position.y = -0.46; grp.add(base);
  return grp;
}


function gearMesh(){
  var grp = new THREE.Group();
  var body = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.26, 32), gold());
  body.rotation.x = Math.PI/2; grp.add(body);
  for (var i=0;i<8;i++){
    var t = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, 0.24), gold());
    var a = i/8*Math.PI*2;
    t.position.set(Math.cos(a)*0.70, Math.sin(a)*0.70, 0);
    t.rotation.z = a; grp.add(t);
  }
  var hole = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.30, 24), new THREE.MeshStandardMaterial({color:0x3A2A08, roughness:0.8, metalness:0.2}));
  hole.rotation.x = Math.PI/2; hole.position.z = 0.02; grp.add(hole);
  return grp;
}


function chestMesh(){
  var grp = new THREE.Group();
  var wood = new THREE.MeshStandardMaterial({color:0x8B4A22, roughness:0.55, metalness:0.1});
  var base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.62, 0.85), wood);
  base.position.y = -0.28; grp.add(base);
  var lid = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.35, 24, 1, false, 0, Math.PI), wood);
  lid.rotation.z = Math.PI/2; lid.rotation.y = 0; lid.position.set(0, 0.06, -0.42); grp.add(lid);
  [[-0.62],[0.62]].forEach(function(x){
    var band = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.90), gold());
    band.position.set(x[0], -0.28, 0); grp.add(band);
  });
  var lock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.24, 0.10), gold());
  lock.position.set(0, -0.16, 0.45); grp.add(lock);
  for (var i=0;i<5;i++){
    var c = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.20, 0.07, 22), gold());
    c.rotation.x = Math.PI/2;
    c.position.set(-0.42 + i*0.21, 0.30 + (i%2)*0.10, 0.10 - (i%3)*0.10);
    grp.add(c);
  }
  return grp;
}
function gaugeMesh(){
  var grp = new THREE.Group();
  var face = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.18, 40), new THREE.MeshStandardMaterial({color:0xF7F1E0, roughness:0.5, metalness:0.05}));
  face.rotation.x = Math.PI/2; grp.add(face);
  var rim = new THREE.Mesh(new THREE.TorusGeometry(0.80, 0.09, 14, 44), gold());
  grp.add(rim);
  var needle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), new THREE.MeshStandardMaterial({color:0xD22B2B, roughness:0.4, metalness:0.2}));
  needle.position.set(0.12, 0.26, 0.14); needle.rotation.z = -0.6; grp.add(needle);
  var hub = new THREE.Mesh(new THREE.SphereGeometry(0.10, 16, 12), gold());
  hub.position.z = 0.16; grp.add(hub);
  for (var i=0;i<5;i++){
    var tick = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), darkGold());
    var a = -Math.PI*0.75 + i*Math.PI*0.375;
    tick.position.set(Math.cos(a)*0.58, Math.sin(a)*0.58, 0.12);
    tick.rotation.z = -a; grp.add(tick);
  }
  return grp;
}
function hourglassMesh(){
  var grp = new THREE.Group();
  var glass = new THREE.MeshStandardMaterial({color:0xBFE6FF, roughness:0.15, metalness:0.1, transparent:true, opacity:0.55});
  var top = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.12, 0.52, 26), glass);
  top.position.y = 0.30; grp.add(top);
  var bot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.52, 0.52, 26), glass);
  bot.position.y = -0.30; grp.add(bot);
  var sandT = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.34, 22), gold());
  sandT.position.y = 0.28; sandT.rotation.x = Math.PI; grp.add(sandT);
  var sandB = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.26, 22), gold());
  sandB.position.y = -0.42; grp.add(sandB);
  [[0.58],[-0.58]].forEach(function(y){
    var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.12, 26), darkGold());
    cap.position.y = y[0]; grp.add(cap);
  });
  for (var i=0;i<3;i++){
    var post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.18, 10), gold());
    var a = i/3*Math.PI*2;
    post.position.set(Math.cos(a)*0.50, 0, Math.sin(a)*0.50); grp.add(post);
  }
  return grp;
}
function laurelMesh(){
  var grp = new THREE.Group();
  for (var sgn=-1;sgn<=1;sgn+=2){
    for (var i=0;i<6;i++){
      var a = -1.15 + i*0.38;
      var leaf = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), i%2 ? gold() : darkGold());
      leaf.scale.set(0.45, 1.0, 0.28);
      leaf.position.set(sgn*(0.52 + Math.sin(a)*0.34), -0.55 + i*0.24, 0);
      leaf.rotation.z = sgn*(0.5 + i*0.12);
      grp.add(leaf);
    }
    var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.35, 10), darkGold());
    stem.position.set(sgn*0.56, -0.02, 0); stem.rotation.z = sgn*0.20; grp.add(stem);
  }
  var star = starMesh(0.26, 0.10); star.position.set(0, 0.42, 0); grp.add(star);
  return grp;
}

function clipboardMesh(){
  var grp = new THREE.Group();
  var board = new THREE.Mesh(new THREE.BoxGeometry(1.02, 1.30, 0.12), new THREE.MeshStandardMaterial({color:0x8B5A2B, roughness:0.6, metalness:0.1}));
  grp.add(board);
  var paper = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.06, 0.05), new THREE.MeshStandardMaterial({color:0xFBF7EA, roughness:0.75, metalness:0.02}));
  paper.position.set(0, -0.04, 0.09); grp.add(paper);
  var clip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.20), gold());
  clip.position.set(0, 0.64, 0.06); grp.add(clip);
  for (var i=0;i<3;i++){
    var tick = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.030, 8, 16, Math.PI*1.3), new THREE.MeshStandardMaterial({color:0x22A552, roughness:0.4, metalness:0.2}));
    tick.position.set(-0.26, 0.30 - i*0.32, 0.13); tick.rotation.z = 1.9; grp.add(tick);
    var line = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.055, 0.04), new THREE.MeshStandardMaterial({color:0x9AA6A0, roughness:0.8}));
    line.position.set(0.10, 0.30 - i*0.32, 0.13); grp.add(line);
  }
  return grp;
}
function medalMesh(){
  var grp = new THREE.Group();
  var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 40), gold());
  disc.rotation.x = Math.PI/2; disc.position.y = -0.15; grp.add(disc);
  var star = new THREE.Mesh(new THREE.SphereGeometry(0.20, 18, 14), darkGold());
  star.position.set(0, -0.15, 0.12); grp.add(star);
  for (var s=-1;s<=1;s+=2){
    var rib = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.60, 0.06), new THREE.MeshStandardMaterial({color:0x9E2B25, roughness:0.6, metalness:0.1}));
    rib.position.set(s*0.20, 0.55, -0.02);
    rib.rotation.z = s*0.22;
    grp.add(rib);
  }
  return grp;
}

function starShape(outer, inner, points){
  var sh = new THREE.Shape();
  for (var i=0;i<points*2;i++){
    var r = i%2 ? inner : outer;
    var a = -Math.PI/2 + i*Math.PI/points;
    var x = Math.cos(a)*r, y = Math.sin(a)*r;
    if (i===0) sh.moveTo(x,y); else sh.lineTo(x,y);
  }
  sh.closePath();
  return sh;
}
function starMesh(size, depth){
  var geo = new THREE.ExtrudeGeometry(starShape(size, size*0.45, 5), {depth: depth, bevelEnabled:true, bevelThickness:0.03, bevelSize:0.03, bevelSegments:2});
  geo.center();
  return new THREE.Mesh(geo, gold());
}

function starsMesh(){
  var grp = new THREE.Group();
  var mid = starMesh(0.46, 0.16); mid.position.set(0, 0.24, 0); grp.add(mid);
  var l = starMesh(0.32, 0.12); l.position.set(-0.62, -0.10, -0.02); l.rotation.z = 0.25; grp.add(l);
  var r = starMesh(0.32, 0.12); r.position.set(0.62, -0.10, -0.02); r.rotation.z = -0.25; grp.add(r);
  return grp;
}
function swordsMesh(){
  var grp = new THREE.Group();
  for (var s=-1;s<=1;s+=2){
    var blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.30, 0.05), gold());
    blade.position.set(s*0.22, 0.10, 0);
    blade.rotation.z = s*0.35;
    grp.add(blade);
    var hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.28, 14), darkGold());
    hilt.position.set(s*0.42, -0.62, 0);
    hilt.rotation.z = s*0.35;
    grp.add(hilt);
  }
  return grp;
}
function seasonMesh(){
  var grp = new THREE.Group();
  var ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.11, 18, 44), gold());
  grp.add(ring);
  var inner = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.07, 14, 34), darkGold());
  inner.position.z = 0.05; grp.add(inner);
  var gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), darkGold());
  gem.position.z = 0.10; grp.add(gem);
  return grp;
}

function build(){
  if (cache) return cache;
  try { return buildInner(); } catch(e){ try { window.__iconErr = String(e && e.message || e); } catch(x){} return null; }
}
function buildInner(){
  if (cache) return cache;
  if (!window.THREE) return null;
  var size = 132;
  var cv = document.createElement('canvas');
  var ren;
  try { ren = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:true, preserveDrawingBuffer:true }); }
  catch(e){ return null; }
  ren.setPixelRatio(1); ren.setSize(size, size, false);
  ren.shadowMap.enabled = true;
  ren.setClearColor(0x000000, 0);
  if (THREE.ACESFilmicToneMapping){ ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12; }
  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
  cam.position.set(-1.15, 1.05, 3.75); cam.lookAt(0, -0.05, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 1.35));
  scene.add(new THREE.HemisphereLight(0xFFF6E0, 0x2A3F8F, 0.9));
  var key = new THREE.DirectionalLight(0xFFFFFF, 3.4); key.position.set(-2.8, 3.6, 3.2); scene.add(key);
  var spec = new THREE.PointLight(0xFFFFFF, 2.6, 12); spec.position.set(-1.9, 2.1, 3.0); scene.add(spec);
  var fill = new THREE.DirectionalLight(0x9FC0FF, 0.55); fill.position.set(3.0, -0.4, 2.0); scene.add(fill);
  var rim = new THREE.DirectionalLight(0xFFD98A, 0.9); rim.position.set(1.6, 2.0, -3.0); scene.add(rim);
  var out = {};
  function shot(name, obj, rot){
    obj.rotation.set(rot[0], rot[1], rot[2]);
    scene.add(obj);
    ren.render(scene, cam);
    out[name] = cv.toDataURL('image/png');
    scene.remove(obj);
  }
  shot('coin', chestMesh(), [0.10, -0.28, 0.05]);
  shot('trophy', gaugeMesh(), [0.12, -0.22, 0.04]);
  shot('plays', hourglassMesh(), [0.10, -0.20, 0.04]);
  shot('rank', podiumMesh(), [0.14, -0.40, 0.02]);
  shot('buy', walletMesh(), [0.10, -0.32, 0.05]);
  shot('missions', clipboardMesh(), [0.10, -0.30, 0.05]);
  shot('badges', trophyBigMesh(), [0.10, -0.28, 0.05]);
  shot('top', starMesh(0.78, 0.26), [0.10, -0.18, 0.05]);
  shot('challenge', swordsMesh(), [0.10, -0.32, 0.05]);
  shot('season', laurelMesh(), [0.10, -0.22, 0.04]);
  shot('gear', gearMesh(), [0.10, -0.25, 0.04]);
  try { ren.dispose(); } catch(e){}
  cache = out;
  return out;
}
window.CafeIcons3D = { build: build };
})();
