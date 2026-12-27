/* ريفيرسي: شبكة 8×8، بتنزل كورة فتقلب كور الخصم اللي بينهم. أكتر لون في الآخر بيكسب.
   لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.rv-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.rv-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.rv-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.rv-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.rv-score{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:70px;text-align:left}
.rv-board{flex:1 1 auto;position:relative;aspect-ratio:1/1;max-height:100%;margin:auto;width:auto;height:100%;
  background:url(assets/reversi/board.webp) center/100% 100% no-repeat;border:0;border-radius:8px;
  box-shadow:0 16px 30px rgba(0,0,0,.55);min-height:0}
.rv-cell{position:absolute;width:10.4583%;height:10.4583%;display:grid;place-items:center;min-height:0;border-radius:3px}
.rv-cell.legal{box-shadow:inset 0 0 0 2px rgba(95,224,168,.75);border-radius:4px}
.rv-disc{width:82%;height:82%;object-fit:contain;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
.rv-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;padding:2px 14px 6px}
.rv-actions{display:flex;gap:8px;padding:0 12px calc(12px + env(safe-area-inset-bottom))}
.rv-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}

/* shared: the cafe scene behind every game screen */
.rv-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;
function inject(){ if (document.getElementById('rv-css')) return; var s=document.createElement('style'); s.id='rv-css'; s.textContent=CSS; document.head.appendChild(s); }
var N = 8, DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
var S = { g:null, turn:1, done:false, msgEl:null, scoreEl:null, boardEl:null };
function fresh(){
  S.g = []; for (var r=0;r<N;r++){ S.g.push([]); for (var c=0;c<N;c++) S.g[r].push(0); }
  S.g[3][3] = 1; S.g[4][4] = 1; S.g[3][4] = 2; S.g[4][3] = 2;
  S.turn = 1; S.done = false;
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }
function flips(r, c, who){
  if (S.g[r][c]) return [];
  var out = [], other = who === 1 ? 2 : 1;
  DIRS.forEach(function(d){
    var line = [], rr = r + d[0], cc = c + d[1];
    while (rr>=0 && rr<N && cc>=0 && cc<N && S.g[rr][cc] === other){ line.push([rr,cc]); rr += d[0]; cc += d[1]; }
    if (line.length && rr>=0 && rr<N && cc>=0 && cc<N && S.g[rr][cc] === who) out = out.concat(line);
  });
  return out;
}
function anyMove(who){
  for (var r=0;r<N;r++) for (var c=0;c<N;c++) if (flips(r,c,who).length) return true;
  return false;
}
function counts(){
  var me = 0, op = 0;
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){ if (S.g[r][c] === 1) me++; else if (S.g[r][c] === 2) op++; }
  return [me, op];
}
function paint(){
  if (!S.boardEl) return;
  S.boardEl.innerHTML = '';
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var d = document.createElement('div');
    d.className = 'rv-cell';
    if (S.turn === 1 && !S.done && flips(r,c,1).length) d.className += ' legal';
    d.setAttribute('data-r', r); d.setAttribute('data-c', c);
    d.style.left = (8.1667 + c * 10.4583) + '%';
    d.style.top  = (8.1667 + r * 10.4583) + '%';
    if (S.g[r][c]){
      var disc = document.createElement('img');
      disc.className = 'rv-disc'; disc.alt = '';
      disc.src = 'assets/reversi/' + (S.g[r][c] === 1 ? 'black' : 'white') + '.webp';
      d.appendChild(disc);
    }
    S.boardEl.appendChild(d);
  }
  var k = counts();
  if (S.scoreEl) S.scoreEl.textContent = k[0] + ' - ' + k[1];
}
function place(r, c){
  var f = flips(r, c, S.turn);
  if (!f.length) return false;
  snd(f.length > 1 ? 'coin' : 'place');
  S.g[r][c] = S.turn;
  f.forEach(function(p){ S.g[p[0]][p[1]] = S.turn; });
  return true;
}
function after(){
  var me = anyMove(1), op = anyMove(2);
  if (!me && !op){
    S.done = true; var k = counts(); snd(k[0] === k[1] ? 'coin' : (k[0] > k[1] ? 'win' : 'lose'));
    paint();
    say(k[0] === k[1] ? 'تعادل ' + k[0] + ' - ' + k[1] : (k[0] > k[1] ? 'كسبت ' : 'الخصم كسب ') + k[0] + ' - ' + k[1]);
    return;
  }
  if (S.turn === 2 && !op){ S.turn = 1; say('الخصم مش عنده حركة — دورك'); paint(); return; }
  if (S.turn === 1 && !me){ S.turn = 2; say('مفيش حركة ليك — دور خصمك...'); paint(); setTimeout(ai, 700); return; }
  paint();
  if (S.turn === 2){ say('دور خصمك...'); setTimeout(ai, 650); }
}
function ai(){
  if (S.done || S.turn !== 2) return;
  var best = null, bestN = -1;
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var f = flips(r,c,2);
    if (f.length > bestN){ bestN = f.length; best = [r,c]; }
  }
  if (!best){ after(); return; }
  place(best[0], best[1]);
  S.turn = 1;
  if (!S.done) say('دورك');
  after();
}
function mount(host, ctx){
  inject(); fresh();
  var root = document.createElement('div'); root.className = 'rv-root';
  var top = document.createElement('div'); top.className = 'rv-top';
  var back = document.createElement('button'); back.className = 'rv-back'; back.textContent = 'خروج';
  back.onclick = function(){ if (ctx && ctx.onExit) ctx.onExit(); };
  var nm = document.createElement('div'); nm.className = 'rv-name'; nm.textContent = 'ريفيرسي';
  var sc = document.createElement('div'); sc.className = 'rv-score'; S.scoreEl = sc;
  top.appendChild(back); top.appendChild(nm); top.appendChild(sc);
  var board = document.createElement('div'); board.className = 'rv-board'; S.boardEl = board;
  board.onclick = function(e){
    var cell = e.target.closest('.rv-cell'); if (!cell) return;
    if (S.turn !== 1 || S.done) return;
    var r = +cell.getAttribute('data-r'), c = +cell.getAttribute('data-c');
    if (!place(r, c, 1)){ say('الخانة دي مش بتقلب حاجة'); return; }
    S.turn = 2; after();
  };
  var msg = document.createElement('div'); msg.className = 'rv-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'rv-actions';
  var again = document.createElement('button'); again.className = 'rv-btn'; again.textContent = 'لعبة جديدة';
  again.onclick = function(){ fresh(); paint(); say('الخانات الخضرا هي حركاتك'); };
  acts.appendChild(again);
  root.appendChild(top); root.appendChild(board); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  paint(); say('الخانات الخضرا هي حركاتك');
}
window.CafeGames.register({
  id:'reversi', name:'ريفيرسي',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="#F3C56A" stroke="none"/></svg>',
  tagline:'8×8 · اقلب كور الخصم',
  mount: mount
});
window.ReversiGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
