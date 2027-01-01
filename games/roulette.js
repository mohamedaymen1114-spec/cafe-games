/* roulette.js - single-zero wheel on the gold stand. the wheel face is drawn
   live so the number that lands is the number the draw returned.
   practice only: no stake leaves a balance and nothing here credits a coin. */
(function(){
if (!window.CafeGames) return;

var ORDER = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
var RED = {};
[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].forEach(function(n){ RED[n]=1; });

/* the painted wheel inside cab-wheel.webp, as fractions of the cabinet image */
var CAB_AR = 1086/1448;
var FACE = { cx:0.500, cy:0.368, r:0.360 };

var CSS = `
.rl-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;color:#F3E7CE;font-family:inherit;
  background:radial-gradient(120% 100% at 50% 30%,#241608 0%,#0a0704 70%);}
.rl-root::before{content:"";position:absolute;inset:0;background:url("assets/v2/roulette/roulette-table.png") center/cover no-repeat;}
.rl-root::after{content:"";position:absolute;inset:0;background:radial-gradient(80% 80% at 50% 45%,rgba(0,0,0,0) 35%,rgba(0,0,0,.75) 100%);pointer-events:none;}
.rl-top{position:absolute;z-index:6;top:0;left:0;right:0;height:40px;display:flex;align-items:center;gap:10px;padding:0 16px;box-sizing:border-box;}
.rl-name{font-size:14px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.9);}
.rl-bal{margin-inline-start:auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;
  background:rgba(12,9,5,.72);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:4px 10px;}
.rl-bal b{color:#F3C56A;font-size:13px;}
.rl-ver{font-size:10px;font-weight:800;opacity:.62;color:#F3E7CE;margin-inline-start:2px;}
.rl-badge{font-size:10.5px;font-weight:900;color:#0d0a06;background:#F3C56A;border-radius:999px;padding:4px 9px;}
.rl-back{background:rgba(20,14,8,.72);border:1px solid rgba(243,197,106,.4);color:#F3E7CE;border-radius:10px;
  padding:6px 12px;font:inherit;font-size:12px;font-weight:800;}
.rl-stage{position:absolute;z-index:2;left:0;right:0;top:76px;bottom:107px;overflow:hidden;}
.rl-unit{position:absolute;left:50%;transform:translateX(-50%);}
.rl-unit img{width:100%;height:100%;display:block;filter:drop-shadow(0 24px 40px rgba(0,0,0,.8));}
.rl-face{position:absolute;border-radius:50%;box-shadow:0 0 0 3px rgba(0,0,0,.55),inset 0 0 22px rgba(0,0,0,.7);}
.rl-face canvas{width:100%;height:100%;display:block;border-radius:50%;}
.rl-bets{position:absolute;z-index:6;left:0;right:0;bottom:60px;display:flex;flex-wrap:nowrap;gap:6px;justify-content:center;padding:0 10px;}
/* the plate is the material and the label carries the state: the art has no text in
   it, and dark ink on brass is the rule, same as the chips */
.rl-bet{font:inherit;font-size:12px;font-weight:900;color:#1a1206;background:transparent no-repeat center/100% 100%;
  border:0;border-radius:0;padding:0;width:min(122px, calc((100vw - 76px) / 7));aspect-ratio:366 / 156;height:auto;
  background-image:url("assets/roulette/plate-rest.png");}
.rl-bet.on{color:#0f0a02;font-weight:900;background-image:url("assets/roulette/plate-selected.png");}
.rl-bet:active{background-image:url("assets/roulette/plate-pressed.png");}
.rl-bet:disabled{opacity:.45;}
.rl-foot{position:absolute;z-index:6;left:0;right:0;bottom:2px;display:flex;align-items:center;justify-content:center;gap:8px;}
.rl-stake{display:flex;gap:5px;align-items:center;}
.rl-chip{font:inherit;font-size:11px;font-weight:900;color:#F3E7CE;background:rgba(12,9,5,.72);
  border:1px solid rgba(243,197,106,.35);border-radius:8px;padding:4px 8px;}
.rl-chip.on{background:linear-gradient(180deg,#FFE1A6,#E8A63C);color:#2a1b04;border-color:transparent;}
.rl-spin{font:inherit;font-size:14px;font-weight:900;color:#1a1206;border:0;border-radius:0;padding:0;
  width:190px;height:52px;background:transparent url("assets/roulette/spin-rest.png") no-repeat center/100% 100%;}
.rl-spin:active{background-image:url("assets/roulette/spin-press.png");transform:translateY(1px);}
.rl-spin[disabled]{opacity:.55;}
.rl-msg{position:absolute;z-index:7;top:44px;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;
  font-size:12px;font-weight:800;color:#FFE9BE;background:rgba(10,7,4,.86);border:1px solid rgba(243,197,106,.3);
  border-radius:999px;padding:4px 16px;text-shadow:0 1px 4px rgba(0,0,0,.9);}

/* shared: the cafe scene behind every game screen */
.rl-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;

var BETS = [
  { id:'red',  label:'أحمر',  pay:1 },
  { id:'black',label:'أسود',  pay:1 },
  { id:'odd',  label:'فردي',  pay:1 },
  { id:'even', label:'زوجي',  pay:1 },
  { id:'d1',   label:'1-12',  pay:2 },
  { id:'d2',   label:'13-24', pay:2 },
  { id:'d3',   label:'25-36', pay:2 }
];

var S = { el:null, host:null, ctx:null, busy:false, stake:0, bet:null, rot:0 };

function pick(){}

function injectCSS(){
  var st=document.getElementById('rl-css');
  if(!st){ st=document.createElement('style'); st.id='rl-css'; document.head.appendChild(st); }
  st.textContent = CSS;
}

function mount(host, ctx){
  injectCSS();
  S.host = host; S.ctx = ctx; S.busy = false; S.rot = 0; S.bet = S.bet || 'red';
  var old = document.querySelector('.rl-root'); if (old && old.parentNode) old.parentNode.removeChild(old);
  var root = document.createElement('div'); root.className='rl-root';

  var top = document.createElement('div'); top.className='rl-top';
  var back = document.createElement('button'); back.className='rl-back'; back.textContent='رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className='rl-name'; nm.textContent='عجلة الحظ';
  var bal = document.createElement('div'); bal.className='rl-bal';
  var bn = document.createElement('b'); bal.appendChild(document.createTextNode('الرصيد')); bal.appendChild(bn);
  var buyChip = document.createElement('button');
  buyChip.className='buy-chip';
  buyChip.textContent='شراء رصيد';
  buyChip.style.cssText='margin-inline-start:6px;border:1px solid rgba(243,197,106,.55);border-radius:10px;padding:6px 10px;background:linear-gradient(180deg,rgba(243,197,106,.92),rgba(200,150,40,.92));color:#2A1B04;font-family:inherit;font-size:11px;font-weight:900;cursor:pointer;white-space:nowrap;';
  buyChip.addEventListener('click', function(){ try { if (window.CafeGames && CafeGames.showCoins) CafeGames.showCoins(); else if (ctx && ctx.openCoins) ctx.openCoins(); } catch(e){} });
  bal.appendChild(buyChip);

  /* the badge says what actually decides the spin: the server when signed in and
     online, this device in training */
  var live = false;
  try { live = !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn() && navigator.onLine !== false); } catch(e){ live = false; }
  /* الوضع اللي اتاختار في شاشة الدخول هو اللي يحكم، مش حالة الدخول لوحدها */
  S.modeWanted = '';
  try { S.modeWanted = (ctx && ctx.mode) || ''; } catch(e){ S.modeWanted = ''; }
  if (S.modeWanted === 'practice') live = false;
  try { var st0 = Number(ctx && ctx.stake); if (st0 > 0) S.stake = st0; } catch(e){}
  var badge = document.createElement('div'); badge.className='rl-badge' + (live ? ' rl-badge-live' : ''); badge.textContent = live ? 'كوينز' : 'تدريب';
  var ver = document.createElement('span'); ver.className='rl-ver'; ver.textContent='v'+((window.CafeGames&&window.CafeGames.buildVersion)||'');
  top.appendChild(back); top.appendChild(nm); top.appendChild(ver); top.appendChild(bal); top.appendChild(badge);

  var stage = document.createElement('div'); stage.className='rl-stage';
  var unit = document.createElement('div'); unit.className='rl-unit';
  var cab = document.createElement('img'); cab.src='assets/cab-wheel.webp'; cab.alt='';
  unit.appendChild(cab);
  var face = document.createElement('div'); face.className='rl-face';
  var cv = document.createElement('canvas'); face.appendChild(cv);
  unit.appendChild(face);
  stage.appendChild(unit);

  var bets = document.createElement('div'); bets.className='rl-bets';
  BETS.forEach(function(b){
    var el2 = document.createElement('button'); el2.className='rl-bet' + (b.id===S.bet?' on':''); el2.textContent=b.label;
    el2.dataset.id = b.id;
    el2.addEventListener('click', function(){
      if (S.busy) return;
      S.bet = b.id;
      [].slice.call(bets.children).forEach(function(c){ c.className='rl-bet' + (c.dataset.id===b.id?' on':''); });
    });
    bets.appendChild(el2);
  });

  /* the stage crops the wheel at the top edge of the bet row, so the stand cannot
     show under a plate, and the offline line is lifted clear of the controls */
  document.documentElement.style.setProperty('--net-bottom', '150px');

  var foot = document.createElement('div'); foot.className='rl-foot';
  var stake = document.createElement('div'); stake.className='rl-stake';
  var LADDER = [0,50,100,200,500];
  if (LADDER.indexOf(S.stake) < 0) LADDER.push(S.stake);
  LADDER.forEach(function(v){
    var c = document.createElement('button'); c.className='rl-chip'+(v===S.stake?' on':''); c.textContent=(v?String(v):'بدون');
    c.addEventListener('click', function(){
      S.stake=v; [].slice.call(stake.children).forEach(function(x){ x.className='rl-chip'; }); c.className='rl-chip on';
    });
    stake.appendChild(c);
  });
  var spin = document.createElement('button'); spin.className='rl-spin'; spin.textContent='لف العجلة';
  spin.addEventListener('click', function(){
    /* محمد ٦:٣٩م: مفيش خصم من غير موافقة */
    if (S.stake > 0 && window.CafeGames && CafeGames.confirmSpend){ CafeGames.confirmSpend(S.stake, doSpin); return; }
    doSpin();
  });
  foot.appendChild(stake); foot.appendChild(spin);

  var msg = document.createElement('div'); msg.className='rl-msg'; msg.textContent='اختار اللي هتلعب عليه وبعدين لف';
  root.appendChild(top); root.appendChild(stage); root.appendChild(bets); root.appendChild(foot); root.appendChild(msg);
  host.appendChild(root);
  S.el=root; S.cv=cv; S.face=face; S.unit=unit; S.msg=msg; S.spinBtn=spin;
  S.badge=badge; S.balEl=bn; S.live=live;
  if (live && window.CafeBackend){
    /* the bet table and the red numbers come from the server, so the screen and the
       function that pays cannot drift */
    CafeBackend.rpc('roulette_config', {}).then(function(cfg){
      if (!cfg || !cfg.bets) return;
      cfg.bets.forEach(function(b){
        BETS.forEach(function(local){ if (local.id === b.id) local.pay = b.pay; });
      });
      if (cfg.reds) { for (var i=0;i<cfg.reds.length;i++) RED[cfg.reds[i]] = 1; }
    }).catch(function(e){ if (window.CafeWarn) CafeWarn('roulette config', e); });
  }

  layout(); draw();
  paintBalance(bn);
  return { destroy: function(){
    S.el=null;
    document.documentElement.style.removeProperty('--net-bottom');
  } };
}

function layout(){
  var st = S.el.querySelector('.rl-stage');
  var sr = st ? st.getBoundingClientRect() : S.el.getBoundingClientRect();
  var stageH = Math.max(80, sr.height);
  var stageW = sr.width || S.el.getBoundingClientRect().width;
  /* العجلة تقعد على العجلة المرسومة في شمال الطاولة، عشان شبكة الأرقام على اليمين
     تفضل ظاهرة وقابلة للدوس. المقاس مربوط بنسبة العجلة المرسومة (29% من العرض) */
  var dW = stageW * 0.30;
  var W = dW / (FACE.r * 2);
  var H = W / CAB_AR;
  if (H > stageH * 1.02){ H = stageH * 1.02; W = H * CAB_AR; }
  var fx = stageW * 0.185, fy = stageH * 0.40;
  S.unit.style.width = W+'px'; S.unit.style.height = H+'px';
  S.unit.style.transform = 'none';
  S.unit.style.left = Math.round(fx - FACE.cx * W) + 'px';
  S.unit.style.top  = Math.round(fy - FACE.cy * H) + 'px';
  S.stageH = stageH;
  var d = FACE.r * 2 * W;
  S.face.style.width = d+'px'; S.face.style.height = d+'px';
  S.face.style.left = (FACE.cx*W - d/2)+'px';
  S.face.style.top  = (FACE.cy*H - d/2)+'px';
  S.size = d;
  S.cv.width = Math.round(d*2); S.cv.height = Math.round(d*2);
}

function draw(rot){
  var cv = S.cv; if (!cv) return;
  var ctx = cv.getContext('2d');
  var size = cv.width, r = size/2;
  ctx.clearRect(0,0,size,size);
  ctx.save(); ctx.translate(r,r); ctx.rotate(rot||0);
  var seg = 2*Math.PI/ORDER.length;
  ORDER.forEach(function(n,i){
    var a0 = i*seg - Math.PI/2 - seg/2, a1 = a0+seg;
    ctx.beginPath(); ctx.moveTo(0,0); ctx.arc(0,0,r*0.985,a0,a1); ctx.closePath();
    ctx.fillStyle = (n===0) ? '#1c7a4d' : (RED[n] ? '#b3242c' : '#15181d');
    ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,.45)'; ctx.lineWidth=Math.max(1,size*0.002); ctx.stroke();
    ctx.save(); ctx.rotate(a0+seg/2);
    ctx.fillStyle='#F7EAD0'; ctx.textAlign='right'; ctx.textBaseline='middle';
    ctx.font='900 '+Math.round(size*0.036)+'px system-ui,sans-serif';
    ctx.fillText(String(n), r*0.90, 0);
    ctx.restore();
  });
  /* hub */
  ctx.beginPath(); ctx.arc(0,0,r*0.20,0,2*Math.PI);
  var g=ctx.createRadialGradient(-r*0.06,-r*0.06,r*0.02,0,0,r*0.20);
  g.addColorStop(0,'#FFE7AE'); g.addColorStop(.6,'#D8A63C'); g.addColorStop(1,'#8a5a13');
  ctx.fillStyle=g; ctx.fill();
  ctx.restore();
  /* the pointer sits at the top, outside the rotating face */
  ctx.beginPath(); ctx.moveTo(r, size*0.012); ctx.lineTo(r - size*0.030, size*0.012); ctx.lineTo(r, size*0.062);
  ctx.closePath(); ctx.fillStyle='#F3C56A'; ctx.fill();
}

function paintBalance(el){
  var v='—';
  try { if (S.ctx && S.ctx.coins && typeof S.ctx.coins.balance==='function') v=String(S.ctx.coins.balance()); } catch(e){ if (window.CafeWarn) CafeWarn('balance pill', e); }
  el.textContent = v;
}

/* the draw belongs on the server once coins are real. practice draws here and
   pays nothing: no balance is touched either way. */
function drawNumber(){
  if (S.ctx && S.ctx.coins && S.ctx.coins.drawRoulette) return S.ctx.coins.drawRoulette();
  return ORDER[Math.floor(Math.random()*ORDER.length)];
}

function uuid4(){
  try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function doSpin(){
  if (S.busy || !S.bet) return;
  S.busy = true; S.spinBtn.disabled = true; S.msg.textContent = 'العجلة بتلف...';
  sfx('tap');
  setTimeout(function(){ sfx('flip'); }, 600);
  var live = false;
  try { live = !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn() && navigator.onLine !== false); } catch(e){ live = false; }
  if (S.modeWanted === 'practice') live = false;
  if (live){
    /* الكوينز مسار فلوس: رصيد مش كفاية = رسالة واضحة، مش لفة تدريب صامتة */
    var balNow = 0;
    try { balNow = Number(S.ctx && S.ctx.coins && S.ctx.coins.balance ? S.ctx.coins.balance() : 0) || 0; } catch(e){ balNow = 0; }
    if (balNow < Number(S.stake || 0)){
      S.busy = false; S.spinBtn.disabled = false;
      S.msg.textContent = 'معندكش كوينز كافية — الرصيد ' + balNow + ' ومبلغ اللعب ' + S.stake;
      try { sfx('lose'); } catch(e){}
      return;
    }
    var spinId = uuid4();
    var attempt = function(tries){
      return CafeBackend.rpc('play_roulette', { p_bet: S.bet, p_stake: S.stake, p_spin_id: spinId })
        .then(function(res){
          if (!res || typeof res.number !== 'number') throw new Error('bad result');
          spinTo(res.number, res);
        })
        .catch(function(err){
          /* the same spin id goes back once: if the first call reached the server the
             stored pocket comes back instead of a second spin, and the player is
             charged once either way */
          if (tries < 1) return new Promise(function(r){ setTimeout(r, 800); }).then(function(){ return attempt(tries + 1); });
          if (window.CafeWarn) CafeWarn('roulette call failed', err);
          try { S.badge.textContent = 'تدريب'; S.badge.className = 'rl-badge'; } catch(e){ if (window.CafeWarn) CafeWarn('roulette badge', e); }
          try { S.msg.textContent = 'السيرفر ما ردش — اللفة دي تدريب ومفيش كوينز اتخصمت'; } catch(e){}
          spinTo(drawNumber(), null);
        });
    };
    attempt(0);
    return;
  }
  /* offline means training, and the badge has to say so rather than keep promising
     coins it cannot move */
  try { S.badge.textContent = 'تدريب'; S.badge.className = 'rl-badge'; } catch(e){ if (window.CafeWarn) CafeWarn('roulette badge', e); }
  spinTo(drawNumber(), null);
}

function spinTo(n, res){
  var idx = ORDER.indexOf(n);
  var seg = 2*Math.PI/ORDER.length;
  var start = S.rot % (2*Math.PI);
  var target = -idx*seg - 2*Math.PI*5;
  var t0 = performance.now(), dur = 3400;
  function frame(now){
    var p = Math.min(1, (now-t0)/dur);
    var e = 1 - Math.pow(1-p, 3);
    S.rot = start + (target-start)*e;
    draw(S.rot);
    if (p < 1) requestAnimationFrame(frame);
    else finish(n, res);
  }
  requestAnimationFrame(frame);
}

function sfx(n){ try { if (window.CafeAudio) window.CafeAudio.sfx(n); } catch(e){} }

function finish(n, res){
  var bet = BETS.filter(function(b){ return b.id===S.bet; })[0];
  if (res){
    /* what the server decided is what is shown */
    if (res.balance != null){
      S.balEl.textContent = (typeof fmtNum === 'function') ? fmtNum(res.balance) : String(res.balance);
      try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(res.balance); } catch(e){}
    }
    var _rlStake = Number((res.stake != null ? res.stake : S.stake) || 0);
    var _rlNet = (res.win ? Number(res.payout || 0) : 0) - _rlStake;
    S.msg.textContent = 'الرقم ' + n + ' · ' + (res.win ? ('كسبت ' + res.payout) : 'خسرت')
      + (_rlStake ? (' · صافي ' + (_rlNet >= 0 ? '+' : '−') + Math.abs(_rlNet)) : '');
    sfx(res.win ? 'win' : 'lose');
    if (res.win) setTimeout(function(){ sfx('coin'); }, 170);
    S.busy = false; S.spinBtn.disabled = false;
    return;
  }
  var win = false;
  if (bet){
    if (S.bet==='red') win = !!RED[n];
    else if (S.bet==='black') win = n!==0 && !RED[n];
    else if (S.bet==='odd') win = n!==0 && n%2===1;
    else if (S.bet==='even') win = n!==0 && n%2===0;
    else if (S.bet==='d1') win = n>=1 && n<=12;
    else if (S.bet==='d2') win = n>=13 && n<=24;
    else if (S.bet==='d3') win = n>=25 && n<=36;
  }
  S.msg.textContent = 'الرقم ' + n + ' · ' + (win ? ('كسبت ' + (bet.pay+1) + '× اللي حطيته') : 'خسرت') + ' (تدريب)';
  sfx(win ? 'win' : 'lose');
  if (win) setTimeout(function(){ sfx('coin'); }, 170);
  S.busy = false; S.spinBtn.disabled = false;
}

window.CafeGames.register({
  id: 'roulette',
  name: 'عجلة الحظ',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2"/><path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4"/></svg>',
  tagline: 'عجلة صفر واحد · لعب خارجي',
  mount: mount
});

window.RouletteGame = { pick: pick, state: S, ORDER: ORDER };
})(typeof window !== 'undefined' ? window : this);
