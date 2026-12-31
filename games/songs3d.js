/* تخمين الأغاني: لحن بيتعزف على أسطوانة 3D، وانت تختار اسم الأغنية. */
(function(){
'use strict';
var THREE=window.THREE, B={}, S={}, HUD={};
function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function tex(c,rx,ry){
  var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||1,ry||1); t.anisotropy=4;
  try{ if(THREE.SRGBColorSpace!==undefined) t.colorSpace=THREE.SRGBColorSpace; }catch(e){}
  return t;
}
/* نوتات: [تردد, مدة] — لحن مبسّط */
var N={ 'C4':261.63,'D4':293.66,'E4':329.63,'F4':349.23,'G4':392.00,'A4':440.00,'B4':493.88,
        'C5':523.25,'D5':587.33,'E5':659.25,'F5':698.46,'G5':783.99,'A5':880.00,'B5':987.77,
        'C6':1046.5,'A3':220.00,'G3':196.00,'F3':174.61,
        'B3':246.94,'C3':130.81,'D3':146.83,'E3':164.81,'A2':110.00,'G2':98.00,'F2':87.31,
        'C#5':554.37,'D#5':622.25,'F#4':369.99,'G#4':415.30,'A#4':466.16,'C#4':277.18,'D#4':311.13 };
var SONGS=[
  { name:'عيد ميلاد سعيد', tempo:0.30, wave:'triangle', notes:['G4','G4','A4','G4','C5','B4','G4','G4','A4','G4','D5','C5'] },
  { name:'نجمة صغيرة (توينكل)', tempo:0.34, wave:'sine', notes:['C4','C4','G4','G4','A4','A4','G4','F4','F4','E4','E4','D4','D4','C4'] },
  { name:'أجراس العيد', tempo:0.26, wave:'square', bass:'C3', notes:['E4','E4','E4','E4','E4','E4','E4','G4','C4','D4','E4'] },
  { name:'ماري والخروف', tempo:0.32, wave:'triangle', notes:['E4','D4','C4','D4','E4','E4','E4','D4','D4','D4','E4','G4','G4'] },
  { name:'أخي يعقوب', tempo:0.30, wave:'sine', notes:['C4','D4','E4','C4','C4','D4','E4','C4','E4','F4','G4','E4','F4','G4'] },
  { name:'أولد ماكدونالد', tempo:0.24, wave:'square', notes:['G4','G4','G4','D4','E4','E4','D4','B3','B3','A3','A3','G3'] },
  { name:'الصفّيف بالمركب', tempo:0.38, wave:'sine', notes:['C4','C4','C4','D4','E4','E4','D4','E4','F4','G4'] },
  { name:'لندن بريدج', tempo:0.28, wave:'triangle', notes:['G4','A4','G4','F4','E4','F4','G4','D4','E4','F4','E4','F4','G4'] },
  { name:'يانكي دودل', tempo:0.24, wave:'square', notes:['C4','C4','D4','E4','E4','D4','C4','B3','G3','A3','B3','C4','C4','B3','B3'] },
  { name:'أولد لانج ساين', tempo:0.40, wave:'sine', notes:['C4','F4','F4','F4','A4','G4','F4','G4','A4','F4','F4','A4','C5','D5'] },
  { name:'أود تو جوي', tempo:0.36, wave:'triangle', notes:['E4','E4','F4','G4','G4','F4','E4','D4','C4','C4','D4','E4','E4','D4','D4'] },
  { name:'فور إليزه', tempo:0.22, wave:'triangle', notes:['E5','D#5','E5','D#5','E5','B4','D5','C5','A4','C4','E4','A4','B4','E4','G#4','B4'] },
  { name:'المارش التركي', tempo:0.18, wave:'square', bass:'A2', notes:['B4','A4','G#4','A4','C5','B4','A4','G#4','A4','B4','C5','D5','C5','B4','A4','G#4'] },
  { name:'ويليام تل', tempo:0.20, wave:'square', notes:['B4','B4','B4','B4','B4','A4','G4','A4','B4','G4','A4','B4','D5','C5','B4'] },
  { name:'مارش الزفاف', tempo:0.30, wave:'sine', bass:'F2', notes:['C4','F4','F4','F4','G4','A4','A4','G4','A4','F4','C5','A4','F4'] },
  { name:'جرينسليفز', tempo:0.36, wave:'sine', notes:['A4','C5','D5','E5','F5','E5','D5','B4','G4','A4','B4','C5','A4','A4','G#4','A4'] },
  { name:'موسيقى صغيرة (موتسارت)', tempo:0.24, wave:'triangle', bass:'G2', notes:['G4','D4','G4','D4','G4','D4','G4','B4','D5','C5','A4','C5','B4','G4','B4','D5'] },
  { name:'يا سوزانا', tempo:0.28, wave:'square', notes:['C4','D4','E4','G4','G4','A4','G4','E4','C4','D4','E4','E4','D4','C4','D4'] },
  { name:'كليمنتاين', tempo:0.34, wave:'sine', bass:'C3', notes:['C4','C4','C4','E4','G4','G4','E4','C4','C4','E4','G4','E4','D4','C4'] },
  { name:'تهايدة برامز', tempo:0.44, wave:'sine', notes:['E4','E4','G4','E4','E4','G4','E4','G4','C5','B4','A4','A4','G4','D4','E4'] }
];
var ROUNDS=8;
var ANSWERS=null, AUDIO=null, PICKED=false, FINISHED=false;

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
  sc.fog=new THREE.Fog(0x0A1A14, 12, 34);
  var cam=new THREE.PerspectiveCamera(42, W/H, 0.1, 100);
  cam.position.set(0, 3.82, 5.60); cam.lookAt(0, 0.30, -0.25);

  sc.add(new THREE.HemisphereLight(0xFFF2D8, 0x0A1A14, 0.85));
  var d1=new THREE.DirectionalLight(0xFFF0CE, 1.8); d1.position.set(3,6,4); d1.castShadow=true;
  d1.shadow.mapSize.set(2048,2048); d1.shadow.camera.left=-5; d1.shadow.camera.right=5;
  d1.shadow.camera.top=5; d1.shadow.camera.bottom=-5; sc.add(d1);
  var d2=new THREE.DirectionalLight(0x9FD8FF, 0.5); d2.position.set(-4,3,-3); sc.add(d2);
  var spot=new THREE.PointLight(0xFFD89A, 1.1, 14); spot.position.set(0,3.4,1.2); sc.add(spot);

  /* قاعدة الترابيزة */
  var woodTex=(function(){ var S2=256,c=cv(S2,S2),g=c.getContext('2d');
    var gr=g.createLinearGradient(0,0,S2,0); gr.addColorStop(0,'#6B4A22'); gr.addColorStop(.5,'#9C6F35'); gr.addColorStop(1,'#5B3D1C');
    g.fillStyle=gr; g.fillRect(0,0,S2,S2);
    for(var i=0;i<50;i++){ g.strokeStyle='rgba(0,0,0,'+(Math.random()*0.10)+')'; g.lineWidth=1+Math.random()*2;
      g.beginPath(); g.moveTo(0,Math.random()*S2); g.bezierCurveTo(S2*.3,Math.random()*S2,S2*.7,Math.random()*S2,S2,Math.random()*S2); g.stroke(); }
    return c; })();
  var woodMat=new THREE.MeshPhysicalMaterial({ map:tex(woodTex,1,1), roughness:0.5, metalness:0.2, clearcoat:0.6, envMapIntensity:0.8 });
  var base=new THREE.Mesh(new THREE.CylinderGeometry(3.06,3.18,0.44,48), woodMat);
  base.position.y=-0.17; base.receiveShadow=true; base.castShadow=true; sc.add(base);
  var rim=new THREE.Mesh(new THREE.TorusGeometry(3.10,0.094,12,60), new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.22, metalness:0.95, envMapIntensity:1.3 }));
  rim.rotation.x=Math.PI/2; rim.position.y=0.02; sc.add(rim);

  /* الأسطوانة */
  var vinyl=new THREE.Group();
  var disc=new THREE.Mesh(new THREE.CylinderGeometry(1.99,1.99,0.14,64),
    new THREE.MeshPhysicalMaterial({ color:0x4A3524, roughness:0.30, metalness:0.32, clearcoat:1.0, clearcoatRoughness:0.08, envMapIntensity:1.1 }));
  disc.castShadow=true; vinyl.add(disc);
  var gMat=new THREE.MeshPhysicalMaterial({ color:0x4A3A28, roughness:0.32, metalness:0.85, clearcoat:0.6, envMapIntensity:1.3 });
  for(var gi=0;gi<11;gi++){
    var gr=0.75+gi*0.112;
    var g=new THREE.Mesh(new THREE.TorusGeometry(gr,0.0075,6,80), gMat);
    g.rotation.x=Math.PI/2; g.position.y=0.078; vinyl.add(g);
  }
  var sheen=new THREE.Mesh(new THREE.RingGeometry(0.77,1.90,64,1),
    new THREE.MeshBasicMaterial({ color:0x6E6E6E, transparent:true, opacity:0.10, side:THREE.DoubleSide }));
  sheen.rotation.x=-Math.PI/2; sheen.position.y=0.0755; vinyl.add(sheen);
  var label=new THREE.Mesh(new THREE.CylinderGeometry(0.63,0.63,0.03,40),
    new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.3, metalness:0.6, clearcoat:0.8 }));
  label.position.y=0.090; vinyl.add(label);
  var hole=new THREE.Mesh(new THREE.CylinderGeometry(0.05,0.05,0.10,16), new THREE.MeshBasicMaterial({ color:0x0A0A0A }));
  hole.position.y=0.09; vinyl.add(hole);
  var mark=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.012,0.05),
    new THREE.MeshPhysicalMaterial({ color:0x1B3B2A, roughness:0.35, metalness:0.3 }));
  mark.position.set(0.42,0.098,0.0); vinyl.add(mark);
  vinyl.position.y=0.11; sc.add(vinyl);

  /* ذراع التشغيل */
  var armMat=new THREE.MeshPhysicalMaterial({ color:0xD9A94C, roughness:0.22, metalness:0.95, clearcoat:0.6, envMapIntensity:1.5 });
  var pivot=new THREE.Mesh(new THREE.CylinderGeometry(0.10,0.10,0.30,20), armMat);
  pivot.position.set(2.01,0.22,-0.96); sc.add(pivot);
  var arm=new THREE.Mesh(new THREE.CylinderGeometry(0.035,0.035,1.5,12), armMat);
  arm.position.set(1.52,0.26,-0.54); arm.rotation.set(Math.PI/2*0.95,0,-0.62); sc.add(arm);
  var head=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.07,0.22), armMat);
  head.position.set(1.19,0.185,-0.10); head.rotation.y=0.45; sc.add(head);
  var stylus=new THREE.Mesh(new THREE.ConeGeometry(0.028,0.09,8), armMat);
  stylus.position.set(1.25,0.152,-0.064); sc.add(stylus);

  sc.position.y=0.70;
  B.ren=ren; B.sc=sc; B.cam=cam; B.vinyl=vinyl; B.W=W; B.H=H; B.spot=spot;
  return {ren:ren,sc:sc,cam:cam};
}

/* ===== الصوت ===== */
function actx(){
  if(!AUDIO){
    var AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return null;
    AUDIO=new AC();
  }
  if(AUDIO.state==='suspended'){ try{ AUDIO.resume(); }catch(e){} }
  return AUDIO;
}
function playMelody(notes, tempo, wave, bass){
  var ac=actx(); if(!ac) return 0;
  var t0=ac.currentTime+0.06, step=(tempo||0.34), wv=wave||'triangle';
  notes.forEach(function(n,i){
    var f=N[n]||0; if(!f) return;
    var o=ac.createOscillator(), g=ac.createGain();
    o.type=wv; o.frequency.value=f;
    var st=t0+i*step;
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(0.30, st+0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, st+step*0.92);
    o.connect(g); g.connect(ac.destination);
    o.start(st); o.stop(st+step*0.95);
  });
  if(bass){
    var bo=ac.createOscillator(), bg=ac.createGain();
    bo.type='sine'; bo.frequency.value=(N[bass]||0)||130.81;
    bg.gain.setValueAtTime(0.0001,t0);
    bg.gain.exponentialRampToValueAtTime(0.16,t0+0.05);
    bg.gain.exponentialRampToValueAtTime(0.0001,t0+notes.length*step);
    bo.connect(bg); bg.connect(ac.destination);
    bo.start(t0); bo.stop(t0+notes.length*step+0.05);
  }
  return notes.length*step;
}
function stopMelody(){ /* الأصوات قصيرة وبتقف لوحدها */ }

/* ===== اللعب ===== */
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function resetGame(){
  S={ round:0, score:0, order:shuffle(SONGS.slice()), playing:false, over:false, correct:0 };
  PICKED=false; FINISHED=false;
  if(HUD.btn) HUD.btn.style.display='none';
  nextRound();
}
function nextRound(){
  PICKED=false;
  if(S.round>=ROUNDS){ endGame(); return; }
  var song=S.order[S.round];
  var pool=SONGS.filter(function(x){ return x.name!==song.name; });
  shuffle(pool);
  var opts=shuffle([song.name, pool[0].name, pool[1].name, pool[2].name]);
  ANSWERS=song.name;
  if(HUD.round) HUD.round.textContent=(S.round+1)+' من '+ROUNDS;
  if(HUD.score) HUD.score.textContent=String(S.score);
  var box=HUD.opts; box.innerHTML='';
  opts.forEach(function(name){
    var b=document.createElement('button');
    b.className='sng-opt'; b.type='button'; b.textContent=name;
    b.addEventListener('click', function(){ answer(name, b); });
    box.appendChild(b);
  });
  say('اسمع اللحن واختار اسم الأغنية');
  setTimeout(function(){ playCurrent(); }, 260);
}
function playCurrent(){
  if(S.over) return;
  var song=S.order[S.round];
  S.playing=true;
  if(HUD.play) HUD.play.textContent='♪ بيعزف…';
  var dur=playMelody(song.notes, song.tempo, song.wave, song.bass);
  setTimeout(function(){ S.playing=false; if(HUD.play) HUD.play.textContent='♪ اسمع تاني'; }, dur*1000+120);
}
function answer(name, btn){
  if(PICKED||S.over) return;
  PICKED=true;
  var ok=(name===ANSWERS);
  var all=HUD.opts.querySelectorAll('.sng-opt');
  for(var i=0;i<all.length;i++){
    all[i].classList.remove('ok','no');
    if(all[i].textContent===ANSWERS) all[i].classList.add('ok');
    else if(all[i]===btn) all[i].classList.add('no');
  }
  if(ok){ S.score+=10; S.correct++; say('صح! +10'); }
  else { say('غلط — هي «'+ANSWERS+'»'); }
  if(HUD.score) HUD.score.textContent=String(S.score);
  S.round++;
  setTimeout(function(){ if(!S.over) nextRound(); }, 1400);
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
  if(document.getElementById('sng-css')) return;
  var st=document.createElement('style'); st.id='sng-css';
  st.textContent=[
    '.sng-root{background:radial-gradient(120% 90% at 50% 6%,#1C4433 0%,#0A1E15 62%,#06120C 100%) !important}',
    '.sng-title{position:absolute;top:12px;left:50%;transform:translateX(-50%);text-align:center;z-index:5;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:4px}',
    '.sng-title b{display:block !important;position:static !important;border:0 !important;background:none !important;padding:6px 0 !important;overflow:visible !important;height:auto !important;max-height:none !important;white-space:nowrap !important;font-size:30px;line-height:1.5;font-weight:900;letter-spacing:.5px;color:#F2D48A;text-shadow:0 2px 0 #6B4A16,0 6px 18px rgba(0,0,0,.65)}',
    '.sng-title span{display:block;position:static !important;margin-top:2px;line-height:1.4;font-size:16px;font-weight:700;color:#E8DCC0;opacity:.85}',
    '.sng-hud{position:absolute;top:10px;right:12px;display:flex;gap:8px;flex-direction:row-reverse;z-index:5;pointer-events:none}',
    '.sng-pill{background:linear-gradient(180deg,rgba(18,40,30,.94),rgba(6,18,12,.96));border:2px solid #D9A94C;border-radius:14px;',
    'padding:7px 14px;color:#F7F1DF;font:700 20px/1.2 Tajawal,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.55);min-width:92px;text-align:center}',
    '.sng-pill b{color:#F2C766;font-size:23px}',
    '.sng-pill small{display:block;font:700 12px/1.3 Tajawal,system-ui,sans-serif;color:#9FC4AE}',
    '.sng-opts{position:absolute;left:50%;transform:translateX(-50%);bottom:26px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;z-index:6;width:min(760px,94%);box-sizing:border-box}',
    '.sng-opts button{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;box-sizing:border-box}',
    '.sng-opt{border:2px solid #D9A94C;border-radius:16px;padding:12px 16px;cursor:pointer;',
    'background:linear-gradient(180deg,#1C4231,#0A2018);color:#F7F1DF;font:800 19px/1.25 Tajawal,system-ui,sans-serif;',
    'box-shadow:0 8px 20px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.10)}',
    '.sng-opt:hover{background:linear-gradient(180deg,#245039,#0E2A1E)}',
    '.sng-opt.ok{background:linear-gradient(180deg,#E3B65C,#B8862F);color:#241703;border-color:#FFE9B0}',
    '.sng-opt.no{background:linear-gradient(180deg,#8E2230,#4A1018);border-color:#E23B45}',
    '.sng-msg{position:absolute;left:50%;transform:translateX(-50%);bottom:166px;background:linear-gradient(180deg,rgba(18,40,30,.95),rgba(6,18,12,.97));',
    'border:2px solid #D9A94C;border-radius:16px;padding:9px 22px;color:#F7F1DF;font:700 20px/1.3 Tajawal,system-ui,sans-serif;',
    'box-shadow:0 8px 24px rgba(0,0,0,.6);z-index:6;white-space:nowrap}',
    '.sng-play{position:absolute;left:50%;transform:translateX(-50%);top:82px;min-width:170px;text-align:center;border:2px solid #D9A94C;border-radius:14px;',
    'background:linear-gradient(180deg,#245039,#0E2A1E);color:#F7F1DF;font:800 17px/1.2 Tajawal,system-ui,sans-serif;padding:8px 20px;cursor:pointer;z-index:7}',
    '.sng-again{position:absolute;left:50%;transform:translateX(-50%);bottom:250px;background:linear-gradient(180deg,#E3B65C,#B8862F);',
    'border:2px solid #FFE9B0;border-radius:14px;padding:10px 28px;color:#241703;font:800 19px/1.2 Tajawal,system-ui,sans-serif;cursor:pointer;display:none;z-index:8}'
  ].join('');
  document.head.appendChild(st);
}
function mount(host){
  ensureCSS();
  var root=document.createElement('div');
  root.className='sng-root';
  root.style.cssText='position:fixed;top:0;left:0;width:100vw;height:100vh;z-index:9999;direction:rtl;touch-action:manipulation;overflow:hidden';
  document.body.appendChild(root);
  var w=document.createElement('div'); w.style.cssText='position:absolute;inset:0'; root.appendChild(w);
  var built=build(w); if(!built){ root.remove(); return null; }
  var hud=document.createElement('div'); hud.className='sng-hud';
  hud.innerHTML='<div class="sng-pill"><small>الجولة</small><b id="sng-round">1 من 8</b></div>'+
                '<div class="sng-pill"><small>النقاط</small><b id="sng-score">0</b></div>';
  w.appendChild(hud);
  HUD.round=document.getElementById('sng-round'); HUD.score=document.getElementById('sng-score');
  var msg=document.createElement('div'); msg.className='sng-msg'; w.appendChild(msg); HUD.msg=msg;
  var play=document.createElement('button'); play.className='sng-play'; play.textContent='♪ اسمع اللحن';
  w.appendChild(play); HUD.play=play;
  play.addEventListener('click', function(){ playCurrent(); });
  var opts=document.createElement('div'); opts.className='sng-opts'; w.appendChild(opts); HUD.opts=opts;
  var btn=document.createElement('button'); btn.className='sng-again'; btn.textContent='اللعبة تاني';
  w.appendChild(btn); HUD.btn=btn;
  btn.addEventListener('click', function(){ resetGame(); });

  window.addEventListener('resize', onResize);
  resetGame();
  var prev=0;
  function loop(ts){
    B.raf=requestAnimationFrame(loop);
    var t=ts/1000, dt=prev?Math.min(0.05,t-prev):0.016; prev=t;
    if(B.vinyl) B.vinyl.rotation.y += dt*(S.playing?2.6:0.35);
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
      id:'songs3d', name:'تخمين الأغاني',
      art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5v5"/></svg>',
      tagline:'اسمع اللحن · 8 جولات · 60 من 80 تفوز',
      mount:mount
    });
  }
}catch(e){}
})();
