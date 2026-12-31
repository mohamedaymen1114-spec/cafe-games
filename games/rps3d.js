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
  var steel = new THREE.MeshStandardMaterial({ color:0xD8DEE6, metalness:0.92, roughness:0.16, envMapIntensity:1.35 });
  var gold  = new THREE.MeshStandardMaterial({ color:0xD8A24A, metalness:0.95, roughness:0.28, envMapIntensity:1.1 });
  for (var s=-1;s<=1;s+=2){
    var arm = new THREE.Group();
    var b = new THREE.Mesh(blade(), steel);
    b.position.set(0, 0.78, 0);
    b.rotation.z = s*0.44;   /* blades open into a V */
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
  var rock = new THREE.Mesh(noisyRock(), stone);
  shot('rock', rock, { scale:1.18, rot:[0.30, 0.55, 0.12], cam:5.6, look:-0.1 });
  var sheet = new THREE.Mesh(paperSheet(), paper);
  shot('paper', sheet, { scale:1.0, rot:[-0.14, 0.22, 0.04], cam:5.4, look:-0.05 });
  shot('scissors', scissorsGroup(), { scale:1.0, rot:[0.22, 0.62, 0.10], cam:5.6, look:-0.02 });
  try { ren.dispose(); } catch(e){}
  cache = out;
  return out;
}
window.RpsProps = { build: build };
})();
