/* شطرنج 3D: نفس طربيزة الجوخ الأخضر والحرف الخشب والدهبي.
   لوح ٨×٨ خشب، ٣٢ قطعة مجسمة بمواد PBR (رخام عاجي وغامق)، محرك قواعد كامل. */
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
  MAT.rail=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(true),3,2), color:0x9A7A58, roughness:0.45, metalness:0.1, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.9 });
  if(MAT.rail){ MAT.rail.roughness=0.62; MAT.rail.clearcoat=0.08; MAT.rail.clearcoatRoughness=0.6; MAT.rail.envMapIntensity=0.35; }
  MAT.tileLight=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#E3CB9E',false),1,1), bumpMap:tex(tileCanvas('#E3CB9E',false),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.tileDark=new THREE.MeshPhysicalMaterial({ map:tex(tileCanvas('#4E2C1A',true),1,1), bumpMap:tex(tileCanvas('#4E2C1A',true),1,1), bumpScale:0.008, color:0xFFFFFF, roughness:0.5, clearcoat:0.3, clearcoatRoughness:0.4, envMapIntensity:0.6 });
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0xDDE9DC, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.white=new THREE.MeshPhysicalMaterial({ color:0xF1EAD7, roughness:0.36, metalness:0.0, clearcoat:0.45, clearcoatRoughness:0.25, envMapIntensity:0.55 });
  MAT.black=new THREE.MeshPhysicalMaterial({ color:0x17181A, roughness:0.45, metalness:0.0, clearcoat:0.35, clearcoatRoughness:0.35, envMapIntensity:0.6 });
  MAT.engrave=new THREE.MeshStandardMaterial({ color:0x5A3A1F, roughness:0.95, metalness:0.0 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
}
function lathe(pts,seg){
  return new THREE.LatheGeometry(pts.map(function(p){ return new THREE.Vector2(p[0],p[1]); }), seg||64);
}
/* ---------- القطع: قاعدة ٠.٦٢ من المربع، وطول كل قطعة زي الشطرنج الحقيقي ---------- */
var BASE_R=0.62*1.02/2;      /* نصف قطر القاعدة */
var H={ p:1.00*1.02, r:1.20*1.02, b:1.40*1.02, q:1.60*1.02, k:1.70*1.02 };
function profPawn(){
  var h=H.p, R=BASE_R;
  return lathe([[0,0],[R,0],[R,0.035],[R*0.93,0.06],[R*0.80,0.09],[R*0.55,0.13],
    [0.115,0.17],[0.10,0.26],[0.105,0.32],[0.155,0.365],[0.165,0.40],[0.125,0.435],
    [0.085,0.47],[0.075,0.52],[0,0.54]],64);
}
function profRook(){
  var h=H.r, R=BASE_R;
  return lathe([[0,0],[R,0],[R,0.04],[R*0.95,0.07],[R*0.78,0.11],[R*0.70,0.16],
    [0.215,0.22],[0.20,0.62],[0.215,0.68],[0.26,0.74],[0.275,0.80],[0.275,0.86],[0.22,0.88],[0,0.88]],64);
}
var PB=[[0,0],[BASE_R,0],[BASE_R,0.04],[BASE_R*0.94,0.07],[BASE_R*0.76,0.115],[BASE_R*0.66,0.17],
  [0.185,0.24],[0.155,0.55],[0.175,0.66],[0.235,0.76],[0.245,0.86],[0.215,0.94],
  [0.15,1.00],[0.115,1.05],[0.10,1.10],[0,1.12]];
function rB(y){ for(var i=1;i<PB.length;i++){ if(y<=PB[i][1]){ var a=PB[i-1],b=PB[i]; var t=(y-a[1])/Math.max(1e-6,b[1]-a[1]); return a[0]+(b[0]-a[0])*t; } } return 0.10; }
function profBishop(){
  return lathe(PB,64);
}
function profQueen(){
  var h=H.q, R=BASE_R;
  return lathe([[0,0],[R,0],[R,0.045],[R*0.95,0.075],[R*0.78,0.12],[R*0.68,0.18],
    [0.20,0.26],[0.165,0.62],[0.185,0.74],[0.25,0.86],[0.285,0.96],[0.30,1.06],
    [0.275,1.10],[0.20,1.12],[0.175,1.16],[0,1.18]],64);
}
function profKing(){
  var h=H.k, R=BASE_R;
  return lathe([[0,0],[R,0],[R,0.045],[R*0.95,0.075],[R*0.78,0.12],[R*0.68,0.18],
    [0.205,0.26],[0.17,0.66],[0.19,0.78],[0.26,0.90],[0.295,1.00],[0.31,1.10],
    [0.285,1.15],[0.21,1.17],[0.185,1.21],[0,1.23]],64);
}
function buildGeo(){
  GEO.tile=new THREE.BoxGeometry(SQ*0.985,0.14,SQ*0.985);
  GEO.p=profPawn(); GEO.r=profRook(); GEO.b=profBishop(); GEO.q=profQueen(); GEO.k=profKing();
  GEO.pawnHead=new THREE.SphereGeometry(0.185,32,24);
  GEO.collar=new THREE.TorusGeometry(0.135,0.028,10,32);
  GEO.merlon=new THREE.BoxGeometry(0.105,0.19,0.105);
  GEO.tip=new THREE.ConeGeometry(0.042,0.13,12);
  GEO.ballS=new THREE.SphereGeometry(0.062,18,14);
  GEO.crossV=new THREE.BoxGeometry(0.058,0.20,0.058);
  GEO.crossH=new THREE.BoxGeometry(0.155,0.058,0.058);
  GEO.slit=new THREE.BoxGeometry(0.013,0.34,0.030);
  GEO.bead=new THREE.SphereGeometry(0.019,10,8);
  GEO.knightBase=new THREE.CylinderGeometry(0.29,0.35,0.22,44);
  GEO.knight=knightGeo();
}
/* راس حصان: بروفايل ٢د + ExtrudeGeometry */
function knightGeo(){
  var P=[[-0.30,0],[0.30,0],[0.32,0.16],[0.27,0.30],[0.40,0.38],[0.47,0.47],
         [0.44,0.55],[0.34,0.58],[0.30,0.64],[0.35,0.74],[0.26,0.80],[0.18,0.72],
         [0.10,0.64],[0.00,0.52],[-0.10,0.40],[-0.20,0.24],[-0.27,0.10]];
  var sh=new THREE.Shape();
  sh.moveTo(P[0][0],P[0][1]);
  for(var i=1;i<P.length;i++) sh.lineTo(P[i][0],P[i][1]);
  sh.lineTo(P[0][0],P[0][1]);
  var g=new THREE.ExtrudeGeometry(sh,{depth:0.355,bevelEnabled:true,bevelThickness:0.032,bevelSize:0.032,bevelSegments:3,curveSegments:14});
  g.center();
  g.computeBoundingBox();
  g.translate(0,-g.boundingBox.min.y,0);
  g.computeBoundingBox();
  var sc=(1.30*1.02)/Math.max(0.01,(g.boundingBox.max.y-g.boundingBox.min.y));
  g.scale(sc,sc,1);
  g.computeVertexNormals();
  return g;
}
/* ---------- سيت شطرنج CC0/CC-BY جاهز (Pia Leung via Poly Pizza) ---------- */
var CGLB={ready:false, json:null, bin:null, geo:{}, k:1, err:null};
function accArrC(ai){
  var a=CGLB.json.accessors[ai], bv=CGLB.json.bufferViews[a.bufferView];
  var start=(bv.byteOffset||0)+(a.byteOffset||0);
  var per={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  var Arr={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  var esz=Arr.BYTES_PER_ELEMENT, stride=bv.byteStride||0;
  if(!stride || stride===per*esz) return new Arr(CGLB.bin, start, a.count*per);
  var out=new Arr(a.count*per), dv=new DataView(CGLB.bin);
  for(var i=0;i<a.count;i++) for(var j=0;j<per;j++){
    var o=start+i*stride+j*esz;
    out[i*per+j]= Arr===Float32Array?dv.getFloat32(o,true): Arr===Uint32Array?dv.getUint32(o,true): Arr===Uint16Array?dv.getUint16(o,true): dv.getUint8(o);
  }
  return out;
}
function glbMeshC(name){
  var json=CGLB.json, node=null, i;
  for(i=0;i<json.nodes.length;i++){ if(json.nodes[i].name===name){ node=json.nodes[i]; break; } }
  if(!node || node.mesh==null) return null;
  var prim=json.meshes[node.mesh].primitives[0];
  if(!prim || !prim.attributes || prim.attributes.POSITION==null) return null;
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(accArrC(prim.attributes.POSITION),3));
  if(prim.attributes.NORMAL!=null) g.setAttribute('normal', new THREE.BufferAttribute(accArrC(prim.attributes.NORMAL),3));
  if(prim.indices!=null) g.setIndex(new THREE.BufferAttribute(accArrC(prim.indices),1));
  if(prim.attributes.NORMAL==null) g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
}
var PIECE_NODES={
  w:{k:'chess-set_piece_white_king_e', q:'chess-set_piece_white_queen_d', r:'chess-set_piece_white_rook_a',
     b:'chess-set_piece_white_bishop_c', n:'chess-set_piece_white_knight_b', p:'chess-set_piece_white_pawn_a'},
  b:{k:'chess-set_piece_black_king_e', q:'chess-set_piece_black_queen_d', r:'chess-set_piece_black_rook_a',
     b:'chess-set_piece_black_bishop_c', n:'chess-set_piece_black_knight_b', p:'chess-set_piece_black_pawn_a'}
};
function buildPieceGeos(){
  var kinds=['k','q','r','b','n','p'], kh=0;
  var tmp={};
  for(var c=0;c<2;c++){
    var side=c?'b':'w';
    for(var i=0;i<kinds.length;i++){
      var kd=kinds[i], g=glbMeshC(PIECE_NODES[side][kd]);
      if(!g){ CGLB.err='missing '+side+kd; continue; }
      var bb=g.boundingBox, h=bb.max.y-bb.min.y;
      g.translate(-(bb.max.x+bb.min.x)/2, -bb.min.y, -(bb.max.z+bb.min.z)/2);
      tmp[side+kd]={g:g,h:h};
      if(side==='w' && kd==='k') kh=h;
    }
  }
  if(!kh){ CGLB.err='no king'; return; }
  CGLB.k=((H.k*SQ)/kh)*1.15;          /* real set proportions: one scale for all pieces */
  for(var key in tmp){ tmp[key].g.scale(CGLB.k,CGLB.k,CGLB.k); CGLB.geo[key]=tmp[key].g; }
  CGLB.ready=true;
}
function loadChessGLB(cb){
  if(CGLB.ready||CGLB.loading) return; CGLB.loading=true;
  fetch('assets/models/chess_set.glb').then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); }).then(function(buf){
    var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
    while(off<len){
      var clen=dv.getUint32(off,true), ct=dv.getUint32(off+4,true); off+=8;
      if(ct===0x4E4F534A) json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off,clen)));
      else if(ct===0x004E4942) bin=buf.slice(off,off+clen);
      off+=clen;
    }
    CGLB.json=json; CGLB.bin=bin; buildPieceGeos();
    if(cb) cb();
  }).catch(function(e){ CGLB.err=String(e && e.message || e); if(cb) cb(); });
}
var SHADOW_TEX=null;
function contactShadow(){
  if(!SHADOW_TEX){
    var N=128, c=cv(N,N), g=c.getContext('2d');
    var gr=g.createRadialGradient(N/2,N/2,2,N/2,N/2,N/2);
    gr.addColorStop(0,'rgba(0,0,0,0.55)'); gr.addColorStop(0.55,'rgba(0,0,0,0.22)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,N,N);
    SHADOW_TEX=new THREE.CanvasTexture(c);
  }
  var m=new THREE.Mesh(new THREE.PlaneGeometry(SQ*1.15,SQ*1.15), new THREE.MeshBasicMaterial({map:SHADOW_TEX, transparent:true, depthWrite:false}));
  m.rotation.x=-Math.PI/2; m.position.y=0.002; m.renderOrder=1;
  return m;
}
function makePiece(kind, white){
  var g=new THREE.Group();
  var mat = white?MAT.white:MAT.black;
  var dark = white?MAT.black:MAT.white;
  function add(m){ m.castShadow=true; m.receiveShadow=true; g.add(m); return m; }
  var gkey=(white?'w':'b')+kind;
  if(CGLB.ready && CGLB.geo[gkey]){
    var mm=add(new THREE.Mesh(CGLB.geo[gkey], mat));
    if(kind==='n' && !white) mm.rotation.y=Math.PI;   /* الخيول تواجه بعضها زي الطقم الحقيقي */
    g.add(contactShadow());
    return g;
  }
  if(kind==='p'){
    add(new THREE.Mesh(GEO.p, mat));
    var head=add(new THREE.Mesh(GEO.pawnHead, mat)); head.position.y=0.74;
  } else if(kind==='r'){
    add(new THREE.Mesh(GEO.r, mat));
    for(var i=0;i<8;i++){
      var a=i/8*Math.PI*2;
      var m1=add(new THREE.Mesh(GEO.merlon, mat));
      m1.position.set(Math.cos(a)*0.215, 0.96, Math.sin(a)*0.215);
      m1.rotation.y=-a;
    }
  } else if(kind==='b'){
    add(new THREE.Mesh(GEO.b, mat));
    var top=add(new THREE.Mesh(GEO.ballS, mat)); top.position.y=1.16;
    var slit=add(new THREE.Mesh(GEO.slit, MAT.engrave)); slit.position.set(0.0,0.82,0.232); slit.rotation.z=0.62;
    var collar=add(new THREE.Mesh(GEO.collar, mat)); collar.rotation.x=Math.PI/2; collar.position.y=0.98;
  } else if(kind==='q'){
    add(new THREE.Mesh(GEO.q, mat));
    for(var t=0;t<9;t++){
      var ang=t/9*Math.PI*2;
      var tip=add(new THREE.Mesh(GEO.tip, mat));
      tip.position.set(Math.cos(ang)*0.245, 1.20, Math.sin(ang)*0.245);
    }
    var qb=add(new THREE.Mesh(new THREE.SphereGeometry(0.045,14,12), MAT.gold)); qb.position.y=1.232;
  } else if(kind==='k'){
    add(new THREE.Mesh(GEO.k, mat));
    for(var t2=0;t2<8;t2++){
      var ang2=t2/8*Math.PI*2;
      var tip2=add(new THREE.Mesh(GEO.tip, mat));
      tip2.position.set(Math.cos(ang2)*0.255, 1.23, Math.sin(ang2)*0.255);
    }
    var cv=add(new THREE.Mesh(GEO.crossV, MAT.gold)); cv.position.y=1.315;
    var ch=add(new THREE.Mesh(GEO.crossH, MAT.gold)); ch.position.y=1.355;
  } else {
    var kb=add(new THREE.Mesh(GEO.knightBase, mat)); kb.position.y=0.11;
    var kg=new THREE.Mesh(GEO.knight, mat); kg.position.y=0.20; kg.rotation.y=0.12; add(kg);
  }
  g.add(contactShadow());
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
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(40,40,1,1), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.02; felt.receiveShadow=true; scene.add(felt);

  var OPEN=8.34, RW=0.42, OUT=OPEN+2*RW, half=OPEN/2;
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
  /* القاعدة أضيق من الحرف الخارجي للإطار شوية: كانت 9.6 فطرفها كان بيبزّ من الكورنر
     كشرحة حمرا على الجوخ الأخضر */
  var base=new THREE.Mesh(new THREE.BoxGeometry(8.86,0.64,8.86), MAT.wood);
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
  top.castShadow=true; top.shadow.mapSize.set(2048,2048); top.shadow.radius=6; top.shadow.bias=-0.0004;
  top.shadow.camera.left=-7; top.shadow.camera.right=7; top.shadow.camera.top=7; top.shadow.camera.bottom=-7;
  top.shadow.camera.near=2; top.shadow.camera.far=32;
  scene.add(top);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true;
  B.pieces=new THREE.Group(); scene.add(B.pieces);
  B.pickG=new THREE.Group(); scene.add(B.pickG);
  layout(); render();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ window.removeEventListener('resize',onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); B.cam.aspect=W/H;
  fitCam(B.cam, W, H);
}
/* اللوح ياخد ~72% من الكادر: الكاميرا بتبعد لحد ما أركان اللوح تدخل جوه النسبة دي */
function fitCam(cam, W, H){
  cam.aspect=(W||900)/(H||480);
  var half=8.34/2+0.42+0.10;
  var pts=[[-half,-half],[half,-half],[-half,half],[half,half]];
  var d=20;
  for(var t=5; t<=30; t+=0.10){
    cam.position.set(0, t*0.90, t*0.95);
    cam.lookAt(0, 0, 0.10);
    cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    var ok=true;
    for(var i=0;i<pts.length;i++){
      var v=new THREE.Vector3(pts[i][0], 0.10, pts[i][1]).project(cam);
      if(Math.abs(v.x)>0.72 || Math.abs(v.y)>0.84){ ok=false; break; }
    }
    if(ok){ d=t; break; }
  }
  cam.position.set(0, d*0.90, d*0.95);
  cam.lookAt(0, 0, 0.10);
  cam.updateProjectionMatrix();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }
function layout(){
  if(!B.pieces||!GS) return;
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  for(var i=0;i<64;i++){
    var p=GS.b[i]; if(!p) continue;
    var white = p===p.toUpperCase();
    var kind = p.toLowerCase();
    var g=makePiece(kind, white);
    g.position.set(squareX(i%8), 0.13, squareZ((i/8)|0));
    B.pieces.add(g);
  }
  render();
}

/* ---------- HUD ---------- */
var HUD=null;
function hudHtml(){
  return '<div class="ch3-top"><span class="ch3-pill">أنت <b class="ch3-me">أبيض</b></span><span class="ch3-pill">الخصم <b>أسود</b></span></div>'+
    '<div class="ch3-status"></div>'+
    '<div class="ch3-over"><div class="ch3-card"><h2></h2><p></p><button>لعبة جديدة</button></div></div>';
}
var CSS3='<style>'+
'.ch3hud{position:absolute;inset:0;pointer-events:none;z-index:6}'+
'.ch3-top{position:absolute;top:10px;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:14px;font-family:inherit}'+
'.ch3-pill{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.ch3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.ch3-status{position:absolute;left:0;right:0;bottom:14px;text-align:center;color:#EAF6EE;font-size:15px;font-weight:700;text-shadow:0 2px 6px #123}'+
'.ch3-over{position:absolute;inset:0;display:none;pointer-events:auto;align-items:center;justify-content:center;background:rgba(4,10,7,.78);z-index:8}'+
'.ch3-over.on{display:flex}'+
'.ch3-card{background:#0E1A14;border:1px solid rgba(243,197,106,.5);border-radius:18px;padding:22px 28px;text-align:center;color:#EAF2EC;font-family:inherit}'+
'.ch3-card h2{margin:0 0 6px;color:#F3C56A;font-size:24px}'+
'.ch3-card p{margin:0 0 14px;font-size:14px;color:#BFD0C6}'+
'.ch3-card button{border:0;border-radius:12px;padding:10px 22px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A}'+
'</style>';
function paintHud(){
  if(!HUD||!GS) return;
  var q=function(c){ return HUD.querySelector(c); };
  q('.ch3-status').textContent = GS.over
    ? (GS.winner===0?'كش مات ليك — كسبت!':(GS.winner<0?'تعادل':'الخصم عمل كش مات — العب تاني'))
    : (GS.turn===0 ? (inCheck(GS.b,0)?'دورك — أنت في كش!':'دورك — المس القطعة واختار الخانة') : 'دور الخصم…');
  var ov=q('.ch3-over');
  if(GS.over){ ov.classList.add('on');
    ov.querySelector('h2').textContent=GS.winner===0?'كسبت':(GS.winner<0?'تعادل':'خسرت');
    ov.querySelector('p').textContent=GS.winner===0?'كش مات على الخصم':(GS.winner<0?'مفيش حركات':'كش مات عليك');
  } else ov.classList.remove('on');
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.className='ch3-wrap';
  wrap.style.cssText='position:absolute;inset:0;background:#2E6B4B';
  host.appendChild(wrap);
  var api=build(wrap);
  loadChessGLB(function(){ try{ if(GS) layout(); }catch(e){} });
  wrap.addEventListener('pointerup', function(e){ try{ onTapBoard(e); }catch(err){} });
  var hud=document.createElement('div'); hud.className='ch3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS3; wrap.appendChild(st);
  hud.querySelector('.ch3-card button').addEventListener('click', function(){ start(); });
  var menu=document.createElement('div');
  menu.className='ch3-menu';
  menu.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:rgba(5,10,8,.82);z-index:5;font-family:inherit;color:#F3C56A;text-align:center;padding:24px';
  menu.innerHTML='<h2 style="font-size:28px;margin:0">شطرنج</h2><p style="margin:0;color:#cfd8d2;font-size:15px">لوح 8×8 · 32 قطعة · قواعد كاملة</p>'+
    '<button style="margin-top:8px;padding:12px 28px;border-radius:14px;border:0;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A;font-weight:800;font-size:17px">ابدأ</button>';
  wrap.appendChild(menu);
  menu.querySelector('button').addEventListener('click', function(){ menu.remove(); start(); });
  return { destroy:function(){ api.destroy(); } };
}
function start(){ newGame(); layout(); paintHud(); }

/* ================= محرّك الشطرنج ================= */
/* b[i] حرف كبير = أبيض (أنت، تحت) | صغير = أسود (فوق) | '' = فاضي */
var GS=null;
var START=['rnbqkbnr','pppppppp','','','','','PPPPPPPP','RNBQKBNR'];
function newGame(){
  var b=new Array(64).fill('');
  for(var r=0;r<8;r++){
    var row=START[r];
    for(var c=0;c<8;c++) b[r*8+c]=row?row[c]:'';
  }
  GS={ b:b, turn:0, over:false, winner:-1, ep:-1, castle:{ wk:true,wq:true,bk:true,bq:true } };
  return GS;
}
function white(p){ return p && p===p.toUpperCase(); }
function sideOf(p){ return p ? (white(p)?0:1) : -1; }
function inB(r,c){ return r>=0&&r<8&&c>=0&&c<8; }

function genMoves(b, pl, ep, castle){
  var out=[];
  var dirs={ n:[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],
             b:[[-1,-1],[-1,1],[1,-1],[1,1]], r:[[-1,0],[1,0],[0,-1],[0,1]] };
  for(var i=0;i<64;i++){
    var p=b[i]; if(!p || sideOf(p)!==pl) continue;
    var k=p.toLowerCase(), r=(i/8)|0, c=i%8;
    if(k==='p'){
      var d = pl===0 ? -1 : 1;
      var startRow = pl===0 ? 6 : 1, promoRow = pl===0 ? 0 : 7;
      var r1=r+d;
      if(inB(r1,c) && !b[r1*8+c]){
        pushPawn(out,i,r1*8+c,pl,promoRow);
        if(r===startRow && !b[(r+2*d)*8+c]) out.push({from:i,to:(r+2*d)*8+c,pawn2:true});
      }
      [[d,-1],[d,1]].forEach(function(dd){
        var rr=r+dd[0], cc=c+dd[1];
        if(!inB(rr,cc)) return;
        var t=b[rr*8+cc];
        if(t && sideOf(t)!==pl) pushPawn(out,i,rr*8+cc,pl,promoRow);
        else if(!t && rr*8+cc===ep) out.push({from:i,to:rr*8+cc,ep:true});
      });
    } else if(k==='n' || k==='k'){
      var set = k==='n' ? dirs.n : [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
      set.forEach(function(dd){
        var rr=r+dd[0], cc=c+dd[1];
        if(!inB(rr,cc)) return;
        var t=b[rr*8+cc];
        if(t && sideOf(t)===pl) return;
        out.push({from:i,to:rr*8+cc});
      });
    } else {
      var dd2 = k==='b'?dirs.b : k==='r'?dirs.r : dirs.b.concat(dirs.r);
      dd2.forEach(function(dv){
        var rr=r+dv[0], cc=c+dv[1];
        while(inB(rr,cc)){
          var t=b[rr*8+cc];
          if(t && sideOf(t)===pl) break;
          out.push({from:i,to:rr*8+cc});
          if(t) break;
          rr+=dv[0]; cc+=dv[1];
        }
      });
    }
  }
  /* castling */
  if(castle){
    var base = pl===0 ? 7 : 0;
    var kingSq = base*8+4;
    if(b[kingSq] && b[kingSq].toLowerCase()==='k' && sideOf(b[kingSq])===pl){
      var kSide = pl===0?castle.wk:castle.bk, qSide = pl===0?castle.wq:castle.bq;
      if(kSide && !b[base*8+5] && !b[base*8+6] && !attacked(b,kingSq,1-pl) && !attacked(b,base*8+5,1-pl))
        out.push({from:kingSq,to:base*8+6,castle:'k'});
      if(qSide && !b[base*8+1] && !b[base*8+2] && !b[base*8+3] && !attacked(b,kingSq,1-pl) && !attacked(b,base*8+3,1-pl))
        out.push({from:kingSq,to:base*8+2,castle:'q'});
    }
  }
  return out;
}
function pushPawn(out,from,to,pl,promoRow){
  var r=(to/8)|0;
  if(r===promoRow) out.push({from:from,to:to,promo:'q'});
  else out.push({from:from,to:to});
}
function attacked(b, sq, by){
  var r=(sq/8)|0, c=sq%8;
  var pawnDir = by===0 ? 1 : -1;  /* البيض بيتحرك لفوق، فبتهدد من تحت */
  var pr = r + pawnDir;
  if(inB(pr,c-1)){ var t=b[pr*8+c-1]; if(t && sideOf(t)===by && t.toLowerCase()==='p') return true; }
  if(inB(pr,c+1)){ var t2=b[pr*8+c+1]; if(t2 && sideOf(t2)===by && t2.toLowerCase()==='p') return true; }
  var kn=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for(var i=0;i<8;i++){
    var rr=r+kn[i][0], cc=c+kn[i][1];
    if(!inB(rr,cc)) continue;
    var t3=b[rr*8+cc];
    if(t3 && sideOf(t3)===by && t3.toLowerCase()==='n') return true;
  }
  var dirs=[[-1,-1],[-1,1],[1,-1],[1,1]];
  for(var d=0;d<4;d++){
    var rr2=r+dirs[d][0], cc2=c+dirs[d][1];
    while(inB(rr2,cc2)){
      var t4=b[rr2*8+cc2];
      if(t4){
        if(sideOf(t4)===by){ var k=t4.toLowerCase(); if(k==='b'||k==='q') return true; }
        break;
      }
      rr2+=dirs[d][0]; cc2+=dirs[d][1];
    }
  }
  var dirs2=[[-1,0],[1,0],[0,-1],[0,1]];
  for(var d2=0;d2<4;d2++){
    var rr3=r+dirs2[d2][0], cc3=c+dirs2[d2][1];
    while(inB(rr3,cc3)){
      var t5=b[rr3*8+cc3];
      if(t5){
        if(sideOf(t5)===by){ var k2=t5.toLowerCase(); if(k2==='r'||k2==='q') return true; }
        break;
      }
      rr3+=dirs2[d2][0]; cc3+=dirs2[d2][1];
    }
  }
  for(var a=-1;a<=1;a++) for(var bq=-1;bq<=1;bq++){
    if(!a && !bq) continue;
    var rr4=r+a, cc4=c+bq;
    if(!inB(rr4,cc4)) continue;
    var t6=b[rr4*8+cc4];
    if(t6 && sideOf(t6)===by && t6.toLowerCase()==='k') return true;
  }
  return false;
}
function findKing(b, pl){
  var want = pl===0 ? 'K':'k';
  for(var i=0;i<64;i++) if(b[i]===want) return i;
  return -1;
}
function inCheck(b, pl){
  var k=findKing(b,pl);
  return k>=0 && attacked(b,k,1-pl);
}
function doMove(b, mv, pl){
  var nb=b.slice(), p=nb[mv.from];
  nb[mv.from]='';
  if(mv.ep){ var capSq = mv.to + (pl===0? 8 : -8); nb[capSq]=''; }
  nb[mv.to]= mv.promo ? (pl===0?'Q':'q') : p;
  if(mv.castle==='k'){ var base=pl===0?7:0; nb[base*8+5]=nb[base*8+7]; nb[base*8+7]=''; }
  if(mv.castle==='q'){ var base2=pl===0?7:0; nb[base2*8+3]=nb[base2*8+0]; nb[base2*8+0]=''; }
  return nb;
}
function legalMoves(pl){
  var all=genMoves(GS.b, pl, GS.ep, GS.castle);
  var out=[];
  for(var i=0;i<all.length;i++){
    var nb=doMove(GS.b, all[i], pl);
    if(!inCheck(nb, pl)) out.push(all[i]);
  }
  return out;
}
function applyMove(mv, pl){
  var moving=GS.b[mv.from];
  if(mv.ep) GS.ep = -1;
  else GS.ep = (moving.toLowerCase()==='p' && Math.abs((mv.to>>3)-(mv.from>>3))===2) ? (mv.from + mv.to)/2 : -1;
  if(mv.castle==='k'){ GS.castle[pl===0?'wk':'bk']=false; }
  if(mv.castle==='q'){ GS.castle[pl===0?'wq':'bq']=false; }
  if(moving.toLowerCase()==='k'){ GS.castle[pl===0?'wk':'bk']=false; GS.castle[pl===0?'wq':'bq']=false; }
  GS.b = doMove(GS.b, mv, pl);
  return GS;
}
var VAL={ p:1,n:3,b:3.2,r:5,q:9,k:0 };
function evaluate(b, pl){
  var s=0;
  for(var i=0;i<64;i++){
    var p=b[i]; if(!p) continue;
    var v=VAL[p.toLowerCase()];
    var r=(i/8)|0;
    if(p.toLowerCase()==='p') v += (white(p)? (6-r):r)*0.05;
    s += sideOf(p)===pl ? v : -v;
  }
  return s;
}
function bestMove(pl, depth){
  depth=depth||2;
  var ms=legalMoves(pl);
  if(!ms.length) return null;
  var best=null, bestScore=-1e9;
  for(var i=0;i<ms.length;i++){
    var nb=doMove(GS.b, ms[i], pl);
    var sc;
    if(depth<=1) sc=evaluate(nb,pl);
    else {
      var opp=1-pl, om=genMoves(nb,opp,-1,{wk:true,wq:true,bk:true,bq:true});
      if(!om.length) sc = inCheck(nb,opp) ? 99 : 0;
      else {
        var worst=1e9;
        for(var j=0;j<om.length;j++){
          var nb2=doMove(nb, om[j], opp);
          if(inCheck(nb2,opp)) continue;
          var v=evaluate(nb2,pl);
          if(v<worst) worst=v;
        }
        sc = worst===1e9 ? evaluate(nb,pl) : worst;
      }
    }
    sc += Math.random()*0.05;
    if(sc>bestScore){ bestScore=sc; best=ms[i]; }
  }
  return best;
}
function humanPlay(mv){
  if(!GS||GS.over||GS.turn!==0) return false;
  applyMove(mv,0); layout(); paintHud();
  if(!legalMoves(1).length){ GS.over=true; GS.winner= inCheck(GS.b,1)?0:-1; paintHud(); return true; }
  GS.turn=1; paintHud();
  setTimeout(aiTurn, 480);
  return true;
}
function aiTurn(){
  if(!GS||GS.over||GS.turn!==1) return;
  var mv=bestMove(1,2);
  if(!mv){ GS.over=true; GS.winner= inCheck(GS.b,1)?0:-1; paintHud(); return; }
  applyMove(mv,1); layout(); paintHud();
  if(!legalMoves(0).length){ GS.over=true; GS.winner= inCheck(GS.b,0)?1:-1; paintHud(); return; }
  GS.turn=0; paintHud();
}
function selfTest(n){
  var res={ games:0, stuck:0, mates:0, draws:0, maxMoves:0, total:0 };
  for(var g=0; g<(n||10); g++){
    newGame();
    var moves=0, guard=0;
    while(!GS.over && guard++<300){
      var pl=GS.turn;
      var ms=legalMoves(pl);
      if(!ms.length){ GS.over=true; GS.winner= inCheck(GS.b,pl)?1-pl:-1; break; }
      var mv = pl===1 ? bestMove(1,1) : ms[(Math.random()*ms.length)|0];
      applyMove(mv, pl); moves++;
      GS.turn=1-pl;
    }
    if(!GS.over) res.stuck++;
    if(GS.over && GS.winner>=0) res.mates++; else if(GS.over) res.draws++;
    res.games++; res.total+=moves; if(moves>res.maxMoves) res.maxMoves=moves;
  }
  res.avg=Math.round(res.total/Math.max(1,res.games));
  return res;
}

/* ---------- لمس ---------- */
var PICK={ from:-1, moves:[] };
function clearPick(){
  PICK.from=-1; PICK.moves=[];
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); render(); }
}
function markSquare(i,color){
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
  var ms=legalMoves(0).filter(function(m){ return m.from===i; });
  if(!ms.length){ clearPick(); return; }
  PICK.from=i; PICK.moves=ms;
  if(B.pickG){ while(B.pickG.children.length) B.pickG.remove(B.pickG.children[0]); }
  markSquare(i,0xF3C56A);
  var seen={};
  ms.forEach(function(m){ if(seen[m.to]) return; seen[m.to]=1; markSquare(m.to,0x7BFFA8); });
  render();
}

window.Chess3D={ showcase:function(only){ try{
    if(B.pieces){ while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]); }
    var order=['r','n','b','q','k','p'];
    if(only){ var g=makePiece(only,true); g.position.set(squareX(4), 0.13, squareZ(4)); B.pieces.add(g);
      B.cam.position.set(0.9, 1.5, 2.6); B.cam.lookAt(squareX(4), 0.55, squareZ(4)); }
    else { for(var i=0;i<6;i++){ var h=makePiece(order[i], i<5); h.position.set(squareX(i+1), 0.13, squareZ(6)); B.pieces.add(h); }
      B.cam.position.set(0, 2.2, 6.2); B.cam.lookAt(0, 0.66, 0.40); }
    B.cam.updateProjectionMatrix(); render(); return 'ok'; }catch(e){ return 'e'+e.message } },
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  build:build, mount:mount, start:start, selfTest:selfTest,
  gameState:function(){ return GS?{ turn:GS.turn, over:GS.over, winner:GS.winner, check:inCheck(GS.b,GS.turn) }:null; },
  moves:function(pl){ return legalMoves(typeof pl==='number'?pl:0); },
  play:function(f,t){ var mv=legalMoves(0).filter(function(m){ return m.from===f&&m.to===t; })[0]; return mv?humanPlay(mv):false; },
  autoPlay:function(){ if(!GS||GS.turn!==0) return 'noturn'; var mv=bestMove(0,1); if(!mv) return 'none'; humanPlay(mv); return 'ok'; },
  tap:onTapBoard, pick:PICK,
  hudText:function(){ return HUD?HUD.innerText.replace(/\n+/g,' | '):'no'; },
  info:function(){ return { ready:B.ready, pieces:B.pieces?B.pieces.children.length:0 }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'chess3d', name:'شطرنج 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M9 21h6M10 18h4l-1-6h-2zM8 12h8l-1-2H9zM12 8V4M10 5h4"/></svg>',
      tagline:'لوح 8×8 · 32 قطعة رخام',
      mount: mount
    });
  }
}catch(e){}
})();
