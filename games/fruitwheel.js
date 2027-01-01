/* عجلة الفواكه: صورة عجلة حقيقية بتلف، والفاكهة الرابحة بتتحدد بالزاوية. */
(function(){
'use strict';
/* ترتيب الفواكه في صورة العجلة (مع عقارب الساعة من المؤشر فوق): */
var FRUITS = [
  { name:'تفاح',    img:'apple' },
  { name:'برتقال',  img:'orange' },
  { name:'عملات',   img:'assets/v2/fruit-wheel/prize-coins.png', prize:true },
  { name:'موز',     img:'banana' },
  { name:'عنب',     img:'grapes' },
  { name:'هدية',    img:'assets/v2/fruit-wheel/prize-gift.png', prize:true },
  { name:'فراولة',  img:'strawberry' },
  { name:'بطيخ',    img:'watermelon' },
  { name:'تاج',     img:'assets/v2/fruit-wheel/prize-crown.png', prize:true },
  { name:'كرز',     img:'cherry' },
  { name:'أناناس',  img:'pineapple' },
  { name:'نجمة',    img:'assets/v2/fruit-wheel/prize-star.png', prize:true }
];
/* the new wheel is drawn with its first segment centred half a step past the top */
var WHEEL_OFFSET = 15;
var STEP = 360 / FRUITS.length;
var CSS = `
.fw-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(165deg,#3A2110 0%,#241207 48%,#150B04 100%) !important;color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif;overflow:hidden}
.fw-root::before{content:'';position:absolute;inset:0;background:radial-gradient(80% 70% at 50% 12%,rgba(255,214,120,.22),rgba(255,214,120,0) 62%);z-index:0}
.fw-top{position:relative;z-index:1;display:flex;align-items:center;gap:8px;padding:10px 12px 6px;flex:0 0 auto}
.fw-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:6px 13px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.fw-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#F6EEDC;line-height:1.6;padding:3px 14px;margin-top:6px;overflow:visible;background:rgba(58,33,16,.78);border:1px solid rgba(243,197,106,.5);border-radius:999px}
.fw-main{position:relative;z-index:1;flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;align-items:stretch;gap:10px;padding:0 10px 10px;min-height:0}
.fw-stage{flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding-top:6px}
.fw-wrap{position:relative;height:100%;width:auto;max-height:100%;max-width:100%;aspect-ratio:1/1;display:block;margin:0 auto}
.fw-wheel{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;
  transition:transform 4s cubic-bezier(.1,.72,.06,1);will-change:transform;
  filter:drop-shadow(0 14px 26px rgba(0,0,0,.65))}
.fw-pin{position:absolute;left:50%;top:-7%;height:8%;width:auto;transform:translateX(-50%);pointer-events:none;z-index:3;filter:drop-shadow(0 3px 6px rgba(0,0,0,.6))}
.fw-side{flex:0 0 auto;display:flex;flex-direction:row;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;row-gap:9px;padding:8px 10px;border-radius:16px;overflow:visible;background:linear-gradient(180deg,rgba(255,233,168,.10),rgba(0,0,0,.34));border:1px solid rgba(243,197,106,.30)}
.fw-res{display:flex;align-items:center;justify-content:center;gap:8px;min-height:38px;padding:2px 6px;border:0;flex:1 1 auto;min-width:0;order:2}
.fw-res img{width:38px;height:38px;object-fit:contain}
.fw-res .t{font:900 15px 'Tajawal',sans-serif;color:#FFE9A8}
.fw-hist{display:none}
.fw-hist-lbl{font:800 11px 'Tajawal',sans-serif;color:#A79877;padding-bottom:2px}
.fw-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 2px;border-bottom:1px dashed rgba(243,197,106,.16);font:800 12.5px 'Tajawal',sans-serif;color:#FFE9A8}
.fw-row .t{font:800 11px 'Tajawal',sans-serif;color:#A79877;letter-spacing:.5px}
.fw-fruits{display:flex;flex-direction:row;flex-wrap:wrap;gap:5px;flex:1 1 100%;min-width:0;padding:0;justify-content:center;row-gap:5px;order:1}
.fw-fruit{flex:0 0 auto;width:36px;height:36px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:9px;background:rgba(255,255,255,.05);border:1px solid rgba(243,197,106,.14);color:#EADFC2}
.fw-fruit img{width:26px;height:26px;object-fit:contain}
.fw-fruit span{display:none}
.fw-btn{margin:0;flex:0 0 auto;order:3;border:0;border-radius:14px;padding:12px 26px;font:900 15px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.fw-btn:disabled{opacity:.6}

/* shared: the cafe scene behind every game screen */
.fw-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;
function inject(){ if (document.getElementById('fw-css')) return; var s=document.createElement('style'); s.id='fw-css'; s.textContent=CSS; document.head.appendChild(s); }
var S = { el:null, angle:0, spinning:false, hist:[] };

function renderHist(){
  var hist = S.histEl; if (!hist) return;
  hist.innerHTML = '';
  var lbl = document.createElement('div'); lbl.className='fw-hist-lbl'; lbl.textContent='آخر اللفات';
  hist.appendChild(lbl);
  if (!S.hist.length){
    var e=document.createElement('div'); e.className='fw-row'; e.style.opacity='.55';
    e.innerHTML='<span>لسه مفيش لفات</span><span class="t">—</span>';
    hist.appendChild(e); return;
  }
  S.hist.forEach(function(h){
    var row=document.createElement('div'); row.className='fw-row';
    var n=document.createElement('span'); n.textContent=h.name;
    var t=document.createElement('span'); t.className='t'; t.textContent=h.t;
    row.appendChild(n); row.appendChild(t); hist.appendChild(row);
  });
}

function mount(host, ctx){
  inject();
  var root=document.createElement('div'); root.className='fw-root'; S.el=root;
  var top=document.createElement('div'); top.className='fw-top';
  var back=document.createElement('button'); back.className='fw-back'; back.textContent='رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm=document.createElement('div'); nm.className='fw-name'; nm.textContent='عجلة الفواكه';
  top.appendChild(back); top.appendChild(nm);

  var main=document.createElement('div'); main.className='fw-main';
  var stage=document.createElement('div'); stage.className='fw-stage';
  var wrap=document.createElement('div'); wrap.className='fw-wrap';
  var wheel=document.createElement('img'); wheel.className='fw-wheel'; wheel.src='assets/v2/fruit-wheel/fruit-wheel-12.png'; wheel.alt='';
  wrap.appendChild(wheel);
  var pin=document.createElement('img'); pin.className='fw-pin'; pin.src='assets/v2/fruit-wheel/wheel-pointer.png'; pin.alt='';
  wrap.appendChild(pin);
  stage.appendChild(wrap);

  var side=document.createElement('div'); side.className='fw-side';
  var res=document.createElement('div'); res.className='fw-res';
  var resTxt=document.createElement('div'); resTxt.className='t'; resTxt.textContent='دوس لُف وشوف فاكهتك';
  res.appendChild(resTxt);
  var hist=document.createElement('div'); hist.className='fw-hist'; S.histEl=hist; renderHist();
  var fr=document.createElement('div'); fr.className='fw-fruits';
  FRUITS.forEach(function(f){
    var d=document.createElement('div'); d.className='fw-fruit';
    if (f.img){ var im=document.createElement('img'); im.src=(f.img.indexOf('assets/')===0? f.img : 'assets/fruit/'+f.img+'.webp'); im.alt=''; d.appendChild(im); }
    var nm2=document.createElement('span'); nm2.textContent=f.name; d.appendChild(nm2);
    fr.appendChild(d);
  });
  side.appendChild(fr);
  var spin=document.createElement('button'); spin.className='fw-btn'; spin.textContent='لُف العجلة';
  side.appendChild(res); side.appendChild(hist); side.appendChild(spin);
  main.appendChild(stage); main.appendChild(side);
  root.appendChild(top); root.appendChild(main);
  host.appendChild(root);

  spin.addEventListener('click', function(){
    if (S.spinning) return;
    S.spinning = true; spin.disabled = true;
    var idx = Math.floor(Math.random()*FRUITS.length);
    /* الفاكهة idx تبقى تحت المؤشر: الصورة تدور R بحيث R ≡ -idx*STEP */
    var want = ((-idx*STEP - WHEEL_OFFSET) % 360 + 360) % 360;
    var cur = ((S.angle % 360) + 360) % 360;
    var delta = ((want - cur) % 360 + 360) % 360;
    S.angle += 1440 + delta;
    wheel.style.transform = 'rotate(' + S.angle + 'deg)';
    /* the wheel ticking past the pointer: a click every time a segment goes by, slower
       as it winds down, which is what makes a spin sound like a spin */
    (function(){
      var n = 0, total = 22;
      function tick(){
        if (!S.spinning) return;
        try { if (window.CafeAudio) CafeAudio.sfx(n % 3 === 0 ? 'tap' : 'flip'); } catch(e){}
        n++;
        if (n < total) setTimeout(tick, 90 + n * 9);
      }
      tick();
    })();
    res.innerHTML = ''; resTxt.textContent='بتلف…'; res.appendChild(resTxt);
    setTimeout(function(){
      S.spinning=false; spin.disabled=false;
      var f = FRUITS[idx];
      res.innerHTML = '';
      if (f.img){ var im=document.createElement('img'); im.src=(f.img.indexOf('assets/')===0? f.img : 'assets/fruit/'+f.img+'.webp'); im.alt=''; res.appendChild(im); }
      var t=document.createElement('div'); t.className='t'; t.textContent='طلعت '+f.name;
      res.appendChild(t);
      var d0=new Date(), hh=d0.getHours(), mm=d0.getMinutes();
      var tt=(hh<10?'0'+hh:hh)+':'+(mm<10?'0'+mm:mm);
      S.hist.unshift({name:f.name, t:tt}); S.hist=S.hist.slice(0,6); renderHist();
      try { if (window.CafeAudio) CafeAudio.sfx('coin'); } catch(e){}
    }, 4100);
  });
}

window.CafeGames.register({
  id: 'fruitwheel',
  name: 'عجلة الفواكه',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/></svg>',
  tagline: 'عجلة تمانية فواكه',
  mount: mount
});
window.FruitWheelGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
