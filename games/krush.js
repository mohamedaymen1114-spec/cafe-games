/* كلمات كراش: شبكة حروف، تسحب بإصبعك على الحروف وتعمل كلمة، الكلمة بتتكسر والحروف بتنزل. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var WORDS = ['بحر','نهر','قمر','شمس','بيت','باب','كتاب','علم','عمل','عين','حوت','جمل','رمل','نور','نار','ورد','موز','زيت','تين','لبن','خبز','تمر','سكر','ملح','بصل','ثوم','لحم','سمك','طير','فيل','نمل','اسد','حصان','جبل','حجر','قلم','ورق','سوق','بنت','ولد','رجل','يد','دم','شعر','وجه','قلب','كبد','راس','شجر','زهر','مطر','سحاب','نجم','فجر','ليل','صبح','ظل','برد','حر','سلك','حبل','طبق','كوب','ملع','قدر','سكين','فرن','ثلج','عسل','زبد','جبن','عيش','ارز','شاي','قهو','حليب','مفتاح','قفل','باب','سور','حوش','غرف','سرير','كرسي','طاول','سجاد','ستار','لمب','مراي','ساع','شنط','جزم','قميص','بنطل','طرحة','خاتم','سلسل','حلق','نظار'];
var POOL = ['ا','ل','م','ن','ر','ب','ت','ع','س','ي','ه','ك','د','ج','ح','ف','ق','و','ش','ص','ز','ا','ل','م','ن','ر','ب','ي','ت','ع','ا','ل','م','ن','ر','ه','و','ي','س','ك'];
var CSS = `
.kc-root{position:absolute;inset:0;box-shadow:inset 0 0 0 2000px #0A2E1F;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#17553D,#0B3323 76%)!important;
  background-color:#0B3323!important;
  color:#F6F3E4;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(42px + env(safe-area-inset-top)) 10px calc(10px + env(safe-area-inset-bottom))}
.kc-top{display:flex;flex-direction:column;gap:6px;flex:0 0 auto}
.kc-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#F3C56A}
.kc-scores{display:flex;gap:8px;justify-content:center}
.kc-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(243,197,106,.35);background:rgba(6,26,18,.72)}
.kc-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(243,197,106,.85)}
.kc-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6DE;direction:ltr}
.kc-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
  background:radial-gradient(120% 90% at 50% 18%,#1B6446,#0C3524 80%);border:1px solid rgba(243,197,106,.28);
  border-radius:18px;box-shadow:inset 0 0 40px rgba(0,0,0,.45),0 8px 20px rgba(0,0,0,.35);padding:4px 6px}
.kc-word{height:26px;display:flex;align-items:center;justify-content:center;font:900 20px 'Tajawal',sans-serif;
  color:#FFE9A8;letter-spacing:2px;min-width:60px}
.kc-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;width:100%;max-width:min(100%,46vh);
  touch-action:none;user-select:none;-webkit-user-select:none}
.kc-tile{aspect-ratio:1/1;display:grid;place-items:center;border-radius:12px;
  background:linear-gradient(180deg,#FFEFC4,#E0A63A);border:1px solid #F3C56A;
  box-shadow:0 3px 0 #8A6A1E,0 5px 12px rgba(0,0,0,.35);
  font:900 21px 'Tajawal',sans-serif;color:#123322;transition:transform .08s,background .12s}
.kc-tile.on{background:linear-gradient(180deg,#FFF9DC,#F6C94F);border-color:#FFF6DE;transform:scale(.94);
  color:#0C2417;box-shadow:0 0 0 2px rgba(255,246,222,.55),0 0 16px rgba(243,197,106,.7)}
.kc-tile.gone{opacity:0;transform:scale(.4)}
.kc-track{width:100%;max-width:min(100%,46vh);height:9px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}
.kc-track i{display:block;height:100%;width:100%;border-radius:999px;background:linear-gradient(90deg,#2E9E63,#F3C56A)}
.kc-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px}
.kc-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(243,197,106,.22);background:rgba(4,22,15,.6);
  font:700 11px 'Tajawal',sans-serif;color:rgba(255,246,222,.82);line-height:1.5}
.kc-acts{flex:0 0 auto;display:flex;gap:8px}
.kc-act{flex:1 1 0;padding:11px 0;border-radius:13px;border:1px solid rgba(243,197,106,.45);
  background:linear-gradient(180deg,#1C5A3E,#0B2C1E);color:#FFE9A8;font:900 13px 'Tajawal',sans-serif;cursor:pointer}
.kc-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,16,10,.9);border-radius:16px;z-index:5}
.kc-card{text-align:center;padding:16px 18px;border-radius:16px;border:1px solid rgba(243,197,106,.45);
  background:rgba(6,26,18,.96);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.kc-card h3{margin:0 0 4px;font:900 17px 'Tajawal',sans-serif;color:#F3C56A}
.kc-card p{margin:0 0 10px;font:700 12px 'Tajawal',sans-serif;color:#FFEFCB}
/* شاشة عريضة: بانل شمال فيه العنوان والنقط والوقت، والشبكة تاخد الباقي وتكبر */
@media (min-width:900px) and (orientation:landscape){
.kc-root{padding-left:300px}
.kc-tip{font-size:11px;line-height:1.5;padding:7px 9px;text-align:center}
.kc-acts{width:100%}
.kc-act{padding:10px 0;font-size:13px}
.kc-top{position:absolute;left:14px;top:50%;transform:translateY(-50%);width:272px;padding:12px;border-radius:20px;
  border:1px solid rgba(243,197,106,.34);background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95));
  box-shadow:0 18px 44px rgba(0,0,0,.52);z-index:9}
.kc-name{font-size:17px;white-space:nowrap;padding-bottom:8px;border-bottom:1px solid rgba(243,197,106,.22)}
.kc-scores{flex-direction:column;gap:8px}
.kc-box{flex-direction:row;justify-content:space-between;align-items:center;padding:8px 12px}
.kc-box span{font-size:12px}
.kc-box b{font-size:16px}
.kc-grid{grid-template-columns:repeat(7,1fr)!important;max-width:min(100%,64vh)!important}
html body .cafe-host.cafe-host .kc-root{padding-left:0!important;padding-right:300px!important}
html body .cafe-host.cafe-host .kc-top{position:absolute!important;top:50%!important;right:14px!important;left:auto!important;transform:translateY(-50%)!important;z-index:9!important}
html body .cafe-host.cafe-host .kc-grid{max-width:min(100%,76vh)!important}
.kc-track{max-width:min(100%,68vh);margin:0 auto}
}
`;

function inject(){
  if (document.getElementById('kc-css')) return;
  var st = document.createElement('style'); st.id = 'kc-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
var ROWS = 7, COLS = 6;
var DICT = {};
WORDS.forEach(function(w){ DICT[w] = 1; });
var S = { board:[], tiles:[], score:0, found:0, done:false, locked:false, sel:[], path:[], drag:false,
          t0:0, dur:60000, raf:null, gridEl:null, barEl:null, msgEl:null, scoreEl:null, wordEl:null, rootEl:null, best:0 };
function rnd(a){ return a[Math.floor(Math.random()*a.length)]; }
function newLetter(){ return rnd(POOL); }
function buildBoard(){
  S.board = [];
  for (var r = 0; r < ROWS; r++){ var row = []; for (var c = 0; c < COLS; c++) row.push(newLetter()); S.board.push(row); }
  // زرع كلمات حقيقية أفقية/رأسية عشان الشبكة تبقى قابلة للعب
  for (var k = 0; k < 12; k++){
    var w = rnd(WORDS);
    if (w.length > COLS) continue;
    var vert = Math.random() < 0.5;
    var r0 = Math.floor(Math.random() * (vert ? ROWS - w.length + 1 : ROWS));
    var c0 = Math.floor(Math.random() * (vert ? COLS : COLS - w.length + 1));
    for (var i = 0; i < w.length; i++){
      if (vert) S.board[r0+i][c0] = w.charAt(i); else S.board[r0][c0+i] = w.charAt(i);
    }
  }
}
function render(){
  S.gridEl.innerHTML = ''; S.tiles = [];
  for (var r = 0; r < ROWS; r++){
    for (var c = 0; c < COLS; c++){
      var t = document.createElement('div');
      t.className = 'kc-tile'; t.textContent = S.board[r][c];
      t.setAttribute('data-r', r); t.setAttribute('data-c', c);
      S.gridEl.appendChild(t); S.tiles.push(t);
    }
  }
}
function tileAt(r, c){ return S.tiles[r * COLS + c]; }
function isAdj(a, b){
  var dr = Math.abs(a.r - b.r), dc = Math.abs(a.c - b.c);
  return (dr <= 1 && dc <= 1) && !(dr === 0 && dc === 0);
}
function clearSel(){
  S.sel.forEach(function(t){ t.classList.remove('on'); });
  S.sel = []; S.path = [];
  if (S.wordEl) S.wordEl.textContent = '';
}
function addTile(el){
  if (!el || !el.classList || !el.classList.contains('kc-tile')) return;
  if (S.sel.indexOf(el) >= 0) return;
  var pos = { r: +el.getAttribute('data-r'), c: +el.getAttribute('data-c') };
  if (S.path.length && !isAdj(S.path[S.path.length-1], pos)) return;
  S.path.push(pos); S.sel.push(el); el.classList.add('on');
  if (S.wordEl) S.wordEl.textContent = S.sel.map(function(t){ return t.textContent; }).join('');
}
function pointerTile(x, y){
  var el = document.elementFromPoint(x, y);
  return el;
}
function collapse(cols){
  // cols: array of column indexes affected
  for (var i = 0; i < cols.length; i++){
    var c = cols[i], write = ROWS - 1;
    for (var r = ROWS - 1; r >= 0; r--){
      if (S.board[r][c] !== null){
        if (write !== r){ S.board[write][c] = S.board[r][c]; S.board[r][c] = null; }
        write--;
      }
    }
    for (var r2 = write; r2 >= 0; r2--) S.board[r2][c] = newLetter();
  }
}
function applyScore(n){
  S.score += n; S.found++;
  if (S.scoreEl) S.scoreEl.textContent = num(S.score);
}
function submit(){
  if (!S.sel.length){ clearSel(); return; }
  var word = S.sel.map(function(t){ return t.textContent; }).join('');
  var hit = DICT[word];
  if (hit && word.length >= 3){
    snd('win');
    var pts = word.length * 10;
    applyScore(pts);
    if (S.msgEl) S.msgEl.textContent = word + ' · +' + num(pts);
    var cols = {};
    S.sel.forEach(function(t){ t.classList.add('gone'); cols[t.getAttribute('data-c')] = 1; });
    var affected = Object.keys(cols).map(Number);
    var dead = S.sel.slice();
    setTimeout(function(){
      dead.forEach(function(t){
        var r = +t.getAttribute('data-r'), c = +t.getAttribute('data-c');
        S.board[r][c] = null;
      });
      collapse(affected);
      render();
      clearSel();
    }, 220);
    S.sel = []; S.path = [];
  } else {
    snd('lose');
    if (S.msgEl) S.msgEl.textContent = word ? 'مش كلمة' : '';
    clearSel();
  }
}
function tick(){
  if (S.done) return;
  var left = Math.max(0, S.dur - (Date.now() - S.t0));
  if (S.barEl) S.barEl.style.width = (left / S.dur * 100) + '%';
  if (S.timeEl) S.timeEl.textContent = num(Math.ceil(left / 1000));
  if (left <= 0){ finish(); return; }
  S.raf = requestAnimationFrame(tick);
}
function finish(){
  S.done = true;
  if (S.raf) cancelAnimationFrame(S.raf);
  var best = Number(store('cafe.krush.best')) || 0;
  var better = S.score > best;
  if (better) store('cafe.krush.best', S.score);
  var ov = document.createElement('div'); ov.className = 'kc-over';
  var card = document.createElement('div'); card.className = 'kc-card';
  var h = document.createElement('h3'); h.textContent = num(S.found) + ' كلمة · ' + num(S.score) + ' نقطة';
  var p = document.createElement('p'); p.textContent = better ? 'أحسن نتيجة ليك' : 'أحسن نتيجة: ' + num(best);
  var b = document.createElement('button'); b.className = 'kc-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
}
function start(){
  var ov = S.rootEl.querySelector('.kc-over'); if (ov) ov.remove();
  S.score = 0; S.found = 0; S.done = false; S.locked = false;
  if (S.scoreEl) S.scoreEl.textContent = '0';
  if (S.msgEl) S.msgEl.textContent = '';
  buildBoard(); render(); clearSel();
  S.t0 = Date.now();
  if (S.raf) cancelAnimationFrame(S.raf);
  tick();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('krush'); if (go && go.per) S.dur = Number(go.per) * 1000; } catch(e){}
  var root = document.createElement('div'); root.className = 'kc-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'kc-top';
  var nm = document.createElement('div'); nm.className = 'kc-name'; nm.textContent = 'كلمات كراش';
  var sc = document.createElement('div'); sc.className = 'kc-scores';
  var b1 = document.createElement('div'); b1.className = 'kc-box';
  b1.innerHTML = '<span>نقط</span><b>0</b>'; S.scoreEl = b1.querySelector('b');
  var b2 = document.createElement('div'); b2.className = 'kc-box';
  b2.innerHTML = '<span>وقت</span><b>60</b>'; S.timeEl = b2.querySelector('b');
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'kc-stage';
  var wordEl = document.createElement('div'); wordEl.className = 'kc-word'; S.wordEl = wordEl;
  var grid = document.createElement('div'); grid.className = 'kc-grid'; S.gridEl = grid;
  stage.appendChild(wordEl); stage.appendChild(grid);

  var track = document.createElement('div'); track.className = 'kc-track';
  var bar = document.createElement('i'); track.appendChild(bar); S.barEl = bar;
  var msg = document.createElement('div'); msg.className = 'kc-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'kc-tip';
  tip.textContent = 'اسحب بإصبعك على الحروف المتجاورة واعمل كلمة من 3 حروف أو أكتر. الكلمة بتتكسر والحروف بتنزل.';
  var acts = document.createElement('div'); acts.className = 'kc-acts';
  var again = document.createElement('button'); again.className = 'kc-act'; again.textContent = 'من جديد';
  again.onclick = function(){ start(); };
  acts.appendChild(again);

  root.appendChild(top); root.appendChild(stage); root.appendChild(track); root.appendChild(msg); root.appendChild(tip); root.appendChild(acts);
  host.appendChild(root);
  /* شاشة عريضة: التعليمات و«من جديد» بينتقلوا جوّه بانل الشمال تحت النقط والوقت،
     فالشبكة تاخد ارتفاع الشاشة كله. الاتنين بيفضلوا ظاهرين ومتاحين. */
  try{
    if (window.matchMedia && matchMedia('(min-width:900px) and (orientation:landscape)').matches){
      top.appendChild(tip); top.appendChild(acts);
    }
  }catch(e){}

  grid.addEventListener('pointerdown', function(e){
    if (S.done) return;
    clearSel(); S.drag = true;
    addTile(pointerTile(e.clientX, e.clientY));
    try { grid.setPointerCapture(e.pointerId); } catch(err){}
  });
  grid.addEventListener('pointermove', function(e){
    if (!S.drag || S.done) return;
    var el = pointerTile(e.clientX, e.clientY);
    if (el && el.classList && el.classList.contains('kc-tile')) addTile(el);
  });
  function up(){ if (!S.drag) return; S.drag = false; submit(); }
  grid.addEventListener('pointerup', up);
  grid.addEventListener('pointercancel', up);
  window.addEventListener('pointerup', up);

  start();
  return { destroy: function(){ if (S.raf) cancelAnimationFrame(S.raf); } };
}
window.CafeGames.register({
  id:'krush', name:'كلمات كراش',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>',
  tagline:'دقيقة واحدة · اسحب على الحروف واعمل كلمات',
  mount: mount
});
window.KrushGame = {
  state: S,
  play: function(word){
    // للاختبار: يلعب كلمة لو موجودة في الشبكة أفقياً/رأسياً
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++){
      var horiz = true, vert = true;
      for (var i = 0; i < word.length; i++){
        if (c + i >= COLS || S.board[r][c+i] !== word.charAt(i)) horiz = false;
        if (r + i >= ROWS || S.board[r+i][c] !== word.charAt(i)) vert = false;
      }
      if (horiz){ clearSel(); for (var i2 = 0; i2 < word.length; i2++) addTile(tileAt(r, c+i2)); submit(); return 'h' + r + ',' + c; }
      if (vert){ clearSel(); for (var i3 = 0; i3 < word.length; i3++) addTile(tileAt(r+i3, c)); submit(); return 'v' + r + ',' + c; }
    }
    return 'notfound';
  },
  find: function(){
    for (var r = 0; r < ROWS; r++) for (var c = 0; c < COLS; c++){
      for (var L = 3; L <= 5; L++){
        var h = '', v = '';
        for (var i = 0; i < L; i++){
          if (c + i < COLS) h += S.board[r][c+i];
          if (r + i < ROWS) v += S.board[r+i][c];
        }
        if (DICT[h]) return h;
        if (DICT[v]) return v;
      }
    }
    return '';
  },
  start: start
};
})(typeof window !== 'undefined' ? window : this);
