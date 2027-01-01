/* السومو: حلبة طينية حقيقية (دوهيو) بحرف قش، مصارعين مجسمين بمواد لامعة وظلال،
   وميكانيكا إيقاع: توقيت الضغطة بيحدد قوة الدفعة، وبعد ٣ دفعات الخصم بيهجم هجمة قوية
   لازم تصدها في الوقت الصح. اللمس والماوس الاتنين. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null, raf:0, clock:null };
var MAT={}, GEO={};
var RING_R=3.0;

/* ---------- أدوات رسم الخامات ---------- */
function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1);
  t.anisotropy=4; return t;
}
function sandCanvas(){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  var grd=g.createRadialGradient(N*0.5,N*0.5,N*0.1,N*0.5,N*0.5,N*0.6);
  grd.addColorStop(0,'#D9B173'); grd.addColorStop(.7,'#C99A57'); grd.addColorStop(1,'#B07E42');
  g.fillStyle=grd; g.fillRect(0,0,N,N);
  for(var i=0;i<9000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,244,214,0.10)':'rgba(96,64,28,0.10)';
    g.fillRect(Math.random()*N,Math.random()*N,1.4,1.4);
  }
  /* خطوط الكنس */
  for(var k=0;k<160;k++){
    g.strokeStyle='rgba(140,100,52,'+(0.03+Math.random()*0.05)+')';
    g.lineWidth=0.8+Math.random()*1.6; g.beginPath();
    var a=Math.random()*Math.PI*2, r0=20+Math.random()*N*0.45;
    g.arc(N/2,N/2,r0,a,a+0.5+Math.random()); g.stroke();
  }
  return c;
}
function clayCanvas(){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#B98B57'; g.fillRect(0,0,N,N);
  for(var i=0;i<7000;i++){
    g.fillStyle=Math.random()>.5?'rgba(226,196,148,0.10)':'rgba(88,58,26,0.12)';
    g.fillRect(Math.random()*N,Math.random()*N,2,2);
  }
  return c;
}
function strawCanvas(){
  var N=256,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#C9A45E'; g.fillRect(0,0,N,N);
  for(var i=0;i<700;i++){
    g.strokeStyle='rgba('+(Math.random()>.5?'250,232,180':'120,86,36')+','+(0.12+Math.random()*0.3)+')';
    g.lineWidth=0.8+Math.random()*2.2; g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=16) g.lineTo(x,y+Math.sin(x*0.05+y)*(3+Math.random()*3));
    g.stroke();
  }
  return c;
}
function skinCanvas(){
  var N=256,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#E8B48A'; g.fillRect(0,0,N,N);
  for(var i=0;i<2600;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,226,200,0.10)':'rgba(150,96,58,0.10)';
    g.fillRect(Math.random()*N,Math.random()*N,2,2);
  }
  return c;
}
function clothCanvas(base,dark){
  var N=256,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
  for(var i=0;i<220;i++){
    g.strokeStyle=dark?'rgba(0,0,0,0.10)':'rgba(255,255,255,0.10)';
    g.lineWidth=1+Math.random()*2; g.beginPath();
    g.moveTo(0,Math.random()*N); g.lineTo(N,Math.random()*N); g.stroke();
  }
  return c;
}

function crowdCanvas(){
  var W=1024,H=256,c=cv(W,H),g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,0,H);
  grd.addColorStop(0,'#0B0705'); grd.addColorStop(.5,'#1A1008'); grd.addColorStop(1,'#080504');
  g.fillStyle=grd; g.fillRect(0,0,W,H);
  var tones=['#2A1A12','#33201A','#241610','#3A2418','#1E1410','#2E1D16'];
  for(var row=0;row<6;row++){
    var y=52+row*32, sc=0.7+row*0.05;
    for(var i=0;i<44;i++){
      var x=(i*23+(row%2)*11+Math.random()*5);
      g.fillStyle=tones[(Math.random()*tones.length)|0];
      g.beginPath(); g.ellipse(x,y,7*sc,8*sc,0,0,Math.PI*2); g.fill();
      g.beginPath(); g.moveTo(x-13*sc,y+30*sc); g.quadraticCurveTo(x,y+6*sc,x+13*sc,y+30*sc); g.closePath(); g.fill();
    }
  }
  /* لمبات دافية معلّقة */
  for(var k=0;k<26;k++){
    var lx=Math.random()*W, ly=6+Math.random()*26;
    var rg=g.createRadialGradient(lx,ly,0,lx,ly,14);
    rg.addColorStop(0,'rgba(255,214,150,0.75)'); rg.addColorStop(1,'rgba(255,190,110,0)');
    g.fillStyle=rg; g.beginPath(); g.arc(lx,ly,14,0,Math.PI*2); g.fill();
  }
  return c;
}
function makeEnv(ren){
  try{
    var s=new THREE.Scene();
    var g=new THREE.SphereGeometry(50,16,12), m=new THREE.MeshBasicMaterial({side:THREE.BackSide});
    var c=cv(64,64), ctx=c.getContext('2d');
    var gr=ctx.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'#fff2d8'); gr.addColorStop(.4,'#8a7a63'); gr.addColorStop(1,'#1a1410');
    ctx.fillStyle=gr; ctx.fillRect(0,0,64,64);
    m.map=new THREE.CanvasTexture(c); s.add(new THREE.Mesh(g,m));
    var pm=new THREE.PMREMGenerator(ren); pm.compileEquirectangularShader();
    var rt=pm.fromScene(s,0.04); pm.dispose(); return rt.texture;
  }catch(e){ return null; }
}
function buildMats(){
  MAT.sand=new THREE.MeshPhysicalMaterial({ map:tex(sandCanvas(),1,1), bumpMap:tex(sandCanvas(),1,1), bumpScale:0.02,
    color:0x6E5539, roughness:0.95, clearcoat:0.03, envMapIntensity:0.18 });   /* أرضية أغمق → المصارع يفصل عنها */
  MAT.clay=new THREE.MeshPhysicalMaterial({ map:tex(clayCanvas(),3,3), color:0x5A452E, roughness:0.85, clearcoat:0.08, envMapIntensity:0.3 });
  MAT.straw=new THREE.MeshPhysicalMaterial({ map:tex(strawCanvas(),7,1), bumpMap:tex(strawCanvas(),7,1), bumpScale:0.03,
    color:0xF0DCA8, roughness:0.78, clearcoat:0.12, envMapIntensity:0.4 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x6B4426, roughness:0.5, metalness:0.05, clearcoat:0.35, clearcoatRoughness:0.4, envMapIntensity:0.7 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.22, metalness:0.95, envMapIntensity:1.2 });
  MAT.skin=new THREE.MeshPhysicalMaterial({ map:tex(skinCanvas(),1,1), color:0xFFFDF8, roughness:0.42, metalness:0.0, emissive:0x5A4630, emissiveIntensity:0.55,
    clearcoat:0.32, clearcoatRoughness:0.35, sheen:0.4, sheenColor:new THREE.Color(0xFFB98A), sheenRoughness:0.6, envMapIntensity:0.5 });
  MAT.beltA=new THREE.MeshPhysicalMaterial({ map:tex(clothCanvas('#B3202A',true),2,1), color:0xFF6A6A, roughness:0.62, clearcoat:0.25, envMapIntensity:0.6 });
  MAT.beltB=new THREE.MeshPhysicalMaterial({ map:tex(clothCanvas('#D9A94C',true),2,1), color:0xFFE2A8, roughness:0.62, clearcoat:0.25, envMapIntensity:0.6 });
  MAT.hair=new THREE.MeshPhysicalMaterial({ color:0x14100E, roughness:0.42, clearcoat:0.5, clearcoatRoughness:0.3, envMapIntensity:0.8 });
  MAT.eye=new THREE.MeshStandardMaterial({ color:0x141010, roughness:0.3 });
}
function lathe(pts,seg){ return new THREE.LatheGeometry(pts.map(function(p){ return new THREE.Vector2(p[0],p[1]); }), seg||48); }

/* ---------- بناء المصارع ---------- */
function buildRikishi(beltMat){
  var g=new THREE.Group();
  function add(m){ m.castShadow=true; m.receiveShadow=true; g.add(m); return m; }
  function limb(a,b,r0,r1,mat){
    var dx=b[0]-a[0], dy=b[1]-a[1], dz=b[2]-a[2];
    var len=Math.sqrt(dx*dx+dy*dy+dz*dz);
    var m=add(new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,len,18), mat));
    m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(dx,dy,dz).normalize());
    return m;
  }
  /* الرجلين: واسعة ومثنية زي وضع السومو */
  [-1,1].forEach(function(sd){
    var hip=[sd*0.34,0.60,0.02], knee=[sd*0.58,0.32,0.12], foot=[sd*0.64,0.09,0.18];
    limb(hip,knee,0.215,0.185,MAT.skin);
    limb(knee,foot,0.185,0.15,MAT.skin);
    var f=add(new THREE.Mesh(new THREE.SphereGeometry(0.19,18,14), MAT.skin));
    f.position.set(foot[0],0.07,foot[2]+0.03); f.scale.set(1.08,0.62,1.5);
  });
  /* صدر وأكتاف: بيدّوا الجسم شبه المصارع مش بيضة */
  var chest=add(new THREE.Mesh(new THREE.SphereGeometry(0.46,26,20), MAT.skin));
  chest.position.set(0,1.02,0.06); chest.scale.set(1.16,0.72,0.92);
  [-1,1].forEach(function(sd){
    var sh=add(new THREE.Mesh(new THREE.SphereGeometry(0.215,22,16), MAT.skin));
    sh.position.set(sd*0.46,1.10,0.05); sh.scale.set(1.05,0.95,1.0);
    var pec=add(new THREE.Mesh(new THREE.SphereGeometry(0.24,20,16), MAT.skin));
    pec.position.set(sd*0.22,1.00,0.22); pec.scale.set(1.1,0.72,0.85);
  });
  /* خط البطن */
  var crease=add(new THREE.Mesh(new THREE.TorusGeometry(0.30,0.022,8,32,Math.PI), MAT.skin));
  crease.position.set(0,0.92,0.24); crease.rotation.x=Math.PI*0.5; crease.rotation.z=Math.PI;
  var navel=add(new THREE.Mesh(new THREE.SphereGeometry(0.045,12,10), MAT.skin));
  navel.position.set(0,0.72,0.52); navel.scale.set(1,1,0.5);
  var fold=add(new THREE.Mesh(new THREE.TorusGeometry(0.34,0.018,8,32,Math.PI), MAT.skin));
  fold.position.set(0,0.64,0.30); fold.rotation.x=Math.PI*0.5; fold.rotation.z=Math.PI;
  /* الجسم: بطن كبير مايل للأمام شوية */
  var body=add(new THREE.Mesh(lathe([
    [0.00,0.00],[0.34,0.02],[0.47,0.20],[0.57,0.44],[0.60,0.70],[0.57,0.94],
    [0.48,1.14],[0.37,1.28],[0.27,1.36],[0.22,1.40]
  ],56), MAT.skin));
  body.position.set(0,0.56,0.02); body.rotation.x=0.10; body.scale.set(1.04,0.74,0.92);
  /* الحزام */
  var belt=add(new THREE.Mesh(new THREE.CylinderGeometry(0.565,0.60,0.26,40,1,true), beltMat));
  belt.position.set(0,0.70,0.04); belt.rotation.x=0.10;
  var knot=add(new THREE.Mesh(new THREE.BoxGeometry(0.22,0.26,0.12), beltMat));
  knot.position.set(0,0.66,0.58); knot.rotation.x=0.1;
  var sash=add(new THREE.Mesh(new THREE.BoxGeometry(0.13,0.36,0.05), beltMat));
  sash.position.set(0.12,0.47,0.55); sash.rotation.z=0.22;
  /* الدراعين: ممدودين لقدام وانت شبه راكع */
  [-1,1].forEach(function(sd){
    var sh=[sd*0.50,1.10,0.12], el=[sd*0.66,0.82,0.34], hand=[sd*0.52,0.62,0.60];
    limb(sh,el,0.155,0.135,MAT.skin);
    limb(el,hand,0.135,0.115,MAT.skin);
    var fist=add(new THREE.Mesh(new THREE.SphereGeometry(0.15,18,14), MAT.skin));
    fist.position.set(hand[0],hand[1],hand[2]+0.02); fist.scale.set(1.05,0.95,1.1);
  });
  /* الرقبة والراس */
  var neck=add(new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.22,0.16,18), MAT.skin));
  neck.position.set(0,1.40,0.06);
  var head=add(new THREE.Mesh(new THREE.SphereGeometry(0.245,30,24), MAT.skin));
  head.position.set(0,1.60,0.07); head.scale.set(1,1.05,1.0);
  var jaw=add(new THREE.Mesh(new THREE.SphereGeometry(0.19,24,18), MAT.skin));
  jaw.position.set(0,1.52,0.11); jaw.scale.set(1.05,0.8,1.0);
  /* الشعر */
  var cap=add(new THREE.Mesh(new THREE.SphereGeometry(0.252,28,18,0,Math.PI*2,0,Math.PI*0.44), MAT.hair));
  cap.position.set(0,1.62,0.06);
  var top=add(new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.08,0.24,16), MAT.hair));
  top.position.set(0,1.86,0.03); top.rotation.x=-0.20;
  var topTip=add(new THREE.Mesh(new THREE.SphereGeometry(0.075,14,12), MAT.hair));
  topTip.position.set(0,1.98,-0.01);
  /* الوش */
  [-1,1].forEach(function(sd){
    var e=add(new THREE.Mesh(new THREE.SphereGeometry(0.034,12,10), MAT.eye));
    e.position.set(sd*0.088,1.645,0.285);
    var br=add(new THREE.Mesh(new THREE.BoxGeometry(0.105,0.024,0.03), MAT.hair));
    br.position.set(sd*0.088,1.70,0.285); br.rotation.z=-sd*0.22;
  });
  var nose=add(new THREE.Mesh(new THREE.SphereGeometry(0.045,12,10), MAT.skin));
  nose.position.set(0,1.60,0.30); nose.scale.set(1,0.9,1.1);
  var mouth=add(new THREE.Mesh(new THREE.BoxGeometry(0.10,0.018,0.02), MAT.eye));
  mouth.position.set(0,1.515,0.285);
  return g;
}

/* ---------- الحلبة ---------- */
function build(host){
  if(!MAT.sand) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.02;
  host.appendChild(ren.domElement);
  ren.domElement.style.cssText='position:absolute;left:0;top:0;width:100%;height:100%;display:block';

  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x1A120C);
  scene.fog=new THREE.Fog(0x1A120C, 14, 34);
  scene.environment=makeEnv(ren);

  var cam=new THREE.PerspectiveCamera(38, W/H, 0.1, 120);
  fitCam(cam, W, H);

  /* القاعة: أرضية خشب داكنة */
  var floor=new THREE.Mesh(new THREE.CircleGeometry(26,64), new THREE.MeshPhysicalMaterial({
    color:0x2A1C12, roughness:0.72, clearcoat:0.2, envMapIntensity:0.35 }));
  floor.rotation.x=-Math.PI/2; floor.position.y=-0.62; floor.receiveShadow=true; scene.add(floor);

  /* قاعة السومو: حيطة دايرية عليها جمهور ولمبات */
  var hall=new THREE.Mesh(new THREE.CylinderGeometry(13,13,10,64,1,true), new THREE.MeshStandardMaterial({
    map:tex(crowdCanvas(),2,1), color:0xC9B49A, roughness:0.95, metalness:0.0, side:THREE.BackSide,
    emissive:0x120A05, emissiveIntensity:0.6 }));
  hall.position.y=3.4; scene.add(hall);
  /* سقف داكن */
  var ceil=new THREE.Mesh(new THREE.CircleGeometry(13,64), new THREE.MeshStandardMaterial({ color:0x0A0705, roughness:1 }));
  ceil.rotation.x=Math.PI/2; ceil.position.y=8.3; scene.add(ceil);
  /* ٤ كشافات معلّقة */
  [[-6,0,-5],[6,0,-5],[-6,0,5],[6,0,5]].forEach(function(p){
    var lamp=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.5,0.36,16), MAT.gold);
    lamp.position.set(p[0]*0.45,20.0,p[2]*0.45); scene.add(lamp);   /* فوق مجال الرؤية: جسم الكشاف ميبانش في الكادر، الإضاءة شغالة */
    var bulb=new THREE.Mesh(new THREE.SphereGeometry(0.26,14,12), new THREE.MeshBasicMaterial({ color:0xFFE6B8 }));
    bulb.position.set(p[0]*0.45,19.78,p[2]*0.45); scene.add(bulb);
  });

  /* قاعدة خشب */
  var base=new THREE.Mesh(new THREE.CylinderGeometry(RING_R+0.62,RING_R+0.70,0.34,64), MAT.wood);
  base.position.y=-0.45; base.castShadow=true; base.receiveShadow=true; scene.add(base);
  var rimGold=new THREE.Mesh(new THREE.TorusGeometry(RING_R+0.655,0.035,12,72), MAT.gold);
  rimGold.rotation.x=Math.PI/2; rimGold.position.y=-0.28; scene.add(rimGold);

  /* سطح الدوهيو */
  var clay=new THREE.Mesh(new THREE.CylinderGeometry(RING_R,RING_R,0.18,72), MAT.clay);
  clay.position.y=-0.19; clay.castShadow=true; clay.receiveShadow=true; scene.add(clay);
  var sand=new THREE.Mesh(new THREE.CircleGeometry(RING_R-0.34,72), MAT.sand);
  sand.rotation.x=-Math.PI/2; sand.position.y=-0.098; sand.receiveShadow=true; scene.add(sand);

  /* حرف القش */
  var ring=new THREE.Mesh(new THREE.TorusGeometry(RING_R-0.15,0.115,14,84), MAT.straw);
  ring.rotation.x=Math.PI/2; ring.position.y=-0.06; ring.castShadow=true; ring.receiveShadow=true; scene.add(ring);

  /* خطوط البداية: شرطين أبيضين */
  [0,1].forEach(function(i){
    var l=new THREE.Mesh(new THREE.PlaneGeometry(0.06,0.62), new THREE.MeshBasicMaterial({ color:0xFFF7E6, transparent:true, opacity:0.85 }));
    l.rotation.x=-Math.PI/2; l.position.set(-0.62+i*1.24,-0.094,0); scene.add(l);
  });

  /* المصارعين */
  var me=buildRikishi(MAT.beltA); me.position.set(-0.95,0,0); me.rotation.y=Math.PI/2-0.30; scene.add(me);
  var foe=buildRikishi(MAT.beltB); foe.position.set(0.95,0,0); foe.rotation.y=-Math.PI/2+0.30; scene.add(foe);

  /* إضاءة */
  scene.add(new THREE.HemisphereLight(0xFFE9C8, 0x241610, 0.40));   /* قلّلنا الضوء العام عشان التباين يبان */
  scene.add(new THREE.AmbientLight(0xFFEBD2, 0.07));
  var key=new THREE.SpotLight(0xFFF0D6, 280, 30, Math.PI/4.6, 0.5, 1.4);   /* ضوء رئيسي أقوى → الجسم يفصل عن الأرض */
  key.position.set(-2.6,8.4,5.4); key.target.position.set(0,0.4,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0005; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=26;
  scene.add(key); scene.add(key.target);
  var rim=new THREE.DirectionalLight(0x9FC4FF, 0.55); rim.position.set(6,5.5,-6); scene.add(rim);
  var warm=new THREE.DirectionalLight(0xFFC98A, 0.35); warm.position.set(-6,4,-4.5); scene.add(warm);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.me=me; B.foe=foe; B.ready=true; B.clock=new THREE.Clock();
  loop();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ cancelAnimationFrame(B.raf); window.removeEventListener('resize',onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function fitCam(cam,W,H){
  /* نفس طريقة الودو: إسقاط زوايا الحلبة على الكاميرا وبعّد لحد ما كلها تدخل.
     الأرقام الثابتة القديمة كانت بتقص المصارعين من الجنبتين على ٣٦٠×٨٠٠ */
  var aspect=W/H;
  cam.fov=36; cam.aspect=aspect; cam.updateProjectionMatrix();
  var tgt=new THREE.Vector3(0,0.85,0);
  /* زاوية أعلى شوية من ٣/٤ → الحلبة تبان أقرب لدائرة وتاخد ارتفاع أكبر */
  var dir=new THREE.Vector3(1.6,7.0,3.4).normalize();   /* ~62° — الحلبة تبان دايرة وتاخد ارتفاع أكبر */
  /* نقاط الحلبة على الأرضية، ونقاط قصيرة عند نصف قطر المصارعين — مش ٢.٢ فوق الحلبة
     (ده كان بيباعد الكاميرا ويخلّي المصارعين صغيرين والفراغ كبير) */
  var RB=RING_R+0.72, pts=[];
  for (var i=0;i<16;i++){
    var a=i/16*Math.PI*2, x=Math.cos(a)*RB, z=Math.sin(a)*RB;
    pts.push(new THREE.Vector3(x,0,z));
  }
  for (var m=0;m<8;m++){
    var b2=m/8*Math.PI*2;
    pts.push(new THREE.Vector3(Math.cos(b2)*1.55,1.85,Math.sin(b2)*1.55));
  }
  function place(d){
    cam.position.copy(tgt).addScaledVector(dir,d);
    cam.lookAt(tgt); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  }
  function bbox(){
    var x0=9,x1=-9,y0=9,y1=-9;
    for (var j=0;j<pts.length;j++){
      var v=pts[j].clone().project(cam);
      if (v.x<x0) x0=v.x; if (v.x>x1) x1=v.x;
      if (v.y<y0) y0=v.y; if (v.y>y1) y1=v.y;
    }
    return {w:(x1-x0)/2, h:(y1-y0)/2};
  }
  /* القيد على العرض مش الارتفاع: على شاشة طويلة الارتفاع بيقفل الأول فالحلبة تفضل ٦١% من العرض.
     بنقرّب لحد عرض ٨٨%، ولو الارتفاع عدّى ٩٦% بنرفع زاوية الكاميرا (لحد ٧٢° كحد أقصى عشان المشهد
     ميبقاش خريطة من فوق) بدل ما نبعّد. */
  var rXZ=Math.sqrt(1.6*1.6+3.4*3.4);
  function elevDir(deg){
    var rad=deg*Math.PI/180;
    return new THREE.Vector3(1.6/rXZ*Math.cos(rad), Math.sin(rad), 3.4/rXZ*Math.cos(rad)).normalize();
  }
  var last=26.0;
  for (var el=36; el<=62; el+=4){
    dir.copy(elevDir(el));
    var lo=4.0, hi=44.0;
    for (var it=0; it<24; it++){
      var mid=(lo+hi)/2;
      place(mid);
      var bb=bbox();
      if (bb.w>0.80||bb.h>0.74) lo=mid; else hi=mid;
    }
    last=(lo+hi)/2; place(last);
    if (bbox().h<=0.74) break;
  }
  place(last);
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H);
}
function loop(){
  B.raf=requestAnimationFrame(loop);
  var t=B.clock?B.clock.getElapsedTime():0;
  var _dt=t-(B._pt===undefined?t:B._pt); B._pt=t;
  if(_dt>0.05) _dt=0.05; if(_dt<0) _dt=0;
  try{ tick(_dt); }catch(e){}
  if(B.ren&&B.scene&&B.cam) B.ren.render(B.scene,B.cam);
}

/* ================= اللعب ================= */
var G=null, HUD=null;
var PUSH_MAX=3;
function newGame(){
  G={ phase:'idle', power:0, dir:1, speed:1.0, meter:0, taps:0, round:0,
      myPush:0, foePush:0, myBack:0, foeBack:0, msg:'', busy:false, brace:false, over:false };
}
function hudHtml(){
  return ''+
  '<div class="sm-top"><div class="sm-name">السومو</div>'+
    '<div class="sm-bars">'+
      '<div class="sm-box"><span>دفعاتك</span><b id="sm-mine">0</b></div>'+
      '<div class="sm-box"><span>الخصم</span><b id="sm-foe">0</b></div>'+
      '<div class="sm-box"><span>الجولة</span><b id="sm-round">1</b></div>'+
    '</div></div>'+
  '<div class="sm-meter" id="sm-meter"><i id="sm-zone"></i><b id="sm-needle"></b></div>'+
  '<div class="sm-msg cg-msg" id="sm-msg">اضغط في الوقت الصح عشان تدفع</div>'+
  '<div class="sm-acts"><button id="sm-go">ابدأ</button></div>';
}
var CSS=''+
'.sm-root{position:absolute;inset:0;top:0 !important;z-index:8800;font-family:Tajawal,Cairo,system-ui,sans-serif;direction:rtl;background:#160d08}'+
'.sm-top{position:absolute;top:10px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;z-index:3}'+
'.sm-name{font:900 20px Tajawal,sans-serif;color:#FFE0AE;text-shadow:0 2px 10px rgba(0,0,0,.8)}'+
'.sm-bars{display:flex;gap:10px}'+
'.sm-box{display:flex;flex-direction:column;align-items:center;padding:6px 16px;border-radius:14px;'+
  'background:rgba(18,10,6,.78);border:1px solid rgba(255,206,140,.3);box-shadow:0 8px 20px rgba(0,0,0,.45)}'+
'.sm-box span{font:800 11px Tajawal,sans-serif;color:rgba(255,214,168,.9)}'+
'.sm-box b{font:900 17px Tajawal,sans-serif;color:#FFF3E2;direction:ltr}'+
'.sm-meter{position:absolute;left:50%;transform:translateX(-50%);bottom:96px;width:min(72%,760px);height:26px;'+
  'border-radius:14px;background:rgba(12,7,4,.82);border:1px solid rgba(255,206,140,.35);'+
  'box-shadow:inset 0 2px 8px rgba(0,0,0,.6),0 8px 22px rgba(0,0,0,.45);z-index:3;overflow:hidden}'+
'.sm-meter i{position:absolute;top:0;bottom:0;background:linear-gradient(180deg,rgba(255,214,120,.9),rgba(214,150,52,.9));'+
  'border-radius:10px;box-shadow:0 0 18px rgba(255,196,90,.65)}'+
'.sm-meter b{position:absolute;top:-4px;bottom:-4px;width:6px;border-radius:4px;background:#FFF6E4;'+
  'box-shadow:0 0 14px rgba(255,255,255,.9)}'+
'.sm-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:134px;text-align:center;font:900 17px Tajawal,sans-serif;'+
  'color:#FFE6C0;background:rgba(12,7,4,.86);border:1px solid rgba(255,206,140,.35);border-radius:14px;padding:7px 20px;'+
  'box-shadow:0 8px 22px rgba(0,0,0,.5);z-index:4;pointer-events:none;max-width:min(86%,760px)}'+
'.sm-acts{position:absolute;left:0;right:0;bottom:12px;display:flex;justify-content:center;gap:10px;z-index:5;pointer-events:auto}'+
'.sm-acts button{border:0;border-radius:16px;padding:11px 34px;font:900 16px Tajawal,sans-serif;cursor:pointer;pointer-events:auto;'+
  'background:linear-gradient(180deg,#FFE0A8,#D9A94C);color:#2A1708;box-shadow:0 6px 0 #8A5F1C,0 12px 24px rgba(0,0,0,.45)}'+
'.sm-acts button:active{transform:translateY(2px);box-shadow:0 3px 0 #8A5F1C}'+
'.sm-flash{position:absolute;inset:0;pointer-events:none;z-index:2;opacity:0;transition:opacity .18s;'+
  'background:radial-gradient(circle at 50% 55%,rgba(255,236,190,.55),transparent 62%)}'+
'.sm-end{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:radial-gradient(circle at 50% 45%,rgba(24,12,6,.72),rgba(6,3,2,.94));'+
  'font-family:Tajawal,sans-serif;direction:rtl}'+
'.sm-end .card{display:flex;flex-direction:column;align-items:center;gap:12px;padding:26px 42px;border-radius:26px;'+
  'background:linear-gradient(180deg,rgba(46,26,12,.96),rgba(18,10,5,.98));border:2px solid rgba(243,197,106,.65);'+
  'box-shadow:0 26px 60px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,231,180,.35);text-align:center}'+
'.sm-end h2{margin:0;font:900 34px Tajawal,sans-serif;letter-spacing:.5px}'+
'.sm-end.win h2{color:#FFE6A8;text-shadow:0 0 26px rgba(255,196,90,.85)}'+
'.sm-end.lose h2{color:#FFB0A0;text-shadow:0 0 26px rgba(255,90,60,.55)}'+
'.sm-end p{margin:0;font:800 15px Tajawal,sans-serif;color:#E8D6BC}'+
'.sm-end .row{display:flex;gap:10px;margin-top:6px}'+
'.sm-end button{border:0;border-radius:15px;padding:12px 26px;font:900 16px Tajawal,sans-serif;cursor:pointer;pointer-events:auto;'+
  'background:linear-gradient(180deg,#FFE0A8,#D9A94C);color:#2A1708;box-shadow:0 6px 0 #8A5F1C}'+
'.sm-end button.ghost{background:rgba(255,224,168,.14);color:#FFE6C0;border:1px solid rgba(255,206,140,.5);box-shadow:none}';

function el(id){ return HUD?HUD.querySelector(id):null; }
function say(t){ G.msg=t; var m=el('#sm-msg'); if(m) m.textContent=t; }
function paintHud(){
  var a=el('#sm-mine'), b=el('#sm-foe'), r=el('#sm-round');
  if(a) a.textContent=String(G.myPush);
  if(b) b.textContent=String(G.foePush);
  if(r) r.textContent=String(Math.min(G.round+1,PUSH_MAX+1));
  var _a=document.querySelector('.sm-acts'); if(_a) _a.style.display = (G.phase==='idle')?'flex':'none';
}
function startRound(){
  G.busy=false; G.phase='meter'; G.meter=0; G.dir=1; G.speed=0.82+0.04*G.round;
  G.zone=0.38+Math.random()*0.12; G.zoneW=G.round>=2?0.20:0.26;
  var z=el('#sm-zone'), n=el('#sm-needle');
  if(z){ z.style.left=(G.zone*100)+'%'; z.style.width=(G.zoneW*100)+'%'; }
  say('اضغط في المنطقة الدهبي');
  paintHud();
}
function tick(dt){
  if(!G) return;
  if(G.phase==='meter'){
    G.meter+=G.dir*dt*G.speed;
    if(G.meter>1){ G.meter=1; G.dir=-1; }
    if(G.meter<0){ G.meter=0; G.dir=1; }
    var n=el('#sm-needle'); if(n) n.style.left=(G.meter*100)+'%';
  }
}
function tapNow(){
  if(!G) return;
  if(G.phase==='idle'||G.over) return;
  if(G.phase!=='meter'&&G.phase!=='brace') return;
  if(G.busy) return;
  G.busy=true;
  /* المنطقة المحسوبة = المنطقة الباينة + ١٠٪ هامش رحمة على كل ناحية،
     لأن اللاعب بيدوس على اللي شايفه والضغطة بتتسجل بعد ~١٥٠ms والمؤشر بيتحرك. */
  var _mz=G.zoneW*0.10;
  var inZone = G.meter>=(G.zone-_mz) && G.meter<=(G.zone+G.zoneW+_mz);
  var near = Math.abs(G.meter-(G.zone+G.zoneW/2))<0.34;
  if(G.phase==='brace'){
    if(inZone){ say('صدّيت الهجمة!'); G.brace=false; G.phase='meter'; G.busy=false; startRound(); return; }
    say('الهجمة عدّت — رجعت لورا'); G.myBack+=0.34; G.foePush++;
    afterExchange(); return;
  }
  var gain = inZone?1.0:(near?0.60:0.30);
  var foe = 0.28+Math.random()*0.42;   /* أقصى ٠.٧٠ بدل ٠.٩٤ */
  if(gain>=foe){ G.myPush++; G.foeBack+=0.30+0.22*gain; say(inZone?'دفعة قوية!':'دفعة حلوة'); }
  else { G.foePush++; G.myBack+=0.24+0.20*foe; say('الخصم غلبك في الدفعة دي'); }
  flash(inZone);
  afterExchange();
}
function flash(strong){
  var f=document.querySelector('.sm-flash');
  if(!f) return;
  f.style.opacity=strong?'0.9':'0.45';
  setTimeout(function(){ f.style.opacity='0'; },160);
}
function afterExchange(){
  paintHud();
  G.round++;
  /* الخصم بيهجم هجمة قوية بعد ٣ دفعات */
  if(G.myBack>=1 || G.foeBack>=1){ finish(); return; }
  if(G.round>=PUSH_MAX && !G.brace){
    G.brace=true; G.phase='brace'; G.meter=0; G.dir=1; G.speed=1.5;
    G.zone=0.38+Math.random()*0.10; G.zoneW=0.20;
    var z=el('#sm-zone'); if(z){ z.style.left=(G.zone*100)+'%'; z.style.width=(G.zoneW*100)+'%'; }
    say('هجمة قوية من الخصم — اضغط في الدهبي!');
    G.busy=false;
    return;
  }
  setTimeout(function(){ if(!G.over) startRound(); },520);
}
function finish(){
  G.over=true; G.phase='over';
  var won=G.foeBack>=1;
  say(won?'كسبت! الخصم طلع بره الحلبة':'الخصم دفعك بره الحلبة');
  var again = function(){ try { reset(); } catch(e){} };
  var toLobby = function(){ try { var ex=document.getElementById('cafe-exit-btn'); if(ex) ex.click(); } catch(e){} };
  if (window.CafeEndScreen && CafeEndScreen.show){
    CafeEndScreen.show({
      win: !!won,
      title: won ? 'كسبت' : 'خسرت',
      sub: won ? 'الخصم طلع بره الحلبة' : 'الخصم دفعك بره الحلبة',
      stats: [{ label:'دفعاتك', value: G.myPush }, { label:'دفعات الخصم', value: G.foePush }],
      button: 'العب تاني',
      onClose: again,
      secondary: { label:'رجوع للقاعة', onClick: toLobby }
    });
  } else { again(); }
}
function reset(){
  newGame(); paintHud(); startRound();
  var _acts=document.querySelector('.sm-acts'); if(_acts) _acts.style.display='none';
  var acts=el('.sm-acts');
  if(acts) acts.innerHTML='<button id="sm-go">ابدأ</button>';
  var b=el('#sm-go'); if(b) b.addEventListener('click', function(){ reset(); });
  if(B.me) B.me.position.set(-0.95,0,0);
  if(B.foe) B.foe.position.set(0.95,0,0);
}
/* حركة بسيطة للمصارعين حسب التقدّم */
function updatePose(){
  if(!B.me||!B.foe||!G) return;
  var meX=-0.95 + G.myBack*1.35, foeX=0.95 - G.foeBack*1.35;
  if(foeX-meX<1.35){ var mid=(meX+foeX)/2; meX=mid-0.68; foeX=mid+0.68; }
  B.me.position.x += (meX-B.me.position.x)*0.12;
  B.foe.position.x += (foeX-B.foe.position.x)*0.12;
  var bob=Math.sin(Date.now()*0.004)*0.012;
  B.me.position.y=bob; B.foe.position.y=-bob;
  var lean=G.phase==='meter'?0.10:0.02;
  B.me.rotation.z=lean; B.foe.rotation.z=-lean;
}

function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.className='sm-root';
  wrap.style.cssText='position:absolute;inset:0;background:#1A120C';
  host.appendChild(wrap);
  var api=build(wrap);
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  var hud=document.createElement('div'); hud.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none';
  hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var fl=document.createElement('div'); fl.className='sm-flash'; wrap.appendChild(fl);
  /* اللمس والماوس الاتنين */
  var lastTap=0;
  function onPointer(e){
    var t=Date.now(); if(t-lastTap<120) return; lastTap=t;
    tapNow();
  }
  wrap.addEventListener('pointerdown', function(e){
    if(e.target && e.target.tagName==='BUTTON') return;
    onPointer(e);
  });
  wrap.addEventListener('click', function(e){
    if(e.target && e.target.tagName==='BUTTON') return;
    if(Date.now()-lastTap<700) return;
    onPointer(e);
  });
  var go=el('#sm-go');
  if(go) go.addEventListener('click', function(){ reset(); });
  newGame(); paintHud();
  setTimeout(function(){ try{ onResize(); }catch(e){} }, 90);
  var tickId=setInterval(updatePose, 60);
  return { destroy:function(){ clearInterval(tickId); api.destroy(); } };
}

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'sumo3d', name:'السومو الصيني',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="9.4" cy="9" r="2.1"/><circle cx="14.6" cy="9" r="2.1"/><path d="M7 15.5c1.6 1.4 3.2 2 5 2s3.4-.6 5-2"/></svg>',
      tagline:'حلبة طينية · مصارعين مجسمين · إيقاع',
      mount: mount
    });
  }
}catch(e){}
})();
