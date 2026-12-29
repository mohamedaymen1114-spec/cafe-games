/* ريفيرسي: شبكة 8×8، بتنزل كورة فتقلب كور الخصم اللي بينهم. أكتر لون في الآخر بيكسب.
   لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.rv-root{position:absolute;inset:0;display:flex;flex-direction:column;padding-bottom:58px;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.rv-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.rv-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.rv-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.rv-score{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:70px;text-align:left}
.rv-board{flex:0 0 auto;position:relative;aspect-ratio:1/1;width:min(97vw, calc(100vh - 190px));height:min(97vw, calc(100vh - 190px));max-width:100%;max-height:calc(100vh - 190px);margin:auto;
  background:url(assets/reversi/board.webp) center/100% 100% no-repeat;border:0;border-radius:8px;
  box-shadow:0 16px 30px rgba(0,0,0,.55);min-height:0}
.rv-cell{position:absolute;width:10.4583%;height:10.4583%;display:grid;place-items:center;min-height:0;border-radius:3px}
.rv-cell.legal{box-shadow:inset 0 0 0 2px rgba(95,224,168,.75);border-radius:4px}
.rv-disc{width:82%;height:82%;object-fit:contain;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.45))}
.rv-last{position:absolute;width:22%;height:22%;border-radius:50%;background:#F3C56A;box-shadow:0 0 8px rgba(243,197,106,.9);left:39%;top:39%}
.rv-over{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(6,10,8,.72);z-index:9}
.rv-over.on{display:flex}
.rv-card{background:linear-gradient(180deg,#153A26,#0A1D14);border:2px solid rgba(243,197,106,.65);border-radius:20px;padding:20px 32px;text-align:center;color:#F6EDD6;box-shadow:0 18px 40px rgba(0,0,0,.55);max-width:86%}
.rv-card h3{margin:0 0 6px;font:900 20px 'Tajawal',sans-serif;color:#FFE9A8}
.rv-card p{margin:0 0 14px;font:700 14px 'Tajawal',sans-serif;color:#DCE8DA}
.rv-card .rv-btn{padding:11px 26px}
.rv-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;padding:2px 14px 6px}
.rv-tools{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;position:absolute;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));z-index:9;width:min(96vw,420px)}
.rv-btn{min-width:0;border:0;border-radius:14px;padding:11px 6px;font:900 12.5px 'Tajawal',sans-serif;white-space:nowrap;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}

/* shared: the cafe scene behind every game screen */
.rv-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;
function inject(){ if (document.getElementById('rv-css')) return; var s=document.createElement('style'); s.id='rv-css'; s.textContent=CSS; document.head.appendChild(s); }
var N = 8, DIRS = [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
var S = { g:null, turn:1, done:false, msgEl:null, scoreEl:null, boardEl:null, hist:[], last:null, level:2, overEl:null };
function fresh(){
  S.g = []; for (var r=0;r<N;r++){ S.g.push([]); for (var c=0;c<N;c++) S.g[r].push(0); }
  S.g[3][3] = 1; S.g[4][4] = 1; S.g[3][4] = 2; S.g[4][3] = 2;
  S.turn = 1; S.done = false; S.hist = []; S.last = null;
  if (S.overEl) S.overEl.classList.remove('on');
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
      if (S.last && S.last[0] === r && S.last[1] === c){
        var dot = document.createElement('div'); dot.className = 'rv-last'; d.appendChild(dot);
      }
    }
    S.boardEl.appendChild(d);
  }
  var k = counts();
  if (S.scoreEl) S.scoreEl.textContent = 'أنت ' + k[0] + ' · الخصم ' + k[1];
}
function place(r, c){
  var f = flips(r, c, S.turn);
  if (!f.length) return false;
  snd(f.length > 1 ? 'coin' : 'place');
  S.hist.push({ r:r, c:c, turn:S.turn, flipped:f.map(function(p){ return [p[0],p[1],S.g[p[0]][p[1]]]; }) });
  S.g[r][c] = S.turn;
  f.forEach(function(p){ S.g[p[0]][p[1]] = S.turn; });
  S.last = [r,c];
  return true;
}
/* رجّع آخر حركة انت وحركة الخصم اللي بعدها */
function undo(){
  if (!S.hist.length) return false;
  var back = function(){
    var h = S.hist.pop();
    S.g[h.r][h.c] = 0;
    h.flipped.forEach(function(p){ S.g[p[0]][p[1]] = p[2]; });
    S.last = S.hist.length ? [S.hist[S.hist.length-1].r, S.hist[S.hist.length-1].c] : null;
    S.turn = 1; S.done = false;
    if (S.overEl) S.overEl.classList.remove('on');
    paint(); say('رجعت حركة');
  };
  back();
  if (S.hist.length && S.hist[S.hist.length-1].turn === 2) back();
  return true;
}
function after(){
  var me = anyMove(1), op = anyMove(2);
  if (!me && !op){
    S.done = true; var k = counts(); snd(k[0] === k[1] ? 'coin' : (k[0] > k[1] ? 'win' : 'lose'));
    paint();
    say('خلصت اللعبة'); showOver();
    return;
  }
  if (S.turn === 2 && !op){ S.turn = 1; say('الخصم مش عنده حركة — دورك'); paint(); return; }
  if (S.turn === 1 && !me){ S.turn = 2; say('مفيش حركة ليك — دور خصمك...'); paint(); setTimeout(ai, 700); return; }
  paint();
  if (S.turn === 2){ say('دور خصمك...'); setTimeout(ai, 650); }
}
/* ذكاء الخصم: مكسب فوري في السهل، وبحث بالألفا-بيتا في المتوسط والصعب،
   مع أوزان الخانات (الأركان غالية والجوانب اللي جنبها رخيصة) */
var W8 = [
 [120,-20, 20,  5,  5, 20,-20,120],
 [-20,-40, -5, -5, -5, -5,-40,-20],
 [ 20, -5, 15,  3,  3, 15, -5, 20],
 [  5, -5,  3,  3,  3,  3, -5,  5],
 [  5, -5,  3,  3,  3,  3, -5,  5],
 [ 20, -5, 15,  3,  3, 15, -5, 20],
 [-20,-40, -5, -5, -5, -5,-40,-20],
 [120,-20, 20,  5,  5, 20,-20,120]];
function copyG(g){ var o=[]; for(var r=0;r<N;r++) o.push(g[r].slice()); return o; }
function flipsG(g,r,c,who){
  if (g[r][c]) return [];
  var out=[], other = who===1?2:1;
  DIRS.forEach(function(d){
    var line=[], rr=r+d[0], cc=c+d[1];
    while (rr>=0&&rr<N&&cc>=0&&cc<N&&g[rr][cc]===other){ line.push([rr,cc]); rr+=d[0]; cc+=d[1]; }
    if (line.length && rr>=0&&rr<N&&cc>=0&&cc<N && g[rr][cc]===who) out = out.concat(line);
  });
  return out;
}
function movesG(g,who){
  var out=[];
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){ var f=flipsG(g,r,c,who); if (f.length) out.push([r,c,f]); }
  return out;
}
function applyG(g,r,c,f,who){ g[r][c]=who; f.forEach(function(p){ g[p[0]][p[1]]=who; }); }
function evalG(g,who){
  var other = who===1?2:1, sc=0, mine=0, opp=0;
  for (var r=0;r<N;r++) for (var c=0;c<N;c++){
    var v=g[r][c];
    if (v===who){ sc+=W8[r][c]; mine++; } else if (v===other){ sc-=W8[r][c]; opp++; }
  }
  sc += (movesG(g,who).length - movesG(g,other).length) * 4;
  sc += (mine-opp) * 0.6;
  return sc;
}
var NODES = 0;
function search(g, who, depth, alpha, beta, me){
  NODES++;
  if (NODES > 60000) return evalG(g,me);
  var mv = movesG(g,who);
  if (!mv.length || depth<=0) return evalG(g,me);
  mv.sort(function(a,b){ return W8[b[0]][b[1]] - W8[a[0]][a[1]]; });
  var best = who===me ? -1e9 : 1e9;
  for (var i=0;i<mv.length;i++){
    var m=mv[i], ng=copyG(g);
    applyG(ng,m[0],m[1],m[2],who);
    var v = search(ng, who===1?2:1, depth-1, alpha, beta, me);
    if (who===me){ if(v>best) best=v; if(v>alpha) alpha=v; }
    else { if(v<best) best=v; if(v<beta) beta=v; }
    if (beta<=alpha) break;
  }
  return best;
}
function ai(){
  if (S.done || S.turn !== 2) return;
  var mv = movesG(S.g, 2);
  if (!mv.length){ after(); return; }
  var pick = mv[0];
  if (S.level === 1){
    var bestN = -1;
    mv.forEach(function(m){ if (m[2].length > bestN){ bestN = m[2].length; pick = m; } });
  } else {
    var depth = S.level === 3 ? 4 : 2, bestV = -1e9;
    NODES = 0;
    mv.sort(function(a,b){ return W8[b[0]][b[1]] - W8[a[0]][a[1]]; });
    for (var i=0;i<mv.length;i++){
      var ng = copyG(S.g); applyG(ng, mv[i][0], mv[i][1], mv[i][2], 2);
      var v = search(ng, 1, depth-1, -1e9, 1e9, 2);
      if (v > bestV){ bestV = v; pick = mv[i]; }
    }
  }
  place(pick[0], pick[1]);
  S.turn = 1;
  if (!S.done) say('دورك');
  after();
}
function showOver(){
  if (!S.overEl) return;
  var k = counts(), t, l;
  if (k[0] > k[1]){ t='كسبت'; l='النتيجة '+k[0]+' - '+k[1]; }
  else if (k[0] < k[1]){ t='الخصم كسب'; l='النتيجة '+k[0]+' - '+k[1]; }
  else { t='تعادل'; l='النتيجة '+k[0]+' - '+k[1]; }
  var h = S.overEl.querySelector('h3'), pp = S.overEl.querySelector('p');
  if (h) h.textContent = t; if (pp) pp.textContent = l;
  S.overEl.classList.add('on');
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
  var acts = document.createElement('div'); acts.className = 'rv-tools';
  var again = document.createElement('button'); again.className = 'rv-btn'; again.textContent = 'جديدة';
  again.onclick = function(){ fresh(); paint(); say('الخانات الخضرا هي حركاتك'); };
  var und = document.createElement('button'); und.className = 'rv-btn'; und.textContent = 'رجّع حركة';
  
  und.onclick = function(){ if (!undo()) say('مفيش حركة ترجعها'); };
  var lvl = document.createElement('button'); lvl.className = 'rv-btn'; lvl.textContent = 'صعوبة: متوسط';
  
  lvl.onclick = function(){
    S.level = S.level === 1 ? 2 : (S.level === 2 ? 3 : 1);
    lvl.textContent = 'صعوبة: ' + (S.level === 1 ? 'سهل' : (S.level === 2 ? 'متوسط' : 'صعب'));
    say('مستوى الخصم: ' + (S.level === 1 ? 'سهل' : (S.level === 2 ? 'متوسط' : 'صعب')));
  };
  acts.appendChild(again); acts.appendChild(und); acts.appendChild(lvl);
  /* الترتيب تحت اللوحة على طول، مش ملزوق في آخر الشاشة: محمد عايز الفراغ
     يتوزع بالتساوي فوق وتحت اللوحة، مش يبان فراغ ميت في نص الشاشة */
  [msg, acts].forEach(function(elm){
    elm.style.setProperty('position','relative','important');
    elm.style.setProperty('bottom','auto','important');
    elm.style.setProperty('left','auto','important');
    elm.style.setProperty('right','auto','important');
    elm.style.setProperty('transform','none','important');
    elm.style.setProperty('margin','0 auto','important');
  });
  acts.style.setProperty('display','grid','important');
  acts.style.setProperty('grid-template-columns','repeat(3,1fr)','important');
  acts.style.setProperty('gap','8px','important');
  acts.style.setProperty('width','min(97vw,420px)','important');
  var over = document.createElement('div'); over.className = 'rv-over';
  over.innerHTML = '<div class="rv-card"><h3></h3><p></p><button class="rv-btn" type="button">من جديد</button></div>';
  over.querySelector('button').onclick = function(){ fresh(); paint(); say('الخانات الخضرا هي حركاتك'); };
  S.overEl = over;
  root.appendChild(top); root.appendChild(board); root.appendChild(msg); root.appendChild(acts); root.appendChild(over);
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
