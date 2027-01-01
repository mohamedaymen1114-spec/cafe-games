/* هوكي طاولة 3D: طربيزة هوكي حقيقية، مضرب بإيدك، قرص بيتحرك، خصم ذكي.
   الهدف: أول واحد يوصل ٥ أهداف. */
(function(){
'use strict';
var THREE=window.THREE;
var HUD=null, G=null, B={};
var el=function(s){ return document.querySelector(s); };

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }

function iceCanvas(){
  var W=512,H=1024,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#F3E7CE'); gr.addColorStop(.5,'#FBF4E4'); gr.addColorStop(1,'#EFE1C6');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  for(var i=0;i<9000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.35)':'rgba(190,165,120,0.10)';
    g.fillRect(Math.random()*W,Math.random()*H,1.6,1.6);
  }
  /* خط النص */
  g.strokeStyle='rgba(150,120,70,0.35)'; g.lineWidth=6;
  g.beginPath(); g.moveTo(0,H/2); g.lineTo(W,H/2); g.stroke();
  g.beginPath(); g.arc(W/2,H/2,110,0,Math.PI*2); g.stroke();
  g.beginPath(); g.arc(W/2,H/2,14,0,Math.PI*2); g.stroke();
  /* مناطق المرمى */
  g.strokeStyle='rgba(200,60,60,0.30)';
  g.beginPath(); g.arc(W/2,0,190,0,Math.PI); g.stroke();
  g.strokeStyle='rgba(60,90,200,0.30)';
  g.beginPath(); g.arc(W/2,H,190,Math.PI,Math.PI*2); g.stroke();
  return c;
}
function metalCanvas(){
  var W=256,H=256,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,W,H);
  gr.addColorStop(0,'#C9A24A'); gr.addColorStop(.45,'#F3E0A8'); gr.addColorStop(.55,'#B98F35'); gr.addColorStop(1,'#8A6A22');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  for(var i=0;i<900;i++){ g.fillStyle='rgba(255,255,255,'+(Math.random()*0.10)+')'; g.fillRect(Math.random()*W,Math.random()*H,2,1); }
  return c;
}
function tex(c,rx,ry){
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rx||1,ry||1); t.anisotropy=4;
  try{ if(THREE.SRGBColorSpace!==undefined) t.colorSpace=THREE.SRGBColorSpace; }catch(e){}
  return t;
}

var TW=1.55, TL=2.95, PR=0.19, PADR=0.30, GOAL=0.62;

function buildMats(){
  B.iceMat=new THREE.MeshPhysicalMaterial({ map:tex(iceCanvas(),1,1), roughness:0.16, metalness:0.02, clearcoat:0.9, clearcoatRoughness:0.12, envMapIntensity:0.7 });
  B.railMat=new THREE.MeshPhysicalMaterial({ map:tex(metalCanvas(),2,1), roughness:0.32, metalness:0.85, clearcoat:0.6, envMapIntensity:1.0 });
  B.bodyMat=new THREE.MeshPhysicalMaterial({ color:0x14382C, roughness:0.42, metalness:0.30, clearcoat:0.55, envMapIntensity:0.7 });
  B.puckMat=new THREE.MeshPhysicalMaterial({ color:0x2B303A, roughness:0.10, metalness:0.92, clearcoat:1.0, clearcoatRoughness:0.05, envMapIntensity:1.6 });
  B.meMat=new THREE.MeshPhysicalMaterial({ color:0xE23B45, roughness:0.30, metalness:0.30, clearcoat:0.8, envMapIntensity:0.9 });
  B.foeMat=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.30, metalness:0.30, clearcoat:0.8, envMapIntensity:0.9 });
}

function build(host){
  if(!THREE) return null;
  buildMats();
  var W=Math.min(host.clientWidth||900, 2400), H=Math.min(host.clientHeight||520, 1500);
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:true, powerPreference:'high-performance' });
  var _dpr=Math.min(window.devicePixelRatio||1,2);
  _dpr=Math.max(1, Math.min(_dpr, 2400/Math.max(W,1), 1500/Math.max(H,1)));
  ren.setPixelRatio(_dpr);
  ren.setSize(W,H,false);
  ren.domElement.addEventListener('webglcontextlost',function(e){e.preventDefault();try{ren.setSize(1,1,false);}catch(_){}},false);
  ren.domElement.addEventListener('webglcontextrestored',function(){try{onResize();}catch(_){}},false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace!==undefined?THREE.SRGBColorSpace:ren.outputColorSpace;
  ren.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;display:block';
  host.appendChild(ren.domElement);

  var sc=new THREE.Scene();
  /* شفاف: الورا canvas فيه صورة ترابيزة الكافيه، واللون الأخضر المسطّح كان بيغطيها */
  sc.background=null;
  var cam=new THREE.PerspectiveCamera(42, W/H, 0.1, 100);
  cam.position.set(0.55, 2.55, 3.05); cam.lookAt(0,0,0.10);
  /* الكاميرا بتتظبط على مقاس الشاشة: الطربيزة كلها تدخل في الكادر،
     مش تتقطع من تحت على 720 */
  var FIT_TGT=new THREE.Vector3(0,0,0.10);
  /* Main: الطربيزة كانت صغيرة في النص (١٧٠px في شاشة ٩١٥). الكاميرا بقت من آخر
     الطربيزة بدل جنبها، فطولها يملا الطولي بدل ما تفضل شريط أفقي. */
  var FIT_DIR=new THREE.Vector3(0.55,2.55,3.05).sub(FIT_TGT).normalize();
  function fitCam(){
    var _W=host.clientWidth||900, _H=host.clientHeight||520;
    cam.aspect=_W/_H; cam.updateProjectionMatrix();
    var hx=TW+0.26, hz=TL+0.26, y0=-0.42, y1=0.60;
    var pts=[[-hx,y0,-hz],[hx,y0,-hz],[-hx,y0,hz],[hx,y0,hz],[-hx,y1,-hz],[hx,y1,hz],[0,y1,0]].map(function(p){
      return new THREE.Vector3(p[0],p[1],p[2]);
    });
    var d=2.2, ok=false;
    for (var i=0;i<56 && !ok;i++){
      cam.position.copy(FIT_TGT).addScaledVector(FIT_DIR, d);
      cam.lookAt(FIT_TGT); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
      ok=true;
      for (var j=0;j<pts.length;j++){
        var v=pts[j].clone().project(cam);
        if (Math.abs(v.x)>0.96 || v.y>0.94 || v.y<-0.92){ ok=false; break; }
      }
      if (!ok) d*=1.05;
    }
    cam.updateProjectionMatrix();
  }
  try{ B.cam=cam; B.fitCam=fitCam; }catch(e){}

  sc.add(new THREE.HemisphereLight(0xBFD8FF, 0x0A1020, 0.85));
  var key=new THREE.DirectionalLight(0xFFFFFF, 2.1); key.position.set(3.2,8,4.5);
  key.castShadow=true; key.shadow.mapSize.width=1024; key.shadow.mapSize.height=1024;
  key.shadow.camera.left=-6; key.shadow.camera.right=6; key.shadow.camera.top=6; key.shadow.camera.bottom=-6;
  sc.add(key);
  var rim=new THREE.DirectionalLight(0x9EC4FF, 0.9); rim.position.set(-4,5,-5); sc.add(rim);
  var spot=new THREE.PointLight(0xFFE9C0, 30, 18, 2); spot.position.set(0,5.2,0); sc.add(spot);

  /* جسم الطربيزة */
  var body=new THREE.Mesh(new THREE.BoxGeometry(TW*2+0.34, 0.34, TL*2+0.34), B.bodyMat);
  body.position.y=-0.18; body.receiveShadow=true; sc.add(body);

  /* سطح اللعب */
  var ice=new THREE.Mesh(new THREE.BoxGeometry(TW*2, 0.06, TL*2), B.iceMat);
  ice.position.y=0; ice.receiveShadow=true; sc.add(ice);

  /* الحواجز + فتحات المرمى */
  function rail(w,d,x,z){
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,0.22,d), B.railMat);
    m.position.set(x,0.14,z); m.castShadow=true; m.receiveShadow=true; sc.add(m); return m;
  }
  rail(0.18, TL*2+0.36, -(TW+0.09), 0);
  rail(0.18, TL*2+0.36,  (TW+0.09), 0);
  var gw=(TW-GOAL);
  rail(gw, 0.18, -(GOAL+gw/2), -(TL+0.09));
  rail(gw, 0.18,  (GOAL+gw/2), -(TL+0.09));
  rail(gw, 0.18, -(GOAL+gw/2),  (TL+0.09));
  rail(gw, 0.18,  (GOAL+gw/2),  (TL+0.09));

  /* شبكة المرمى */
  var netMat=new THREE.MeshBasicMaterial({ color:0x0A0E16, transparent:true, opacity:0.85 });
  [-1,1].forEach(function(sg){
    var net=new THREE.Mesh(new THREE.BoxGeometry(GOAL*2, 0.20, 0.10), netMat);
    net.position.set(0, 0.10, sg*(TL+0.16)); sc.add(net);
  });

  /* القرص */
  var puck=new THREE.Mesh(new THREE.CylinderGeometry(PR,PR,0.075,44), B.puckMat);
  puck.castShadow=true; puck.receiveShadow=true; puck.position.y=0.068; sc.add(puck);
  var puckRing=new THREE.Mesh(new THREE.TorusGeometry(PR*0.90,0.014,10,44), new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.22, metalness:1.0, clearcoat:0.8, envMapIntensity:1.4 }));
  puckRing.rotation.x=Math.PI/2; puckRing.position.y=0.106; puck.add(puckRing);

  /* المضارب */
  function paddle(mat){
    var g=new THREE.Group();
    var disc=new THREE.Mesh(new THREE.CylinderGeometry(PADR,PADR*0.96,0.09,44), mat);
    disc.castShadow=true; disc.receiveShadow=true; g.add(disc);
    var knob=new THREE.Mesh(new THREE.CylinderGeometry(PADR*0.42,PADR*0.52,0.10,28), mat);
    knob.position.y=0.09; knob.castShadow=true; g.add(knob);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(PADR*0.86,0.022,10,44), B.railMat);
    ring.rotation.x=Math.PI/2; ring.position.y=0.05; g.add(ring);
    g.position.y=0.075;
    sc.add(g); return g;
  }
  var me=paddle(B.meMat), foe=paddle(B.foeMat);
  B.me=me; B.foe=foe; B.puck=puck;

  B.ren=ren; B.sc=sc; B.cam=cam; B.W=W; B.H=H;
  return { ren:ren, sc:sc, cam:cam };
}

/* ---------- اللعب ---------- */
function newGame(){
  G={ score:[0,0], msg:'', over:false, serve:1.4, busy:false };
  G.px=0; G.pz=2.0; G.fx=0; G.fz=-2.0;
  G.bx=0; G.bz=0; G.bvx=0; G.bvz=0;
}
function hudHtml(){
  return ''+
  '<div class="hk-top">'+
    '<div class="hk-title">هوكي الطاولة</div>'+
    '<div class="hk-row">'+
      '<div class="hk-box"><span>أهدافك</span><b id="hk-me">0</b></div>'+
      '<div class="hk-box"><span>الخصم</span><b id="hk-foe">0</b></div>'+
      '<div class="hk-box"><span>الأول لـ</span><b>5</b></div>'+
    '</div>'+
  '</div>';
}
function paintHud(){
  if(!HUD||!G) return;
  var a=HUD.querySelector('#hk-me'), b=HUD.querySelector('#hk-foe');
  if(a) a.textContent=String(G.score[0]);
  if(b) b.textContent=String(G.score[1]);
}
function say(t){ if(G) G.msg=t; var m=document.getElementById('hk-msg'); if(m) m.textContent=t; }

function serve(dir){
  G.bx=0; G.bz=dir>0?-0.6:0.6;
  var a=Math.random()*0.7-0.35;
  var sp=3.4;
  G.bvx=Math.sin(a)*sp; G.bvz=(dir>0?1:-1)*Math.cos(a)*sp;
  G.busy=false;
}
function goal(scorer){
  G.score[scorer]++;
  paintHud();
  say(scorer===0?'جول! +1 ليك':'جول للخصم');
  G.busy=true; G.bvx=0; G.bvz=0;
  if(G.score[0]>=5||G.score[1]>=5){ endGame(); return; }
  setTimeout(function(){ if(!G||G.over) return; serve(scorer===0?-1:1); }, 900);
}
function endGame(){
  G.over=true;
  var won=G.score[0]>G.score[1];
  say(won?'كسبت! '+G.score[0]+' - '+G.score[1]:'خسرت '+G.score[0]+' - '+G.score[1]);
  var again = function(){ try { reset(); } catch(e){} };
  if (window.CafeEndScreen && CafeEndScreen.show){
    CafeEndScreen.show({
      win: !!won,
      title: won ? 'كسبت' : 'خسرت',
      sub: 'ماتش الهوكي',
      stats: [{ label:'نتيجتك', value: G.score[0] }, { label:'الخصم', value: G.score[1] }],
      button: 'من جديد',
      onClose: again
    });
  } else { again(); }
}
function reset(){
  newGame(); paintHud(); say('حرّك مضربك بإيدك'); serve(1);
}

function tick(dt){
  if(!G||G.over||!B.me) return;
  var f=Math.max(0, 1-0.55*dt);

  /* حركة المضرب بتاعك: بينزلق ناحية مكان الإيد */
  G.px += (G.tx!==undefined?G.tx:G.px - G.px)*Math.min(1, 14*dt);
  G.pz += ((G.tz!==undefined?G.tz:G.pz) - G.pz)*Math.min(1, 14*dt);
  G.px=Math.max(-(TW-PADR), Math.min(TW-PADR, G.px));
  G.pz=Math.max(0.12, Math.min(TL-PADR, G.pz));

  /* الخصم: بيتابع القرص بسرعة محدودة */
  var aimX=Math.max(-(TW-PADR), Math.min(TW-PADR, G.bx*0.92));
  var aimZ=G.bz<-0.4?Math.max(-(TL-PADR), G.bz+PADR*0.85):-1.9;
  var dx=aimX-G.fx, dz=aimZ-G.fz, dd=Math.sqrt(dx*dx+dz*dz)||1;
  var spd=Math.min(dd, (1.22+0.07*G.score[1])*dt);
  G.fx+=dx/dd*spd; G.fz+=dz/dd*spd;
  G.fx=Math.max(-(TW-PADR), Math.min(TW-PADR, G.fx));
  G.fz=Math.max(-(TL-PADR), Math.min(-0.12, G.fz));

  /* القرص */
  if(!G.busy){
    G.bx+=G.bvx*dt; G.bz+=G.bvz*dt;
    G.bvx*=f; G.bvz*=f;
    var lo=-(TW-PR), hi=TW-PR;
    if(G.bx<lo){ G.bx=lo; G.bvx=Math.abs(G.bvx)*0.94; }
    if(G.bx>hi){ G.bx=hi; G.bvx=-Math.abs(G.bvx)*0.94; }
    if(G.bz<-(TL-PR)){
      if(Math.abs(G.bx)<GOAL-0.02){ goal(0); return; }
      G.bz=-(TL-PR); G.bvz=Math.abs(G.bvz)*0.94;
    }
    if(G.bz>(TL-PR)){
      if(Math.abs(G.bx)<GOAL-0.02){ goal(1); return; }
      G.bz=(TL-PR); G.bvz=-Math.abs(G.bvz)*0.94;
    }
    /* تصادم مع المضارب */
    function hit(px,pz,pvx,pvz,base){
      base=base||1.9;
      var ddx=G.bx-px, ddz=G.bz-pz, dist=Math.sqrt(ddx*ddx+ddz*ddz);
      var lim=PR+PADR*0.98;
      if(dist<lim && dist>0.0001){
        var nx=ddx/dist, nz=ddz/dist;
        G.bx=px+nx*lim; G.bz=pz+nz*lim;
        var push=Math.max(base, Math.sqrt(pvx*pvx+pvz*pvz)*1.15+base*0.75);
        G.bvx=nx*push+pvx*0.35; G.bvz=nz*push+pvz*0.35;
        var m=Math.sqrt(G.bvx*G.bvx+G.bvz*G.bvz);
        if(m>5.2){ G.bvx=G.bvx/m*5.2; G.bvz=G.bvz/m*5.2; }
      }
    }
    hit(G.px,G.pz,(G.tx!==undefined?G.tx-G.px:0)/Math.max(dt,0.001),(G.tz!==undefined?G.tz-G.pz:0)/Math.max(dt,0.001));
    if(G.foeCool>0){ G.foeCool-=dt; }
    else { var _fd=Math.sqrt((G.bx-G.fx)*(G.bx-G.fx)+(G.bz-G.fz)*(G.bz-G.fz)); if(_fd<PR+PADR*0.98){ hit(G.fx,G.fz,0,0,1.0); G.foeCool=0.34; } }
    var _sp=Math.sqrt(G.bvx*G.bvx+G.bvz*G.bvz);
    if(_sp<0.55){
      G.serve=(G.serve||0)+dt;
      if(G.serve>1.1){
        G.serve=0;
        /* كسّح القرص ناحية اللي لسه ما ضربش عشان اللهو مايقفش */
        var _to=G.bz>0?-1:1;
        G.bvx=(Math.random()*0.8-0.4)*1.4; G.bvz=_to*2.6;
      }
    } else { G.serve=0; }
  }

  /* الرسم */
  B.me.position.set(G.px, 0.075, G.pz);
  B.foe.position.set(G.fx, 0.075, G.fz);
  B.puck.position.set(G.bx, 0.065, G.bz);
  var spd2=Math.sqrt(G.bvx*G.bvx+G.bvz*G.bvz);
  B.puck.rotation.y += spd2*dt*2.2;
  try{
    var _d=document.getElementById('hk-dbg');
    if(!_d){ _d=document.createElement('div'); _d.id='hk-dbg'; _d.style.cssText='position:absolute;left:-9999px'; document.body.appendChild(_d); }
    var _v=new THREE.Vector3(), _cw=B.ren.domElement.clientWidth||1280, _ch=B.ren.domElement.clientHeight||720;
    var _sp=function(x,y,z){ _v.set(x,y,z).project(B.cam); return Math.round((_v.x*0.5+0.5)*_cw)+','+Math.round((-_v.y*0.5+0.5)*_ch); };
    _d.textContent='b='+G.bx.toFixed(2)+','+G.bz.toFixed(2)+' v='+G.bvx.toFixed(2)+','+G.bvz.toFixed(2)+' p='+G.px.toFixed(2)+','+G.pz.toFixed(2)+' s='+G.score[0]+'-'+G.score[1]
      +' scrB='+_sp(G.bx,0.065,G.bz)+' scrP='+_sp(G.px,0.075,G.pz)+' scrG='+_sp(G.goalFoe||2.85,0.07,0)+' wh='+_cw+'x'+_ch;
  }catch(_e){}
}

function onResize(){
  if(!B.ren||!B.cam) return;
  var host=el('.hk-root'); if(!host) return;
  var W=Math.min(host.clientWidth||900, 2400), H=Math.min(host.clientHeight||520, 1500);
  B.ren.setSize(W,H,false);
  B.cam.aspect=W/H; B.cam.updateProjectionMatrix();
  try{ if (B.fitCam) B.fitCam(); }catch(e){}
}

function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.className='hk-root';
  wrap.style.cssText='position:absolute;inset:0;top:0;left:0;width:100%;height:100%;background:#2A1A10 url(assets/tex/cafe-table.jpg) center/cover no-repeat;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  var hud=document.createElement('div'); hud.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none';
  hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var _oldM=document.getElementById('hk-msg'); if(_oldM) _oldM.remove();
  var _msg=document.createElement('div'); _msg.id='hk-msg'; _msg.textContent='حرّك مضربك بإيدك';
  _msg.style.cssText='position:absolute;left:50%;top:208px;transform:translateX(-50%);z-index:10000;pointer-events:none;'+
    'font:900 16px Tajawal,sans-serif;color:#FFE6C0;background:rgba(8,20,16,.92);border:1px solid rgba(255,206,140,.45);'+
    'border-radius:13px;padding:7px 20px;box-shadow:0 8px 22px rgba(0,0,0,.55);white-space:nowrap;direction:rtl';
  document.body.appendChild(_msg);

  newGame(); paintHud();
  setTimeout(function(){ try{ onResize(); }catch(e){} }, 90);
  window.addEventListener('resize', onResize);
  serve(1);

  /* الإيد: ماوس أو لمس، بنحول نقطة الشاشة لأرضية الطربيزة */
  var ray=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,1,0), 0), pt=new THREE.Vector3(), ndc=new THREE.Vector2();
  function toTable(cx,cy){
    var r=wrap.getBoundingClientRect();
    ndc.x=((cx-r.left)/r.width)*2-1;
    ndc.y=-((cy-r.top)/r.height)*2+1;
    ray.setFromCamera(ndc, B.cam);
    if(ray.ray.intersectPlane(plane, pt)){ G.tx=pt.x; G.tz=pt.z; }
  }
  wrap.addEventListener('pointermove', function(e){ toTable(e.clientX, e.clientY); });
  wrap.addEventListener('pointerdown', function(e){ toTable(e.clientX, e.clientY); });
  wrap.addEventListener('touchmove', function(e){ if(e.touches&&e.touches[0]){ toTable(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); } }, {passive:false});

  var prev=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000;
    var dt=prev?Math.min(0.05, t-prev):0.016; prev=t;
    try{ tick(dt); }catch(e){}
    try{ B.ren.render(B.sc,B.cam); }catch(e){}
  }
  B.raf=requestAnimationFrame(loop);
  var chk=setInterval(function(){ if(!document.body.contains(wrap)){ clearInterval(chk); } }, 1500);

  return { destroy:function(){
    cancelAnimationFrame(B.raf);
    window.removeEventListener('resize', onResize);
    clearInterval(chk);
    var _m2=document.getElementById('hk-msg'); if(_m2) _m2.remove();
    try{ B.ren.dispose(); }catch(e){}
  }};
}

var CSS=''+
'.hk-root{position:absolute;inset:0;top:0;z-index:9999;background:#0A2A20;font-family:Tajawal,Cairo,system-ui,sans-serif;direction:rtl;touch-action:none}'+
'.hk-top{position:fixed;top:64px;   /* تحت زرار الرجوع — كان راكب على كارت «أهدافك» */left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:7px;z-index:3;pointer-events:none}'+
'.hk-title{font:900 20px Tajawal,sans-serif;color:#FFE0AE;text-shadow:0 2px 10px rgba(0,0,0,.85)}'+
'.hk-row{display:flex;gap:9px}'+
'.hk-box{display:flex;flex-direction:column;align-items:center;padding:5px 15px;border-radius:13px;'+
  'background:rgba(8,16,30,.82);border:1px solid rgba(255,206,140,.3);box-shadow:0 8px 20px rgba(0,0,0,.45)}'+
'.hk-box span{font:800 11px Tajawal,sans-serif;color:rgba(255,214,168,.9)}'+
'.hk-box b{font:900 16px Tajawal,sans-serif;color:#FFF3E2;direction:ltr}'+
'.hk-msg{position:fixed;left:50%;transform:translateX(-50%);top:208px;z-index:4;pointer-events:none;'+
  'font:900 16px Tajawal,sans-serif;color:#FFE6C0;background:rgba(8,16,30,.88);border:1px solid rgba(255,206,140,.35);'+
  'border-radius:13px;padding:7px 20px;box-shadow:0 8px 22px rgba(0,0,0,.5);white-space:nowrap}'+
'.hk-end{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(4,8,14,.72)}'+
'.hk-end .card{background:linear-gradient(180deg,#123047,#0A1725);border:1px solid rgba(255,206,140,.45);border-radius:20px;'+
  'padding:26px 44px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6)}'+
'.hk-end h2{font:900 30px Tajawal,sans-serif;color:#FFE0AE;margin:0 0 8px}'+
'.hk-end p{font:900 22px Tajawal,sans-serif;color:#FFF3E2;margin:0 0 16px;direction:ltr}'+
'.hk-end button{border:0;border-radius:15px;padding:12px 26px;font:900 16px Tajawal,sans-serif;cursor:pointer;'+
  'background:linear-gradient(180deg,#FFE0A8,#D9A94C);color:#2A1708;box-shadow:0 6px 0 #8A5F1C}'+
'.hk-end button:active{transform:translateY(2px)}';

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'hockey3d', name:'هوكي الطاولة',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><circle cx="12" cy="12" r="2.1"/><path d="M2.5 9.5h3M18.5 9.5h3M2.5 14.5h3M18.5 14.5h3"/></svg>',
      tagline:'طربيزة هوكي · مضرب بإيدك · أول 5 أهداف',
      mount:mount
    });
  }
}catch(e){}
})();
