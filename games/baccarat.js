/* بكارات: لاعب ضد بنك، ٨ جوز ورق، قواعد السحب الرسمية. بلا فلوس ولا رهان — تجربة مهارة/تسلية. */
(function(){
'use strict';
var CSS = `
.bc-root{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;
  background:linear-gradient(rgba(10,6,3,.28),rgba(10,6,3,.44)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;
  color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bc-table{position:absolute;left:1.2%;right:1.2%;top:1.5%;bottom:1.5%;z-index:0;pointer-events:none;border-radius:34px;border:8px solid transparent;
  background:
    linear-gradient(160deg,rgba(255,255,255,.10),rgba(0,0,0,.16) 45%,rgba(0,0,0,.32)) padding-box,
    radial-gradient(120% 90% at 50% 6%,#2C8A5F 0%,#1B6B49 42%,#0F4A33 74%,#082B1E 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 24px 56px rgba(0,0,0,.6),inset 0 0 90px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.10)}
.bc-table::after{content:"";position:absolute;inset:0;border-radius:28px;opacity:.15;mix-blend-mode:overlay;
  background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,rgba(0,0,0,.07) 2px 4px)}
.bc-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:6px 14px 0}
.bc-tag{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(6,20,13,.55);border:1px solid rgba(243,197,106,.3);
  border-radius:999px;padding:3px 12px}
.bc-mid{position:relative;z-index:1;display:grid;grid-template-rows:1fr 1fr;gap:2px;padding:4px 14px;min-height:0}
.bc-side{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:0}
.bc-lbl{font:900 11px 'Tajawal',sans-serif;color:#CFE6D8;letter-spacing:.5px}
.bc-row{display:flex;align-items:center;justify-content:center;gap:6px;min-height:calc(var(--cw) * 1.3)}
.bc-card{width:var(--cw);height:calc(var(--cw)*1.4);border-radius:calc(var(--cw)*.09);position:relative;
  background:linear-gradient(160deg,#FFFDF6,#E9E2D2);border:1.5px solid rgba(0,0,0,.28);box-sizing:border-box;
  box-shadow:0 5px 12px rgba(0,0,0,.5),inset 0 2px 3px rgba(255,255,255,.6);overflow:hidden;
  animation:bcIn .26s ease-out}
@keyframes bcIn{from{transform:translateY(-14px) scale(.92);opacity:0}to{transform:none;opacity:1}}
.bc-card .bc-r{position:absolute;top:3%;right:7%;font:900 calc(var(--cw)*.30)/1 'Tajawal',sans-serif}
.bc-card .bc-s{position:absolute;top:calc(var(--cw)*.33);right:7%;font:900 calc(var(--cw)*.24)/1 'Tajawal',sans-serif}
.bc-card .bc-big{position:absolute;inset:0;display:grid;place-items:center;font:900 calc(var(--cw)*.58)/1 'Tajawal',sans-serif;opacity:.9}
.bc-card.red{color:#C4203A}.bc-card.blk{color:#1C2430}
.bc-card.back{background:linear-gradient(150deg,#1B2233,#0B0F18);border-color:rgba(255,255,255,.22)}
.bc-card.back::after{content:"";position:absolute;inset:12%;border-radius:calc(var(--cw)*.06);
  background:repeating-linear-gradient(45deg,#F3C56A 0 2px,transparent 2px 7px);opacity:.5}
.bc-total{font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(6,20,13,.6);border:1px solid rgba(243,197,106,.28);
  border-radius:999px;padding:1px 10px}
.bc-ctl{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:2px 10px 8px;flex-wrap:wrap}
.bc-btn{border:0;border-radius:12px;padding:9px 16px;font:900 12.5px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.bc-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.35);color:#F6E3B4;box-shadow:none}
.bc-btn.on{outline:2px solid #FFF3D2;outline-offset:1px}
.bc-btn:disabled{opacity:.72;filter:grayscale(.2)}
.bc-msg{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;font:900 16px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(6,16,11,.84);border:1px solid rgba(243,197,106,.4);border-radius:16px;padding:12px 22px;
  box-shadow:0 12px 34px rgba(0,0,0,.65);z-index:6;display:none}
.bc-msg.show{display:block}
.bc-msg b{color:#FFE9A8}
@media (orientation:landscape) and (max-height:560px){
  .bc-root{--cw:48px}
  .bc-btn{padding:7px 12px;font-size:11.5px}
}
@media (orientation:portrait){ .bc-root{--cw:58px} }
`;
function inject(){ if (document.getElementById('bc-css')) return; var s=document.createElement('style'); s.id='bc-css'; s.textContent=CSS; document.head.appendChild(s); }
var SUITS=['♠','♥','♦','♣'];
var S={ shoe:[], player:[], banker:[], pick:'player', busy:false, tally:{p:0,b:0,t:0}, root:null, host:null };
function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function newShoe(){
  var d=[]; for (var k=0;k<8;k++) for (var s=0;s<4;s++) for (var r=1;r<=13;r++) d.push({s:s,r:r});
  S.shoe=shuffle(d);
}
function val(c){ return c.r>=10 ? 0 : c.r; }
function total(h){ var t=0; h.forEach(function(c){ t+=val(c); }); return t%10; }
function isRed(c){ return c.s===1||c.s===2; }
function rankName(r){ return ({1:'A',11:'J',12:'Q',13:'K'})[r]||String(r); }
function cardEl(c){
  var d=document.createElement('div');
  d.className='bc-card '+(isRed(c)?'red':'blk');
  var r=document.createElement('div'); r.className='bc-r'; r.textContent=rankName(c.r);
  var s=document.createElement('div'); s.className='bc-s'; s.textContent=SUITS[c.s];
  var b=document.createElement('div'); b.className='bc-big'; b.textContent=SUITS[c.s];
  d.appendChild(r); d.appendChild(s); d.appendChild(b); return d;
}
function backEl(){ var d=document.createElement('div'); d.className='bc-card back'; return d; }
