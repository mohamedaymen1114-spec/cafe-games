/* توصيل الأنابيب: شبكة أنابيب نحاسية، كل أنبوب بيتلف بالدوس عليه.
   وصّل الشبكة كلها من المصدر وتفتح المية. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var N_=1, E_=2, S_=4, W_=8;
var CSS = `
.pp-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#152022,#04090a 76%)!important;
  background-color:#04090a!important;
  color:#E7F3F2;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.pp-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.pp-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#7FE3C8}
.pp-scores{display:flex;gap:8px;justify-content:center}
.pp-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(127,227,200,.28);background:rgba(6,12,12,.72)}
.pp-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(127,227,200,.85)}
.pp-box b{font:900 15px 'Tajawal',sans-serif;color:#F1FFFB;direction:ltr}
.pp-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}
.pp-board{position:relative;display:grid;gap:4px;padding:8px;border-radius:16px;width:100%;max-width:min(100%,54vh);aspect-ratio:1/1;
  background:linear-gradient(180deg,#1b2a2c,#080f10);
  box-shadow:inset 0 0 0 2px rgba(127,227,200,.16),0 14px 30px rgba(0,0,0,.55);touch-action:manipulation}
.pp-c{position:relative;border:0;padding:0;background:rgba(255,255,255,.03);border-radius:9px;overflow:hidden;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.4)}
.pp-rot{position:absolute;inset:0;transition:transform .16s ease}
.pp-arm{position:absolute;background:linear-gradient(90deg,#8a5a24,#d9a15b 32%,#f6d9a8 52%,#c98d45 74%,#7a4d1c);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.25),0 1px 2px rgba(0,0,0,.5);border-radius:3px}
.pp-arm.on{background:linear-gradient(90deg,#1c6f8c,#4fc8e8 34%,#bff0ff 54%,#37a8c9 76%,#155e78)}
.pp-hub{position:absolute;left:50%;top:50%;width:46%;height:46%;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(circle at 36% 32%,#f6d9a8,#c98d45 55%,#7a4d1c);
  box-shadow:inset 0 0 0 2px rgba(0,0,0,.28),0 1px 3px rgba(0,0,0,.5)}
.pp-hub.on{background:radial-gradient(circle at 36% 32%,#bff0ff,#37a8c9 55%,#155e78)}
.pp-src{position:absolute;inset:14%;border-radius:9px;border:3px solid #7FE3C8;
  box-shadow:0 0 12px rgba(127,227,200,.6);z-index:3;pointer-events:none}
.pp-src:after{content:'م';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
  font:900 12px 'Tajawal',sans-serif;color:#03110e;background:#7FE3C8;border-radius:50%;width:18px;height:18px;
  display:grid;place-items:center;opacity:.95}
.pp-bar{width:100%;max-width:min(100%,54vh);display:flex;flex-direction:column;gap:5px}
.pp-bar-l{display:flex;align-items:center;gap:6px;font:800 11.5px 'Tajawal',sans-serif;color:rgba(127,227,200,.9)}
.pp-bar-l b{font:900 13px 'Tajawal',sans-serif;color:#F1FFFB;margin-inline-start:auto;direction:ltr}
.pp-track{height:9px;border-radius:999px;background:rgba(255,255,255,.1);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(127,227,200,.25)}
.pp-track i{display:block;height:100%;width:0%;border-radius:999px;background:linear-gradient(90deg,#17607a,#7FE3C8);transition:width .18s ease}
.pp-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE3A8;min-height:18px}
.pp-tip{flex:0 0 auto;padding:9px 12px;border-radius:13px;border:1px solid rgba(127,227,200,.2);background:rgba(4,9,10,.6);
  font:700 11.5px 'Tajawal',sans-serif;color:rgba(236,250,248,.82);line-height:1.55}
.pp-acts{flex:0 0 auto;display:flex;gap:8px}
.pp-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(127,227,200,.4);
  background:linear-gradient(180deg,#1d3f3a,#0c1e1c);color:#EFFFFB;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.pp-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,6,7,.86);border-radius:16px;z-index:5}
.pp-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(127,227,200,.4);
  background:rgba(8,16,16,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.pp-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#7FE3C8}
.pp-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E9F8F5}
`;
function inject(){
  if (document.getElementById('pp-css')) return;
  var st = document.createElement('style'); st.id = 'pp-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var S = { n:5, mask:[], rot:[], moves:0, done:false, cells:[], boardEl:null, msgEl:null, movesEl:null,
          barEl:null, barLbl:null, onCount:0 };
function num(v){ return String(v).replace(/[0-9]/g, function(d){ return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function rotMask(m, r){
  var out = 0, i;
  for (i = 0; i < 4; i++){
    if (m & (1 << i)){
      var k = (i + r) % 4;
      out |= (1 << k);
    }
  }
  return out;
}
/* 0=N 1=E 2=S 3=W */
function arms(m){ var a = []; for (var i = 0; i < 4; i++) if (m & (1 << i)) a.push(i); return a; }
function eff(i){ return rotMask(S.mask[i], S.rot[i]); }
function idx(r,c){ return r * S.n + c; }
function build(){
  var total = S.n * S.n, i;
  S.mask = []; S.rot = [];
  for (i = 0; i < total; i++) S.mask.push(0);
  /* شجرة ممتدة عشوائية: كل خلية بتتوصل بجار واحد على الأقل */
  var seen = []; for (i = 0; i < total; i++) seen.push(false);
  var stack = [0]; seen[0] = true;
  while (stack.length){
    var cur = stack[stack.length - 1];
    var r = Math.floor(cur / S.n), c = cur % S.n, opts = [];
    if (r > 0 && !seen[idx(r-1,c)]) opts.push([idx(r-1,c), N_, S_]);
    if (r < S.n-1 && !seen[idx(r+1,c)]) opts.push([idx(r+1,c), S_, N_]);
    if (c > 0 && !seen[idx(r,c-1)]) opts.push([idx(r,c-1), W_, E_]);
    if (c < S.n-1 && !seen[idx(r,c+1)]) opts.push([idx(r,c+1), E_, W_]);
    if (!opts.length){ stack.pop(); continue; }
    var pick = opts[Math.floor(Math.random() * opts.length)];
    S.mask[cur] |= pick[1]; S.mask[pick[0]] |= pick[2];
    seen[pick[0]] = true; stack.push(pick[0]);
  }
  /* لفّات عشوائية، واتأكد إن الشكل مش محلول من الأول */
  for (i = 0; i < total; i++) S.rot.push(Math.floor(Math.random() * 4));
  if (connected() === total){
    S.rot[0] = (S.rot[0] + 1) % 4;
  }
}
function connected(){
  var seen = {}, stack = [0], count = 0;
  seen[0] = true;
  while (stack.length){
    var cur = stack.pop(); count++;
    var r = Math.floor(cur / S.n), c = cur % S.n, e = eff(cur);
    var pairs = [[N_, r>0, idx(r-1,c), S_], [S_, r<S.n-1, idx(r+1,c), N_], [W_, c>0, idx(r,c-1), E_], [E_, c<S.n-1, idx(r,c+1), W_]];
    pairs.forEach(function(p){
      if (!(e & p[0]) || !p[1]) return;
      if (!(eff(p[2]) & p[3])) return;
      if (seen[p[2]]) return;
      seen[p[2]] = true; stack.push(p[2]);
    });
  }
  return count;
}
function armBox(dir){
  switch(dir){
    case 0: return 'left:41%;top:0;width:18%;height:50%';
    case 1: return 'left:50%;top:41%;width:50%;height:18%';
    case 2: return 'left:41%;bottom:0;width:18%;height:50%';
    default: return 'right:50%;top:41%;width:50%;height:18%';
  }
}
function drawCell(i){
  var el = S.cells[i];
  if (!el) return;
  var live = S.live && S.live[i];
  var e = eff(i);
  var rotEl = el.querySelector('.pp-rot');
  rotEl.style.transform = 'rotate(' + (S.rot[i] * 90) + 'deg)';
  var html = '';
  arms(S.mask[i]).forEach(function(d){
    html += '<div class="pp-arm' + (live ? ' on' : '') + '" style="' + armBox(d) + '"></div>';
  });
  html += '<div class="pp-hub' + (live ? ' on' : '') + '"></div>';
  rotEl.innerHTML = html;
}
function refresh(){
  var total = S.n * S.n;
  var seen = {}, stack = [0]; seen[0] = true;
  var count = 0;
  while (stack.length){
    var cur = stack.pop(); count++;
    var r = Math.floor(cur / S.n), c = cur % S.n, e = eff(cur);
    var pairs = [[N_, r>0, idx(r-1,c), S_], [S_, r<S.n-1, idx(r+1,c), N_], [W_, c>0, idx(r,c-1), E_], [E_, c<S.n-1, idx(r,c+1), W_]];
    pairs.forEach(function(p){
      if (!(e & p[0]) || !p[1]) return;
      if (!(eff(p[2]) & p[3])) return;
      if (seen[p[2]]) return;
      seen[p[2]] = true; stack.push(p[2]);
    });
  }
  S.live = seen;
  S.onCount = count;
  for (var i = 0; i < total; i++) drawCell(i);
  if (S.barEl) S.barEl.style.width = Math.round(count / total * 100) + '%';
  if (S.barLbl) S.barLbl.textContent = num(count) + ' / ' + num(total);
  if (S.movesEl) S.movesEl.textContent = num(S.moves);
  if (count === total && !S.done) win();
}
function win(){
  S.done = true;
  var ov = document.createElement('div'); ov.className = 'pp-over';
  var card = document.createElement('div'); card.className = 'pp-card';
  var h = document.createElement('h3'); h.textContent = 'المية وصلت لكل الأنابيب';
  var p = document.createElement('p'); p.textContent = 'خلصتها في ' + num(S.moves) + ' لفة';
  var b = document.createElement('button'); b.className = 'pp-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.boardEl.appendChild(ov);
  if (S.msgEl) S.msgEl.textContent = 'تم';
  snd('win');
}
function turn(i){
  if (S.done) return;
  S.rot[i] = (S.rot[i] + 1) % 4;
  S.moves++;
  snd('tap');
  refresh();
}
function start(){
  S.moves = 0; S.done = false; S.live = null;
  build();
  S.boardEl.innerHTML = '';
  S.cells = [];
  for (var i = 0; i < S.n * S.n; i++){
    var b = document.createElement('button');
    b.className = 'pp-c'; b.type = 'button'; b.setAttribute('data-i', i);
    var rot = document.createElement('div'); rot.className = 'pp-rot';
    b.appendChild(rot);
    if (i === 0){ var src = document.createElement('div'); src.className = 'pp-src'; b.appendChild(src); }
    S.boardEl.appendChild(b); S.cells.push(b);
  }
  S.boardEl.style.gridTemplateColumns = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.boardEl.style.gridTemplateRows = 'repeat(' + S.n + ',minmax(0,1fr))';
  if (S.msgEl) S.msgEl.textContent = '';
  refresh();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('pipes'); if (go && go.size) S.n = Number(go.size); } catch(e){}
  var root = document.createElement('div'); root.className = 'pp-root';
  var top = document.createElement('div'); top.className = 'pp-top';
  var nm = document.createElement('div'); nm.className = 'pp-name'; nm.textContent = 'توصيل الأنابيب';
  var sc = document.createElement('div'); sc.className = 'pp-scores';
  var b1 = document.createElement('div'); b1.className = 'pp-box';
  b1.innerHTML = '<span>لفّات</span><b>0</b>'; S.movesEl = b1.querySelector('b');
  sc.appendChild(b1);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'pp-stage';
  var board = document.createElement('div'); board.className = 'pp-board'; S.boardEl = board;
  stage.appendChild(board);

  var bar = document.createElement('div'); bar.className = 'pp-bar';
  var bl = document.createElement('div'); bl.className = 'pp-bar-l';
  bl.appendChild(document.createTextNode('أنابيب متوصلة'));
  S.barLbl = document.createElement('b'); bl.appendChild(S.barLbl);
  var track = document.createElement('div'); track.className = 'pp-track';
  S.barEl = document.createElement('i'); track.appendChild(S.barEl);
  bar.appendChild(bl); bar.appendChild(track);
  stage.appendChild(bar);

  var msg = document.createElement('div'); msg.className = 'pp-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'pp-tip';
  tip.textContent = 'المربع اللي عليه «م» هو المصدر. دوس على أي أنبوب يلف ربع لفة. وصّل كل الأنابيب ببعضها من المصدر والمية هتمشي فيها وتبقى زرقا.';
  var acts = document.createElement('div'); acts.className = 'pp-acts';
  var again = document.createElement('button'); again.className = 'pp-act'; again.textContent = 'شبكة جديدة';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);

  board.addEventListener('click', function(e){
    var c = e.target.closest('.pp-c');
    if (!c) return;
    turn(+c.getAttribute('data-i'));
  });
  start();
  return {};
}
window.CafeGames.register({
  id:'pipes', name:'توصيل الأنابيب',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#7FE3C8" stroke-width="1.8" stroke-linecap="round"><path d="M4 20v-8a4 4 0 0 1 4-4h8a4 4 0 0 0 4-4V4"/><path d="M12 4h8v8"/></svg>',
  tagline:'أنابيب نحاس · ٤×٤ لحد ٦×٦ · لفة لكل أنبوب',
  mount: mount
});
window.PipesGame = { state: S, turn: turn, start: start };
})(typeof window !== 'undefined' ? window : this);
