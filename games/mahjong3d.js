/* ما جونغ 3D — بلاطات حقيقية على ٣ طوابق، وجوه مرسومة، وطاولة جوخ بإطار دهبي.
   نفس قواعد النسخة القديمة: تختار بلاطتين متطابقتين، والبلاطة اللي متغطّية أو محشورة مايتلمسش. */
(function(){
'use strict';
var UNITS=2;
var LAYERS=[
  { x0:0, x1:8, y0:0, y1:16 },
  { x0:2, x1:6, y0:2, y1:14 },
  { x0:3, x1:5, y0:4, y1:12 }
];
var SECONDS=180, COMBO_WINDOW=5000, SHUFFLES=3;
var TILE=1.0, TH=0.62, GAP=0.0;

var FACES=[];
['wan','pin','bam'].forEach(function(k){ for(var n=1;n<=9;n++) FACES.push({id:k+'-'+n, img:'assets/tiles/'+k+'-'+n+'.webp'}); });
['e','s','w','n'].forEach(function(w){ FACES.push({id:'wind-'+w, img:'assets/tiles/wind-'+w+'.webp'}); });
['red','green','white'].forEach(function(c){ FACES.push({id:'dragon-'+c, img:'assets/tiles/dragon-'+c+'.webp'}); });

var B={ ready:false, scene:null, cam:null, ren:null, host:null, group:null };
var S={ tiles:[], sel:null, score:0, combo:0, lastMatch:0, left:SECONDS, over:false, shuffles:SHUFFLES, seed:0, msg:'' };
var TEX={}, IMG={}, IMG_READY=false;
var HUD=null, timer=null;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function feltCanvas(){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#2F6B4A'; g.fillRect(0,0,N,N);
  for(var i=0;i<90000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.06)'; g.fillRect(Math.random()*N,Math.random()*N,1.2,1.2); }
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

var MAT={};
function buildMats(){
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x2A1709, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.ivory=new THREE.MeshPhysicalMaterial({ color:0xF3EAD2, roughness:0.42, metalness:0.0, clearcoat:0.25, envMapIntensity:0.5 });
  MAT.side=new THREE.MeshPhysicalMaterial({ color:0xE7DCC0, roughness:0.5, metalness:0.0, envMapIntensity:0.4 });
  MAT.back=new THREE.MeshPhysicalMaterial({ color:0x2F7A4F, roughness:0.55, metalness:0.0, envMapIntensity:0.4 });
  MAT.hi=new THREE.MeshStandardMaterial({ color:0xFFD98A, emissive:0x6A4A10, roughness:0.3, metalness:0.6 });
}

/* ---------- وجوه البلاطات ---------- */
function faceTex(id){
  if(TEX[id]) return TEX[id];
  var src=IMG[id];
  var ready=!!(src && src.complete && src.naturalWidth);
  var c=cv(256,256), g=c.getContext('2d');
  g.fillStyle='#F7F0DC'; g.fillRect(0,0,256,256);
  g.strokeStyle='#D9CBA6'; g.lineWidth=6; g.strokeRect(6,6,244,244);
  if(ready){ g.save(); g.translate(128,128); g.rotate(Math.PI/2); g.drawImage(src,-102,-102,204,204); g.restore(); }
  var t=new THREE.CanvasTexture(c);
  try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){}
  if(ready) TEX[id]=t;          /* مينفعش نكاش بلاطة فاضية */
  return t;
}
var STARTED=false;
function preloadFaces(cb){
  var left=FACES.length, done=false;
  FACES.forEach(function(f){
    var im=new Image();
    im.onload=function(){ IMG[f.id]=im; TEX[f.id]=null;
      if(STARTED){ try{ layout(); }catch(e){} }
      if(--left<=0 && !done){ done=true; cb(); } };
    im.onerror=function(){ if(--left<=0 && !done){ done=true; cb(); } };
    im.src=f.img;
  });
  setTimeout(function(){ if(!done){ done=true; cb(); } }, 4000);
}

/* ---------- المشهد ---------- */
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  host.appendChild(ren.domElement);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 160);
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(80,80), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.05; felt.receiveShadow=true; scene.add(felt);

  /* طاولة خشب بإطار دهبي */
  var tw=11.4, td=7.4;
  var table=new THREE.Mesh(new THREE.BoxGeometry(tw,0.5,td), MAT.wood);
  table.position.set(0,-0.28,0); table.receiveShadow=true; table.castShadow=true; scene.add(table);
  [[0,td/2-0.1,tw,0.24],[0,-td/2+0.1,tw,0.24],[-tw/2+0.1,0,0.24,td-0.4],[tw/2-0.1,0,0.24,td-0.4]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.12,r[3]), MAT.gold);
    m.position.set(r[0],-0.02,r[1]); m.castShadow=true; scene.add(m);
  });

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.95));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.2));
  var key=new THREE.SpotLight(0xFFE7C4,190,60,Math.PI/4.0,0.45,1.2);
  key.position.set(-6,14,8); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=50; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.3); fill.position.set(9,7,5); scene.add(fill);

  B.group=new THREE.Group(); scene.add(B.group);
  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  render();
  return { destroy:function(){ try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function fitCam(cam,W,H){
  var fov=40*Math.PI/180, vh=2*Math.tan(fov/2);
  var aspect=(W||900)/(H||480);
  var dV=(8.8*1.0)/vh;
  var dW=(12.9*1.0)/(vh*aspect);
  var d=Math.max(dV,dW);
  cam.aspect=aspect;
  cam.position.set(0, d*0.78, d*0.62);
  cam.lookAt(0,0.15,0);
  cam.updateProjectionMatrix();
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }

/* ---------- منطق اللعب ---------- */
function positions(){
  var out=[];
  LAYERS.forEach(function(L,k){
    for(var x=L.x0;x<=L.x1;x+=UNITS) for(var y=L.y0;y<=L.y1;y+=UNITS)
      out.push({ id:k+':'+x+':'+y, layer:k, x:x, y:y, face:null, gone:false, mesh:null });
  });
  return out;
}
function covered(t,alive){
  for(var i=0;i<alive.length;i++){ var o=alive[i];
    if(o.layer===t.layer+1 && Math.abs(o.x-t.x)<UNITS && Math.abs(o.y-t.y)<UNITS) return true; }
  return false;
}
function sideFree(t,alive){
  var L=false,R=false;
  for(var i=0;i<alive.length;i++){ var o=alive[i];
    if(o.layer!==t.layer) continue;
    if(o.y===t.y && o.x===t.x-UNITS) L=true;
    if(o.y===t.y && o.x===t.x+UNITS) R=true; }
  return !L||!R;
}
function isFree(t,alive){ return !covered(t,alive) && sideFree(t,alive); }
function rngFrom(seed){
  var s=seed>>>0;
  return { next:function(){ s=(s*1664525+1013904223)>>>0; return s/4294967296; },
           int:function(n){ return Math.floor(this.next()*n); } };
}
function deal(){
  if(!S.seed) S.seed=(Math.random()*4294967296)>>>0;
  var rr=rngFrom(S.seed);
  var tiles=positions(), pool=tiles.slice(), deck=FACES.slice();
  for(var i=deck.length-1;i>0;i--){ var j=rr.int(i+1); var tmp=deck[i]; deck[i]=deck[j]; deck[j]=tmp; }
  var nf=0;
  while(pool.length){
    var freeOnes=pool.filter(function(t){ return isFree(t,pool); });
    if(freeOnes.length<2) freeOnes=pool.slice();
    var a=freeOnes.splice(rr.int(freeOnes.length),1)[0];
    var b=freeOnes.splice(rr.int(freeOnes.length),1)[0];
    var f=deck[nf++%deck.length];
    a.face=f.id; b.face=f.id;
    pool=pool.filter(function(t){ return t!==a && t!==b; });
  }
  S.tiles=tiles; S.sel=null; S.score=0; S.combo=0; S.lastMatch=0; S.left=SECONDS; S.over=false; S.shuffles=SHUFFLES;
  S.msg='اختار بلاطتين متطابقتين';
  layout(); paintHud();
}
function worldPos(t){
  return { x:(t.y/2-4)*TILE, y:t.layer*TH, z:(t.x/2-2)*TILE };   /* اللوح بالعرض عشان يملأ الشاشة */
}
function makeTile(t){
  var p=worldPos(t);
  var g=new THREE.BoxGeometry(TILE*0.94,TH,TILE*0.94);
  var mats=[MAT.side,MAT.side,MAT.ivory,MAT.back,MAT.side,MAT.side];
  var faceMat=new THREE.MeshPhysicalMaterial({ map:faceTex(t.face), roughness:0.42, metalness:0.0, clearcoat:0.3, envMapIntensity:0.55 });
  mats[2]=faceMat;
  var m=new THREE.Mesh(g,mats);
  m.position.set(p.x,p.y+TH/2,p.z);
  m.castShadow=true; m.receiveShadow=true;
  m.userData.tile=t;
  t.mesh=m;
  return m;
}
function layout(){
  if(!B.group) return;
  while(B.group.children.length) B.group.remove(B.group.children[0]);
  S.tiles.forEach(function(t){
    if(t.gone){ t.mesh=null; return; }
    var m=makeTile(t);
    if(S.sel===t){ m.position.y+=0.14; }
    B.group.add(m);
  });
  render();
}
function faceById(id){ for(var i=0;i<FACES.length;i++) if(FACES[i].id===id) return FACES[i]; return FACES[0]; }

function tap(t){
  if(S.over) return;
  var alive=S.tiles.filter(function(x){ return !x.gone; });
  if(!isFree(t,alive)){ S.msg='البلاطة دي مقفولة'; paintHud(); return 'locked'; }
  if(S.sel===t){ S.sel=null; layout(); S.msg='اختار بلاطتين متطابقتين'; paintHud(); return 'deselect'; }
  if(!S.sel){ S.sel=t; layout(); S.msg='اختارت — دوّر على التانية'; paintHud(); return 'select'; }
  if(S.sel.face===t.face){
    var now=Date.now();
    S.combo=(now-S.lastMatch<COMBO_WINDOW)?S.combo+1:1;
    S.lastMatch=now;
    S.score+=10*S.combo;
    var a=S.sel; S.sel=null; a.gone=true; t.gone=true;
    layout(); paintHud();
    if(!S.tiles.some(function(x){ return !x.gone; })) finish('win');
    else S.msg='تمام! +'+(10*S.combo);
    return 'match';
  }
  S.msg='مش متطابقين'; S.sel=t; layout(); paintHud(); return 'mismatch';
}
function shuffleBoard(){
  if(S.over||S.shuffles<=0) return 'no';
  S.shuffles--;
  var alive=S.tiles.filter(function(t){ return !t.gone; });
  var faces=alive.map(function(t){ return t.face; });
  var rr=rngFrom((S.seed+7919*(SHUFFLES-S.shuffles+1))>>>0);
  for(var i=faces.length-1;i>0;i--){ var j=rr.int(i+1); var tmp=faces[i]; faces[i]=faces[j]; faces[j]=tmp; }
  alive.forEach(function(t,i){ t.face=faces[i]; });
  S.sel=null; layout(); paintHud();
  return 'ok';
}
function finish(outcome){
  S.over=true; if(timer){ clearInterval(timer); timer=null; }
  S.msg=(outcome==='win'?'كسبت! النقاط '+S.score:'خلص الوقت — النقاط '+S.score);
  paintHud();
}
function tick(){
  if(S.over) return;
  S.left--;
  if(S.left<=0){ S.left=0; finish('lose'); }
  paintHud();
}

/* ---------- الواجهة ---------- */
var CSS='<style>'+
'.mj3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.mj3-top{position:absolute;top:64px;   /* تحت زرار الرجوع — كان بيدفن الكارت التالت */left:0;right:0;display:flex;justify-content:center;gap:10px}'+
'.mj3-pill{background:rgba(8,20,14,.75);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.mj3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.mj3-bottom{position:absolute;bottom:12px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:8px}'+
'.mj3-msg{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:7px 18px;font-size:14px;font-weight:800}'+
'.mj3-row{display:flex;gap:8px}'+
'.mj3-btn{pointer-events:auto;border:0;border-radius:14px;padding:10px 20px;font:900 13.5px inherit;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.35)}'+
'.mj3-btn.ghost{background:rgba(243,197,106,.14);border:1px solid rgba(243,197,106,.4);color:#F3E3BE}'+
'</style>';
function hudHtml(){
  return '<div class="mj3-top"><div class="mj3-pill">النقاط <b id="mj3s">0</b></div><div class="mj3-pill">الوقت <b id="mj3t">180</b></div><div class="mj3-pill">بلاطات <b id="mj3l">76</b></div></div>'+
         '<div class="mj3-bottom"><div class="mj3-msg" id="mj3m">اختار بلاطتين متطابقتين</div>'+
         '<div class="mj3-row"><button class="mj3-btn ghost" id="mj3sh">خلط · 3</button><button class="mj3-btn" id="mj3new">لعبة جديدة</button></div></div>';
}
function paintHud(){
  if(!HUD) return;
  var s=HUD.querySelector('#mj3s'); if(s) s.textContent=S.score;
  var t=HUD.querySelector('#mj3t'); if(t) t.textContent=S.left;
  var l=HUD.querySelector('#mj3l'); if(l) l.textContent=S.tiles.filter(function(x){ return !x.gone; }).length;
  var m=HUD.querySelector('#mj3m'); if(m) m.textContent=S.msg||'';
  var sh=HUD.querySelector('#mj3sh'); if(sh) sh.textContent='خلط · '+S.shuffles;
}
function startTimer(){ if(timer) clearInterval(timer); timer=setInterval(tick,1000); }

function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='mj3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#mj3new').addEventListener('click',function(){ deal(); startTimer(); });
  hud.querySelector('#mj3sh').addEventListener('click',function(){ shuffleBoard(); });
  S.msg='بتحميل البلاطات...'; paintHud();
  preloadFaces(function(){
    IMG_READY=true; STARTED=true;
    deal(); startTimer();
  });
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(!B.ready||S.over) return;
    var r=wrap.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var hits=ray.intersectObjects(B.group.children,false);
      if(hits.length){ var t=hits[0].object.userData.tile; if(t) tap(t); }
    }catch(err){}
  });
  return { destroy:function(){ window.removeEventListener('resize', onResize); if(timer){ clearInterval(timer); timer=null; } api.destroy(); HUD=null; } };
}

window.Mahjong3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  mount:mount, build:build,
  state:function(){ return { score:S.score, left:S.left, over:S.over, sel:S.sel?S.sel.id:null, tiles:S.tiles.length, alive:S.tiles.filter(function(t){return !t.gone;}).length, msg:S.msg }; },
  tapId:function(id){ var t=null; S.tiles.forEach(function(x){ if(x.id===id) t=x; }); return t?tap(t):'none'; },
  freeIds:function(){ var alive=S.tiles.filter(function(t){ return !t.gone; }); return S.tiles.filter(function(t){ return !t.gone && isFree(t,alive); }).map(function(t){ return t.id+':'+t.face; }); },
  auto:function(){
    var alive=S.tiles.filter(function(t){ return !t.gone; });
    var free=alive.filter(function(t){ return isFree(t,alive); });
    var byFace={};
    for(var i=0;i<free.length;i++){ var f=free[i].face; if(byFace[f]){ var a=byFace[f]; if(S.sel) S.sel=null; tap(a); return tap(free[i]); } byFace[f]=free[i]; }
    return 'nomatch';
  },
  info:function(){ return { ready:B.ready, tiles:B.group?B.group.children.length:0, alive:S.tiles.filter(function(t){return !t.gone;}).length, imgs:IMG_READY }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'mahjong3d', name:'ما جونغ 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="3" y="5" width="8" height="12" rx="2"/><rect x="13" y="8" width="8" height="12" rx="2"/></svg>',
      tagline:'3 طوابق · بلاطات 3D · جوخ ودهب',
      mount:mount
    });
  }
}catch(e){}
})();
