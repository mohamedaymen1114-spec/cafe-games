/* الذاكرة 3D — كروت حقيقية على جوخ، اقلب كرتين ولاقي كل زوج.
   نفس قواعد نسخة ٢د: أزواج · حركات · وقت. مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
var COLS=5, ROWS=4, PAIRS=COLS*ROWS/2, SECONDS=120;
var CW=1.05, CD=1.56, GAP=0.14, T=0.10;
var B={ready:false,scene:null,cam:null,ren:null,host:null,root:null,cards:[]};
var S={pairs:0,moves:0,left:SECONDS,busy:false,over:false,msg:'اقلب كرتين ولاقي الزوج'};
var HUD=null, MAT={}, timer=null, raf=0, anims=[];
var MMTOP=126;
var MMBOT=118; /* مساحة الأزرار تحت — اللوح بيخلص فوقها فمافيش تراكب مع «لعبة جديدة» */ /* الشريط العلوي بياخد 78px — اللوح بيبدأ تحته فمافيش كارت متغطي */

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function feltCanvas(){
  var M=512,c=cv(M,M),g=c.getContext('2d');
  g.fillStyle='#2F6B4A'; g.fillRect(0,0,M,M);
  for(var i=0;i<90000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.06)'; g.fillRect(Math.random()*M,Math.random()*M,1.2,1.2); }
  return c;
}
function feltNormal(){
  var M=256,c=cv(M,M),g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,M,M);
  for(var i=0;i<26000;i++){ var v=120+Math.random()*30; g.fillStyle='rgb('+v+','+v+',255)'; g.fillRect(Math.random()*M,Math.random()*M,1.4,1.4); }
  return c;
}
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); t.anisotropy=4; t.colorSpace=THREE.SRGBColorSpace; return t; }
function makeEnv(ren){
  try{
    var s=new THREE.Scene(); var g=new THREE.SphereGeometry(50,16,12), m=new THREE.MeshBasicMaterial({side:THREE.BackSide});
    var c=cv(64,64), ctx=c.getContext('2d'); var gr=ctx.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'#dfe8ff'); gr.addColorStop(.45,'#7d8fa8'); gr.addColorStop(1,'#141a18');
    ctx.fillStyle=gr; ctx.fillRect(0,0,64,64); m.map=new THREE.CanvasTexture(c); s.add(new THREE.Mesh(g,m));
    var pm=new THREE.PMREMGenerator(ren); pm.compileEquirectangularShader();
    var rt=pm.fromScene(s,0.04); pm.dispose(); return rt.texture;
  }catch(e){ return null; }
}
/* ---------- رسم وش الكرت ---------- */
function goldGrad(g,x0,y0,x1,y1){
  var gr=g.createLinearGradient(x0,y0,x1,y1);
  gr.addColorStop(0,'#F0CE78'); gr.addColorStop(.45,'#C58A22'); gr.addColorStop(1,'#6E4310');
  return gr;
}
function emblem(g,k){
  g.save(); g.translate(128,190); g.shadowColor='rgba(70,38,0,.45)'; g.shadowBlur=12; g.shadowOffsetY=3;
  if(k===0){ /* نجمة */
    var gr=goldGrad(g,-70,-70,70,70); g.fillStyle=gr;
    g.beginPath();
    for(var i=0;i<10;i++){ var a=-Math.PI/2+i*Math.PI/5, rr=i%2?30:74; var x=Math.cos(a)*rr,y=Math.sin(a)*rr; i?g.lineTo(x,y):g.moveTo(x,y); }
    g.closePath(); g.fill();
    g.strokeStyle='rgba(120,72,10,.55)'; g.lineWidth=3; g.stroke();
  } else if(k===1){ /* هلال */
    g.fillStyle=goldGrad(g,-60,-70,60,70);
    g.beginPath(); g.arc(0,0,72,0,Math.PI*2); g.arc(26,-8,60,0,Math.PI*2,true); g.fill();
  } else if(k===2){ /* شمس */
    g.fillStyle='#F08A1E';
    for(var r=0;r<12;r++){ g.save(); g.rotate(r*Math.PI/6); g.beginPath(); g.moveTo(-9,-64); g.lineTo(0,-92); g.lineTo(9,-64); g.closePath(); g.fill(); g.restore(); }
    var rg=g.createRadialGradient(-16,-18,6,0,0,58); rg.addColorStop(0,'#FFD98A'); rg.addColorStop(.6,'#F5A623'); rg.addColorStop(1,'#D2700C');
    g.fillStyle=rg; g.beginPath(); g.arc(0,0,54,0,Math.PI*2); g.fill();
  } else if(k===3){ /* مفتاح */
    g.strokeStyle=goldGrad(g,-60,-60,60,60); g.lineWidth=17; g.lineCap='round';
    g.beginPath(); g.arc(-34,-34,34,0,Math.PI*2); g.stroke();
    g.beginPath(); g.moveTo(-10,-10); g.lineTo(52,52); g.stroke();
    g.beginPath(); g.moveTo(24,52); g.lineTo(52,24); g.stroke();
    g.beginPath(); g.moveTo(46,74); g.lineTo(74,46); g.stroke();
  } else if(k===4){ /* كوباية شاي */
    g.fillStyle='rgba(210,235,225,.55)'; g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=4;
    g.beginPath(); g.moveTo(-44,-62); g.lineTo(44,-62); g.lineTo(30,66); g.lineTo(-30,66); g.closePath(); g.fill(); g.stroke();
    g.fillStyle='#B4341B'; g.beginPath(); g.moveTo(-37,-40); g.lineTo(37,-40); g.lineTo(28,60); g.lineTo(-28,60); g.closePath(); g.fill();
    g.fillStyle='rgba(255,255,255,.35)'; g.fillRect(-30,-36,10,88);
  } else if(k===5){ /* نرد */
    g.fillStyle='#F7F2E4'; g.strokeStyle='#C9B27C'; g.lineWidth=4;
    g.beginPath(); g.roundRect?g.roundRect(-64,-64,128,128,20):g.rect(-64,-64,128,128); g.fill(); g.stroke();
    g.fillStyle='#2C1B10';
    [[-34,-34],[0,0],[34,34],[-34,34],[34,-34]].forEach(function(p){ g.beginPath(); g.arc(p[0],p[1],12,0,Math.PI*2); g.fill(); });
  } else if(k===6){ /* ورقة */
    var lg=g.createLinearGradient(-60,-70,60,70); lg.addColorStop(0,'#5FC24A'); lg.addColorStop(1,'#1E6B22');
    g.fillStyle=lg; g.beginPath(); g.moveTo(0,-74); g.bezierCurveTo(70,-40,60,44,0,76); g.bezierCurveTo(-60,44,-70,-40,0,-74); g.fill();
    g.strokeStyle='rgba(240,255,235,.75)'; g.lineWidth=4; g.beginPath(); g.moveTo(0,-58); g.lineTo(0,62); g.stroke();
  } else if(k===7){ /* سمكة */
    var fg=g.createLinearGradient(-70,-40,60,40); fg.addColorStop(0,'#3FD0C9'); fg.addColorStop(1,'#12707E');
    g.fillStyle=fg; g.beginPath(); g.ellipse(-6,0,66,42,0,0,Math.PI*2); g.fill();
    g.beginPath(); g.moveTo(52,0); g.lineTo(84,-38); g.lineTo(84,38); g.closePath(); g.fill();
    g.fillStyle='#0B2A2E'; g.beginPath(); g.arc(-42,-8,9,0,Math.PI*2); g.fill();
  } else { /* جرس */
    var bg2=g.createLinearGradient(-50,-70,50,60); bg2.addColorStop(0,'#F2C15A'); bg2.addColorStop(1,'#96601A');
    g.fillStyle=bg2; g.beginPath(); g.moveTo(-58,48); g.quadraticCurveTo(-52,-10,-34,-30); g.quadraticCurveTo(-22,-44,-22,-56);
    g.lineTo(22,-56); g.quadraticCurveTo(22,-44,34,-30); g.quadraticCurveTo(52,-10,58,48); g.closePath(); g.fill();
    g.beginPath(); g.arc(0,60,15,0,Math.PI*2); g.fill();
  }
  g.restore();
}
function faceCanvas(k){
  var W=256,H=380,c=cv(W,H),g=c.getContext('2d');
  var bg=g.createLinearGradient(0,0,0,H); bg.addColorStop(0,'#FCF6E6'); bg.addColorStop(.5,'#F3E9CE'); bg.addColorStop(1,'#E7D9B6');
  g.fillStyle=bg; g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(190,150,70,.85)'; g.lineWidth=6; g.strokeRect(12,12,W-24,H-24);
  g.strokeStyle='rgba(190,150,70,.45)'; g.lineWidth=2; g.strokeRect(24,24,W-48,H-48);
  g.fillStyle='rgba(190,150,70,.6)';
  [[24,24],[W-24,24],[24,H-24],[W-24,H-24]].forEach(function(p){ g.beginPath(); g.arc(p[0],p[1],5,0,Math.PI*2); g.fill(); });
  emblem(g,k);
  return c;
}
var ATLAS_COLS=5;
function faceAtlas(){
  var c=cv(256*ATLAS_COLS,380*2), g=c.getContext('2d');
  for(var k=0;k<PAIRS;k++){
    var col=k%ATLAS_COLS, row=Math.floor(k/ATLAS_COLS);
    g.drawImage(faceCanvas(k), col*256, row*380);
  }
  return c;
}
function backCanvas(){
  var W=256,H=380,c=cv(W,H),g=c.getContext('2d');
  var bg=g.createLinearGradient(0,0,W,H); bg.addColorStop(0,'#4A2A13'); bg.addColorStop(.5,'#3A2110'); bg.addColorStop(1,'#2A1708');
  g.fillStyle=bg; g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(217,179,106,.85)'; g.lineWidth=7; g.strokeRect(16,16,W-32,H-32);
  g.strokeStyle='rgba(217,179,106,.35)'; g.lineWidth=2; g.strokeRect(34,34,W-68,H-68);
  g.strokeStyle='rgba(217,179,106,.5)'; g.lineWidth=3;
  g.beginPath(); g.arc(W/2,H/2,58,0,Math.PI*2); g.stroke();
  g.save(); g.translate(W/2,H/2); g.fillStyle='rgba(217,179,106,.9)';
  g.beginPath();
  for(var i=0;i<8;i++){ var a=i*Math.PI/4, rr=i%2?22:48; var x=Math.cos(a)*rr,y=Math.sin(a)*rr; i?g.lineTo(x,y):g.moveTo(x,y); }
  g.closePath(); g.fill(); g.restore();
  return c;
}
/* ---------- مواد ---------- */
function buildMats(){
  MAT.felt=new THREE.MeshStandardMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshStandardMaterial({ color:0x3A2110, roughness:0.45, metalness:0.05, envMapIntensity:0.8 });
  MAT.woodLight=new THREE.MeshStandardMaterial({ color:0x532E16, roughness:0.42, metalness:0.06, envMapIntensity:0.85 });
  MAT.feltIn=new THREE.MeshStandardMaterial({ map:tex(feltCanvas(),2,1.5), normalMap:tex(feltNormal(),2,1.5), normalScale:new THREE.Vector2(1.6,1.6), color:0x54604F, roughness:0.97, envMapIntensity:0.25 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.edge=new THREE.MeshStandardMaterial({ color:0xE6D3AA, roughness:0.42, envMapIntensity:0.35 });
  var at=tex(faceAtlas(),1,1); at.wrapS=at.wrapT=THREE.ClampToEdgeWrapping;
  MAT.faceAtlas=new THREE.MeshStandardMaterial({ map:at, roughness:0.38, envMapIntensity:0.35 });
  var bt=tex(backCanvas(),1,1);
  MAT.back=new THREE.MeshStandardMaterial({ map:bt, roughness:0.44, envMapIntensity:0.4 });
}
/* كرت مستدير الحواف: قاعدة + وش مطبوع تحت + ضهر مطبوع فوق */
var cardGeo=null, planeGeo=null;
function buildGeo(){
  if(cardGeo) return;
  var w=CW/2-0.03, d=CD/2-0.03, r=0.10;
  var sh=new THREE.Shape();
  sh.moveTo(-w+r,-d); sh.lineTo(w-r,-d); sh.quadraticCurveTo(w,-d,w,-d+r);
  sh.lineTo(w,d-r); sh.quadraticCurveTo(w,d,w-r,d);
  sh.lineTo(-w+r,d); sh.quadraticCurveTo(-w,d,-w,d-r);
  sh.lineTo(-w,-d+r); sh.quadraticCurveTo(-w,-d,-w+r,-d);
  cardGeo=new THREE.ExtrudeGeometry(sh,{depth:T-0.03,bevelEnabled:true,bevelSize:0.028,bevelThickness:0.015,bevelSegments:2,curveSegments:8});
  cardGeo.rotateX(-Math.PI/2);
  cardGeo.center();
  cardGeo.computeVertexNormals();
  planeGeo=new THREE.PlaneGeometry(CW-0.06,CD-0.06);
}
var faceGeos=[];
function faceGeo(k){
  if(faceGeos[k]) return faceGeos[k];
  var g=new THREE.PlaneGeometry(CW-0.06, CD-0.06);
  var col=k%ATLAS_COLS, row=Math.floor(k/ATLAS_COLS);
  var u0=col/ATLAS_COLS, u1=(col+1)/ATLAS_COLS, v1=1-row/2, v0=1-(row+1)/2;
  var uv=g.attributes.uv;
  for(var i=0;i<uv.count;i++){ uv.setXY(i, u0+uv.getX(i)*(u1-u0), v0+uv.getY(i)*(v1-v0)); }
  uv.needsUpdate=true; faceGeos[k]=g; return g;
}
function makeCard(kind){
  buildGeo();
  var g=new THREE.Group();
  var pivot=new THREE.Group(); pivot.position.y=T/2; g.add(pivot);
  var edge=MAT.edge.clone();
  var body=new THREE.Mesh(cardGeo, edge); body.castShadow=true; body.receiveShadow=true; pivot.add(body);
  var back=new THREE.Mesh(planeGeo, MAT.back);
  back.rotation.x=-Math.PI/2; back.position.y=T/2+0.004; pivot.add(back);
  var face=new THREE.Mesh(faceGeo(kind), MAT.faceAtlas);
  face.rotation.x=Math.PI/2; face.position.y=-T/2-0.004; pivot.add(face);
  g.userData={ kind:kind, up:false, done:false, pivot:pivot, edge:edge, flip:0, target:0, busy:false };
  return g;
}
function cellX(c){ return (c-(COLS-1)/2)*(CW+GAP); }
function cellZ(r){ return ((ROWS-1)/2-r)*(CD+GAP); }
function fitCam(cam,W,H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect;
  /* fit the wooden tray itself, not the card grid: the frame is what must keep the 5% margin */
  var ex=(COLS*(CW+GAP)-GAP+0.45)/2, ez=(ROWS*(CD+GAP)-GAP+0.45)/2, ey=0.14;
  var pts=[];
  [[-ex,-ez],[-ex,ez],[ex,-ez],[ex,ez]].forEach(function(p){
    pts.push(new THREE.Vector3(p[0],0,p[1]));
    pts.push(new THREE.Vector3(p[0],ey,p[1]));
  });
  var tgt=new THREE.Vector3(0,0.12,0), dir=new THREE.Vector3(0,(aspect<0.8?4.6:1.12),1).normalize();
  var off=new THREE.Vector3(0,0,0), d=4;
  function apply(dd){
    cam.position.copy(tgt).add(off).addScaledVector(dir,dd);
    cam.lookAt(tgt.clone().add(off));
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
  }
  function box(dd){
    apply(dd);
    var b={x0:9,x1:-9,y0:9,y1:-9};
    for(var i=0;i<pts.length;i++){
      var q=pts[i].clone().project(cam);
      if(q.x<b.x0)b.x0=q.x; if(q.x>b.x1)b.x1=q.x;
      if(q.y<b.y0)b.y0=q.y; if(q.y>b.y1)b.y1=q.y;
    }
    return b;
  }
  /* fit the distance, then pan the camera so the tray sits in the middle of the
     frame, and fit again: a tilted table projects low, which left the felt empty above */
  for(var it=0; it<3; it++){
    var best=34;
    for(var dd=2.0; dd<=34; dd+=0.06){
      var b0=box(dd);
      if(Math.max(-b0.x0,b0.x1,-b0.y0,b0.y1)<=0.965){ best=dd; break; }
    }
    d=best;
    var b=box(d);
    var yc=(b.y0+b.y1)/2, xc=(b.x0+b.x1)/2;
    if(Math.abs(yc)<0.008 && Math.abs(xc)<0.008) break;
    var halfH=Math.tan((cam.fov*Math.PI/180)/2)*d, halfW=halfH*aspect;
    var up=new THREE.Vector3(0,1,0).applyQuaternion(cam.quaternion);
    var right=new THREE.Vector3(1,0,0).applyQuaternion(cam.quaternion);
    off.addScaledVector(up, yc*halfH).addScaledVector(right, xc*halfW);
  }
  apply(d);
}
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=(host.clientHeight||480)-MMTOP-MMBOT;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=0.86;
  ren.domElement.style.marginTop=MMTOP+'px'; ren.domElement.style.display='block';
  host.appendChild(ren.domElement);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(36, W/H, 0.1, 200);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(140,140), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.06; felt.receiveShadow=true; scene.add(felt);

  var gw=COLS*(CW+GAP)-GAP, gd=ROWS*(CD+GAP)-GAP;
  var tw=gw+0.45, td=gd+0.45;
  var tray=new THREE.Mesh(new THREE.BoxGeometry(tw,0.4,td), MAT.wood);
  tray.position.set(0,-0.22,0); tray.receiveShadow=true; tray.castShadow=true; scene.add(tray);
  [[0,td/2-0.08,tw,0.16],[0,-td/2+0.08,tw,0.16],[-tw/2+0.08,0,0.16,td-0.32],[tw/2-0.08,0,0.16,td-0.32]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.11,r[3]), MAT.gold);
    m.position.set(r[0],-0.02,r[1]); m.castShadow=true; scene.add(m);
  });
  var inner=new THREE.Mesh(new THREE.BoxGeometry(tw-0.40,0.06,td-0.40), MAT.feltIn);
  inner.position.y=0.01; inner.receiveShadow=true; scene.add(inner);

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.72));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.16));
  var key=new THREE.SpotLight(0xFFE7C4,165,70,Math.PI/4.2,0.5,1.2);
  key.position.set(-6,13,11); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.radius=2; key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=60; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.34); fill.position.set(9,7,8); scene.add(fill);

  B.root=new THREE.Group(); scene.add(B.root);
  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  fitCam(cam,W,H);
  try{ ren.compile(scene,cam); }catch(e){}
  /* draw one tiny quad per card face for a single frame: uploads the printed
     textures at mount time, so the first flipped card never stalls a frame */
  try{
    var wg=new THREE.Group(), wd=cam.getWorldDirection(new THREE.Vector3());
    for(var k=0;k<PAIRS;k++){
      var wm=new THREE.Mesh(faceGeo(k), MAT.faceAtlas);
      wm.position.copy(cam.position).addScaledVector(wd,0.25); wg.add(wm);
    }
    scene.add(wg); ren.render(scene,cam); scene.remove(wg);
  }catch(e){}
  return { destroy:function(){ try{ if(timer){clearInterval(timer);timer=null;} if(raf){clearInterval(raf);raf=0;} ren.dispose(); }catch(e){} host.innerHTML=''; B.ready=false; } };
}
function render(){ if(B.ready&&B.ren){ B.ren.render(B.scene,B.cam); } }
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=(B.host.clientHeight||480)-MMTOP-MMBOT;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
/* ---------- حركة القلب ---------- */
function pump(){
  if(raf) return;
  raf=setInterval(function(){
    try{ step(); }catch(e){ anims.length=0; }
    if(!anims.length){ if(raf){ clearInterval(raf); raf=0; } lastTs=0; }
  },16);
}
var lastTs=0;
function step(){
  var now=(window.performance&&performance.now)?performance.now():Date.now();
  var dt=lastTs?Math.min((now-lastTs)/1000,0.12):0.016; lastTs=now;
  for(var i=anims.length-1;i>=0;i--){
    var a=anims[i]; a.t+=dt;
    var p=Math.min(1,a.t/a.dur), e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
    var v=a.from+(a.to-a.from)*e, u=a.c.userData;
    u.flip=v; u.pivot.rotation.x=v*Math.PI;
    u.pivot.position.y=T/2+Math.sin(v*Math.PI)*(CD/2+0.05);
    if(p>=1){ u.flip=a.to; u.busy=false; anims.splice(i,1); if(a.cb) a.cb(); }
  }
  render();
}
function setFlip(card,to,cb){
  card.userData.busy=true;
  anims.push({c:card,from:card.userData.flip,to:to,t:0,dur:0.34,cb:cb});
  pump();
}
function sfx(n){ try{ if(window.CafeAudio&&CafeAudio.sfx) CafeAudio.sfx(n); }catch(e){} }
/* ---------- اللعب ---------- */
function deal(){
  if(!B.root) return;
  while(B.root.children.length) B.root.remove(B.root.children[0]);
  B.cards=[]; anims=[]; S.pairs=0; S.moves=0; S.left=SECONDS; S.busy=false; S.over=false;
  var pool=[];
  for(var k=0;k<PAIRS;k++){ pool.push(k); pool.push(k); }
  for(var i=pool.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
  for(var r=0;r<ROWS;r++){
    for(var c=0;c<COLS;c++){
      var idx=r*COLS+c, card=makeCard(pool[idx]);
      card.position.set(cellX(c),0,cellZ(r));
      card.userData.idx=idx;
      B.root.add(card); B.cards.push(card);
    }
  }
  say('اقلب كرتين ولاقي الزوج');
  paintHud(); render();
}
function paintHud(){
  if(!HUD) return;
  var a=HUD.querySelector('#mm3pairs'); if(a) a.textContent=S.pairs+'/'+PAIRS;
  var b=HUD.querySelector('#mm3moves'); if(b) b.textContent=String(S.moves);
  var d=HUD.querySelector('#mm3time'); if(d) d.textContent=String(S.left);
  var e=HUD.querySelector('#mm3msg'); if(e) e.textContent=S.msg||'';
  var f=HUD.querySelector('#mm3new'); if(f) f.style.opacity=(S.busy||S.over)?'0.45':'1';
}
function say(t){ S.msg=t; paintHud(); }
function showOver(win){
  if(!HUD) return;
  var ov=HUD.querySelector('#mm3over'); if(!ov) return;
  var t=HUD.querySelector('#mm3ot'), l=HUD.querySelector('#mm3ol');
  if(t) t.textContent = win ? 'تمام! لاقيت كل الأزواج' : 'خلص الوقت';
  if(l) l.textContent = win ? ('خلصتها في '+S.moves+' حركة و'+S.left+' ثانية فاضلة') : ('لقيت '+S.pairs+' من '+PAIRS+' زوج — جرّب تاني');
  ov.classList.add('on');
}
function hideOver(){ if(HUD){ var ov=HUD.querySelector('#mm3over'); if(ov) ov.classList.remove('on'); } }
function tick(){
  if(S.over) return;
  S.left--;
  if(S.left<=0){ S.over=true; say('خلص الوقت'); showOver(false); }
  paintHud();
}
function start(){
  if(timer) clearInterval(timer);
  hideOver();
  deal();
  timer=setInterval(tick,1000);
}
function tap(i){
  if(S.over||S.busy) return;
  var c=B.cards[i];
  if(!c||c.userData.done||c.userData.up||c.userData.busy) return;
  c.userData.up=true; S.moves++;
  setFlip(c,1); paintHud();
  var ups=B.cards.filter(function(x){ return x.userData.up&&!x.userData.done; });
  if(ups.length<2){ say('اخترت 1 من 2'); return; }
  var a=ups[0], b=ups[1]; S.busy=true;
  if(a.userData.kind===b.userData.kind){
    setTimeout(function(){
      [a,b].forEach(function(x){
        x.userData.done=true;
        /* matched cards stay face up; no material mutation here */
      });
      S.pairs++; S.busy=false;
      say('زوج! كمّل'); paintHud();
      if(S.pairs>=PAIRS){ S.over=true; say('خلصت اللعبة'); paintHud(); showOver(true); }
      render();
    },340);
  } else {
    setTimeout(function(){
      a.userData.up=false; b.userData.up=false;
      setFlip(a,0); setFlip(b,0);
      S.busy=false; say('مش زوج — جرّب تاني'); paintHud();
    },840);
  }
}
var CSS='<style>'+
'.mm3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.mm3-top{position:absolute;top:8px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px;width:100%;max-width:100%;padding:0 10px;box-sizing:border-box}'+
'.mm3-pill{background:rgba(8,20,14,.78);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;white-space:nowrap}'+
'.mm3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.mm3-msg{background:rgba(8,20,14,.74);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:6px 16px;font-size:13px;font-weight:800;white-space:nowrap}'+
'.mm3-btn{pointer-events:auto;cursor:pointer;display:inline-block;text-align:center;border:0;border-radius:14px;padding:10px 24px;font-weight:900;font-size:14px;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.4)}'+
'.mm3-newbtn{position:absolute;bottom:76px;left:calc(50% + 6px);padding:10px 22px;font-size:13.5px}'+
'#mm3start{position:absolute;bottom:76px;right:calc(50% + 6px);padding:10px 22px;font-size:13.5px}'+
'.mm3-over{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(4,12,8,.62);z-index:9;pointer-events:auto}'+
'.mm3-over.on{display:flex}'+
'.mm3-card{background:linear-gradient(180deg,#153A26,#0A1D14);border:2px solid rgba(243,197,106,.65);border-radius:20px;padding:20px 34px;text-align:center;color:#F6EDD6;box-shadow:0 18px 40px rgba(0,0,0,.55)}'+
'.mm3-card h3{margin:0 0 6px;font-size:20px;font-weight:900;color:#FFE9A8}'+
'.mm3-card p{margin:0 0 14px;font-size:14px;font-weight:700;color:#DCE8DA}'+
'.mm3-card .mm3-btn{padding:10px 28px}'+
'</style>';
function hudHtml(){
  return '<div class="mm3-top"><div class="mm3-pill">أزواج <b id="mm3pairs">0/10</b> · حركات <b id="mm3moves">0</b> · وقت <b id="mm3time">120</b></div>'+
         '<div class="mm3-msg" id="mm3msg">اقلب كرتين ولاقي الزوج</div></div>'+
         '<div class="mm3-btn mm3-newbtn" id="mm3new" role="button">من جديد</div>'+
         '<div class="mm3-btn" id="mm3start" role="button">لعبة جديدة</div>'+
         '<div class="mm3-over" id="mm3over"><div class="mm3-card"><h3 id="mm3ot"></h3><p id="mm3ol"></p>'+
         '<div class="mm3-btn" id="mm3again" role="button">من جديد</div></div></div>';
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='mm3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#mm3new').addEventListener('click', start);
  hud.querySelector('#mm3start').addEventListener('click', start);
  hud.querySelector('#mm3again').addEventListener('click', start);
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(!B.ready||S.over) return;
    var r=wrap.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var hits=ray.intersectObjects(B.root.children,true);
      if(hits.length){
        var o=hits[0].object;
        while(o && o.userData.idx===undefined) o=o.parent;
        if(o && o.userData.idx!==undefined) tap(o.userData.idx);
      }
    }catch(err){}
  });
  start();
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.Memory3D={
  mount:mount, build:build, start:start, tap:tap,
  endNow:function(){ S.left=1; return 'ok'; },
  dbg:function(){ return { anims:anims.length, tick:!!raf, cards:B.cards.length }; },
  info:function(){ return { ready:B.ready, pairs:S.pairs, moves:S.moves, left:S.left, over:S.over, msg:S.msg, up:B.cards.filter(function(c){return c.userData.up;}).length }; },
  auto:function(){
    var map={};
    for(var i=0;i<B.cards.length;i++){ var c=B.cards[i]; if(c.userData.done||c.userData.up) continue; (map[c.userData.kind]=map[c.userData.kind]||[]).push(i); }
    for(var k in map){ if(map[k].length>=2){ tap(map[k][0]); tap(map[k][1]); return 'pair '+k; } }
    return 'none';
  }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'memory3d', name:'الذاكرة 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="5" width="8" height="14" rx="2"/><rect x="13" y="5" width="8" height="14" rx="2"/></svg>',
      tagline:'اقلب كرتين · لاقي كل زوج · 3D',
      mount:mount
    });
  }
}catch(e){}
})();
