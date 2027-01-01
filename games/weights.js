/* تحدي الأوزان: ميزان حقيقي. حط أوزان نحاس على الكفة اليمين لحد ما الميزان يتعادل
   مع الشوال اللي على الشمال. 5 جولات، والوزن بيكبر كل جولة. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var PIECES = [1, 2, 5, 10, 20];
var CSS = `
.wt-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1f1a12,#060403 76%)!important;
  background-color:#0B3326!important;
  color:#F6EEDC;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.wt-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.wt-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.wt-scores{display:flex;gap:8px;justify-content:center}
.wt-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(12,10,6,.72)}
.wt-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.wt-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF8EA;direction:ltr}
.wt-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px}
html body .cafe-host.cafe-host .wt-scale{position:relative;width:100%;max-width:min(100%,62vh)!important;height:min(30vh,240px)!important;flex:0 0 auto!important;min-height:0!important}
.wt-base{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:56%;height:12px;border-radius:6px;
  background:linear-gradient(180deg,#c9a05a,#6d4a1c);box-shadow:0 6px 14px rgba(0,0,0,.6)}
.wt-post{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);width:10px;height:56%;
  background:linear-gradient(90deg,#7a5520,#e0b271 40%,#8a6228);border-radius:3px}
.wt-beam{position:absolute;left:50%;bottom:62%;width:86%;height:9px;margin-left:-43%;border-radius:5px;
  background:linear-gradient(180deg,#f0cf8f,#9a6f24 60%,#6d4a15);
  box-shadow:0 3px 8px rgba(0,0,0,.55);transform-origin:50% 50%;transition:transform .35s cubic-bezier(.3,.8,.3,1)}
.wt-knob{position:absolute;left:50%;bottom:calc(62% - 6px);transform:translateX(-50%);width:22px;height:22px;border-radius:50%;
  background:radial-gradient(circle at 36% 30%,#ffe9b8,#b9852f 60%,#6d4a15);box-shadow:0 2px 6px rgba(0,0,0,.6);z-index:3}
.wt-pan{position:absolute;top:6px;width:33%;transition:transform .35s cubic-bezier(.3,.8,.3,1)}
.wt-pan.l{left:-2%}
.wt-pan.r{right:-2%}
.wt-hook{position:absolute;left:50%;top:-2px;width:2px;height:16px;background:#b9852f;transform:translateX(-50%)}
.wt-tray{position:absolute;left:50%;top:16px;transform:translateX(-50%);width:100%;height:64px;
  border-top:3px solid rgba(240,207,143,.75);
  border-radius:0 0 50% 50%/0 0 100% 100%;
  background:radial-gradient(120% 140% at 50% 0%,#b9b2a4,#6f6a5f 60%,#3c3931);
  box-shadow:inset 0 -8px 14px rgba(0,0,0,.5),0 6px 14px rgba(0,0,0,.5)}
.wt-sack{position:absolute;left:50%;top:-14px;transform:translateX(-50%);width:58%;height:46px;border-radius:10px 10px 14px 14px;
  background:linear-gradient(180deg,#d8b587,#a97b45 60%,#7d5527);box-shadow:inset 0 -6px 10px rgba(0,0,0,.35),0 3px 8px rgba(0,0,0,.5)}
.wt-sack:before{content:'';position:absolute;left:50%;top:-7px;transform:translateX(-50%);width:34%;height:9px;border-radius:5px;
  background:#8a6a3e}
.wt-sack:after{content:'قهوة';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
  font:900 11px 'Tajawal',sans-serif;color:#4a2f10;opacity:.85}
.wt-w{position:absolute;border-radius:5px;background:linear-gradient(180deg,#f6d79b,#c08b34 55%,#7d5520);
  box-shadow:inset 0 2px 0 rgba(255,255,255,.5),inset 0 -3px 0 rgba(0,0,0,.35),0 2px 5px rgba(0,0,0,.5);
  display:grid;place-items:center;font:900 10px 'Tajawal',sans-serif;color:#2f1d06}
.wt-w:before{content:'';position:absolute;left:50%;top:-5px;transform:translateX(-50%);width:8px;height:6px;border-radius:3px 3px 0 0;
  background:#c08b34}
.wt-tray-w{position:absolute;bottom:0;left:0;width:100%;height:22px;display:flex;align-items:flex-end;justify-content:center;gap:2px}
.wt-sum{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.wt-traybar{width:100%;max-width:min(100%,780px);display:flex;gap:10px;justify-content:center;align-self:center;margin:0 auto}
.wt-pc{position:relative;flex:0 1 150px;padding:17px 0 13px;border-radius:13px;border:1px solid rgba(243,197,106,.35);
  background:linear-gradient(180deg,#3a2c18,#1d1509);color:#FFF3DE;font:900 17px 'Tajawal',sans-serif;cursor:pointer}
.wt-pc:active{transform:translateY(1px)}
.wt-pc.on{background:linear-gradient(180deg,#6d5a2a,#3a2c12);border-color:#F3C56A}
.wt-tip{flex:0 0 auto;align-self:center;max-width:min(100%,760px);padding:8px 14px;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(9,7,4,.6);
  font:700 12px 'Tajawal',sans-serif;color:rgba(250,242,228,.82);line-height:1.5}
.wt-acts{flex:0 0 auto;display:flex;gap:8px}
.wt-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#3a2c18,#1d1509);color:#FFF3DE;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.wt-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,2,.88);border-radius:16px;z-index:5}
.wt-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(18,13,8,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.wt-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.wt-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#F6EBD8}
`;
function inject(){
  if (document.getElementById('wt-css')) return;
  var st = document.createElement('style'); st.id = 'wt-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { rounds:5, round:1, target:0, placed:[], solved:0, done:false, maxWeight:40,
          beamEl:null, rightPanEl:null, sumEl:null, roundEl:null, scoreEl:null, rootEl:null, msgEl:null, piecesEl:[] };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function sum(){ return S.placed.reduce(function(a,b){ return a + b; }, 0); }
function tilt(){
  var diff = sum() - S.target;
  var ang = Math.max(-14, Math.min(14, diff * 0.9));
  /* الفرق موجب = الأوزان أتقل، فالكفة اليمين بتنزل (دوران موجب = مع عقارب الساعة) */
  if (S.beamEl) S.beamEl.style.transform = 'rotate(' + ang + 'deg)';
}
function paintPan(){
  if (!S.rightPanEl) return;
  var html = '<div class="wt-hook"></div><div class="wt-tray"><div class="wt-tray-w">';
  var x = 6;
  S.placed.forEach(function(w, i){
    var h = 14 + Math.min(18, w);
    html += '<div class="wt-w" data-i="' + i + '" style="position:relative;left:0;top:0;width:' + (16 + w) + 'px;height:' + h + 'px">' + num(w) + '</div>';
  });
  html += '</div></div>';
  S.rightPanEl.innerHTML = html;
}
function paintHud(){
  if (S.sumEl) S.sumEl.textContent = 'على الكفة: ' + num(sum()) + ' كجم';
  if (S.roundEl) S.roundEl.textContent = num(S.round) + ' / ' + num(S.rounds);
  if (S.scoreEl) S.scoreEl.textContent = num(S.solved);
}
function newRound(){
  var span = S.maxWeight;
  S.target = 3 + Math.floor(Math.random() * (span - 3));
  S.placed = [];
  paintPan(); tilt(); paintHud();
  if (S.msgEl) S.msgEl.textContent = 'حط أوزان لحد ما الميزان يتعادل';
}
function check(){
  paintPan(); tilt(); paintHud();
  if (sum() === S.target && !S.done){
    S.solved++;
    snd('win');
    if (S.msgEl) S.msgEl.textContent = 'اتعادل! ' + num(S.target) + ' كجم';
    paintHud();
    if (S.round >= S.rounds){
      S.done = true;
      setTimeout(finish, 700);
      return;
    }
    S.round++;
    setTimeout(newRound, 900);
  }
}
function finish(){
  var ov = document.createElement('div'); ov.className = 'wt-over';
  var card = document.createElement('div'); card.className = 'wt-card';
  var h = document.createElement('h3'); h.textContent = 'خلصت ' + num(S.solved) + ' من ' + num(S.rounds);
  var p = document.createElement('p'); p.textContent = S.solved === S.rounds ? 'كل الجولات اتعادلت من غير ولا غلطة' : 'جرّب تاني وتوصلها كلها';
  var b = document.createElement('button'); b.className = 'wt-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function addPiece(w){
  if (S.done) return;
  S.placed.push(w);
  snd('tap');
  check();
}
function removeAt(i){
  if (S.done) return;
  S.placed.splice(i, 1);
  snd('tap');
  paintPan(); tilt(); paintHud();
}
function start(){
  S.round = 1; S.solved = 0; S.done = false;
  var ov = S.rootEl.querySelector('.wt-over'); if (ov) ov.remove();
  newRound();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('weights'); if (go && go.rounds) S.rounds = Number(go.rounds); if (go && go.max) S.maxWeight = Number(go.max); } catch(e){}
  var root = document.createElement('div'); root.className = 'wt-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'wt-top';
  var nm = document.createElement('div'); nm.className = 'wt-name'; nm.textContent = 'تحدي الأوزان';
  var sc = document.createElement('div'); sc.className = 'wt-scores';
  var b1 = document.createElement('div'); b1.className = 'wt-box';
  b1.innerHTML = '<span>الجولة</span><b>1 / 5</b>'; S.roundEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'wt-box';
  b2.innerHTML = '<span>اتعادلت</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'wt-stage';
  var scale = document.createElement('div'); scale.className = 'wt-scale';
  var base = document.createElement('div'); base.className = 'wt-base';
  var post = document.createElement('div'); post.className = 'wt-post';
  var knob = document.createElement('div'); knob.className = 'wt-knob';
  var beam = document.createElement('div'); beam.className = 'wt-beam'; S.beamEl = beam;
  var leftPan = document.createElement('div'); leftPan.className = 'wt-pan l';
  leftPan.innerHTML = '<div class="wt-hook"></div><div class="wt-tray"><div class="wt-sack"></div></div>';
  var rightPan = document.createElement('div'); rightPan.className = 'wt-pan r'; S.rightPanEl = rightPan;
  beam.appendChild(leftPan); beam.appendChild(rightPan);
  scale.appendChild(base); scale.appendChild(post); scale.appendChild(knob); scale.appendChild(beam);
  stage.appendChild(scale);

  var sumEl = document.createElement('div'); sumEl.className = 'wt-sum'; S.sumEl = sumEl;
  var msg = document.createElement('div'); msg.className = 'wt-sum'; S.msgEl = msg;

  var tray = document.createElement('div'); tray.className = 'wt-traybar';
  PIECES.forEach(function(w){
    var b = document.createElement('button'); b.className = 'wt-pc'; b.textContent = num(w) + ' كجم';
    b.onclick = function(){ addPiece(w); };
    tray.appendChild(b); S.piecesEl.push(b);
  });

  var tip = document.createElement('div'); tip.className = 'wt-tip';
  tip.textContent = 'الشوال على الشمال ووزنه مخفي. دوس على الأوزان النحاس تحطها على الكفة اليمين. لما الوزنين يتساووا الميزان يبقى أفقي وتكسب الجولة. دوس على أي وزن على الكفة تشيله.';
  var acts = document.createElement('div'); acts.className = 'wt-acts';
  var again = document.createElement('button'); again.className = 'wt-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(sumEl); root.appendChild(msg);
  root.appendChild(tray); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  stage.appendChild(sumEl); stage.appendChild(msg);
  rightPan.addEventListener('click', function(e){
    var w = e.target.closest('.wt-w');
    if (!w) return;
    removeAt(+w.getAttribute('data-i'));
  });
  start();
  return {};
}
window.CafeGames.register({
  id:'weights', name:'تحدي الأوزان',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M12 4v16M6 20h12"/><path d="M4 8h16"/><path d="M4 8l-2 5h4zM20 8l-2 5h4z"/></svg>',
  tagline:'ميزان نحاس · 5 جولات · وزن مخفي',
  mount: mount
});
window.WeightsGame = { state: S, add: addPiece, start: start };
})(typeof window !== 'undefined' ? window : this);
