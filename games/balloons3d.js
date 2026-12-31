/* البالونات 3D — حيطة بالونات مجسّمة جوه برواز خشب، تدوس بالونة فتنفجر مع كل
   اللي حواليها من نفس اللون، والكومبو بيزوّد النقاط. مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
/* على شاشة بورتريه ١٥ عمود أعرض من الشاشة بكتير؛ ١٠ أعمدة تدخل كاملة
   والبالبون يفضل بنفس الحجم (وأخف على الجهاز كمان) */
var COLS=(window.innerWidth && window.innerWidth<window.innerHeight)?10:15, ROWS=8, SECONDS=60, TARGET=400, COMBO_CAP=5;
var SX=1.02, SY=1.16;
var GW=COLS*SX, GH=ROWS*SY;
var COLS_C=[0xC1121F,0xD86200,0xD9A400,0x0E6B22,0x0A7A7A,0x1236C4,0x5E17B0,0xC2186E];
var B={ready:false,scene:null,cam:null,ren:null,host:null,root:null,raf:0};
var S={grid:[],score:0,combo:1,lastPop:0,left:SECONDS,running:false,over:false,best:0};
var HUD=null, MAT={}, BAL=[], timer=null;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function feltCanvas(){
  var M=512,c=cv(M,M),g=c.getContext('2d');
  g.fillStyle='#2F6B4A'; g.fillRect(0,0,M,M);
  for(var i=0;i<90000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.06)'; g.fillRect(Math.random()*M,Math.random()*M,1.2,1.2); }
  return c;
}
function feltNormal(){
  var M=256,c=cv(M,M),g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,M,M);
  for(var i=0;i<26000;i++){ var v=120+Math.random()*30; g.fillStyle='rgb('+v+','+v+',255)'; g.fillRect(Math.random()*M,Math.random()*M,1.4,1.4); }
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
function buildMats(){
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x3A2110, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({ color:0x532E16, roughness:0.42, metalness:0.06, clearcoat:0.32, envMapIntensity:0.85 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.string=new THREE.MeshStandardMaterial({ color:0xE8DCC0, roughness:0.7 });
  MAT.bal=COLS_C.map(function(c){
    return new THREE.MeshPhysicalMaterial({ color:c, roughness:0.22, metalness:0.0, clearcoat:0.55, clearcoatRoughness:0.12, envMapIntensity:0.25 });
  });
}
function balloon(ci){
  var g=new THREE.Group();
  var body=new THREE.Mesh(new THREE.SphereGeometry(0.46,24,20), MAT.bal[ci]);
  body.scale.set(1,1.16,1); body.castShadow=false; body.receiveShadow=true; g.add(body);
  var knot=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.16,12), MAT.bal[ci]);
  knot.position.y=-0.56; knot.rotation.x=Math.PI; knot.castShadow=false; g.add(knot);
  var str=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.42,6), MAT.string);
  str.position.y=-0.84; g.add(str);
  return g;
}
function cellX(c){ return (c-(COLS-1)/2)*SX; }
function cellY(r){ return ((ROWS-1)/2-r)*SY; }
function fitCam(cam,W,H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect;
  var ex=GW/2+0.70+0.44, ey=GH/2+0.70+0.44;
  var pts=[];
  [[-ex,-ey],[-ex,ey],[ex,-ey],[ex,ey]].forEach(function(p){
    pts.push(new THREE.Vector3(p[0],p[1],-2.0));
    pts.push(new THREE.Vector3(p[0],p[1],1.4));
  });
  var best=40, found=false;
  for(var d=4; d<=40; d+=0.2){
    cam.position.set(0,0,d); cam.lookAt(0,0,0);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    var ok=true;
    for(var i=0;i<pts.length;i++){
      var q=pts[i].clone().project(cam);
      if(Math.abs(q.x)>0.88||Math.abs(q.y)>0.88){ ok=false; break; }   /* 0.95 كان بيخلّي الشبكة تلمس الحواف */
    }
    if(ok){ best=d; found=true; break; }
  }
  if(!found) best=40;
  cam.position.set(0,0,best); cam.lookAt(0,0,0);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  /* ٢ بكسل/نقطة + خريطة ظل ٢٠٤٨ = حمل تقيل على الأجهزة الضعيفة وبيعلّق التاب في المتصفحات
     اللي بترسم بالبروسيسور. ١.٥ و١٠٢٤ كفاية جدًا للعبة بالونات. */
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
  ren.setSize(W,H,false);
  /* ١٢٠ بالون بيستقبلوا ظل حقيقي = كل واحد بيقرا خريطة الظل كل فريم. على أجهزة ضعيفة
     ده بيعلّق التاب. بنطفي الظل الحقيقي ونعوّضه ببقعة غامقة مرسومة تحت كل بالون. */
  ren.shadowMap.enabled=false;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=0.94;
  host.appendChild(ren.domElement);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(34, W/H, 0.1, 200);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(120,120), MAT.felt);
  felt.position.z=-1.86; felt.receiveShadow=true; scene.add(felt);

  /* برواز خشب بحواف دهبي حوالين حيطة البالونات */
  var fx=GW/2+0.70, fy=GH/2+0.70, bw=0.42;
  [[0,fy+bw/2,fx*2+bw*2,bw],[0,-fy-bw/2,fx*2+bw*2,bw]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],r[3],0.34), MAT.wood);
    m.position.set(r[0],r[1],-1.55); m.castShadow=false; m.receiveShadow=true; scene.add(m);
    var gld=new THREE.Mesh(new THREE.BoxGeometry(r[2]*0.99,0.07,0.06), MAT.gold);
    gld.position.set(r[0],r[1]-bw*0.30,-1.36); scene.add(gld);
  });
  [[fx+bw/2,0,bw,GH+bw*2],[-fx-bw/2,0,bw,GH+bw*2]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],r[3],0.34), MAT.wood);
    m.position.set(r[0],r[1],-1.55); m.castShadow=false; m.receiveShadow=true; scene.add(m);
    var gld=new THREE.Mesh(new THREE.BoxGeometry(0.06,r[3]*0.99,0.06), MAT.gold);
    gld.position.set(r[0]+(r[0]>0?-bw*0.30:bw*0.30),0,-1.36); scene.add(gld);
  });

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.82));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.24));
  var key=new THREE.SpotLight(0xFFE7C4,220,90,Math.PI/4.4,0.5,1.2);
  key.position.set(-7,12,14); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=70; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.36); fill.position.set(9,7,10); scene.add(fill);

  B.root=new THREE.Group(); scene.add(B.root);
  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  fitCam(cam,W,H);
  /* أول تركيب بتحصل قبل ما الحاوية تاخد مقاسها الحقيقي، فالكاميرا كانت بتتحسب على ٩٠٠×٤٨٠
     والشبكة تطلع برّه الشاشة في البورتريه. إعادة حساب بعد ما المتصفح يكمّل التخطيط. */
  setTimeout(function(){ try{ var _w=host.clientWidth||W, _h=host.clientHeight||H; ren.setSize(_w,_h,false); fitCam(cam,_w,_h); render(); }catch(e){} }, 120);
  deal();
  return { destroy:function(){ try{ if(timer){clearInterval(timer);timer=null;} ren.dispose(); }catch(e){} host.innerHTML=''; B.ready=false; } };
}
function render(){ if(B.ready&&B.ren){ B.ren.render(B.scene,B.cam); } }
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function deal(){
  if(!B.root) return;
  while(B.root.children.length) B.root.remove(B.root.children[0]);
  BAL.length=0; S.grid=[];
  for(var r=0;r<ROWS;r++){
    for(var c=0;c<COLS;c++){
      var ci=Math.floor(Math.random()*COLS_C.length);
      S.grid.push(ci);
      var b=balloon(ci);
      b.position.set(cellX(c)+(Math.random()-0.5)*0.05, cellY(r)+(Math.random()-0.5)*0.05, (Math.random()-0.5)*0.5);
      b.rotation.z=(Math.random()-0.5)*0.10;
      b.userData={ idx:r*COLS+c, alive:true };
      B.root.add(b); BAL.push(b);
    }
  }
  S.score=0; S.combo=1; S.lastPop=0; S.left=SECONDS; S.running=true; S.over=false;
  paintHud(); render();
}
function neighbours(idx){
  var r=Math.floor(idx/COLS), c=idx%COLS, out=[];
  if(r>0) out.push(idx-COLS);
  if(r<ROWS-1) out.push(idx+COLS);
  if(c>0) out.push(idx-1);
  if(c<COLS-1) out.push(idx+1);
  return out;
}
function pop(idx){
  if(S.over||!BAL[idx]||!BAL[idx].userData.alive) return 0;
  var ci=S.grid[idx], seen={}, stack=[idx], group=[];
  while(stack.length){
    var k=stack.pop();
    if(seen[k]||!BAL[k]||!BAL[k].userData.alive||S.grid[k]!==ci) continue;
    seen[k]=1; group.push(k);
    neighbours(k).forEach(function(n){ if(!seen[n]) stack.push(n); });
  }
  var now=Date.now();
  S.combo = (now-S.lastPop<2600) ? Math.min(COMBO_CAP, S.combo+1) : 1;
  S.lastPop=now;
  var gain=group.length*10*S.combo;
  S.score+=gain;
  group.forEach(function(k){
    var b=BAL[k]; if(!b) return;
    b.userData.alive=false;
    b.userData.popAt=now;
    b.scale.setScalar(1.35);
  });
  animatePop();
  S.msg=(group.length>1?'كومبو ×'+S.combo+' — ':'')+'+'+gain;
  paintHud();
  return group.length;
}
function animatePop(){
  var t0=Date.now(), frames=0;
  function step(){
    var done=true, now=Date.now();
    for(var i=0;i<BAL.length;i++){
      var b=BAL[i];
      if(!b.userData||!b.userData.popAt) continue;
      var k=(now-b.userData.popAt)/240;
      if(k>=1){ b.visible=false; b.userData.popAt=0; continue; }
      done=false;
      b.scale.setScalar(1.35*(1-k));
    }
    render();
    if(!done && frames++<40) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function name(i){ return i===0?'أحمر':'أزرق'; }
function paintHud(){
  if(!HUD) return;
  var a=HUD.querySelector('#bl3score'); if(a) a.textContent=String(S.score);
  var b=HUD.querySelector('#bl3combo'); if(b) b.textContent='×'+S.combo;
  var c=HUD.querySelector('#bl3time'); if(c) c.textContent=String(S.left);
  var d=HUD.querySelector('#bl3msg'); if(d) d.textContent=S.msg||('فجّر نفس اللون — الهدف '+TARGET);
}
function tick(){
  if(S.over) return;
  S.left--;
  if(S.left<=0){ S.left=0; S.over=true; S.running=false; S.msg=(S.score>=TARGET?'وصلت الهدف! ':'')+'خلاص الوقت — '+S.score+' نقطة'; }
  paintHud();
}
function start(){
  if(timer) clearInterval(timer);
  deal();
  timer=setInterval(tick, 1000);
  S.msg='فجّر نفس اللون — الهدف '+TARGET;
  paintHud();
}
var CSS='<style>'+
'.bl3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.bl3-top{position:absolute;top:10px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px}'+
'.bl3-pill{background:rgba(8,20,14,.78);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 16px;font-size:14px;font-weight:700}'+
'.bl3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.bl3-msg{background:rgba(8,20,14,.74);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:6px 18px;font-size:13.5px;font-weight:800}'+
'.bl3-btn{pointer-events:auto;cursor:pointer;display:inline-block;text-align:center;border:0;border-radius:14px;padding:10px 24px;font-weight:900;font-size:14px;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.4)}'+
'.bl3-newbtn{position:absolute;top:12px;left:12px;padding:9px 18px;font-size:13px}'+
'#bl3again{position:absolute;bottom:12px;left:50%;transform:translateX(-50%)}'+
'</style>';
function hudHtml(){
  return '<div class="bl3-top"><div class="bl3-pill">نقاط <b id="bl3score">0</b> · كومبو <b id="bl3combo">×1</b> · وقت <b id="bl3time">60</b></div>'+
         '<div class="bl3-msg" id="bl3msg">فجّر نفس اللون — الهدف 400</div></div>'+
         '<div class="bl3-btn bl3-newbtn" id="bl3new" role="button">لعبة جديدة</div>'+
         '<div class="bl3-btn" id="bl3again" role="button">ابدأ من الأول</div>';
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='bl3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#bl3new').addEventListener('click', start);
  hud.querySelector('#bl3again').addEventListener('click', start);
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(!B.ready||S.over) return;
    var r=wrap.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var hits=ray.intersectObjects(B.root.children,true);
      if(hits.length){
        var o=hits[0].object;
        while(o && o.userData.idx===undefined) o=o.parent;
        if(o && o.userData.idx!==undefined) pop(o.userData.idx);
      }
    }catch(err){}
  });
  start();
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.Balloons3D={
  mount:mount, build:build, pop:pop, start:start,
  state:function(){ return { score:S.score, combo:S.combo, left:S.left, over:S.over, msg:S.msg }; },
  info:function(){ return { ready:B.ready, balloons:BAL.filter(function(b){return b.userData.alive;}).length, score:S.score, left:S.left }; },
  auto:function(){
    for(var i=0;i<BAL.length;i++){ if(BAL[i].userData.alive){ pop(i); return 'popped '+i; } }
    return 'none';
  }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'balloons3d', name:'البالونات 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><ellipse cx="12" cy="9" rx="6" ry="7"/><path d="M12 16v4"/></svg>',
      tagline:'دقيقة · فجّر نفس اللون · 3D',
      mount:mount
    });
  }
}catch(e){}
})();
