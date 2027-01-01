/* العواصم: سؤال عن الدولة وعاصمتها من أربع إجابات. وقت لكل سؤال ونقط. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var QS = [
  { q:'عاصمة مصر؟', a:'القاهرة', w:['الإسكندرية','أسوان','المنصورة'] },
  { q:'عاصمة السعودية؟', a:'الرياض', w:['جدة','مكة','الدمام'] },
  { q:'عاصمة الإمارات؟', a:'أبوظبي', w:['دبي','الشارقة','العين'] },
  { q:'عاصمة المغرب؟', a:'الرباط', w:['الدار البيضاء','مراكش','فاس'] },
  { q:'عاصمة تونس؟', a:'تونس', w:['صفاقس','سوسة','القيروان'] },
  { q:'عاصمة الأردن؟', a:'عمّان', w:['إربد','الزرقاء','العقبة'] },
  { q:'عاصمة لبنان؟', a:'بيروت', w:['طرابلس','صيدا','جبيل'] },
  { q:'عاصمة العراق؟', a:'بغداد', w:['البصرة','الموصل','أربيل'] },
  { q:'عاصمة الكويت؟', a:'الكويت', w:['الأحمدي','حولي','الجهراء'] },
  { q:'عاصمة قطر؟', a:'الدوحة', w:['الوكرة','الخور','الريان'] },
  { q:'عاصمة تركيا؟', a:'أنقرة', w:['إسطنبول','إزمير','بورصة'] },
  { q:'عاصمة فرنسا؟', a:'باريس', w:['ليون','مرسيليا','نيس'] },
  { q:'عاصمة إيطاليا؟', a:'روما', w:['ميلانو','نابولي','تورينو'] },
  { q:'عاصمة إسبانيا؟', a:'مدريد', w:['برشلونة','إشبيلية','فالنسيا'] },
  { q:'عاصمة ألمانيا؟', a:'برلين', w:['ميونخ','هامبورغ','كولونيا'] },
  { q:'عاصمة اليابان؟', a:'طوكيو', w:['أوساكا','كيوتو','ناغويا'] },
  { q:'عاصمة الصين؟', a:'بكين', w:['شنغهاي','هونغ كونغ','قوانغتشو'] },
  { q:'عاصمة الهند؟', a:'نيودلهي', w:['مومباي','كالكوتا','بنغالور'] },
  { q:'عاصمة البرازيل؟', a:'برازيليا', w:['ريو دي جانيرو','ساو باولو','سلفادور'] },
  { q:'عاصمة أمريكا؟', a:'واشنطن', w:['نيويورك','شيكاغو','لوس أنجلوس'] },
  { q:'عاصمة كندا؟', a:'أوتاوا', w:['تورونتو','مونتريال','فانكوفر'] },
  { q:'عاصمة إنجلترا؟', a:'لندن', w:['مانشستر','ليفربول','برمنغهام'] },
  { q:'عاصمة السودان؟', a:'الخرطوم', w:['بورتسودان','أم درمان','كسلا'] },
  { q:'عاصمة الجزائر؟', a:'الجزائر', w:['وهران','قسنطينة','عنابة'] }
];
var CSS = `
.cap-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1E6B4A,#0B3326 78%)!important;
  background-color:#0B3326!important;
  color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.cap-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.cap-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FE0B8}
.cap-scores{display:flex;gap:8px;justify-content:center}
.cap-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,224,184,.28);background:rgba(7,12,10,.72)}
.cap-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,224,184,.85)}
.cap-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.cap-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.cap-q{width:100%;max-width:min(100%,50vh);padding:24px 16px;border-radius:18px;text-align:center;
  border:1px solid rgba(143,224,184,.3);background:rgba(9,16,13,.9);
  font:900 18px 'Tajawal',sans-serif;color:#F2FFF8;line-height:1.6}
.cap-opts{max-width:min(100%,760px)!important;margin:0 auto!important;display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%;max-width:min(100%,50vh)}
.cap-o{padding:18px 8px;border-radius:13px;border:1px solid rgba(143,224,184,.3);cursor:pointer;
  background:linear-gradient(180deg,#1c3029,#0d1a16);color:#EFFFFA;font:900 15px 'Tajawal',sans-serif}
.cap-o:active{transform:translateY(1px)}
.cap-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.cap-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f);border-color:#8a3a3a;color:#ffe9e9}
.cap-track{width:100%;max-width:min(100%,760px);height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.cap-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#1d7a68,#8FE0B8)}
.cap-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.cap-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,224,184,.2);background:rgba(4,8,7,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.cap-acts{flex:0 0 auto;display:flex;gap:8px}
.cap-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,224,184,.4);
  background:linear-gradient(180deg,#1d3f33,#0c1e18);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.cap-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,7,5,.9);border-radius:16px;z-index:5}
.cap-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,224,184,.4);
  background:rgba(9,16,13,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.cap-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FE0B8}
.cap-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
/* ===== المشهد: طاولة حقيقية بإضاءة وعمق، الكارت قاعد عليها ===== */
html body .cafe-host .cap-root{background:radial-gradient(130% 70% at 50% -10%,#1C5340 0%,#0C2E22 46%,#06190F 100%)!important}
.cap-root>*{position:relative;z-index:1}
html body .cafe-host .cap-root .cap-scene{position:absolute;inset:0;z-index:0;pointer-events:none;overflow:hidden}
html body .cafe-host .cap-root .cap-scene::before{content:"";position:absolute;left:-30%;right:-30%;top:32%;bottom:-16%;
  transform:perspective(820px) rotateX(58deg);transform-origin:50% 0%;
  background:url(assets/tex/wood_color.jpg) repeat,#5E3A1F;background-size:300px auto;
  box-shadow:inset 0 26px 44px -22px rgba(0,0,0,.8),inset 0 -30px 50px -30px rgba(0,0,0,.7);
  filter:saturate(.92) brightness(.82) contrast(1.05)}
html body .cafe-host .cap-root .cap-scene::after{content:"";position:absolute;inset:0;
  background:radial-gradient(46% 34% at 50% 6%,rgba(255,226,170,.2),rgba(255,226,170,0) 72%),
    linear-gradient(180deg,rgba(2,10,6,0) 0%,rgba(2,10,6,0) 62%,rgba(0,0,0,.42) 100%)}
html body .cafe-host .cap-root .cap-lamp{position:absolute;left:50%;top:-4%;width:70%;height:42%;margin-left:-35%;
  background:radial-gradient(50% 50% at 50% 0%,rgba(255,214,150,.26),rgba(255,214,150,0) 72%)}
html body .cafe-host .cap-root .cap-cup{position:absolute;left:4%;bottom:11%;width:76px;height:66px}
html body .cafe-host .cap-root .cap-cup::before{content:"";position:absolute;left:0;bottom:0;width:76px;height:20px;border-radius:50%;
  background:radial-gradient(ellipse at 50% 38%,#F6EBD4,#CBB68F 68%,#8A7350);
  box-shadow:0 8px 12px -4px rgba(0,0,0,.65)}
html body .cafe-host .cap-root .cap-cup::after{content:"";position:absolute;left:13px;bottom:9px;width:50px;height:46px;
  border-radius:7px 7px 17px 17px;
  background:linear-gradient(180deg,#FFFDF8 0%,#F3EAD7 42%,#D9C8A6 100%);
  box-shadow:inset -7px 0 11px rgba(0,0,0,.16),inset 7px 0 11px rgba(255,255,255,.65),0 10px 16px -6px rgba(0,0,0,.6)}
html body .cafe-host .cap-root .cap-cup b{position:absolute;left:13px;bottom:49px;width:50px;height:13px;border-radius:50%;
  background:radial-gradient(ellipse at 50% 35%,#7A4623,#3A1D0B);box-shadow:inset 0 2px 4px rgba(0,0,0,.65)}
html body .cafe-host .cap-root .cap-cup s{position:absolute;left:60px;bottom:26px;width:17px;height:19px;border-radius:50%;
  border:3px solid #EDE2C9;border-left-color:rgba(0,0,0,0);box-shadow:2px 2px 6px rgba(0,0,0,.35)}
html body .cafe-host .cap-root .cap-sc{position:absolute;width:54px;height:76px;border-radius:8px;
  background:linear-gradient(180deg,#FCF3DF,#E5D4B2);border:1px solid #C7AC7C;
  box-shadow:0 12px 16px -8px rgba(0,0,0,.85),inset 0 2px 0 rgba(255,255,255,.85)}
html body .cafe-host .cap-root .cap-sc.a{right:6%;bottom:23%;transform:rotate(-12deg)}
html body .cafe-host .cap-root .cap-sc.b{right:12%;bottom:16%;transform:rotate(7deg)}
html body .cafe-host .cap-root .cap-sc.c{left:9%;bottom:23%;width:46px;height:64px;transform:rotate(15deg)}
html body .cafe-host .cap-root .cap-chip{position:absolute;right:23%;bottom:12%;width:36px;height:36px;
  background:url(assets/chips/chip-50.png) center/contain no-repeat;filter:drop-shadow(0 6px 8px rgba(0,0,0,.6))}
html body .cafe-host .cap-root .cap-q{max-width:min(100%,760px)!important;margin:0 auto!important;background:linear-gradient(180deg,#FFFBF0,#EBDCBC)!important;
  color:#2A190B!important;border:1px solid #D6C098!important;border-radius:18px!important;
  box-shadow:0 24px 26px -18px rgba(0,0,0,.9),inset 0 3px 0 rgba(255,255,255,.85),inset 0 -7px 14px -8px rgba(0,0,0,.28)!important;
  transform:perspective(900px) rotateX(5deg);transform-origin:50% 100%;text-shadow:0 1px 0 rgba(255,255,255,.8)!important}
html body .cafe-host .cap-root .cap-o{background:linear-gradient(180deg,#EFDCB8,#D3B98B)!important;
  color:#2A190B!important;border:1px solid #C7AC7C!important;
  box-shadow:0 9px 0 #6E5028,0 22px 26px -14px rgba(0,0,0,.9),inset 0 2px 0 rgba(255,255,255,.7)!important;
  text-shadow:0 1px 0 rgba(255,255,255,.75)!important;transition:transform .08s ease,box-shadow .08s ease}
html body .cafe-host .cap-root .cap-o:active{transform:translateY(4px)!important;
  box-shadow:0 3px 0 #6E5028,0 10px 14px -10px rgba(0,0,0,.9),inset 0 2px 0 rgba(255,255,255,.7)!important}
html body .cafe-host .cap-root .cap-o.ok{background:linear-gradient(180deg,#5AD893,#1E7C4A)!important;color:#04160B!important;border-color:#3FBF7A!important;
  box-shadow:0 9px 0 #145633,0 22px 26px -14px rgba(0,0,0,.9),inset 0 2px 0 rgba(255,255,255,.55)!important}
html body .cafe-host .cap-root .cap-o.no{background:linear-gradient(180deg,#CE5F57,#7A2A26)!important;color:#FFF1F0!important;border-color:#8A3A3A!important;
  box-shadow:0 9px 0 #4A1714,0 22px 26px -14px rgba(0,0,0,.9),inset 0 2px 0 rgba(255,255,255,.35)!important}
.cap-track{background:rgba(0,0,0,.5)!important;box-shadow:inset 0 1px 3px rgba(0,0,0,.7)}
`;
function inject(){
  if (document.getElementById('cap-css')) return;
  var st = document.createElement('style'); st.id = 'cap-css'; st.textContent = CSS;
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
    el.textContent = opts[i]; el.className = 'cap-o'; el.setAttribute('data-v', opts[i]);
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
  var best = Number(store('cafe.capitals.best')) || 0;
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
  var ov = document.createElement('div'); ov.className = 'cap-over';
  var card = document.createElement('div'); card.className = 'cap-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة';
  card.appendChild(h); card.appendChild(p); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.cap-over'); if (ov) ov.remove();
  S.idx = 0; S.right = 0; S.score = 0; S.done = false; S.locked = false;
  S.bank = QS.slice();
  for (var i = S.bank.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = S.bank[i]; S.bank[i] = S.bank[j]; S.bank[j] = t; }
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('capitals'); if (go && go.count) S.total = Number(go.count); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'cap-root'; S.rootEl = root;
  var scene = document.createElement('div'); scene.className = 'cap-scene'; scene.setAttribute('aria-hidden','true');
  scene.innerHTML = '<i class="cap-lamp"></i><i class="cap-cup"><b></b><s></s></i>'
                  + '<i class="cap-sc a"></i><i class="cap-sc b"></i><i class="cap-sc c"></i><i class="cap-chip"></i>';
  root.appendChild(scene);
  var top = document.createElement('div'); top.className = 'cap-top';
  var nm = document.createElement('div'); nm.className = 'cap-name'; nm.textContent = 'العواصم';
  var sc = document.createElement('div'); sc.className = 'cap-scores';
  var b1 = document.createElement('div'); b1.className = 'cap-box';
  b1.innerHTML = '<span>سؤال</span><b>1 / 10</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'cap-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'cap-stage';
  var qEl = document.createElement('div'); qEl.className = 'cap-q'; S.qEl = qEl;
  var opts = document.createElement('div'); opts.className = 'cap-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'cap-o'; b.type = 'button';
      b.onclick = function(){ judge(b.getAttribute('data-v')); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(qEl); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'cap-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'cap-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'cap-tip';
  tip.textContent = 'سؤال عن دولة وعاصمتها من أربع إجابات قبل ما الشريط يخلص. الصح بيزود 10 نقط.';

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); 
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'capitals', name:'العواصم',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FE0B8" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/></svg>',
  tagline:'10 أسئلة · عواصم الدول · وقت لكل سؤال',
  mount: mount
});
window.CapitalsGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
