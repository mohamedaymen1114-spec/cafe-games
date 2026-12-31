/* وصل الكلمات: شبكة حروف فيها كلمات مخفية في أي اتجاه.
   دوس على أول حرف وآخر حرف والكلمة تتعلّم عليها. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var WORDS = ['قهوة','سكر','حليب','تمر','عسل','نخل','بحر','قمر','شمس','مطر','كتاب','قلم','ورد','شجر','جبل','صديق','سلام','كلام','ليل','صبح','حلم','عقل','صبر','نور'];
var LETTERS = 'ابتثجحخدذرزسشصضطظعغفقكلمنهوي';
var CSS = `
.ws-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 80% at 50% -10%,#1E6B4A 0%,#14533A 45%,#0B3326 100%)!important;
  background-color:#14533A!important;
  color:#EAF6EF;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(34px + env(safe-area-inset-top)) 10px calc(8px + env(safe-area-inset-bottom))}
.ws-top{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:16px;flex:0 0 auto;padding:0 14px}
.ws-name{text-align:center;font:900 21px 'Tajawal',sans-serif;color:#8FE0B8;white-space:nowrap}
.ws-scores{display:flex;gap:8px;justify-content:center}
.ws-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(143,224,184,.28);background:rgba(7,12,10,.72)}
.ws-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(143,224,184,.85)}
.ws-box b{font:900 15px 'Tajawal',sans-serif;color:#F2FFF8;direction:ltr}
.ws-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:row;align-items:center;justify-content:center;gap:24px}
.ws-stage.ws-stage.ws-stage{flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:24px!important;position:relative!important}
.ws-root.ws-root.ws-root{background:radial-gradient(120% 80% at 50% -10%,#1E6B4A 0%,#14533A 45%,#0B3326 100%)!important;background-color:#14533A!important}
.ws-side{position:absolute;left:26px;top:6px;bottom:6px;display:flex;flex-direction:column;gap:10px;width:min(24vw,330px);justify-content:space-between}
.ws-grid{position:relative;display:grid;gap:3px;padding:7px;border-radius:16px;width:min(660px,calc(100vw - 20px),calc(100vh - 210px));max-width:none;aspect-ratio:1/1;flex:0 0 auto;
  background:linear-gradient(180deg,#1c2a24,#0a1210);
  box-shadow:inset 0 0 0 2px rgba(143,224,184,.18),0 14px 30px rgba(0,0,0,.55);touch-action:manipulation}
.ws-c{position:relative;border:0;padding:0;border-radius:7px;display:grid;place-items:center;cursor:pointer;
  background:linear-gradient(180deg,#2b3d36,#18251f);color:#EAF6EF;
  font:900 clamp(19px,3.9vh,33px) 'Tajawal',sans-serif;
  box-shadow:inset 0 2px 0 rgba(255,255,255,.12),inset 0 -2px 0 rgba(0,0,0,.35)}
.ws-c.sel{box-shadow:inset 0 0 0 2px #8FE0B8}
.ws-c.hit{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);color:#04160b;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.3),0 0 10px rgba(63,191,122,.4)}
.ws-words{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:100%}
.ws-w{padding:7px 13px;border-radius:10px;border:1px solid rgba(143,224,184,.28);background:rgba(8,14,12,.7);
  font:800 15px 'Tajawal',sans-serif;color:#DFF5E9}
.ws-w.done{background:rgba(63,191,122,.25);border-color:#3FBF7A;color:#B8F5D2;text-decoration:line-through}
.ws-msg{flex:0 0 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE3A8;min-height:24px;min-width:0;width:100%;padding:3px 16px;border-radius:12px;background:transparent;text-shadow:0 2px 8px rgba(0,0,0,.85)}
.ws-tip{flex:0 0 auto;padding:5px 14px;border-radius:12px;border:1px solid rgba(143,224,184,.2);background:rgba(4,8,7,.6);
  font:700 12px 'Tajawal',sans-serif;color:rgba(236,250,244,.85);line-height:1.4;white-space:normal;max-width:100%;font-size:13px}
.ws-acts{flex:0 0 auto;display:flex;gap:8px;width:100%;max-width:none;margin:0}
.ws-act{flex:1 1 0;padding:13px 0;border-radius:13px;border:1px solid rgba(143,224,184,.4);
  background:linear-gradient(180deg,#1d3f33,#0c1e18);color:#EFFFF8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.ws-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,7,5,.88);border-radius:16px;z-index:5}
@media (max-aspect-ratio: 1/1){
  .ws-root{gap:6px;padding:6px 0}
  .ws-top{flex-direction:column;gap:6px;padding:0 12px;padding-top:56px}
  .ws-name{font-size:18px}
  .ws-side{position:static;left:auto;top:auto;bottom:auto;width:auto;flex-direction:row;flex-wrap:wrap;
           justify-content:center;gap:6px;padding:0 10px}
}
.ws-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(143,224,184,.4);
  background:rgba(9,16,13,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.ws-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#8FE0B8}
.ws-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#E6F8EE}
`;
function inject(){
  if (document.getElementById('ws-css')) return;
  var st = document.createElement('style'); st.id = 'ws-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
var DIRS = [[0,1],[1,0],[1,1],[1,-1],[0,-1],[-1,0],[-1,-1],[-1,1]];
var S = { n:8, count:5, grid:[], placed:[], found:[], sel:null, cells:[], done:false,
          gridEl:null, wordsEl:null, msgEl:null, rootEl:null, foundEl:null };
function num(v){ return String(v); }
function rnd(n){ return Math.floor(Math.random() * n); }
function build(){
  var n = S.n, i, j;
  S.grid = [];
  for (i = 0; i < n; i++){ var row = []; for (j = 0; j < n; j++) row.push(''); S.grid.push(row); }
  var pool = WORDS.filter(function(w){ return w.length <= n; });
  pool.sort(function(){ return Math.random() - 0.5; });
  var chosen = pool.slice(0, Math.min(S.count, pool.length));
  S.placed = [];
  chosen.forEach(function(w){
    var ok = false, tries = 0;
    while (!ok && tries < 200){
      tries++;
      var d = DIRS[rnd(DIRS.length)];
      var r0 = rnd(n), c0 = rnd(n);
      var r1 = r0 + d[0] * (w.length - 1), c1 = c0 + d[1] * (w.length - 1);
      if (r1 < 0 || r1 >= n || c1 < 0 || c1 >= n) continue;
      var fits = true, k;
      for (k = 0; k < w.length; k++){
        var r = r0 + d[0] * k, c = c0 + d[1] * k;
        if (S.grid[r][c] && S.grid[r][c] !== w[k]){ fits = false; break; }
      }
      if (!fits) continue;
      for (k = 0; k < w.length; k++){
        var rr = r0 + d[0] * k, cc = c0 + d[1] * k;
        S.grid[rr][cc] = w[k];
      }
      S.placed.push(w); ok = true;
    }
  });
  for (i = 0; i < n; i++) for (j = 0; j < n; j++) if (!S.grid[i][j]) S.grid[i][j] = LETTERS[rnd(LETTERS.length)];
  S.found = [];
}
function draw(){
  S.gridEl.innerHTML = '';
  S.cells = [];
  S.gridEl.style.gridTemplateColumns = 'repeat(' + S.n + ',minmax(0,1fr))';
  S.gridEl.style.gridTemplateRows = 'repeat(' + S.n + ',minmax(0,1fr))';
  for (var r = 0; r < S.n; r++){
    for (var c = 0; c < S.n; c++){
      var b = document.createElement('button');
      b.className = 'ws-c'; b.type = 'button'; b.textContent = S.grid[r][c];
      b.setAttribute('data-r', r); b.setAttribute('data-c', c);
      b.style.fontSize = (S.n >= 9 ? 12 : S.n >= 8 ? 14 : 16) + 'px';
      S.gridEl.appendChild(b); S.cells.push(b);
    }
  }
  drawWords();
}
function drawWords(){
  S.wordsEl.innerHTML = '';
  S.placed.forEach(function(w){
    var d = document.createElement('div');
    d.className = 'ws-w' + (S.found.indexOf(w) >= 0 ? ' done' : '');
    d.textContent = w;
    S.wordsEl.appendChild(d);
  });
  if (S.foundEl) S.foundEl.textContent = num(S.found.length) + ' / ' + num(S.placed.length);
}
function line(a, b){
  var dr = Math.sign(b[0] - a[0]), dc = Math.sign(b[1] - a[1]);
  var len = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) + 1;
  var straight = (a[0] === b[0]) || (a[1] === b[1]) || (Math.abs(b[0] - a[0]) === Math.abs(b[1] - a[1]));
  if (!straight) return null;
  var out = [];
  for (var k = 0; k < len; k++) out.push([a[0] + dr * k, a[1] + dc * k]);
  return out;
}
function tap(r, c){
  if (S.done) return;
  if (!S.sel){ S.sel = [r, c]; markSel(); return; }
  var a = S.sel, b = [r, c];
  S.sel = null; markSel();
  if (a[0] === b[0] && a[1] === b[1]) return;
  var cells = line(a, b);
  if (!cells){ flashMsg('لازم يكونوا في خط واحد'); return; }
  var word = cells.map(function(p){ return S.grid[p[0]][p[1]]; }).join('');
  var rev = word.split('').reverse().join('');
  var hit = S.placed.filter(function(w){ return (w === word || w === rev) && S.found.indexOf(w) < 0; })[0];
  if (!hit){
    flashMsg('مش كلمة من الكلمات');
    snd('lose');
    return;
  }
  S.found.push(hit);
  S.score = (S.score || 0) + 10;
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
  cells.forEach(function(p){ S.cells[p[0] * S.n + p[1]].classList.add('hit'); });
  drawWords();
  setMsg('لقيت: ' + hit + ' · +10 نقط');
  snd('win');
  if (S.found.length === S.placed.length){ S.done = true; setTimeout(finish, 600); }
}
var _msgT = null;
function setMsg(txt){
  if (!S.msgEl) return;
  S.msgEl.textContent = txt || '';
  S.msgEl.style.display = txt ? '' : 'none';
}
function flashMsg(txt){
  if (!S.msgEl) return;
  setMsg(txt);
  if (_msgT) clearTimeout(_msgT);
  _msgT = setTimeout(function(){ try { if (S.msgEl && S.msgEl.textContent === txt) setMsg(''); } catch(e){} }, 1700);
}
function markSel(){
  S.cells.forEach(function(el){ el.classList.remove('sel'); });
  if (S.sel){ S.cells[S.sel[0] * S.n + S.sel[1]].classList.add('sel'); }
}
function finish(){
  var ov = document.createElement('div'); ov.className = 'ws-over';
  var card = document.createElement('div'); card.className = 'ws-card';
  var h = document.createElement('h3'); h.textContent = 'لقيت كل الكلمات';
  var p = document.createElement('p'); p.textContent = num(S.placed.length) + ' كلمات · ' + num(S.score || 0) + ' نقطة';
  try { if (window.CafePlayerStats) CafePlayerStats.bump(true); } catch(e){}
  var b = document.createElement('button'); b.className = 'ws-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.gridEl.appendChild(ov);
}
function start(){
  S.sel = null; S.done = false; S.score = 0; S.drag = null;
  if (S.scoreEl) S.scoreEl.textContent = '0';
  build();
  var ov = S.gridEl.querySelector('.ws-over'); if (ov) ov.remove();
  draw();
  setMsg('');
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('wordsearch'); if (go && go.size) S.n = Number(go.size); if (go && go.words) S.count = Number(go.words); } catch(e){}
  var root = document.createElement('div'); root.className = 'ws-root'; S.rootEl = root;
  /* بورتريه: لوحة الكلمات تتثبت تحت الشاشة، مش فوق الحروف */
  requestAnimationFrame(function(){
    try{
      if (window.innerWidth > window.innerHeight) return;
      var sd = root.querySelector('.ws-side'); if(!sd) return;
      sd.style.position='fixed'; sd.style.left='0'; sd.style.right='0'; sd.style.bottom='6px';
      sd.style.top='auto'; sd.style.width='auto'; sd.style.flexDirection='row'; sd.style.flexWrap='wrap';
      sd.style.justifyContent='center'; sd.style.alignItems='center'; sd.style.gap='6px'; sd.style.padding='0 10px';
      sd.style.zIndex='6';
      var st=root.querySelector('.ws-stage'); if(st){ st.style.maxHeight='calc(100vh - 300px)'; }
      var g=root.querySelector('.ws-grid'); if(g){ g.style.maxWidth='min(340px, calc(100vw - 20px))'; g.style.margin='0 auto'; }
    }catch(e){}
  });
  var top = document.createElement('div'); top.className = 'ws-top';
  var nm = document.createElement('div'); nm.className = 'ws-name'; nm.textContent = 'وصل الكلمات';
  var sc = document.createElement('div'); sc.className = 'ws-scores';
  var b1 = document.createElement('div'); b1.className = 'ws-box';
  b1.innerHTML = '<span>لقيت</span><b>0 / 5</b>'; S.foundEl = b1.querySelector('b');
  sc.appendChild(b1);
  var b2 = document.createElement('div'); b2.className = 'ws-box';
  b2.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b2.querySelector('b');
  sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'ws-stage';
  var grid = document.createElement('div'); grid.className = 'ws-grid'; S.gridEl = grid;
  stage.appendChild(grid);
  var words = document.createElement('div'); words.className = 'ws-words'; S.wordsEl = words;

  var msg = document.createElement('div'); msg.className = 'ws-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'ws-tip';
  tip.textContent = 'اسحب من أول حرف لآخر حرف عشان تلقط الكلمة';
  var acts = document.createElement('div'); acts.className = 'ws-acts';
  var again = document.createElement('button'); again.className = 'ws-act'; again.textContent = 'شبكة جديدة';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  var side = document.createElement('div'); side.className = 'ws-side';
  side.appendChild(words); side.appendChild(msg); side.appendChild(tip); side.appendChild(acts);
  stage.appendChild(side);
  stage.style.setProperty('flex-direction','row','important');
  stage.style.setProperty('align-items','center','important');
  stage.style.setProperty('justify-content','center','important');
  stage.style.setProperty('gap','24px','important');
  root.style.setProperty('background','radial-gradient(120% 80% at 50% -10%,#1E6B4A 0%,#14533A 45%,#0B3326 100%)','important');
  stage.style.setProperty('position','relative','important');
  side.style.setProperty('position','absolute','important');
  side.style.setProperty('left','26px','important');
  side.style.setProperty('top','6px','important');
  side.style.setProperty('bottom','6px','important');
  side.style.setProperty('justify-content','space-between','important');
  side.style.setProperty('width','min(24vw,330px)','important');
  top.style.setProperty('justify-content','space-between','important');
  top.style.setProperty('padding','0 20px 0 128px','important');
  root.appendChild(top); root.appendChild(stage);
  host.appendChild(root);

  grid.addEventListener('click', function(e){
    var c = e.target.closest('.ws-c');
    if (!c) return;
    if (S.dragUsed){ S.dragUsed = false; return; }
    tap(+c.getAttribute('data-r'), +c.getAttribute('data-c'));
  });
  /* سحب من أول حرف لآخر حرف: نفس اللعبة بالطريقة الطبيعية */
  function cellOf(el){
    while (el && el !== grid){ if (el.classList && el.classList.contains('ws-c')) return el; el = el.parentNode; }
    return null;
  }
  function posOf(el){ return el ? [+el.getAttribute('data-r'), +el.getAttribute('data-c')] : null; }
  function beginDrag(el){
    if (S.done) return;
    S.drag = posOf(el); S.dragEnd = S.drag; S.dragUsed = false;
  }
  function moveDrag(el){
    if (!S.drag || !el) return;
    var p = posOf(el);
    if (!p) return;
    if (p[0] === S.drag[0] && p[1] === S.drag[1]) return;
    S.dragEnd = p; S.dragUsed = true;
  }
  function endDrag(){
    if (!S.drag) return;
    var a = S.drag, b = S.dragEnd;
    S.drag = null;
    if (!b || (a[0] === b[0] && a[1] === b[1])){ S.dragUsed = false; return; }
    S.dragUsed = true;
    S.sel = null; markSel();
    tap(a[0], a[1]); tap(b[0], b[1]);
  }
  grid.addEventListener('pointerdown', function(e){ beginDrag(cellOf(e.target)); });
  grid.addEventListener('pointerover', function(e){ moveDrag(cellOf(e.target)); });
  grid.addEventListener('pointermove', function(e){ moveDrag(cellOf(e.target)); });
  window.addEventListener('pointerup', function(){ endDrag(); });
  grid.addEventListener('pointercancel', function(){ S.drag = null; });
  grid.addEventListener('touchstart', function(e){ var t = e.touches && e.touches[0]; if (t) beginDrag(cellOf(document.elementFromPoint(t.clientX, t.clientY))); }, { passive: true });
  grid.addEventListener('touchmove', function(e){ var t = e.touches && e.touches[0]; if (t) moveDrag(cellOf(document.elementFromPoint(t.clientX, t.clientY))); }, { passive: true });
  grid.addEventListener('touchend', function(){ endDrag(); });
  start();
  return {};
}
window.CafeGames.register({
  id:'wordsearch', name:'وصل الكلمات',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#8FE0B8" stroke-width="1.7" stroke-linecap="round"><path d="M3 6h5M3 12h8M3 18h4"/><path d="M15 4l4 4-8 8H7v-4z"/></svg>',
  tagline:'شبكة حروف · كلمات مخفية · 8 اتجاهات',
  mount: mount
});
window.WordSearchGame = { state: S, tap: tap, start: start };
})(typeof window !== 'undefined' ? window : this);
