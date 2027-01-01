/* حجر ورقة مقص: كل جولة تختار واحد من التلاتة، والكمبيوتر بيختار في نفس اللحظة.
   حجر يكسر المقص، مقص يقص الورقة، ورقة تغطي الحجر. أول واحد يوصل لأغلبية الجولات يكسب. */
(function(){
'use strict';
/* props الـ3D (حجر/ورقة/مقص متجسمين) بتتبني في rps3d.js — لازم نحمّله،
   من غيره الأيدي بتفضل فاضية والأزرار بترجع لأيقونات SVG مسطحة */
if (!window.RpsProps && !window.__rpsPropsLoading){
  window.__rpsPropsLoading = 1;
  try {
    var gs = document.querySelector('script[src*=game]'), mm = gs ? /v=(\d+)/.exec(gs.getAttribute('src')) : null;
    var sc = document.createElement('script');
    sc.src = 'games/rps3d.js?v=' + (mm ? mm[1] : '1');
    document.head.appendChild(sc);
  } catch(e){}
}
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.rp-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:10px;
  background:radial-gradient(120% 90% at 50% 0%,#16241b,#050907 74%);
  color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(46px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom))}
.rp-name{flex:0 0 auto;text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFE9A8}
.rp-score{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:13px;
  border:1px solid rgba(243,197,106,.3);background:rgba(8,14,10,.7)}
.rp-score b{font:900 15px 'Tajawal',sans-serif;color:#FFF3D2;direction:ltr}
.rp-score span{font:800 11.5px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.rp-score .rp-vs{margin:0 auto;font:900 12px 'Tajawal',sans-serif;color:rgba(246,231,200,.55)}
.rp-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:9px}
.rp-hand{position:relative;flex:1 1 0;min-height:0;max-height:44%;aspect-ratio:1/0.6;border-radius:18px;display:grid;place-items:center;
  border:1.5px solid rgba(243,197,106,.35);background:linear-gradient(180deg,rgba(24,34,28,.95),rgba(9,14,12,.95));
  box-shadow:0 12px 26px rgba(0,0,0,.45)}
.rp-hand:before{content:attr(data-who);position:absolute;top:7px;inset-inline-start:13px;white-space:nowrap;z-index:2;
  font:900 12px 'Tajawal',sans-serif;color:rgba(246,231,200,.6);letter-spacing:.01em}
.rp-hand .rp-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55))}
.rp-pick .rp-img.sm{width:auto;height:auto;max-width:78px;max-height:78px;object-fit:contain;
  filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
.rp-hand svg{width:44%;height:74%;stroke:#FFE9A8;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.rp-hand.you svg{stroke:#8FE8B8}
.rp-hand.cpu svg{stroke:#FF9E8A}
.rp-hand:empty:after{content:'؟';font:900 40px 'Tajawal',sans-serif;color:rgba(243,197,106,.22)}
.rp-hand.throw{animation:rpthrow .28s ease-out}
@keyframes rpthrow{0%{transform:translateY(10px) scale(.9)}60%{transform:translateY(-6px) scale(1.04)}100%{transform:none}}
.rp-who{position:absolute;margin-top:-104px;font:900 12px 'Tajawal',sans-serif;color:rgba(246,231,200,.6)}
.rp-hist{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:6px;min-height:26px}
.rp-chip{min-width:34px;text-align:center;padding:4px 8px;border-radius:999px;font:900 11.5px 'Tajawal',sans-serif;
  border:1px solid rgba(243,197,106,.3);background:rgba(8,14,10,.7);color:rgba(246,231,200,.75)}
.rp-chip.w{color:#8FE8B8;border-color:rgba(143,232,184,.5)}
.rp-chip.l{color:#FF9E8A;border-color:rgba(255,158,138,.5)}
.rp-msg{flex:0 0 auto;text-align:center;font:900 14px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px}
.rp-picks{flex:0 0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;max-height:132px}
.rp-pick{display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 6px;border-radius:16px;
  border:1.5px solid rgba(243,197,106,.4);background:rgba(12,20,16,.9);color:#F4E7CB;font:900 13px 'Tajawal',sans-serif}
.rp-pick svg{width:34px;height:34px;stroke:#FFE9A8;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.rp-pick:active{background:rgba(243,197,106,.2)}
.rp-acts{flex:0 0 auto;display:flex;gap:8px}
.rp-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.rp-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
`;
function inject(){ if (document.getElementById('rp-css')) return; var s=document.createElement('style'); s.id='rp-css'; s.textContent=CSS; document.head.appendChild(s); }
var ICON = {
  rock:'<svg viewBox="0 0 24 24"><path d="M8.2 6.6c2.6-1.5 6-.9 7.6 1.4 1.7 2.4 1.2 6.1-1.2 8-2.5 1.9-6.2 1.6-8.1-.9-1.9-2.5-1.4-6.4.9-8.1z" fill="currentColor" stroke="none"/><path d="M9.4 9.6c1.6-.8 3.6-.5 4.6.7" stroke="#0b120e" stroke-width="1.2"/></svg>',
  paper:'<svg viewBox="0 0 24 24"><rect x="6" y="4.5" width="12" height="15" rx="2"/><path d="M9 9h6"/><path d="M9 12.4h6"/><path d="M9 15.8h3.6"/></svg>',
  scissors:'<svg viewBox="0 0 24 24"><circle cx="7" cy="17.5" r="2.4"/><circle cx="17" cy="17.5" r="2.4"/><path d="M8.6 15.7 16 4.5"/><path d="M15.4 15.7 8 4.5"/></svg>'
};
var NAMES = { rock:'حجر', paper:'ورقة', scissors:'مقص' };
var BEATS = { rock:'scissors', paper:'rock', scissors:'paper' };
var S = { hist:[], histEl:null, you:0, cpu:0, target:3, done:false, youEl:null, cpuEl:null, msgEl:null, scoreEl:null };
function num(v){ try { return fmtNum(v); } catch(e){ return String(v); } }
var PROPS = null, PROPS_PUMP = 0;
function props(){
  if (PROPS && PROPS.rock) return PROPS;
  try { var p = window.RpsProps && window.RpsProps.build(); if (p && p.rock){ PROPS = p; return p; } } catch(e){}
  return false;
}
function refreshArt(){
  [].forEach.call(document.querySelectorAll('.rp-hand[data-pick]'), function(h){ h.innerHTML = art(h.getAttribute('data-pick'), false); });
  [].forEach.call(document.querySelectorAll('.rp-pick[data-pick]'), function(b){ var k = b.getAttribute('data-pick'); b.innerHTML = art(k, true) + '<span>' + NAMES[k] + '</span>'; });
}
function pumpArt(){
  if (props()){ refreshArt(); return; }
  if (++PROPS_PUMP < 30) setTimeout(pumpArt, 400);
}
function art(pick, small){
  var pr = props();
  if (pr && pr[pick]) return '<img class="rp-img' + (small ? ' sm' : '') + '" src="' + pr[pick] + '" alt="">';
  return ICON[pick] || '';
}
function setHand(el, pick){
  el.setAttribute('data-pick', pick);
  el.innerHTML = art(pick, false);
  el.classList.remove('throw');
  void el.offsetWidth;
  el.classList.add('throw');
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function paintScore(){
  if (!S.scoreEl) return;
  S.scoreEl.innerHTML = '<span>الكمبيوتر</span><b>' + num(S.cpu) + '</b><span class="rp-vs">ضد</span>' +
    '<span>أنت</span><b>' + num(S.you) + '</b><span>· أول ' + num(S.target) + '</span>';
}
function paintHist(){
  if (!S.histEl) return;
  S.histEl.innerHTML = '';
  var last = S.hist.slice(-6);
  if (!last.length){ S.histEl.appendChild(document.createTextNode('')); return; }
  last.forEach(function(h){
    var c = document.createElement('span');
    c.className = 'rp-chip' + (h === 'w' ? ' w' : (h === 'l' ? ' l' : ''));
    c.textContent = h === 'w' ? 'كسبت' : (h === 'l' ? 'خسرت' : 'تعادل');
    S.histEl.appendChild(c);
  });
}
function need(){ return Math.floor(S.target/2) + 1; }
function round(pick){
  if (S.done) return;
  var cpu = ['rock','paper','scissors'][Math.floor(Math.random()*3)];
  setHand(S.youEl, pick); setHand(S.cpuEl, cpu);
  if (pick === cpu){ S.hist.push('d'); say('تعادل · اختاروا ' + NAMES[pick]); }
  else if (BEATS[pick] === cpu){ S.you++; S.hist.push('w'); snd('win'); say(NAMES[pick] + ' بتغلب ' + NAMES[cpu] + ' · كسبت الجولة'); }
  else { S.cpu++; S.hist.push('l'); snd('tap'); say(NAMES[cpu] + ' بتغلب ' + NAMES[pick] + ' · خسرت الجولة'); }
  paintScore(); paintHist();
  if (S.you >= need() || S.cpu >= need()){
    S.done = true;
    say(S.you >= need() ? ('كسبت المباراة ' + num(S.you) + '-' + num(S.cpu)) : ('خسرت المباراة ' + num(S.you) + '-' + num(S.cpu)));
    try { snd(S.you >= need() ? 'win' : 'lose'); } catch(e){}
  }
}
function fresh(){ S.you = 0; S.cpu = 0; S.done = false; S.hist = []; if (S.histEl) S.histEl.innerHTML = ''; if (S.youEl) S.youEl.innerHTML = ''; if (S.cpuEl) S.cpuEl.innerHTML = ''; paintScore(); say('اختار حجر أو ورقة أو مقص'); }
function mount(host, ctx){
  inject();
  var root = document.createElement('div'); root.className = 'rp-root';
  var nm = document.createElement('div'); nm.className = 'rp-name'; nm.textContent = 'حجر ورقة مقص';
  var sc = document.createElement('div'); sc.className = 'rp-score'; S.scoreEl = sc;

  var stage = document.createElement('div'); stage.className = 'rp-stage';
  var you = document.createElement('div'); you.className = 'rp-hand you'; you.setAttribute('data-who','أنت'); S.youEl = you;
  var cpu = document.createElement('div'); cpu.className = 'rp-hand cpu'; cpu.setAttribute('data-who','الكمبيوتر'); S.cpuEl = cpu;
  stage.appendChild(cpu); stage.appendChild(you);

  var hist = document.createElement('div'); hist.className = 'rp-hist'; S.histEl = hist;
  var msg = document.createElement('div'); msg.className = 'rp-msg'; S.msgEl = msg;

  var picks = document.createElement('div'); picks.className = 'rp-picks';
  ['rock','paper','scissors'].forEach(function(p){
    var b = document.createElement('button'); b.className = 'rp-pick'; b.setAttribute('data-pick', p);
    b.innerHTML = art(p, true) + '<span>' + NAMES[p] + '</span>';
    b.onclick = function(){ round(p); };
    picks.appendChild(b);
  });

  var acts = document.createElement('div'); acts.className = 'rp-acts';
  var again = document.createElement('button'); again.className = 'rp-btn'; again.textContent = 'من جديد';
  again.onclick = function(){ fresh(); };
  acts.appendChild(again);

  root.appendChild(nm); root.appendChild(sc); root.appendChild(stage);
  root.appendChild(hist); root.appendChild(msg); root.appendChild(picks); root.appendChild(acts);
  host.appendChild(root);

  try { var go = window.CafeGames.gopts('rps'); S.target = Number(go && go.rounds) || 3; } catch(e){ S.target = 3; }
  fresh();
  pumpArt();
  return {};
}
window.CafeGames.register({
  id:'rps', name:'حجر ورقة مقص',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="7" cy="17.5" r="2.4"/><circle cx="17" cy="17.5" r="2.4"/><path d="M8.6 15.7 16 4.5"/><path d="M15.4 15.7 8 4.5"/></svg>',
  tagline:'حجر يكسر المقص · مقص يقص الورقة · ورقة تغطي الحجر',
  mount: mount
});
window.RpsGame = { state: S, round: round, fresh: fresh };
})(typeof window !== 'undefined' ? window : this);
