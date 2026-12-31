/* كلمة في دقيقة: سؤال عن الدولة وعاصمتها من أربع إجابات. وقت لكل سؤال ونقط. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var QS = [
  { q:'كلمة معناها: مكان بيتجمع فيه الناس عشان يشتروا؟', a:'سوق', w:['مصنع','مزرعة','مطار'] },
  { q:'كلمة معناها: اللي بيحرس البلد وبيوقف المجرمين؟', a:'شرطي', w:['مهندس','تاجر','نجار'] },
  { q:'كلمة معناها: اللي بيبني البيوت بالطوب؟', a:'بنّاء', w:['حداد','خباز','صبّاغ'] },
  { q:'كلمة معناها: اللي بيخبز العيش؟', a:'خباز', w:['جزار','حلواني','بنّاء'] },
  { q:'كلمة معناها: اللي بيصلّح العربيات؟', a:'ميكانيكي', w:['كهربائي','نجار','حلاق'] },
  { q:'كلمة معناها: اللي بيقص الشعر؟', a:'حلاق', w:['خياط','جزار','صبّاغ'] },
  { q:'كلمة معناها: حاجة بنشربها الصبح وبتطلع من البقرة؟', a:'لبن', w:['عصير','شاي','مية'] },
  { q:'كلمة معناها: فاكهة صفرا وطويلة والقرد بيحبها؟', a:'موز', w:['تفاح','عنب','فراولة'] },
  { q:'كلمة معناها: حاجة بنكتب بيها على السبورة؟', a:'طباشير', w:['قلم','فرشة','مقص'] },
  { q:'كلمة معناها: مكان بنروحه نتعلم فيه؟', a:'مدرسة', w:['مستشفى','مطعم','ملعب'] },
  { q:'كلمة معناها: مكان بنروحه لما نتعبان؟', a:'مستشفى', w:['مدرسة','سوق','سينما'] },
  { q:'كلمة معناها: اللي بيطير في السما وليه جناحات؟', a:'طيارة', w:['عربية','قطر','مركب'] },
  { q:'كلمة معناها: حاجة بتطلع في السما بعد المطر؟', a:'قوس قزح', w:['شمس','سحابة','نجمة'] },
  { q:'كلمة معناها: الوقت اللي بنام فيه؟', a:'الليل', w:['الصبح','الضهر','العصر'] },
  { q:'كلمة معناها: اللي بيحمل المرض وييجي في الشتا؟', a:'برد', w:['حر','سخونية','زحمة'] },
  { q:'كلمة معناها: حاجة بنفتح بيها الباب؟', a:'مفتاح', w:['قفل','شباك','كرسي'] },
  { q:'كلمة معناها: اللي بيجيب الأكل للطاولة في المطعم؟', a:'ويتر', w:['طباخ','سواق','بواب'] },
  { q:'كلمة معناها: حاجة بنشيل بيها المية من البير؟', a:'سطل', w:['طبق','كوباية','شنطة'] },
  { q:'كلمة معناها: الحيوان اللي بيحلبوا منه اللبن؟', a:'بقرة', w:['فرخة','خروف','قطة'] },
  { q:'كلمة معناها: حاجة بتحصل كل سنة في نفس اليوم؟', a:'عيد', w:['مصيف','شتا','أجازة'] }
];
var CSS = `
.wm-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1E6B4A,#0B3326 78%)!important;
  background-color:#0B3326!important;
  color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.wm-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.wm-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FE0B8}
.wm-scores{display:flex;gap:8px;justify-content:center}
.wm-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,224,184,.28);background:rgba(7,12,10,.72)}
.wm-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,224,184,.85)}
.wm-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.wm-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.wm-q{width:100%;max-width:min(100%,50vh);padding:24px 16px;border-radius:18px;text-align:center;
  border:1px solid rgba(143,224,184,.3);background:rgba(9,16,13,.9);
  font:900 18px 'Tajawal',sans-serif;color:#F2FFF8;line-height:1.6}
.wm-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:min(100%,50vh)}
.wm-o{padding:18px 8px;border-radius:13px;border:1px solid rgba(143,224,184,.3);cursor:pointer;
  background:linear-gradient(180deg,#1c3029,#0d1a16);color:#EFFFFA;font:900 15px 'Tajawal',sans-serif}
.wm-o:active{transform:translateY(1px)}
.wm-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.wm-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f);border-color:#8a3a3a;color:#ffe9e9}
.wm-track{width:100%;max-width:min(100%,50vh);height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.wm-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#1d7a68,#8FE0B8)}
.wm-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.wm-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,224,184,.2);background:rgba(4,8,7,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.wm-acts{flex:0 0 auto;display:flex;gap:8px}
.wm-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,224,184,.4);
  background:linear-gradient(180deg,#1d3f33,#0c1e18);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.wm-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,7,5,.9);border-radius:16px;z-index:5}
.wm-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,224,184,.4);
  background:rgba(9,16,13,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.wm-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FE0B8}
.wm-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
`;
function inject(){
  if (document.getElementById('wm-css')) return;
  var st = document.createElement('style'); st.id = 'wm-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { total:10, idx:0, right:0, score:0, locked:false, done:false, q:null, per:12000, t0:0, raf:null,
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
function nextQ(){
  S.locked = false;
  if (S.msgEl) S.msgEl.textContent = '';
  var q = S.bank[S.idx % S.bank.length];
  S.q = q;
  if (S.qEl) S.qEl.textContent = q.q;
  var opts = (window.CafeOpts && CafeOpts.build(q)) || q.w.concat([q.a]);
  for (var i = opts.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  S.optEls.forEach(function(el, i){
    el.textContent = opts[i]; el.className = 'wm-o'; el.setAttribute('data-v', opts[i]);
  });
  if (S.idxEl) S.idxEl.textContent = num(S.idx + 1) + ' / ' + num(S.total);
  S.t0 = Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  tick();
}
function judge(v){
  if (S.done || S.locked) return;
  S.locked = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var ok = v === S.q.a;
  S.optEls.forEach(function(o){
    if (o.getAttribute('data-v') === S.q.a) o.classList.add('ok');
    else if (o.getAttribute('data-v') === v) o.classList.add('no');
  });
  if (ok){ S.right++; S.score += 10; snd('win'); if (S.msgEl) S.msgEl.textContent = 'صح'; }
  else { snd('lose'); if (S.msgEl) S.msgEl.textContent = (v === null ? 'الوقت خلص · ' : 'غلط · ') + S.q.a; }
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
  var best = Number(store('cafe.wordminute.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.capitals.best', S.score);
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
  var ov = document.createElement('div'); ov.className = 'wm-over';
  var card = document.createElement('div'); card.className = 'wm-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة';
  card.appendChild(h); card.appendChild(p); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.wm-over'); if (ov) ov.remove();
  S.idx = 0; S.right = 0; S.score = 0; S.done = false; S.locked = false;
  S.bank = QS.slice();
  for (var i = S.bank.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = S.bank[i]; S.bank[i] = S.bank[j]; S.bank[j] = t; }
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('wordminute'); if (go && go.count) S.total = Number(go.count); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'wm-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'wm-top';
  var nm = document.createElement('div'); nm.className = 'wm-name'; nm.textContent = 'كلمة في دقيقة';
  var sc = document.createElement('div'); sc.className = 'wm-scores';
  var b1 = document.createElement('div'); b1.className = 'wm-box';
  b1.innerHTML = '<span>سؤال</span><b>1 / 10</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'wm-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'wm-stage';
  var qEl = document.createElement('div'); qEl.className = 'wm-q'; S.qEl = qEl;
  var opts = document.createElement('div'); opts.className = 'wm-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'wm-o'; b.type = 'button';
      b.onclick = function(){ judge(b.getAttribute('data-v')); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(qEl); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'wm-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'wm-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'wm-tip';
  tip.textContent = 'أكبر عدد كلمات صح في دقيقة. كل كلمة صح بتزود 10 نقط.';

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); 
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'wordminute', name:'كلمة في دقيقة',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FE0B8" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/></svg>',
  tagline:'دقيقة واحدة · كلمات على قد ما تقدر',
  mount: mount
});
window.WordMinuteGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
