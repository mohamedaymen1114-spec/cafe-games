/* دومينو 3D: بلاطات عاج حقيقية بنقط غاطسة، طاولة جوخ بحرف خشب، وإضاءة استوديو.
   الرسم كله three.js — مفيش صورة فلات مكان اللعب. */
(function(){
'use strict';
var D = { ready:false, scene:null, cam:null, ren:null, root:null };

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function noiseTex(size, base, amp, scale){
  var c=cv(size,size), g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,size,size);
  for(var i=0;i<size*size*0.22;i++){
    var x=Math.random()*size, y=Math.random()*size, r=Math.random()*scale+0.4;
    g.fillStyle='rgba('+(Math.random()>.5?'255,255,255':'0,0,0')+','+(Math.random()*amp)+')';
    g.beginPath(); g.arc(x,y,r,0,6.284); g.fill();
  }
  return c;
}
function feltCanvas(){
  var N=512, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#0E6B46'; g.fillRect(0,0,N,N);
  for(var y=0;y<N;y+=6){
    g.fillStyle='rgba(255,255,255,.055)'; g.fillRect(0,y,N,2);
    g.fillStyle='rgba(0,0,0,.13)'; g.fillRect(0,y+3,N,2);
  }
  for(var x=0;x<N;x+=6){
    g.fillStyle='rgba(255,255,255,.05)'; g.fillRect(x,0,2,N);
    g.fillStyle='rgba(0,0,0,.11)'; g.fillRect(x+3,0,2,N);
  }
  for(var i=0;i<26000;i++){
    g.fillStyle = Math.random()>.5 ? 'rgba(255,255,255,'+(Math.random()*0.07)+')' : 'rgba(0,0,0,'+(Math.random()*0.07)+')';
    g.fillRect(Math.random()*N, Math.random()*N, 1, 1);
  }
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
function woodCanvas(){
  var N=512, c=cv(N,N), g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,N,N);
  grd.addColorStop(0,'#2A1A11'); grd.addColorStop(.5,'#3A2416'); grd.addColorStop(1,'#20130C');
  g.fillStyle=grd; g.fillRect(0,0,N,N);
  for(var i=0;i<170;i++){
    g.strokeStyle='rgba('+(Math.random()>.5?'90,60,35':'12,8,5')+','+(0.05+Math.random()*0.16)+')';
    g.lineWidth=0.6+Math.random()*2.6;
    g.beginPath();
    var y=Math.random()*N;
    g.moveTo(0,y);
    for(var x=0;x<N;x+=32) g.lineTo(x, y + Math.sin(x*0.02+y)*6 + (Math.random()-0.5)*3);
    g.stroke();
  }
  return c;
}
function tex(c, rx, ry){
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;
  if(rx||ry) t.repeat.set(rx||1, ry||1);
  t.colorSpace=THREE.SRGBColorSpace;
  try{ t.anisotropy=4; }catch(e){}
  return t;
}
function roundedShape(w,h,r){
  var s=new THREE.Shape(), x=-w/2, y=-h/2;
  s.moveTo(x+r,y);
  s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
function ringShape(w,h,r,iw,ih,ir){
  var s=roundedShape(w,h,r), hole=new THREE.Path(), x=-iw/2, y=-ih/2;
  hole.moveTo(x+ir,y);
  hole.lineTo(x+iw-ir,y); hole.quadraticCurveTo(x+iw,y,x+iw,y+ir);
  hole.lineTo(x+iw,y+ih-ir); hole.quadraticCurveTo(x+iw,y+ih,x+iw-ir,y+ih);
  hole.lineTo(x+ir,y+ih); hole.quadraticCurveTo(x,y+ih,x,y+ih-ir);
  hole.lineTo(x,y+ir); hole.quadraticCurveTo(x,y,x+ir,y);
  s.holes.push(hole);
  return s;
}

/* ---------- البلاطة ---------- */
var TW=1.24, TD=0.62, TH=0.235, PR=0.064; /* طول، عرض، سماكة، نصف قطر النقطة */
var MAT={};
function buildMats(){
  var ivory=tex(noiseTex(256,'#E9D9B8',0.13,1.7), 2,1);
  MAT.ivory=new THREE.MeshPhysicalMaterial({ map:ivory, color:0xFBF0DA, roughness:0.30, metalness:0.0, clearcoat:0.6, clearcoatRoughness:0.16, sheen:0.4, sheenColor:new THREE.Color(0xFFF3DC), envMapIntensity:1.15 });
  MAT.ivoryDark=new THREE.MeshStandardMaterial({ color:0xB8A583, roughness:0.6, metalness:0.03 });
  MAT.wood=new THREE.MeshStandardMaterial({ map:tex(woodCanvas(),1,1), color:0x8A6A4A, roughness:0.58, metalness:0.06, envMapIntensity:0.5 });
  MAT.pip=new THREE.MeshStandardMaterial({ color:0x080605, roughness:0.55, metalness:0.08 });
  MAT.pipHole=new THREE.MeshStandardMaterial({ color:0x050403, roughness:0.95, metalness:0.0 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(0.9,0.9), color:0x1A9C6A, roughness:0.88, metalness:0.0, sheen:0.25, sheenColor:new THREE.Color(0x2f9e63), sheenRoughness:0.7, envMapIntensity:0.16 });
  MAT.rail=new THREE.MeshStandardMaterial({ map:tex(woodCanvas(),3,2), color:0x6B4A30, roughness:0.5, metalness:0.1, envMapIntensity:0.55 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.22, metalness:0.97, envMapIntensity:1.2 });
  MAT.shadowOnly=new THREE.ShadowMaterial({ opacity:0.34 });
}
var GEO={};
function buildGeo(){
  GEO.body=new THREE.ExtrudeGeometry(roundedShape(TW,TD,0.07), { depth:TH-0.03, bevelEnabled:true, bevelThickness:0.016, bevelSize:0.016, bevelSegments:3, curveSegments:10 });
  GEO.body.translate(0,0,-(TH-0.03)/2);
  GEO.back=new THREE.ExtrudeGeometry(roundedShape(TW-0.06,TD-0.06,0.05), { depth:0.012, bevelEnabled:false, curveSegments:8 });
  GEO.back.translate(0,0,-0.006);
  GEO.pip=new THREE.CylinderGeometry(PR,PR*0.92,0.055,22);
  GEO.pipRim=new THREE.TorusGeometry(PR+0.008,0.008,8,26);
  GEO.pipHole=new THREE.CircleGeometry(PR+0.004,22);
  GEO.groove=new THREE.BoxGeometry(0.018,0.02,TD-0.12);
}
var LAYOUT={
  0:[], 1:[[0,0]], 2:[[0,-1],[0,1]], 3:[[0,-1],[0,0],[0,1]],
  4:[[-1,-1],[1,-1],[-1,1],[1,1]], 5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
  6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]
};
function makeTile(a, b, opts){
  opts=opts||{};
  var g=new THREE.Group();
  var body=new THREE.Mesh(GEO.body, MAT.ivory);
  body.rotation.x=-Math.PI/2;
  body.castShadow=true; body.receiveShadow=true;
  g.add(body);
  var back=new THREE.Mesh(GEO.back, MAT.wood);
  back.rotation.x=-Math.PI/2;
  back.position.y=-(TH-0.03)/2-0.004;
  back.receiveShadow=true;
  g.add(back);
  /* الخط الفاصل بين النصفتين: شق غاطس */
  var groove=new THREE.Mesh(GEO.groove, MAT.ivoryDark);
  groove.position.set(0, (TH-0.03)/2+0.006, 0);
  g.add(groove);
  var topY=(TH-0.03)/2+0.016;
  function half(v, cx){
    (LAYOUT[v]||[]).forEach(function(p){
      var px=cx+p[0]*0.142, pz=p[1]*0.130;
      var hole=new THREE.Mesh(GEO.pipHole, MAT.pipHole);
      hole.rotation.x=-Math.PI/2; hole.position.set(px, topY+0.0016, pz);
      g.add(hole);
      var pip=new THREE.Mesh(GEO.pip, MAT.pip);
      pip.position.set(px, topY-0.026, pz);
      g.add(pip);
      var rim=new THREE.Mesh(GEO.pipRim, MAT.pipHole);
      rim.rotation.x=Math.PI/2; rim.position.set(px, topY+0.0012, pz);
      g.add(rim);
    });
  }
  half(a, -TW*0.25);
  half(b,  TW*0.25);
  return g;
}

/* ---------- المشهد ---------- */
function makeEnv(ren){
  var c=cv(1024,512), g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,0,512);
  grd.addColorStop(0,'#1B140E'); grd.addColorStop(.45,'#2A1E14'); grd.addColorStop(.58,'#101C16'); grd.addColorStop(1,'#050706');
  g.fillStyle=grd; g.fillRect(0,0,1024,512);
  for(var i=0;i<6;i++){
    var x=90+i*170, rg=g.createRadialGradient(x,96,0,x,96,86);
    rg.addColorStop(0,'rgba(255,240,205,.98)'); rg.addColorStop(1,'rgba(255,222,168,0)');
    g.fillStyle=rg; g.fillRect(x-90,0,180,200);
  }
  var rg2=g.createRadialGradient(512,330,20,512,330,420);
  rg2.addColorStop(0,'rgba(120,180,255,.18)'); rg2.addColorStop(1,'rgba(120,180,255,0)');
  g.fillStyle=rg2; g.fillRect(0,150,1024,362);
  var t=new THREE.CanvasTexture(c); t.mapping=THREE.EquirectangularReflectionMapping; t.colorSpace=THREE.SRGBColorSpace;
  var pm=new THREE.PMREMGenerator(ren);
  var env=pm.fromEquirectangular(t).texture;
  t.dispose(); pm.dispose();
  return env;
}
function build(host){
  if(!MAT.felt){ buildMats(); buildGeo(); }
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true;
  ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=0.95;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x050b08);
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 80);
  cam.position.set(0, 7.9, 6.9);
  cam.lookAt(0, 0, 0.45);

  /* الطاولة: جوخ بيملأ الشاشة + حرف خشب بحلية دهبي */
  var felt=new THREE.Mesh(new THREE.PlaneGeometry(15,9.4,1,1), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=0; felt.receiveShadow=true; scene.add(felt);
  var railGeo=new THREE.ExtrudeGeometry(ringShape(17.4,11.8,0.75, 15,9.4,0.55), { depth:0.34, bevelEnabled:true, bevelThickness:0.03, bevelSize:0.03, bevelSegments:2, curveSegments:10 });
  var rail=new THREE.Mesh(railGeo, MAT.rail);
  rail.rotation.x=-Math.PI/2; rail.position.y=-0.02; rail.castShadow=true; rail.receiveShadow=true; scene.add(rail);
  var trimGeo=new THREE.ExtrudeGeometry(ringShape(17.4,11.8,0.75, 16.9,11.3,0.7), { depth:0.03, bevelEnabled:false, curveSegments:10 });
  var trim=new THREE.Mesh(trimGeo, MAT.gold);
  trim.rotation.x=-Math.PI/2; trim.position.y=0.33; scene.add(trim);

  /* إضاءة استوديو */
  scene.add(new THREE.HemisphereLight(0xFFF0D8, 0x14241A, 0.45));
  var key=new THREE.SpotLight(0xFFEFD2, 230, 30, Math.PI/3.1, 0.6, 1.35);
  key.position.set(3.4, 5.6, 5.0); key.target.position.set(0,0,0.2);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4; key.shadow.camera.near=2; key.shadow.camera.far=22;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xCFE2FF, 0.7); fill.position.set(-7,5,3); scene.add(fill);
  var top=new THREE.DirectionalLight(0xFFF6E8, 0.85); top.position.set(0.8, 12, 2.2);
  top.castShadow=true; top.shadow.mapSize.set(2048,2048); top.shadow.radius=6; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-7; top.shadow.camera.right=7; top.shadow.camera.top=6; top.shadow.camera.bottom=-6; top.shadow.camera.near=2; top.shadow.camera.far=22;
  scene.add(top);
  var rim=new THREE.SpotLight(0xA9C8FF, 120, 24, Math.PI/3.0, 0.9, 1.5);
  rim.position.set(-4.5,6.5,-6.5); rim.target.position.set(0,0,0); scene.add(rim); scene.add(rim.target);
  var spec=new THREE.PointLight(0xFFF6E2, 40, 10, 2.0); spec.position.set(-2.5,3.2,3.4); scene.add(spec);

  D.ren=ren; D.scene=scene; D.cam=cam; D.host=host;
  D.tiles=new THREE.Group(); scene.add(D.tiles);
  D.ready=true;
  window.addEventListener('resize', function(){
    var w=host.clientWidth||900, h=host.clientHeight||480;
    ren.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); render();
  });
  render();
  (function loop(){ if(!D.ready) return; render(); requestAnimationFrame(loop); })();
  return D;
}
function contactTex(){
  if(D.ct) return D.ct;
  var N=128,c=cv(N,N),g=c.getContext('2d');
  var rg=g.createRadialGradient(N/2,N/2,N*0.06,N/2,N/2,N*0.5);
  rg.addColorStop(0,'rgba(0,0,0,0.55)'); rg.addColorStop(.55,'rgba(0,0,0,0.28)'); rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg; g.fillRect(0,0,N,N);
  D.ct=new THREE.CanvasTexture(c); D.ct.colorSpace=THREE.SRGBColorSpace;
  return D.ct;
}
function render(){ if(D.ready) D.ren.render(D.scene, D.cam); }

/* ---------- لوحة تجريبية: سلسلة في النص، إيد اللاعب تحت، مخزن فوق ---------- */
function clearBoard(){ while(D.tiles.children.length) D.tiles.remove(D.tiles.children[0]); }
function addTile(a,b,x,z,rotY,faceUp){
  var t=makeTile(a,b);
  t.position.set(x, TH/2+0.02, z);
  t.rotation.y=rotY||0;
  if(faceUp===false){ t.rotation.x=Math.PI; t.position.y=TH/2+0.06; }
  D.tiles.add(t);
  var sh=new THREE.Mesh(new THREE.PlaneGeometry(TW*1.02, TD*1.02), new THREE.MeshBasicMaterial({ map:contactTex(), transparent:true, opacity:0.55, depthWrite:false }));
  sh.rotation.x=-Math.PI/2; sh.rotation.z=-(rotY||0);
  sh.position.set(x-0.07, 0.006, z-0.09);
  D.tiles.add(sh);
  return t;
}
var STEP=TW+0.03, ROWZ=TD+0.22;
/* أي سلسلة بترص في صفوف متعرجة (snake) متمركزة في نص الطاولة */
function layoutChain(chain){
  if(!chain || !chain.length) return;
  var perRow=5, rows=Math.ceil(chain.length/perRow);
  var startZ=0.20-(rows-1)*ROWZ/2;
  chain.forEach(function(t,i){
    var row=Math.floor(i/perRow), col=i%perRow;
    var c=(row%2===1)?(perRow-1-col):col;
    var x=(c-(perRow-1)/2)*STEP;
    addTile(t.a!==undefined?t.a:t[0], t.b!==undefined?t.b:t[1], x, startZ+row*ROWZ, 0);
  });
}
function layoutHand(hand){
  var n=Math.min((hand||[]).length, 9);
  for(var i=0;i<n;i++){
    var h=hand[i];
    var a=h.a!==undefined?h.a:h[0], b=h.b!==undefined?h.b:h[1];
    var t=addTile(a,b, -(n-1)*0.66+i*1.32, 2.62, Math.PI/2);
    t.rotation.z=0.10; t.rotation.x=-0.12;
  }
}
function layoutBoneyard(n){
  n=Math.min(n||0, 14);
  for(var m=0;m<n;m++){
    var t=addTile(0,0, 4.55+(m%3)*0.09, -2.55+(m%2)*0.07, 0, false);
    t.position.y=TH/2+0.02+m*0.052;
    t.rotation.y=(Math.random()-0.5)*0.16;
  }
}
function setBoard(st){
  if(!D.ready) return;
  st=st||{};
  clearBoard();
  layoutChain(st.chain||[]);
  layoutHand(st.hand||[]);
  layoutBoneyard(st.boneyard||0);
  render();
}
function demo(){
  if(!D.ready) return;
  setBoard({
    chain:[[6,6],[6,3],[3,5],[5,2],[2,4],[4,1],[1,0],[0,3],[3,6],[6,2],[2,5],[5,1]],
    hand:[[6,5],[4,4],[3,1],[2,2],[5,0],[1,6],[0,0]],
    boneyard:9
  });
}
window.Domino3D={ build:build, demo:demo, setBoard:setBoard, render:render, state:D, addTile:addTile, clear:clearBoard };
/* تسجيل مؤقت للمعاينة جوه التطبيق */
try{
  if (window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'domino3d', name:'دومينو 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="4" y="7" width="16" height="10" rx="2" stroke="#F3C56A" stroke-width="1.5"/><path d="M12 7v10" stroke="#F3C56A" stroke-width="1.3"/><circle cx="8" cy="10.5" r="1" fill="#F3C56A"/><circle cx="8" cy="13.5" r="1" fill="#F3C56A"/><circle cx="16" cy="12" r="1" fill="#F3C56A"/></svg>',
      tagline:'طاولة عاج 3D · تجربة',
      mount: function(host){
        var wrap=document.createElement('div');
        wrap.style.cssText='position:absolute;inset:0';
        host.appendChild(wrap);
        build(wrap);
        demo();
        return { destroy:function(){ D.ready=false; try{ D.ren.dispose(); }catch(e){} } };
      }
    });
  }
}catch(e){}

})();
