/* فك الحروف: حروف مبعترة وانت ترتبها كلمة. الحروف قطع خشب حقيقية،
   ودوس على الحرف يتحط في الخانة، ودوس عليه تاني يرجعه. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var PUZZLES = [
  { w:'مفتاح', h:'بندور بيه الباب' },
  { w:'قهوجي', h:'اللي بيحضّر القهوة' },
  { w:'مدرسة', h:'بنروحها الصبح' },
  { w:'ملعقة', h:'بنأكل بيها' },
  { w:'طاولة', h:'بنقعد حواليها' },
  { w:'نافذة', h:'بندخل منها النور' },
  { w:'سيارة', h:'بتمشي على أربع عجل' },
  { w:'حقيبة', h:'بنشيل فيها حاجتنا' },
  { w:'مكتبة', h:'فيها كتب كتير' },
  { w:'سفينة', h:'بتمشي في البحر' },
  { w:'حديقة', h:'فيها شجر وورد' },
  { w:'ملابس', h:'بنلبسها' },
  { w:'مروحة', h:'بتعمل هوا' },
  { w:'مدينة', h:'أكبر من القرية' },
  { w:'رسالة', h:'بنبعتها لصاحبنا' },
  { w:'بطاقة', h:'بنكتب عليها' },
  { w:'طماطم', h:'حمرا في السلطة' },
  { w:'ليمون', h:'أصفر وحامض' },
  { w:'ستارة', h:'بتتعلق على الشباك' },
  { w:'غلاية', h:'بنغلي فيها المية' },
  { w:'صينية', h:'بنحط عليها الكوبايات' },
  { w:'شمسية', h:'بتتحط في الشمس' },
  { w:'مسمار', h:'بيتدق في الحيطة' },
  { w:'مسطرة', h:'بنرسم بيها خطوط' },
  { w:'بوصلة', h:'بتوريك الاتجاهات' },
  { w:'زجاجة', h:'فيها مية' },
  { w:'مغرفة', h:'بنغرف بيها الشوربة' },
  { w:'جاكيت', h:'بنلبسه في البرد' },
  { w:'صندوق', h:'بنحفظ فيه حاجتنا' },
  { w:'سحابة', h:'بتغطي السما' },
  { w:'بحيرة', h:'مية وسط الأرض' },
  { w:'عصفور', h:'طير صغير' }
];
var CSS = `
.an-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1b1a26,#05050a 76%)!important;
  background-color:#05050a!important;
  color:#F3EEFF;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.an-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.an-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#C9A6FF}
.an-scores{display:flex;gap:8px;justify-content:center}
.an-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(201,166,255,.28);background:rgba(10,8,16,.72)}
.an-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(201,166,255,.85)}
.an-box b{font:900 15px 'Tajawal',sans-serif;color:#F8F4FF;direction:ltr}
.an-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.an-hint{text-align:center;font:800 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px;padding:0 12px}
.an-slots{display:flex;gap:7px;direction:rtl;flex-wrap:wrap;justify-content:center}
.an-slot{width:92px;height:104px;border-radius:14px;display:grid;place-items:center;font-size:46px;
  background:rgba(255,255,255,.05);border:2px dashed rgba(201,166,255,.35);
  font:900 22px 'Tajawal',sans-serif;color:#F8F4FF}
.an-slot.filled{border-style:solid;background:rgba(201,166,255,.16);border-color:rgba(201,166,255,.8)}
.an-slot.good{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
html body .cafe-host.cafe-host .an-slot{background:rgba(247,240,224,.92)!important;border:2px dashed rgba(199,154,62,.9)!important;color:#1a1207!important}
html body .cafe-host.cafe-host .an-slot{width:104px!important;height:120px!important;font-size:54px!important}
html body .cafe-host.cafe-host .an-t{width:104px!important;height:116px!important;font-size:50px!important}
html body .cafe-host.cafe-host .an-stage{gap:20px!important}
html body .cafe-host.cafe-host .an-slot.good{background:linear-gradient(180deg,#3FBF7A,#1E7C4A)!important;border-style:solid!important;border-color:#3FBF7A!important;color:#04160b!important}
/* بند ٢٣ (طولي): البلاطات كانت ١٠٤px فخمسة ما بيدخلوش في ٤١٢ وبيتكسروا صفين
   وينزلوا تحت الشاشة. في الطولي بيبقوا ٧٠px = خمسة في سطر واحد. */
@media (orientation:portrait){
  html body .cafe-host.cafe-host .an-root{padding-top:calc(58px + env(safe-area-inset-top))!important}
  html body .cafe-host.cafe-host .an-t{width:70px!important;height:82px!important;font-size:34px!important}
  html body .cafe-host.cafe-host .an-slot{width:70px!important;height:82px!important;font-size:34px!important}
  html body .cafe-host.cafe-host .an-stage{gap:12px!important}
}
.an-tiles{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;direction:rtl;padding:0 6px}
.an-t{position:relative;width:96px;height:104px;border-radius:14px;border:0;cursor:pointer;font-size:44px;
  background:linear-gradient(180deg,#f0dcb4,#c9a873 55%,#8f7040);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.6),inset 0 -4px 0 rgba(90,65,30,.5),0 3px 7px rgba(0,0,0,.5);
  color:#2b1d08;font:900 22px 'Tajawal',sans-serif;transition:transform .1s ease,opacity .15s ease}
.an-t:active{transform:translateY(1px)}
.an-t.used{opacity:.25;pointer-events:none}
.an-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.an-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(201,166,255,.2);background:rgba(6,5,10,.6);
  font:700 11.5px 'Tajawal',sans-serif;color:rgba(240,236,255,.82);line-height:1.55}
.an-acts{flex:0 0 auto;display:flex;gap:8px}
.an-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(201,166,255,.4);
  background:linear-gradient(180deg,#332a5c,#1a1630);color:#F1ECFF;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.an-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,8,.88);border-radius:16px;z-index:5}
.an-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(201,166,255,.4);
  background:rgba(14,10,22,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.an-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#C9A6FF}
.an-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#EFE9FF}
`;
function inject(){
  if (document.getElementById('an-css')) return;
  var st = document.createElement('style'); st.id = 'an-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { rounds:5, round:1, solved:0, word:'', hint:'', letters:[], picked:[], done:false,
          slotEls:[], tileEls:[], msgEl:null, rootEl:null, hintEl:null, roundEl:null, scoreEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function shuffle(a){
  var out = a.slice();
  for (var i = out.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
  return out;
}
function paintSlots(){
  S.slotEls.forEach(function(el, i){
    var ch = S.picked[i];
    el.textContent = ch || '';
    el.className = 'an-slot' + (ch ? ' filled' : '');
  });
}
function paintTiles(){
  S.tileEls.forEach(function(el, i){
    el.classList.toggle('used', S.picked.indexOf(i) >= 0);
  });
}
function hud(){
  if (S.roundEl) S.roundEl.textContent = num(S.round) + ' / ' + num(S.rounds);
  if (S.scoreEl) S.scoreEl.textContent = num(S.solved);
}
function newRound(){
  var p = PUZZLES[Math.floor(Math.random() * PUZZLES.length)];
  S.word = p.w; S.hint = p.h; S.picked = [];
  var chars = S.word.split(''), guard = 0;
  do { chars = shuffle(S.word.split('')); guard++; }
  while (chars.join('') === S.word && guard < 20);
  S.letters = chars;
  if (S.hintEl) S.hintEl.textContent = 'اللغز: ' + S.hint;
  if (S.msgEl) S.msgEl.textContent = '';
  buildBoard(); hud();
}
function buildBoard(){
  var slots = S.rootEl.querySelector('.an-slots');
  slots.innerHTML = ''; S.slotEls = [];
  S.word.split('').forEach(function(){
    var d = document.createElement('div'); d.className = 'an-slot';
    slots.appendChild(d); S.slotEls.push(d);
  });
  var tray = S.rootEl.querySelector('.an-tiles');
  tray.innerHTML = ''; S.tileEls = [];
  S.letters.forEach(function(ch, i){
    var b = document.createElement('button'); b.className = 'an-t'; b.type = 'button'; b.textContent = ch;
    b.setAttribute('data-i', i);
    b.onclick = function(){
      if (S.done) return;
      S.picked.push(i); paintSlots(); paintTiles(); snd('tap');
      if (S.picked.length === S.word.length) check();
    };
    tray.appendChild(b); S.tileEls.push(b);
  });
  paintSlots(); paintTiles();
}
function undo(){
  if (!S.picked.length) return;
  S.picked.pop(); paintSlots(); paintTiles();
}
function check(){
  var made = S.picked.map(function(i){ return S.letters[i]; }).join('');
  if (made === S.word){
    S.solved++;
    S.slotEls.forEach(function(el){ el.className = 'an-slot good'; });
    snd('win');
    if (S.msgEl) S.msgEl.textContent = 'صح: ' + S.word;
    hud();
    if (S.round >= S.rounds){ S.done = true; setTimeout(finish, 800); return; }
    S.round++;
    setTimeout(newRound, 1000);
  } else {
    snd('lose');
    if (S.msgEl) S.msgEl.textContent = 'مش الكلمة، جرّب ترتيب تاني';
    S.picked = [];
    paintSlots(); paintTiles();
  }
}
function finish(){
  var ov = document.createElement('div'); ov.className = 'an-over';
  var card = document.createElement('div'); card.className = 'an-card';
  var h = document.createElement('h3'); h.textContent = 'خلصت ' + num(S.solved) + ' من ' + num(S.rounds);
  var p = document.createElement('p'); p.textContent = S.solved === S.rounds ? 'كل الكلمات اتفكّت من غير غلطة' : 'جرّب تاني';
  var b = document.createElement('button'); b.className = 'an-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.an-over'); if (ov) ov.remove();
  S.round = 1; S.solved = 0; S.done = false;
  newRound();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('anagram'); if (go && go.rounds) S.rounds = Number(go.rounds); } catch(e){}
  var root = document.createElement('div'); root.className = 'an-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'an-top';
  var nm = document.createElement('div'); nm.className = 'an-name'; nm.textContent = 'فك الحروف';
  var sc = document.createElement('div'); sc.className = 'an-scores';
  var b1 = document.createElement('div'); b1.className = 'an-box';
  b1.innerHTML = '<span>الجولة</span><b>1 / 5</b>'; S.roundEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'an-box';
  b2.innerHTML = '<span>فكّيت</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'an-stage';
  var hint = document.createElement('div'); hint.className = 'an-hint'; S.hintEl = hint;
  var slots = document.createElement('div'); slots.className = 'an-slots';
  var tiles = document.createElement('div'); tiles.className = 'an-tiles';
  stage.appendChild(hint); stage.appendChild(slots); stage.appendChild(tiles);

  var msg = document.createElement('div'); msg.className = 'an-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'an-tip';
  tip.textContent = 'الحروف مبعترة. دوس على الحروف بالترتيب اللي تعمله كلمة، ولو غلطت دوس «امسح حرف» ترجّع آخر حرف.';
  var acts = document.createElement('div'); acts.className = 'an-acts';
  var un = document.createElement('button'); un.className = 'an-act'; un.textContent = 'امسح حرف';
  un.onclick = function(){ undo(); };
  var again = document.createElement('button'); again.className = 'an-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(un); acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return {};
}
window.CafeGames.register({
  id:'anagram', name:'فك الحروف',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#C9A6FF" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="4" width="7" height="7" rx="1.6"/><rect x="12" y="4" width="7" height="7" rx="1.6"/><rect x="7" y="13" width="7" height="7" rx="1.6"/></svg>',
  tagline:'حروف مبعترة · رتّبها كلمة · لغز بيوصفها',
  mount: mount
});
window.AnagramGame = { state: S, start: start };
})(typeof window !== 'undefined' ? window : this);
