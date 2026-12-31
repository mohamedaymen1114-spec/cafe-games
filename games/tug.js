/* شد الحبل: دور بدور — اللاعب يشدّ بمقياس قوة، والخصم بيشدّ قدامه خطوة خطوة. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
function num(v){ return String(v); }

var WIN = 5;                 /* لازم تشدّ 5 خطوات لصالحك */
var CSS = `
.tg-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 60% at 50% -10%,#2E7A52 0%,rgba(60,107,255,0) 62%),
    linear-gradient(180deg,#163024 0%,#10231A 58%,#0B1712 100%)!important;background-color:#0B1712!important;
  color:#EFFFF8;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(58px + env(safe-area-inset-top)) 42px calc(66px + env(safe-area-inset-bottom));
  box-sizing:border-box}
.tg-top{flex:0 0 auto;display:flex;flex-direction:column;gap:6px}
.tg-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFD966;text-shadow:0 2px 6px rgba(0,0,0,.55)}
.tg-scores{display:flex;gap:8px;justify-content:center}
.tg-box{display:flex;flex-direction:column;align-items:center;padding:5px 14px;border-radius:12px;
  border:2px solid #F5C451;background:linear-gradient(180deg,#2E7A52,#163024);
  box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35)}
.tg-box span{font:800 10px 'Tajawal',sans-serif;color:#FFE9A8}
.tg-box b{font:900 15px 'Tajawal',sans-serif;color:#fff;direction:ltr}
.tg-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:12px}
.tg-field{position:relative;width:100%;flex:1 1 auto;min-height:0;max-height:64vh;border-radius:16px;overflow:hidden;
  border:2px solid rgba(245,196,81,.55);box-shadow:0 14px 30px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.18);
  background:linear-gradient(180deg,#F3C56A 0%,#FFE9A8 38%,#7CBF6A 39%,#3E8B3A 62%,#2A6329 100%)}
.tg-sky{position:absolute;inset:0 0 58% 0;background:radial-gradient(60% 80% at 22% 12%,#FFF6C9,rgba(255,246,201,0) 60%)}
.tg-cloud{position:absolute;height:14px;border-radius:999px;background:rgba(255,255,255,.85);
  box-shadow:0 3px 6px rgba(0,0,0,.12)}
.tg-ground{position:absolute;left:0;right:0;bottom:0;height:42%;
  background:linear-gradient(180deg,#4E9B41 0%,#2F6B2C 60%,#1E4A1E 100%)}
.tg-dirt{position:absolute;left:0;right:0;bottom:0;height:16px;
  background:repeating-linear-gradient(90deg,#3A2A16 0 10px,#2C2010 10px 20px)}
.tg-center{position:absolute;top:8%;bottom:8%;left:50%;width:2px;transform:translateX(-50%);
  background:linear-gradient(180deg,rgba(255,255,255,0),rgba(255,246,201,.75) 20%,rgba(255,246,201,.75) 80%,rgba(255,255,255,0));
  box-shadow:0 0 10px rgba(255,246,201,.6);z-index:2}
.tg-rope{position:absolute;left:5%;right:5%;top:56%;height:22px;transform:translateY(-50%);z-index:3}
.tg-braid{position:absolute;inset:0;border-radius:999px;
  background:repeating-linear-gradient(58deg,#E9D3A0 0 6px,#B98F4E 6px 12px);
  box-shadow:inset 0 3px 0 rgba(255,255,255,.45),inset 0 -4px 0 rgba(0,0,0,.35),0 6px 12px rgba(0,0,0,.45)}
.tg-knot{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px 0 0 -22px;
  transition:transform .42s cubic-bezier(.25,1.3,.4,1);z-index:4}
.tg-knot b{position:absolute;inset:0;border-radius:50%;
  background:radial-gradient(60% 55% at 35% 28%,#FFF3C4,#E0A21F 52%,#8A5A12 100%);
  box-shadow:0 6px 12px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.7)}
.tg-knot.pull-l{animation:tgPullL .34s ease}
.tg-knot.pull-r{animation:tgPullR .34s ease}
@keyframes tgPullL{50%{margin-left:-27px}100%{margin-left:-17px}}
@keyframes tgPullR{50%{margin-left:-7px}100%{margin-left:-17px}}
.tg-hand{position:absolute;top:50%;width:24px;height:24px;margin-top:-12px;border-radius:7px;
  background:linear-gradient(180deg,#FFE1B5,#C98A4B);box-shadow:0 3px 6px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.6)}
.tg-hand.l{left:-34px}.tg-hand.r{right:-34px}
.tg-mate{position:absolute;top:56%;transform:translateY(-50%);width:46px;height:64px;border-radius:13px;
  background:linear-gradient(180deg,#5B8CFF,#2551D6);border:2px solid #FFE9A8;
  box-shadow:0 8px 14px rgba(0,0,0,.45),inset 0 2px 0 rgba(255,255,255,.5)}
.tg-mate.l{left:8px;background:linear-gradient(180deg,#FF6B6B,#C4232B)}
.tg-mate.r{right:8px}
.tg-arm{position:absolute;top:50%;height:12px;width:26px;margin-top:-6px;border-radius:6px;
  background:linear-gradient(180deg,#FFE1B5,#C98A4B);box-shadow:0 3px 6px rgba(0,0,0,.4),inset 0 2px 0 rgba(255,255,255,.55)}
.tg-mate.l .tg-arm{right:-24px}
.tg-mate.r .tg-arm{left:-24px}
.tg-mate i{position:absolute;left:50%;top:-19px;width:26px;height:26px;margin-left:-13px;border-radius:50%;
  background:radial-gradient(60% 55% at 35% 28%,#FFE8C8,#D9A06A 60%,#8B5A2B 100%);box-shadow:0 3px 6px rgba(0,0,0,.45)}
.tg-float{position:absolute;top:36%;left:50%;transform:translateX(-50%);font:900 20px 'Tajawal',sans-serif;
  color:#FFD966;text-shadow:0 3px 8px rgba(0,0,0,.7);opacity:0;z-index:6;pointer-events:none}
.tg-float.go{animation:tgFloat .9s ease-out}
@keyframes tgFloat{0%{opacity:0;transform:translate(-50%,10px) scale(.8)}
  25%{opacity:1;transform:translate(-50%,-4px) scale(1.15)}100%{opacity:0;transform:translate(-50%,-30px) scale(1)}}
.tg-track{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:6px;padding:8px 4px;
  border-radius:14px;border:2px solid rgba(245,196,81,.45);background:linear-gradient(180deg,rgba(20,38,98,.9),rgba(10,23,70,.9))}
.tg-pip{width:16px;height:16px;border-radius:50%;background:rgba(255,255,255,.16);
  box-shadow:inset 0 2px 4px rgba(0,0,0,.5)}
.tg-pip.mid{width:20px;height:20px;background:linear-gradient(180deg,#FFF3C4,#E0A21F);
  box-shadow:0 0 10px rgba(255,214,102,.8)}
.tg-pip.on-l{background:linear-gradient(180deg,#FF8A8A,#C4232B);box-shadow:0 0 10px rgba(255,107,107,.8)}
.tg-pip.on-r{background:linear-gradient(180deg,#7FA6FF,#2551D6);box-shadow:0 0 10px rgba(91,140,255,.8)}
.tg-msg{flex:0 0 auto;text-align:center;font:900 13.5px 'Tajawal',sans-serif;color:#FFE9A8;min-height:20px;
  text-shadow:0 2px 5px rgba(0,0,0,.5)}
.tg-msg.turn-opp{color:#FFB4B4}
.tg-power{flex:0 0 auto;position:relative;height:26px;border-radius:999px;overflow:hidden;
  border:2px solid #F5C451;background:linear-gradient(180deg,#12245F,#0B1712);
  box-shadow:inset 0 3px 8px rgba(0,0,0,.6)}
.tg-zone{position:absolute;left:38%;width:24%;top:0;bottom:0;
  background:linear-gradient(180deg,rgba(74,222,128,.55),rgba(21,156,75,.55))}
.tg-mark{position:absolute;top:-2px;bottom:-2px;width:6px;border-radius:3px;left:0;
  background:linear-gradient(180deg,#FFF3C4,#E0A21F);box-shadow:0 0 12px rgba(255,214,102,.95)}
.tg-power.off{opacity:.35}
.tg-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:2px solid rgba(245,196,81,.7);
  background:linear-gradient(180deg,rgba(43,79,196,.95),rgba(14,32,96,.95));
  font:700 11.5px 'Tajawal',sans-serif;color:#EFFFF8;line-height:1.55}
.tg-acts{flex:0 0 auto;display:flex;gap:8px}
.tg-act{flex:1 1 0;padding:14px 0;border-radius:14px;cursor:pointer;
  font:900 16px 'Tajawal',sans-serif;color:#22160A;border:2px solid #FFF0B8;
  background:linear-gradient(180deg,#FFD966,#E0A21F);
  box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55)}
.tg-act:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.5)}
.tg-act[disabled]{opacity:.45;cursor:default;transform:none}
`;
function inject(){
  if (document.getElementById('tg-css')) return;
  var st=document.createElement('style'); st.id='tg-css'; st.textContent=CSS; document.head.appendChild(st);
}

var S = { pos:0, pulls:0, best:0, turn:'me', busy:false, running:false, t0:0, raf:0, el:{} };

function mount(host){
  inject();
  var root = document.createElement('div'); root.className='tg-root';

  var top = document.createElement('div'); top.className='tg-top';
  var nm = document.createElement('div'); nm.className='tg-name'; nm.textContent='شد الحبل';
  var sc = document.createElement('div'); sc.className='tg-scores';
  function box(label){ var b=document.createElement('div'); b.className='tg-box';
    var s=document.createElement('span'); s.textContent=label;
    var v=document.createElement('b'); v.textContent='0'; b.appendChild(s); b.appendChild(v); return {el:b,val:v}; }
  var bOpp = box('الخصم'), bMe = box('أنت');
  sc.appendChild(bOpp.el); sc.appendChild(bMe.el);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className='tg-stage';
  var field = document.createElement('div'); field.className='tg-field';
  var sky = document.createElement('div'); sky.className='tg-sky'; field.appendChild(sky);
  for (var i=0;i<3;i++){
    var cl=document.createElement('div'); cl.className='tg-cloud';
    cl.style.left=(8+i*30)+'%'; cl.style.top=(10+i*7)+'%'; cl.style.width=(36+i*10)+'px';
    field.appendChild(cl);
  }
  var ground=document.createElement('div'); ground.className='tg-ground'; field.appendChild(ground);
  var dirt=document.createElement('div'); dirt.className='tg-dirt'; field.appendChild(dirt);
  var ctr=document.createElement('div'); ctr.className='tg-center'; field.appendChild(ctr);
  var mateL=document.createElement('div'); mateL.className='tg-mate l'; mateL.innerHTML='<i></i><span class="tg-arm"></span>'; field.appendChild(mateL);
  var mateR=document.createElement('div'); mateR.className='tg-mate r'; mateR.innerHTML='<i></i><span class="tg-arm"></span>'; field.appendChild(mateR);
  var rope=document.createElement('div'); rope.className='tg-rope';
  var braid=document.createElement('div'); braid.className='tg-braid'; rope.appendChild(braid);
  var knot=document.createElement('div'); knot.className='tg-knot';
  var kn=document.createElement('b'); knot.appendChild(kn);
  var hL=document.createElement('div'); hL.className='tg-hand l'; knot.appendChild(hL);
  var hR=document.createElement('div'); hR.className='tg-hand r'; knot.appendChild(hR);
  rope.appendChild(knot); field.appendChild(rope);
  var fl=document.createElement('div'); fl.className='tg-float'; field.appendChild(fl);
  stage.appendChild(field);
  var track=document.createElement('div'); track.className='tg-track';
  var pips=[];
  for (var pi=0; pi<11; pi++){
    var pp=document.createElement('div'); pp.className='tg-pip'+(pi===5?' mid':'');
    track.appendChild(pp); pips.push(pp);
  }
  stage.appendChild(track);

  var msg=document.createElement('div'); msg.className='tg-msg'; stage.appendChild(msg);

  var power=document.createElement('div'); power.className='tg-power';
  var zone=document.createElement('div'); zone.className='tg-zone'; power.appendChild(zone);
  var mark=document.createElement('i'); mark.className='tg-mark'; power.appendChild(mark);

  var tip=document.createElement('div'); tip.className='tg-tip';
  tip.textContent='دور بدور: دورك تدوس «اسحب» والمؤشر جوه المنطقة الخضرا = شدّة قوية (3). الخصم بيشدّ قدامك بعدك. أول واحد يوصّل 5 خطوات يكسب.';

  var acts=document.createElement('div'); acts.className='tg-acts';
  var act=document.createElement('button'); act.className='tg-act'; act.textContent='اسحب!';
  acts.appendChild(act);

  stage.appendChild(power); stage.appendChild(tip); stage.appendChild(acts);
  root.appendChild(top); root.appendChild(stage); host.appendChild(root);

  S.rootEl=root; S.el={knot:knot,fl:fl,msg:msg,mark:mark,power:power,act:act,bMe:bMe.val,bOpp:bOpp.val,field:field,pips:pips};
  S.pos=0; S.pulls=0; S.best=0;

  act.onclick = function(){
    if (S.busy || S.turn!=='me' || !S.running) return;
    stopMeter();
    var x = meterX();
    var d = Math.abs(x - 0.5);                  /* 0 = المنتصف */
    var strength = d < 0.09 ? 3 : (d < 0.2 ? 2 : 1);
    if (strength > S.best) S.best = strength;
    S.pulls++;
    applyPull(strength, 'me');
  };

  startRound();
  return { destroy: function(){ S.running=false; stopMeter(); } };

  /* ---------- الحلقة ---------- */
  function startRound(){
    S.running = true; S.turn='me'; S.busy=false;
    S.el.power.classList.remove('off');
    S.el.act.disabled=false;
    say('دورك — دوس «اسحب» والمؤشر في النص', false);
    startMeter();
    paint();
  }
  function say(t, opp){ S.el.msg.textContent=t; S.el.msg.className='tg-msg'+(opp?' turn-opp':''); }
  function paint(){
    S.el.bMe.textContent = num(Math.max(0, S.pos));
    S.el.bOpp.textContent = num(Math.max(0, -S.pos));
    S.el.knot.style.transform = 'translateX(' + (S.pos * 12) + 'px)';
    if (S.el.pips) S.el.pips.forEach(function(pp, idx){
      pp.className = 'tg-pip' + (idx===5 ? ' mid' : '');
      var off = idx - 5;                         /* -5..+5 */
      if (off !== 0 && S.pos !== 0 && Math.sign(off) === Math.sign(S.pos) && Math.abs(off) <= Math.abs(S.pos)){
        pp.className += S.pos > 0 ? ' on-r' : ' on-l';
      }
    });
  }
  function startMeter(){
    S.t0 = performance.now();
    (function tick(t){
      if (!S.running || S.turn!=='me'){ return; }
      var x = meterX(t);
      S.el.mark.style.left = (x*100).toFixed(2) + '%';
      S.raf = requestAnimationFrame(tick);
    })(performance.now());
  }
  function meterX(t){
    t = t || performance.now();
    var ph = ((t - S.t0) % 1400) / 1400;         /* 0..1 */
    return ph < 0.5 ? ph*2 : (1-ph)*2;           /* ذهاب وعودة */
  }
  function stopMeter(){ if (S.raf) cancelAnimationFrame(S.raf); S.raf=0; }

  function applyPull(strength, who){
    S.busy = true; S.el.act.disabled=true;
    S.pos += (who==='me' ? strength : -strength);
    if (S.pos > WIN) S.pos = WIN;
    if (S.pos < -WIN) S.pos = -WIN;
    knot.classList.remove('pull-l','pull-r');
    void knot.offsetWidth;
    knot.classList.add(who==='me' ? 'pull-r' : 'pull-l');
    snd(who==='me' ? 'tap' : 'lose');
    S.el.fl.textContent = (who==='me' ? '+' : '−') + num(strength);
    S.el.fl.style.color = who==='me' ? '#FFD966' : '#FFB4B4';
    S.el.fl.classList.remove('go'); void S.el.fl.offsetWidth; S.el.fl.classList.add('go');
    paint();
    if (strength===3) say(who==='me' ? 'شدّة قوية!' : 'الخصم شدّ بقوة', who!=='me');
    else if (strength===2) say(who==='me' ? 'شدّة كويسة' : 'الخصم شدّ', who!=='me');
    else say(who==='me' ? 'شدّة ضعيفة — ركّز على النص' : 'الخصم شدّ شدّة خفيفة', who!=='me');

    setTimeout(function(){
      if (S.pos >= WIN) return finish(true);
      if (S.pos <= -WIN) return finish(false);
      if (who==='me'){ opponentTurn(); }
      else { S.busy=false; S.turn='me'; S.el.act.disabled=false;
             say('دورك — دوس «اسحب» والمؤشر في النص', false); startMeter(); }
    }, 560);
  }

  function opponentTurn(){
    S.turn='opp'; S.busy=true; stopMeter();
    S.el.power.classList.add('off');
    S.el.act.disabled=true;
    say('دور خصمك... بيشدّ', true);
    var wait = 700 + Math.round(Math.random()*450);
    setTimeout(function(){
      if (!S.running) return;
      var r = Math.random();
      var st = r < 0.3 ? 3 : (r < 0.7 ? 2 : 1);
      applyPull(st, 'opp');
    }, wait);
  }

  function finish(win){
    S.running=false; stopMeter(); S.busy=true; S.el.act.disabled=true;
    if (window.CafeEndScreen){
      CafeEndScreen.show({ host: S.rootEl, win: win,
        title: win ? 'كسبت الجولة!' : 'خسرت الجولة',
        sub: win ? 'شدّيت الخصم لصالحك' : 'الخصم كان أقوى — عوّضها',
        stats: [ {label:'شدّاتك', value:S.pulls}, {label:'أقوى شدّة', value:S.best},
                 {label:'خطوات لصالحك', value:Math.max(0,S.pos)},
                 {label:'خطوات للخصم', value:Math.max(0,-S.pos)} ],
        button:'رجوع للألعاب', onClose: function(){ try { backHome(); } catch(e){} } });
      return;
    }
    say(win ? 'كسبت الجولة' : 'خسرت الجولة', !win);
  }
}

window.CafeGames.register({
  id:'tug', name:'شد الحبل',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><path d="M3 15c3-3 6-3 9 0s6 3 9 0"/><circle cx="12" cy="15" r="2.2"/><path d="M5 10l2 2M9 9l1.4 2M15 9l-1.4 2M19 10l-2 2"/></svg>',
  tagline:'دور بدور · اسحب في الوقت المناسب · أول 5 خطوات',
  mount: mount
});
})();
