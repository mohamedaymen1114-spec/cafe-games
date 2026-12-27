/* من سيربح: سلم أسئلة بيصعّد. كل سؤال 4 إجابات، ومساعدة 50:50 ومساعدة القهوجي.
   غلطة واحدة وبتقف على آخر جائزة مضمونة. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var BANK = [
  { q:'إيه اللي بنشربه الصبح عادة؟', a:'قهوة', w:['بنزين','صابون','رمل'] },
  { q:'إيه لون السماء في يوم صافي؟', a:'أزرق', w:['أحمر','أخضر','أسود'] },
  { q:'كام يوم في الأسبوع؟', a:'7', w:['5','9','10'] },
  { q:'إيه اللي بيعمله النحل؟', a:'عسل', w:['خبز','جبنة','زيت'] },
  { q:'عاصمة مصر إيه؟', a:'القاهرة', w:['الإسكندرية','أسوان','طنطا'] },
  { q:'إيه أطول نهر في العالم (المعروف)؟', a:'النيل', w:['الدانوب','الأمازون','الفرات'] },
  { q:'كام لاعب في فريق كورة القدم على الملعب؟', a:'11', w:['9','12','13'] },
  { q:'إيه الغاز اللي بنتنفسه عشان نعيش؟', a:'أكسجين', w:['نيتروجين','هيليوم','ميثان'] },
  { q:'مين اللي كتب «الحرافيش»؟', a:'نجيب محفوظ', w:['طه حسين','توفيق الحكيم','يوسف إدريس'] },
  { q:'إيه أكبر كوكب في المجموعة الشمسية؟', a:'المشتري', w:['زحل','الأرض','نبتون'] }
];
var PRIZES = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000];
var CSS = `
.ml-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#101a2c,#03050a 76%)!important;
  background-color:#03050a!important;
  color:#EDF3FF;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.ml-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.ml-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.ml-scores{display:flex;gap:8px;justify-content:center}
.ml-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.28);background:rgba(8,12,20,.75)}
.ml-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.ml-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF8EA;direction:ltr}
.ml-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.ml-ladder{width:100%;max-width:min(100%,46vh);display:flex;flex-direction:column-reverse;gap:3px}
.ml-step{display:flex;justify-content:space-between;padding:3px 10px;border-radius:7px;
  font:800 11px 'Tajawal',sans-serif;color:rgba(240,246,255,.55);background:rgba(255,255,255,.03)}
.ml-step.on{background:linear-gradient(90deg,rgba(243,197,106,.35),rgba(243,197,106,.12));color:#FFF3D6}
.ml-step.done{color:#8FE0B8}
.ml-q{width:100%;max-width:min(100%,50vh);padding:18px 14px;border-radius:16px;text-align:center;
  border:1px solid rgba(243,197,106,.35);background:rgba(10,16,28,.92);
  font:900 16px 'Tajawal',sans-serif;color:#F7FAFF;line-height:1.6}
.ml-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px;width:100%;max-width:min(100%,50vh)}
.ml-o{padding:16px 8px;border-radius:13px;border:1px solid rgba(243,197,106,.3);cursor:pointer;
  background:linear-gradient(180deg,#1b2536,#0d1420);color:#F2F7FF;font:900 15px 'Tajawal',sans-serif;
  transition:transform .09s ease,background .15s ease}
.ml-o:active{transform:translateY(1px)}
.ml-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.ml-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f);border-color:#8a3a3a;color:#ffe9e9}
.ml-o.gone{opacity:.25;pointer-events:none}
.ml-acts{flex:0 0 auto;display:flex;gap:8px;width:100%;max-width:min(100%,50vh)}
.ml-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#3a2c18,#1d1509);color:#FFF3DE;font:900 12.5px 'Tajawal',sans-serif;cursor:pointer}
.ml-act:disabled{opacity:.4;cursor:default}
.ml-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.ml-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(243,197,106,.2);background:rgba(6,9,14,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(240,246,255,.8);line-height:1.5}
.ml-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,4,8,.9);border-radius:16px;z-index:5}
.ml-card{text-align:center;padding:18px 20px;border-radius:16px;border:1px solid rgba(243,197,106,.45);
  background:rgba(10,15,24,.97);box-shadow:0 18px 40px rgba(0,0,0,.65)}
.ml-card h3{margin:0 0 4px;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.ml-card p{margin:0 0 12px;font:700 12.5px 'Tajawal',sans-serif;color:#EDF3FF}
`;
function inject(){
  if (document.getElementById('ml-css')) return;
  var st = document.createElement('style'); st.id = 'ml-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { idx:0, prize:0, locked:false, done:false, bank:[], q:null, opts:[],
          fifty:true, chef:true, steps:[], rootEl:null, qEl:null, optEls:[], msgEl:null,
          prizeEl:null, stepEl:null, fiftyEl:null, chefEl:null, ladderEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function ladder(){
  S.ladderEl.innerHTML = '';
  S.steps = [];
  PRIZES.forEach(function(p, i){
    var d = document.createElement('div'); d.className = 'ml-step';
    d.innerHTML = '<span>' + num(i + 1) + '</span><b>' + num(p) + '</b>';
    d.style.direction = 'rtl';
    S.ladderEl.appendChild(d); S.steps.push(d);
  });
  paintLadder();
}
function paintLadder(){
  S.steps.forEach(function(d, i){
    d.classList.toggle('on', i === S.idx);
    d.classList.toggle('done', i < S.idx);
  });
  if (S.prizeEl) S.prizeEl.textContent = num(S.prize);
}
function nextQ(){
  if (S.idx >= PRIZES.length){ finish(true); return; }
  var q = S.bank[S.idx % S.bank.length];
  S.q = q; S.locked = false;
  var opts = (window.CafeOpts && CafeOpts.build(q)) || q.w.concat([q.a]);
  for (var i = opts.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  S.opts = opts;
  if (S.qEl) S.qEl.textContent = q.q;
  S.optEls.forEach(function(el, i){
    el.textContent = opts[i];
    el.className = 'ml-o';
    el.setAttribute('data-v', opts[i]);
  });
  paintLadder();
  if (S.msgEl) S.msgEl.textContent = '';
}
function answer(el){
  if (S.locked || S.done) return;
  var v = el.getAttribute('data-v');
  if (v === S.q.a){
    S.locked = true;
    el.classList.add('ok');
    S.prize = PRIZES[S.idx];
    snd('win');
    if (S.msgEl) S.msgEl.textContent = 'صح · ' + num(S.prize);
    S.idx++;
    paintLadder();
    setTimeout(function(){ if (!S.done) nextQ(); }, 700);
  } else {
    S.locked = true; S.done = true;
    el.classList.add('no');
    S.optEls.forEach(function(o){ if (o.getAttribute('data-v') === S.q.a) o.classList.add('ok'); });
    snd('lose');
    finish(false);
  }
}
function useFifty(){
  if (!S.fifty || S.locked || S.done) return;
  S.fifty = false;
  if (S.fiftyEl) S.fiftyEl.disabled = true;
  var wrong = S.optEls.filter(function(o){ return o.getAttribute('data-v') !== S.q.a; });
  for (var i = wrong.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = wrong[i]; wrong[i] = wrong[j]; wrong[j] = t; }
  wrong.slice(0, 2).forEach(function(o){ o.classList.add('gone'); });
  if (S.msgEl) S.msgEl.textContent = 'شيلنا إجابتين غلط';
  snd('tap');
}
function useChef(){
  if (!S.chef || S.locked || S.done) return;
  S.chef = false;
  if (S.chefEl) S.chefEl.disabled = true;
  if (S.msgEl) S.msgEl.textContent = 'القهوجي بيقول: الإجابة فيها ' + num(S.q.a.length) + ' حروف وتبدأ بـ«' + S.q.a[0] + '»';
  snd('tap');
}
function finish(won){
  var best = Number(store('cafe.millionaire.best')) || 0;
  if (S.prize > best) store('cafe.millionaire.best', S.prize);
  var win = S.right >= Math.ceil(S.total / 2);
  try { if (window.CafePlayerStats) CafePlayerStats.bump(win); } catch(e){}
  if (window.CafeEndScreen){
    CafeEndScreen.show({ host: S.rootEl, win: win,
      title: win ? 'كسبت الجولة!' : 'خسرت الجولة',
      sub: win ? 'أداء جامد — كمّل كده' : 'معوضة في الجولة الجاية',
      stats: [ {label:'إجابات صح', value:S.right}, {label:'من', value:S.total},
               {label:'النقاط', value:S.score}, {label:'أحسن نتيجة', value:Math.max(best, S.score)} ],
      button: 'رجوع للألعاب', onClose: function(){ try { backHome(); } catch(e){} } });
    return;
  }
  var ov = document.createElement('div'); ov.className = 'ml-over';
  var card = document.createElement('div'); card.className = 'ml-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة';
  card.appendChild(h); card.appendChild(p); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.ml-over'); if (ov) ov.remove();
  S.idx = 0; S.prize = 0; S.done = false; S.locked = false; S.fifty = true; S.chef = true;
  S.bank = BANK.slice();
  for (var i = S.bank.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = S.bank[i]; S.bank[i] = S.bank[j]; S.bank[j] = t; }
  if (S.fiftyEl) S.fiftyEl.disabled = false;
  if (S.chefEl) S.chefEl.disabled = false;
  ladder();
  nextQ();
}
function mount(host, ctx){
  inject();
  var root = document.createElement('div'); root.className = 'ml-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'ml-top';
  var nm = document.createElement('div'); nm.className = 'ml-name'; nm.textContent = 'من سيربح';
  var sc = document.createElement('div'); sc.className = 'ml-scores';
  var b1 = document.createElement('div'); b1.className = 'ml-box';
  b1.innerHTML = '<span>نقطك</span><b>0</b>'; S.prizeEl = b1.querySelector('b');
  sc.appendChild(b1);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'ml-stage';
  var ladderEl = document.createElement('div'); ladderEl.className = 'ml-ladder'; S.ladderEl = ladderEl;
  var qEl = document.createElement('div'); qEl.className = 'ml-q'; S.qEl = qEl;
  var opts = document.createElement('div'); opts.className = 'ml-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'ml-o'; b.type = 'button';
      b.onclick = function(){ answer(b); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(ladderEl); stage.appendChild(qEl); stage.appendChild(opts);

  var acts = document.createElement('div'); acts.className = 'ml-acts';
  var fifty = document.createElement('button'); fifty.className = 'ml-act'; fifty.textContent = '50:50';
  fifty.onclick = function(){ useFifty(); }; S.fiftyEl = fifty;
  var chef = document.createElement('button'); chef.className = 'ml-act'; chef.textContent = 'اسأل القهوجي';
  chef.onclick = function(){ useChef(); }; S.chefEl = chef;
  acts.appendChild(fifty); acts.appendChild(chef);

  var msg = document.createElement('div'); msg.className = 'ml-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'ml-tip';
  tip.textContent = '10 أسئلة وكل سؤال أعلى من اللي قبله. غلطة واحدة بتوقف اللعب وبتاخد آخر نقطة وصلت لها. عندك مساعدتين: 50:50 و«اسأل القهوجي».';

  root.appendChild(top); root.appendChild(stage);  root.appendChild(msg); root.appendChild(tip);
  host.appendChild(root);
  start();
  return {};
}
window.CafeGames.register({
  id:'millionaire', name:'من سيربح',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v8M8 12h8"/></svg>',
  tagline:'10 أسئلة · سلم نقاط · مساعدتين',
  mount: mount
});
window.MillionaireGame = { state: S, answer: answer, start: start };
})(typeof window !== 'undefined' ? window : this);
