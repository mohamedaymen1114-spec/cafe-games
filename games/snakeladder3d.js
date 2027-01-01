/* سلم وتعبان 3D — لوح 100 خانة على ترابيزة خشب، سلالم دهبي وتعابين خضرا مجسّمة.
   مهارة وحظ بس، مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
var LADDERS={3:22,8:30,28:55,36:70,50:73,71:92,88:99};
var SNAKES ={17:7,54:34,62:19,64:60,87:24,93:73,95:75};
var N=10, T=1.0, SIDE=N*T, HALF=SIDE/2;
var C_A=0xF6DCA0, C_B=0xC9A96B;           /* كريمي + حجري: الباليت بس، مفيش أزرق */
var B={ready:false,scene:null,cam:null,ren:null,host:null,pawns:null,raf:0};
var S={pos:[0,0],turn:0,tries:0,busy:false,die:1,over:false,msg:'ارمي الزهر ووصل 100'};
var HUD=null;
var MAT={};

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
/* اللوح كله على تكستشر واحد: 100 خانة بلونين مشبعين وأرقام لاتينية واضحة */
function boardCanvas(){
  var M=1024, cell=M/N, c=cv(M,M), g=c.getContext('2d');
  for(var n=1;n<=N*N;n++){
    var i=n-1, row=Math.floor(i/N), c0=i%N;
    var col=(row%2===0)?c0:(N-1-c0);
    var cx=col*cell, cy=(N-1-row)*cell;
    g.fillStyle=(row+col)%2===0?'#F6DCA0':'#C9A96B';
    g.fillRect(cx,cy,cell,cell);
    var lg=g.createLinearGradient(cx,cy,cx+cell,cy+cell);
    lg.addColorStop(0,'rgba(255,255,255,.16)'); lg.addColorStop(.55,'rgba(255,255,255,0)'); lg.addColorStop(1,'rgba(0,0,0,.22)');
    g.fillStyle=lg; g.fillRect(cx,cy,cell,cell);
    g.strokeStyle='rgba(217,179,106,.9)'; g.lineWidth=2.4; g.strokeRect(cx+1.2,cy+1.2,cell-2.4,cell-2.4);
    g.font='900 '+(cell*0.40)+'px Tajawal, Arial, sans-serif';
    g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle='rgba(0,0,0,.45)'; g.fillText(String(n), cx+cell/2+2, cy+cell*0.60+2);
    g.fillStyle='#2B1A0E'; g.fillText(String(n), cx+cell/2, cy+cell*0.60);
  }
  var t=new THREE.CanvasTexture(c); t.anisotropy=8; t.colorSpace=THREE.SRGBColorSpace; return t;
}
function buildMats(){
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x3A2110, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({ color:0x532E16, roughness:0.42, metalness:0.06, clearcoat:0.32, envMapIntensity:0.85 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.snake=new THREE.MeshPhysicalMaterial({ color:0x0E5A2C, roughness:0.34, clearcoat:0.5, clearcoatRoughness:0.25, envMapIntensity:0.6 });
  MAT.snakeBelly=new THREE.MeshStandardMaterial({ color:0xE0A63A, roughness:0.45, metalness:0.1 });
  MAT.eye=new THREE.MeshStandardMaterial({ color:0xFFF6E2, roughness:0.3 });
  MAT.p1=new THREE.MeshPhysicalMaterial({ color:0xC1121F, roughness:0.26, clearcoat:0.5, clearcoatRoughness:0.2, envMapIntensity:0.6 });
  MAT.p2=new THREE.MeshPhysicalMaterial({ color:0x1E5C41, roughness:0.26, clearcoat:0.5, clearcoatRoughness:0.2, envMapIntensity:0.6 });
  MAT.board=new THREE.MeshPhysicalMaterial({ map:boardCanvas(), roughness:0.55, metalness:0.05, clearcoat:0.25, envMapIntensity:0.7 });
}
function cellPos(n){
  var i=Math.max(0,Math.min(N*N-1,n-1)), row=Math.floor(i/N), c=i%N;
  var col=(row%2===0)?c:(N-1-c);
  return { x:(col-(N-1)/2)*T, z:((N-1)/2-row)*T };
}
function makePawn(mat){
  var g=new THREE.Group();
  var base=new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.30,0.10,22), mat); base.position.y=0.05; g.add(base);
  var body=new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.17,0.46,20), mat); body.position.y=0.33; g.add(body);
  var ball=new THREE.Mesh(new THREE.SphereGeometry(0.19,20,16), mat); ball.position.y=0.68; g.add(ball);
  g.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  return g;
}
function ladder(a,b){
  var pa=cellPos(a), pb=cellPos(b);
  var dx=pb.x-pa.x, dz=pb.z-pa.z, len=Math.sqrt(dx*dx+dz*dz);
  var g=new THREE.Group();
  g.position.set((pa.x+pb.x)/2, 0.30, (pa.z+pb.z)/2);
  g.rotation.y=Math.atan2(dx,dz);
  var railGeo=new THREE.BoxGeometry(0.06,0.06,len);
  [-0.19,0.19].forEach(function(off){
    var r=new THREE.Mesh(railGeo, MAT.gold); r.position.set(off,0,0); r.castShadow=true; g.add(r);
  });
  var n=Math.max(2,Math.round(len/0.30));
  for(var i=1;i<n;i++){
    var t=-len/2+i*(len/n);
    var rg=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.05,0.05), MAT.gold);
    rg.position.set(0,0,t); rg.castShadow=true; g.add(rg);
  }
  return g;
}
function snake(a,b){
  var pa=cellPos(a), pb=cellPos(b);
  var pts=[], K=6;
  for(var i=0;i<=K;i++){
    var t=i/K;
    var x=pa.x+(pb.x-pa.x)*t, z=pa.z+(pb.z-pa.z)*t;
    var wig=Math.sin(t*Math.PI*3)*0.40*(1-t*0.35);
    var nx=-(pb.z-pa.z), nz=(pb.x-pa.x), nl=Math.sqrt(nx*nx+nz*nz)||1;
    x+=nx/nl*wig; z+=nz/nl*wig;
    var y=0.20+Math.sin(t*Math.PI)*0.20;
    pts.push(new THREE.Vector3(x,y,z));
  }
  var curve=new THREE.CatmullRomCurve3(pts);
  var g=new THREE.Group();
  var tube=new THREE.Mesh(new THREE.TubeGeometry(curve,64,0.115,10,false), MAT.snake);
  tube.castShadow=true; g.add(tube);
  /* راس التعبان عند الخانة الكبيرة */
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.21,20,16), MAT.snake);
  head.position.copy(pts[0]); head.scale.set(1,0.85,1.3); head.castShadow=true; g.add(head);
  var dir=new THREE.Vector3().subVectors(pts[0],pts[1]).normalize();
  var side=new THREE.Vector3(-dir.z,0,dir.x);
  [-1,1].forEach(function(s){
    var e=new THREE.Mesh(new THREE.SphereGeometry(0.055,12,10), MAT.eye);
    e.position.copy(pts[0]).addScaledVector(side,0.10*s).addScaledVector(dir,0.10);
    e.position.y+=0.07; g.add(e);
  });
  return g;
}
function fitCam(cam,W,H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect;
  /* القياس على الترابيزة الخشبية اللي تحت اللوح (SIDE+3.4) مش على الشبكة،
     وإلا إطارها بيتقص من تحت */
  var th=(aspect<0.8?70:42)*Math.PI/180, ext=(SIDE+0.9)/2+0.10, best=34;
  var pts=[];
  [[-ext,0,-ext],[ext,0,-ext],[-ext,0,ext],[ext,0,ext],[-ext,1.0,-ext],[ext,1.0,-ext],[-ext,1.0,ext],[ext,1.0,ext]].forEach(function(c){
    pts.push(new THREE.Vector3(c[0],c[1],c[2]));
  });
  var found=false;
  for(var d=4; d<=40; d+=0.2){
    cam.position.set(0, d*Math.sin(th), d*Math.cos(th));
    cam.lookAt(0,0,0);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    var ok=true;
    for(var i=0;i<pts.length;i++){
      var p=pts[i].clone().project(cam);
      if(Math.abs(p.x)>0.985||Math.abs(p.y)>0.975){ ok=false; break; }
    }
    if(ok){ best=d; found=true; break; }
  }
  if(!found) best=40;
  cam.position.set(0, best*Math.sin(th), best*Math.cos(th));
  cam.lookAt(0,0,0);
  cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
}
function build(host){
  if(!MAT.wood) buildMats();
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  /* محمد ٨:٢٢ص: زراير اللعبة كانت قاعده فوق الخانات ١–٧. الكانفس بيقف فوق الشريط
     السفلي بارتفاع ٩٦px، فاللوح كله بيرتفع عن الزراير */
  ren.domElement.style.position = 'absolute';
  ren.domElement.style.left = '0'; ren.domElement.style.right = '0';
  ren.domElement.style.top = '48px'; ren.domElement.style.bottom = '96px';
  host.appendChild(ren.domElement);
  /* القياس من صندوق الكانفس نفسه بعد ما يتحط في الصفحة، مش من ارتفاع الهوست
     ناقص رقم ثابت — الرقم الثابت كان بيسيب ٢٢٨px فاضية واللوح صغير */
  var _r0 = ren.domElement.getBoundingClientRect();
  var W = Math.max(320, Math.round(_r0.width) || host.clientWidth || 900);
  var H = Math.max(240, Math.round(_r0.height) || ((host.clientHeight||480) - 144));
  ren.setSize(W, H, false);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(36, W/H, 0.1, 200);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(140,140), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.06; felt.receiveShadow=true; scene.add(felt);

  /* ترابيزة خشب بحواف دهبي تحت اللوح */
  var tw=SIDE+3.0, td=SIDE+3.4;
  var table=new THREE.Mesh(new THREE.BoxGeometry(tw,0.5,td), MAT.wood);
  table.position.set(0,-0.30,0); table.receiveShadow=true; table.castShadow=true; scene.add(table);
  [[0,td/2-0.10,tw,0.20],[0,-td/2+0.10,tw,0.20],[-tw/2+0.10,0,0.20,td-0.40],[tw/2-0.10,0,0.20,td-0.40]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.13,r[3]), MAT.gold);
    m.position.set(r[0],-0.03,r[1]); m.castShadow=true; scene.add(m);
  });

  /* جسم اللوح */
  var body=new THREE.Mesh(new THREE.BoxGeometry(SIDE+0.7,0.34,SIDE+0.7), MAT.woodLight);
  body.position.y=-0.15; body.castShadow=true; body.receiveShadow=true; scene.add(body);
  var face=new THREE.Mesh(new THREE.PlaneGeometry(SIDE,SIDE), MAT.board);
  face.rotation.x=-Math.PI/2; face.position.y=0.035; face.receiveShadow=true; scene.add(face);
  [[0,HALF+0.075,SIDE+0.30,0.15],[0,-HALF-0.075,SIDE+0.30,0.15]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.07,r[3]), MAT.gold);
    m.position.set(r[0],0.035,r[1]); m.castShadow=true; scene.add(m);
  });
  [[HALF+0.075,0,0.15,SIDE+0.30],[-HALF-0.075,0,0.15,SIDE+0.30]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.07,r[3]), MAT.gold);
    m.position.set(r[0],0.035,r[1]); m.castShadow=true; scene.add(m);
  });

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.95));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.22));
  var key=new THREE.SpotLight(0xFFE7C4,230,80,Math.PI/4.2,0.5,1.2);
  key.position.set(-6,16,12); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=70; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.34); fill.position.set(10,7,8); scene.add(fill);

  for(var a in LADDERS) if(LADDERS.hasOwnProperty(a)) scene.add(ladder(+a, LADDERS[a]));
  for(var s in SNAKES) if(SNAKES.hasOwnProperty(s)) scene.add(snake(+s, SNAKES[s]));

  var pawns=new THREE.Group(); scene.add(pawns);
  var p1=makePawn(MAT.p1), p2=makePawn(MAT.p2);
  p1.scale.setScalar(0.95); p2.scale.setScalar(0.95);
  pawns.add(p1); pawns.add(p2); B.pawns=[p1,p2];

  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  fitCam(cam,W,H);
  placePawns();
  render();
  return { destroy:function(){ try{ if(B.raf) cancelAnimationFrame(B.raf); ren.dispose(); }catch(e){} host.innerHTML=''; B.ready=false; } };
}
function render(){ if(B.ready&&B.ren&&B.scene&&B.cam){ B.ren.render(B.scene,B.cam); } }
function onResize(){
  if(!B.ren||!B.host) return;
  var r=B.ren.domElement.getBoundingClientRect();
  var W=Math.max(320, Math.round(r.width)||B.host.clientWidth||900);
  var H=Math.max(240, Math.round(r.height)||((B.host.clientHeight||480)-144));
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function placePawns(){
  if(!B.pawns) return;
  for(var i=0;i<2;i++){
    var n=S.pos[i], p=cellPos(n===0?1:n);
    var off=(i===0?-0.18:0.18);
    B.pawns[i].position.set(p.x+off, 0.02, p.z+(n===0?0.30:0));
  }
  render();
}
function name(i){ return i===0?'أحمر':'أزرق'; }
function say(t){ S.msg=t; paintHud(); }
function paintHud(){
  if(!HUD) return;
  var a=HUD.querySelector('#sl3turn'); if(a) a.textContent=name(S.turn);
  var b=HUD.querySelector('#sl3die'); if(b) b.textContent=String(S.die);
  var c=HUD.querySelector('#sl3tries'); if(c) c.textContent=String(S.tries);
  var d=HUD.querySelector('#sl3msg'); if(d) d.textContent=S.msg||'';
  var e=HUD.querySelector('#sl3roll'); if(e) e.style.opacity=(S.busy||S.over)?'0.45':'1';
}
function roll(){
  if(S.busy||S.over) return;
  S.busy=true; S.tries++; S.die=1+Math.floor(Math.random()*6);
  paintHud();
  var who=S.turn, from=S.pos[who];
  var to=from+S.die; if(to>100) to=from;
  say(name(who)+' رمى '+S.die);
  var steps=Math.abs(to-from), i=0;
  function step(){
    if(i<steps){
      i++; S.pos[who]=from+i; placePawns(); paintHud();
      setTimeout(step, 120); return;
    }
    var land=S.pos[who];
    if(LADDERS[land]){ S.pos[who]=LADDERS[land]; placePawns(); say(name(who)+' طلع سلم لحد '+LADDERS[land]); }
    else if(SNAKES[land]){ S.pos[who]=SNAKES[land]; placePawns(); say(name(who)+' نزل بتعبان لحد '+SNAKES[land]); }
    setTimeout(function(){
      if(S.pos[who]>=100){ S.over=true; S.busy=false; say(name(who)+' وصل 100 وكسب'); paintHud(); return; }
      S.turn=1-S.turn; S.busy=false;
      say('دور '+name(S.turn)+' — ارمي الزهر');
    }, 520);
  }
  setTimeout(step, 140);
}
function reset(){
  S.pos=[0,0]; S.turn=0; S.tries=0; S.busy=false; S.over=false; S.die=1;
  S.msg='ارمي الزهر ووصل 100';
  placePawns(); paintHud();
}
var CSS='<style>'+
'.sl3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.sl3-top{position:absolute;top:10px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px}'+
'.sl3-pill{background:rgba(8,20,14,.78);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 16px;font-size:14px;font-weight:700}'+
'.sl3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.sl3-btn{pointer-events:auto;cursor:pointer;display:inline-block;text-align:center;border:0;border-radius:14px;padding:10px 24px;font-weight:900;font-size:14px;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.4)}'+
'.sl3-newbtn{position:absolute;bottom:76px;left:calc(50% + 6px);padding:10px 22px;font-size:13.5px}'+
'#sl3roll{position:absolute;bottom:76px;right:calc(50% + 6px);padding:10px 26px}'+
'.sl3-bottom{position:absolute;inset:0;pointer-events:none}'+
'.sl3-msg{background:rgba(8,20,14,.74);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:6px 18px;font-size:13.5px;font-weight:800}'+
'</style>';
function hudHtml(){
  return '<div class="sl3-top"><div class="sl3-pill">دور <b id="sl3turn">أحمر</b> · الزهر <b id="sl3die">1</b> · محاولات <b id="sl3tries">0</b></div>'+
         '<div class="sl3-msg" id="sl3msg">ارمي الزهر ووصل 100</div></div>'+
         '<div class="sl3-btn sl3-newbtn" id="sl3new" role="button">لعبة جديدة</div>'+
         '<div class="sl3-bottom"><div class="sl3-btn" id="sl3roll" role="button">ارمي الزهر</div></div>';
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='sl3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#sl3new').addEventListener('click', reset);
  hud.querySelector('#sl3roll').addEventListener('click', roll);
  window.addEventListener('resize', onResize);
  reset();
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.SnakeLadder3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  mount:mount, build:build, roll:roll, reset:reset,
  state:function(){ return { pos:S.pos.slice(), turn:S.turn, tries:S.tries, die:S.die, over:S.over, msg:S.msg }; },
  info:function(){ return { ready:B.ready, pos:S.pos.slice(), turn:S.turn, die:S.die, pawns:B.pawns?B.pawns.length:0 }; },
  auto:function(){ if(S.busy||S.over) return 'busy'; roll(); return 'rolled'; }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'snakeladder3d', name:'سلم وتعبان 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M6 20V6a3 3 0 0 1 6 0v12a3 3 0 0 0 6 0V4"/><path d="M3.5 20h5M15.5 4h5"/></svg>',
      tagline:'مية خانة · سلالم وتعابين · 3D',
      mount:mount
    });
  }
}catch(e){}
})();
