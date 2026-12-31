/* بلاك جاك 3D: طاولة كازينو حقيقية بthree.js — جوخ بعمق، كروت ليها سماكة وحواف، شيبس أسطوانية بعلامة محفورة، وإضاءة كازينو.
   الشيبس بتاعة الطاولة (مش فلوس) — بتتقسم من رصيد جلسة بيبدأ 500. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }

var CSS = `
.bj-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;background:#14412F;box-shadow:inset 0 0 0 2000px #14412F;color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.bj-stage{position:relative;flex:1 1 auto;min-height:0;overflow:hidden}
.bj-stage canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.bj-top{position:absolute;top:0;left:0;right:24px;z-index:6;display:flex;align-items:center;gap:7px;padding:8px 12px 6px;justify-content:center;flex-wrap:wrap;pointer-events:none;background:linear-gradient(180deg,rgba(4,12,9,.82),rgba(4,12,9,0))}
.bj-tag{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(4,20,14,.72);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:3px 12px;white-space:nowrap;box-shadow:0 6px 14px rgba(0,0,0,.45)}
.bj-tag b{color:#FFF6DE;font-size:13px}
.bj-msg{position:fixed;left:50%;bottom:104px;transform:translateX(-50%);z-index:70;width:max-content;max-width:88%;text-align:center;font:900 14px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(4,20,14,.92);border:1px solid rgba(243,197,106,.45);border-radius:13px;padding:9px 18px;
  box-shadow:0 14px 34px rgba(0,0,0,.66);display:none;pointer-events:none}
.bj-msg.show{display:block}
.bj-msg b{color:#FFE9A8}
.bj-ctl{position:absolute;left:0;right:0;bottom:0;z-index:40;display:flex;align-items:center;justify-content:center;gap:7px;padding:6px 8px calc(6px + env(safe-area-inset-bottom));flex-wrap:wrap;
  background:linear-gradient(180deg,rgba(4,14,10,0),rgba(4,14,10,.86) 42%,rgba(4,14,10,.96))}
.bj-btn.hero{padding:12px 30px;font-size:15px;border-radius:16px;box-shadow:0 6px 0 rgba(0,0,0,.4),0 0 26px rgba(255,214,102,.35)}
.bj-btn{border:2px solid #FFF0B8;border-radius:13px;padding:10px 18px;font:900 13px 'Tajawal',sans-serif;color:#22160A;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.bj-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.4);color:#F6E3B4;box-shadow:none}
.bj-btn[disabled]{opacity:.4}
.bj-chipbtn{border-radius:50%;width:54px;height:54px;border:2px solid rgba(255,255,255,.55);font:900 14px 'Tajawal',sans-serif;color:#FFF8E6;
  text-shadow:0 2px 4px rgba(0,0,0,.75);background-size:cover;background-position:center;
  box-shadow:0 6px 14px rgba(0,0,0,.55),inset 0 2px 3px rgba(255,255,255,.35)}
@media (orientation:landscape) and (max-height:560px){ .bj-btn{padding:8px 13px;font-size:12px} .bj-chipbtn{width:46px;height:46px;font-size:12px} }
`;
function inject(){ if (document.getElementById('bj-css')) return; var s=document.createElement('style'); s.id='bj-css'; s.textContent=CSS; document.head.appendChild(s); }

var SUITS=[{s:'\u2660',r:0},{s:'\u2665',r:1},{s:'\u2666',r:1},{s:'\u2663',r:0}];
var RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
var S={ shoe:[], dealer:[], boxes:[], nBoxes:1, sel:0, play:0, phase:'bet', bank:500, root:null, stage:null, rounds:0, wins:0, losses:0, pushes:0, hidden:true, seen:{} };
function val(c){ if(!c) return 0; if(c.rank==='A') return 11; if(c.rank==='J'||c.rank==='Q'||c.rank==='K') return 10; return parseInt(c.rank,10); }
function total(h){ var t=0,a=0; (h||[]).forEach(function(c){ t+=val(c); if(c.rank==='A') a++; }); while(t>21&&a>0){ t-=10; a--; } return t; }
function refill(){ S.shoe=[]; for(var d=0;d<6;d++){ SUITS.forEach(function(su){ RANKS.forEach(function(rk){ S.shoe.push({rank:rk,suit:su.s,red:su.r}); }); }); }
  for(var i=S.shoe.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=S.shoe[i]; S.shoe[i]=S.shoe[j]; S.shoe[j]=t; } }
function draw(){ if(S.shoe.length<20) refill(); return S.shoe.pop(); }
function blankBox(){ return { bet:0, hand:[], done:false, res:'' }; }
function resetBoxes(){ S.boxes=[blankBox(),blankBox(),blankBox()]; S.sel=0; S.play=0; S.seen={}; }
function chipsFor(bet){ var out=[], v=bet; while(v>=50 && out.length<10){ out.push(50); v-=50; } while(v>=10 && out.length<10){ out.push(10); v-=10; } return out; }
function totalBets(){ return S.boxes.slice(0,S.nBoxes).reduce(function(a,b){ return a+(b.bet||0); },0); }
function current(){ return S.boxes[S.play]; }
function addChip(v){ if(S.phase==='done'){ S.phase='bet'; resetBoxes(); hideMsg(); } if(S.phase!=='bet') return; if(S.sel>=S.nBoxes) return; var b=S.boxes[S.sel]; if(!b) return;
  if(S.bank - totalBets() - v < 0){ say('<b>الشيبس مش كفاية</b>'); return; }
  b.bet += v; snd('tap'); hideMsg(); paint(); }
function deal(){
  if(S.phase!=='bet') return;
  var bets=totalBets();
  if(bets<=0){ S.sel=0; addChip(10); bets=totalBets(); if(bets<=0){ say('<b>حط شيبس الأول</b>'); return; } }
  if(bets>S.bank){ say('<b>الشيبس مش كفاية</b>'); return; }
  S.bank -= bets; S.rounds++;
  S.dealer=[]; S.hidden=true; S.phase='play'; S.play=0;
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
  if(t>=21){ b.done=true; if(t>21) snd('lose'); advanceIfNeeded(); }
  paint(); }
function stand(){ if(S.phase!=='play') return; var b=current(); if(!b||b.done) return;
  b.done=true; snd('tap'); advanceIfNeeded(); paint(); }
function settle(){
  S.hidden=false; S.phase='done';
  var guard=0; while(total(S.dealer)<17 && guard++<12) S.dealer.push(draw());
  var d=total(S.dealer), won=0, lost=0, push=0;
  /* البلاك جاك الحقيقي: ٢١ على أول كرتين بيتدفع ٣:٢ مش ١:١. لو الموزّع كمان
     عنده بلاك جاك يبقى تعادل، ولو اللاعب ٢١ على ٣ كروت دي مش بلاك جاك وبتاخد ١:١. */
  var dNatural = (d===21 && S.dealer.length===2);
  for(var i=0;i<S.nBoxes;i++){
    var b=S.boxes[i], p=total(b.hand);
    var pNatural = (p===21 && b.hand.length===2);
    if(p>21){ b.res='lose'; lost++; }
    else if(pNatural && !dNatural){ b.res='blackjack'; S.bank += b.bet + Math.round(b.bet*1.5); won++; }
    else if(pNatural && dNatural){ b.res='push'; S.bank += b.bet; push++; }
    else if(dNatural){ b.res='lose'; lost++; }
    else if(d>21){ b.res='win'; S.bank += b.bet*2; won++; }
    else if(p>d){ b.res='win'; S.bank += b.bet*2; won++; }
    else if(p===d){ b.res='push'; S.bank += b.bet; push++; }
    else { b.res='lose'; lost++; }
  }
  S.wins+=won; S.losses+=lost; S.pushes+=push;
  snd(won?'win':'lose');
  var anyBJ = false; for(var q=0;q<S.nBoxes;q++){ if(S.boxes[q].res==='blackjack') anyBJ=true; }
  var head = anyBJ ? '<b>بلاك جاك! ٣:٢</b>' : (won>lost ? '<b>كسبت '+won+' بيت</b>' : (won<lost ? '<b>خسرت '+lost+' بيت</b>' : (won? '<b>بيت كسب وبيت خسر</b>' : '<b>تعادل</b>')));
  say(head + (d>21 ? ' · الموزّع زاد عن 21 ('+d+')' : ' · الموزّع '+d));
  paint();
}
var msgT=null;
function say(t){ var el=document.getElementById('bj-msg-fixed'); if(!el) return; el.innerHTML=t; el.classList.add('show');
  /* الشريط ميتغطّاش على «رجوع» ولا يبلع ضغطة: pointer-events:none + بيختفي لوحده بعد 3 ثواني */
  if(msgT) clearTimeout(msgT); msgT=setTimeout(function(){ hideMsg(); }, 3000); }
function hideMsg(){ var el=document.getElementById('bj-msg-fixed'); if(el) el.classList.remove('show'); if(msgT){ clearTimeout(msgT); msgT=null; } }

/* ---------- textures ---------- */
function cv(w,h){ var c=document.createElement('canvas'); c.width=w; c.height=h; return c; }
function mkTex(c, srgb){ var t=new THREE.CanvasTexture(c); try{ t.anisotropy=4; }catch(e){} if(srgb!==false) t.colorSpace=THREE.SRGBColorSpace; return t; }
function roundRect(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }

var PIPS={
  '2':[[.5,.14],[.5,.86]],
  '3':[[.5,.14],[.5,.5],[.5,.86]],
  '4':[[.28,.14],[.72,.14],[.28,.86],[.72,.86]],
  '5':[[.28,.14],[.72,.14],[.5,.5],[.28,.86],[.72,.86]],
  '6':[[.28,.14],[.72,.14],[.28,.5],[.72,.5],[.28,.86],[.72,.86]],
  '7':[[.28,.14],[.72,.14],[.5,.32],[.28,.5],[.72,.5],[.28,.86],[.72,.86]],
  '8':[[.28,.14],[.72,.14],[.5,.32],[.28,.5],[.72,.5],[.5,.68],[.28,.86],[.72,.86]],
  '9':[[.28,.12],[.72,.12],[.28,.37],[.72,.37],[.5,.5],[.28,.63],[.72,.63],[.28,.88],[.72,.88]],
  '10':[[.28,.12],[.72,.12],[.5,.245],[.28,.37],[.72,.37],[.28,.63],[.72,.63],[.5,.755],[.28,.88],[.72,.88]]
};
var faceCache={};
function faceTex(card){
  var key=card.rank+card.suit;
  if(faceCache[key]) return faceCache[key];
  var W=300,H=420,c=cv(W,H),g=c.getContext('2d');
  g.clearRect(0,0,W,H);
  roundRect(g,2,2,W-4,H-4,22);
  var grd=g.createLinearGradient(0,0,W,H);
  grd.addColorStop(0,'#FFFEF9'); grd.addColorStop(.5,'#F8F2E4'); grd.addColorStop(1,'#E7DDC8');
  g.fillStyle=grd; g.fill();
  g.strokeStyle='rgba(110,98,78,.42)'; g.lineWidth=2.5; g.stroke();
  /* inner hairline like a real card */
  roundRect(g,10,10,W-20,H-20,16); g.strokeStyle='rgba(140,126,100,.22)'; g.lineWidth=1.5; g.stroke();
  var col = card.red ? '#B3242B' : '#16202A';
  var ink = card.red ? '#A11F26' : '#131C25';
  /* corner indices, top-left and bottom-right */
  function corner(flip){
    g.save();
    if (flip){ g.translate(W,H); g.rotate(Math.PI); }
    g.textAlign='center'; g.textBaseline='top';
    g.fillStyle=col;
    g.font='900 66px Tajawal, Arial, sans-serif';
    g.fillText(card.rank, 40, 10);
    g.font='900 54px Arial, sans-serif';
    g.fillText(card.suit, 40, 74);
    g.restore();
  }
  corner(false); corner(true);
  if (card.rank==='J' || card.rank==='Q' || card.rank==='K'){
    /* court card: a framed panel with the letter and the suit, gold rule around it */
    var pw=176, ph=250, px=(W-pw)/2, py=(H-ph)/2;
    roundRect(g,px,py,pw,ph,14);
    var pg=g.createLinearGradient(px,py,px+pw,py+ph);
    pg.addColorStop(0,'rgba(255,255,255,.85)'); pg.addColorStop(.5, card.red?'rgba(240,214,206,.9)':'rgba(219,228,236,.9)'); pg.addColorStop(1,'rgba(255,255,255,.8)');
    g.fillStyle=pg; g.fill();
    g.strokeStyle='#C9A24E'; g.lineWidth=3; g.stroke();
    roundRect(g,px+7,py+7,pw-14,ph-14,9); g.strokeStyle=card.red?'rgba(179,36,43,.55)':'rgba(22,32,42,.5)'; g.lineWidth=2; g.stroke();
    g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle=ink; g.font='900 106px Tajawal, Arial, sans-serif';
    g.fillText(card.rank, W/2, py+ph*0.38);
    g.fillStyle=col; g.font='900 96px Arial, sans-serif';
    g.fillText(card.suit, W/2, py+ph*0.72);
    /* small crown flourishes so the court card reads as a face card */
    g.strokeStyle='rgba(201,162,78,.75)'; g.lineWidth=2.5;
    [py+30, py+ph-30].forEach(function(yy){
      g.beginPath(); g.moveTo(px+26,yy); g.quadraticCurveTo(W/2, yy+ (yy<H/2?18:-18), px+pw-26, yy); g.stroke();
    });
  } else if (card.rank==='A'){
    g.textAlign='center'; g.textBaseline='middle';
    g.fillStyle=col; g.font='900 200px Arial, sans-serif';
    g.fillText(card.suit, W/2, H/2);
    g.globalAlpha=.18; g.font='900 120px Arial, sans-serif';
    g.fillText(card.suit, W/2, H/2 - 108); g.fillText(card.suit, W/2, H/2 + 108);
    g.globalAlpha=1;
  } else {
    var list=PIPS[card.rank]||[];
    list.forEach(function(p){
      var x=p[0]*W, y=p[1]*H, flip = p[1] > .5;
      g.save(); g.translate(x,y); if(flip) g.rotate(Math.PI);
      g.textAlign='center'; g.textBaseline='middle';
      g.fillStyle=col; g.font='900 80px Arial, sans-serif';
      g.fillText(card.suit, 0, 0);
      g.restore();
    });
  }
  /* paper sheen so the face is not a flat white rectangle under the room lights */
  var sh=g.createLinearGradient(0,0,W,H);
  sh.addColorStop(0,'rgba(255,255,255,.42)'); sh.addColorStop(.34,'rgba(255,255,255,0)');
  sh.addColorStop(.72,'rgba(255,255,255,0)'); sh.addColorStop(1,'rgba(120,100,70,.10)');
  g.fillStyle=sh; g.fillRect(0,0,W,H);
  var t=mkTex(c); faceCache[key]=t; return t;
}
var backTexC=null;
function backTex(){
  if(backTexC) return backTexC;
  var W=300,H=420,c=cv(W,H),g=c.getContext('2d');
  roundRect(g,2,2,W-4,H-4,22);
  var bg=g.createLinearGradient(0,0,W,H);
  bg.addColorStop(0,'#1B6B4B'); bg.addColorStop(.5,'#0E4230'); bg.addColorStop(1,'#072A1E');
  g.fillStyle=bg; g.fill();
  g.save(); roundRect(g,2,2,W-4,H-4,22); g.clip();
  /* diamond lattice in gold */
  g.strokeStyle='rgba(214,178,96,.34)'; g.lineWidth=2;
  for(var i=-H;i<W+H;i+=26){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+H,H); g.stroke(); g.beginPath(); g.moveTo(i,H); g.lineTo(i+H,0); g.stroke(); }
  /* double gold border */
  g.strokeStyle='rgba(226,192,110,.95)'; g.lineWidth=7; roundRect(g,14,14,W-28,H-28,16); g.stroke();
  g.strokeStyle='rgba(226,192,110,.55)'; g.lineWidth=2.5; roundRect(g,28,28,W-56,H-56,12); g.stroke();
  /* ظهر الكارت: شبكة دهبي وإطار مزدوج بس — الميدالية كانت بتتقص عند حرف الكارت
     وبتطلع شبه قرص مدفون، فاتشالت (محمد) */
  /* corner spandrels */
  g.fillStyle='rgba(226,192,110,.5)';
  [[0,0],[W,0],[0,H],[W,H]].forEach(function(p){ g.beginPath(); g.arc(p[0],p[1],40,0,Math.PI*2); g.fill(); });
  g.restore();
  backTexC=mkTex(c); return backTexC;
}
var chipFaceCache={}, chipSideCache={};
function chipFaceTex(v){
  if(chipFaceCache[v]) return chipFaceCache[v];
  var N=256,c=cv(N,N),g=c.getContext('2d');
  var base = v>=50 ? ['#F3D28A','#C79A3C','#8A6420'] : ['#4FA57C','#256B4C','#123D2B'];
  g.clearRect(0,0,N,N);
  var rg=g.createRadialGradient(N/2,N*0.36,8,N/2,N/2,N*0.56);
  rg.addColorStop(0,base[0]); rg.addColorStop(.62,base[1]); rg.addColorStop(1,base[2]);
  g.beginPath(); g.arc(N/2,N/2,N/2-2,0,Math.PI*2); g.fillStyle=rg; g.fill();
  /* edge spots: the white dashes real poker chips carry round the rim */
  g.save(); g.translate(N/2,N/2);
  for(var i=0;i<8;i++){
    g.rotate(Math.PI/4);
    g.beginPath(); g.moveTo(0,-N/2+3); g.lineTo(16,-N/2+40); g.lineTo(-16,-N/2+40); g.closePath();
    g.fillStyle='rgba(255,252,240,.94)'; g.fill();
  }
  g.restore();
  g.beginPath(); g.arc(N/2,N/2,N/2-34,0,Math.PI*2); g.strokeStyle='rgba(255,255,255,.85)'; g.lineWidth=5; g.stroke();
  g.beginPath(); g.arc(N/2,N/2,N/2-46,0,Math.PI*2); g.fillStyle='rgba(255,255,255,.10)'; g.fill();
  g.beginPath(); g.arc(N/2,N/2,N/2-46,0,Math.PI*2); g.strokeStyle='rgba(0,0,0,.28)'; g.lineWidth=2; g.stroke();
  g.textAlign='center'; g.textBaseline='middle';
  g.fillStyle='#FFFBF0'; g.font='900 78px Tajawal, Arial, sans-serif';
  g.fillText(String(v), N/2, N/2+4);
  g.globalAlpha=.55; g.fillStyle='rgba(255,255,255,.6)';
  g.beginPath(); g.ellipse(N/2, N*0.26, 74, 30, 0, 0, Math.PI*2); g.fill();
  chipFaceCache[v]=mkTex(c); return chipFaceCache[v];
}
function chipSideTex(v){
  if(chipSideCache[v]) return chipSideCache[v];
  var W=512,H=64,c=cv(W,H),g=c.getContext('2d');
  var base = v>=50 ? ['#D9B160','#8A6420'] : ['#3C8F68','#1A5238'];
  var lg=g.createLinearGradient(0,0,0,H);
  lg.addColorStop(0,base[0]); lg.addColorStop(.5,base[1]); lg.addColorStop(1,base[0]);
  g.fillStyle=lg; g.fillRect(0,0,W,H);
  for(var i=0;i<8;i++){
    g.fillStyle='rgba(255,250,238,.92)';
    g.fillRect(i*(W/8)+W/32, 0, W/16, H);
  }
  g.fillStyle='rgba(0,0,0,.22)'; g.fillRect(0,0,W,5); g.fillRect(0,H-5,W,5);
  chipSideCache[v]=mkTex(c); return chipSideCache[v];
}
var weaveTexC=null, weaveNormC=null;
function weaveTex(){
  if(weaveTexC) return weaveTexC;
  var N=256,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#0E6B46'; g.fillRect(0,0,N,N);
  for(var y=0;y<N;y+=8){
    g.fillStyle='rgba(255,255,255,.075)'; g.fillRect(0,y,N,2);
    g.fillStyle='rgba(0,0,0,.155)'; g.fillRect(0,y+4,N,2);
    g.fillStyle='rgba(255,255,255,.03)'; g.fillRect(0,y+6,N,1);
  }
  for(var x=0;x<N;x+=8){
    g.fillStyle='rgba(255,255,255,.065)'; g.fillRect(x,0,2,N);
    g.fillStyle='rgba(0,0,0,.135)'; g.fillRect(x+4,0,2,N);
  }
  for(var i=0;i<7000;i++){
    var lum=Math.random();
    g.fillStyle = lum>.55 ? 'rgba(255,255,255,'+(Math.random()*0.09)+')' : 'rgba(0,0,0,'+(Math.random()*0.09)+')';
    g.fillRect(Math.random()*N, Math.random()*N, 1, 1);
  }
  var t=mkTex(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(5,3);
  weaveTexC=t; return t;
}
function weaveNorm(){
  if(weaveNormC) return weaveNormC;
  var N=128,c=cv(N,N),g=c.getContext('2d');
  g.fillStyle='#8080ff'; g.fillRect(0,0,N,N);
  for(var y=0;y<N;y+=2){
    for(var x=0;x<N;x+=2){
      var up=((x+y)%4===0), v=up?150:116;
      g.fillStyle='rgb('+v+','+v+',255)'; g.fillRect(x,y,1,1);
      g.fillStyle='rgb('+(v-20)+','+(v-20)+',255)'; g.fillRect(x+1,y+1,1,1);
    }
  }
  var t=mkTex(c,false); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(5,3);
  weaveNormC=t; return t;
}

/* ---------- الطاولة 3D ---------- */
var T = { ready:false, anims:[] };
function roundedShape(w,h,r){
  var s=new THREE.Shape(), x=-w/2, y=-h/2;
  s.moveTo(x+r,y);
  s.lineTo(x+w-r,y); s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r); s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h); s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r); s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
function ringShape(w,h,r,iw,ih,ir){
  var s=roundedShape(w,h,r);
  var hole=new THREE.Path(), x=-iw/2, y=-ih/2;
  hole.moveTo(x+ir,y);
  hole.lineTo(x+iw-ir,y); hole.quadraticCurveTo(x+iw,y,x+iw,y+ir);
  hole.lineTo(x+iw,y+ih-ir); hole.quadraticCurveTo(x+iw,y+ih,x+iw-ir,y+ih);
  hole.lineTo(x+ir,y+ih); hole.quadraticCurveTo(x,y+ih,x,y+ih-ir);
  hole.lineTo(x,y+ir); hole.quadraticCurveTo(x,y,x+ir,y);
  s.holes.push(hole);
  return s;
}
var CARD_S = 1.44;
var LAY = { boxesX:[-1.18,0,1.18], handZ:2.15, circleZ:3.75, circleR:0.30, labelZ:3.15, resZ:4.42, dealerZ:-2.55, dealerLabX:0, dealerLabZ:-1.30, tableW:4.8, tableH:8.6 };
var GEO = {}, MAT = {};

function build3D(){
  if (T.ready) return true;
  if (typeof THREE === 'undefined') return false;
  var stage=S.stage, W=stage.clientWidth||900, H=stage.clientHeight||420;
  var gpuStr='';
  try {
    var pc=document.createElement('canvas');
    var gl=pc.getContext('webgl')||pc.getContext('experimental-webgl');
    if (gl){ var ex=gl.getExtension('WEBGL_debug_renderer_info'); gpuStr=String(ex?gl.getParameter(ex.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER))||''; var lc=gl.getExtension('WEBGL_lose_context'); if(lc) lc.loseContext(); }
  } catch(e){}
  var weak = /mali-4|mali-t[0-9]|videocore|swiftshader|software|llvmpipe/i.test(gpuStr);
  var ren=new THREE.WebGLRenderer({ antialias:!weak, alpha:false, powerPreference:'high-performance' });
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
  ren.setSize(W,H,false);
  try{ ren.setClearColor(0x1E5B42,1); }catch(e){}
  ren.shadowMap.enabled=!weak;
  ren.shadowMap.type=THREE.PCFSoftShadowMap;
  ren.outputColorSpace=THREE.SRGBColorSpace;
  ren.toneMapping=THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure=1.02;
  stage.appendChild(ren.domElement);
  var scene=new THREE.Scene();
  scene.background=new THREE.Color(0x0A2A1C);
  var cam=new THREE.PerspectiveCamera(42, W/H, 0.1, 70);

  /* انعكاسات: صالة كازينو داكنة بلمبات دافية فوق */
  (function(){
    var c=cv(512,256), g=c.getContext('2d');
    var grd=g.createLinearGradient(0,0,0,256);
    grd.addColorStop(0,'#241b12'); grd.addColorStop(.42,'#2a1f14'); grd.addColorStop(.56,'#101c16'); grd.addColorStop(1,'#050806');
    g.fillStyle=grd; g.fillRect(0,0,512,256);
    for(var i=0;i<5;i++){
      var x=52+i*102, rg=g.createRadialGradient(x,58,0,x,58,52);
      rg.addColorStop(0,'rgba(255,238,196,.95)'); rg.addColorStop(1,'rgba(255,220,160,0)');
      g.fillStyle=rg; g.fillRect(x-56,0,112,120);
    }
    var t=new THREE.CanvasTexture(c); t.mapping=THREE.EquirectangularReflectionMapping; t.colorSpace=THREE.SRGBColorSpace;
    scene.environment=t;
  })();

  /* الجوخ */
  MAT.felt=new THREE.MeshPhysicalMaterial({
    map:weaveTex(), normalMap:weaveNorm(), normalScale:new THREE.Vector2(0.5,0.5),
    color:0x0E6B44, roughness:0.93, metalness:0.0, sheen:0.10, sheenColor:new THREE.Color(0x5FD3A0), sheenRoughness:0.7, envMapIntensity:0.16
  });
  var feltGeo=new THREE.ExtrudeGeometry(roundedShape(LAY.tableW,LAY.tableH,0.34), {depth:0.12, bevelEnabled:true, bevelThickness:0.02, bevelSize:0.02, bevelSegments:2, curveSegments:14});
  var felt=new THREE.Mesh(feltGeo, MAT.felt);
  felt.rotation.x=-Math.PI/2; felt.position.y=-0.14; felt.receiveShadow=true; scene.add(felt);

  /* الحرف: جلد غامق بحلية دهبي */
  MAT.rail=new THREE.MeshStandardMaterial({ color:0x7A4E28, roughness:0.55, metalness:0.10, envMapIntensity:0.5 });
  var RW=LAY.tableW+0.72, RH=LAY.tableH+0.72;
  var railGeo=new THREE.ExtrudeGeometry(ringShape(RW,RH,0.52, LAY.tableW, LAY.tableH, 0.34), {depth:0.13, bevelEnabled:true, bevelThickness:0.015, bevelSize:0.015, bevelSegments:2, curveSegments:14});
  var rail=new THREE.Mesh(railGeo, MAT.rail);
  rail.rotation.x=-Math.PI/2; rail.position.y=-0.02; rail.castShadow=true; rail.receiveShadow=true; scene.add(rail);
  MAT.gold=new THREE.MeshStandardMaterial({ color:0xF3C978, roughness:0.22, metalness:0.92, envMapIntensity:1.35 });
  var trimGeo=new THREE.ExtrudeGeometry(ringShape(RW,RH,0.52, RW-0.18,RH-0.18,0.5), {depth:0.022, bevelEnabled:false, curveSegments:14});
  var trim=new THREE.Mesh(trimGeo, MAT.gold);
  trim.rotation.x=-Math.PI/2; trim.position.y=0.11; trim.castShadow=true; scene.add(trim);

  /* الجسم تحت الطاولة + أرضية الصالة */
  var body=new THREE.Mesh(new THREE.BoxGeometry(LAY.tableW+0.1,0.55,LAY.tableH+0.2), new THREE.MeshStandardMaterial({color:0x54321A, roughness:0.75, metalness:0.05}));
  body.position.y=-0.42; body.castShadow=true; body.receiveShadow=true; scene.add(body);
  var floorC=cv(256,256), fg=floorC.getContext('2d');
  var fgr=fg.createRadialGradient(128,128,10,128,128,128);
  fgr.addColorStop(0,'#4E9C74'); fgr.addColorStop(.55,'#357A57'); fgr.addColorStop(1,'#1F533C');
  fg.fillStyle=fgr; fg.fillRect(0,0,256,256);
  var floorTex=mkTex(floorC); floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping; floorTex.repeat.set(3,3);
  var floor=new THREE.Mesh(new THREE.PlaneGeometry(26,26), new THREE.MeshStandardMaterial({map:floorTex, roughness:0.92, metalness:0.02}));
  floor.rotation.x=-Math.PI/2; floor.position.y=-0.60; floor.receiveShadow=true; scene.add(floor);

  /* إضاءة كازينو */
  scene.add(new THREE.HemisphereLight(0xffe9c2, 0x1E4F38, 0.62));
  var lamp=new THREE.SpotLight(0xFFF0D0, 62, 26, Math.PI/3.0, 0.65, 1.0);
  lamp.position.set(0, 5.4, 0.8); lamp.target.position.set(0,0,-0.2);
  lamp.castShadow=!weak; lamp.shadow.mapSize.set(1024,1024); lamp.shadow.bias=-0.0008; lamp.shadow.radius=2.5;
  scene.add(lamp); scene.add(lamp.target);
  var rim=new THREE.SpotLight(0xFFDCA8, 22, 14, Math.PI/3.2, 0.9, 1.7);
  rim.position.set(-3.4,3.4,-2.4); rim.target.position.set(0,0,0); scene.add(rim); scene.add(rim.target);
  var fill=new THREE.PointLight(0xFFEFCF, 15, 32, 1.4);
  fill.position.set(0,10.0,5.0); scene.add(fill);
  var side=new THREE.PointLight(0xFFE3B4, 12, 9, 2.0);
  side.position.set(3.0,1.7,1.2); scene.add(side);

  /* علامات الطاولة: دايره الشيبس والأسماء والأرقام — بترسم على الجوخ نفسه */
  T.markW=2048; T.markH=Math.round(2048*LAY.tableH/LAY.tableW);
  T.markCv=cv(T.markW,T.markH);
  T.markCtx=T.markCv.getContext('2d');
  T.markTex=mkTex(T.markCv);
  var markMat=new THREE.MeshStandardMaterial({ map:T.markTex, transparent:true, roughness:0.9, metalness:0, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2 });
  var mark=new THREE.Mesh(new THREE.PlaneGeometry(LAY.tableW,LAY.tableH), markMat);
  mark.rotation.x=-Math.PI/2; mark.position.y=0.004; mark.receiveShadow=false; scene.add(mark);

  /* الكروت والشيبس */
  GEO.card=new THREE.ExtrudeGeometry(roundedShape(0.66,0.92,0.05), {depth:0.008, bevelEnabled:true, bevelThickness:0.0015, bevelSize:0.0015, bevelSegments:1, curveSegments:8});
  GEO.card.translate(0,0,-0.004);
  GEO.face=new THREE.PlaneGeometry(0.66,0.92);
  GEO.chip=new THREE.CylinderGeometry(0.165,0.165,0.030,40);
  MAT.paper=new THREE.MeshStandardMaterial({ color:0xDED6BF, roughness:0.9, metalness:0.0, envMapIntensity:0.1 });
  MAT.cardEdge=new THREE.MeshStandardMaterial({ color:0xE8E0CC, roughness:0.7, metalness:0.02 });

  T.ren=ren; T.scene=scene; T.cam=cam; T.weak=weak;
  T.cardsG=new THREE.Group(); scene.add(T.cardsG);
  T.chipsG=new THREE.Group(); scene.add(T.chipsG);

  /* دستة الكروت على الحرف */
  var deck=new THREE.Group();
  var stack=new THREE.Mesh(new THREE.BoxGeometry(0.68,0.16,0.94), MAT.paper); stack.position.y=0.08; stack.castShadow=true; stack.receiveShadow=true;
  deck.add(stack);
  var dt=new THREE.Mesh(new THREE.PlaneGeometry(0.66,0.92), new THREE.MeshStandardMaterial({map:backTex(), roughness:0.55, metalness:0.06, transparent:true}));
  dt.rotation.x=-Math.PI/2; dt.rotation.z=Math.PI; dt.position.y=0.161; deck.add(dt);
  /* the shoe used to sit outside the camera box and was cut by the top edge */
  deck.position.set(-1.62,0.0,-3.52); deck.rotation.y=0.12; deck.scale.setScalar(0.62);
  deck.visible=false; /* الكارت الباك المايل في الركن كان بيبان كعنصر غريب بره اللعب */
  scene.add(deck);
  T.deck=deck;

  T.ready=true;
  fitCamera();
  window.addEventListener('resize', onResize);
  document.addEventListener('orientationchange', onResize);
  /* لازم رندر أول واحد بعد البناء: الـloop بيرسم بس لما يكون فيه حركة أو dirty،
     فكانت الترابيزة تفضل فاضية (خضرا) لحد أول توزيع. */
  T.dirty=true;
  try{ T.ren.render(T.scene,T.cam); }catch(e){}
  loop();
  return true;
}
function onResize(){ if(!T.ready) return; fitCamera(); }
function fitCamera(){
  var stage=S.stage; if(!stage||!T.ready) return;
  var w=stage.clientWidth||900, h=stage.clientHeight||420;
  T.ren.setSize(w,h,false);
  var aspect=w/h; T.cam.aspect=aspect;
  /* الكادر بيتحسب من صف الكروت ودواير الشيبس نفسهم، مش من عرض الطاولة كله:
     على موبايل 360×800 الحساب القديم كان يبعد الكاميرا لـ٢٥ وحدة فالطاولة تطلع شريحة فاضية. */
  var cardW=0.66*CARD_S, cardH=0.92*CARD_S;
  var zTop=LAY.dealerZ-cardH*0.62-0.16;
  var zBot=LAY.circleZ+0.78;
  var halfW=LAY.boxesX[2]+cardW*0.66;
  var vFov=T.cam.fov*Math.PI/180;
  var cy=(zTop+zBot)/2, vExt=(zBot-zTop)/2;
  var dV=vExt/Math.tan(vFov/2);
  var dH=halfW/Math.tan(vFov/2)/Math.max(0.40,aspect);
  /* الشريط العلوي والأزرار تحت بيغطوا جزء من الستيدج، فالكادر بيتحسب على المنطقة اللي باينة بس */
  var topPx=112, botPx=104;
  var band=Math.max(0.45, 1-(topPx+botPx)/h);
  var d=Math.max(dV,dH)*1.04/band;
  d=Math.max(9,Math.min(d,22));
  var el=58*Math.PI/180;
  var tgt=new THREE.Vector3(0,0,cy*0.35 - ((topPx-botPx)/2)*0.0);
  T.cam.position.set(0, tgt.y+d*Math.sin(el), tgt.z+d*Math.cos(el));
  T.cam.lookAt(tgt);
  T.cam.updateMatrixWorld(); T.cam.updateProjectionMatrix();
}

/* ---------- رسم الحالة على الطاولة ---------- */
function MX(x){ return (x/LAY.tableW + 0.5)*T.markW; }
function MZ(z){ return (z/LAY.tableH + 0.5)*T.markH; }
var WU = 2048/LAY.tableW; /* بكسل لكل وحدة عالم */
var LABELS=['بيتك','البيت التاني','البيت التالت'];

function drawMarks(){
  if(!T.markCtx) return;
  var g=T.markCtx, W=T.markW, H=T.markH;
  g.clearRect(0,0,W,H);
  g.textAlign='center'; g.textBaseline='middle';
  /* علامة الطاولة في النص: «21» دهبي باهت يملأ الفراغ من غير ما يزحم الكروت */
  g.save();
  g.globalAlpha=0.055; g.fillStyle='#F3C56A';
  g.font='900 '+Math.round(0.62*WU)+'px Tajawal, Arial, sans-serif';
  g.fillText('21', MX(0.0), MZ(0.30));
  g.restore();
  /* خط الموزّع */
  g.strokeStyle='rgba(243,197,106,.20)'; g.lineWidth=3;
  g.beginPath(); g.moveTo(MX(-2.45),MZ(-0.62)); g.lineTo(MX(2.45),MZ(-0.62)); g.stroke();
  /* مجموع الموزّع تحت كروته، جوه الطاولة */
  var dvis=(S.hidden&&S.dealer.length>1)? S.dealer.slice(0,1) : S.dealer;
  var dline='الموزّع' + (dvis.length? '  ·  '+total(dvis) : '');
  g.font='900 '+Math.round(0.135*WU)+'px Tajawal, Arial, sans-serif';
  var dw=g.measureText(dline).width+0.40*WU;
  g.fillStyle='rgba(4,26,18,.78)';
  roundRect(g, MX(LAY.dealerLabX)-dw/2, MZ(LAY.dealerLabZ)-0.13*WU, dw, 0.26*WU, 0.13*WU); g.fill();
  g.strokeStyle='rgba(243,197,106,.45)'; g.lineWidth=3; g.stroke();
  g.fillStyle='#FFE9A8'; g.fillText(dline, MX(LAY.dealerLabX), MZ(LAY.dealerLabZ)+2);
  /* مجموع إيدك تحت كروتك — زي سطر الموزّع */
  for(var bi=0;bi<S.nBoxes;bi++){
    var bx0=S.boxes[bi]; if(!bx0||!bx0.hand||!bx0.hand.length) continue;
    var plab=(S.nBoxes>1 ? (bi===0?'إنت':'بيت '+(bi+1)) : 'إنت') + '  ·  ' + total(bx0.hand);
    g.font='900 '+Math.round(0.125*WU)+'px Tajawal, Arial, sans-serif';
    var pw=g.measureText(plab).width+0.34*WU;
    var px0=MX(S.nBoxes===1?0:LAY.boxesX[bi]), pz0=MZ(LAY.handZ+0.82);
    g.fillStyle='rgba(4,26,18,.80)';
    roundRect(g, px0-pw/2, pz0-0.115*WU, pw, 0.23*WU, 0.115*WU); g.fill();
    g.strokeStyle='rgba(243,197,106,.45)'; g.lineWidth=3; g.stroke();
    g.fillStyle='#FFE9A8'; g.fillText(plab, px0, pz0+2);
  }
  /* كل بيت في عمود لوحده: الاسم فوق، الدايره في النص، النتيجة تحت */
  for(var i=0;i<3;i++){
    var on = i<S.nBoxes;
    var cx=MX(LAY.boxesX[i]);
    var b=S.boxes[i], t=total(b.hand);
    /* الاسم */
    var nm = LABELS[i];
    g.font='900 '+Math.round(0.105*WU)+'px Tajawal, Arial, sans-serif';
    var nw=g.measureText(nm).width+0.30*WU;
    g.fillStyle='rgba(4,26,18,.70)';
    roundRect(g, cx-nw/2, MZ(LAY.labelZ)-0.11*WU, nw, 0.22*WU, 0.11*WU); g.fill();
    g.fillStyle = on ? '#EAF6EC' : 'rgba(234,246,236,.42)';
    g.fillText(nm, cx, MZ(LAY.labelZ)+1);
    /* الدايره */
    var r=LAY.circleR*WU;
    g.beginPath(); g.arc(cx, MZ(LAY.circleZ), r, 0, Math.PI*2);
    var rg=g.createRadialGradient(cx, MZ(LAY.circleZ)-r*0.3, r*0.1, cx, MZ(LAY.circleZ), r);
    rg.addColorStop(0, on? 'rgba(255,233,168,.10)' : 'rgba(255,255,255,.03)');
    rg.addColorStop(1, 'rgba(0,0,0,.24)');
    g.fillStyle=rg; g.fill();
    g.setLineDash(on?[]:[8,10]);
    g.lineWidth = (S.phase==='bet' && on && i===S.sel) ? 7 : 4;
    g.strokeStyle = on ? ((S.phase==='bet' && i===S.sel) ? 'rgba(255,232,150,.95)' : 'rgba(255,233,168,.55)') : 'rgba(255,233,168,.20)';
    g.stroke(); g.setLineDash([]);
    /* النتيجة تحت الدايره */
    if(b.res){
      var rt = (b.res==='blackjack'?'بلاك جاك ٣:٢ ':(b.res==='win'?'كسبت ':(b.res==='lose'?'خسرت ':'تعادل '))) + t;
      g.font='900 '+Math.round(0.125*WU)+'px Tajawal, Arial, sans-serif';
      var rw=g.measureText(rt).width+0.4*WU;
      g.fillStyle = (b.res==='win'||b.res==='blackjack') ? 'rgba(46,160,110,.95)' : (b.res==='lose' ? 'rgba(200,58,52,.95)' : 'rgba(243,197,106,.95)');
      roundRect(g, cx-rw/2, MZ(LAY.resZ)-0.13*WU, rw, 0.26*WU, 0.13*WU); g.fill();
      g.fillStyle = b.res==='push' ? '#2A1B04' : '#04170E';
      g.fillText(rt, cx, MZ(LAY.resZ)+1);
    }
  }
  T.markTex.needsUpdate=true;
}
function cardSlotPos(n, cx, cz){
  var cardW = 0.66*CARD_S;
  var step = n<=1 ? 0 : Math.max(0.55, Math.min(cardW*1.16, 6.4/(n-1)));
  var out=[];
  for(var i=0;i<n;i++){
    out.push({ x: cx + (i-(n-1)/2)*step, z: cz + i*0.055, rz: 0 });
  }
  return out;
}
function makeCard(card, hidden, upright){
  var grp=new THREE.Group();
  var body=new THREE.Mesh(GEO.card, MAT.paper);
  body.castShadow=true; body.receiveShadow=true;
  grp.add(body);
  var fm=new THREE.MeshStandardMaterial({ map: hidden? backTex() : faceTex(card), transparent:false, alphaTest:0.45, roughness:0.95, metalness:0.0, envMapIntensity:0.08 });
  var face=new THREE.Mesh(GEO.face, fm);
  face.position.z=0.012;
  if(upright){ fm.map.center.set(0.5,0.5); fm.map.rotation=Math.PI; }
  grp.add(face);
  grp.scale.setScalar(CARD_S);
  return grp;
}
function placeCard(mesh, x, z, rz, key, fromDeck, upright){
  var holder=new THREE.Group();
  holder.position.set(x, 0.0055, z);
  holder.rotation.x=-Math.PI/2+0.34;
  var inner=new THREE.Group();
  inner.rotation.z=Math.PI+rz;
  inner.add(mesh);
  holder.add(inner);
  T.cardsG.add(holder);
  if(!S.seen[key] && fromDeck){
    var f=new THREE.Vector3(T.deck.position.x, 0.18, T.deck.position.z);
    var t=new THREE.Vector3(x, 0.0055, z);
    holder.position.copy(f);
    T.anims.push({ o:holder, f:f, t:t, d:280, s:(performance.now?performance.now():Date.now()) });
  }
  S.seen[key]=1;
}
function chipMesh(v){
  var g=new THREE.Mesh(GEO.chip, [
    new THREE.MeshStandardMaterial({ map:chipSideTex(v), roughness:0.42, metalness:0.05, envMapIntensity:0.8 }),
    new THREE.MeshStandardMaterial({ map:chipFaceTex(v), roughness:0.36, metalness:0.06, envMapIntensity:0.9 }),
    new THREE.MeshStandardMaterial({ map:chipFaceTex(v), roughness:0.5, metalness:0.05 })
  ]);
  g.castShadow=true; g.receiveShadow=true;
  return g;
}
function paint(){
  if(!S.root) return;
  var bank=S.root.querySelector('.bj-bank');
  if(bank) bank.innerHTML='الشيبس <b>'+S.bank+'</b>';
  var sc=S.root.querySelector('.bj-score');
  if(sc) sc.innerHTML='جولات <b>'+S.rounds+'</b> · كسبت <b>'+S.wins+'</b> · خسرت <b>'+S.losses+'</b>'+(S.pushes?' · تعادل <b>'+S.pushes+'</b>':'');
  var B=S.btns||{};
  function show(k,on){ if(B[k]) B[k].style.display = on ? '' : 'none'; }
  var betPhase=S.phase==='bet', playPhase=S.phase==='play', donePhase=S.phase==='done';
  show('b1',betPhase); show('b2',betPhase); show('b3',betPhase);
  show('b1',betPhase||donePhase); show('b2',betPhase||donePhase); show('b3',betPhase||donePhase);
  show('c50',betPhase||donePhase); show('c10',betPhase||donePhase); show('clr',betPhase||donePhase); show('deal',betPhase||donePhase);
  show('hit',playPhase); show('stand',playPhase);
  if(B.b1){ B.b1.className='bj-btn'+(S.nBoxes===1?'':' ghost'); B.b2.className='bj-btn'+(S.nBoxes===2?'':' ghost'); B.b3.className='bj-btn'+(S.nBoxes===3?'':' ghost'); }
  if(B.deal) B.deal.disabled = totalBets()>S.bank;
  if(!T.ready) return;
  /* الكروت */
  while(T.cardsG.children.length){ T.cardsG.remove(T.cardsG.children[0]); }
  while(T.chipsG.children.length){ T.chipsG.remove(T.chipsG.children[0]); }
  var dSlots=cardSlotPos(S.dealer.length, 0, LAY.dealerZ);
  S.dealer.forEach(function(c,i){
    var p=dSlots[i];
    var hidden = (S.hidden && i===1);
    placeCard(makeCard(c, hidden), p.x, p.z, p.rz, 'd'+i+(hidden?'x':c.rank+c.suit), true);
  });
  for(var b=0;b<3;b++){
    var box=S.boxes[b];
    if(b>=S.nBoxes && !box.hand.length) continue;
    var slots=cardSlotPos(box.hand.length, S.nBoxes===1?0:LAY.boxesX[b], LAY.handZ);
    box.hand.forEach(function(c,i){
      var p=slots[i];
      placeCard(makeCard(c,false,true), p.x, p.z, p.rz, 'b'+b+'c'+i+c.rank+c.suit, true, true);
    });
    /* الشيبس */
    var chips=chipsFor(box.bet);
    var n=chips.length;
    chips.forEach(function(v,i){
      var m=chipMesh(v);
      var y=0.019 + (n-1-i)*0.036;
      m.position.set(LAY.boxesX[b], y, LAY.circleZ);
      m.rotation.y=Math.random()*Math.PI;
      T.chipsG.add(m);
      var key='ch'+b+i+v;
      if(!S.seen[key]){
        var f=new THREE.Vector3(LAY.boxesX[b], y+0.45, LAY.circleZ+0.35);
        var t=new THREE.Vector3(LAY.boxesX[b], y, LAY.circleZ);
        m.position.copy(f);
        T.anims.push({ o:m, f:f, t:t, d:240, s:(performance.now?performance.now():Date.now()) });
      }
      S.seen[key]=1;
    });
  }
  drawMarks();
  T.dirty=true;
}
function loop(){
  if(!T.ready) return;
  var now=(performance.now?performance.now():Date.now());
  var busy=false;
  for(var i=T.anims.length-1;i>=0;i--){
    var a=T.anims[i], p=Math.min(1,(now-a.s)/a.d), e=1-Math.pow(1-p,3);
    a.o.position.set(a.f.x+(a.t.x-a.f.x)*e, a.f.y+(a.t.y-a.f.y)*e, a.f.z+(a.t.z-a.f.z)*e);
    busy=true;
    if(p>=1) T.anims.splice(i,1);
  }
  if(true){ T.ren.render(T.scene,T.cam); T.dirty=false; }
  T.raf=requestAnimationFrame(loop);
}
function pickBox(ev){
  if(!T.ready) return -1;
  var r=T.ren.domElement.getBoundingClientRect();
  var ndc=new THREE.Vector2(((ev.clientX-r.left)/r.width)*2-1, -((ev.clientY-r.top)/r.height)*2+1);
  var ray=new THREE.Raycaster(); ray.setFromCamera(ndc, T.cam);
  var plane=new THREE.Plane(new THREE.Vector3(0,1,0), 0);
  var pt=new THREE.Vector3();
  if(!ray.ray.intersectPlane(plane, pt)) return -1;
  if(pt.z < LAY.handZ-1.0 || pt.z > LAY.circleZ+0.55) return -1;
  var best=-1, bd=1e9;
  for(var i=0;i<3;i++){ var d=Math.abs(pt.x-LAY.boxesX[i]); if(d<bd){ bd=d; best=i; } }
  return bd<0.88 ? best : -1;
}
function setBoxes(n){
  S.nBoxes=n; if(S.sel>=n) S.sel=0;
  for(var i=n;i<3;i++){ if(S.boxes[i]) S.boxes[i].bet=0; }
  paint();
}
function mount(host){
  inject(); refill(); S.bank=500; S.rounds=0; S.wins=0; S.losses=0; S.pushes=0; S.dealer=[]; S.hidden=true;
  S.phase='bet'; S.nBoxes=1; resetBoxes();
  var root=document.createElement('div'); root.className='bj-root'; S.root=root;
  var stage=document.createElement('div'); stage.className='bj-stage'; S.stage=stage;
  var top=document.createElement('div'); top.className='bj-top';
  var t1=document.createElement('div'); t1.className='bj-tag'; t1.innerHTML='بلاك جاك · <b>21</b>';
  var bank=document.createElement('div'); bank.className='bj-tag bj-bank'; bank.innerHTML='الشيبس <b>500</b>';
  var sc=document.createElement('div'); sc.className='bj-tag bj-score'; sc.innerHTML='جولات <b>0</b> · كسبت <b>0</b> · خسرت <b>0</b>';
  top.appendChild(t1); top.appendChild(bank); top.appendChild(sc);
  /* الشريط بره شجرة اللعبة (على body) عشان يتثبت على قدّ الشاشة، وميتغطّاش على «رجوع» أبدًا */
  var prev=document.getElementById('bj-msg-fixed'); if(prev && prev.parentNode) prev.parentNode.removeChild(prev);
  var msg=document.createElement('div'); msg.className='bj-msg'; msg.id='bj-msg-fixed';
  stage.appendChild(top); document.body.appendChild(msg);
  var ctl=document.createElement('div'); ctl.className='bj-ctl';
  S.btns={};
  (function(){
    function mk(key,cls,label,fn){ var b=document.createElement('button'); b.className=cls; b.textContent=label; b.onclick=fn; ctl.appendChild(b); S.btns[key]=b; return b; }
    mk('b1','bj-btn','1 بيت',function(){ setBoxes(1); });
    mk('b2','bj-btn','2 بيت',function(){ setBoxes(2); });
    mk('b3','bj-btn','3 بيت',function(){ setBoxes(3); });
    var c50=mk('c50','bj-chipbtn c50','50',function(){ addChip(50); });
    var c10=mk('c10','bj-chipbtn c10','10',function(){ addChip(10); });
    mk('clr','bj-btn ghost','امسح',function(){ S.boxes[S.sel].bet=0; paint(); });
    var db=mk('deal','bj-btn hero','وزّع',deal); if(db) db.className='bj-btn hero';
    mk('hit','bj-btn','اسحب',hit);
    mk('stand','bj-btn ghost','قف',stand);
    try {
      c50.style.backgroundImage='url('+chipFaceTex(50).image.toDataURL()+')';
      c10.style.backgroundImage='url('+chipFaceTex(10).image.toDataURL()+')';
    } catch(e){}
  })();
  root.appendChild(stage); stage.appendChild(ctl);
  /* test hook: lets the screenshot harness deal a hand without pixel clicking */
  try{ window.__bjTest={ chip:addChip, deal:deal, hit:hit, stand:stand, boxes:setBoxes, state:function(){ return { phase:S.phase, bank:S.bank, hidden:S.hidden, dealer:(S.dealer||[]).map(function(c){return c.r+c.s;}), boxes:(S.boxes||[]).map(function(b){ return { bet:b.bet, cards:(b.cards||[]).map(function(c){return c.r+c.s;}), total:(function(){ var t=0,a=0;(b.cards||[]).forEach(function(c){ if(c.r==='A'){a++;t+=11;} else if(['K','Q','J','10'].indexOf(c.r)>=0){t+=10;} else t+=parseInt(c.r,10); }); while(t>21&&a>0){t-=10;a--;} return t; })() }; }) }; } }; }catch(e){}
  host.appendChild(root);
  var ok=build3D();
  if(ok){
    stage.addEventListener('pointerdown', function(ev){
      if(S.phase!=='bet') return;
      var i=pickBox(ev);
      if(i>=0 && i<S.nBoxes){ S.sel=i; paint(); }
    });
  } else {
    say('<b>متصفحك مش بيدعم 3D</b>');
  }
  paint();
}
window.CafeGames.register({
  id:'blackjack', name:'بلاك جاك',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="7.5" y="4" width="9" height="13" rx="1.6" stroke="#F3C56A" stroke-width="1.5"/><path d="M9.5 8.5h5M9.5 11.5h5M9.5 14.5h3" stroke="#F3C56A" stroke-width="1.3" stroke-linecap="round"/><path d="M5.5 7v11.5a2 2 0 002 2h6" stroke="#F3C56A" stroke-width="1.3" stroke-linecap="round"/></svg>',
  tagline:'21 · تلات بيوت · شيبس 3D',
  mount: mount
});
window.BlackjackGame={state:S, deal:deal, hit:hit, stand:stand, addChip:addChip, paint:paint, select:function(i){ if(S.phase==='bet'&&i<3){ S.sel=i; paint(); } }, three:T };
})(typeof window !== 'undefined' ? window : this);
