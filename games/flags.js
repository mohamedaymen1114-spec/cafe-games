/* تخمين العلم: علم بيتعرض وانت تختار البلد من أربع إجابات. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
function svg(inner){ return '<svg viewBox="0 0 60 40" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">' + inner + '</svg>'; }
var FLAGS = [
  { name:'مصر', w:['السودان','سوريا','العراق'],
    s:svg('<rect width="60" height="13.3" fill="#CE1126"/><rect y="13.3" width="60" height="13.3" fill="#fff"/><rect y="26.6" width="60" height="13.4" fill="#111"/><path d="M30 25.4c-1.1-2.1-3-3.2-5.7-3.7 1.4-.4 2.5-1.1 3.2-2.1-2.3.4-4.1-.2-5.3-1.4 3.2-.5 5.1-1.6 6-3 .5.9 1.2 1.4 1.8 1.4s1.3-.5 1.8-1.4c.9 1.4 2.8 2.5 6 3-1.2 1.2-3 1.8-5.3 1.4.7 1 1.8 1.7 3.2 2.1-2.7.5-4.6 1.6-5.7 3.7z" fill="#C09300"/>') },
  { name:'السعودية', w:['الإمارات','الكويت','قطر'],
    s:svg('<rect width="60" height="40" fill="#006C35"/><rect x="10" y="17" width="40" height="4" fill="#fff" rx="2"/><rect x="14" y="24" width="30" height="2.5" fill="#fff"/>') },
  { name:'الإمارات', w:['قطر','البحرين','عمان'],
    s:svg('<rect width="60" height="40" fill="#fff"/><rect width="60" height="13.3" fill="#00732F"/><rect y="26.6" width="60" height="13.4" fill="#111"/><rect width="16" height="40" fill="#FF0000"/>') },
  { name:'المغرب', w:['تونس','الجزائر','ليبيا'],
    s:svg('<rect width="60" height="40" fill="#C1272D"/><path d="M30 11l3.6 7.3 8 .9-5.9 5.4 1.6 7.9-7.3-4-7.3 4 1.6-7.9-5.9-5.4 8-.9z" fill="none" stroke="#006233" stroke-width="2"/>') },
  { name:'تونس', w:['المغرب','الجزائر','مصر'],
    s:svg('<rect width="60" height="40" fill="#E70013"/><circle cx="30" cy="20" r="11" fill="#fff"/><circle cx="32" cy="20" r="7" fill="#E70013"/><circle cx="30" cy="20" r="7" fill="#E70013"/><circle cx="27" cy="20" r="4.4" fill="#fff"/>') },
  { name:'الجزائر', w:['تونس','المغرب','ليبيا'],
    s:svg('<rect width="60" height="40" fill="#fff"/><rect width="30" height="40" fill="#006233"/><circle cx="32" cy="20" r="8" fill="#D21034"/><circle cx="35" cy="20" r="6.6" fill="#fff"/>') },
  { name:'الأردن', w:['فلسطين','سوريا','لبنان'],
    s:svg('<rect width="60" height="40" fill="#111"/><rect y="13.3" width="60" height="13.3" fill="#fff"/><rect y="26.6" width="60" height="13.4" fill="#007A3D"/><path d="M0 0l20 20L0 40z" fill="#CE1126"/>') },
  { name:'لبنان', w:['سوريا','الأردن','قبرص'],
    s:svg('<rect width="60" height="40" fill="#fff"/><rect width="60" height="10" fill="#EE161F"/><rect y="30" width="60" height="10" fill="#EE161F"/><path d="M30 12l6 14h-4l4 6h-12l4-6h-4z" fill="#00A651"/>') },
  { name:'تركيا', w:['تونس','مصر','اليونان'],
    s:svg('<rect width="60" height="40" fill="#E30A17"/><circle cx="26" cy="20" r="9" fill="#fff"/><circle cx="29" cy="20" r="7.2" fill="#E30A17"/><path d="M40 20l-4.6 1.5 2.9-4-.1 4.8-2.7-4z" fill="#fff"/>') },
  { name:'فرنسا', w:['إيطاليا','بلجيكا','هولندا'],
    s:svg('<rect width="20" height="40" fill="#0055A4"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#EF4135"/>') },
  { name:'إيطاليا', w:['فرنسا','المكسيك','أيرلندا'],
    s:svg('<rect width="20" height="40" fill="#009246"/><rect x="20" width="20" height="40" fill="#fff"/><rect x="40" width="20" height="40" fill="#CE2B37"/>') },
  { name:'ألمانيا', w:['بلجيكا','هولندا','النمسا'],
    s:svg('<rect width="60" height="13.3" fill="#111"/><rect y="13.3" width="60" height="13.3" fill="#DD0000"/><rect y="26.6" width="60" height="13.4" fill="#FFCE00"/>') },
  { name:'اليابان', w:['كوريا','الصين','فيتنام'],
    s:svg('<rect width="60" height="40" fill="#fff"/><circle cx="30" cy="20" r="11" fill="#BC002D"/>') },
  { name:'البرازيل', w:['الأرجنتين','البرتغال','المكسيك'],
    s:svg('<rect width="60" height="40" fill="#009C3B"/><path d="M30 5l24 15-24 15L6 20z" fill="#FFDF00"/><circle cx="30" cy="20" r="7" fill="#002776"/>') }
];
var CSS = `
.fg-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#17553D,#0B3323 76%)!important;
  background-color:#0B3323!important;box-shadow:inset 0 0 0 2000px #0A2E1F;
  color:#F6F3E4;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(50px + env(safe-area-inset-top)) clamp(18px,4vw,72px) calc(14px + env(safe-area-inset-bottom))}
.fg-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.fg-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.fg-scores{display:flex;gap:8px;justify-content:center}
.fg-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.35);background:rgba(6,26,18,.72)}
.fg-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.fg-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6DE;direction:ltr}
.fg-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,1.6vh,18px);width:100%}
.fg-flag{width:auto;height:min(38vh,300px);max-width:100%;aspect-ratio:3/2;border-radius:16px;overflow:hidden;
  border:2px solid #F3C56A;background:#0a0d14;box-shadow:0 14px 30px rgba(0,0,0,.55)}
.fg-flag svg{width:100%;height:100%;display:block}
.fg-opts{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr;gap:clamp(10px,1.8vh,18px);width:100%;max-width:none;flex:1 1 auto;min-height:clamp(120px,26vh,240px)}
.cafe-host .fg-root .fg-opts button.fg-o{padding:clamp(14px,2.4vh,26px) 10px;border-radius:16px;border:1px solid #F3C56A!important;cursor:pointer;
  background:linear-gradient(180deg,#FFEFC4,#E0A63A)!important;color:#123322!important;
  box-shadow:0 4px 0 #8A6A1E,0 8px 16px rgba(0,0,0,.35);font:900 clamp(17px,2.6vh,26px) 'Tajawal',sans-serif}
.fg-o:active{transform:translateY(1px)}
.cafe-host .fg-root .fg-opts button.fg-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A)!important;border-color:#3FBF7A!important;color:#04160b!important}
.cafe-host .fg-root .fg-opts button.fg-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f)!important;border-color:#8a3a3a!important;color:#ffe9e9!important}
.fg-track{width:100%;max-width:none;height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.fg-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#2E9E63,#F3C56A)}
.fg-msg{flex:0 0 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.fg-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(143,211,255,.2);background:rgba(5,8,12,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(238,246,255,.8);line-height:1.5}
.fg-acts{flex:0 0 auto;display:flex;gap:8px}
.fg-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(143,211,255,.4);
  background:linear-gradient(180deg,#20364d,#0e1a26);color:#EEF7FF;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.fg-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,5,8,.9);border-radius:16px;z-index:5}
.fg-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,211,255,.4);
  background:rgba(10,16,22,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.fg-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.fg-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E9F3FA}
`;
function inject(){
  if (document.getElementById('fg-css')) return;
  var st = document.createElement('style'); st.id = 'fg-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { total:10, idx:0, right:0, score:0, locked:false, done:false, q:null, per:14000, t0:0, raf:null,
          flagEl:null, optEls:[], msgEl:null, barEl:null, idxEl:null, scoreEl:null, rootEl:null, bank:[] };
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
  if (S.flagEl) S.flagEl.innerHTML = q.s;
  var opts = (window.CafeOpts && CafeOpts.build({a:q.name, w:q.w})) || q.w.concat([q.name]);
  for (var i = opts.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  S.optEls.forEach(function(el, i){
    el.textContent = opts[i]; el.className = 'fg-o'; el.setAttribute('data-v', opts[i]);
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
  var ok = v === S.q.name;
  S.optEls.forEach(function(o){
    if (o.getAttribute('data-v') === S.q.name) o.classList.add('ok');
    else if (o.getAttribute('data-v') === v) o.classList.add('no');
  });
  if (ok){ S.right++; S.score += 10; snd('win'); if (S.msgEl) S.msgEl.textContent = 'صح'; }
  else { snd('lose'); if (S.msgEl) S.msgEl.textContent = (v === null ? 'الوقت خلص · ' : 'غلط · ') + S.q.name; }
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  S.idx++;
  setTimeout(function(){
    if (S.done) return;
    if (S.idx >= S.total){ finish(); return; }
    nextQ();
  }, 950);
}
function finish(){
  S.done = true;
  var best = Number(store('cafe.flags.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.flags.best', S.score);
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
  var ov = document.createElement('div'); ov.className = 'fg-over';
  var card = document.createElement('div'); card.className = 'fg-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة';
  card.appendChild(h); card.appendChild(p); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.fg-over'); if (ov) ov.remove();
  S.idx = 0; S.right = 0; S.score = 0; S.done = false; S.locked = false;
  S.bank = FLAGS.slice();
  for (var i = S.bank.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = S.bank[i]; S.bank[i] = S.bank[j]; S.bank[j] = t; }
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('flags'); if (go && go.count) S.total = Math.min(Number(go.count), FLAGS.length); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'fg-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'fg-top';
  var nm = document.createElement('div'); nm.className = 'fg-name'; nm.textContent = 'تخمين العلم';
  var sc = document.createElement('div'); sc.className = 'fg-scores';
  var b1 = document.createElement('div'); b1.className = 'fg-box';
  b1.innerHTML = '<span>علم</span><b>1 / 10</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'fg-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'fg-stage';
  var flag = document.createElement('div'); flag.className = 'fg-flag'; S.flagEl = flag;
  var opts = document.createElement('div'); opts.className = 'fg-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'fg-o'; b.type = 'button';
      b.onclick = function(){ judge(b.getAttribute('data-v')); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(flag); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'fg-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'fg-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'fg-tip';
  tip.textContent = 'علم دولة بيظهر وانت تختار البلد من أربع إجابات قبل ما الشريط يخلص.';

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); 
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'flags', name:'تخمين العلم',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.7" stroke-linecap="round"><path d="M6 21V3"/><path d="M6 4h12l-2 4 2 4H6"/></svg>',
  tagline:'أعلام الدول · أربع إجابات · وقت لكل علم',
  mount: mount
});
window.FlagsGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
