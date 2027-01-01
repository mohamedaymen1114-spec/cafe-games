/* الفرق بين الصورتين: مشهد كافيه مجسّم مرتين، واللاعب بيدوّر على الفروق السبعة */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
function num(v){ return String(v); }

/* الصورتين متولّدين من /downloads/iconrender/spot.html، والإحداثيات متحسوبة
   بنفس الكاميرا اللي رسمت المشهد (project للـ3D على الشاشة) */
var DIFFS = [
  { k:'handle', x:0.347, y:0.469, r:0.090, label:'مقبض الفنجان' },
  { k:'spoon',  x:0.290, y:0.680, r:0.090, label:'المعلقة' },
  { k:'book',   x:0.860, y:0.400, r:0.100, label:'لون الكتاب' },
  { k:'leaf',   x:0.870, y:0.575, r:0.085, label:'ورق الزرعة' },
  { k:'lid',    x:0.560, y:0.610, r:0.095, label:'غطا السكر' },
  { k:'napkin', x:0.190, y:0.690, r:0.095, label:'مكان الفوطة' },
  { k:'coffee', x:0.153, y:0.455, r:0.080, label:'لون القهوة' }
];
var SECONDS = 120;

var CSS = `
.spt-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;box-sizing:border-box;
  background:radial-gradient(120% 60% at 50% -10%,#4A3A20 0%,rgba(74,58,32,0) 62%),
    linear-gradient(180deg,#241A0E 0%,#1A130A 58%,#120D07 100%)!important;background-color:#120D07!important;
  color:#F6E7C8;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(16px + env(safe-area-inset-top)) 18px calc(8px + env(safe-area-inset-bottom)) 18px;
  overflow-y:auto}
html body .cafe-host.cafe-host .spt-root{background:linear-gradient(180deg,rgba(5,3,1,.72) 0%,rgba(5,3,1,.30) 17%,rgba(5,3,1,0) 42%,rgba(5,3,1,.28) 86%,rgba(5,3,1,.62) 100%),url(assets/tex/cafe-table.jpg) center/cover no-repeat,#1A100A!important}
.spt-name{flex:0 0 auto;text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFD966;text-shadow:0 2px 6px rgba(0,0,0,.55)}
.spt-bar{flex:0 0 auto;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.spt-box{display:flex;flex-direction:column;align-items:center;padding:4px 12px;border-radius:12px;
  border:2px solid #F5C451;background:linear-gradient(180deg,#4A3A20,#241A0E);
  box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.25)}
.spt-box span{font:800 10px 'Tajawal',sans-serif;color:#FFE9A8}
.spt-box b{font:900 15px 'Tajawal',sans-serif;color:#fff;direction:ltr}
.spt-stage{flex:1 1 auto;min-height:0;position:relative;width:auto;max-width:100%;height:100%;max-height:calc(100vh - 236px);aspect-ratio:1/1;margin-inline:auto;aspect-ratio:1/1;border-radius:16px;overflow:hidden;
  border:2px solid rgba(245,196,81,.55);box-shadow:0 10px 24px rgba(0,0,0,.5);background:#120D07;touch-action:manipulation}
.spt-img{position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat}
.spt-mark{position:absolute;border-radius:50%;border:3px solid #4ADE80;background:rgba(74,222,128,.18);
  box-shadow:0 0 0 2px rgba(0,0,0,.45),0 0 14px rgba(74,222,128,.7);pointer-events:none;
  animation:spt-pop .28s ease-out}
@keyframes spt-pop{from{transform:scale(.4);opacity:.2}to{transform:scale(1);opacity:1}}
.spt-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:18px}
.spt-acts{flex:0 0 auto;display:flex;gap:8px;padding-bottom:8px}
.spt-act{flex:1 1 0;padding:14px 0;border-radius:14px;cursor:pointer;font:900 16px 'Tajawal',sans-serif;
  color:#22160A;border:2px solid #FFF0B8;background:linear-gradient(180deg,#FFD966,#E0A21F);
  box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55)}
.spt-act.ghost{color:#FFF3C4;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(0,0,0,.25));
  border-color:rgba(245,196,81,.55);box-shadow:0 5px 0 rgba(0,0,0,.28)}
.spt-act:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.3)}
`;
function inject(){
  if (document.getElementById('spt-css')) return;
  var st=document.createElement('style'); st.id='spt-css'; st.textContent=CSS; document.head.appendChild(st);
}

var S = { found:{}, left:SECONDS, timer:0, running:false, wrong:0, view:'a' };

function mount(host){
  inject();
  var root=document.createElement('div'); root.className='spt-root';
  var nm=document.createElement('div'); nm.className='spt-name'; nm.textContent='الفرق بين الصورتين';
  var bar=document.createElement('div'); bar.className='spt-bar';
  function box(l){ var b=document.createElement('div'); b.className='spt-box';
    var s=document.createElement('span'); s.textContent=l;
    var v=document.createElement('b'); v.textContent='0'; b.appendChild(s); b.appendChild(v);
    bar.appendChild(b); return v; }
  var vFound=box('لقيت'), vTime=box('ثانية');
  var stage=document.createElement('div'); stage.className='spt-stage';
  var img=document.createElement('div'); img.className='spt-img';
  img.style.backgroundImage='url("assets/spot/spot1-a.webp")';
  stage.appendChild(img);
  var msg=document.createElement('div'); msg.className='spt-msg'; msg.textContent='';
  var acts=document.createElement('div'); acts.className='spt-acts';
  root.appendChild(nm); root.appendChild(bar); root.appendChild(stage); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  S.rootEl=root; S.found={}; S.wrong=0; S.left=SECONDS; S.view='a';

  var total=DIFFS.length;
  vFound.textContent='0 / '+num(total);

  function act(label,fn,ghost){ var b=document.createElement('button'); b.className='spt-act'+(ghost?' ghost':'');
    b.type='button'; b.textContent=label; b.onclick=fn; acts.appendChild(b); return b; }

  var swap=act('شوف الصورة التانية', function(){
    snd('tap'); S.view = (S.view==='a' ? 'b' : 'a');
    img.style.backgroundImage='url("assets/spot/spot1-'+(S.view)+'.webp")';
    swap.textContent = S.view==='a' ? 'شوف الصورة التانية' : 'ارجع للصورة الأولى';
  }, true);

  function place(k){
    var d=null; for (var i=0;i<DIFFS.length;i++) if (DIFFS[i].k===k) d=DIFFS[i];
    if(!d) return;
    var m=document.createElement('div'); m.className='spt-mark';
    m.style.left=((d.x-d.r)*100)+'%'; m.style.top=((d.y-d.r)*100)+'%';
    m.style.width=(d.r*2*100)+'%'; m.style.height=(d.r*2*100)+'%';
    stage.appendChild(m);
  }

  stage.addEventListener('click', function(e){
    if (!S.running) return;
    var r=stage.getBoundingClientRect();
    var nx=(e.clientX-r.left)/r.width, ny=(e.clientY-r.top)/r.height;
    var hit=null, best=9;
    DIFFS.forEach(function(d){
      if (S.found[d.k]) return;
      var dx=nx-d.x, dy=ny-d.y, dist=Math.sqrt(dx*dx+dy*dy);
      if (dist<=d.r && dist<best){ best=dist; hit=d; }
    });
    if (hit){
      S.found[hit.k]=1; place(hit.k); snd('win');
      var n=Object.keys(S.found).length;
      vFound.textContent=num(n)+' / '+num(total);
      msg.textContent='صح! '+hit.label+' ('+num(n)+' من '+num(total)+')';
      if (n>=total) finish();
    } else {
      S.wrong++; snd('tap');
      msg.textContent='مش هنا — جرّب تاني';
    }
  });

  start();
  return { destroy: function(){ S.running=false; clearInterval(S.timer); } };

  function start(){
    S.running=true; S.left=SECONDS;
    vTime.textContent=num(S.left);
    msg.textContent='دوّر على '+num(total)+' فروق';
    clearInterval(S.timer);
    S.timer=setInterval(function(){
      S.left--;
      vTime.textContent=num(Math.max(0,S.left));
      if (S.left<=0){ clearInterval(S.timer); finish(); }
    },1000);
  }

  function finish(){
    S.running=false; clearInterval(S.timer);
    var n=Object.keys(S.found).length;
    var score = n*10 + (n>=total ? 30 : 0);
    if (window.CafeEndScreen){
      CafeEndScreen.show({ host:S.rootEl, win:n>=total,
        title: n>=total ? 'لقيته كله!' : 'خلص الوقت',
        sub: 'لقيت ' + num(n) + ' من ' + num(total) + ' فروق',
        stats:[ {label:'الفروق', value:n}, {label:'إجمالي الفروق', value:total},
                {label:'غلطات', value:S.wrong} ],
        button:'رجوع للألعاب', onClose: function(){ try{ backHome(); }catch(e){} } });
      return;
    }
    msg.textContent='لقيت '+num(n)+' من '+num(total);
  }
}

window.CafeGames.register({
  id:'spot', name:'الفرق بين الصورتين',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="5" width="7.5" height="14" rx="1.6"/><rect x="13.5" y="5" width="7.5" height="14" rx="1.6"/><path d="M12 5v14"/></svg>',
  tagline:'مشهد كافيه مجسّم · 7 فروق · دقيقتين',
  mount: mount
});
})();
