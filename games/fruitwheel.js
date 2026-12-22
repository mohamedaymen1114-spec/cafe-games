/* عجلة الفواكه: a wheel of eight fruits, one tap, one result. the wheel is drawn from
   the app's own palette — no borrowed art, no coins moving in this round. */
(function(){
'use strict';
var SLICES = [
  { name:'فراولة', color:'#C0392B' },
  { name:'ليمون',  color:'#C9A227' },
  { name:'عنب',    color:'#6C4FA8' },
  { name:'برتقال', color:'#C26B1E' },
  { name:'كيوي',   color:'#3F9E6B' },
  { name:'خوخ',    color:'#B4537A' },
  { name:'مانجو',  color:'#D08A1E' },
  { name:'بطيخ',   color:'#2F7A50' }
];
var CSS = `
.fw-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.fw-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.fw-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.fw-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.fw-stage{flex:0 0 auto;display:flex;align-items:flex-start;justify-content:center;position:relative;padding:4px 0 0}
.fw-wrap{position:relative;display:block}
.fw-wheel{position:relative;width:calc(100vw - 24px);max-width:366px;aspect-ratio:1/1;border-radius:50%;
  border:6px solid #E0A63A;box-shadow:0 18px 40px rgba(0,0,0,.6),inset 0 0 0 3px rgba(255,233,168,.35);
  transition:transform 3.4s cubic-bezier(.12,.72,.06,1)}
.fw-slice{position:absolute;inset:0;clip-path:polygon(50% 50%, 100% 50%, 100% 0);display:flex;justify-content:center}
.fw-lbl{position:absolute;top:6px;left:50%;transform:translateX(-50%);font:900 10.5px 'Tajawal',sans-serif;color:#12210F}
.fw-hub{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px 0 0 -26px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#FFF0B8,#D9A03C 72%);display:grid;place-items:center;
  font:900 11px 'Tajawal',sans-serif;color:#2A1B04;box-shadow:0 4px 10px rgba(0,0,0,.5);z-index:3}
.fw-pin{position:absolute;left:50%;top:-16px;transform:translateX(-50%);width:0;height:0;z-index:4;
  border-left:11px solid transparent;border-right:11px solid transparent;border-top:20px solid #FFE9A8;
  filter:drop-shadow(0 3px 6px rgba(0,0,0,.6))}
.fw-hist{flex:1 1 auto;display:flex;flex-direction:column;gap:0;padding:6px 18px 0;overflow:hidden;justify-content:flex-start}
.fw-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 4px;border-bottom:1px dashed rgba(243,197,106,.16);font:800 13px 'Tajawal',sans-serif;color:#FFE9A8}
.fw-row .t{font:800 11.5px 'Tajawal',sans-serif;color:#A79877;letter-spacing:.5px}
.fw-hist-lbl{width:100%;text-align:center;font:800 11px 'Tajawal',sans-serif;color:#A79877;padding-bottom:2px}
.fw-res{flex:0 0 auto;text-align:center;font:900 15px 'Tajawal',sans-serif;color:#FFE9A8;min-height:22px;padding:6px 16px 4px}
.fw-actions{display:flex;gap:8px;margin-top:auto;padding:8px 14px calc(12px + env(safe-area-inset-bottom))}
.fw-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.fw-btn:disabled{opacity:.6}
`;
function inject(){ if (document.getElementById('fw-css')) return; var s=document.createElement('style'); s.id='fw-css'; s.textContent=CSS; document.head.appendChild(s); }
var S = { el:null, ctx:null, spinning:false, angle:0 };

function buildWheel(el){
  var n = SLICES.length, step = 360 / n;
  el.innerHTML = '';
  SLICES.forEach(function(sl, i){
    var slice = document.createElement('div');
    slice.className = 'fw-slice';
    slice.style.background = sl.color;
    slice.style.transform = 'rotate(' + (i * step) + 'deg)';
    slice.style.clipPath = 'polygon(50% 50%, 50% 0, ' + (50 + 50 * Math.tan(Math.PI / n)) + '% 0)';
    var lbl = document.createElement('div');
    lbl.className = 'fw-lbl';
    lbl.textContent = sl.name;
    slice.appendChild(lbl);
    el.appendChild(slice);
  });
  var hub = document.createElement('div'); hub.className = 'fw-hub'; hub.textContent = 'فواكه';
  el.appendChild(hub);
}

function renderHist(){
  var hist = S.histEl; if (!hist) return;
  hist.innerHTML = '';
  var lbl = document.createElement('div'); lbl.className = 'fw-hist-lbl'; lbl.textContent = 'آخر اللفات';
  hist.appendChild(lbl);
  if (!S.hist.length){
    var e = document.createElement('div'); e.className = 'fw-row'; e.style.opacity = '.55';
    e.innerHTML = '<span>لسه مفيش لفات</span><span class="t">—</span>';
    hist.appendChild(e); return;
  }
  for (var i = 0; i < S.hist.length; i++){
    var row = document.createElement('div'); row.className = 'fw-row';
    var n = document.createElement('span'); n.textContent = S.hist[i].name;
    var t = document.createElement('span'); t.className = 't'; t.textContent = S.hist[i].t;
    row.appendChild(n); row.appendChild(t); hist.appendChild(row);
  }
}

function mount(host, ctx){
  inject();
  S.ctx = ctx;
  var root = document.createElement('div'); root.className = 'fw-root'; S.el = root;
  var top = document.createElement('div'); top.className = 'fw-top';
  var back = document.createElement('button'); back.className = 'fw-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className = 'fw-name'; nm.textContent = 'عجلة الفواكه';
  top.appendChild(back); top.appendChild(nm);
  var stage = document.createElement('div'); stage.className = 'fw-stage';
  var pin = document.createElement('div'); pin.className = 'fw-pin';
  var wheel = document.createElement('div'); wheel.className = 'fw-wheel';
  buildWheel(wheel);
  var wrap = document.createElement('div'); wrap.className = 'fw-wrap';
  wrap.appendChild(wheel); wrap.appendChild(pin); stage.appendChild(wrap);
  var res = document.createElement('div'); res.className = 'fw-res'; res.textContent = 'دوس لف وشوف فاكهتك';
  var hist = document.createElement('div'); hist.className = 'fw-hist';
  S.histEl = hist; S.hist = [];
  renderHist();
  var acts = document.createElement('div'); acts.className = 'fw-actions';
  var spin = document.createElement('button'); spin.className = 'fw-btn'; spin.textContent = 'لُف العجلة';
  acts.appendChild(spin);
  root.appendChild(top); root.appendChild(stage); root.appendChild(res); root.appendChild(hist); root.appendChild(acts);
  host.appendChild(root);

  spin.addEventListener('click', function(){
    if (S.spinning) return;
    S.spinning = true; spin.disabled = true;
    var n = SLICES.length, step = 360 / n;
    var idx = Math.floor(Math.random() * n);
    /* land the chosen slice under the pin at the top: turn a few full rounds first */
    var target = 360 * 5 + (360 - (idx * step) - step / 2);
    S.angle += target;
    wheel.style.transform = 'rotate(' + S.angle + 'deg)';
    res.textContent = 'بتلف…';
    setTimeout(function(){
      S.spinning = false; spin.disabled = false;
      res.textContent = 'طلعت ' + SLICES[idx].name;
      try {
        var d0 = new Date();
        var hh = d0.getHours(), mm = d0.getMinutes();
        var tt = (hh < 10 ? '0' + hh : hh) + ':' + (mm < 10 ? '0' + mm : mm);
        S.hist.unshift({ name: SLICES[idx].name, t: tt });
        S.hist = S.hist.slice(0, 8);
        renderHist();
      } catch(e){}
      try { if (window.CafeAudio) CafeAudio.sfx('coin'); } catch(e){}
    }, 3500);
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
