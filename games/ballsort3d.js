/* كورة الألوان 3D — ٦ أنابيب زجاج على طاولة خشب، تنقل الكورة العليا لحد ما كل أنبوبة لون واحد. */
(function(){
'use strict';
var COLORS=[0x9E0E14,0x0B1F7A,0x0E5A2C,0xB87200];   /* مشبعة غامقة — مفيش باستيل */   /* أحمر غامق، أزرق ملكي، أخضر، دهبي */
var NAMES=['أحمر','أزرق','أخضر','دهبي'];
var TUBES=6, CAP=4, R=0.52, SP=1.62, TUBE_H=4.4;
var B={ ready:false, scene:null, cam:null, ren:null, host:null, balls:null, tubes:null };
var S={ tubes:[], picked:null, moves:0, done:false, msg:'دوس على أنبوبة تنقل كورتها' };
var HUD=null;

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
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x3A2110, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({ color:0x532E16, roughness:0.42, metalness:0.06, clearcoat:0.32, envMapIntensity:0.85 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.glass=new THREE.MeshPhysicalMaterial({ color:0xDFF3EA, roughness:0.08, metalness:0.0, transparent:true, opacity:0.22, transmission:0.6, thickness:0.4, envMapIntensity:1.2, side:THREE.DoubleSide });
  MAT.ball=[];
  for(var i=0;i<COLORS.length;i++) MAT.ball.push(new THREE.MeshPhysicalMaterial({ color:COLORS[i], roughness:0.26, clearcoat:0.45, clearcoatRoughness:0.2, envMapIntensity:0.55 }));
}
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
  var cam=new THREE.PerspectiveCamera(38, W/H, 0.1, 160);
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(90,90), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.05; felt.receiveShadow=true; scene.add(felt);

  var tw=TUBES*SP+1.6, td=3.4;
  var table=new THREE.Mesh(new THREE.BoxGeometry(tw,0.5,td), MAT.wood);
  table.position.set(0,-0.27,0); table.receiveShadow=true; table.castShadow=true; scene.add(table);
  [[0,td/2-0.09,tw,0.18],[0,-td/2+0.09,tw,0.18],[-tw/2+0.09,0,0.18,td-0.36],[tw/2-0.09,0,0.18,td-0.36]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.12,r[3]), MAT.gold);
    m.position.set(r[0],-0.02,r[1]); m.castShadow=true; scene.add(m);
  });

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.95));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.22));
  var key=new THREE.SpotLight(0xFFE7C4,190,60,Math.PI/4.0,0.45,1.2);
  key.position.set(-5,12,10); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=60; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.32); fill.position.set(9,6,7); scene.add(fill);

  B.tubes=new THREE.Group(); scene.add(B.tubes);
  B.balls=new THREE.Group(); scene.add(B.balls);

  /* أنابيب ثابتة */
  for(var i=0;i<TUBES;i++){
    var x=(i-(TUBES-1)/2)*SP;
    var shell=new THREE.Mesh(new THREE.CylinderGeometry(R,R,TUBE_H,28,1,true), MAT.glass);
    shell.position.set(x,TUBE_H/2,0); scene.add(shell);
    var bot=new THREE.Mesh(new THREE.CylinderGeometry(R,R,0.12,28), MAT.glass);
    bot.position.set(x,0.06,0); scene.add(bot);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(R,0.045,10,30), MAT.gold);
    ring.rotation.x=Math.PI/2; ring.position.set(x,TUBE_H,0); ring.castShadow=true; scene.add(ring);
  }

  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  render();
  return { destroy:function(){ try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function fitCam(cam,W,H){
  var fov=38*Math.PI/180, vh=2*Math.tan(fov/2);
  var aspect=(W||900)/(H||480);
  var dV=(TUBE_H+2.8)/vh;
  var dW=((TUBES*SP+2.0))/(vh*aspect);
  var d=Math.max(dV,dW);
  cam.aspect=aspect;
  cam.position.set(0, d*0.34, d*0.94);
  cam.lookAt(0,TUBE_H*0.46,0);
  cam.updateProjectionMatrix();
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }

function tubeX(i){ return (i-(TUBES-1)/2)*SP; }
function ballY(slot){ return 0.62+slot*0.86; }
function layout(){
  if(!B.balls) return;
  while(B.balls.children.length) B.balls.remove(B.balls.children[0]);
  for(var i=0;i<TUBES;i++){
    var t=S.tubes[i];
    for(var k=0;k<t.length;k++){
      var m=new THREE.Mesh(new THREE.SphereGeometry(0.40,24,18), MAT.ball[t[k]]);
      m.position.set(tubeX(i),ballY(k),0);
      m.castShadow=true; m.receiveShadow=true;
      m.userData={ tube:i, slot:k };
      B.balls.add(m);
    }
  }
  if(S.picked!==null && S.tubes[S.picked].length){
    var last=B.balls.children[B.balls.children.length-1];
    /* الكورة المختارة تطلع فوق الأنبوبة */
    for(var j=0;j<B.balls.children.length;j++){
      var b=B.balls.children[j];
      if(b.userData.tube===S.picked && b.userData.slot===S.tubes[S.picked].length-1){ b.position.y=TUBE_H+0.55; }
    }
  }
  render();
}
function deal(){
  var balls=[];
  for(var c=0;c<COLORS.length;c++) for(var i=0;i<CAP;i++) balls.push(c);
  for(var i2=balls.length-1;i2>0;i2--){ var j=Math.floor(Math.random()*(i2+1)); var t=balls[i2]; balls[i2]=balls[j]; balls[j]=t; }
  S.tubes=[[],[],[],[],[],[]];
  for(var k=0;k<COLORS.length;k++) S.tubes[k]=balls.slice(k*CAP,k*CAP+CAP);
  S.picked=null; S.moves=0; S.done=false; S.msg='دوس على أنبوبة تنقل كورتها';
  layout(); paintHud();
}
function isDone(t){ return t.length===CAP && t.every(function(v){ return v===t[0]; }); }
function solved(){ return S.tubes.every(function(t){ return t.length===0 || isDone(t); }); }
function tap(i){
  if(S.done) return 'done';
  if(S.picked===null){
    if(!S.tubes[i].length){ S.msg='الأنبوبة فاضية'; paintHud(); return 'empty'; }
    S.picked=i; S.msg='اختارت من أنبوبة '+(i+1)+' — اختار الأنبوبة التانية'; layout(); paintHud(); return 'pick';
  }
  if(S.picked===i){ S.picked=null; S.msg='اتلغى الاختيار'; layout(); paintHud(); return 'unpick'; }
  var from=S.tubes[S.picked], to=S.tubes[i];
  if(to.length>=CAP){ S.msg='الأنبوبة مليانة'; paintHud(); return 'full'; }
  var ball=from[from.length-1];
  if(to.length && to[to.length-1]!==ball){ S.msg='اللون مش مطابق'; paintHud(); return 'nomatch'; }
  from.pop(); to.push(ball);
  S.moves++; S.picked=null;
  layout(); paintHud();
  if(solved()){ S.done=true; S.msg='خلصت الترتيب في '+S.moves+' حركة'; paintHud(); return 'solved'; }
  S.msg='تمام — '+S.moves+' حركة';
  return 'ok';
}

var CSS='<style>'+
'.bs3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.bs3-top{position:absolute;top:10px;left:0;right:0;display:flex;justify-content:center;gap:10px}'+
'.bs3-pill{background:rgba(8,20,14,.75);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.bs3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.bs3-bottom{position:absolute;bottom:14px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:8px}'+
'.bs3-newbtn{position:absolute;top:12px;left:12px}'+
'.bs3-msg{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:6px 16px;font-size:13px;font-weight:800}'+
'.bs3-btn{pointer-events:auto;cursor:pointer;display:inline-block;border:0;border-radius:14px;padding:10px 22px;font:900 13.5px inherit;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.35)}'+
'</style>';
function hudHtml(){
  return '<div class="bs3-top"><div class="bs3-pill">حركات <b id="bs3m">0</b></div></div>'+
         '<div class="bs3-btn bs3-newbtn" id="bs3new" role="button">لعبة جديدة</div>'+
         '<div class="bs3-bottom"><div class="bs3-msg" id="bs3msg">دوس على أنبوبة تنقل كورتها</div></div>';
}
function paintHud(){
  if(!HUD) return;
  var m=HUD.querySelector('#bs3m'); if(m) m.textContent=S.moves;
  var g=HUD.querySelector('#bs3msg'); if(g) g.textContent=S.msg||'';
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='bs3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#bs3new').addEventListener('click',function(){ deal(); });
  deal();
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(!B.ready) return;
    var r=wrap.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var hits=ray.intersectObjects(B.balls.children,false);
      if(hits.length){ tap(hits[0].object.userData.tube); return; }
      /* لو داس في الفراغ جنب الأنبوبة */
      var plane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
      var p=new THREE.Vector3();
      if(ray.ray.intersectPlane(plane,p)){
        var idx=Math.round(p.x/SP+(TUBES-1)/2);
        if(idx>=0 && idx<TUBES && Math.abs(p.y-TUBE_H/2)<TUBE_H*0.75) tap(idx);
      }
    }catch(err){}
  });
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.BallSort3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  mount:mount, build:build,
  state:function(){ return { tubes:S.tubes.map(function(t){ return t.slice(); }), picked:S.picked, moves:S.moves, done:S.done, msg:S.msg }; },
  tap:tap, reset:deal,
  info:function(){ return { ready:B.ready, balls:B.balls?B.balls.children.length:0, moves:S.moves, done:S.done }; },
  auto:function(){
    if(S.done) return 'done';
    /* حركة بسيطة: انقل كورة لانبوبة فاضية أو مطابقة */
    for(var i=0;i<TUBES;i++){
      var t=S.tubes[i]; if(!t.length) continue;
      var ball=t[t.length-1];
      for(var j=0;j<TUBES;j++){
        if(i===j) continue;
        var to=S.tubes[j];
        if(to.length>=CAP) continue;
        if(to.length && to[to.length-1]!==ball) continue;
        if(to.length===0 && t.length===CAP && t.every(function(v){return v===t[0];})) continue;
        S.picked=i; return tap(j);
      }
    }
    return 'stuck';
  }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'ballsort3d', name:'كورة الألوان 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><circle cx="8" cy="16" r="3"/><circle cx="16" cy="16" r="3"/></svg>',
      tagline:'6 أنابيب · ترتيب ألوان · زجاج 3D',
      mount:mount
    });
  }
}catch(e){}
})();
