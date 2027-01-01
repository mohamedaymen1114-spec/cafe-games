/* سيمون: 4 أزرار بأصوات، اللعبة بتوريك تسلسل وانت بتعيده.
   كل دور بيطول التسلسل خطوة. السرعه من الإعدادات، وأحسن نتيجة بتتخزن. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
function tone(i, ms){
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!tone.ctx) tone.ctx = new AC();
    var ctx = tone.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    var f = [329.63, 392.00, 493.88, 587.33][i] || 440;
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + (ms || 320) / 1000);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + (ms || 320) / 1000 + 0.02);
  }catch(e){}
}
var CSS = `
html body .cafe-host .sm-root{justify-content:space-between!important;height:100%!important}
html body .cafe-host .sm-pad{width:min(100%,calc(100vh - 250px))!important;max-width:min(100%,560px)!important}

.sm-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#17553D,#0B3323 76%)!important;
  background-color:#0B3323!important;box-shadow:inset 0 0 0 2000px #0A2E1F;
  color:#F6F3E4;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.sm-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.sm-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.sm-scores{display:flex;gap:8px;justify-content:center}
.sm-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.35);background:rgba(6,26,18,.72)}
.sm-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.sm-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6DE;direction:ltr}
.sm-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.sm-pad{position:relative;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:14px;
  width:min(100%,calc(100vh - 236px));max-width:min(100%,640px);aspect-ratio:1/1;padding:14px;border-radius:26px;
  background:linear-gradient(180deg,#17553D,#0B3323);
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.35),0 16px 34px rgba(0,0,0,.6)}
.sm-btn{position:relative;border:0;border-radius:18px;cursor:pointer;overflow:hidden;
  box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -5px 0 rgba(0,0,0,.45),0 6px 14px rgba(0,0,0,.45);
  transition:transform .08s ease,filter .12s ease;filter:saturate(.95) brightness(.95)}
.sm-btn:after{content:'';position:absolute;left:14%;top:8%;width:30%;height:16%;border-radius:50%;
  background:rgba(255,255,255,.55);filter:blur(3px)}
.sm-btn:before{content:'';position:absolute;inset:0;border-radius:18px;
  box-shadow:inset 0 0 24px rgba(0,0,0,.35)}
.sm-btn.lit{filter:saturate(1.25) brightness(1.5);transform:translateY(-2px) scale(1.015)}
.sm-0{background:radial-gradient(circle at 40% 30%,#C6DBA4,#6E8C46 62%,#3E5326)}
.sm-1{background:radial-gradient(circle at 40% 30%,#F0B79A,#B03A2E 62%,#6E1D15)}
.sm-2{background:radial-gradient(circle at 40% 30%,#FFE3A0,#D9A33C 62%,#8A6010)}
.sm-3{background:radial-gradient(circle at 40% 30%,#FFF6DC,#E4D3A0 62%,#9A8551)}
.sm-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.sm-tip{flex:0 0 auto;margin-top:auto;padding:0 10px 4px;border:0;background:transparent;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  font:700 11px 'Tajawal',sans-serif;color:rgba(255,246,222,.82);line-height:1.5}
.sm-acts{flex:0 0 auto;display:flex;gap:8px}
.sm-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.45);font-weight:900;
  background:linear-gradient(180deg,#1C5A3E,#0B2C1E);color:#FFE9A8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
`;
function inject(){
  if (document.getElementById('sm-css')) return;
  var st = document.createElement('style'); st.id = 'sm-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { seq:[], step:0, playing:false, over:false, speed:620, best:0, pads:[], msgEl:null, lenEl:null, bestEl:null, timers:[] };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function clearTimers(){ S.timers.forEach(function(t){ clearTimeout(t); }); S.timers = []; }
function later(fn, ms){ S.timers.push(setTimeout(fn, ms)); }
function light(i, ms){
  var b = S.pads[i]; if (!b) return;
  b.classList.add('lit'); tone(i, Math.min(ms, 340));
  later(function(){ b.classList.remove('lit'); }, ms);
}
function showSeq(){
  S.playing = true; S.step = 0;
  if (S.msgEl) S.msgEl.textContent = 'بص كويس… اللعبة بتوريك التسلسل';
  S.seq.forEach(function(v, k){
    later(function(){ light(v, S.speed * 0.62); }, 420 + k * S.speed);
  });
  later(function(){
    S.playing = false; S.step = 0;
    if (S.msgEl) S.msgEl.textContent = 'دورك: كرر التسلسل بنفس الترتيب';
  }, 420 + S.seq.length * S.speed + 120);
}
function nextRound(){
  clearTimers();
  S.seq.push(Math.floor(Math.random() * 4));
  if (S.lenEl) S.lenEl.textContent = num(S.seq.length);
  showSeq();
}
function start(){
  clearTimers();
  S.seq = []; S.step = 0; S.playing = false; S.over = false;
  if (S.msgEl) S.msgEl.textContent = '';
  nextRound();
}
function press(i){
  if (S.over || S.playing) return;
  light(i, 220);
  if (S.seq[S.step] !== i){
    S.over = true;
    if (S.msgEl) S.msgEl.textContent = 'غلطت. التسلسل كان ' + num(S.seq.length) + ' خطوة';
    snd('lose');
    if (S.seq.length - 1 > S.best){ S.best = S.seq.length - 1; store('cafe.simon.best', S.best); if (S.bestEl) S.bestEl.textContent = num(S.best); }
    later(function(){ if (S.msgEl) S.msgEl.textContent = 'دوس «من جديد» تبدأ من الأول'; }, 900);
    return;
  }
  S.step++;
  if (S.step >= S.seq.length){
    snd('win');
    if (S.msgEl) S.msgEl.textContent = 'صح. التسلسل بقى أطول';
    later(nextRound, 700);
  }
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('simon'); if (go && go.speed) S.speed = Number(go.speed); } catch(e){}
  try { S.best = Number(store('cafe.simon.best')) || 0; } catch(e){ S.best = 0; }
  var root = document.createElement('div'); root.className = 'sm-root';
  var top = document.createElement('div'); top.className = 'sm-top';
  var nm = document.createElement('div'); nm.className = 'sm-name'; nm.textContent = 'سيمون';
  var sc = document.createElement('div'); sc.className = 'sm-scores';
  var b1 = document.createElement('div'); b1.className = 'sm-box';
  b1.innerHTML = '<span>طول التسلسل</span><b>0</b>'; S.lenEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'sm-box';
  b2.innerHTML = '<span>أحسن</span><b>0</b>'; S.bestEl = b2.querySelector('b'); S.bestEl.textContent = S.best ? num(S.best) : '—';
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'sm-stage';
  var pad = document.createElement('div'); pad.className = 'sm-pad';
  S.pads = [];
  for (var i = 0; i < 4; i++){
    (function(i){
      var b = document.createElement('button');
      b.className = 'sm-btn sm-' + i; b.type = 'button';
      b.setAttribute('data-i', i);
      b.onclick = function(){ press(i); };
      pad.appendChild(b); S.pads.push(b);
    })(i);
  }
  stage.appendChild(pad);

  var msg = document.createElement('div'); msg.className = 'sm-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'sm-tip';
  tip.textContent = 'كرر التسلسل بنفس الترتيب — كل خطوة صح بتطوّله.';
  var acts = document.createElement('div'); acts.className = 'sm-acts';
  var again = document.createElement('button'); again.className = 'sm-act sm-act-go'; again.textContent = 'ابدأ';
  again.onclick = function(){ again.textContent = 'من جديد'; start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  if (S.msgEl) S.msgEl.textContent = 'دوس «ابدأ» عشان التسلسل يبدأ';
  return { destroy: function(){ clearTimers(); } };
}
window.CafeGames.register({
  id:'simon', name:'سيمون',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/></svg>',
  tagline:'4 أزرار بأصوات · تسلسل بيطول · أحسن نتيجة',
  mount: mount
});
window.SimonGame = { state: S, press: press, start: start };
})(typeof window !== 'undefined' ? window : this);
