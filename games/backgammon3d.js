/* باكجامون 3D: طربيزة خشب حقيقية، ٢٤ خانة، ٣٠ قطعة خشب، وزهر بنقط محفورة.
   كل حاجة مجسمات three.js بمواد PBR وإضاءة استوديو — مفيش رسم فلات. */
(function(){
'use strict';
var B = { ready:false, scene:null, cam:null, ren:null, root:null };
var TW=0.86, BARW=0.5, ROWZ=1.45, BOARDW=10.9, BOARDD=5.7;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
/* كل تكستشر بيتولّد مرة واحدة في الجلسة: التوليد المتكرر كان بيقفل المين ثريد عند أول فتح */
var CANCACHE={};
function cached(k,fn){ if(!CANCACHE[k]) CANCACHE[k]=fn(); return CANCACHE[k]; }

function woodCanvas(dark){
  var N=1024, c=cv(N,N), g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,N,N*0.6);
  if(dark){ grd.addColorStop(0,'#4A2C17'); grd.addColorStop(.45,'#5E3A20'); grd.addColorStop(1,'#38200F'); }
  else { grd.addColorStop(0,'#B07A3F'); grd.addColorStop(.5,'#C98F4E'); grd.addColorStop(1,'#9A6633'); }
  g.fillStyle=grd; g.fillRect(0,0,N,N);
  for(var i=0;i<420;i++){
    g.strokeStyle='rgba('+(Math.random()>.5?'255,226,180':'60,32,14')+','+(0.03+Math.random()*0.13)+')';
    g.lineWidth=0.6+Math.random()*3.4;
    g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=24) g.lineTo(x, y+Math.sin(x*0.012+y*0.01)*(7+Math.random()*5)+(Math.random()-0.5)*2.2);
    g.stroke();
  }
  for(var k=0;k<26;k++){
    var cy=Math.random()*N, cx=Math.random()*N;
    g.strokeStyle='rgba(40,20,8,0.16)'; g.lineWidth=1.4;
    g.beginPath(); g.ellipse(cx,cy,10+Math.random()*26,4+Math.random()*9,Math.random()*3,0,6.283); g.stroke();
  }
  return c;
}
function leatherCanvas(){
  var N=512, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#1E5B3C'; g.fillRect(0,0,N,N);
  for(var i=0;i<40000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.055)';
    g.fillRect(Math.random()*N,Math.random()*N,1,1);
  }
  for(var y=0;y<N;y+=8){ g.fillStyle='rgba(0,0,0,0.06)'; g.fillRect(0,y,N,1); }
  return c;
}
function checkerCanvas(base){
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
  for(var i=0;i<7000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.07)';
    g.fillRect(Math.random()*N,Math.random()*N,1.4,1.4);
  }
  var rg=g.createRadialGradient(N/2,N/2,N*0.1,N/2,N/2,N*0.52);
  rg.addColorStop(0,'rgba(255,255,255,0.10)'); rg.addColorStop(1,'rgba(0,0,0,0.16)');
  g.fillStyle=rg; g.fillRect(0,0,N,N);
  return c;
}
function tex(canvas, rx, ry){
  var t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1, ry||1);
  return t;
}
function feltCanvas(){
  var N=512, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#0E6B46'; g.fillRect(0,0,N,N);
  for(var y=0;y<N;y+=6){ g.fillStyle='rgba(255,255,255,.055)'; g.fillRect(0,y,N,2); g.fillStyle='rgba(0,0,0,.13)'; g.fillRect(0,y+3,N,2); }
  for(var x=0;x<N;x+=6){ g.fillStyle='rgba(255,255,255,.05)'; g.fillRect(x,0,2,N); g.fillStyle='rgba(0,0,0,.11)'; g.fillRect(x+3,0,2,N); }
  for(var i=0;i<26000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,'+(Math.random()*0.07)+')':'rgba(0,0,0,'+(Math.random()*0.07)+')'; g.fillRect(Math.random()*N,Math.random()*N,1,1); }
  return c;
}
function feltNormal(){
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,N,N);
  for(var y=0;y<N;y+=2) for(var x=0;x<N;x+=2){
    var up=((x+y)%4===0), v=up?152:114;
    g.fillStyle='rgb('+v+','+v+',255)'; g.fillRect(x,y,1,1);
    g.fillStyle='rgb('+(v-22)+','+(v-22)+',255)'; g.fillRect(x+1,y+1,1,1);
  }
  return c;
}
function ringShape(ow,oh,ow2,iw,ih,ih2){
  var sh=new THREE.Shape();
  sh.moveTo(-ow/2,-oh/2); sh.lineTo(ow/2,-oh/2); sh.lineTo(ow/2,oh/2); sh.lineTo(-ow/2,oh/2); sh.lineTo(-ow/2,-oh/2);
  var hole=new THREE.Path();
  hole.moveTo(-iw/2,-ih/2); hole.lineTo(-iw/2,ih/2); hole.lineTo(iw/2,ih/2); hole.lineTo(iw/2,-ih/2); hole.lineTo(-iw/2,-ih/2);
  sh.holes.push(hole);
  return sh;
}
function checkerWoodCanvas(base, dark){
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
  /* حلقات خشب مخرّط */
  for(var r=6;r<N*0.62;r+=2+Math.random()*4){
    g.strokeStyle='rgba('+(dark?'255,214,170':'70,40,18')+','+(0.06+Math.random()*0.20)+')';
    g.lineWidth=0.8+Math.random()*1.8;
    g.beginPath(); g.arc(N/2,N/2,r,0,6.283); g.stroke();
  }
  for(var i=0;i<5000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.04)':'rgba(0,0,0,0.06)';
    g.fillRect(Math.random()*N,Math.random()*N,1.3,1.3);
  }
  var rg=g.createRadialGradient(N/2,N/2,N*0.12,N/2,N/2,N*0.55);
  rg.addColorStop(0,'rgba(255,255,255,0.09)'); rg.addColorStop(1,'rgba(0,0,0,0.20)');
  g.fillStyle=rg; g.fillRect(0,0,N,N);
  return c;
}
function boneCanvas(){
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#EFE3CC'; g.fillRect(0,0,N,N);
  for(var i=0;i<160;i++){
    var y=Math.random()*N, h=0.6+Math.random()*1.8;
    g.strokeStyle='rgba('+(Math.random()>.5?'214,196,166':'255,250,236')+','+(0.05+Math.random()*0.13)+')';
    g.lineWidth=h; g.beginPath();
    for(var x=0;x<=N;x+=8){ g.lineTo(x, y+Math.sin((x/N)*6.28*(0.6+Math.random()*0.2))*2.2); }
    g.stroke();
  }
  for(var k=0;k<2600;k++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.05)':'rgba(150,128,96,0.05)';
    g.fillRect(Math.random()*N,Math.random()*N,1.2,1.2);
  }
  return c;
}
function makeEnv(ren){
  try{
    var s=new THREE.Scene();
    var g=new THREE.SphereGeometry(50,16,12), m=new THREE.MeshBasicMaterial({side:THREE.BackSide});
    var c=cv(64,64), ctx=c.getContext('2d');
    var gr=ctx.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'#dfe8ff'); gr.addColorStop(.45,'#7d8fa8'); gr.addColorStop(1,'#141a18');
    ctx.fillStyle=gr; ctx.fillRect(0,0,64,64);
    m.map=new THREE.CanvasTexture(c);
    s.add(new THREE.Mesh(g,m));
    var pm=new THREE.PMREMGenerator(ren); pm.compileEquirectangularShader();
    var rt=pm.fromScene(s,0.04); pm.dispose(); return rt.texture;
  }catch(e){ return null; }
}

/* ---------- مواد ---------- */
var MAT={}, GEO={};
function buildMats(){
  MAT.wood=new THREE.MeshPhysicalMaterial({
    map:tex(cached('woodD',function(){return woodCanvas(true)}),2,1), roughness:0.42, metalness:0.0,
    clearcoat:0.35, clearcoatRoughness:0.35, envMapIntensity:0.75, color:0xC69A6E });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({
    map:tex(cached('woodL',function(){return woodCanvas(false)}),2,1), roughness:0.38, metalness:0.0,
    clearcoat:0.4, clearcoatRoughness:0.3, envMapIntensity:0.8, color:0xD8AE80 });
  MAT.leather=new THREE.MeshPhysicalMaterial({
    map:tex(cached('leather',leatherCanvas),3,1.6), roughness:0.82, metalness:0.0,
    clearcoat:0.12, clearcoatRoughness:0.7, envMapIntensity:0.35, color:0x2C6E4E });
  MAT.pointLight=new THREE.MeshStandardMaterial({ color:0xE8DCC4, roughness:0.62, metalness:0.0, envMapIntensity:0.4, side:THREE.DoubleSide });
  MAT.pointDark=new THREE.MeshStandardMaterial({ color:0x6B2B24, roughness:0.62, metalness:0.0, envMapIntensity:0.4, side:THREE.DoubleSide });
  MAT.checkerLight=new THREE.MeshPhysicalMaterial({
    map:tex(cached('ckL',function(){return checkerWoodCanvas('#C89A62',false)}),1,1), bumpMap:tex(cached('ckL',function(){return checkerWoodCanvas('#C89A62',false)}),1,1), bumpScale:0.02, color:0xFFFFFF, roughness:0.52, metalness:0.0,
    clearcoat:0.34, clearcoatRoughness:0.34, envMapIntensity:0.55 });
  MAT.checkerDark=new THREE.MeshPhysicalMaterial({
    map:tex(cached('ckD',function(){return checkerWoodCanvas('#4A2A18',true)}),1,1), bumpMap:tex(cached('ckD',function(){return checkerWoodCanvas('#4A2A18',true)}),1,1), bumpScale:0.02, color:0xFFFFFF, roughness:0.54, metalness:0.0,
    clearcoat:0.34, clearcoatRoughness:0.34, envMapIntensity:0.55 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(cached('felt',feltCanvas),6,4), normalMap:tex(cached('feltN',feltNormal),6,4),
    normalScale:new THREE.Vector2(1.5,1.5), color:0x2F6B4A, roughness:0.95, metalness:0.0,
    sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.rail=new THREE.MeshPhysicalMaterial({ map:tex(cached('woodD',function(){return woodCanvas(true)}),3,2), color:0x9A7A58,
    roughness:0.45, metalness:0.1, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.9 });
  MAT.dice=new THREE.MeshPhysicalMaterial({ map:tex(cached('bone',boneCanvas),1,1), bumpMap:tex(cached('bone',boneCanvas),1,1), bumpScale:0.012, color:0xFFFFFF, roughness:0.44, metalness:0.0, clearcoat:0.22, clearcoatRoughness:0.35, envMapIntensity:0.6 });
  MAT.pip=new THREE.MeshStandardMaterial({ color:0x14100E, roughness:0.5, metalness:0.05, envMapIntensity:0.2 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
}
function buildGeo(){
  /* قطعة: بروفايل مخروط بمحيط مشطوف */
  var pts=[
    [0.00,0.000],[0.395,0.000],[0.430,0.018],[0.430,0.092],[0.400,0.112],
    [0.330,0.118],[0.330,0.138],[0.245,0.150],[0.245,0.162],[0.000,0.172]
  ].map(function(p){ return new THREE.Vector2(p[0],p[1]); });
  GEO.checker=new THREE.LatheGeometry(pts,44);
  /* زهر: مكعب بحواف مدورة */
  var s=0.46, r=0.075, sh=new THREE.Shape();
  sh.moveTo(-s/2+r,-s/2);
  sh.lineTo(s/2-r,-s/2); sh.quadraticCurveTo(s/2,-s/2,s/2,-s/2+r);
  sh.lineTo(s/2,s/2-r); sh.quadraticCurveTo(s/2,s/2,s/2-r,s/2);
  sh.lineTo(-s/2+r,s/2); sh.quadraticCurveTo(-s/2,s/2,-s/2,s/2-r);
  sh.lineTo(-s/2,-s/2+r); sh.quadraticCurveTo(-s/2,-s/2,-s/2+r,-s/2);
  GEO.die=new THREE.ExtrudeGeometry(sh,{depth:s, bevelEnabled:true, bevelThickness:0.03, bevelSize:0.03, bevelSegments:3, curveSegments:6});
  GEO.die.center();
  GEO.pip=new THREE.SphereGeometry(0.048,14,10);
  GEO.pipGeo=new THREE.CylinderGeometry(0.048,0.048,0.02,14);
  /* مثلث الخانة */
  GEO.point=(function(){
    var w=TW*1.16, l=2.72, sh=new THREE.Shape();
    sh.moveTo(-w/2,0); sh.lineTo(w/2,0); sh.lineTo(0,l); sh.lineTo(-w/2,0);
    return new THREE.ShapeGeometry(sh);
  })();
}
/* زهرة: ٦ أوجه بنقط محفورة */
var DIE_FACES=[
  [[0,0]],
  [[-1,-1],[1,1]],
  [[-1,-1],[0,0],[1,1]],
  [[-1,-1],[-1,1],[1,-1],[1,1]],
  [[-1,-1],[-1,1],[1,-1],[1,1],[0,0]],
  [[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]
];
function makeDie(v){
  var g=new THREE.Group();
  var body=new THREE.Mesh(GEO.die, MAT.dice);
  body.castShadow=true; body.receiveShadow=true; g.add(body);
  var f=DIE_FACES[Math.max(1,Math.min(6,v||1))-1], d=0.235, o=0.108;
  var faces=[
    {n:[0,0,1],  u:[1,0,0], w:[0,1,0]},
    {n:[0,0,-1], u:[-1,0,0],w:[0,1,0]},
    {n:[1,0,0],  u:[0,0,-1],w:[0,1,0]},
    {n:[-1,0,0], u:[0,0,1], w:[0,1,0]},
    {n:[0,1,0],  u:[1,0,0], w:[0,0,-1]},
    {n:[0,-1,0], u:[1,0,0], w:[0,0,1]}
  ];
  faces.forEach(function(fc){
    f.forEach(function(p){
      var pip=new THREE.Mesh(GEO.pip, MAT.pip);
      pip.position.set(
        fc.n[0]*d + fc.u[0]*p[0]*o + fc.w[0]*p[1]*o,
        fc.n[1]*d + fc.u[1]*p[0]*o + fc.w[1]*p[1]*o,
        fc.n[2]*d + fc.u[2]*p[0]*o + fc.w[2]*p[1]*o);
      pip.scale.set(1,1,1);
      g.add(pip);
    });
  });
  return g;
}
function makeChecker(light){
  var m=new THREE.Mesh(GEO.checker, light?MAT.checkerLight:MAT.checkerDark);
  m.castShadow=true; m.receiveShadow=true;
  return m;
}

/* ---------- الخانات ---------- */
function pointX(p){
  if(p<=6)  return  0.25 + (6.5-p)*TW;
  if(p<=12) return -0.25 - (p-6.5)*TW;
  if(p<=18) return -4.98 + (p-13)*TW;
  return 0.68 + (p-19)*TW;
}
function pointSide(p){ return p<=12 ? 1 : -1; }
function pointAnchor(p){ return { x:pointX(p), z:pointSide(p)*2.02, dir:pointSide(p) }; }

/* ---------- المشهد ---------- */
function build(host){
  if(!MAT.wood){ buildMats(); buildGeo(); }
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=0.82;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x2E5A42);   /* ممنوع أسود في الكادر */
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 120);
  fitCam(cam, W, H);

  /* أرضية تحت الطربيزة */
  /* نفس بيئة الدومينو: جوخ أخضر بيملأ الكادر + حرف خشب + شريط دهبي */
  var felt=new THREE.Mesh(new THREE.PlaneGeometry(40,40,1,1), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.02; felt.receiveShadow=true; scene.add(felt);
  var railGeo=new THREE.ExtrudeGeometry(ringShape(13.4,7.8,0.75, 12.2,7.0,0.55), { depth:0.34, bevelEnabled:true, bevelThickness:0.03, bevelSize:0.03, bevelSegments:2, curveSegments:10 });
  var rail=new THREE.Mesh(railGeo, MAT.rail);
  rail.rotation.x=-Math.PI/2; rail.position.y=-0.04; rail.castShadow=true; rail.receiveShadow=true; scene.add(rail);
  var trimGeo=new THREE.ExtrudeGeometry(ringShape(13.4,7.8,0.75, 12.9,7.3,0.7), { depth:0.03, bevelEnabled:false, curveSegments:10 });
  var trim=new THREE.Mesh(trimGeo, MAT.gold);
  trim.rotation.x=-Math.PI/2; trim.position.y=0.31; scene.add(trim);

  /* جسم الطربيزة */
  var base=new THREE.Mesh(new THREE.BoxGeometry(11.9,0.55,6.7), MAT.wood);
  base.position.y=-0.275; base.castShadow=true; base.receiveShadow=true; scene.add(base);
  /* حرف خشب فاتح حوالين */
  [[0,3.28,11.9,0.42],[0,-3.28,11.9,0.42],[5.82,0,0.42,6.7],[-5.82,0,0.42,6.7]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.22,r[3]), MAT.woodLight);
    m.position.set(r[0],0.11,r[1]); m.castShadow=true; m.receiveShadow=true; scene.add(m);
  });
  /* شريط دهبي رفيع على الحرف */
  [[0,3.28,11.9,0.5],[0,-3.28,11.9,0.5],[5.82,0,0.5,6.7],[-5.82,0,0.5,6.7]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.03,r[3]), MAT.gold);
    m.position.set(r[0],0.235,r[1]); scene.add(m);
  });
  /* سطح الجلد */
  var surf=new THREE.Mesh(new THREE.PlaneGeometry(11.0,5.66), MAT.leather);
  surf.rotation.x=-Math.PI/2; surf.position.y=0.004; surf.receiveShadow=true; scene.add(surf);

  /* ٢٤ خانة مثلثات */
  for(var p=1;p<=24;p++){
    var side=pointSide(p), x=pointX(p);
    var m=new THREE.Mesh(GEO.point, (p%2)?MAT.pointLight:MAT.pointDark);
    m.rotation.x = side>0 ? -Math.PI/2 : Math.PI/2;
    m.position.set(x, 0.008, side*2.78);
    m.receiveShadow=true; scene.add(m);
  }
  /* البار في النص */
  var bar=new THREE.Mesh(new THREE.BoxGeometry(BARW,0.30,5.66), MAT.woodLight);
  bar.position.set(0,0.15,0); bar.castShadow=true; bar.receiveShadow=true; scene.add(bar);
  var barTop=new THREE.Mesh(new THREE.BoxGeometry(BARW*0.55,0.02,5.5), MAT.gold);
  barTop.position.set(0,0.30,0); scene.add(barTop);

  /* إضاءة استوديو */
  scene.add(new THREE.HemisphereLight(0xFFF0D8, 0x2E5A42, 0.95));
  var key=new THREE.SpotLight(0xFFE7C4, 150, 40, Math.PI/4.6, 0.45, 1.2);
  key.position.set(-6.2,8.4,5.2); key.target.position.set(0,0,0.1);
  key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.bias=-0.0004;
  key.shadow.normalBias=0.02; key.shadow.radius=4; key.shadow.camera.near=2; key.shadow.camera.far=30;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2, 0.30); fill.position.set(7.5,5,-3); scene.add(fill);
  var top=new THREE.DirectionalLight(0xFFF1DC, 0.24); top.position.set(0.8,14,2.2);
  top.castShadow=true; top.shadow.mapSize.set(1024,1024); top.shadow.radius=6; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-8; top.shadow.camera.right=8; top.shadow.camera.top=6; top.shadow.camera.bottom=-6;
  top.shadow.camera.near=2; top.shadow.camera.far=30;
  scene.add(top);
  var rim=new THREE.SpotLight(0xA9C8FF, 90, 30, Math.PI/3.2, 0.9, 1.5);
  rim.position.set(5.5,6.5,-6.5); rim.target.position.set(0,0,0); scene.add(rim); scene.add(rim.target);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true;
  B.pieces=new THREE.Group(); scene.add(B.pieces);
  B.diceG=new THREE.Group(); scene.add(B.diceG);
  B.pickG=new THREE.Group(); scene.add(B.pickG);
  layout();
  render();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ window.removeEventListener('resize', onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam, W, H); render();
}
function fitCam(cam, W, H){
  /* الكاميرا بتظبط نفسها: اللوح كله داخل الكادر مهما كان مقاس الشاشة */
  var fov=40*Math.PI/180, vh=2*Math.tan(fov/2);
  var aspect=(W||900)/(H||480);
  /* البورتريه ٣٦٠×٨٠٠: اللوح بيتلف ٩٠° في الكادر (الضلع الطويل لفوق) وبيملا العرض */
  var dW=(16.0*1.0)/(vh*aspect);
  var dV=(8.44*1.0)/vh;
  var d=Math.max(dW,dV);
  cam.aspect=aspect;
  if(aspect<0.8){ cam.position.set(d*0.50, d*0.866, 0); cam.lookAt(0,0,0); }
  else { cam.position.set(0, d*0.762, d*0.647); cam.lookAt(0,-0.5,0); }
  cam.updateProjectionMatrix();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }

/* ---------- ترتيب القطع ---------- */
var POS={};  /* p -> {light:n, dark:n} */
function resetPosition(){
  POS={};
  [1,12,17,19].forEach(function(p){ POS[p]={light:2,dark:0}; });
  [6,13,24].forEach(function(p){ POS[p]={light:0,dark:5}; });
  POS[8]={light:0,dark:3};
  POS[1]={light:2,dark:0};
  /* توزيع البداية القياسي: الخفيف 2/5/3/5، الغامق 5/3/5/2 */
  POS={ 1:{light:2,dark:0}, 12:{light:5,dark:0}, 17:{light:3,dark:0}, 19:{light:5,dark:0},
        6:{light:0,dark:5}, 8:{light:0,dark:3}, 13:{light:0,dark:5}, 24:{light:0,dark:2} };
}
function layout(){
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  Object.keys(POS).forEach(function(k){
    var p=+k, a=pointAnchor(p), slot=POS[k];
    var n=(slot.light||0)+(slot.dark||0);
    var i=0;
    for(var j=0;j<(slot.light||0);j++){ addPiece(a, i++, true, n); }
    for(var j2=0;j2<(slot.dark||0);j2++){ addPiece(a, i++, false, n); }
  });
  B.diceG.children.slice().forEach(function(c){ B.diceG.remove(c); });
  var d1=makeDie(5), d2=makeDie(2);
  d1.position.set(-0.75,0.24,1.05); d1.rotation.y=0.4;
  d2.position.set(0.75,0.24,1.05); d2.rotation.y=-0.3;
  B.diceG.add(d1); B.diceG.add(d2);
  render();
}
function addPiece(a, i, light, total){
  var m=makeChecker(light);
  var lift=i*0.168;
  m.position.set(a.x, 0.004+lift, a.z - a.dir*Math.min(i,0.0));
  m.rotation.y=Math.random()*0.5;
  B.pieces.add(m);
  return m;
}


/* ================= شريط الحالة ================= */
var HUD=null;
function hudHtml(){
  return '<div class="bg3-top">'+
    '<span class="bg3-pill bg3-me">أنت <b class="bg3-myoff">0</b></span>'+
    '<span class="bg3-dice"><i class="bg3-d1">-</i><i class="bg3-d2">-</i></span>'+
    '<span class="bg3-pill bg3-opp">الخصم <b class="bg3-oppoff">0</b></span>'+
  '</div>'+
  '<div class="bg3-bar"></div>'+
  '<div class="bg3-status"></div>'+
  '<div class="bg3-over"><div class="bg3-card"><h2></h2><p></p><button>لعبة جديدة</button></div></div>';
}
var CSS3 = '<style>'+
'.bg3hud{position:absolute;inset:0;pointer-events:none;z-index:6}'+'.bg3-top{position:absolute;top:10px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:14px;pointer-events:none;font-family:inherit}'+
'.bg3-pill{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.bg3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.bg3-dice{display:flex;gap:8px}'+
'.bg3-dice i{width:34px;height:34px;border-radius:9px;background:linear-gradient(180deg,#F7F1E3,#D9CFB8);color:#22180E;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;font-size:17px;box-shadow:0 2px 6px rgba(0,0,0,.45)}'+
'.bg3-status{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#DCE7DF;font-size:15px;font-weight:700;text-shadow:0 2px 6px #000;pointer-events:none}'+
'.bg3-bar{position:absolute;top:56px;left:0;right:0;text-align:center;color:#F3C56A;font-size:13px;pointer-events:none}'+
'.bg3-over{position:absolute;inset:0;display:none;pointer-events:auto;align-items:center;justify-content:center;background:rgba(4,10,7,.78);z-index:8}'+
'.bg3-over.on{display:flex}'+
'.bg3-card{background:#0E1A14;border:1px solid rgba(243,197,106,.5);border-radius:18px;padding:22px 28px;text-align:center;color:#EAF2EC;font-family:inherit}'+
'.bg3-card h2{margin:0 0 6px;color:#F3C56A;font-size:24px}'+
'.bg3-card p{margin:0 0 14px;font-size:14px;color:#BFD0C6}'+
'.bg3-card button{border:0;border-radius:12px;padding:10px 22px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A}'+
'</style>';
function paintHud(){
  if(!HUD||!GS) return;
  var q=function(c){ return HUD.querySelector(c); };
  q('.bg3-myoff').textContent=GS.off[0];
  q('.bg3-oppoff').textContent=GS.off[1];
  q('.bg3-d1').textContent=GS.dice[0]||'-';
  q('.bg3-d2').textContent=GS.dice[1]||'-';
  q('.bg3-status').textContent = GS.over
    ? (GS.winner===0 ? 'كسبت! طلّعت الـ15 كلهم' : 'الخصم طلّع الـ15 — العب تاني')
    : (GS.turn===0 ? 'دورك — المس قطعة واختار الخانة' : 'دور الخصم…');
  q('.bg3-bar').textContent = (GS.bar[0]?('في البار عندك: '+GS.bar[0]+'   '):'') + (GS.bar[1]?('| في البار عند الخصم: '+GS.bar[1]):'');
  var ov=q('.bg3-over');
  if(GS.over){ ov.classList.add('on'); ov.querySelector('h2').textContent=GS.winner===0?'كسبت':'خسرت'; ov.querySelector('p').textContent=GS.winner===0?'طلع كل قطعك قبل الخصم':'الخصم طلّع كل قطعه الأول'; }
  else ov.classList.remove('on');
}

/* ---------- التركيب ---------- */
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.className='bg3-wrap';
  wrap.style.cssText='position:absolute;inset:0;background:#0A0F0C';
  host.appendChild(wrap);
  var menu=document.createElement('div');
  menu.className='bg3-menu';
  menu.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(5,10,8,.82);z-index:5;font-family:inherit;color:#F3C56A;text-align:center;padding:24px';
  menu.innerHTML='<h2 style="font-size:28px;margin:0">باكجامون</h2><p style="margin:0;color:#cfd8d2;font-size:15px">24 خانة · 30 قطعة · زهر حقيقي</p>'+
    '<button style="margin-top:8px;padding:12px 28px;border-radius:14px;border:0;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A;font-weight:800;font-size:17px">ابدأ</button>';
  wrap.appendChild(menu);
  var api=null, booted=false;
  function boot(){
    if(booted) return; booted=true;
    api=build(wrap);
    wrap.addEventListener('pointerup', function(e){ try{ onTapBoard(e); }catch(err){} });
    var hud=document.createElement('div'); hud.className='bg3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
    var stEl=document.createElement('style'); stEl.textContent=CSS3; wrap.appendChild(stEl);
    hud.querySelector('.bg3-card button').addEventListener('click', function(){ start(); });
  }
  menu.querySelector('button').addEventListener('click', function(){
    /* الشاشة بترسم الأول (حالة تحميل) وبعدين المشهد بيتبني — عشان التاب ما يعلّقش */
    menu.innerHTML='<h2 style="font-size:26px;margin:0">باكجامون</h2><p style="margin:0;color:#cfd8d2;font-size:15px">بيتظبط… ثانية واحدة</p>';
    setTimeout(function(){ boot(); if(menu.parentNode) menu.remove(); start(); }, 30);
  });
  return { destroy:function(){ if(api) api.destroy(); } };
}
function start(){
  newGame();
  syncLayout();
  beginTurn();
  if(GS.turn===1) setTimeout(aiTurn, 600);
}
window.Backgammon3D={ cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } }, build:build, mount:mount, start:start, state:B, layout:layout, reset:resetPosition,
  info:function(){ return {ready:B.ready, pieces:B.pieces?B.pieces.children.length:0}; } };

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'backgammon3d', name:'باكجامون 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M4 3l3 8-3 8M9 3l3 8-3 8M14 3l3 8-3 8M19 3l3 8-3 8"/></svg>',
      tagline:'24 خانة · قطع خشب · زهر',
      mount: mount
    });
  }
}catch(e){}

/* ================= محرّك القواعد ================= */
var GS=null;   /* حالة اللعبة */
function newGame(){
  GS={ pts:{}, bar:[0,0], off:[0,0], turn:0, dice:[0,0], used:[false,false], started:false, over:false, winner:-1 };
  for(var p=1;p<=24;p++) GS.pts[p]={l:0,d:0};
  GS.pts[1].l=2; GS.pts[12].l=5; GS.pts[17].l=3; GS.pts[19].l=5;
  GS.pts[6].d=5; GS.pts[8].d=3; GS.pts[13].d=5; GS.pts[24].d=2;
  return GS;
}
function dirOf(pl){ return pl===0 ? -1 : 1; }          /* 0 = فاتح بيتحرك 24→1 */
function homeOf(pl){ return pl===0 ? [1,6] : [19,24]; }
function inHome(pl,p){ var h=homeOf(pl); return p>=h[0] && p<=h[1]; }
function countAt(p,pl){ return pl===0 ? GS.pts[p].l : GS.pts[p].d; }
function oppAt(p,pl){ return pl===0 ? GS.pts[p].d : GS.pts[p].l; }
function barCount(pl){ return GS.bar[pl]; }
function offCount(pl){ return GS.off[pl]; }
function allHome(pl){
  if(GS.bar[pl]>0) return false;
  var h=homeOf(pl), t=0;
  for(var p=1;p<=24;p++){ if(!inHome(pl,p)) t+=countAt(p,pl); }
  return t===0;
}
function pipCount(pl){
  var s=0;
  for(var p=1;p<=24;p++){ var n=countAt(p,pl); if(n) s+=n*(pl===0?p:(25-p)); }
  s+=GS.bar[pl]*25;
  return s;
}
function rollDice(){
  var a=1+Math.floor(Math.random()*6), b=1+Math.floor(Math.random()*6);
  GS.dice=[a,b]; GS.used=[false,false];
  return [a,b];
}
function diceLeft(){
  var out=[];
  for(var i=0;i<2;i++) if(!GS.used[i]) out.push(GS.dice[i]);
  return out;
}
/* كل الحركات القانونية للاعب */
function legalMoves(pl){
  if(GS.over) return [];
  var out=[], d=dirOf(pl), left=diceLeft();
  var seen={};
  function push(from,to,die){
    var k=from+'>'+to+'#'+die;
    if(seen[k]) return; seen[k]=1;
    out.push({from:from,to:to,die:die});
  }
  if(barCount(pl)>0){
    for(var i=0;i<left.length;i++){
      var die=left[i], to=pl===0 ? 25-die : die;
      if(to<1||to>24) continue;
      if(oppAt(to,pl)>=2) continue;
      push(0,to,die);
    }
    return out;
  }
  var canOff=allHome(pl);
  for(var p=1;p<=24;p++){
    if(countAt(p,pl)<=0) continue;
    for(var j=0;j<left.length;j++){
      var dd=left[j], to2=p+d*dd;
      if(to2>=1&&to2<=24){
        if(oppAt(to2,pl)>=2) continue;
        push(p,to2,dd);
      } else if(canOff && pl===0 && to2<1){
        /* تطليع: لازم الزهر يجيب بالظبط، أو يكون أعلى نقطة في البيت */
        var highest=true;
        for(var q=p+1;q<=6;q++) if(countAt(q,pl)>0) highest=false;
        if(to2===0 || highest) push(p,0,dd);
      } else if(canOff && pl===1 && to2>24){
        var highest2=true;
        for(var q2=19;q2<p;q2++) if(countAt(q2,pl)>0) highest2=false;
        if(to2===25 || highest2) push(p,0,dd);
      }
    }
  }
  return out;
}
function applyMove(mv,pl){
  var d=dirOf(pl);
  if(mv.from===0){ GS.bar[pl]--; }
  else { if(pl===0) GS.pts[mv.from].l--; else GS.pts[mv.from].d--; }
  if(mv.to===0){ GS.off[pl]++; }
  else {
    if(oppAt(mv.to,pl)===1){
      if(pl===0) GS.pts[mv.to].d=0; else GS.pts[mv.to].l=0;
      GS.bar[1-pl]++;
    }
    if(pl===0) GS.pts[mv.to].l++; else GS.pts[mv.to].d++;
  }
  for(var i=0;i<2;i++){ if(!GS.used[i] && GS.dice[i]===mv.die){ GS.used[i]=true; break; } }
  if(GS.off[pl]>=15){ GS.over=true; GS.winner=pl; }
  return true;
}
/* الكمبيوتر: جشع بسيط — يفضّل الضرب، بعدين التطليع، بعدين التقدّم */
function bestMove(pl){
  var ms=legalMoves(pl);
  if(!ms.length) return null;
  var best=null, bestScore=-1e9;
  ms.forEach(function(m){
    var s=0;
    if(m.to===0) s+=40;
    if(m.to>0 && oppAt(m.to,pl)===1) s+=30;
    var d=dirOf(pl);
    if(m.to>0) s+=(pl===0?(24-m.to):m.to)*0.35;
    if(m.from>0) s-=(pl===0?(24-m.from):m.from)*0.15;
    s+=Math.random()*0.6;
    if(s>bestScore){ bestScore=s; best=m; }
  });
  return best;
}

/* ================= ربط الحالة بالمجسمات ================= */
function syncLayout(){
  if(!B.pieces) return;
  paintHud();
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  for(var p=1;p<=24;p++){
    var a=pointAnchor(p), l=GS.pts[p].l, d=GS.pts[p].d, i=0;
    for(var j=0;j<l;j++) addPiece(a,i++,true);
    for(var j2=0;j2<d;j2++) addPiece(a,i++,false);
  }
  /* اللي في البار */
  for(var pl=0;pl<2;pl++){
    for(var k=0;k<GS.bar[pl];k++){
      var m=makeChecker(pl===0);
      m.position.set(0, 0.30+k*0.168, pl===0? 0.42 : -0.42);
      m.rotation.y=0.2;
      B.pieces.add(m);
    }
  }
  render();
}
/* ================= الدور ================= */
function beginTurn(){
  GS.used=[false,false];
  rollDice();
  paintHud();
  if(!legalMoves(GS.turn).length){ setTimeout(endTurn, 620); return; }
  syncDice();
  if(GS.turn===0) markLegalSources(); else if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); render(); }
}
function endTurn(){
  if(GS.over){ paintHud(); return; }
  GS.turn=1-GS.turn; GS.used=[false,false];
  beginTurn();
  if(GS.turn===1) setTimeout(aiTurn, 520);
}
function syncDice(){
  if(!B.diceG) return;
  while(B.diceG.children.length) B.diceG.remove(B.diceG.children[0]);
  var d1=makeDie(GS.dice[0]), d2=makeDie(GS.dice[1]);
  d1.position.set(-0.8,0.24,1.15); d1.rotation.y=0.4;
  d2.position.set(0.8,0.24,1.15); d2.rotation.y=-0.3;
  B.diceG.add(d1); B.diceG.add(d2);
  render();
}
function humanPlay(mv){
  if(GS.over||GS.turn!==0) return false;
  var ms=legalMoves(0), ok=null;
  ms.forEach(function(m){ if(m.from===mv.from && m.to===mv.to && m.die===mv.die) ok=m; });
  if(!ok) return false;
  applyMove(ok,0);
  syncLayout(); syncDice();
  if(GS.over) return true;
  if(!legalMoves(0).length) setTimeout(endTurn, 420); else markLegalSources();
  return true;
}
function aiTurn(){
  if(GS.over||GS.turn!==1) return;
  var mv=bestMove(1);
  if(!mv){ setTimeout(endTurn, 380); return; }
  applyMove(mv,1);
  syncLayout(); syncDice();
  if(GS.over) return;
  setTimeout(aiTurn, 520);
}
/* ================= اختبار ذاتي بدون رسم ================= */
function selfTest(games){
  var res={games:0, wins:[0,0], maxMoves:0, stuck:0, avgMoves:0};
  var total=0;
  for(var g=0;g<(games||40);g++){
    newGame(); GS.turn=0; GS.used=[false,false];
    var moves=0, guard=0;
    while(!GS.over && guard<4000){
      guard++;
      var pl=GS.turn;
      GS.used=[false,false]; rollDice();
      var ms=legalMoves(pl);
      if(!ms.length){ GS.turn=1-pl; moves++; continue; }
      var mv=bestMove(pl);
      if(!mv){ GS.turn=1-pl; moves++; continue; }
      applyMove(mv,pl);
      moves++;
      if(!legalMoves(pl).length) GS.turn=1-pl;
    }
    if(!GS.over) res.stuck++;
    else res.wins[GS.winner]++;
    res.games++; total+=moves; if(moves>res.maxMoves) res.maxMoves=moves;
  }
  res.avgMoves=Math.round(total/Math.max(1,res.games));
  return res;
}
window.Backgammon3D.selfTest=selfTest;
window.Backgammon3D.gameState=function(){ return GS; };
window.Backgammon3D.moves=function(pl){ if(!GS) return []; return legalMoves(pl===undefined?GS.turn:pl); };

/* ================= اللمس والاختيار ================= */
var PICK={ from:-1, moves:[] };
function pointAt(x,z){
  if(Math.abs(x)<BARW*0.75 && Math.abs(z)>0.2) return 0;   /* البار */
  var side = z>0 ? 1 : -1;
  var best=0, bd=1e9;
  for(var p=1;p<=24;p++){
    if(pointSide(p)!==side) continue;
    var d=Math.abs(pointX(p)-x);
    if(d<bd){ bd=d; best=p; }
  }
  return bd<TW*0.75 ? best : 0;
}
function clearPick(){
  PICK.from=-1; PICK.moves=[];
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); render(); }
}
function markPoint(p, color, lift){
  if(!B.pickG) return;
  var a = p===0 ? {x:0,z:(GS.turn===0?0.42:-0.42)} : pointAnchor(p);
  var ring=new THREE.Mesh(new THREE.RingGeometry(0.40,0.52,36), new THREE.MeshBasicMaterial({ color:color, transparent:true, opacity:0.95, side:THREE.DoubleSide, depthWrite:false, depthTest:false }));
  ring.rotation.x=-Math.PI/2;
  ring.position.set(a.x, 0.60+(lift||0), a.z);
  ring.renderOrder=12;
  B.pickG.add(ring);
  var glow=new THREE.Mesh(new THREE.CircleGeometry(0.40,28), new THREE.MeshBasicMaterial({ color:color, transparent:true, opacity:0.22, side:THREE.DoubleSide, depthWrite:false, depthTest:false }));
  glow.rotation.x=-Math.PI/2;
  glow.position.set(a.x, 0.59+(lift||0), a.z);
  glow.renderOrder=11;
  B.pickG.add(glow);
}
/* علامة على كل قطعة تقدر تتحرك بالزهر الحالي — من غيرها اللوحة بتبان «مش بتستجيب» */
function markLegalSources(){
  if(!B.pickG||!GS) return;
  while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]);
  if(GS.over||GS.turn!==0){ render(); return; }
  var ms=legalMoves(0), seen={};
  ms.forEach(function(m){ if(seen[m.from]) return; seen[m.from]=1; markPoint(m.from, 0x7BFFA8, 0.003); });
  render();
}
function onTapBoard(ev2){
  if(!B.ready||!GS||GS.over||GS.turn!==0) return;
  var r=B.ren.domElement.getBoundingClientRect();
  var nx=((ev2.clientX-r.left)/r.width)*2-1, ny=-((ev2.clientY-r.top)/r.height)*2+1;
  var ray=new THREE.Raycaster();
  ray.setFromCamera({x:nx,y:ny}, B.cam);
  var plane=new THREE.Plane(new THREE.Vector3(0,1,0), 0);
  var hit=new THREE.Vector3();
  if(!ray.ray.intersectPlane(plane,hit)) return;
  var p=pointAt(hit.x, hit.z);
  if(PICK.from>=0){
    var mv=null;
    PICK.moves.forEach(function(m){ if(m.to===p) mv=m; });
    if(mv){ var res=humanPlay(mv); clearPick(); if(res) return; }
  }
  var ms=legalMoves(0), from=-1;
  ms.forEach(function(m){ if(m.from===p) from=p; });
  if(from<0){
    clearPick();
    if(HUD){ var stEl2=HUD.querySelector('.bg3-status'); if(stEl2) stEl2.textContent='القطعة دي مش متحركة بالزهر ده — المس واحدة من اللي عليها دايرة'; }
    markLegalSources();
    return;
  }
  PICK.from=p; PICK.moves=ms.filter(function(m){ return m.from===p; });
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); }
  markPoint(p, 0xF3C56A, 0.004);
  var seen={};
  PICK.moves.forEach(function(m){ if(seen[m.to]) return; seen[m.to]=1; markPoint(m.to, 0x7BFFA8, 0.002); });
  render();
}
window.Backgammon3D.tap=onTapBoard;
window.Backgammon3D.play=function(f,t){ return humanPlay({from:f,to:t,die:diceLeft()[0]}); };
window.Backgammon3D.pick=PICK;
window.Backgammon3D.autoPlay=function(){ if(!GS||GS.turn!==0) return 'noturn'; var m=legalMoves(0); if(!m.length) return 'none'; humanPlay(m[0]); return 'ok'; };
window.Backgammon3D.hudText=function(){ return HUD?HUD.innerText.replace(/\n+/g,' | '):'no'; };
})();
