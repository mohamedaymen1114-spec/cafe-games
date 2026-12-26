/* صح ولا غلط: عبارات سريعة وانت تختار. كل إجابة صح بتزوّد النقط،
   والوقت لكل سؤال محدود. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var QS = [
  { t:'القهوة بتتصنع من حبوب محمصة', a:true },
  { t:'الشمس بتطلع من الغرب', a:false },
  { t:'العسل بيصنعه النحل', a:true },
  { t:'التمر بيتاكل مع القهوة', a:true },
  { t:'القمر بيضيء لوحده من غير الشمس', a:false },
  { t:'المية بتغلي عند ١٠٠ درجة على مستوى البحر', a:true },
  { t:'البطريق بيطير زي العصفور', a:false },
  { t:'الجمل بيخزّن المية في سنامه', a:false },
  { t:'الشاي الأخضر من نفس نبات الشاي الأسود', a:true },
  { t:'السكر بيتحط مع القهوة عادة', a:true },
  { t:'الزرافة أطول من الفيل', a:true },
  { t:'العنكبوت حشرة من ست أرجل', a:false },
  { t:'الليمون حامض', a:true },
  { t:'الصحرا فيها مطر كتير طول السنة', a:false },
  { t:'الحوت بيعيش في المية', a:true },
  { t:'الكتاب بيتقرا', a:true },
  { t:'القلم بيتمسح بيه السبورة', a:false },
  { t:'الحليب الأبيض بييجي من البقر', a:true },
  { t:'البرتقال لونه أزرق', a:false },
  { t:'الشمس بتغيب بالليل', a:true },
  { t:'النمل بيتعاون في نقل الأكل', a:true },
  { t:'الفراولة من الخضار الورقية', a:false },
  { t:'المفتاح بيفتح الباب', a:true },
  { t:'الثلج بيدوب في الشمس', a:true },
  { t:'السماء بتبان حمرا في الليل العادي', a:false }
];
var CSS = `
.tf-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#141b26,#04060a 76%)!important;
  background-color:#04060a!important;
  color:#EAF2FF;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.tf-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.tf-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FD3FF}
.tf-scores{display:flex;gap:8px;justify-content:center}
.tf-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,211,255,.28);background:rgba(8,11,17,.72)}
.tf-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,211,255,.85)}
.tf-box b{font:900 15px 'Tajawal',sans-serif;color:#F4F9FF;direction:ltr}
.tf-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}
.tf-q{width:100%;max-width:min(100%,52vh);padding:22px 16px;border-radius:18px;text-align:center;
  border:1px solid rgba(143,211,255,.3);background:rgba(10,16,24,.9);
  font:900 17px 'Tajawal',sans-serif;color:#F2F8FF;line-height:1.6}
.tf-btns{display:flex;gap:12px;width:100%;max-width:min(100%,52vh)}
.tf-b{flex:1 1 0;padding:22px 0;border-radius:16px;border:0;cursor:pointer;
  font:900 18px 'Tajawal',sans-serif;transition:transform .09s ease}
.tf-b:active{transform:translateY(1px)}
.tf-yes{background:linear-gradient(180deg,#9ff0c4,#2fae6a 60%,#146b3f);color:#04180e;
  box-shadow:inset 0 3px 0 rgba(255,255,255,.5),inset 0 -4px 0 rgba(0,60,30,.4),0 6px 14px rgba(0,0,0,.45)}
.tf-no{background:linear-gradient(180deg,#ffb3ad,#d24a45 60%,#8a1f1c);color:#1d0505;
  box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -4px 0 rgba(80,10,10,.45),0 6px 14px rgba(0,0,0,.45)}
.tf-b.pick{outline:3px solid #FFE3A8}
.tf-track{width:100%;max-width:min(100%,52vh);height:10px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;
  box-shadow:inset 0 0 0 1px rgba(143,211,255,.3)}
.tf-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#2f6fa8,#8FD3FF)}
.tf-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.tf-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(143,211,255,.2);background:rgba(5,8,12,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(238,246,255,.8);line-height:1.5}
.tf-acts{flex:0 0 auto;display:flex;gap:8px}
.tf-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,211,255,.4);
  background:linear-gradient(180deg,#20364d,#0e1a26);color:#EEF7FF;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.tf-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,5,8,.9);border-radius:16px;z-index:5}
.tf-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,211,255,.4);
  background:rgba(10,16,22,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.tf-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FD3FF}
.tf-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E9F3FA}
`;
function inject(){
  if (document.getElementById('tf-css')) return;
  var st = document.createElement('style'); st.id = 'tf-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { total:10, idx:0, score:0, right:0, wrong:0, q:null, done:false, locked:false,
          per:12000, t0:0, raf:null, qEl:null, barEl:null, msgEl:null, scoreEl:null,
          idxEl:null, rootEl:null, yesEl:null, noEl:null };
function num(v){ return String(v).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function tick(){
  if (S.done || S.locked) return;
  var left = Math.max(0, S.per - (Date.now() - S.t0));
  if (S.barEl) S.barEl.style.width = (left / S.per * 100) + '%';
  if (left <= 0){ judge(null); return; }
  S.raf = requestAnimationFrame(tick);
}
function nextQ(){
  S.locked = false;
  var pool = QS.slice();
  var q = pool[Math.floor(Math.random() * pool.length)];
  S.q = q;
  if (S.qEl) S.qEl.textContent = q.t;
  if (S.idxEl) S.idxEl.textContent = num(S.idx + 1) + ' / ' + num(S.total);
  S.t0 = Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  tick();
}
function judge(val){
  if (S.done || S.locked) return;
  S.locked = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var correct = S.q.a;
  var ok = (val === correct);
  if (ok){ S.right++; S.score += 10; snd('win'); if (S.msgEl) S.msgEl.textContent = 'صح'; }
  else { S.wrong++; snd('lose'); if (S.msgEl) S.msgEl.textContent = val === null ? 'الوقت خلص · الإجابة ' + (correct ? 'صح' : 'غلط') : 'غلط · الإجابة ' + (correct ? 'صح' : 'غلط'); }
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  S.idx++;
  setTimeout(function(){
    if (S.done) return;
    if (S.idx >= S.total){ finish(); return; }
    nextQ();
  }, 900);
}
function finish(){
  S.done = true;
  var best = Number(store('cafe.truefalse.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.truefalse.best', S.score);
  var ov = document.createElement('div'); ov.className = 'tf-over';
  var card = document.createElement('div'); card.className = 'tf-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة' + (better ? ' · أحسن نتيجة ليك' : '');
  var b = document.createElement('button'); b.className = 'tf-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.tf-over'); if (ov) ov.remove();
  S.idx = 0; S.score = 0; S.right = 0; S.wrong = 0; S.done = false; S.locked = false;
  if (S.scoreEl) S.scoreEl.textContent = '٠';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('truefalse'); if (go && go.count) S.total = Number(go.count); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'tf-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'tf-top';
  var nm = document.createElement('div'); nm.className = 'tf-name'; nm.textContent = 'صح ولا غلط';
  var sc = document.createElement('div'); sc.className = 'tf-scores';
  var b1 = document.createElement('div'); b1.className = 'tf-box';
  b1.innerHTML = '<span>سؤال</span><b>١ / ١٠</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'tf-box';
  b2.innerHTML = '<span>نقط</span><b>٠</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'tf-stage';
  var qEl = document.createElement('div'); qEl.className = 'tf-q'; S.qEl = qEl;
  var btns = document.createElement('div'); btns.className = 'tf-btns';
  var yes = document.createElement('button'); yes.className = 'tf-b tf-yes'; yes.textContent = 'صح';
  yes.onclick = function(){ judge(true); };
  var no = document.createElement('button'); no.className = 'tf-b tf-no'; no.textContent = 'غلط';
  no.onclick = function(){ judge(false); };
  btns.appendChild(yes); btns.appendChild(no);
  stage.appendChild(qEl); stage.appendChild(btns);

  var track = document.createElement('div'); track.className = 'tf-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'tf-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'tf-tip';
  tip.textContent = 'عبارة بتظهر وانت تختار «صح» أو «غلط» قبل ما الشريط يخلص. الصح +١٠.';
  var acts = document.createElement('div'); acts.className = 'tf-acts';
  var again = document.createElement('button'); again.className = 'tf-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'truefalse', name:'صح ولا غلط',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.8" stroke-linecap="round"><path d="M4 13l4 4 8-9"/><path d="M16 16l4 4M20 16l-4 4"/></svg>',
  tagline:'١٠ عبارات · صح ولا غلط · وقت لكل سؤال',
  mount: mount
});
window.TrueFalseGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
