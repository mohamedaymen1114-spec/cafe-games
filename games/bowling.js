/* بولينج: مشهد three.js — لين خشب، 10 دبابيس، كورة لامعة، تصويب ثم قوة. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.bw-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% 0%,#17553D,#0B3323 78%)!important;background-color:#0B3323!important;box-shadow:inset 0 0 0 2000px #0A2E1F;
  color:#F6F3E4;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(var(--hudh,51px) + 14px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.bw-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.bw-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.bw-scores{display:flex;gap:8px;justify-content:center}
.bw-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.35);background:rgba(6,26,18,.72)}
.bw-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.bw-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6DE;direction:ltr}
.bw-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.bw-field{position:relative;width:100%;max-width:min(100%,52vh);aspect-ratio:3/4;border-radius:14px;overflow:hidden;
  border:1px solid rgba(243,197,106,.3);background:#0A2E1F;touch-action:manipulation}
.bw-field canvas{display:block;width:100%;height:100%}
.bw-aim{position:absolute;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#F3C56A,transparent);
  box-shadow:0 0 12px rgba(155,232,255,.9);display:none;z-index:4}
.bw-pow{position:absolute;left:6%;right:6%;bottom:6%;height:10px;border-radius:999px;
  background:rgba(255,255,255,.12);overflow:hidden;display:none;z-index:4}
.bw-pow i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#2E9E63,#F3C56A)}
.bw-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.bw-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,200,255,.2);background:rgba(4,8,14,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(234,242,255,.8);line-height:1.5}
.bw-acts{flex:0 0 auto;display:flex;gap:8px}
.bw-act{flex:1 1 0;padding:12px 0;border-radius:13px;border:1px solid rgba(143,200,255,.4);
  background:linear-gradient(180deg,#1C5A3E,#0B2C1E);color:#FFE9A8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.bw-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,4,7,.9);border-radius:16px;z-index:9}
.bw-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,200,255,.4);
  background:rgba(6,11,18,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.bw-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.bw-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#FFEFCB}
/* الشاشة العريضة: الميدان بياخد طول الشاشة كله والعدادات جنبه، مش فوقه */
@media (min-aspect-ratio:4/3){
  .bw-root{display:grid;grid-template-columns:340px minmax(0,1fr);grid-template-rows:auto auto auto 1fr;
    gap:8px 14px;padding:calc(var(--hudh,51px) + 10px + env(safe-area-inset-top)) 14px 12px}
  .bw-top,.bw-tip,.bw-msg{background:none;rgba(4,20,14,.82);border-radius:14px;padding:8px 10px;
    box-shadow:inset 0 0 0 1px rgba(243,197,106,.22)}
  .bw-acts{background:none;border-radius:0;padding:0}
  .bw-stage{grid-column:2;grid-row:1 / span 4;min-height:0;min-width:0}
  .bw-field{height:100%;width:auto;max-width:100% !important;aspect-ratio:3/4}
  .bw-top{grid-column:1;grid-row:1}
  .bw-name{font-size:16px}
  .bw-tip{grid-column:1;grid-row:2}
  .bw-msg{grid-column:1;grid-row:3;min-height:0}
  .bw-acts{grid-column:1;grid-row:4;align-self:end}
}
`;
function inject(){ if (document.getElementById('bw-css')) return;
  var st=document.createElement('style'); st.id='bw-css'; st.textContent=CSS; document.head.appendChild(st); }
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }

function woodTexture(){
  var c=document.createElement('canvas'); c.width=256; c.height=1024;
  var g=c.getContext('2d');
  g.fillStyle='#c89a5c'; g.fillRect(0,0,256,1024);
  for (var i=0;i<40;i++){
    g.strokeStyle='rgba(120,80,40,'+(0.05+Math.random()*0.12)+')';
    g.lineWidth=1+Math.random()*2;
    var x=Math.random()*256;
    g.beginPath(); g.moveTo(x,0);
    for (var y=0;y<=1024;y+=64) g.lineTo(x+Math.sin((y+i*40)/90)*6, y);
    g.stroke();
  }
  for (var b=0;b<8;b++){
    g.fillStyle='rgba(90,60,30,.18)'; g.fillRect(0,b*128,256,3);
  }
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(1,3); t.anisotropy=4;
  return t;
}
function makePin(){
  var g=new THREE.Group();
  var white=new THREE.MeshStandardMaterial({color:0xF6F8F7, roughness:0.32, metalness:0.06});
  var red=new THREE.MeshStandardMaterial({color:0xC8342C, roughness:0.35, metalness:0.05});
  var body=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.115,0.36,18), white);
  body.position.y=0.18; g.add(body);
  var neck=new THREE.Mesh(new THREE.CylinderGeometry(0.055,0.075,0.16,16), white);
  neck.position.y=0.44; g.add(neck);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.075,16,12), white);
  head.position.y=0.55; g.add(head);
  var band1=new THREE.Mesh(new THREE.CylinderGeometry(0.062,0.068,0.035,16), red);
  band1.position.y=0.47; g.add(band1);
  var band2=new THREE.Mesh(new THREE.CylinderGeometry(0.070,0.076,0.035,16), red);
  band2.position.y=0.41; g.add(band2);
  g.traverse(function(o){ if (o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  return g;
}
function ballTexture(){
  var c=document.createElement('canvas'); c.width=256; c.height=128;
  var g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,0,128);
  grd.addColorStop(0,'#1B6446'); grd.addColorStop(.5,'#2E9E63'); grd.addColorStop(1,'#0B3323');
  g.fillStyle=grd; g.fillRect(0,0,256,128);
  g.fillStyle='rgba(255,255,255,.12)';
  for (var i=0;i<60;i++) g.fillRect(Math.random()*256, Math.random()*128, 2, 2);
  var t=new THREE.CanvasTexture(c); t.anisotropy=4; return t;
}
var S={ rolls:3, rolled:0, pins:0, score:0, phase:'aim', aim:0.5, power:0.5,
        locked:false, done:false, raf:null, t0:0, aimEl:null, powEl:null, powBarEl:null,
        msgEl:null, scoreEl:null, rollEl:null, rootEl:null, three:null };
function loop(){
  if (S.done || S.locked) return;
  var t=(Date.now()-S.t0)/1400;
  var v=(Math.sin(t)+1)/2;
  if (S.phase==='aim'){ S.aim=v; if (S.aimEl){ S.aimEl.style.display='block'; S.aimEl.style.top=(72 - v*10)+'%'; } }
  else { S.power=v; if (S.powBarEl) S.powBarEl.style.width=(v*100)+'%'; }
  S.raf=requestAnimationFrame(loop);
}
function buildScene(field){
  if (!window.THREE) return null;
  var cv=document.createElement('canvas'); field.insertBefore(cv, field.firstChild);
  var ren;
  try { ren=new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:false}); } catch(e){ return null; }
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping){ ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.05; }
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0A2E1F);
  scene.fog=new THREE.Fog(0x0A2E1F, 10, 30);
  /* البن كان صغير على شاشة التليفون: زوّدنا التقريب من ٤٢° لـ٣٤° */
  var cam=new THREE.PerspectiveCamera(34, 0.75, 0.1, 60);
  cam.position.set(0, 1.62, 3.30); cam.lookAt(0, -0.55, -7.5);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  var key=new THREE.DirectionalLight(0xFFF6E2, 1.9); key.position.set(2.6, 6.5, 4.0); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left=-6; key.shadow.camera.right=6; key.shadow.camera.top=8; key.shadow.camera.bottom=-14;
  scene.add(key);
  var fill=new THREE.DirectionalLight(0x8FC8FF, 0.6); fill.position.set(-4, 3.2, 2); scene.add(fill);
  var spot=new THREE.SpotLight(0xFFF3D2, 1.5, 30, 0.7, 0.5, 1.2);
  spot.position.set(0, 8, -7); spot.target.position.set(0,0,-9); scene.add(spot); scene.add(spot.target);

  var lane=new THREE.Mesh(new THREE.PlaneGeometry(2.2, 18),
    new THREE.MeshStandardMaterial({map:woodTexture(), roughness:0.35, metalness:0.06}));
  lane.rotation.x=-Math.PI/2; lane.position.set(0,0,-4); lane.receiveShadow=true; scene.add(lane);

  var gutterMat=new THREE.MeshStandardMaterial({color:0x14202e, roughness:0.5, metalness:0.2});
  [-1,1].forEach(function(s){
    var gut=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.14,18), gutterMat);
    gut.position.set(s*1.24, 0.02, -4); gut.receiveShadow=true; scene.add(gut);
  });
  var backdrop=new THREE.Mesh(new THREE.PlaneGeometry(30,16),
    new THREE.MeshStandardMaterial({color:0x0E3B29, roughness:0.95}));
  backdrop.position.set(0, 6, -13.6); scene.add(backdrop);

  var pins=[];
  function placePins(){
    pins.forEach(function(p){ scene.remove(p); }); pins=[];
    var rows=4, z=-10.4;
    for (var r=0;r<rows;r++){
      for (var k=0;k<=r;k++){
        var x=(k - r/2)*0.34;
        var p=makePin();
        p.position.set(x, 0, z - r*0.34);
        p.userData={alive:true, x0:x, z0:z-r*0.34};
        scene.add(p); pins.push(p);
      }
    }
  }
  placePins();

  var ball=new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24),
    new THREE.MeshStandardMaterial({map:ballTexture(), roughness:0.16, metalness:0.28}));
  ball.castShadow=true; ball.position.set(0,0.17,0.95); scene.add(ball);

  /* الحيطة اللي ورا البن: الفراغ الغامق فوق مكانش مقصود، ده كان الخلفية الفاضية */
  try{
    var wallTex=woodTexture();
    var wall=new THREE.Mesh(new THREE.PlaneGeometry(30,10),
      new THREE.MeshBasicMaterial({map:wallTex, color:0x6E4726, fog:false}));
    wall.position.set(0,3.6,-13.4); scene.add(wall);
    var trim=new THREE.Mesh(new THREE.BoxGeometry(30,0.45,0.24),
      new THREE.MeshBasicMaterial({color:0x2B1B0E, fog:false}));
    trim.position.set(0,0.22,-13.25); scene.add(trim);
    var band=new THREE.Mesh(new THREE.BoxGeometry(30,0.16,0.22),
      new THREE.MeshBasicMaterial({color:0xC89A55, fog:false}));
    band.position.set(0,1.05,-13.28); scene.add(band);
  }catch(e){}

  var laneHalf=1.1;
  function resize(){
    var w=field.clientWidth||300, h=field.clientHeight||400;
    ren.setSize(w,h,false); var _A=(w>0&&h>0)?(w/h):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=cam.userData._fov||cam.fov; cam.userData._fov=_base;
    cam.fov=(_A<1.0)?Math.min(58, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.0/_A)*180/Math.PI):_base;
    cam.aspect=_A; cam.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);
  var running=true;
  function frame(){ if(!running) return; ren.render(scene,cam); requestAnimationFrame(frame); }
  frame();

  return {
    roll: function(aim, power, done){
      var fired=false; function once(){ if(fired) return; fired=true; done(); }
      var x0=(aim-0.5)*2*laneHalf*0.8;
      var z0=0.95, z1=-10.4;
      var dur=900 - power*380;
      var t0=Date.now();
      var spin=0;
      setTimeout(once, dur+260);
      (function step(){
        if (!running) return;
        var p=Math.min(1,(Date.now()-t0)/dur);
        var e=p*p*(3-2*p);
        ball.position.z=z0+(z1-z0)*e;
        ball.position.x=x0*(1-e*0.15) + Math.sin(e*3.14)*0.03*(aim-0.5);
        ball.rotation.z -= 0.25;
        ball.rotation.x -= 0.18;
        if (p<1) requestAnimationFrame(step);
        else knock(x0);
      })();
      function knock(x){
        var hit=0;
        var alive=pins.filter(function(p){ return p.userData.alive; });
        alive.forEach(function(p){
          var d=Math.hypot(p.position.x - x, p.position.z - (-10.4 + 0));
          if (Math.abs(p.position.x - x) < 0.22){ p.userData.alive=false; hit++; p.visible=false; }
        });
        // سقوط متسلسل للدبابيس المجاورة
        var changed=true;
        while (changed){
          changed=false;
          pins.forEach(function(p){
            if (!p.userData.alive) return;
            pins.forEach(function(q){
              if (q.userData.alive || q === p) return;
              if (Math.hypot(p.position.x-q.position.x, p.position.z-q.position.z) < 0.34){
                p.userData.alive=false; p.visible=false; hit++; changed=true;
              }
            });
          });
        }
        S.lastHit=hit;
        S.threeHit=hit;
      }
    },
    reset: function(){ placePins(); ball.position.set(0,0.17,0.95); ball.rotation.set(0,0,0); },
    _dbg:{ball:ball, cam:cam, pins:pins, ren:ren},
    pinsDown: function(){ return pins.filter(function(p){ return !p.userData.alive; }).length; },
    dispose: function(){ running=false; window.removeEventListener('resize', resize); try{ ren.dispose(); }catch(e){} }
  };
}
function roll(){
  if (S.locked || S.done) return;
  if (S.phase==='aim'){ S.phase='power'; S.t0=Date.now(); if (S.aimEl) S.aimEl.style.display='none';
    if (S.powEl) S.powEl.style.display='block';
    if (S.msgEl) S.msgEl.textContent='دوس تاني للقوة'; return; }
  S.locked=true;
  if (S.powEl) S.powEl.style.display='none';
  if (S.raf) cancelAnimationFrame(S.raf);
  S.rolled++;
  if (S.rollEl) S.rollEl.textContent=num(S.rolled)+' / '+num(S.rolls);
  var finish=function(){
    /* pinsDown() بيرجّع عدد الدبابيس الواقعة **الإجمالي**، مش اللي وقع في الرمية دي،
       فكان بيعدّ نفس الدبابيس تاني في كل رمية (١+٢+٣ = ٦٠ نقطة بدل ٦٠ للـ٦ دبابيس). */
    var totalDown=(S.three && S.three.pinsDown)? S.three.pinsDown() : 0;
    var gained=Math.max(0, totalDown-(S.down||0)); S.down=totalDown;
    S.pins += gained; S.score = S.pins*10;
    if (S.scoreEl) S.scoreEl.textContent=num(S.score);
    if (S.msgEl) S.msgEl.textContent=(gained? num(gained)+' دبوس':'ولا دبوس') + ' · مجموع ' + num(S.pins);
    snd(gained? 'win':'lose');
    setTimeout(function(){
      S.phase='aim'; S.t0=Date.now();
      if (S.rolled>=S.rolls){ finish2(); return; }
      S.locked=false;
      if (S.msgEl) S.msgEl.textContent='دوس للتصويب';
      loop();
    }, 600);
  };
  if (S.three){ S.three.reset(); S.three.roll(S.aim, S.power, finish); } else setTimeout(finish, 600);
}
function finish2(){
  S.done=true; S.locked=true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var best=Number(store('cafe.bowling.best'))||0;
  var better=S.pins>best;
  if (better) store('cafe.bowling.best', S.pins);
  var ov=document.createElement('div'); ov.className='bw-over';
  var card=document.createElement('div'); card.className='bw-card';
  var h=document.createElement('h3'); h.textContent=num(S.pins)+' دبوس من '+num(10);
  var p=document.createElement('p'); p.textContent=(better?'أحسن نتيجة ليك':'أحسن نتيجة: '+num(best)+' دبوس')+' · '+num(S.score)+' نقطة';
  var b=document.createElement('button'); b.className='bw-act'; b.textContent='من جديد';
  b.onclick=function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov=S.rootEl.querySelector('.bw-over'); if (ov) ov.remove();
  S.rolled=0; S.pins=0; S.score=0; S.down=0; S.locked=false; S.done=false; S.phase='aim'; S.aim=0.5; S.power=0.6;
  if (S.scoreEl) S.scoreEl.textContent='0';
  if (S.rollEl) S.rollEl.textContent='0 / '+num(S.rolls);
  if (S.msgEl) S.msgEl.textContent='دوس للتصويب';
  if (S.aimEl) S.aimEl.style.display='none';
  if (S.powEl) S.powEl.style.display='none';
  if (S.three) S.three.reset();
  S.t0=Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  loop();
}
function mount(host, ctx){
  inject();
  try { var go=window.CafeGames.gopts('bowling'); if (go && go.count) S.rolls=Number(go.count); } catch(e){}
  var root=document.createElement('div'); root.className='bw-root'; S.rootEl=root;
  var top=document.createElement('div'); top.className='bw-top';
  var nm=document.createElement('div'); nm.className='bw-name'; nm.textContent='بولينج';
  var sc=document.createElement('div'); sc.className='bw-scores';
  var b1=document.createElement('div'); b1.className='bw-box';
  b1.innerHTML='<span>رمية</span><b>0 / 3</b>'; S.rollEl=b1.querySelector('b');
  var b2=document.createElement('div'); b2.className='bw-box';
  b2.innerHTML='<span>نقط</span><b>0</b>'; S.scoreEl=b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2); top.appendChild(nm); top.appendChild(sc);

  var stage=document.createElement('div'); stage.className='bw-stage';
  var field=document.createElement('div'); field.className='bw-field';
  var aimEl=document.createElement('div'); aimEl.className='bw-aim'; S.aimEl=aimEl;
  var powEl=document.createElement('div'); powEl.className='bw-pow';
  var powBar=document.createElement('i'); powEl.appendChild(powBar); S.powEl=powEl; S.powBarEl=powBar;
  field.appendChild(aimEl); field.appendChild(powEl);
  field.onclick=function(){ roll(); };
  stage.appendChild(field);

  var msg=document.createElement('div'); msg.className='bw-msg'; S.msgEl=msg;
  var tip=document.createElement('div'); tip.className='bw-tip';
  tip.textContent='دوسة تظبط التصويب ودوسة تظبط القوة. 3 رميات، وكل دبوس بيزود 10 نقط.';
  var acts=document.createElement('div'); acts.className='bw-acts';
  var again=document.createElement('button'); again.className='bw-act'; again.textContent='من جديد';
  again.onclick=function(){ start(); };
  acts.appendChild(again);
  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  S.three=buildScene(field);
  start();
  return { destroy: function(){ if (S.three) S.three.dispose(); } };
}
window.CafeGames.register({
  id:'bowling', name:'بولينج',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><circle cx="9" cy="15" r="5"/><circle cx="7.4" cy="13.6" r=".7" fill="#F3C56A"/><circle cx="10" cy="13.2" r=".7" fill="#F3C56A"/><circle cx="8.6" cy="16" r=".7" fill="#F3C56A"/><path d="M15 4c1.6 1 2.2 2.4 2.2 4.2S16 11 16 12.5"/></svg>',
  tagline:'3 رميات · 10 دبابيس · تصويب وقوة',
  mount: mount
});
window.BowlingGame = { state: S, roll: roll, start: start };
})(typeof window !== 'undefined' ? window : this);
