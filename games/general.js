/* المعلومات العامة: سؤال عن الدولة وعاصمتها من أربع إجابات. وقت لكل سؤال ونقط. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var QS = [
  /* سهل */
  { q:'كم عدد أضلاع المثلث؟', a:'3', w:['4','5','6'], d:1 },
  { q:'الشهر اللي بيجي بعد مارس؟', a:'أبريل', w:['مايو','فبراير','يونيو'], d:1 },
  { q:'عدد أيام السنة الميلادية؟', a:'365 يوم', w:['360 يوم','354 يوم','370 يوم'], d:1 },
  { q:'عدد ألوان قوس قزح؟', a:'7', w:['5','6','8'], d:1 },
  { q:'كم قارة في العالم؟', a:'7', w:['5','6','8'], d:1 },
  { q:'عدد لاعبي فريق كرة القدم؟', a:'11', w:['9','10','12'], d:1 },
  { q:'عاصمة اليابان؟', a:'طوكيو', w:['بكين','سيول','بانكوك'], d:1 },
  { q:'العضو المسؤول عن ضخ الدم؟', a:'القلب', w:['الكبد','الرئة','الكلى'], d:1 },
  { q:'المعدن السائل في درجة حرارة الغرفة؟', a:'الزئبق', w:['الحديد','النحاس','الرصاص'], d:2 },
  { q:'الغاز اللي بنتنفسه للعيش؟', a:'الأكسجين', w:['النيتروجين','ثاني أكسيد الكربون','الهيدروجين'], d:2 },
  { q:'أسرع حيوان بري؟', a:'الفهد', w:['الأسد','الحصان','الغزال'], d:2 },
  { q:'أطول نهر في العالم؟', a:'النيل', w:['الأمازون','دجلة','الفرات'], d:2 },
  { q:'أكبر صحراء حارة في العالم؟', a:'الصحراء الكبرى', w:['الربع الخالي','صحراء جوبي','صحراء كالاهاري'], d:2 },
  { q:'العنصر الكيميائي اللي رمزه O؟', a:'الأكسجين', w:['الذهب','الحديد','الفضة'], d:2 },
  { q:'الجهاز اللي بيقيس الحرارة؟', a:'الترمومتر', w:['الباروميتر','الأميتر','التلسكوب'], d:2 },
  { q:'المحيط الأكبر في العالم؟', a:'المحيط الهادي', w:['الأطلنطي','الهندي','المتجمد'], d:2 },
  { q:'أكبر كوكب في المجموعة الشمسية؟', a:'المشتري', w:['زحل','الأرض','المريخ'], d:2 },
  { q:'أكبر دولة في المساحة؟', a:'روسيا', w:['الصين','كندا','أمريكا'], d:2 },
  { q:'أطول عظمة في جسم الإنسان؟', a:'عظمة الفخذ', w:['عظمة الساق','العمود الفقري','عظمة العضد'], d:3 },
  { q:'عدد غرف القلب في الإنسان؟', a:'4', w:['2','3','5'], d:3 },
  { q:'أكبر عضو داخلي في جسم الإنسان؟', a:'الكبد', w:['الرئة','الكلى','القلب'], d:3 },
  { q:'الوحدة اللي بنقيس بيها شدة التيار الكهربي؟', a:'الأمبير', w:['الفولت','الواط','الأوم'], d:3 },
  { q:'العنصر الأكثر وفرة في الغلاف الجوي؟', a:'النيتروجين', w:['الأكسجين','ثاني أكسيد الكربون','الهيدروجين'], d:3 },
  { q:'مؤلف كتاب «مقدمة ابن خلدون»؟', a:'ابن خلدون', w:['ابن سينا','ابن رشد','ابن بطوطة'], d:3 },
  { q:'السرعة اللي بيقطع بيها الضوء الفراغ في الثانية تقريبًا؟', a:'300 ألف كم', w:['150 ألف كم','600 ألف كم','3 ملايين كم'], d:3 },
  { q:'أصغر كوكب في المجموعة الشمسية؟', a:'عطارد', w:['المريخ','الزهرة','الأرض'], d:3 },
  { q:'الغاز اللي بيكوّن أكبر نسبة من الشمس؟', a:'الهيدروجين', w:['الأكسجين','الهيليوم','النيتروجين'], d:3 },
  { q:'عدد العظام في جسم الإنسان البالغ؟', a:'206', w:['180','240','300'], d:3 }
];
var CSS = `
.gn-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#14201c,#040806 76%)!important;
  background-color:#040806!important;
  color:#EAF7F0;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(66px + env(safe-area-inset-top)) 56px calc(72px + env(safe-area-inset-bottom))}
.gn-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.gn-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#8FE0B8}
.gn-scores{display:flex;gap:8px;justify-content:center}
.gn-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,224,184,.28);background:rgba(7,12,10,.72)}
.gn-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,224,184,.85)}
.gn-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.gn-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:clamp(10px,1.6vh,18px);width:100%}
.gn-q{width:100%;padding:clamp(16px,3vh,34px) 14px;border-radius:20px;text-align:center;display:flex;align-items:center;justify-content:center;min-height:clamp(96px,16vh,190px);box-shadow:0 18px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(143,224,184,.25);
  border:1px solid rgba(143,224,184,.3);background:rgba(9,16,13,.9);
  font:900 clamp(20px,3.4vh,30px) 'Tajawal',sans-serif;color:#F2FFF8;line-height:1.45}
.gn-opts{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:clamp(9px,1.4vh,14px);width:100%;flex:1 1 auto;min-height:clamp(150px,26vh,320px)}
.gn-o{padding:10px 8px;border-radius:15px;border:1px solid rgba(143,224,184,.3);cursor:pointer;display:flex;align-items:center;justify-content:center;text-align:center;
  background:linear-gradient(180deg,#1c3029,#0d1a16);color:#EFFFFA;font:900 clamp(15px,2.6vh,22px) 'Tajawal',sans-serif;line-height:1.35;box-shadow:0 10px 24px rgba(0,0,0,.4)}
.gn-o:active{transform:translateY(1px)}
.gn-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.gn-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f);border-color:#8a3a3a;color:#ffe9e9}
.gn-track{width:100%;height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.gn-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#1d7a68,#8FE0B8)}
.gn-lvl{display:flex;align-items:center;gap:7px;margin:2px auto 0;padding:5px 10px;border-radius:999px;
  background:linear-gradient(180deg,rgba(24,42,35,.95),rgba(8,15,12,.95));border:1px solid rgba(143,224,184,.3);
  box-shadow:0 6px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.07);width:fit-content}
.gn-lvl .lb{font:900 9.5px 'Tajawal',sans-serif;color:rgba(234,247,240,.7);letter-spacing:.2px}
.gn-lvl .segs{display:flex;gap:4px}
.gn-lvl .seg{width:26px;height:7px;border-radius:999px;background:rgba(255,255,255,.11);
  box-shadow:inset 0 0 4px rgba(0,0,0,.5);transition:background .3s ease,box-shadow .3s ease,transform .18s ease}
.gn-lvl .seg.on1{background:linear-gradient(90deg,#4FC08A,#8FE0B8);box-shadow:0 0 10px rgba(143,224,184,.65)}
.gn-lvl .seg.on2{background:linear-gradient(90deg,#E0B24F,#F5D98A);box-shadow:0 0 10px rgba(240,200,110,.65)}
.gn-lvl .seg.on3{background:linear-gradient(90deg,#D2503F,#F0907A);box-shadow:0 0 10px rgba(220,90,70,.6)}
.gn-lvl .seg.pop{transform:scaleY(1.9)}
.gn-lvl b{font:900 10px 'Tajawal',sans-serif;color:#EAF7F0;direction:ltr}
.gn-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.gn-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,224,184,.2);background:rgba(4,8,7,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,250,244,.8);line-height:1.5}
.gn-acts{flex:0 0 auto;display:flex;gap:8px}
.gn-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,224,184,.4);
  background:linear-gradient(180deg,#1d3f33,#0c1e18);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.gn-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,7,5,.9);border-radius:16px;z-index:5}
.gn-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,224,184,.4);
  background:rgba(9,16,13,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.gn-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FE0B8}
.gn-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}

/* ===== cafe palette: green / gold / cream ===== */
.gn-root{background:
  radial-gradient(120% 60% at 50% -10%, rgba(243,197,106,.22) 0%, rgba(243,197,106,0) 62%),
  radial-gradient(90% 50% at 50% 112%, rgba(243,197,106,.16) 0%, rgba(243,197,106,0) 58%),
  linear-gradient(180deg,#123726 0%,#0E2A1D 55%,#0A1C14 100%) !important}
.gn-name{color:#F3C56A !important;text-shadow:0 2px 6px rgba(0,0,0,.55)}
.gn-box{background:linear-gradient(180deg,#1F5A3D,#123726) !important;border:2px solid #F3C56A !important;
  box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.18) !important}
.gn-box span{color:#F7E7BE !important}
.gn-box b{color:#FFFFFF !important}
.gn-q{background:linear-gradient(180deg,#2E7A54 0%,#1B5238 55%,#123B28 100%) !important;
  border:3px solid #F3C56A !important;color:#FBF6E7 !important;
  text-shadow:0 2px 5px rgba(0,0,0,.45);box-shadow:0 14px 30px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.16) !important}
.gn-o{border:3px solid #F3C56A !important;color:#FBF6E7 !important;text-shadow:0 2px 4px rgba(0,0,0,.4);
  box-shadow:0 8px 0 rgba(0,0,0,.28),inset 0 3px 0 rgba(255,255,255,.18) !important}
.gn-o:nth-child(1){background:linear-gradient(180deg,#2E7A54 0%,#17573A 100%) !important}
.gn-o:nth-child(2){background:linear-gradient(180deg,#F3C56A 0%,#C8901F 100%) !important;color:#22160A !important;text-shadow:none}
.gn-o:nth-child(3){background:linear-gradient(180deg,#F6F1E1 0%,#D9CFB4 100%) !important;color:#1E3A2A !important;text-shadow:none}
.gn-o:nth-child(4){background:linear-gradient(180deg,#6AA97A 0%,#2F6244 100%) !important}
.gn-o.ok{background:linear-gradient(180deg,#8FE0B8,#1E8C4C) !important;border-color:#F3C56A !important;color:#0B2A17 !important;text-shadow:none}
.gn-o.no{background:linear-gradient(180deg,#8A3A2A,#43160F) !important;border-color:#C98A6E !important;color:#F6E4D6 !important}
.gn-track{background:rgba(246,241,225,.18) !important;height:11px !important;border:1px solid rgba(243,197,106,.7) !important}
.gn-track i{background:linear-gradient(90deg,#F3C56A,#8FE0B8) !important}
.gn-msg{color:#F7E7BE !important;text-shadow:0 1px 3px rgba(0,0,0,.5)}
.gn-tip{background:linear-gradient(180deg,rgba(31,90,61,.95),rgba(12,38,26,.95)) !important;
  border:2px solid rgba(243,197,106,.75) !important;color:#F2EAD6 !important}
.gn-act{background:linear-gradient(180deg,#FFD966,#E0A21F) !important;color:#22160A !important;
  border:2px solid #FFF0B8 !important;box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55) !important}
.gn-lvl{background:linear-gradient(180deg,#1F5A3D,#123726) !important;border:2px solid #F3C56A !important}
.gn-lvl .lb{color:#F7E7BE !important}
.gn-lvl b{color:#FFFFFF !important}
.gn-card{background:linear-gradient(180deg,#1F5A3D,#123726) !important;border:3px solid #F3C56A !important}
.gn-card h3{color:#F3C56A !important}
.gn-card p{color:#EFE7D2 !important}
`;
function inject(){
  if (document.getElementById('gn-css')) return;
  var st = document.createElement('style'); st.id = 'gn-css'; st.textContent = CSS;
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

/* اختيارات نظيفة: مفيش تكرار، الإجابة الصح مرة واحدة، والترتيب بيتخلط كل مرة */
function buildOptions(q){
  var ans = String(q.a).trim();
  var out = [ans];
  var seen = {}; seen[ans] = 1;
  (q.w || []).forEach(function(w){
    var v = String(w == null ? '' : w).trim();
    if (!v || seen[v]) return;
    seen[v] = 1; out.push(v);
  });
  var numeric = /^-?\d+$/.test(ans);
  var guard = 0;
  while (out.length < 4 && numeric && guard++ < 40){
    var base = parseInt(ans, 10);
    var delta = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 6));
    var cand = String(base + delta);
    if (!seen[cand] && cand !== ans && parseInt(cand,10) >= 0){ seen[cand] = 1; out.push(cand); }
  }
  if (out.length < 4) return null;
  out = out.slice(0, 4);
  for (var i = out.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = out[i]; out[i] = out[j]; out[j] = t; }
  return out;
}
function validQuestion(q){
  try { return !!buildOptions(q); } catch(e){ return false; }
}

function nextQ(){
  S.locked = false;
  if (S.msgEl) S.msgEl.textContent = '';
  var q = S.bank[S.idx % S.bank.length];
  S.q = q;
  if (S.qEl) S.qEl.textContent = q.q;
  var opts = buildOptions(q);
  if (!opts){ S.idx++; if (S.idx >= S.total){ finish(); return; } nextQ(); return; }
  S.optEls.forEach(function(el, i){
    el.textContent = opts[i]; el.className = 'gn-o'; el.setAttribute('data-v', opts[i]);
  });
  if (S.idxEl) S.idxEl.textContent = num(S.idx + 1) + ' / ' + num(S.total);
  if (S.segs){
    var dq = (S.idx + 1) / S.total;
    var lv = Math.max(1, Math.min(3, Math.ceil(dq*3)));
    if (S.lvlNum) S.lvlNum.textContent = num(lv) + '/3';
    S.segs.forEach(function(sg, i){
      var on = i < lv;
      sg.className = 'seg' + (on ? (' on' + lv) : '');
      if (on && lv > (S.lastLvl||0) && i === lv-1){
        sg.classList.add('pop');
        setTimeout(function(){ sg.classList.remove('pop'); }, 220);
      }
    });
    S.lastLvl = lv;
  }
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
  var best = Number(store('cafe.general.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.general.best', S.score);
  var win = S.right >= Math.ceil(S.total / 2);
  try { if (window.CafePlayerStats) CafePlayerStats.bump(win); } catch(e){}
  if (window.CafeEndScreen){
    CafeEndScreen.show({
      host: S.rootEl,
      win: win,
      title: win ? 'كسبت الجولة!' : 'خسرت الجولة',
      sub: win ? 'أداء جامد — كمّل كده' : 'معوضة في الجولة الجاية',
      stats: [ {label:'إجابات صح', value:S.right}, {label:'من', value:S.total},
               {label:'النقاط', value:S.score}, {label:'أحسن نتيجة', value:Math.max(best,S.score)} ],
      button: 'رجوع للألعاب',
      onClose: function(){ try { backHome(); } catch(e){} }
    });
    return;
  }
  var ov = document.createElement('div'); ov.className = 'gn-over';
  var card = document.createElement('div'); card.className = 'gn-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة' + (better ? ' · أحسن نتيجة ليك' : '');
  card.appendChild(h); card.appendChild(p); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.gn-over'); if (ov) ov.remove();
  S.idx = 0; S.right = 0; S.score = 0; S.done = false; S.locked = false;
  /* الصعوبة بتزيد مع كل سؤال: 3 سهل، 3 متوسط، 4 صعب */
  var easy = QS.filter(function(q){ return (q.d||2) === 1; });
  var med  = QS.filter(function(q){ return (q.d||2) === 2; });
  var hard = QS.filter(function(q){ return (q.d||2) === 3; });
  var pick = function(arr, n){ return arr.filter(validQuestion).slice(0, n); };
  S.bank = pick(easy,3).concat(pick(med,3)).concat(pick(hard,4));
  if (S.bank.length < S.total){
    var used = {}; S.bank.forEach(function(q){ used[q.q] = 1; });
    QS.forEach(function(q){ if (S.bank.length < S.total && !used[q.q] && validQuestion(q)){ used[q.q] = 1; S.bank.push(q); } });
  }
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('general'); if (go && go.count) S.total = Number(go.count); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'gn-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'gn-top';
  var nm = document.createElement('div'); nm.className = 'gn-name'; nm.textContent = 'المعلومات العامة';
  var sc = document.createElement('div'); sc.className = 'gn-scores';
  var b1 = document.createElement('div'); b1.className = 'gn-box';
  b1.innerHTML = '<span>سؤال</span><b>1 / 10</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'gn-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'gn-stage';
  var qEl = document.createElement('div'); qEl.className = 'gn-q'; S.qEl = qEl;
  var opts = document.createElement('div'); opts.className = 'gn-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'gn-o'; b.type = 'button';
      b.onclick = function(){ judge(b.getAttribute('data-v')); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(qEl); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'gn-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'gn-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'gn-tip';
  tip.textContent = 'أسئلة معلومات عامة من أربع إجابات قبل ما الشريط يخلص. الصح +10.';

  var lvl = document.createElement('div'); lvl.className='gn-lvl';
  var lb = document.createElement('span'); lb.className='lb'; lb.textContent='المستوى';
  var segs = document.createElement('div'); segs.className='segs';
  S.segs = [];
  for (var si=0; si<3; si++){ var sg = document.createElement('i'); sg.className='seg'; segs.appendChild(sg); S.segs.push(sg); }
  var lvNum = document.createElement('b'); lvNum.textContent = '1/3';
  lvl.appendChild(lb); lvl.appendChild(segs); lvl.appendChild(lvNum);
  S.lvlNum = lvNum; S.lastLvl = 0;
  top.appendChild(lvl);
  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); 
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'general', name:'المعلومات العامة',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FE0B8" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/></svg>',
  tagline:'10 أسئلة · معلومات عامة · وقت لكل سؤال',
  mount: mount
});
window.GeneralGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
