/* تخمين الحروف: كلمة مخفية، تختار حرف حرف. كل غلطة بتفضّي كوباية قهوة.
   لو الكوبايات خلصت قبل ما تعرف الكلمة، الجولة تخلص. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var WORDS = [
  { w:'قهوة', h:'بنشربها الصبح' },
  { w:'سكر', h:'بيتحط مع الشاي' },
  { w:'حليب', h:'أبيض ومن البقر' },
  { w:'تمر', h:'حلو وبيتاكل مع القهوة' },
  { w:'عسل', h:'بيعمله النحل' },
  { w:'نخل', h:'شجر البلح' },
  { w:'بحر', h:'مية مالحة كبيرة' },
  { w:'قمر', h:'بيبان بالليل في السما' },
  { w:'شمس', h:'بتنوّر النهار' },
  { w:'مطر', h:'بينزل من السحاب' },
  { w:'كتاب', h:'بنقراه' },
  { w:'قلم', h:'بنكتب بيه' },
  { w:'ورد', h:'ريحته حلوة' },
  { w:'شجر', h:'لونه أخضر وبيكبر' },
  { w:'جبل', h:'عالي أوي' },
  { w:'صديق', h:'اللي بيقف معاك' },
  { w:'سلام', h:'بنقوله لما نسلم على حد' },
  { w:'كلام', h:'بنقوله ببقنا' },
  { w:'ليل', h:'وقت النوم' },
  { w:'حلم', h:'بتشوفه وانت نايم' },
  { w:'صبر', h:'اللي بيخلص منه الإنسان' },
  { w:'مفتاح', h:'بندور بيه الباب' },
  { w:'طاولة', h:'بنقعد حواليها' },
  { w:'نافذة', h:'بندخل منها النور' },
  { w:'مكتبة', h:'فيها كتب كتير' }
];
var KEYS = ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي','ة','ء'];
var CSS = `
.hg-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#20180f,#070502 76%)!important;
  background-color:#0B3326!important;
  color:#F6EEDC;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 8px calc(8px + env(safe-area-inset-bottom))}
.hg-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.hg-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.hg-scores{display:flex;gap:8px;justify-content:center}
.hg-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(12,9,6,.72)}
.hg-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.hg-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF8EA;direction:ltr}
.hg-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.hg-hint{text-align:center;font:800 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px;padding:0 14px}
.hg-cups{display:flex;gap:10px;justify-content:center;direction:ltr}
.hg-cup{position:relative;width:52px;height:62px}
.hg-cup .body{position:absolute;inset:0;border-radius:6px 6px 12px 12px;
  background:linear-gradient(180deg,#f6efe2,#ded2bd 60%,#b9ab92);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.7),inset 0 -5px 0 rgba(120,100,70,.35),0 3px 8px rgba(0,0,0,.5)}
.hg-cup .body:before{content:'';position:absolute;left:16%;top:12%;width:68%;height:26%;border-radius:50%;
  background:radial-gradient(ellipse at 50% 40%,#5a3a1c,#2e1c0b);box-shadow:inset 0 2px 4px rgba(0,0,0,.6)}
.hg-cup .body:after{content:'';position:absolute;right:-30%;top:34%;width:34%;height:34%;border:3px solid #ded2bd;border-left:0;border-radius:0 50% 50% 0}
.hg-cup.out .body{filter:grayscale(1) brightness(.55);opacity:.45}
.hg-slots{display:flex;gap:7px;direction:rtl;flex-wrap:wrap;justify-content:center}
.hg-slot{width:76px;height:92px;border-radius:12px;display:grid;place-items:center;font-size:38px;
  background:rgba(255,255,255,.05);border-bottom:3px solid rgba(243,197,106,.5);
  font:900 20px 'Tajawal',sans-serif;color:#FFF8EA}
.hg-slot.miss{border-bottom-color:#FF7A6B;color:#FF9B90}
html body .cafe-host.cafe-host .hg-slot{background:rgba(247,240,224,.92)!important;border:2px solid rgba(199,154,62,.85)!important;border-bottom:4px solid rgba(199,154,62,.95)!important;color:#1a1207!important}
html body .cafe-host.cafe-host .hg-slot.miss{border-color:rgba(255,122,107,.9)!important;color:#B3261E!important}
.hg-keys{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;width:100%;max-width:min(100%,640px);align-self:center!important;margin:0 auto!important}
.hg-kr{display:flex;gap:4px;justify-content:center}
.hg-k{flex:1 1 0;min-width:0;padding:14px 0;border-radius:11px;border:1px solid rgba(243,197,106,.25);
  background:linear-gradient(180deg,#332a1c,#1a1409);color:#FFF3DE;font:900 20px 'Tajawal',sans-serif;cursor:pointer}
.hg-k.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.hg-k.no{background:linear-gradient(180deg,#3a2620,#1c110d);color:#8b6a62;border-color:#3a2620}
.hg-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.hg-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(9,7,4,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(250,242,228,.8);line-height:1.5}
.hg-acts{flex:0 0 auto;display:flex;gap:8px}
.hg-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#3a2c18,#1d1509);color:#FFF3DE;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.hg-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,2,.88);border-radius:16px;z-index:5}
.hg-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(18,13,8,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.hg-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.hg-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#F6EBD8}
`;
function inject(){
  if (document.getElementById('hg-css')) return;
  var st = document.createElement('style'); st.id = 'hg-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function norm(ch){
  if (ch === 'أ' || ch === 'إ' || ch === 'آ') return 'ا';
  if (ch === 'ى') return 'ي';
  if (ch === 'ة') return 'ه';
  return ch;
}
var S = { tries:6, word:'', hint:'', used:{}, wrong:0, done:false, wins:0, plays:0,
          slotEls:[], keyEls:{}, msgEl:null, rootEl:null, cupEls:[], winsEl:null, triesEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function paint(){
  var w = S.word.split('');
  S.slotEls.forEach(function(el, i){
    var ch = w[i];
    el.textContent = S.used[norm(ch)] ? ch : '';
  });
  S.cupEls.forEach(function(c, i){ c.classList.toggle('out', i < S.wrong); });
  if (S.triesEl) S.triesEl.textContent = num(Math.max(0, S.tries - S.wrong));
}
function won(){ return S.word.split('').every(function(ch){ return S.used[norm(ch)]; }); }
function guess(ch){
  if (S.done) return;
  var n = norm(ch);
  if (S.used[n]) return;
  S.used[n] = true;
  var inWord = S.word.split('').some(function(c){ return norm(c) === n; });
  var k = S.keyEls[n];
  if (k) k.className = 'hg-k ' + (inWord ? 'ok' : 'no');
  if (!inWord) S.wrong++;
  paint();
  snd(inWord ? 'tap' : 'lose');
  if (won()){ S.done = true; S.wins++; store('cafe.hangman.wins', S.wins); if (S.winsEl) S.winsEl.textContent = num(S.wins); finish(true); return; }
  if (S.wrong >= S.tries){ S.done = true; finish(false); return; }
  if (S.msgEl) S.msgEl.textContent = inWord ? 'حرف موجود' : 'الحرف مش في الكلمة';
}
function finish(win){
  var ov = document.createElement('div'); ov.className = 'hg-over';
  var card = document.createElement('div'); card.className = 'hg-card';
  var h = document.createElement('h3'); h.textContent = win ? 'عرفتها' : 'الكلمة كانت: ' + S.word;
  var p = document.createElement('p'); p.textContent = win ? 'من غير ما تفضّي كل الكوبايات' : 'جرّب كلمة تانية';
  var b = document.createElement('button'); b.className = 'hg-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
  snd(win ? 'win' : 'lose');
}
function start(){
  var ov = S.rootEl.querySelector('.hg-over'); if (ov) ov.remove();
  var p = WORDS[Math.floor(Math.random() * WORDS.length)];
  S.word = p.w; S.hint = p.h; S.used = {}; S.wrong = 0; S.done = false;
  if (S.msgEl) S.msgEl.textContent = '';
  var hint = S.rootEl.querySelector('.hg-hint'); if (hint) hint.textContent = 'اللغز: ' + S.hint;
  var slots = S.rootEl.querySelector('.hg-slots');
  slots.innerHTML = ''; S.slotEls = [];
  S.word.split('').forEach(function(){
    var d = document.createElement('div'); d.className = 'hg-slot';
    slots.appendChild(d); S.slotEls.push(d);
  });
  Object.keys(S.keyEls).forEach(function(k){ S.keyEls[k].className = 'hg-k'; });
  paint();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('hangman'); if (go && go.tries) S.tries = Number(go.tries); } catch(e){}
  try { S.wins = Number(store('cafe.hangman.wins')) || 0; } catch(e){ S.wins = 0; }
  var root = document.createElement('div'); root.className = 'hg-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'hg-top';
  var nm = document.createElement('div'); nm.className = 'hg-name'; nm.textContent = 'تخمين الحروف';
  var sc = document.createElement('div'); sc.className = 'hg-scores';
  var b1 = document.createElement('div'); b1.className = 'hg-box';
  b1.innerHTML = '<span>كوبايات فاضية</span><b>0</b>'; S.triesEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'hg-box';
  b2.innerHTML = '<span>عرفتها</span><b>0</b>'; S.winsEl = b2.querySelector('b');
  S.winsEl.textContent = num(S.wins);
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'hg-stage';
  var cups = document.createElement('div'); cups.className = 'hg-cups'; S.cupEls = [];
  for (var i = 0; i < S.tries; i++){
    var c = document.createElement('div'); c.className = 'hg-cup';
    var body = document.createElement('div'); body.className = 'body';
    c.appendChild(body); cups.appendChild(c); S.cupEls.push(c);
  }
  var hint = document.createElement('div'); hint.className = 'hg-hint';
  var slots = document.createElement('div'); slots.className = 'hg-slots';
  stage.appendChild(cups); stage.appendChild(hint); stage.appendChild(slots);

  var keys = document.createElement('div'); keys.className = 'hg-keys';
  [KEYS.slice(0,10), KEYS.slice(10,20), KEYS.slice(20)].forEach(function(rk){
    var row = document.createElement('div'); row.className = 'hg-kr';
    rk.forEach(function(ch){
      var b = document.createElement('button'); b.className = 'hg-k'; b.textContent = ch;
      b.onclick = function(){ guess(ch); };
      S.keyEls[norm(ch)] = b;
      row.appendChild(b);
    });
    keys.appendChild(row);
  });

  var msg = document.createElement('div'); msg.className = 'hg-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'hg-tip';
  tip.textContent = 'اختار حرف من الكيبورد. لو الحرف في الكلمة بيظهر في مكانه، ولو مش فيها كوباية قهوة بتفضى. خلص الكوبايات تعرف الكلمة.';
  var acts = document.createElement('div'); acts.className = 'hg-acts';
  var again = document.createElement('button'); again.className = 'hg-act'; again.textContent = 'كلمة جديدة';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(keys); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return {};
}
window.CafeGames.register({
  id:'hangman', name:'تخمين الحروف',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><path d="M4 6h9M4 12h6M4 18h9"/><circle cx="17" cy="15" r="3"/></svg>',
  tagline:'كلمة مخفية · 6 كوبايات · لغز بيوصفها',
  mount: mount
});
window.HangmanGame = { state: S, guess: guess, start: start };
})(typeof window !== 'undefined' ? window : this);
