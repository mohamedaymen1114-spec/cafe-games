/* سرعة الكلمات: سؤال بيظهر وأربع كلمات، اختار الصح قبل ما الوقت يخلص.
   كل إجابة صح بتزوّد النقط، والوقت بيقل كل مرة. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var QS = [
  { q:'حاجة بنشربها سخنة', a:'قهوة', w:['كرسي','مفتاح','شمس'] },
  { q:'بنكتب بيه', a:'قلم', w:['بحر','تمر','باب'] },
  { q:'بيبان بالليل في السما', a:'قمر', w:['سكر','قلم','نخل'] },
  { q:'بنقعد حواليها', a:'طاولة', w:['حليب','مطر','ورد'] },
  { q:'بينزل من السحاب', a:'مطر', w:['عسل','قمر','كتاب'] },
  { q:'بيعمله النحل', a:'عسل', w:['جبل','ليل','قلم'] },
  { q:'شجر البلح', a:'نخل', w:['حلم','سكر','باب'] },
  { q:'بنشيل فيها حاجتنا', a:'حقيبة', w:['بحر','تمر','قمر'] },
  { q:'فيها كتب كتير', a:'مكتبة', w:['سكر','مطر','ورد'] },
  { q:'بتنوّر النهار', a:'شمس', w:['قلم','حليب','جبل'] },
  { q:'مية مالحة كبيرة', a:'بحر', w:['عسل','كتاب','تمر'] },
  { q:'بندور بيه الباب', a:'مفتاح', w:['ورد','ليل','سكر'] },
  { q:'حلو وبيتاكل مع القهوة', a:'تمر', w:['مفتاح','شمس','قلم'] },
  { q:'بنشربها الصبح', a:'قهوة', w:['جبل','باب','مطر'] },
  { q:'عالي أوي', a:'جبل', w:['سكر','قلم','ورد'] },
  { q:'ريحته حلوة', a:'ورد', w:['حليب','مفتاح','بحر'] },
  { q:'وقت النوم', a:'ليل', w:['شمس','عسل','تمر'] },
  { q:'بنقراه', a:'كتاب', w:['قمر','نخل','مطر'] },
  { q:'أبيض ومن البقر', a:'حليب', w:['جبل','قلم','ليل'] },
  { q:'بيتحط مع الشاي', a:'سكر', w:['بحر','ورد','شمس'] }
];
var CSS = `
.wsp-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1a1420,#05030a 76%)!important;
  background-color:#05030a!important;
  color:#F6EEFF;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.wsp-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.wsp-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFB4E0}
.wsp-scores{display:flex;gap:8px;justify-content:center}
.wsp-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(255,180,224,.28);background:rgba(12,7,12,.72)}
.wsp-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(255,180,224,.85)}
.wsp-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6FC;direction:ltr}
.wsp-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px}
.wsp-q{padding:14px 18px;border-radius:16px;border:1px solid rgba(255,180,224,.35);background:rgba(20,10,20,.85);
  font:900 16px 'Tajawal',sans-serif;color:#FFF1FA;text-align:center;line-height:1.5;max-width:min(100%,52vh)}
.wsp-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:min(100%,52vh)}
.wsp-o{position:relative;padding:20px 8px;border-radius:14px;border:0;cursor:pointer;
  background:linear-gradient(180deg,#f0dcb4,#c9a873 55%,#8f7040);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.6),inset 0 -4px 0 rgba(90,65,30,.5),0 4px 10px rgba(0,0,0,.5);
  color:#2b1d08;font:900 18px 'Tajawal',sans-serif;transition:transform .09s ease}
.wsp-o:active{transform:translateY(1px)}
.wsp-o.ok{background:linear-gradient(180deg,#9ff0b9,#3FBF7A 60%,#1E7C4A);color:#04160b}
.wsp-o.no{background:linear-gradient(180deg,#c98a8a,#8a3a3a 60%,#5a1f1f);color:#ffe9e9}
.wsp-track{width:100%;max-width:min(100%,52vh);height:10px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;
  box-shadow:inset 0 0 0 1px rgba(255,180,224,.3)}
.wsp-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#FF7AC6,#FFD9E8)}
.wsp-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.wsp-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(255,180,224,.2);background:rgba(8,4,8,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(255,240,250,.8);line-height:1.5}
.wsp-acts{flex:0 0 auto;display:flex;gap:8px}
.wsp-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(255,180,224,.4);
  background:linear-gradient(180deg,#3d1f36,#1d0f1a);color:#FFF0FA;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.wsp-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,2,6,.9);border-radius:16px;z-index:5}
.wsp-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(255,180,224,.4);
  background:rgba(20,10,20,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.wsp-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#FFB4E0}
.wsp-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#FFEFFA}
`;
function inject(){
  if (document.getElementById('wsp-css')) return;
  var st = document.createElement('style'); st.id = 'wsp-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { dur:45000, t0:0, raf:null, score:0, streak:0, best:0, q:null, done:false, locked:false,
          qEl:null, optEls:[], barEl:null, msgEl:null, scoreEl:null, rootEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function left(){ return Math.max(0, S.dur - (Date.now() - S.t0)); }
function tick(){
  if (S.done) return;
  var pct = left() / S.dur * 100;
  if (S.barEl) S.barEl.style.width = Math.max(0, pct) + '%';
  if (pct <= 0){ finish(); return; }
  S.raf = requestAnimationFrame(tick);
}
function nextQ(){
  S.locked = false;
  if (S.msgEl) S.msgEl.textContent = '';
  var q = QS[Math.floor(Math.random() * QS.length)];
  S.q = q;
  if (S.qEl) S.qEl.textContent = q.q;
  var opts = (window.CafeOpts && CafeOpts.build(q)) || q.w.concat([q.a]);
  for (var i = opts.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  S.optEls.forEach(function(el, i){
    el.textContent = opts[i];
    el.className = 'wsp-o';
    el.setAttribute('data-v', opts[i]);
  });
}
function answer(el){
  if (S.done || S.locked) return;
  var v = el.getAttribute('data-v');
  if (v === S.q.a){
    S.locked = true;
    el.classList.add('ok');
    S.score += 10; S.streak++;
    if (S.scoreEl) S.scoreEl.textContent = num(S.score);
    if (S.msgEl) S.msgEl.textContent = S.streak >= 3 ? ('متتالية ' + num(S.streak) + ' · كمّل') : 'صح';
    snd('win');
    setTimeout(function(){ if (!S.done) nextQ(); }, 320);
  } else {
    el.classList.add('no');
    S.streak = 0;
    S.score = Math.max(0, S.score - 5);
    if (S.scoreEl) S.scoreEl.textContent = num(S.score);
    if (S.msgEl) S.msgEl.textContent = 'غلط · ناقص 5';
    snd('lose');
  }
}
function finish(){
  S.done = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  if (S.barEl) S.barEl.style.width = '0%';
  var best = Number(store('cafe.wordspeed.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.wordspeed.best', S.score);
  var win = S.score > 0 && S.right >= Math.ceil(S.total / 2);
  try { if (window.CafePlayerStats) CafePlayerStats.bump(win); } catch(e){}
  if (window.CafeEndScreen){
    CafeEndScreen.show({ host: S.rootEl, win: win,
      title: win ? 'خلصت بوقت حلو!' : 'وقتك خلص',
      sub: win ? 'أداء جامد — كمّل كده' : 'معوضة في الجولة الجاية',
      stats: [ {label:'إجابات صح', value:S.right || 0}, {label:'النقاط', value:S.score},
               {label:'أحسن نتيجة', value:Math.max(best, S.score)} ],
      button: 'رجوع للألعاب', onClose: function(){ try { backHome(); } catch(e){} } });
    snd('win');
    return;
  }
  var ov = document.createElement('div'); ov.className = 'wsp-over';
  var card = document.createElement('div'); card.className = 'wsp-card';
  var h = document.createElement('h3'); h.textContent = 'وقتك خلص';
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة' + (better ? ' · أحسن نتيجة ليك' : '');
  card.appendChild(h); card.appendChild(p); ov.appendChild(card);
  S.rootEl.appendChild(ov);
  snd('win');
}
function start(){
  var ov = S.rootEl.querySelector('.wsp-over'); if (ov) ov.remove();
  if (S.raf) cancelAnimationFrame(S.raf);
  S.score = 0; S.streak = 0; S.done = false; S.locked = false;
  S.t0 = Date.now();
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
  tick();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('wordspeed'); if (go && go.dur) S.dur = Number(go.dur) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'wsp-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'wsp-top';
  var nm = document.createElement('div'); nm.className = 'wsp-name'; nm.textContent = 'سرعة الكلمات';
  var sc = document.createElement('div'); sc.className = 'wsp-scores';
  var b1 = document.createElement('div'); b1.className = 'wsp-box';
  b1.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'wsp-box';
  b2.innerHTML = '<span>الوقت</span><b>' + num(Math.round(S.dur / 1000)) + ' ث</b>';
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'wsp-stage';
  var qEl = document.createElement('div'); qEl.className = 'wsp-q'; S.qEl = qEl;
  var opts = document.createElement('div'); opts.className = 'wsp-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'wsp-o'; b.type = 'button';
      b.onclick = function(){ answer(b); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(qEl); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'wsp-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'wsp-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'wsp-tip';
  tip.textContent = 'سؤال بيظهر وأربع كلمات. دوس على الكلمة الصح قبل ما الشريط يخلص. الصح +10 والغلط −5.';

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); 
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'wordspeed', name:'سرعة الكلمات',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#FFB4E0" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="7"/><path d="M12 13V9M12 4h3"/></svg>',
  tagline:'45 ثانية · اختار الصح · نقاط ومتتالية',
  mount: mount
});
window.WordSpeedGame = { state: S, answer: answer, start: start };
})(typeof window !== 'undefined' ? window : this);
