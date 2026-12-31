/* سوليتير (كلوندايك): 7 أعمدة، 4 بيوت، كومة وورق مكشوف. لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.sl-root{--cw:min(calc((90vw - 36px)/8.5),20vh);position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);overflow:hidden;
  background:linear-gradient(rgba(10,6,3,.28),rgba(10,6,3,.44)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;
  color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.sl-table{position:absolute;left:1.2%;right:1.2%;top:1.5%;bottom:1.5%;z-index:0;pointer-events:none;border-radius:34px;border:8px solid transparent;
  background:
    linear-gradient(160deg,rgba(255,255,255,.10),rgba(0,0,0,.16) 45%,rgba(0,0,0,.32)) padding-box,
    radial-gradient(120% 90% at 50% 6%,#2C8A5F 0%,#1B6B49 42%,#0F4A33 74%,#082B1E 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 24px 56px rgba(0,0,0,.6),inset 0 0 90px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.10)}
.sl-table::after{content:"";position:absolute;inset:0;border-radius:28px;opacity:.15;mix-blend-mode:overlay;
  background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,rgba(0,0,0,.07) 2px 4px)}
.sl-top{position:relative;z-index:1;display:flex;align-items:flex-start;justify-content:center;gap:8px;padding:12px 0 0;margin:0 auto;width:fit-content;max-width:100%}
.sl-mid{position:relative;z-index:1;display:flex;align-items:flex-start;justify-content:center;gap:6px;padding:4px 0;min-height:0;overflow:hidden;width:100%}
.sl-col{position:relative;flex:1 1 0;max-width:calc(var(--cw) * 1.12);min-height:0}
.sl-slot{position:absolute;left:0;right:0;top:0;height:calc(var(--cw) * 1.46);border-radius:calc(var(--cw) * .09);
  border:1.5px dashed rgba(255,255,255,.22);background:rgba(0,0,0,.16);box-sizing:border-box}
.sl-slot.f{position:relative;width:var(--cw);height:calc(var(--cw) * 1.46);border-style:solid;border-color:rgba(255,255,255,.16)}
.sl-slot.f{background:rgba(255,255,255,.10);border-color:rgba(255,255,255,.34)}
.sl-slot.f .sl-ph{position:absolute;inset:0;display:grid;place-items:center;font:900 calc(var(--cw)*.46)/1 'Tajawal',sans-serif;color:rgba(255,255,255,.62);text-shadow:0 2px 6px rgba(0,0,0,.5)}
.sl-card{position:absolute;left:0;right:0;height:calc(var(--cw) * 1.46);border-radius:calc(var(--cw) * .09);
  background:linear-gradient(160deg,#FFFDF6,#E9E2D2);border:1.5px solid rgba(0,0,0,.28);box-sizing:border-box;
  box-shadow:0 3px 8px rgba(0,0,0,.45);overflow:hidden}
.sl-card .sl-r{position:absolute;top:3%;right:7%;font:900 calc(var(--cw)*.30)/1 'Tajawal',sans-serif;letter-spacing:-1px}
.sl-card .sl-s{position:absolute;top:calc(var(--cw)*.32);right:7%;font:900 calc(var(--cw)*.24)/1 'Tajawal',sans-serif}
.sl-card .sl-big{position:absolute;inset:0;display:grid;place-items:center;font:900 calc(var(--cw)*.62)/1 'Tajawal',sans-serif;opacity:.92}
.sl-card.red{color:#C4203A}
.sl-card.blk{color:#1C2430}
.sl-card.down{background:linear-gradient(150deg,#1E3A2C,#0B1712);border-color:rgba(243,197,106,.45)}
.sl-card.down::after{content:"";position:absolute;inset:12%;border-radius:calc(var(--cw)*.06);
  background:repeating-linear-gradient(45deg,#F3C56A 0 2px,transparent 2px 7px);opacity:.5}
.sl-card.sel{box-shadow:0 0 0 3px #FFE9A8,0 6px 16px rgba(0,0,0,.6);transform:translateY(-6px)}
.sl-card.hint{box-shadow:0 0 0 3px rgba(120,255,190,.8),0 6px 16px rgba(0,0,0,.5)}
.sl-ctl{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:8px;padding:4px 10px 8px}
.sl-btn{border:0;border-radius:12px;padding:8px 15px;font:900 12.5px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.sl-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.35);color:#F6E3B4;box-shadow:none}
.sl-btn:disabled{opacity:.78;filter:grayscale(.15)}
.sl-msg{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);text-align:center;font:900 15px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(6,16,11,.78);border:1px solid rgba(243,197,106,.35);border-radius:14px;padding:10px 18px;
  box-shadow:0 10px 30px rgba(0,0,0,.6);z-index:6;display:none}
.sl-msg.show{display:block}
.sl-msg b{color:#FFE9A8}
.sl-toast{position:absolute;left:50%;top:8%;transform:translateX(-50%);font:900 12px 'Tajawal',sans-serif;
  color:#0E1A14;background:#FFE9A8;border-radius:999px;padding:5px 14px;opacity:0;transition:opacity .25s;z-index:7}
.sl-toast.show{opacity:1}
.sl-score{position:absolute;right:110px;top:10px;z-index:3;font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;
  background:rgba(6,20,13,.55);border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:3px 12px}
@media (orientation:landscape) and (max-height:560px){
  .sl-root{--cw:min(12vw,16vh)}
  .sl-top{gap:6px;padding:4px 8px 0}
  .sl-mid{gap:5px;padding:4px 6px 0}
  .sl-btn{padding:6px 12px;font-size:11px}
}
@media (orientation:portrait){ .sl-root{--cw:min(12vw,16vh)} }
`;
function inject(){
  if (document.getElementById('sl-css')) return;
  var s=document.createElement('style'); s.id='sl-css'; s.textContent=CSS; document.head.appendChild(s);
  /* قواعد بتغلب أي !important جاي من homefix: صف الأساسات مش هيدر */
  var o=document.createElement('style'); o.id='sl-css-fix';
  o.textContent='html body .cafe-host .sl-top{background:transparent !important;background-image:none !important;border:0 !important;box-shadow:none !important;min-height:0 !important;padding:12px 0 0 !important;width:fit-content !important;margin:0 auto !important}'+
    'html body .cafe-host .sl-slot.f{background:rgba(255,255,255,.10) !important;border:2px dashed rgba(255,255,255,.34) !important}'+
    'html body .cafe-host .sl-col{flex:0 0 auto !important;width:calc(var(--cw) * 1.12) !important;max-width:none !important}'+
    'html body .cafe-host .sl-mid{justify-content:center !important;padding:6px 0 0 !important}';
  document.head.appendChild(o);
}
var SUITS = ['♠','♥','♦','♣'];
var RED = {1:1,2:1};
var S = { stock:[], waste:[], found:[[],[],[],[]], cols:[[],[],[],[],[],[],[]], sel:null, moves:0, undo:[], root:null, host:null };
function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function fresh(){
  var d=[];
  for (var s=0;s<4;s++) for (var r=1;r<=13;r++) d.push({s:s,r:r,up:false});
  shuffle(d);
  S.cols=[[],[],[],[],[],[],[]]; S.found=[[],[],[],[]]; S.waste=[]; S.stock=[]; S.sel=null; S.moves=0; S.undo=[];
  for (var c=0;c<7;c++) for (var k=0;k<=c;k++){ var card=d.pop(); card.up = (k===c); S.cols[6-c].push(card); }
  while (d.length) S.stock.push(d.pop());
}
function snapshot(){ return JSON.stringify({s:S.stock,w:S.waste,f:S.found,c:S.cols,m:S.moves}); }
function restore(js){ var o=JSON.parse(js); S.stock=o.s; S.waste=o.w; S.found=o.f; S.cols=o.c; S.moves=o.m; S.sel=null; }
function pushUndo(){ S.undo.push(snapshot()); if (S.undo.length>60) S.undo.shift(); }
function rankName(r){ return ({1:'A',11:'J',12:'Q',13:'K'})[r] || String(r); }
function isRed(c){ return !!RED[c.s]; }
function cardEl(card, cls){
  var d = document.createElement('div');
  d.className = 'sl-card ' + (card.up ? (isRed(card) ? 'red' : 'blk') : 'down') + (cls ? ' ' + cls : '');
  if (card.up){
    var r = document.createElement('div'); r.className = 'sl-r'; r.textContent = rankName(card.r);
    var s = document.createElement('div'); s.className = 'sl-s'; s.textContent = SUITS[card.s];
    var b = document.createElement('div'); b.className = 'sl-big'; b.textContent = SUITS[card.s];
    d.appendChild(r); d.appendChild(s); d.appendChild(b);
  }
  return d;
}
function toast(t){
  var el = S.root && S.root.querySelector('.sl-toast'); if (!el) return;
  el.textContent = t; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(function(){ el.classList.remove('show'); }, 1500);
}
function say(t, ms){
  var el = S.root && S.root.querySelector('.sl-msg'); if (!el) return;
  el.innerHTML = t; el.classList.add('show');
  if (ms){ clearTimeout(say._t); say._t = setTimeout(function(){ el.classList.remove('show'); }, ms); }
}
function hideSay(){ var el = S.root && S.root.querySelector('.sl-msg'); if (el) el.classList.remove('show'); }

function cardW(){ return parseFloat(getComputedStyle(S.root).getPropertyValue('--cw')) || 56; }
function render(){
  var root = S.root; if (!root) return;
  var cw = cardW();
  var top = root.querySelector('.sl-top'); top.innerHTML = '';
  /* stock */
  var st = document.createElement('div'); st.className = 'sl-slot f';
  if (S.stock.length){ var sc = cardEl({s:0,r:1,up:false}); sc.style.position='relative'; st.appendChild(sc); }
  else { var ph = document.createElement('div'); ph.className = 'sl-ph'; ph.textContent = '↻'; st.appendChild(ph); }
  st.onclick = dealStock; top.appendChild(st);
  /* waste */
  var ws = document.createElement('div'); ws.className = 'sl-slot f';
  if (S.waste.length){
    var wc = cardEl(S.waste[S.waste.length-1], S.sel && S.sel.from === 'waste' ? 'sel' : '');
    wc.style.position = 'relative';
    wc.onclick = function(e){ e.stopPropagation(); selectWaste(); };
    ws.appendChild(wc);
  }
  top.appendChild(ws);
  var gapEl = document.createElement('div'); gapEl.style.width = 'calc(var(--cw) * .5)'; top.appendChild(gapEl);
  /* foundations */
  for (var f=0; f<4; f++){
    var fs = document.createElement('div'); fs.className = 'sl-slot f';
    var pile = S.found[f];
    if (pile.length){ var fc = cardEl(pile[pile.length-1]); fc.style.position='relative'; fs.appendChild(fc); }
    else { var fp = document.createElement('div'); fp.className='sl-ph'; fp.textContent = SUITS[f]; fs.appendChild(fp); }
    (function(idx){ fs.onclick = function(e){ e.stopPropagation(); tapFoundation(idx); }; })(f);
    top.appendChild(fs);
  }
  /* columns */
  var mid = root.querySelector('.sl-mid'); mid.innerHTML = '';
  if (!mid._wired){
    mid._wired = true;
    mid.addEventListener('click', function(e){
      var colEl = e.target.closest ? e.target.closest('.sl-col') : null;
      if (!colEl) return;
      var ci = parseInt(colEl.getAttribute('data-c'), 10);
      var cardEl2 = e.target.closest('.sl-card');
      if (cardEl2){
        var idx = parseInt(cardEl2.getAttribute('data-i'), 10);
        tapColumnCard(ci, idx, S.cols[ci][idx]);
      } else tapColumn(ci);
    });
  }
  var downStep = Math.max(12, cw * 0.33), upStep = Math.max(14, cw * 0.38);
  for (var c=0; c<7; c++){
    var col = document.createElement('div'); col.className = 'sl-col';
    var ph2 = document.createElement('div'); ph2.className = 'sl-slot'; col.appendChild(ph2);
    var y = 0;
    col.setAttribute('data-c', c);
    S.cols[c].forEach(function(card, i){
      var el = cardEl(card, (S.sel && S.sel.from === 'col' && S.sel.col === c && i >= S.sel.idx) ? 'sel' : '');
      el.style.top = y + 'px';
      el.setAttribute('data-i', i);
      col.appendChild(el);
      y += (card.up ? upStep : downStep);
    });
    var need = y + cw * 1.46 + 4;
    col._need = need;
    mid.appendChild(col);
  }
  var tallest = 0;
  Array.prototype.forEach.call(mid.children, function(ch){ if (ch._need > tallest) tallest = ch._need; });
  Array.prototype.forEach.call(mid.children, function(ch){ ch.style.height = tallest + 'px'; });
  var sc2 = root.querySelector('.sl-score');
  if (sc2) sc2.textContent = 'الحركات ' + S.moves + ' · البيوت ' + S.found.reduce(function(a,b){ return a + b.length; },0) + '/52';
  var bu = root.querySelector('.sl-btn.undo'); if (bu) bu.disabled = !S.undo.length;
}
function dealStock(){
  snd('deal');
  hideSay();
  if (!S.stock.length){
    if (!S.waste.length) return;
    pushUndo();
    while (S.waste.length){ var c = S.waste.pop(); c.up = false; S.stock.push(c); }
    S.sel = null; render(); toast('رجّعت الكومة'); return;
  }
  pushUndo();
  var card = S.stock.pop(); card.up = true; S.waste.push(card); S.sel = null; S.moves++;
  render();
}
function selectWaste(){
  if (!S.waste.length) return;
  if (S.sel && S.sel.from === 'waste'){ S.sel = null; render(); return; }
  S.sel = { from:'waste' }; render();
}
function tapColumnCard(ci, idx, card){
  hideSay();
  if (!card.up){
    if (idx === S.cols[ci].length - 1){ pushUndo(); card.up = true; S.moves++; S.sel = null; render(); }
    return;
  }
  if (S.sel){
    /* tapping a card while something is selected: try to move onto this column */
    if (tryMoveToColumn(ci)) return;
  }
  if (S.sel && S.sel.from === 'col' && S.sel.col === ci && S.sel.idx === idx){ S.sel = null; render(); return; }
  S.sel = { from:'col', col:ci, idx:idx }; render();
}
function tapColumn(ci){
  if (S.sel){ if (tryMoveToColumn(ci)) return; S.sel = null; render(); return; }
  /* tapping an empty column with nothing selected does nothing */
}
function tapFoundation(f){
  hideSay();
  if (!S.sel) return;
  var card = selCard();
  if (!card) return;
  if (card.s !== f){ toast('البيت ده للسكة ' + SUITS[f]); return; }
  if (card.r !== S.found[f].length + 1){ toast('لازم ' + rankName(S.found[f].length + 1) + ' الأول'); return; }
  pushUndo();
  takeSel();
  S.found[f].push(card); S.moves++;
  S.sel = null; afterMove(); render(); checkWin();
}
function selCard(){
  if (!S.sel) return null;
  if (S.sel.from === 'waste') return S.waste[S.waste.length-1] || null;
  if (S.sel.from === 'col') return S.cols[S.sel.col][S.sel.idx] || null;
  return null;
}
function takeSel(){
  if (!S.sel) return null;
  if (S.sel.from === 'waste') return S.waste.pop();
  if (S.sel.from === 'col'){ var arr = S.cols[S.sel.col]; return arr.splice(S.sel.idx, 1)[0]; }
  return null;
}
function tryMoveToColumn(ci){
  var card = selCard(); if (!card) return false;
  var dest = S.cols[ci];
  var ok = dest.length ? (dest[dest.length-1].up && dest[dest.length-1].r === card.r + 1 && isRed(dest[dest.length-1]) !== isRed(card)) : (card.r === 13);
  if (!ok){
    if (S.sel.from === 'col' && S.sel.col === ci) { S.sel = null; render(); return true; }
    toast(dest.length ? 'مش مطابق' : 'العمود الفاضي بياخد K بس');
    S.sel = null; render(); return true;
  }
  pushUndo();
  var moving;
  if (S.sel.from === 'waste') moving = [S.waste.pop()];
  else moving = S.cols[S.sel.col].splice(S.sel.idx);
  moving.forEach(function(c){ dest.push(c); });
  S.moves++; S.sel = null; afterMove(); render(); checkWin();
  return true;
}
function afterMove(){
  snd('place');
  S.cols.forEach(function(col){
    if (col.length && !col[col.length-1].up) col[col.length-1].up = true;
  });
}
function checkWin(){
  var n = S.found.reduce(function(a,b){ return a + b.length; },0);
  if (n === 52){ snd('win'); say('<b>كسبت!</b><br>52 كارت في البيوت', 0); }
}
function autoFoundations(){
  hideSay();
  var before = snapshot();
  var moved = 0, again = true;
  while (again){
    again = false;
    for (var c=0;c<7;c++){
      var col = S.cols[c]; if (!col.length) continue;
      var t = col[col.length-1]; if (!t.up) continue;
      if (t.r === S.found[t.s].length + 1){ S.found[t.s].push(col.pop()); moved++; again = true; afterMove(); }
    }
    if (S.waste.length){
      var w = S.waste[S.waste.length-1];
      if (w.r === S.found[w.s].length + 1){ S.found[w.s].push(S.waste.pop()); moved++; again = true; }
    }
  }
  if (moved){ S.undo.push(before); if (S.undo.length>60) S.undo.shift(); S.moves += moved; render(); checkWin(); toast('نقلت ' + moved + ' للبيوت'); }
  else toast('مفيش حاجة تتنقل');
}
function undoMove(){
  if (!S.undo.length) return;
  restore(S.undo.pop()); hideSay(); render(); toast('رجعت حركة');
}
function hint(){
  /* highlight one legal move the player can make right now */
  for (var c=0;c<7;c++){
    var col = S.cols[c]; if (!col.length) continue;
    var t = col[col.length-1];
    if (t.up && t.r === S.found[t.s].length + 1){ toast('الـ' + rankName(t.r) + ' ' + SUITS[t.s] + ' يطلع بيت'); return; }
  }
  for (var a=0;a<7;a++){
    var A = S.cols[a]; if (!A.length) continue;
    var topA = A[A.length-1]; if (!topA.up) continue;
    for (var b=0;b<7;b++){
      if (a === b) continue;
      var B = S.cols[b];
      var ok = B.length ? (B[B.length-1].up && B[B.length-1].r === topA.r + 1 && isRed(B[B.length-1]) !== isRed(topA)) : (topA.r === 13);
      if (ok){ toast('حرّك ' + rankName(topA.r) + SUITS[topA.s] + ' على العمود ' + (b+1)); return; }
    }
  }
  toast(S.stock.length || S.waste.length ? 'اسحب من الكومة' : 'مفيش حركة');
}
function mount(host){
  inject();
  S.host = host;
  fresh();
  var root = document.createElement('div'); root.className = 'sl-root'; S.root = root;
  var table = document.createElement('div'); table.className = 'sl-table';
  var top = document.createElement('div'); top.className = 'sl-top no-bg';
  var score = document.createElement('div'); score.className = 'sl-score';
  var mid = document.createElement('div'); mid.className = 'sl-mid';
  var ctl = document.createElement('div'); ctl.className = 'sl-ctl';
  var bAuto = document.createElement('button'); bAuto.className = 'sl-btn'; bAuto.textContent = 'تلقائي'; bAuto.onclick = autoFoundations;
  var bHint = document.createElement('button'); bHint.className = 'sl-btn ghost'; bHint.textContent = 'تلميح'; bHint.onclick = hint;
  var bUndo = document.createElement('button'); bUndo.className = 'sl-btn ghost undo'; bUndo.textContent = 'تراجع'; bUndo.onclick = undoMove;
  var bNew = document.createElement('button'); bNew.className = 'sl-btn ghost'; bNew.textContent = 'لعبة جديدة';
  bNew.onclick = function(){ hideSay(); fresh(); render(); };
  ctl.appendChild(bAuto); ctl.appendChild(bHint); ctl.appendChild(bUndo); ctl.appendChild(bNew);
  var msg = document.createElement('div'); msg.className = 'sl-msg';
  var tst = document.createElement('div'); tst.className = 'sl-toast';
  root.appendChild(table); root.appendChild(top); root.appendChild(mid); root.appendChild(ctl);
  root.appendChild(score); root.appendChild(msg); root.appendChild(tst);
  host.appendChild(root);
  render();
}
window.CafeGames.register({
  id:'solitaire', name:'سوليتير',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="3" y="6" width="10" height="14" rx="2" stroke="#F3C56A" stroke-width="1.5"/><rect x="10" y="4" width="10" height="14" rx="2" stroke="#F3C56A" stroke-width="1.5"/><path d="M15 8.5l1.2 2 1.2-2-1.2-1.6z" fill="#F3C56A"/></svg>',
  tagline:'52 كارت · 7 أعمدة · 4 بيوت',
  mount: mount
});
window.SolitaireGame = { state: S, fresh: fresh };
})(typeof window !== 'undefined' ? window : this);
