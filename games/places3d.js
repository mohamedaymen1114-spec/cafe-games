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
  {slug:'eiffel-tower',           name:'برج إيفل'},
  {slug:'big-ben-clock-tower',    name:'بيج بن'},
  {slug:'tower-bridge',           name:'جسر البرج'},
  {slug:'roman-colosseum',        name:'الكولوسيوم'},
  {slug:'leaning-tower-of-pisa',  name:'برج بيزا المائل'},
  {slug:'egyptian-stone-pyramid', name:'الهرم'},
  {slug:'great-sphinx-statue',    name:'أبو الهول'},
  {slug:'taj-mahal',              name:'تاج محل'},
  {slug:'statue-of-liberty',      name:'تمثال الحرية'},
  {slug:'brooklyn-bridge',        name:'جسر بروكلين'},
  {slug:'hagia-sophia',           name:'آيا صوفيا'},
  {slug:'blue-mosque',            name:'المسجد الأزرق'},
  {slug:'neuschwanstein-castle',  name:'قلعة نويشفانشتاين'},
  {slug:'notre-dame-cathedral',   name:'كاتدرائية نوتردام'},
  {slug:'arc-de-triomphe',        name:'قوس النصر'},
  {slug:'buckingham-palace',      name:'قصر باكنغهام'},
  {slug:'parthenon-temple',       name:'البارثينون'},
  {slug:'machu-picchu-ruins',     name:'ماتشو بيتشو'},
  {slug:'forbidden-city-gate',    name:'بوابة المدينة المحرمة'},
  {slug:'temple-of-heaven',       name:'معبد السماء'}
];
var MODELS={}, LOADING={}, TARGET=4.3;

function parseGLB(buf){
  var dv=new DataView(buf), len=dv.getUint32(8,true), off=12, json=null, bin=null;
  while(off<len){
    var clen=dv.getUint32(off,true), ct=dv.getUint32(off+4,true); off+=8;
    if(ct===0x4E4F534A) json=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,off,clen)));
    else if(ct===0x004E4942) bin=buf.slice(off,off+clen);
    off+=clen;
  }
  return {json:json,bin:bin};
}
function accArr(G,idx){
  var acc=G.json.accessors[idx], bv=G.json.bufferViews[acc.bufferView];
  var CT=acc.componentType, Type=acc.type;
  var num={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[Type]||3;
  var Arr=CT===5126?Float32Array:(CT===5123?Uint16Array:(CT===5125?Uint32Array:Uint8Array));
  var sz=CT===5126?4:(CT===5123?2:(CT===5125?4:1));
  var stride=bv.byteStride||(num*sz);
  var base=(bv.byteOffset||0)+(acc.byteOffset||0);
  var dv=new DataView(G.bin);
  if(stride===num*sz){
    var out=new Arr(acc.count*num);
    for(var i=0;i<acc.count*num;i++){
      var o=base+i*sz;
      out[i]=Arr===Float32Array?dv.getFloat32(o,true):(Arr===Uint16Array?dv.getUint16(o,true):(Arr===Uint32Array?dv.getUint32(o,true):dv.getUint8(o)));
    }
    return out;
  }
  var out2=new Arr(acc.count*num);
  for(var k=0;k<acc.count;k++) for(var c=0;c<num;c++){
    var o2=base+k*stride+c*sz;
    out2[k*num+c]=Arr===Float32Array?dv.getFloat32(o2,true):(Arr===Uint16Array?dv.getUint16(o2,true):(Arr===Uint32Array?dv.getUint32(o2,true):dv.getUint8(o2)));
  }
  return out2;
}
function geoFromGLB(G){
  var mesh=G.json.meshes[0], prim=mesh.primitives[0];
  var g=new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(accArr(G,prim.attributes.POSITION),3));
  if(prim.indices!=null) g.setIndex(new THREE.BufferAttribute(accArr(G,prim.indices),1));
  g.computeVertexNormals();
  g.computeBoundingBox();
  return g;
}
function placeMesh(slug){
  var geo=MODELS[slug];
  if(!geo) return null;
  var bb=geo.boundingBox, h=bb.max.y-bb.min.y, cx=(bb.max.x+bb.min.x)/2, cz=(bb.max.z+bb.min.z)/2;
  var w=bb.max.x-bb.min.x, d=bb.max.z-bb.min.z;
  var k=TARGET/Math.max(h,Math.max(w,d));
  B.fitH=h*k; B.fitR=Math.max(w,d)*k;
  var m=new THREE.Mesh(geo, STONE);
  m.scale.set(k,k,k);
  m.position.set(-cx*k, -bb.min.y*k, -cz*k);
  m.castShadow=true; m.receiveShadow=true;
  return m;
}
function loadPlace(slug, cb){
  if(MODELS[slug]){ cb(MODELS[slug]); return; }
  if(LOADING[slug]){ LOADING[slug].push(cb); return; }
  LOADING[slug]=[cb];
  var url='assets/models/places/'+slug+'.glb';
  fetch(url).then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.arrayBuffer(); })
    .then(function(buf){
      var G=parseGLB(buf); MODELS[slug]=geoFromGLB(G);
      var q=LOADING[slug]||[]; delete LOADING[slug];
      q.forEach(function(f){ try{ f(MODELS[slug]); }catch(e){} });
    })
    .catch(function(e){ MODELS[slug]=null; var q=LOADING[slug]||[]; delete LOADING[slug]; q.forEach(function(f){ try{ f(null); }catch(er){} }); });
}
var ROUNDS=8, ANSWERS=null, PICKED=false;

function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }

function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){ var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); try{ t.colorSpace=THREE.SRGBColorSpace; }catch(e){} return t; }

function skyTex(){
  var W=1024,H=512,c=cv(W,H),g=c.getContext('2d');
  var gr=g.createLinearGradient(0,0,0,H);
  gr.addColorStop(0,'#E2835C'); gr.addColorStop(0.30,'#EDA678');
  gr.addColorStop(0.55,'#F3C48D'); gr.addColorStop(0.74,'#F6DCAE'); gr.addColorStop(0.88,'#F8E9C8'); gr.addColorStop(1,'#EFDDB4');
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

  var ground=new THREE.Mesh(new THREE.CylinderGeometry(26,26.4,0.5,64), mat(0xC9A96B,0.95,0.02,0.04));
  ground.position.y=-0.42; ground.receiveShadow=true; sc.add(ground);
  /* شمس غاربة + كثبان على خط الأفق */
  var sunTex=(function(){ var N=256,c2=cv(N,N),g2=c2.getContext('2d');
    var rg=g2.createRadialGradient(N/2,N/2,0,N/2,N/2,N/2);
    rg.addColorStop(0,'rgba(255,246,220,1)'); rg.addColorStop(0.18,'rgba(255,235,190,0.95)');
    rg.addColorStop(0.34,'rgba(255,214,150,0.45)'); rg.addColorStop(0.62,'rgba(255,200,140,0.14)');
    rg.addColorStop(1,'rgba(255,190,130,0)');
    g2.fillStyle=rg; g2.fillRect(0,0,N,N); return c2; })();
  var sun=new THREE.Sprite(new THREE.SpriteMaterial({ map:tex(sunTex,1,1), transparent:true, depthWrite:false }));
  sun.scale.set(16,16,1); sun.position.set(-12,4.2,-30); sc.add(sun);
  var duneMat=mat(0xD8B77A,1.0,0.0,0.001), duneMat2=mat(0xC09A5E,1.0,0.0,0.001);
  [[-16,-26,17,2.6,7,0],[4,-30,21,3.2,8,1],[19,-24,15,2.2,6,0],[-6,-34,24,2.0,9,1]].forEach(function(d){
    var du=new THREE.Mesh(new THREE.SphereGeometry(1,26,14), d[5]?duneMat2:duneMat);
    du.scale.set(d[2],d[3],d[4]); du.position.set(d[0],-0.4,d[1]); du.receiveShadow=true; sc.add(du);
  });

  B.ren=ren; B.sc=sc; B.cam=cam; B.W=W; B.H=H;
  return {ren:ren,sc:sc,cam:cam};
}

function clearPlace(){ if(GROUP){ B.sc.remove(GROUP); GROUP=null; } }
function baseDisc(){
  var g=new THREE.Group();
  var R=Math.max(1.35,(B.fitR||3)*0.42);
  var b=new THREE.Mesh(new THREE.CylinderGeometry(R,R*1.06,0.26,44), new THREE.MeshPhysicalMaterial({ color:0xF7EAD0, roughness:0.95, metalness:0.0, emissive:0x8A7550, emissiveIntensity:0.55 }));
  b.position.y=-0.10; b.castShadow=true; g.add(b);
  var r=new THREE.Mesh(new THREE.TorusGeometry(R+0.02,0.06,10,52), GOLD);
  r.rotation.x=Math.PI/2; r.position.y=0.02; g.add(r);
  return g;
}
function showPlace(p, retry){
  clearPlace();
  GROUP=new THREE.Group();
  var m=placeMesh(p.slug);
  if(m){ GROUP.add(m); }
  else if(MODELS[p.slug]===undefined){
    if(!retry) say('بنجهّز المكان…');
    loadPlace(p.slug, function(){ if(S.cur===p) showPlace(p,1); });
  }
  GROUP.add(baseDisc());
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
  ANSWERS=place.name; S.cur=place;
  if(HUD.round) HUD.round.textContent=(S.round+1)+' من '+ROUNDS;
  if(HUD.score) HUD.score.textContent=String(S.score);
  showPlace(place);
  var nx=S.order[S.round+1]; if(nx) loadPlace(nx.slug, function(){});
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
    HUD.opts.style.opacity='0.45';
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
    '.plc-msg{position:absolute;left:50%;transform:translateX(-50%);top:14px;z-index:6;background:linear-gradient(180deg,#123024,#08170F);border:2px solid #C9A24A;border-radius:14px;padding:10px 26px;color:#F6E7C2;font-size:20px;font-weight:800;box-shadow:0 8px 22px rgba(0,0,0,.55)}',
    '.plc-opts{position:absolute;left:50%;transform:translateX(-50%);bottom:18px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;z-index:6;width:min(820px,94%);box-sizing:border-box}',
    '.plc-opts button{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-sizing:border-box}',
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
    B.cam.position.x=Math.sin(a)*9.6;
    B.cam.position.z=Math.cos(a)*9.6;
    var fh=B.fitH||3;
    B.cam.position.y=Math.max(2.1,fh*0.55)+Math.sin((t-t0)*0.5)*0.16;
    B.cam.lookAt(0,fh*0.36,0);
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
  B.ren.setSize(W,H,false); var _A=(W>0&&H>0)?(W/H):1.6; if(!isFinite(_A)||_A<=0)_A=1.6;
    var _base=B.cam.userData._fov||B.cam.fov; B.cam.userData._fov=_base;
    B.cam.fov=(_A<1.0)?Math.min(78, 2*Math.atan(Math.tan(_base*Math.PI/360)*1.0/_A)*180/Math.PI):_base;
    B.cam.aspect=_A; B.cam.updateProjectionMatrix();
}
try{
  if(window.CafeGames && CafeGames.register){
    CafeGames.register({
      id:'places3d', name:'خمّن المكان',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
      tagline:'معالم 3D · 8 جولات · 60 من 80 تفوز',
      mount:mount
    });
  }
}catch(e){}
})();
