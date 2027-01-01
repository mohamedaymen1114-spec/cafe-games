/* طرنيب: طرنيب ٤ لاعبين (إنت وشريكك ضد اتنين)، ٣٢ كارت، حكم/صن،
   طربيزة خشب وجوخ مجسمة وكروت ليها خامات، والخصوم بيلعبوا بذكاء بسيط. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null, raf:0, clock:null };
var MAT={};
var SUITS=[
  {k:'S', ar:'♠', name:'سباتي', color:'#1A1A1E'},
  {k:'H', ar:'♥', name:'كبة',   color:'#C8102E'},
  {k:'D', ar:'♦', name:'ديناري',color:'#C8102E'},
  {k:'C', ar:'♣', name:'بستوني', color:'#1A1A1E'}
];
var RANKS=[{k:'2',v:1},{k:'3',v:2},{k:'4',v:3},{k:'5',v:4},{k:'6',v:5},{k:'7',v:6},{k:'8',v:7},{k:'9',v:8},{k:'J',v:9},{k:'Q',v:10},{k:'K',v:11},{k:'10',v:12},{k:'A',v:13}];
var ORDER_NORMAL='789JQK10A';
var PTS={'A':11,'10':10,'K':4,'Q':3,'J':2,'9':0,'8':0,'7':0};

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping;
  t.repeat.set(rx||1,ry||1); t.anisotropy=4; return t;
}
function woodCanvas(){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,N,N*0.7);
  grd.addColorStop(0,'#4A2C17'); grd.addColorStop(.5,'#603A20'); grd.addColorStop(1,'#38200F');
  g.fillStyle=grd; g.fillRect(0,0,N,N);
  for(var i=0;i<380;i++){
    g.strokeStyle='rgba('+(Math.random()>.5?'255,222,170':'60,32,14')+','+(0.03+Math.random()*0.12)+')';
    g.lineWidth=0.7+Math.random()*3; g.beginPath();
    var y=Math.random()*N; g.moveTo(0,y);
    for(var x=0;x<=N;x+=26) g.lineTo(x,y+Math.sin(x*0.013+y*0.01)*(6+Math.random()*5));
    g.stroke();
  }
  return c;
}
function feltCanvas(){
  var N=512,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#0B3A2A'; g.fillRect(0,0,N,N);
  for(var i=0;i<12000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.05)';
    g.fillRect(Math.random()*N,Math.random()*N,1.5,1.5);
  }
  return c;
}
function cardFace(suit,rank,compact){
  if(window.Cards3D && Cards3D.faceCanvas) return Cards3D.faceCanvas(suit,rank,{compact:compact});
  var W=256,H=384,S=(compact?2:4),c=cv(W*S,H*S),g=c.getContext('2d'); g.scale(S,S);
  g.fillStyle='#FFFFFF'; g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(120,104,70,0.5)'; g.lineWidth=4; g.strokeRect(6,6,W-12,H-12);
  if(compact){
    var _cc=suit.color; g.fillStyle=_cc;
    g.textAlign='left';
    g.font='900 92px Tajawal,sans-serif'; g.fillText(rank, 34, 100);
    g.font='900 78px Tajawal,sans-serif'; g.fillText(suit.ar, 34, 184);

    return c;
  }
  var col=suit.color;
  g.fillStyle=col; g.font='900 86px Tajawal,sans-serif'; g.textAlign='center';
  g.fillText(rank, W/2, 108);
  g.font='900 150px Tajawal,sans-serif';
  g.fillText(suit.ar, W/2, H/2+62);
  g.textAlign='center'; g.font='900 44px Tajawal,sans-serif';
  g.font='900 56px Tajawal,sans-serif';
  g.save(); g.translate(W-44,96); g.rotate(Math.PI); g.fillText(suit.ar,0,0); g.restore();
  return c;
}
function cardBack(){
  var W=256,H=384,c=cv(W,H),g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,W,H);
  grd.addColorStop(0,'#0B2A4A'); grd.addColorStop(.5,'#123A63'); grd.addColorStop(1,'#081E36');
  g.fillStyle=grd; g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(217,179,106,0.85)'; g.lineWidth=8; g.strokeRect(10,10,W-20,H-20);
  g.strokeStyle='rgba(217,179,106,0.30)'; g.lineWidth=2;
  for(var i=-H;i<W;i+=22){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+H,H); g.stroke();
    g.beginPath(); g.moveTo(i,H); g.lineTo(i+H,0); g.stroke(); }
  g.fillStyle='rgba(217,179,106,0.9)';
  g.beginPath(); g.arc(W/2,H/2,30,0,Math.PI*2); g.fill();
  g.fillStyle='#0B2A4A'; g.font='900 34px Tajawal,sans-serif'; g.textAlign='center';
  g.fillText('♠',W/2,H/2+12);
  return c;
}
function makeEnv(ren){
  try{
    var s=new THREE.Scene();
    var g=new THREE.SphereGeometry(50,16,12), m=new THREE.MeshBasicMaterial({side:THREE.BackSide});
    var c=cv(64,64), ctx=c.getContext('2d');
    var gr=ctx.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'#fff0d0'); gr.addColorStop(.45,'#7d6a4f'); gr.addColorStop(1,'#12100c');
    ctx.fillStyle=gr; ctx.fillRect(0,0,64,64);
    m.map=new THREE.CanvasTexture(c); s.add(new THREE.Mesh(g,m));
    var pm=new THREE.PMREMGenerator(ren); pm.compileEquirectangularShader();
    var rt=pm.fromScene(s,0.04); pm.dispose(); return rt.texture;
  }catch(e){ return null; }
}
function buildMats(){
  MAT.wood=new THREE.MeshPhysicalMaterial({ map:tex(woodCanvas(),2,2), color:0xC69A6E, roughness:0.42, clearcoat:0.4, clearcoatRoughness:0.32, envMapIntensity:0.8 });
  MAT.felt=(window.Cards3D?Cards3D.feltMat(THREE):null)||new THREE.MeshPhysicalMaterial({map:tex(feltCanvas(),3,3),color:0x0B3D2C,roughness:0.96});
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.22, metalness:0.95, envMapIntensity:1.2 });
  MAT.cardFace={}; MAT.cardBack=null;
}
function faceMat(card,compact){
  var key=card.r+card.s+(compact?'h':'');
  if(!MAT.cardFace[key]){
    /* وش الكارت مش بيتأثر بالضوء خالص: بيطلع زي ما هو مرسوم بالظبط */
    var _ft=tex(cardFace({ar:suitOf(card.s).ar,color:suitOf(card.s).color},card.r,compact),1,1);
    try{ if(THREE.SRGBColorSpace!==undefined) _ft.colorSpace=THREE.SRGBColorSpace; }catch(e){}
    MAT.cardFace[key]=new THREE.MeshBasicMaterial({ map:_ft, transparent:false, opacity:1, toneMapped:false });
  }
  return MAT.cardFace[key];
}
function backMat(){
  if(!MAT.cardBack) MAT.cardBack=(window.Cards3D?Cards3D.backMat(THREE):null)||new THREE.MeshPhysicalMaterial({ map:tex(cardBack(),1,1), roughness:0.5, clearcoat:0.4, clearcoatRoughness:0.3, envMapIntensity:0.6 });
  return MAT.cardBack;
}
function suitOf(k){ for(var i=0;i<SUITS.length;i++) if(SUITS[i].k===k) return SUITS[i]; return SUITS[0]; }

/* ---------- المشهد ---------- */
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x1B120C);
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(38,W/H,0.1,120);
  fitCam(cam,W,H);

  var floor=new THREE.Mesh(new THREE.CircleGeometry(30,64), new THREE.MeshStandardMaterial({ color:0x241811, roughness:0.9 }));
  floor.rotation.x=-Math.PI/2; floor.position.y=-0.75; floor.receiveShadow=true; scene.add(floor);

  var table=new THREE.Mesh(new THREE.CylinderGeometry(6.2,6.4,0.42,64), MAT.wood);
  table.position.y=-0.42; table.castShadow=true; table.receiveShadow=true; scene.add(table);
  var cloth=new THREE.Mesh(new THREE.CylinderGeometry(5.85,5.85,0.06,64), MAT.felt);
  cloth.position.y=-0.19; cloth.receiveShadow=true; scene.add(cloth);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(5.95,0.07,12,80), MAT.gold);
  rim.rotation.x=Math.PI/2; rim.position.y=-0.16; scene.add(rim);

  scene.add(new THREE.HemisphereLight(0xFFE9C8,0x241610,0.72));
  scene.add(new THREE.AmbientLight(0xFFEBD2,0.18));
  var key=new THREE.SpotLight(0xFFF0D6,210,34,Math.PI/4.4,0.5,1.3);
  key.position.set(-3,9.5,6); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0005; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=30;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFD9AE,0.35); fill.position.set(7,5,-4); scene.add(fill);

  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true; B.clock=new THREE.Clock();
  B.cards=new THREE.Group(); scene.add(B.cards);
  loop();
  window.addEventListener('resize', onResize);
  return { destroy:function(){ cancelAnimationFrame(B.raf); window.removeEventListener('resize',onResize); try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function fitCam(cam,W,H){
  var a=W/H; cam.fov=40;
  cam.position.set(0,7.0,8.8); cam.lookAt(0,-0.2,0.2);
  if(a>1.35){ cam.position.set(0,6.6,8.2); cam.lookAt(0,-0.15,0.25); cam.fov=39; }
  /* بورتريه: الكاميرا تبعد بنسبة تحفظ إيد الكروت والخصوم جوه الشاشة (كانت بتتقص من الناحيتين) */
  if(a<0.75){ var _k=1.62; cam.position.set(0,7.0*_k,8.8*_k); cam.lookAt(0,-0.2,0.2); }
  cam.aspect=a; cam.updateProjectionMatrix();
}
function onResize(){
  if(!B.ren||!B.host) return;
  B.ren.setSize(B.host.clientWidth||900,B.host.clientHeight||480,false);
  fitCam(B.cam,B.host.clientWidth||900,B.host.clientHeight||480);
}
function loop(){
  B.raf=requestAnimationFrame(loop);
  if(B.ren&&B.scene&&B.cam) B.ren.render(B.scene,B.cam);
}

/* ---------- الكروت على الطربيزة ---------- */
var CARD_GEO=null;
function cardMesh(card,faceUp,compact){
  if(window.Cards3D) return Cards3D.cardMesh(THREE, faceUp?faceMat(card,compact):Cards3D.backMat(THREE), Cards3D.backMat(THREE), 0.86, 1.24, 0.045, faceUp?null:0x0C3A2A);
  if(!CARD_GEO) CARD_GEO=new THREE.BoxGeometry(0.86,0.03,1.24);
  var top = faceUp ? faceMat(card,compact) : backMat();
  var mats=[backMat(),backMat(),top,backMat(),backMat(),backMat()];
  var m=new THREE.Mesh(CARD_GEO, mats);
  m.castShadow=true; m.receiveShadow=true;
  return m;
}
function clearTable(){
  if(!B.cards) return;
  while(B.cards.children.length) B.cards.remove(B.cards.children[0]);
}

/* ================= اللعب ================= */
var G=null, HUD=null;
var SEATS=['إنت','الشريك','الخصم','الخصم'];
function newGame(){
  var deck=[];
  SUITS.forEach(function(s){ RANKS.forEach(function(r){ deck.push({s:s.k,r:r.k,v:r.v}); }); });
  for(var i=deck.length-1;i>0;i--){ var j=(Math.random()*(i+1))|0; var t=deck[i]; deck[i]=deck[j]; deck[j]=t; }
  G={ deck:deck, hands:[[],[],[],[]], trump:null, sun:false, turn:0, leader:0, trick:[], tricksWon:0,
      pts:[0,0], tricks:[0,0,0,0], bid:[null,null,null,null], maker:-1, contractValue:0, phase:'bid', msg:'زايد', busy:false, played:0 };
  for(var k=0;k<13;k++) for(var p=0;p<4;p++) G.hands[p].push(deck[k*4+p]);
  G.hands.forEach(function(h){ sortHand(h,null); });
}
function sortHand(h,trump){
  h.sort(function(a,b){
    var at=trump&&a.s===trump?1:0, bt=trump&&b.s===trump?1:0;
    if(at!==bt) return at-bt;
    if(a.s!==b.s) return SUITS.map(function(x){return x.k;}).indexOf(a.s)-SUITS.map(function(x){return x.k;}).indexOf(b.s);
    return a.v-b.v;
  });
}
function rankOrder(card,trump,sun){
  if(sun) return ORDER_NORMAL.indexOf(card.r)+1;
  if(card.s===trump) return 20+card.v;
  return card.v;
}
function beats(card, best, trump, sun, leadSuit){
  if(!best) return true;
  var ct=trump && card.s===trump, bt=trump && best.s===trump;
  if(ct&&!bt) return true;
  if(!ct&&bt) return false;
  if(card.s!==best.s) return card.s===leadSuit && best.s!==leadSuit;
  return rankOrder(card,trump,sun)>rankOrder(best,trump,sun);
}
function pointsOf(cards){
  var p=0; cards.forEach(function(c){ p+=(PTS[c.r]||0); }); return p;
}

function renderTable(){
  if(!B.cards) return;
  clearTable();
  var trump=G.trump, sun=G.sun;
  /* بورتريه: الإيد والخصوم بيتوزعوا على عرض أضيق عشان ما يتقصوصش من حدود الشاشة
     (سحب الكاميرا لوحده مش كفاية لأن انتشار الكروت في العالم أوسع من الشاشة) */
  var _sx = (window.innerWidth < window.innerHeight) ? 0.60 : 1;
  /* كروت اللاعب (تحت) */
  B.hand=[];
  G.hands[0].forEach(function(c,i){
    var m=cardMesh(c,true,true);
    var n=G.hands[0].length;
    /* إيد طويلة تتقسم صفّين (٧ فوق ٦): كارت واحد في صف من ١٣ بيبقى ٢٤px على
       شاشة ٣٦٠ وده مش مقروء، صفّين بيدّي كل كارت الضعف */
    var _n=G.hands[0].length, _rows=(_n>7)?2:1, _per=Math.ceil(_n/_rows);
    var _r=Math.floor(i/_per), _cnt=(_r===0)?_per:(_n-_per), _k=i%_per;
    var _t=(_cnt>1)?(_k-(_cnt-1)/2)/((_cnt-1)/2):0;
    m.position.set(_t*2.72*_sx, 0.02, (_rows===2?2.18:2.70) + _r*0.74 + i*0.022);
    m.rotation.set(Math.PI/2, 0, 0);
    m.userData.card=c; m.userData.idx=i;
    m.traverse(function(o){ o.userData.card=c; o.userData.idx=i; });
    B.hand.push(m);
    B.cards.add(m);
  });
  /* خصوم: ضهر كروت */
  [[1,-3.9,0.5,0.0],[2,0,-4.1,Math.PI],[3,3.9,0.5,0.0]].forEach(function(s){
    var n=G.hands[s[0]].length;
    for(var i=0;i<n;i++){
      var m=cardMesh(G.hands[s[0]][i],false);
      var off=(i-(n-1)/2)*0.40;
      if(s[0]===1) m.position.set(-4.05*_sx+off*0.2, 0.02, -0.35+off);
      else if(s[0]===2){ m.position.set(off*1.05*_sx, 0.30, -2.95+off*0.08); m.rotation.set(-Math.PI/2+0.55,0,0); }
      else m.position.set(4.05*_sx+off*0.2, 0.02, -0.35+off);
      if(s[0]!==2) m.rotation.x=-Math.PI/2;
      B.cards.add(m);
    }
  });
  /* الكوت اللي على الطربيزة */
  /* أربع كروت الكوت في نص الطربيزة، كلها ناحية اللاعب */
  var spots=[[-1.28,0.66],[1.28,0.66],[-1.28,-0.66],[1.28,-0.66]];
  G.trick.forEach(function(t,i){
    var m=cardMesh(t.card,true);
    var sp=spots[i]||[0,0];
    m.position.set(sp[0], 0.05+i*0.014, sp[1]);
    m.scale.set(1.5,1.5,1.5);
    m.rotation.set(Math.PI/2, 0, (i%2?1:-1)*0.10);
    B.cards.add(m);
  });
}
function say(t){ G.msg=t; var m=HUD?HUD.querySelector('#tn3-msg'):null; if(m) m.textContent=t; }
function paintHud(){
  if(!HUD) return;
  var me=HUD.querySelector('#tn3-pts-us'), them=HUD.querySelector('#tn3-pts-them'), tr=HUD.querySelector('#tn3-trump');
  if(me) me.textContent=String(G.pts[0]);
  if(them) them.textContent=String(G.pts[1]);
  if(tr){ var hb=G.contractValue?String(G.contractValue):'—'; tr.textContent = hb + (G.trump?(' · '+suitOf(G.trump).ar):''); }
  var t=HUD.querySelector('#tn3-turn');
  if(t) t.textContent = G.phase==='bid'?'المزاد':(G.turn===0?'دورك':'دور الخصم');
}
function hudHtml(){
  return '<div class="tn3-top"><div class="tn3-title">طرنيب</div>'+
    '<div class="tn3-row">'+
      '<div class="tn3-box"><span>إحنا</span><b id="tn3-pts-us">0</b></div>'+
      '<div class="tn3-box"><span>هم</span><b id="tn3-pts-them">0</b></div>'+
      '<div class="tn3-box"><span>المزايدة</span><b id="tn3-trump">—</b></div>'+
      '<div class="tn3-box"><span>الدور</span><b id="tn3-turn">المزاد</b></div>'+
    '</div></div>'+
    '<div class="tn3-msg cg-msg" id="tn3-msg">اختار العقد</div>'+
    '<div class="tn3-bid" id="tn3-bid"></div>'+
    '<div class="tn3-seat tn3-me">إنت</div>'+
    '<div class="tn3-seat tn3-partner">شريكك</div>'+
    '<div class="tn3-seat tn3-left">خصم</div>'+
    '<div class="tn3-seat tn3-right">خصم</div>';
}
var CSS=''+
'.tn3-root{position:absolute;inset:0;font-family:Tajawal,Cairo,system-ui,sans-serif;direction:rtl;background:url(assets/tex/cafe-table.jpg) center/cover no-repeat #2A1A10 !important}'+
'.tn3-top{position:absolute;top:8px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:7px;z-index:3;pointer-events:none}'+
'.tn3-title{font:900 20px Tajawal,sans-serif;color:#FFE0AE;text-shadow:0 2px 10px rgba(0,0,0,.85)}'+
'.tn3-row{display:flex;gap:9px}'+
'.tn3-box{display:flex;flex-direction:column;align-items:center;padding:5px 15px;border-radius:13px;'+
  'background:rgba(12,26,20,.8);border:1px solid rgba(255,206,140,.3);box-shadow:0 8px 20px rgba(0,0,0,.45)}'+
'.tn3-box span{font:800 11px Tajawal,sans-serif;color:rgba(255,214,168,.9)}'+
'.tn3-box b{font:900 16px Tajawal,sans-serif;color:#FFF3E2;direction:ltr}'+
'.tn3-msg{position:fixed!important;top:auto!important;bottom:190px!important;left:50%!important;right:auto!important;transform:translateX(-50%)!important;margin:0!important;z-index:9!important;max-width:86vw;box-sizing:border-box;white-space:normal;line-height:1.4;text-align:center;font:900 15px Tajawal,sans-serif;color:#FFE6C0;'+
  'background:rgba(8,26,20,.88);border:1px solid rgba(255,206,140,.35);border-radius:13px;padding:6px 18px;'+
  'box-shadow:0 8px 22px rgba(0,0,0,.5);z-index:4;pointer-events:none;max-width:min(88%,720px)}'+
'.tn3-bid{position:absolute;left:0;right:0;bottom:36px;display:flex;flex-wrap:wrap;gap:9px;row-gap:8px;justify-content:center;padding:0 12px;box-sizing:border-box;z-index:3}'+
'.tn3-bid button{border:0;border-radius:15px;padding:10px 14px;font:900 14px Tajawal,sans-serif;cursor:pointer;max-width:48%;white-space:nowrap;'+
  'background:linear-gradient(180deg,#FFE0A8,#D9A94C);color:#2A1708;box-shadow:0 6px 0 #8A5F1C,0 12px 24px rgba(0,0,0,.45)}'+
'.tn3-bid button.alt{background:linear-gradient(180deg,#CFE6D6,#7FB495);color:#0E2A1E;box-shadow:0 6px 0 #35604A}'+
'.tn3-bid button:active{transform:translateY(2px)}'+
'.tn3-seat{position:absolute;z-index:3;font:900 13px Tajawal,sans-serif;color:#FFE9C4;'+
  'background:rgba(10,26,20,.75);border:1px solid rgba(255,206,140,.3);border-radius:11px;padding:3px 12px;pointer-events:none;'+
  'text-shadow:0 1px 6px rgba(0,0,0,.8)}'+
'.tn3-me{left:50%;transform:translateX(-50%);bottom:150px;background:rgba(217,169,76,.92);color:#2A1708}'+
'.tn3-partner{left:50%;transform:translateX(-50%);top:112px}'+
'.tn3-left{left:10%;top:15%}'+
'.tn3-right{right:10%;top:15%}';

var BID_VALUES=[7,8,9,10,11,12,13];
function handStrength(hand){
  var s=0; hand.forEach(function(c){
    if(c.r==='A') s+=4; else if(c.r==='K') s+=3; else if(c.r==='Q') s+=2; else if(c.r==='J') s+=1;
  });
  var cnt={}; hand.forEach(function(c){ cnt[c.s]=(cnt[c.s]||0)+1; });
  var best=0; for(var k in cnt){ if(cnt[k]>best) best=cnt[k]; }
  return s + best*0.7;
}
function bidButtons(){
  var box=HUD.querySelector('#tn3-bid');
  if(!box) return;
  box.innerHTML='';
  BID_VALUES.forEach(function(v,i){
    var b=document.createElement('button');
    if(i%2) b.className='alt';
    b.textContent=String(v);
    b.addEventListener('click', function(){ playerBid(v); });
    box.appendChild(b);
  });
  var pass=document.createElement('button');
  pass.className='alt'; pass.textContent='بص';
  pass.addEventListener('click', function(){ playerBid(0); });
  box.appendChild(pass);
}
function playerBid(v){
  if(G.phase!=='bid') return;
  G.bid[0]=v;
  say(v?'إنت زايدت '+v:'إنت بصيت');
  paintHud();
  setTimeout(aiBids, 450);
}
function aiBids(){
  var best=0;
  G.bid.forEach(function(x){ if(x&&x>best) best=x; });
  for(var s=1;s<4;s++){
    if(G.bid[s]===null){
      var want=Math.round(handStrength(G.hands[s]));
      want=Math.max(0,Math.min(13,want));
      G.bid[s] = want>best ? want : 0;
      if(G.bid[s]>best) best=G.bid[s];
    }
  }
  finishBidding();
}
function finishBidding(){
  var best=0, bestSeat=-1;
  G.bid.forEach(function(v,s){ if(v>best){ best=v; bestSeat=s; } });
  var box=HUD.querySelector('#tn3-bid'); if(box) box.innerHTML='';
  if(bestSeat<0){ say('كلكم بصيتوا — جولة جديدة'); paintHud(); setTimeout(start,900); return; }
  G.maker=bestSeat; G.contractValue=best;
  if(bestSeat===0){ say('إنت الحاكم بـ'+best+' — اختار الطرنيب'); paintHud(); trumpButtons(); }
  else { aiChooseTrump(bestSeat); }
}
function trumpButtons(){
  var box=HUD.querySelector('#tn3-bid');
  if(!box) return;
  box.innerHTML='';
  SUITS.forEach(function(s,i){
    var b=document.createElement('button');
    if(i%2) b.className='alt';
    b.textContent=s.ar+' '+s.name;
    b.addEventListener('click', function(){ chooseTrump(s.k); });
    box.appendChild(b);
  });
}
function aiChooseTrump(seat){
  var cnt={}; G.hands[seat].forEach(function(c){ cnt[c.s]=(cnt[c.s]||0)+1; });
  var best='S', n=0;
  for(var k in cnt){ if(cnt[k]>n){ n=cnt[k]; best=k; } }
  chooseTrump(best);
}
function chooseTrump(suit){
  if(G.phase!=='bid') return;
  G.trump=suit; G.sun=false; G.phase='play'; G.turn=0; G.leader=0;
  G.hands.forEach(function(h){ sortHand(h,suit); });
  var box=HUD.querySelector('#tn3-bid'); if(box) box.innerHTML='';
  say('الحاكم '+(G.maker===0?'إنت':(G.maker===1?'شريكك':(G.maker===2?'الخصم الشمال':'الخصم اليمين')))+' بـ'+G.contractValue+' · الطرنيب '+suitOf(suit).ar+' '+suitOf(suit).name);
  paintHud(); renderTable();
}
function playerPlay(idx){
  if(G.phase!=='play'||G.turn!==0||G.busy) return;
  var card=G.hands[0][idx];
  if(!card) return;
  playCard(0,idx);
}
function playCard(seat,idx){
  var card=G.hands[seat].splice(idx,1)[0];
  G.trick.push({seat:seat,card:card});
  renderTable();
  if(G.trick.length===4){ setTimeout(closeTrick,620); G.busy=true; return; }
  G.turn=(G.turn+1)%4;
  paintHud();
  setTimeout(aiTurn,520);
}
function aiTurn(){
  if(G.phase!=='play'||G.busy) return;
  if(G.turn===0){ paintHud(); return; }
  var seat=G.turn, hand=G.hands[seat];
  if(!hand.length){ return; }
  var lead=G.trick.length?G.trick[0].card.s:null;
  var pick=0;
  /* يلعب ورقة من نفس النوع لو عنده، ويفوز بأعلى واحدة ممكنة */
  if(lead){
    var same=hand.map(function(c,i){ return c.s===lead?i:-1; }).filter(function(i){ return i>=0; });
    if(same.length){
      var best=null,bestI=same[0];
      same.forEach(function(i){
        var c=hand[i];
        if(!best || rankOrder(c,G.trump,G.sun)>rankOrder(best,G.trump,G.sun)){ best=c; bestI=i; }
      });
      pick=bestI;
    } else {
      var trumps=hand.map(function(c,i){ return (G.trump&&c.s===G.trump)?i:-1; }).filter(function(i){ return i>=0; });
      pick = trumps.length?trumps[0]:0;
    }
  } else {
    /* البداية: أعلى ورقة مش حكم */
    var bi=0, bv=-1;
    hand.forEach(function(c,i){ var v=rankOrder(c,G.trump,G.sun); if(v>bv){ bv=v; bi=i; } });
    pick=bi;
  }
  playCard(seat,pick);
}
function closeTrick(){
  var trump=G.trump, sun=G.sun, lead=G.trick[0].card.s, best=null, bestSeat=0;
  G.trick.forEach(function(t){
    if(beats(t.card,best?best.card:null,trump,sun,lead)){ best=t; bestSeat=t.seat; }
  });
  G.tricks[bestSeat]=(G.tricks[bestSeat]||0)+1;
  /* الطرنيب الحقيقي: كل كوت بيتحسب بنقط الكروت اللي جواه (آس ١١، ١٠ = ١٠، كينج ٤،
     بنت ٣، ولد ٢) مش كوت = نقطة. مجموع الورقة ١٢٠ نقطة (٣٠ لكل لون). */
  var trickPts=0; G.trick.forEach(function(t){ trickPts+=(PTS[t.card.r]||0); });
  G.pts[bestSeat<2?0:1]+=trickPts;
  /* الكوت بيفضل ظاهر على الطربيزة شوية عشان اللاعب يشوفه */
  say('الكوت: '+(bestSeat===0?'إنت':(bestSeat===1?'شريكك':(bestSeat===2?'الخصم الشمال':'الخصم اليمين')))+' · '+G.pts[0]+' مقابل '+G.pts[1]);
  renderTable(); paintHud();
  var keep=G.trick.slice();
  setTimeout(function(){
    if(!G || G.trick!==keep) return;
    G.trick=[];
    renderTable();
    if(G.played>=13){ endGame(); return; }
    if(bestSeat===0){ say('دورك — العب'); paintHud(); }
    else { say('دور الخصم'); paintHud(); setTimeout(aiTurn,420); }
  }, 1500);
  G.trick=keep;
  G.busy=false; G.played++;
  G.turn=bestSeat; G.leader=bestSeat;
  paintHud();
}
function endGame(){
  G.phase='over';
  var makerTeam=(G.maker<2)?0:1;
  /* المزايدة بالكوتات: الحاكم لازم ياخد ٧..١٣ كوت. النقط بتتحسب لوحدها للعرض. */
  var makerTricks=(G.tricks[makerTeam?2:0]||0)+(G.tricks[makerTeam?3:1]||0);
  var made=makerTricks>=G.contractValue;
  var us=makerTeam===0?made:!made;
  say((us?'كسبنا':'خسرنا')+' · الحاكم '+G.contractValue+' وخد '+makerTricks+' كوت · النقط '+G.pts[0]+' مقابل '+G.pts[1]);
  var box=HUD.querySelector('#tn3-bid');
  if(box){
    box.innerHTML='';
    var b=document.createElement('button');
    b.textContent='من جديد';
    b.addEventListener('click', start);
    box.appendChild(b);
  }
}
function start(){
  newGame(); renderTable(); paintHud(); bidButtons();
  say('زايد من 7 لـ13 أو بص');
}
function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div'); wrap.className='tn3-root';
  wrap.style.cssText='position:absolute;inset:0;background:#1B120C';
  host.appendChild(wrap);
  var api=build(wrap);
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  var hud=document.createElement('div'); hud.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none';
  hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var bid=HUD.querySelector('#tn3-bid'); if(bid) bid.style.pointerEvents='auto';
  /* دوس على كارت في إيدك */
  var ray=new THREE.Raycaster(), mouse=new THREE.Vector2();
  function pick(e){
    if(!B.ready||!B.cards) return;
    var r=B.ren.domElement.getBoundingClientRect();
    mouse.x=((e.clientX-r.left)/r.width)*2-1;
    mouse.y=-((e.clientY-r.top)/r.height)*2+1;
    ray.setFromCamera(mouse,B.cam);
    var idx=-1;
    if(window.Cards3D && B.hand && B.hand.length){
      idx=Cards3D.pickHand(THREE, B.cam, B.ren.domElement, B.hand, e.clientX-r.left, e.clientY-r.top, 105);
    } else {
      var hits=ray.intersectObjects(B.cards.children,true);
      for(var i=0;i<hits.length;i++){
        var node=hits[i].object;
        while(node && node.parent && node.parent!==B.cards) node=node.parent;
        var c=node&&node.userData?node.userData.card:null;
        if(c && node.position.z>2.2){ idx=node.userData.idx; break; }
      }
    }
    if(idx>=0){ playerPlay(idx); return; }
  }
  wrap.addEventListener('pointerdown', function(e){ if(e.target.tagName==='BUTTON') return; pick(e); });
  start();
  return { destroy:function(){ api.destroy(); } };
}

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'tarneeb3d', name:'طرنيب',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="3" y="6" width="10" height="14" rx="2"/><rect x="11" y="4" width="10" height="14" rx="2"/><path d="M16 8l1.6 2.4L16 13l-1.6-2.6z"/></svg>',
      tagline:'4 لاعبين في فريقين · مزايدة من 7 لـ13 · 52 كارت',
      mount: mount
    });
  }
}catch(e){}
})();
