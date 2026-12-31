/* سباق سيارات 3D: طريق بيلف، بوابة بعد بوابة، التوقيت والنتيجة. */
(function(){
'use strict';
var THREE=window.THREE, B={}, S=null, HUD={};
function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rx||1,ry||1); t.anisotropy=4;
  try{ if(THREE.SRGBColorSpace!==undefined) t.colorSpace=THREE.SRGBColorSpace; }catch(e){}
  return t;
}
function roadCanvas(){
  var W=256,H=512,c=cv(W,H),g=c.getContext('2d');
  g.fillStyle='#241811'; g.fillRect(0,0,W,H);
  for(var i=0;i<9000;i++){ g.fillStyle='rgba(255,255,255,'+(Math.random()*0.045)+')'; g.fillRect(Math.random()*W,Math.random()*H,2,2); }
  g.fillStyle='#F2E4C2'; g.fillRect(W*0.5-4,0,8,H*0.42);
  g.fillStyle='#D9A94C'; g.fillRect(6,0,7,H); g.fillRect(W-13,0,7,H);
  return c;
}
function sandCanvas(){
  var S=256,c=cv(S,S),g=c.getContext('2d');
  g.fillStyle='#8A6A32'; g.fillRect(0,0,S,S);
  for(var i=0;i<6000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,235,190,0.10)':'rgba(60,40,10,0.12)'; g.fillRect(Math.random()*S,Math.random()*S,3,2); }
  return c;
}
function skyCanvas(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0.00,'#D2704A');
  gr.addColorStop(0.28,'#EBA678');
  gr.addColorStop(0.50,'#F3C48D');
  gr.addColorStop(0.62,'#9CC6DC');
  gr.addColorStop(0.70,'#D6E6E4');
  gr.addColorStop(0.76,'#F2E4C2');
  gr.addColorStop(1.00,'#F2E4C2');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  for(var i=0;i<30;i++){
    var x=Math.random()*W, y=H*(0.02+Math.random()*0.52), r=24+Math.random()*80;
    var cg=g.createRadialGradient(x,y,1,x,y,r);
    cg.addColorStop(0,'rgba(255,255,255,'+(0.10+Math.random()*0.16)+')'); cg.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=cg; g.beginPath(); g.ellipse(x,y,r*2.0,r*0.42,0,0,Math.PI*2); g.fill();
  }
  return c;
}
var ROADW=7.0, GHALF=2.15;   /* نصف عرض البوابة: العمودين على الأسفلت */

function build(host){
  if(!THREE) return null;
  var W=host.clientWidth||1280, H=host.clientHeight||720;
  var ren=new THREE.WebGLRenderer({antialias:true, alpha:true});
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false); ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  try{ ren.outputColorSpace=THREE.SRGBColorSpace; }catch(e){}
  ren.domElement.style.cssText='display:block;width:100%;height:100%';
  host.appendChild(ren.domElement);
  var sc=new THREE.Scene();
  sc.background=null;
  sc.fog=new THREE.Fog(0xE8D6AC, 90, 300);
  var cam=new THREE.PerspectiveCamera(58, W/H, 0.1, 300);
  cam.position.set(2.9, 3.4, 9.4); cam.lookAt(-0.5, 1.00, -7);

  sc.add(new THREE.HemisphereLight(0xCFE9FF, 0x2A1B04, 0.95));
  var sun=new THREE.DirectionalLight(0xFFF0CE, 1.6); sun.position.set(6,12,6);
  sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-14; sun.shadow.camera.right=14; sun.shadow.camera.top=14; sun.shadow.camera.bottom=-14;
  sc.add(sun);

  var groundMat=new THREE.MeshPhysicalMaterial({ map:tex(sandCanvas(),40,70), roughness:0.92, metalness:0.02 });
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(520,900), groundMat);
  ground.rotation.x=-Math.PI/2; ground.position.set(0,-0.02,-380); ground.receiveShadow=true; sc.add(ground);

  var roadMat=new THREE.MeshPhysicalMaterial({ map:tex(roadCanvas(),1,26), roughness:0.72, metalness:0.05, clearcoat:0.3 });
  var road=new THREE.Mesh(new THREE.PlaneGeometry(ROADW,600), roadMat);
  road.rotation.x=-Math.PI/2; road.position.set(0,0.01,-240); road.receiveShadow=true; sc.add(road);

  /* سما */
  host.style.background='linear-gradient(180deg,#D2704A 0%,#E08A5E 12%,#EBA678 22%,#F2C08A 30%,#F6D7A6 35.5%,#F7E3BC 37.5%,#F2E4C2 39%,#F2E4C2 100%)';

  /* جبال في الأفق */
  var mtMat=new THREE.MeshPhysicalMaterial({ color:0x8A6B45, roughness:0.95, metalness:0.02, flatShading:true });
  var mtMat2=new THREE.MeshPhysicalMaterial({ color:0xB79A6E, roughness:0.95, metalness:0.02, flatShading:true });
  var mtMat3=new THREE.MeshPhysicalMaterial({ color:0x9C7C52, roughness:0.95, metalness:0.02, flatShading:true });
  for(var mi=0;mi<34;mi++){
    var grp=mi%3;                                  /* 3 صفوف على مسافات مختلفة */
    var depth=-150-grp*95-Math.random()*45;
    var mx=-320+Math.random()*640;
    var scale=grp===0?1.0:(grp===1?1.5:2.2);
    var mh=(9+Math.random()*30)*scale;
    var mw=(10+Math.random()*22)*scale;
    var mt=new THREE.Mesh(new THREE.ConeGeometry(mw, mh, 5+Math.floor(Math.random()*4)), [mtMat,mtMat2,mtMat3][mi%3]);
    mt.position.set(mx, mh/2-1.5, depth);
    mt.rotation.y=Math.random()*3.14;
    sc.add(mt);
  }

  /* حواف الطريق */
  var kerbMat=new THREE.MeshPhysicalMaterial({ color:0x2A1B04, roughness:0.9, metalness:0.05 });
  [-1,1].forEach(function(s){
    var k=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.16,600), kerbMat);
    k.position.set(s*(ROADW/2+0.46), 0.09, -240); k.receiveShadow=true; sc.add(k);
  });

  /* شجيرات وحجار على الجنبين */
  var bushMat=new THREE.MeshPhysicalMaterial({ color:0x1E5C41, roughness:0.85, metalness:0.02 });
  var rockMat=new THREE.MeshPhysicalMaterial({ color:0x6E6255, roughness:0.9, metalness:0.05 });
  for(var i=0;i<130;i++){
    var side=Math.random()>0.5?1:-1;
    var px=side*(ROADW/2+1.4+Math.random()*22);
    var pz=-Math.random()*300+30;
    if(Math.random()>0.45){
      var b=new THREE.Mesh(new THREE.IcosahedronGeometry(0.5+Math.random()*0.7,0), bushMat);
      b.position.set(px,0.45,pz); b.castShadow=true; b.receiveShadow=true; sc.add(b);
    } else {
      var rk=new THREE.Mesh(new THREE.DodecahedronGeometry(0.35+Math.random()*0.6,0), rockMat);
      rk.position.set(px,0.28,pz); rk.rotation.set(Math.random(),Math.random(),Math.random());
      rk.castShadow=true; rk.receiveShadow=true; sc.add(rk);
    }
  }

  /* السيارة */
  var car=new THREE.Group();
  var bumpMat=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.26, metalness:0.9, envMapIntensity:1.3 });
  var bodyMat=new THREE.MeshPhysicalMaterial({ color:0xE23B45, roughness:0.22, metalness:0.55, clearcoat:1.0, clearcoatRoughness:0.08, envMapIntensity:1.2 });
  var prof=new THREE.Shape();
  prof.moveTo(0.00,0.16); prof.lineTo(0.06,0.40); prof.lineTo(0.62,0.50);
  prof.lineTo(1.02,0.54); prof.lineTo(1.46,0.96); prof.lineTo(2.46,1.00);
  prof.lineTo(2.86,0.62); prof.lineTo(3.06,0.50); prof.lineTo(3.10,0.16);
  prof.lineTo(0.00,0.16);
  var ext=new THREE.ExtrudeGeometry(prof,{ depth:1.46, bevelEnabled:true, bevelSize:0.09, bevelThickness:0.09, bevelSegments:3, steps:1 });
  var body=new THREE.Mesh(ext, bodyMat);
  body.rotation.y=-Math.PI/2; body.position.set(0.73,0.05,-1.55);
  body.castShadow=true; body.receiveShadow=true; car.add(body);

  /* زجاج أمامي وخلفي */
  var glassMat=new THREE.MeshPhysicalMaterial({ color:0x14382C, roughness:0.06, metalness:0.35, clearcoat:1.0, envMapIntensity:1.4 });
  var ws=new THREE.Mesh(new THREE.BoxGeometry(1.44,0.50,0.06), glassMat);
  ws.position.set(0,0.80,-0.30); ws.rotation.x=-0.72; car.add(ws);
  var rw=new THREE.Mesh(new THREE.BoxGeometry(1.30,0.46,0.07), glassMat);
  rw.position.set(0,0.84,0.58); rw.rotation.x=0.55; car.add(rw);
  /* رفارف فوق العجلات */
  var fenderMat=bodyMat;
  [[-1,1.04],[1,1.04],[-1,-1.04],[1,-1.04]].forEach(function(f){
    var fd=new THREE.Mesh(new THREE.TorusGeometry(0.50,0.075,8,16,Math.PI), fenderMat);
    fd.rotation.y=Math.PI/2; fd.position.set(f[0]*0.90, 0.44, f[1]);
    fd.castShadow=true; car.add(fd);
  });
  /* تنانير جانبية */
  [-1,1].forEach(function(sd){
    var sk=new THREE.Mesh(new THREE.BoxGeometry(0.10,0.16,2.10), bumpMat);
    sk.position.set(sd*0.80,0.26,0.0); car.add(sk);
  });
  /* شكمان وديفيوزر */
  [-0.34,0.34].forEach(function(x){
    var ex=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.075,0.22,12), bumpMat);
    ex.rotation.x=Math.PI/2; ex.position.set(x,0.30,1.62); car.add(ex);
  });
  var dif=new THREE.Mesh(new THREE.BoxGeometry(1.30,0.10,0.22), new THREE.MeshPhysicalMaterial({ color:0x241811, roughness:0.8, metalness:0.2 }));
  dif.position.set(0,0.18,1.60); car.add(dif);
  /* سقف */
  var roof=new THREE.Mesh(new THREE.BoxGeometry(1.34,0.06,1.02), bodyMat);
  roof.position.set(0,1.02,0.14); car.add(roof);
  [-1,1].forEach(function(sd){
    var sw=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.32,1.30), glassMat);
    sw.position.set(sd*0.80,0.80,0.16); car.add(sw);
  });

  /* عجلات */
  var wheelMat=new THREE.MeshPhysicalMaterial({ color:0x14100C, roughness:0.88, metalness:0.08 });
  var rimMat=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.22, metalness:0.95, envMapIntensity:1.4 });
  var wheels=[];
  [[-0.99,1.04],[0.99,1.04],[-0.99,-1.04],[0.99,-1.04]].forEach(function(pz){
    var g=new THREE.Group();
    var t=new THREE.Mesh(new THREE.CylinderGeometry(0.44,0.44,0.38,22), wheelMat);
    t.rotation.z=Math.PI/2; t.castShadow=true; g.add(t);
    var rim=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.25,0.40,18), rimMat);
    rim.rotation.z=Math.PI/2; g.add(rim);
    g.position.set(pz[0],0.42,pz[1]); car.add(g); wheels.push(g);
  });

  /* كشافات + تيل + إكصدام */
  var hlMat=new THREE.MeshBasicMaterial({ color:0xFFF6CC });
  [-0.52,0.52].forEach(function(x){
    var hl=new THREE.Mesh(new THREE.BoxGeometry(0.40,0.15,0.09), hlMat);
    hl.position.set(x,0.50,-1.60); car.add(hl);
  });
  var tailMat=new THREE.MeshBasicMaterial({ color:0xFF3A2E });
  [-0.52,0.52].forEach(function(x){
    var tl=new THREE.Mesh(new THREE.BoxGeometry(0.42,0.14,0.08), tailMat);
    tl.position.set(x,0.52,1.60); car.add(tl);
  });
  var bumper=new THREE.Mesh(new THREE.BoxGeometry(1.5,0.15,0.14), bumpMat);
  bumper.position.set(0,0.24,1.60); car.add(bumper);
  var wing=new THREE.Mesh(new THREE.BoxGeometry(1.45,0.06,0.30), bumpMat);
  wing.position.set(0,1.05,1.42); car.add(wing);
  car.position.set(0,0,0); sc.add(car);

  B.ren=ren; B.sc=sc; B.cam=cam; B.car=car; B.wheels=wheels; B.roadMat=roadMat; B.W=W; B.H=H;
  return {ren:ren, sc:sc, cam:cam};
}

/* ===== اللعب ===== */
var G={ x:0, brake:false, speed:15, dist:0, gates:0, miss:0, t:0, over:false, best:0 };
var GATES=[], LINES=[];
function resetGame(){
  G={ x:0, brake:false, speed:15, dist:0, gates:0, miss:0, t:0, over:false, best:G.best||0 };
  GATES.forEach(function(g){ if(g.g.parent) g.g.parent.remove(g.g); });
  GATES=[];
  for(var i=0;i<6;i++) spawnGate(-34 - i*46);
  if(B.car) B.car.position.x=0;
  if(HUD.btn) HUD.btn.style.display='none';
  say('حرّك ناحية البوابة — واضغط باستمرار تفرمل');
  refresh();
}
function spawnGate(z){
  var g=new THREE.Group();
  var mat=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.25, metalness:0.9, envMapIntensity:1.2 });
  var pw=0.30;
  [-1,1].forEach(function(s){
    var p=new THREE.Mesh(new THREE.BoxGeometry(pw,2.6,pw), mat);
    p.position.set(s*GHALF,1.3,0); p.castShadow=true; g.add(p);
    var cap=new THREE.Mesh(new THREE.SphereGeometry(0.22,14,12), mat);
    cap.position.set(s*GHALF,2.66,0); g.add(cap);
  });
  var top=new THREE.Mesh(new THREE.BoxGeometry(GHALF*2+0.34,0.18,0.30),
    new THREE.MeshPhysicalMaterial({ color:0xE23B45, roughness:0.4, metalness:0.3 }));
  top.position.set(0,2.62,0); g.add(top);
  var ox=(Math.random()*2-1)*0.95;
  g.position.set(ox,0,z);
  B.sc.add(g);
  GATES.push({ g:g, z:z, x:ox, passed:false });
}
function refresh(){
  if(HUD.dist) HUD.dist.textContent=Math.round(G.dist);
  if(HUD.gates) HUD.gates.textContent=String(G.gates);
  if(HUD.time) HUD.time.textContent=G.t.toFixed(1);
}
function say(t){ if(HUD.msg) HUD.msg.textContent=t; }
function gword(n){
  if(n===1) return 'بوابة واحدة';
  if(n===2) return 'بوابتين';
  if(n>=3&&n<=10) return n+' بوابات';
  return n+' بوابة';
}
function tick(dt){
  if(G.over) return;
  G.t+=dt;
  var want=G.brake?7:Math.min(48, 15+G.t*0.55);
  G.speed += (want-G.speed)*Math.min(1,dt*2.2);
  G.dist+=G.speed*dt;
  if(B.roadMat && B.roadMat.map){ B.roadMat.map.offset.y = (B.roadMat.map.offset.y + G.speed*dt/600*26) % 1; }
  B.wheels.forEach(function(w){ w.children.forEach(function(ch){ ch.rotation.x -= G.speed*dt*2.6; }); });
  B.car.position.x += (G.x - B.car.position.x)*Math.min(1,dt*9);
  B.car.rotation.z = (G.x - B.car.position.x)*-0.06;
  B.car.position.y = Math.sin(G.t*9)*0.012;
  GATES.forEach(function(o){
    o.z += G.speed*dt;
    o.g.position.z = o.z;
    if(!o.passed && o.z > 0){
      o.passed=true; o.g.visible=false;
      if(Math.abs(G.x-o.x) < GHALF-0.45){ G.gates++; say(gword(G.gates)+' — كمّل!'); }
      else { G.miss++; say('خارج البوابة'); }
      if(G.miss>=3){ endGame(); }
    }
  });
  for(var i=GATES.length-1;i>=0;i--){ if(GATES[i].z>14){ B.sc.remove(GATES[i].g); GATES.splice(i,1); } }
  var far=GATES.length?Math.min.apply(null,GATES.map(function(o){return o.z;})):0;
  if(GATES.length<6) spawnGate(far-46);
  if(G.gates>=12) endGame();
  refresh();
}
function endGame(){
  G.over=true;
  var win=G.gates>=12;
  say(win?('فزت! 12 بوابة في '+G.t.toFixed(1)+' ثانية'):('خلصت — '+gword(G.gates)+' و'+G.miss+' خروج'));
  if(HUD.btn) HUD.btn.style.display='block';
}

/* ===== الإدخال والواجهة ===== */
function ensureCSS(){
  if(document.getElementById('rc-css')) return;
  var st=document.createElement('style'); st.id='rc-css';
  st.textContent=[
    '.rc-hud{position:absolute;top:10px;right:12px;display:flex;gap:8px;flex-direction:row-reverse;z-index:5;pointer-events:none}',
    '.rc-pill{background:linear-gradient(180deg,rgba(18,32,52,.94),rgba(6,14,26,.96));border:2px solid #D9A94C;border-radius:14px;',
    'padding:7px 14px;color:#F7F1DF;font:700 20px/1.2 Tajawal,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.55);min-width:92px;text-align:center}',
    '.rc-pill b{color:#F2C766;font-size:23px}',
    '.rc-pill small{display:block;font:700 12px/1.3 Tajawal,system-ui,sans-serif;color:#9FC4AE}',
    '.rc-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:96px;   /* فوق زرار فرامل — كان راكب عليه */background:linear-gradient(180deg,rgba(18,32,52,.95),rgba(6,14,26,.97));',
    'border:2px solid #D9A94C;border-radius:16px;padding:10px 22px;color:#F7F1DF;font:700 21px/1.3 Tajawal,system-ui,sans-serif;',
    'box-shadow:0 8px 24px rgba(0,0,0,.6);z-index:6;white-space:nowrap}',
    '.rc-again{position:absolute;left:50%;transform:translateX(-50%);bottom:74px;background:linear-gradient(180deg,#E3B65C,#B8862F);',
    'border:2px solid #FFE9B0;border-radius:14px;padding:9px 26px;color:#241703;font:800 19px/1.2 Tajawal,system-ui,sans-serif;cursor:pointer;display:none;z-index:7}'
  ].join('');
  document.head.appendChild(st);
}
function mount(host){
  ensureCSS();
  var root=document.createElement('div');
  root.className='rc-root';
  root.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;background:#0A2038;direction:rtl;touch-action:none;overflow:hidden';
  document.body.appendChild(root);
  var w=document.createElement('div'); w.style.cssText='position:absolute;inset:0'; root.appendChild(w);
  var built=build(w); if(!built){ root.remove(); return null; }
  var hud=document.createElement('div'); hud.className='rc-hud';
  hud.innerHTML='<div class="rc-pill"><small>البوابات</small><b id="rc-gates">0</b></div>'+
                '<div class="rc-pill"><small>المسافة</small><b id="rc-dist">0</b></div>'+
                '<div class="rc-pill"><small>الوقت</small><b id="rc-time">0.0</b></div>';
  w.appendChild(hud);
  HUD.gates=document.getElementById('rc-gates'); HUD.dist=document.getElementById('rc-dist'); HUD.time=document.getElementById('rc-time');
  var msg=document.createElement('div'); msg.className='rc-msg'; w.appendChild(msg); HUD.msg=msg;
  var btn=document.createElement('button'); btn.className='rc-again'; btn.textContent='اللعبة تاني';
  w.appendChild(btn); HUD.btn=btn;
  btn.addEventListener('click', function(e){ e.stopPropagation(); resetGame(); });
  var brk=document.createElement('button');
  brk.className='rc-brake'; brk.type='button'; brk.textContent='فرامل';
  brk.style.cssText='position:absolute;right:26px;bottom:22px;left:auto;transform:none;z-index:7;padding:16px 46px;border-radius:16px;border:2px solid #FFE9B0;background:linear-gradient(180deg,#E3B65C,#B8862F);color:#241703;font-family:inherit;font-size:21px;font-weight:900;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5);touch-action:none;user-select:none';
  w.appendChild(brk);
  ['pointerdown','touchstart'].forEach(function(ev){ brk.addEventListener(ev,function(e){ G.brake=true; e.preventDefault(); e.stopPropagation(); },{passive:false}); });
  ['pointerup','pointerleave','pointercancel','touchend','touchcancel'].forEach(function(ev){ brk.addEventListener(ev,function(e){ G.brake=false; e.preventDefault(); },{passive:false}); });

  function steerTo(clientX){
    var r=B.ren.domElement.getBoundingClientRect();
    var f=((clientX-r.left)/r.width)*2-1;
    G.x=Math.max(-(ROADW/2-0.9), Math.min(ROADW/2-0.9, f*(ROADW/2-0.9)));
  }
  var cvs=B.ren.domElement;
  cvs.addEventListener('pointerdown', function(e){ steerTo(e.clientX); e.preventDefault(); });
  cvs.addEventListener('pointermove', function(e){ if(e.buttons) { steerTo(e.clientX); e.preventDefault(); } });
  cvs.addEventListener('touchstart', function(e){ if(e.touches[0]) steerTo(e.touches[0].clientX); e.preventDefault(); }, {passive:false});
  cvs.addEventListener('touchmove', function(e){ if(e.touches[0]) steerTo(e.touches[0].clientX); e.preventDefault(); }, {passive:false});
  window.addEventListener('pointerup', function(){ G.brake=false; });
  window.addEventListener('touchend', function(){ G.brake=false; });
  window.addEventListener('keydown', function(e){ if(e.key===' '){ G.brake=true; } });
  window.addEventListener('keyup', function(e){ if(e.key===' '){ G.brake=false; } });
  window.addEventListener('keydown', function(e){
    if(e.key==='ArrowLeft') G.x=Math.max(-(ROADW/2-0.9), G.x-0.7);
    if(e.key==='ArrowRight') G.x=Math.min(ROADW/2-0.9, G.x+0.7);
  });
  window.addEventListener('resize', onResize);
  resetGame();
  var prev=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000, dt=prev?Math.min(0.05,t-prev):0.016; prev=t;
    try{ tick(dt); }catch(e){}
    try{ B.ren.render(B.sc,B.cam); }catch(e){}
  }
  B.raf=requestAnimationFrame(loop);
  return { destroy:function(){
    cancelAnimationFrame(B.raf);
    window.removeEventListener('resize', onResize);
    try{ if(root.parentElement) root.parentElement.removeChild(root); }catch(e){}
    try{ B.ren.dispose(); }catch(e){}
  }};
}
function onResize(){
  if(!B.ren) return;
  var host=B.ren.domElement.parentElement;
  var W=host?host.clientWidth:innerWidth, H=host?host.clientHeight:innerHeight;
  B.ren.setSize(W,H,false); var _A=(W>0&&H>0)?(W/H):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=B.cam.userData._fov||B.cam.fov; B.cam.userData._fov=_base;
    B.cam.fov=(_A<1.05)?Math.min(78, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.6/_A)*180/Math.PI):_base;
    B.cam.aspect=_A; B.cam.updateProjectionMatrix();
}
try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'race3d', name:'سباق سيارات',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M3 15h18"/><path d="M5 15l1.6-4.2A2 2 0 0 1 8.5 9.5h7a2 2 0 0 1 1.9 1.3L19 15"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>',
      tagline:'طريق وعر · 12 بوابة · 3 خروجات وتخلص',
      mount:mount
    });
  }
}catch(e){}
})();
