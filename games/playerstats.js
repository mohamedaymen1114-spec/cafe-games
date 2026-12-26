/* أرقام اللاعب: زرار في شاشة اللعبة بيفتح نافذة صغيرة فيها أرقام اليوم واللعبة + شريط مكسب/خسارة اليوم. */
(function(){
'use strict';
var KEY = 'cafe.playerstats.v1';
var S = { wins:0, losses:0, day:'', plays:0, gameId:'', host:null, modal:null, btn:null };
function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); }
function num(v){ return String(v).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function load(){
  try {
    var raw = localStorage.getItem(KEY);
    if (raw){
      var o = JSON.parse(raw);
      if (o){ S.wins = Math.max(0,o.wins|0); S.losses = Math.max(0,o.losses|0); S.day = o.day || ''; }
    }
  } catch(e){}
}
function resetIfNewDay(){
  var t = today();
  if (S.day !== t){ S.day = t; S.wins = 0; S.losses = 0; save(); }
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify({ wins:S.wins, losses:S.losses, day:S.day })); } catch(e){} }
function gameKey(k){ return 'cafe.stats.' + (S.gameId || 'game') + '.' + k; }
function gget(k){ try { return localStorage.getItem(gameKey(k)); } catch(e){ return null; } }
function gset(k,v){ try { localStorage.setItem(gameKey(k), v); } catch(e){} }
function bestOf(){
  var a = Number(gget('best')) || 0;
  var b = 0;
  try { b = Number(localStorage.getItem('cafe.' + (S.gameId||'') + '.best')) || 0; } catch(e){}
  return Math.max(a, b);
}
function syncToday(){
  var b = bestOf();
  if (b > todayBest()) gset('today', JSON.stringify({ day: today(), best: b }));
}
function playsOf(){ return Number(gget('plays')) || 0; }
function todayBest(){
  try {
    var o = JSON.parse(gget('today') || 'null');
    if (o && o.day === today()) return Number(o.best) || 0;
  } catch(e){}
  return 0;
}
var CSS = `
.ps-row-btns,.ps-col{position:absolute;z-index:70;display:flex;gap:7px;padding:0}
.ps-col{flex-direction:column;justify-content:center;width:38px}
.ps-col.ps-right{right:10px;top:calc(96px + env(safe-area-inset-top));bottom:calc(96px + env(safe-area-inset-bottom))}
.ps-col.ps-left{left:10px;top:calc(290px + env(safe-area-inset-top));bottom:calc(96px + env(safe-area-inset-bottom))}
.ps-row-btns{flex-direction:row;justify-content:space-between;align-items:center;left:52px;right:52px;bottom:calc(30px + env(safe-area-inset-bottom));height:36px}
.ps-btn{flex:0 0 auto;width:34px;height:34px;border-radius:11px;padding:0;display:grid;place-items:center;cursor:pointer;background:radial-gradient(circle at 50% 30%,rgba(255,240,200,.28),rgba(120,80,10,.35)) !important;
  border:1px solid rgba(243,197,106,.65);
  background:linear-gradient(160deg,#5a4318 0%,#2a1f0b 45%,#161006 100%);
  box-shadow:0 3px 0 rgba(0,0,0,.55),0 8px 16px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,235,180,.55)}
.ps-btn:active{transform:translateY(1px);box-shadow:0 1px 0 rgba(0,0,0,.55),0 4px 10px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,235,180,.45)}
.ps-btn svg{width:16px;height:16px;display:block;filter:drop-shadow(0 1px 1px rgba(0,0,0,.65))}
.ps-modal{position:fixed;inset:0;z-index:120;display:grid;place-items:center;background:rgba(3,5,4,.72);
  font-family:'Tajawal','Cairo',system-ui,sans-serif;padding:18px}
.ps-card{position:relative;width:min(86vw,300px);border-radius:18px;padding:22px 16px 18px;
  border:1px solid rgba(243,197,106,.45);
  background:linear-gradient(180deg,#16211a,#080c0a);box-shadow:0 24px 60px rgba(0,0,0,.75);
  color:#EAF7F0;text-align:center}
.ps-card h3{margin:0 0 6px;font:900 15px 'Tajawal',sans-serif;color:#F3C56A}
.ps-big{font:900 30px 'Tajawal',sans-serif;color:#FFF6E2;direction:ltr;margin:6px 0 2px}
.ps-x{position:absolute;top:6px;left:6px;width:30px;height:30px;border-radius:50%;
  border:1px solid rgba(243,197,106,.55);background:linear-gradient(180deg,#3a2c10,#120d06);color:#F3C56A;
  font:900 14px 'Tajawal',sans-serif;line-height:1;cursor:pointer;
  box-shadow:0 2px 0 rgba(0,0,0,.6),inset 0 1px 0 rgba(255,235,180,.5)}
.ps-barwrap{display:flex;gap:12px;align-items:center;justify-content:center;margin-top:6px}
.ps-bar{position:relative;width:16px;height:120px;border-radius:999px;overflow:hidden;
  background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14)}
.ps-top{position:absolute;left:0;right:0;top:0;height:0%;background:linear-gradient(180deg,#C8342C,#7a1f1a)}
.ps-bottom{position:absolute;left:0;right:0;bottom:0;height:100%;background:linear-gradient(180deg,#3FBF7A,#1E7C4A)}
.ps-legend{display:flex;flex-direction:column;gap:8px;font:800 12px 'Tajawal',sans-serif;text-align:right}
.ps-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.ps-legend .g i{background:#3FBF7A}
.ps-legend .r i{background:#C8342C}
`;
function inject(){
  if (document.getElementById('ps-css')) return;
  var st = document.createElement('style'); st.id='ps-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function svgCoin(){ return '<svg viewBox="0 0 24 24"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#C8912A"/></linearGradient></defs><circle cx="12" cy="12" r="8.6" fill="url(#gA)" stroke="#7d5410" stroke-width="1.2"/><circle cx="12" cy="12" r="5.4" fill="none" stroke="#7d5410" stroke-width="1" opacity=".55"/><path d="M12 8v8M9.6 10.4h4.2a1.8 1.8 0 0 1 0 3.6H9.6" fill="none" stroke="#6b4708" stroke-width="1.4" stroke-linecap="round"/></svg>'; }
function svgTrophy(){ return '<svg viewBox="0 0 24 24"><defs><linearGradient id="gB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#C8912A"/></linearGradient></defs><path d="M7 4h10v4a5 5 0 0 1-10 0z" fill="url(#gB)" stroke="#7d5410" stroke-width="1.2"/><path d="M7 5H4.6v1.6A3.4 3.4 0 0 0 8 10M17 5h2.4v1.6A3.4 3.4 0 0 1 16 10" fill="none" stroke="#7d5410" stroke-width="1.3"/><path d="M10.4 13.4h3.2v3h-3.2z" fill="url(#gB)"/><path d="M8 20h8" stroke="#7d5410" stroke-width="1.6" stroke-linecap="round"/><path d="M12 16.4V20" stroke="#7d5410" stroke-width="1.4"/></svg>'; }
function svgPlays(){ return '<svg viewBox="0 0 24 24"><defs><linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#C8912A"/></linearGradient></defs><circle cx="12" cy="12" r="8.6" fill="none" stroke="url(#gC)" stroke-width="2"/><path d="M10 8.4l6 3.6-6 3.6z" fill="url(#gC)" stroke="#7d5410" stroke-width="1"/></svg>'; }
function svgRank(){ return '<svg viewBox="0 0 24 24"><defs><linearGradient id="gD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE9A8"/><stop offset="1" stop-color="#C8912A"/></linearGradient></defs><rect x="4" y="12" width="4.6" height="8" rx="1" fill="url(#gD)" stroke="#7d5410" stroke-width="1"/><rect x="9.7" y="7" width="4.6" height="13" rx="1" fill="url(#gD)" stroke="#7d5410" stroke-width="1"/><rect x="15.4" y="10" width="4.6" height="10" rx="1" fill="url(#gD)" stroke="#7d5410" stroke-width="1"/><path d="M12 3l1.1 2.2 2.4.35-1.75 1.7.4 2.4L12 8.5 9.85 9.65l.4-2.4L8.5 5.55l2.4-.35z" fill="#FFE9A8" opacity=".9"/></svg>'; }
function svgBars(){ return '<svg viewBox="0 0 24 24"><defs><linearGradient id="gE" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FBF7A"/><stop offset="1" stop-color="#1E7C4A"/></linearGradient><linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C8342C"/><stop offset="1" stop-color="#7a1f1a"/></linearGradient></defs><rect x="9" y="3.5" width="6" height="7" rx="1.5" fill="url(#gF)" stroke="#5c1613" stroke-width="1"/><rect x="9" y="11.5" width="6" height="9" rx="1.5" fill="url(#gE)" stroke="#14532b" stroke-width="1"/></svg>'; }
function paintBar(){
  if (!S.modal) return;
  var top = S.modal.querySelector('.ps-top');
  var bottom = S.modal.querySelector('.ps-bottom');
  var total = S.wins + S.losses;
  var lossPct = total ? Math.round(S.losses / total * 100) : 0;
  if (top) top.style.height = total ? lossPct + '%' : '0%';
  if (bottom) bottom.style.height = total ? (100 - lossPct) + '%' : '0%';
  var g = S.modal.querySelector('#ps-g'); if (g) g.textContent = total ? num(S.wins) : '—';
  var r = S.modal.querySelector('#ps-r'); if (r) r.textContent = total ? num(S.losses) : '—';
  var note = S.modal.querySelector('#ps-note');
  if (note) note.textContent = total ? '' : 'لسه مفيش نتائج النهاردة';
}
function close(){ if (S.modal && S.modal.parentNode) S.modal.parentNode.removeChild(S.modal); S.modal = null; }
function openStat(kind){
  resetIfNewDay(); syncToday(); close(); inject();
  var meta = {
    today:  { title:'أعلى مكسب النهاردة', value: num(todayBest()) },
    best:   { title:'أعلى نتيجة في اللعبة', value: num(bestOf()) },
    plays:  { title:'عدد مرات اللعب', value: num(playsOf()) },
    rank:   { title:'الترتيب بين اللاعبين', value: '—' },
    buy:    { title:'شراء كوينز', value: '' },
    missions:{ title:'المهام اليومية', value: '—' },
    badges: { title:'الإنجازات', value: '—' },
    top:    { title:'أفضل لاعيبة اللعبة', value: '—' },
    challenge:{ title:'تحدي صاحبك', value: '—' },
    season: { title:'الموسم', value: '—' }
  }[kind] || { title:'أرقامك', value:'' };
  var m = document.createElement('div'); m.className = 'ps-modal';
  var card = document.createElement('div'); card.className = 'ps-card';
  var x = document.createElement('button'); x.className = 'ps-x'; x.textContent = '✕'; x.onclick = close;
  var h = document.createElement('h3'); h.textContent = meta.title;
  card.appendChild(x); card.appendChild(h);
  if (kind === 'today'){
    var big0 = document.createElement('div'); big0.className = 'ps-big'; big0.textContent = meta.value;
    card.appendChild(big0);
    var bw = document.createElement('div'); bw.className = 'ps-barwrap';
    var bar = document.createElement('div'); bar.className = 'ps-bar';
    var top = document.createElement('i'); top.className = 'ps-top';
    var bottom = document.createElement('i'); bottom.className = 'ps-bottom';
    bar.appendChild(bottom); bar.appendChild(top);
    var legend = document.createElement('div'); legend.className = 'ps-legend';
    legend.innerHTML = '<div class="g">مكسب <i></i><b id="ps-g">—</b></div><div class="r">خسارة <i></i><b id="ps-r">—</b></div><div id="ps-note" style="font:700 10.5px Tajawal,sans-serif;color:rgba(234,247,240,.65);margin-top:4px"></div>';
    bw.appendChild(bar); bw.appendChild(legend); card.appendChild(bw);
  } else {
    var big = document.createElement('div'); big.className = 'ps-big'; big.textContent = meta.value;
    card.appendChild(big);
  }
  m.appendChild(card);
  m.addEventListener('click', function(e){ if (e.target === m) close(); });
  document.body.appendChild(m);
  S.modal = m;
  if (kind === 'today') paintBar();
}
function bump(win){
  resetIfNewDay();
  if (win) S.wins++; else S.losses++;
  save(); paintBar();
}
function hookAudio(){
  try {
    if (!window.CafeAudio || CafeAudio.__psWrapped) return;
    var orig = CafeAudio.sfx;
    CafeAudio.sfx = function(name){
      try { if (name === 'win') bump(true); else if (name === 'lose') bump(false); } catch(e){}
      return orig.apply(CafeAudio, arguments);
    };
    CafeAudio.__psWrapped = true;
  } catch(e){}
}
function attach(host, gameId){
  if (!host) return;
  inject(); hookAudio(); resetIfNewDay();
  if (gameId) S.gameId = gameId;
  ['btnRow','btnRowL','btnRowB'].forEach(function(k){ if (S[k] && S[k].parentNode) S[k].parentNode.removeChild(S[k]); });
  S.host = host;
  var n = playsOf() + 1; gset('plays', n);
  var rowR = document.createElement('div'); rowR.className = 'ps-col ps-right';
  var rowL = document.createElement('div'); rowL.className = 'ps-col ps-left';
  var rowB = document.createElement('div'); rowB.className = 'ps-row-btns';
  var GROUP = { buy:'R', missions:'R', badges:'R', rank:'R', top:'L', challenge:'L', season:'L', today:'B', best:'B', plays:'B' };
  var icons = null;
  try { if (window.CafeIcons3D) icons = CafeIcons3D.build(); } catch(e){ try{ window.__iconErr = String(e); }catch(x){} }
  var defs = [
    ['buy',   svgCoin,  'شراء كوينز', 'buy'],
    ['missions', svgPlays, 'المهام اليومية', 'missions'],
    ['badges', svgTrophy, 'الإنجازات', 'badges'],
    ['rank',  svgRank,  'الترتيب بين اللاعبين', 'rank'],
    ['top', svgRank, 'أفضل لاعيبة اللعبة', 'top'],
    ['challenge', svgPlays, 'تحدي صاحبك', 'challenge'],
    ['season', svgTrophy, 'الموسم', 'season'],
    ['today', svgCoin,  'أعلى مكسب النهاردة', 'coin'],
    ['best',  svgTrophy, 'أعلى نتيجة', 'trophy'],
    ['plays', svgPlays, 'عدد مرات اللعب', 'plays']
  ];
  defs.forEach(function(d){
    var b = document.createElement('button'); b.className = 'ps-btn'; b.type = 'button';
    b.setAttribute('aria-label', d[2]); b.title = d[2];
    if (icons && d[3] && icons[d[3]]){
      var img = document.createElement('img');
      img.src = icons[d[3]]; img.alt = d[2];
      img.style.width = '30px'; img.style.height = '30px'; img.style.display = 'block';
      b.appendChild(img);
    } else {
      b.innerHTML = d[1]();
    }
    b.onclick = function(e){
      e.stopPropagation();
      if (d[0] === 'buy'){ try { if (typeof showCoins === 'function') showCoins(); } catch(err){} return; }
      openStat(d[0]);
    };
    var g = GROUP[d[0]] || 'R';
    (g === 'L' ? rowL : (g === 'B' ? rowB : rowR)).appendChild(b);
  });
  host.appendChild(rowR); host.appendChild(rowL); host.appendChild(rowB);
  S.btnRow = rowR; S.btnRowL = rowL; S.btnRowB = rowB;
}
function setBest(score){
  score = Number(score) || 0;
  if (score > bestOf()) gset('best', score);
  var t = todayBest();
  if (score > t) gset('today', JSON.stringify({ day: today(), best: score }));
}
load();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookAudio); else hookAudio();
window.CafePlayerStats = { state:S, attach:attach, bump:bump, openStat:openStat, close:close, setBest:setBest };
})();
