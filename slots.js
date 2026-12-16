/* slots.js - the cafe machines. three cabinets, one reel engine.
   practice only for now: nothing here touches a balance. the coins path stays
   on the server and lands when the play_slot function is deployed. */
(function(){
if (!window.CafeGames) return;

var MACHINES = {
  fruit: { key:'fruit', name:'فواكه كلاسيك', reels:3,
           syms:['cherry','lemon','bell','bar','seven','grapes','watermelon','scatter'], wild:'seven' },
  five:  { key:'five',  name:'خمس بكرات', reels:5,
           syms:['amethyst','diamond','emerald','heart','ruby','sapphire','star','topaz'], wild:'star' },
  vip:   { key:'vip',   name:'VIP ذهبي', reels:3,
           syms:['bankroll','bell','chips','crown','diamond','goldbar','spade','star'], wild:'crown' }
};

var CSS = `
.sl-root{position:absolute;inset:0;display:flex;flex-direction:column;background-size:cover;background-position:center;
  background-repeat:no-repeat;font-family:inherit;color:#F3E7CE;overflow:hidden;}
.sl-root::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 20%,rgba(0,0,0,0) 30%,rgba(0,0,0,.55) 100%);pointer-events:none;}
.sl-top{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 16px 4px;flex:0 0 auto;}
.sl-name{font-size:15px;font-weight:800;text-shadow:0 2px 6px rgba(0,0,0,.9);}
.sl-badge{margin-inline-start:auto;font-size:11px;font-weight:800;color:#0d0a06;background:#F3C56A;
  border-radius:999px;padding:4px 10px;box-shadow:0 2px 8px rgba(0,0,0,.5);}
.sl-back{background:rgba(20,14,8,.7);border:1px solid rgba(243,197,106,.4);color:#F3E7CE;border-radius:10px;
  padding:6px 12px;font:inherit;font-size:12px;font-weight:700;}
.sl-cab{position:relative;z-index:2;flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:0;padding:0 12px 10px;}
.sl-reels{display:flex;gap:6px;padding:9px;border-radius:18px;
  background:linear-gradient(180deg,#3a2614,#170e07 60%,#241708);
  border:1px solid rgba(243,197,106,.55);
  box-shadow:0 20px 44px rgba(0,0,0,.75),0 0 0 2px rgba(243,197,106,.28),inset 0 1px 0 rgba(255,225,170,.35),inset 0 -3px 10px rgba(0,0,0,.7);}
.sl-reel{position:relative;width:var(--cell);height:calc(var(--cell) * 3);overflow:hidden;border-radius:8px;
  background:url("__REEL__") center top/100% auto repeat-y;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.55),inset 0 10px 14px -6px rgba(0,0,0,.8),inset 0 -10px 14px -6px rgba(0,0,0,.8);}
.sl-col{display:flex;flex-direction:column;will-change:transform;}
.sl-sym{width:var(--cell);height:var(--cell);display:block;object-fit:contain;padding:6%;box-sizing:border-box;}
.sl-foot{display:flex;align-items:center;gap:10px;}
.sl-msg{font-size:12px;font-weight:700;color:#EFDDB4;text-shadow:0 1px 4px rgba(0,0,0,.9);min-width:120px;}
.sl-spin{font:inherit;font-size:15px;font-weight:900;color:#1a1206;border:0;border-radius:14px;padding:10px 26px;
  background:linear-gradient(180deg,#FFE1A6,#E8A63C);box-shadow:0 6px 0 #8a5a13,0 12px 20px rgba(0,0,0,.55);}
.sl-spin:active{transform:translateY(2px);box-shadow:0 4px 0 #8a5a13;}
.sl-spin[disabled]{opacity:.5;}
.sl-room{position:absolute;inset:0;display:flex;flex-direction:column;background:#120c07 url("assets/hall.webp") center/cover no-repeat;}
.sl-room::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.72));pointer-events:none;}
.sl-roomtop{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 16px 4px;}
.sl-roomtitle{font-size:15px;font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,.9);}
.sl-cabs{position:relative;z-index:2;flex:1 1 auto;display:flex;gap:10px;padding:6px 14px 14px;min-height:0;align-items:stretch;}
.sl-cabcard{flex:1 1 0;position:relative;border-radius:16px;overflow:hidden;border:1px solid rgba(243,197,106,.45);
  background:rgba(10,7,4,.6);display:flex;flex-direction:column;box-shadow:0 14px 30px rgba(0,0,0,.7);padding:0;font:inherit;color:#F3E7CE;}
.sl-cabcard img{width:100%;height:100%;object-fit:contain;display:block;background:radial-gradient(60% 60% at 50% 40%,rgba(243,197,106,.16),rgba(0,0,0,0) 70%);}
.sl-cabart{flex:1 1 auto;min-height:0;position:relative;}
.sl-cabname{flex:0 0 auto;padding:7px 8px;font-size:12.5px;font-weight:900;text-align:center;
  background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.75));}
.sl-cabgo{position:absolute;bottom:44px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:900;color:#2a1b04;
  background:linear-gradient(180deg,#FFD982,#E0A93E);border-radius:8px;padding:4px 12px;box-shadow:0 3px 0 #7A5312;}
.sl-cabcard:active{transform:scale(.99);}
`;

function injectCSS(){
  if (document.getElementById('sl-css')) return;
  var st = document.createElement('style'); st.id = 'sl-css'; st.textContent = CSS;
  document.head.appendChild(st);
}

function symUrl(m, name, lit){
  return 'assets/machines/' + m.key + '/sym-' + m.key + '-' + name + (lit ? '-win' : '') + '.webp';
}

var S = { el:null, m:null, busy:false, ctx:null };

function pick(machine){ S.pending = machine; }

function mount(host, ctx){
  injectCSS();
  S.ctx = ctx; S.host = host;
  showRoom();
  return { destroy: function(){ S.el = null; } };
}

function showRoom(){
  var host = S.host, ctx = S.ctx;
  if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
  var root = document.createElement('div');
  root.className = 'sl-room';
  var top = document.createElement('div'); top.className = 'sl-roomtop';
  var back = document.createElement('button'); back.className = 'sl-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var t = document.createElement('div'); t.className = 'sl-roomtitle'; t.textContent = 'قاعة الماكينات';
  var badge = document.createElement('div'); badge.className = 'sl-badge'; badge.textContent = 'تدريب';
  top.appendChild(back); top.appendChild(t); top.appendChild(badge);
  var cabs = document.createElement('div'); cabs.className = 'sl-cabs';
  ['fruit','five','vip'].forEach(function(key){
    var mm = MACHINES[key];
    var card = document.createElement('button'); card.className = 'sl-cabcard';
    var art = document.createElement('div'); art.className = 'sl-cabart';
    var im = document.createElement('img'); im.src = 'assets/cab-' + key + '.webp'; im.alt = '';
    art.appendChild(im);
    var go = document.createElement('span'); go.className = 'sl-cabgo'; go.textContent = 'العب';
    art.appendChild(go);
    var nm = document.createElement('div'); nm.className = 'sl-cabname'; nm.textContent = mm.name;
    card.appendChild(art); card.appendChild(nm);
    card.addEventListener('click', function(){ showMachine(key); });
    cabs.appendChild(card);
  });
  root.appendChild(top); root.appendChild(cabs);
  host.appendChild(root); S.el = root;
}

function showMachine(key){
  var host = S.host, ctx = S.ctx;
  if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
  var m = MACHINES[key] || MACHINES.fruit;
  S.m = m; S.ctx = ctx; S.busy = false;
  var root = document.createElement('div');
  root.className = 'sl-root';
  root.style.backgroundImage = 'url("assets/machines/' + m.key + '/room-' + m.key + '.webp")';
  root.style.setProperty('--cell', m.reels === 5 ? 'min(23vh, 92px)' : 'min(21.5vh, 104px)');
  var st = document.getElementById('sl-css');
  if (st && m.reels === 5) st.textContent = CSS.replace('__REEL__', 'assets/machines/five/reel-five.webp');
  else if (st) st.textContent = CSS.replace('__REEL__', 'assets/machines/' + m.key + '/reel-' + m.key + '.webp');

  var top = document.createElement('div'); top.className = 'sl-top';
  var back = document.createElement('button'); back.className = 'sl-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ showRoom(); });
  var nm = document.createElement('div'); nm.className = 'sl-name'; nm.textContent = m.name;
  var badge = document.createElement('div'); badge.className = 'sl-badge'; badge.textContent = 'تدريب';
  top.appendChild(back); top.appendChild(nm); top.appendChild(badge);

  var cab = document.createElement('div'); cab.className = 'sl-cab';
  var reels = document.createElement('div'); reels.className = 'sl-reels';
  var cols = [];
  for (var i=0;i<m.reels;i++){
    var r = document.createElement('div'); r.className = 'sl-reel';
    var col = document.createElement('div'); col.className = 'sl-col';
    r.appendChild(col); reels.appendChild(r); cols.push(col);
  }
  var foot = document.createElement('div'); foot.className = 'sl-foot';
  var msg = document.createElement('div'); msg.className = 'sl-msg'; msg.textContent = 'دوس لف';
  var spin = document.createElement('button'); spin.className = 'sl-spin'; spin.textContent = 'لف';
  spin.addEventListener('click', function(){ doSpin(); });
  foot.appendChild(msg); foot.appendChild(spin);
  cab.appendChild(reels); cab.appendChild(foot);
  root.appendChild(top); root.appendChild(cab);
  host.appendChild(root);
  S.el = root; S.cols = cols; S.msg = msg; S.spinBtn = spin;

  /* a settled board to start from */
  var start = [];
  for (var j=0;j<m.reels;j++) start.push(rand3(m));
  paint(start);
}

function randSym(m){ return m.syms[Math.floor(Math.random()*m.syms.length)]; }
function rand3(m){ return [randSym(m), randSym(m), randSym(m)]; }

function cell(el){ return el.getBoundingClientRect().width || 80; }

function paint(board, litCells){
  var m = S.m, cs = cell(S.cols[0]);
  for (var i=0;i<m.reels;i++){
    var col = S.cols[i];
    col.innerHTML = '';
    col.style.transition = 'none';
    col.style.transform = 'translateY(0)';
    for (var k=0;k<3;k++){
      var img = document.createElement('img');
      var lit = litCells && litCells[i] === k;
      img.className = 'sl-sym';
      img.src = symUrl(m, board[i][k], lit);
      col.appendChild(img);
    }
  }
}

function doSpin(){
  if (S.busy) return;
  var m = S.m; S.busy = true; S.spinBtn.disabled = true; S.msg.textContent = '...';
  var cs = cell(S.cols[0]);
  var finals = [];
  for (var i=0;i<m.reels;i++) finals.push(rand3(m));
  var longest = 0;
  S.cols.forEach(function(col, i){
    var seq = [];
    for (var k=0;k<10;k++) seq.push(randSym(m));
    var fin = finals[i];
    seq.push(fin[0]); seq.push(fin[1]); seq.push(fin[2]);
    col.innerHTML = '';
    col.style.transition = 'none';
    col.style.transform = 'translateY(0)';
    seq.forEach(function(sname){
      var img = document.createElement('img');
      img.className = 'sl-sym'; img.src = symUrl(m, sname, false);
      col.appendChild(img);
    });
    var dur = 1.15 + i * 0.18;
    if (dur > longest) longest = dur;
    requestAnimationFrame(function(){
      col.style.transition = 'transform ' + dur + 's cubic-bezier(.18,.72,.12,1)';
      col.style.transform = 'translateY(-' + ((seq.length - 3) * cs) + 'px)';
    });
  });
  setTimeout(function(){
    var lit = {}, hits = winRows(finals, m);
    for (var i=0;i<m.reels;i++) if (hits.reels[i]) lit[i] = 1;
    paint(finals, lit);
    if (hits.n >= 3){
      S.msg.textContent = 'كسبت ' + hits.n + ' × ' + hits.name;
    } else {
      S.msg.textContent = 'جرّب تاني';
    }
    S.busy = false; S.spinBtn.disabled = false;
  }, (longest + 0.15) * 1000);
}

/* middle row, left to right, wild substitutes; three or more is a hit */
function winRows(finals, m){
  var mid = finals.map(function(f){ return f[1]; });
  var base = mid[0] === m.wild ? null : mid[0];
  var n = 0, i;
  if (base === null){
    for (i=0;i<mid.length;i++){ if (mid[i] !== m.wild) { base = mid[i]; break; } }
    if (base === null) return { n: mid.length, reels: mid.map(function(){return true;}), name: 'wild' };
  }
  for (i=0;i<mid.length;i++){
    if (mid[i] === base || mid[i] === m.wild) n++; else break;
  }
  var reels = mid.map(function(_, idx){ return idx < n; });
  return { n: n, reels: reels, name: base };
}

window.CafeGames.register({
  id: 'slots',
  name: 'ماكينات القاعة',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h2M12 7h2M16 7h0M8 11h2M12 11h2M16 11h0M8 15h8"/></svg>',
  tagline: 'فواكه · خمس بكرات · VIP',
  mount: mount
});

window.SlotsGame = { pick: pick, machines: MACHINES };
})(typeof window !== 'undefined' ? window : this);
