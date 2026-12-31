/* الرماية بالسهام 3D: قوس حقيقي، سهم، هدف بحلقات، ١٠ أسهم والنقاط.
   الفوز: أعلى مجموع من ١٠ أسهم. */
(function(){
'use strict';
var THREE=window.THREE;
var HUD=null, G=null, B={};
var el=function(s){ return document.querySelector(s); };
function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rx||1,ry||1); t.anisotropy=4;
  try{ if(THREE.SRGBColorSpace!==undefined) t.colorSpace=THREE.SRGBColorSpace; }catch(e){}
  return t;
}
function grassCanvas(){
  var S=512,c=cv(S,S),g=c.getContext('2d');
  g.fillStyle='#237A54'; g.fillRect(0,0,S,S);
  /* بقع لون عشوائية */
  for(var i=0;i<140;i++){
    var x=Math.random()*S,y=Math.random()*S,r=14+Math.random()*46;
    var rg=g.createRadialGradient(x,y,1,x,y,r);
    var dark=Math.random()>0.5;
    rg.addColorStop(0, dark?'rgba(8,48,32,0.13)':'rgba(130,200,130,0.12)');
    rg.addColorStop(1,'rgba(0,0,0,0)');
    g.fillStyle=rg; g.beginPath(); g.arc(x,y,r,0,Math.PI*2); g.fill();
  }
  /* خطوط قص مائلة */
  for(var b=-8;b<16;b++){
    g.save(); g.translate(b*46,0); g.rotate(-0.14);
    g.fillStyle=(b%2===0)?'rgba(255,255,255,0.05)':'rgba(0,0,0,0.05)';
    g.fillRect(0,-S,S,34); g.restore();
  }
  /* نجيل قصير */
  for(var j=0;j<24000;j++){
    var gx=Math.random()*S, gy=Math.random()*S;
    g.strokeStyle=Math.random()>0.5?'rgba(150,215,150,0.16)':'rgba(4,40,26,0.20)';
    g.lineWidth=1; g.beginPath(); g.moveTo(gx,gy); g.lineTo(gx+(Math.random()*2-1)*2, gy-2-Math.random()*3); g.stroke();
  }
  return c;
}
function targetCanvas(){
  var S=512,c=cv(S,S),g=c.getContext('2d');
  g.clearRect(0,0,S,S);
  var rings=[[256,'#F7F1DF'],[204,'#14513A'],[153,'#0F3D2B'],[102,'#E23B45'],[51,'#D9A94C']];
  rings.forEach(function(r){ g.beginPath(); g.arc(S/2,S/2,r[0],0,Math.PI*2); g.fillStyle=r[1]; g.fill(); });
  g.strokeStyle='rgba(0,0,0,0.35)'; g.lineWidth=3;
  rings.forEach(function(r){ g.beginPath(); g.arc(S/2,S/2,r[0],0,Math.PI*2); g.stroke(); });
  return c;
}
function woodCanvas(){
  var S=256,c=cv(S,S),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,S,0);
  gr.addColorStop(0,'#6B4A22'); gr.addColorStop(.5,'#9C6F35'); gr.addColorStop(1,'#5B3D1C');
  g.fillStyle=gr; g.fillRect(0,0,S,S);
  for(var i=0;i<40;i++){ g.strokeStyle='rgba(0,0,0,'+(Math.random()*0.12)+')'; g.lineWidth=1+Math.random()*2;
    g.beginPath(); g.moveTo(0,Math.random()*S); g.bezierCurveTo(S*.3,Math.random()*S,S*.7,Math.random()*S,S,Math.random()*S); g.stroke(); }
  return c;
}
function skyCanvas(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0.00,'#4FA8D8');
  gr.addColorStop(0.30,'#79C2E4');
  gr.addColorStop(0.58,'#A9D8EC');
  gr.addColorStop(0.80,'#D9E6DE');
  gr.addColorStop(1.00,'#F2E2BC');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  var rg=g.createRadialGradient(W*0.66,H*0.97,8,W*0.66,H*0.97,H*0.62);
  rg.addColorStop(0,'rgba(255,240,205,0.75)'); rg.addColorStop(1,'rgba(255,240,205,0)');
  g.fillStyle=rg; g.fillRect(0,0,W,H);
  /* سحاب رقيق */
  for(var i=0;i<26;i++){
    var x=Math.random()*W, y=H*(0.06+Math.random()*0.42), r=30+Math.random()*80;
    var cg=g.createRadialGradient(x,y,1,x,y,r);
    cg.addColorStop(0,'rgba(255,255,255,0.32)'); cg.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=cg; g.beginPath(); g.ellipse(x,y,r*1.8,r*0.55,0,0,Math.PI*2); g.fill();
  }
  return c;
}
var SPD=17.0;              /* سرعة السهم م/ث */
var TR=1.43;               /* نصف قطر الهدف */
var TZ=-9.0, TY=1.55;      /* مكان الهدف */
var RINGS=[1.43,1.14,0.86,0.57,0.29];
var SCORES=[2,4,6,8,10];

function buildMats(){
  B.grass=new THREE.MeshPhysicalMaterial({ map:tex(grassCanvas(),10,16), roughness:0.85, metalness:0.02, envMapIntensity:0.35 });
  B.face=new THREE.MeshBasicMaterial({ map:tex(targetCanvas(),1,1) });
  B.wood=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(),1,1), roughness:0.55, metalness:0.15, clearcoat:0.4, envMapIntensity:0.6 });
  B.bowMat=new THREE.MeshPhysicalMaterial({ color:0x8A5A24, roughness:0.34, metalness:0.35, clearcoat:0.7, envMapIntensity:0.9 });
  B.stringMat=new THREE.MeshBasicMaterial({ color:0xF3E7CE });
  B.shaft=new THREE.MeshPhysicalMaterial({ color:0xD8C08A, roughness:0.5, metalness:0.1 });
  B.head=new THREE.MeshPhysicalMaterial({ color:0xC9CED6, roughness:0.15, metalness:0.95, envMapIntensity:1.4 });
  B.fletch=new THREE.MeshPhysicalMaterial({ color:0xE23B45, roughness:0.6, metalness:0.05 });
  B.gold=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.25, metalness:0.9, envMapIntensity:1.2 });
}

function fitCam(cam, aspect){
  var fov=cam.fov*Math.PI/180;
  var hfov=2*Math.atan(Math.tan(fov/2)*aspect);
  /* نخلي مسافة الهدف تغطي العرض المتاح */
  var need=2.6;
  var D=(need/2)/Math.tan(hfov/2);
  /* في البورتريه الـhfov ضيق فـD بيكبر — الحد الأقصى 3.2 كان بيقص القوس من الشمال */
  cam.position.set(0, 1.62, Math.min(5.4, Math.max(1.6, D*0.42)));
  cam.lookAt(0, 1.28, TZ+2.2);
  cam.updateProjectionMatrix();
}

function build(host){
  if(!THREE) return null;
  buildMats();
  var W=host.clientWidth||1280, H=host.clientHeight||720;
  var ren=new THREE.WebGLRenderer({antialias:true, alpha:false});
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  try{ ren.outputColorSpace=THREE.SRGBColorSpace; }catch(e){}
  ren.domElement.style.cssText='display:block;width:100%;height:100%';
  host.appendChild(ren.domElement);

  var sc=new THREE.Scene();
  sc.background=new THREE.Color(0x0A2A20);
  sc.fog=new THREE.Fog(0x143A2C, 30, 95);
  var cam=new THREE.PerspectiveCamera(46, W/H, 0.05, 200);
  fitCam(cam, W/H);

  sc.add(new THREE.HemisphereLight(0xFFF2D8, 0x14382C, 0.9));
  var sun=new THREE.DirectionalLight(0xFFF0CE, 1.7); sun.position.set(5,9,4);
  sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-8; sun.shadow.camera.right=8; sun.shadow.camera.top=8; sun.shadow.camera.bottom=-8;
  sc.add(sun);
  var fill=new THREE.DirectionalLight(0x9FD8FF,0.35); fill.position.set(-6,5,-4); sc.add(fill);

  /* الأرض */
  var ground=new THREE.Mesh(new THREE.PlaneGeometry(60,80), B.grass);
  ground.rotation.x=-Math.PI/2; ground.position.set(0,0,-20); ground.receiveShadow=true; sc.add(ground);

  /* سما */
  var sky=new THREE.Mesh(new THREE.PlaneGeometry(150,30),
    new THREE.MeshBasicMaterial({ map:tex(skyCanvas(),1,1), depthWrite:false, fog:false }));
  sky.position.set(0,14.5,-46); sc.add(sky);

  /* خط الرمي الخشبي عند رجلين الرامي */
  var plank=new THREE.Mesh(new THREE.BoxGeometry(3.6,0.06,0.30), B.wood);
  plank.position.set(0,0.03,-0.05); plank.receiveShadow=true; plank.castShadow=true; sc.add(plank);

  /* الهدف */
  var tg=new THREE.Group();
  var disc=new THREE.Mesh(new THREE.CylinderGeometry(TR,TR,0.10,64), B.face);
  disc.rotation.x=Math.PI/2; disc.castShadow=true; disc.receiveShadow=true; tg.add(disc);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(TR,0.045,10,64), B.gold);
  rim.position.z=0.02; rim.castShadow=true; tg.add(rim);
  var back=new THREE.Mesh(new THREE.CylinderGeometry(TR*0.98,TR*0.98,0.12,48), B.wood);
  back.rotation.x=Math.PI/2; back.position.z=-0.09; tg.add(back);
  tg.position.set(0,TY,TZ); sc.add(tg);
  /* حامل الهدف */
  [-1,1].forEach(function(s){
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.06,TY+0.25,16), B.wood);
    leg.position.set(s*TR*0.62,(TY+0.25)/2-0.05,TZ-0.12); leg.rotation.z=s*0.10; leg.castShadow=true; sc.add(leg);
  });

  /* القوس */
  var bow=new THREE.Group();
  var curve=new THREE.CatmullRomCurve3([
    new THREE.Vector3(0,0.60,0), new THREE.Vector3(0.12,0.32,0), new THREE.Vector3(0.16,0,0),
    new THREE.Vector3(0.12,-0.32,0), new THREE.Vector3(0,-0.60,0)
  ]);
  var limb=new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.035, 12, false), B.bowMat);
  limb.castShadow=true; bow.add(limb);
  var string=new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.004,1.20,6), B.stringMat);
  string.position.set(0.0,0,0); bow.add(string);
  var grip=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.20,16), B.wood);
  grip.rotation.z=Math.PI/2; grip.position.set(0.15,0,0); bow.add(grip);
  bow.scale.set(0.46,0.46,0.46);
  bow.position.set(-0.58,1.00,0.00); bow.rotation.set(0,0.46,-0.12); sc.add(bow);

  /* السهم */
  var arrow=new THREE.Group();
  var shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.80,10), B.shaft);
  shaft.rotation.x=Math.PI/2; shaft.castShadow=true; arrow.add(shaft);
  var head=new THREE.Mesh(new THREE.ConeGeometry(0.030,0.10,12), B.head);
  head.rotation.x=Math.PI/2; head.position.z=0.45; arrow.add(head);
  [0,1,2].forEach(function(i){
    var f=new THREE.Mesh(new THREE.BoxGeometry(0.004,0.055,0.14), B.fletch);
    f.position.set(0,0,-0.34); f.rotation.z=i*Math.PI/1.5; arrow.add(f);
  });
  arrow.scale.set(0.62,0.62,0.62);
  arrow.position.set(-0.58,1.02,0.00); sc.add(arrow);

  B.ren=ren; B.sc=sc; B.cam=cam; B.bow=bow; B.arrow=arrow; B.tg=tg; B.W=W; B.H=H;
  return { ren:ren, sc:sc, cam:cam };
}

/* ===== اللعب ===== */
var S={ shots:0, total:0, left:10, flying:false, over:false };
var P={ x:-0.58, y:1.02, z:0.00, vx:0, vy:0, vz:0 };
var AIMV={ vx:VX0(), vy:VY0() };
var MARK=null, STUCK=[], LAST=null;
var host0=null, hud=null, msgEl=null, btnEl=null;

function hudCSS(){
  return [
    '.ar-wrap{position:absolute;inset:0;overflow:hidden;background:#071A14}',
    '.ar-hud{position:absolute;top:10px;right:12px;display:flex;gap:8px;flex-direction:row-reverse;pointer-events:none;z-index:5}',
    '.ar-pill{background:linear-gradient(180deg,rgba(20,44,34,.94),rgba(8,24,18,.96));border:2px solid #D9A94C;',
    'border-radius:14px;padding:7px 14px;color:#F7F1DF;font:700 20px/1.2 "Tajawal",system-ui,sans-serif;',
    'box-shadow:0 6px 18px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);min-width:96px;text-align:center;direction:rtl}',
    '.ar-pill b{color:#F2C766;font-size:23px}',
    '.ar-pill small{display:block;font:700 12px/1.3 "Tajawal",system-ui,sans-serif;color:#9FC4AE;letter-spacing:.4px}',
    '.ar-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:14px;background:linear-gradient(180deg,rgba(20,44,34,.95),rgba(8,24,18,.97));',
    'border:2px solid #D9A94C;border-radius:16px;padding:10px 22px;color:#F7F1DF;font:700 21px/1.3 "Tajawal",system-ui,sans-serif;',
    'box-shadow:0 8px 24px rgba(0,0,0,.6);z-index:6;white-space:nowrap;direction:rtl;max-width:92%}',
    '.ar-again{position:absolute;left:50%;transform:translateX(-50%);bottom:74px;background:linear-gradient(180deg,#E3B65C,#B8862F);',
    'border:2px solid #FFE9B0;border-radius:14px;padding:9px 26px;color:#241703;font:800 19px/1.2 "Tajawal",system-ui,sans-serif;',
    'cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.5);z-index:7;display:none}',
    '.ar-hint{position:absolute;left:50%;transform:translateX(-50%);top:78px;   /* تحت بانل الأسهم — كان راكب عليه */color:#CFE7D8;font:700 16px/1.3 "Tajawal",system-ui,sans-serif;',
    'background:rgba(6,20,15,.62);border-radius:10px;padding:5px 14px;z-index:5;pointer-events:none;direction:rtl}'
  ].join('');
}
function ensureCSS(){
  if(document.getElementById('ar-css')) return;
  var st=document.createElement('style'); st.id='ar-css'; st.textContent=hudCSS();
  document.head.appendChild(st);
}
function hudBuild(host){
  ensureCSS();
  host0=host;
  host.style.position='relative';
  hud=document.createElement('div'); hud.className='ar-hud';
  hud.innerHTML='<div class="ar-pill"><small>المجموع</small><b id="ar-total">0</b></div>'+
                '<div class="ar-pill"><small>الأسهم</small><b id="ar-left">10</b></div>';
  host.appendChild(hud);
  var hint=document.createElement('div'); hint.className='ar-hint';
  hint.textContent='اضغط على الهدف في المكان اللي عايز تصيبه — ١٠ أسهم';
  host.appendChild(hint);
  msgEl=document.createElement('div'); msgEl.className='ar-msg';
  msgEl.textContent='١٠ أسهم — اضرب الهدف'; host.appendChild(msgEl);
  btnEl=document.createElement('button'); btnEl.className='ar-again'; btnEl.textContent='اللعبة تاني';
  host.appendChild(btnEl);
  btnEl.addEventListener('click', function(e){ e.stopPropagation(); resetGame(); });
}
function setMsg(t){ if(msgEl) msgEl.textContent=t; }
function refresh(){
  var t=el('#ar-total'), l=el('#ar-left');
  if(t) t.textContent=String(S.total);
  if(l) l.textContent=String(S.left);
}
function resetGame(){
  S={ shots:0, total:0, left:10, flying:false, over:false };
  STUCK.forEach(function(m){ if(m.parent) m.parent.remove(m); });
  STUCK=[];
  P={ x:-0.58, y:1.02, z:0.00, vx:0, vy:0, vz:0 };
  AIMV={ vx:VX0(), vy:VY0() };
  if(B.arrow) B.arrow.visible=true;
  if(btnEl) btnEl.style.display='none';
  if(MARK) MARK.visible=true;
  setMsg('١٠ أسهم — اضرب الهدف');
  refresh();
}

/* علامة التصويب */
function makeMark(){
  var g=new THREE.Group();
  var ring=new THREE.Mesh(new THREE.TorusGeometry(0.085,0.014,8,28), B.gold);
  g.add(ring);
  var dot=new THREE.Mesh(new THREE.SphereGeometry(0.022,12,10), B.gold);
  g.add(dot);
  g.position.set(0,TY,TZ+0.07);
  B.sc.add(g);
  return g;
}
function VY0(){ var t=(P.z-TZ)/SPD; return (TY - P.y + 4.9*t*t)/t; }
function VX0(){ var t=(P.z-TZ)/SPD; return (0 - P.x)/t; }
function predict(){
  var vz=SPD;
  var t=(P.z-TZ)/vz;
  var x=P.x + AIMV.vx*t;
  var y=P.y + AIMV.vy*t - 4.9*t*t;
  return { x:x, y:y, t:t, vz:vz };
}
function updateMark(){
  if(!MARK) return;
  var p=predict();
  MARK.position.set(p.x, p.y, TZ+0.07);
  MARK.visible=true;
}
function shoot(){
  if(S.flying || S.over) return;
  var p=predict();
  P.vx=AIMV.vx; P.vy=AIMV.vy; P.vz=-p.vz;
  S.flying=true; S.left--; refresh();
  if(MARK) MARK.visible=false;
  setMsg('السهم في الهوا…');
}
function ringScore(x,y){
  var dx=x-0, dy=y-TY;
  var r=Math.sqrt(dx*dx+dy*dy);
  for(var i=RINGS.length-1;i>=0;i--){ if(r<=RINGS[i]) return SCORES[i]; }
  return 0;
}
function stickArrow(x,y){
  var g=new THREE.Group();
  var sh=new THREE.Mesh(new THREE.CylinderGeometry(0.036,0.036,0.72,12), B.shaft);
  sh.rotation.x=Math.PI/2; sh.position.z=0.36; sh.castShadow=true; g.add(sh);
  var hd=new THREE.Mesh(new THREE.ConeGeometry(0.058,0.16,14), B.head);
  hd.rotation.x=-Math.PI/2; hd.position.z=-0.06; g.add(hd);
  for(var i=0;i<4;i++){
    var f=new THREE.Mesh(new THREE.BoxGeometry(0.014,0.14,0.26), B.fletch);
    f.position.set(0,0,0.60); f.rotation.z=i*Math.PI/2; g.add(f);
  }
  var nock=new THREE.Mesh(new THREE.CylinderGeometry(0.030,0.030,0.05,10), B.head);
  nock.rotation.x=Math.PI/2; nock.position.z=0.72; g.add(nock);
  g.position.set(x,y,TZ+0.05);
  g.rotation.set(-0.42+Math.random()*0.16, (Math.random()-0.5)*0.30, 0);
  B.sc.add(g); STUCK.push(g);
}
function land(){
  var x=P.x, y=P.y;
  var sc=0, onBoard=false;
  var dx=x, dy=y-TY, r=Math.sqrt(dx*dx+dy*dy);
  if(r<=TR){ onBoard=true; sc=ringScore(x,y); }
  LAST={ x:x, y:y, r:r, sc:sc, on:onBoard };
  if(onBoard){
    stickArrow(x,y);
    S.total+=sc;
    if(sc===10) setMsg('إصابة في الذهب! +10');
    else if(sc>=8) setMsg('إصابة حمرا +'+sc);
    else setMsg('إصابة +'+sc);
  } else {
    setMsg('بره الهدف');
  }
  refresh();
  S.flying=false; P.x=-0.58; P.y=1.02; P.z=0.00;
  if(S.left<=0){ endGame(); }
  else { setTimeout(function(){ if(B.arrow){ B.arrow.visible=true; } setMsg('الأسهم '+S.left+' — صوّب تاني'); }, 520); }
}
function endGame(){
  S.over=true;
  if(B.arrow) B.arrow.visible=false;
  var t=S.total;
  var txt = t>=70 ? ('فوز! مجموعك '+t+' من 100') : ('خلّصت — مجموعك '+t+' من 100، محتاج 70 للفوز');
  setMsg(txt);
  if(btnEl) btnEl.style.display='block';
}

/* السحب للتصويب */
var DRAG={ on:false };
var PLANE=null;
function pt(e){
  var r=B.ren.domElement.getBoundingClientRect();
  var p=(e.touches&&e.touches[0])||(e.changedTouches&&e.changedTouches[0])||e;
  return { x:p.clientX-r.left, y:p.clientY-r.top, w:r.width, h:r.height };
}
function toTarget(cx, cy){
  if(!PLANE) PLANE=new THREE.Plane(new THREE.Vector3(0,0,1), -TZ);
  var r=B.ren.domElement.getBoundingClientRect();
  var ndc=new THREE.Vector2(((cx-r.left)/r.width)*2-1, -((cy-r.top)/r.height)*2+1);
  var ray=new THREE.Raycaster(); ray.setFromCamera(ndc, B.cam);
  var p=new THREE.Vector3();
  if(ray.ray.intersectPlane(PLANE, p)) return p;
  return null;
}
function aimAt(cx, cy){
  var p=toTarget(cx, cy);
  if(!p) return;
  var t=(P.z-TZ)/SPD;
  var hx=Math.max(-2.2, Math.min(2.2, p.x));
  var hy=Math.max(0.05, Math.min(3.0, p.y));
  AIMV.vx=(hx-P.x)/t;
  AIMV.vy=(hy-P.y + 4.9*t*t)/t;
  if(MARK){ MARK.visible=false; }
}
function onDown(e){
  if(S.flying||S.over) return;
  var p=pt(e); DRAG.on=true; aimAt(p.x,p.y); e.preventDefault();
}
function onMove(e){
  if(S.flying||S.over) return;
  var p=pt(e); aimAt(p.x,p.y); e.preventDefault();
}
function onUp(e){
  if(S.flying||S.over) return;
  var p=pt(e); aimAt(p.x,p.y); DRAG.on=false; shoot(); e.preventDefault();
}
/* ===== الحلقة والتشغيل ===== */
function tick(dt){
  if(S.flying){
    var n=Math.max(1, Math.ceil(dt/(1/120))), h=dt/n;
    for(var i=0;i<n;i++){
      P.vy -= 9.8*h;
      P.x += P.vx*h; P.y += P.vy*h; P.z += P.vz*h;
      if(P.z<=TZ){ P.z=TZ; break; }
    }
    if(B.arrow){
      B.arrow.position.set(P.x,P.y,P.z);
      B.arrow.lookAt(P.x+P.vx*0.1, P.y+P.vy*0.1, P.z+P.vz*0.1);
    }
    if(P.z<=TZ){ P.z=TZ; land(); }
    if(P.y<0.02 && !S.flying){ }
  } else if(B.arrow && B.arrow.visible){
    var p=predict();
    B.arrow.position.set(P.x, P.y, P.z);
    B.arrow.lookAt(p.x, p.y, TZ);
    B.bow.rotation.z = (AIMV.vx*-0.06);
  }
}
function onResize(){
  if(!B.ren) return;
  var host=B.ren.domElement.parentElement;
  var W=host?host.clientWidth:window.innerWidth, H=host?host.clientHeight:window.innerHeight;
  B.W=W; B.H=H;
  B.ren.setSize(W,H,false);
  B.cam.aspect=W/H; fitCam(B.cam, W/H);
}
function mount(host){
  var root=document.createElement('div');
  root.className='ar-root';
  root.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;background:#071A14;direction:rtl;touch-action:none;overflow:hidden';
  document.body.appendChild(root);
  var w=document.createElement('div');
  w.style.cssText='position:absolute;inset:0';
  root.appendChild(w);
  var built=build(w);
  if(!built){ root.remove(); return null; }
  hudBuild(w);
  MARK=makeMark(); MARK.visible=false;
  var cvs=B.ren.domElement;
  cvs.style.touchAction='none';
  cvs.addEventListener('pointerdown', onDown);
  cvs.addEventListener('pointermove', onMove);
  cvs.addEventListener('pointerup', onUp);
  cvs.addEventListener('pointercancel', onUp);
  cvs.addEventListener('touchstart', onDown, {passive:false});
  cvs.addEventListener('touchmove', onMove, {passive:false});
  cvs.addEventListener('touchend', onUp, {passive:false});
  window.addEventListener('resize', onResize);
  resetGame();
  var prev=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000; var dt=prev?Math.min(0.045,t-prev):0.016; prev=t;
    try{ tick(dt); }catch(e){}
    try{ B.ren.render(B.sc,B.cam); }catch(e){}
  }
  B.raf=requestAnimationFrame(loop);
  /* مسبار للتشخيص */
  var dbg=document.createElement('div'); dbg.id='ar-dbg';
  var DBG=/[?&]debug=1/.test(location.search);
  dbg.style.cssText='position:fixed;left:4px;bottom:4px;color:#9FE6C4;font:11px monospace;z-index:99999;pointer-events:none;opacity:.85';
  if(DBG) document.body.appendChild(dbg);
  setInterval(function(){
    dbg.textContent=(LAST?('r='+LAST.r.toFixed(2)+' sc='+LAST.sc+' y='+LAST.y.toFixed(2)+' | '):'')+'a='+S.total+' l='+S.left+' fly='+(S.flying?1:0)+' x='+P.x.toFixed(2)+' y='+P.y.toFixed(2)+' z='+P.z.toFixed(2)+' avx='+AIMV.vx.toFixed(2)+' avy='+AIMV.vy.toFixed(2);
  }, 250);
  return { destroy:function(){
    cancelAnimationFrame(B.raf);
    window.removeEventListener('resize', onResize);
    var d=document.getElementById('ar-dbg'); if(d) d.remove();
    try{ if(root.parentElement) root.parentElement.removeChild(root); }catch(e){}
    try{ B.ren.dispose(); }catch(e){}
  }};
}

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'archery3d', name:'الرماية بالسهام',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1.1" fill="#F3C56A"/><path d="M2 22 7.4 16.6"/></svg>',
      tagline:'قوس وسهم · ١٠ أسهم · ٧٠ نقطة تفوّز',
      mount:mount
    });
  }
}catch(e){}
})();
