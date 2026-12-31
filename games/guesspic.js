/* خمّن الصورة: صورة حقيقية بتظهر وانت تختار إيه اللي فيها من أربع إجابات. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var ITEMS = [
  { img:'assets/apples-red.png', a:'تفاحة', w:['برتقانة','موزة','عنب'] },
  { img:'assets/cups-cup.png', a:'كوباية', w:['طبق','كورة','قلم'] },
  { img:'assets/cups-ball.png', a:'كورة', w:['كوباية','تفاحة','كتاب'] },
  { img:'assets/cards/card-chess-3d.png', a:'شطرنج', w:['طاولة','دومينو','كوتشينة'] },
  { img:'assets/cards/card-balloons.webp', a:'بالونات', w:['كراتين','أقلام','صحون'] },
  { img:'assets/cards/card-mahjong.webp', a:'قطع ما جونغ', w:['دومينو','شطرنج','أوراق'] },
  { img:'assets/cards/card-kora.webp', a:'كاس كورة', w:['كوباية','فازة','طبق'] },
  { img:'assets/coin-brass-2.png', a:'عملة', w:['زر','خاتم','مفتاح'] }
];
var CSS = `
.gp-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#1a1424,#05040a 76%)!important;
  background-color:#05040a!important;
  color:#F4EEFF;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.gp-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.gp-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#C9A6FF}
.gp-scores{display:flex;gap:8px;justify-content:center}
.gp-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(201,166,255,.28);background:rgba(10,8,16,.72)}
.gp-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(201,166,255,.85)}
.gp-box b{font:900 15px 'Tajawal',sans-serif;color:#F8F4FF;direction:ltr}
.gp-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.gp-pic{width:100%;max-width:min(100%,52vh);flex:0 0 auto;aspect-ratio:1/1;border-radius:18px;overflow:hidden;
  border:1px solid rgba(201,166,255,.3);background:#0a0812;box-shadow:0 14px 30px rgba(0,0,0,.55)}
.gp-pic img{width:100%;height:100%;object-fit:cover;object-position:center;display:block}
.gp-opts{display:grid;grid-template-columns:1fr 1fr;gap:9px;width:100%;max-width:min(100%,48vh)}
.gp-o{padding:16px 8px;border-radius:13px;border:1px solid rgba(243,197,106,.3);cursor:pointer;
  background:linear-gradient(180deg,#173026,#0B1712);color:#FFE9A8;font:900 15px 'Tajawal',sans-serif}
.gp-o:active{transform:translateY(1px)}
.gp-o.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.gp-o.no{background:linear-gradient(180deg,#8a3a3a,#5a1f1f);border-color:#8a3a3a;color:#ffe9e9}
.gp-track{width:100%;max-width:min(100%,48vh);height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden}
.gp-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#8b5cf6,#C9A6FF)}
.gp-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.gp-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(201,166,255,.2);background:rgba(6,5,10,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(240,236,255,.8);line-height:1.5}
.gp-acts{flex:0 0 auto;display:flex;gap:8px}
.gp-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.4);
  background:linear-gradient(180deg,#1E3A2C,#0B1712);color:#FFE9A8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.gp-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,3,8,.9);border-radius:16px;z-index:5}
.gp-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.4);
  background:rgba(14,10,22,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.gp-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#C9A6FF}
.gp-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#EFE9FF}
`;
function inject(){
  if (document.getElementById('gp-css')) return;
  var st = document.createElement('style'); st.id = 'gp-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { total:8, idx:0, right:0, score:0, locked:false, done:false, q:null, per:15000, t0:0, raf:null,
          imgEl:null, optEls:[], msgEl:null, barEl:null, idxEl:null, scoreEl:null, rootEl:null };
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
  var it = S.items[S.idx % S.items.length];
  S.q = it;
  if (S.imgEl){ S.imgEl.src = it.img; S.imgEl.alt = 'صورة'; }
  var opts = (window.CafeOpts && CafeOpts.build({a:it.a, w:it.w})) || it.w.concat([it.a]);
  for (var i = opts.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = opts[i]; opts[i] = opts[j]; opts[j] = t; }
  S.optEls.forEach(function(el, i){
    el.textContent = opts[i]; el.className = 'gp-o'; el.setAttribute('data-v', opts[i]);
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
  else { snd('lose'); if (S.msgEl) S.msgEl.textContent = v === null ? 'الوقت خلص · ' + S.q.a : 'غلط · ' + S.q.a; }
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
  var best = Number(store('cafe.guesspic.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.guesspic.best', S.score);
  var ov = document.createElement('div'); ov.className = 'gp-over';
  var card = document.createElement('div'); card.className = 'gp-card';
  var h = document.createElement('h3'); h.textContent = num(S.right) + ' صح من ' + num(S.total);
  var p = document.createElement('p'); p.textContent = num(S.score) + ' نقطة' + (better ? ' · أحسن نتيجة ليك' : '');
  var b = document.createElement('button'); b.className = 'gp-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.gp-over'); if (ov) ov.remove();
  S.idx = 0; S.right = 0; S.score = 0; S.done = false; S.locked = false;
  S.items = ITEMS.slice();
  for (var i = S.items.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = S.items[i]; S.items[i] = S.items[j]; S.items[j] = t; }
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  nextQ();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('guesspic'); if (go && go.count) S.total = Math.min(Number(go.count), ITEMS.length); if (go && go.per) S.per = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'gp-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'gp-top';
  var nm = document.createElement('div'); nm.className = 'gp-name'; nm.textContent = 'خمّن الصورة';
  var sc = document.createElement('div'); sc.className = 'gp-scores';
  var b1 = document.createElement('div'); b1.className = 'gp-box';
  b1.innerHTML = '<span>صورة</span><b>1 / 8</b>'; S.idxEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'gp-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'gp-stage';
  var pic = document.createElement('div'); pic.className = 'gp-pic';
  var img = document.createElement('img'); S.imgEl = img; pic.appendChild(img);
  var opts = document.createElement('div'); opts.className = 'gp-opts';
  S.optEls = [];
  for (var i = 0; i < 4; i++){
    (function(){
      var b = document.createElement('button'); b.className = 'gp-o'; b.type = 'button';
      b.onclick = function(){ judge(b.getAttribute('data-v')); };
      opts.appendChild(b); S.optEls.push(b);
    })();
  }
  stage.appendChild(pic); stage.appendChild(opts);

  var track = document.createElement('div'); track.className = 'gp-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;

  var msg = document.createElement('div'); msg.className = 'gp-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'gp-tip';
  tip.textContent = 'صورة بتظهر وانت تختار إيه اللي فيها من أربع إجابات قبل ما الشريط يخلص.';
  var acts = document.createElement('div'); acts.className = 'gp-acts';
  var again = document.createElement('button'); again.className = 'gp-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'guesspic', name:'خمّن الصورة',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#C9A6FF" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3"/></svg>',
  tagline:'8 صور · أربع إجابات · وقت لكل صورة',
  mount: mount
});
window.GuessPicGame = { state: S, judge: judge, start: start };
})(typeof window !== 'undefined' ? window : this);
