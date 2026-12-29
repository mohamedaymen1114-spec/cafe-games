/* باكجامون: 24 خانة، 15 كورة لكل لاعب، زهر، ضرب الكورة على البار، وإخراج لما كل كورك تبقى في البيت.
   لعبة مهارة بلا فلوس: مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.bg-root{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bg-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.bg-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.bg-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.bg-score{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:64px;text-align:left}
.bg-board{flex:1 1 auto;display:flex;align-items:center;justify-content:center;padding:2px 8px;min-height:0}
.bg-frame{position:relative;width:100%;height:100%;max-width:100%;max-height:100%;aspect-ratio:16/9;
  background:url(assets/backgammon/board.webp?v=1252) center/100% 100% no-repeat;border-radius:10px;box-shadow:0 10px 26px rgba(0,0,0,.6)}
.bg-point{position:absolute;min-width:0;padding:0;cursor:pointer}
.bg-point.sel{box-shadow:inset 0 0 0 2px #FFE9A8;border-radius:4px}
.bg-point.hint{box-shadow:inset 0 0 0 2px rgba(95,224,168,.75);border-radius:4px}
.bg-chips{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;pointer-events:none}
.bg-point.bot .bg-chips{justify-content:flex-end}
.bg-chip{width:95%;height:auto;display:block;flex:0 0 auto;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
.bg-dice{display:flex;gap:5px;align-items:center;justify-content:center}
.bg-dice img{width:26px;height:26px;display:block}
.bg-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;padding:4px 14px 6px}
.bg-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.bg-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.bg-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
`;
function inject(){ if (document.getElementById('bg-css')) return; var s=document.createElement('style'); s.id='bg-css'; s.textContent=CSS; document.head.appendChild(s); }

/* board model: points 1..24. player 0 (me) moves 24 -> 1, player 1 (opponent) moves 1 -> 24 */
var S = { el:null, ctx:null, points:null, bar:null, off:null, turn:0, dice:[], used:[], sel:null, msgEl:null, busy:false, done:false };

function fresh(){
  S.points = [];
  for (var i = 0; i <= 25; i++) S.points.push({ me:0, op:0 });
  /* standard opening */
  S.points[24].me = 2; S.points[13].me = 5; S.points[8].me = 3; S.points[6].me = 5;
  S.points[1].op = 2; S.points[12].op = 5; S.points[17].op = 3; S.points[19].op = 5;
  S.bar = { me:0, op:0 }; S.off = { me:0, op:0 };
  S.turn = 0; S.dice = []; S.used = []; S.sel = null; S.done = false;
}
function roll(){
  if (S.busy || S.done) return;
  var a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6);
  S.dice = [a, b]; S.used = [false, false]; snd('dice');
  if (a === b){ S.dice = [a, a, a, a]; S.used = [false, false, false, false]; }
  S.sel = null;
  say('الزهر ' + a + ' و' + b + ' — اختار كورة');
  paint();
  if (!hasMove()){ say('مفيش حركة ممكنة — الدور بيتنقل'); setTimeout(nextTurn, 900); }
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function dir(side){ return side === 'me' ? -1 : 1; }
function countAt(p, side){ return p === 'bar' ? S.bar[side] : S.points[p][side]; }
function canLand(p, side){
  if (p < 1 || p > 24) return false;
  var other = side === 'me' ? 'op' : 'me';
  return S.points[p][other] < 2;
}
function allHome(side){
  if (S.bar[side] > 0) return false;
  if (side === 'me'){ for (var p = 7; p <= 24; p++) if (S.points[p].me) return false; return true; }
  for (var q = 1; q <= 18; q++) if (S.points[q].op) return false; return true;
}
function offTarget(side){ return side === 'me' ? 0 : 25; }
function canBearOff(from, die, side){
  if (!allHome(side)) return false;
  if (side === 'me'){
    if (from - die === 0) return true;
    if (from - die < 0){ /* only if no checker further back */
      for (var p = from + 1; p <= 6; p++) if (S.points[p].me) return false;
      return true;
    }
  } else {
    if (from + die === 25) return true;
    if (from + die > 25){
      for (var q = from - 1; q >= 19; q--) if (S.points[q].op) return false;
      return true;
    }
  }
  return false;
}
function legalTargets(from, die){
  var side = S.turn === 0 ? 'me' : 'op';
  var d = dir(side), out = [];
  if (from === 'bar'){
    var start = side === 'me' ? 25 - die : die;
    if (canLand(start, side)) out.push(start);
    return out;
  }
  var t = from + d * die;
  if (t >= 1 && t <= 24 && canLand(t, side)) out.push(t);
  if (from !== 'bar' && canBearOff(from, die, side)) out.push(offTarget(side));
  return out;
}
function hasMove(){
  var side = S.turn === 0 ? 'me' : 'op';
  for (var i = 0; i < S.dice.length; i++){
    if (S.used[i]) continue;
    if (S.bar[side] > 0 && legalTargets('bar', S.dice[i]).length) return true;
    for (var p = 1; p <= 24; p++){
      if (S.points[p][side] > 0 && legalTargets(p, S.dice[i]).length) return true;
    }
  }
  return false;
}
function nextTurn(){
  S.turn = 1 - S.turn; S.dice = []; S.used = []; S.sel = null;
  if (S.turn === 0){ say('دورك — ارمي الزهر'); paint(); }
  else { say('دور خصمك...'); paint(); setTimeout(aiMove, 700); }
}
function move(from, to, dieIdx){
  snd('place');
  var side = S.turn === 0 ? 'me' : 'op';
  var other = side === 'me' ? 'op' : 'me';
  if (to === 0 || to === 25){
    if (from === 'bar') S.bar[side]--; else S.points[from][side]--;
    S.off[side]++; S.used[dieIdx] = true; S.sel = null; paint();
    say('كورة خرجت — ' + S.off[side] + ' من 15');
    if (S.off[side] >= 15){ S.done = true; snd(side === 'me' ? 'win' : 'lose'); say(side === 'me' ? 'خرجت كل كورك — كسبت!' : 'الخصم خرج كل كورته'); }
    else if (S.used.every(function(u){ return u; }) || !hasMove()) setTimeout(nextTurn, 500);
    return;
  }
  if (from === 'bar') S.bar[side]--; else S.points[from][side]--;
  if (S.points[to][other] === 1){
    snd('hit');
    S.points[to][other] = 0; S.bar[other]++;
    say('ضربت كورة الخصم — راحت على البار');
  }
  S.points[to][side]++;
  S.used[dieIdx] = true;
  S.sel = null;
  paint();
  if (S.used.every(function(u){ return u; }) || !hasMove()){ setTimeout(nextTurn, 500); }
}
function aiMove(){
  if (S.turn === 0 || S.done) return;
  var side = 'op';
  var di = S.used.findIndex(function(u){ return !u; });
  if (di < 0) return;
  /* pick the first legal move; prefer hitting */
  var best = null;
  if (S.bar[side] > 0){
    var t = legalTargets('bar', S.dice[di]);
    if (t.length) best = ['bar', t[0], di];
  }
  if (!best){
    for (var p = 1; p <= 24 && !best; p++){
      if (!S.points[p][side]) continue;
      var tg = legalTargets(p, S.dice[di]);
      for (var k = 0; k < tg.length; k++){
        if (S.points[tg[k]].me === 1){ best = [p, tg[k], di]; break; }
      }
      if (!best && tg.length) best = [p, tg[0], di];
    }
  }
  if (!best){ S.used[di] = true; if (S.used.every(function(u){ return u; })) nextTurn(); else setTimeout(aiMove, 500); return; }
  move(best[0], best[1], best[2]);
  setTimeout(function(){ if (S.turn === 1 && !S.done) aiMove(); }, 650);
}

/* the twenty-four points, read straight off the coordinate map that came with the board:
   column centres in percent of the image, top row at 11.89% and bottom row at 89.67%.
   the bottom row runs right to left so the track stays continuous (12 meets 13 under the
   right end of the bar, and 18 meets 19 across it) */
var PX_TOP = [19.52, 24.48, 29.45, 34.42, 39.39, 44.36, 55.64, 60.61, 65.58, 70.55, 75.52, 80.48];
var POINT_W = 4.97, PY_TOP = 11.89, PY_BOT = 89.67, PY_LEN = 30.0;
var POINTS = (function(){
  var a = [], i;
  for (i = 0; i < 6; i++) a[1 + i] = { x: PX_TOP[i], top: PY_TOP, bot: false };          /* 1-6  */
  for (i = 0; i < 6; i++) a[7 + i] = { x: PX_TOP[6 + i], top: PY_TOP, bot: false };      /* 7-12 */
  for (i = 0; i < 6; i++) a[13 + i] = { x: PX_TOP[11 - i], top: PY_BOT, bot: true };     /* 13-18 right to left */
  for (i = 0; i < 6; i++) a[19 + i] = { x: PX_TOP[5 - i], top: PY_BOT, bot: true };      /* 19-24 right to left */
  return a;
})();
function pointBox(p){
  var q = POINTS[p];
  return {
    left: q.x - POINT_W / 2,
    top: q.bot ? q.top - PY_LEN : q.top,
    width: POINT_W,
    height: PY_LEN,
    bot: q.bot
  };
}
function paint(){
  if (!S.board) return;
  if (!S.frame){
    S.frame = document.createElement('div'); S.frame.className = 'bg-frame';
    S.board.appendChild(S.frame);
  }
  S.frame.innerHTML = '';
  for (var p = 1; p <= 24; p++){
    var box = pointBox(p);
    var pt = document.createElement('div');
    pt.className = 'bg-point' + (box.bot ? ' bot' : '');
    pt.setAttribute('data-p', p);
    pt.style.left = box.left + '%'; pt.style.top = box.top + '%';
    pt.style.width = box.width + '%'; pt.style.height = box.height + '%';
    var chips = document.createElement('div'); chips.className = 'bg-chips';
    var nMe = S.points[p].me, nOp = S.points[p].op, i, im;
    for (i = 0; i < Math.min(nMe + nOp, 6); i++){
      im = document.createElement('img');
      im.className = 'bg-chip';
      im.src = 'assets/backgammon/' + (i < nMe ? 'light' : 'dark') + '.webp';
      im.alt = '';
      chips.appendChild(im);
    }
    pt.appendChild(chips);
    if (S.sel === p) pt.classList.add('sel');
    if (S.sel !== null && S.sel !== undefined && S.turn === 0){
      for (var di2 = 0; di2 < S.dice.length; di2++){
        if (S.used[di2]) continue;
        if (legalTargets(S.sel, S.dice[di2]).indexOf(p) >= 0){ pt.classList.add('hint'); break; }
      }
    }
    S.frame.appendChild(pt);
  }
  if (S.barEl){
    S.barEl.innerHTML = '';
    if (S.dice.length){
      S.dice.forEach(function(v){
        var d = document.createElement('img');
        d.src = 'assets/backgammon/die' + v + '.webp'; d.alt = '';
        S.barEl.appendChild(d);
      });
    } else { S.barEl.textContent = '—'; }
  }
  if (S.offEl){ S.offEl.textContent = S.off.me + ' · ' + S.off.op; }
}

function mount(host, ctx){
  inject();
  S.ctx = ctx;
  fresh();
  var root = document.createElement('div'); root.className = 'bg-root';
  var top = document.createElement('div'); top.className = 'bg-top';
  var back = document.createElement('button'); back.className = 'bg-back'; back.textContent = 'خروج';
  back.onclick = function(){ if (ctx && ctx.onExit) ctx.onExit(); };
  var nm = document.createElement('div'); nm.className = 'bg-name'; nm.textContent = 'باكجامون';
  var sc = document.createElement('div'); sc.className = 'bg-dice'; S.barEl = sc; sc.textContent = '—';
  top.appendChild(back); top.appendChild(nm); top.appendChild(sc);

  var board = document.createElement('div'); board.className = 'bg-board'; S.board = board;
  board.onclick = function(e){
    var pt = e.target.closest('.bg-point'); if (!pt) return;
    var p = +pt.getAttribute('data-p');
    var side = S.turn === 0 ? 'me' : 'op';
    if (S.turn !== 0) return;
    if (S.sel === null){
      if (S.points[p].me > 0 && S.dice.length){ S.sel = p; paint(); say('اختار الزهر للحركة'); }
      else if (S.points[p].me === 0) say('مفيش كورة ليك هنا');
      else say('ارمي الزهر الأول');
      return;
    }
    if (S.sel === p){ S.sel = null; paint(); return; }
    /* try every unused die */
    for (var i = 0; i < S.dice.length; i++){
      if (S.used[i]) continue;
      var tg = legalTargets(S.sel, S.dice[i]);
      if (tg.indexOf(p) >= 0){ move(S.sel, p, i); return; }
    }
    say('الحركة دي مش مسموحة');
  };

  var msg = document.createElement('div'); msg.className = 'bg-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'bg-actions';
  var rollB = document.createElement('button'); rollB.className = 'bg-btn'; rollB.textContent = 'ارمي الزهر';
  rollB.onclick = function(){ if (S.turn === 0) roll(); };
  var again = document.createElement('button'); again.className = 'bg-btn ghost'; again.textContent = 'من الأول';
  again.onclick = function(){ fresh(); paint(); say('ارمي الزهر'); };
  acts.appendChild(again); acts.appendChild(rollB);

  root.appendChild(top); root.appendChild(board); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  paint(); say('ارمي الزهر وابدأ');
}

window.CafeGames.register({
  id: 'backgammon',
  name: 'باكجامون',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M4 3l3 8-3 8M9 3l3 8-3 8M14 3l3 8-3 8M19 3l3 8-3 8"/></svg>',
  tagline: '24 خانة · زهر وضرب',
  mount: mount
});
window.BackgammonGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
