/* داما 3D: نفس طربيزة الجوخ الأخضر والحرف الخشب والدهبي بتاعت الدومينو.
   لوح خشب ٨×٨، ٢٤ قطعة خشب مخرّط بعروق حقيقية، ملوك بتاج دهبي. مفيش رسم فلات. */
(function(){
'use strict';
var B = { ready:false, scene:null, cam:null, ren:null, host:null };
var SQ=1.02, BOARD=SQ*8;            /* 8.16 */

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

function woodCanvas(dark){
  var N=1024, c=cv(N,N), g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,N,0);
  if(dark){ grd.addColorStop(0,'#4A2C17'); grd.addColorStop(.5,'#5E3A20'); grd.addColorStop(1,'#4A2C17'); }
  else { grd.addColorStop(0,'#B07A3F'); grd.addColorStop(.5,'#C98F4E'); grd.addColorStop(1,'#B07A3F'); }
  g.fillStyle=grd; g.fillRect(0,0,N,N);
  for(var i=0;i<420;i++){
    g.strokeStyle='rgba('+(Math.random()>.5?'255,226,180':'60,32,14')+','+(0.03+Math.random()*0.13)+')';
    g.lineWidth=0.6+Math.random()*3.4;
    g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=24) g.lineTo(x, y+Math.sin(2*Math.PI*3*x/N+y*0.01)*(7+Math.random()*5)+(Math.random()-0.5)*2.2);
    g.stroke();
  }
  return c;
}
function tileCanvas(base, dark){
  var N=512, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
  for(var i=0;i<260;i++){
    g.strokeStyle='rgba('+(dark?'255,220,180':'90,52,22')+','+(0.04+Math.random()*0.12)+')';
    g.lineWidth=0.7+Math.random()*2.6;
    g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=20) g.lineTo(x, y+Math.sin(x*0.01+y*0.008)*(5+Math.random()*4));
    g.stroke();
  }
  for(var k=0;k<6000;k++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.03)':'rgba(0,0,0,0.05)';
    g.fillRect(Math.random()*N,Math.random()*N,1.3,1.3);
  }
  return c;
}
function feltCanvas(){
  var N=512, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#2F6B4A'; g.fillRect(0,0,N,N);
  for(var i=0;i<60000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.028)':'rgba(0,0,0,0.045)';
    g.fillRect(Math.random()*N,Math.random()*N,1,1);
  }
  return c;
}
function feltNormal(){
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,N,N);
  for(var i=0;i<26000;i++){
    var v=120+Math.random()*30;
    g.fillStyle='rgb('+v+','+v+',255)';
    g.fillRect(Math.random()*N,Math.random()*N,1.4,1.4);
  }
  return c;
}
function checkerWoodCanvas(base, dark){
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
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
function tex(canvas, rx, ry){
  var t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1, ry||1);
  return t;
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
function ringShape(ow,oh,ow2,iw,ih,ih2){
  var sh=new THREE.Shape();
  sh.moveTo(-ow/2,-oh/2); sh.lineTo(-ow/2,oh/2); sh.lineTo(ow/2,oh/2); sh.lineTo(ow/2,-oh/2); sh.lineTo(-ow/2,-oh/2);
  var hole=new THREE.Path();
  hole.moveTo(-iw/2,-ih/2); hole.lineTo(-iw/2,ih/2); hole.lineTo(iw/2,ih/2); hole.lineTo(iw/2,-ih/2); hole.lineTo(-iw/2,-ih/2);
  sh.holes.push(hole);
  return sh;
}

/* ---------- مواد ---------- */
var MAT={}, GEO={};
function buildMats(){
  MAT.wood=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(true),2,1), roughness:0.42, metalness:0.0,
    clearcoat:0.35, clearcoatRoughness:0.35, envMapIntensity:0.75, color:0xC69A6E });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(false),2,1), roughness:0.38, metalness:0.0,
    clearcoat:0.4, clearcoatRoughness:0.3, envMapIntensity:0.8, color:0xD8AE80 });
  MAT.tileLight=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#D9BE95',false),1,1),
    bumpMap:tex(tileCanvas('#D9BE95',false),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, metalness:0.0,
    clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.tileDark=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#5A3520',true),1,1),
    bumpMap:tex(tileCanvas('#5A3520',true),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, metalness:0.0,
    clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4),
    normalScale:new THREE.Vector2(2.0,2.0), color:0xDDE9DC, roughness:0.96, metalness:0.0,
    sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.rail=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(true),3,2), color:0x9A7A58,
    roughness:0.45, metalness:0.1, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.9 });
  if(MAT.rail){ MAT.rail.roughness=0.62; MAT.rail.clearcoat=0.08; MAT.rail.clearcoatRoughness=0.6; MAT.rail.envMapIntensity=0.35; }
  MAT.pieceLight=new THREE.MeshPhysicalMaterial({
    map:tex(checkerWoodCanvas('#C89A62',false),1,1), bumpMap:tex(checkerWoodCanvas('#C89A62',false),1,1), bumpScale:0.02,
    color:0xFFFFFF, roughness:0.52, metalness:0.0, clearcoat:0.34, clearcoatRoughness:0.34, envMapIntensity:0.55 });
  MAT.pieceDark=new THREE.MeshPhysicalMaterial({
    map:tex(checkerWoodCanvas('#4A2A18',true),1,1), bumpMap:tex(checkerWoodCanvas('#4A2A18',true),1,1), bumpScale:0.02,
    color:0xFFFFFF, roughness:0.54, metalness:0.0, clearcoat:0.34, clearcoatRoughness:0.34, envMapIntensity:0.55 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
}
function buildGeo(){
  var pts=[
    [0.00,0.000],[0.395,0.000],[0.430,0.018],[0.430,0.092],[0.400,0.112],
    [0.330,0.118],[0.330,0.138],[0.245,0.150],[0.245,0.162],[0.000,0.172]
  ].map(function(p){ return new THREE.Vector2(p[0],p[1]); });
  GEO.piece=new THREE.LatheGeometry(pts,44);
  GEO.tile=new THREE.BoxGeometry(SQ*0.985,0.14,SQ*0.985);
  GEO.crown=new THREE.TorusGeometry(0.255,0.028,10,36);
}
/* ---------- قطع داما حقيقية CC0 (GLB) ---------- */
var CGLB={ready:false, loading:false, json:null, bin:null, geo:{}, h:0.20, err:null};
function accArrC(ai){
  var a=CGLB.json.accessors[ai], bv=CGLB.json.bufferViews[a.bufferView];
  var start=(bv.byteOffset||0)+(a.byteOffset||0);
  var per={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  var Arr={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  var esz=Arr.BYTES_PER_ELEMENT, stride=bv.byteStride||0;
  if(!stride || stride===per*esz) return new Arr(CGLB.bin, start, a.count*per);
  var out=new Arr(a.count*per), dv=new DataView(CGLB.bin);
  for(var i=0;i<a.count;i++) for(var j=0;j<per;j++){ var o=start+i*stride+j*esz;
    out[i*per+j]= Arr===Float32Array?dv.getFloat32(o,true): Arr===Uint32Array?dv.getUint32(o,true): Arr===Uint16Array?dv.getUint16(o,true): dv.getUint8(o); }
  return out;
}
function glbGeoFirst(){
  var json=CGLB.json;
  for(var i=0;i<json.nodes.length;i++){
    var n=json.nodes[i]; if(n.mesh==null) continue;
    var prim=json.meshes[n.mesh].primitives[0];
    if(!prim||!prim.attributes||prim.attributes.POSITION==null) continue;
    var g=new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(accArrC(prim.attributes.POSITION),3));
    if(prim.attributes.NORMAL!=null) g.setAttribute('normal', new THREE.BufferAttribute(accArrC(prim.attributes.NORMAL),3));
    if(prim.indices!=null) g.setIndex(new THREE.BufferAttribute(accArrC(prim.indices),1));
    if(prim.attributes.NORMAL==null) g.computeVertexNormals();
    g.computeBoundingBox();
    return g;
  }
  return null;
}
function loadCheckers(cb){
  if(CGLB.ready||CGLB.loading){ if(cb)cb(); return; }
  CGLB.loading=true;
  var files={light:'assets/models/checkers_red.glb', dark:'assets/models/checkers_black.glb'};
  var left=2;
  Object.keys(files).forEach(function(side){
    fetch(files[side]).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); }).then(function(buf){
      var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
      while(off<len){
        var clen=dv.getUint32(off,true), ct=dv.getUint32(off+4,true); off+=8;
        if(ct===0x4E4F534A) json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off,clen)));
        else if(ct===0x004E4942) bin=buf.slice(off,off+clen);
        off+=clen;
      }
      CGLB.json=json; CGLB.bin=bin;
      var g=glbGeoFirst();
      if(g){
        var bb=g.boundingBox, dia=Math.max(bb.max.x-bb.min.x, bb.max.z-bb.min.z);
        var k=(SQ*0.88)/dia;
        g.translate(-(bb.max.x+bb.min.x)/2, -bb.min.y, -(bb.max.z+bb.min.z)/2);
        g.scale(k,k,k);
        g.computeBoundingBox();
        CGLB.geo[side]=g; CGLB.h=g.boundingBox.max.y;
      }
      if(--left===0){ CGLB.ready=!!(CGLB.geo.light&&CGLB.geo.dark); if(cb)cb(); }
    }).catch(function(e){ CGLB.err=String(e&&e.message||e); if(--left===0){ if(cb)cb(); } });
  });
}
var SHADOW_TEX=null;
function contactShadow(){
  if(!SHADOW_TEX){
    var N=128, c=cv(N,N), g=c.getContext('2d');
    var gr=g.createRadialGradient(N/2,N/2,2,N/2,N/2,N/2);
    gr.addColorStop(0,'rgba(0,0,0,0.50)'); gr.addColorStop(0.55,'rgba(0,0,0,0.20)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,N,N); SHADOW_TEX=new THREE.CanvasTexture(c);
  }
  var m=new THREE.Mesh(new THREE.PlaneGeometry(SQ*1.12,SQ*1.12), new THREE.MeshBasicMaterial({map:SHADOW_TEX, transparent:true, depthWrite:false}));
  m.rotation.x=-Math.PI/2; m.position.y=0.002; m.renderOrder=1; return m;
}
function makePiece(light, king){
  var g=new THREE.Group();
  var side=light?'light':'dark';
  if(CGLB.ready && CGLB.geo[side]){
    var gm=new THREE.Mesh(CGLB.geo[side], light?MAT.pieceLight:MAT.pieceDark);
    gm.castShadow=true; gm.receiveShadow=true; g.add(gm);
    if(king){ var kt=new THREE.Mesh(GEO.crown, MAT.gold); kt.rotation.x=-Math.PI/2; kt.position.y=CGLB.h+0.012; kt.castShadow=true; g.add(kt); }
    g.add(contactShadow());
    return g;
  }
  var m=new THREE.Mesh(GEO.piece, light?MAT.pieceLight:MAT.pieceDark);
  m.castShadow=true; m.receiveShadow=true; g.add(m);
  if(king){
    var t=new THREE.Mesh(GEO.crown, MAT.gold);
    t.rotation.x=-Math.PI/2; t.position.y=0.176; t.castShadow=true; g.add(t);
  }
  g.add(contactShadow());
  return g;
}

/* ---------- المشهد ---------- */
/* اللوح بإطاره الخشبي (10.9) لازم يدخل كله، مش الشبكة بس */
var FIT_TOP=0.86, FIT_BOT=-0.94, FIT_SIDE=0.90;
function fitCam(cam, W, H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect; cam.updateProjectionMatrix();
  var h=5.52, y0=-0.70, y1=0.45;
  var pts=[[-h,y0,-h],[h,y0,-h],[-h,y0,h],[h,y0,h],
           [-h,y1,-h],[h,y1,-h],[-h,y1,h],[h,y1,h]].map(function(p){
    return new THREE.Vector3(p[0],p[1],p[2]);
  });
  var el=Math.atan2(12.4,8.5), midY=(FIT_TOP+FIT_BOT)/2;
  function place(dd,tyy){
    cam.position.set(0, dd*Math.sin(el), dd*Math.cos(el));
    cam.lookAt(0,tyy,0.15);
    cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  }
  function bbox(){
    var x0=9,x1=-9,yy0=9,yy1=-9;
    for (var j=0;j<pts.length;j++){
      var v=pts[j].clone().project(cam);
      if (v.x<x0) x0=v.x; if (v.x>x1) x1=v.x;
      if (v.y<yy0) yy0=v.y; if (v.y>yy1) yy1=v.y;
    }
    return {w:(x1-x0)/2, top:yy1, bot:yy0};
  }
  function placeCentred(dd){
    var tyy=0;
    for (var q=0;q<12;q++){
      place(dd,tyy);
      var b=bbox(), c=(b.top+b.bot)/2;
      if (Math.abs(c-midY)<0.008) break;
      tyy += (c-midY)*dd*(cam.fov*Math.PI/360);
    }
    place(dd,tyy);
    return bbox();
  }
  function fits(b){ return b.w<=FIT_SIDE && b.top<=FIT_TOP+0.01 && b.bot>=FIT_BOT-0.01; }
  var d=8;
  for (var i=0;i<60 && !fits(placeCentred(d));i++) d*=1.06;
  var lo=d*0.4, hi=d;
  for (var k=0;k<24;k++){
    var md=(lo+hi)/2;
    if (fits(placeCentred(md))) hi=md; else lo=md;
  }
  placeCentred((lo+hi)/2);
}
function build(host){
  if(!MAT.wood){ buildMats(); buildGeo(); }
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=0.98;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x14301f);
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 120);
  fitCam(cam, W, H);

  /* جوخ بيملأ الكادر */
  var felt=new THREE.Mesh(new THREE.PlaneGeometry(40,40,1,1), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.085; felt.receiveShadow=true; scene.add(felt);

  /* حرف خشب + خيط دهبي رفيع على الحرف الداخلي */
  var OPEN=8.62, RW=0.8, OUT=OPEN+2*RW, half=OPEN/2;
  [[0,-(half+RW/2),OUT,RW,'z'],[0,(half+RW/2),OUT,RW,'z'],[-(half+RW/2),0,RW,OPEN,'x'],[(half+RW/2),0,RW,OPEN,'x']].forEach(function(e){
    var m=new THREE.Mesh(new THREE.BoxGeometry(e[2],0.40,e[3]), MAT.rail);
    m.position.set(e[0],0.20,e[1]); m.castShadow=true; m.receiveShadow=true; scene.add(m);
    var gw = e[4]==='z' ? e[2] : 0.07, gd = e[4]==='z' ? 0.07 : e[3];
    var gx = e[0], gz = e[1];
    if(e[4]==='z') gz = e[1] + (e[1]<0 ? RW/2-0.035 : -(RW/2-0.035));
    else gx = e[0] + (e[0]<0 ? RW/2-0.035 : -(RW/2-0.035));
    var t=new THREE.Mesh(new THREE.BoxGeometry(gw,0.035,gd), MAT.gold);
    t.position.set(gx,0.405,gz); scene.add(t);
  });
  /* جسم الطربيزة */
  var base=new THREE.Mesh(new THREE.BoxGeometry(10.9,0.64,10.9), MAT.wood);
  base.position.y=-0.34; base.castShadow=true; base.receiveShadow=true; scene.add(base);

  /* لوح ٨×٨ */
  for(var r=0;r<8;r++){
    for(var c=0;c<8;c++){
      var dark=(r+c)%2===1;
      var t=new THREE.Mesh(GEO.tile, dark?MAT.tileDark:MAT.tileLight);
      t.position.set(squareX(c), 0.06, squareZ(r));
      t.receiveShadow=true; t.castShadow=false; scene.add(t);
    }
  }
  /* إطار دهبي رفيع حوالين اللوح */
  [[0,BOARD/2+0.08,BOARD+0.3,0.12],[0,-BOARD/2-0.08,BOARD+0.3,0.12],[BOARD/2+0.08,0,0.12,BOARD+0.3],[-BOARD/2-0.08,0,0.12,BOARD+0.3]].forEach(function(e){
    var m=new THREE.Mesh(new THREE.BoxGeometry(e[2],0.05,e[3]), MAT.gold);
    m.position.set(e[0],0.135,e[1]); scene.add(m);
  });

  /* إضاءة استوديو */
  scene.add(new THREE.HemisphereLight(0xFFF6E4, 0x2E5A42, 0.85));
  scene.add(new THREE.AmbientLight(0xE8FFF0, 0.18));
  var key=new THREE.SpotLight(0xFFE7C4, 160, 42, Math.PI/4.4, 0.45, 1.2);
  key.position.set(-6.2,8.6,5.6); key.target.position.set(0,0,0.1);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004;
  key.shadow.normalBias=0.02; key.shadow.radius=4; key.shadow.camera.near=2; key.shadow.camera.far=32;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2, 0.30); fill.position.set(7.5,5,-3); scene.add(fill);
  var top=new THREE.DirectionalLight(0xFFF1DC, 0.26); top.position.set(0.8,14,2.2);
  top.castShadow=true; top.shadow.mapSize.set(2048,2048); top.shadow.radius=6; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-7; top.shadow.camera.right=7; top.shadow.camera.top=7; top.shadow.camera.bottom=-7;
  top.shadow.camera.near=2; top.shadow.camera.far=32;
  scene.add(top);
  var rim=new THREE.SpotLight(0xA9C8FF, 90, 30, Math.PI/3.2, 0.9, 1.5);
  rim.position.set(5.5,6.5,-6.5); rim.target.position.set(0,0,0); scene.add(rim); scene.add(rim.target);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true; try{window.__DB=B;}catch(e){}
  B.pieces=new THREE.Group(); scene.add(B.pieces);
  B.pickG=new THREE.Group(); scene.add(B.pickG);
  layout();
  render();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ window.removeEventListener('resize', onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); var _A=(W>0&&H>0)?(W/H):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=B.cam.userData._fov||B.cam.fov; B.cam.userData._fov=_base;
    B.cam.fov=(_A<1.0)?Math.min(78, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.0/_A)*180/Math.PI):_base;
    B.cam.aspect=_A; B.cam.updateProjectionMatrix();
    try{ fitCam(B.cam, W, H); }catch(e){}
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }
function squareX(c){ return (c-3.5)*SQ; }
function squareZ(r){ return (r-3.5)*SQ; }
function squareAt(x,z){
  var c=Math.floor((x+BOARD/2)/SQ), r=Math.floor((z+BOARD/2)/SQ);
  if(c<0||c>7||r<0||r>7) return -1;
  return r*8+c;
}

/* ---------- رسم القطع ---------- */
function layout(){
  if(!B.pieces||!GS) return;
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  for(var i=0;i<64;i++){
    var v=GS.b[i]; if(!v) continue;
    var light=v>0, king=Math.abs(v)===2;
    var g=makePiece(light, king);
    g.position.set(squareX(i%8), 0.13, squareZ((i/8)|0));
    B.pieces.add(g);
  }
  render();
}

/* ---------- الشاشة ---------- */
var HUD=null;
function hudHtml(){
  return '<div class="dr3-top">'+
    '<span class="dr3-pill">أنت <b class="dr3-me">12</b></span>'+
    '<span class="dr3-pill">الخصم <b class="dr3-opp">12</b></span>'+
  '</div>'+
  '<div class="dr3-status"></div>'+
  '<div class="dr3-over"><div class="dr3-card"><h2></h2><p></p><button>لعبة جديدة</button></div></div>';
}
var CSS3='<style>'+
'.dr3hud{position:absolute;inset:0;pointer-events:none;z-index:6}'+
'.dr3-top{position:absolute;top:10px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:14px;font-family:inherit}'+
'.dr3-pill{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.dr3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.dr3-status{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#DCE7DF;font-size:15px;font-weight:700;text-shadow:0 2px 6px #000}'+
'.dr3-over{position:absolute;inset:0;display:none;pointer-events:auto;align-items:center;justify-content:center;background:rgba(4,10,7,.78);z-index:8}'+
'.dr3-over.on{display:flex}'+
'.dr3-card{background:#0E1A14;border:1px solid rgba(243,197,106,.5);border-radius:18px;padding:22px 28px;text-align:center;color:#EAF2EC;font-family:inherit}'+
'.dr3-card h2{margin:0 0 6px;color:#F3C56A;font-size:24px}'+
'.dr3-card p{margin:0 0 14px;font-size:14px;color:#BFD0C6}'+
'.dr3-card button{border:0;border-radius:12px;padding:10px 22px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A}'+
'</style>';
function paintHud(){
  if(!HUD||!GS) return;
  var q=function(c){ return HUD.querySelector(c); };
  var me=0, op=0;
  for(var i=0;i<64;i++){ if(GS.b[i]>0) me++; else if(GS.b[i]<0) op++; }
  q('.dr3-me').textContent=me;
  q('.dr3-opp').textContent=op;
  q('.dr3-status').textContent = GS.over
    ? (GS.winner===0 ? 'كسبت! الخصم ملوش قطع أو حركة' : (GS.winner<0 ? 'تعادل — 50 حركة من غير أكل' : 'الخصم كسب — العب تاني'))
    : (GS.turn===0 ? (GS.mustCapture?'دورك — لازم تاكل':'دورك — المس قطعة واختار الخانة') : 'دور الخصم…');
  var ov=q('.dr3-over');
  if(GS.over){ ov.classList.add('on'); ov.querySelector('h2').textContent=GS.winner===0?'كسبت':(GS.winner<0?'تعادل':'خسرت');
    ov.querySelector('p').textContent=GS.winner===0?'الخصم ملوش قطع ولا حركة':(GS.winner<0?'50 حركة من غير أكل':'الخصم قفل عليك'); }
  else ov.classList.remove('on');
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#0A0F0C';
  host.appendChild(wrap);
  var api=build(wrap);
  loadCheckers(function(){ try{ if(GS) layout(); }catch(e){} });
  wrap.addEventListener('pointerup', function(e){ try{ onTapBoard(e); }catch(err){} });
  var hud=document.createElement('div'); hud.className='dr3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS3; wrap.appendChild(st);
  hud.querySelector('.dr3-card button').addEventListener('click', function(){ start(); });
  var menu=document.createElement('div');
  menu.className='dr3-menu';
  menu.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(5,10,8,.82);z-index:5;font-family:inherit;color:#F3C56A;text-align:center;padding:24px';
  menu.innerHTML='<h2 style="font-size:28px;margin:0">داما</h2><p style="margin:0;color:#cfd8d2;font-size:15px">لوح 8×8 · 24 قطعة خشب · أكل إجباري</p>'+
    '<button style="margin-top:8px;padding:12px 28px;border-radius:14px;border:0;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A;font-weight:800;font-size:17px">ابدأ</button>';
  wrap.appendChild(menu);
  menu.querySelector('button').addEventListener('click', function(){ menu.remove(); start(); });
  return { destroy:function(){ api.destroy(); } };
}
function start(){
  newGame();
  layout();
  paintHud();
  if(GS.turn===1) setTimeout(aiTurn, 600);
}

/* ================= محرّك القواعد ================= */
var GS=null;
/* b[i]: 0 فاضي | 1 راجل فاتح | 2 ملك فاتح | -1 راجل غامق | -2 ملك غامق
   الفاتح (أنت) تحت وبيطلع لفوق (r--)، الغامق فوق وبيتجه لتحت (r++). */
function newGame(){
  var b=new Array(64);
  for(var i=0;i<64;i++) b[i]=0;
  for(var r=0;r<8;r++){
    for(var c=0;c<8;c++){
      var i2=r*8+c, dark=(r+c)%2===1;
      if(!dark) continue;
      if(r<3) b[i2]=-1;
      else if(r>4) b[i2]=1;
    }
  }
  GS={ b:b, turn:0, over:false, winner:-1, mustCapture:false, chainFrom:-1, noCap:0 };
  return GS;
}
function side(v){ return v>0?0:(v<0?1:-1); }
function king(v){ return Math.abs(v)===2; }
function inB(r,c){ return r>=0&&r<8&&c>=0&&c<8; }

/* كل حركات الأكل من خانة واحدة (سلاسل كاملة) */
function capturesFrom(b, i, me, chain, acc, out){
  var r=(i/8)|0, c=i%8, v=b[i], k=king(v);
  var dirs=[[-1,-1],[-1,1],[1,-1],[1,1]];
  var found=false;
  for(var d=0;d<4;d++){
    var dr=dirs[d][0], dc=dirs[d][1];
    var r1=r+dr, c1=c+dc, r2=r+2*dr, c2=c+2*dc;
    if(!inB(r2,c2)) continue;
    var mid=b[r1*8+c1];
    if(!mid || side(mid)===me) continue;
    if(b[r2*8+c2]!==0) continue;
    found=true;
    var nb=b.slice(); nb[i]=0; nb[r1*8+c1]=0; nb[r2*8+c2]=v;
    var nchain=chain.concat([r1*8+c1]);
    var landed=r2*8+c2;
    var deeper=false;
    /* الملك بيكمل أكل، والراجل كمان بيكمل */
    var sub=[];
    capturesFrom(nb, landed, me, nchain, acc, sub);
    if(sub.length){ for(var s=0;s<sub.length;s++) out.push(sub[s]); }
    else out.push({ from:acc.from, to:landed, caps:nchain, chain:nchain.length>1 });
    if(k && !sub.length){} /* الملك مبيطيرش: خطوة واحدة زي الراجل */
  }
  return out;
}
function allMoves(b, pl){
  var out=[], caps=[];
  for(var i=0;i<64;i++){
    var v=b[i]; if(!v || side(v)!==pl) continue;
    var acc={ from:i };
    capturesFrom(b, i, pl, [], acc, caps);
  }
  if(caps.length) return caps;
  var dirs=[[-1,-1],[-1,1],[1,-1],[1,1]];
  for(var j=0;j<64;j++){
    var v2=b[j]; if(!v2 || side(v2)!==pl) continue;
    var r=(j/8)|0, c=j%8, k=king(v2);
    for(var d=0;d<4;d++){
      var dr=dirs[d][0], dc=dirs[d][1];
      if(!k){ if(pl===0 && dr>0) continue; if(pl===1 && dr<0) continue; }
      var r1=r+dr, c1=c+dc;
      if(!inB(r1,c1)) continue;
      if(b[r1*8+c1]!==0) continue;
      out.push({ from:j, to:r1*8+c1, caps:[], chain:false });
    }
  }
  return out;
}
function legalMoves(pl){ return allMoves(GS.b, pl); }
function applyMove(mv, pl){
  var b=GS.b.slice(), v=b[mv.from];
  b[mv.from]=0;
  for(var i=0;i<mv.caps.length;i++) b[mv.caps[i]]=0;
  b[mv.to]=v;
  /* ترقية */
  var r=(mv.to/8)|0;
  if(v===1 && r===0) b[mv.to]=2;
  if(v===-1 && r===7) b[mv.to]=-2;
  GS.b=b;
  if(mv.caps.length) GS.noCap=0; else GS.noCap++;
  if(GS.noCap>=50){ GS.over=true; GS.winner=-1; }
  return GS;
}
function hasMoves(pl){ return allMoves(GS.b, pl).length>0; }
function countPieces(b, pl){ var n=0; for(var i=0;i<64;i++) if(b[i] && side(b[i])===pl) n++; return n; }
function evaluate(b, pl){
  var s=0;
  for(var i=0;i<64;i++){
    var v=b[i]; if(!v) continue;
    var mine = side(v)===pl;
    var val = king(v)?2.6:1.0;
    var r=(i/8)|0;
    /* تقدّم الراجل: كل ما يقرب من الترقية */
    var adv = pl===0 ? (7-r) : r;
    if(!king(v)) val += adv*0.06;
    if(!mine) val=-val;
    s+=val;
  }
  return s;
}
function bestMove(pl, depth){
  depth=depth||4;
  var moves=allMoves(GS.b, pl);
  if(!moves.length) return null;
  var best=null, bestScore=-1e9;
  for(var i=0;i<moves.length;i++){
    var nb=GS.b.slice(), v=nb[moves[i].from];
    nb[moves[i].from]=0;
    for(var k=0;k<moves[i].caps.length;k++) nb[moves[i].caps[k]]=0;
    nb[moves[i].to]=v;
    var r=(moves[i].to/8)|0;
    if(v===1 && r===0) nb[moves[i].to]=2;
    if(v===-1 && r===7) nb[moves[i].to]=-2;
    var sc=-1e9;
    if(depth<=1){
      sc=evaluate(nb, pl);
    } else {
      var opp=1-pl, om=allMoves(nb, opp);
      if(!om.length){ sc=50; }
      else {
        var worst=1e9;
        for(var j=0;j<om.length;j++){
          var nb2=nb.slice(), v2=nb2[om[j].from];
          nb2[om[j].from]=0;
          for(var k2=0;k2<om[j].caps.length;k2++) nb2[om[j].caps[k2]]=0;
          nb2[om[j].to]=v2;
          var r2=(om[j].to/8)|0;
          if(v2===1 && r2===0) nb2[om[j].to]=2;
          if(v2===-1 && r2===7) nb2[om[j].to]=-2;
          var v3=evaluate(nb2, pl) - 0.0;
          if(v3<worst) worst=v3;
        }
        sc=worst;
      }
    }
    sc += Math.random()*0.05;
    if(sc>bestScore){ bestScore=sc; best=moves[i]; }
  }
  return best;
}
function humanPlay(mv){
  if(!GS||GS.over||GS.turn!==0) return false;
  applyMove(mv, 0);
  layout(); paintHud();
  if(GS.over){ paintHud(); return true; }
  if(!hasMoves(1) || countPieces(GS.b,1)===0){ GS.over=true; GS.winner=0; paintHud(); return true; }
  GS.turn=1; paintHud();
  setTimeout(aiTurn, 520);
  return true;
}
function aiTurn(){
  if(!GS||GS.over||GS.turn!==1) return;
  var mv=bestMove(1, 4);
  if(!mv){ GS.over=true; GS.winner=0; paintHud(); return; }
  applyMove(mv, 1);
  layout(); paintHud();
  if(GS.over){ paintHud(); return; }
  if(!hasMoves(0) || countPieces(GS.b,0)===0){ GS.over=true; GS.winner=1; paintHud(); return; }
  GS.turn=0; paintHud();
}
/* اختبار: يلعب جيمز كاملة بالكود */
function selfTest(n){
  var res={ games:0, stuck:0, maxMoves:0, total:0 };
  for(var g=0; g<(n||20); g++){
    newGame();
    var moves=0, guard=0;
    while(!GS.over && guard++<1200){
      var pl=GS.turn;
      var mv=bestMove(pl, 2);
      if(!mv){ GS.over=true; GS.winner=1-pl; break; }
      applyMove(mv, pl);
      moves++;
      var opp=1-pl;
      if(countPieces(GS.b,opp)===0 || !hasMoves(opp)){ GS.over=true; GS.winner=pl; break; }
      GS.turn=opp;
    }
    if(!GS.over) res.stuck++;
    res.games++; res.total+=moves; if(moves>res.maxMoves) res.maxMoves=moves;
  }
  res.avg=Math.round(res.total/Math.max(1,res.games));
  return res;
}

/* ---------- اللمس ---------- */
var PICK={ from:-1, moves:[] };
function clearPick(){
  PICK.from=-1; PICK.moves=[];
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); render(); }
}
function markSquare(i, color){
  if(!B.pickG||i<0) return;
  var ring=new THREE.Mesh(new THREE.RingGeometry(0.24,0.34,32),
    new THREE.MeshBasicMaterial({ color:color, transparent:true, opacity:0.9, side:THREE.DoubleSide, depthWrite:false }));
  ring.rotation.x=-Math.PI/2;
  ring.position.set(squareX(i%8), 0.145, squareZ((i/8)|0));
  B.pickG.add(ring);
}
function onTapBoard(e){
  if(!B.ready||!GS||GS.over||GS.turn!==0) return;
  var r=B.ren.domElement.getBoundingClientRect();
  var nx=((e.clientX-r.left)/r.width)*2-1, ny=-((e.clientY-r.top)/r.height)*2+1;
  var ray=new THREE.Raycaster();
  ray.setFromCamera({x:nx,y:ny}, B.cam);
  var plane=new THREE.Plane(new THREE.Vector3(0,1,0), -0.1);
  var hit=new THREE.Vector3();
  if(!ray.ray.intersectPlane(plane,hit)) return;
  var i=squareAt(hit.x, hit.z);
  if(i<0){ clearPick(); return; }
  if(PICK.from>=0){
    var mv=null;
    PICK.moves.forEach(function(m){ if(m.to===i) mv=m; });
    if(mv){ var ok=humanPlay(mv); clearPick(); if(ok) return; }
  }
  var ms=legalMoves(0);
  var mine=ms.filter(function(m){ return m.from===i; });
  if(!mine.length){ clearPick(); return; }
  PICK.from=i; PICK.moves=mine;
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); }
  markSquare(i, 0xF3C56A);
  var seen={};
  mine.forEach(function(m){ if(seen[m.to]) return; seen[m.to]=1; markSquare(m.to, 0x7BFFA8); });
  render();
}

window.Draughts3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  build:build, mount:mount, start:start, selfTest:selfTest,
  gameState:function(){ return GS?{ turn:GS.turn, over:GS.over, winner:GS.winner, men:countPieces(GS.b,0), opp:countPieces(GS.b,1) }:null; },
  moves:function(pl){ return legalMoves(typeof pl==='number'?pl:0); },
  play:function(f,t){ var mv=legalMoves(0).filter(function(m){ return m.from===f&&m.to===t; })[0]; return mv?humanPlay(mv):false; },
  autoPlay:function(){ if(!GS||GS.turn!==0) return 'noturn'; var mv=bestMove(0,3); if(!mv) return 'none'; humanPlay(mv); return 'ok'; },
  tap:onTapBoard, pick:PICK,
  hudText:function(){ return HUD?HUD.innerText.replace(/\n+/g,' | '):'no'; },
  info:function(){ return { ready:B.ready, pieces:B.pieces?B.pieces.children.length:0 }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'draughts3d', name:'داما 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="8" cy="8" r="3.2"/><circle cx="16" cy="16" r="3.2"/><path d="M3 21h18"/></svg>',
      tagline:'لوح 8×8 · قطع خشب · أكل إجباري',
      mount: mount
    });
  }
}catch(e){}
})();
