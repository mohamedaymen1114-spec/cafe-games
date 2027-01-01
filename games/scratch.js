/* ورق الخدش: كارت فيه 9 خانات مخفية، خدش 3 رموز زي بعض تكسب. بلا فلوس. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var CSS = `
.sc-root{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;
  background:linear-gradient(rgba(10,6,3,.28),rgba(10,6,3,.44)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat;
  color:#F6EAD2;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.sc-table{position:absolute;left:1.2%;right:1.2%;top:1.5%;bottom:1.5%;z-index:0;pointer-events:none;border-radius:34px;border:8px solid transparent;
  background:
    linear-gradient(160deg,rgba(255,255,255,.10),rgba(0,0,0,.16) 45%,rgba(0,0,0,.32)) padding-box,
    radial-gradient(120% 90% at 50% 6%,#2C8A5F 0%,#1B6B49 42%,#0F4A33 74%,#082B1E 100%) padding-box,
    linear-gradient(160deg,#8A6A34,#F0D79A 26%,#7A5A2A 58%,#E8CE92 82%,#6E5024) border-box;
  box-shadow:0 24px 56px rgba(0,0,0,.6),inset 0 0 90px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.10)}
.sc-top{position:relative;z-index:1;display:flex;align-items:center;justify-content:space-between;padding:6px 14px 0}
.sc-tag{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;background:rgba(6,20,13,.55);border:1px solid rgba(243,197,106,.3);
  border-radius:999px;padding:3px 12px}
.sc-mid{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:4px}
.sc-card{position:relative;width:min(94%,1120px);aspect-ratio:1.86/1;max-height:100%;
  border-radius:18px;padding:10px;
  background:linear-gradient(160deg,#FFE9A8,#E7BE62 34%,#C8922F 68%,#F3D89B);
  box-shadow:0 18px 40px rgba(0,0,0,.62),inset 0 2px 0 rgba(255,255,255,.55),inset 0 -8px 20px rgba(0,0,0,.22)}
.sc-grid{position:absolute;inset:10px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:8px;border-radius:12px;overflow:hidden}
.sc-scratch{position:absolute;left:10px;top:10px;width:calc(100% - 20px);height:calc(100% - 20px);border-radius:12px;touch-action:none;cursor:crosshair;z-index:3}
.sc-tile{position:relative;border-radius:12px;background:linear-gradient(160deg,#12251B,#0A1710);
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.30),inset 0 6px 14px rgba(0,0,0,.55);
  display:grid;place-items:center;overflow:hidden;cursor:pointer;user-select:none}
.sc-tile .sc-sym{font:900 clamp(26px,4.4vw,58px)/1 'Tajawal',sans-serif;color:#FFE9A8;opacity:1;transform:scale(1)}
.sc-tile.open{background:linear-gradient(160deg,#FFFDF6,#E9E2D2);box-shadow:inset 0 0 0 1px rgba(0,0,0,.2),0 4px 10px rgba(0,0,0,.35)}
.sc-tile.open .sc-sym{color:#1C2430}
.sc-tile.hit{box-shadow:inset 0 0 0 3px #5FE0A8,0 0 16px rgba(95,224,168,.55)}
.sc-ctl{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:8px;padding:2px 10px 8px;flex-wrap:wrap}
.sc-btn{border:0;border-radius:12px;padding:9px 16px;font:900 12.5px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFE9A8,#DFA63C);box-shadow:0 3px 0 rgba(0,0,0,.35)}
.sc-btn.ghost{background:rgba(243,197,106,.16);border:1px solid rgba(243,197,106,.35);color:#F6E3B4;box-shadow:none}
.sc-msg{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);text-align:center;font:900 14px 'Tajawal',sans-serif;
  color:#FFF3D2;background:rgba(6,16,11,.84);border:1px solid rgba(243,197,106,.4);border-radius:14px;padding:9px 18px;
  box-shadow:0 12px 30px rgba(0,0,0,.6);z-index:6;display:none}
.sc-msg.show{display:block}
.sc-msg b{color:#FFE9A8}
@media (orientation:landscape) and (max-height:560px){
  .sc-root{--ch:330px}
  .sc-btn{padding:7px 12px;font-size:11.5px}
}
@media (orientation:portrait){ .sc-root{--ch:420px}
  /* the card was a thin strip in the middle of an empty screen: 250px dead above it
     and 270px below. it now takes the width and the grid fills it. */
  .sc-card{width:94%;aspect-ratio:1/1.06;max-height:78vh}
  .sc-top{flex-wrap:wrap;row-gap:6px;justify-content:center;gap:6px}
  .sc-tag{order:3;flex:1 0 100%;text-align:center} }
`;
function inject(){ if (document.getElementById('sc-css')) return; var s=document.createElement('style'); s.id='sc-css'; s.textContent=CSS; document.head.appendChild(s); }
var SYMS=['♠','♥','♦','♣','★','●','▲','◆','☕'];
var S={ cells:[], open:[], done:false, wins:0, plays:0, root:null, host:null };
function shuffle(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function makeCard(){
  var pool = shuffle(SYMS.slice());
  var pick = pool.slice(0,3);
  var cells = [pick[0], pick[1], pick[2]];
  var rest = SYMS.filter(function(x){ return pick.indexOf(x)<0; });
  while (cells.length<9) cells.push(rest[Math.floor(Math.random()*rest.length)]);
  S.cells = shuffle(cells);
  S.open = []; S.done=false;
}
function say(t,ms){
  var el=S.root&&S.root.querySelector('.sc-msg'); if(!el) return;
  el.innerHTML=t; el.classList.add('show');
  if(ms){ clearTimeout(say._t); say._t=setTimeout(function(){ el.classList.remove('show'); },ms); }
}
function counts(){
  var m={}; S.open.forEach(function(i){ m[S.cells[i]]=(m[S.cells[i]]||0)+1; });
  return m;
}
function check(){
  var m=counts(), best=0, sym='';
  Object.keys(m).forEach(function(k){ if (m[k]>best){ best=m[k]; sym=k; } });
  var tiles=S.root.querySelectorAll('.sc-tile');
  Array.prototype.forEach.call(tiles, function(t){ t.classList.remove('hit'); });
  if (best>=3){
    S.done=true;
    Array.prototype.forEach.call(tiles, function(t,i){ if (S.cells[i]===sym) t.classList.add('hit'); });
    S.wins++;
    snd('win');
    say('<b>كسبت!</b> 3 × ' + sym, 0);
    render();
    return true;
  }
  if (S.open.length>=9){ S.done=true; say('مفيش 3 زي بعض · جرّب كارت جديد', 0); render(); return true; }
  return false;
}
function openTile(i, quiet){
  if (S.done || S.open.indexOf(i)>=0) return;
  if (!quiet) snd('tile');
  S.open.push(i);
  var t=S.root.querySelectorAll('.sc-tile')[i];
  if (t) t.classList.add('open');
  /* الخانة اللي اتكشفت بتتشال من طبقة الخدش كلها */
  try {
    var cv=S.cv, tr=tileRect(i);
    if (cv && tr){
      var dpr=cv.width/Math.max(1,S.cvRect.width), ctx=cv.getContext('2d');
      ctx.globalAlpha=1; ctx.globalCompositeOperation='destination-out';
      ctx.fillStyle='#000';
      ctx.fillRect(tr.x*dpr, tr.y*dpr, tr.w*dpr, tr.h*dpr);
    }
  } catch(e){}
  updateLeft();
  check();
}
function render(){
  var root=S.root; if(!root) return;
  var card=root.querySelector('.sc-card'); card.innerHTML='';
  var grid=document.createElement('div'); grid.className='sc-grid';
  S.cells.forEach(function(sym,i){
    var d=document.createElement('div'); d.className='sc-tile'+(S.open.indexOf(i)>=0?' open':'');
    var sp=document.createElement('div'); sp.className='sc-sym'; sp.textContent=sym;
    d.appendChild(sp);
    grid.appendChild(d);
  });
  card.appendChild(grid);
  var cv=document.createElement('canvas'); cv.className='sc-scratch'; card.appendChild(cv);
  paintCover(cv);
  bindScratch(cv);
  var st=root.querySelector('.sc-score');
  if (st) st.textContent='كسبت ' + S.wins + ' من ' + S.plays;
  updateLeft();
}
function updateLeft(){
  /* محمد ٦:٢٦م: العداد بيعدّ الكروت اللي لسه تتخدش، مش خانات — طول ما فيه كارت قدامك يبقى ١ */
  var left=S.root&&S.root.querySelector('.sc-left');
  if (left) left.textContent = S.done ? 'فاضل 0 كارت' : 'فاضل 1 كارت';
}
/* طبقة الخدش: كانفس فوق الكارت، والخدش بيشيل البكسل تحته */
function paintCover(cv){
  var r=cv.getBoundingClientRect();
  if (r.width<60){ requestAnimationFrame(function(){ if (document.body.contains(cv)) paintCover(cv); }); return; }
  var dpr=Math.min(2,window.devicePixelRatio||1);
  cv.width=Math.max(1,Math.round(r.width*dpr));
  cv.height=Math.max(1,Math.round(r.height*dpr));
  cv.style.width=Math.round(r.width)+'px'; cv.style.height=Math.round(r.height)+'px';
  var ctx=cv.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.globalCompositeOperation='source-over';
  var g=ctx.createLinearGradient(0,0,r.width,r.height);
  g.addColorStop(0,'#D8B45E'); g.addColorStop(.4,'#9A7630'); g.addColorStop(.7,'#C79C46'); g.addColorStop(1,'#7A5C24');
  ctx.fillStyle=g; ctx.fillRect(0,0,r.width,r.height);
  var W=r.width, H=r.height, rad=Math.min(26,H*0.09);
  function rr(x,y,w,h,r2){ ctx.beginPath(); ctx.moveTo(x+r2,y); ctx.lineTo(x+w-r2,y);
    ctx.quadraticCurveTo(x+w,y,x+w,y+r2); ctx.lineTo(x+w,y+h-r2);
    ctx.quadraticCurveTo(x+w,y+h,x+w-r2,y+h); ctx.lineTo(x+r2,y+h);
    ctx.quadraticCurveTo(x,y+h,x,y+h-r2); ctx.lineTo(x,y+r2);
    ctx.quadraticCurveTo(x,y,x+r2,y); ctx.closePath(); }
  /* نقش خفيف على الطبقة */
  ctx.strokeStyle='rgba(255,255,255,.10)'; ctx.lineWidth=1.5;
  for (var x2=-H; x2<W; x2+=13){ ctx.beginPath(); ctx.moveTo(x2,0); ctx.lineTo(x2+H,H); ctx.stroke(); }
  /* إطار الكارت: خط فاتح جوه وخط غامق بره */
  ctx.strokeStyle='rgba(255,244,214,.60)'; ctx.lineWidth=3; rr(9,9,W-18,H-18,rad); ctx.stroke();
  ctx.strokeStyle='rgba(88,62,20,.45)'; ctx.lineWidth=1.5; rr(17,17,W-34,H-34,Math.max(10,rad-6)); ctx.stroke();
  /* شعار الكافيه في نص الكارت */
  var cx=W/2, cy=H*0.44, R=Math.max(16,Math.min(W,H)*0.15);
  var rg=ctx.createRadialGradient(cx-R*0.3,cy-R*0.3,R*0.2,cx,cy,R);
  rg.addColorStop(0,'#2C8A5F'); rg.addColorStop(1,'#0B3324');
  ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fillStyle=rg; ctx.fill();
  ctx.lineWidth=3; ctx.strokeStyle='rgba(255,233,168,.88)'; ctx.stroke();
  ctx.fillStyle='#FFE9A8'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.font='900 '+Math.round(R*1.05)+'px Tajawal,sans-serif';
  ctx.fillText('\u2660', cx, cy+R*0.06);
  /* النص تحت الشعار */
  ctx.fillStyle='rgba(255,255,255,.92)';
  ctx.font='900 '+Math.max(13,Math.round(H*0.075))+'px Tajawal,sans-serif';
  ctx.fillText('اخدش بإصبعك هنا', cx, H*0.80);
  /* لمعة قطرية */
  var sh=ctx.createLinearGradient(0,0,W,H);
  sh.addColorStop(0,'rgba(255,255,255,0)'); sh.addColorStop(.42,'rgba(255,255,255,0)');
  sh.addColorStop(.50,'rgba(255,255,255,.26)'); sh.addColorStop(.58,'rgba(255,255,255,0)');
  sh.addColorStop(1,'rgba(255,255,255,0)');
  ctx.fillStyle=sh; ctx.fillRect(0,0,W,H);
  S.cv=cv; S.cvRect=r;
}
function tileRect(i){
  var card=S.root&&S.root.querySelector('.sc-card'); if(!card) return null;
  var t=card.querySelectorAll('.sc-tile')[i]; if(!t) return null;
  var r=t.getBoundingClientRect(), c=card.getBoundingClientRect();
  return {x:r.left-c.left-10, y:r.top-c.top-10, w:r.width, h:r.height};
}
function clearedRatio(i){
  var cv=S.cv; if(!cv) return 0;
  var tr=tileRect(i); if(!tr) return 0;
  var dpr=cv.width/Math.max(1,S.cvRect.width);
  var ctx=cv.getContext('2d');
  var x=Math.max(0,Math.round(tr.x*dpr)), y=Math.max(0,Math.round(tr.y*dpr));
  var w=Math.max(1,Math.round(tr.w*dpr)), h=Math.max(1,Math.round(tr.h*dpr));
  x=Math.min(x,cv.width-w); y=Math.min(y,cv.height-h);
  var d;
  try { d=ctx.getImageData(x,y,w,h).data; } catch(e){ return 1; }
  var clear=0, total=0;
  for (var k=3;k<d.length;k+=4*7){ total++; if (d[k]<40) clear++; }
  return total?clear/total:0;
}
function scanTiles(){
  if (S.done) return;
  for (var i=0;i<9;i++){
    if (S.open.indexOf(i)>=0) continue;
    if (clearedRatio(i)>0.14) openTile(i, true);
  }
}
function bindScratch(cv){
  var drawing=false, last=null, t0=0;
  function pos(e){
    var r=cv.getBoundingClientRect();
    return { x:(e.clientX-r.left), y:(e.clientY-r.top), r:r };
  }
  function dot(ctx,p){
    ctx.globalAlpha=1; ctx.globalCompositeOperation='destination-out';
    ctx.fillStyle='#000';
    ctx.beginPath(); ctx.arc(p.x,p.y,26,0,Math.PI*2); ctx.fill();
  }
  function line(ctx,a,b){
    ctx.globalAlpha=1; ctx.globalCompositeOperation='destination-out';
    ctx.strokeStyle='#000';
    ctx.lineWidth=52; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
  }
  cv.addEventListener('pointerdown', function(e){
    if (S.done) return;
    try { cv.setPointerCapture(e.pointerId); } catch(err){}
    drawing=true; last=pos(e); t0=Date.now();
    var ctx=cv.getContext('2d'); dot(ctx,last);
    e.preventDefault();
  });
  cv.addEventListener('pointermove', function(e){
    if (!drawing || S.done) return;
    var p=pos(e), ctx=cv.getContext('2d');
    line(ctx,last,p); last=p;
    if (Date.now()-t0>110){ t0=Date.now(); scanTiles(); }
    e.preventDefault();
  });
  function end(e){
    if (!drawing) return;
    drawing=false;
    try { cv.releasePointerCapture(e.pointerId); } catch(err){}
    scanTiles();
  }
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('pointerleave', function(e){ if (drawing) end(e); });

  /* نفس الخدش باللمس والماوس لو المتصفح مش بيبعت pointer events */
  var usedPointer = false;
  cv.addEventListener('pointerdown', function(){ usedPointer = true; });
  function xy(e){ var r=cv.getBoundingClientRect(); return { x:e.clientX-r.left, y:e.clientY-r.top }; }
  function tdown(e){
    if (usedPointer || S.done) return false;
    var p=xy(e); drawing=true; last=p; t0=Date.now();
    dot(cv.getContext('2d'),p); return true;
  }
  function tmove(e){
    if (usedPointer || !drawing || S.done) return false;
    var p=xy(e), ctx=cv.getContext('2d');
    line(ctx,last,p); last=p;
    if (Date.now()-t0>110){ t0=Date.now(); scanTiles(); }
    return true;
  }
  function tup(){ if (usedPointer || !drawing) return; drawing=false; scanTiles(); }
  cv.addEventListener('touchstart', function(e){ var t=e.touches[0]; if(t && tdown(t)) e.preventDefault(); }, {passive:false});
  cv.addEventListener('touchmove', function(e){ var t=e.touches[0]; if(t && tmove(t)) e.preventDefault(); }, {passive:false});
  cv.addEventListener('touchend', tup);
  cv.addEventListener('touchcancel', tup);
  cv.addEventListener('mousedown', function(e){ if(tdown(e)) e.preventDefault(); });
  cv.addEventListener('mousemove', tmove);
  cv.addEventListener('mouseup', tup);
  cv.addEventListener('mouseleave', tup);
}
function newCard(){ S.plays++; snd('flip'); hideMsg(); makeCard(); render(); }
function hideMsg(){ var el=S.root&&S.root.querySelector('.sc-msg'); if (el) el.classList.remove('show'); }
function mount(host){
  inject();
  S.host=host; makeCard(); S.wins=0; S.plays=0; S.open=[]; S.done=false;
  var root=document.createElement('div'); root.className='sc-root'; S.root=root;
  var table=document.createElement('div'); table.className='sc-table';
  var top=document.createElement('div'); top.className='sc-top';
  var t1=document.createElement('div'); t1.className='sc-tag'; t1.textContent='ورق الخدش · بلا فلوس';
  var sc=document.createElement('div'); sc.className='sc-score sc-tag';
  top.appendChild(t1); top.appendChild(sc);
  var mid=document.createElement('div'); mid.className='sc-mid';
  var card=document.createElement('div'); card.className='sc-card';
  mid.appendChild(card);
  var ctl=document.createElement('div'); ctl.className='sc-ctl';
  var l=document.createElement('div'); l.className='sc-left sc-tag';
  var bNew=document.createElement('button'); bNew.className='sc-btn'; bNew.textContent='كارت جديد'; bNew.onclick=newCard;
  ctl.appendChild(l); ctl.appendChild(bNew);
  var msg=document.createElement('div'); msg.className='sc-msg';
  root.appendChild(table); root.appendChild(top); root.appendChild(mid); root.appendChild(ctl); root.appendChild(msg);
  host.appendChild(root);
  render();
}
window.CafeGames.register({
  id:'scratch', name:'ورق الخدش',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none"><rect x="3.5" y="6" width="17" height="12" rx="2" stroke="#F3C56A" stroke-width="1.5"/><path d="M6 15l3-3 2.5 2.5L15 11l3 4" stroke="#F3C56A" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  tagline:'9 خانات · 3 زي بعض',
  mount: mount
});
window.ScratchGame={state:S, newCard:newCard};
})(typeof window !== 'undefined' ? window : this);
