/* خمّن المكان: مَعلم 3D بيتبني من أشكال، واللاعب يختار اسمه من ٤. */
(function(){
'use strict';
var THREE=window.THREE, B={}, S={}, HUD={}, GROUP=null;
function mat(c,r,m,cc){ return new THREE.MeshPhysicalMaterial({ color:c, roughness:r===undefined?0.72:r, metalness:m||0.05, clearcoat:cc||0.15, envMapIntensity:0.8 }); }
var STONE=mat(0xE4D3AE,0.75,0.04,0.12), STONE2=mat(0xCBB68C,0.82,0.03,0.08),
    GOLD=mat(0xD9A94C,0.24,0.92,0.6), DARK=mat(0x2A1D14,0.7,0.2,0.2),
    RED=mat(0xE23B45,0.5,0.2,0.3), GREEN=mat(0x1E5C41,0.85,0.02,0.1),
    BLUE=mat(0x2E6E9E,0.3,0.35,0.55), SAND=mat(0xC9A96B,0.92,0.02,0.05);

var PLACES=[
  { name:'أهرامات الجيزة', build:function(g){
      for(var i=0;i<3;i++){
        var h=2.7-i*0.6, r=1.55-i*0.32;
        var p=new THREE.Mesh(new THREE.ConeGeometry(r,h,4), STONE);
        p.position.set(-1.5+i*1.45, h/2, -0.35+i*0.45); p.rotation.y=Math.PI/4; p.castShadow=true; g.add(p);
      }
      var base=new THREE.Mesh(new THREE.CylinderGeometry(3.3,3.3,0.18,40), SAND);
      base.position.y=-0.09; base.receiveShadow=true; g.add(base);
      var sun=new THREE.Mesh(new THREE.SphereGeometry(0.36,20,16), mat(0xF3C56A,0.3,0.1,0.5));
      sun.position.set(2.0,2.0,-1.5); g.add(sun);
      [[-2.5,1.3],[2.6,1.5]].forEach(function(pz){
        var tr=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.10,1.5,10), mat(0x6B4A2A,0.8,0.05,0.15));
        tr.position.set(pz[0],0.75,pz[1]); tr.castShadow=true; g.add(tr);
        for(var f=0;f<5;f++){
          var fr=new THREE.Mesh(new THREE.ConeGeometry(0.34,0.9,5), mat(0x1E5C41,0.8,0.03,0.12));
          fr.position.set(pz[0],1.65,pz[1]); fr.rotation.set(0.9,f*1.25,0);
          fr.position.x+=Math.cos(f*1.25)*0.28; fr.position.z+=Math.sin(f*1.25)*0.28; g.add(fr);
        }
      });
  }},
  { name:'برج إيفل', build:function(g){
      for(var i=0;i<4;i++){
        var a=Math.PI/4+i*Math.PI/2;
        var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.15,2.5,12), mat(0x7A5A34,0.5,0.55,0.35));
        leg.position.set(Math.cos(a)*0.66,1.25,Math.sin(a)*0.66);
        leg.rotation.z=Math.cos(a)*0.17; leg.rotation.x=-Math.sin(a)*0.17; leg.castShadow=true; g.add(leg);
      }
      [0.95,1.68,2.30].forEach(function(y,i){
        var r=0.78-i*0.19;
        var ring=new THREE.Mesh(new THREE.BoxGeometry(r*2,0.07,r*2), mat(0x6B4A2A,0.55,0.5,0.3));
        ring.position.y=y; g.add(ring);
      });
      for(var b=0;b<4;b++){
        var a2=Math.PI/4+b*Math.PI/2;
        var br=new THREE.Mesh(new THREE.BoxGeometry(0.05,1.55,0.05), mat(0x6B4A2A,0.55,0.5,0.3));
        br.position.set(Math.cos(a2)*0.42,1.35,Math.sin(a2)*0.42);
        br.rotation.set(Math.sin(a2)*0.22,-a2,Math.cos(a2)*0.22); g.add(br);
      }
      var top=new THREE.Mesh(new THREE.ConeGeometry(0.13,0.72,10), mat(0x7A5A34,0.5,0.55,0.35));
      top.position.y=2.85; top.castShadow=true; g.add(top);
      var base=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.5,0.16,40), STONE2);
      base.position.y=-0.08; base.receiveShadow=true; g.add(base);
      [[-1.9,1.5,0xE23B45],[1.9,1.7,0x2E6E9E]].forEach(function(car){
        var cb=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.28,0.32), mat(car[2],0.35,0.6,0.5));
        cb.position.set(car[0],0.20,car[1]); cb.castShadow=true; g.add(cb);
        var rf=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.16,0.30), mat(0x222222,0.4,0.5,0.4));
        rf.position.set(car[0],0.40,car[1]); g.add(rf);
      });
  }},
  { name:'بيج بن', build:function(g){
      var t=new THREE.Mesh(new THREE.BoxGeometry(0.95,3.1,0.95), STONE);
      t.position.y=1.55; t.castShadow=true; g.add(t);
      var clock=new THREE.Mesh(new THREE.CylinderGeometry(0.36,0.36,0.10,26), GOLD);
      clock.rotation.x=Math.PI/2; clock.position.set(0,2.42,0.50); g.add(clock);
      var clock2=clock.clone(); clock2.position.z=-0.50; g.add(clock2);
      var roof=new THREE.Mesh(new THREE.ConeGeometry(0.76,0.9,4), DARK);
      roof.position.y=3.5; roof.rotation.y=Math.PI/4; roof.castShadow=true; g.add(roof);
      var spire=new THREE.Mesh(new THREE.ConeGeometry(0.10,0.55,10), GOLD);
      spire.position.y=4.2; g.add(spire);
      var base=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,0.16,40), mat(0x2A3B33,0.85,0.05,0.1));
      base.position.y=-0.08; base.receiveShadow=true; g.add(base);
  }},
  { name:'الكولوسيوم', build:function(g){
      var ring=new THREE.Mesh(new THREE.CylinderGeometry(1.80,1.92,1.55,40,1,true), STONE);
      ring.position.y=0.78; ring.castShadow=true; g.add(ring);
      var inner=new THREE.Mesh(new THREE.CylinderGeometry(1.58,1.58,1.45,40,1,true), STONE2);
      inner.position.y=0.72; g.add(inner);
      for(var i=0;i<20;i++){
        var a=i/20*Math.PI*2;
        var arch=new THREE.Mesh(new THREE.BoxGeometry(0.26,0.62,0.18), DARK);
        arch.position.set(Math.cos(a)*1.86,0.52,Math.sin(a)*1.86); arch.rotation.y=-a; g.add(arch);
      }
      var top=new THREE.Mesh(new THREE.TorusGeometry(1.84,0.11,10,48), STONE2);
      top.rotation.x=Math.PI/2; top.position.y=1.55; g.add(top);
      var base=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,0.16,40), SAND);
      base.position.y=-0.08; base.receiveShadow=true; g.add(base);
  }},
  { name:'تاج محل', build:function(g){
      var base=new THREE.Mesh(new THREE.BoxGeometry(2.7,0.24,2.7), STONE2);
      base.position.y=0.12; base.receiveShadow=true; g.add(base);
      var body=new THREE.Mesh(new THREE.BoxGeometry(1.65,1.05,1.65), STONE);
      body.position.y=0.75; body.castShadow=true; g.add(body);
      var dome=new THREE.Mesh(new THREE.SphereGeometry(0.75,28,20), STONE);
      dome.position.y=1.62; dome.scale.y=1.15; dome.castShadow=true; g.add(dome);
      var tip=new THREE.Mesh(new THREE.ConeGeometry(0.09,0.36,10), GOLD);
      tip.position.y=2.52; g.add(tip);
      for(var i=0;i<4;i++){
        var a=Math.PI/4+i*Math.PI/2;
        var m=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,1.55,12), STONE);
        m.position.set(Math.cos(a)*1.38,0.90,Math.sin(a)*1.38); m.castShadow=true; g.add(m);
        var d=new THREE.Mesh(new THREE.SphereGeometry(0.16,14,12), STONE);
        d.position.set(Math.cos(a)*1.38,1.74,Math.sin(a)*1.38); g.add(d);
      }
      var pool=new THREE.Mesh(new THREE.BoxGeometry(0.52,0.05,1.7), BLUE);
      pool.position.set(0,0.06,2.0); g.add(pool);
  }},
  { name:'سور الصين العظيم', build:function(g){
      var wall=new THREE.Mesh(new THREE.BoxGeometry(4.8,0.72,0.62), STONE2);
      wall.position.y=0.36; wall.castShadow=true; wall.receiveShadow=true; g.add(wall);
      for(var i=0;i<15;i++){
        var c=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.28,0.24), STONE);
        c.position.set(-2.2+i*0.32,0.86,0.24); g.add(c);
        var c2=c.clone(); c2.position.z=-0.24; g.add(c2);
      }
      [-1.6,0.95].forEach(function(x){
        var t=new THREE.Mesh(new THREE.BoxGeometry(0.58,1.1,0.84), STONE);
        t.position.set(x,0.55,0); t.castShadow=true; g.add(t);
        var r=new THREE.Mesh(new THREE.ConeGeometry(0.52,0.34,4), DARK);
        r.position.set(x,1.26,0); r.rotation.y=Math.PI/4; g.add(r);
      });
      var hill=new THREE.Mesh(new THREE.ConeGeometry(2.5,1.2,7), GREEN);
      hill.position.set(2.0,-0.28,-1.6); g.add(hill);
      var hill2=new THREE.Mesh(new THREE.ConeGeometry(2.1,0.95,6), GREEN);
      hill2.position.set(-2.3,-0.32,-1.9); g.add(hill2);
  }},
  { name:'برج بيزا المائل', build:function(g){
      var g2=new THREE.Group();
      for(var i=0;i<7;i++){
        var r=0.98-i*0.095;
        var disc=new THREE.Mesh(new THREE.CylinderGeometry(r,r,0.22,26), STONE);
        disc.position.y=0.35+i*0.42; disc.castShadow=true; g2.add(disc);
        for(var c2=0;c2<14;c2++){
          var aa=c2/14*Math.PI*2;
          var col=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,0.16,7), STONE2);
          col.position.set(Math.cos(aa)*r*0.92, 0.52+i*0.42, Math.sin(aa)*r*0.92);
          g2.add(col);
        }
      }
      var cap=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.46,0.26,24), STONE2);
      cap.position.y=2.98; g2.add(cap);
      var capTop=new THREE.Mesh(new THREE.SphereGeometry(0.26,18,14), STONE);
      capTop.position.y=3.14; g2.add(capTop);
      g2.rotation.z=0.13; g.add(g2);
      var base=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.3,0.16,40), STONE2);
      base.position.y=-0.08; base.receiveShadow=true; g.add(base);
  }},
  { name:'أوبرا سيدني', build:function(g){
      var base=new THREE.Mesh(new THREE.CylinderGeometry(3.4,3.4,0.20,44), BLUE);
      base.position.y=-0.10; base.receiveShadow=true; g.add(base);
      var plat=new THREE.Mesh(new THREE.BoxGeometry(3.4,0.26,2.2), STONE2);
      plat.position.y=0.13; plat.castShadow=true; g.add(plat);
      var white=mat(0xF6F1E4,0.42,0.05,0.5);
      for(var i=0;i<4;i++){
        var rr=1.35-i*0.22;
        var shell=new THREE.Mesh(new THREE.SphereGeometry(rr,28,18,0,Math.PI,0,Math.PI*0.52), white);
        shell.scale.set(1,0.85,0.75);
        shell.position.set(-1.15+i*0.72, 0.26, -0.05+i*0.10);
        shell.rotation.set(-0.22, Math.PI*0.10, -0.26+i*0.06);
        shell.castShadow=true; shell.receiveShadow=true; g.add(shell);
      }
      var hall=new THREE.Mesh(new THREE.BoxGeometry(2.4,0.42,1.1), white);
      hall.position.set(0.35,0.36,0.35); hall.castShadow=true; g.add(hall);
  }}
];
var ROUNDS=8, ANSWERS=null, PICKED=false;

function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){} return t; }

function skyTex(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#0E3550'); gr.addColorStop(0.35,'#2C6A8E');
  gr.addColorStop(0.62,'#7FAFC4'); gr.addColorStop(0.78,'#E8D3A6'); gr.addColorStop(1,'#F2E4C2');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  return c;
}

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
  var cam=new THREE.PerspectiveCamera(38, W/H, 0.1, 200);
  cam.position.set(0, 2.9, 8.6); cam.lookAt(0, 1.55, 0);

  sc.add(new THREE.HemisphereLight(0xFFF3DC, 0x3A2C1E, 0.55));
  var d1=new THREE.DirectionalLight(0xFFF0CE, 1.15); d1.position.set(4,7,5); d1.castShadow=true;
  d1.shadow.mapSize.set(2048,2048); d1.shadow.camera.left=-6; d1.shadow.camera.right=6;
  d1.shadow.camera.top=6; d1.shadow.camera.bottom=-6; sc.add(d1);
  var d2=new THREE.DirectionalLight(0x9FD8FF, 0.30); d2.position.set(-5,4,-4); sc.add(d2);

  var sky=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),
    new THREE.MeshBasicMaterial({ map:tex(skyTex(),1,1), side:THREE.BackSide, depthWrite:false, fog:false }));
  sky.position.y=2; sc.add(sky);

  var ground=new THREE.Mesh(new THREE.CylinderGeometry(26,26.4,0.5,64), mat(0xB99760,0.95,0.02,0.04));
  ground.position.y=-0.42; ground.receiveShadow=true; sc.add(ground);

  B.ren=ren; B.sc=sc; B.cam=cam; B.W=W; B.H=H;
  return {ren:ren,sc:sc,cam:cam};
}

function clearPlace(){ if(GROUP){ B.sc.remove(GROUP); GROUP=null; } }
function showPlace(p){
  clearPlace();
  GROUP=new THREE.Group();
  p.build(GROUP);
  B.sc.add(GROUP);
  S.phase=0;
}
function resetGame(){
  S={ round:0, score:0, order:shuffle(PLACES.slice()), over:false };
  PICKED=false;
  if(HUD.btn) HUD.btn.style.display='none';
  nextRound();
}
function nextRound(){
  PICKED=false;
  if(S.round>=ROUNDS){ endGame(); return; }
  var place=S.order[S.round];
  var pool=PLACES.filter(function(x){ return x.name!==place.name; });
  shuffle(pool);
  var opts=shuffle([place.name, pool[0].name, pool[1].name, pool[2].name]);
  ANSWERS=place.name;
  if(HUD.round) HUD.round.textContent=(S.round+1)+' من '+ROUNDS;
  if(HUD.score) HUD.score.textContent=String(S.score);
  showPlace(place);
  var box=HUD.opts; box.innerHTML='';
  opts.forEach(function(name){
    var b=document.createElement('button');
    b.className='plc-opt'; b.type='button'; b.textContent=name;
    b.addEventListener('click', function(){ answer(name, b); });
    box.appendChild(b);
  });
  say('ده مكان إيه؟');
}
function answer(name, btn){
  if(PICKED||S.over) return;
  PICKED=true;
  var ok=(name===ANSWERS);
  var all=HUD.opts.querySelectorAll('.plc-opt');
  for(var i=0;i<all.length;i++){
    all[i].classList.remove('ok','no');
    if(all[i].textContent===ANSWERS) all[i].classList.add('ok');
    else if(all[i]===btn) all[i].classList.add('no');
  }
  if(ok){ S.score+=10; say('صح! +10'); }
  else { say('غلط — هو «'+ANSWERS+'»'); }
  if(HUD.score) HUD.score.textContent=String(S.score);
  S.round++;
  setTimeout(function(){ if(!S.over) nextRound(); }, 1500);
}
function endGame(){
  S.over=true;
  var win=S.score>=60;
  say(win?('فزت! '+S.score+' من 80'):('خلصت — '+S.score+' من 80، محتاج 60'));
  if(HUD.opts){
    Array.prototype.forEach.call(HUD.opts.children, function(b){ b.style.opacity='0.5'; b.style.pointerEvents='none'; });
    HUD.opts.style.bottom='104px';
  }
  if(HUD.btn){ HUD.btn.style.display='block'; HUD.btn.style.bottom='26px'; HUD.btn.style.top='auto'; }
}
function say(t){ if(HUD.msg) HUD.msg.textContent=t; }

function ensureCSS(){
  if(document.getElementById('plc-css')) return;
  var st=document.createElement('style'); st.id='plc-css';
  st.textContent=[
    '.plc-root{background:radial-gradient(120% 90% at 50% 8%,#1D4A38 0%,#0A1E15 64%,#06120C 100%) !important}',
    '.plc-hud{position:absolute;top:10px;right:16px;display:flex;gap:8px;flex-direction:row-reverse;z-index:5;pointer-events:none;max-width:calc(100% - 32px)}',
    '.plc-pill{white-space:nowrap;min-width:104px;background:linear-gradient(180deg,rgba(28,20,10,.92),rgba(12,8,4,.92));border:2px solid #C9A24A;border-radius:14px;padding:6px 16px;text-align:center;color:#F2D48A;box-shadow:0 6px 16px rgba(0,0,0,.5)}',
    '.plc-pill small{display:block;font-size:13px;white-space:nowrap;font-weight:700;opacity:.85}',
    '.plc-pill b{display:block;font-size:22px;font-weight:900}',
    '.plc-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:186px;z-index:6;background:linear-gradient(180deg,#123024,#08170F);border:2px solid #C9A24A;border-radius:14px;padding:10px 26px;color:#F6E7C2;font-size:20px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,.55)}',
    '.plc-opts{position:absolute;left:50%;transform:translateX(-50%);bottom:22px;display:grid;grid-template-columns:repeat(2,minmax(240px,1fr));gap:10px;z-index:6;width:min(820px,90%)}',
    '.plc-opt{font-family:inherit;font-size:20px;font-weight:900;color:#F6E7C2;background:linear-gradient(180deg,#1B3F2F,#0D2318);border:2px solid #C9A24A;border-radius:14px;padding:16px 12px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.45);transition:transform .12s}',
    '.plc-opt:hover{transform:translateY(-2px)}',
    '.plc-opt.ok{background:linear-gradient(180deg,#E3B65C,#B8862F);color:#22160A;border-color:#F6DCA0}',
    '.plc-opt.no{background:linear-gradient(180deg,#C0392B,#7E1E15);color:#FFF0E0;border-color:#F0A090}',
    '.plc-again{display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:26px;z-index:7;font-family:inherit;font-size:20px;font-weight:900;color:#22160A;background:linear-gradient(180deg,#E3B65C,#B8862F);border:2px solid #F6DCA0;border-radius:14px;padding:14px 42px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5)}'
  ].join('\n');
  document.head.appendChild(st);
}

function mount(host){
  ensureCSS();
  var root=document.createElement('div');
  root.className='plc-root';
  root.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;direction:rtl;touch-action:manipulation;overflow:hidden';
  document.body.appendChild(root);
  var w=document.createElement('div'); w.style.cssText='position:absolute;inset:0'; root.appendChild(w);
  var built=build(w); if(!built){ root.remove(); return null; }
  var hud=document.createElement('div'); hud.className='plc-hud';
  hud.innerHTML='<div class="plc-pill"><small>الجولة</small><b id="plc-round">1 من 8</b></div>'+
                '<div class="plc-pill"><small>النقاط</small><b id="plc-score">0</b></div>';
  w.appendChild(hud);
  HUD.round=document.getElementById('plc-round'); HUD.score=document.getElementById('plc-score');
  var msg=document.createElement('div'); msg.className='plc-msg'; w.appendChild(msg); HUD.msg=msg;
  var opts=document.createElement('div'); opts.className='plc-opts'; w.appendChild(opts); HUD.opts=opts;
  var btn=document.createElement('button'); btn.className='plc-again'; btn.textContent='اللعبة تاني';
  w.appendChild(btn); HUD.btn=btn;
  btn.addEventListener('click', function(){ resetGame(); });

  window.addEventListener('resize', onResize);
  resetGame();
  var prev=0, t0=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000, dt=prev?Math.min(0.05,t-prev):0.016; prev=t;
    if(!t0) t0=t;
    var a=Math.sin((t-t0)*0.30)*0.34;
    B.cam.position.x=Math.sin(a)*8.6;
    B.cam.position.z=Math.cos(a)*8.6;
    B.cam.position.y=2.85+Math.sin((t-t0)*0.5)*0.18;
    B.cam.lookAt(0,1.55,0);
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
  B.ren.setSize(W,H,false); B.cam.aspect=W/H; B.cam.updateProjectionMatrix();
}
try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'places3d', name:'خمّن المكان',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
      tagline:'معالم 3D · ٨ جولات · ٦٠ من ٨٠ تفوز',
      mount:mount
    });
  }
}catch(e){}
})();
