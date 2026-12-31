/* الكوبايات 3D — تلات كوبايات نحاس على ترابيزة خشب وكورة واحدة. الكورة بتتحط قبل
   الخلط ومابتتغيرش، والخلط حركة بس. تدريب بس: مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
var SLOTS=[-2.55,0,2.55], CUP_R=0.96, CUP_H=1.84, CUP_Z=0.95, LIFT=1.55;
var B={ready:false,scene:null,cam:null,ren:null,host:null,cups:[],ball:null,raf:0};
var S={slotOf:[0,1,2], ballCup:1, phase:'idle', wins:0, rounds:0, msg:'دوس ابدأ الجولة', busy:false, picked:-1};
var HUD=null, MAT={};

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
  MAT.brass=new THREE.MeshPhysicalMaterial({ color:0xD9A62A, roughness:0.22, metalness:0.55, clearcoat:0.6, clearcoatRoughness:0.12, envMapIntensity:1.3 });
  MAT.brassIn=new THREE.MeshStandardMaterial({ color:0x8A5A10, roughness:0.42, metalness:0.8, side:THREE.BackSide });
  MAT.ball=new THREE.MeshPhysicalMaterial({ color:0xC1121F, roughness:0.22, clearcoat:0.6, clearcoatRoughness:0.15, envMapIntensity:0.4 });
}
function makeCup(){
  var g=new THREE.Group();
  var body=new THREE.Mesh(new THREE.CylinderGeometry(CUP_R,CUP_R*0.74,CUP_H,28,1,true), MAT.brass);
  body.position.y=CUP_H/2; body.castShadow=true; body.receiveShadow=true; g.add(body);
  var inner=new THREE.Mesh(new THREE.CylinderGeometry(CUP_R*0.97,CUP_R*0.72,CUP_H*0.99,24,1,true), MAT.brassIn);
  inner.position.y=CUP_H/2; g.add(inner);
  var top=new THREE.Mesh(new THREE.CylinderGeometry(CUP_R*0.97,CUP_R*0.97,0.02,28), MAT.brassIn);
  top.position.y=CUP_H*0.02; g.add(top);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(CUP_R,0.055,10,30), MAT.gold);
  rim.rotation.x=Math.PI/2; rim.position.y=CUP_H; rim.castShadow=true; g.add(rim);
  return g;
}
function fitCam(cam,W,H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect;
  var pts=[], ex=4.42, ez=3.05, ey=2.10;
  [[-ex,0,-ez],[-ex,0,ez],[ex,0,-ez],[ex,0,ez],[-ex,ey,-ez],[-ex,ey,ez],[ex,ey,-ez],[ex,ey,ez]].forEach(function(c){
    pts.push(new THREE.Vector3(c[0],c[1],c[2]));
  });
  var tgt=new THREE.Vector3(0,0.45,0), dir=new THREE.Vector3(0,0.90,1).normalize();
  var best=40, found=false;
  for(var d=3; d<=34; d+=0.2){
    cam.position.copy(tgt).addScaledVector(dir,d); cam.lookAt(tgt);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    var ok=true;
    for(var i=0;i<pts.length;i++){
      var q=pts[i].clone().project(cam);
      if(Math.abs(q.x)>0.95||Math.abs(q.y)>0.95){ ok=false; break; }
    }
    if(ok){ best=d; found=true; break; }
  }
  if(!found) best=34;
  cam.position.copy(tgt).addScaledVector(dir,best); cam.lookAt(tgt);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=0.98;
  host.appendChild(ren.domElement);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(36, W/H, 0.1, 200);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(140,140), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.06; felt.receiveShadow=true; scene.add(felt);

  var tw=8.4, td=5.9;
  var table=new THREE.Mesh(new THREE.BoxGeometry(tw,0.5,td), MAT.wood);
  table.position.set(0,-0.28,0); table.receiveShadow=true; table.castShadow=true; scene.add(table);
  [[0,td/2-0.09,tw,0.18],[0,-td/2+0.09,tw,0.18],[-tw/2+0.09,0,0.18,td-0.36],[tw/2-0.09,0,0.18,td-0.36]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.12,r[3]), MAT.gold);
    m.position.set(r[0],-0.02,r[1]); m.castShadow=true; scene.add(m);
  });

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.88));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.2));
  var key=new THREE.SpotLight(0xFFE7C4,210,70,Math.PI/4.2,0.5,1.2);
  key.position.set(-6,13,11); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=60; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.34); fill.position.set(9,7,8); scene.add(fill);

  B.cups=[];
  for(var i=0;i<3;i++){
    var c=makeCup();
    c.position.set(SLOTS[S.slotOf[i]],0,CUP_Z);
    c.userData={ idx:i };
    scene.add(c); B.cups.push(c);
  }
  var ball=new THREE.Mesh(new THREE.SphereGeometry(0.34,24,18), MAT.ball);
  ball.castShadow=true; ball.visible=false; ball.position.set(0,0.34,CUP_Z); scene.add(ball);
  B.ball=ball;

  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  fitCam(cam,W,H);
  render();
  return { destroy:function(){ try{ ren.dispose(); }catch(e){} host.innerHTML=''; B.ready=false; } };
}
function render(){ if(B.ready&&B.ren){ B.ren.render(B.scene,B.cam); } }
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function ease(t){ return t<0.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }
function anim(dur,fn){
  return new Promise(function(res){
    var t0=null;
    function step(ts){
      if(t0===null) t0=ts;
      var k=Math.min(1,(ts-t0)/dur);
      fn(ease(k),k);
      render();
      if(k<1) requestAnimationFrame(step); else res();
    }
    requestAnimationFrame(step);
  });
}
function paintHud(){
  if(!HUD) return;
  var a=HUD.querySelector('#cp3wins'); if(a) a.textContent=String(S.wins);
  var b=HUD.querySelector('#cp3rounds'); if(b) b.textContent=String(S.rounds);
  var d=HUD.querySelector('#cp3msg'); if(d) d.textContent=S.msg||'';
  var e=HUD.querySelector('#cp3go'); if(e){ e.style.opacity=(S.busy||S.phase==='pick'||S.phase==='watch'||S.phase==='shuffle')?'0.45':'1'; e.textContent=(S.rounds>0?'تاني':'ابدأ الجولة'); }
}
function say(t){ S.msg=t; paintHud(); }
function setPositions(){
  for(var i=0;i<3;i++) B.cups[i].position.x=SLOTS[S.slotOf[i]];
}
function sleep(ms){ return new Promise(function(r){ setTimeout(r,ms); }); }
function newRound(){
  if(S.busy) return;
  S.busy=true; S.picked=-1;
  S.slotOf=[0,1,2]; setPositions();
  for(var i=0;i<3;i++) B.cups[i].position.y=0;
  B.ball.visible=false;
  S.ballCup=Math.floor(Math.random()*3);
  S.phase='watch'; say('بص كويس — الكورة هنا');
  paintHud();
  var cup=B.cups[S.ballCup];
  B.ball.position.set(SLOTS[S.slotOf[S.ballCup]],0.34,CUP_Z);
  anim(320,function(e){ cup.position.y=e*LIFT; }).then(function(){
    B.ball.visible=true; render();
    return sleep(650);
  }).then(function(){
    return anim(300,function(e){ cup.position.y=LIFT-e*LIFT; });
  }).then(function(){
    S.phase='shuffle'; say('الخلط...');
    var n=0;
    function oneSwap(){
      if(n>=4){ S.phase='pick'; S.busy=false; say('فين الكورة؟ دوس على كوباية'); paintHud(); return; }
      n++;
      var a=Math.floor(Math.random()*3), b=Math.floor(Math.random()*3);
      while(b===a) b=Math.floor(Math.random()*3);
      var ca=B.cups[a], cb=B.cups[b], xa=SLOTS[S.slotOf[a]], xb=SLOTS[S.slotOf[b]];
      anim(420,function(e,k){
        ca.position.x=xa+(xb-xa)*e; cb.position.x=xb+(xa-xb)*e;
        ca.position.z=CUP_Z+Math.sin(Math.PI*k)*0.55; cb.position.z=CUP_Z-Math.sin(Math.PI*k)*0.55;
      }).then(function(){
        ca.position.z=CUP_Z; cb.position.z=CUP_Z;
        var t=S.slotOf[a]; S.slotOf[a]=S.slotOf[b]; S.slotOf[b]=t;
        setPositions();
        oneSwap();
      });
    }
    oneSwap();
  });
}
function pick(idx){
  if(S.phase!=='pick'||S.busy) return;
  S.busy=true; S.phase='reveal'; S.picked=idx; S.rounds++;
  var cup=B.cups[idx], win=(idx===S.ballCup);
  var ballSlot=SLOTS[S.slotOf[S.ballCup]];
  B.ball.position.set(ballSlot,0.34,CUP_Z); B.ball.visible=true;
  anim(300,function(e){ cup.position.y=e*LIFT; }).then(function(){
    return sleep(700);
  }).then(function(){
    if(win){ S.wins++; say('الكورة معاك — كسبت الجولة'); }
    else{ say('الكورة كانت في كوباية تانية'); }
    paintHud();
    var other=B.cups[S.ballCup];
    return anim(300,function(e){ if(S.ballCup!==idx) other.position.y=e*LIFT; });
  }).then(function(){
    return sleep(900);
  }).then(function(){
    var ps=[];
    /* كل كوباية بتاخد رقمها في لحظة الإنشاء — قبل كده الـi كان بيتقرا بعد ما اللوب يخلص
       فبيبقى 3 و B.cups[3] مش موجود، وده كان الكراش اللي في الكونسول */
    for(var i=0;i<3;i++) ps.push(anim(280,(function(ci){ return function(e){ var cp=B.cups[ci]; if(cp) cp.position.y=cp.position.y*(1-e); }; })(i)));
    return Promise.all(ps);
  }).then(function(){
    for(var i=0;i<3;i++) B.cups[i].position.y=0;
    B.ball.visible=false; render();
    S.busy=false; S.phase='idle'; say('دوس تاني لجولة جديدة'); paintHud();
  });
}
var CSS='<style>'+
'.cp3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.cp3-top{position:absolute;top:10px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px}'+
'.cp3-pill{background:rgba(8,20,14,.78);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 16px;font-size:14px;font-weight:700}'+
'.cp3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.cp3-msg{background:rgba(8,20,14,.74);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:6px 18px;font-size:13.5px;font-weight:800}'+
'.cp3-btn{pointer-events:auto;cursor:pointer;display:inline-block;text-align:center;border:0;border-radius:14px;padding:10px 24px;font-weight:900;font-size:14px;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.4)}'+
'.cp3-newbtn{position:absolute;top:12px;left:12px;padding:9px 18px;font-size:13px}'+
'#cp3go{position:absolute;bottom:12px;left:50%;transform:translateX(-50%)}'+
'</style>';
function hudHtml(){
  return '<div class="cp3-top"><div class="cp3-pill">كسبت <b id="cp3wins">0</b> · جولات <b id="cp3rounds">0</b></div>'+
         '<div class="cp3-msg" id="cp3msg">دوس ابدأ الجولة</div></div>'+
         '<div class="cp3-btn cp3-newbtn" id="cp3new" role="button">من الأول</div>'+
         '<div class="cp3-btn" id="cp3go" role="button">ابدأ الجولة</div>';
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='cp3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#cp3new').addEventListener('click', function(){ S.wins=0; S.rounds=0; S.phase='idle'; S.busy=false; S.msg='دوس ابدأ الجولة'; paintHud(); newRound(); });
  hud.querySelector('#cp3go').addEventListener('click', function(){ if(S.phase==='idle'&&!S.busy) newRound(); });
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(!B.ready||S.phase!=='pick') return;
    var r=wrap.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var hits=ray.intersectObjects(B.cups,true);
      if(hits.length){
        var o=hits[0].object;
        while(o && o.userData.idx===undefined) o=o.parent;
        if(o && o.userData.idx!==undefined) pick(o.userData.idx);
      }
    }catch(err){}
  });
  paintHud(); render();
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.Cups3D={
  mount:mount, build:build, start:newRound, pick:pick,
  state:function(){ return { slotOf:S.slotOf.slice(), ballCup:S.ballCup, phase:S.phase, wins:S.wins, rounds:S.rounds, msg:S.msg }; },
  info:function(){ return { ready:B.ready, phase:S.phase, wins:S.wins, rounds:S.rounds, cups:B.cups.length }; },
  auto:function(){
    if(S.phase==='idle'&&!S.busy){ newRound(); return 'round'; }
    if(S.phase==='pick'){ pick(S.ballCup); return 'picked-right'; }
    return S.phase;
  }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'cups3d', name:'الكوبايات 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M7 4h10l-1.2 12.5a3 3 0 0 1-3 2.5h-1.6a3 3 0 0 1-3-2.5z"/><path d="M5 20.5h14"/><circle cx="12" cy="9" r="1.6"/></svg>',
      tagline:'تلات كوبايات · كورة واحدة · 3D',
      mount:mount
    });
  }
}catch(e){}
})();
