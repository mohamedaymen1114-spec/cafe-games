/* لودو 3D — لوح كامل مالي الشاشة، بيوت، قطع meeple حقيقية من GLB، وزهر 3D حقيقي.
   القواعد: ٥٢ خانة، ٥ خانات بيت ملونة، ٤ قطع لكل لاعب. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null, pieces:null };
var C=0.5, N=15, BOARD=C*N;
var TRACK=[[6,1],[6,2],[6,3],[6,4],[6,5],[5,6],[4,6],[3,6],[2,6],[1,6],[0,6],[0,7],
 [0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[6,9],[6,10],[6,11],[6,12],[6,13],[6,14],[7,14],
 [8,14],[8,13],[8,12],[8,11],[8,10],[8,9],[9,8],[10,8],[11,8],[12,8],[13,8],[14,8],[14,7],
 [14,6],[13,6],[12,6],[11,6],[10,6],[9,6],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0],[7,0],[6,0]];
var START=[0,13,26,39];
var HOME_COL=[[[7,1],[7,2],[7,3],[7,4],[7,5]],[[1,7],[2,7],[3,7],[4,7],[5,7]],
 [[7,13],[7,12],[7,11],[7,10],[7,9]],[[13,7],[12,7],[11,7],[10,7],[9,7]]];
var YARD=[[[1,1],[1,4],[4,1],[4,4]],[[1,10],[1,13],[4,10],[4,13]],
 [[10,10],[10,13],[13,10],[13,13]],[[10,1],[10,4],[13,1],[13,4]]];
var YARD_BOX=[[0,0],[9,0],[9,9],[0,9]];
var COLORS=[0xC1121F,0x1B7A3E,0xE0A21A,0x14309E];   /* أحمر، أخضر، أصفر، أزرق ملكي */
var NAMES=['أنت','أخضر','أصفر','أزرق'];

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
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
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); t.anisotropy=4; return t; }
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

/* ---------- موديلات GLB ---------- */
var GL={ ready:false, loading:false, geo:{}, mat:{}, err:null };
function parseGLB(buf, into, cb){
  var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
  while(off<len){
    var clen=dv.getUint32(off,true), ct=dv.getUint32(off+4,true); off+=8;
    if(ct===0x4E4F534A) json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off,clen)));
    else if(ct===0x004E4942) bin=buf.slice(off,off+clen);
    off+=clen;
  }
  into.json=json; into.bin=bin; cb();
}
function accArr(g, ai){
  var a=g.json.accessors[ai], bv=g.json.bufferViews[a.bufferView];
  var start=(bv.byteOffset||0)+(a.byteOffset||0);
  var per={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type];
  var Arr={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType];
  var esz=Arr.BYTES_PER_ELEMENT, stride=bv.byteStride||0;
  if(!stride || stride===per*esz) return new Arr(g.bin, start, a.count*per);
  var out=new Arr(a.count*per), dv=new DataView(g.bin);
  for(var i=0;i<a.count;i++) for(var j=0;j<per;j++){ var o=start+i*stride+j*esz;
    out[i*per+j]= Arr===Float32Array?dv.getFloat32(o,true): Arr===Uint32Array?dv.getUint32(o,true): Arr===Uint16Array?dv.getUint16(o,true): dv.getUint8(o); }
  return out;
}
function glbGeoByName(g, re){
  for(var i=0;i<g.json.nodes.length;i++){
    var n=g.json.nodes[i]; if(n.mesh==null) continue;
    var nm=String(n.name||g.json.meshes[n.mesh].name||'');
    if(!re.test(nm)) continue;
    var prim=g.json.meshes[n.mesh].primitives[0]; if(!prim||prim.attributes.POSITION==null) continue;
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(accArr(g,prim.attributes.POSITION),3));
    if(prim.attributes.NORMAL!=null) geo.setAttribute('normal', new THREE.BufferAttribute(accArr(g,prim.attributes.NORMAL),3));
    if(prim.attributes.TEXCOORD_0!=null) geo.setAttribute('uv', new THREE.BufferAttribute(accArr(g,prim.attributes.TEXCOORD_0),2));
    if(prim.indices!=null) geo.setIndex(new THREE.BufferAttribute(accArr(g,prim.indices),1));
    if(prim.attributes.NORMAL==null) geo.computeVertexNormals();
    geo.computeBoundingBox();
    return geo;
  }
  return null;
}
function glbGeo(g){
  for(var i=0;i<g.json.nodes.length;i++){
    var n=g.json.nodes[i]; if(n.mesh==null) continue;
    var prim=g.json.meshes[n.mesh].primitives[0]; if(!prim||prim.attributes.POSITION==null) continue;
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(accArr(g,prim.attributes.POSITION),3));
    if(prim.attributes.NORMAL!=null) geo.setAttribute('normal', new THREE.BufferAttribute(accArr(g,prim.attributes.NORMAL),3));
    if(prim.attributes.TEXCOORD_0!=null) geo.setAttribute('uv', new THREE.BufferAttribute(accArr(g,prim.attributes.TEXCOORD_0),2));
    if(prim.indices!=null) geo.setIndex(new THREE.BufferAttribute(accArr(g,prim.indices),1));
    if(prim.attributes.NORMAL==null) geo.computeVertexNormals();
    geo.computeBoundingBox();
    g.matIdx=prim.material;
    return geo;
  }
  return null;
}
function glbTex(g, ti){
  try{
    var t=g.json.textures[ti]; if(!t||t.source==null) return null;
    var img=g.json.images[t.source]; if(!img||img.bufferView==null) return null;
    var bv=g.json.bufferViews[img.bufferView];
    var bytes=new Uint8Array(g.bin, bv.byteOffset||0, bv.byteLength);
    var url=URL.createObjectURL(new Blob([bytes],{type:img.mimeType||'image/png'}));
    var t2=new THREE.TextureLoader().load(url, function(){ try{ render(); }catch(e){} });
    t2.flipY=false; t2.colorSpace=THREE.SRGBColorSpace; return t2;
  }catch(e){ return null; }
}
function glbMat(g){
  var md=(g.json.materials&&g.json.materials[g.matIdx])||{};
  var pbr=md.pbrMetallicRoughness||{};
  var col=pbr.baseColorFactor||[1,1,1,1];
  var o={ color:new THREE.Color(col[0],col[1],col[2]), metalness:pbr.metallicFactor==null?0.1:pbr.metallicFactor,
          roughness:pbr.roughnessFactor==null?0.6:pbr.roughnessFactor, envMapIntensity:0.85 };
  if(pbr.baseColorTexture) o.map=glbTex(g, pbr.baseColorTexture.index);
  return new THREE.MeshStandardMaterial(o);
}
function cropOne(geo){
  /* الموديل ورقة فيها أكتر من ميبِل — نقص ميبِل واحد بس */
  var g2=geo.index?geo.toNonIndexed():geo;
  var pos=g2.attributes.position, nrm=g2.attributes.normal;
  var minX=1e9,minZ=1e9;
  for(var i=0;i<pos.count;i++){ var x=pos.getX(i), z=pos.getZ(i); if(x<minX)minX=x; if(z<minZ)minZ=z; }
  var limX=minX+0.0156, limZ=minZ+0.0298, P=[], N=[];
  for(var t=0;t+2<pos.count;t+=3){
    var cx=(pos.getX(t)+pos.getX(t+1)+pos.getX(t+2))/3;
    var cz=(pos.getZ(t)+pos.getZ(t+1)+pos.getZ(t+2))/3;
    if(cx<limX && cz<limZ){
      for(var k2=0;k2<3;k2++){ P.push(pos.getX(t+k2),pos.getY(t+k2),pos.getZ(t+k2)); if(nrm) N.push(nrm.getX(t+k2),nrm.getY(t+k2),nrm.getZ(t+k2)); }
    }
  }
  var ng=new THREE.BufferGeometry();
  ng.setAttribute('position', new THREE.Float32BufferAttribute(P,3));
  if(N.length) ng.setAttribute('normal', new THREE.Float32BufferAttribute(N,3));
  ng.computeBoundingBox();
  return ng;
}
function loadModels(cb){
  if(GL.ready||GL.loading){ if(cb)cb(); return; }
  GL.loading=true;
  var files={ meeple:'assets/models/meeple.glb' };
  var left=1;
  Object.keys(files).forEach(function(k){
    fetch(files[k]).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); })
    .then(function(buf){
      var g={};
      parseGLB(buf, g, function(){
        var geo = glbGeo(g);
        if(geo && k==='meeple'){ try{ geo=cropOne(geo); }catch(e){ GL.err='crop:'+e.message; } }
        if(geo){ GL.geo[k]=geo; GL.mat[k]=glbMat(g); }
        if(--left===0){ GL.ready=!!GL.geo.meeple; if(cb)cb(); }
      });
    }).catch(function(e){ GL.err=String(e&&e.message||e); if(--left===0){ if(cb)cb(); } });
  });
}

/* ---------- المشهد ---------- */
var MAT={}, GEO={};
function buildMats(){
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x4E2E16, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.rail=new THREE.MeshPhysicalMaterial({ color:0x33200E, roughness:0.4, metalness:0.1, clearcoat:0.35, envMapIntensity:0.9 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.plate=new THREE.MeshPhysicalMaterial({ color:0xC9B085, roughness:0.5, clearcoat:0.25, envMapIntensity:0.6 });
  MAT.track=new THREE.MeshPhysicalMaterial({ color:0xEFE0C2, roughness:0.5, clearcoat:0.25, envMapIntensity:0.6 });
  MAT.safe=new THREE.MeshPhysicalMaterial({ color:0xB99F73, roughness:0.5, clearcoat:0.25, envMapIntensity:0.6 });
  MAT.outline=new THREE.MeshBasicMaterial({ color:0x101210, side:THREE.BackSide });
  MAT.rim=new THREE.MeshStandardMaterial({ color:0x6B5A3E, roughness:0.7, metalness:0.0 });
  MAT.col=[];
  for(var i=0;i<4;i++) MAT.col.push(new THREE.MeshPhysicalMaterial({ color:COLORS[i], roughness:0.38, clearcoat:0.4, clearcoatRoughness:0.3, envMapIntensity:0.9 }));
  MAT.tok=[];
  for(var j=0;j<4;j++){ var c0=new THREE.Color(COLORS[j]); c0.multiplyScalar(0.62);
    MAT.tok.push(new THREE.MeshPhysicalMaterial({ color:c0, roughness:0.3, clearcoat:0.5, clearcoatRoughness:0.25, envMapIntensity:1.0 })); }
  MAT.dice=new THREE.MeshPhysicalMaterial({ color:0xFAF6EC, roughness:0.4, clearcoat:0.35, envMapIntensity:0.8 });
}
function cx(col){ return (col-(N-1)/2)*C; }
function cz(row){ return (row-(N-1)/2)*C; }
function contactShadow(size){
  if(!contactShadow.tex){
    var N2=128, c=cv(N2,N2), g=c.getContext('2d');
    var gr=g.createRadialGradient(N2/2,N2/2,2,N2/2,N2/2,N2/2);
    gr.addColorStop(0,'rgba(0,0,0,0.42)'); gr.addColorStop(0.6,'rgba(0,0,0,0.16)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,N2,N2); contactShadow.tex=new THREE.CanvasTexture(c);
  }
  var m=new THREE.Mesh(new THREE.PlaneGeometry(size,size), new THREE.MeshBasicMaterial({map:contactShadow.tex, transparent:true, depthWrite:false}));
  m.rotation.x=-Math.PI/2; m.position.y=0.004; m.renderOrder=1; return m;
}
var BOARD_TOP=0.16;
function fitCam(cam, W, H){
  var fov=38*Math.PI/180, vh=2*Math.tan(fov/2);
  var aspect=(W||900)/(H||480);
  var dV=(BOARD*1.16)/vh;                 /* الكادر بالطول */
  var dW=(BOARD*1.10)/(vh*aspect);        /* الكادر بالعرض */
  var d=Math.max(dV,dW);
  cam.aspect=aspect;
  cam.position.set(0, d*0.74, d*0.68);
  cam.lookAt(0,0,0.05);
  cam.updateProjectionMatrix();
}
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false); ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E6B4B); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(38, W/H, 0.1, 140);
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(60,60), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.02; felt.receiveShadow=true; scene.add(felt);

  /* قاعدة خشب + حرف */
  var slab=new THREE.Mesh(new THREE.BoxGeometry(BOARD+1.5,0.36,BOARD+1.5), MAT.rail);
  slab.position.y=-0.14; slab.castShadow=true; slab.receiveShadow=true; scene.add(slab);
  var top=new THREE.Mesh(new THREE.BoxGeometry(BOARD+0.5,0.14,BOARD+0.5), MAT.plate);
  top.position.y=0.06; top.receiveShadow=true; top.castShadow=true; scene.add(top);
  /* شريط دهبي حوالين اللوح */
  [[0,(BOARD+0.5)/2+0.02],[0,-(BOARD+0.5)/2-0.02]].forEach(function(e){
    var b=new THREE.Mesh(new THREE.BoxGeometry(BOARD+0.6,0.03,0.05), MAT.gold);
    b.position.set(e[0],0.135,e[1]); scene.add(b);
  });
  [[(BOARD+0.5)/2+0.02,0],[-(BOARD+0.5)/2-0.02,0]].forEach(function(e){
    var b=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.03,BOARD+0.6), MAT.gold);
    b.position.set(e[0],0.135,e[1]); scene.add(b);
  });

  /* بيوت اللاعبين */
  for(var p=0;p<4;p++){
    var yb=YARD_BOX[p];
    var plate=new THREE.Mesh(new THREE.BoxGeometry(C*6,C*0.06,C*6), MAT.col[p]);
    plate.position.set(cx(yb[0]+2.5), 0.14, cz(yb[1]+2.5)); plate.receiveShadow=true; scene.add(plate);
    var inner=new THREE.Mesh(new THREE.BoxGeometry(C*3.9,C*0.07,C*3.9), MAT.plate);
    inner.position.set(cx(yb[0]+2.5), 0.15, cz(yb[1]+2.5)); inner.receiveShadow=true; scene.add(inner);
  }
  /* المسار: ٥٢ خانة */
  var cellGeo=new THREE.BoxGeometry(C*0.94,C*0.05,C*0.94);
  var SAFE=[0,8,13,21,26,34,39,47];
  for(var t=0;t<TRACK.length;t++){
    var r=TRACK[t][0], c=TRACK[t][1];
    var rim=new THREE.Mesh(new THREE.BoxGeometry(C*0.98,C*0.03,C*0.98), MAT.rim);
    rim.position.set(cx(c),0.135,cz(r)); scene.add(rim);
    var m=new THREE.Mesh(cellGeo, SAFE.indexOf(t)>=0?MAT.safe:MAT.track);
    m.position.set(cx(c),0.152,cz(r)); m.receiveShadow=true; scene.add(m);
    for(var q=0;q<4;q++) if(START[q]===t){
      var sm=new THREE.Mesh(new THREE.BoxGeometry(C*0.99,C*0.06,C*0.99), MAT.col[q]);
      sm.position.set(cx(c),0.178,cz(r)); sm.receiveShadow=true; scene.add(sm);
    }
  }
  /* أعمدة البيت الملونة */
  for(var q2=0;q2<4;q2++) for(var h=0;h<5;h++){
    var hc=HOME_COL[q2][h];
    var hm=new THREE.Mesh(cellGeo, MAT.col[q2]);
    hm.position.set(cx(hc[1]),0.145,cz(hc[0])); hm.receiveShadow=true; scene.add(hm);
  }
  /* المربع الوسط: ٤ مثلثات */
  var ctrY=0.155, S=C*3/2;
  for(var q3=0;q3<4;q3++){
    var sh=new THREE.Shape();
    sh.moveTo(0,0);
    var ang=q3*Math.PI/2;
    sh.lineTo(Math.cos(ang-Math.PI/4)*S*1.42, Math.sin(ang-Math.PI/4)*S*1.42);
    sh.lineTo(Math.cos(ang+Math.PI/4)*S*1.42, Math.sin(ang+Math.PI/4)*S*1.42);
    sh.lineTo(0,0);
    var g3=new THREE.ExtrudeGeometry(sh,{depth:0.03,bevelEnabled:false});
    var tri=new THREE.Mesh(g3, MAT.col[(q3+3)%4]);
    tri.rotation.x=-Math.PI/2; tri.position.set(0,ctrY,0); tri.receiveShadow=true; scene.add(tri);
  }

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.9));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.2));
  var key=new THREE.SpotLight(0xFFE7C4,190,52,Math.PI/4.2,0.45,1.2);
  key.position.set(-7,10.5,6.5); key.target.position.set(0,0,0.2);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=40; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.3); fill.position.set(8,6,-4); scene.add(fill);
  var top2=new THREE.DirectionalLight(0xFFF1DC,0.28); top2.position.set(0.8,15,2.2);
  top2.castShadow=true; top2.shadow.mapSize.set(2048,2048); top2.shadow.radius=6; top2.shadow.bias=-0.0004;
  top2.shadow.camera.left=-8; top2.shadow.camera.right=8; top2.shadow.camera.top=8; top2.shadow.camera.bottom=-8;
  top2.shadow.camera.near=2; top2.shadow.camera.far=40; scene.add(top2);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true;
  B.pieces=new THREE.Group(); scene.add(B.pieces);
  B.dice=new THREE.Group(); scene.add(B.dice);
  layout(); render();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ window.removeEventListener('resize',onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam, W, H); render();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }

/* ---------- الحالة ---------- */
/* tok: -1 = في البيت، 0..50 = على المسار (نسبة للاعب)، 51..55 = عمود البيت، 56 = وصل */
var GS=null;
function newGame(){
  GS={ turn:0, dice:0, rolled:false, over:false, winner:-1,
       t:[[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1],[-1,-1,-1,-1]] };
  return GS;
}
function posOf(p, ti){
  var v=GS.t[p][ti];
  if(v<0) return { kind:'yard', spot:YARD[p][ti] };
  if(v<=50){ var idx=(START[p]+v)%52; return { kind:'track', cell:TRACK[idx] }; }
  if(v<=55){ return { kind:'home', cell:HOME_COL[p][v-51] }; }
  return { kind:'done', cell:HOME_COL[p][4] };
}
function canMove(p, v, d){
  if(v<0) return d===6;
  if(v>=56) return false;
  var nv=v+d; return nv<=56;
}
function legal(p, d){
  var out=[];
  for(var i=0;i<4;i++) if(canMove(p,GS.t[p][i],d)) out.push(i);
  return out;
}
function capture(p, ti){
  var me=posOf(p,ti);
  if(me.kind==='track'){
    for(var q=0;q<4;q++){ if(q===p) continue;
      for(var j=0;j<4;j++){
        var o=GS.t[q][j]; if(o<0||o>50) continue;
        var oc=TRACK[(START[q]+o)%52];
        if(oc[0]===me.cell[0] && oc[1]===me.cell[1]) GS.t[q][j]=-1;
      }
    }
  }
  var done=GS.t[p].every(function(v2){ return v2>=56; });
  if(done){ GS.over=true; GS.winner=p; }
  return true;
}
/* الحركة خطوة خطوة على المسار */
function applyMove(p, ti, d, cb){
  var v=GS.t[p][ti];
  var from = (v<0) ? 0 : v;
  var steps = d, i=0;
  function tick(){
    if(i>=steps){ capture(p,ti); layout(); paintHud(); if(cb)cb(); return; }
    i++; GS.t[p][ti]=Math.min(56, from+i); layout(); setTimeout(tick, 105);
  }
  if(v<0){ GS.t[p][ti]=0; layout(); paintHud(); if(cb)cb(); return; }  /* الدخول = خانة البداية الملونة */
  tick();
}
function rollDice(){ return 1+Math.floor(Math.random()*6); }

/* ---------- الرسم ---------- */
var TOK_SCALE=null;
function makeToken(p){
  var g=new THREE.Group();
  if(false && GL.ready && GL.geo.meeple){   /* الميبِل اتقفل: القص الهندسي كسر الشكل — رجعنا البيدق */
    var geo=GL.geo.meeple;
    if(!TOK_SCALE){
      var bb=geo.boundingBox;
      geo.rotateX(-Math.PI/2);                 /* الميبل جاي نايم — نوقفه على رجليه */
      geo.computeBoundingBox(); bb=geo.boundingBox;
      var hh=bb.max.y-bb.min.y;
      var k=(C*1.40)/hh;                       /* طول الميبِل ≈ ١.٣ خانة */
      geo.scale(k,k,k);
      geo.computeBoundingBox();
      var bb2=geo.boundingBox;
      geo.translate(-(bb2.max.x+bb2.min.x)/2, -bb2.min.y, -(bb2.max.z+bb2.min.z)/2);
      geo.computeBoundingBox();
      TOK_SCALE=true;
    }
    var m=new THREE.Mesh(geo, MAT.tok[p]);
    m.castShadow=true; m.receiveShadow=true; g.add(m);
  } else {
    var cone=new THREE.Mesh(new THREE.ConeGeometry(C*0.28,C*0.7,20), MAT.tok[p]);
    cone.position.y=C*0.35; cone.castShadow=true; g.add(cone);
  }
  g.add(contactShadow(C*0.72));
  return g;
}
function layout(){
  if(!B.pieces||!GS) return;
  while(B.pieces.children.length) B.pieces.remove(B.pieces.children[0]);
  for(var p=0;p<4;p++) for(var i=0;i<4;i++){
    var ps=posOf(p,i);
    if(ps.kind==='done' && GS.t[p][i]>=56){ /* فوق في نص البيت */ }
    var tok=makeToken(p);
    var cell=ps.cell || ps.spot;
    var jx=0, jz=0;
    if(ps.kind==='yard'){
      var yb=YARD_BOX[p], i2=i;
      var ox=[1.55,1.55,3.45,3.45][i2], oz=[1.55,3.45,1.55,3.45][i2];
      tok.position.set(cx(yb[0]+ox), BOARD_TOP, cz(yb[1]+oz));
      B.pieces.add(tok); continue;
    }
    tok.position.set(cx(cell[1]), BOARD_TOP, cz(cell[0]));
    if(ps.kind==='done'){ tok.position.set(cx(7)+ (p===0?-0.28:p===2?0.28:0), BOARD_TOP, cz(7)+(p===1?-0.28:p===3?0.28:0)); }
    B.pieces.add(tok);
  }
  render();
}
function makeDie(){
  if(!B.dice) return;
  while(B.dice.children.length) B.dice.remove(B.dice.children[0]);
  var g=new THREE.Group();
  var S=C*1.25;
  var body=new THREE.Mesh(new THREE.BoxGeometry(S,S,S), MAT.dice);
  body.castShadow=true; body.receiveShadow=true; g.add(body);
  /* العيون */
  var pipGeo=new THREE.SphereGeometry(S*0.075,12,10);
  var pipMat=new THREE.MeshPhysicalMaterial({ color:0x14171A, roughness:0.35, clearcoat:0.5, envMapIntensity:0.6 });
  var d=S*0.5+0.001, o=S*0.22;
  var FACES=[
    {n:[0,0,1], v:1, p:[[0,0]]},
    {n:[0,0,-1],v:6, p:[[-o,-o],[o,-o],[-o,o],[o,o],[0,0],[0,0]]},
    {n:[1,0,0], v:3, p:[[-o,-o],[0,0],[o,o]]},
    {n:[-1,0,0],v:4, p:[[-o,-o],[o,-o],[-o,o],[o,o]]},
    {n:[0,1,0], v:2, p:[[-o,-o],[o,o]]},
    {n:[0,-1,0],v:5, p:[[-o,-o],[o,-o],[-o,o],[o,o],[0,0]]}
  ];
  FACES.forEach(function(f){
    var n=f.n;
    f.p.forEach(function(pt){
      var m=new THREE.Mesh(pipGeo, pipMat);
      if(n[2]!==0){ m.position.set(pt[0], pt[1], n[2]*d); }
      else if(n[0]!==0){ m.position.set(n[0]*d, pt[0], pt[1]); }
      else { m.position.set(pt[0], n[1]*d, pt[1]); }
      g.add(m);
    });
  });
  g.add(contactShadow(S*1.5));
  g.position.set(cx(7)+C*1.1, BOARD_TOP+0.02, cz(7)+C*0.2);
  g.rotation.y=0.6;
  B.dice.add(g);
  B.dieMesh=g;
  render();
}
function setDieFace(v){
  if(!B.dieMesh) return;
  var R={1:[0,0,0],2:[-Math.PI/2,0,0],3:[0,0,Math.PI/2],4:[0,0,-Math.PI/2],5:[Math.PI/2,0,0],6:[Math.PI,0,0]};
  var r=R[v]||[0,0,0];
  B.dieMesh.rotation.set(r[0]+0.08, r[1]+0.5, r[2]+0.05);
  render();
}
var HUD=null;
function hudHtml(){
  return '<div class="ld3-top"><span class="ld3-pill ld3-you">أنت <b class="ld3-me">0</b></span>'+
    '<span class="ld3-pill">الخصوم</span></div>'+
    '<div class="ld3-status">دوس الزهر</div>'+
    '<button class="ld3-roll">ارمِ الزهر</button>';
}
function paintHud(){
  if(!HUD) return;
  var me=GS.t[0].filter(function(v){ return v>=56; }).length;
  var b=HUD.querySelector('.ld3-me'); if(b) b.textContent=me;
  var st=HUD.querySelector('.ld3-status');
  if(st) st.textContent = GS.over ? (GS.winner===0?'كسبت!':'الخصم كسب') : (GS.turn===0?'دورك':'دور '+NAMES[GS.turn]);
}
function doRoll(){
  if(!GS||GS.over||GS.turn!==0||GS.rolled) return;
  GS.dice=rollDice(); GS.rolled=true;
  setDieFace(GS.dice);
  var lg=legal(0,GS.dice);
  if(!lg.length){ setTimeout(function(){ endTurn(); }, 550); }
  else if(lg.length===1 && GS.t[0][lg[0]]>=0){ applyMove(0,lg[0],GS.dice,function(){ setTimeout(endTurn,220); }); }
  paintHud();
}
function endTurn(){
  if(!GS||GS.over) return;
  GS.turn=(GS.turn+1)%4; GS.rolled=false;
  if(GS.turn===0){ paintHud(); return; }
  paintHud();
  setTimeout(aiTurn, 500);
}
function aiTurn(){
  if(!GS||GS.over||GS.turn===0) return;
  var p=GS.turn, d=rollDice(); GS.dice=d;
  setDieFace(d);
  var lg=legal(p,d);
  if(lg.length){ applyMove(p, lg[0], d, function(){ setTimeout(endTurn,240); }); }
  else setTimeout(endTurn, 420);
  paintHud();
}
function onTap(e){
  if(!GS||GS.over||GS.turn!==0) return;
  if(!GS.rolled){ doRoll(); return; }
  var r=B.ren.domElement.getBoundingClientRect();
  var nx=((e.clientX-r.left)/r.width)*2-1, ny=-((e.clientY-r.top)/r.height)*2+1;
  var ray=new THREE.Raycaster(); ray.setFromCamera({x:nx,y:ny},B.cam);
  var plane=new THREE.Plane(new THREE.Vector3(0,1,0), -BOARD_TOP);
  var hit=new THREE.Vector3();
  if(!ray.ray.intersectPlane(plane,hit)) return;
  var col=Math.round(hit.x/C+(N-1)/2), row=Math.round(hit.z/C+(N-1)/2);
  var lg=legal(0,GS.dice);
  for(var k=0;k<lg.length;k++){
    var ps=posOf(0,lg[k]); var cell=ps.cell||ps.spot;
    if(cell[0]===row && cell[1]===col){ applyMove(0,lg[k],GS.dice,function(){ setTimeout(endTurn,220); }); return; }
  }
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E6B4B';
  host.appendChild(wrap);
  var api=build(wrap);
  wrap.addEventListener('pointerup', function(e){ try{ onTap(e); }catch(err){} });
  var hud=document.createElement('div'); hud.className='ld3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS3; wrap.appendChild(st);
  hud.querySelector('.ld3-roll').addEventListener('click', function(){ doRoll(); });
  newGame(); layout(); paintHud();
  loadModels(function(){ try{ layout(); makeDie(); }catch(e){} });
  makeDie();
  return { destroy:function(){ api.destroy(); } };
}
var CSS3='<style>'+
'.ld3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.ld3-top{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:12px}'+
'.ld3-pill{background:rgba(8,20,14,.75);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.ld3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.ld3-status{position:absolute;left:0;right:0;top:56px;text-align:center;color:#EAF6EE;font-size:16px;font-weight:800;text-shadow:0 2px 6px #123}'+
'.ld3-roll{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);pointer-events:auto;border:0;border-radius:14px;padding:12px 30px;font-weight:800;font-size:17px;background:linear-gradient(180deg,#F3C56A,#D9A94C);color:#20160A;font-family:inherit}'+
'</style>';

window.Ludo3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  build:build, mount:mount,
  state:function(){ return GS?JSON.parse(JSON.stringify(GS)):null; },
  roll:doRoll,
  auto:function(){
    if(!GS||GS.over) return 'over';
    if(GS.turn!==0) return 'wait';
    var d=rollDice(); GS.dice=d; GS.rolled=true;
    var lg=legal(0,d);
    if(!lg.length){ endTurn(); return 'pass'; }
    applyMove(0,lg[0],d,function(){ setTimeout(endTurn,120); });
    return 'moved';
  },
  fastForward:function(){
    /* لعب سريع لحد ما اللعبة تخلص — للاختبار */
    var guard=0;
    while(GS && !GS.over && guard<4000){
      guard++;
      var p=GS.turn, d=rollDice(), lg=legal(p,d);
      if(lg.length){ var ti=lg[0], v=GS.t[p][ti]; GS.t[p][ti]=(v<0)?d:v+d; capture(p,ti); }
      GS.turn=(GS.turn+1)%4;
    }
    layout(); paintHud();
    return { over:GS.over, winner:GS.winner, guard:guard };
  },
  info:function(){ var th=0; try{ var g=GL.geo.meeple; if(g&&g.boundingBox) th=+(g.boundingBox.max.y-g.boundingBox.min.y).toFixed(3); }catch(e){}
    return { ready:B.ready, tokens:B.pieces?B.pieces.children.length:0, glb:GL.ready, err:GL.err, dice:!!(B.dieMesh), tokH:th, dieKids:B.dice?B.dice.children.length:0 }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'ludo3d', name:'لودو 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
      tagline:'لوح كامل · ٤ لاعبين · زهر 3D',
      mount: mount
    });
  }
}catch(e){}
})();
