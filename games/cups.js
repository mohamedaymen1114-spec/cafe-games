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
.cp-mat{position:absolute;left:6px;right:6px;top:4px;border-radius:34px;overflow:hidden;z-index:0;
  filter:brightness(1.10) saturate(1.16);
  background:url("assets/cups-table.webp") center/100% 100% no-repeat;
  box-shadow:0 24px 44px -16px rgba(0,0,0,.92),0 10px 18px rgba(0,0,0,.5),
             inset 0 0 0 1px rgba(243,197,106,.16),inset 0 -22px 34px rgba(0,0,0,.35);}

/* the felt fills the screen and the wooden edge sits under the controls: the table
   is the screen, not a picture with a frame around it. the art file is only the
   surface layer, so a new table image drops in without touching the layout. */
.cp-root{position:absolute;inset:0;overflow:hidden;font-family:inherit;color:#F3E7CE;
  background:
    repeating-linear-gradient(90deg,#2e1c10 0 84px,#251508 84px 88px,#372310 88px 172px,#1f1207 172px 176px),
    radial-gradient(120% 70% at 50% 12%,rgba(255,236,190,.10),rgba(0,0,0,0) 58%),
    radial-gradient(130% 100% at 50% 58%,rgba(0,0,0,0) 46%,rgba(0,0,0,.55) 100%),
    #251508;
    #0b2114;}
/* بند ٢٢ (Main 9:41م): الجوخ الأخضر المسطّح كان واخد أكتر من نص الشاشة ومفيش فيه حاجة.
   بقى ورا المشهد صورة طربيزة الكافيه الحقيقية والكوبايات قاعدة عليها. */
.cp-root{background:url(assets/tex/cafe-table.jpg) center/cover no-repeat #1A100A!important}
.cp-mat{background:none!important;box-shadow:none!important;filter:none!important}
\.cp-stitch{display:none!important}
/* ظل حقيقي تحت الكوباية عشان تبان قاعدة على الخشب مش لازقة عليه */
.cp-shadow{background:radial-gradient(closest-side,rgba(0,0,0,.78),rgba(0,0,0,.35) 55%,rgba(0,0,0,0))!important}
/* شريط علوي بيفصل النص عن الخشب المزدحم */
.cp-top{background:linear-gradient(180deg,rgba(8,5,3,.92),rgba(8,5,3,.55) 70%,rgba(8,5,3,0))!important;
  padding-top:6px!important;height:60px!important}
.cp-felt{opacity:.10!important}
/* بند ٢٢: الكونفيتي كان بيطلع على بداية الجولة ومنتشر في نص الشاشة. Main: «شيله» */
.cp-win{display:none!important}
.cp-felt{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.22;
  background-image:radial-gradient(rgba(255,255,255,.10) 1px,rgba(0,0,0,0) 1px);background-size:3px 3px;}
.cp-stitch{position:absolute;z-index:1;pointer-events:none;border:2px dashed rgba(243,197,106,.20);border-radius:20px;}
.cp-apron{position:absolute;left:0;right:0;bottom:0;z-index:5;pointer-events:none;
  border-top:2px solid rgba(126,84,42,.95);
  background:
    linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 34%),
    repeating-linear-gradient(90deg,#2a1a0e 0 7px,#33200f 7px 15px,#231307 15px 23px),
    #2a1a0e;
  box-shadow:0 -18px 30px rgba(0,0,0,.62),inset 0 2px 0 rgba(243,197,106,.28);}
.cp-win{position:absolute;inset:0;z-index:3;pointer-events:none;opacity:0;
  background:radial-gradient(60% 42% at 50% 62%,rgba(255,214,130,.42),rgba(255,214,130,0) 72%);}
.cp-win.on{animation:cpw .85s ease-out forwards;}
@keyframes cpw{0%{opacity:0}28%{opacity:1}100%{opacity:0}}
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
.cp-cup.lift{transform:translateY(-46%) rotate(-7deg);}
.cp-cup.tilt{transform:translateY(-7%) rotate(4deg);}
.cp-ball{position:absolute;border-radius:50%;filter:drop-shadow(0 3px 5px rgba(0,0,0,.6));
  transition:transform .34s cubic-bezier(.3,1.4,.5,1);}
.cp-shadow{position:absolute;border-radius:50%;pointer-events:none;z-index:1;
  background:radial-gradient(closest-side,rgba(0,0,0,.58),rgba(0,0,0,0));
  transition:opacity .3s ease,transform .3s ease;}
.cp-ring{position:absolute;border-radius:50%;pointer-events:none;opacity:0;
  box-shadow:0 0 0 3px rgba(255,214,130,.85),0 0 26px 10px rgba(255,200,110,.42);}
.cp-ring.on{animation:cpr .6s ease-out forwards;}
@keyframes cpr{0%{opacity:0;transform:scale(.4)}30%{opacity:1}100%{opacity:0;transform:scale(1.75)}}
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
/* بند ٢١ (طولي): الشريط العلوي كان داخل في زرار الصوت والرصيد راكب على «شراء رصيد»،
   والسفرة كانت متمدّدة ١٠٠٪×١٠٠٪ فبتطلّع شريط غامق فاضي فوق. */
@media (orientation:portrait){
  .cp-top{padding:0 60px;height:52px;gap:6px}
  .cp-bal{font-size:11px;padding:3px 8px;gap:4px}
  .cp-bal b{font-size:12px}
  .cp-chip{font-size:10px;padding:3px 7px}
  .cp-mat{background-size:cover;background-position:center 78%;top:56px;border-radius:26px}
}
.cp-msg{position:absolute;z-index:7;top:42px;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;
  font-size:12px;font-weight:800;color:#FFE9BE;background:rgba(10,7,4,.86);border:1px solid rgba(243,197,106,.3);
  border-radius:999px;padding:4px 16px;text-shadow:0 1px 4px rgba(0,0,0,.9);}

/* shared: the cafe scene behind every game screen */
.cp-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;

var S = { el:null, ctx:null, busy:false, stake:0, phase:'idle', ballAt:1, picked:null, scale:1 };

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
  var buyChip = document.createElement('button');
  buyChip.className='buy-chip';
  buyChip.textContent='شراء رصيد';
  buyChip.style.cssText='margin-inline-start:6px;border:1px solid rgba(243,197,106,.55);border-radius:10px;padding:6px 10px;background:linear-gradient(180deg,rgba(243,197,106,.92),rgba(200,150,40,.92));color:#2A1B04;font-family:inherit;font-size:11px;font-weight:900;cursor:pointer;white-space:nowrap;';
  buyChip.addEventListener('click', function(){ try { if (window.CafeGames && CafeGames.showCoins) CafeGames.showCoins(); else if (ctx && ctx.openCoins) ctx.openCoins(); } catch(e){} });
  bal.appendChild(buyChip);

  var live = false;
  try { live = !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn() && navigator.onLine !== false); } catch(e){ live = false; }
  var badge = document.createElement('div'); badge.className='cp-badge' + (live ? ' cp-badge-live' : ''); badge.textContent = live ? 'كوينز' : 'تدريب';
  var ver = document.createElement('span'); ver.className='cp-ver'; ver.textContent='v'+((window.CafeGames&&window.CafeGames.buildVersion)||'');
  top.appendChild(back); top.appendChild(nm); top.appendChild(ver); top.appendChild(bal); top.appendChild(badge);

  var mat = document.createElement('div'); mat.className='cp-mat'; root.appendChild(mat);
  var felt = document.createElement('div'); felt.className='cp-felt'; mat.appendChild(felt);
  var stitch = document.createElement('div'); stitch.className='cp-stitch'; root.appendChild(stitch);
  var winFx = document.createElement('div'); winFx.className='cp-win'; root.appendChild(winFx);
  var apron = document.createElement('div'); apron.className='cp-apron'; root.appendChild(apron);
  var stage = document.createElement('div'); stage.className='cp-stage';
  var cups = [], ball = null, shadows = [];
  /* the shadows are painted first, then the ball, then the cups: a shadow never
     covers its own cup, and it stays on the felt when the cup is lifted */
  for (var sh0=0; sh0<3; sh0++){
    var sh = document.createElement('div'); sh.className='cp-shadow';
    stage.appendChild(sh); shadows.push(sh);
  }
  /* the ball is painted first so a cup covers it until that cup lifts */
  ball = document.createElement('div'); ball.className='cp-ball';
  var bim = document.createElement('img'); bim.src='assets/cups-ball.png'; bim.alt='';
  ball.appendChild(bim); ball.style.display='none';
  stage.appendChild(ball);
  var ring = document.createElement('div'); ring.className='cp-ring'; stage.appendChild(ring);
  for (var i=0;i<3;i++){
    var c = document.createElement('div'); c.className='cp-cup'; c.dataset.idx = i; c.dataset.slot = i;
    var im = document.createElement('img'); im.src='assets/cups-cup.png'; im.alt='';
    c.appendChild(im);
    c.addEventListener('click', function(){ onPick(Number(this.dataset.idx)); });
    c.__sh = shadows[i];
    stage.appendChild(c); cups.push(c);
  }
  var foot = document.createElement('div'); foot.className='cp-foot';
  var stake = document.createElement('div'); stake.className='cp-stake';
  [0,50,75,100].forEach(function(v){
    var b = document.createElement('button'); b.className='cp-chip'+(v===S.stake?' on':''); b.textContent=(v?String(v):'بدون');
    b.addEventListener('click', function(){ sfx('tap'); S.stake=v; [].slice.call(stake.children).forEach(function(x){x.className='cp-chip';}); b.className='cp-chip on'; });
    stake.appendChild(b);
  });
  var go = document.createElement('button'); go.className='cp-go'; go.textContent='ابدأ';
  go.addEventListener('click', function(){
    sfx('tap');
    /* محمد ٦:٣٩م: مفيش خصم من غير موافقة */
    if (S.stake > 0 && window.CafeGames && CafeGames.confirmSpend){ CafeGames.confirmSpend(S.stake, startRound); return; }
    startRound();
  });
  foot.appendChild(stake); foot.appendChild(go);
  var msg = document.createElement('div'); msg.className='cp-msg'; msg.textContent='دوس ابدأ وبعدين اختار كوباية';

  root.appendChild(top); root.appendChild(stage); root.appendChild(foot); root.appendChild(msg);
  host.appendChild(root);
  S.el=root; S.cups=cups; S.ball=ball; S.shadows=shadows; S.go=go; S.msg=msg;
  S.badge=badge; S.balEl=bn; S.live=live;
  S.foot=foot; S.mat=mat; S.apron=apron; S.winFx=winFx; S.stitch=stitch; S.ring=ring;

  layout();
  paintBalance(bn);
  return { destroy: function(){ S.el=null; } };
}

function layout(){
  var r = S.el.getBoundingClientRect();
  var W = r.width, H = r.height;
  var portrait = H >= W;
  var footH = portrait ? 104 : 92;
  var playTop = 78, playBottom = H - footH;
  /* the pieces are sized from the play area, not from the art's own scale: three
     cups share the width with a small overlap and never leave the screen */
  var gap = portrait ? 0.260 : 0.215;
  var cupW = Math.min(W * (portrait ? 0.290 : 0.200), (playBottom - playTop) * 0.40);
  var cupH = cupW / 0.9;
  /* the row sits in the middle of the felt rather than on its bottom edge: a row
     pinned to the apron reads as a layout that ran out of room, and it leaves the
     whole table above it empty */
  var baseY = playTop + (playBottom - playTop) * (portrait ? 0.70 : 0.52) + cupH / 2;
  S.W = W; S.H = H; S.cupW = cupW; S.cupH = cupH; S.baseY = baseY;
  S.slots = [0.5 - gap, 0.5, 0.5 + gap];
  S.cups.forEach(function(c){
    if (c.__anim){ try { c.__anim.cancel(); } catch(e){} c.__anim = null; }
    c.style.width = cupW + 'px';
    c.style.height = cupH + 'px';
    c.style.top = (baseY - cupH) + 'px';
    c.style.left = (slotX(+c.dataset.slot) - cupW/2) + 'px';
    c.style.transform = '';
    if (c.__sh) placeShadow(c);
  });
  var bs = Math.round(cupW * 0.40);
  S.ball.style.width = bs+'px'; S.ball.style.height = bs+'px';
  S.ballSize = bs;
  S.ballY = baseY - bs*0.84;
  if (S.ring){ S.ring.style.width = (bs*1.5)+'px'; S.ring.style.height = (bs*1.5)+'px'; }
  if (S.foot){ S.foot.style.top = (H - footH) + 'px'; S.foot.style.height = footH + 'px'; }
  if (S.apron) S.apron.style.height = footH + 'px';
  if (S.mat) S.mat.style.bottom = (footH - 4) + 'px';
  if (S.stitch){ S.stitch.style.left='10px'; S.stitch.style.right='10px'; S.stitch.style.top='70px'; S.stitch.style.bottom=(footH+8)+'px'; }
  S.msg.style.top = '44px';
}

function slotX(slot){ return S.slots[slot] * S.W; }

/* a swap moves two cups through an arc and leaves each one in the other's slot.
   the cup keeps its own identity, so a pick is always the cup that was touched */
function swapCups(a, b, dur){
  var sa = +a.dataset.slot, sb = +b.dataset.slot;
  if (sa === sb) return;
  a.dataset.slot = sb; b.dataset.slot = sa;
  slide(a, sa, sb, dur, -1); slide(b, sb, sa, dur, 1);
}
function slide(c, fromSlot, toSlot, dur, dir){
  if (c.__anim){ try { c.__anim.cancel(); } catch(e){} }
  var fromX = slotX(fromSlot) - S.cupW/2, toX = slotX(toSlot) - S.cupW/2;
  var dx = toX - fromX, lift = Math.max(34, S.cupH * 0.34);
  c.style.left = fromX + 'px';
  c.style.transform = '';
  var anim = c.animate([
    { transform:'translate(0,0) rotate(0deg)' },
    { transform:'translate(' + (dx*0.5) + 'px,' + (-lift) + 'px) rotate(' + (dir*8) + 'deg)', offset:.5 },
    { transform:'translate(' + dx + 'px,0) rotate(0deg)' }
  ], { duration: dur, easing:'cubic-bezier(.35,.05,.3,1)', fill:'forwards' });
  c.__anim = anim;
  anim.onfinish = function(){ c.style.left = toX + 'px'; try { anim.cancel(); } catch(e){} c.__anim = null; if (c.__sh) placeShadow(c); };
}

/* the shadow belongs to the cup, so it follows the cup through the shuffle and
   fades when the cup is lifted off the table */
function placeShadow(c){
  var sh = c.__sh; if (!sh) return;
  var w = S.cupW * 0.94, h = Math.max(10, S.cupW * 0.17);
  sh.style.width = w + 'px'; sh.style.height = h + 'px';
  sh.style.left = (slotX(+c.dataset.slot) - w/2) + 'px';
  sh.style.top = (S.baseY - h*0.52) + 'px';
}

function sfx(n){ try { if (window.CafeAudio) window.CafeAudio.sfx(n); } catch(e){} }

function paintBalance(el){
  var v='-';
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
  S.cups.forEach(function(c){ c.classList.remove('lift','tilt'); c.style.transform=''; c.style.zIndex=''; });
  S.ball.style.display='none';
  if (S.ring) S.ring.classList.remove('on');
  S.cups.forEach(function(c){ if (c.__sh) c.__sh.style.opacity = '1'; });
  if (S.winFx) S.winFx.classList.remove('on');
  /* online the ball is not known until the server answers the pick, so the client
     never holds a position it could reveal on its own */
  S.ballAt = S.live ? null : placeBall();
  S.msg.textContent = 'بتبدّل...';
  /* the ball is already placed; the shuffle is animation only. each step trades
     two cups and waits for them to land, so a cup is never in two places at once */
  var steps = 5, i = 0;
  function step(){
    if (i++ >= steps){
      S.phase='pick'; S.busy=false; S.go.disabled=true;
      S.msg.textContent = 'اختار كوباية';
      return;
    }
    var a = Math.floor(Math.random()*3), b = Math.floor(Math.random()*3);
    if (a===b) b = (b+1)%3;
    swapCups(S.cups[a], S.cups[b], 340);
    sfx('deal');
    setTimeout(step, 380);
  }
  setTimeout(step, 240);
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
  if (res && res.balance != null){
    S.balEl.textContent = String(res.balance);
    try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(res.balance); } catch(e){}
  }
  /* the ball belongs to a cup, not to a slot: the cup that holds it may have moved
     twice in the shuffle, so the ball is drawn under the cup it is actually in */
  var ballCup = null;
  S.cups.forEach(function(c){ if (+c.dataset.idx === ballAt) ballCup = c; });
  /* every cup lifts so the player sees where the ball was */
  S.cups.forEach(function(c){
    var picked = (+c.dataset.idx === idx);
    setTimeout(function(){
      c.classList.add(picked ? 'lift' : 'tilt');
      c.style.zIndex = picked ? 4 : 3;
      if (c.__sh) c.__sh.style.opacity = picked ? '0.28' : '0.85';
    }, picked ? 0 : 150);
  });
  var bs = S.ballSize;
  if (ballCup){
    S.ball.style.left = (slotX(+ballCup.dataset.slot) - bs/2) + 'px';
    S.ball.style.top = S.ballY + 'px';
    S.ball.style.display = 'block';
    S.ball.style.transform = 'scale(.35)';
    requestAnimationFrame(function(){ S.ball.style.transform = 'scale(1)'; });
    if (S.ring){
      S.ring.style.left = (slotX(+ballCup.dataset.slot) - bs*0.75) + 'px';
      S.ring.style.top = (S.ballY + bs/2 - bs*0.75) + 'px';
      S.ring.classList.remove('on'); void S.ring.offsetWidth; S.ring.classList.add('on');
    }
  }
  /* بند ٢٢ (Main 9:41م): الكونفيتي كان منتشر في نص الشاشة. اتقصّر على مكان
     الكوباية الكسبانة نفسها بدل ما يغطي اللعبة. */
  if (win && S.winFx){
    try {
      var _c = ballCup || null;
      if (_c && S.el){
        var _cr = _c.getBoundingClientRect(), _rr = S.el.getBoundingClientRect(), _p = 30;
        S.winFx.style.left = (_cr.left - _rr.left - _p) + 'px';
        S.winFx.style.top = (_cr.top - _rr.top - _p) + 'px';
        S.winFx.style.width = (_cr.width + _p*2) + 'px';
        S.winFx.style.height = (_cr.height + _p*2) + 'px';
        S.winFx.style.right = 'auto';
        S.winFx.style.bottom = 'auto';
        S.winFx.style.borderRadius = '50%';
        S.winFx.style.overflow = 'hidden';
      }
    } catch(e){}
    S.winFx.classList.remove('on'); void S.winFx.offsetWidth; S.winFx.classList.add('on');
  }
  sfx(win ? 'win' : 'lose');
  if (win) setTimeout(function(){ sfx('coin'); }, 180);
  setTimeout(function(){
    var _cpPrize = res ? (res.payout || 0) : (win ? S.stake * 3 : 0);
    var _cpNet = (win ? _cpPrize : 0) - S.stake;
    var _cpNetTxt = ' · صافي ' + (_cpNet >= 0 ? '+' : '−') + Math.abs(_cpNet);
    S.msg.textContent = res
      ? (win ? ('الكوباية الصح · كسبت ' + res.payout + _cpNetTxt) : ('الكورة كانت في كوباية تانية' + _cpNetTxt))
      : (win ? ('الكوباية الصح · كسبت ' + (S.stake*3) + _cpNetTxt + ' (تدريب)') : ('الكورة كانت في كوباية تانية' + _cpNetTxt + ' (تدريب)'));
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
