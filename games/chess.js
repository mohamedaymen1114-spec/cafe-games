/* شطرنج: لوحة 8×8، حركات كل القطع كاملة (مع كش وترقّي البيادق)، والخصم بيلعب لوحده.
   لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.ch-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.ch-top{position:relative;display:flex;align-items:center;gap:8px;padding:14px 96px 12px 14px;
  background:linear-gradient(180deg,#15241C,#0B1410);border-bottom:1px solid rgba(243,197,106,.30);
  box-shadow:0 8px 20px rgba(0,0,0,.5)}
.ch-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.ch-name{position:absolute;left:0;right:0;text-align:center;font:900 17px 'Tajawal',sans-serif;color:#FFE9A8;pointer-events:none;
  text-shadow:0 2px 6px rgba(0,0,0,.75)}
.ch-turn{position:relative;font:900 12.5px 'Tajawal',sans-serif;color:#F3E3BE;text-align:left}
.ch-board{flex:1 1 auto;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);margin:8px 8px;border-radius:8px;overflow:visible;
  padding:6px;box-sizing:border-box;background-color:#2A1A0C;
  background-image:url(assets/chess/board-field.webp);background-size:100% 100%;background-repeat:no-repeat;
  background-origin:content-box;background-clip:content-box;
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.45),0 10px 26px rgba(0,0,0,.55)}
.ch-sq{position:relative;display:grid;place-items:center;font-size:26px;line-height:1;user-select:none}
.ch-sq.lt{background:linear-gradient(180deg,#F3E3BE,#E4D0A2)}
.ch-sq.dk{background:linear-gradient(180deg,#B98F4E,#8E6430)}
.ch-sq.sel{box-shadow:inset 0 0 0 3px #FFE9A8}
.ch-sq.mv::after{content:'';width:26%;height:26%;border-radius:50%;background:rgba(95,224,168,.75);position:absolute}
.ch-sq.cap::after{content:'';position:absolute;inset:6%;border-radius:50%;border:3px solid rgba(224,90,79,.85)}
.ch-pc{position:absolute;inset:0;z-index:2;display:grid;place-items:center;margin:auto}
.ch-pc img{width:94%;height:94%;object-fit:contain;object-position:center;display:block}
/* the black pieces carry their own pale rim; the white ones get a thin dark rim so they
   keep an edge on the light squares */
.ch-pc.b img{filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
.ch-pc.w img{filter:saturate(.45) brightness(1.32) contrast(1.12) drop-shadow(0 2px 3px rgba(0,0,0,.55))}
.ch-caps{flex:0 0 auto;display:flex;align-items:center;gap:2px;padding:5px 12px;min-height:34px;margin:0 8px;
  background:#0E1913;border:1px solid rgba(243,197,106,.22);border-radius:12px;font:800 11.5px 'Tajawal',sans-serif;color:#C9BFA8;overflow:hidden}
.ch-caps b{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;margin-left:4px}
.ch-caps img{width:19px;height:19px;object-fit:contain;display:block;opacity:.9}
.ch-moves{position:relative;flex:1 1 auto;min-height:0;margin:0 8px;padding:26px 12px 8px;background:#0E1913;
  border:1px solid rgba(243,197,106,.22);border-radius:12px;display:grid;grid-template-columns:1fr 1fr;
  gap:3px 14px;align-content:start;overflow:hidden;
  font:800 11.5px 'Tajawal',sans-serif;color:#D9CFB6;direction:ltr;text-align:left}
.ch-moves::before{content:'سجل الحركات';position:absolute;top:6px;right:12px;font:900 11px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.ch-moves i{font-style:normal;opacity:.5;margin-right:4px}
.ch-moves .ch-empty{grid-column:1 / -1;justify-self:center;align-self:center;opacity:.5;padding-top:40px}
.ch-moves i{font-style:normal;opacity:.55;margin-right:4px}
.ch-msg:empty{display:none}
.ch-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE9A8;min-height:30px;margin:0 8px;
  padding:6px 12px;background:#0E1913;border:1px solid rgba(243,197,106,.22);border-radius:12px}
.ch-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.ch-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
/* held sideways the board is a square that fits the height it is given, centred, so no
   rank is ever cut off the bottom */
@media (orientation:landscape){
  .ch-root{overflow:hidden}
  /* the board takes every pixel of height the bars leave it, and nothing overlaps it */
  .ch-board{flex:1 1 auto;min-height:0;height:100%;width:auto;aspect-ratio:1/1;max-width:100%;
    max-height:100%;align-self:center;margin:2px auto}
  .ch-top{padding:4px 10px 0}
  .ch-name{font-size:14px}
  .ch-back{padding:5px 12px;font-size:12px}
  .ch-msg{min-height:0;padding:0 12px 2px;font-size:11px}
  .ch-actions{flex:0 0 auto;padding:0 10px calc(6px + env(safe-area-inset-bottom))}
  .ch-btn{padding:8px;font-size:13px}
}

/* shared: the cafe scene behind every game screen */
.ch-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;
function inject(){ if (document.getElementById('ch-css')) return; var s=document.createElement('style'); s.id='ch-css'; s.textContent=CSS; document.head.appendChild(s); }
/* board: 64 array, index 0 = a8 ... 63 = h1. pieces: 'P','N','B','R','Q','K' + colour 'w'/'b' */
var S = { b:null, turn:'w', sel:null, moves:[], done:false, msgEl:null, turnEl:null, boardEl:null, last:null, hist:[], capTop:null, capBot:null, movesEl:null };
var GLYPH = { K:'♚', Q:'♛', R:'♜', B:'♝', N:'♞', P:'♟' };
function fresh(){
  var back = 'rnbqkbnr'.split(''), pawns = 'pppppppp'.split('');
  S.b = [];
  for (var i=0;i<8;i++) S.b.push({ t:back[i].toUpperCase(), c:'b' });
  for (var j=0;j<8;j++) S.b.push({ t:'P', c:'b' });
  for (var k=0;k<32;k++) S.b.push(null);
  for (var l=0;l<8;l++) S.b.push({ t:'P', c:'w' });
  for (var m=0;m<8;m++) S.b.push({ t:back[m].toUpperCase(), c:'w' });
  S.turn = 'w'; S.sel = null; S.moves = []; S.done = false; S.last = null; S.hist = [];
}
function idx(r,c){ return r*8 + c; }
function rc(i){ return [Math.floor(i/8), i%8]; }
function inside(r,c){ return r>=0 && r<8 && c>=0 && c<8; }
function clone(b){ return b.map(function(p){ return p ? { t:p.t, c:p.c } : null; }); }
function pseudo(b, from, turn){
  var out = [], p = b[from]; if (!p) return out;
  var r0 = rc(from)[0], c0 = rc(from)[1];
  function push(r,c){
    if (!inside(r,c)) return false;
    var t = b[idx(r,c)];
    if (t && t.c === turn) return false;
    out.push(idx(r,c));
    return !t;
  }
  if (p.t === 'P'){
    var d = p.c === 'w' ? -1 : 1, start = p.c === 'w' ? 6 : 1, prom = p.c === 'w' ? 0 : 7;
    if (inside(r0+d,c0) && !b[idx(r0+d,c0)]) out.push(idx(r0+d,c0));
    if (r0 === start && !b[idx(r0+d,c0)] && !b[idx(r0+2*d,c0)]) out.push(idx(r0+2*d,c0));
    [[d,-1],[d,1]].forEach(function(dd){
      var r = r0+dd[0], c = c0+dd[1];
      if (inside(r,c) && b[idx(r,c)] && b[idx(r,c)].c !== turn) out.push(idx(r,c));
    });
  } else if (p.t === 'N'){
    [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(function(d){ push(r0+d[0], c0+d[1]); });
  } else if (p.t === 'K'){
    [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(function(d){ push(r0+d[0], c0+d[1]); });
  } else {
    var dirs = p.t === 'R' ? [[-1,0],[1,0],[0,-1],[0,1]]
      : p.t === 'B' ? [[-1,-1],[-1,1],[1,-1],[1,1]]
      : [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
    dirs.forEach(function(d){
      var r = r0 + d[0], c = c0 + d[1];
      while (inside(r,c)){
        var t = b[idx(r,c)];
        if (!t) out.push(idx(r,c));
        else { if (t.c !== turn) out.push(idx(r,c)); break; }
        r += d[0]; c += d[1];
      }
    });
  }
  return out;
}
function findKing(b, c){ for (var i=0;i<64;i++) if (b[i] && b[i].t === 'K' && b[i].c === c) return i; return -1; }
function attacked(b, sq, by){
  for (var i=0;i<64;i++){
    var p = b[i]; if (!p || p.c !== by) continue;
    if (pseudo(b, i, by).indexOf(sq) >= 0) return true;
  }
  return false;
}
function legal(b, from, turn){
  var p = b[from]; if (!p || p.c !== turn) return [];
  return pseudo(b, from, turn).filter(function(to){
    var nb = clone(b); nb[to] = nb[from]; nb[from] = null;
    if (nb[to].t === 'P' && (to < 8 || to >= 56)) nb[to] = { t:'Q', c: turn };
    var k = findKing(nb, turn);
    return k < 0 ? true : !attacked(nb, k, turn === 'w' ? 'b' : 'w');
  });
}
function allLegal(b, turn){
  var out = [];
  for (var i=0;i<64;i++){ if (b[i] && b[i].c === turn){ legal(b,i,turn).forEach(function(t){ out.push([i,t]); }); } }
  return out;
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function paint(){
  if (!S.boardEl) return;
  S.boardEl.innerHTML = '';
  for (var i=0;i<64;i++){
    var r = rc(i)[0], c = rc(i)[1];
    var d = document.createElement('div');
    d.className = 'ch-sq ' + ((r + c) % 2 ? 'dk' : 'lt');
    d.setAttribute('data-i', i);
    if (S.sel === i) d.className += ' sel';
    if (S.moves.indexOf(i) >= 0) d.className += (S.b[i] ? ' cap' : ' mv');
    var p = S.b[i];
    if (p){
      var sp = document.createElement('span');
      sp.className = 'ch-pc ' + p.c;
      var im = document.createElement('img');
      im.src = 'assets/pieces/' + p.c + p.t + '.webp';
      im.alt = '';
      im.draggable = false;
      sp.appendChild(im);
      d.appendChild(sp);
    }
    S.boardEl.appendChild(d);
  }
  if (S.turnEl) S.turnEl.textContent = S.turn === 'w' ? 'دورك' : 'الخصم';
  paintCaps(); paintMoves();
}
/* القطع اللي اتقبضت: نقارن اللي على اللوحة بالعدد الأصلي */
function paintCaps(){
  if (!S.capTop || !S.capBot) return;
  var base = { P:8, N:2, B:2, R:2, Q:1 };
  var have = { w:{P:0,N:0,B:0,R:0,Q:0}, b:{P:0,N:0,B:0,R:0,Q:0} };
  for (var i=0;i<64;i++){ var p=S.b[i]; if (p && have[p.c] && have[p.c][p.t] !== undefined) have[p.c][p.t]++; }
  function draw(el, colour, label){
    el.innerHTML = '';
    var lb = document.createElement('b'); lb.textContent = label; el.appendChild(lb);
    var n = 0;
    ['Q','R','B','N','P'].forEach(function(k){
      var miss = base[k] - have[colour][k];
      for (var j=0;j<miss;j++){
        var im = document.createElement('img');
        im.src = 'assets/pieces/' + colour + k + '.webp'; im.alt = '';
        el.appendChild(im); n++;
      }
    });
    if (!n){ var sp = document.createElement('span'); sp.textContent = '—'; sp.style.opacity = '.5'; el.appendChild(sp); }
  }
  draw(S.capTop, 'w', 'الخصم قبض');
  draw(S.capBot, 'b', 'أنت قبضت');
}
/* سجل الحركات: يملأ المساحة الفاضية تحت اللوحة */
function paintMoves(){
  if (!S.movesEl) return;
  var h = S.hist;
  S.movesEl.innerHTML = '';
  if (!h.length){
    var e = document.createElement('span'); e.className = 'ch-empty'; e.textContent = 'دوس على قطعة بيضا — الحركات هتتسجل هنا';
    S.movesEl.appendChild(e); return;
  }
  for (var i=0;i<h.length;i++){
    var sp = document.createElement('span'); var num = document.createElement('i'); num.textContent = (i+1) + '.';
    sp.appendChild(num); sp.appendChild(document.createTextNode(h[i])); S.movesEl.appendChild(sp);
  }
  S.movesEl.scrollTop = S.movesEl.scrollHeight;
}
function sqName(i){
  var r = rc(i)[0], c = rc(i)[1];
  return 'abcdefgh'[c] + (8 - r);
}
function applyMove(from, to){
  snd(S.b[to] ? 'hit' : 'place');
  S.hist.push(sqName(from) + '-' + sqName(to));
  S.b[to] = S.b[from]; S.b[from] = null;
  if (S.b[to].t === 'P' && (to < 8 || to >= 56)) S.b[to] = { t:'Q', c: S.b[to].c };
  S.last = [from, to];
}
function checkState(){
  var opp = S.turn === 'w' ? 'b' : 'w';
  var moves = allLegal(S.b, S.turn);
  var k = findKing(S.b, S.turn);
  var inCheck = k >= 0 && attacked(S.b, k, opp);
  if (!moves.length){
    S.done = true;
    snd(inCheck ? (S.turn === 'w' ? 'lose' : 'win') : 'coin');
    say(inCheck ? (S.turn === 'w' ? 'كش مات — الخصم كسب' : 'كش مات — كسبت!') : 'تعادل — مفيش حركات');
    return true;
  }
  if (inCheck) say(S.turn === 'w' ? 'أنت في كش!' : 'الخصم في كش');
  return false;
}
function aiMove(){
  if (S.done) return;
  say('دور خصمك...');
  var moves = allLegal(S.b, 'b');
  if (!moves.length) return;
  var best = null, bestScore = -1e9;
  var VAL = { P:1, N:3, B:3, R:5, Q:9, K:0 };
  moves.forEach(function(m){
    var nb = clone(S.b);
    var cap = nb[m[1]] ? VAL[nb[m[1]].t] : 0;
    nb[m[1]] = nb[m[0]]; nb[m[0]] = null;
    if (nb[m[1]].t === 'P' && (m[1] >= 56)) nb[m[1]] = { t:'Q', c:'b' };
    var k = findKing(nb, 'w');
    var sc = cap * 10 + Math.random();
    if (k >= 0 && attacked(nb, k, 'b')) sc += 4;
    if (sc > bestScore){ bestScore = sc; best = m; }
  });
  applyMove(best[0], best[1]);
  S.turn = 'w'; paint();
  if (!checkState()) say('دورك');
}
function mount(host, ctx){
  inject(); fresh();
  var root = document.createElement('div'); root.className = 'ch-root';
  var top = document.createElement('div'); top.className = 'ch-top';
  var nm = document.createElement('div'); nm.className = 'ch-name'; nm.textContent = 'شطرنج';
  var tn = document.createElement('div'); tn.className = 'ch-turn'; S.turnEl = tn;
  top.appendChild(tn); top.appendChild(nm);
  var board = document.createElement('div'); board.className = 'ch-board'; S.boardEl = board;
  board.onclick = function(e){
    var sq = e.target.closest('.ch-sq'); if (!sq) return;
    if (S.turn !== 'w' || S.done) return;
    var i = +sq.getAttribute('data-i');
    if (S.sel !== null && S.moves.indexOf(i) >= 0){
      applyMove(S.sel, i);
      S.sel = null; S.moves = [];
      S.turn = 'b'; paint();
      if (checkState()) return;
      setTimeout(function(){ aiMove(); }, 450);
      return;
    }
    if (S.b[i] && S.b[i].c === 'w'){ S.sel = i; S.moves = legal(S.b, i, 'w'); paint(); }
    else { S.sel = null; S.moves = []; paint(); }
  };
  var capT = document.createElement('div'); capT.className = 'ch-caps'; S.capTop = capT;
  var capB = document.createElement('div'); capB.className = 'ch-caps'; S.capBot = capB;
  var mv = document.createElement('div'); mv.className = 'ch-moves'; S.movesEl = mv;
  var msg = document.createElement('div'); msg.className = 'ch-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'ch-actions';
  var again = document.createElement('button'); again.className = 'ch-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ fresh(); paint(); say('دوس على قطعة بيضا'); };
  acts.appendChild(again);
  root.appendChild(top); root.appendChild(capT); root.appendChild(board); root.appendChild(msg); root.appendChild(capB); root.appendChild(mv); root.appendChild(acts);
  host.appendChild(root);
  paint(); say('');
}
window.CafeGames.register({
  id:'chess', name:'شطرنج',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M7 20h10M8 20v-3h8v3M9 17V9l3-3 3 3v8M12 6V3"/><path d="M6 9h12"/></svg>',
  tagline:'8×8 · كش مات',
  mount: mount
});
window.ChessGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
