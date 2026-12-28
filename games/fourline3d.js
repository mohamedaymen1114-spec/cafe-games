/* أربعة في صف 3D — لوح خشبي واقف بإطار دهبي، أقراص 3D بتنزل في الأعمدة.
   نفس عيلة الألعاب: جوخ غامق واحد + خشب + حرف دهبي + ظل تلامس. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null, discs:null };
var ROWS=6, COLS=7, CELL=1.0;
var BOARD_W=COLS*CELL, BOARD_H=ROWS*CELL;
var COLX=[0xC1121F,0xE0A21A];        /* أحمر غامق، أصفر دهبي */
var S={ grid:null, turn:0, done:false, win:null, busy:false, msg:'', plies:0 };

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
function contactShadow(size){
  if(!contactShadow.tex){
    var N=128,c=cv(N,N),g=c.getContext('2d');
    var gr=g.createRadialGradient(N/2,N/2,2,N/2,N/2,N/2);
    gr.addColorStop(0,'rgba(0,0,0,0.40)'); gr.addColorStop(0.6,'rgba(0,0,0,0.14)'); gr.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=gr; g.fillRect(0,0,N,N); contactShadow.tex=new THREE.CanvasTexture(c);
  }
  var m=new THREE.Mesh(new THREE.PlaneGeometry(size,size), new THREE.MeshBasicMaterial({map:contactShadow.tex, transparent:true, depthWrite:false}));
  m.renderOrder=1; return m;
}

var MAT={}, GEO={};
function buildMats(){
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x3A2110, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({ color:0x532E16, roughness:0.42, metalness:0.06, clearcoat:0.32, envMapIntensity:0.85 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.hole=new THREE.MeshStandardMaterial({ color:0x0F2419, roughness:0.95, metalness:0.0 });
  MAT.disc=[];
  for(var i=0;i<2;i++){
    MAT.disc.push(new THREE.MeshPhysicalMaterial({ color:COLX[i], roughness:0.28, clearcoat:0.5, clearcoatRoughness:0.25, envMapIntensity:1.0 }));
  }
}
function buildGeo(){
  GEO.plate=new THREE.BoxGeometry(BOARD_W+0.7, BOARD_H+0.7, 0.34);
  GEO.hole=new THREE.CylinderGeometry(0.44,0.44,0.04,32);
  GEO.ring=new THREE.TorusGeometry(0.44,0.035,10,32);
  GEO.disc=new THREE.CylinderGeometry(0.385,0.385,0.22,36);
}

function build(host){
  if(!MAT.wood){ buildMats(); buildGeo(); }
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  host.appendChild(ren.domElement);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(38, W/H, 0.1, 140);
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(70,70), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-BOARD_H/2-2.6; felt.receiveShadow=true; scene.add(felt);
  var back=new THREE.Mesh(new THREE.PlaneGeometry(70,70), MAT.felt);
  back.position.z=-9; back.receiveShadow=true; scene.add(back);

  /* اللوح */
  var plate=new THREE.Mesh(GEO.plate, MAT.wood);
  plate.position.z=-0.17; plate.castShadow=true; plate.receiveShadow=true; scene.add(plate);

  /* إطار دهبي حوالين اللوح */
  var fw=BOARD_W+0.7, fh=BOARD_H+0.7;
  [[0,fh/2-0.05,fw,0.2],[0,-fh/2+0.05,fw,0.2],[-fw/2+0.05,0,0.2,fh-0.4],[fw/2-0.05,0,0.2,fh-0.4]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],r[3],0.16), MAT.gold);
    m.position.set(r[0],r[1],0.02); m.castShadow=true; scene.add(m);
  });

  /* فتحات + حلقات */
  for(var r2=0;r2<ROWS;r2++) for(var c2=0;c2<COLS;c2++){
    var hx=(c2-(COLS-1)/2)*CELL, hy=((ROWS-1)/2-r2)*CELL;
    var hole=new THREE.Mesh(GEO.hole, MAT.hole);
    hole.rotation.x=Math.PI/2; hole.position.set(hx,hy,0.01); scene.add(hole);
    var ring=new THREE.Mesh(GEO.ring, MAT.gold);
    ring.position.set(hx,hy,0.03); ring.castShadow=true; scene.add(ring);
  }

  /* قاعدة اللوح */
  var stand=new THREE.Mesh(new THREE.BoxGeometry(fw*0.9,0.34,1.5), MAT.woodLight);
  stand.position.set(0,-fh/2-0.25,-0.6); stand.castShadow=true; stand.receiveShadow=true; scene.add(stand);
  var foot=new THREE.Mesh(new THREE.BoxGeometry(fw*0.96,0.16,2.0), MAT.wood);
  foot.position.set(0,-fh/2-0.48,-0.7); foot.castShadow=true; foot.receiveShadow=true; scene.add(foot);

  B.discs=new THREE.Group(); scene.add(B.discs);

  /* إضاءة */
  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.95));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.2));
  var key=new THREE.SpotLight(0xFFE7C4,190,52,Math.PI/4.2,0.45,1.2);
  key.position.set(-6,10,9); key.target.position.set(0,0,0.4);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=40; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.3); fill.position.set(8,5,6); scene.add(fill);
  var top2=new THREE.DirectionalLight(0xFFF1DC,0.28); top2.position.set(0.8,15,3); scene.add(top2);

  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  render();
  return { destroy:function(){ try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function fitCam(cam, W, H){
  var fov=38*Math.PI/180, vh=2*Math.tan(fov/2);
  var aspect=(W||900)/(H||480);
  var dV=((BOARD_H+2.6)*1.02)/vh;
  var dW=((BOARD_W+2.2)*1.02)/(vh*aspect);
  var d=Math.max(dV,dW);
  cam.aspect=aspect;
  cam.position.set(0, d*0.10, d*0.99);
  cam.lookAt(0,-0.15,0);
  cam.updateProjectionMatrix();
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }

/* ---------- الحالة ---------- */
function fresh(){
  S.grid=[]; for(var r=0;r<ROWS;r++){ S.grid.push([]); for(var c=0;c<COLS;c++) S.grid[r].push(0); }
  S.turn=0; S.done=false; S.win=null; S.busy=false; S.plies=0; S.msg='دوس على عمود تنزّل كورة';
}
function dropRow(c){ for(var r=ROWS-1;r>=0;r--) if(!S.grid[r][c]) return r; return -1; }
function fours(){
  var dirs=[[0,1],[1,0],[1,1],[1,-1]];
  for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){
    var v=S.grid[r][c]; if(!v) continue;
    for(var d=0;d<dirs.length;d++){
      var dr=dirs[d][0], dc=dirs[d][1], cells=[[r,c]], ok=true;
      for(var k=1;k<4;k++){
        var rr=r+dr*k, cc=c+dc*k;
        if(rr<0||rr>=ROWS||cc<0||cc>=COLS||S.grid[rr][cc]!==v){ ok=false; break; }
        cells.push([rr,cc]);
      }
      if(ok) return { v:v, cells:cells };
    }
  }
  return null;
}
function cellPos(r,c){ return { x:(c-(COLS-1)/2)*CELL, y:((ROWS-1)/2-r)*CELL }; }
function makeDisc(pl){
  var g=new THREE.Group();
  var m=new THREE.Mesh(GEO.disc, MAT.disc[pl]);
  m.rotation.x=Math.PI/2; m.castShadow=true; m.receiveShadow=true; g.add(m);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(0.385,0.022,8,30), MAT.gold);
  ring.position.z=0.11; g.add(ring);
  return g;
}
function layout(){
  if(!B.discs) return;
  while(B.discs.children.length) B.discs.remove(B.discs.children[0]);
  for(var r=0;r<ROWS;r++) for(var c=0;c<COLS;c++){
    var v=S.grid[r][c]; if(!v) continue;
    var d=makeDisc(v-1), p=cellPos(r,c);
    d.position.set(p.x,p.y,0.13);
    B.discs.add(d);
  }
  render();
}
function animDrop(col, row, pl, cb){
  var d=makeDisc(pl), p=cellPos(row,col);
  d.position.set(p.x, ((ROWS-1)/2+1.6)*CELL, 0.13);
  B.discs.add(d);
  var t0=performance.now(), from=d.position.y, to=p.y, dur=330;
  function step(){
    var k=Math.min(1,(performance.now()-t0)/dur);
    var e=1-Math.pow(1-k,3);
    d.position.y=from+(to-from)*e;
    render();
    if(k<1) requestAnimationFrame(step); else { d.position.y=to; render(); if(cb) cb(); }
  }
  requestAnimationFrame(step);
}
function play(col){
  if(S.done||S.busy) return 'busy';
  var r=dropRow(col); if(r<0){ S.msg='العمود ملي'; paintHud(); return 'full'; }
  S.busy=true;
  S.grid[r][col]=S.turn===0?1:2;
  var pl=S.turn;
  animDrop(col,r,pl,function(){
    S.plies++;
    var w=fours();
    if(w){ S.win=w; S.done=true; S.busy=false; layout(); S.msg=(w.v===1?'أربعة في صف — كسبت!':'الخصم عمل أربعة في صف'); paintHud(); return; }
    if(S.grid[0].every(function(v){ return v; })){ S.done=true; S.busy=false; S.msg='تعادل — الشبكة اتملت'; paintHud(); return; }
    S.turn=1-S.turn; S.busy=false;
    S.msg=(S.turn===0?'دورك':'دور خصمك...'); paintHud();
    if(S.turn===1) setTimeout(ai, 520);
  });
  return 'ok';
}
function ai(){
  if(S.done||S.busy) return;
  var c;
  for(c=0;c<COLS;c++){ var r1=dropRow(c); if(r1>=0){ S.grid[r1][c]=2; var w=fours(); S.grid[r1][c]=0; if(w&&w.v===2){ play(c); return; } } }
  for(c=0;c<COLS;c++){ var r2=dropRow(c); if(r2>=0){ S.grid[r2][c]=1; var w2=fours(); S.grid[r2][c]=0; if(w2&&w2.v===1){ play(c); return; } } }
  var opts=[]; for(c=0;c<COLS;c++) if(dropRow(c)>=0) opts.push(c);
  if(opts.length) play(opts[Math.floor(Math.random()*opts.length)]);
}

/* ---------- الواجهة ---------- */
var CSS='<style>'+
'.fl3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.fl3-top{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:12px}'+
'.fl3-pill{background:rgba(8,20,14,.75);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.fl3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.fl3-bottom{position:absolute;bottom:12px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:8px}'+
'.fl3-msg{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:7px 18px;font-size:14px;font-weight:800}'+
'.fl3-btn{pointer-events:auto;border:0;border-radius:14px;padding:11px 26px;font:900 14px inherit;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.35)}'+
'.fl3-turn{position:absolute;top:52px;left:0;right:0;text-align:center;color:#DCEFE2;font-size:13px;font-weight:700;opacity:.9}'+
'</style>';
var HUD=null;
function hudHtml(){
  return '<div class="fl3-top"><div class="fl3-pill">أنت <b id="fl3a">0</b></div><div class="fl3-pill">الخصم <b id="fl3b">0</b></div></div>'+
         '<div class="fl3-turn" id="fl3t">دورك</div>'+
         '<div class="fl3-bottom"><div class="fl3-msg" id="fl3m">دوس على عمود تنزّل كورة</div><button class="fl3-btn" id="fl3new">لعبة جديدة</button></div>';
}
function paintHud(){
  if(!HUD) return;
  var m=HUD.querySelector('#fl3m'); if(m) m.textContent=S.msg||'';
  var t=HUD.querySelector('#fl3t'); if(t) t.textContent=S.done?'خلصت':(S.turn===0?'دورك':'دور خصمك...');
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='fl3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#fl3new').addEventListener('click', function(){ fresh(); layout(); paintHud(); });
  fresh(); layout(); paintHud();
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(S.done||S.busy||S.turn!==0) return;
    var r=wrap.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster(); ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var plane=new THREE.Plane(new THREE.Vector3(0,0,1), -0.13);
      var hit=new THREE.Vector3();
      if(ray.ray.intersectPlane(plane, hit)){
        var col=Math.round(hit.x/CELL+(COLS-1)/2);
        if(col>=0&&col<COLS) play(col);
      }
    }catch(err){}
  });
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.FourLine3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  mount:mount, build:build,
  state:function(){ return JSON.parse(JSON.stringify(S)); },
  play:play, reset:function(){ fresh(); layout(); paintHud(); return 1; },
  auto:function(){
    if(S.done||S.busy) return 'done';
    if(S.turn!==0) return 'wait';
    var best=null, c;
    for(c=0;c<COLS;c++){ var r1=dropRow(c); if(r1>=0){ S.grid[r1][c]=1; var w=fours(); S.grid[r1][c]=0; if(w&&w.v===1){ best=c; break; } } }
    if(best===null) for(c=0;c<COLS;c++){ var r2=dropRow(c); if(r2>=0){ S.grid[r2][c]=2; var w2=fours(); S.grid[r2][c]=0; if(w2&&w2.v===2){ best=c; break; } } }
    if(best===null){ var o=[]; for(c=0;c<COLS;c++) if(dropRow(c)>=0) o.push(c); best=o[Math.floor(o.length/2)]; }
    return play(best);
  },
  info:function(){ return { ready:B.ready, discs:B.discs?B.discs.children.length:0, done:S.done, turn:S.turn, plies:S.plies, msg:S.msg }; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'fourline3d', name:'أربعة في صف 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="6" cy="9" r="2.4"/><circle cx="12" cy="9" r="2.4"/><circle cx="18" cy="9" r="2.4"/><circle cx="6" cy="16" r="2.4"/><circle cx="12" cy="16" r="2.4"/><circle cx="18" cy="16" r="2.4"/></svg>',
      tagline:'7×6 · أقراص 3D · جوخ وخشب',
      mount:mount
    });
  }
}catch(e){}
})();
