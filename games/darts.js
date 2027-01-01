/* دارت: لوحة حقيقية مجسّمة بـthree.js، سهام معدنية بريش، وتصويب بالتايمر (أفقي ثم رأسي). */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var SECTORS = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
var CSS = `
.dt-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% 0%,#1E6B4A,#0B3326 78%)!important;background-color:#0B3326!important;
  color:#F6EEE2;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(var(--hudh,51px) + 14px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.dt-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.dt-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.dt-scores{display:flex;gap:8px;justify-content:center}
.dt-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(12,8,4,.72)}
.dt-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.dt-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6E6;direction:ltr}
.dt-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.dt-field.dt-field.dt-field{position:relative;width:auto;max-width:min(94vw,80vh) !important;max-height:100% !important;aspect-ratio:1/1;border-radius:14px;overflow:hidden;
  border:1px solid rgba(243,197,106,.22);background:#0b0806;touch-action:manipulation}
.dt-field canvas{display:block;width:100%;height:100%;position:relative;z-index:2}
.dt-h{position:absolute;z-index:1;left:6%;right:6%;height:2px;background:linear-gradient(90deg,transparent,#FFE9A8,transparent);
  box-shadow:0 0 12px rgba(255,233,168,.9);display:none;z-index:4}
.dt-v{position:absolute;z-index:1;top:6%;bottom:6%;width:2px;background:linear-gradient(180deg,transparent,#FFE9A8,transparent);
  box-shadow:0 0 12px rgba(255,233,168,.9);display:none;z-index:4}
.dt-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.dt-tip{flex:0 0 auto;padding:4px 10px;max-height:none;overflow:visible;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(8,5,3,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(250,240,228,.82);line-height:1.5}
.dt-acts{flex:0 0 auto;display:flex;gap:8px}
.dt-act{flex:1 1 0;padding:12px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#4a3218,#20150a);color:#FFF6E6;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.dt-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(6,4,2,.9);border-radius:16px;z-index:9}
.dt-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(14,9,5,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.dt-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.dt-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#F7EEDF}
/* الشاشة العريضة: البورد بياخد طول الشاشة كله والعدادات جنبه، مش فوقه */
@media (min-aspect-ratio:4/3){
  .dt-root{display:grid;grid-template-columns:340px minmax(0,1fr);grid-template-rows:auto auto auto 1fr;
    gap:8px 14px;padding:calc(var(--hudh,51px) + 10px + env(safe-area-inset-top)) 14px 12px}
  .dt-top,.dt-tip,.dt-msg{background:none;rgba(8,5,3,.82);border-radius:14px;padding:8px 10px;
    box-shadow:inset 0 0 0 1px rgba(243,197,106,.22)}
  .dt-acts{background:none;border-radius:0;padding:0}
  .dt-stage{grid-column:2;grid-row:1 / span 4;min-height:0;min-width:0}
  .dt-field.dt-field.dt-field{height:100%;width:auto;max-width:100% !important;max-height:100% !important}
  .dt-top{grid-column:1;grid-row:1}
  .dt-name{font-size:16px}
  .dt-tip{grid-column:1;grid-row:2}
  .dt-msg{grid-column:1;grid-row:3;min-height:0}
  .dt-acts{grid-column:1;grid-row:4;align-self:end}
}
`;
function inject(){ if (document.getElementById('dt3-css')) return;
  var st=document.createElement('style'); st.id='dt3-css'; st.textContent=CSS; document.head.appendChild(st); }
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }

function boardTexture(){
  var c=document.createElement('canvas'); c.width=c.height=1024;
  var g=c.getContext('2d');
  var R=512, cx=512, cy=512;
  g.fillStyle='#0b0906'; g.fillRect(0,0,1024,1024);
  function sector(i, r0, r1, color){
    var a0=(i*18-9-90)*Math.PI/180, a1=(i*18+9-90)*Math.PI/180;
    g.beginPath(); g.arc(cx,cy,r1,a0,a1); g.arc(cx,cy,r0,a1,a0,true); g.closePath();
    g.fillStyle=color; g.fill();
  }
  for (var i=0;i<20;i++){
    sector(i, R*0.14, R*0.94, i%2 ? '#efe6cd' : '#17140f');
    sector(i, R*0.50, R*0.58, i%2 ? '#b8342c' : '#1f6b3a');
    sector(i, R*0.90, R*0.98, i%2 ? '#b8342c' : '#1f6b3a');
  }
  g.beginPath(); g.arc(cx,cy,R*0.14,0,Math.PI*2); g.fillStyle='#1f6b3a'; g.fill();
  g.beginPath(); g.arc(cx,cy,R*0.055,0,Math.PI*2); g.fillStyle='#b8342c'; g.fill();
  g.strokeStyle='rgba(200,205,200,.55)'; g.lineWidth=3;
  for (var k=0;k<20;k++){
    var a=(k*18-90)*Math.PI/180;
    g.beginPath(); g.moveTo(cx+Math.cos(a)*R*0.055, cy+Math.sin(a)*R*0.055);
    g.lineTo(cx+Math.cos(a)*R*0.98, cy+Math.sin(a)*R*0.98); g.stroke();
  }
  [0.055,0.14,0.50,0.58,0.90,0.98].forEach(function(f){
    g.beginPath(); g.arc(cx,cy,R*f,0,Math.PI*2); g.strokeStyle='rgba(210,215,210,.6)'; g.lineWidth=4; g.stroke();
  });
  g.font='bold 42px Tajawal, sans-serif'; g.fillStyle='#f3e6cd'; g.textAlign='center'; g.textBaseline='middle';
  for (var n=0;n<20;n++){
    var ang=(n*18-90)*Math.PI/180;
    g.fillText(String(SECTORS[n]), cx+Math.cos(ang)*R*0.86, cy+Math.sin(ang)*R*0.86);
  }
  var t=new THREE.CanvasTexture(c); t.anisotropy=4; return t;
}
function makeDart(){
  var g=new THREE.Group();
  var steel=new THREE.MeshStandardMaterial({color:0xD8DEE2, metalness:0.95, roughness:0.22});
  var brass=new THREE.MeshStandardMaterial({color:0xC8A24A, metalness:0.9, roughness:0.3});
  var flightMat=new THREE.MeshStandardMaterial({color:0xD84A3A, roughness:0.55, metalness:0.05, side:THREE.DoubleSide});
  var tip=new THREE.Mesh(new THREE.ConeGeometry(0.012,0.075,12), steel);
  tip.rotation.x=-Math.PI/2; tip.position.z=-0.045; g.add(tip);
  var barrel=new THREE.Mesh(new THREE.CylinderGeometry(0.022,0.026,0.115,16), brass);
  barrel.rotation.x=Math.PI/2; barrel.position.z=0.03; g.add(barrel);
  var shaft=new THREE.Mesh(new THREE.CylinderGeometry(0.010,0.010,0.10,10), steel);
  shaft.rotation.x=Math.PI/2; shaft.position.z=0.14; g.add(shaft);
  for (var k=0;k<2;k++){
    var fl=new THREE.Mesh(new THREE.PlaneGeometry(0.075,0.075), flightMat);
    fl.position.z=0.20; fl.rotation.z=k*Math.PI/2; g.add(fl);
  }
  g.traverse(function(o){ if (o.isMesh){ o.castShadow=true; } });
  return g;
}
var S={darts:9, thrown:0, score:0, locked:false, done:false, phase:'x', x:0.5, y:0.5,
       raf:null, t0:0, hEl:null, vEl:null, msgEl:null, scoreEl:null, dartBoxEl:null, rootEl:null, three:null};
function scoreFor(px, py){
  var dx=px-0.5, dy=py-0.5;
  var d=Math.sqrt(dx*dx+dy*dy)/0.5;
  if (d>1) return {pts:0, label:'برّه'};
  var ang=Math.atan2(dy,dx)*180/Math.PI+90; if (ang<0) ang+=360;
  var idx=Math.floor(((ang+9)%360)/18)%20;
  var base=SECTORS[idx];
  if (d<=0.055) return {pts:50,label:'القرص الأحمر'};
  if (d<=0.14) return {pts:25,label:'القرص الأخضر'};
  if (d>=0.90 && d<=0.98) return {pts:base*2,label:base+' مضاعف'};
  if (d>=0.50 && d<=0.58) return {pts:base*3,label:base+' ثلاثي'};
  return {pts:base,label:String(base)};
}
function loop(){
  if (S.done) return;
  var t=(Date.now()-S.t0)/1500;
  var v=(Math.sin(t)+1)/2;
  if (S.phase==='x'){ S.x=v; if (S.hEl){ S.hEl.style.display='block'; S.hEl.style.top=(v*100)+'%'; } }
  else { S.y=v; if (S.vEl){ S.vEl.style.display='block'; S.vEl.style.left=(v*100)+'%'; } }
  S.raf=requestAnimationFrame(loop);
}
function buildScene(field){
  if (!window.THREE) return null;
  var cv=document.createElement('canvas'); field.insertBefore(cv, field.firstChild);
  var ren;
  try { ren=new THREE.WebGLRenderer({canvas:cv, antialias:true, alpha:false}); } catch(e){ return null; }
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  if (THREE.ACESFilmicToneMapping){ ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.1; }
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x120c08);
  scene.fog=new THREE.Fog(0x120c08, 6, 14);
  var cam=new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  /* البرد كان صغير في نص الشاشة: قرّبنا الكاميرا ٢٠٪ */
  cam.position.set(0, 0, 3.55); cam.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.62));
  var key=new THREE.DirectionalLight(0xFFF8E6, 2.0); key.position.set(2.4, 3.2, 3.6); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024); scene.add(key);
  var fill=new THREE.DirectionalLight(0xF3C56A, 0.7); fill.position.set(-2.8, -0.6, 2.6); scene.add(fill);
  var rim=new THREE.DirectionalLight(0x8FE8B8, 0.55); rim.position.set(0, 1.6, -3.2); scene.add(rim);

  var wall=new THREE.Mesh(new THREE.PlaneGeometry(14,14),
    new THREE.MeshStandardMaterial({color:0x241a12, roughness:0.95, metalness:0.02}));
  wall.position.z=-0.55; wall.receiveShadow=true; scene.add(wall);

  var boardMat=new THREE.MeshStandardMaterial({map:boardTexture(), roughness:0.82, metalness:0.03});
  var board=new THREE.Mesh(new THREE.CircleGeometry(1.32, 96), boardMat);
  board.position.set(0, 0, 0); board.receiveShadow=true; board.castShadow=true; scene.add(board);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(1.33, 0.035, 12, 96),
    new THREE.MeshStandardMaterial({color:0x1a1208, roughness:0.6, metalness:0.35}));
  ring.position.z=0.005; scene.add(ring);

  var darts=[];
  function clearDarts(){ darts.forEach(function(d){ scene.remove(d); }); darts=[]; }
  function stick(px, py){
    var d=makeDart();
    d.position.set((px-0.5)*2.64, -(py-0.5)*2.64, 0.075);
    d.rotation.x=0.06; d.rotation.y=0.04;
    scene.add(d); darts.push(d);
    return d;
  }
  function resize(){
    var w=field.clientWidth||300, h=field.clientHeight||300;
    ren.setSize(w,h,false); var _A=(w>0&&h>0)?(w/h):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=cam.userData._fov||cam.fov; cam.userData._fov=_base;
    cam.fov=(_A<1.0)?Math.min(78, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.0/_A)*180/Math.PI):_base;
    cam.aspect=_A; cam.updateProjectionMatrix();
  }
  resize(); window.addEventListener('resize', resize);
  var running=true;
  function frame(){ if(!running) return; ren.render(scene,cam); requestAnimationFrame(frame); }
  frame();
  return {
    throwAt: function(px, py, done){
      var fired=false; function once(){ if(fired) return; fired=true; done(); }
      var d=makeDart();
      d.position.set(0, -0.95, 2.3);
      d.rotation.x=0.9;
      scene.add(d); darts.push(d);
      var tx=(px-0.5)*2.64, ty=-(py-0.5)*2.64;
      var t0=Date.now();
      setTimeout(once, 560);
      (function step(){
        if (!running) return;
        var p=Math.min(1,(Date.now()-t0)/480);
        var e=p<0.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
        d.position.set(0+(tx-0)*e, -0.95+(ty+0.95)*e, 2.3+(0.075-2.3)*e);
        d.rotation.x=0.9*(1-e)+0.06*e;
        if (p<1) requestAnimationFrame(step);
      })();
    },
    reset: function(){ clearDarts(); },
    dispose: function(){ running=false; window.removeEventListener('resize', resize); try{ ren.dispose(); }catch(e){} }
  };
}
function throwDart(){
  if (S.locked || S.done) return;
  if (S.phase==='x'){ S.phase='y'; S.t0=Date.now(); if (S.hEl) S.hEl.style.display='none';
    if (S.msgEl) S.msgEl.textContent='دوس تاني للرأسي'; return; }
  S.locked=true;
  if (S.vEl) S.vEl.style.display='none';
  if (S.raf) cancelAnimationFrame(S.raf);
  var hit=scoreFor(S.x, S.y);
  S.thrown++; S.score+=hit.pts;
  if (S.scoreEl) S.scoreEl.textContent=num(S.score);
  if (S.dartBoxEl) S.dartBoxEl.textContent=num(S.thrown)+' / '+num(S.darts);
  snd(hit.pts>=25?'win':'tap');
  if (S.msgEl) S.msgEl.textContent=hit.label+(hit.pts?' · +'+num(hit.pts):'');
  var finish=function(){
    S.phase='x'; S.t0=Date.now();
    if (S.thrown>=S.darts){ finish2(); return; }
    S.locked=false;
    if (S.msgEl) S.msgEl.textContent='دوس للتصويب الأفقي';
    loop();
  };
  if (S.three) S.three.throwAt(S.x, S.y, finish); else setTimeout(finish, 400);
}
function finish2(){
  S.done=true; S.locked=true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var best=Number(store('cafe.darts.best'))||0;
  var better=S.score>best;
  if (better) store('cafe.darts.best', S.score);
  var ov=document.createElement('div'); ov.className='dt-over';
  var card=document.createElement('div'); card.className='dt-card';
  var h=document.createElement('h3'); h.textContent=num(S.score)+' نقطة';
  var p=document.createElement('p'); p.textContent=better?'أحسن نتيجة ليك':'أحسن نتيجة: '+num(best);
  var b=document.createElement('button'); b.className='dt-act'; b.textContent='من جديد';
  b.onclick=function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov=S.rootEl.querySelector('.dt-over'); if (ov) ov.remove();
  S.thrown=0; S.score=0; S.locked=false; S.done=false; S.phase='x'; S.x=0.5; S.y=0.5;
  if (S.scoreEl) S.scoreEl.textContent='0';
  if (S.dartBoxEl) S.dartBoxEl.textContent='0 / '+num(S.darts);
  if (S.msgEl) S.msgEl.textContent='دوس للتصويب الأفقي';
  if (S.hEl) S.hEl.style.display='none';
  if (S.vEl) S.vEl.style.display='none';
  if (S.three) S.three.reset();
  S.t0=Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  loop();
}
function mount(host, ctx){
  inject();
  try { var go=window.CafeGames.gopts('darts'); if (go && go.count) S.darts=Number(go.count); } catch(e){}
  var root=document.createElement('div'); root.className='dt-root'; S.rootEl=root;
  var top=document.createElement('div'); top.className='dt-top';
  var nm=document.createElement('div'); nm.className='dt-name'; nm.textContent='دارت';
  var sc=document.createElement('div'); sc.className='dt-scores';
  var b1=document.createElement('div'); b1.className='dt-box';
  b1.innerHTML='<span>رمية</span><b>0 / 9</b>'; S.dartBoxEl=b1.querySelector('b');
  var b2=document.createElement('div'); b2.className='dt-box';
  b2.innerHTML='<span>نقط</span><b>0</b>'; S.scoreEl=b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2); top.appendChild(nm); top.appendChild(sc);

  var stage=document.createElement('div'); stage.className='dt-stage';
  var field=document.createElement('div'); field.className='dt-field';
  var hEl=document.createElement('div'); hEl.className='dt-h'; S.hEl=hEl;
  var vEl=document.createElement('div'); vEl.className='dt-v'; S.vEl=vEl;
  field.appendChild(hEl); field.appendChild(vEl);
  field.onclick=function(){ throwDart(); };
  stage.appendChild(field);

  var msg=document.createElement('div'); msg.className='dt-msg'; S.msgEl=msg;
  var tip=document.createElement('div'); tip.className='dt-tip';
  tip.textContent='دوسة تظبط الأفقي ودوسة تظبط الرأسي. 9 رميات، والمضاعف والثلاثي بيضاعفوا نقط القطاع.';
  var acts=document.createElement('div'); acts.className='dt-acts';
  var again=document.createElement('button'); again.className='dt-act'; again.textContent='من جديد';
  again.onclick=function(){ start(); };
  acts.appendChild(again);
  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  S.three=buildScene(field);
  start();
  return { destroy: function(){ if (S.three) S.three.dispose(); } };
}
window.CafeGames.register({
  id:'darts', name:'دارت',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>',
  tagline:'9 رميات · القرص والمضاعف والثلاثي',
  mount: mount
});
window.DartsGame = { state: S, throwDart: throwDart, start: start, scoreFor: scoreFor };
})(typeof window !== 'undefined' ? window : this);
