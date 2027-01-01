/* إكس أو 3D: طربيزة جوخ أخضر بحرف خشب وخيط دهبي، شبكة ٣×٣ خشب، وقطع X و O مجسمة. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null };
var SQ=1.94, BOARD=SQ*3;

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
  MAT.rail=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(true),3,2), color:0x9A7A58, roughness:0.45, metalness:0.1, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.9 });
  if(MAT.rail){ MAT.rail.roughness=0.62; MAT.rail.clearcoat=0.08; MAT.rail.clearcoatRoughness=0.6; MAT.rail.envMapIntensity=0.35; }
  MAT.tileLight=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#E3CB9E',false),1,1), bumpMap:tex(tileCanvas('#E3CB9E',false),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.tileDark=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#4E2C1A',true),1,1), bumpMap:tex(tileCanvas('#4E2C1A',true),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0xDDE9DC, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.white=new THREE.MeshPhysicalMaterial({ map:tex(marbleCanvas('#EFE6D2',false),1,1), color:0xFFFFFF, roughness:0.35, clearcoat:0.5, clearcoatRoughness:0.25, envMapIntensity:0.8 });
  MAT.black=new THREE.MeshPhysicalMaterial({ map:tex(marbleCanvas('#2A2622',true),1,1), color:0xFFFFFF, roughness:0.34, clearcoat:0.55, clearcoatRoughness:0.22, envMapIntensity:0.9 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
}
function buildGeo(){
  GEO.tile=new THREE.BoxGeometry(SQ*0.985,0.14,SQ*0.985);
  GEO.barX=new THREE.BoxGeometry(1.55,0.16,0.30);
  GEO.ring=new THREE.TorusGeometry(0.62,0.155,16,40);
}

/* ---------- طقم إكس أو حقيقي من GLB (CC0: Grab3D tic-tac-toe) ---------- */
var XG={ready:false, loading:false, json:null, bin:null, geo:{}, mat:{}, err:null, board:null};
function accArrC(ai){
  var a=XG.json.accessors[ai], bv=XG.json.bufferViews[a.bufferView];
  var start=(bv.byteOffset||0)+(a.byteOffset||0);
  var per={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  var Arr={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  var esz=Arr.BYTES_PER_ELEMENT, stride=bv.byteStride||0;
  if(!stride || stride===per*esz) return new Arr(XG.bin, start, a.count*per);
  var out=new Arr(a.count*per), dv=new DataView(XG.bin);
  for(var i=0;i<a.count;i++) for(var j=0;j<per;j++){ var o=start+i*stride+j*esz;
    out[i*per+j]= Arr===Float32Array?dv.getFloat32(o,true): Arr===Uint32Array?dv.getUint32(o,true): Arr===Uint16Array?dv.getUint16(o,true): dv.getUint8(o); }
  return out;
}
function geoFromMesh(mi){
  var prim=XG.json.meshes[mi].primitives[0];
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(accArrC(prim.attributes.POSITION),3));
  if(prim.attributes.NORMAL!=null) g.setAttribute('normal', new THREE.BufferAttribute(accArrC(prim.attributes.NORMAL),3));
  if(prim.attributes.TEXCOORD_0!=null) g.setAttribute('uv', new THREE.BufferAttribute(accArrC(prim.attributes.TEXCOORD_0),2));
  if(prim.indices!=null) g.setIndex(new THREE.BufferAttribute(accArrC(prim.indices),1));
  if(prim.attributes.NORMAL==null) g.computeVertexNormals();
  g.computeBoundingBox();
  return { g:g, mat:prim.material };
}
function glbTex(ti, srgb){
  try{
    var t=XG.json.textures[ti]; if(!t||t.source==null) return null;
    var img=XG.json.images[t.source]; if(!img||img.bufferView==null) return null;
    var bv=XG.json.bufferViews[img.bufferView];
    var bytes=new Uint8Array(XG.bin, bv.byteOffset||0, bv.byteLength);
    var url=URL.createObjectURL(new Blob([bytes], {type: img.mimeType||'image/png'}));
    var tex=new THREE.TextureLoader().load(url, function(){ try{ render(); }catch(e){} });
    tex.flipY=false; if(srgb) tex.colorSpace=THREE.SRGBColorSpace;
    return tex;
  }catch(e){ return null; }
}
function glbMat(mi){
  var md=(XG.json.materials&&XG.json.materials[mi])||{};
  var pbr=md.pbrMetallicRoughness||{};
  var col=pbr.baseColorFactor||[1,1,1,1];
  var o={ color:new THREE.Color(col[0],col[1],col[2]), metalness:pbr.metallicFactor==null?0.1:pbr.metallicFactor,
          roughness:pbr.roughnessFactor==null?0.6:pbr.roughnessFactor, envMapIntensity:0.8 };
  if(pbr.baseColorTexture) o.map=glbTex(pbr.baseColorTexture.index, true);
  if(md.normalTexture) o.normalMap=glbTex(md.normalTexture.index, false);
  return new THREE.MeshStandardMaterial(o);
}
function loadXO(cb){
  if(XG.ready||XG.loading){ if(cb)cb(); return; }
  XG.loading=true;
  fetch('assets/models/tic_tac_toe.glb').then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); }).then(function(buf){
    var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
    while(off<len){
      var clen=dv.getUint32(off,true), ct=dv.getUint32(off+4,true); off+=8;
      if(ct===0x4E4F534A) json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off,clen)));
      else if(ct===0x004E4942) bin=buf.slice(off,off+clen);
      off+=clen;
    }
    XG.json=json; XG.bin=bin;
    var byName={};
    for(var i=0;i<json.nodes.length;i++){ var n=json.nodes[i]; if(n.mesh!=null) byName[String(n.name||json.meshes[n.mesh].name||'')]=n.mesh; }
    var bd=null, rg=null, st=null;
    Object.keys(byName).forEach(function(nm){
      if(nm==='tic-tac-toe_body') bd=byName[nm];
      else if(/piece_ring_0$/.test(nm)) rg=byName[nm];
      else if(/piece_star_0$/.test(nm)) st=byName[nm];
    });
    if(bd==null||rg==null||st==null) throw new Error('nodes missing');
    var B0=geoFromMesh(bd), R0=geoFromMesh(rg), S0=geoFromMesh(st);
    /* اللوح: يغطي 3×3 بالظبط، سمكه 0.14 وقمته على 0.13 */
    var bb=B0.g.boundingBox;
    /* مركز الشبكة = مركز خطوط الشبكة البارزة، مش مركز الصندوق */
    var pos=B0.g.getAttribute('position');
    var thr=bb.min.y+(bb.max.y-bb.min.y)*0.88;
    var gx0=1e9,gx1=-1e9,gz0=1e9,gz1=-1e9;
    for(var vi=0; vi<pos.count; vi++){
      if(pos.getY(vi)>=thr){ var vx=pos.getX(vi), vz=pos.getZ(vi);
        if(vx<gx0)gx0=vx; if(vx>gx1)gx1=vx; if(vz<gz0)gz0=vz; if(vz>gz1)gz1=vz; }
    }
    var pitch=(gx1-gx0)/3.08;
    if(!(pitch>0)){ gx0=bb.min.x; gx1=bb.max.x; pitch=(gx1-gx0)/3.6; }
    var kb=SQ/pitch;
    var ys=0.16/((bb.max.y-bb.min.y)||0.025);
    B0.g.scale(kb,ys,kb);
    B0.g.translate(-(gx0+gx1)/2*kb, -bb.min.y*ys, -(gz0+gz1)/2*kb);
    B0.g.computeBoundingBox();
    XG.geo.board=B0.g; XG.mat.board=glbMat(B0.mat);
    /* القطع: قطرها 0.60 من المربع، قاعدةها على 0.13 */
    function piece(o, targetDia){
      var b=o.g.boundingBox;
      var cx0=(b.max.x+b.min.x)/2, cz0=(b.max.z+b.min.z)/2, minY=b.min.y;
      var d=Math.max(b.max.x-b.min.x, b.max.z-b.min.z);
      var k=targetDia/d;
      o.g.scale(k,k,k);                        /* scale() بيعيد حساب boundingBox — لازم الأرقام تتاخد قبله */
      o.g.translate(-cx0*k, -minY*k, -cz0*k);
      o.g.computeBoundingBox();
      return o;
    }
    piece(R0, SQ*0.62); piece(S0, SQ*0.58);
    XG.geo.o=R0.g; XG.mat.o=glbMat(R0.mat);
    XG.geo.x=S0.g; XG.mat.x=glbMat(S0.mat);
    /* ألوان قوية مشبعة (Main ١:٤٦م): أحمر غامق للاعب، أزرق ملكي للخصم */
    XG.mat.x.map=null; XG.mat.x.color.setHex(0xC1121F); XG.mat.x.roughness=0.34; XG.mat.x.metalness=0.0; XG.mat.x.needsUpdate=true;
    XG.mat.o.map=null; XG.mat.o.color.setHex(0x14309E); XG.mat.o.roughness=0.34; XG.mat.o.metalness=0.0; XG.mat.o.needsUpdate=true;
    XG.ready=true;
    if(cb)cb();
  }).catch(function(e){ XG.err=String(e&&e.message||e); if(cb)cb(); });
}
function applyXO(){
  if(!XG.ready||!B.scene) return;
  if(B.tiles){ B.tiles.forEach(function(t){ t.visible=false; }); }
  var m=new THREE.Mesh(XG.geo.board, XG.mat.board);
  m.position.y=-0.03; m.receiveShadow=true; m.castShadow=true;
  B.scene.add(m); XG.board=m;
  layout(); render();
}

function makeMark(kind, first){
  var g=new THREE.Group();
  if(XG.ready && XG.geo[kind]){
    var mm=new THREE.Mesh(XG.geo[kind], kind==='x'?XG.mat.x:XG.mat.o);
    mm.castShadow=true; mm.receiveShadow=true; g.add(mm);
    return g;
  }
  var mat = first?MAT.white:MAT.black;
  if(kind==='x'){
    var a=new THREE.Mesh(GEO.barX, mat); a.rotation.y=Math.PI/4; a.position.y=0.20;
    var b=new THREE.Mesh(GEO.barX, mat); b.rotation.y=-Math.PI/4; b.position.y=0.20;
    a.castShadow=b.castShadow=true; g.add(a); g.add(b);
  } else {
    var r=new THREE.Mesh(GEO.ring, mat); r.rotation.x=Math.PI/2; r.position.y=0.20; r.castShadow=true; g.add(r);
  }
  return g;
}
function squareX(c){ return (c-1)*SQ; }
function squareZ(r){ return (r-1)*SQ; }
function squareAt(x,z){
  var c=Math.floor((x+BOARD/2)/SQ), r=Math.floor((z+BOARD/2)/SQ);
  if(c<0||c>2||r<0||r>2) return -1;
  return r*8+c;
}

/* اللوح لازم يدخل كله بإطاره: بنسقط زوايا القاعدة الخشبية (9.4) على الكاميرا
   ونبعّدها لحد ما تدخل، ونرفع الهدف شوية عشان اللوح ينزل تحت شريط النتيجة فوق. */
var FIT_TOP=0.84, FIT_BOT=-0.94, FIT_SIDE=0.90;
function fitCam(cam, W, H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect; cam.updateProjectionMatrix();
  var h=4.75, y0=-0.70, y1=0.48;
  var pts=[[-h,y0,-h],[h,y0,-h],[-h,y0,h],[h,y0,h],
           [-h,y1,-h],[h,y1,-h],[-h,y1,h],[h,y1,h]].map(function(p){
    return new THREE.Vector3(p[0],p[1],p[2]);
  });
  var el=Math.atan2(11.0,5.1), midY=(FIT_TOP+FIT_BOT)/2;
  function place(dd,tyy){
    cam.position.set(0, dd*Math.sin(el), dd*Math.cos(el));
    cam.lookAt(0,tyy,0.0);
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
  var d=6;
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
  scene.background=new THREE.Color(0x2E6B4B);
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 120);
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(40,40,1,1), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.085; felt.receiveShadow=true; scene.add(felt);

  var OPEN=7.3, RW=0.8, OUT=OPEN+2*RW, half=OPEN/2;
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
  var base=new THREE.Mesh(new THREE.BoxGeometry(9.4,0.64,9.4), MAT.wood);
  base.position.y=-0.34; base.castShadow=true; base.receiveShadow=true; scene.add(base);

  B.tiles=[];
  for(var r=0;r<3;r++) for(var c=0;c<3;c++){
    var dark=(r+c)%2===1;
    var t2=new THREE.Mesh(GEO.tile, dark?MAT.tileDark:MAT.tileLight);
    t2.position.set(squareX(c),0.06,squareZ(r)); t2.receiveShadow=true; scene.add(t2); B.tiles.push(t2);
  }
  scene.add(new THREE.HemisphereLight(0xFFF6E4, 0x2E5A42, 1.15));
  scene.add(new THREE.AmbientLight(0xE8FFF0, 0.46));
  var key=new THREE.SpotLight(0xFFE7C4, 160, 42, Math.PI/4.4, 0.45, 1.2);
  key.position.set(-6.2,8.6,5.6); key.target.position.set(0,0,0.1);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=32;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2, 0.58); fill.position.set(7.5,5,-3); scene.add(fill);
  var top=new THREE.DirectionalLight(0xFFF1DC, 0.46); top.position.set(0.8,14,2.2);
  top.castShadow=true; top.shadow.mapSize.set(2048,2048); top.shadow.radius=6; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-7; top.shadow.camera.right=7; top.shadow.camera.top=7; top.shadow.camera.bottom=-7;
  top.shadow.camera.near=2; top.shadow.camera.far=32;
  scene.add(top);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true; try{window.__XB=B;}catch(e){}
  B.pieces=new THREE.Group(); scene.add(B.pieces);
  B.pickG=new THREE.Group(); scene.add(B.pickG);
  layout(); render();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ window.removeEventListener('resize',onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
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
function layout(){
  if(!B.pieces||!GS) return;
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  for(var i=0;i<9;i++){
    var v=GS.b[i]; if(!v) continue;
    var m=makeMark(v===1?'x':'o', v===1);
    m.position.set(squareX(i%3), XG.ready?0.131:0.20, squareZ((i/3)|0));
    B.pieces.add(m);
  }
  render();
}

/* ---------- HUD ---------- */
var HUD=null;
function hudHtml(){
  return '<div class="xo3-top"><span class="xo3-pill">أنت <b>X</b></span><span class="xo3-pill">الخصم <b>O</b></span></div>'+
    '<div class="xo3-status"></div>'+
    '<div class="xo3-over"><div class="xo3-card"><h2></h2><p></p><button>لعبة جديدة</button></div></div>';
}
var CSS3='<style>'+
'.xo3hud{position:absolute;inset:0;pointer-events:none;z-index:6}'+
'.xo3-top{position:absolute;top:10px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:14px;font-family:inherit}'+
'.xo3-pill{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.xo3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.xo3-status{position:absolute;left:50%;transform:translateX(-50%);bottom:74px;min-height:40px;display:flex;align-items:center;justify-content:center;padding:8px 22px;border-radius:14px;background:rgba(6,14,10,.74);border:1px solid rgba(243,197,106,.28);color:#EAF6EE;font-size:17px;font-weight:800;white-space:nowrap;max-width:86%;box-shadow:0 8px 20px rgba(0,0,0,.45)}'+
'.xo3-over{position:absolute;inset:0;display:none;pointer-events:auto;align-items:center;justify-content:center;background:rgba(4,10,7,.78);z-index:8}'+
'.xo3-over.on{display:flex}'+
'.xo3-card{background:#0E1A14;border:1px solid rgba(243,197,106,.5);border-radius:18px;padding:22px 28px;text-align:center;color:#EAF2EC;font-family:inherit}'+
'.xo3-card h2{margin:0 0 6px;color:#F3C56A;font-size:24px}'+
'.xo3-card p{margin:0 0 14px;font-size:14px;color:#BFD0C6}'+
'.xo3-card button{border:0;border-radius:12px;padding:10px 22px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A}'+
'</style>';
function paintHud(){
  if(!HUD||!GS) return;
  var q=function(c){ return HUD.querySelector(c); };
  q('.xo3-status').textContent = GS.over
    ? (GS.winner===0?'كسبت!':(GS.winner<0?'تعادل':'الخصم كسب — العب تاني'))
    : (GS.turn===0 ? 'دورك — المس خانة' : 'دور الخصم…');
  var ov=q('.xo3-over');
  if(GS.over){ ov.classList.add('on');
    ov.querySelector('h2').textContent=GS.winner===0?'كسبت':(GS.winner<0?'تعادل':'خسرت');
    ov.querySelector('p').textContent=GS.winner===0?'ثلاثة على التوالي':(GS.winner<0?'الخصم عمل ثلاثة':'الشبكة اتملت');
  } else ov.classList.remove('on');
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E6B4B';
  host.appendChild(wrap);
  var api=build(wrap);
  wrap.addEventListener('pointerup', function(e){ try{ onTapBoard(e); }catch(err){} });
  loadXO(function(){ try{ applyXO(); }catch(e){} });
  var hud=document.createElement('div'); hud.className='xo3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS3; wrap.appendChild(st);
  hud.querySelector('.xo3-card button').addEventListener('click', function(){ start(); });
  var menu=document.createElement('div');
  menu.className='xo3-menu';
  menu.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(5,10,8,.82);z-index:5;font-family:inherit;color:#F3C56A;text-align:center;padding:24px';
  menu.innerHTML='<h2 style="font-size:28px;margin:0">إكس أو</h2><p style="margin:0;color:#cfd8d2;font-size:15px">شبكة 3×3 · قطع مجسمة</p>'+
    '<button style="margin-top:8px;padding:12px 28px;border-radius:14px;border:0;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A;font-weight:800;font-size:17px">ابدأ</button>';
  wrap.appendChild(menu);
  menu.querySelector('button').addEventListener('click', function(){ menu.remove(); start(); });
  return { destroy:function(){ api.destroy(); } };
}
function start(){ newGame(); layout(); paintHud(); if(GS.turn===1) setTimeout(aiTurn,500); }

/* ================= محرّك إكس أو ================= */
var GS=null;
var LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function newGame(){ GS={ b:[0,0,0,0,0,0,0,0,0], turn:0, over:false, winner:-1 }; return GS; }
function winnerOf(b){
  for(var i=0;i<8;i++){ var l=LINES[i]; if(b[l[0]] && b[l[0]]===b[l[1]] && b[l[1]]===b[l[2]]) return b[l[0]]; }
  return 0;
}
function full(b){ for(var i=0;i<9;i++) if(!b[i]) return false; return true; }
function legalMoves(pl){
  var out=[];
  for(var i=0;i<9;i++) if(!GS.b[i]) out.push({ to:i });
  return out;
}
function applyMove(mv, pl){ GS.b[mv.to]=pl===0?1:2; return GS; }
function minimax(b, pl, depth){
  var w=winnerOf(b);
  if(w) return { score: w===2 ? (10-depth) : (depth-10) };
  if(full(b)) return { score:0 };
  var best=null;
  for(var i=0;i<9;i++){
    if(b[i]) continue;
    var nb=b.slice(); nb[i]=pl===0?1:2;
    var r=minimax(nb, 1-pl, depth+1);
    if(!best || (pl===0 ? r.score<best.score : r.score>best.score)){ best={ score:r.score, move:i }; }
  }
  return best||{score:0};
}
function humanPlay(mv){
  if(!GS||GS.over||GS.turn!==0) return false;
  applyMove(mv,0); layout();
  var w=winnerOf(GS.b);
  if(w){ GS.over=true; GS.winner=0; paintHud(); return true; }
  if(full(GS.b)){ GS.over=true; GS.winner=-1; paintHud(); return true; }
  GS.turn=1; paintHud(); setTimeout(aiTurn, 460);
  return true;
}
function aiTurn(){
  if(!GS||GS.over||GS.turn!==1) return;
  var r=minimax(GS.b, 1, 0);
  var sq = (typeof r.move==='number') ? r.move : -1;
  if(sq<0){ GS.over=true; GS.winner=-1; paintHud(); return; }
  applyMove({to:sq},1); layout();
  var w=winnerOf(GS.b);
  if(w){ GS.over=true; GS.winner=1; paintHud(); return; }
  if(full(GS.b)){ GS.over=true; GS.winner=-1; paintHud(); return; }
  GS.turn=0; paintHud();
}
function selfTest(n){
  var res={ games:0, xWins:0, oWins:0, draws:0, bad:0 };
  for(var g=0; g<(n||10); g++){
    newGame();
    var guard=0;
    while(!GS.over && guard++<12){
      var pl=GS.turn;
      if(pl===0){
        var ms=legalMoves(0);
        applyMove(ms[(Math.random()*ms.length)|0], 0);
      } else {
        var r=minimax(GS.b,1,0);
        if(typeof r.move!=='number'){ GS.over=true; break; }
        applyMove({to:r.move},1);
      }
      var w=winnerOf(GS.b);
      if(w){ GS.over=true; GS.winner=w===1?0:1; break; }
      if(full(GS.b)){ GS.over=true; GS.winner=-1; break; }
      GS.turn=1-pl;
    }
    if(!GS.over) res.bad++;
    if(GS.winner===0) res.xWins++; else if(GS.winner===1) res.oWins++; else res.draws++;
    res.games++;
  }
  return res;
}

/* ---------- لمس ---------- */
function markSquare(i,color){
  if(!B.pickG||i<0) return;
  var ring=new THREE.Mesh(new THREE.RingGeometry(0.85,1.0,36),
    new THREE.MeshBasicMaterial({ color:color, transparent:true, opacity:0.85, side:THREE.DoubleSide, depthWrite:false }));
  ring.rotation.x=-Math.PI/2;
  ring.position.set(squareX(i%3), 0.15, squareZ((i/3)|0));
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
  if(GS.b[i]) return;
  humanPlay({to:i});
}

window.XO3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  build:build, mount:mount, start:start, selfTest:selfTest,
  gameState:function(){ return GS?{ turn:GS.turn, over:GS.over, winner:GS.winner, b:GS.b.slice() }:null; },
  moves:function(){ return legalMoves(0); },
  play:function(sq){ if(GS&&GS.b[sq]) return false; return humanPlay({to:sq}); },
  autoPlay:function(){ if(!GS||GS.turn!==0) return 'noturn'; var ms=legalMoves(0); if(!ms.length) return 'none'; humanPlay(ms[0]); return 'ok'; },
  tap:onTapBoard,
  hudText:function(){ return HUD?HUD.innerText.replace(/\n+/g,' | '):'no'; },
  dbg:function(){ try{
      function proj(x,y,z){ var v=new THREE.Vector3(x,y,z).project(B.cam); return [Math.round((v.x+1)/2*1640), Math.round((1-v.y)/2*720)]; }
      var o={pieces:[], lines:[], board:null};
      B.pieces.children.forEach(function(g){ o.pieces.push([+g.position.x.toFixed(2), +g.position.z.toFixed(2), proj(g.position.x, 0.13, g.position.z)]); });
      if(XG.board){ var bb=XG.geo.board.boundingBox;
        o.board=[proj(bb.min.x,0.13,bb.min.z), proj(bb.max.x,0.13,bb.max.z), +(bb.max.x-bb.min.x).toFixed(2)]; }
      [-SQ/2, SQ/2].forEach(function(f){ o.lines.push([+f.toFixed(2), proj(f,0.13,0)]); o.lines.push(['z',+f.toFixed(2), proj(0,0.13,f)]); });
      return o; }catch(e){ return 'e'+e.message } },
  info:function(){ return { ready:B.ready, pieces:B.pieces?B.pieces.children.length:0, glb:XG.ready, err:XG.err }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'xo3d', name:'إكس أو 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M5 5l6 6M11 5l-6 6"/><circle cx="17" cy="17" r="4"/></svg>',
      tagline:'شبكة 3×3 · قطع مجسمة',
      mount: mount
    });
  }
}catch(e){}
})();
