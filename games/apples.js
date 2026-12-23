/* apples.js - five apples on the oak table, exactly one lit. the player picks
   one at a time: a plain apple pays its value into the round, the lit apple
   ends the round and takes the round's coins back. deeper picks pay more.
   practice only: nothing here touches a balance. */
(function(){
if (!window.CafeGames) return;

/* measured off apples-table.png (1600x900) */
var T = { feltX0:0.061, feltX1:0.938, feltY0:0.074, feltY1:0.761, woodTop:0.768 };
var CX = [237/1600, 517/1600, 798/1600, 1079/1600, 1359/1600];
var APPLE_AT_1600 = 120;          /* a 512 apple drawn at 120 in the 154 cell */

var KINDS = ['red','green','gold'];
/* the pot after 1, 2, 3 and 4 plain apples, as a multiple of the stake.
   the lit apple takes the whole pot. see the EV table in the report. */
var POTS = [1.2, 1.6, 2.4, 4.8];

var CSS = `
.ap-mat{position:absolute;left:6px;right:6px;top:4px;border-radius:34px;overflow:hidden;z-index:0;
  filter:brightness(1.10) saturate(1.16);
  background:url("assets/fruit/orchard.webp") center/100% 100% no-repeat;
  box-shadow:0 24px 44px -16px rgba(0,0,0,.92),0 10px 18px rgba(0,0,0,.5),
             inset 0 0 0 1px rgba(243,197,106,.16),inset 0 -22px 34px rgba(0,0,0,.35);}

/* the felt fills the screen and the wooden edge sits under the controls: the table
   is the screen, not a picture with a frame around it. the art file is only the
   surface layer, so a new table image drops in without touching the layout. */
.ap-root{position:absolute;inset:0;overflow:hidden;font-family:inherit;color:#F3E7CE;
  background:
    repeating-linear-gradient(90deg,#2e1c10 0 84px,#251508 84px 88px,#372310 88px 172px,#1f1207 172px 176px),
    radial-gradient(120% 70% at 50% 12%,rgba(255,236,190,.10),rgba(0,0,0,0) 58%),
    radial-gradient(130% 100% at 50% 58%,rgba(0,0,0,0) 46%,rgba(0,0,0,.55) 100%),
    #251508;
    #2a1a0d;}
.ap-felt{position:absolute;inset:0;z-index:1;pointer-events:none;opacity:.22;
  background-image:radial-gradient(rgba(255,255,255,.09) 1px,rgba(0,0,0,0) 1px);background-size:3px 3px;}
.ap-stitch{position:absolute;z-index:1;pointer-events:none;border:2px dashed rgba(243,197,106,.20);border-radius:20px;}
.ap-apron{position:absolute;left:0;right:0;bottom:0;z-index:5;pointer-events:none;
  border-top:2px solid rgba(126,84,42,.95);
  background:
    linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,0) 34%),
    repeating-linear-gradient(90deg,#2a1a0e 0 7px,#33200f 7px 15px,#231307 15px 23px),
    #2a1a0e;
  box-shadow:0 -18px 30px rgba(0,0,0,.62),inset 0 2px 0 rgba(243,197,106,.28);}
.ap-top{position:absolute;z-index:6;top:0;left:0;right:0;height:40px;display:flex;align-items:center;gap:10px;padding:0 16px;box-sizing:border-box;}
.ap-name{font-size:14px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.9);}
.ap-bal{margin-inline-start:auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;
  background:rgba(12,9,5,.72);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:4px 10px;}
.ap-bal b{color:#F3C56A;font-size:13px;}
.ap-ver{font-size:10px;font-weight:800;opacity:.62;color:#F3E7CE;margin-inline-start:2px;}
.ap-badge{font-size:10.5px;font-weight:900;color:#0d0a06;background:#F3C56A;border-radius:999px;padding:4px 9px;}
.ap-back{background:rgba(20,14,8,.72);border:1px solid rgba(243,197,106,.4);color:#F3E7CE;border-radius:10px;
  padding:6px 12px;font:inherit;font-size:12px;font-weight:800;}
.ap-stage{position:absolute;inset:0;z-index:2;}
.ap-apple{position:absolute;cursor:pointer;transition:transform .22s cubic-bezier(.3,1.3,.5,1),opacity .3s ease;
  filter:drop-shadow(0 8px 10px rgba(0,0,0,.45));}
.ap-apple img{width:100%;height:100%;display:block;position:relative;}
/* a contact shadow on the felt, so the fruit sits on the table instead of floating */
.ap-apple::before{content:"";position:absolute;left:13%;right:13%;bottom:-3%;height:17%;border-radius:50%;
  background:radial-gradient(closest-side,rgba(0,0,0,.52),rgba(0,0,0,0));}
.ap-apple.pick{transform:translateY(-14px) scale(1.10);}
.ap-apple.gone{opacity:0;transform:translateY(-40px) scale(.55);pointer-events:none;}
.ap-apple.lit{animation:apl .46s ease-in-out;}
@keyframes apl{0%,100%{transform:translateY(0) rotate(0)}20%{transform:translateY(-10px) rotate(-7deg)}45%{transform:translateY(0) rotate(6deg)}70%{transform:translateY(-6px) rotate(-3deg)}}
.ap-apple.shadow{filter:drop-shadow(0 0 14px rgba(255,214,130,.95)) drop-shadow(0 8px 10px rgba(0,0,0,.45));}
.ap-val{position:absolute;font-size:12px;font-weight:900;color:#1a1206;background:linear-gradient(180deg,#FFE1A6,#E8A63C);
  border-radius:999px;padding:2px 9px;transform:translateX(-50%);box-shadow:0 3px 8px rgba(0,0,0,.5);}
.ap-foot{position:absolute;z-index:6;left:0;right:0;display:flex;align-items:center;justify-content:center;gap:10px;}
.ap-stake{display:flex;gap:5px;align-items:center;}
.ap-chip{font:inherit;font-size:11px;font-weight:900;color:#F3E7CE;background:rgba(12,9,5,.72);
  border:1px solid rgba(243,197,106,.35);border-radius:8px;padding:4px 9px;}
.ap-chip.on{background:linear-gradient(180deg,#FFE1A6,#E8A63C);color:#2a1b04;border-color:transparent;}
.ap-go{font:inherit;font-size:13px;font-weight:900;color:#1a1206;border:0;border-radius:12px;padding:8px 20px;
  background:linear-gradient(180deg,#FFE1A6,#E8A63C);box-shadow:0 5px 0 #8a5a13,0 10px 18px rgba(0,0,0,.55);}
.ap-go.ghost{background:rgba(14,10,6,.85);color:#F3E7CE;box-shadow:0 4px 0 rgba(0,0,0,.6);border:1px solid rgba(243,197,106,.35);}
.ap-go[disabled]{opacity:.45;}
.ap-pot{position:absolute;z-index:5;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;pointer-events:none;opacity:0;transition:opacity .18s ease;}
.ap-pot.on{opacity:1;}
.ap-pot-lbl{font-size:11px;font-weight:800;letter-spacing:.3px;color:rgba(243,197,106,.82);text-shadow:0 1px 4px rgba(0,0,0,.9);}
.ap-pot-num{font-family:'Tajawal','Cairo',sans-serif;font-size:40px;font-weight:900;line-height:1;color:#FFE9BE;text-shadow:0 2px 0 #8a5a13,0 6px 18px rgba(0,0,0,.85);}
.ap-msg{position:absolute;z-index:7;top:42px;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;
  font-size:12px;font-weight:800;color:#FFE9BE;background:rgba(10,7,4,.86);border:1px solid rgba(243,197,106,.3);
  border-radius:999px;padding:4px 16px;text-shadow:0 1px 4px rgba(0,0,0,.9);}

/* shared: the cafe scene behind every game screen */
.ap-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
`;

var S = { el:null, ctx:null, stake:50, phase:'idle', picked:0, litAt:2, collected:0, kinds:[] };

function injectCSS(){
  var st=document.getElementById('ap-css');
  if(!st){ st=document.createElement('style'); st.id='ap-css'; st.appendChild(document.createTextNode('')); document.head.appendChild(st); }
  st.textContent = CSS;
}

function mount(host, ctx){
  injectCSS();
  S.ctx = ctx; S.picked = 0; S.collected = 0; S.phase = 'idle';
  var root = document.createElement('div'); root.className='ap-root';
  var mat = document.createElement('div'); mat.className='ap-mat'; root.appendChild(mat);
  var felt = document.createElement('div'); felt.className='ap-felt'; mat.appendChild(felt);
  var stitch = document.createElement('div'); stitch.className='ap-stitch'; root.appendChild(stitch);
  var apron = document.createElement('div'); apron.className='ap-apron'; root.appendChild(apron);
  var top = document.createElement('div'); top.className='ap-top';
  var back = document.createElement('button'); back.className='ap-back'; back.textContent='رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className='ap-name'; nm.textContent='التفاح';
  var bal = document.createElement('div'); bal.className='ap-bal';
  var bn = document.createElement('b'); bal.appendChild(document.createTextNode('الرصيد')); bal.appendChild(bn);
  var buyChip = document.createElement('button');
  buyChip.className='buy-chip';
  buyChip.textContent='شراء رصيد';
  buyChip.style.cssText='margin-inline-start:6px;border:1px solid rgba(243,197,106,.55);border-radius:10px;padding:6px 10px;background:linear-gradient(180deg,rgba(243,197,106,.92),rgba(200,150,40,.92));color:#2A1B04;font-family:inherit;font-size:11px;font-weight:900;cursor:pointer;white-space:nowrap;';
  buyChip.addEventListener('click', function(){ try { if (window.CafeGames && CafeGames.showCoins) CafeGames.showCoins(); else if (ctx && ctx.openCoins) ctx.openCoins(); } catch(e){} });
  bal.appendChild(buyChip);

  var badge = document.createElement('div'); badge.className='ap-badge'; badge.textContent='تدريب';
  var ver = document.createElement('span'); ver.className='ap-ver'; ver.textContent='v'+((window.CafeGames&&window.CafeGames.buildVersion)||'');
  top.appendChild(back); top.appendChild(nm); top.appendChild(ver); top.appendChild(bal); top.appendChild(badge);

  var stage = document.createElement('div'); stage.className='ap-stage';
  var apples = [];
  for (var i=0;i<5;i++){
    var a = document.createElement('div'); a.className='ap-apple'; a.dataset.idx=i;
    var im = document.createElement('img'); im.src='assets/fruit/apple-big.webp'; im.alt='';
    a.appendChild(im);
    a.addEventListener('click', function(){ onPick(Number(this.dataset.idx)); });
    stage.appendChild(a); apples.push(a);
  }

  var pot = document.createElement('div'); pot.className='ap-pot';
  var potLbl = document.createElement('div'); potLbl.className='ap-pot-lbl'; potLbl.textContent='الجولة فيها';
  var potNum = document.createElement('div'); potNum.className='ap-pot-num'; potNum.textContent='0';
  pot.appendChild(potLbl); pot.appendChild(potNum);

  var foot = document.createElement('div'); foot.className='ap-foot';
  var stake = document.createElement('div'); stake.className='ap-stake';
  [50,75,100].forEach(function(v){
    var b=document.createElement('button'); b.className='ap-chip'+(v===S.stake?' on':''); b.textContent=String(v);
    b.addEventListener('click', function(){ sfx('tap'); S.stake=v; [].slice.call(stake.children).forEach(function(x){x.className='ap-chip';}); b.className='ap-chip on'; });
    stake.appendChild(b);
  });
  var stop = document.createElement('button'); stop.className='ap-go ghost'; stop.textContent='اقبض'; stop.disabled=true;
  stop.addEventListener('click', collect);
  var go = document.createElement('button'); go.className='ap-go'; go.textContent='ابدأ';
  go.addEventListener('click', function(){ sfx('tap'); newRound(); });
  foot.appendChild(stake); foot.appendChild(stop); foot.appendChild(go);

  var msg = document.createElement('div'); msg.className='ap-msg'; msg.textContent='دوس ابدأ · واحدة فيهم منوّرة';
  root.appendChild(top); root.appendChild(stage); root.appendChild(pot); root.appendChild(foot); root.appendChild(msg);
  host.appendChild(root);
  S.el=root; S.apples=apples; S.msg=msg; S.go=go; S.stop=stop; S.pot=pot; S.potNum=potNum;
  S.foot=foot; S.mat=mat; S.apron=apron; S.stitch=stitch;

  layout(); paintBalance(bn);
  return { destroy: function(){ S.el=null; } };
}

function layout(){
  var r = S.el.getBoundingClientRect(), W = r.width, H = r.height;
  var portrait = H >= W;
  var footH = portrait ? 104 : 92;
  var playTop = 84, playBottom = H - footH;
  S.W = W; S.H = H;
  /* five apples share the width, evenly spaced from edge to edge, and they sit in
     a shallow arc so the row reads as fruit laid out on a table */
  /* five apples in two rows, three over two. one row of five caps every apple at a
     fifth of the screen width, which is what made them look like decorations on an
     empty table; two rows double the size each one can be drawn at */
  var size = Math.min(W * (portrait ? 0.262 : 0.15), (playBottom - playTop) * 0.28);
  S.size = size;
  var rowA = playTop + (playBottom - playTop) * 0.40;
  var rowB = playTop + (playBottom - playTop) * 0.66;
  var xs = [ W/2 - size*1.02, W/2, W/2 + size*1.02, W/2 - size*0.51, W/2 + size*0.51 ];
  S.apples.forEach(function(a, i){
    a.style.width = size+'px'; a.style.height = size+'px';
    a.style.left = (xs[i] - size/2)+'px';
    a.style.top = ((i < 3 ? rowA : rowB) - size/2)+'px';
  });
  S.potTop = rowA - size*0.5 - 58;
  if (S.pot){ S.pot.style.top = Math.max(62, S.potTop) + 'px'; }
  if (S.foot){ S.foot.style.top = (H - footH) + 'px'; S.foot.style.height = footH+'px'; }
  if (S.apron) S.apron.style.height = footH+'px';
  if (S.mat) S.mat.style.bottom = (footH - 4) + 'px';
  if (S.stitch){ S.stitch.style.left='10px'; S.stitch.style.right='10px'; S.stitch.style.top='70px'; S.stitch.style.bottom=(footH+8)+'px'; }
  S.msg.style.top = '44px';
}

function sfx(n){ try { if (window.CafeAudio) window.CafeAudio.sfx(n); } catch(e){} }

function paintBalance(el){
  var v='-';
  try { if (S.ctx && S.ctx.coins && typeof S.ctx.coins.balance==='function') v=String(S.ctx.coins.balance()); } catch(e){ if (window.CafeWarn) CafeWarn('balance pill', e); }
  el.textContent = v;
}

/* the placement belongs on the server once coins are real */
function placeLit(){
  if (S.ctx && S.ctx.coins && S.ctx.coins.placeApplesLit) return S.ctx.coins.placeApplesLit();
  return Math.floor(Math.random()*5);
}

function newRound(){
  S.litAt = placeLit();
  S.picked = 0; S.collected = 0; S.phase = 'pick';
  S.kinds = [];
  S.apples.forEach(function(a, i){
    S.kinds[i] = 'red';
    a.classList.remove('gone','pick','lit','shadow');
    a.querySelector('img').src = 'assets/apples-red.png';
    var v = a.querySelector('.ap-val'); if (v) v.remove();
    a.style.opacity = '1'; a.style.transform = 'none';
  });
  if (S.pot){ S.pot.classList.remove('on'); S.potNum.textContent = '0'; }
  S.msg.textContent = 'اختار تفاحة · واحدة بس منوّرة';
  S.go.textContent = 'من الأول'; S.go.disabled = true;
  S.stop.disabled = true;
  S.stop.className = 'ap-go ghost'; S.go.className = 'ap-go';
}

function onPick(idx){
  if (S.phase !== 'pick') return;
  var a = S.apples[idx];
  if (!a || a.classList.contains('gone')) return;
  var lit = (idx === S.litAt);
  /* one apple drawing for every pick: the lit one is the same fruit lit up, which
     is what the glow class says, so a missing lit file can never fall back to a
     different apple */
  a.querySelector('img').src = 'assets/apples-red.png';
  if (lit){
    S.phase = 'done';
    a.classList.add('lit');
    setTimeout(function(){ a.classList.add('shadow'); }, 240);
    sfx('lose');
    if (S.pot) S.pot.classList.remove('on');
    S.msg.textContent = 'طلعت المنوّرة · ضاع اللي في الجولة (تدريب)' + netTxt(0);
    S.collected = 0;
    S.stop.disabled = true; S.go.disabled = false;
    return;
  }
  S.picked++;
  S.collected = Math.round(S.stake * POTS[Math.min(S.picked, POTS.length)-1]);
  sfx('pick');
  /* the apple lifts, shows what it is worth, then flies to the pot counter, so the
     number that changes is visibly the apple that was just picked */
  a.classList.add('pick');
  setTimeout(function(){
    a.classList.remove('pick');
    a.classList.add('gone');
  }, 300);
  if (S.pot){ countPot(S.collected); S.pot.classList.add('on'); }
  S.stop.disabled = false; S.go.disabled = false;
  S.stop.className = 'ap-go'; S.go.className = 'ap-go ghost';
  S.msg.textContent = 'تفاحة تانية تكمّل • أو اقبض (تدريب)';
  if (S.picked >= 4){
    S.phase='done'; S.stop.disabled = true; S.go.disabled = false;
    if (S.pot){ S.potNum.textContent = String(S.collected); S.pot.classList.add('on'); }
    S.msg.textContent = 'خلصت التفاحات · قبضت ' + S.collected + ' (تدريب)' + netTxt(S.collected);
  }
}

/* net, not the gross: the same line the slots show, so every game answers
   «كسبت كام فعلاً» and not only «قبضت كام» */
function netTxt(got){
  var stake = Number(S.stake || 0);
  if (!stake) return '';
  var net = Number(got || 0) - stake;
  return ' · صافي ' + (net >= 0 ? '+' : '−') + Math.abs(net);
}

function collect(){
  if (S.phase !== 'pick' || !S.collected) return;
  S.phase='done';
  sfx('coin');
  if (S.pot){ countPot(S.collected); S.pot.classList.add('on'); }
  S.msg.textContent = 'قبضت ' + S.collected + ' (تدريب)' + netTxt(S.collected);
  S.stop.disabled = true; S.go.disabled = false;
}

/* the pot counts up instead of jumping: the eye follows the number it earned */
function countPot(to){
  if (!S.potNum) return;
  var from = Number(S.potNum.textContent) || 0;
  if (to <= from){ S.potNum.textContent = String(to); return; }
  var t0 = Date.now(), dur = 420;
  (function tick(){
    var k = Math.min(1, (Date.now() - t0) / dur);
    S.potNum.textContent = String(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 2))));
    if (k < 1) requestAnimationFrame(tick);
  })();
}

window.CafeGames.register({
  id: 'apples',
  name: 'التفاح',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M12 7c-1.6-1.4-4.6-1.2-6 1.2-1.7 2.9-.3 7.6 2 10.2 1.1 1.2 2.6 1.4 4 .6 1.4.8 2.9.6 4-.6 2.3-2.6 3.7-7.3 2-10.2-1.4-2.4-4.4-2.6-6-1.2z"/><path d="M12 7c0-1.8.8-3 2.4-3.6"/></svg>',
  tagline: 'خمس تفاحات · واحدة منوّرة',
  mount: mount
});

window.ApplesGame = { state: S };
})(typeof window !== 'undefined' ? window : this);
