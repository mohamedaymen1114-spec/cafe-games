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
/* ---------- خامات حقيقية CC0 (ambientCG) + HDRI (Poly Haven) ---------- */
var TEXB='assets/tex/', HDRIB='assets/hdri/comfy_cafe_1k.hdr';
var RT={};
function loadTex(url, srgb, rx, ry, rot){
  try{
    var t=new THREE.TextureLoader().load(url);
    t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(rx||1, ry||1);
    if(rot) t.rotation=rot;
    if(srgb) t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=8;
    return t;
  }catch(e){ return null; }
}
function loadRealTextures(){
  if(RT.done) return;
  RT.done=true;
  RT.feltColor=loadTex(TEXB+'felt_color.jpg', true, 9, 5.6);
  RT.feltNormal=loadTex(TEXB+'felt_normal.jpg', false, 9, 5.6);
  RT.feltRough=loadTex(TEXB+'felt_rough.jpg', false, 9, 5.6);
  RT.woodColor=loadTex(TEXB+'wood_color.jpg', true, 2.6, 2.6);
  RT.woodNormal=loadTex(TEXB+'wood_normal.jpg', false, 2.6, 2.6);
  RT.woodRough=loadTex(TEXB+'wood_rough.jpg', false, 2.6, 2.6);
  RT.ivoryColor=loadTex(TEXB+'ivory_color.jpg', true, 2.4, 2.4);
  RT.ivoryNormal=loadTex(TEXB+'ivory_normal.jpg', false, 2.4, 2.4);
  RT.ivoryRough=loadTex(TEXB+'ivory_rough.jpg', false, 2.4, 2.4);
}
/* قارئ HDR/RGBE صغير — مفيش RGBELoader في الريبو */
function parseHDR(buf){
  var bytes=new Uint8Array(buf), pos=0;
  function line(){ var s=''; while(pos<bytes.length){ var c=bytes[pos++]; if(c===10) break; s+=String.fromCharCode(c); } return s; }
  if(line().indexOf('#?')!==0) throw new Error('not hdr');
  while(true){ var l=line(); if(!l.length) break; }
  var res=line(), m=res.match(/-Y\s+(\d+)\s+\+X\s+(\d+)/);
  if(!m) throw new Error('bad res');
  var h=+m[1], w=+m[2], out=new Float32Array(w*h*4), scan=new Uint8Array(w*4);
  for(var y=0;y<h;y++){
    if(pos+4>bytes.length) break;
    if(bytes[pos]===2&&bytes[pos+1]===2&&(((bytes[pos+2]<<8)|bytes[pos+3])===w)){
      pos+=4;
      for(var c=0;c<4;c++){
        var x=0;
        while(x<w){
          var cnt=bytes[pos++];
          if(cnt>128){ cnt-=128; var v=bytes[pos++]; for(var i=0;i<cnt;i++) scan[(x++)*4+c]=v; }
          else { for(var j=0;j<cnt;j++) scan[(x++)*4+c]=bytes[pos++]; }
        }
      }
    } else {
      for(var x2=0;x2<w;x2++){ scan[x2*4]=bytes[pos++]; scan[x2*4+1]=bytes[pos++]; scan[x2*4+2]=bytes[pos++]; scan[x2*4+3]=bytes[pos++]; }
    }
    for(var x3=0;x3<w;x3++){
      var e=scan[x3*4+3], f=e?Math.pow(2,e-136):0, o=(y*w+x3)*4;
      out[o]=scan[x3*4]*f; out[o+1]=scan[x3*4+1]*f; out[o+2]=scan[x3*4+2]*f; out[o+3]=1;
    }
  }
  return {w:w,h:h,data:out};
}
function loadHDRI(ren, scene){
  fetch(HDRIB).then(function(r){ return r.arrayBuffer(); }).then(function(buf){
    var img=parseHDR(buf);
    var t=new THREE.DataTexture(img.data, img.w, img.h, THREE.RGBAFormat, THREE.FloatType);
    t.mapping=THREE.EquirectangularReflectionMapping;
    t.needsUpdate=true;
    var pm=new THREE.PMREMGenerator(ren);
    var env=pm.fromEquirectangular(t).texture;
    scene.environment=env;
    D.envReal=env;
    t.dispose(); pm.dispose();
    if(D.ready) renderAll();
  }).catch(function(e){ /* fallback: الاستوديو المتولّد */ });
}

function pipAOTex(){
  if(MAT._ao) return MAT._ao;
  var N=64, c=cv(N,N), g=c.getContext('2d');
  var rg=g.createRadialGradient(N/2,N/2,N*0.10,N/2,N/2,N*0.5);
  rg.addColorStop(0,'rgba(0,0,0,0.85)');
  rg.addColorStop(0.55,'rgba(0,0,0,0.42)');
  rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg; g.fillRect(0,0,N,N);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;
  MAT._ao=t; return t;
}

function ringTex(){
  if(MAT._ring) return MAT._ring;
  var N=128, c=cv(N,N), g=c.getContext('2d');
  g.clearRect(0,0,N,N);
  var rg=g.createRadialGradient(N/2,N/2,N*0.18,N/2,N/2,N*0.48);
  rg.addColorStop(0,'rgba(255,214,130,0.18)');
  rg.addColorStop(0.72,'rgba(255,214,130,0.10)');
  rg.addColorStop(1,'rgba(255,214,130,0)');
  g.fillStyle=rg; g.beginPath(); g.arc(N/2,N/2,N*0.48,0,Math.PI*2); g.fill();
  g.strokeStyle='rgba(255,226,164,0.98)'; g.lineWidth=7;
  g.beginPath(); g.arc(N/2,N/2,N*0.38,0,Math.PI*2); g.stroke();
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  MAT._ring=t; return t;
}
function pipFaceTex(){
  var c=cv(256,256), g=c.getContext('2d');
  g.clearRect(0,0,256,256);
  var cx=128, cy=128, r=124;
  var rg=g.createRadialGradient(cx,cy,0,cx,cy,r);
  rg.addColorStop(0,'#050505'); rg.addColorStop(0.86,'#0A0A0A'); rg.addColorStop(0.97,'#141414'); rg.addColorStop(1,'rgba(0,0,0,0)');
  g.fillStyle=rg; g.beginPath(); g.arc(cx,cy,r,0,Math.PI*2); g.fill();
  g.strokeStyle='rgba(255,255,255,0.95)'; g.lineWidth=6; g.lineCap='round';
  g.shadowColor='rgba(255,255,255,0.9)'; g.shadowBlur=6;
  g.beginPath(); g.arc(cx,cy,r*0.82, Math.PI*1.04, Math.PI*1.60); g.stroke();
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t;
}
function arcTex(){
  var c=cv(128,128), g=c.getContext('2d');
  g.clearRect(0,0,128,128);
  g.strokeStyle='rgba(255,255,255,0.95)'; g.lineWidth=7; g.lineCap='round';
  g.shadowColor='rgba(255,255,255,0.85)'; g.shadowBlur=7;
  g.beginPath(); g.arc(64,64,50, Math.PI*1.02, Math.PI*1.62); g.stroke();
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t;
}
function buildMats(){
  loadRealTextures();
  var ivory=RT.ivoryColor||tex(noiseTex(256,'#E9D9B8',0.13,1.7), 2,1);
  MAT.ivory=new THREE.MeshPhysicalMaterial({ map:ivory, color:0xF1E7D3, roughness:0.52, metalness:0.0,
    clearcoat:0.28, clearcoatRoughness:0.38, sheen:0.0, envMapIntensity:0.85 });
  try{ new THREE.TextureLoader().load('img/face-blank.png?v=1165', function(t){ t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; MAT.ivory.map=t; MAT.ivory.needsUpdate=true; if(typeof TILE_MATS!=='undefined'&&TILE_MATS){ TILE_MATS.forEach(function(m){ m.map=t; m.needsUpdate=true; }); } }); }catch(e){}
  MAT.ivorySide=new THREE.MeshPhysicalMaterial({ color:0xF3EAD8, roughness:0.42, metalness:0.0, clearcoat:0.3, clearcoatRoughness:0.35, envMapIntensity:0.8 });
  MAT.ivoryDark=new THREE.MeshStandardMaterial({ color:0x050506, roughness:0.9, metalness:0.0, envMapIntensity:0.15 });
  MAT.wood=new THREE.MeshStandardMaterial({ map:RT.woodColor||tex(woodCanvas(),1,1), normalMap:RT.woodNormal||null, roughnessMap:RT.woodRough||null,
    normalScale:new THREE.Vector2(0.7,0.7), color:0xCE8340, roughness:0.40, metalness:0.05, envMapIntensity:0.75 });
  MAT.pipWall=new THREE.MeshBasicMaterial({ color:0x0A0908, side:THREE.BackSide });
  MAT.pipFloor=new THREE.MeshBasicMaterial({ color:0x0B3326 });
  MAT.pipAO=new THREE.MeshBasicMaterial({ map:pipAOTex(), transparent:true, opacity:0.32, depthWrite:false });
  MAT.pipEdge=new THREE.MeshStandardMaterial({ color:0xFFF6E6, roughness:0.35, metalness:0.0, transparent:true, opacity:0.55 });
  MAT.pipArc=new THREE.MeshBasicMaterial({ map:arcTex(), transparent:true, opacity:0.95, depthWrite:false, blending:THREE.AdditiveBlending });
  MAT.pipFace=new THREE.MeshBasicMaterial({ map:pipFaceTex(), transparent:true, depthWrite:false });
  try{ new THREE.TextureLoader().load('img/pip-photo.png?v=1165', function(t){ t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; MAT.pipFace.map=t; MAT.pipFace.needsUpdate=true; }); }catch(e){}
  MAT.pip=new THREE.MeshStandardMaterial({ color:0x080605, roughness:0.55, metalness:0.08 });
  MAT.pipHole=new THREE.MeshStandardMaterial({ color:0x050403, roughness:0.95, metalness:0.0 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:RT.feltColor||tex(feltCanvas(),6,4), normalMap:RT.feltNormal||tex(feltNormal(),6,4),
    roughnessMap:RT.feltRough||null, normalScale:new THREE.Vector2(1.5,1.5), color:0x24583B, roughness:0.95, metalness:0.0,
    sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.rail=new THREE.MeshStandardMaterial({ map:RT.woodColor?loadTex(TEXB+'wood_color.jpg', true, 3, 2):tex(woodCanvas(),3,2),
    normalMap:RT.woodNormal?loadTex(TEXB+'wood_normal.jpg', false, 3, 2):null, normalScale:new THREE.Vector2(0.8,0.8),
    color:0x9A7A58, roughness:0.45, metalness:0.12, envMapIntensity:0.9 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.22, metalness:0.97, envMapIntensity:1.2 });
  MAT.shadowOnly=new THREE.ShadowMaterial({ opacity:0.34 });
}
var GEO={}, BODY_CACHE={};
var BODY_TOP=(TH-0.084)/2+0.042;
function pipXY(v, cx){
  var out=[]; (LAYOUT[v]||[]).forEach(function(p){ out.push([cx+p[0]*0.142, p[1]*0.130]); }); return out;
}
function bodyGeo(a,b){
  var key=a*7+b;
  if(BODY_CACHE[key]) return BODY_CACHE[key];
  var sh=roundedShape(TW,TD,0.075);
  pipXY(a,-TW*0.25).concat(pipXY(b,TW*0.25)).forEach(function(p){
    var h=new THREE.Path(); h.absarc(p[0], -p[1], PR, 0, Math.PI*2, true); sh.holes.push(h);
  });
  var g=new THREE.ExtrudeGeometry(sh, { depth:TH-0.084, bevelEnabled:true, bevelThickness:0.042, bevelSize:0.058, bevelSegments:12, curveSegments:18 });
  g.translate(0,0,-(TH-0.084)/2);
  /* UVs: الوش بياخد الصورة كاملة مرة واحدة (٢:١) بدل تكرار الإحداثيات الخام */
  var pos=g.attributes.position, uv=g.attributes.uv;
  for(var i=0;i<pos.count;i++){
    uv.setXY(i, pos.getX(i)/TW+0.5, pos.getY(i)/TD+0.5);
  }
  uv.needsUpdate=true;
  BODY_CACHE[key]=g; return g;
}
function buildGeo(){
  bodyGeo(0,0);
  GEO.back=new THREE.ExtrudeGeometry(roundedShape(TW-0.06,TD-0.06,0.05), { depth:0.012, bevelEnabled:false, curveSegments:8 });
  GEO.back.translate(0,0,-0.006);
  GEO.pip=new THREE.CylinderGeometry(PR,PR*0.92,0.055,22);
  GEO.pipWall=new THREE.CylinderGeometry(PR*1.02,PR*0.98,0.10,22,1,true);
  GEO.pipFloor=new THREE.CircleGeometry(PR*1.0,22);
  GEO.pipAO=new THREE.PlaneGeometry(PR*2.08,PR*2.08);
  GEO.pipEdge=new THREE.TorusGeometry(PR*0.99,0.004,6,24);
  GEO.pipArc=new THREE.PlaneGeometry(PR*2.3,PR*2.3);
  GEO.pipFace=new THREE.PlaneGeometry(PR*2.12,PR*2.12);
  GEO.groove=new THREE.BoxGeometry(0.013,0.020,TD-0.155);
}
var LAYOUT={
  0:[], 1:[[0,0]], 2:[[0,-1],[0,1]], 3:[[0,-1],[0,0],[0,1]],
  4:[[-1,-1],[1,-1],[-1,1],[1,1]], 5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
  6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]
};
var TILE_MATS=null;
function tileMats(){
  if(TILE_MATS) return TILE_MATS;
  TILE_MATS=[];
  for(var i=0;i<6;i++){
    var m=MAT.ivory.clone();
    var k=1+(i-2.5)*0.012;
    m.color=new THREE.Color(0xF4EBDC).multiplyScalar(k);
    m.roughness=0.50+((i%3)*0.02);
    TILE_MATS.push(m);
  }
  return TILE_MATS;
}

/* ---------- موديل البلاطة CC0 (٢٨ بلاطة، body + pips لكل قيمة) ---------- */
var GLB={ready:false, ok:false, json:null, bin:null, err:null}, TGEO={}, TG={};
function accArr(ai){
  var a=GLB.json.accessors[ai], bv=GLB.json.bufferViews[a.bufferView];
  var start=(bv.byteOffset||0)+(a.byteOffset||0);
  var per={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  var Arr={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  var esz=Arr.BYTES_PER_ELEMENT, stride=bv.byteStride||0;
  if(!stride || stride===per*esz) return new Arr(GLB.bin, start, a.count*per);
  var out=new Arr(a.count*per), dv=new DataView(GLB.bin);
  for(var i=0;i<a.count;i++){ for(var j=0;j<per;j++){
    var o=start+i*stride+j*esz;
    out[i*per+j]= Arr===Float32Array?dv.getFloat32(o,true): Arr===Uint32Array?dv.getUint32(o,true): Arr===Uint16Array?dv.getUint16(o,true): dv.getUint8(o);
  } }
  return out;
}
function glbMesh(name){
  if(TGEO[name]!==undefined) return TGEO[name];
  var json=GLB.json, node=null, i;
  for(i=0;i<json.nodes.length;i++){ if(json.nodes[i].name===name){ node=json.nodes[i]; break; } }
  if(!node || node.mesh==null){ TGEO[name]=null; return null; }
  var prim=json.meshes[node.mesh].primitives[0];
  if(!prim || !prim.attributes || prim.attributes.POSITION==null || !json.accessors[prim.attributes.POSITION].count){ TGEO[name]=null; return null; }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(accArr(prim.attributes.POSITION),3));
  if(prim.attributes.NORMAL!=null) g.setAttribute('normal', new THREE.BufferAttribute(accArr(prim.attributes.NORMAL),3));
  if(prim.attributes.TEXCOORD_0!=null) g.setAttribute('uv', new THREE.BufferAttribute(accArr(prim.attributes.TEXCOORD_0),2));
  if(prim.indices!=null) g.setIndex(new THREE.BufferAttribute(accArr(prim.indices),1));
  if(prim.attributes.NORMAL==null) g.computeVertexNormals();
  g.computeBoundingSphere();
  TGEO[name]=g; return g;
}
function tileFromGLB(a,b){
  var key=a+'-'+b;
  if(TG[key]) return TG[key];
  var g=new THREE.Group();
  var bg=glbMesh('domino_'+key+'_body'), pg=glbMesh('domino_'+key+'_pips');
  if(bg){ var bm=new THREE.Mesh(bg, GLB.matIvory); bm.castShadow=true; bm.receiveShadow=true; g.add(bm); }
  if(pg){ var pm=new THREE.Mesh(pg, GLB.matPip); pm.receiveShadow=true; g.add(pm); }
  g.scale.set(TW/0.05, TD/0.026, TH/0.01);
  g.rotation.x=Math.PI/2;
  TG[key]=g; return g;
}
function loadTileGLB(url){
  fetch(url).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); }).then(function(buf){
    var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
    while(off<len){
      var clen=dv.getUint32(off,true), ctype=dv.getUint32(off+4,true); off+=8;
      var chunk=buf.slice(off,off+clen); off+=clen;
      if(ctype===0x4E4F534A) json=JSON.parse(new TextDecoder('utf-8').decode(chunk));
      else if(ctype===0x004E4942) bin=chunk;
    }
    if(!json||!bin) throw new Error('glb chunks');
    GLB.json=json; GLB.bin=bin;
    var c0=(json.materials[0].pbrMetallicRoughness.baseColorFactor||[0.894,0.855,0.788,1]);
    var c1=(json.materials[1].pbrMetallicRoughness.baseColorFactor||[0.10,0.10,0.11,1]);
    GLB.matIvory=new THREE.MeshPhysicalMaterial({ color:new THREE.Color(0xDFD0B2), roughness:0.40, metalness:0.0, clearcoat:0.22, clearcoatRoughness:0.45, envMapIntensity:0.55, side:THREE.DoubleSide });
    GLB.matPip=new THREE.MeshStandardMaterial({ color:new THREE.Color(0x111111), roughness:0.55, metalness:0.0, envMapIntensity:0.12, side:THREE.DoubleSide });
    GLB.ok=true; GLB.ready=true;
    if(D.ready) renderAll();
  }).catch(function(e){ GLB.err=String((e&&e.message)||e); });
}
function makeTile(a, b, opts){
  opts=opts||{};
  var g=new THREE.Group();
  if(GLB.ready && GLB.ok){
    var key=a+'-'+b;
    var bg=glbMesh('domino_'+key+'_body'), pg=glbMesh('domino_'+key+'_pips');
    if(bg){
      var bm=new THREE.Mesh(bg, GLB.matIvory);
      bm.rotation.x=-Math.PI/2; bm.scale.set(TW/0.05, TD/0.026, TH/0.01);
      bm.castShadow=true; bm.receiveShadow=true; g.add(bm);
    }
    if(pg){
      var pm=new THREE.Mesh(pg, GLB.matPip);
      pm.rotation.x=-Math.PI/2; pm.scale.set(TW/0.05, TD/0.026, TH/0.01);
      pm.receiveShadow=true; g.add(pm);
    }
    return g;
  }
  var M=tileMats()[(a*7+b)%6];
  var body=new THREE.Mesh(bodyGeo(a,b), [M, MAT.ivorySide]);
  body.rotation.x=-Math.PI/2;
  body.castShadow=true; body.receiveShadow=true;
  g.add(body);
  var back=new THREE.Mesh(GEO.back, MAT.wood);
  back.rotation.x=-Math.PI/2;
  back.position.y=-(TH-0.03)/2-0.004;
  back.receiveShadow=true;
  g.add(back);
  var groove=new THREE.Mesh(GEO.groove, MAT.ivoryDark);
  groove.position.set(0, BODY_TOP-0.006, 0);
  g.add(groove);
  function half(v, cx){
    (LAYOUT[v]||[]).forEach(function(p){
      var px=cx+p[0]*0.142, pz=p[1]*0.130;
      var wall=new THREE.Mesh(GEO.pipWall, MAT.pipWall);
      wall.position.set(px, BODY_TOP-0.048, pz);
      g.add(wall);
      var floor=new THREE.Mesh(GEO.pipFloor, MAT.pipFloor);
      floor.rotation.x=-Math.PI/2; floor.position.set(px, BODY_TOP-0.094, pz);
      g.add(floor);
      var ao=new THREE.Mesh(GEO.pipAO, MAT.pipAO);
      ao.rotation.x=-Math.PI/2; ao.position.set(px, BODY_TOP+0.0010, pz);
      g.add(ao);
      var face=new THREE.Mesh(GEO.pipFace, MAT.pipFace);
      face.rotation.x=-Math.PI/2; face.position.set(px, BODY_TOP+0.0018, pz);
      g.add(face);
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
  if(!MAT.felt){ buildMats(); buildGeo(); loadTileGLB('assets/models/domino-set-28.glb?v=1167'); }
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true;
  ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=0.80;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x14533A);
  scene.environment=makeEnv(ren);
  loadHDRI(ren, scene);
  var cam=new THREE.PerspectiveCamera(33, W/H, 0.1, 80);
  cam.position.set(0, 6.10, 5.40);
  cam.lookAt(0, 0, -0.55);
  /* كادر البورتريه: الزاوية الثابتة ٣٣° كانت بتضيّق المدى الأفقي لثلث على تليفون
     (360/800 = 0.45) فجناب الترابيزة والسلسلة بيتقصّوا. في البورتريه بنوسّع الزاوية
     ونبعّد الكاميرا لحد ما العرض المرئي يبقى ٩ وحدات على الأقل. */
  var CAM_K=5.40/5.40; /* الوضع الأصلي: (0,6.10,5.40) */
  cam.userData.fit=function(w,h){
    var a=(w>0&&h>0)?(w/h):1.8;
    var fov=(a<1.05)?46:33;
    var t=Math.tan(fov*Math.PI/360);
    var d=Math.max(8.52, 9.0/(2*t*a));
    var k=d/8.52;
    cam.fov=fov; cam.aspect=a;
    cam.position.set(0, 6.10*k, 5.40*k);
    cam.lookAt(0,0,-0.55);
    cam.updateProjectionMatrix();
  };
  cam.userData.fit(W,H);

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
  var key=new THREE.SpotLight(0xFFE3BC, 140, 32, Math.PI/4.2, 0.42, 1.25);
  key.position.set(-5.0, 6.6, 3.6); key.target.position.set(0,0,0.2);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4; key.shadow.camera.near=2; key.shadow.camera.far=22;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2, 0.32); fill.position.set(7,4,-2); scene.add(fill);
  var top=new THREE.DirectionalLight(0xFFF1DC, 0.26); top.position.set(1.2, 12, 2.6);
  top.castShadow=true; top.shadow.mapSize.set(2048,2048); top.shadow.radius=6; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-7; top.shadow.camera.right=7; top.shadow.camera.top=6; top.shadow.camera.bottom=-6; top.shadow.camera.near=2; top.shadow.camera.far=22;
  scene.add(top);
  var rim=new THREE.SpotLight(0xA9C8FF, 120, 24, Math.PI/3.0, 0.9, 1.5);
  rim.position.set(-4.5,6.5,-6.5); rim.target.position.set(0,0,0); scene.add(rim); scene.add(rim.target);
  var spec=new THREE.PointLight(0xFFF6E2, 30, 10, 2.0); spec.position.set(-2.5,3.2,3.4); scene.add(spec);
  /* لمعة: مصدر قريب من محور الكاميرا عشان السطح الأفقي يعكس نوره */
  var glint=new THREE.PointLight(0xFFF4E6, 16, 9.0, 2.0); glint.position.set(0.4,5.6,3.4); scene.add(glint);

  D.ren=ren; D.scene=scene; D.cam=cam; D.host=host;
  D.tiles=new THREE.Group(); scene.add(D.tiles);
  D.ready=true;
  window.addEventListener('resize', function(){
    var w=host.clientWidth||900, h=host.clientHeight||480;
    ren.setSize(w,h,false); if(cam.userData.fit) cam.userData.fit(w,h); else { cam.aspect=w/h; cam.updateProjectionMatrix(); } fitRoot(); placeEnds(); render();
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
function render(){ if(D.ready){ camUpdate(); D.ren.render(D.scene, D.cam); } }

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
/* ============================================================
   اللعب: محرك DominoRules + عرض 3D + تحكم باللمس
   ============================================================ */
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }

var GAP=0.015, CSTEP=TW+GAP, ROW_TILES=6, ROWZ=TD+TW+0.04;
var CHAIN_Z=0.00, HAND_Z=1.55, OPP_Z=-2.05;
var MODE_INFO={
  normal:{n:'عادي', s:'لحد 100 نقطة'},
  quick: {n:'جولة سريعة', s:'جولة واحدة بس'},
  fives: {n:'كل الخمسات', s:'مجموع الأطراف ÷ 5 · لحد 51'},
  wild:  {n:'وايلد', s:'جولة واحدة · بلاطات بأي رقم'}
};
var G=null;
var V={ mode:'normal', sel:null, busy:false, timers:[], speed:1, lastEnd:null, hint:'' };
var PAN={x:0, tx:0, drag:false, sx:0, moved:0};
function camUpdate(){ if(!D.cam) return; PAN.x+=(PAN.tx-PAN.x)*0.16; D.cam.position.x=PAN.x; D.cam.lookAt(PAN.x, 0, -0.55); if(D.handG) D.handG.position.x=PAN.x; }

function later(fn, ms){ var t=setTimeout(fn, Math.max(0, ms*V.speed)); V.timers.push(t); return t; }
function clearTimers(){ V.timers.forEach(clearTimeout); V.timers=[]; }

function ensureGroups(){
  if(D.grp) return;
  D.root=new THREE.Group(); D.scene.add(D.root);
  D.chainG=new THREE.Group(); D.root.add(D.chainG);
  D.handG =new THREE.Group(); D.root.add(D.handG);
  D.oppG  =new THREE.Group(); D.root.add(D.oppG);
  D.boneG =new THREE.Group(); D.root.add(D.boneG);
  D.fxG   =new THREE.Group(); D.root.add(D.fxG);
  fitRoot();
  D.grp=true;
  var _r=render;
  render=function(){ tickAnims(); _r(); };
}

/* ---------- تخطيط السلسلة: صفوف متصلة ببلاطة رأسية عند كل لفّة ---------- */
function chainDisplay(chain){
  var l=[], r=[];
  for(var i=0;i<chain.length;i++){ var c=chain[i]; if(c.end==='l') l.unshift(c); else r.push(c); }
  return l.concat(r);
}
function chainLayout(list){
  var n=list.length, out=[];
  if(!n) return out;
  var per=ROW_TILES+1, rows=Math.ceil(n/per), z0=-(rows-1)*ROWZ/2;
  for(var i=0;i<n;i++){
    var row=Math.floor(i/per), idx=i%per, dir=(row%2===0)?1:-1, z=z0+row*ROWZ;
    if(idx<ROW_TILES){
      var x0=-dir*((ROW_TILES-1)/2)*CSTEP;
      out.push({x:x0+dir*idx*CSTEP, z:z, rot:(dir===1?0:Math.PI)});
    } else {
      var lx=dir*((ROW_TILES-1)/2)*CSTEP;
      out.push({x:lx+dir*(TW/2+TD/2), z:z+ROWZ/2, rot:-Math.PI/2});
    }
  }
  var minX=1e9,maxX=-1e9,minZ=1e9,maxZ=-1e9;
  out.forEach(function(p){ minX=Math.min(minX,p.x); maxX=Math.max(maxX,p.x); minZ=Math.min(minZ,p.z); maxZ=Math.max(maxZ,p.z); });
  var cx=(minX+maxX)/2, cz=(minZ+maxZ)/2;
  out.forEach(function(p){ p.x-=cx; p.z-=cz; });
  /* لو السلسلة طويلة: تصغير لتدخل بين إيد الخصم وإيدي */
  var w=maxX-minX, d=maxZ-minZ;
  var k=Math.min(1, 11.6/Math.max(w,0.001), 4.3/Math.max(d,0.001));
  if(k<1) out.forEach(function(p){ p.x*=k; p.z*=k; p.scale=k; });
  /* توسيط رأسي مع سقف سفلي عند 1.4 عشان متلمسش الإيد */
  var zMin=1e9,zMax=-1e9;
  out.forEach(function(p){ zMin=Math.min(zMin,p.z); zMax=Math.max(zMax,p.z); });
  var shift=CHAIN_Z-(zMin+zMax)/2;
  if(zMax+shift>1.15) shift=1.15-zMax;
  if(zMin+shift<-2.95) shift=-2.95-zMin;
  out.forEach(function(p){ p.z+=shift; });
  return out;
}
function faceAt(p, side){
  var c=Math.cos(p.rot), s=Math.sin(p.rot), lx=side*TW/2;
  return { x:p.x+lx*c, z:p.z-lx*s };
}
/* شاشة ضيقة (موبايل بالطول): نصغّر الطاولة كلها عشان تبان كاملة */
function fitRoot(){
  if(!D.root||!D.cam) return;
  /* العرض المرئي الحقيقي من زاوية الكاميرا وبعدها (مش رقم ثابت)، عشان توسيع
     الزاوية في البورتريه مايخليش fitRoot يصغّر السلسلة من غير داعي. */
  var c=D.cam, a=c.aspect||1.8;
  var d=c.position.length();
  var vis=2*d*Math.tan((c.fov||33)*Math.PI/360)*a;
  var k=Math.min(1, vis/10.2);
  D.root.scale.setScalar(k);
}
function clearGroup(g){ while(g.children.length){ var c=g.children.pop(); if(c.geometry && c.userData.tmp) c.geometry.dispose(); } }
function shadowUnder(x,z,rot,w,h){
  var sh=new THREE.Mesh(new THREE.PlaneGeometry(w||TW*1.10, h||TD*1.16),
    new THREE.MeshBasicMaterial({ map:contactTex(), transparent:true, opacity:0.8, depthWrite:false }));
  sh.rotation.x=-Math.PI/2; sh.rotation.z=-(rot||0);
  sh.position.set(x-0.05, 0.008, z-0.07);
  return sh;
}

/* ---------- عرض الحالة ---------- */
function drawChain(st, opts){
  clearGroup(D.chainG);
  var list=chainDisplay(st.chain||[]);
  var pos=chainLayout(list);
  var meshes={};
  list.forEach(function(c,i){
    var p=pos[i]; if(!p) return;
    var m=makeTile(c.left, c.right);
    if(p.scale) m.scale.setScalar(p.scale);
    m.position.set(p.x, TH/2+0.02, p.z);
    m.rotation.y=p.rot;
    m.userData={kind:'chain', id:c.tile.id, end:c.end};
    D.chainG.add(m); D.chainG.add(shadowUnder(p.x,p.z,p.rot));
    meshes[c.tile.id]=m;
  });
  /* أول بلاطة في الجولة: خانة في نص الطاولة */
  if(!list.length){
    D.ends={l:{x:0,z:CHAIN_Z}, r:{x:0,z:CHAIN_Z}};
    if(opts&&opts.ends){
      var hit0=new THREE.Mesh(new THREE.CircleGeometry(1.35,32), new THREE.MeshBasicMaterial({visible:false}));
      hit0.rotation.x=-Math.PI/2; hit0.position.set(0,0.05,CHAIN_Z);
      hit0.userData={kind:'end', end:'r'};
      D.fxG.add(hit0);
      var ring0=new THREE.Mesh(new THREE.TorusGeometry(0.62,0.05,10,40),
        new THREE.MeshStandardMaterial({ color:0x7BFFA8, emissive:0x7BFFA8, emissiveIntensity:1.4, roughness:0.35, metalness:0.4 }));
      ring0.rotation.x=-Math.PI/2; ring0.position.set(0,0.05,CHAIN_Z);
      ring0.userData.pulse=2.2;
      D.fxG.add(ring0);
    }
    return meshes;
  }
  /* الطرفين المفتوحين */
  if(pos.length){
    var xsv=pos.map(function(p){return p.x;});
    var mid=(Math.min.apply(null,xsv)+Math.max.apply(null,xsv))/2;
    PAN.tx=Math.max(-4.6, Math.min(4.6, mid));
    var a=faceAt(pos[0],-1), b=faceAt(pos[pos.length-1],1);
    var need=!!(opts&&opts.ends);
    D.ends={ l:{x:a.x-Math.sign(Math.cos(pos[0].rot)||1)*0.0, z:a.z}, r:{x:b.x, z:b.z} };
    D.ends.l={x:a.x, z:a.z}; D.ends.r={x:b.x, z:b.z};
    marker(a, need && st.canL, 'l', meshes[list[0].tile.id]);
    marker(b, need && st.canR, 'r', meshes[list[list.length-1].tile.id]);
  } else D.ends=null;
  return meshes;
}
function glowTex(){
  if(MAT._glow) return MAT._glow;
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.clearRect(0,0,N,N);
  var rg=g.createRadialGradient(N/2,N/2,0,N/2,N/2,N*0.5);
  rg.addColorStop(0.00,'rgba(255,240,196,0.95)');
  rg.addColorStop(0.34,'rgba(255,220,142,0.55)');
  rg.addColorStop(0.66,'rgba(255,198,96,0.20)');
  rg.addColorStop(1.00,'rgba(255,190,80,0)');
  g.fillStyle=rg; g.fillRect(0,0,N,N);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  MAT._glow=t; return t;
}
function frameTex(){
  if(MAT._frame) return MAT._frame;
  var N=256, c=cv(N,N), g=c.getContext('2d');
  g.clearRect(0,0,N,N);
  g.strokeStyle='rgba(255,214,132,0.30)'; g.lineWidth=30;
  g.strokeRect(24,24,N-48,N-48);
  g.strokeStyle='rgba(255,222,150,0.95)'; g.lineWidth=9;
  g.strokeRect(11,11,N-22,N-22);
  g.strokeStyle='rgba(255,246,214,1)'; g.lineWidth=3;
  g.strokeRect(8,8,N-16,N-16);
  var t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8;
  MAT._frame=t; return t;
}
function marker(p, active, which, mesh){
  /* الطرف اللي ينفع تلعب فيه: إطار ذهبي رفيع على وش البلاطة نفسها — مش إضاءة على الجوخ */
  if(!active || !mesh) return;
  var g=new THREE.Group();
  var fr=new THREE.Mesh(new THREE.PlaneGeometry(TW*1.06, TD*1.06),
    new THREE.MeshBasicMaterial({ map:frameTex(), transparent:true, opacity:0.96, depthWrite:false }));
  fr.rotation.x=-Math.PI/2;
  g.add(fr);
  var msc=(mesh.scale&&mesh.scale.x)?mesh.scale.x:1;
  var wp=new THREE.Vector3(); mesh.getWorldPosition(wp); D.fxG.worldToLocal(wp);
  g.position.set(wp.x, wp.y + TH*0.5*msc + 0.010, wp.z);
  g.rotation.y=mesh.rotation.y||0;
  g.userData.pulse=true; g.userData.quiet=true;
  D.fxG.add(g);
}

function drawHand(st){
  clearGroup(D.handG);
  var hand=G.hands[0]||[];
  var n=hand.length, sp=Math.min(1.52, 6.4/Math.max(n,1));
  var hsc=Math.min(1.14, (sp/TW)*0.99);
  hand.forEach(function(t,i){
    var m=makeTile(t.a,t.b);
    var off=i-(n-1)/2;
    var x=off*sp, z=HAND_Z+Math.abs(off)*0.10;
    var sel=(V.sel===t.id);
    m.position.set(x, TH/2+0.03+(sel?0.46:0), z-(sel?0.26:0));
    m.rotation.set(-0.17-(sel?0.2:0), 0, -off*0.03);
    m.scale.setScalar(hsc);
    m.userData={kind:'hand', id:t.id};
    D.handG.add(m);
    D.handG.add(shadowUnder(x, z, 0, TW*1.1, TD*1.2));
  });
}
function drawOpp(n){
  clearGroup(D.oppG);
  n=Math.min(n||0, 9);
  if(!n) return;
  var sp=0.70, z=OPP_Z;
  for(var i=0;i<n;i++){
    var m=makeTile(0,0);
    var off=i-(n-1)/2;
    m.position.set(off*sp, TH/2+0.02, z);
    m.rotation.set(Math.PI, 0.05*off, 0.06*off);
    m.scale.setScalar(1.0);
    m.userData={kind:'opp'};
    D.oppG.add(m);
    var sh=shadowUnder(off*sp, z, 0, TW*0.95, TD*1.05); sh.material.opacity=0.35;
    D.oppG.add(sh);
  }
}

function drawBoneyard(n){
  clearGroup(D.boneG);
  var k=Math.min(n||0, 8);
  for(var i=0;i<k;i++){
    var m=makeTile(0,0);
    m.position.set(5.15+(i%2)*0.08, TH/2+0.02+i*0.058, -2.55+(i%3)*0.10);
    m.rotation.set(Math.PI, (i%2?1:-1)*0.09, 0);
    m.scale.setScalar(0.86);
    m.userData={kind:'bone'};
    D.boneG.add(m);
  }
}

function renderAll(opts){
  if(!G || !D.ready) return;
  ensureGroups();
  clearGroup(D.fxG);
  var st=G.state();
  var hand=G.hands[0]||[];
  var legal=G.turn===0 && !G.roundOver ? G.legalMoves(0) : [];
  var canL=false, canR=false;
  for(var i=0;i<legal.length;i++){
    if(V.sel && legal[i].tile.id!==V.sel) continue;
    if(legal[i].end==='l') canL=true; else canR=true;
  }
  st.canL=canL; st.canR=canR;
  drawChain(st, {ends: !!(G.turn===0 && !G.roundOver)});
  if(D.handG) D.handG.position.x=PAN.x;
  drawHand(st);
  drawOpp(G.hands[1]?G.hands[1].length:0);
  drawBoneyard(G.boneyard.length);
  paintHud();
  if(opts && opts.animId){
    var m=null;
    D.chainG.children.forEach(function(c){ if(c.userData && c.userData.id===opts.animId && c.userData.kind==='chain') m=c; });
    if(m && opts.from){ flyTo(m, opts.from); }
  }
}

/* ---------- حركة البلاطة ---------- */
var ANIMS=[];
function flyTo(mesh, from){
  var to=mesh.position.clone(), toR=mesh.rotation.y;
  mesh.position.set(from.x, from.y, from.z);
  mesh.rotation.y=from.ry||0;
  mesh.scale.setScalar(from.s||1.14);
  ANIMS.push({m:mesh, from:mesh.position.clone(), to:to, fromR:mesh.rotation.y, toR:toR, t0:performance.now(), dur:340, s0:from.s||1.14, s1:1});
}
function tickAnims(){
  placeEnds();
  if(!ANIMS.length) return;
  var now=performance.now(), keep=[];
  for(var i=0;i<ANIMS.length;i++){
    var a=ANIMS[i], k=Math.min(1,(now-a.t0)/a.dur), e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    a.m.position.lerpVectors(a.from, a.to, e);
    a.m.position.y += Math.sin(Math.PI*k)*0.42;
    a.m.rotation.y=a.fromR+(a.toR-a.fromR)*e;
    a.m.scale.setScalar(a.s0+(a.s1-a.s0)*e);
    if(k<1) keep.push(a);
  }
  ANIMS=keep;
  D.fxG.children.forEach(function(c){ if(c.userData.pulse){ var t=performance.now()/(c.userData.quiet?900:380); var k=0.5+0.5*Math.sin(t); c.traverse(function(o){ if(o.material&&o.material.transparent&&o.material.opacity!==undefined&&o.userData.baseOp===undefined){ o.userData.baseOp=o.material.opacity; } if(o.material&&o.userData.baseOp!==undefined&&o.material.transparent){ o.material.opacity=o.userData.baseOp*(0.75+0.35*k); } }); } });
}

/* ---------- HUD ---------- */
var HUD=null;
function hudHtml(){
  return '<div class="d3-top"><span class="d3-pill d3-mode"></span><span class="d3-pill d3-round"></span></div>'+
         '<div class="d3-mid"><span class="d3-score d3-me">أنا <b>0</b></span><span class="d3-score d3-opp">الخصم <b>0</b></span></div>'+
         '<div class="d3-status"></div>'+
         '<div class="d3-handspots"></div>'+
         '<button class="d3-end d3-end-l" aria-label="الشمال"></button>'+
         '<button class="d3-end d3-end-r" aria-label="اليمين"></button>'+
         '<button class="d3-end d3-end-c" aria-label="نص الطاولة"></button>'+
         '<button class="d3-pass" style="display:none">باص</button>';
}
function placeEnds(){
  if(!HUD||!D.ren) return;
  var btnL=HUD.querySelector('.d3-end-l'), btnR=HUD.querySelector('.d3-end-r'), btnC=HUD.querySelector('.d3-end-c');
  if(!btnL) return;
  var r=D.ren.domElement.getBoundingClientRect();
  var host=D.ren.domElement.parentNode.getBoundingClientRect();
  function put(b,p){
    if(!p){ b.style.display='none'; return; }
    var v=new THREE.Vector3(p.x,0.06,p.z).project(D.cam);
    var sx=r.left-host.left+(v.x*0.5+0.5)*r.width;
    var sy=r.top-host.top+(-v.y*0.5+0.5)*r.height;
    b.style.display='block';
    b.style.left=(sx-42)+'px'; b.style.top=(sy-42)+'px';
  }
  var on=!!V.sel && !!D.ends;
  D.pe={sel:V.sel||null, ends:!!D.ends, on:on, t:Date.now()};
  put(btnL, on?D.ends.l:null);
  put(btnR, on?D.ends.r:null);
  /* أول بلاطة في الجولة: خانة واحدة في النص */
  put(btnC, (on && G && G.chain.length===0)?{x:0,z:CHAIN_Z}:null);
  if(on && G && G.chain.length===0){ btnL.style.display='none'; btnR.style.display='none'; }
  /* منطقة لمس لكل بلاطة في الإيد: الضغط بيدخل هنا مش عن طريق الـraycast */
  var wrap=HUD.querySelector('.d3-handspots');
  if(!wrap) return;
  var hand=(G&&G.hands[0])||[], seen={};
  for(var i0=0;i0<hand.length;i0++) seen[hand[i0].id]=1;
  for(var i=0;i<hand.length;i++){
    var id=hand[i].id, m=null;
    for(var k=0;k<D.handG.children.length;k++){ var c=D.handG.children[k]; if(c.userData&&c.userData.id===id){ m=c; break; } }
    if(!m) continue;
    var wp=new THREE.Vector3(); m.getWorldPosition(wp);
    var v=new THREE.Vector3(wp.x,wp.y+0.06,wp.z).project(D.cam);
    var sx=r.left-host.left+(v.x*0.5+0.5)*r.width, sy=r.top-host.top+(-v.y*0.5+0.5)*r.height;
    var b=null, kids=wrap.children;
    for(var q=0;q<kids.length;q++){ if(kids[q].getAttribute('data-id')===id){ b=kids[q]; break; } }
    if(!b){ b=document.createElement('button'); b.className='d3-hs'; b.setAttribute('data-id',id); wrap.appendChild(b); }
    b.style.display='block'; b.style.left=(sx-38)+'px'; b.style.top=(sy-38)+'px';
  }
  var all=Array.prototype.slice.call(wrap.children);
  for(var z=0;z<all.length;z++){ if(!seen[all[z].getAttribute('data-id')]) all[z].remove(); }
}

function paintHud(){
  if(!HUD||!G) return;
  var st=G.state();
  HUD.querySelector('.d3-mode').textContent=MODE_INFO[V.mode].n;
  HUD.querySelector('.d3-round').textContent='جولة '+st.round;
  HUD.querySelector('.d3-me b').textContent=st.scores[0];
  HUD.querySelector('.d3-opp b').textContent=st.scores[1];
  var s=HUD.querySelector('.d3-status');
  var legal=G.turn===0 && !G.roundOver ? G.legalMoves(0) : [];
  var txt=V.hint||'';
  if(!txt){
    if(G.roundOver) txt='';
    else if(G.turn===1) txt='دور خصمك';
    else if(!legal.length && G.boneyard.length) txt='مالكش حركة · اسحب من المخزن';
    else txt='دورك';
  }
  if(V.mode==='fives' && st.left!==null && !G.roundOver) txt+=' · المجموع '+((st.left+st.right));
  s.textContent=txt;
  placeEnds();
  var pb=HUD.querySelector('.d3-pass');
  var canPass=G.turn===0 && !G.roundOver && !legal.length && !G.boneyard.length;
  pb.style.display=canPass?'block':'none';
}

/* ---------- تدفق اللعب ---------- */
function startMatch(mode){
  clearTimers(); ANIMS.length=0;
  V.mode=MODE_INFO[mode]?mode:'normal';
  V.sel=null; V.busy=false; V.hint='';
  G=new window.DominoRules.Game({mode:V.mode, players:2, seed:(Date.now()&0x7fffffff)});
  renderAll();
  if(G.turn===1) aiTurn(); else { V.busy=false; paintHud(); }
}

function playerPlay(tileId, end){
  D.dbg={why:'start', id:tileId, end:end, turn:G?G.turn:-1, busy:V.busy, ro:G?G.roundOver:null};
  if(!G || V.busy || G.roundOver || G.turn!==0){ D.dbg.why='guard'; return false; }
  var handTile=null;
  (G.hands[0]||[]).forEach(function(t){ if(t.id===tileId) handTile=t; });
  if(!handTile){ D.dbg.why='notile'; return false; }
  var idx=(G.hands[0]||[]).indexOf(handTile), n=(G.hands[0]||[]).length;
  var off=idx-(n-1)/2, sp=n>7?1.12:1.26;
  var from={x:off*sp, y:TH/2+0.5, z:HAND_Z-(V.sel===tileId?0.26:0), ry:0, s:1.14};
  var before=G.chain.length;
  var st=G.play(0, tileId, end);
  if(!st) { D.dbg.why='engine'; snd('invalid'); return false; }
  V.sel=null; V.lastEnd=end; V.hint='';
  snd('tile');
  renderAll({animId:tileId, from:from});
  afterMove();
  return true;
}
function playerDraw(){
  if(!G || V.busy || G.turn!==0 || G.roundOver) return;
  if(!G.boneyard.length) return;
  snd('draw');
  G.draw(0);
  V.hint='';
  renderAll();
  var legal=G.legalMoves(0);
  if(!legal.length && !G.boneyard.length) V.hint='مالكش حركة · باص';
  paintHud();
}
function playerPass(){
  if(!G || V.busy || G.turn!==0 || G.roundOver) return;
  snd('pass');
  G.pass(0);
  V.hint='';
  renderAll();
  afterMove();
}

function aiTurn(){
  if(!G || G.roundOver || G.over) return;
  V.busy=true; V.hint=''; paintHud();
  later(function step(){
    if(!G || G.roundOver || G.over) return;
    if(G.turn!==1) { V.busy=false; paintHud(); return; }
    var mv=G.aiChoose(1);
    if(!mv){
      if(G.boneyard.length){ snd('draw'); G.draw(1); renderAll(); later(step, 420); return; }
      snd('pass'); G.pass(1); renderAll(); afterMove(); return;
    }
    var id=mv.tile.id, end=mv.end;
    var hand=G.hands[1]||[], idx=hand.map(function(t){return t.id;}).indexOf(id);
    var off=(idx<0?0:idx)-(hand.length-1)/2;
    var from={x:off*0.72, y:TH/2+0.35, z:OPP_Z, ry:Math.PI, s:0.72};
    var st=G.play(1, id, end);
    if(!st){ V.busy=false; return; }
    snd('tile');
    renderAll({animId:id, from:from});
    afterMove();
  }, 900);
}

function afterMove(){
  if(!G) return;
  if(G.roundOver){ V.busy=true; endRound(); return; }
  if(G.turn===1){ aiTurn(); return; }
  V.busy=false;
  var legal=G.legalMoves(0);
  if(!legal.length && !G.boneyard.length) V.hint='مالكش حركة · باص';
  paintHud();
}

function endRound(){
  var w=G.roundWinner, sc=G.state();
  var msg = (w===0) ? 'كسبت الجولة' : (w===1 ? 'الخصم كسب الجولة' : 'الجولة خلصت');
  snd(w===0?'win':'lose');
  V.hint=msg+' · '+sc.scores[0]+' : '+sc.scores[1];
  paintHud();
  later(function(){
    if(!G) return;
    if(G.over){
      var win=G.winner();
      V.hint=(win===0?'كسبت الماتش':'الخصم كسب الماتش')+' · '+G.scores[0]+' : '+G.scores[1];
      paintHud();
      snd(win===0?'fanfare':'lose');
      later(function(){ startMatch(V.mode); }, 2000);
    } else {
      G.startRound(); V.sel=null; V.busy=false; V.hint='';
      renderAll();
      if(G.turn===1) aiTurn(); else paintHud();
    }
  }, 1800);
}

/* ---------- اللمس ---------- */
function pick(ev){
  var r=D.ren.domElement.getBoundingClientRect();
  var nx=((ev.clientX-r.left)/r.width)*2-1, ny=-((ev.clientY-r.top)/r.height)*2+1;
  var ray=new THREE.Raycaster(); ray.setFromCamera({x:nx,y:ny}, D.cam);
  var targets=[]; [D.handG,D.fxG,D.boneG].forEach(function(g){ targets=targets.concat(g.children); });
  var hits=ray.intersectObjects(targets, true);
  for(var i=0;i<hits.length;i++){
    var o=hits[i].object, u=o.userData||{};
    if(u.kind==='hand'||u.kind==='end'||u.kind==='bone') return u;
    var p=o.parent; while(p && !(p.userData&&p.userData.kind)) p=p.parent;
    if(p&&p.userData&&p.userData.kind) return p.userData;
  }
  return null;
}
function onTap(ev){
  D.taps=(D.taps||0)+1;
  if(!G || G.roundOver || G.turn!==0) return;
  var u=pick(ev);
  D.dbg={pick:u?u.kind:'none', sel:V.sel, ends:!!D.ends};
  if(u && u.kind==='hand'){
    var legal=G.legalMoves(0).filter(function(m){ return m.tile.id===u.id; });
    if(!legal.length){ snd('invalid'); V.hint='البلاطة دي مش بتنفع دلوقتي'; paintHud(); return; }
    V.sel=(V.sel===u.id)?null:u.id; snd('pick'); V.hint=''; renderAll(); return;
  }
  /* لو فيه بلاطة مختارة: الضغطة بتروح لأقرب طرف مفتوح على الشاشة */
  if(V.sel && D.ends){
    var r=D.ren.domElement.getBoundingClientRect(), order=[];
    ['l','r'].forEach(function(k){
      var p=D.ends[k]; if(!p) return;
      var v=new THREE.Vector3(p.x,0.06,p.z).project(D.cam);
      var sx=r.left+(v.x*0.5+0.5)*r.width, sy=r.top+(-v.y*0.5+0.5)*r.height;
      order.push({k:k, d:Math.sqrt(Math.pow(sx-ev.clientX,2)+Math.pow(sy-ev.clientY,2))});
    });
    order.sort(function(a,b){ return a.d-b.d; });
    /* أقرب طرف الأول، ولو مش نافع جرّب التاني — الضغطة عمرها ما تضيع */
    for(var q=0;q<order.length;q++){ if(playerPlay(V.sel, order[q].k)) return; }
  }
  if(u && u.kind==='bone'){ playerDraw(); return; }
  /* مفيش بلاطة بتنفع والمخزن فيه: أي ضغطة على الطاولة بتسحب */
  if(!V.sel && !G.legalMoves(0).length && G.boneyard.length){ playerDraw(); return; }
  if(V.sel){ V.sel=null; renderAll(); }
}

/* ---------- الشاشة والربط ---------- */
var CSS3='.d3hud{position:absolute;inset:0;pointer-events:none;font-family:Cairo,system-ui,Tahoma,sans-serif;direction:rtl;z-index:5;}'+
'.d3-top{position:absolute;top:10px;right:176px;left:12px;display:flex;gap:8px;justify-content:space-between;}'+
'.d3-pill{background:rgba(6,20,15,.72);border:1px solid rgba(243,197,106,.45);color:#FFE9BE;font-size:12.5px;font-weight:800;padding:6px 12px;border-radius:999px;}'+
'.d3-mid{position:absolute;top:10px;left:50%;transform:translateX(-50%);display:flex;gap:8px;}'+
'.d3-score{background:rgba(6,20,15,.72);border:1px solid rgba(255,255,255,.14);color:#EAF3EF;font-size:12.5px;font-weight:700;padding:6px 12px;border-radius:999px;}'+
'.d3-score b{color:#FFD98A;font-size:14px;margin-right:4px;}'+
'.d3-me{border-color:rgba(243,197,106,.6);}'+
'.d3-status{position:absolute;bottom:6px;left:50%;transform:translateX(-50%);background:rgba(6,20,15,.8);border:1px solid rgba(243,197,106,.4);color:#FFF3DC;font-size:14px;font-weight:800;padding:9px 18px;border-radius:999px;white-space:nowrap;}'+
'.d3-handspots{position:absolute;inset:0;pointer-events:none;}'+
'.d3-hs{position:absolute;width:76px;height:76px;padding:0;margin:0;border:0;background:transparent;border-radius:16px;pointer-events:auto;z-index:7;-webkit-tap-highlight-color:transparent;}'+
'.d3-end{position:absolute;width:84px;height:84px;margin:0;padding:0;border:0;border-radius:50%;display:none;pointer-events:auto;background:transparent;box-shadow:none;z-index:6;-webkit-tap-highlight-color:transparent;}'+
'.d3-end:active{background:rgba(255,224,160,.12);}'+
'.d3-pass{position:absolute;bottom:16px;left:14px;pointer-events:auto;background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#241703;border:0;font-family:inherit;font-size:14px;font-weight:900;padding:11px 22px;border-radius:14px;}'+
'.d3-menu{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(120% 80% at 50% 0%,rgba(10,30,22,.92),rgba(4,10,8,.97));font-family:Cairo,system-ui,Tahoma,sans-serif;direction:rtl;}'+
'.d3-menu h2{color:#FFE9BE;font-size:22px;font-weight:900;margin:0 0 4px;}'+
'.d3-menu p{color:#9FB6AA;font-size:12.5px;margin:0 0 8px;}'+
'.d3-menu button{width:min(86%,380px);text-align:right;background:linear-gradient(160deg,rgba(243,197,106,.18),rgba(255,255,255,.03));border:1px solid rgba(243,197,106,.4);color:#FFF3DC;font-family:inherit;font-size:16px;font-weight:900;padding:14px 18px;border-radius:18px;}'+
'.d3-menu button span{display:block;font-size:11.5px;font-weight:700;color:#C7B48C;margin-top:5px;}';

function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#050b08';
  host.appendChild(wrap);
  build(wrap);
  ensureGroups();
  var st=document.createElement('style'); st.textContent=CSS3; wrap.appendChild(st);
  var hud=document.createElement('div'); hud.className='d3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var menu=document.createElement('div'); menu.className='d3-menu';
  var btns='';
  ['normal','quick','fives','wild'].forEach(function(k){ btns+='<button data-m="'+k+'">'+MODE_INFO[k].n+'<span>'+MODE_INFO[k].s+'</span></button>'; });
  menu.innerHTML='<h2>دومينو</h2><p>اختار النمط وهتبدأ الجولة على طول</p>'+btns;
  wrap.appendChild(menu);
  menu.addEventListener('click', function(ev){
    var b=ev.target.closest('button'); if(!b) return;
    menu.remove(); snd('tap');
    startMatch(b.getAttribute('data-m'));
  });
  hud.querySelector('.d3-pass').addEventListener('click', function(){ playerPass(); });
  hud.querySelector('.d3-handspots').addEventListener('pointerdown', function(ev){
    var b=ev.target.closest?ev.target.closest('.d3-hs'):null;
    if(!b) return;
    ev.preventDefault(); ev.stopPropagation();
    if(!G || G.roundOver || G.turn!==0) return;
    var id=b.getAttribute('data-id');
    var legal=G.legalMoves(0).filter(function(m){ return m.tile.id===id; });
    if(!legal.length){ snd('invalid'); V.hint='البلاطة دي مش بتنفع دلوقتي'; paintHud(); return; }
    V.sel=(V.sel===id)?null:id; snd('pick'); V.hint=''; renderAll();
  });
  hud.querySelector('.d3-end-l').addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); if(V.sel) playerPlay(V.sel,'l'); });
  hud.querySelector('.d3-end-r').addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); if(V.sel) playerPlay(V.sel,'r'); });
  hud.querySelector('.d3-end-c').addEventListener('pointerdown', function(e){ e.preventDefault(); e.stopPropagation(); if(V.sel) playerPlay(V.sel,'r'); });
  D.ren.domElement.addEventListener('pointerdown', function(e){ PAN.drag=true; PAN.sx=e.clientX; PAN.moved=0; });
  D.ren.domElement.addEventListener('pointermove', function(e){
    if(!PAN.drag) return;
    var dx=e.clientX-PAN.sx; PAN.moved+=Math.abs(dx); PAN.sx=e.clientX;
    var wpx=D.ren.domElement.clientWidth||1;
    PAN.tx=Math.max(-5.2, Math.min(5.2, PAN.tx - dx*(10.5/wpx)));
  });
  window.addEventListener('pointerup', function(){ PAN.drag=false; });
  window.addEventListener('pointercancel', function(){ PAN.drag=false; });
  D.ren.domElement.addEventListener('pointerup', function(e){ if(PAN.moved<10) onTap(e); });
  render();
  return { destroy:function(){
    clearTimers(); ANIMS.length=0; D.ready=false; D.grp=false;
    try{ D.ren.dispose(); }catch(e){}
    host.innerHTML='';
  }};
}

/* ---------- تسجيل اللعبة ---------- */
try{
  if (window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'domino3d', name:'دومينو',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="4" y="7" width="16" height="10" rx="2" stroke="#F3C56A" stroke-width="1.5"/><path d="M12 7v10" stroke="#F3C56A" stroke-width="1.3"/><circle cx="8" cy="10.5" r="1" fill="#F3C56A"/><circle cx="8" cy="13.5" r="1" fill="#F3C56A"/><circle cx="16" cy="12" r="1" fill="#F3C56A"/></svg>',
      tagline:'طاولة عاج 3D · 4 أنماط',
      mount: mount
    });
  }
}catch(e){}

window.Domino3D={
  build:build, mount:mount, render:render, state:D,
  startMatch:startMatch, play:playerPlay, draw:playerDraw, pass:playerPass,
  game:function(){ return G; }, info:function(){ return G?G.state():null; },
  glb:function(){ return {ok:GLB.ok, err:GLB.err, cached:Object.keys(TG).length,
    probe:(function(){ var out=[]; ['domino_6-6_body','domino_6-6_pips'].forEach(function(n){
      var g=glbMesh(n); out.push(n+'='+(g?g.attributes.position.count:'null')); }); return out.join(','); })(),
    names:(GLB.json? GLB.json.nodes.slice(0,3).map(function(n){return n.name;}).join('/') : 'nojson') }; },
  setSpeed:function(s){ V.speed=s; }, select:function(id){ V.sel=id; renderAll(); },
  legal:function(){ return G?G.legalMoves(0):[]; }, renderAll:renderAll,
  sel:function(){ return V.sel; }, taps:function(){ return D.taps||0; }, ends:function(){ return D.ends||null; }, busy:function(){ return V.busy; }
};

})();
