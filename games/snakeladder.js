/* سلم وتعبان: 100 خانة، سلم يطلعك وتعبان ينزلك، والفوز لما توصل 100 بالظبط.
   اللعبة مهارة وحظ بلا فلوس: مفيش كوينز بتتحرك هنا. */
(function(){
'use strict';
var LADDERS = { 3:22, 8:30, 28:55, 36:70, 50:73, 71:92, 88:99 };
var SNAKES  = { 17:7, 54:34, 62:19, 64:60, 87:24, 93:73, 95:75 };
var CSS = `
.sn-root{position:absolute;inset:0;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 50% 0%,#1B2B21,#060A08 72%);color:#EDE3CE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.sn-top{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}
.sn-back{border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:7px 14px;background:rgba(243,197,106,.12);color:#F3E3BE;font:800 12.5px 'Tajawal',sans-serif}
.sn-name{flex:1 1 auto;text-align:center;font:900 16px 'Tajawal',sans-serif;color:#FFE9A8}
.sn-tries{font:800 12px 'Tajawal',sans-serif;color:#C9BFA8;min-width:58px;text-align:left}
.sn-board{flex:1 1 auto;position:relative;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));grid-template-rows:repeat(10,minmax(0,1fr));gap:2px;padding:8px 10px;align-content:stretch}
.sn-links{position:absolute;inset:0;pointer-events:none;z-index:3}
.sn-cell{position:relative;height:100%;min-height:0;border-radius:5px;display:grid;place-items:center;font:800 8.5px 'Tajawal',sans-serif;
  background:rgba(243,197,106,.08);border:1px solid rgba(243,197,106,.16);color:#CFC3A8}
.sn-cell.up{background:rgba(95,224,168,.18);border-color:rgba(95,224,168,.45);color:#8FF0C4}
.sn-cell.down{background:rgba(224,90,79,.18);border-color:rgba(224,90,79,.45);color:#FFB3A6}
.sn-cell.here{background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;border-color:#FFE9A8;font-weight:900}
.sn-me{position:absolute;right:2px;bottom:1px;width:9px;height:9px;border-radius:50%;background:#2A1B04;box-shadow:0 0 0 1.5px #FFE9A8}
.sn-msg{text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;padding:2px 14px 6px}
.sn-actions{display:flex;gap:8px;padding:0 14px calc(12px + env(safe-area-inset-bottom))}
.sn-btn{flex:1 1 0;border:0;border-radius:14px;padding:13px 10px;font:900 14px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04}
.sn-btn.ghost{background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.3);color:#F3E3BE}
.sn-btn:disabled{opacity:.55}
`;
function inject(){ if (document.getElementById('sn-css')) return; var s=document.createElement('style'); s.id='sn-css'; s.textContent=CSS; document.head.appendChild(s); }
var S = { el:null, ctx:null, pos:0, tries:0, busy:false };

function cellNumber(r, c){ /* row 0 is the top row and holds 100..91 */
  var rowFromBottom = 9 - r;
  var base = rowFromBottom * 10;
  return (rowFromBottom % 2 === 0) ? base + (10 - c) : base + c + 1;
}
function paint(){
  if (!S.board) return;
  S.board.innerHTML = '';
  for (var r = 0; r < 10; r++){
    for (var c = 0; c < 10; c++){
      var n = cellNumber(r, c);
      var cell = document.createElement('div');
      cell.className = 'sn-cell' + (LADDERS[n] ? ' up' : '') + (SNAKES[n] ? ' down' : '') + (S.pos === n ? ' here' : '');
      cell.textContent = n;
      if (S.pos === n){ var me = document.createElement('i'); me.className = 'sn-me'; cell.appendChild(me); }
      S.board.appendChild(cell);
    }
  }
  if (S.triesEl) S.triesEl.textContent = 'رميات ' + S.tries;
  drawLinks();
}

/* السلالم والتعابين بتترسم خطوط على اللوحة نفسها، من الخانة للخانة */
function drawLinks(){
  if (!S.board) return;
  var old = S.board.querySelector('.sn-links'); if (old && old.parentNode) old.parentNode.removeChild(old);
  var w = S.board.clientWidth, h = S.board.clientHeight;
  if (!w || !h) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'sn-links');
  svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
  svg.setAttribute('width', w); svg.setAttribute('height', h);
  var cells = S.board.children;
  function center(n){
    for (var i = 0; i < cells.length; i++){
      var el = cells[i];
      if (el.classList && el.classList.contains('sn-cell') && parseInt(el.textContent, 10) === n){
        return { x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2 };
      }
    }
    return null;
  }
  function add(tag, attrs){
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    svg.appendChild(e);
  }
  Object.keys(LADDERS).forEach(function(from){
    var a = center(parseInt(from, 10)), b = center(LADDERS[from]);
    if (!a || !b) return;
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len * 3.4, ny = dx / len * 3.4;
    add('line', {x1:a.x+nx, y1:a.y+ny, x2:b.x+nx, y2:b.y+ny, stroke:'#F3C56A', 'stroke-width':2.8, 'stroke-linecap':'round', opacity:.95});
    add('line', {x1:a.x-nx, y1:a.y-ny, x2:b.x-nx, y2:b.y-ny, stroke:'#F3C56A', 'stroke-width':2.8, 'stroke-linecap':'round', opacity:.95});
    var steps = Math.max(2, Math.round(len / 15));
    for (var i = 1; i < steps; i++){
      var t = i / steps, px = a.x + dx * t, py = a.y + dy * t;
      add('line', {x1:px+nx, y1:py+ny, x2:px-nx, y2:py-ny, stroke:'#E0A63A', 'stroke-width':2, 'stroke-linecap':'round', opacity:.95});
    }
  });
  Object.keys(SNAKES).forEach(function(from){
    var a = center(parseInt(from, 10)), b = center(SNAKES[from]);
    if (!a || !b) return;
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len, amp = Math.min(15, len * 0.24);
    var d = 'M' + a.x + ' ' + a.y, i, t, px, py, s;
    for (i = 1; i <= 6; i++){
      t = i / 6; px = a.x + dx * t; py = a.y + dy * t;
      s = (i % 2 ? 1 : -1) * amp * (i === 6 ? 0 : 1);
      d += ' Q' + (px + nx * s * 1.5) + ' ' + (py + ny * s * 1.5) + ' ' + px + ' ' + py;
    }
    add('path', {d:d, fill:'none', stroke:'#3FBF8B', 'stroke-width':3.2, 'stroke-linecap':'round', opacity:.95});
    add('circle', {cx:a.x, cy:a.y, r:3.6, fill:'#3FBF8B'});
    add('circle', {cx:b.x, cy:b.y, r:2.4, fill:'#3FBF8B', opacity:.8});
  });
  S.board.appendChild(svg);
}
function say(t){ if (S.msgEl) S.msgEl.textContent = t || ''; }

function roll(){
  if (S.busy) return;
  S.busy = true;
  var d = 1 + Math.floor(Math.random() * 6);
  S.tries++;
  var next = S.pos + d;
  if (next > 100){ say('الزهر طلع ' + d + ' — محتاج رقم مظبوط عشان توصل 100'); paint(); S.busy = false; return; }
  S.pos = next;
  var note = 'الزهر ' + d + ' · خنت على ' + S.pos;
  if (LADDERS[S.pos]){ note += ' · سلم! طلعت لـ' + LADDERS[S.pos]; S.pos = LADDERS[S.pos]; }
  else if (SNAKES[S.pos]){ note += ' · تعبان! نزلت لـ' + SNAKES[S.pos]; S.pos = SNAKES[S.pos]; }
  paint();
  if (S.pos === 100){
    say('وصلت 100 في ' + S.tries + ' رمية 🎉');
    S.busy = false;
    return;
  }
  say(note);
  S.busy = false;
}

function mount(host, ctx){
  inject();
  S.ctx = ctx;
  var root = document.createElement('div'); root.className = 'sn-root'; S.el = root;
  var top = document.createElement('div'); top.className = 'sn-top';
  var back = document.createElement('button'); back.className = 'sn-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className = 'sn-name'; nm.textContent = 'سلم وتعبان';
  var tr = document.createElement('div'); tr.className = 'sn-tries'; S.triesEl = tr;
  top.appendChild(back); top.appendChild(nm); top.appendChild(tr);
  var board = document.createElement('div'); board.className = 'sn-board'; S.board = board;
  var msg = document.createElement('div'); msg.className = 'sn-msg'; S.msgEl = msg;
  var acts = document.createElement('div'); acts.className = 'sn-actions';
  var rollB = document.createElement('button'); rollB.className = 'sn-btn'; rollB.textContent = 'ارمي الزهر';
  rollB.addEventListener('click', roll);
  var again = document.createElement('button'); again.className = 'sn-btn ghost'; again.textContent = 'من الأول';
  again.addEventListener('click', function(){ S.pos = 0; S.tries = 0; say('يلا نبدأ'); paint(); });
  acts.appendChild(again); acts.appendChild(rollB);
  root.appendChild(top); root.appendChild(board); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  S.pos = 0; S.tries = 0;
  paint(); say('ارمي الزهر ووصل 100');
  setTimeout(drawLinks, 80); setTimeout(drawLinks, 400);
}

window.CafeGames.register({
  id: 'snakeladder',
  name: 'سلم وتعبان',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M6 20V6a3 3 0 0 1 6 0v12a3 3 0 0 0 6 0V4"/><path d="M3.5 20h5M15.5 4h5"/></svg>',
  tagline: 'مية خانة · سلم وتعبان',
  mount: mount
});
window.SnakeLadderGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
