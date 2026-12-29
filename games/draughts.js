/* داما: لوحة خشب حقيقية وقطع صور. قطري، أكل بالتخطي، كينج في آخر صف، والفايز اللي
   يخلص قطع الخصم أو يقفل عليه. لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.dr-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.dr-top{position:relative;display:flex;align-items:center;gap:8px;padding:14px 96px 12px 14px;
  background:linear-gradient(180deg,#15241C,#0B1410);border-bottom:1px solid rgba(243,197,106,.30);box-shadow:0 8px 20px rgba(0,0,0,.5)}
.dr-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.dr-name{position:absolute;left:0;right:0;text-align:center;font:900 17px 'Tajawal',sans-serif;color:#FFE9A8;pointer-events:none;text-shadow:0 2px 6px rgba(0,0,0,.75)}
.dr-score{position:relative;font:900 12.5px 'Tajawal',sans-serif;color:#F3E3BE;direction:ltr}
.dr-board{flex:1 1 auto;display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);margin:8px 8px;border-radius:8px;overflow:visible;
  padding:6px;box-sizing:border-box;background-color:#2A1A0C;
  background-image:url(assets/draughts/board-field.webp);background-size:100% 100%;background-repeat:no-repeat;
  background-origin:content-box;background-clip:content-box;
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.45),0 10px 26px rgba(0,0,0,.55)}
.dr-sq{position:relative;display:grid;place-items:center;user-select:none}
.dr-sq.sel{box-shadow:inset 0 0 0 3px #FFE9A8}
.dr-sq.mv::after{content:'';position:absolute;width:26%;height:26%;border-radius:50%;background:rgba(95,224,168,.75)}
.dr-pc{position:absolute;inset:6%;z-index:2}
.dr-pc img{width:92%;height:92%;object-fit:contain;display:block;filter:saturate(.45) brightness(1.25) contrast(1.1) drop-shadow(0 2px 3px rgba(0,0,0,.5))}
.dr-caps{flex:0 0 auto;display:flex;align-items:center;gap:2px;padding:5px 12px;min-height:34px;margin:0 8px;
  background:#0E1913;border:1px solid rgba(243,197,106,.22);border-radius:12px;font:800 11.5px 'Tajawal',sans-serif;color:#C9BFA8;overflow:hidden}
.dr-caps b{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;margin-left:4px}
.dr-caps img{width:19px;height:19px;object-fit:contain;display:block;opacity:.9}
.dr-moves{position:relative;flex:1 1 auto;min-height:0;margin:0 8px;padding:26px 12px 8px;background:#0E1913;
  border:1px solid rgba(243,197,106,.22);border-radius:12px;display:grid;grid-template-columns:1fr 1fr;
  gap:3px 14px;align-content:start;overflow:hidden;
  font:800 11.5px 'Tajawal',sans-serif;color:#D9CFB6;direction:ltr;text-align:left}
.dr-moves::before{content:'سجل الحركات';position:absolute;top:6px;right:12px;font:900 11px 'Tajawal',sans-serif;color:rgba(243,197,106,.9)}
.dr-moves i{font-style:normal;opacity:.5;margin-right:4px}
.dr-moves .dr-empty{grid-column:1 / -1;justify-self:center;align-self:center;opacity:.5;padding-top:40px}
.dr-moves i{font-style:normal;opacity:.55;margin-right:4px}
.dr-msg:empty{display:none}
.dr-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE9A8;min-height:30px;margin:0 8px;
  padding:6px 12px;background:#0E1913;border:1px solid rgba(243,197,106,.22);border-radius:12px}
.dr-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.dr-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.dr-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
@media (orientation:landscape){
  .dr-root{overflow:hidden}
  .dr-board{flex:1 1 auto;min-height:0;height:100%;width:auto;aspect-ratio:1/1;max-width:100%;max-height:100%;align-self:center;margin:2px auto}
  .dr-top{padding:4px 10px 0}
  .dr-name{font-size:14px}
  .dr-back{padding:5px 12px;font-size:12px}
  .dr-msg{min-height:0;padding:0 12px 2px;font-size:11px}
  .dr-actions{flex:0 0 auto;padding:0 10px calc(6px + env(safe-area-inset-bottom))}
  .dr-btn{padding:8px;font-size:13px}
}
`;
function inject(){ if (document.getElementById('dr-css')) return; var s=document.createElement('style'); s.id='dr-css'; s.textContent=CSS; document.head.appendChild(s); }

/* board: 64 cells, index 0 = a8 ... 63 = h1. a piece is {c:'w'|'b', k:bool} */
var S = { hist:[], capTop:null, capBot:null, movesEl:null, b:null, turn:'w', sel:null, moves:[], done:false, msgEl:null, boardEl:null };
var DIRS = [[-1,-1],[-1,1],[1,-1],[1,1]];

function fresh(){
  S.b = new Array(64).fill(null);
  for (var r = 0; r < 8; r++){
    for (var c = 0; c < 8; c++){
      if ((r + c) % 2 === 1) continue;      /* pieces live on the dark squares */
      if (r < 3) S.b[r * 8 + c] = { c:'b', k:false };
      else if (r > 4) S.b[r * 8 + c] = { c:'w', k:false };
    }
  }
  S.turn = 'w'; S.sel = null; S.moves = []; S.done = false; S.hist = [];
}
function at(r, c){ return (r < 0 || r > 7 || c < 0 || c > 7) ? null : S.b[r * 8 + c]; }
function fwd(p){ return p.c === 'w' ? -1 : 1; }
function canJump(from, p){
  var r = Math.floor(from / 8), c = from % 8, out = [];
  DIRS.forEach(function(d){
    var mr = r + d[0], mc = c + d[1], lr = r + d[0] * 2, lc = c + d[1] * 2;
    var mid = at(mr, mc), land = at(lr, lc);
    if (mid && land === null && mid.c !== p.c) out.push(lr * 8 + lc);
  });
  return out;
}
function simpleMoves(from, p){
  var r = Math.floor(from / 8), c = from % 8, out = [];
  var dirs = p.k ? DIRS : [[fwd(p), -1], [fwd(p), 1]];
  dirs.forEach(function(d){
    var nr = r + d[0], nc = c + d[1];
    if (nr < 0 || nr > 7 || nc < 0 || nc > 7) return;
    if (at(nr, nc) === null) out.push(nr * 8 + nc);
  });
  return out;
}
function movesFor(sq){
  var p = S.b[sq]; if (!p) return [];
  var jumps = canJump(sq, p);
  return jumps.length ? jumps : simpleMoves(sq, p);
}
function allMoves(color){
  var out = [];
  for (var i = 0; i < 64; i++){
    var p = S.b[i];
    if (!p || p.c !== color) continue;
    var m = movesFor(i);
    for (var j = 0; j < m.length; j++) out.push([i, m[j]]);
  }
  return out;
}
function applyMove(from, to){
  if (!S.hist) S.hist = [];
  S.hist.push(sqName(from) + '-' + sqName(to));
  var p = S.b[from], r0 = Math.floor(from / 8), c0 = from % 8;
  var r1 = Math.floor(to / 8), c1 = to % 8;
  var jumped = null;
  if (Math.abs(r1 - r0) === 2){
    jumped = ((r0 + r1) / 2) * 8 + ((c0 + c1) / 2);
    S.b[jumped] = null;
  }
  snd(jumped ? 'hit' : 'place');
  S.b[to] = p; S.b[from] = null;
  if (!p.k && ((p.c === 'w' && r1 === 0) || (p.c === 'b' && r1 === 7))) p.k = true;
  return jumped;
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }

function paint(){
  if (!S.boardEl) return;
  S.boardEl.innerHTML = '';
  for (var i = 0; i < 64; i++){
    var r = Math.floor(i / 8), c = i % 8;
    var d = document.createElement('div');
    d.className = 'dr-sq'; d.setAttribute('data-i', i);
    if (S.sel === i) d.classList.add('sel');
    if (S.sel !== null && S.moves.indexOf(i) >= 0) d.classList.add('mv');
    var p = S.b[i];
    if (p){
      var w = document.createElement('div'); w.className = 'dr-pc';
      var im = document.createElement('img');
      im.src = 'assets/draughts/' + (p.c === 'w' ? 'white' : 'black') + (p.k ? '-king' : '') + '.webp';
      im.alt = '';
      w.appendChild(im); d.appendChild(w);
    }
    S.boardEl.appendChild(d);
  }
  var wn = 0, bn = 0;
  S.b.forEach(function(p){ if (p) (p.c === 'w' ? wn++ : bn++); });
  if (S.scoreEl) S.scoreEl.textContent = wn + ' · ' + bn;
  paintCaps(wn, bn); paintMoves();
}

function sqName(i){ return 'abcdefgh'[i % 8] + (8 - Math.floor(i / 8)); }
function paintCaps(wn, bn){
  if (!S.capTop || !S.capBot) return;
  S.capTop.innerHTML = '<b>الخصم قبض</b>';
  S.capBot.innerHTML = '<b>أنت قبضت</b>';
  for (var k = 12 - wn; k > 0; k--){ var a = document.createElement('img'); a.src = 'assets/draughts/white.webp'; a.alt = ''; S.capTop.appendChild(a); }
  for (var m = 12 - bn; m > 0; m--){ var b2 = document.createElement('img'); b2.src = 'assets/draughts/black.webp'; b2.alt = ''; S.capBot.appendChild(b2); }
}
function paintMoves(){
  if (!S.movesEl) return;
  S.movesEl.innerHTML = '';
  if (!S.hist || !S.hist.length){
    var e = document.createElement('span'); e.className = 'dr-empty'; e.textContent = 'حرّك قطعة بيضا — الحركات هتتسجل هنا';
    S.movesEl.appendChild(e); return;
  }
  for (var i=0;i<S.hist.length;i++){
    var sp = document.createElement('span'); var num = document.createElement('i'); num.textContent = (i+1) + '.';
    sp.appendChild(num); sp.appendChild(document.createTextNode(S.hist[i])); S.movesEl.appendChild(sp);
  }
  S.movesEl.scrollTop = S.movesEl.scrollHeight;
}
function aiMove(){
  if (S.done || S.turn !== 'b') return;
  var all = allMoves('b');
  if (!all.length){ finish('w'); return; }
  var pick = all[Math.floor(Math.random() * all.length)];
  applyMove(pick[0], pick[1]);
  S.turn = 'w'; paint();
  if (!allMoves('w').length){ finish('b'); return; }
  say('دورك');
}

function finish(winner){
  snd(winner === 'w' ? 'win' : 'lose');
  S.done = true;
  say(winner === 'w' ? 'كسبت — خلصت قطع الخصم' : 'الخصم كسب');
  paint();
}

function mount(host, ctx){
  inject();
  fresh();
  var root = document.createElement('div'); root.className = 'dr-root';
  var top = document.createElement('div'); top.className = 'dr-top';
  var nm = document.createElement('div'); nm.className = 'dr-name'; nm.textContent = 'داما';
  var sc = document.createElement('div'); sc.className = 'dr-score'; S.scoreEl = sc; sc.textContent = '12 · 12';
  top.appendChild(sc); top.appendChild(nm);

  var board = document.createElement('div'); board.className = 'dr-board'; S.boardEl = board;
  board.onclick = function(e){
    var sq = e.target.closest('.dr-sq'); if (!sq) return;
    var i = +sq.getAttribute('data-i');
    if (S.done || S.turn !== 'w') return;
    if (S.sel !== null && S.moves.indexOf(i) >= 0){
      var jumped = applyMove(S.sel, i);
      S.sel = null; S.moves = [];
      var chain = jumped !== null ? canJump(i, S.b[i]) : [];
      if (chain.length){ S.sel = i; S.moves = chain; paint(); say('كمّل الأكل'); return; }
      S.turn = 'b'; paint();
      if (!allMoves('b').length){ finish('w'); return; }
      say('دور خصمك...');
      setTimeout(aiMove, 520);
      return;
    }
    var p = S.b[i];
    if (p && p.c === 'w'){ S.sel = i; S.moves = movesFor(i); paint(); say(S.moves.length ? 'اختار الخانة' : 'القطعة دي مقفولة'); return; }
    S.sel = null; S.moves = []; paint();
  };

  var capT = document.createElement('div'); capT.className = 'dr-caps'; S.capTop = capT;
  var capB = document.createElement('div'); capB.className = 'dr-caps'; S.capBot = capB;
  var mv = document.createElement('div'); mv.className = 'dr-moves'; S.movesEl = mv;
  var msg = document.createElement('div'); msg.className = 'dr-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'dr-actions';
  var again = document.createElement('button'); again.className = 'dr-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ fresh(); paint(); say('دورك — الأبيض بيبدأ'); };
  var hint = document.createElement('button'); hint.className = 'dr-btn ghost'; hint.textContent = 'دورك';
  hint.onclick = function(){ say('الأبيض تحت، بيتحرك لفوق'); };
  acts.appendChild(again); acts.appendChild(hint);

  root.appendChild(top); root.appendChild(capT); root.appendChild(board); root.appendChild(msg); root.appendChild(capB); root.appendChild(mv); root.appendChild(acts);
  host.appendChild(root);
  paint(); say('');
}

window.CafeGames.register({
  id: 'draughts',
  name: 'داما',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/></svg>',
  tagline: '8×8 · أكل بالتخطي',
  mount: mount
});
window.DraughtsGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
