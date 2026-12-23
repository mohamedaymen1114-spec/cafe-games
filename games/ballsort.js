/* فرز الكرة: tubes of coloured balls, move the top ball onto a matching colour or an
   empty tube until every tube is one colour. no coins move here: the round is skill,
   not stake, and a paid entry is a decision for the owner. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.bs-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#12261C,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bs-top{display:flex;align-items:center;gap:8px;padding:10px 12px 6px}
.bs-back{border:0;border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif;border:1px solid rgba(243,197,106,.3)}
.bs-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.bs-moves{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:64px;text-align:left}
.bs-board{flex:1 1 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:12px 10px;padding:10px 14px 4px;align-content:stretch}
.bs-tube{position:relative;height:100%;min-height:0;border-radius:16px 16px 20px 20px;display:flex;flex-direction:column-reverse;align-items:center;gap:4px;padding:8px 6px;
  background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(6,10,8,.55));border:1.5px solid rgba(243,197,106,.28);cursor:pointer;
  box-shadow:inset 0 -10px 18px rgba(0,0,0,.45)}
.bs-tube.on{border-color:#FFE9A8;box-shadow:0 0 0 2px rgba(255,233,168,.35),inset 0 -10px 18px rgba(0,0,0,.45)}
.bs-tube.done{border-color:#5FE0A8}
.bs-ball{width:26px;height:26px;border-radius:50%;box-shadow:inset -3px -4px 8px rgba(0,0,0,.35),inset 3px 4px 7px rgba(255,255,255,.5)}
.bs-ball.lift{transform:translateY(-8px)}
.bs-msg{text-align:center;font:800 12.5px 'Tajawal',sans-serif;color:#C9BFA8;padding:0 16px 6px;min-height:18px}
.bs-actions{display:flex;gap:8px;padding:0 14px calc(12px + env(safe-area-inset-bottom))}
.bs-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.bs-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
.bs-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(4,8,6,.86);z-index:5}
.bs-card{width:min(86%,320px);border-radius:20px;padding:18px;text-align:center;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#0A100C 72%);
  border:1.5px solid rgba(243,197,106,.4)}
.bs-card h3{margin:0 0 8px;font:900 20px 'Tajawal',sans-serif;color:#FFE9A8}
.bs-card p{margin:0 0 14px;font:800 13px 'Tajawal',sans-serif;color:#CFC3A8}

/* shared: the cafe scene behind every game screen */
.bs-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;
function inject(){ if (document.getElementById('bs-css')) return; var s=document.createElement('style'); s.id='bs-css'; s.textContent=CSS; document.head.appendChild(s); }
var COLORS = ['#E05A4F','#5FA8E0','#6FCF97','#E0B44F'];
var S = { el:null, ctx:null, tubes:[], picked:null, moves:0, over:false };

function deal(){
  var balls = [];
  COLORS.forEach(function(c,ci){ for (var i=0;i<4;i++) balls.push(ci); });
  for (var i=balls.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=balls[i]; balls[i]=balls[j]; balls[j]=t; }
  S.tubes = [[],[],[],[],[],[]];
  for (var k=0;k<4;k++) S.tubes[k] = balls.slice(k*4, k*4+4);
  S.tubes[4] = []; S.tubes[5] = [];
  S.picked = null; S.moves = 0; S.over = false;
}
function isDone(t){ return t.length === 4 && t.every(function(v){ return v === t[0]; }); }
function solved(){ return S.tubes.every(function(t){ return t.length === 0 || isDone(t); }); }

function paint(){
  var board = S.board; if (!board) return;
  board.innerHTML = '';
  S.tubes.forEach(function(t, ti){
    var tube = document.createElement('div');
    tube.className = 'bs-tube' + (S.picked === ti ? ' on' : '') + (isDone(t) ? ' done' : '');
    tube.dataset.idx = ti;
    for (var i = t.length - 1; i >= 0; i--){
      var b = document.createElement('div');
      b.className = 'bs-ball' + (S.picked === ti && i === t.length - 1 ? ' lift' : '');
      b.style.background = 'radial-gradient(circle at 35% 30%,#fff6,' + COLORS[t[i]] + ' 62%,#0003)';
      b.style.backgroundColor = COLORS[t[i]];
      tube.appendChild(b);
    }
    tube.addEventListener('click', function(){ tap(ti); });
    board.appendChild(tube);
  });
  if (S.movesEl) S.movesEl.textContent = 'حركات ' + S.moves;
}
function say(txt){ if (S.msgEl) S.msgEl.textContent = txt || ''; }

function tap(i){
  if (S.over) return;
  var tubes = S.tubes;
  if (S.picked === null){
    if (!tubes[i].length){ snd('invalid'); say('التنبورة دي فاضية — اختار تنبورة فيها كورة'); return; }
    if (isDone(tubes[i])){ say('التنبورة دي خلصت'); return; }
    S.picked = i; snd('pick'); say('اختار فين تحط الكورة'); paint(); return;
  }
  if (S.picked === i){ S.picked = null; say(''); paint(); return; }
  var from = tubes[S.picked], to = tubes[i];
  var ball = from[from.length - 1];
  if (to.length >= 4){ say('التنبورة مليانة'); return; }
  if (to.length && to[to.length - 1] !== ball){ snd('invalid'); say('لازم نفس اللون أو تنبورة فاضية'); return; }
  snd('place');
  to.push(from.pop());
  S.moves++;
  S.picked = null;
  say('');
  paint();
  if (solved()){
    S.over = true; snd('win');
    var over = document.createElement('div'); over.className = 'bs-over';
    var card = document.createElement('div'); card.className = 'bs-card';
    var h = document.createElement('h3'); h.textContent = 'خلصت الترتيب';
    var p = document.createElement('p'); p.textContent = 'خلصتها في ' + S.moves + ' حركة';
    var b = document.createElement('button'); b.className = 'bs-btn'; b.textContent = 'العب تاني';
    b.addEventListener('click', function(){ deal(); over.remove(); paint(); });
    card.appendChild(h); card.appendChild(p); card.appendChild(b); over.appendChild(card);
    S.el.appendChild(over);
  }
}

function mount(host, ctx){
  inject();
  S.ctx = ctx;
  var root = document.createElement('div'); root.className = 'bs-root'; S.el = root;
  var top = document.createElement('div'); top.className = 'bs-top';
  var back = document.createElement('button'); back.className = 'bs-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className = 'bs-name'; nm.textContent = 'فرز الكرة';
  var mv = document.createElement('div'); mv.className = 'bs-moves'; S.movesEl = mv;
  top.appendChild(back); top.appendChild(nm); top.appendChild(mv);
  var board = document.createElement('div'); board.className = 'bs-board'; S.board = board;
  var msg = document.createElement('div'); msg.className = 'bs-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'bs-actions';
  var again = document.createElement('button'); again.className = 'bs-btn ghost'; again.textContent = 'لعبة جديدة';
  again.addEventListener('click', function(){ deal(); paint(); say(''); });
  var hint = document.createElement('button'); hint.className = 'bs-btn'; hint.textContent = 'خلط تاني';
  hint.addEventListener('click', function(){ deal(); paint(); say(''); });
  acts.appendChild(again); acts.appendChild(hint);
  root.appendChild(top); root.appendChild(board); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  deal(); paint();
  say('دوس على تنبورة تنقل كورتها اللي فوق');
}

window.CafeGames.register({
  id: 'ballsort',
  name: 'فرز الكرة',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="6" y="3" width="5" height="18" rx="2.5"/><rect x="13" y="3" width="5" height="18" rx="2.5"/><circle cx="8.5" cy="17" r="1.6" fill="#F3C56A"/><circle cx="15.5" cy="13" r="1.6" fill="#F3C56A"/></svg>',
  tagline: 'رتّب كل لون في تنبورته',
  mount: mount
});
window.BallSortGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
