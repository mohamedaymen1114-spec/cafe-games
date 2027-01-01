/* مقاطع الكلمات: الكلمة متقطعة مقاطع، رتّب المقاطع تكوّن الكلمة.
   المقاطع قطع خشب حقيقية والكلمة بتتبني من الشمال لليمين. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var PUZZLES = [
  { p:['ق','ه','وة'], h:'بنشربها الصبح' },
  { p:['ح','ل','يب'], h:'أبيض ومن البقر' },
  { p:['مف','تاح'], h:'بندور بيه الباب' },
  { p:['مد','رسة'], h:'بنروحها الصبح' },
  { p:['مل','عقة'], h:'بنأكل بيها' },
  { p:['طا','ولة'], h:'بنقعد حواليها' },
  { p:['نا','فذة'], h:'بندخل منها النور' },
  { p:['سيا','رة'], h:'بتمشي على أربع عجل' },
  { p:['حق','يبة'], h:'بنشيل فيها حاجتنا' },
  { p:['مك','تبة'], h:'فيها كتب كتير' },
  { p:['سف','ينة'], h:'بتمشي في البحر' },
  { p:['حد','يقة'], h:'فيها شجر وورد' },
  { p:['ملا','بس'], h:'بنلبسها' },
  { p:['مرو','حة'], h:'بتعمل هوا' },
  { p:['مدي','نة'], h:'أكبر من القرية' },
  { p:['رسا','لة'], h:'بنبعتها لصاحبنا' },
  { p:['بطا','قة'], h:'بنكتب عليها' },
  { p:['طما','طم'], h:'حمرا في السلطة' },
  { p:['ليم','ون'], h:'أصفر وحامض' },
  { p:['ستا','رة'], h:'بتتعلق على الشباك' },
  { p:['غلا','ية'], h:'بنغلي فيها المية' },
  { p:['صي','نية'], h:'بنحط عليها الكوبايات' },
  { p:['شمس','ية'], h:'بتتحط في الشمس' },
  { p:['مس','مار'], h:'بيتدق في الحيطة' },
  { p:['بوص','لة'], h:'بتوريك الاتجاهات' },
  { p:['زجا','جة'], h:'فيها مية' },
  { p:['مغر','فة'], h:'بنغرف بيها الشوربة' },
  { p:['جا','كيت'], h:'بنلبسه في البرد' },
  { p:['صن','دوق'], h:'بنحفظ فيه حاجتنا' },
  { p:['سحا','بة'], h:'بتغطي السما' }
];
var CSS = `
.sy-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1a2018,#040704 76%)!important;
  background-color:#0B3326!important;
  color:#F1F8EE;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.sy-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.sy-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#B9E89F}
.sy-scores{display:flex;gap:8px;justify-content:center}
.sy-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(185,232,159,.28);background:rgba(8,12,7,.72)}
.sy-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(185,232,159,.85)}
.sy-box b{font:900 15px 'Tajawal',sans-serif;color:#F6FFF1;direction:ltr}
.sy-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
.sy-hint{text-align:center;font:800 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px;padding:0 12px}
.sy-slots{display:flex;gap:8px;direction:rtl;justify-content:center;flex-wrap:wrap}
.sy-slot{min-width:64px;height:56px;padding:0 8px;border-radius:10px;display:grid;place-items:center;
  background:rgba(255,255,255,.05);border:2px dashed rgba(185,232,159,.35);
  font:900 20px 'Tajawal',sans-serif;color:#F6FFF1}
.sy-slot.filled{border-style:solid;background:rgba(185,232,159,.16);border-color:rgba(185,232,159,.8)}
.sy-slot.good{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
html body .cafe-host.cafe-host .sy-slot{min-width:120px!important;height:132px!important;font-size:46px!important;background:rgba(247,240,224,.92)!important;border:2px dashed rgba(199,154,62,.9)!important;color:#1a1207!important}
html body .cafe-host.cafe-host .sy-t{min-width:128px!important;height:132px!important;font-size:44px!important}
html body .cafe-host.cafe-host .sy-stage{gap:24px!important}
.sy-tiles{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;direction:rtl;padding:0 6px}
.sy-t{position:relative;min-width:70px;padding:14px 10px;border-radius:10px;border:0;cursor:pointer;
  background:linear-gradient(180deg,#e8d9b8,#c2ab7c 55%,#8a7448);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.6),inset 0 -4px 0 rgba(80,62,30,.5),0 3px 7px rgba(0,0,0,.5);
  color:#2b2410;font:900 20px 'Tajawal',sans-serif;transition:transform .1s ease,opacity .15s ease}
.sy-t:active{transform:translateY(1px)}
.sy-t.used{opacity:.25;pointer-events:none}
.sy-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.sy-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(185,232,159,.2);background:rgba(5,8,4,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(240,250,236,.8);line-height:1.5}
.sy-acts{flex:0 0 auto;display:flex;gap:8px}
.sy-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(185,232,159,.4);
  background:linear-gradient(180deg,#22381c,#0f1c0c);color:#F4FFEE;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.sy-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,6,3,.88);border-radius:16px;z-index:5}
.sy-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(185,232,159,.4);
  background:rgba(10,16,8,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.sy-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#B9E89F}
.sy-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#EEF8EA}
`;
function inject(){
  if (document.getElementById('sy-css')) return;
  var st = document.createElement('style'); st.id = 'sy-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { rounds:5, round:1, solved:0, parts:[], hint:'', picked:[], done:false,
          slotEls:[], tileEls:[], msgEl:null, rootEl:null, hintEl:null, roundEl:null, scoreEl:null };
function num(v){ return String(v); }
function shuffle(a){
  var o = a.slice();
  for (var i = o.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = o[i]; o[i] = o[j]; o[j] = t; }
  return o;
}
function paint(){
  S.slotEls.forEach(function(el, i){
    var p = S.picked[i];
    el.textContent = p || '';
    el.className = 'sy-slot' + (p ? ' filled' : '');
  });
  S.tileEls.forEach(function(el, i){ el.classList.toggle('used', S.picked.indexOf(i) >= 0); });
}
function newRound(){
  var p = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
  S.answer = p.p.slice(); S.parts = shuffle(p.p); S.hint = p.h; S.picked = [];
  if (S.hintEl) S.hintEl.textContent = 'اللغز: ' + S.hint;
  if (S.msgEl) S.msgEl.textContent = '';
  buildBoard();
  if (S.roundEl) S.roundEl.textContent = num(S.round) + ' / ' + num(S.rounds);
  if (S.scoreEl) S.scoreEl.textContent = num(S.solved);
}
function buildBoard(){
  var slots = S.rootEl.querySelector('.sy-slots'); slots.innerHTML = ''; S.slotEls = [];
  S.parts.forEach(function(){
    var d = document.createElement('div'); d.className = 'sy-slot';
    slots.appendChild(d); S.slotEls.push(d);
  });
  var tray = S.rootEl.querySelector('.sy-tiles'); tray.innerHTML = ''; S.tileEls = [];
  S.parts.forEach(function(part, i){
    var b = document.createElement('button'); b.className = 'sy-t'; b.type = 'button'; b.textContent = part;
    b.onclick = function(){
      if (S.done) return;
      S.picked.push(i); paint(); snd('tap');
      if (S.picked.length === S.parts.length) check();
    };
    tray.appendChild(b); S.tileEls.push(b);
  });
  paint();
}
function undo(){
  if (!S.picked.length) return;
  S.picked.pop(); paint();
}
function check(){
  var made = S.picked.map(function(i){ return S.parts[i]; }).join('');
  if (made === S.answer.join('')){
    S.solved++;
    S.slotEls.forEach(function(el){ el.className = 'sy-slot good'; });
    snd('win');
    if (S.msgEl) S.msgEl.textContent = 'صح: ' + made;
    if (S.scoreEl) S.scoreEl.textContent = num(S.solved);
    if (S.round >= S.rounds){ S.done = true; setTimeout(finish, 800); return; }
    S.round++;
    setTimeout(newRound, 1000);
  } else {
    snd('lose');
    if (S.msgEl) S.msgEl.textContent = 'مش الكلمة، جرّب ترتيب تاني';
    S.picked = []; paint();
  }
}
function finish(){
  var ov = document.createElement('div'); ov.className = 'sy-over';
  var card = document.createElement('div'); card.className = 'sy-card';
  var h = document.createElement('h3'); h.textContent = 'خلصت ' + num(S.solved) + ' من ' + num(S.rounds);
  var p = document.createElement('p'); p.textContent = S.solved === S.rounds ? 'كل الكلمات اترتبت صح' : 'جرّب تاني';
  var b = document.createElement('button'); b.className = 'sy-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.sy-over'); if (ov) ov.remove();
  S.round = 1; S.solved = 0; S.done = false;
  newRound();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('syllables'); if (go && go.rounds) S.rounds = Number(go.rounds); } catch(e){}
  var root = document.createElement('div'); root.className = 'sy-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'sy-top';
  var nm = document.createElement('div'); nm.className = 'sy-name'; nm.textContent = 'مقاطع الكلمات';
  var sc = document.createElement('div'); sc.className = 'sy-scores';
  var b1 = document.createElement('div'); b1.className = 'sy-box';
  b1.innerHTML = '<span>الجولة</span><b>1 / 5</b>'; S.roundEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'sy-box';
  b2.innerHTML = '<span>رتّبت</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'sy-stage';
  var hint = document.createElement('div'); hint.className = 'sy-hint'; S.hintEl = hint;
  var slots = document.createElement('div'); slots.className = 'sy-slots';
  var tiles = document.createElement('div'); tiles.className = 'sy-tiles';
  stage.appendChild(hint); stage.appendChild(slots); stage.appendChild(tiles);

  var msg = document.createElement('div'); msg.className = 'sy-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'sy-tip';
  tip.textContent = 'الكلمة متقطعة مقاطع. دوس على المقاطع بالترتيب الصح، ولو غلطت دوس «امسح» ترجّع آخر مقطع.';
  var acts = document.createElement('div'); acts.className = 'sy-acts';
  var un = document.createElement('button'); un.className = 'sy-act'; un.textContent = 'امسح';
  un.onclick = function(){ undo(); };
  var again = document.createElement('button'); again.className = 'sy-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(un); acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return {};
}
window.CafeGames.register({
  id:'syllables', name:'مقاطع الكلمات',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#B9E89F" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="6" width="8" height="12" rx="2"/><rect x="13" y="6" width="8" height="12" rx="2"/></svg>',
  tagline:'مقاطع مبعترة · رتّبها كلمة · 5 جولات',
  mount: mount
});
window.SyllablesGame = { state: S, start: start };
})(typeof window !== 'undefined' ? window : this);
