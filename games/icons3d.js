/* أيقونات شاشة اللعبة: مجسّمة بthree.js (دهب ولمعة) وبتتحوّل صور مرة واحدة. */
(function(){
'use strict';
var cache = null;
function gold(){ return new THREE.MeshStandardMaterial({ color:0xFFCB5A, metalness:0.45, roughness:0.28, emissive:0x3a2400, emissiveIntensity:0.5 }); }
function darkGold(){ return new THREE.MeshStandardMaterial({ color:0xE39B33, metalness:0.4, roughness:0.36, emissive:0x2a1800, emissiveIntensity:0.4 }); }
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
  var m = gold();
  var b1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.55, 0.44), m); b1.position.set(-0.52, -0.22, 0);
  var b2 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.95, 0.44), m); b2.position.set(0, -0.02, 0);
  var b3 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.72, 0.44), m); b3.position.set(0.52, -0.13, 0);
  grp.add(b1); grp.add(b2); grp.add(b3);
  var star = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), darkGold());
  star.position.set(0, 0.62, 0); grp.add(star);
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

function clipboardMesh(){
  var grp = new THREE.Group();
  var board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.25, 0.10), gold());
  board.position.y = -0.05; grp.add(board);
  var clip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.20, 0.16), darkGold());
  clip.position.set(0, 0.62, 0.04); grp.add(clip);
  for (var i=0;i<3;i++){
    var line = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.075, 0.05), darkGold());
    line.position.set(0, 0.24 - i*0.30, 0.08); grp.add(line);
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
function starsMesh(){
  var grp = new THREE.Group();
  var sizes = [0.34, 0.46, 0.34];
  for (var i=0;i<3;i++){
    var star = new THREE.Mesh(new THREE.SphereGeometry(sizes[i], 20, 14), i===1 ? gold() : darkGold());
    star.position.set((i-1)*0.62, i===1 ? 0.22 : -0.02, 0);
    grp.add(star);
  }
  var base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.10, 40), darkGold());
  base.rotation.x = Math.PI/2; base.position.y = -0.62; grp.add(base);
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
  try { ren = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:false, preserveDrawingBuffer:true }); }
  catch(e){ return null; }
  ren.setPixelRatio(1); ren.setSize(size, size, false);
  ren.shadowMap.enabled = true;
  ren.setClearColor(0x2b1e08, 1);
  if (THREE.ACESFilmicToneMapping){ ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.12; }
  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(32, 1, 0.1, 30);
  cam.position.set(0, 0.55, 5.2); cam.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 1.15));
  var key = new THREE.DirectionalLight(0xFFF4D8, 3.2); key.position.set(2.6, 3.4, 4.0); scene.add(key);
  var fill = new THREE.DirectionalLight(0x8FE0B8, 1.1); fill.position.set(-3.2, 0.6, 2.4); scene.add(fill);
  var rim = new THREE.DirectionalLight(0xFFD98A, 1.4); rim.position.set(-1.4, 2.4, -3.2); scene.add(rim);
  var out = {};
  function shot(name, obj, rot){
    obj.rotation.set(rot[0], rot[1], rot[2]);
    scene.add(obj);
    ren.render(scene, cam);
    out[name] = cv.toDataURL('image/png');
    scene.remove(obj);
  }
  shot('coin', coinMesh(), [0.18, -0.35, 0.10]);
  shot('trophy', trophyMesh(), [0.10, -0.35, 0.05]);
  shot('plays', tokenMesh(), [0.14, -0.30, 0.08]);
  shot('rank', podiumMesh(), [0.14, -0.40, 0.02]);
  shot('buy', stackMesh(), [0.20, -0.38, 0.06]);
  shot('missions', clipboardMesh(), [0.10, -0.30, 0.05]);
  shot('badges', medalMesh(), [0.12, -0.28, 0.04]);
  shot('top', starsMesh(), [0.14, -0.34, 0.03]);
  shot('challenge', swordsMesh(), [0.10, -0.32, 0.05]);
  shot('season', seasonMesh(), [0.22, -0.30, 0.05]);
  try { ren.dispose(); } catch(e){}
  cache = out;
  return out;
}
window.CafeIcons3D = { build: build };
})();
