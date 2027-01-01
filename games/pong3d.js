/* تنس طاولة 3D: طربيزة تنس حقيقية، شبكة، كرة بتقفّز، مضرب بإيدك وخصم.
   الهدف: أول واحد يوصل ٧ نقاط. */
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
/* سطح الطربيزة: أزرق تنس بخطوط بيضا وعلامات */
function tableCanvas(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#1C5C46'); gr.addColorStop(.5,'#20704F'); gr.addColorStop(1,'#1A5540');
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  for(var i=0;i<7000;i++){ g.fillStyle='rgba(255,255,255,'+(Math.random()*0.05)+')'; g.fillRect(Math.random()*W,Math.random()*H,2,2); }
  g.strokeStyle='rgba(245,240,225,0.92)'; g.lineWidth=7;
  g.strokeRect(14,14,W-28,H-28);
  g.lineWidth=5; g.beginPath(); g.moveTo(W/2,14); g.lineTo(W/2,H-14); g.stroke();
  g.lineWidth=3;
  g.beginPath(); g.arc(W/2,H/2,34,0,Math.PI*2); g.stroke();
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
function netCanvas(){
  var S=128,c=cv(S,S),g=c.getContext('2d');
  g.clearRect(0,0,S,S);
  g.strokeStyle='rgba(248,244,232,0.95)'; g.lineWidth=2;
  for(var i=0;i<=S;i+=8){ g.beginPath(); g.moveTo(i,0); g.lineTo(i,S); g.stroke();
    g.beginPath(); g.moveTo(0,i); g.lineTo(S,i); g.stroke(); }
  return c;
}
function ballCanvas(){
  var S=128,c=cv(S,S),g=c.getContext('2d');
  g.fillStyle='#FBF6E8'; g.fillRect(0,0,S,S);
  for(var i=0;i<400;i++){ g.fillStyle='rgba(210,200,180,'+(Math.random()*0.25)+')'; g.fillRect(Math.random()*S,Math.random()*S,2,2); }
  return c;
}

var TW=0.80, TL=1.42, NET=0.16, BR=0.050, PADR=0.133;

function buildMats(){
  B.topMat=new THREE.MeshPhysicalMaterial({ map:tex(tableCanvas(),1,1), roughness:0.46, metalness:0.02, clearcoat:0.40, clearcoatRoughness:0.42, envMapIntensity:0.35 });
  B.railMat=new THREE.MeshPhysicalMaterial({ map:tex(metalCanvas(),2,1), roughness:0.32, metalness:0.85, clearcoat:0.6, envMapIntensity:1.0 });
  B.bodyMat=new THREE.MeshPhysicalMaterial({ color:0x14382C, roughness:0.42, metalness:0.30, clearcoat:0.55, envMapIntensity:0.7 });
  B.ballMat=new THREE.MeshPhysicalMaterial({ map:tex(ballCanvas(),1,1), color:0xFFFFFF, roughness:0.55, metalness:0.02, clearcoat:0.35, envMapIntensity:0.6 });
  B.netMat=new THREE.MeshBasicMaterial({ map:tex(netCanvas(),9,2), color:0xFFF6E2, transparent:true, alphaTest:0.45, opacity:1, side:THREE.DoubleSide, depthWrite:false });
  B.meMat=new THREE.MeshPhysicalMaterial({ color:0xE23B45, roughness:0.30, metalness:0.30, clearcoat:0.8, envMapIntensity:0.9 });
  B.foeMat=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.30, metalness:0.30, clearcoat:0.8, envMapIntensity:0.9 });
}

function build(host){
  if(!THREE) return null;
  buildMats();
  var W=host.clientWidth||1280, H=host.clientHeight||720;
  var ren=new THREE.WebGLRenderer({antialias:true, alpha:true});
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  try{ ren.outputColorSpace=THREE.SRGBColorSpace; }catch(e){}
  ren.domElement.style.cssText='display:block;width:100%;height:100%';
  host.appendChild(ren.domElement);

  var sc=new THREE.Scene();
  /* المشهد شفاف عن قصد: الريندرر alpha:true والورا canvas فيه صورة ترابيزة الكافيه
     الحقيقية (assets/tex/cafe-table.jpg على .pn-root). لون مسطّح هنا كان بيغطّي الصورة. */
  sc.background=null;
  var cam=new THREE.PerspectiveCamera(42, W/H, 0.1, 100);
  fitCam(cam, W/H);

  sc.add(new THREE.HemisphereLight(0xFFF2D8, 0x0A2A20, 0.85));
  var d1=new THREE.DirectionalLight(0xFFF0CE, 1.55); d1.position.set(3.2,5.4,2.6);
  d1.castShadow=true; d1.shadow.mapSize.set(2048,2048);
  d1.shadow.camera.left=-3.4; d1.shadow.camera.right=3.4; d1.shadow.camera.top=3.4; d1.shadow.camera.bottom=-3.4;
  sc.add(d1);
  var d2=new THREE.DirectionalLight(0x9FD8FF, 0.45); d2.position.set(-3.4,2.6,-2.4); sc.add(d2);
  var pl=new THREE.PointLight(0xFFD89A, 0.22, 12); pl.position.set(0,3.6,0); sc.add(pl);

  /* سطح اللعب */
  var top=new THREE.Mesh(new THREE.BoxGeometry(TW*2, 0.05, TL*2), B.topMat);
  top.position.y=0; top.receiveShadow=true; top.castShadow=true; sc.add(top);
  /* الحدود الذهبية */
  function rail(w,d,x,z){
    var m=new THREE.Mesh(new THREE.BoxGeometry(w,0.06,d), B.railMat);
    m.position.set(x,0.005,z); m.castShadow=true; m.receiveShadow=true; sc.add(m); return m;
  }
  rail(TW*2+0.10, 0.05, 0, -(TL+0.025));
  rail(TW*2+0.10, 0.05, 0,  (TL+0.025));
  rail(0.05, TL*2+0.10, -(TW+0.025), 0);
  rail(0.05, TL*2+0.10,  (TW+0.025), 0);
  /* الجسم الأخضر تحت السطح */
  var body=new THREE.Mesh(new THREE.BoxGeometry(TW*2+0.08, 0.12, TL*2+0.08), B.bodyMat);
  body.position.y=-0.10; body.castShadow=true; body.receiveShadow=true; sc.add(body);
  /* أرجل */
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(s){
    var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.038,0.62,20), B.bodyMat);
    leg.position.set(s[0]*(TW-0.12), -0.48, s[1]*(TL-0.18)); leg.castShadow=true; sc.add(leg);
  });
  /* الشبكة */
  var netG=new THREE.Group();
  var net=new THREE.Mesh(new THREE.BoxGeometry(TW*2-0.06, NET, 0.020), B.netMat);
  net.position.set(0, NET/2+0.025, 0); netG.add(net);
  var netTop=new THREE.Mesh(new THREE.BoxGeometry(TW*2-0.05, 0.022, 0.026), B.railMat);
  netTop.position.set(0, NET+0.030, 0); netTop.castShadow=true; netG.add(netTop);
  [-1,1].forEach(function(s){
    var post=new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.013,NET+0.05,12), B.railMat);
    post.position.set(s*(TW-0.045), (NET+0.05)/2+0.02, 0); post.castShadow=true; netG.add(post);
  });
  netG.rotation.y=0;      /* الشبكة بعرض الطربيزة، مش مايلة */
  netG.position.z=0; sc.add(netG);
  /* الكرة */
  var ball=new THREE.Mesh(new THREE.SphereGeometry(BR, 28, 20), B.ballMat);
  ball.castShadow=true; ball.position.set(0, 0.30, 0.6); sc.add(ball);
  /* المضارب */
  function paddle(mat){
    var g=new THREE.Group();
    var face=new THREE.Mesh(new THREE.CylinderGeometry(PADR, PADR*0.97, 0.016, 36), mat);
    face.castShadow=true; face.receiveShadow=true; g.add(face);
    var rim=new THREE.Mesh(new THREE.TorusGeometry(PADR*0.99, 0.006, 8, 36), B.railMat);
    rim.rotation.x=Math.PI/2; rim.position.y=0.009; g.add(rim);
    var handle=new THREE.Mesh(new THREE.CylinderGeometry(0.011,0.013,0.085,12), B.bodyMat);
    handle.position.set(0,-0.004,PADR+0.040); handle.rotation.x=Math.PI/2; handle.castShadow=true; g.add(handle);
    g.rotation.x=0.95;    /* المضرب واقف مايل شوية، مش ملقى على الطربيزة */
    sc.add(g); return g;
  }
  var me=paddle(B.meMat), foe=paddle(B.foeMat);
  B.me=me; B.foe=foe; B.ball=ball;
  B.ren=ren; B.sc=sc; B.cam=cam; B.W=W; B.H=H;
  return { ren:ren, sc:sc, cam:cam };
}

/* ---------- اللعب ---------- */
function newGame(){
  G={ score:[0,0], over:false, serveT:1.2, wait:false, rally:0 };
  G.px=0; G.pz=TL-0.62;
  G.fx=0; G.fz=-(TL-0.62);
  G.bx=0; G.by=0.34; G.bz=TL-0.55;
  G.bvx=0; G.bvy=0; G.bvz=0;
  G.bounced=0;
}
function hudHtml(){
  return ''+
  '<div class="pn-top">'+
    '<div class="pn-title">تنس طاولة</div>'+
    '<div class="pn-row">'+
      '<div class="pn-box"><span>نقطتك</span><b id="pn-me">0</b></div>'+
      '<div class="pn-box"><span>الخصم</span><b id="pn-foe">0</b></div>'+
      '<div class="pn-box"><span>الأول لـ</span><b>7</b></div>'+
    '</div>'+
  '</div>';
}
function paintHud(){
  if(!HUD||!G) return;
  var a=HUD.querySelector('#pn-me'), b=HUD.querySelector('#pn-foe');
  if(a) a.textContent=String(G.score[0]);
  if(b) b.textContent=String(G.score[1]);
}
function say(t){ var m=document.getElementById('pn-msg'); if(m) m.textContent=t; }

/* الإرسال: الكرة تطلع من ناحية اللي بيرسل وتروح الناحية التانية */
function serve(who){
  G.wait=false; G.bounced=0; G.rally=0;
  G.bx=(Math.random()*0.5-0.25);
  G.bz=who===0? TL-0.35 : -(TL-0.35);
  G.by=0.42;
  G.bvx=(Math.random()*0.5-0.25);
  G.bvz=(who===0?-1:1)*1.35;
  G.bvy=0.55;
}
function point(scorer){
  G.score[scorer]++; paintHud();
  say(scorer===0?'نقطة ليك!':'نقطة للخصم');
  G.wait=true; G.bvx=0; G.bvy=0; G.bvz=0;
  if(G.score[0]>=7||G.score[1]>=7){ endGame(); return; }
  setTimeout(function(){ if(!G||G.over) return; serve(scorer===0?0:1); }, 950);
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
      sub: 'ماتش البونج',
      stats: [{ label:'نتيجتك', value: G.score[0] }, { label:'الخصم', value: G.score[1] }],
      button: 'من جديد',
      onClose: again
    });
  } else { again(); }
}
function reset(){ newGame(); paintHud(); say('حرّك مضربك بإيدك'); serve(0); }

function tick(dt){
  if(!G||G.over||!B.me) return;
  var g=-4.2;

  /* مضربك: بيتحرك ناحية إيدك على محور العرض */
  var tx=(G.tx!==undefined?G.tx:G.px);
  G.px += (tx-G.px)*Math.min(1, 16*dt);
  G.px=Math.max(-(TW-PADR*1.1), Math.min(TW-PADR*1.1, G.px));
  /* الخصم: بيلاحق الكرة بسرعة محدودة */
  var aim=Math.max(-(TW-PADR*1.1), Math.min(TW-PADR*1.1, G.bx*0.82+(Math.random()-0.5)*0.22));
  var dd=aim-G.fx;
  G.fx += Math.max(-(0.95+0.05*G.score[1])*dt, Math.min((0.95+0.05*G.score[1])*dt, dd));

  if(!G.wait){
    G.bvy+=g*dt;
    G.bx+=G.bvx*dt; G.by+=G.bvy*dt; G.bz+=G.bvz*dt;
    /* ارتداد على السطح */
    if(G.by<=BR && Math.abs(G.bx)<=TW+0.02 && Math.abs(G.bz)<=TL+0.02){
      G.by=BR;
      if(G.bvy<0){ G.bvy=Math.max(-G.bvy*0.66, 1.05); G.bounced++; }
      G.bvx*=0.995; G.bvz*=0.995;
      var _hs=Math.sqrt(G.bvx*G.bvx+G.bvz*G.bvz);
      if(_hs<1.55){ var _k=G.bvz>=0?1:-1; G.bvz=_k*1.55; G.bvx=G.bvx*0.6; }
    }
    /* الشبكة */
    if(Math.abs(G.bz)<0.03 && G.by<NET+BR){
      G.bz=G.bz>0?0.04:-0.04;
      G.bvz=-G.bvz*0.35; G.bvx*=0.6;
    }
    /* ضربتك: الكرة جنب مضربك وجاية عليك */
    var dme=Math.sqrt((G.bx-G.px)*(G.bx-G.px)+(G.bz-G.pz)*(G.bz-G.pz));
    if(dme<PADR*1.55 && G.bz>0 && G.bvz>0 && G.by<0.55){
      var pvx=(G.tx!==undefined?(G.tx-G.px)/Math.max(dt,0.001):0)*0.22;
      G.bvz=-Math.abs(G.bvz)*1.30-0.45;
      G.bvx=pvx*0.7+(G.bx-G.px)*2.2;
      G.bvy=Math.max(G.bvy,0.85);
      G.bounced=0; G.rally++;
      if(G.rally>3) say('تبادل '+G.rally+'!');
    }
    /* ضربة الخصم */
    var dfoe=Math.sqrt((G.bx-G.fx)*(G.bx-G.fx)+(G.bz-G.fz)*(G.bz-G.fz));
    if(dfoe<PADR*1.55 && G.bz<0 && G.bvz<0 && G.by<0.55){
      var err=(Math.random()*0.5-0.25);
      G.bvz=Math.abs(G.bvz)*1.10+0.30;
      G.bvx=(G.bx-G.fx)*1.6+err;
      G.bvy=Math.max(G.bvy,0.80);
      G.bounced=0;
    }
    /* النقطة: الكرة عدّت نهايتك أو خرجت */
    if(G.bz>TL+0.30){ point(1); return; }
    if(G.bz<-(TL+0.30)){ point(0); return; }
    if(G.by<-0.6){ point(G.bz>0?1:0); return; }
    if(Math.abs(G.bx)>TW+0.9){ point(G.bz>0?1:0); return; }
    /* الكرة وقفت: إرسال تاني */
    if(G.by<=BR+0.02 && Math.abs(G.bvy)<0.28 && Math.sqrt(G.bvx*G.bvx+G.bvz*G.bvz)<0.8){
      G.serveT=(G.serveT||0)+dt;
      if(G.serveT>1.0){ G.serveT=0; serve(G.bz>0?0:1); }
    } else { G.serveT=0; }
  }

  B.me.position.set(G.px, 0.17, G.pz);
  B.foe.position.set(G.fx, 0.17, G.fz);
  B.ball.position.set(G.bx, G.by, G.bz);
  B.ball.rotation.x+=G.bvz*dt*8; B.ball.rotation.z-=G.bvx*dt*8;
  try{
    var _d=document.getElementById('pn-dbg');
    if(!_d){ _d=document.createElement('div'); _d.id='pn-dbg'; _d.style.cssText='position:absolute;left:-9999px'; document.body.appendChild(_d); }
    _d.textContent='b='+G.bx.toFixed(2)+','+G.by.toFixed(2)+','+G.bz.toFixed(2)+' v='+G.bvx.toFixed(2)+','+G.bvy.toFixed(2)+','+G.bvz.toFixed(2)+' p='+G.px.toFixed(2)+' s='+G.score[0]+'-'+G.score[1];
  }catch(_e){}
}

/* الكاميرا بتتحسب من نسبة الحاوية: الترابيزة كلها جوه الكادر دايماً.
   لاندسكيب: كاميرا منخفضة من طرف الطربيزة، الترابيزة تاخد ~85% من الارتفاع.
   بورتريه: بنرفع الكاميرا (زاوية أبعد لتحت) وبنبحث على (الارتفاع + المسافة) مع بعض
   لحد ما الترابيزة تاخد ~80% من ارتفاع الشاشة وهي كلها باينة، من غير قص. */
function fitCam(cam, aspect){
  cam.aspect=aspect;
  var tgt=new THREE.Vector3(0,0,-0.10);
  var hx=TW+0.16, hz=TL+0.16;
  var pts=[[-hx,-0.12,-hz],[hx,-0.12,-hz],[-hx,-0.12,hz],[hx,-0.12,hz],[-hx,0.34,-hz],[hx,0.34,hz],
           [-TW,0.02,TL-0.62],[TW,0.02,TL-0.62],[-TW,0.34,TL-0.62],[TW,0.34,TL-0.62]].map(function(p){
    return new THREE.Vector3(p[0],p[1],p[2]);
  });
  var TBL=[[-hx,-0.12,-hz],[hx,-0.12,-hz],[-hx,-0.12,hz],[hx,-0.12,hz]].map(function(p){
    return new THREE.Vector3(p[0],p[1],p[2]);
  });
  function place(dd, el){
    var dir=new THREE.Vector3(0,el,1).normalize();
    cam.position.copy(tgt).addScaledVector(dir, dd);
    cam.lookAt(tgt); cam.updateMatrixWorld(true); cam.updateProjectionMatrix();
  }
  function bbox(list){
    var x0=9,x1=-9,y0=9,y1=-9;
    for (var j=0;j<list.length;j++){
      var v=list[j].clone().project(cam);
      if (v.x<x0) x0=v.x; if (v.x>x1) x1=v.x;
      if (v.y<y0) y0=v.y; if (v.y>y1) y1=v.y;
    }
    return {w:(x1-x0)/2, h:(y1-y0)/2};
  }
  function heightAt(dd, el){ place(dd, el); return bbox(TBL).h; }
  function distFor(el, targetH){
    var lo=0.35, hi=9.0;
    for (var k=0;k<24;k++){
      var mid=(lo+hi)/2;
      if (heightAt(mid, el) < targetH) lo=mid; else hi=mid;
    }
    return (lo+hi)/2;
  }

  if (aspect < 1.02){
    /* بورتريه: زاوية ٤٨° ثابتة، والبحث على المسافة بس.
       مش بنعتمد على «نسبة العرض» — بنسقط الـ٨ زوايا ونبعّد لحد ما كلها تدخل
       في |x|<=0.95 و|y|<=0.95. بنبدأ من بعيد ونقرّب، فالاحتواء مضمون. */
    /* ٥٨° (الوسط اللي محمد طلبه) — والأرجل مش داخلة في المُلاءمة: هي اللي كانت بتاكل
       الارتفاع وتخلّي الترابيزة صغيرة. بنلاءم على سطح اللعب + المضارب بس. */
    var elP=1.01, dP=12.0, lastP=12.0;
    var topPts=pts.map(function(v){ return (v.y < -0.05) ? new THREE.Vector3(v.x,0,v.z) : v; });
    for (var kp=0;kp<80;kp++){
      place(dP, elP);
      var bp=bbox(topPts);
      if (bp.w<=0.95 && bp.h<=0.95){ lastP=dP; dP/=1.05; } else break;
    }
    place(lastP, elP);
  } else {
    var el0=0.45, dd0=2.0, ok=false;
    for (var i=0;i<56 && !ok;i++){
      place(dd0, el0);
      var e0=bbox(pts);
      ok = (e0.w<=1.00 && e0.h<=0.90);
      if (!ok) dd0*=1.05;
    }
    var lo=dd0*0.35, hi=dd0*2.2;
    for (var k=0;k<22;k++){
      var mid=(lo+hi)/2;
      place(mid, el0);
      var bb=bbox(TBL);
      if (Math.max(bb.w, bb.h) < 0.96) hi=mid; else lo=mid;
    }
    place((lo+hi)/2, el0);
  }
  cam.updateProjectionMatrix();
}

function onResize(){
  if(!B.ren||!B.cam) return;
  var host=el('.pn-root'); if(!host) return;
  var W=host.clientWidth||900, H=host.clientHeight||520;
  B.ren.setSize(W,H,false);
  B.cam.aspect=W/H; fitCam(B.cam, W/H); B.cam.updateProjectionMatrix();
}

function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.className='pn-root';
  wrap.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;background:#0A2A20 url(assets/tex/cafe-table.jpg) center/cover no-repeat;overflow:hidden';
  document.body.appendChild(wrap);
  build(wrap);
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  var hud=document.createElement('div'); hud.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none';
  hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var _oldM=document.getElementById('pn-msg'); if(_oldM) _oldM.remove();
  var _msg=document.createElement('div'); _msg.id='pn-msg'; _msg.textContent='حرّك مضربك بإيدك';
  _msg.style.cssText='position:fixed;left:50%;top:158px;transform:translateX(-50%);z-index:10000;pointer-events:none;'+
    'font:900 16px Tajawal,sans-serif;color:#FFE6C0;background:rgba(8,20,16,.92);border:1px solid rgba(255,206,140,.45);'+
    'border-radius:13px;padding:7px 20px;box-shadow:0 8px 22px rgba(0,0,0,.55);white-space:nowrap;direction:rtl';
  document.body.appendChild(_msg);

  newGame(); paintHud();
  setTimeout(function(){ try{ onResize(); }catch(e){} }, 90);
  window.addEventListener('resize', onResize);
  serve(0);

  var ray=new THREE.Raycaster(), plane=new THREE.Plane(new THREE.Vector3(0,1,0), 0), pt=new THREE.Vector3(), ndc=new THREE.Vector2();
  function toTable(cx,cy){
    var r=wrap.getBoundingClientRect();
    ndc.x=((cx-r.left)/r.width)*2-1;
    ndc.y=-((cy-r.top)/r.height)*2+1;
    ray.setFromCamera(ndc, B.cam);
    if(ray.ray.intersectPlane(plane, pt)){ G.tx=pt.x; }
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
    var _m2=document.getElementById('pn-msg'); if(_m2) _m2.remove();
    var _d2=document.getElementById('pn-dbg'); if(_d2) _d2.remove();
    try{ if(wrap.parentElement) wrap.parentElement.removeChild(wrap); }catch(_e){}
    try{ B.ren.dispose(); }catch(e){}
  }};
}

var CSS=''+
'.pn-root{position:absolute;top:0;left:0;width:100%;height:100%;z-index:9999;background:#0A2A20 url(assets/tex/cafe-table.jpg) center/cover no-repeat;font-family:Tajawal,Cairo,system-ui,sans-serif;direction:rtl;touch-action:none}'+
'.pn-top{position:fixed;top:16px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:7px;z-index:3;pointer-events:none}'+
'.pn-title{font:900 20px Tajawal,sans-serif;color:#FFE0AE;text-shadow:0 2px 10px rgba(0,0,0,.85)}'+
'.pn-row{display:flex;gap:9px}'+
'.pn-box{display:flex;flex-direction:column;align-items:center;padding:5px 15px;border-radius:13px;'+
  'background:rgba(8,16,30,.82);border:1px solid rgba(255,206,140,.3);box-shadow:0 8px 20px rgba(0,0,0,.45)}'+
'.pn-box span{font:800 11px Tajawal,sans-serif;color:rgba(255,214,168,.9)}'+
'.pn-box b{font:900 16px Tajawal,sans-serif;color:#FFF3E2;direction:ltr}'+
'.pn-end{position:absolute;inset:0;z-index:6;display:flex;align-items:center;justify-content:center;background:rgba(4,8,14,.72)}'+
'.pn-end .card{background:linear-gradient(180deg,#123047,#0A1725);border:1px solid rgba(255,206,140,.45);border-radius:20px;'+
  'padding:26px 44px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.6)}'+
'.pn-end h2{font:900 30px Tajawal,sans-serif;color:#FFE0AE;margin:0 0 8px}'+
'.pn-end p{font:900 22px Tajawal,sans-serif;color:#FFF3E2;margin:0 0 16px;direction:ltr}'+
'.pn-end button{border:0;border-radius:15px;padding:12px 26px;font:900 16px Tajawal,sans-serif;cursor:pointer;'+
  'background:linear-gradient(180deg,#FFE0A8,#D9A94C);color:#2A1708;box-shadow:0 6px 0 #8A5F1C}'+
'.pn-end button:active{transform:translateY(2px)}';

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'pong3d', name:'تنس طاولة',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><ellipse cx="10" cy="13" rx="5" ry="6"/><path d="M13.5 8.5 19 3"/><circle cx="18" cy="17" r="2.2"/></svg>',
      tagline:'طربيزة تنس · مضرب بإيدك · أول 7 نقاط',
      mount:mount
    });
  }
}catch(e){}
})();
