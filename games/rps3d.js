/* أجسام حجر ورقة مقص بترسم بـthree.js مرة واحدة عند أول فتح للعبة، وتتحول لصور.
   القاعدة: مفيش رموز فلات مكان اللعب — الحجر حجر، والورقة ورقة، والمقص مقص بمعدن ولمعة. */
(function(){
'use strict';
var cache = null;
function noisyRock(){
  /* rough stone: 80 chipped facets, every corner pushed its own way, squashed so it
     sits on a flat base and never reads as a polished gem */
  var g = new THREE.IcosahedronGeometry(1, 1);
  var pos = g.attributes.position;
  var seen = {};
  for (var i=0;i<pos.count;i++){
    var x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    var key = x.toFixed(3)+'|'+y.toFixed(3)+'|'+z.toFixed(3);
    if (!(key in seen)) seen[key] = { k:0.72 + Math.random()*0.52, ax:0.94 + Math.random()*0.18, az:0.92 + Math.random()*0.16 };
    var v = seen[key], k = v.k;
    var yy = y*k;
    if (yy < -0.58) yy = -0.58 + (yy + 0.58)*0.18;
    pos.setXYZ(i, x*k*1.12*v.ax, yy*0.84, z*k*1.02*v.az);
  }
  g.computeVertexNormals();
  return g;
}
function grainTexture(){
  /* speckled stone grain: used as colour map and bump map so the surface is rough */
  var c = document.createElement('canvas'); c.width = c.height = 256;
  var g = c.getContext('2d');
  g.fillStyle = '#8C8378'; g.fillRect(0,0,256,256);
  for (var i=0;i<11000;i++){
    var v = Math.floor(88 + Math.random()*84);
    g.fillStyle = 'rgba('+v+','+(v-7)+','+(v-16)+','+(0.20 + Math.random()*0.55)+')';
    g.beginPath(); g.arc(Math.random()*256, Math.random()*256, 0.4 + Math.random()*2.3, 0, 6.2832); g.fill();
  }
  var t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2.2, 2.2);
  return t;
}
function paperSheet(){
  var g = new THREE.PlaneGeometry(1.5, 1.9, 24, 30);
  var pos = g.attributes.position;
  for (var i=0;i<pos.count;i++){
    var x=pos.getX(i), y=pos.getY(i);
    var bend = Math.cos(x*1.5)*0.16 + Math.sin(y*2.2)*0.05;
    pos.setZ(i, bend);
    pos.setX(i, x*(1 + 0.05*Math.cos(y*2.0)));
  }
  g.computeVertexNormals();
  return g;
}
function blade(){
  var g = new THREE.BoxGeometry(0.19, 2.05, 0.055, 1, 12, 1);
  var pos = g.attributes.position;
  for (var i=0;i<pos.count;i++){
    var y = pos.getY(i);
    var taper = 1 - Math.max(0, (y+1.02)/2.05)*0.62;
    pos.setX(i, pos.getX(i)*taper);
    pos.setZ(i, pos.getZ(i)*(0.55 + 0.45*taper));
  }
  g.computeVertexNormals();
  return g;
}
function scissorsGroup(){
  var grp = new THREE.Group();
  var steel = new THREE.MeshStandardMaterial({ color:0xD8DEE6, metalness:0.30, roughness:0.42, envMapIntensity:0.6 });
  var gold  = new THREE.MeshStandardMaterial({ color:0xD8A24A, metalness:0.95, roughness:0.28, envMapIntensity:1.1 });
  for (var s=-1;s<=1;s+=2){
    var arm = new THREE.Group();
    var b = new THREE.Mesh(blade(), steel);
    b.position.set(0, 0.78, 0);
    b.rotation.z = s*0.58;   /* blades open into a V */
    arm.add(b);
    var shank = new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.95,16), gold);
    shank.position.set(s*0.20, -0.52, 0);
    shank.rotation.z = s*0.30;
    arm.add(shank);
    var ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.062, 18, 34), gold);
    ring.position.set(s*0.44, -1.12, 0);
    ring.rotation.x = Math.PI/2;
    arm.add(ring);
    arm.rotation.z = -s*0.06;
    grp.add(arm);
  }
  var pin = new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.16,18), gold);
  pin.rotation.x = Math.PI/2;
  grp.add(pin);
  grp.rotation.z = Math.PI*0.06;
  return grp;
}

/* ===== أيدي 3D ===== */
function handGroup(pose){
  var grp = new THREE.Group();
  var skin = new THREE.MeshStandardMaterial({ color:0xE9B78C, roughness:0.58, metalness:0.03 });
  var skin2 = new THREE.MeshStandardMaterial({ color:0xDCA277, roughness:0.66, metalness:0.02 });
  var nail = new THREE.MeshStandardMaterial({ color:0xF7DDC9, roughness:0.35, metalness:0.05 });
  function add(geo, mat, x,y,z, rx,ry,rz, sx,sy,sz){
    var m = new THREE.Mesh(geo, mat||skin);
    m.position.set(x||0,y||0,z||0);
    m.rotation.set(rx||0,ry||0,rz||0);
    if (sx) m.scale.set(sx,sy,sz);
    grp.add(m); return m;
  }
  add(new THREE.SphereGeometry(0.5,32,24), skin, 0,0.02,0, 0,0,0, 0.98,1.02,0.44);
  add(new THREE.CylinderGeometry(0.26,0.31,0.8,22), skin2, 0,-0.86,0);
  add(new THREE.SphereGeometry(0.34,24,18), skin, 0,-0.30,-0.03, 0,0,0, 1.12,0.78,0.5);
  function finger(x,y,z,len,r,rx,rz){
    return add(new THREE.CapsuleGeometry(r,len,10,18), skin, x,y,z, rx||0,0,rz||0);
  }
  var xs=[-0.33,-0.11,0.11,0.33], lens=[0.52,0.66,0.62,0.48], r=0.105;
  if (pose==='paper'){
    for (var i=0;i<4;i++){
      var L=lens[i];
      finger(xs[i], 0.44+L/2, 0.02, L, r, 0, 0);
      add(new THREE.SphereGeometry(r*1.05,16,12), nail, xs[i], 0.44+L+0.03, 0.06, 0,0,0, 1,1,0.62);
    }
    add(new THREE.SphereGeometry(0.16,20,14), skin, -0.41, 0.03, 0.05, 0,0,0, 1,1.05,0.92);
    finger(-0.52, 0.11, 0.07, 0.28, 0.115, 0, 0.82);
  } else if (pose==='scissors'){
    finger(-0.11, 0.44+0.62/2, 0.02, 0.62, r, 0, 0.09);
    finger(0.11, 0.44+0.66/2, 0.02, 0.66, r, 0, -0.09);
    finger(0.33, 0.16, 0.22, 0.22, r, 1.4, 0);
    finger(-0.33, 0.16, 0.22, 0.22, r, 1.4, 0);
    add(new THREE.SphereGeometry(0.15,20,14), skin, -0.30, -0.06, 0.16, 0,0,0, 1,1,0.95);
    finger(-0.14, -0.03, 0.30, 0.28, 0.115, 0, 1.35);
  } else {
    for (var j=0;j<4;j++){
      finger(xs[j], 0.20, 0.24, 0.22, 0.115, 1.45, 0);
      finger(xs[j], -0.08, 0.28, 0.18, 0.108, 1.45, 0);
    }
    finger(-0.14, -0.10, 0.32, 0.24, 0.115, 0, 1.42);
  }
  return grp;
}
function build(){
  if (cache) return cache;
  if (!window.THREE) return null;
  var size = 420;
  var cv = document.createElement('canvas');
  var ren;
  try { ren = new THREE.WebGLRenderer({ canvas:cv, antialias:true, alpha:true, preserveDrawingBuffer:true }); }
  catch(e){ return null; }
  ren.setPixelRatio(1);
  ren.setSize(size, size, false);
  ren.shadowMap.enabled = true;
  ren.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping) { ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; }
  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  cam.position.set(0, 0.25, 6.2);
  cam.lookAt(0, 0, 0);
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  var key = new THREE.DirectionalLight(0xFFF3D2, 2.1); key.position.set(3.2, 4.4, 4.2); key.castShadow = true;
  key.shadow.mapSize.set(2048,2048); scene.add(key);
  var fill = new THREE.DirectionalLight(0x8FE8B8, 0.85); fill.position.set(-3.6, 1.2, 2.4); scene.add(fill);
  var rim = new THREE.DirectionalLight(0xF3C56A, 1.5); rim.position.set(-1.6, 3.0, -3.4); scene.add(rim);
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(26,26), new THREE.ShadowMaterial({ opacity:0.15 }));
  floor.rotation.x = -Math.PI/2; floor.position.y = -1.55; floor.receiveShadow = true; scene.add(floor);

  var _grain = grainTexture();
  var stone = new THREE.MeshStandardMaterial({ color:0x8C8378, map:_grain, bumpMap:_grain, bumpScale:0.085, roughness:0.97, metalness:0.0, flatShading:true });
  var paper = new THREE.MeshStandardMaterial({ map: ruledTexture(), color:0xFFFFFF, roughness:0.68, metalness:0.02, side:THREE.DoubleSide });

  var out = {};
  function shot(name, obj, opts){
    obj.traverse(function(o){ if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
    scene.add(obj);
    if (opts && opts.scale) obj.scale.setScalar(opts.scale);
    if (opts && opts.rot) obj.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
    if (opts && opts.pos) obj.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
    /* fit the WHOLE object: bounding sphere against the vertical fov, then back off 15% */
    obj.updateMatrixWorld(true);
    var _bb = new THREE.Box3().setFromObject(obj);
    var _sz = _bb.getSize(new THREE.Vector3());
    var _vfov = cam.fov * Math.PI / 180;
    var _hfov = 2 * Math.atan(Math.tan(_vfov/2) * cam.aspect);
    var _dz = Math.max((_sz.y/2) / Math.tan(_vfov/2), (_sz.x/2) / Math.tan(_hfov/2)) * 1.06;
    var _ctr = _bb.getCenter(new THREE.Vector3());
    cam.position.set(_ctr.x, _ctr.y, _dz + (_sz.z/2));
    cam.lookAt(_ctr.x, _ctr.y, _ctr.z);
    cam.updateProjectionMatrix();
    ren.render(scene, cam);
    out[name] = cv.toDataURL('image/png');
    scene.remove(obj);
  }
  /* ruled paper so the sheet reads as paper and not as a white box */
  function ruledTexture(){
    var c = document.createElement('canvas'); c.width = 512; c.height = 640;
    var g = c.getContext('2d');
    g.fillStyle = '#FBF6E8'; g.fillRect(0,0,512,640);
    g.strokeStyle = 'rgba(96,132,168,.85)'; g.lineWidth = 4;
    for (var y=112; y<640; y+=62){ g.beginPath(); g.moveTo(46,y); g.lineTo(466,y); g.stroke(); }
    g.strokeStyle = 'rgba(206,96,96,.95)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(74,60); g.lineTo(74,620); g.stroke();
    /* two fold creases: a bright edge and a soft shadow next to it */
    [[0,512,300,470],[0,512,540,470]].forEach(function(c){
      g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(c[0],c[1]); g.lineTo(c[2],c[3]); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(c[0],c[1]+5); g.lineTo(c[2],c[3]+5); g.stroke();
    });
    /* inner shadow along the edges so the sheet reads as paper, not a white box */
    var grd = g.createLinearGradient(0,0,512,0);
    grd.addColorStop(0,'rgba(0,0,0,.20)'); grd.addColorStop(.12,'rgba(0,0,0,0)');
    grd.addColorStop(.88,'rgba(0,0,0,0)'); grd.addColorStop(1,'rgba(0,0,0,.20)');
    g.fillStyle = grd; g.fillRect(0,0,512,640);
    var grd2 = g.createLinearGradient(0,0,0,640);
    grd2.addColorStop(0,'rgba(0,0,0,.16)'); grd2.addColorStop(.10,'rgba(0,0,0,0)');
    grd2.addColorStop(.90,'rgba(0,0,0,0)'); grd2.addColorStop(1,'rgba(0,0,0,.22)');
    g.fillStyle = grd2; g.fillRect(0,0,512,640);
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  shot('rock', handGroup('rock'), { rot:[0.10,-0.26,0.06] });
  shot('paper', handGroup('paper'), { rot:[0.06,-0.22,0.04] });
  shot('scissors', handGroup('scissors'), { rot:[0.08,-0.24,0.05] });
  try { ren.dispose(); } catch(e){}
  cache = out;
  return out;
}
window.RpsProps = { build: build };
})();
