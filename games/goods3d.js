/* ترتيب العناصر 3D — صينية عليها 20 منتج، تدوس 3 حاجات متشابهة فتنزل واللي فوقهم يقع
   مكانهم. الرف يخلص قبل الحركات والوقت. مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
var COLS=5, ROWS=4, MOVES=14, SECONDS=60;
var SX=1.08, SY=1.12;
var B={ready:false,scene:null,cam:null,ren:null,host:null,root:null,items:[]};
var S={grid:[],sel:[],moves:MOVES,left:SECONDS,busy:false,over:false,msg:'دوس 3 حاجات متشابهة'};
var HUD=null, MAT={}, timer=null;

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
  MAT.honey=new THREE.MeshPhysicalMaterial({ color:0xD98008, roughness:0.28, clearcoat:0.6, envMapIntensity:0.5 });
  MAT.biscuit=new THREE.MeshPhysicalMaterial({ color:0xB9772E, roughness:0.62, envMapIntensity:0.3 });
  MAT.biscuitDot=new THREE.MeshStandardMaterial({ color:0x6E3E10, roughness:0.7 });
  MAT.pickle=new THREE.MeshPhysicalMaterial({ color:0x0E6B22, roughness:0.3, clearcoat:0.5, envMapIntensity:0.5 });
  MAT.tea=new THREE.MeshPhysicalMaterial({ color:0x9E0E14, roughness:0.4, clearcoat:0.35, envMapIntensity:0.45 });
  MAT.label=new THREE.MeshStandardMaterial({ color:0xF3E3BE, roughness:0.6 });
  MAT.glass=new THREE.MeshPhysicalMaterial({ color:0xDFF3EA, roughness:0.08, transparent:true, opacity:0.28, transmission:0.5, thickness:0.3, envMapIntensity:1.0, side:THREE.DoubleSide });
}
function makeItem(kind){
  var g=new THREE.Group();
  if(kind===0){ /* عسل */
    var jar=new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.30,0.62,20), MAT.honey); jar.position.y=0.31; g.add(jar);
    var lid=new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,0.12,20), MAT.gold); lid.position.y=0.68; g.add(lid);
    var lab=new THREE.Mesh(new THREE.CylinderGeometry(0.305,0.305,0.22,20), MAT.label); lab.position.y=0.30; g.add(lab);
  } else if(kind===1){ /* بسكويت */
    var b1=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.16,20), MAT.biscuit); b1.position.y=0.10; g.add(b1);
    var b2=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.34,0.16,20), MAT.biscuit); b2.position.y=0.28; g.add(b2);
    for(var i=0;i<4;i++){
      var d=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8), MAT.biscuitDot);
      var a=i/4*Math.PI*2;
      d.position.set(Math.cos(a)*0.17,0.365,Math.sin(a)*0.17); g.add(d);
    }
  } else if(kind===2){ /* مخلل */
    var body=new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.26,0.80,20), MAT.pickle); body.position.y=0.40; g.add(body);
    var gl=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.29,0.82,20,1,true), MAT.glass); gl.position.y=0.41; g.add(gl);
    var lid2=new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.30,0.12,20), MAT.gold); lid2.position.y=0.86; g.add(lid2);
  } else { /* شاي */
    var box=new THREE.Mesh(new THREE.BoxGeometry(0.56,0.62,0.42), MAT.tea); box.position.y=0.31; g.add(box);
    var band=new THREE.Mesh(new THREE.BoxGeometry(0.58,0.14,0.44), MAT.gold); band.position.y=0.34; g.add(band);
  }
  g.scale.setScalar(1.32);
  g.traverse(function(o){ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; } });
  return g;
}
function cellX(c){ return (c-(COLS-1)/2)*SX; }
function cellZ(r){ return ((ROWS-1)/2-r)*SY; }
function fitCam(cam,W,H){
  var aspect=(W||900)/(H||480);
  cam.aspect=aspect;
  var ex=COLS*SX/2+0.30, ez=ROWS*SY/2+0.30, ey=1.15;
  var pts=[];
  [[-ex,-ez],[-ex,ez],[ex,-ez],[ex,ez]].forEach(function(p){
    pts.push(new THREE.Vector3(p[0],0,p[1]));
    pts.push(new THREE.Vector3(p[0],ey,p[1]));
  });
  var tgt=new THREE.Vector3(0,0.42,0), dir=new THREE.Vector3(0,2.05,1).normalize();
  var best=34, found=false;
  for(var d=3; d<=34; d+=0.2){
    cam.position.copy(tgt).addScaledVector(dir,d); cam.lookAt(tgt);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
    var ok=true;
    for(var i=0;i<pts.length;i++){
      var q=pts[i].clone().project(cam);
      if(Math.abs(q.x)>0.90||Math.abs(q.y)>0.90){ ok=false; break; }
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

  var tw=COLS*SX+0.95, td=ROWS*SY+0.95;
  var tray=new THREE.Mesh(new THREE.BoxGeometry(tw,0.4,td), MAT.wood);
  tray.position.set(0,-0.22,0); tray.receiveShadow=true; tray.castShadow=true; scene.add(tray);
  [[0,td/2-0.09,tw,0.18],[0,-td/2+0.09,tw,0.18],[-tw/2+0.09,0,0.18,td-0.36],[tw/2-0.09,0,0.18,td-0.36]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.11,r[3]), MAT.gold);
    m.position.set(r[0],-0.02,r[1]); m.castShadow=true; scene.add(m);
  });
  var inner=new THREE.Mesh(new THREE.BoxGeometry(tw-0.42,0.06,td-0.42), MAT.woodLight);
  inner.position.y=0.01; inner.receiveShadow=true; scene.add(inner);

  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.9));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.22));
  var key=new THREE.SpotLight(0xFFE7C4,215,70,Math.PI/4.2,0.5,1.2);
  key.position.set(-6,13,11); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=60; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.34); fill.position.set(9,7,8); scene.add(fill);

  B.root=new THREE.Group(); scene.add(B.root);
  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  fitCam(cam,W,H);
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
  B.items=[]; S.grid=[]; S.sel=[]; S.moves=MOVES; S.left=SECONDS; S.over=false; S.busy=false;
  var pool=[];
  for(var k=0;k<4;k++){ for(var n=0;n<COLS*ROWS/4;n++) pool.push(k); }
  for(var i=pool.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
  for(var r=0;r<ROWS;r++){
    for(var c=0;c<COLS;c++){
      var idx=r*COLS+c, kind=pool[idx];
      S.grid.push(kind);
      var it=makeItem(kind);
      it.position.set(cellX(c),0,cellZ(r));
      it.userData={ idx:idx, kind:kind, alive:true, row:r, col:c };
      B.root.add(it); B.items.push(it);
    }
  }
  S.msg='دوس 3 حاجات متشابهة';
  paintHud(); render();
}
function paintHud(){
  if(!HUD) return;
  var a=HUD.querySelector('#gd3moves'); if(a) a.textContent=String(S.moves);
  var b=HUD.querySelector('#gd3time'); if(b) b.textContent=String(S.left);
  var d=HUD.querySelector('#gd3msg'); if(d) d.textContent=S.msg||'';
  var e=HUD.querySelector('#gd3new'); if(e) e.style.opacity=(S.busy||S.over)?'0.45':'1';
}
function say(t){ S.msg=t; paintHud(); }
function tick(){
  if(S.over) return;
  S.left--;
  if(S.left<=0){ S.over=true; say('خلص الوقت'); }
  paintHud();
}
function start(){
  if(timer) clearInterval(timer);
  deal();
  timer=setInterval(tick,1000);
}
function checkDone(){
  var alive=0;
  for(var i=0;i<B.items.length;i++) if(B.items[i].userData.alive) alive++;
  if(alive===0){ S.over=true; say('فضّيت الصينية — تمام'); paintHud(); return true; }
  return false;
}
function fall(){
  /* اللي فوق كل خانة فاضية ينزل مكانها */
  for(var c=0;c<COLS;c++){
    var write=0;
    for(var r=0;r<ROWS;r++){
      var it=null;
      for(var i=0;i<B.items.length;i++){
        var o=B.items[i];
        if(o.userData.alive && o.userData.col===c && o.userData.row===r){ it=o; break; }
      }
      if(it){
        if(r!==write){ it.userData.row=write; it.position.z=cellZ(write); }
        write++;
      }
    }
  }
  render();
}
function tap(idx){
  if(S.over||S.busy) return;
  var it=B.items[idx];
  if(!it||!it.userData.alive) return;
  var kind=it.userData.kind;
  if(S.sel.length && B.items[S.sel[0]].userData.kind!==kind){
    S.sel.forEach(function(k){ B.items[k].position.y=0; });
    S.sel=[];
  }
  if(S.sel.indexOf(idx)>=0) return;
  S.sel.push(idx);
  it.position.y=0.30;
  S.moves--;
  render();
  if(S.sel.length>=3){
    S.busy=true;
    var trio=S.sel.slice(0,3); S.sel=[];
    trio.forEach(function(k){ B.items[k].userData.alive=false; B.items[k].visible=false; });
    fall();
    say('+3 اتشالوا');
    S.busy=false;
    if(checkDone()) return;
    if(S.moves<=0 && !S.over){ S.over=true; say('خلصت الحركات'); }
  } else {
    say('اخترت '+S.sel.length+' من 3');
  }
  paintHud();
}
var CSS='<style>'+
'.gd3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.gd3-top{position:absolute;top:10px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px}'+
'.gd3-pill{background:rgba(8,20,14,.78);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 16px;font-size:14px;font-weight:700}'+
'.gd3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.gd3-msg{background:rgba(8,20,14,.74);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:6px 18px;font-size:13.5px;font-weight:800}'+
'.gd3-btn{pointer-events:auto;cursor:pointer;display:inline-block;text-align:center;border:0;border-radius:14px;padding:10px 24px;font-weight:900;font-size:14px;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.4)}'+
'.gd3-newbtn{position:absolute;top:12px;left:12px;padding:9px 18px;font-size:13px}'+
'#gd3start{position:absolute;bottom:12px;left:50%;transform:translateX(-50%)}'+
'</style>';
function hudHtml(){
  return '<div class="gd3-top"><div class="gd3-pill">حركات <b id="gd3moves">14</b> · وقت <b id="gd3time">60</b></div>'+
         '<div class="gd3-msg" id="gd3msg">دوس 3 حاجات متشابهة</div></div>'+
         '<div class="gd3-btn gd3-newbtn" id="gd3new" role="button">من جديد</div>'+
         '<div class="gd3-btn" id="gd3start" role="button">لعبة جديدة</div>';
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var view=document.createElement('div');
  view.style.cssText='position:absolute;inset:96px 0 84px 0;overflow:hidden';
  wrap.appendChild(view);
  var api=build(view);
  var hud=document.createElement('div'); hud.className='gd3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#gd3new').addEventListener('click', start);
  hud.querySelector('#gd3start').addEventListener('click', start);
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){
    if(!B.ready||S.over) return;
    var r=view.getBoundingClientRect();
    var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
    try{
      var ray=new THREE.Raycaster();
      ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
      var hits=ray.intersectObjects(B.root.children,true);
      if(hits.length){
        var o=hits[0].object;
        while(o && o.userData.idx===undefined) o=o.parent;
        if(o && o.userData.idx!==undefined) tap(o.userData.idx);
      }
    }catch(err){}
  });
  start();
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.Goods3D={
  mount:mount, build:build, start:start, tap:tap,
  state:function(){ return { moves:S.moves, left:S.left, over:S.over, sel:S.sel.slice(), msg:S.msg }; },
  info:function(){ return { ready:B.ready, alive:B.items.filter(function(o){return o.userData.alive;}).length, moves:S.moves, left:S.left }; },
  auto:function(){
    /* دوّر على 3 من نفس النوع ودوسهم */
    var byKind={};
    for(var i=0;i<B.items.length;i++){
      var o=B.items[i]; if(!o.userData.alive) continue;
      (byKind[o.userData.kind]=byKind[o.userData.kind]||[]).push(i);
    }
    for(var k in byKind){ if(byKind[k].length>=3){ tap(byKind[k][0]); tap(byKind[k][1]); tap(byKind[k][2]); return 'triple '+k; } }
    return 'none';
  }
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'goods3d', name:'ترتيب العناصر 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="4" y="6" width="7" height="12" rx="2"/><rect x="13" y="9" width="7" height="9" rx="2"/></svg>',
      tagline:'3 زي بعض · فضّي الصينية · 3D',
      mount:mount
    });
  }
}catch(e){}
})();
