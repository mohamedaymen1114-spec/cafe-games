/* عجلة الحظ: عجلة ٨ أقسام مرسومة على كانفس — جوايز مختلفة عن عجلة الفواكه. */
(function(){
'use strict';
var SEGS = [
  { label:'+50',        kind:'coins',  c1:'#F3C56A', c2:'#B8791E', ink:'#2A1708' },
  { label:'هدية',       kind:'gift',   c1:'#7FD3A0', c2:'#2E7D54', ink:'#08281A' },
  { label:'+20',        kind:'coins',  c1:'#E8DCC0', c2:'#A98B54', ink:'#2A1708' },
  { label:'حظ سعيد',    kind:'luck',   c1:'#8EC7E8', c2:'#2C6E96', ink:'#04202E' },
  { label:'+100',       kind:'coins',  c1:'#FFE1A0', c2:'#C98A16', ink:'#2A1708' },
  { label:'جولة زيادة', kind:'extra',  c1:'#C9A6E8', c2:'#6B3E96', ink:'#1C0A2A' },
  { label:'+75',        kind:'coins',  c1:'#F0CFA0', c2:'#9C6420', ink:'#2A1708' },
  { label:'×2',         kind:'double', c1:'#F39C9C', c2:'#A33232', ink:'#2A0A0A' }
];
var STEP = 360 / SEGS.length;
var S = { angle:0, spinning:false, hist:[], spins:0 };

var CSS = `
.wl-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(170deg,#0F2A1C 0%,#0A1C13 46%,#06110C 100%) !important;color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif;overflow:hidden}
.wl-root::before{content:'';position:absolute;inset:0;background:radial-gradient(75% 60% at 50% 6%,rgba(243,197,106,.20),rgba(243,197,106,0) 64%);z-index:0;pointer-events:none}
.wl-top{position:relative;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 12px 4px;flex:0 0 auto}
.wl-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#F6EEDC;background:rgba(9,26,18,.8);border:1px solid rgba(243,197,106,.5);border-radius:999px;padding:4px 16px}
.wl-main{position:relative;z-index:1;flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:6px;padding:0 12px 10px;min-height:0}
.wl-stage{position:relative;width:100%;max-width:330px;aspect-ratio:1/1;margin:2px auto 0;flex:0 0 auto}
.wl-wheel{position:absolute;inset:0;transition:transform 4.1s cubic-bezier(.15,.75,.12,1)}
.wl-wheel canvas{width:100%;height:100%;display:block;filter:drop-shadow(0 12px 22px rgba(0,0,0,.55))}
.wl-hub{position:absolute;left:50%;top:50%;width:19%;height:19%;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(circle at 36% 32%,#FFF3D2,#E0B15A 52%,#8A5F1C 100%);border:2px solid rgba(58,33,16,.55);z-index:3;
  box-shadow:0 4px 10px rgba(0,0,0,.5),inset 0 -3px 6px rgba(120,80,20,.6)}
.wl-pin{position:absolute;left:50%;top:-6px;transform:translateX(-50%);width:0;height:0;z-index:4;
  border-left:13px solid transparent;border-right:13px solid transparent;border-top:22px solid #F3C56A;
  filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
.wl-res{min-height:46px;display:flex;align-items:center;justify-content:center;text-align:center;
  font:900 17px 'Tajawal',sans-serif;color:#FFE9B8;padding:4px 10px}
.wl-res b{color:#FFF3D2}
.wl-hist{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;min-height:22px}
.wl-h{font:800 11px 'Tajawal',sans-serif;color:#0B1F14;background:linear-gradient(180deg,#F3C56A,#D9A94C);
  border-radius:999px;padding:3px 9px;box-shadow:0 2px 0 #8A5F1C}
.wl-btn{width:100%;max-width:330px;margin:2px auto 0;border:0;border-radius:14px;padding:13px 0;
  font:900 16px 'Tajawal',sans-serif;color:#2A1708;background:linear-gradient(180deg,#FFE0A8,#D9A94C);
  box-shadow:0 5px 0 #8A5F1C,0 10px 20px rgba(0,0,0,.4);cursor:pointer}
.wl-btn:disabled{filter:grayscale(.35) brightness(.85)}
.wl-note{font:700 11.5px 'Tajawal',sans-serif;color:rgba(243,197,106,.75);text-align:center;padding:0 14px}
`;

function inject(){ if(document.getElementById('wl-css')) return; var s=document.createElement('style'); s.id='wl-css'; s.textContent=CSS; document.head.appendChild(s); }

function drawWheel(cv){
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var size = 640;
  cv.width = size*dpr; cv.height = size*dpr;
  var g = cv.getContext('2d');
  g.setTransform(dpr,0,0,dpr,0,0);
  var R = size/2, cx = R, cy = R;
  g.clearRect(0,0,size,size);
  for (var i=0;i<SEGS.length;i++){
    var a0 = (i*STEP - 90 - STEP/2) * Math.PI/180;
    var a1 = a0 + STEP*Math.PI/180;
    var s = SEGS[i];
    var grad = g.createRadialGradient(cx, cy, R*0.18, cx, cy, R);
    grad.addColorStop(0, s.c1); grad.addColorStop(1, s.c2);
    g.beginPath(); g.moveTo(cx,cy); g.arc(cx,cy,R-6,a0,a1); g.closePath();
    g.fillStyle = grad; g.fill();
    g.strokeStyle = 'rgba(58,33,16,.55)'; g.lineWidth = 3; g.stroke();
    /* label */
    g.save();
    g.translate(cx,cy);
    g.rotate(a0 + (a1-a0)/2);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillStyle = s.ink;
    g.font = '900 34px Tajawal, Cairo, sans-serif';
    g.fillText(s.label, R-42, 0);
    g.restore();
  }
  /* rim */
  g.beginPath(); g.arc(cx,cy,R-6,0,Math.PI*2);
  g.lineWidth = 12; g.strokeStyle = 'rgba(243,197,106,.95)'; g.stroke();
  g.beginPath(); g.arc(cx,cy,R-13,0,Math.PI*2);
  g.lineWidth = 3; g.strokeStyle = 'rgba(58,33,16,.5)'; g.stroke();
}

function mount(host){
  inject();
  var root = document.createElement('div'); root.className='wl-root';
  var top = document.createElement('div'); top.className='wl-top';
  top.appendChild(document.createElement('span'));
  var nm = document.createElement('div'); nm.className='wl-name'; nm.textContent='عجلة الحظ';
  top.appendChild(nm); top.appendChild(document.createElement('span'));

  var main = document.createElement('div'); main.className='wl-main';
  var stage = document.createElement('div'); stage.className='wl-stage';
  var pin = document.createElement('div'); pin.className='wl-pin';
  var wheel = document.createElement('div'); wheel.className='wl-wheel';
  var cv = document.createElement('canvas');
  wheel.appendChild(cv);
  var hub = document.createElement('div'); hub.className='wl-hub';
  stage.appendChild(wheel); stage.appendChild(hub); stage.appendChild(pin);

  var res = document.createElement('div'); res.className='wl-res';
  var hist = document.createElement('div'); hist.className='wl-hist';
  var spin = document.createElement('button'); spin.className='wl-btn'; spin.type='button'; spin.textContent='لُف العجلة';
  var note = document.createElement('div'); note.className='wl-note'; note.textContent='8 أقسام · لفّة مجانية كل مرة';

  main.appendChild(stage); main.appendChild(res); main.appendChild(hist); main.appendChild(spin); main.appendChild(note);
  root.appendChild(top); root.appendChild(main);
  host.appendChild(root);

  drawWheel(cv);
  res.textContent = 'جرّب حظك';

  function renderHist(){
    hist.innerHTML='';
    S.hist.slice(0,5).forEach(function(h){ var s=document.createElement('span'); s.className='wl-h'; s.textContent=h; hist.appendChild(s); });
  }

  spin.addEventListener('click', function(){
    if (S.spinning) return;
    S.spinning = true; spin.disabled = true;
    var idx = Math.floor(Math.random()*SEGS.length);
    /* القسم idx يبقى تحت المؤشر اللي فوق */
    var want = ((-idx*STEP) % 360 + 360) % 360;
    var cur = ((S.angle % 360) + 360) % 360;
    var delta = ((want - cur) % 360 + 360) % 360;
    S.angle += 360*4 + delta;
    wheel.style.transform = 'rotate(' + S.angle + 'deg)';
    res.textContent = 'بتلف…';
    try { if (window.CafeAudio) CafeAudio.sfx('tap'); } catch(e){}
    setTimeout(function(){
      S.spinning = false; spin.disabled = false; S.spins++;
      var s = SEGS[idx];
      res.innerHTML = '';
      var b = document.createElement('b'); b.textContent = s.label;
      res.appendChild(document.createTextNode('طلعت ')); res.appendChild(b);
      S.hist.unshift(s.label); S.hist = S.hist.slice(0,5); renderHist();
      try { if (window.CafeAudio) CafeAudio.sfx('coin'); } catch(e){}
    }, 4200);
  });
}

window.CafeGames.register({
  id:'wheelluck',
  name:'عجلة الحظ',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 3l3 6-3 3-3-3z"/><path d="M12 21l-3-6 3-3 3 3z"/></svg>',
  tagline:'8 أقسام · جوايز وحظ',
  mount: mount
});
window.WheelLuckGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
