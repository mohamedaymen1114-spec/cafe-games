/* بلاك جاك: 21 بلا فلوس. الموزّع بياخد لحد 17، إنت اسحب أو قف. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.bj-root{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) minmax(0,1.08fr) auto;overflow:hidden;
  background:linear-gradient(rgba(10,6,3,.24),rgba(10,6,3,.42)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;
  color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bj-table{position:absolute;left:1.2%;right:1.2%;top:1.5%;bottom:1.5%;z-index:0;pointer-events:none;display:flex;align-items:center;justify-content:center;border-radius:34px;border:8px solid transparent;
  background:
    linear-gradient(160deg,rgba(255,255,255,.10),rgba(0,0,0,.16) 45%,rgba(0,0,0,.34)) padding-box,
    radial-gradient(120% 90% at 50% 8%,#3F6BE8 0%,#2A4FC4 42%,#1B338F 74%,#0E1F63 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 24px 56px rgba(0,0,0,.6),inset 0 0 90px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.10)}
.bj-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:flex-start;gap:8px;padding:10px 152px 0 12px;flex-wrap:wrap}
.bj-tag{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(10,24,60,.72);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:3px 12px;white-space:nowrap}
.bj-row{position:relative;z-index:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.bj-lab{font:900 11px 'Tajawal',sans-serif;color:#CFEBD9;background:rgba(6,20,13,.5);border-radius:999px;padding:2px 11px;letter-spacing:.3px}
.bj-lab b{color:#FFE9A8;font-size:12px}
.bj-hand{position:relative;display:flex;align-items:center;justify-content:center;height:calc(var(--cw) * 1.42)}
.bj-c{position:relative;width:var(--cw);height:calc(var(--cw) * 1.4);border-radius:12px;margin-left:calc(var(--cw) * -.30);box-shadow:0 12px 20px rgba(0,0,0,.55),0 3px 0 rgba(0,0,0,.35);
  box-shadow:0 10px 22px rgba(0,0,0,.55);transform-origin:50% 100%;animation:bjIn .22s ease-out}
.bj-c:first-child{margin-left:0}
@keyframes bjIn{from{opacity:0;transform:translateY(-14px) scale(.92)}to{opacity:1;transform:none}}
.bj-face{position:absolute;inset:0;border-radius:12px;border:2px solid #F5C451;overflow:hidden;background:linear-gradient(160deg,#FFFDF7,#F3EDE0 55%,#DED5C1);
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.8);overflow:hidden}
.bj-corner{position:absolute;top:3px;right:5px;display:flex;flex-direction:column;align-items:center;line-height:.92}
.bj-corner .bj-r{font:900 calc(var(--cw) * .27)/1 'Tajawal',sans-serif;color:#1C2430}
.bj-corner .bj-s{font:900 calc(var(--cw) * .22)/1 'Tajawal',sans-serif;color:#1C2430}
.bj-big{position:absolute;left:50%;top:56%;transform:translate(-50%,-50%);font:900 calc(var(--cw) * .46)/1 'Tajawal',sans-serif;color:#1C2430;opacity:.92}
.bj-face.red .bj-r,.bj-face.red .bj-s,.bj-face.red .bj-big{color:#B3242B}
.bj-mark{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:0;pointer-events:none;text-align:center;
  font:900 40px 'Tajawal',sans-serif;color:rgba(255,233,168,.09);letter-spacing:6px;border:2px solid rgba(255,233,168,.10);
  border-radius:50%;width:150px;height:150px;display:grid;place-items:center;box-shadow:inset 0 0 0 6px rgba(255,233,168,.04)}
.bj-back{position:absolute;inset:0;border-radius:12px;border:2px solid #F5C451;
  background:repeating-linear-gradient(45deg,rgba(255,255,255,.10) 0 2px,rgba(0,0,0,.12) 2px 5px),
    radial-gradient(120% 120% at 50% 0%,#1E7A54,#0C3B28 70%);
  box-shadow:inset 0 0 0 2px #D9B45C,inset 0 0 0 5px #0C3B28,inset 0 0 0 6px rgba(217,180,92,.5)}
.bj-ctl{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:10px;padding:2px 10px calc(58px + env(safe-area-inset-bottom));flex-wrap:wrap}
.bj-btn{border:2px solid #FFF0B8;border-radius:14px;padding:12px 22px;font:900 14px 'Tajawal',sans-serif;color:#22160A;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.bj-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.35);color:#F6E3B4;box-shadow:none}
.bj-btn[disabled]{opacity:.42}
.bj-msg{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);text-align:center;font:900 15px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(6,16,11,.86);border:1px solid rgba(243,197,106,.4);border-radius:14px;padding:10px 20px;
  box-shadow:0 12px 30px rgba(0,0,0,.6);z-index:6;display:none}
.bj-msg.show{display:block}
.bj-msg b{color:#FFE9A8}
@media (orientation:landscape) and (max-height:560px){ .bj-root{--cw:74px} .bj-btn{padding:8px 14px;font-size:12px} }
@media (orientation:landscape) and (min-height:561px){ .bj-root{--cw:88px} }
@media (orientation:portrait){ .bj-root{--cw:80px} }
`;
var DEAL = '.bj-hand{perspective:900px}.bj-c.bj-deal{animation:bjDeal .42s cubic-bezier(.22,.9,.3,1.05) both}@keyframes bjDeal{0%{transform:translateY(-240px) rotate(-10deg) rotateY(165deg) scale(.82);opacity:0}60%{opacity:1}100%{transform:translateY(0) rotate(0) rotateY(0) scale(1);opacity:1}}';
var GLOSS = '.bj-face::after,.bj-back::after{content:"";position:absolute;inset:0;border-radius:10px;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.85) 0%,rgba(255,255,255,.25) 26%,rgba(255,255,255,0) 42%,rgba(255,255,255,0) 62%,rgba(255,255,255,.35) 78%,rgba(255,255,255,.05) 100%)}';
function inject(){ if (document.getElementById('bj-css')) return; var s=document.createElement('style'); s.id='bj-css'; s.textContent=CSS+GLOSS+DEAL; document.head.appendChild(s); }
var SUITS=[{s:'♠',r:0},{s:'♥',r:1},{s:'♦',r:1},{s:'♣',r:0}];
var RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
var S={ shoe:[], dealer:[], player:[], down:true, over:true, wins:0, losses:0, pushes:0, rounds:0, root:null };
function val(c){ if(c.rank==='A') return 11; if(c.rank==='J'||c.rank==='Q'||c.rank==='K') return 10; return parseInt(c.rank,10); }
function total(h){ var t=0, a=0; h.forEach(function(c){ t+=val(c); if(c.rank==='A') a++; }); while(t>21&&a>0){ t-=10; a--; } return t; }
function refill(){ S.shoe=[]; for(var d=0;d<6;d++){ SUITS.forEach(function(su){ RANKS.forEach(function(rk){ S.shoe.push({rank:rk, suit:su.s, red:su.r}); }); }); }
  for(var i=S.shoe.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=S.shoe[i]; S.shoe[i]=S.shoe[j]; S.shoe[j]=t; } }
function draw(){ if(S.shoe.length<15) refill(); return S.shoe.pop(); }
function cardEl(c, hidden){
  var d=document.createElement('div'); d.className='bj-c';
  if (hidden){ var b=document.createElement('div'); b.className='bj-back'; d.appendChild(b); return d; }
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
  var dh=root.querySelector('.bj-dealer'), ph=root.querySelector('.bj-player');
  dh.innerHTML=''; ph.innerHTML='';
  var dhPrev = S._dhPrev || 0, phPrev = S._phPrev || 0;
  S.dealer.forEach(function(c,i){
    var el = cardEl(c, S.down && i===1);
    if (i >= dhPrev){ el.classList.add('bj-deal'); el.style.animationDelay = ((i - dhPrev) * 0.14) + 's'; }
    dh.appendChild(el);
  });
  if (S.dealer.length > dhPrev){ try { CafeAudio.sfx('card'); } catch(e){ try{ CafeAudio.sfx('tap'); }catch(x){} } }
  S.player.forEach(function(c,i){
    var el = cardEl(c,false);
    if (i >= phPrev){ el.classList.add('bj-deal'); el.style.animationDelay = ((i - phPrev) * 0.14) + 's'; }
    ph.appendChild(el);
  });
  if (S.player.length > phPrev){ try { CafeAudio.sfx('card'); } catch(e){ try{ CafeAudio.sfx('tap'); }catch(x){} } }
  S._dhPrev = S.dealer.length; S._phPrev = S.player.length;
  var dl=root.querySelector('.bj-dlab'), pl=root.querySelector('.bj-plab');
  var dt = S.down ? (total(S.dealer) - val(S.dealer[1]||{rank:'A'})) : total(S.dealer);
  dl.innerHTML = 'الموزّع <b>' + (S.dealer.length? dt : 0) + '</b>' + (S.down?' +':'');
  pl.innerHTML = 'إيدك <b>' + total(S.player) + '</b>';
  var st=root.querySelector('.bj-score');
  if (st) st.textContent='جولات ' + S.rounds + ' · كسبت ' + S.wins + ' · خسرت ' + S.losses + (S.pushes? ' · تعادل '+S.pushes : '');
  var bH=root.querySelector('.bj-hit'), bS=root.querySelector('.bj-stand');
  if (bH) bH.disabled=S.over; if (bS) bS.disabled=S.over;
}
function deal(){
  snd('deal');
  if (S.shoe.length<15) refill();
  S.dealer=[draw(),draw()]; S.player=[draw(),draw()];
  S._dhPrev=0; S._phPrev=0;
  S.down=true; S.over=false; S.rounds++; hideMsg(); paint();
  if (total(S.player)===21){ finish('blackjack'); }
}
function hit(){ if(S.over) return; snd('draw'); S.player.push(draw()); paint(); var t=total(S.player); if(t>21) finish('bust'); else if(t===21) stand(); }
function stand(){ if(S.over) return; S.down=false; paint();
  var guard=0;
  while(total(S.dealer)<17 && guard++<12){ S.dealer.push(draw()); paint(); }
  finish('compare');
}
function finish(kind){
  S.over=true; S.down=false;
  var p=total(S.player), d=total(S.dealer);
  snd(kind==='bust' ? 'lose' : (kind==='blackjack' ? 'win' : 'flip'));
  if (kind==='blackjack'){ S.wins++; say('<b>بلاك جاك!</b> 21 من أول إيد'); }
  else if (kind==='bust'){ S.losses++; say('<b>زادت عن 21</b> · ' + p); }
  else if (d>21){ S.wins++; say('<b>الموزّع زاد</b> · ' + d + ' · كسبت'); }
  else if (p>d){ S.wins++; say('<b>كسبت</b> · ' + p + ' ضد ' + d); }
  else if (p<d){ S.losses++; say('<b>الموزّع كسب</b> · ' + d + ' ضد ' + p); }
  else { S.pushes++; say('<b>تعادل</b> · ' + p); }
  paint();
}
function mount(host){
  inject(); refill(); S.wins=0; S.losses=0; S.pushes=0; S.rounds=0;
  var root=document.createElement('div'); root.className='bj-root'; S.root=root;
  var table=document.createElement('div'); table.className='bj-table';
  var mark=document.createElement('div'); mark.className='bj-mark'; mark.textContent='21';
  table.appendChild(mark);
  var top=document.createElement('div'); top.className='bj-top';
  var t1=document.createElement('div'); t1.className='bj-tag'; t1.textContent='بلاك جاك · بلا فلوس';
  var sc=document.createElement('div'); sc.className='bj-tag bj-score'; sc.textContent='جولات 0 · كسبت 0 · خسرت 0';
  top.appendChild(t1); top.appendChild(sc);
  var dRow=document.createElement('div'); dRow.className='bj-row';
  var dLab=document.createElement('div'); dLab.className='bj-lab bj-dlab'; dLab.innerHTML='الموزّع <b>0</b>';
  var dHand=document.createElement('div'); dHand.className='bj-hand bj-dealer';
  dRow.appendChild(dLab); dRow.appendChild(dHand);
  var pRow=document.createElement('div'); pRow.className='bj-row';
  var pLab=document.createElement('div'); pLab.className='bj-lab bj-plab'; pLab.innerHTML='إيدك <b>0</b>';
  var pHand=document.createElement('div'); pHand.className='bj-hand bj-player';
  pRow.appendChild(pHand); pRow.appendChild(pLab);
  var ctl=document.createElement('div'); ctl.className='bj-ctl';
  var bH=document.createElement('button'); bH.className='bj-btn bj-hit'; bH.textContent='اسحب'; bH.onclick=hit;
  var bS=document.createElement('button'); bS.className='bj-btn bj-stand'; bS.textContent='قف'; bS.onclick=stand;
  var bN=document.createElement('button'); bN.className='bj-btn ghost bj-new'; bN.textContent='إيد جديدة'; bN.onclick=deal;
  ctl.appendChild(bH); ctl.appendChild(bS); ctl.appendChild(bN);
  var msg=document.createElement('div'); msg.className='bj-msg';
  root.appendChild(table); root.appendChild(top); root.appendChild(dRow); root.appendChild(pRow); root.appendChild(ctl); root.appendChild(msg);
  host.appendChild(root);
  deal();
}
window.CafeGames.register({
  id:'blackjack', name:'بلاك جاك',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="7.5" y="4" width="9" height="13" rx="1.6" stroke="#F3C56A" stroke-width="1.5"/><path d="M9.5 8.5h5M9.5 11.5h5M9.5 14.5h3" stroke="#F3C56A" stroke-width="1.3" stroke-linecap="round"/><path d="M5.5 7v11.5a2 2 0 002 2h6" stroke="#F3C56A" stroke-width="1.3" stroke-linecap="round"/></svg>',
  tagline:'21 · بلا فلوس',
  mount: mount
});
window.BlackjackGame={state:S, deal:deal, hit:hit, stand:stand};
})(typeof window !== 'undefined' ? window : this);
