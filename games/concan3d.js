/* كونكان: رامي مصري بـ٢ طقم كروت + جوكرين، ٤ لاعبين (إنت وشريكك)،
   سحب من السوري أو من الرمي، فتح بـ٥١ نقطة على الأقل، وبعدها تنزيل وتصفيف.
   اللعبة بتخلص لما حد يفضّي إيده بعد ما يفتح. */
(function(){
'use strict';
var B={ ready:false, scene:null, cam:null, ren:null, host:null, raf:0 };
var MAT={};
var SUITS=[
  {k:'S', ar:'♠', color:'#1A1A1E'},
  {k:'H', ar:'♥', color:'#C8102E'},
  {k:'D', ar:'♦', color:'#C8102E'},
  {k:'C', ar:'♣', color:'#1A1A1E'}
];
var RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
function suitOf(k){ for(var i=0;i<SUITS.length;i++) if(SUITS[i].k===k) return SUITS[i]; return SUITS[0]; }
function isJoker(c){ return c.s==='JOKER'; }
function cardPts(c){ if(isJoker(c)) return 0; if(c.r==='A') return 11; if(c.r==='K'||c.r==='Q'||c.r==='J'||c.r==='10') return 10; return parseInt(c.r,10)||0; }
function rankIdx(r){ return RANKS.indexOf(r); }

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
  g.fillStyle='#0B4A44'; g.fillRect(0,0,N,N);
  for(var i=0;i<12000;i++){
    g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.05)';
    g.fillRect(Math.random()*N,Math.random()*N,1.5,1.5);
  }
  return c;
}
function faceCanvas(card,compact){
  if(!isJoker(card) && window.Cards3D && Cards3D.faceCanvas) return Cards3D.faceCanvas(suitOf(card.s), card.r, {compact:compact});
  var W=256,H=384,S=(compact?2:4),c=cv(W*S,H*S),g=c.getContext('2d'); g.scale(S,S);
  g.fillStyle='#FFFFFF'; g.fillRect(0,0,W,H);
  var grd=g.createLinearGradient(0,0,W,H);
  grd.addColorStop(0,'rgba(255,255,255,0.9)'); grd.addColorStop(1,'rgba(226,218,198,0.9)');
  g.fillStyle=grd; g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(120,104,70,0.45)'; g.lineWidth=4; g.strokeRect(6,6,W-12,H-12);
  if(compact && !isJoker(card)){
    try{
    var _c2=suitOf(card.s).color; g.fillStyle=_c2;
    g.textAlign='left';
    g.font='900 92px Tajawal,sans-serif'; g.fillText(card.r, 34, 100);
    g.font='900 78px Tajawal,sans-serif'; g.fillText(suitOf(card.s).ar, 34, 184);

    }catch(_e){ g.fillStyle='#C8102E'; g.textAlign='left'; g.font='900 24px monospace'; g.fillText('ERR '+String(_e&&_e.message||_e).slice(0,30), 12, 340); }
    return c;
  }
  if(isJoker(card)){
    /* وش الجوكر بنفس أسلوب باقي الكروت: كل الرسم في نص الكارت وبهامش من كل ناحية.
       قبل كده الشريط كان لازق في حرف الكارت والكلمة تحت خالص، والمنظور بيمطط
       الناحية القريبة فالكلمة كانت بتتقص والكارت يبان أكبر من الصف. */
    g.textAlign='center';
    g.fillStyle='#8A1F2B'; g.font='900 44px Tajawal,sans-serif';
    g.fillText('جوكر',W/2,110);
    var _cy=172;
    /* قبعة المهرّج */
    g.fillStyle='#8A1F2B'; g.beginPath(); g.moveTo(W/2-62,_cy+14); g.lineTo(W/2-27,_cy-46); g.lineTo(W/2,_cy+6); g.lineTo(W/2+27,_cy-48); g.lineTo(W/2+62,_cy+12); g.closePath(); g.fill();
    g.fillStyle='#C9A24A'; g.beginPath(); g.arc(W/2-27,_cy-46,9,0,7); g.fill();
    g.fillStyle='#1B4F8A'; g.beginPath(); g.arc(W/2+27,_cy-48,9,0,7); g.fill();
    g.fillStyle='#C9A24A'; g.fillRect(W/2-62,_cy+12,124,9);
    /* وش المهرّج */
    g.fillStyle='#FFF6E2'; g.beginPath(); g.arc(W/2,_cy+46,24,0,7); g.fill();
    g.strokeStyle='#8A1F2B'; g.lineWidth=3; g.beginPath(); g.arc(W/2,_cy+46,24,0,7); g.stroke();
    g.fillStyle='#2A1708';
    g.beginPath(); g.arc(W/2-9,_cy+40,3.4,0,7); g.fill();
    g.beginPath(); g.arc(W/2+9,_cy+40,3.4,0,7); g.fill();
    g.strokeStyle='#8A1F2B'; g.lineWidth=3; g.beginPath(); g.arc(W/2,_cy+48,11,0.15*Math.PI,0.85*Math.PI); g.stroke();
    return c;
  }
  var col=suitOf(card.s).color;
  g.fillStyle=col; g.font='900 86px Tajawal,sans-serif'; g.textAlign='center';
  g.fillText(card.r, W/2, 108);
  g.font='900 150px Tajawal,sans-serif';
  g.fillText(suitOf(card.s).ar, W/2, H/2+62);
  g.textAlign='center'; g.font='900 44px Tajawal,sans-serif';
  return c;
}
function backCanvas(){
  var W=256,H=384,c=cv(W,H),g=c.getContext('2d');
  var grd=g.createLinearGradient(0,0,W,H);
  grd.addColorStop(0,'#5A1220'); grd.addColorStop(.5,'#7A1B2C'); grd.addColorStop(1,'#3E0C16');
  g.fillStyle=grd; g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(217,179,106,0.85)'; g.lineWidth=8; g.strokeRect(10,10,W-20,H-20);
  g.strokeStyle='rgba(217,179,106,0.28)'; g.lineWidth=2;
  for(var i=-H;i<W;i+=22){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+H,H); g.stroke();
    g.beginPath(); g.moveTo(i,H); g.lineTo(i+H,0); g.stroke(); }
  g.fillStyle='rgba(217,179,106,0.9)';
  g.beginPath(); g.arc(W/2,H/2,30,0,Math.PI*2); g.fill();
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
  MAT.faces={}; MAT.back=null;
}
function faceMat(card,compact){
  var key=(isJoker(card)?'JOKER':(card.r+card.s))+(compact?'h':'');
  if(!MAT.faces[key]){
    var _ft2=tex(faceCanvas(card,compact),1,1);
    try{ if(THREE.SRGBColorSpace!==undefined) _ft2.colorSpace=THREE.SRGBColorSpace; }catch(e){}
    MAT.faces[key]=new THREE.MeshBasicMaterial({ map:_ft2, transparent:false, opacity:1, toneMapped:false });
  }
  return MAT.faces[key];
}
function backMat(){
  if(!MAT.back) MAT.back=new THREE.MeshPhysicalMaterial({ map:tex(backCanvas(),1,1), roughness:0.5, clearcoat:0.4, clearcoatRoughness:0.3, envMapIntensity:0.6 });
  return MAT.back;
}
var CARD_GEO=null;
function cardMesh(card,faceUp,compact){
  var m;
  if(window.Cards3D){
    m=Cards3D.cardMesh(THREE, faceUp?faceMat(card,compact):Cards3D.backMat(THREE), Cards3D.backMat(THREE), 0.84, 1.20, 0.045, faceUp?null:0x0C3A2A);
  } else {
    if(!CARD_GEO) CARD_GEO=new THREE.BoxGeometry(0.84,0.03,1.20);
    var top=faceUp?faceMat(card,compact):backMat();
    var mats=[backMat(),backMat(),top,backMat(),backMat(),backMat()];
    m=new THREE.Mesh(CARD_GEO,mats);
    m.castShadow=true; m.receiveShadow=true;
  }
  m.userData.card=card;
  m.traverse(function(o){ o.userData.card=card; });
  return m;
}
function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900,H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  host.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0F1A18);
  scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(40,W/H,0.1,120);
  fitCam(cam,W,H);
  var floor=new THREE.Mesh(new THREE.CircleGeometry(30,64), new THREE.MeshStandardMaterial({ color:0x1C2422, roughness:0.9 }));
  floor.rotation.x=-Math.PI/2; floor.position.y=-0.8; floor.receiveShadow=true; scene.add(floor);
  var table=new THREE.Mesh(new THREE.CylinderGeometry(6.3,6.5,0.44,64), MAT.wood);
  table.position.y=-0.44; table.castShadow=true; table.receiveShadow=true; scene.add(table);
  var cloth=new THREE.Mesh(new THREE.CylinderGeometry(5.9,5.9,0.06,64), MAT.felt);
  cloth.position.y=-0.20; cloth.receiveShadow=true; scene.add(cloth);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(6.0,0.07,12,80), MAT.gold);
  rim.rotation.x=Math.PI/2; rim.position.y=-0.17; scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xFFE9C8,0x1B2422,0.72));
  scene.add(new THREE.AmbientLight(0xFFEBD2,0.18));
  var key=new THREE.SpotLight(0xFFF0D6,210,34,Math.PI/4.4,0.5,1.3);
  key.position.set(-3,9.5,6); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(1024,1024); key.shadow.bias=-0.0005; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=30;
  scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFD9AE,0.32); fill.position.set(7,5,-4); scene.add(fill);
  B.ren=ren; B.scene=scene; B.cam=cam; B.host=host; B.ready=true;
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
  if(a<0.75){ var _k=1.58; cam.position.set(0,7.0*_k,8.8*_k); cam.lookAt(0,-0.2,0.2); }
  cam.aspect=a; cam.updateProjectionMatrix();
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900,H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); markDirty();
}
/* المشهد ثابت معظم الوقت: مانرسمش ٦٠ مرة في الثانية على الفاضي.
   بنرسم لما يحصل تغيير، وبالكتير كل ٢٥٠ مللي لو التغيير ماناداش markDirty. */
var _dirty=true, _last=0;
function markDirty(){ _dirty=true; }
function loop(){
  B.raf=requestAnimationFrame(loop);
  var now=(window.performance&&performance.now)?performance.now():Date.now();
  if(!_dirty && now-_last<250) return;
  _last=now; _dirty=false;
  if(B.ren&&B.scene&&B.cam) B.ren.render(B.scene,B.cam);
}
function clearTable(){ if(B.cards) while(B.cards.children.length) B.cards.remove(B.cards.children[0]); }

/* ================= اللعب ================= */
var G=null,HUD=null;
function freshDeck(){
  var d=[];
  for(var t=0;t<2;t++) SUITS.forEach(function(s){ RANKS.forEach(function(r){ d.push({s:s.k,r:r,id:s.k+r+t}); }); });
  d.push({s:'JOKER',r:'★',id:'J1'}); d.push({s:'JOKER',r:'★',id:'J2'});
  for(var i=d.length-1;i>0;i--){ var j=(Math.random()*(i+1))|0; var x=d[i]; d[i]=d[j]; d[j]=x; }
  return d;
}
function newGame(){
  var deck=freshDeck();
  G={ hands:[[],[],[],[]], table:[], stock:deck, discard:[], turn:0, phase:'draw',
      opened:[false,false,false,false], pts:[0,0], sel:[], msg:'', busy:false, over:false };
  for(var k=0;k<11;k++) for(var p=0;p<4;p++) G.hands[p].push(G.stock.pop());
  G.hands.forEach(sortHand);
  G.discard.push(G.stock.pop());
}
function sortHand(h){
  h.sort(function(a,b){
    if(isJoker(a)) return 1; if(isJoker(b)) return -1;
    if(a.s!==b.s) return SUITS.map(function(x){return x.k;}).indexOf(a.s)-SUITS.map(function(x){return x.k;}).indexOf(b.s);
    return rankIdx(a.r)-rankIdx(b.r);
  });
}
/* ---------- قواعد النزول ---------- */
function meldInfo(cards){
  if(cards.length<3) return null;
  var real=cards.filter(function(c){ return !isJoker(c); });
  var jok=cards.length-real.length;
  if(!real.length) return null;
  var sameSuit=real.every(function(c){ return c.s===real[0].s; });
  var sameRank=real.every(function(c){ return c.r===real[0].r; });
  if(sameRank){
    var ranks=real.map(function(c){ return c.r; });
    var dup=ranks.filter(function(r,i){ return ranks.indexOf(r)!==i; });
    if(dup.length>0 && !dup.every(function(r){ return r===ranks[0]; })) return null;
    return {type:'set', pts:cards.reduce(function(a,c){ return a+(isJoker(c)?10:cardPts(c)); },0)};
  }
  if(sameSuit){
    var idx=real.map(function(c){ return rankIdx(c.r); }).sort(function(a,b){ return a-b; });
    var gaps=0;
    for(var i=1;i<idx.length;i++){ gaps+=Math.max(0, idx[i]-idx[i-1]-1); }
    if(idx[0]-0>=jok && gaps<=jok && (gaps+jok)>=0 && (idx[idx.length-1]-idx[0]+1)<=cards.length) {
      return {type:'run', pts:cards.reduce(function(a,c){ return a+(isJoker(c)?10:cardPts(c)); },0)};
    }
  }
  return null;
}
function tryMeldSelection(){
  if(G.phase!=='myturn'&&G.phase!=='lay') return;
  var cards=G.sel.map(function(i){ return G.hands[0][i]; });
  if(cards.length<3){ say('اختار 3 كروت على الأقل'); return; }
  var info=meldInfo(cards);
  if(!info){ say('مش مجموعة ولا سلسلة'); return; }
  var pts=info.pts;
  if(!G.opened[0]){
    if(pts<51){ say('الفتح لازم 51 نقطة على الأقل — دي '+pts); return; }
    G.opened[0]=true; G.opened[1]=true;
    say('فتحت بـ'+pts+' نقطة');
  } else {
    say('نزّلت '+pts);
  }
  var keep=G.hands[0].filter(function(c,i){ return G.sel.indexOf(i)<0; });
  G.table.push({team:0, cards:cards, type:info.type});
  G.hands[0]=keep; G.sel=[];
  renderTable(); paintHud();
  if(!G.hands[0].length){ finish(0); return; }
}
function drawFromStock(){
  if(G.phase!=='draw'||G.turn!==0||G.busy) return;
  if(!G.stock.length){ say('السوري خلص'); return; }
  G.hands[0].push(G.stock.pop()); sortHand(G.hands[0]);
  G.phase='myturn'; G.sel=[];
  say('سحبت — نزّل أو ارمي');
  renderTable(); paintHud();
}
function drawFromDiscard(){
  if(G.phase!=='draw'||G.turn!==0||G.busy) return;
  if(!G.discard.length) return;
  G.hands[0].push(G.discard.pop()); sortHand(G.hands[0]);
  G.phase='myturn'; G.sel=[];
  say('سحبت من الرمي — نزّل أو ارمي');
  renderTable(); paintHud();
}
function discardCard(idx){
  if(G.phase!=='myturn'||G.turn!==0||G.busy) return;
  var c=G.hands[0].splice(idx,1)[0];
  if(!c) return;
  G.discard.push(c); G.sel=[]; say('رميت — دور الخصوم');
  renderTable(); paintHud();
  if(!G.hands[0].length && G.opened[0]){ finish(0); return; }
  nextTurn();
}
function nextTurn(){
  G.turn=(G.turn+1)%4; G.phase='draw'; G.busy=false;
  paintHud();
  if(G.turn!==0) setTimeout(aiTurn,600);
}
function aiTurn(){
  if(G.over||!G) return;
  if(G.turn===0) return;
  var seat=G.turn, hand=G.hands[seat];
  /* بيسحب من الرمي لو بيكمّل مجموعة، وإلا من السوري */
  var take=null;
  if(G.discard.length){
    var top=G.discard[G.discard.length-1];
    var fit=hand.filter(function(c){ return c.r===top.r || c.s===top.s; }).length;
    if(fit>=2) take='discard';
  }
  if(take==='discard') hand.push(G.discard.pop()); else if(G.stock.length) hand.push(G.stock.pop());
  sortHand(hand);
  /* بيفتح أو بينزّل لو يقدر */
  var groups=findMelds(hand);
  groups.forEach(function(gr){
    var info=meldInfo(gr);
    if(!info) return;
    if(!G.opened[seat] && info.pts<51) return;
    G.opened[seat]=true; G.opened[seat%2===0?1:0]=true;
    G.table.push({team:seat%2, cards:gr, type:info.type});
    hand=hand.filter(function(c){ return gr.indexOf(c)<0; });
  });
  G.hands[seat]=hand;
  /* بيرمي أضعف كارت */
  var worst=0, worstPts=-1;
  hand.forEach(function(c,i){ var p=cardPts(c); if(isJoker(c)) p=-1; if(p>worstPts){ worstPts=p; worst=i; } });
  if(hand.length){
    G.discard.push(hand.splice(worst,1)[0]);
  }
  renderTable(); paintHud();
  if(!hand.length && G.opened[seat]){ finish(seat); return; }
  nextTurn();
}
function findMelds(hand){
  var out=[];
  /* مجموعات بنفس الرقم */
  var byRank={};
  hand.forEach(function(c){ if(isJoker(c)) return; (byRank[c.r]=byRank[c.r]||[]).push(c); });
  Object.keys(byRank).forEach(function(r){
    if(byRank[r].length>=3) out.push(byRank[r].slice(0,4));
  });
  /* سلاسل بنفس النوع */
  var bySuit={};
  hand.forEach(function(c){ if(isJoker(c)) return; (bySuit[c.s]=bySuit[c.s]||[]).push(c); });
  Object.keys(bySuit).forEach(function(s){
    var arr=bySuit[s].slice().sort(function(a,b){ return rankIdx(a.r)-rankIdx(b.r); });
    var run=[];
    for(var i=0;i<arr.length;i++){
      if(!run.length || rankIdx(arr[i].r)===rankIdx(run[run.length-1].r)+1) run.push(arr[i]);
      else { if(run.length>=3) out.push(run); run=[arr[i]]; }
    }
    if(run.length>=3) out.push(run);
  });
  return out;
}
function finish(seat){
  G.over=true; G.phase='over';
  var won=seat%2===0;
  say(won?'كسبتوا! إيدك خلصت':'الخصم خلّص إيده');
  var box=HUD.querySelector('#cc-acts');
  if(box){ box.innerHTML=''; var b=document.createElement('button'); b.textContent='من جديد'; b.addEventListener('click',start); box.appendChild(b); }
}

/* ---------- الرسم ---------- */
function renderTable(){
  markDirty();
  if(!B.cards) return;
  clearTable();
  /* إيدك */
  var _sx = (window.innerWidth < window.innerHeight) ? 0.50 : 1;
  B.hand=[];
  G.hands[0].forEach(function(c,i){
    var m=cardMesh(c,true,true);
    var n=G.hands[0].length;
    var sel=G.sel.indexOf(i)>=0;
    var _rows=(n>6)?2:1, _per=Math.ceil(n/_rows);
    var _r=Math.floor(i/_per), _cnt=(_r===0)?_per:(n-_per), _k=i%_per;
    var _t=(_cnt>1)?(_k-(_cnt-1)/2)/((_cnt-1)/2):0;
    m.position.set(_t*2.94*_sx, (sel?0.14:0.02), (_rows===2?2.16:2.70)+_r*0.76+i*0.022);
    m.rotation.set(Math.PI/2, 0, 0);
    m.userData.idx=i;
    m.userData.card=c;
    m.traverse(function(o){ o.userData.idx=i; o.userData.card=c; });
    B.hand.push(m);
    B.cards.add(m);
  });
  try{
    var _dbg=[];
    B.hand.forEach(function(mm,ii){
      var _c=mm.userData.card||{};
      var _top=null,_body=null,_kids=0;
      mm.traverse(function(o){ if(o.isMesh){ _kids++; if(!_top && o.material && o.material.map) _top=o; if(!_body && o.material && !o.material.map) _body=o; } });
      var _ink='-';
      try{
        var _img=_top&&_top.material&&_top.material.map&&_top.material.map.image;
        if(_img&&_img.getContext){ var _g2=_img.getContext('2d'); var _n=0;
          for(var _yy=0;_yy<40;_yy++) for(var _xx=0;_xx<40;_xx++){
            var _px=_g2.getImageData(Math.floor(_xx*_img.width/40),Math.floor(_yy*_img.height/40),1,1).data;
            if(_px[0]*0.3+_px[1]*0.6+_px[2]*0.1<170) _n++;
          }
          _ink=_n;
        }
      }catch(_ie){ _ink='E'; }
      _dbg.push(ii+':'+(_c.r||'?')+(_c.s||'?')+' ink='+_ink+' topVis='+(_top?_top.visible:0)+' topY='+(_top?_top.position.y.toFixed(3):'-')+' topZ='+(_top?_top.position.z.toFixed(3):'-')+' bodyY='+(_body?_body.position.y.toFixed(3):'-')+' ro='+(_top?_top.renderOrder:'-')+' rot='+mm.rotation.z.toFixed(3)+' gy='+mm.position.y.toFixed(3)+' gz='+mm.position.z.toFixed(2));
    });
    _dbg.push('handLen='+B.hand.length+' cards='+B.cards.children.length);
    var _d=document.getElementById('cc-dbg');
    if(!_d){ _d=document.createElement('div'); _d.id='cc-dbg'; _d.style.cssText='position:absolute;left:-9999px;top:0;font:10px monospace'; document.body.appendChild(_d); }
    _d.textContent=_dbg.join(' | ');
  }catch(_e){ }
  /* الخصوم */
  [[1,-4.0,0.4],[2,0,-3.7],[3,4.0,0.4]].forEach(function(sd){
    var n=G.hands[sd[0]].length;
    for(var i=0;i<n;i++){
      var m=cardMesh(G.hands[sd[0]][i],false);
      /* الشريك (فوق في النص) صف كروت متباعد قدام شوية — كان 0.30 متداخل وبيقرى كشريط */
      var off=(i-(n-1)/2)*(sd[0]===2?0.52:0.30);
      if(sd[0]===1) m.position.set(-4.0,0.02,0.4+off);
      else if(sd[0]===2) m.position.set(off,0.62,-3.15);
      else m.position.set(4.0,0.02,0.4+off);
      m.rotation.set(Math.PI/2,0,0);
      B.cards.add(m);
    }
  });
  /* السوري والرمي */
  if(G.stock.length){
    var st=cardMesh(G.stock[G.stock.length-1],false);
    st.position.set(-1.5,0.03,-0.7); st.rotation.set(Math.PI/2,0,0.12); B.cards.add(st);
  }
  if(G.discard.length){
    var dc=cardMesh(G.discard[G.discard.length-1],true);
    dc.position.set(1.5,0.03,-0.7); dc.rotation.set(Math.PI/2,0,-0.12); B.cards.add(dc);
  }
  /* مجموعات الطربيزة */
  G.table.forEach(function(gr,gi){
    var y=-1.35+gi*0.85;
    gr.cards.forEach(function(c,ci){
      var m=cardMesh(c,true);
      m.position.set(-1.75+ci*0.42,0.03,y); m.rotation.set(Math.PI/2,0,0);
      B.cards.add(m);
    });
  });
}
function say(t){ G.msg=t; var m=HUD?HUD.querySelector('#cc-msg'):null; if(m) m.textContent=t; }
function paintHud(){
  if(!HUD) return;
  var a=HUD.querySelector('#cc-hand'), b=HUD.querySelector('#cc-stock'), c=HUD.querySelector('#cc-state');
  if(a) a.textContent=String(G.hands[0].length);
  if(b) b.textContent=String(G.stock.length);
  if(c) c.textContent = G.opened[0]?'فتحت':(G.phase==='draw'?'اسحب':(G.turn===0?'نزّل أو ارمي':'دور الخصم'));
  var m=HUD.querySelector('#cc-melds');
  if(m) m.textContent = G.table.length ? ('الأطقم: '+G.table.length+' مجموعة على الطربيزة') : 'الأطقم — لسه محدش نزّل';
}
function hudHtml(){
  return '<div class="cc-top"><div class="cc-title">كونكان</div>'+
    '<div class="cc-row">'+
      '<div class="cc-box"><span>كروتك</span><b id="cc-hand">11</b></div>'+
      '<div class="cc-box"><span>السوري</span><b id="cc-stock">0</b></div>'+
      '<div class="cc-box"><span>حالتك</span><b id="cc-state">اسحب</b></div>'+
    '</div></div>'+
    '<div class="cc-msg cg-msg" id="cc-msg">اسحب من السوري أو من الرمي</div>'+
    '<div class="cc-melds" id="cc-melds">الأطقم — لسه محدش نزّل</div>'+
    '<div class="cc-acts" id="cc-acts"></div>'+
    '<div class="cc-seat cc-me">إنت</div>'+
    '<div class="cc-seat cc-partner">شريكك</div>'+
    '<div class="cc-seat cc-left">خصم</div>'+
    '<div class="cc-seat cc-right">خصم</div>';
}
var CSS=''+
'.cc-root{position:absolute;inset:0;z-index:60;background:#0B3A2A;font-family:Tajawal,Cairo,system-ui,sans-serif;direction:rtl}'+
'.cc-top{position:absolute;top:8px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:7px;z-index:3;pointer-events:none}'+
'.cc-title{font:900 20px Tajawal,sans-serif;color:#FFE0AE;text-shadow:0 2px 10px rgba(0,0,0,.85)}'+
'.cc-row{display:flex;gap:9px}'+
'.cc-box{display:flex;flex-direction:column;align-items:center;padding:5px 15px;border-radius:13px;'+
  'background:rgba(8,28,26,.8);border:1px solid rgba(255,206,140,.3);box-shadow:0 8px 20px rgba(0,0,0,.45)}'+
'.cc-box span{font:800 11px Tajawal,sans-serif;color:rgba(255,214,168,.9)}'+
'.cc-box b{font:900 15px Tajawal,sans-serif;color:#FFF3E2;direction:ltr;white-space:nowrap}'+
'.cc-box{padding:4px 11px}'+
'.cc-msg{position:absolute;left:50%;transform:translateX(-50%);top:146px;bottom:auto;max-width:min(92vw,880px);box-sizing:border-box;white-space:normal;line-height:1.45;text-align:center;font:900 16px Tajawal,sans-serif;color:#FFE6C0;'+
  'background:rgba(8,26,20,.9);border:1.5px solid rgba(243,197,106,.55);border-radius:13px;padding:6px 20px;'+
  'box-shadow:0 8px 22px rgba(0,0,0,.5);z-index:4;pointer-events:none;max-width:min(88%,720px)}'+
'.cc-acts{position:absolute;left:0;right:0;bottom:18px;display:flex;gap:9px;justify-content:center;z-index:3;flex-wrap:wrap}'+
'.cc-acts button{border:0;border-radius:15px;padding:11px 20px;font:900 15px Tajawal,sans-serif;cursor:pointer;'+
  'background:linear-gradient(180deg,#FFE0A8,#D9A94C);color:#2A1708;box-shadow:0 6px 0 #8A5F1C,0 12px 24px rgba(0,0,0,.45)}'+
'.cc-acts button.alt{background:linear-gradient(180deg,#CFE6D6,#7FB495);color:#0E2A1E;box-shadow:0 6px 0 #35604A}'+
'.cc-acts button:active{transform:translateY(2px)}'+
'.cc-seat{position:absolute;z-index:3;font:900 13px Tajawal,sans-serif;color:#FFE9C4;'+
  'background:rgba(8,28,26,.75);border:1px solid rgba(255,206,140,.3);border-radius:11px;padding:3px 12px;pointer-events:none}'+
'.cc-me{left:50%;transform:translateX(-50%);bottom:186px;background:rgba(217,169,76,.9);color:#2A1708}'+
'.cc-partner{left:50%;transform:translateX(-50%);top:250px}'+
'.cc-melds{position:absolute;left:50%;transform:translateX(-50%);bottom:224px;top:auto;white-space:nowrap;max-width:92%;overflow:hidden;text-overflow:ellipsis;z-index:3;pointer-events:none;font:800 13px Tajawal,sans-serif;color:#FFF8EA!important;background:rgba(6,18,12,.86)!important;border:1px solid rgba(243,197,106,.6)!important;font-weight:900;border-radius:12px;padding:5px 16px}'+
'.cc-left{left:27%;top:29%}'+
'.cc-right{right:27%;top:29%}';
function actions(){
  var box=HUD.querySelector('#cc-acts');
  if(!box) return;
  box.innerHTML='';
  var b1=document.createElement('button'); b1.textContent='اسحب من السوري'; b1.className='alt';
  b1.addEventListener('click',drawFromStock); box.appendChild(b1);
  var b2=document.createElement('button'); b2.textContent='اسحب من الرمي'; b2.className='alt';
  b2.addEventListener('click',drawFromDiscard); box.appendChild(b2);
  var b3=document.createElement('button'); b3.textContent='نزّل المختار';
  b3.addEventListener('click',tryMeldSelection); box.appendChild(b3);
  var b4=document.createElement('button'); b4.textContent='ارمي المختار';
  b4.addEventListener('click',function(){ if(G.sel.length===1) discardCard(G.sel[0]); else say('اختار كارت واحد بس للرمي'); });
  box.appendChild(b4);
}
function start(){
  newGame(); G.sel=[]; G.phase='draw';
  renderTable(); paintHud(); actions();
  say('اسحب من السوري أو من الرمي');
}
function mount(host){
  host.innerHTML='';
  /* the lobby is position:fixed by the palette sheet, so it painted over the game and
     swallowed every tap: hide it for real (the inline !important beats that sheet) */
  try{ var _h=document.querySelector('.cafe-home'); if(_h) _h.style.setProperty('display','none','important'); }catch(e){}
  var wrap=document.createElement('div'); wrap.className='cc-root';
  /* absolute مش fixed: في وضع الموبايل الـfixed بيتقاس على layout viewport (٤× أكبر)
     فاللعبة كانت بتتحسب بره الشاشة. نفس إصلاح تنس الطاولة والهوكي (v2010/v2011). */
  wrap.style.cssText='position:absolute;inset:0;top:0;left:0;width:100%;height:100%;z-index:60;background:#0F1A18';
  host.appendChild(wrap);
  var api=build(wrap);
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  var hud=document.createElement('div'); hud.style.cssText='position:absolute;inset:0;z-index:3;pointer-events:none';
  hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var acts=HUD.querySelector('#cc-acts'); if(acts) acts.style.pointerEvents='auto';
  var ray=new THREE.Raycaster(), mouse=new THREE.Vector2();
  wrap.addEventListener('pointerdown', function(e){
    if(e.target.tagName==='BUTTON') return;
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
      for(var i=0;i<hits.length;i++){ var o=hits[i].object;
        while(o && o.parent && o.parent!==B.cards) o=o.parent;
        if(o.userData.idx!==undefined && o.position.z>2.2){ idx=o.userData.idx; break; }
      }
    }
    if(idx>=0){
      var at=G.sel.indexOf(idx);
      if(at>=0) G.sel.splice(at,1); else G.sel.push(idx);
      renderTable(); return;
    }
  });
  start();
  return { destroy:function(){ api.destroy(); } };
}

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'concan3d', name:'كونكان',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="3" y="7" width="8" height="12" rx="1.6"/><rect x="13" y="5" width="8" height="12" rx="1.6"/><path d="M6 11h2M6 14h2M16 9h2M16 12h2"/></svg>',
      tagline:'رامي · 2 طقم · فتح 51',
      mount: mount
    });
  }
}catch(e){}
})();
