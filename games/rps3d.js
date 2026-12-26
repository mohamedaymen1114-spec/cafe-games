/* أجسام حجر ورقة مقص بترسم بـthree.js مرة واحدة عند أول فتح للعبة، وتتحول لصور.
   القاعدة: مفيش رموز فلات مكان اللعب — الحجر حجر، والورقة ورقة، والمقص مقص بمعدن ولمعة. */
(function(){
'use strict';
var cache = null;
function noisyRock(){
  var g = new THREE.IcosahedronGeometry(1, 2);
  var pos = g.attributes.position;
  for (var i=0;i<pos.count;i++){
    var x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
    var n = Math.sin(x*2.7+y*1.9)*Math.cos(z*2.3-y*1.1);
    var k = 1 + n*0.12 + (Math.random()-0.5)*0.05;
    pos.setXYZ(i, x*k, y*k*0.86, z*k);
  }
  g.computeVertexNormals();
  return g;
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
  var steel = new THREE.MeshStandardMaterial({ color:0xE9EEF2, metalness:0.92, roughness:0.22, envMapIntensity:1.1 });
  var gold  = new THREE.MeshStandardMaterial({ color:0xD8A24A, metalness:0.95, roughness:0.28, envMapIntensity:1.1 });
  for (var s=-1;s<=1;s+=2){
    var arm = new THREE.Group();
    var b = new THREE.Mesh(blade(), steel);
    b.position.set(0, 0.78, 0);
    b.rotation.z = s*0.20;
    arm.add(b);
    var shank = new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.95,16), gold);
    shank.position.set(s*0.20, -0.52, 0);
    shank.rotation.z = s*0.16;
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
  key.shadow.mapSize.set(1024,1024); scene.add(key);
  var fill = new THREE.DirectionalLight(0x8FE8B8, 0.85); fill.position.set(-3.6, 1.2, 2.4); scene.add(fill);
  var rim = new THREE.DirectionalLight(0xF3C56A, 1.5); rim.position.set(-1.6, 3.0, -3.4); scene.add(rim);
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(14,14), new THREE.ShadowMaterial({ opacity:0.35 }));
  floor.rotation.x = -Math.PI/2; floor.position.y = -1.55; floor.receiveShadow = true; scene.add(floor);

  var stone = new THREE.MeshStandardMaterial({ color:0x9AA3A8, roughness:0.82, metalness:0.05, flatShading:true });
  var paper = new THREE.MeshStandardMaterial({ map: ruledTexture(), color:0xFFFFFF, roughness:0.68, metalness:0.02, side:THREE.DoubleSide });

  var out = {};
  function shot(name, obj, opts){
    obj.traverse(function(o){ if (o.isMesh){ o.castShadow = true; o.receiveShadow = true; } });
    scene.add(obj);
    if (opts && opts.scale) obj.scale.setScalar(opts.scale);
    if (opts && opts.rot) obj.rotation.set(opts.rot[0], opts.rot[1], opts.rot[2]);
    if (opts && opts.pos) obj.position.set(opts.pos[0], opts.pos[1], opts.pos[2]);
    cam.position.z = (opts && opts.cam) || 6.2;
    cam.lookAt(0, (opts && opts.look) || 0, 0);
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
    g.strokeStyle = 'rgba(120,150,180,.55)'; g.lineWidth = 3;
    for (var y=110; y<640; y+=62){ g.beginPath(); g.moveTo(46,y); g.lineTo(466,y); g.stroke(); }
    g.strokeStyle = 'rgba(214,120,120,.75)'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(70,60); g.lineTo(70,620); g.stroke();
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }
  var rock = new THREE.Mesh(noisyRock(), stone);
  shot('rock', rock, { scale:1.15, rot:[0.35, 0.6, 0.15], cam:5.4 });
  var sheet = new THREE.Mesh(paperSheet(), paper);
  shot('paper', sheet, { scale:1.0, rot:[-0.16, 0.26, 0.05], cam:5.2 });
  shot('scissors', scissorsGroup(), { scale:1.0, rot:[0.10, 0.30, 0.06], cam:4.9 });
  try { ren.dispose(); } catch(e){}
  cache = out;
  return out;
}
window.RpsProps = { build: build };
})();
