/* ريفيرسي (أوثيلو) 3D: نفس طربيزة الجوخ الأخضر والحرف الخشب والدهبي.
   لوح ٨×٨، ٦٤ قرص مجسم وجهين (فاتح/غامق) بيتقلبوا. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null };
var SQ=1.02, BOARD=SQ*8;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function woodCanvas(dark){
  var N=1024,c=cv(N,N),g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,N,0);
  if(dark){ grd.addColorStop(0,'#4A2C17'); grd.addColorStop(.5,'#5E3A20'); grd.addColorStop(1,'#4A2C17'); }
  else { grd.addColorStop(0,'#B07A3F'); grd.addColorStop(.5,'#C98F4E'); grd.addColorStop(1,'#B07A3F'); }
  g.fillStyle=grd; g.fillRect(0,0,N,N);
  for(var i=0;i<420;i++){
    g.strokeStyle='rgba('+(Math.random()>.5?'255,226,180':'60,32,14')+','+(0.03+Math.random()*0.13)+')';
    g.lineWidth=0.6+Math.random()*3.4; g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=24) g.lineTo(x,y+Math.sin(2*Math.PI*3*x/N+y*0.01)*(7+Math.random()*5));
    g.stroke();
  }
  return c;
}
function tileCanvas(base,dark){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
  for(var i=0;i<260;i++){
    g.strokeStyle='rgba('+(dark?'255,220,180':'90,52,22')+','+(0.04+Math.random()*0.12)+')';
    g.lineWidth=0.7+Math.random()*2.6; g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=20) g.lineTo(x,y+Math.sin(x*0.01+y*0.008)*(5+Math.random()*4));
    g.stroke();
  }
  for(var k=0;k<6000;k++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.03)':'rgba(0,0,0,0.05)'; g.fillRect(Math.random()*N,Math.random()*N,1.3,1.3); }
  return c;
}
function marbleCanvas(base, dark){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle=base; g.fillRect(0,0,N,N);
  for(var i=0;i<90;i++){
    g.strokeStyle='rgba('+(dark?'210,215,225':'120,96,70')+','+(0.04+Math.random()*0.10)+')';
    g.lineWidth=0.6+Math.random()*2.2; g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=16) g.lineTo(x, y+Math.sin(x*0.02+i)*(10+Math.random()*14));
    g.stroke();
  }
  for(var k=0;k<3000;k++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.05)'; g.fillRect(Math.random()*N,Math.random()*N,1.2,1.2); }
  return c;
}
function feltCanvas(){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#2F6B4A'; g.fillRect(0,0,N,N);
  for(var i=0;i<90000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.06)'; g.fillRect(Math.random()*N,Math.random()*N,1.2,1.2); }
  for(var k=0;k<900;k++){ g.strokeStyle='rgba('+(Math.random()>.5?'190,220,200':'20,40,28')+','+(0.02+Math.random()*0.05)+')'; g.lineWidth=0.8; g.beginPath(); var yy=Math.random()*N, xx=Math.random()*N; g.moveTo(xx,yy); g.lineTo(xx+6+Math.random()*10, yy+(Math.random()-0.5)*3); g.stroke(); }
  return c;
}
function feltNormal(){
  var N=256,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,N,N);
  for(var i=0;i<26000;i++){ var v=120+Math.random()*30; g.fillStyle='rgb('+v+','+v+',255)'; g.fillRect(Math.random()*N,Math.random()*N,1.4,1.4); }
  return c;
}
function tex(canvas,rx,ry){
  var t=new THREE.CanvasTexture(canvas);
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1);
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
    m.map=new THREE.CanvasTexture(c); s.add(new THREE.Mesh(g,m));
    var pm=new THREE.PMREMGenerator(ren); pm.compileEquirectangularShader();
    var rt=pm.fromScene(s,0.04); pm.dispose(); return rt.texture;
  }catch(e){ return null; }
}

var MAT={}, GEO={};
function buildMats(){
  MAT.wood=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(true),2,1), roughness:0.42, clearcoat:0.35, clearcoatRoughness:0.35, envMapIntensity:0.75, color:0xC69A6E });
  MAT.rail=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(true),3,2), color:0x9A7A58, roughness:0.74, metalness:0.06, clearcoat:0.04, clearcoatRoughness:0.7, envMapIntensity:0.55 });
  if(MAT.rail){ MAT.rail.roughness=0.62; MAT.rail.clearcoat=0.08; MAT.rail.clearcoatRoughness=0.6; MAT.rail.envMapIntensity=0.35; }
  MAT.tileLight=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#E3CB9E',false),1,1), bumpMap:tex(tileCanvas('#E3CB9E',false),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.tileDark=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#4E2C1A',true),1,1), bumpMap:tex(tileCanvas('#4E2C1A',true),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0xDDE9DC, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.white=new THREE.MeshPhysicalMaterial({ map:tex(marbleCanvas('#EFE6D2',false),1,1), color:0xFFFFFF, roughness:0.35, clearcoat:0.5, clearcoatRoughness:0.25, envMapIntensity:0.8 });
  MAT.black=new THREE.MeshPhysicalMaterial({ map:tex(marbleCanvas('#2A2622',true),1,1), color:0xFFFFFF, roughness:0.34, clearcoat:0.55, clearcoatRoughness:0.22, envMapIntensity:0.9 });
  MAT.discDark=new THREE.MeshPhysicalMaterial({ color:0x1A1A1C, roughness:0.42, clearcoat:0.45, clearcoatRoughness:0.25, envMapIntensity:0.9 });
  MAT.discLight=new THREE.MeshPhysicalMaterial({ color:0xE4D8C0, roughness:0.48, clearcoat:0.35, clearcoatRoughness:0.3, envMapIntensity:0.75 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
}
function buildGeo(){
  GEO.tile=new THREE.BoxGeometry(SQ*0.985,0.14,SQ*0.985);
  GEO.disc=new THREE.CylinderGeometry(0.345,0.36,0.17,44,1,false);
}
/* ---------- قرص الريفرسي من موديل GLB حقيقي (وجهين) ---------- */
var RV={ready:false, loading:false, json:null, bin:null, half:{}, thick:0.28, err:null};
function accArrC(ai){
  var a=RV.json.accessors[ai], bv=RV.json.bufferViews[a.bufferView];
  var start=(bv.byteOffset||0)+(a.byteOffset||0);
  var per={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  var Arr={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  var esz=Arr.BYTES_PER_ELEMENT, stride=bv.byteStride||0;
  if(!stride || stride===per*esz) return new Arr(RV.bin, start, a.count*per);
  var out=new Arr(a.count*per), dv=new DataView(RV.bin);
  for(var i=0;i<a.count;i++) for(var j=0;j<per;j++){ var o=start+i*stride+j*esz;
    out[i*per+j]= Arr===Float32Array?dv.getFloat32(o,true): Arr===Uint32Array?dv.getUint32(o,true): Arr===Uint16Array?dv.getUint16(o,true): dv.getUint8(o); }
  return out;
}
function geoFromPrim(prim){
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(accArrC(prim.attributes.POSITION),3));
  if(prim.attributes.NORMAL!=null) g.setAttribute('normal', new THREE.BufferAttribute(accArrC(prim.attributes.NORMAL),3));
  if(prim.indices!=null) g.setIndex(new THREE.BufferAttribute(accArrC(prim.indices),1));
  if(prim.attributes.NORMAL==null) g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
}
function loadDisc(cb){
  if(RV.ready||RV.loading){ if(cb)cb(); return; }
  RV.loading=true;
  fetch('assets/models/checkers_red.glb').then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); }).then(function(buf){
    var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
    while(off<len){
      var clen=dv.getUint32(off,true), ct=dv.getUint32(off+4,true); off+=8;
      if(ct===0x4E4F534A) json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off,clen)));
      else if(ct===0x004E4942) bin=buf.slice(off,off+clen);
      off+=clen;
    }
    RV.json=json; RV.bin=bin;
    var gB=null;
    for(var i=0;i<json.nodes.length;i++){
      var n=json.nodes[i]; if(n.mesh==null) continue;
      var prim=json.meshes[n.mesh].primitives[0]; if(!prim||prim.attributes.POSITION==null) continue;
      gB=geoFromPrim(prim); break;
    }
    if(!gB) throw new Error('mesh missing');
    var bb=gB.boundingBox;
    var cx=(bb.max.x+bb.min.x)/2, cz=(bb.max.z+bb.min.z)/2;
    var dia=Math.max(bb.max.x-bb.min.x, bb.max.z-bb.min.z);
    var k=(SQ*0.80)/dia;
    var thick=dia*k*0.30;
    var ys=thick/((bb.max.y-bb.min.y)||0.001);
    gB.scale(k,ys,k);
    gB.translate(-cx*k, -bb.min.y*ys, -cz*k);
    gB.computeBoundingBox();
    RV.half.black=gB; RV.half.white=gB;
    RV.thick=thick; RV.ready=true;
    if(cb)cb();
  }).catch(function(e){ RV.err=String(e&&e.message||e); if(cb)cb(); });
}
var SHADOW_TEX=null;
function contactShadow(){
  if(!SHADOW_TEX){
    var N=128, c=cv(N,N), g=c.getContext('2d');
    var gr=g.createRadialGradient(N/2,N/2,2,N/2,N/2,N/2);
    gr.addColorStop(0,'rgba(0,0,0,0.46)'); gr.addColorStop(0.58,'rgba(0,0,0,0.18)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,N,N); SHADOW_TEX=new THREE.CanvasTexture(c);
  }
  var m=new THREE.Mesh(new THREE.PlaneGeometry(SQ*0.98,SQ*0.98), new THREE.MeshBasicMaterial({map:SHADOW_TEX, transparent:true, depthWrite:false}));
  m.rotation.x=-Math.PI/2; m.position.y=-0.126; m.renderOrder=1; return m;
}
function makeDisc(light){
  var g=new THREE.Group();
  if(RV.ready && RV.half.black && RV.half.white){
    var m0=new THREE.Mesh(light?RV.half.white:RV.half.black, light?MAT.discLight:MAT.discDark);
    m0.castShadow=true; m0.receiveShadow=true; g.add(m0);
    g.add(contactShadow());
    return g;
  }
  var side=new THREE.MeshStandardMaterial({ color: light?0xC9A87A:0x2A2118, roughness:0.55, metalness:0.05, envMapIntensity:0.5 });
  var m=new THREE.Mesh(GEO.disc, [side, light?MAT.white:MAT.black, light?MAT.black:MAT.white]);
  m.castShadow=true; m.receiveShadow=true; g.add(m);
  return g;
}
function squareX(c){ return (c-3.5)*SQ; }
function squareZ(r){ return (r-3.5)*SQ; }
function squareAt(x,z){
  var c=Math.floor((x+BOARD/2)/SQ), r=Math.floor((z+BOARD/2)/SQ);
  if(c<0||c>7||r<0||r>7) return -1;
  return r*8+c;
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
  scene.background=new THREE.Color(0x2E6B4B);
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 120);
  cam.position.set(0, 9.4, 3.6);
  cam.lookAt(0, 0, 0.15);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(40,40,1,1), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.02; felt.receiveShadow=true; scene.add(felt);

  var OPEN=8.62, RW=0.8, OUT=OPEN+2*RW, half=OPEN/2;
  [[0,-(half+RW/2),OUT,RW,'z'],[0,(half+RW/2),OUT,RW,'z'],[-(half+RW/2),0,RW,OPEN,'x'],[(half+RW/2),0,RW,OPEN,'x']].forEach(function(e){
    var m=new THREE.Mesh(new THREE.BoxGeometry(e[2],0.40,e[3]), MAT.rail);
    m.position.set(e[0],0.20,e[1]); m.castShadow=true; m.receiveShadow=true; scene.add(m);
    var gw = e[4]==='z' ? e[2] : 0.07, gd = e[4]==='z' ? 0.07 : e[3];
    var gx=e[0], gz=e[1];
    if(e[4]==='z') gz = e[1] + (e[1]<0 ? RW/2-0.035 : -(RW/2-0.035));
    else gx = e[0] + (e[0]<0 ? RW/2-0.035 : -(RW/2-0.035));
    var t=new THREE.Mesh(new THREE.BoxGeometry(gw,0.035,gd), MAT.gold);
    t.position.set(gx,0.405,gz); scene.add(t);
  });
  var base=new THREE.Mesh(new THREE.BoxGeometry(10.9,0.64,10.9), MAT.wood);
  base.position.y=-0.34; base.castShadow=true; base.receiveShadow=true; scene.add(base);

  for(var r=0;r<8;r++) for(var c=0;c<8;c++){
    var dark=(r+c)%2===1;
    var t2=new THREE.Mesh(GEO.tile, dark?MAT.tileDark:MAT.tileLight);
    t2.position.set(squareX(c),0.06,squareZ(r)); t2.receiveShadow=true; scene.add(t2);
  }
  scene.add(new THREE.HemisphereLight(0xFFF6E4, 0x2E5A42, 0.85));
  scene.add(new THREE.AmbientLight(0xE8FFF0, 0.18));
  var key=new THREE.SpotLight(0xFFE7C4, 160, 42, Math.PI/4.4, 0.45, 1.2);
  key.position.set(-6.2,8.6,5.6); key.target.position.set(0,0,0.1);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=32;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2, 0.30); fill.position.set(7.5,5,-3); scene.add(fill);
  var top=new THREE.DirectionalLight(0xFFF1DC, 0.26); top.position.set(0.8,14,2.2);
  top.castShadow=true; top.shadow.mapSize.set(2048,2048); top.shadow.radius=2; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-9; top.shadow.camera.right=9; top.shadow.camera.top=9; top.shadow.camera.bottom=-9;
  top.shadow.camera.near=2; top.shadow.camera.far=32;
  scene.add(top);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true;
  B.pieces=new THREE.Group(); scene.add(B.pieces);
  B.pickG=new THREE.Group(); scene.add(B.pickG);
  layout(); render();
  window.addEventListener('resize', onResize);
  try{ onResize(); render(); }catch(e){}
  return { destroy:function(){ window.removeEventListener('resize',onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); var _A=(W>0&&H>0)?(W/H):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=B.cam.userData._fov||B.cam.fov; B.cam.userData._fov=_base;
    B.cam.fov=(_A<1.0)?Math.min(78, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.0/_A)*180/Math.PI):_base;
    B.cam.aspect=_A; B.cam.updateProjectionMatrix();
    /* كادر حقيقي: نبعّد الكاميرا مسافة تكفي إن اللوح كله يبان جوه المنطقة الآمنة (فوق الهيدر وتحت شريط الحالة) */
    try{
      var _vf=B.cam.fov*Math.PI/180, _vHalf=_vf/2, _hHalf=Math.atan(Math.tan(_vHalf)*_A);
      var _safe=Math.max(0.55, 1-140/(H||800));
      var _eff=Math.min(_vHalf*_safe, _hHalf);
      var _R=5.15, _d=_R/Math.sin(_eff)*0.82;
      var _dir=new THREE.Vector3(0,0.829,0.559).normalize();
      var _tz=(_A>=1.0)?1.0:0.15;
      B.cam.position.copy(_dir.multiplyScalar(_d)).add(new THREE.Vector3(0,0,0.15));
      B.cam.lookAt(0,0,_tz); B.cam.updateProjectionMatrix();
    }catch(e){}
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }
function layout(){
  if(!B.pieces||!GS) return;
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  for(var i=0;i<64;i++){
    var v=GS.b[i]; if(!v) continue;
    var d=makeDisc(v===1);
    d.position.set(squareX(i%8), 0.131, squareZ((i/8)|0));
    B.pieces.add(d);
  }
  render();
}

/* ---------- HUD ---------- */
var HUD=null;
function hudHtml(){
  return '<div class="rv3-top"><span class="rv3-pill">أنت <b class="rv3-me">2</b></span><span class="rv3-pill">الخصم <b class="rv3-opp">2</b></span></div>'+
    '<div class="rv3-stats"><span class="rv3-stat">النقلات<b class="rv3-mv">0</b></span><span class="rv3-stat">الفرق<b class="rv3-diff">0</b></span></div>'+
    '<div class="rv3-status"></div>'+
    '<div class="rv3-over"><div class="rv3-card"><h2></h2><p></p><button>لعبة جديدة</button></div></div>';
}
var CSS3='<style>'+
'.rv3hud{position:absolute;inset:0;pointer-events:none;z-index:6}'+
'.rv3-top{position:absolute;top:10px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:14px;font-family:inherit}'+
'.rv3-pill{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.rv3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.rv3-stats{position:absolute;top:54px;left:0;right:0;display:flex;justify-content:center;gap:10px;font-family:inherit}'+
'.rv3-stat{background:rgba(8,20,14,.6);border:1px solid rgba(243,197,106,.28);color:#CFE3D6;border-radius:999px;padding:4px 12px;font-size:12.5px;font-weight:700}'+
'.rv3-stat b{color:#F3C56A;margin-inline-start:5px}'+
'.rv3-status{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#EAF6EE;font-size:15px;font-weight:700;text-shadow:0 2px 6px #123}'+
'.rv3-over{position:absolute;inset:0;display:none;pointer-events:auto;align-items:center;justify-content:center;background:rgba(4,10,7,.78);z-index:8}'+
'.rv3-over.on{display:flex}'+
'.rv3-card{background:#0E1A14;border:1px solid rgba(243,197,106,.5);border-radius:18px;padding:22px 28px;text-align:center;color:#EAF2EC;font-family:inherit}'+
'.rv3-card h2{margin:0 0 6px;color:#F3C56A;font-size:24px}'+
'.rv3-card p{margin:0 0 14px;font-size:14px;color:#BFD0C6}'+
'.rv3-card button{border:0;border-radius:12px;padding:10px 22px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A}'+
'</style>';
function score(){
  var me=0, op=0;
  for(var i=0;i<64;i++){ if(GS.b[i]===1) me++; else if(GS.b[i]===2) op++; }
  return { me:me, op:op };
}
function paintHud(){
  if(!HUD||!GS) return;
  var q=function(c){ return HUD.querySelector(c); };
  var s=score();
  q('.rv3-me').textContent=s.me;
  q('.rv3-opp').textContent=s.op;
  var mv=q('.rv3-mv'), df=q('.rv3-diff');
  if(mv) mv.textContent = Math.max(0, s.me + s.op - 4);
  if(df) df.textContent = (s.me - s.op > 0 ? '+' : '') + (s.me - s.op);
  q('.rv3-status').textContent = GS.over
    ? (GS.winner===0?'كسبت!':(GS.winner<0?'تعادل':'الخصم كسب — العب تاني'))
    : (GS.turn===0 ? (legalMoves(0).length?'دورك — المس خانة تنزل فيها':'مفيش حركة ليك — الدور بيعدي') : 'دور الخصم…');
  var ov=q('.rv3-over');
  if(GS.over){ ov.classList.add('on');
    ov.querySelector('h2').textContent=GS.winner===0?'كسبت':(GS.winner<0?'تعادل':'خسرت');
    ov.querySelector('p').textContent='أنت '+s.me+' — الخصم '+s.op;
  } else ov.classList.remove('on');
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.className='rv3-wrap';
  wrap.style.cssText='position:absolute;inset:0;background:#2E6B4B';
  host.appendChild(wrap);
  var api=build(wrap);
  wrap.addEventListener('pointerup', function(e){ try{ onTapBoard(e); }catch(err){} });
  loadDisc(function(){ try{ if(GS) layout(); }catch(e){} });
  var hud=document.createElement('div'); hud.className='rv3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS3; wrap.appendChild(st);
  hud.querySelector('.rv3-card button').addEventListener('click', function(){ start(); });
  var menu=document.createElement('div');
  menu.className='rv3-menu';
  menu.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(5,10,8,.82);z-index:5;font-family:inherit;color:#F3C56A;text-align:center;padding:24px';
  menu.innerHTML='<h2 style="font-size:28px;margin:0">ريفيرسي</h2><p style="margin:0;color:#cfd8d2;font-size:15px">لوح 8×8 · 64 قرص · قلب الأقراص</p>'+
    '<button style="margin-top:8px;padding:12px 28px;border-radius:14px;border:0;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A;font-weight:800;font-size:17px">ابدأ</button>';
  wrap.appendChild(menu);
  menu.querySelector('button').addEventListener('click', function(){ menu.remove(); start(); });
  return { destroy:function(){ api.destroy(); } };
}
function start(){ newGame(); layout(); paintHud(); }

/* ================= محرّك أوثيلو ================= */
/* b[i]: 0 فاضي | 1 فاتح (أنت) | 2 غامق (الخصم) */
var GS=null;
var DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
function newGame(){
  var b=new Array(64).fill(0);
  b[27]=1; b[28]=2; b[35]=2; b[36]=1;   /* d4=1, e4=2, d5=2, e5=1 */
  GS={ b:b, turn:0, over:false, winner:-1, passes:0 };
  return GS;
}
function inB(r,c){ return r>=0&&r<8&&c>=0&&c<8; }
function flipsFor(b, sq, pl){
  if(b[sq]!==0) return [];
  var r=(sq/8)|0, c=sq%8, opp=3-pl, out=[];
  for(var d=0;d<8;d++){
    var dr=DIRS[d][0], dc=DIRS[d][1];
    var rr=r+dr, cc=c+dc, line=[];
    while(inB(rr,cc) && b[rr*8+cc]===opp){ line.push(rr*8+cc); rr+=dr; cc+=dc; }
    if(line.length && inB(rr,cc) && b[rr*8+cc]===pl) out=out.concat(line);
  }
  return out;
}
function legalMoves(pl){
  var p = pl===0?1:2, out=[];
  for(var i=0;i<64;i++){
    var f=flipsFor(GS.b, i, p);
    if(f.length) out.push({ to:i, flips:f });
  }
  return out;
}
function applyMove(mv, pl){
  var p = pl===0?1:2;
  GS.b[mv.to]=p;
  for(var i=0;i<mv.flips.length;i++) GS.b[mv.flips[i]]=p;
  GS.passes=0;
  return GS;
}
function anyMove(b, pl){
  var p = pl===0?1:2;
  for(var i=0;i<64;i++) if(flipsFor(b,i,p).length) return true;
  return false;
}
var W8=[
  100,-25, 12,  6,  6, 12,-25,100,
  -25,-40, -4, -4, -4, -4,-40,-25,
   12, -4,  6,  2,  2,  6, -4, 12,
    6, -4,  2,  0,  0,  2, -4,  6,
    6, -4,  2,  0,  0,  2, -4,  6,
   12, -4,  6,  2,  2,  6, -4, 12,
  -25,-40, -4, -4, -4, -4,-40,-25,
  100,-25, 12,  6,  6, 12,-25,100
];
function evaluate(b, pl){
  var P=pl===0?1:2, s=0;
  for(var i=0;i<64;i++){
    if(b[i]===P) s+=W8[i];
    else if(b[i]) s-=W8[i];
  }
  return s;
}
function bestMove(pl, depth){
  var ms=legalMoves(pl);
  if(!ms.length) return null;
  var best=null, bestScore=-1e9;
  for(var i=0;i<ms.length;i++){
    var P=pl===0?1:2, O=3-P;
    var nb=GS.b.slice();
    nb[ms[i].to]=P;
    for(var k=0;k<ms[i].flips.length;k++) nb[ms[i].flips[k]]=P;
    var sc;
    if(depth<=1) sc=evaluate(nb,pl);
    else {
      var opp=O, om=[];
      for(var j=0;j<64;j++){ var f=flipsFor(nb,j,opp); if(f.length) om.push({to:j,flips:f}); }
      if(!om.length) sc=evaluate(nb,pl)+8;
      else {
        var worst=1e9;
        for(var m=0;m<om.length;m++){
          var nb2=nb.slice();
          nb2[om[m].to]=opp;
          for(var k2=0;k2<om[m].flips.length;k2++) nb2[om[m].flips[k2]]=opp;
          var v=evaluate(nb2,pl);
          if(v<worst) worst=v;
        }
        sc=worst;
      }
    }
    sc+=Math.random()*0.6;
    if(sc>bestScore){ bestScore=sc; best=ms[i]; }
  }
  return best;
}
function endCheck(){
  var me=legalMoves(0).length, op=legalMoves(1).length;
  if(!me && !op){
    GS.over=true;
    var s=score();
    GS.winner = s.me>s.op?0:(s.me<s.op?1:-1);
    paintHud(); return true;
  }
  return false;
}
function humanPlay(mv){
  if(!GS||GS.over||GS.turn!==0) return false;
  applyMove(mv,0); layout(); paintHud();
  if(endCheck()) return true;
  if(!legalMoves(1).length){ GS.turn=0; paintHud(); return true; }  /* الخصم بيعدي */
  GS.turn=1; paintHud();
  setTimeout(aiTurn, 480);
  return true;
}
function aiTurn(){
  if(!GS||GS.over||GS.turn!==1) return;
  var mv=bestMove(1,3);
  if(!mv){ GS.turn=0; paintHud(); endCheck(); return; }
  applyMove(mv,1); layout(); paintHud();
  if(endCheck()) return;
  if(!legalMoves(0).length){ GS.turn=1; paintHud(); setTimeout(aiTurn, 420); return; }
  GS.turn=0; paintHud();
}
function selfTest(n){
  var res={ games:0, stuck:0, maxMoves:0, total:0, lightWins:0, darkWins:0, draws:0 };
  for(var g=0; g<(n||10); g++){
    newGame();
    var moves=0, guard=0;
    while(!GS.over && guard++<200){
      var pl=GS.turn;
      var ms=legalMoves(pl);
      if(!ms.length){
        var other=3-pl;
        if(!legalMoves(other).length){ GS.over=true; break; }
        GS.turn=other; continue;
      }
      var mv = bestMove(pl, 2);
      applyMove(mv, pl); moves++;
      if(!legalMoves(1-pl).length && !legalMoves(pl).length){ GS.over=true; break; }
      if(legalMoves(1-pl).length) GS.turn=1-pl;
    }
    var s=score();
    if(!GS.over) res.stuck++;
    GS.winner = s.me>s.op?0:(s.me<s.op?1:-1);
    if(GS.winner===0) res.lightWins++; else if(GS.winner===1) res.darkWins++; else res.draws++;
    res.games++; res.total+=moves; if(moves>res.maxMoves) res.maxMoves=moves;
  }
  res.avg=Math.round(res.total/Math.max(1,res.games));
  return res;
}

/* ---------- لمس ---------- */
function clearPick(){
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); render(); }
}
function markSquare(i,color){
  if(!B.pickG||i<0) return;
  var ring=new THREE.Mesh(new THREE.RingGeometry(0.30,0.40,32),
    new THREE.MeshBasicMaterial({ color:color, transparent:true, opacity:0.9, side:THREE.DoubleSide, depthWrite:false }));
  ring.rotation.x=-Math.PI/2;
  ring.position.set(squareX(i%8), 0.20, squareZ((i/8)|0));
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
  if(i<0) return;
  var mv=legalMoves(0).filter(function(m){ return m.to===i; })[0];
  if(mv){ humanPlay(mv); clearPick(); }
}

window.Reversi3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  build:build, mount:mount, start:start, selfTest:selfTest,
  gameState:function(){ if(!GS) return null; var s=score(); return { turn:GS.turn, over:GS.over, winner:GS.winner, me:s.me, opp:s.op }; },
  moves:function(pl){ return legalMoves(typeof pl==='number'?pl:0); },
  play:function(sq){ var mv=legalMoves(0).filter(function(m){ return m.to===sq; })[0]; return mv?humanPlay(mv):false; },
  autoPlay:function(){ if(!GS||GS.turn!==0) return 'noturn'; var mv=bestMove(0,2); if(!mv) return 'none'; humanPlay(mv); return 'ok'; },
  tap:onTapBoard,
  hudText:function(){ return HUD?HUD.innerText.replace(/\n+/g,' | '):'no'; },
  dbg:function(){ try{ return B.pieces.children.map(function(g){
      var o={p:[+g.position.x.toFixed(2),+g.position.y.toFixed(2),+g.position.z.toFixed(2)], s:[g.scale.x,g.scale.y,g.scale.z], m:[]};
      g.children.forEach(function(c){ if(!c.geometry){o.m.push('nogeo');return;} c.geometry.computeBoundingBox(); var b=c.geometry.boundingBox;
        o.m.push([c.type, +b.min.x.toFixed(2),+b.max.x.toFixed(2),+b.min.y.toFixed(2),+b.max.y.toFixed(2), c.material&&c.material.color?c.material.color.getHexString():'-']); });
      return o; }); }catch(e){ return 'e'+e.message } },
  info:function(){ return { ready:B.ready, pieces:B.pieces?B.pieces.children.length:0, glb:RV.ready, err:RV.err }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'reversi3d', name:'ريفيرسي 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="12" cy="12" r="7"/><path d="M12 5v14"/></svg>',
      tagline:'لوح 8×8 · 64 قرص',
      mount: mount
    });
  }
}catch(e){}
})();
