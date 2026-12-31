/* إدارة مطعم: كافيه 3D، زباين بيقعدوا، وانت بتخدّم الطلبات الصح قبل الوقت ما يخلص. */
(function(){
'use strict';
var THREE=window.THREE, B={}, S={}, HUD={}, CUSTS=[];
function mat(c,r,m,cc){ return new THREE.MeshPhysicalMaterial({ color:c, roughness:r===undefined?0.6:r, metalness:m||0.05, clearcoat:cc||0.2, envMapIntensity:0.9 }); }

var ITEMS=[
  { id:'coffee', name:'قهوة',  color:0x5B3A1E, cup:0xF2E8D8 },
  { id:'tea',    name:'شاي',   color:0xA8442A, cup:0xF2E8D8 },
  { id:'juice',  name:'عصير',  color:0xE08A1E, cup:0xF6D9A0 },
  { id:'cake',   name:'كيك',   color:0xD9A94C, cup:0xC98A55 }
];
var ROUND_TIME=75, WIN_COINS=80, TABLES=4;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){} return t; }
function woodTex(){
  var S2=256,c=cv(S2,S2),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,S2,0); gr.addColorStop(0,'#4A2E16'); gr.addColorStop(.5,'#7A4F26'); gr.addColorStop(1,'#3A2310');
  g.fillStyle=gr; g.fillRect(0,0,S2,S2);
  for(var i=0;i<40;i++){ g.strokeStyle='rgba(0,0,0,'+(Math.random()*0.12)+')'; g.lineWidth=1+Math.random()*2;
    g.beginPath(); g.moveTo(0,Math.random()*S2); g.bezierCurveTo(S2*.3,Math.random()*S2,S2*.7,Math.random()*S2,S2,Math.random()*S2); g.stroke(); }
  return c;
}
function skyTex(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#123A52'); gr.addColorStop(0.45,'#2E6E8E'); gr.addColorStop(0.8,'#C9A06A'); gr.addColorStop(1,'#E8D3A6');
  g.fillStyle=gr; g.fillRect(0,0,W,H); return c;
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
  var cam=new THREE.PerspectiveCamera(40, W/H, 0.1, 200);
  cam.position.set(0, 4.4, 9.2); cam.lookAt(0, 1.0, 0);

  sc.add(new THREE.HemisphereLight(0xFFF3DC, 0x3A2C1E, 1.0));
  var d1=new THREE.DirectionalLight(0xFFE9C4, 1.9); d1.position.set(5,8,6); d1.castShadow=true;
  d1.shadow.mapSize.set(2048,2048); d1.shadow.camera.left=-8; d1.shadow.camera.right=8;
  d1.shadow.camera.top=8; d1.shadow.camera.bottom=-8; sc.add(d1);
  var warm=new THREE.PointLight(0xFFCF8A, 2.4, 26); warm.position.set(0,4.6,2.0); sc.add(warm);

  var sky=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),
    new THREE.MeshBasicMaterial({ map:tex(skyTex(),1,1), side:THREE.BackSide, depthWrite:false, fog:false }));
  sky.position.y=4; sc.add(sky);

  /* أرضية */
  var floorTex=woodTex();
  var floor=new THREE.Mesh(new THREE.BoxGeometry(20,0.3,14), new THREE.MeshPhysicalMaterial({ map:tex(floorTex,4,3), roughness:0.45, metalness:0.15, clearcoat:0.6, envMapIntensity:0.9 }));
  floor.position.y=-0.15; floor.receiveShadow=true; sc.add(floor);

  /* حيطة خلفية */
  var wall=new THREE.Mesh(new THREE.BoxGeometry(20,7,0.4), mat(0x1B4A38,0.8,0.05,0.15));
  wall.position.set(0,3.5,-6.4); wall.receiveShadow=true; sc.add(wall);
  var trim=new THREE.Mesh(new THREE.BoxGeometry(20,0.22,0.5), mat(0xD9A94C,0.25,0.9,0.6));
  trim.position.set(0,4.2,-6.35); sc.add(trim);

  /* بار */
  var counter=new THREE.Mesh(new THREE.BoxGeometry(7.2,1.2,1.2), mat(0x2B1A0E,0.55,0.2,0.4));
  counter.position.set(0,0.6,-4.6); counter.castShadow=true; counter.receiveShadow=true; sc.add(counter);
  var ctop=new THREE.Mesh(new THREE.BoxGeometry(7.4,0.14,1.35), mat(0xE8D9BC,0.35,0.15,0.5));
  ctop.position.set(0,1.27,-4.6); ctop.castShadow=true; sc.add(ctop);
  var machine=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.1,1.0), mat(0xB9BCC0,0.28,0.85,0.6));
  machine.position.set(-2.1,1.9,-4.7); machine.castShadow=true; sc.add(machine);
  var mtop=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.18,1.1), mat(0xD9A94C,0.24,0.92,0.6));
  mtop.position.set(-2.1,2.5,-4.7); sc.add(mtop);
  for(var mi=0;mi<2;mi++){
    var spout=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.07,0.35,12), mat(0x3A3A3A,0.35,0.8,0.4));
    spout.position.set(-2.5+mi*0.8,1.32,-4.4); sc.add(spout);
  }

  /* ترابيزات */
  B.tables=[];
  var spots=[[-4.4,0.6],[4.4,0.6],[-4.4,-2.4],[4.4,-2.4]];
  spots.forEach(function(p,i){
    var g=new THREE.Group();
    var top=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.05,0.16,32), mat(0x8A5A2B,0.35,0.15,0.6));
    top.position.y=1.05; top.castShadow=true; top.receiveShadow=true; g.add(top);
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.22,1.0,16), mat(0x3A2A18,0.4,0.7,0.3));
    leg.position.y=0.5; leg.castShadow=true; g.add(leg);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(1.06,0.05,8,40), mat(0xD9A94C,0.24,0.92,0.6));
    ring.rotation.x=Math.PI/2; ring.position.y=1.13; g.add(ring);
    for(var c2=0;c2<2;c2++){
      var ch=new THREE.Group();
      var seat=new THREE.Mesh(new THREE.BoxGeometry(0.85,0.12,0.85), mat(0x1E5C41,0.7,0.05,0.2));
      seat.position.y=0.55; seat.castShadow=true; ch.add(seat);
      var back=new THREE.Mesh(new THREE.BoxGeometry(0.85,0.9,0.12), mat(0x1E5C41,0.7,0.05,0.2));
      back.position.set(0,1.0,-0.36); back.castShadow=true; ch.add(back);
      for(var l2=0;l2<4;l2++){
        var lx=(l2%2?0.32:-0.32), lz=(l2<2?0.32:-0.32);
        var lg=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,0.55,8), mat(0x2A1D14,0.5,0.6,0.2));
        lg.position.set(lx,0.27,lz); ch.add(lg);
      }
      ch.position.set(p[0]+(c2?1.35:-1.35), 0, p[1]+0.55);
      ch.rotation.y=c2?-0.5:0.5;
      sc.add(ch);
    }
    g.position.set(p[0],0,p[1]); sc.add(g);
    var hl=new THREE.Mesh(new THREE.TorusGeometry(1.28,0.055,10,44), new THREE.MeshBasicMaterial({ color:0xF3C56A }));
    hl.rotation.x=Math.PI/2; hl.position.set(p[0],0.06,p[1]); hl.visible=false; sc.add(hl);
    B.tables.push({ pos:p, group:g, hl:hl, busy:false, order:null, cust:null });
  });

  B.ren=ren; B.sc=sc; B.cam=cam; B.W=W; B.H=H;
  return {ren:ren,sc:sc,cam:cam};
}

function makeCustomer(item){
  var g=new THREE.Group();
  var skin=[0xE8B98F,0xC98A55,0x8A5A34][Math.floor(Math.random()*3)];
  var body=new THREE.Mesh(new THREE.CapsuleGeometry(0.30,0.55,8,16), mat(item.color,0.55,0.1,0.3));
  body.position.y=0.85; body.castShadow=true; g.add(body);
  var head=new THREE.Mesh(new THREE.SphereGeometry(0.26,22,18), mat(skin,0.5,0.05,0.3));
  head.position.y=1.42; head.castShadow=true; g.add(head);
  var hair=new THREE.Mesh(new THREE.SphereGeometry(0.27,20,14,0,Math.PI*2,0,Math.PI*0.55), mat(0x241811,0.7,0.05,0.2));
  hair.position.y=1.46; g.add(hair);
  var cup=new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.08,0.16,16), mat(item.cup,0.4,0.1,0.4));
  cup.position.set(0,1.0,0.42); g.add(cup);
  return g;
}

function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }

function resetGame(){
  S={ coins:0, served:0, miss:0, left:ROUND_TIME, over:false, spawnT:0, active:-1, flash:0 };
  B.tables.forEach(function(t){
    if(t.cust){ B.sc.remove(t.cust); t.cust=null; }
    t.busy=false; t.order=null; t.hl.visible=false;
  });
  CUSTS=[];
  if(HUD.btn) HUD.btn.style.display='none';
  if(HUD.opts) HUD.opts.style.bottom='22px';
  updateHUD();
  say('خد الطلب الصح — الزبون اللي عليه إطار دهبي هو اللي مستني');
  spawnOne(); spawnOne();
}
function spawnOne(){
  var free=B.tables.filter(function(t){ return !t.busy; });
  if(!free.length) return;
  var t=free[Math.floor(Math.random()*free.length)];
  var item=ITEMS[Math.floor(Math.random()*ITEMS.length)];
  var c=makeCustomer(item);
  c.position.set(t.pos[0]+(Math.random()>0.5?1.35:-1.35), 0, t.pos[1]+0.55);
  c.rotation.y=Math.PI;
  B.sc.add(c);
  t.cust=c; t.busy=true; t.order=item;
  CUSTS.push(t);
  if(S.active<0) setActive(); else updateBubbles();
}
function setActive(){
  var idx=-1;
  for(var i=0;i<B.tables.length;i++){ if(B.tables[i].busy){ idx=i; break; } }
  S.active=idx;
  B.tables.forEach(function(t,i){ t.hl.visible=(i===idx); });
  updateBubbles();
}
function updateHUD(){
  if(HUD.coins) HUD.coins.textContent=String(S.coins);
  if(HUD.time) HUD.time.textContent=String(Math.max(0,Math.ceil(S.left)));
  if(HUD.served) HUD.served.textContent=String(S.served);
}
function serve(itemId, btn){
  if(S.over) return;
  var t=B.tables[S.active];
  if(!t||!t.busy) return;
  if(t.order.id===itemId){
    S.coins+=10; S.served++;
    say('تمام! +10');
    if(btn){ btn.classList.add('ok'); setTimeout(function(){ btn.classList.remove('ok'); }, 220); }
    B.sc.remove(t.cust); t.cust=null; t.busy=false; t.order=null;
    S.active=-1; setActive(); spawnOne();
  } else {
    S.coins-=5; S.miss++;
    say('غلط — عايز '+t.order.name);
    if(btn){ btn.classList.add('no'); setTimeout(function(){ btn.classList.remove('no'); }, 260); }
  }
  updateHUD();
  if(S.coins>=WIN_COINS) endGame(true);
}
function endGame(forced){
  if(S.over) return;
  S.over=true;
  var win=S.coins>=WIN_COINS;
  say(win?('فزت! '+S.coins+' كوينز و'+S.served+' طلب'):('خلص الوقت — '+S.coins+' كوينز، محتاج '+WIN_COINS));
  if(HUD.opts){ Array.prototype.forEach.call(HUD.opts.children, function(b){ b.style.opacity='0.5'; b.style.pointerEvents='none'; }); HUD.opts.style.bottom='104px'; }
  if(HUD.btn){ HUD.btn.style.display='block'; }
}
function say(t){ if(HUD.msg) HUD.msg.textContent=t; }
function updateBubbles(){
  if(!HUD.bub) return;
  HUD.bub.innerHTML='';
  B.tables.forEach(function(t,i){
    if(!t.busy) return;
    var d=document.createElement('div');
    d.className='rs-bub'+(i===S.active?' on':'');
    d.textContent=t.order.name;
    HUD.bub.appendChild(d);
    t.bub=d;
  });
}
function project(x,y,z){
  var v=new THREE.Vector3(x,y,z); v.project(B.cam);
  return { x:(v.x*0.5+0.5)*B.W, y:(-v.y*0.5+0.5)*B.H };
}

function ensureCSS(){
  if(document.getElementById('rs-css')) return;
  var st=document.createElement('style'); st.id='rs-css';
  st.textContent=[
    '.rs-root{background:radial-gradient(120% 90% at 50% 6%,#1B4433 0%,#0A1E15 64%,#06120C 100%) !important}',
    '.rs-hud{position:absolute;top:10px;right:12px;display:flex;gap:8px;flex-direction:row-reverse;z-index:8;pointer-events:none}',
    '.rs-pill{background:linear-gradient(180deg,rgba(28,20,10,.92),rgba(12,8,4,.92));border:2px solid #C9A24A;border-radius:14px;padding:6px 16px;text-align:center;color:#F2D48A;box-shadow:0 6px 16px rgba(0,0,0,.5)}',
    '.rs-pill small{display:block;font-size:12px;font-weight:700;opacity:.85}',
    '.rs-pill b{display:block;font-size:22px;font-weight:900}',
    '.rs-bubs{position:absolute;inset:0;z-index:6;pointer-events:none}',
    '.rs-bub{position:absolute;transform:translate(-50%,-50%);background:linear-gradient(180deg,#123024,#08170F);border:2px solid #C9A24A;border-radius:12px;padding:6px 14px;color:#F6E7C2;font-size:17px;font-weight:800;white-space:nowrap;box-shadow:0 6px 16px rgba(0,0,0,.55)}',
    '.rs-bub.on{background:linear-gradient(180deg,#E3B65C,#B8862F);color:#22160A;border-color:#F6DCA0;font-size:19px}',
    '.rs-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:150px;z-index:7;background:linear-gradient(180deg,#123024,#08170F);border:2px solid #C9A24A;border-radius:14px;padding:9px 22px;color:#F6E7C2;font-size:18px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,.55)}',
    '.rs-opts{position:absolute;left:50%;transform:translateX(-50%);bottom:22px;display:grid;grid-template-columns:repeat(4,minmax(150px,1fr));gap:10px;z-index:7;width:min(900px,92%)}',
    '.rs-opt{font-family:inherit;font-size:20px;font-weight:900;color:#F6E7C2;background:linear-gradient(180deg,#1B3F2F,#0D2318);border:2px solid #C9A24A;border-radius:14px;padding:16px 10px;cursor:pointer;box-shadow:0 6px 16px rgba(0,0,0,.45);transition:transform .1s}',
    '.rs-opt:hover{transform:translateY(-2px)}',
    '.rs-opt.ok{background:linear-gradient(180deg,#E3B65C,#B8862F);color:#22160A}',
    '.rs-opt.no{background:linear-gradient(180deg,#C0392B,#7E1E15);color:#FFF0E0}',
    '.rs-again{display:none;position:absolute;left:50%;transform:translateX(-50%);bottom:26px;z-index:9;font-family:inherit;font-size:20px;font-weight:900;color:#22160A;background:linear-gradient(180deg,#E3B65C,#B8862F);border:2px solid #F6DCA0;border-radius:14px;padding:14px 42px;cursor:pointer;box-shadow:0 8px 20px rgba(0,0,0,.5)}'
  ].join('\n');
  document.head.appendChild(st);
}

function mount(host){
  ensureCSS();
  var root=document.createElement('div');
  root.className='rs-root';
  root.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;direction:rtl;touch-action:manipulation;overflow:hidden';
  document.body.appendChild(root);
  var w=document.createElement('div'); w.style.cssText='position:absolute;inset:0'; root.appendChild(w);
  var built=build(w); if(!built){ root.remove(); return null; }
  var hud=document.createElement('div'); hud.className='rs-hud';
  hud.innerHTML='<div class="rs-pill"><small>كوينز</small><b id="rs-coins">0</b></div>'+
                '<div class="rs-pill"><small>الوقت</small><b id="rs-time">75</b></div>'+
                '<div class="rs-pill"><small>اتخدم</small><b id="rs-served">0</b></div>';
  w.appendChild(hud);
  HUD.coins=document.getElementById('rs-coins'); HUD.time=document.getElementById('rs-time'); HUD.served=document.getElementById('rs-served');
  var bubs=document.createElement('div'); bubs.className='rs-bubs'; w.appendChild(bubs); HUD.bub=bubs;
  var msg=document.createElement('div'); msg.className='rs-msg'; w.appendChild(msg); HUD.msg=msg;
  var opts=document.createElement('div'); opts.className='rs-opts'; w.appendChild(opts); HUD.opts=opts;
  ITEMS.forEach(function(it){
    var b=document.createElement('button');
    b.className='rs-opt'; b.type='button'; b.textContent=it.name;
    b.addEventListener('click', function(){ serve(it.id, b); });
    opts.appendChild(b);
  });
  var btn=document.createElement('button'); btn.className='rs-again'; btn.textContent='اللعبة تاني';
  w.appendChild(btn); HUD.btn=btn;
  btn.addEventListener('click', function(){ resetGame(); });

  window.addEventListener('resize', onResize);
  resetGame();
  var prev=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000, dt=prev?Math.min(0.05,t-prev):0.016; prev=t;
    if(!S.over){
      S.left-=dt; S.spawnT+=dt;
      if(S.spawnT>3.2){ S.spawnT=0; spawnOne(); }
      if(S.left<=0){ S.left=0; endGame(); }
      updateHUD();
    }
    if(B.sc) B.sc.rotation.y=Math.sin(t*0.25)*0.045;
    try{ B.ren.render(B.sc,B.cam); }catch(e){}
    B.tables.forEach(function(tb){
      if(tb.busy && tb.bub){
        var cx=tb.cust?tb.cust.position.x:tb.pos[0], cz=tb.cust?tb.cust.position.z:tb.pos[1];
        var p=project(cx,2.05,cz);
        tb.bub.style.left=p.x+'px'; tb.bub.style.top=p.y+'px';
      }
    });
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
  B.W=W; B.H=H;
}
try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'restaurant3d', name:'إدارة مطعم',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M4 20h16"/><path d="M6 20V9a6 6 0 0 1 12 0v11"/><path d="M9 6.5h6"/></svg>',
      tagline:'خد الطلبات · ٧٥ ثانية · ٨٠ كوينز تفوز',
      mount:mount
    });
  }
}catch(e){}
})();
