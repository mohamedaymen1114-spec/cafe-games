/* سودوكو 3D — لوح خشب ٩×٩ على جوخ، خانة بارزة لكل رقم، ولوحة أرقام 3D جنبه.
   نفس القواعد: تختار خانة وتدوس رقم، والغلط بيتلوّن أحمر. */
(function(){
'use strict';
var N=9, CELL=1.0, BOARD=N*CELL;
var B={ ready:false, scene:null, cam:null, ren:null, host:null, cells:null, tray:null };
var S={ g:null, given:null, sel:-1, digit:0, tries:0, done:false, msg:'اختار خانة بعدين الرقم' };
var HUD=null;

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function feltCanvas(){
  var N2=512,c=cv(N2,N2),g=c.getContext('2d');
  g.fillStyle='#2F6B4A'; g.fillRect(0,0,N2,N2);
  for(var i=0;i<90000;i++){ g.fillStyle=Math.random()>.5?'rgba(255,255,255,0.035)':'rgba(0,0,0,0.06)'; g.fillRect(Math.random()*N2,Math.random()*N2,1.2,1.2); }
  return c;
}
function feltNormal(){
  var N2=256,c=cv(N2,N2),g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,N2,N2);
  for(var i=0;i<26000;i++){ var v=120+Math.random()*30; g.fillStyle='rgb('+v+','+v+',255)'; g.fillRect(Math.random()*N2,Math.random()*N2,1.4,1.4); }
  return c;
}
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); t.anisotropy=4; return t; }
function makeEnv(ren){
  try{
    var s=new THREE.Scene(); var g=new THREE.SphereGeometry(50,16,12), m=new THREE.MeshBasicMaterial({side:THREE.BackSide});
    var c=cv(64,64), ctx=c.getContext('2d'); var gr=ctx.createLinearGradient(0,0,0,64);
    gr.addColorStop(0,'#F6EBD0'); gr.addColorStop(.45,'#8A7A58'); gr.addColorStop(1,'#141a18');
    ctx.fillStyle=gr; ctx.fillRect(0,0,64,64); m.map=new THREE.CanvasTexture(c); s.add(new THREE.Mesh(g,m));
    var pm=new THREE.PMREMGenerator(ren); pm.compileEquirectangularShader();
    var rt=pm.fromScene(s,0.04); pm.dispose(); return rt.texture;
  }catch(e){ return null; }
}

/* ---------- أرقام كتكستشر ---------- */
var DIG={};
function digitTex(v, mode){
  var key=v+'|'+mode;
  if(DIG[key]) return DIG[key];
  var c=cv(128,128), g=c.getContext('2d');
  var bg = mode==='given' ? '#F3EAD2' : (mode==='bad' ? '#F6D5D0' : '#FBF6E7');
  g.fillStyle=bg; g.fillRect(0,0,128,128);
  g.strokeStyle='#D8C9A4'; g.lineWidth=5; g.strokeRect(3,3,122,122);
  if(v){
    g.fillStyle = mode==='given' ? '#2A1B08' : (mode==='bad' ? '#A32017' : '#9A6410');
    g.font='bold 82px Tajawal, Arial, sans-serif';
    g.textAlign='center'; g.textBaseline='middle';
    g.fillText(String(v), 64, 68);
  }
  var t=new THREE.CanvasTexture(c);
  try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){}
  DIG[key]=t; return t;
}

var MAT={};
function buildMats(){
  MAT.felt=new THREE.MeshPhysicalMaterial({ map:tex(feltCanvas(),6,4), normalMap:tex(feltNormal(),6,4), normalScale:new THREE.Vector2(2.0,2.0), color:0x5D625C, roughness:0.96, sheen:0.35, sheenColor:new THREE.Color(0x2f8f5e), sheenRoughness:0.9, envMapIntensity:0.3 });
  MAT.wood=new THREE.MeshPhysicalMaterial({ color:0x3A2110, roughness:0.45, metalness:0.05, clearcoat:0.3, envMapIntensity:0.8 });
  MAT.woodLight=new THREE.MeshPhysicalMaterial({ color:0x532E16, roughness:0.42, metalness:0.06, clearcoat:0.32, envMapIntensity:0.85 });
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xD9B36A, roughness:0.24, metalness:0.95, envMapIntensity:1.1 });
  MAT.side=new THREE.MeshPhysicalMaterial({ color:0xE7DCC0, roughness:0.5, metalness:0.0, envMapIntensity:0.4 });
}

function build(host){
  if(!MAT.wood) buildMats();
  var W=host.clientWidth||900, H=host.clientHeight||480;
  var ren=new THREE.WebGLRenderer({ antialias:true, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  ren.setSize(W,H,false);
  ren.shadowMap.enabled=true; ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace; ren.toneMapping=THREE.ACESFilmicToneMapping; ren.toneMappingExposure=1.0;
  host.appendChild(ren.domElement);

  var scene=new THREE.Scene(); scene.background=new THREE.Color(0x2E5A42); scene.environment=makeEnv(ren);
  var cam=new THREE.PerspectiveCamera(38, W/H, 0.1, 160);
  fitCam(cam, W, H);

  var felt=new THREE.Mesh(new THREE.PlaneGeometry(90,90), MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.05; felt.receiveShadow=true; scene.add(felt);

  /* اللوح */
  var plate=new THREE.Mesh(new THREE.BoxGeometry(BOARD+0.7,0.5,BOARD+0.7), MAT.wood);
  plate.position.y=-0.26; plate.receiveShadow=true; plate.castShadow=false; scene.add(plate);
  var fw=BOARD+0.7;
  [[0,BOARD/2+0.25,BOARD+0.7,0.2],[0,-BOARD/2-0.25,BOARD+0.7,0.2],[-BOARD/2-0.25,0,0.2,BOARD+0.7],[BOARD/2+0.25,0,0.2,BOARD+0.7]].forEach(function(r){
    var m=new THREE.Mesh(new THREE.BoxGeometry(r[2],0.12,r[3]), MAT.gold);
    m.position.set(r[0],0.02,r[1]); m.castShadow=true; scene.add(m);
  });

  /* فواصل المربعات ٣×٣ */
  [-1.5,1.5].forEach(function(k){
    var v=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.30,BOARD+0.06), MAT.gold);
    v.position.set(k,0.15,0); v.castShadow=true; scene.add(v);
    var h=new THREE.Mesh(new THREE.BoxGeometry(BOARD+0.06,0.30,0.09), MAT.gold);
    h.position.set(0,0.15,k); h.castShadow=true; scene.add(h);
  });
  B.cells=new THREE.Group(); scene.add(B.cells);
  B.tray=new THREE.Group(); scene.add(B.tray);

  /* إضاءة */
  scene.add(new THREE.HemisphereLight(0xFFF6E4,0x2E5A42,0.95));
  scene.add(new THREE.AmbientLight(0xE8FFF0,0.2));
  var key=new THREE.SpotLight(0xFFE7C4,190,60,Math.PI/4.0,0.45,1.2);
  key.position.set(-7,15,9); key.target.position.set(0,0,0);
  key.castShadow=true; key.shadow.mapSize.set(2048,2048); key.shadow.bias=-0.0004; key.shadow.normalBias=0.02; key.shadow.radius=4;
  key.shadow.camera.near=2; key.shadow.camera.far=60; scene.add(key); scene.add(key.target);
  var fill=new THREE.DirectionalLight(0xFFF2E2,0.3); fill.position.set(9,8,6); scene.add(fill);

  B.scene=scene; B.cam=cam; B.ren=ren; B.host=host; B.ready=true;
  render();
  return { destroy:function(){ try{ren.dispose();}catch(e){} host.innerHTML=''; B.ready=false; } };
}
function fitCam(cam,W,H){
  var fov=38*Math.PI/180, vh=2*Math.tan(fov/2);
  var Wp=W||900, Hp=H||480, aspect=Wp/Hp;
  if (aspect < 1.02){
    /* بالطول: اللوحة تاخد ٩٠% من العرض وتتوسّط، والكيبورد تحت — مش عمود على الشمال */
    var bandTop=58, bandBot=Math.round(Hp*0.30);
    var bandH=Math.max(180, Hp-bandTop-bandBot);
    var target=Math.min(Wp*0.90, bandH*0.98);
    var ppu=target/BOARD;
    var d=Hp/(vh*ppu);
    var boardPx=BOARD*ppu;
    var wantTop=bandTop+Math.max(0,(bandH-boardPx)/2);
    var curTop=Hp/2-boardPx/2;
    var dz=(curTop-wantTop)/ppu;
    cam.up.set(0,0,-1);
    cam.position.set(0,d,dz);
    cam.lookAt(0,0,dz);
    cam.aspect=aspect; cam.updateProjectionMatrix();
    return;
  }
  var gl=348, gr=8;                                  /* عمود الأرقام على الشمال */
  var usable=Math.max(140,Wp-gl-gr);
  var dW=BOARD/(vh*aspect*(usable/Wp));
  /* لوحة الأرقام بتقعد في آخر الشاشة، فالمساحة المحجوزة تحتها لازم تحتويها كلها */
  var topPad=46, botPad=Math.min(120,Math.round(Hp*0.12));
  var bandH=Math.max(160,Hp-topPad-botPad);
  var dV=(BOARD+0.5)/(vh*(bandH/Hp));
  var d=Math.max(dW,dV);
  cam.aspect=aspect;
  var pxPerUnit=Hp/(vh*d);
  var boardPx=BOARD*pxPerUnit;
  /* لو اللوحة أكبر من المساحة المتاحة فوق لوحة الأرقام، صغّرها */
  if(boardPx>bandH){ pxPerUnit=bandH/BOARD; boardPx=bandH; d=Hp/(vh*pxPerUnit); }
  var wantTop=topPad+Math.max(0,(bandH-boardPx)/2);
  var curTop=Hp/2-boardPx/2;
  var dz=(curTop-wantTop)/pxPerUnit;
  var dx=-(((gl+(Wp-gr))/2)-(Wp/2))/pxPerUnit;
  /* عرض مسطح من فوق: السودوكو شبكة مربعة، والمنظور المايل بيخليها شبه منحرف */
  cam.up.set(0,0,-1);
  cam.position.set(dx,d,dz);
  cam.lookAt(dx,0,dz);
  cam.updateProjectionMatrix();
}
function onResize(){
  if(!B.ren||!B.host) return;
  var W=B.host.clientWidth||900, H=B.host.clientHeight||480;
  B.ren.setSize(W,H,false); fitCam(B.cam,W,H); render();
}
function render(){ if(B.ready){ B.ren.render(B.scene,B.cam); } }

/* ---------- التوليد ---------- */
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function pattern(r,c){ return (3*(r%3)+Math.floor(r/3)+c)%9; }
function fullGrid(){
  var rb=[[0,1,2],[3,4,5],[6,7,8]]; shuffle(rb);
  var rows=[]; rb.forEach(function(b){ var bb=b.slice(); shuffle(bb); bb.forEach(function(x){ rows.push(x); }); });
  var cb=[[0,1,2],[3,4,5],[6,7,8]]; shuffle(cb);
  var cols=[]; cb.forEach(function(b){ var bb=b.slice(); shuffle(bb); bb.forEach(function(x){ cols.push(x); }); });
  var nums=shuffle([1,2,3,4,5,6,7,8,9]);
  var g=[];
  for(var r=0;r<9;r++){ var row=[]; for(var c=0;c<9;c++) row.push(nums[pattern(rows[r],cols[c])]); g.push(row); }
  return g;
}
function okPut(g,r,c,v){
  for(var i=0;i<9;i++){ if(g[r][i]===v) return false; if(g[i][c]===v) return false; }
  var br=Math.floor(r/3)*3, bc=Math.floor(c/3)*3;
  for(var rr=br;rr<br+3;rr++) for(var cc=bc;cc<bc+3;cc++) if(g[rr][cc]===v) return false;
  return true;
}
function countSolutions(g, limit){
  var r=-1,c=-1;
  outer: for(var i=0;i<9;i++) for(var j=0;j<9;j++) if(!g[i][j]){ r=i; c=j; break outer; }
  if(r<0) return 1;
  var n=0;
  for(var v=1;v<=9;v++){
    if(okPut(g,r,c,v)){ g[r][c]=v; n+=countSolutions(g,limit-n); g[r][c]=0; if(n>=limit) return n; }
  }
  return n;
}
function makePuzzle(holes){
  var sol=fullGrid();
  var g=sol.map(function(row){ return row.slice(); });
  var cells=[]; for(var r=0;r<9;r++) for(var c=0;c<9;c++) cells.push([r,c]);
  shuffle(cells);
  var removed=0;
  for(var k=0;k<cells.length && removed<holes;k++){
    var rr=cells[k][0], cc=cells[k][1];
    var keep=g[rr][cc]; g[rr][cc]=0;
    var copy=g.map(function(row){ return row.slice(); });
    if(countSolutions(copy,2)!==1){ g[rr][cc]=keep; } else removed++;
  }
  return { puzzle:g, sol:sol };
}

/* ---------- الرسم ---------- */
function cellX(c){ return (c-(N-1)/2)*CELL; }
function cellZ(r){ return (r-(N-1)/2)*CELL; }
function makeCell(r,c){
  var geo=new THREE.BoxGeometry(CELL*0.92,0.24,CELL*0.92);
  var faceMat=new THREE.MeshPhysicalMaterial({ map:digitTex(S.g[r][c], S.given[r][c]?'given':'user'), roughness:0.45, metalness:0.0, clearcoat:0.3, envMapIntensity:0.5 });
  var m=new THREE.Mesh(geo,[MAT.side,MAT.side,faceMat,MAT.side,MAT.side,MAT.side]);
  m.position.set(cellX(c),0.12,cellZ(r));
  m.castShadow=true; m.receiveShadow=true;
  m.userData={ r:r, c:c, face:faceMat };
  return m;
}
function badCells(){
  var bad={};
  for(var r=0;r<9;r++) for(var c=0;c<9;c++){
    var v=S.g[r][c]; if(!v) continue;
    for(var i=0;i<9;i++){ if(i!==c && S.g[r][i]===v){ bad[r+','+c]=1; bad[r+','+i]=1; } }
    for(var j=0;j<9;j++){ if(j!==r && S.g[j][c]===v){ bad[r+','+c]=1; bad[j+','+c]=1; } }
    var br=Math.floor(r/3)*3, bc=Math.floor(c/3)*3;
    for(var rr=br;rr<br+3;rr++) for(var cc=bc;cc<bc+3;cc++){
      if((rr!==r||cc!==c) && S.g[rr][cc]===v){ bad[r+','+c]=1; bad[rr+','+cc]=1; }
    }
  }
  return bad;
}
function layout(){
  if(!B.cells) return;
  while(B.cells.children.length) B.cells.remove(B.cells.children[0]);
  var bad=badCells();
  for(var r=0;r<9;r++) for(var c=0;c<9;c++){
    var m=makeCell(r,c);
    var v=S.g[r][c];
    if(v){
      var mode=S.given[r][c]?'given':(bad[r+','+c]?'bad':'user');
      m.userData.face.map=digitTex(v,mode);
      m.userData.face.needsUpdate=true;
    }
    if(S.sel===r*9+c){ m.position.y=0.20; }
    B.cells.add(m);
  }
  render();
}
function layoutTray(){
  /* لوحة الأرقام بقت أزرار تحت اللوح — أسهل في الدوس ومش بتتقص على شاشة ضيقة */
  if(!B.tray) return;
  while(B.tray.children.length) B.tray.remove(B.tray.children[0]);
  render();
}

/* ---------- اللعب ---------- */
function newGame(){
  var p=makePuzzle(48);
  S.g=p.puzzle.map(function(r){ return r.slice(); });
  S.given=S.g.map(function(row){ return row.map(function(v){ return !!v; }); });
  S.sel=-1; S.tries=0; S.done=false; S.msg='اختار خانة بعدين الرقم';
  layout(); layoutTray(); paintHud();
}
function placeDigit(d){
  if(S.done) return 'done';
  if(S.sel<0){ S.msg='اختار خانة الأول'; paintHud(); return 'nosel'; }
  var r=Math.floor(S.sel/9), c=S.sel%9;
  if(S.given[r][c]){ S.msg='الخانة دي ثابتة'; paintHud(); return 'given'; }
  if(d===0){ S.g[r][c]=0; S.msg='اتشال'; layout(); paintHud(); return 'clear'; }
  S.g[r][c]=d;
  var bad=badCells();
  if(bad[r+','+c]){ S.tries++; S.msg='الرقم ده مش صح هنا'; }
  else S.msg='تمام';
  layout(); paintHud();
  if(solved()){ S.done=true; S.msg='خلصت اللغز!'; paintHud(); return 'solved'; }
  return 'ok';
}
function solved(){
  for(var r=0;r<9;r++) for(var c=0;c<9;c++) if(!S.g[r][c]) return false;
  var bad=badCells();
  for(var k in bad) if(bad.hasOwnProperty(k)) return false;
  return true;
}

/* ---------- الواجهة ---------- */
var CSS='<style>'+
'.sd3hud{position:absolute;inset:0;pointer-events:none;z-index:6;font-family:inherit}'+
'.sd3-top{position:absolute;top:8px;left:24px;right:auto;width:min(284px,22vw);display:flex;justify-content:space-between;gap:8px}'+
'.sd3-pill{background:rgba(8,20,14,.75);border:1px solid rgba(243,197,106,.45);color:#E8F0EA;border-radius:999px;padding:6px 14px;font-size:14px;font-weight:700}'+
'.sd3-pill b{color:#F3C56A;margin-inline-start:6px}'+
'.sd3-bottom{position:absolute;left:24px;right:auto;bottom:78px;top:auto;width:min(284px,22vw);display:flex;flex-direction:column;align-items:stretch;gap:8px}'+
'.sd3-msg{background:rgba(8,20,14,.72);border:1px solid rgba(243,197,106,.35);color:#FFE9A8;border-radius:999px;padding:7px 12px;font-size:13px;font-weight:800;text-align:center}'+
'.sd3-btn{pointer-events:auto;border:0;border-radius:14px;padding:12px 22px;font:900 13.5px inherit;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;box-shadow:0 6px 14px rgba(0,0,0,.35)}'+
'.sd3-pad{position:absolute;left:24px;right:auto;top:52px;bottom:auto;width:min(284px,22vw);display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0;pointer-events:auto;direction:ltr}'+
'.sd3-key{border:0;border-radius:16px;height:118px;font:900 30px inherit;background:linear-gradient(180deg,#FFF3CE,#E3B357);color:#2A1B04;box-shadow:0 5px 0 #8A6A1E,0 8px 16px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center}'+
'.sd3-key:active{transform:translateY(2px);box-shadow:0 3px 0 #8A6A1E,0 5px 10px rgba(0,0,0,.3)}'+
'.sd3-key.clr{grid-column:1/-1;height:58px;background:linear-gradient(180deg,#F6D6B4,#C8794A);color:#2A1206;font-size:16px;box-shadow:0 5px 0 #7E4622,0 8px 16px rgba(0,0,0,.35)}'+
/* الوضع بالطول: عمود الشمال بيتحوّل لشريط تحت اللوحة */
'@media (max-aspect-ratio: 1/1){'+
  '.sd3-top{left:0;right:0;width:auto;justify-content:center;gap:10px;top:8px}'+
  '.sd3-pad{left:12px;right:12px;width:auto;top:auto;bottom:12px;grid-template-columns:repeat(5,1fr);gap:7px}'+
  '.sd3-key{height:62px;font-size:26px;border-radius:14px}'+
  '.sd3-key.clr{grid-column:auto;height:62px;font-size:15px}'+
  '.sd3-bottom{left:12px;right:12px;width:auto;top:auto;bottom:152px;flex-direction:row;align-items:center;gap:10px}'+
  '.sd3-msg{flex:1 1 auto;font-size:12.5px;padding:7px 10px}'+
  '.sd3-btn{flex:0 0 auto;padding:10px 14px;font-size:13px}'+
  /* زرار الصوت كان راكب على مفتاح ١ — نرفعه فوق الكيبورد */
  'html body .cafe-snd,html body .cafe-sound{top:auto !important;bottom:212px !important;left:12px !important;opacity:.85 !important}'+
'}'+
'</style>';
function hudHtml(){
  return '<div class="sd3-top"><div class="sd3-pill">أخطاء <b id="sd3e">0</b></div><div class="sd3-pill">الخانة <b id="sd3s">—</b></div></div>'+
         '<div class="sd3-pad">'+[1,2,3,4,5,6,7,8,9].map(function(d){return '<button class="sd3-key" data-d="'+d+'">'+d+'</button>'}).join('')+'<button class="sd3-key clr" data-d="0">مسح</button></div>'+
         '<div class="sd3-bottom"><div class="sd3-msg" id="sd3m">اختار خانة بعدين الرقم</div>'+
         '<button class="sd3-btn" id="sd3new">لغز جديد</button></div>';
}
function paintHud(){
  if(!HUD) return;
  var e=HUD.querySelector('#sd3e'); if(e) e.textContent=S.tries;
  var s=HUD.querySelector('#sd3s'); if(s) s.textContent=S.sel<0?'—':(Math.floor(S.sel/9)+1)+'-'+(S.sel%9+1);
  var m=HUD.querySelector('#sd3m'); if(m) m.textContent=S.msg||'';
}
function tapAt(e, wrap){
  var r=wrap.getBoundingClientRect();
  var nx=((e.clientX-r.left)/r.width)*2-1, ny=-(((e.clientY-r.top)/r.height)*2-1);
  var ray=new THREE.Raycaster();
  ray.setFromCamera(new THREE.Vector2(nx,ny), B.cam);
  var hitT=ray.intersectObjects(B.tray.children,false);
  if(hitT.length && hitT[0].object.userData.digit!==undefined){ return placeDigit(hitT[0].object.userData.digit); }
  var hitC=ray.intersectObjects(B.cells.children,false);
  if(hitC.length){
    var u=hitC[0].object.userData;
    if(u && u.r!==undefined){
      S.sel=(u.r*9+u.c); S.msg=S.given[u.r][u.c]?'الخانة دي ثابتة':'اختار رقم من اللوحة';
      layout(); paintHud(); return 'sel';
    }
  }
  return 'none';
}

function mount(host){
  host.innerHTML='';
  var wrap=document.createElement('div');
  wrap.style.cssText='position:absolute;inset:0;background:#2E5A42;overflow:hidden';
  host.appendChild(wrap);
  var api=build(wrap);
  var hud=document.createElement('div'); hud.className='sd3hud'; hud.innerHTML=hudHtml(); wrap.appendChild(hud); HUD=hud;
  var st=document.createElement('style'); st.textContent=CSS; wrap.appendChild(st);
  hud.querySelector('#sd3new').addEventListener('click',function(){ newGame(); });
  [].slice.call(hud.querySelectorAll('.sd3-key')).forEach(function(b){ b.addEventListener('click',function(){ try{ placeDigit(parseInt(b.getAttribute('data-d'),10)); }catch(e){} }); });
  newGame();
  window.addEventListener('resize', onResize);
  wrap.addEventListener('pointerup', function(e){ try{ tapAt(e, wrap); }catch(err){} });
  return { destroy:function(){ window.removeEventListener('resize', onResize); api.destroy(); HUD=null; } };
}

window.Sudoku3D={
  cam:function(px,py,pz,tx,ty,tz){ try{ B.cam.position.set(px,py,pz); B.cam.lookAt(tx,ty,tz); B.cam.updateProjectionMatrix(); render(); return 1; }catch(e){ return 'e'+e.message } },
  mount:mount, build:build,
  state:function(){ return { tries:S.tries, sel:S.sel, done:S.done, msg:S.msg, g:S.g }; },
  info:function(){ return { ready:B.ready, cells:B.cells?B.cells.children.length:0, tray:B.tray?B.tray.children.length:0 }; },
  selRC:function(r,c){ S.sel=r*9+c; layout(); paintHud(); return 1; },
  put:function(d){ return placeDigit(d); },
  solveAll:function(){
    for(var r=0;r<9;r++) for(var c=0;c<9;c++){
      if(S.given[r][c]) continue;
      for(var v=1;v<=9;v++){ if(okPut(S.g,r,c,v)){ S.g[r][c]=v; break; } }
    }
    layout(); paintHud();
    return solved();
  },
  newGame:newGame
};

try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'sudoku3d', name:'سودوكو 3D',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
      tagline:'٩×٩ · لوح خشب · أرقام 3D',
      mount:mount
    });
  }
}catch(e){}
})();
