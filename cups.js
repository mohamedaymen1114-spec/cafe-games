/* cups.js - three cups, one ball. the ball is placed before a cup moves and
   never changes after: the shuffle is animation only. a correct cup pays three
   times the stake. practice only: nothing here touches a balance. */
(function(){
if (!window.CafeGames) return;

/* measured off cups-table.png (1600x900) */
var TABLE = { feltX0:0.111, feltX1:0.891, feltY0:0.200, feltY1:0.774, apron:0.781 };
var SLOTS = [0.241, 0.501, 0.761];
var CUP_H_AT_900 = 300;      /* a cup 300 tall is 270 wide */
var BALL_AT_CUP300 = 115;    /* the 512 ball sprite drawn at 115 under a 300 cup */

var CSS = `
.cp-root{position:absolute;inset:0;overflow:hidden;font-family:inherit;color:#F3E7CE;
  background:#0b0805 url("assets/cups-table.webp") center/100% 100% no-repeat;}
.cp-top{position:absolute;z-index:6;top:0;left:0;right:0;height:40px;display:flex;align-items:center;gap:10px;padding:0 16px;box-sizing:border-box;}
.cp-name{font-size:14px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.9);}
.cp-bal{margin-inline-start:auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;
  background:rgba(12,9,5,.72);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:4px 10px;}
.cp-bal b{color:#F3C56A;font-size:13px;}
.cp-ver{font-size:10px;font-weight:800;opacity:.62;color:#F3E7CE;margin-inline-start:2px;}
.cp-badge{font-size:10.5px;font-weight:900;color:#0d0a06;background:#F3C56A;border-radius:999px;padding:4px 9px;}
.cp-back{background:rgba(20,14,8,.72);border:1px solid rgba(243,197,106,.4);color:#F3E7CE;border-radius:10px;
  padding:6px 12px;font:inherit;font-size:12px;font-weight:800;}
.cp-stage{position:absolute;inset:0;z-index:2;}
.cp-cup{position:absolute;transform-origin:50% 100%;transition:transform .42s cubic-bezier(.4,.1,.3,1);
  will-change:transform;filter:drop-shadow(0 10px 10px rgba(0,0,0,.45));cursor:pointer;}
.cp-cup img{width:100%;height:100%;display:block;}
.cp-cup.lift{transform:translateY(-38%) rotate(-6deg);}
.cp-ball{position:absolute;border-radius:50%;filter:drop-shadow(0 3px 5px rgba(0,0,0,.6));}
.cp-ball img{width:100%;height:100%;display:block;}
.cp-foot{position:absolute;z-index:6;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:10px;}
.cp-stake{display:flex;gap:5px;align-items:center;}
.cp-chip{font:inherit;font-size:11px;font-weight:900;color:#F3E7CE;background:rgba(12,9,5,.72);
  border:1px solid rgba(243,197,106,.35);border-radius:8px;padding:4px 9px;}
.cp-chip.on{background:linear-gradient(180deg,#FFE1A6,#E8A63C);color:#2a1b04;border-color:transparent;}
.cp-go{font:inherit;font-size:13px;font-weight:900;color:#1a1206;border:0;border-radius:12px;padding:8px 22px;
  background:linear-gradient(180deg,#FFE1A6,#E8A63C);box-shadow:0 5px 0 #8a5a13,0 10px 18px rgba(0,0,0,.55);}
.cp-go:active{transform:translateY(2px);box-shadow:0 3px 0 #8a5a13;}
.cp-go[disabled]{opacity:.5;}
.cp-msg{position:absolute;z-index:7;top:42px;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;
  font-size:12px;font-weight:800;color:#FFE9BE;background:rgba(10,7,4,.86);border:1px solid rgba(243,197,106,.3);
  border-radius:999px;padding:4px 16px;text-shadow:0 1px 4px rgba(0,0,0,.9);}
`;

var S = { el:null, ctx:null, busy:false, stake:50, phase:'idle', ballAt:1, picked:null, scale:1 };

function injectCSS(){
  var st=document.getElementById('cp-css');
  if(!st){ st=document.createElement('style'); st.id='cp-css'; document.head.appendChild(st); }
  st.textContent = CSS;
}

function mount(host, ctx){
  injectCSS();
  S.ctx = ctx; S.busy = false; S.phase = 'idle'; S.picked = null;
  var root = document.createElement('div'); root.className='cp-root';

  var top = document.createElement('div'); top.className='cp-top';
  var back = document.createElement('button'); back.className='cp-back'; back.textContent='رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className='cp-name'; nm.textContent='الكوبايات';
  var bal = document.createElement('div'); bal.className='cp-bal';
  var bn = document.createElement('b'); bal.appendChild(document.createTextNode('الرصيد')); bal.appendChild(bn);
  var live = false;
  try { live = !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn() && navigator.onLine !== false); } catch(e){ live = false; }
  var badge = document.createElement('div'); badge.className='cp-badge' + (live ? ' cp-badge-live' : ''); badge.textContent = live ? 'كوينز' : 'تدريب';
  var ver = document.createElement('span'); ver.className='cp-ver'; ver.textContent='v'+((window.CafeGames&&window.CafeGames.buildVersion)||'');
  top.appendChild(back); top.appendChild(nm); top.appendChild(ver); top.appendChild(bal); top.appendChild(badge);

  var stage = document.createElement('div'); stage.className='cp-stage';
  var cups = [], ball = null;
  /* the ball is painted first so a cup covers it until that cup lifts */
  ball = document.createElement('div'); ball.className='cp-ball';
  var bim = document.createElement('img'); bim.src='assets/cups-ball.webp'; bim.alt='';
  ball.appendChild(bim); ball.style.display='none';
  stage.appendChild(ball);
  for (var i=0;i<3;i++){
    var c = document.createElement('div'); c.className='cp-cup'; c.dataset.idx = i;
    var im = document.createElement('img'); im.src='assets/cups-cup.webp'; im.alt='';
    c.appendChild(im);
    c.addEventListener('click', function(){ onPick(Number(this.dataset.idx)); });
    stage.appendChild(c); cups.push(c);
  }
  var foot = document.createElement('div'); foot.className='cp-foot';
  var stake = document.createElement('div'); stake.className='cp-stake';
  [50,75,100].forEach(function(v){
    var b = document.createElement('button'); b.className='cp-chip'+(v===S.stake?' on':''); b.textContent=String(v);
    b.addEventListener('click', function(){ S.stake=v; [].slice.call(stake.children).forEach(function(x){x.className='cp-chip';}); b.className='cp-chip on'; });
    stake.appendChild(b);
  });
  var go = document.createElement('button'); go.className='cp-go'; go.textContent='ابدأ';
  go.addEventListener('click', startRound);
  foot.appendChild(stake); foot.appendChild(go);
  var msg = document.createElement('div'); msg.className='cp-msg'; msg.textContent='دوس ابدأ وبعدين اختار كوباية';

  root.appendChild(top); root.appendChild(stage); root.appendChild(foot); root.appendChild(msg);
  host.appendChild(root);
  S.el=root; S.cups=cups; S.ball=ball; S.go=go; S.msg=msg;
  S.badge=badge; S.balEl=bn; S.live=live;

  layout();
  paintBalance(bn);
  return { destroy: function(){ S.el=null; } };
}

function layout(){
  var r = S.el.getBoundingClientRect();
  var W = r.width, H = r.height;
  S.scale = H / 900;                       /* the art is authored at 900 tall */
  var cupH = CUP_H_AT_900 * S.scale, cupW = cupH * 0.9;
  var baseY = TABLE.feltY1 * H - 6;        /* cups stand on the felt, just above the apron */
  S.cups.forEach(function(c, i){
    c.style.width = cupW + 'px';
    c.style.height = cupH + 'px';
    c.style.left = (SLOTS[i]*W - cupW/2) + 'px';
    c.style.top = (baseY - cupH) + 'px';
    c.dataset.baseTop = (baseY - cupH);
    c.dataset.baseLeft = (SLOTS[i]*W - cupW/2);
  });
  var bs = BALL_AT_CUP300 * S.scale;
  S.ball.style.width = bs+'px'; S.ball.style.height = bs+'px';
  S.ballSize = bs;
  S.ballY = baseY - bs*0.92;
  S.W = W; S.H = H;
  S.go.style.bottom = ''; 
  S.go.parentNode.style.top = (TABLE.apron*H + 22) + 'px';
  S.msg.style.top = '42px';
}

function paintBalance(el){
  var v='—';
  try { if (S.ctx && S.ctx.coins && typeof S.ctx.coins.balance==='function') v=String(S.ctx.coins.balance()); } catch(e){ if (window.CafeWarn) CafeWarn('balance pill', e); }
  el.textContent = v;
}

/* the placement belongs on the server once coins are real */
function placeBall(){
  if (S.ctx && S.ctx.coins && S.ctx.coins.placeCupsBall) return S.ctx.coins.placeCupsBall();
  return Math.floor(Math.random()*3);
}

function startRound(){
  if (S.busy) return;
  S.busy = true; S.phase='shuffle'; S.picked=null;
  S.go.disabled = true;
  S.cups.forEach(function(c){ c.classList.remove('lift'); });
  S.ball.style.display='none';
  /* online the ball is not known until the server answers the pick, so the client
     never holds a position it could reveal on its own */
  S.ballAt = S.live ? null : placeBall();
  S.msg.textContent = 'بتبدّل...';
  /* the ball is already placed; the shuffle is animation only */
  var order = [0,1,2];
  var steps = 6, i = 0;
  function step(){
    if (i++ >= steps){
      S.cups.forEach(function(c, k){ c.style.transform='translateX(0)'; });
      S.phase='pick'; S.busy=false; S.go.disabled=true;
      S.msg.textContent = 'اختار كوباية';
      return;
    }
    var a = Math.floor(Math.random()*3), b = Math.floor(Math.random()*3);
    if (a===b) b = (b+1)%3;
    var dx = (SLOTS[b]-SLOTS[a]) * S.W;
    S.cups[a].style.transform = 'translateX(' + dx + 'px)';
    S.cups[b].style.transform = 'translateX(' + (-dx) + 'px)';
    var t = S.cups[a]; S.cups[a] = S.cups[b]; S.cups[b] = t;   /* keep the visual order */
    setTimeout(function(){
      S.cups.forEach(function(c){ c.style.transition='none'; c.style.transform='translateX(0)'; });
      setTimeout(function(){ S.cups.forEach(function(c){ c.style.transition=''; }); }, 30);
      step();
    }, 300);
  }
  setTimeout(step, 260);
}

function uuid4(){
  try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function onPick(idx){
  if (S.phase !== 'pick' || S.busy) return;
  S.busy = true; S.phase='done'; S.picked = idx;
  if (S.live && window.CafeBackend){
    var spinId = uuid4();
    var attempt = function(tries){
      return CafeBackend.rpc('play_cups', { p_pick: idx, p_stake: S.stake, p_spin_id: spinId })
        .then(function(res){
          if (!res || typeof res.ball !== 'number') throw new Error('bad result');
          reveal(idx, res.ball, res);
        })
        .catch(function(err){
          /* one retry with the same spin id: a call that landed comes back stored
             instead of being played twice */
          if (tries < 1) return new Promise(function(r){ setTimeout(r, 800); }).then(function(){ return attempt(tries + 1); });
          if (window.CafeWarn) CafeWarn('cups call failed', err);
          try { S.badge.textContent = 'تدريب'; S.badge.className = 'cp-badge'; } catch(e){ if (window.CafeWarn) CafeWarn('cups badge', e); }
          reveal(idx, (S.ballAt == null ? Math.floor(Math.random()*3) : S.ballAt), null);
        });
    };
    attempt(0);
    return;
  }
  /* offline is training: the badge says so and no coin moves */
  try { S.badge.textContent = 'تدريب'; S.badge.className = 'cp-badge'; } catch(e){ if (window.CafeWarn) CafeWarn('cups badge', e); }
  reveal(idx, (S.ballAt == null ? Math.floor(Math.random()*3) : S.ballAt), null);
}

function reveal(idx, ballAt, res){
  var win = (idx === ballAt);
  if (res && res.balance != null){ S.balEl.textContent = String(res.balance); }
  /* every cup lifts so the player sees where the ball was */
  S.cups.forEach(function(c, i){
    var picked = (i === idx);
    setTimeout(function(){
      c.style.transition = 'transform .44s cubic-bezier(.4,.1,.3,1)';
      c.style.transform = picked ? 'translateY(-58%) rotate(-8deg)' : 'translateY(-9%)';
      c.style.zIndex = picked ? 4 : 3;
    }, picked ? 0 : 170);
  });
  /* the ball never moves: it is already at the base of the cup that held it,
     and it appears when that cup clears it */
  var bs = S.ballSize;
  S.ball.style.left = (SLOTS[ballAt]*S.W - bs/2) + 'px';
  S.ball.style.top = S.ballY + 'px';
  S.ball.style.display = 'block';
  setTimeout(function(){
    S.msg.textContent = res
      ? (win ? ('الكوباية الصح · كسبت ' + res.payout) : 'الكورة كانت في كوباية تانية')
      : (win ? ('الكوباية الصح · كسبت ' + (S.stake*3) + ' (تدريب)') : 'الكورة كانت في كوباية تانية (تدريب)');
    S.go.textContent = 'تاني'; S.go.disabled = false; S.busy = false;
    S.go.onclick = null;
  }, 520);
  S.go.disabled = true;
  setTimeout(function(){ S.go.disabled = false; }, 600);
}

window.CafeGames.register({
  id: 'cups',
  name: 'الكوبايات',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M7 4h10l-1.2 12.5a3 3 0 0 1-3 2.5h-1.6a3 3 0 0 1-3-2.5z"/><path d="M5 20.5h14"/><circle cx="12" cy="9" r="1.6"/></svg>',
  tagline: 'تلات كوبايات · كورة واحدة',
  mount: mount
});

window.CupsGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
