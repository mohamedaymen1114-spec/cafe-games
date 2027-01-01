/* لعبة الحروف: حرف عشوائي + خمس خانات (جماد/حيوان/بلد/أكلة/مهنة) + وقت، والنقط على الإجابات الصح */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
function num(v){ return String(v); }
var LETTERS = ['أ','ب','ت','ث','ج','ح','خ','د','ر','ز','س','ش','ص','ط','ع','ف','ق','ك','ل','م','ن','ه','و','ي'];
var CATS = [
  { k:'jamad',  n:'جماد',  hint:'حاجة مش بتتحرك' },
  { k:'haya',   n:'حيوان', hint:'أي حيوان أو طير' },
  { k:'balad',  n:'بلد',   hint:'بلد أو مدينة' },
  { k:'akla',   n:'أكلة',  hint:'أكل أو شرب' },
  { k:'mehna',  n:'مهنة',  hint:'شغلانة أو وظيفة' }
];
var ROUNDS = 3, SECONDS = 60;
var CSS = `
.hr-root{position:absolute;inset:0;box-shadow:inset 0 0 0 2000px #0A2E1F;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 60% at 50% -10%,#2A7A55 0%,rgba(42,122,85,0) 62%),
    linear-gradient(180deg,#17553D 0%,#0F3D2B 58%,#0A2E1F 100%)!important;background-color:#0A2E1F!important;
  color:#F6F3E4;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(52px + env(safe-area-inset-top)) 54px calc(50px + env(safe-area-inset-bottom)) 40px;
  box-sizing:border-box;overflow-y:auto}
.hr-top{flex:0 0 auto;display:flex;flex-direction:column;gap:6px}
.hr-name{text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFD966;text-shadow:0 2px 6px rgba(0,0,0,.55)}
.hr-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.hr-box{display:flex;flex-direction:column;align-items:center;padding:5px 14px;border-radius:12px;
  border:2px solid #F5C451;background:linear-gradient(180deg,#2E8C61,#134F36);
  box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35)}
.hr-box span{font:800 10px 'Tajawal',sans-serif;color:#FFE9A8}
.hr-box b{font:900 15px 'Tajawal',sans-serif;color:#FFF6DE;direction:ltr}
.hr-letter{flex:0 0 auto;display:flex;align-items:center;justify-content:center;gap:12px;padding:4px 0 2px}
.hr-l{width:60px;height:60px;border-radius:16px;display:grid;place-items:center;
  font:900 32px 'Tajawal',sans-serif;color:#2A1B04;
  background:linear-gradient(180deg,#FFF3C4,#FFD24A 45%,#C9922B);
  border:3px solid #FFF0B8;box-shadow:0 10px 22px rgba(0,0,0,.55),inset 0 3px 0 rgba(255,255,255,.8)}
.hr-lsub{font:800 12px 'Tajawal',sans-serif;color:#FFE9A8;max-width:130px;line-height:1.4}
.hr-time{flex:0 0 auto;height:12px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;
  border:2px solid rgba(245,196,81,.55)}
.hr-time i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#4ADE80,#FFD24A 60%,#FF6B6B);
  transition:width .25s linear}
.hr-form{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:6px;margin-inline-end:6px;direction:rtl;
  background:radial-gradient(120% 90% at 50% 10%,#1B6446,#0C3524 85%);border:1px solid rgba(243,197,106,.26);
  border-radius:18px;padding:10px 9px;box-shadow:inset 0 0 36px rgba(0,0,0,.4),0 8px 20px rgba(0,0,0,.35)}
.hr-f{display:flex;flex-direction:column;align-items:stretch;gap:3px}
.hr-fl{font:900 11.5px 'Tajawal',sans-serif;color:#FFE9A8;text-align:right;padding-inline-start:0;padding-inline-end:6px}
.hr-in{flex:1 1 auto;min-width:0;height:32px;border-radius:12px;padding:0 12px;direction:rtl;text-align:right;
  border:2px solid rgba(245,196,81,.55);background:rgba(6,26,18,.6);color:#FFF6DE;
  font:700 15px 'Tajawal',sans-serif;outline:none}
.hr-in:focus{border-color:#FFD966;box-shadow:0 0 0 3px rgba(255,217,102,.25)}
html body .cafe-host.cafe-host .hr-in{height:30px!important;font-size:15px!important;background:rgba(247,240,224,.94)!important;color:#141008!important;border:2px solid rgba(199,154,62,.85)!important}
html body .cafe-host.cafe-host .hr-fl{font-size:12px!important;line-height:1.15!important}
html body .cafe-host.cafe-host .hr-l{width:64px!important;height:64px!important;font-size:36px!important}
html body .cafe-host.cafe-host .hr-form{gap:4px!important}
html body .cafe-host.cafe-host .hr-f{gap:2px!important}
.hr-in.ok{border-color:#4ADE80;background:rgba(12,60,30,.6)}
.hr-in.no{border-color:#FF6B6B;background:rgba(70,16,16,.6)}
.hr-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:18px}
.hr-acts{flex:0 0 auto;display:flex;gap:8px;padding-bottom:8px}
.hr-act{flex:1 1 0;padding:14px 0;border-radius:14px;cursor:pointer;
  font:900 16px 'Tajawal',sans-serif;color:#22160A;border:2px solid #FFF0B8;
  background:linear-gradient(180deg,#FFD966,#E0A21F);
  box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55)}
.hr-act:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.3)}
.hr-act[disabled]{opacity:.45}
`;
function inject(){
  if (document.getElementById('hr-css')) return;
  var st=document.createElement('style'); st.id='hr-css'; st.textContent=CSS; document.head.appendChild(st);
}
var S = { round:0, score:0, hits:0, best:0, letter:'', left:SECONDS, timer:0, running:false, inputs:{} };

function norm(s){ return String(s||'').trim().replace(/[أإآا]/g,'ا').replace(/[ىي]/g,'ي').replace(/ة/g,'ه'); }
function startsWithLetter(word, letter){
  var w = norm(word), l = norm(letter);
  if (w.length < 3) return false;
  if (w.charAt(0) === l) return true;
  /* الألف واللام: «ال» في أول الكلمة ما تمنعش القبول */
  if (w.indexOf('ال') === 0 && w.charAt(2) === l) return true;
  return false;
}

function mount(host){
  inject();
  var root = document.createElement('div'); root.className='hr-root';
  var top = document.createElement('div'); top.className='hr-top';
  var nm = document.createElement('div'); nm.className='hr-name'; nm.textContent='لعبة الحروف';
  var row = document.createElement('div'); row.className='hr-row';
  function box(label){ var b=document.createElement('div'); b.className='hr-box';
    var s=document.createElement('span'); s.textContent=label;
    var v=document.createElement('b'); v.textContent='0'; b.appendChild(s); b.appendChild(v); return {el:b,val:v}; }
  var bScore = box('نقطتك'), bRound = box('الجولة');
  row.appendChild(bScore.el); row.appendChild(bRound.el);
  top.appendChild(nm); top.appendChild(row);

  var letterWrap = document.createElement('div'); letterWrap.className='hr-letter';
  var letterEl = document.createElement('div'); letterEl.className='hr-l'; letterEl.textContent='؟';
  var lsub = document.createElement('div'); lsub.className='hr-lsub'; lsub.textContent='اكتب كلمة تبدأ بالحرف في كل خانة';
  letterWrap.appendChild(letterEl); letterWrap.appendChild(lsub);

  var time = document.createElement('div'); time.className='hr-time';
  var timeBar = document.createElement('i'); time.appendChild(timeBar);

  var form = document.createElement('div'); form.className='hr-form';
  S.inputs = {};
  CATS.forEach(function(c){
    var f = document.createElement('div'); f.className='hr-f';
    var l = document.createElement('div'); l.className='hr-fl'; l.textContent=c.n;
    var i = document.createElement('input'); i.className='hr-in'; i.type='text'; i.setAttribute('placeholder', c.hint);
    i.setAttribute('autocomplete','off'); i.setAttribute('spellcheck','false');
    f.appendChild(l); f.appendChild(i);
    form.appendChild(f);
    S.inputs[c.k] = i;
  });

  var msg = document.createElement('div'); msg.className='hr-msg'; msg.textContent='';

  var acts = document.createElement('div'); acts.className='hr-acts';
  var act = document.createElement('button'); act.className='hr-act'; act.textContent='احسب';
  acts.appendChild(act);

  root.appendChild(top); root.appendChild(letterWrap); root.appendChild(time);
  root.appendChild(form); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);

  S.rootEl = root; S.el = { letter:letterEl, lsub:lsub, bar:timeBar, msg:msg, act:act, score:bScore.val, round:bRound.val };
  S.round = 0; S.score = 0; S.hits = 0; S.best = 0;

  act.onclick = function(){ submit(); };
  nextRound();
  return { destroy: function(){ S.running=false; clearInterval(S.timer); } };

  function nextRound(){
    S.round++;
    if (S.round > ROUNDS) return finish();
    S.letter = LETTERS[Math.floor(Math.random()*LETTERS.length)];
    S.left = SECONDS;
    S.running = true;
    S.el.letter.textContent = S.letter;
    S.el.lsub.textContent = 'كل كلمة تبدأ بحرف «' + S.letter + '»';
    S.el.round.textContent = num(S.round) + ' / ' + num(ROUNDS);
    S.el.act.disabled = false; S.el.act.textContent = 'احسب';
    Object.keys(S.inputs).forEach(function(k){ var i=S.inputs[k]; i.value=''; i.className='hr-in'; i.disabled=false; });
    S.el.bar.style.width = '100%';
    S.el.msg.textContent = 'عندك ' + num(SECONDS) + ' ثانية';
    clearInterval(S.timer);
    S.timer = setInterval(function(){
      S.left--;
      var pct = Math.max(0, Math.min(100, Math.round(S.left / SECONDS * 100)));
      S.el.bar.style.width = pct + '%';
      if (S.left <= 0){ clearInterval(S.timer); submit(); }
    }, 1000);
  }

  function submit(){
    if (!S.running) return;
    S.running = false;
    clearInterval(S.timer);
    S.el.act.disabled = true;
    var got = 0;
    CATS.forEach(function(c){
      var i = S.inputs[c.k];
      var ok = startsWithLetter(i.value, S.letter);
      i.disabled = true;
      i.className = 'hr-in ' + (ok ? 'ok' : 'no');
      if (ok){ got++; }
    });
    var roundScore = got * 10 + (got === CATS.length ? 25 : 0);
    S.score += roundScore;
    S.hits += got;
    if (roundScore > S.best) S.best = roundScore;
    S.el.score.textContent = num(S.score);
    snd(got >= 3 ? 'win' : 'tap');
    S.el.msg.textContent = got === CATS.length
      ? 'كامل! ' + num(got) + ' إجابات + 25 بونص = ' + num(roundScore) + ' نقطة'
      : num(got) + ' إجابة صح من ' + num(CATS.length) + ' · +' + num(roundScore) + ' نقطة';
    S.el.act.textContent = S.round >= ROUNDS ? 'النتيجة' : 'الجولة اللي بعدها';
    S.el.act.disabled = false;
    S.el.act.onclick = function(){
      if (S.round >= ROUNDS) return finish();
      S.el.act.onclick = function(){ submit(); };
      nextRound();
    };
  }

  function finish(){
    S.running = false; clearInterval(S.timer);
    if (window.CafeEndScreen){
      CafeEndScreen.show({ host: S.rootEl, win: S.score >= 90,
        title: S.score >= 90 ? 'لعبة جامدة!' : 'خلصت الجولات',
        sub: 'مجموعك ' + num(S.score) + ' نقطة',
        stats: [ {label:'النقاط', value:S.score}, {label:'كلمات صح', value:S.hits},
                 {label:'أحسن جولة', value:S.best}, {label:'الجولات', value:ROUNDS} ],
        button:'رجوع للألعاب', onClose: function(){ try { backHome(); } catch(e){} } });
      return;
    }
    S.el.msg.textContent = 'مجموعك ' + num(S.score) + ' نقطة';
  }
}

window.CafeGames.register({
  id:'huruf', name:'لعبة الحروف',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><path d="M4 19V6h5.5a3.2 3.2 0 0 1 0 6.4H4"/><path d="M14 19l4-13 4 13"/><path d="M15.4 15.2h5.2"/></svg>',
  tagline:'حرف + 5 خانات · 60 ثانية · 3 جولات',
  mount: mount
});
})();
