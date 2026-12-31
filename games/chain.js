/* سلسلة الكلمات: كل كلمة تبدأ بآخر حرف في اللي قبلها. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var WORDS = ['مدرسة','كتاب','باب','بيت','تمر','رمان','نهر','رمل','ليمون','نور','وردة','تفاحة','حمامة','قمر','رجل','لحم','موز','زيتون','نحلة','خبز','زهرة','عسل','سمكة','كوب','برتقال','لوز','زجاج','جبل','لمبة','هاتف','فيل','لسان','نمل','هدهد','دجاجة','جرس','أرنب','بطة','تفاح','حصان','نجمة','عين','نحاس','ساعة','عربة','هرم','مفتاح','حوت','تاج','جمل','لؤلؤ','ورقة'];
var CSS = `
.ch-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#14201c,#040806 76%)!important;
  background-color:#040806!important;
  color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.ch-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.ch-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FE0B8}
.ch-scores{display:flex;gap:8px;justify-content:center}
.ch-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,224,184,.28);background:rgba(7,12,10,.72)}
.ch-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,224,184,.85)}
.ch-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.ch-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.ch-q{width:100%;max-width:min(100%,50vh);padding:24px 16px;border-radius:18px;text-align:center;
  border:1px solid rgba(143,224,184,.3);background:rgba(9,16,13,.9);
  font:900 18px 'Tajawal',sans-serif;color:#F2FFF8;line-height:1.6}
.ch-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:min(100%,50vh)}
.ch-o{padding:18px 8px;border-radius:13px;border:1px solid rgba(143,224,184,.3);cursor:pointer;
  background:linear-gradient(180deg,#1c3029,#0d1a16);color:#EFFFFA;font:900 15px 'Tajawal',sans-serif}
.ch-o:active{transform:translateY(1px)}
.ch-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.ch-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f);border-color:#8a3a3a;color:#ffe9e9}
.ch-track{width:100%;max-width:min(100%,50vh);height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.ch-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#1d7a68,#8FE0B8)}
.ch-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.ch-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,224,184,.2);background:rgba(4,8,7,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.ch-acts{flex:0 0 auto;display:flex;gap:8px}
.ch-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,224,184,.4);
  background:linear-gradient(180deg,#1d3f33,#0c1e18);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.ch-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,7,5,.9);border-radius:16px;z-index:5}
.ch-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,224,184,.4);
  background:rgba(9,16,13,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.ch-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FE0B8}
.ch-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
`;
function inject(){
  if (document.getElementById('ch-css')) return;
  var st = document.createElement('style'); st.id = 'ch-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { chain:'', letter:'', answer:'', total:10, idx:0, right:0, score:0, locked:false, done:false, q:null, per:20000, t0:0, raf:null,
          qEl:null, optEls:[], msgEl:null, barEl:null, idxEl:null, scoreEl:null, rootEl:null, bank:[] };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function tick(){
  if (S.done || S.locked) return;
  var left = Math.max(0, S.per - (Date.now() - S.t0));
  if (S.barEl) S.barEl.style.width = (left / S.per * 100) + '%';
  if (left <= 0){ judge(null); return; }
  S.raf = requestAnimationFrame(tick);
}
function norm(s){
  return String(s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627')
    .replace(/\u0629/g,'\u0647').replace(/[\u0649\u0626]/g,'\u064A').replace(/\u0624/g,'\u0648');
}
function pick(a){ return a[Math.floor(Math.random()*a.length)]; }
function nextQ(){
  S.locked = false;
  var L = norm(S.chain).slice(-1);
  var cands = WORDS.filter(function(w){ return norm(w).charAt(0) === L && norm(w) !== norm(S.chain); });
  if (!cands.length){
    S.chain = pick(WORDS);
    L = norm(S.chain).slice(-1);
    cands = WORDS.filter(function(w){ return norm(w).charAt(0) === L; });
  }
  var ans = pick(cands);
  var bad = WORDS.filter(function(w){ return norm(w).charAt(0) !== L; });
  var opts = [ans];
  while (opts.length < 4 && bad.length){
    var c = bad.splice(Math.floor(Math.random()*bad.length),1)[0];
    if (opts.indexOf(c) < 0) opts.push(c);
  }
  for (var i = opts.length-1; i > 0; i--){ var j = Math.floor(Math.random()*(i+1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  S.letter = L; S.answer = ans;
  if (S.qEl) S.qEl.textContent = 'الكلمة اللي بعد «' + S.chain + '» تبدأ بحرف «' + L + '»';
  S.optEls.forEach(function(el,i){ el.textContent = opts[i]; el.className = 'ch-o'; el.setAttribute('data-v', opts[i]); });
  if (S.idxEl) S.idxEl.textContent = num(S.idx+1) + ' / ' + num(S.total);
  S.t0 = Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  tick();
}
function judge(v){
  if (S.done || S.locked) return;
  S.locked = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var ok = !!v && norm(v).charAt(0) === S.letter;
  S.optEls.forEach(function(o){
    if (o.getAttribute('data-v') === S.answer) o.classList.add('ok');
    else if (o.getAttribute('data-v') === v) o.classList.add('no');
  });
  if (ok){ S.right++; S.score += 10; S.chain = v; snd('win'); if (S.msgEl) S.msgEl.textContent = 'صح · كمّل السلسلة'; }
  else { snd('lose'); if (S.msgEl) S.msgEl.textContent = (v === null ? 'الوقت خلص' : 'غلط') + ' · كان فيه «' + S.answer + '»';
    /* السلسلة لازم تتقدّم بالكلمة الصح حتى لو اللاعب غلط أو الوقت خلص،
       وإلا نفس السؤال بيتكرر بنفس الحرف */
    if (S.answer) S.chain = S.answer; }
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
  var best = Number(store('cafe.chain.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.capitals.best', S.score);
  var ov = document.createElement('div'); ov.className = 'ch-over';
  var card = document.createElement('div'); card.className = 'ch-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة' + (better ? ' · أحسن نتيجة ليك' : '');
  var b = document.createElement('button'); b.className = 'ch-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.ch-over'); if (ov) ov.remove();
  S.idx = 0; S.right = 0; S.score = 0; S.done = false; S.locked = false;
  S.chain = pick(WORDS);
  for (var i = S.bank.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = S.bank[i]; S.bank[i] = S.bank[j]; S.bank[j] = t; }
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('chain'); if (go && go.count) S.total = Number(go.count); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'ch-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'ch-top';
  var nm = document.createElement('div'); nm.className = 'ch-name'; nm.textContent = 'سلسلة الكلمات';
  var sc = document.createElement('div'); sc.className = 'ch-scores';
  var b1 = document.createElement('div'); b1.className = 'ch-box';
  b1.innerHTML = '<span>سؤال</span><b>1 / 10</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'ch-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'ch-stage';
  var qEl = document.createElement('div'); qEl.className = 'ch-q'; S.qEl = qEl;
  var opts = document.createElement('div'); opts.className = 'ch-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'ch-o'; b.type = 'button';
      b.onclick = function(){ judge(b.getAttribute('data-v')); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(qEl); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'ch-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'ch-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'ch-tip';
  tip.textContent = 'كل كلمة تبدأ بآخر حرف في اللي قبلها. الصح بيزود 10 نقط وبتكمل السلسلة.';
  var acts = document.createElement('div'); acts.className = 'ch-acts';
  var again = document.createElement('button'); again.className = 'ch-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'chain', name:'سلسلة الكلمات',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FE0B8" stroke-width="1.7" stroke-linecap="round"><path d="M7 8h4a3 3 0 0 1 0 6H7zM13 14h4a3 3 0 0 1 0 6h-4z"/></svg>',
  tagline:'سلسلة كلمات · كل كلمة تبدأ بآخر حرف',
  mount: mount
});
window.ChainGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
