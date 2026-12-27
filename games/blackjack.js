/* بلاك جاك: واحد لحد 21، تلات بيوت، شيبس بألوان، وكل بيت بيتحسب لوحده.
   الشيبس بتاعة الطاولة (مش فلوس) — بتتقسم من رصيد جلسة بيبدأ 500. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.bj-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;
  background:linear-gradient(rgba(8,5,3,.28),rgba(8,5,3,.5)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;
  color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif;--cw:52px}
/* الطاولة: جوخ أخضر غامق بحرف دهبي ولمعة خفيفة */
.bj-table{position:absolute;left:1%;right:1%;top:1%;bottom:1%;z-index:0;pointer-events:none;border-radius:30px;border:7px solid transparent;
  background:
    radial-gradient(120% 90% at 50% 6%,rgba(255,255,255,.10),rgba(0,0,0,.20) 46%,rgba(0,0,0,.42)),
    radial-gradient(120% 90% at 50% 6%,#1C6B4A 0%,#14513A 44%,#0B3324 76%,#061E15 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 24px 56px rgba(0,0,0,.6),inset 0 0 90px rgba(0,0,0,.55),inset 0 2px 0 rgba(255,255,255,.10)}
.bj-top{position:relative;z-index:2;display:flex;align-items:center;gap:8px;padding:9px 150px 0 12px;flex-wrap:wrap}
.bj-tag{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(4,26,18,.78);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:3px 12px;white-space:nowrap}
.bj-tag b{color:#FFF6DE;font-size:13px}
.bj-seat{position:relative;z-index:2;display:flex;align-items:center;justify-content:center;gap:6px;padding:4px 10px 0}
.bj-row{position:relative;z-index:2;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.bj-lab{font:900 10.5px 'Tajawal',sans-serif;color:#CFEBD9;background:rgba(4,20,13,.55);border-radius:999px;padding:2px 10px}
.bj-lab b{color:#FFE9A8;font-size:12px}
.bj-hand{position:relative;display:flex;align-items:center;justify-content:center;height:calc(var(--cw) * 1.42)}
.bj-c{position:relative;width:var(--cw);height:calc(var(--cw) * 1.4);border-radius:9px;margin-left:calc(var(--cw) * -.34);transform-origin:50% 100%;animation:bjIn .22s ease-out}
.bj-c:first-child{margin-left:0}
@keyframes bjIn{from{opacity:0;transform:translateY(-12px) scale(.92)}to{opacity:1;transform:none}}
.bj-face{position:absolute;inset:0;border-radius:9px;border:1.5px solid #F5C451;overflow:hidden;background:linear-gradient(160deg,#FFFDF7,#F3EDE0 55%,#DED5C1);
  box-shadow:0 8px 16px rgba(0,0,0,.5),inset 0 0 0 1px rgba(0,0,0,.16),inset 0 2px 0 rgba(255,255,255,.8)}
.bj-corner{position:absolute;top:2px;right:4px;display:flex;flex-direction:column;align-items:center;line-height:.92}
.bj-corner .bj-r{font:900 calc(var(--cw) * .30)/1 'Tajawal',sans-serif;color:#1C2430}
.bj-corner .bj-s{font:900 calc(var(--cw) * .24)/1 'Tajawal',sans-serif;color:#1C2430}
.bj-big{position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);font:900 calc(var(--cw) * .48)/1 'Tajawal',sans-serif;color:#1C2430;opacity:.9}
.bj-face.red .bj-r,.bj-face.red .bj-s,.bj-face.red .bj-big{color:#B3242B}
.bj-back{position:absolute;inset:0;border-radius:9px;border:1.5px solid #F5C451;
  background:repeating-linear-gradient(45deg,rgba(255,255,255,.10) 0 2px,rgba(0,0,0,.12) 2px 5px),
    radial-gradient(120% 120% at 50% 0%,#1E7A54,#0C3B28 70%);
  box-shadow:inset 0 0 0 2px #D9B45C,inset 0 0 0 4px #0C3B28,inset 0 0 0 5px rgba(217,180,92,.5),0 8px 16px rgba(0,0,0,.5)}
.bj-face::after,.bj-back::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(115deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,.12) 26%,rgba(255,255,255,0) 44%,rgba(255,255,255,0) 64%,rgba(255,255,255,.22) 80%,rgba(255,255,255,.04) 100%)}
/* البيوت */
.bj-boxes{position:relative;z-index:2;flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;gap:14px;padding:2px 10px 0;max-width:1080px;margin:0 auto;width:100%}
.bj-box{position:relative;flex:1 1 0;max-width:300px;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;
  border-radius:16px;padding:4px 4px 2px;border:2px solid transparent;transition:border-color .15s,background .15s}
.bj-box.on{border-color:rgba(255,214,102,.9);background:rgba(255,214,102,.08);box-shadow:0 0 0 1px rgba(0,0,0,.3) inset,0 0 18px rgba(255,214,102,.22)}
.bj-box.off{opacity:.32}
.bj-circle{position:relative;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;
  border:2px dashed rgba(255,233,168,.55);background:radial-gradient(circle at 50% 40%,rgba(255,233,168,.14),rgba(0,0,0,.22))}
.bj-circle.filled{border-style:solid;border-color:rgba(255,233,168,.85)}
.bj-stack{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);display:flex;flex-direction:column-reverse;align-items:center}
.bj-chip{width:38px;height:38px;border-radius:50%;position:relative;margin-top:-26px;
  box-shadow:0 4px 8px rgba(0,0,0,.55),inset 0 2px 3px rgba(255,255,255,.45),inset 0 -3px 6px rgba(0,0,0,.45);
  display:grid;place-items:center;font:900 12px 'Tajawal',sans-serif;color:#FFF8E6;text-shadow:0 1px 2px rgba(0,0,0,.6)}
.bj-chip:first-child{margin-top:0}
.bj-chip.c50{background:radial-gradient(circle at 50% 38%,#E2564A,#A5271C 62%,#6E140C)}
.bj-chip.c10{background:radial-gradient(circle at 50% 38%,#4A8BF0,#1B4FB8 62%,#0C2C72)}
.bj-chip::before{content:"";position:absolute;inset:4px;border-radius:50%;border:2px dashed rgba(255,255,255,.72)}
.bj-chip::after{content:"";position:absolute;inset:11px;border-radius:50%;background:rgba(255,255,255,.14)}
.bj-bet{position:absolute;left:50%;top:-6px;transform:translateX(-50%);font:900 11.5px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);border-radius:999px;padding:1px 8px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.bj-res{font:900 12px 'Tajawal',sans-serif;border-radius:999px;padding:2px 10px;white-space:nowrap;opacity:0}
.bj-res.show{opacity:1}
.bj-res.win{background:rgba(46,160,110,.9);color:#04170E}
.bj-res.lose{background:rgba(200,58,52,.92);color:#FFF2E8}
.bj-res.push{background:rgba(243,197,106,.92);color:#2A1B04}
.bj-ctl{position:relative;z-index:40;display:flex;align-items:center;justify-content:center;gap:8px;padding:6px 10px calc(10px + env(safe-area-inset-bottom));flex-wrap:wrap;background:linear-gradient(180deg,rgba(4,14,10,0),rgba(4,14,10,.92) 40%)}
.bj-btn{border:2px solid #FFF0B8;border-radius:13px;padding:10px 18px;font:900 13px 'Tajawal',sans-serif;color:#22160A;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.bj-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.4);color:#F6E3B4;box-shadow:none}
.bj-btn[disabled]{opacity:.4}
.bj-chipbtn{border-radius:50%;width:52px;height:52px;border:2px solid rgba(255,255,255,.5);font:900 14px 'Tajawal',sans-serif;color:#FFF8E6;
  box-shadow:0 4px 10px rgba(0,0,0,.5),inset 0 2px 3px rgba(255,255,255,.4)}
.bj-chipbtn.c50{background:radial-gradient(circle at 50% 36%,#E2564A,#A5271C 64%,#6E140C)}
.bj-chipbtn.c10{background:radial-gradient(circle at 50% 36%,#4A8BF0,#1B4FB8 64%,#0C2C72)}
.bj-msg{position:relative;z-index:3;margin:2px auto 0;width:max-content;max-width:90vw;text-align:center;font:900 14px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(4,14,10,.9);border:1px solid rgba(243,197,106,.4);border-radius:13px;padding:9px 18px;
  box-shadow:0 12px 30px rgba(0,0,0,.6);z-index:8;display:none}
.bj-msg.show{display:block}
.bj-msg b{color:#FFE9A8}
@media (orientation:landscape) and (max-height:560px){ .bj-root{--cw:54px} .bj-btn{padding:8px 13px;font-size:12px} .bj-chip{width:32px;height:32px;margin-top:-22px;font-size:11px} .bj-circle{width:56px;height:56px} }
@media (orientation:portrait){ .bj-root{--cw:58px} .bj-boxes{flex-direction:column;gap:4px} .bj-box{max-width:none;flex:1 1 0} .bj-circle{width:52px;height:52px} }
`;
function inject(){ if (document.getElementById('bj-css')) return; var s=document.createElement('style'); s.id='bj-css'; s.textContent=CSS; document.head.appendChild(s); }
var SUITS=[{s:'♠',r:0},{s:'♥',r:1},{s:'♦',r:1},{s:'♣',r:0}];
var RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
var S={ shoe:[], dealer:[], boxes:[], nBoxes:1, sel:0, play:0, phase:'bet', bank:500, root:null, rounds:0, wins:0, losses:0, pushes:0 };
function val(c){ if(!c) return 0; if(c.rank==='A') return 11; if(c.rank==='J'||c.rank==='Q'||c.rank==='K') return 10; return parseInt(c.rank,10); }
function total(h){ var t=0,a=0; (h||[]).forEach(function(c){ t+=val(c); if(c.rank==='A') a++; }); while(t>21&&a>0){ t-=10; a--; } return t; }
function soft(h){ var t=0,a=0; (h||[]).forEach(function(c){ t+=val(c); if(c.rank==='A') a++; }); return a>0 && t<=21; }
function refill(){ S.shoe=[]; for(var d=0;d<6;d++){ SUITS.forEach(function(su){ RANKS.forEach(function(rk){ S.shoe.push({rank:rk,suit:su.s,red:su.r}); }); }); }
  for(var i=S.shoe.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=S.shoe[i]; S.shoe[i]=S.shoe[j]; S.shoe[j]=t; } }
function draw(){ if(S.shoe.length<20) refill(); return S.shoe.pop(); }
function blankBox(){ return { bet:0, hand:[], done:false, res:'', out:false }; }
function resetBoxes(){ S.boxes=[blankBox(),blankBox(),blankBox()]; S.sel=0; S.play=0; }
function chipsFor(bet){ var out=[], v=bet; while(v>=50 && out.length<8){ out.push(50); v-=50; } while(v>=10 && out.length<8){ out.push(10); v-=10; } return out; }
function cardEl(c,hidden){
  var d=document.createElement('div'); d.className='bj-c';
  if(hidden){ var b=document.createElement('div'); b.className='bj-back'; d.appendChild(b); return d; }
  var f=document.createElement('div'); f.className='bj-face'+(c.red?' red':'');
  var co=document.createElement('div'); co.className='bj-corner';
  var a=document.createElement('div'); a.className='bj-r'; a.textContent=c.rank;
  var s=document.createElement('div'); s.className='bj-s'; s.textContent=c.suit;
  co.appendChild(a); co.appendChild(s);
  var big=document.createElement('div'); big.className='bj-big'; big.textContent=c.suit;
  f.appendChild(co); f.appendChild(big); d.appendChild(f); return d;
}
function say(t){ var el=S.root&&S.root.querySelector('.bj-msg'); if(!el) return; el.innerHTML=t; el.classList.add('show'); }
function hideMsg(){ var el=S.root&&S.root.querySelector('.bj-msg'); if(el) el.classList.remove('show'); }
function paint(){
  var root=S.root; if(!root) return;
  var dh=root.querySelector('.bj-dealer'); dh.innerHTML='';
  S.dealer.forEach(function(c,i){ dh.appendChild(cardEl(c, S.hidden && i===1)); });
  var dl=root.querySelector('.bj-dlab');
  var shown = S.hidden ? (total(S.dealer) - val(S.dealer[1])) : total(S.dealer);
  dl.innerHTML = 'الموزّع <b>' + (S.dealer.length? shown : 0) + '</b>' + (S.hidden?' +':'');
  var bank=root.querySelector('.bj-bank'); if(bank) bank.innerHTML='الشيبس <b>'+S.bank+'</b>';
  var st=root.querySelector('.bj-score');
  if(st) st.innerHTML='جولات <b>'+S.rounds+'</b> · كسبت <b>'+S.wins+'</b> · خسرت <b>'+S.losses+'</b>'+(S.pushes?' · تعادل <b>'+S.pushes+'</b>':'');
  var wrap=root.querySelector('.bj-boxes'); wrap.innerHTML='';
  for(var i=0;i<3;i++){
    var b=S.boxes[i];
    var on = (i<S.nBoxes);
    var box=document.createElement('div'); box.className='bj-box'+(on?'':' off')+(S.phase==='play'&&on&&i===S.play?' on':'')+(S.phase==='bet'&&on&&i===S.sel?' on':'');
    var circ=document.createElement('div'); circ.className='bj-circle'+(b.bet?' filled':'');
    if(b.bet){ var bt=document.createElement('div'); bt.className='bj-bet'; bt.textContent=b.bet; circ.appendChild(bt);
      var stack=document.createElement('div'); stack.className='bj-stack';
      chipsFor(b.bet).forEach(function(v){ var ch=document.createElement('div'); ch.className='bj-chip c'+v; ch.textContent=v; stack.appendChild(ch); });
      circ.appendChild(stack);
    }
    var hand=document.createElement('div'); hand.className='bj-hand';
    b.hand.forEach(function(c){ hand.appendChild(cardEl(c,false)); });
    var lab=document.createElement('div'); lab.className='bj-lab';
    lab.innerHTML = (i===0?'إيدك':(i===1?'البيت التاني':'البيت التالت')) + (b.hand.length? ' <b>'+total(b.hand)+'</b>':'');
    var res=document.createElement('div'); res.className='bj-res'+(b.res?' show '+b.res:'');
    res.textContent = b.res==='win'?'كسبت':(b.res==='lose'?'خسرت':(b.res==='push'?'تعادل':''));
    box.appendChild(circ); box.appendChild(lab); box.appendChild(hand); box.appendChild(res);
    (function(idx){ box.addEventListener('click', function(){ if(S.phase==='bet' && idx<S.nBoxes){ S.sel=idx; paint(); } }); })(i);
    wrap.appendChild(box);
  }
  var B=S.btns||{};
  function show(k,on){ if(B[k]) B[k].style.display = on ? '' : 'none'; }
  var betPhase = S.phase==='bet', playPhase = S.phase==='play', donePhase = S.phase==='done';
  show('b1',betPhase); show('b2',betPhase); show('b3',betPhase);
  show('c50',betPhase); show('c10',betPhase); show('clr',betPhase); show('deal',betPhase);
  show('hit',playPhase); show('stand',playPhase); show('new',donePhase);
  if(B.b1){ B.b1.className='bj-btn'+(S.nBoxes===1?'':' ghost'); B.b2.className='bj-btn'+(S.nBoxes===2?'':' ghost'); B.b3.className='bj-btn'+(S.nBoxes===3?'':' ghost'); }
  if(B.deal) B.deal.disabled = totalBets()<=0 || totalBets()>S.bank;
}
function addChip(v){ if(S.phase!=='bet') return; var b=S.boxes[S.sel]; if(!b) return;
  if(S.bank - totalBets() - v < 0){ say('<b>الشيبس مش كفاية</b>'); return; }
  b.bet += v; snd('tap'); hideMsg(); paint(); }
function totalBets(){ return S.boxes.slice(0,S.nBoxes).reduce(function(a,b){ return a+(b.bet||0); },0); }
function current(){ return S.boxes[S.play]; }
function deal(){
  if(S.phase!=='bet') return;
  var bets=totalBets();
  if(bets<=0){ say('<b>حط شيبس الأول</b>'); return; }
  if(bets>S.bank){ say('<b>الشيبس مش كفاية</b>'); return; }
  S.bank -= bets; S.rounds++;
  S.dealer=[]; S.hidden=true; S.phase='play'; S.play=0; S.wins=S.wins; 
  for(var i=0;i<3;i++){ var b=S.boxes[i]; b.hand=[]; b.done=(i>=S.nBoxes); b.res=''; }
  S.dealer.push(draw()); S.dealer.push(draw());
  for(var k=0;k<3;k++){ var bx=S.boxes[k]; if(k>=S.nBoxes) continue; bx.hand=[draw(),draw()]; }
  snd('deal'); hideMsg(); advanceIfNeeded(); paint();
  if(S.phase==='play' && S.boxes[S.play] && total(S.boxes[S.play].hand)===21){ S.boxes[S.play].done=true; advanceIfNeeded(); paint(); }
}
function advanceIfNeeded(){
  while(S.play<S.nBoxes && S.boxes[S.play].done) S.play++;
  if(S.play>=S.nBoxes) settle();
}
function hit(){ if(S.phase!=='play') return; var b=current(); if(!b||b.done) return;
  b.hand.push(draw()); snd('draw');
  var t=total(b.hand);
  if(t>21){ b.done=true; snd('lose'); advanceIfNeeded(); }
  else if(t===21){ b.done=true; advanceIfNeeded(); }
  paint(); }
function stand(){ if(S.phase!=='play') return; var b=current(); if(!b||b.done) return;
  b.done=true; snd('tap'); advanceIfNeeded(); paint(); }
function settle(){
  S.hidden=false; S.phase='done';
  var guard=0; while(total(S.dealer)<17 && guard++<12) S.dealer.push(draw());
  var d=total(S.dealer), won=0, lost=0, push=0;
  for(var i=0;i<S.nBoxes;i++){
    var b=S.boxes[i], p=total(b.hand);
    if(p>21){ b.res='lose'; lost++; }
    else if(d>21){ b.res='win'; S.bank += b.bet*2; won++; }
    else if(p>d){ b.res='win'; S.bank += b.bet*2; won++; }
    else if(p===d){ b.res='push'; S.bank += b.bet; push++; }
    else { b.res='lose'; lost++; }
  }
  S.wins+=won; S.losses+=lost; S.pushes+=push;
  snd(won?'win':'lose');
  var head = won>lost ? '<b>كسبت '+won+' بيت</b>' : (won<lost ? '<b>خسرت '+lost+' بيت</b>' : (won? '<b>بيت كسب وبيت خسر</b>' : '<b>تعادل</b>'));
  say(head + (d>21 ? ' · الموزّع زاد عن 21 ('+d+')' : ' · الموزّع '+d));
  paint();
}
function mount(host){
  inject(); refill(); S.bank=500; S.rounds=0; S.wins=0; S.losses=0; S.pushes=0; S.dealer=[]; S.hidden=true;
  S.phase='bet'; S.nBoxes=1; resetBoxes();
  var root=document.createElement('div'); root.className='bj-root'; S.root=root;
  var table=document.createElement('div'); table.className='bj-table';
  var top=document.createElement('div'); top.className='bj-top';
  var t1=document.createElement('div'); t1.className='bj-tag'; t1.innerHTML='بلاك جاك · <b>21</b>';
  var bank=document.createElement('div'); bank.className='bj-tag bj-bank'; bank.innerHTML='الشيبس <b>500</b>';
  var sc=document.createElement('div'); sc.className='bj-tag bj-score'; sc.innerHTML='جولات <b>0</b> · كسبت <b>0</b> · خسرت <b>0</b>';
  top.appendChild(t1); top.appendChild(bank); top.appendChild(sc);
  var dRow=document.createElement('div'); dRow.className='bj-row';
  var dLab=document.createElement('div'); dLab.className='bj-lab bj-dlab'; dLab.innerHTML='الموزّع <b>0</b>';
  var dHand=document.createElement('div'); dHand.className='bj-hand bj-dealer';
  dRow.appendChild(dLab); dRow.appendChild(dHand);
  var boxes=document.createElement('div'); boxes.className='bj-boxes';
  var ctl=document.createElement('div'); ctl.className='bj-ctl';
  S.btns={};
  (function(){
    function mk(key,cls,label,fn){ var b=document.createElement('button'); b.className=cls; b.textContent=label; b.onclick=fn; ctl.appendChild(b); S.btns[key]=b; return b; }
    mk('b1','bj-btn','1 بيت',function(){ S.nBoxes=1; if(S.sel>0)S.sel=0; paint(); });
    mk('b2','bj-btn','2 بيت',function(){ S.nBoxes=2; if(S.sel>1)S.sel=0; paint(); });
    mk('b3','bj-btn','3 بيت',function(){ S.nBoxes=3; paint(); });
    mk('c50','bj-chipbtn c50','50',function(){ addChip(50); });
    mk('c10','bj-chipbtn c10','10',function(){ addChip(10); });
    mk('clr','bj-btn ghost','امسح',function(){ S.boxes[S.sel].bet=0; paint(); });
    mk('deal','bj-btn','وزّع',deal);
    mk('hit','bj-btn','اسحب',hit);
    mk('stand','bj-btn ghost','قف',stand);
    mk('new','bj-btn','جولة تانية',function(){ S.phase='bet'; resetBoxes(); hideMsg(); paint(); });
  })();
  var msg=document.createElement('div'); msg.className='bj-msg';
  root.appendChild(table); root.appendChild(top); root.appendChild(dRow); root.appendChild(boxes); root.appendChild(msg); root.appendChild(ctl);
  host.appendChild(root);
  paint();
}
window.CafeGames.register({
  id:'blackjack', name:'بلاك جاك',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="7.5" y="4" width="9" height="13" rx="1.6" stroke="#F3C56A" stroke-width="1.5"/><path d="M9.5 8.5h5M9.5 11.5h5M9.5 14.5h3" stroke="#F3C56A" stroke-width="1.3" stroke-linecap="round"/><path d="M5.5 7v11.5a2 2 0 002 2h6" stroke="#F3C56A" stroke-width="1.3" stroke-linecap="round"/></svg>',
  tagline:'21 · تلات بيوت · شيبس',
  mount: mount
});
window.BlackjackGame={state:S, deal:deal, hit:hit, stand:stand, addChip:addChip, paint:paint};
})(typeof window !== 'undefined' ? window : this);
