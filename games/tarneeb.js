/* طرنيب: ٤ لاعبين في فريقين، مزايدة من ٢ لـ١٣، الحاكم بيختار الطرنيب،
   ١٣ لفّة. لعبة مهارة بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.tn-root{position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);overflow:hidden;
  background:linear-gradient(rgba(10,6,3,.28),rgba(10,6,3,.44)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;
  color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.tn-table{position:absolute;left:1.2%;right:1.2%;top:1.5%;bottom:1.5%;z-index:0;pointer-events:none;border-radius:34px;border:8px solid transparent;
  background:
    linear-gradient(160deg,rgba(255,255,255,.10),rgba(0,0,0,.16) 45%,rgba(0,0,0,.32)) padding-box,
    radial-gradient(120% 90% at 50% 6%,#2C8A5F 0%,#1B6B49 42%,#0F4A33 74%,#082B1E 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 24px 56px rgba(0,0,0,.6),inset 0 0 90px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.10)}
.tn-table::after{content:"";position:absolute;inset:0;border-radius:28px;opacity:.15;mix-blend-mode:overlay;
  background:repeating-linear-gradient(45deg,rgba(255,255,255,.07) 0 2px,rgba(0,0,0,.07) 2px 4px)}
.tn-top,.tn-mid,.tn-hand-wrap{position:relative;z-index:1}
.tn-top{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 12px 0}
.tn-seat{display:flex;align-items:center;gap:6px;background:rgba(8,20,14,.55);border:1px solid rgba(243,197,106,.22);
  border-radius:999px;padding:4px 9px 4px 5px}
.tn-seat.turn{border-color:#FFD873;box-shadow:0 0 0 2px rgba(255,216,115,.35),0 0 14px rgba(255,216,115,.35)}
.tn-ava{width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font:900 10px 'Tajawal',sans-serif;
  background:linear-gradient(180deg,#FFE9A8,#D9A03A);color:#2A1B04}
.tn-nm{font:800 10.5px 'Tajawal',sans-serif;color:#EFE0C4}
.tn-cnt{font:900 10.5px 'Tajawal',sans-serif;color:#0E1A14;background:#F3C56A;border-radius:999px;padding:1px 7px}
.tn-mid{position:relative;display:flex;align-items:center;justify-content:center;min-height:0}
.tn-trick{position:absolute;left:50%;top:32%;width:0;height:0}
.tn-play{position:absolute;width:calc(var(--cw)*.86);height:calc(var(--cw)*1.26);left:50%;top:50%;
  box-shadow:0 6px 14px rgba(0,0,0,.55)}
.tn-play.p0{transform:translate(-50%,-50%) translate(0, calc(var(--cw) * .44));z-index:4}
.tn-play.p1{transform:translate(-50%,-50%) translate(calc(var(--cw) * .62), 0);z-index:3}
.tn-play.p2{transform:translate(-50%,-50%) translate(0, calc(var(--cw) * -.44));z-index:2}
.tn-play.p3{transform:translate(-50%,-50%) translate(calc(var(--cw) * -.62), 0);z-index:3}
.tn-hcount{position:absolute;left:12px;bottom:4px;z-index:3;font:900 10.5px 'Tajawal',sans-serif;color:#CFE6D8;background:rgba(6,20,13,.5);border-radius:999px;padding:2px 9px}
.tn-hand-wrap{display:flex;flex-direction:column;gap:4px;padding:0 8px 6px}
.tn-hand{display:flex;justify-content:center;align-items:flex-end;padding:4px 0 8px}
.tn-card{width:var(--cw);height:calc(var(--cw)*1.46);border-radius:calc(var(--cw)*.09);position:relative;flex:0 0 auto;
  background:linear-gradient(160deg,#FFFDF6,#E9E2D2);border:1.5px solid rgba(0,0,0,.28);box-sizing:border-box;
  box-shadow:0 4px 10px rgba(0,0,0,.5),inset 0 2px 3px rgba(255,255,255,.55);overflow:hidden}
.tn-card .tn-r{position:absolute;top:3%;right:7%;font:900 calc(var(--cw)*.30)/1 'Tajawal',sans-serif}
.tn-card .tn-s{position:absolute;top:calc(var(--cw)*.33);right:7%;font:900 calc(var(--cw)*.24)/1 'Tajawal',sans-serif}
.tn-card .tn-big{position:absolute;inset:0;display:grid;place-items:center;font:900 calc(var(--cw)*.60)/1 'Tajawal',sans-serif;opacity:.9}
.tn-card.red{color:#C4203A}.tn-card.blk{color:#1C2430}
.tn-card.ok{box-shadow:0 0 0 2px #FFE9A8,0 6px 14px rgba(0,0,0,.55)}
.tn-card.ok:hover{transform:translateY(-8px)}
.tn-hand .tn-card{margin-left:calc(var(--cw) * -.12)}
.tn-hand .tn-card:first-child{margin-left:0}
.tn-card.back{background:linear-gradient(150deg,#1B2233,#0B0F18);border-color:rgba(255,255,255,.22)}
.tn-card.back::after{content:"";position:absolute;inset:12%;border-radius:calc(var(--cw)*.06);
  background:repeating-linear-gradient(45deg,#F3C56A 0 2px,transparent 2px 7px);opacity:.5}
.tn-ctl{display:flex;align-items:center;justify-content:center;gap:7px;padding:0 10px 8px;flex-wrap:wrap}
.tn-btn{border:0;border-radius:12px;padding:8px 14px;font:900 12px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.tn-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.35);color:#F6E3B4;box-shadow:none}
.tn-btn:disabled{opacity:.75;filter:grayscale(.15)}
.tn-msg{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);text-align:center;font:900 14px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(6,16,11,.80);border:1px solid rgba(243,197,106,.35);border-radius:14px;padding:10px 18px;
  box-shadow:0 10px 30px rgba(0,0,0,.6);z-index:6;display:none}
.tn-msg.show{display:block}
.tn-msg b{color:#FFE9A8}
.tn-toast{position:absolute;left:50%;top:8%;transform:translateX(-50%);font:900 12px 'Tajawal',sans-serif;
  color:#0E1A14;background:#FFE9A8;border-radius:999px;padding:5px 14px;opacity:0;transition:opacity .25s;z-index:7}
.tn-toast.show{opacity:1}
.tn-chip{position:absolute;right:10px;top:4px;z-index:3;font:900 11px 'Tajawal',sans-serif;color:#FFE9A8;
  background:rgba(6,20,13,.55);border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:3px 12px}
.tn-trump{position:absolute;left:10px;top:4px;z-index:3;font:900 12px 'Tajawal',sans-serif;color:#FFE9A8;
  background:rgba(6,20,13,.55);border:1px solid rgba(243,197,106,.3);border-radius:999px;padding:3px 12px}
.tn-sheet{position:absolute;inset:0;background:rgba(4,10,7,.72);display:none;place-items:center;z-index:6}
.tn-sheet.show{display:grid}
.tn-sheet-in{background:rgba(12,24,18,.97);border:1px solid rgba(243,197,106,.32);border-radius:16px;padding:14px 16px;text-align:center;max-width:92%}
.tn-sheet-t{font:900 14px 'Tajawal',sans-serif;color:#FFE9A8;margin-bottom:10px}
.tn-row{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}
.tn-suit{width:46px;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.35);font:900 22px 'Tajawal',sans-serif;
  background:rgba(255,255,255,.08);color:#FFF6E0;display:grid;place-items:center}
.tn-suit.red{color:#FF8A9B}
@media (orientation:landscape) and (max-height:560px){
  .tn-root{--cw:56px}
  .tn-btn{padding:6px 11px;font-size:11px}
}
@media (orientation:portrait){ .tn-root{--cw:58px} }
`;
function inject(){ if (document.getElementById('tn-css')) return; var s=document.createElement('style'); s.id='tn-css'; s.textContent=CSS; document.head.appendChild(s); }
var SUITS = ['♠','♥','♦','♣'];
var NAMES = ['أنت','سامي (فريقك)','منى','كريم (فريقك)'];
var TEAM = [0,1,0,1];
var S = { hands:[[],[],[],[]], turn:0, trump:-1, bid:0, bidder:-1, trick:[], tricks:[0,0], phase:'bid', passes:0, root:null, host:null, busy:false, dealer:0, tricksWon:[0,0] };
function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function rankName(r){ return ({1:'A',11:'J',12:'Q',13:'K'})[r] || String(r); }
function isRed(c){ return c.s === 1 || c.s === 2; }
function cardName(c){ return rankName(c.r) + SUITS[c.s]; }
function fresh(){
  var d=[]; for (var s=0;s<4;s++) for (var r=1;r<=13;r++) d.push({s:s,r:r});
  shuffle(d);
  S.hands=[[],[],[],[]];
  for (var i=0;i<52;i++) S.hands[i%4].push(d.pop());
  S.hands.forEach(function(h){ h.sort(function(a,b){ return a.s-b.s || b.r-a.r; }); });
  S.trump=-1; S.bid=0; S.bidder=-1; S.trick=[]; S.tricks=[0,0]; S.tricksWon=[0,0];
  S.phase='bid'; S.passes=0; S.busy=false; S.turn=(S.dealer+1)%4;
}
function cardEl(c, cls){
  var d=document.createElement('div');
  d.className='tn-card ' + (isRed(c)?'red':'blk') + (cls?' '+cls:'');
  var r=document.createElement('div'); r.className='tn-r'; r.textContent=rankName(c.r);
  var s=document.createElement('div'); s.className='tn-s'; s.textContent=SUITS[c.s];
  var b=document.createElement('div'); b.className='tn-big'; b.textContent=SUITS[c.s];
  d.appendChild(r); d.appendChild(s); d.appendChild(b);
  return d;
}
function backEl(){ var d=document.createElement('div'); d.className='tn-card back'; return d; }
function toast(t){
  var el=S.root&&S.root.querySelector('.tn-toast'); if(!el) return;
  el.textContent=t; el.classList.add('show');
  clearTimeout(toast._t); toast._t=setTimeout(function(){ el.classList.remove('show'); },1600);
}
function say(t,ms){
  var el=S.root&&S.root.querySelector('.tn-msg'); if(!el) return;
  el.innerHTML=t; el.classList.add('show');
  if(ms){ clearTimeout(say._t); say._t=setTimeout(function(){ el.classList.remove('show'); },ms); }
}
function hideSay(){ var el=S.root&&S.root.querySelector('.tn-msg'); if(el) el.classList.remove('show'); }
function render(){
  var root=S.root; if(!root) return;
  var top=root.querySelector('.tn-top'); top.innerHTML='';
  [2,1,3].forEach(function(p){
    var seat=document.createElement('div'); seat.className='tn-seat'+(S.turn===p&&!S.busy?' turn':'');
    var av=document.createElement('div'); av.className='tn-ava'; av.textContent=NAMES[p].charAt(0);
    var nm=document.createElement('div'); nm.className='tn-nm'; nm.textContent=NAMES[p];
    var cnt=document.createElement('div'); cnt.className='tn-cnt'; cnt.textContent=String(S.hands[p].length);
    seat.appendChild(av); seat.appendChild(nm); seat.appendChild(cnt); top.appendChild(seat);
  });
  var trick=root.querySelector('.tn-trick'); trick.innerHTML='';
  S.trick.forEach(function(pl){
    var el=cardEl(pl.c,'tn-play p'+pl.p);
    trick.appendChild(el);
  });
  var hand=root.querySelector('.tn-hand'); hand.innerHTML='';
  var n=S.hands[0].length;
  var availW=(root.clientWidth||window.innerWidth)*0.94;
  var cw=Math.max(30, Math.min(Math.floor(availW/(0.88*Math.max(n,1)+0.12)), Math.floor((root.clientHeight||374)*0.21), 92));
  root.style.setProperty('--cw', cw+'px');
  var lead = S.trick.length ? S.trick[0].c.s : -1;
  S.hands[0].forEach(function(c,i){
    var legal = S.phase==='play' && S.turn===0 && !S.busy && canFollow(c, lead);
    var el=cardEl(c, legal?'ok':'');
    el.onclick=function(){ humanPlay(i); };
    hand.appendChild(el);
  });
  var hc=root.querySelector('.tn-hcount'); if (hc) hc.textContent='يدك ' + S.hands[0].length + ' كارت';
  var chip=root.querySelector('.tn-chip');
  if (chip) chip.textContent='فريقك '+S.tricks[0]+' · خصمك '+S.tricks[1]+' · المزايدة '+S.bid;
  var tr=root.querySelector('.tn-trump');
  if (tr) tr.textContent = S.trump>=0 ? ('الطرنيب '+SUITS[S.trump]) : 'مفيش طرنيب';
  var ctl=root.querySelector('.tn-ctl');
  if (ctl) ctl.style.display = (S.phase==='play' && S.turn===0) ? 'none' : 'flex';
}
function canFollow(c, lead){
  if (lead < 0) return true;
  var has = S.hands[0].some(function(x){ return x.s === lead; });
  return has ? c.s === lead : true;
}
function bidSheet(){
  var sheet=S.root.querySelector('.tn-sheet'); var row=sheet.querySelector('.tn-row');
  sheet.querySelector('.tn-sheet-t').textContent='مزايدتك؟ (أعلى مزايدة '+S.bid+')';
  row.innerHTML='';
  var bPass=document.createElement('button'); bPass.className='tn-btn ghost'; bPass.textContent='باص';
  bPass.onclick=function(){ sheet.classList.remove('show'); humanBid(0); };
  row.appendChild(bPass);
  for (var v=Math.max(3,S.bid+1); v<=13; v++){
    (function(val){
      var b=document.createElement('button'); b.className='tn-btn'; b.textContent=String(val);
      b.onclick=function(){ sheet.classList.remove('show'); humanBid(val); };
      row.appendChild(b);
    })(v);
  }
  sheet.classList.add('show');
}
function suitSheet(){
  var sheet=S.root.querySelector('.tn-sheet'); var row=sheet.querySelector('.tn-row');
  sheet.querySelector('.tn-sheet-t').textContent='اختار الطرنيب';
  row.innerHTML='';
  [0,1,2,3].forEach(function(s){
    var b=document.createElement('button'); b.className='tn-suit'+(isRed({s:s})?' red':''); b.textContent=SUITS[s];
    b.onclick=function(){ sheet.classList.remove('show'); startPlay(s); };
    row.appendChild(b);
  });
  sheet.classList.add('show');
}
function humanBid(v){
  if (v===0){ toast('باص'); S.passes++; }
  else { S.bid=v; S.bidder=0; S.passes=0; toast('مزايدتك ' + v); }
  S.turn=(S.turn+1)%4;
  nextBid();
}
function botBid(p){
  var h=S.hands[p];
  var strong=0; h.forEach(function(c){ if (c.r>=12) strong+=2; else if (c.r===1) strong+=1.5; });
  var bySuit=[0,0,0,0]; h.forEach(function(c){ bySuit[c.s]++; });
  var longest=Math.max.apply(null,bySuit);
  var want=Math.round(strong*0.6 + longest*0.9);
  if (want > S.bid && want>=3 && want<=13){
    S.bid=Math.min(want,13); S.bidder=p; S.passes=0; toast(NAMES[p]+' زايد '+S.bid);
  } else { S.passes++; toast(NAMES[p]+' باص'); }
  S.turn=(S.turn+1)%4;
  nextBid();
}
function nextBid(){
  render();
  if (S.bidder>=0 && S.passes>=3){ finishBidding(); return; }
  if (S.bidder<0 && S.passes>=4){ toast('الكل باص · توزيع جديد'); setTimeout(function(){ fresh(); startBid(); },900); return; }
  if (S.turn===0){ S.busy=false; bidSheet(); return; }
  S.busy=true; setTimeout(function(){ botBid(S.turn); }, 800);
}
function finishBidding(){
  S.busy=true;
  if (S.bidder===0){ suitSheet(); return; }
  var h=S.hands[S.bidder], bySuit=[0,0,0,0];
  h.forEach(function(c){ bySuit[c.s]++; });
  var best=0; bySuit.forEach(function(n,i){ if (n>bySuit[best]) best=i; });
  toast(NAMES[S.bidder]+' حكم ' + SUITS[best]);
  startPlay(best);
}
function startPlay(trump){
  S.trump=trump; S.phase='play'; S.turn=S.bidder; S.trick=[];
  S.busy = (S.turn !== 0);
  say('<b>الطرنيب ' + SUITS[trump] + '</b><br>' + NAMES[S.bidder] + ' لازم يجيب ' + S.bid + ' لفّة', 2600);
  render();
  if (S.turn!==0) setTimeout(botLead, 900);
}
function winnerOfTrick(){
  var lead=S.trick[0].c.s, best=S.trick[0];
  S.trick.forEach(function(pl){
    var c=pl.c;
    if (c.s===best.c.s){ if (c.r>best.c.r) best=pl; }
    else if (c.s===S.trump){ if (best.c.s!==S.trump || c.r>best.c.r) best=pl; }
  });
  return best.p;
}
function endTrick(){
  var w=winnerOfTrick();
  snd('place');
  S.tricks[TEAM[w]]++;
  S.trick=[]; S.turn=w; S.busy=false;
  if (S.hands[0].length===0 && S.hands[1].length===0 && S.hands[2].length===0 && S.hands[3].length===0){ render(); endRound(); return; }
  if (w!==0){ S.busy=true; render(); setTimeout(botLead, 800); }
  else { render(); toast('لفّتك · العب'); }
}
function humanPlay(i){
  if (S.phase!=='play' || S.turn!==0 || S.busy) return;
  var lead = S.trick.length ? S.trick[0].c.s : -1;
  var c=S.hands[0][i];
  if (!c || !canFollow(c, lead)){ toast('لازم تتبع النوع ' + SUITS[lead]); return; }
  S.hands[0].splice(i,1);
  snd('deal');
  S.trick.push({p:0, c:c});
  render();
  if (S.trick.length===4){ S.busy=true; setTimeout(endTrick, 520); return; }
  S.turn=(S.turn+1)%4; S.busy=true; setTimeout(botFollow, 700);
}
function botLead(){
  var p=S.turn, h=S.hands[p]; if (!h.length) return;
  var pick=0;
  /* lead the highest card of the longest suit */
  var bySuit=[0,0,0,0]; h.forEach(function(c){ bySuit[c.s]++; });
  var best=0; bySuit.forEach(function(n,i){ if (n>bySuit[best]) best=i; });
  h.forEach(function(c,i){ if (c.s===best && c.r>h[pick].r) pick=i; });
  playBot(p, pick);
}
function botFollow(){
  var p=S.turn, h=S.hands[p]; if (!h.length) return;
  var lead=S.trick[0].c.s;
  var same=h.map(function(c,i){ return c.s===lead ? i : -1; }).filter(function(i){ return i>=0; });
  var pick;
  if (same.length){
    var cur=winnerOfTrick();
    var winning=S.trick.reduce(function(a,b){ return a; });
    var bestPl=S.trick[0];
    S.trick.forEach(function(pl){ if (pl.c.s===bestPl.c.s && pl.c.r>bestPl.c.r) bestPl=pl; else if (pl.c.s===S.trump && bestPl.c.s!==S.trump) bestPl=pl; });
    var need = bestPl.c.r;
    var beaters = same.filter(function(i){ return h[i].r>need; });
    if (TEAM[cur]===TEAM[p]) pick = same.reduce(function(a,b){ return h[a].r<h[b].r?a:b; });
    else pick = beaters.length ? beaters.reduce(function(a,b){ return h[a].r<h[b].r?a:b; }) : same.reduce(function(a,b){ return h[a].r<h[b].r?a:b; });
  } else {
    pick = h.reduce(function(a,b,idx){ return 0; }, 0);
    var low=0; h.forEach(function(c,i){ if (c.r<h[low].r) low=i; });
    pick = low;
  }
  playBot(p, pick);
}
function playBot(p, i){
  var c=S.hands[p][i]; if (!c) return;
  S.hands[p].splice(i,1);
  S.trick.push({p:p, c:c});
  render();
  if (S.trick.length===4){ S.busy=true; setTimeout(endTrick, 520); return; }
  S.turn=(S.turn+1)%4;
  S.busy=true;
  setTimeout(function(){ if (S.turn===0){ S.busy=false; render(); } else botFollow(); }, 650);
}
function endRound(){
  var bTeam=TEAM[S.bidder];
  var made=S.tricks[bTeam]>=S.bid;
  var pts=made? S.bid : -S.bid;
  snd(made ? 'win' : 'lose');
  say('<b>' + (made?'كسبتوا المزايدة':'خسرتوا المزايدة') + '</b><br>فريقك ' + S.tricks[0] + ' · خصمك ' + S.tricks[1] + '<br>النقط ' + (pts>0?'+':'') + pts, 0);
  S.phase='done'; render();
}
function mount(host){
  inject();
  S.host=host; fresh();
  var root=document.createElement('div'); root.className='tn-root'; S.root=root;
  var table=document.createElement('div'); table.className='tn-table';
  var top=document.createElement('div'); top.className='tn-top';
  var mid=document.createElement('div'); mid.className='tn-mid';
  var trick=document.createElement('div'); trick.className='tn-trick'; mid.appendChild(trick);
  var chip=document.createElement('div'); chip.className='tn-chip';
  var tr=document.createElement('div'); tr.className='tn-trump';
  var wrap=document.createElement('div'); wrap.className='tn-hand-wrap';
  var hand=document.createElement('div'); hand.className='tn-hand';
  var hcount=document.createElement('div'); hcount.className='tn-hcount';
  var ctl=document.createElement('div'); ctl.className='tn-ctl';
  var bNew=document.createElement('button'); bNew.className='tn-btn ghost'; bNew.textContent='لعبة جديدة';
  bNew.onclick=function(){ hideSay(); fresh(); startBid(); };
  ctl.appendChild(bNew);
  wrap.appendChild(hcount); wrap.appendChild(hand); wrap.appendChild(ctl);
  var msg=document.createElement('div'); msg.className='tn-msg';
  var tst=document.createElement('div'); tst.className='tn-toast';
  var sheet=document.createElement('div'); sheet.className='tn-sheet';
  var shin=document.createElement('div'); shin.className='tn-sheet-in';
  var sht=document.createElement('div'); sht.className='tn-sheet-t';
  var shrow=document.createElement('div'); shrow.className='tn-row';
  shin.appendChild(sht); shin.appendChild(shrow); sheet.appendChild(shin);
  root.appendChild(table); root.appendChild(top); root.appendChild(mid); root.appendChild(wrap);
  mid.appendChild(chip); mid.appendChild(tr); root.appendChild(msg); root.appendChild(tst); root.appendChild(sheet);
  host.appendChild(root);
  startBid();
}
function startBid(){
  S.phase='bid'; S.bid=0; S.bidder=-1; S.passes=0; S.turn=(S.dealer+1)%4;
  render();
  if (S.turn===0){ S.busy=false; bidSheet(); } else { S.busy=true; setTimeout(function(){ botBid(S.turn); }, 900); }
}
window.CafeGames.register({
  id:'tarneeb', name:'طرنيب',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><path d="M12 4l3 4a3 3 0 11-3 5 3 3 0 11-3-5z" stroke="#F3C56A" stroke-width="1.5"/><path d="M12 13v6M9 19h6" stroke="#F3C56A" stroke-width="1.5" stroke-linecap="round"/></svg>',
  tagline:'٤ لاعبين · فريقين · ١٣ لفّة',
  mount: mount
});
window.TarneebGame={state:S, fresh:fresh};
})(typeof window !== 'undefined' ? window : this);
