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
.ap-root{position:absolute;inset:0;overflow:hidden;font-family:inherit;color:#F3E7CE;
  background:#0b0805 url("assets/apples-table.webp") center/100% 100% no-repeat;}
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
.ap-apple{position:absolute;cursor:pointer;transition:transform .16s ease,opacity .2s ease;
  filter:drop-shadow(0 8px 10px rgba(0,0,0,.45));}
.ap-apple img{width:100%;height:100%;display:block;}
.ap-apple.gone{opacity:0;transform:translateY(-8px) scale(.9);pointer-events:none;}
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
  var top = document.createElement('div'); top.className='ap-top';
  var back = document.createElement('button'); back.className='ap-back'; back.textContent='رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var nm = document.createElement('div'); nm.className='ap-name'; nm.textContent='التفاح';
  var bal = document.createElement('div'); bal.className='ap-bal';
  var bn = document.createElement('b'); bal.appendChild(document.createTextNode('الرصيد')); bal.appendChild(bn);
  var badge = document.createElement('div'); badge.className='ap-badge'; badge.textContent='تدريب';
  var ver = document.createElement('span'); ver.className='ap-ver'; ver.textContent='v'+((window.CafeGames&&window.CafeGames.buildVersion)||'');
  top.appendChild(back); top.appendChild(nm); top.appendChild(ver); top.appendChild(bal); top.appendChild(badge);

  var stage = document.createElement('div'); stage.className='ap-stage';
  var apples = [];
  for (var i=0;i<5;i++){
    var a = document.createElement('div'); a.className='ap-apple'; a.dataset.idx=i;
    var im = document.createElement('img'); im.src='assets/apples-red.webp'; im.alt='';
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
    b.addEventListener('click', function(){ S.stake=v; [].slice.call(stake.children).forEach(function(x){x.className='ap-chip';}); b.className='ap-chip on'; });
    stake.appendChild(b);
  });
  var stop = document.createElement('button'); stop.className='ap-go ghost'; stop.textContent='اقبض'; stop.disabled=true;
  stop.addEventListener('click', collect);
  var go = document.createElement('button'); go.className='ap-go'; go.textContent='ابدأ';
  go.addEventListener('click', newRound);
  foot.appendChild(stake); foot.appendChild(stop); foot.appendChild(go);

  var msg = document.createElement('div'); msg.className='ap-msg'; msg.textContent='دوس ابدأ · واحدة فيهم منوّرة';
  root.appendChild(top); root.appendChild(stage); root.appendChild(pot); root.appendChild(foot); root.appendChild(msg);
  host.appendChild(root);
  S.el=root; S.apples=apples; S.msg=msg; S.go=go; S.stop=stop; S.pot=pot; S.potNum=potNum;

  layout(); paintBalance(bn);
  return { destroy: function(){ S.el=null; } };
}

function layout(){
  var r = S.el.getBoundingClientRect(), W = r.width, H = r.height;
  S.scale = H/900; S.W = W; S.H = H;
  var size = APPLE_AT_1600 * (W/1600) * 1.55;
  S.size = size;
  var baseY = T.feltY1 * H - size*0.10;
  S.apples.forEach(function(a, i){
    a.style.width = size+'px'; a.style.height = size+'px';
    a.style.left = (CX[i]*W - size/2)+'px';
    a.style.top = (baseY - size)+'px';
  });
  if (S.pot){ S.pot.style.top = Math.max(70, baseY - size - 58) + 'px'; }
  S.footTop = (T.woodTop*H + 26);
  S.go.parentNode.style.top = S.footTop+'px';
  S.msg.style.top = '42px';
}

function paintBalance(el){
  var v='—';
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
    a.classList.remove('gone');
    a.querySelector('img').src = 'assets/apples-red.webp';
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
  a.querySelector('img').src = 'assets/apples-' + S.kinds[idx] + (lit ? '-lit' : '') + '.webp';
  if (lit){
    S.phase = 'done';
    if (S.pot) S.pot.classList.remove('on');
    S.msg.textContent = 'طلعت المنوّرة · ضاع اللي في الجولة (تدريب)';
    S.collected = 0;
    S.stop.disabled = true; S.go.disabled = false;
    return;
  }
  S.picked++;
  S.collected = Math.round(S.stake * POTS[Math.min(S.picked, POTS.length)-1]);
  setTimeout(function(){ a.classList.add('gone'); a.style.opacity='0'; a.style.transform='translateY(-8px) scale(.86)'; }, 420);
  if (S.pot){ S.potNum.textContent = String(S.collected); S.pot.classList.add('on'); }
  S.stop.disabled = false; S.go.disabled = false;
  S.stop.className = 'ap-go'; S.go.className = 'ap-go ghost';
  S.msg.textContent = 'تفاحة تانية تكمّل • أو اقبض (تدريب)';
  if (S.picked >= 4){
    S.phase='done'; S.stop.disabled = true; S.go.disabled = false;
    if (S.pot){ S.potNum.textContent = String(S.collected); S.pot.classList.add('on'); }
    S.msg.textContent = 'خلصت التفاحات · قبضت ' + S.collected + ' (تدريب)';
  }
}

function collect(){
  if (S.phase !== 'pick' || !S.collected) return;
  S.phase='done';
  if (S.pot){ S.potNum.textContent = String(S.collected); S.pot.classList.add('on'); }
  S.msg.textContent = 'قبضت ' + S.collected + ' (تدريب)';
  S.stop.disabled = true; S.go.disabled = false;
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
