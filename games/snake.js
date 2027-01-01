/* الثعبان: مشهد three.js — لوح مجسّم، ثعبان بجسم لامع، تفاحة، وأكل وزحف. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.sn-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% 0%,#0f1f16,#03070a 78%)!important;background-color:#03070a!important;
  color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.sn-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.sn-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FE0B8}
.sn-scores{display:flex;gap:8px;justify-content:center}
.sn-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,224,184,.28);background:rgba(4,10,8,.72)}
.sn-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,224,184,.85)}
.sn-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.sn-stage{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center}
.sn-field{position:relative;height:100%;width:auto;max-height:100%;max-width:100%;aspect-ratio:1/1;border-radius:14px;overflow:hidden;
  border:1px solid rgba(143,224,184,.22);background:#04100a;touch-action:none}
.sn-field canvas{display:block;width:100%;height:100%}
.sn-pad{position:absolute;inset-inline-end:44px;top:50%;transform:translateY(-50%);z-index:4;display:grid;grid-template-columns:repeat(3,76px);gap:8px;width:auto;padding:14px;border-radius:20px;border:1px solid rgba(143,224,184,.28);background:rgba(3,12,8,.6);box-shadow:0 14px 34px rgba(0,0,0,.5)}
.sn-btn{padding:12px 0;border-radius:12px;border:1px solid rgba(143,224,184,.35);
  background:linear-gradient(180deg,#173a2a,#08170f);color:#E9FFF4;font:900 16px 'Tajawal',sans-serif;cursor:pointer}
.sn-btn.blank{visibility:hidden}
.sn-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.sn-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,224,184,.2);background:rgba(3,8,6,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.sn-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,6,4,.9);border-radius:16px;z-index:9}
.sn-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,224,184,.4);
  background:rgba(6,14,10,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.sn-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FE0B8}
.sn-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
.sn-act{padding:11px 18px;border-radius:13px;border:1px solid rgba(143,224,184,.4);
  background:linear-gradient(180deg,#1d4a33,#0a2016);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
/* بند ٢١: في الطولي الباد كان في نص الشاشة راكب على اللوح. بينزل تحت اللوح
   واللوح ياخد عرض الشاشة بدل ارتفاعها. */
@media (orientation:portrait){
  .sn-root{padding-top:calc(56px + env(safe-area-inset-top))}
  .sn-pad{position:static;transform:none;top:auto;inset-inline-end:auto;width:100%;box-sizing:border-box;
    grid-template-columns:repeat(3,1fr);gap:8px;padding:10px;flex:0 0 auto;order:3}
  .sn-field{height:auto;width:100%;max-height:100%}
  /* اللوح مربّع والمسرح أطول منه، فالفراغ فوقه وتحتيه كان أسود مسطّح.
     الفراغ بقى صورة ترابيزة الكافيه الحقيقية بدل اللون. */
  .sn-stage{background:url(assets/tex/cafe-table.jpg) center/cover no-repeat;border-radius:14px;overflow:hidden}
}
`;
function inject(){ if (document.getElementById('sn-css')) return;
  var st=document.createElement('style'); st.id='sn-css'; st.textContent=CSS; document.head.appendChild(st); }
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
var N=12, CELL=0.5;
var S={ snake:[], dir:{x:1,z:0}, nextDir:{x:1,z:0}, food:{x:5,z:5}, score:0, apples:0,
        stepMs:260, acc:0, last:0, running:false, started:false, done:false, raf:null,
        msgEl:null, scoreEl:null, appleEl:null, rootEl:null, three:null };
function cellPos(c){ return { x:(c.x-(N-1)/2)*CELL, z:(c.z-(N-1)/2)*CELL }; }
function spawnFood(){
  var free=[];
  for (var x=0;x<N;x++) for (var z=0;z<N;z++){
    if (!S.snake.some(function(s){ return s.x===x && s.z===z; })) free.push({x:x,z:z});
  }
  S.food = free.length ? free[Math.floor(Math.random()*free.length)] : {x:0,z:0};
}
function reset(){
  S.steps = 0;
  S.snake=[{x:6,z:6},{x:5,z:6},{x:4,z:6}];
  S.dir={x:1,z:0}; S.nextDir={x:1,z:0}; S.score=0; S.apples=0; S.stepMs=260; S.acc=0;
  S.done=false; S.running=true; S.started=false; S.last=Date.now();
  spawnFood();
  if (S.scoreEl) S.scoreEl.textContent='0';
  if (S.appleEl) S.appleEl.textContent='0';
  if (S.msgEl) S.msgEl.textContent='اسحب عشان تبدأ';
  if (S.three){ S.three.sync(S.snake, S.food); }
}
function turn(dx, dz){
  if (S.done) return;
  S.started = true;
  if (S.dir.x === -dx && S.dir.z === -dz) return;
  S.nextDir={x:dx,z:dz};
}
function step(){
  S.steps = (S.steps||0) + 1;
  S.dir = S.nextDir;
  var head={x:S.snake[0].x+S.dir.x, z:S.snake[0].z+S.dir.z};
  if (head.x<0||head.x>=N||head.z<0||head.z>=N){ gameOver(); return; }
  if (S.snake.some(function(s,i){ return i < S.snake.length-1 && s.x===head.x && s.z===head.z; })){ gameOver(); return; }
  S.snake.unshift(head);
  if (head.x===S.food.x && head.z===S.food.z){
    S.apples++; S.score += 10; snd('win');
    if (S.scoreEl) S.scoreEl.textContent=num(S.score);
    if (S.appleEl) S.appleEl.textContent=num(S.apples);
    if (S.stepMs > 120) S.stepMs -= 6;
    spawnFood();
  } else {
    S.snake.pop();
  }
  if (S.three) S.three.sync(S.snake, S.food);
}
function gameOver(){
  S.done=true; S.running=false;
  snd('lose');
  var best=Number(store('cafe.snake.best'))||0;
  var better=S.score>best;
  if (better) store('cafe.snake.best', S.score);
  var ov=document.createElement('div'); ov.className='sn-over';
  var card=document.createElement('div'); card.className='sn-card';
  var h=document.createElement('h3'); h.textContent=num(S.score)+' نقطة';
  var p=document.createElement('p'); p.textContent=(better?'أحسن نتيجة ليك':'أحسن نتيجة: '+num(best))+' · '+num(S.apples)+' تفاحة';
  var b=document.createElement('button'); b.className='sn-act'; b.textContent='من جديد';
  b.onclick=function(){ var o=S.rootEl.querySelector('.sn-over'); if(o) o.remove(); reset(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function loop(){
  if (!S.running) return;
  if (!S.started){ S.last = Date.now(); S.raf = requestAnimationFrame(loop); return; }
  var now=Date.now();
  S.acc += now - S.last; S.last = now;
  if (S.acc >= S.stepMs){ S.acc = 0; step(); }
  S.raf = requestAnimationFrame(loop);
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
  scene.background=new THREE.Color(0x04100a);
  var cam=new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  cam.position.set(0, 6.4, 5.2); cam.lookAt(0, 0, 0.2);

  scene.add(new THREE.AmbientLight(0xffffff, 0.78));
  var key=new THREE.DirectionalLight(0xFFF6E2, 2.3); key.position.set(4, 8, 5); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left=-5; key.shadow.camera.right=5; key.shadow.camera.top=5; key.shadow.camera.bottom=-5;
  scene.add(key);
  var fill=new THREE.DirectionalLight(0x8FE8B8, 0.5); fill.position.set(-4, 3, -4); scene.add(fill);

  var boardMat=new THREE.MeshStandardMaterial({color:0x155c37, roughness:0.72, metalness:0.08});
  var board=new THREE.Mesh(new THREE.BoxGeometry(N*CELL, 0.14, N*CELL), boardMat);
  board.position.y=-0.07; board.receiveShadow=true; scene.add(board);
  var lineMat=new THREE.MeshStandardMaterial({color:0x2a8a5b, roughness:0.6, metalness:0.1});
  for (var i=1;i<N;i++){
    var v=new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.152, N*CELL), lineMat);
    v.position.set((i-(N/2))*CELL, -0.068, 0); scene.add(v);
    var h=new THREE.Mesh(new THREE.BoxGeometry(N*CELL, 0.152, 0.012), lineMat);
    h.position.set(0, -0.068, (i-(N/2))*CELL); scene.add(h);
  }
  var bodyMat=new THREE.MeshStandardMaterial({color:0x3FBF7A, roughness:0.28, metalness:0.28});
  var headMat=new THREE.MeshStandardMaterial({color:0x9BE8B8, roughness:0.22, metalness:0.35});
  var segs=[];
  function makeSeg(mat){
    var g=new THREE.Mesh(new THREE.SphereGeometry(CELL*0.42, 20, 16), mat);
    g.castShadow=true; g.receiveShadow=true; scene.add(g); return g;
  }
  var food=new THREE.Mesh(new THREE.SphereGeometry(CELL*0.34, 24, 18),
    new THREE.MeshStandardMaterial({color:0xC8342C, roughness:0.25, metalness:0.15}));
  food.castShadow=true; food.position.y=CELL*0.34; scene.add(food);
  var stem=new THREE.Mesh(new THREE.CylinderGeometry(0.012,0.012,0.08,8),
    new THREE.MeshStandardMaterial({color:0x4a6b2a, roughness:0.8}));
  stem.position.y=CELL*0.34+0.06; food.add(stem);

  function sync(snake, f){
    while (segs.length < snake.length) segs.push(makeSeg(bodyMat));
    while (segs.length > snake.length){ var s=segs.pop(); scene.remove(s); }
    snake.forEach(function(c,i){
      var p=cellPos(c);
      segs[i].position.set(p.x, CELL*0.36, p.z);
      segs[i].material = i===0 ? headMat : bodyMat;
      segs[i].scale.setScalar(i===0 ? 1.12 : 1.0);
    });
    var fp=cellPos(f);
    food.position.set(fp.x, CELL*0.34, fp.z);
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
  return { sync: sync, dispose: function(){ running=false; window.removeEventListener('resize', resize); try{ ren.dispose(); }catch(e){} } };
}
function mount(host, ctx){
  inject();
  try { var go=window.CafeGames.gopts('snake'); if (go && go.per) S.stepMs=Math.max(150, Number(go.per)*20); } catch(e){}
  var root=document.createElement('div'); root.className='sn-root'; S.rootEl=root;
  var top=document.createElement('div'); top.className='sn-top';
  var nm=document.createElement('div'); nm.className='sn-name'; nm.textContent='الثعبان';
  var sc=document.createElement('div'); sc.className='sn-scores';
  var b1=document.createElement('div'); b1.className='sn-box';
  b1.innerHTML='<span>تفاح</span><b>0</b>'; S.appleEl=b1.querySelector('b');
  var b2=document.createElement('div'); b2.className='sn-box';
  b2.innerHTML='<span>نقط</span><b>0</b>'; S.scoreEl=b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2); top.appendChild(nm); top.appendChild(sc);

  var stage=document.createElement('div'); stage.className='sn-stage';
  var field=document.createElement('div'); field.className='sn-field';
  var startX=null, startY=null;
  field.addEventListener('pointerdown', function(e){ startX=e.clientX; startY=e.clientY; });
  field.addEventListener('pointerup', function(e){
    if (startX===null) return;
    var dx=e.clientX-startX, dy=e.clientY-startY;
    if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
    if (Math.abs(dx) > Math.abs(dy)) turn(dx>0?1:-1, 0); else turn(0, dy>0?1:-1);
    startX=null;
  });
  stage.appendChild(field);

  var pad=document.createElement('div'); pad.className='sn-pad';
  [['blank',''],['▲','up'],['blank',''],['◀','left'],['▼','down'],['▶','right']].forEach(function(item){
    var b=document.createElement('button');
    b.className='sn-btn'+(item[1]===''?' blank':'');
    b.textContent=item[0];
    if (item[1]==='up') b.onclick=function(){ turn(0,-1); };
    if (item[1]==='down') b.onclick=function(){ turn(0,1); };
    if (item[1]==='left') b.onclick=function(){ turn(-1,0); };
    if (item[1]==='right') b.onclick=function(){ turn(1,0); };
    pad.appendChild(b);
  });

  var msg=document.createElement('div'); msg.className='sn-msg'; S.msgEl=msg;
  var tip=document.createElement('div'); tip.className='sn-tip';
  tip.textContent='اسحب بإصبعك أو استخدم الأسهم. كل تفاحة +10، والسرعة بتزيد. خليك بعيد عن الحيطة ونفسك.';
  root.appendChild(top); root.appendChild(stage); root.appendChild(pad); root.appendChild(msg); root.appendChild(tip);
  host.appendChild(root);

  if (S.raf) cancelAnimationFrame(S.raf);
  S.running=false;
  S.three=buildScene(field);
  reset();
  loop();
  return { destroy: function(){ S.running=false; if (S.raf) cancelAnimationFrame(S.raf); if (S.three) S.three.dispose(); } };
}
window.CafeGames.register({
  id:'snake', name:'الثعبان',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FE0B8" stroke-width="1.7" stroke-linecap="round"><path d="M4 17c3 0 3-4 6-4s3 4 6 4 4-2 4-5-2-5-5-5"/><circle cx="7" cy="7" r="2.2"/></svg>',
  tagline:'اسحب ولف · كل تفاحة +10',
  mount: mount
});
window.SnakeGame = { state: S, turn: turn, reset: reset, step: step };
})(typeof window !== 'undefined' ? window : this);
