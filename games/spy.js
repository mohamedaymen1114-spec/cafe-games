/* الجاسوس: تمرير الجهاز — كل اللاعبين يشوفو الكلمة إلا واحد، وبعد النقاش بيصوّتو مين الجاسوس */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
function num(v){ return String(v); }

/* كل الكلمات عربية واضحة، ومفيش فيها أي كلمة من قايمة المنع */
var WORDS = [
  { c:'مكان',  list:['مستشفى','مطار','مدرسة','سوق','مسجد','ملعب','شاطئ','مكتبة','محطة','حديقة'] },
  { c:'أكلة',  list:['كشري','ملوخية','بيتزا','شاورما','فطير','بطيخ','مكرونة','سمك','حلوى','عصير'] },
  { c:'مهنة',  list:['طبيب','مهندس','طيار','نجار','حلاق','طباخ','ممرض','صيدلي','مزارع','سائق'] },
  { c:'حاجة',  list:['تليفون','شنطة','ساعة','كرسي','مفتاح','مرايا','جزمة','محفظة','نضارة','شمسية'] }
];
var MIN_P = 3, MAX_P = 8, TALK = 180;

var CSS = `
.sp-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;box-sizing:border-box;
  background:radial-gradient(120% 60% at 50% -10%,#2E7D5B 0%,rgba(46,125,91,0) 62%),
    linear-gradient(180deg,#123A2A 0%,#0C2A1F 58%,#081C15 100%)!important;background-color:#081C15!important;
  color:#EAF7EE;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(58px + env(safe-area-inset-top)) 54px calc(66px + env(safe-area-inset-bottom)) 40px;
  overflow-y:auto}
.sp-name{flex:0 0 auto;text-align:center;font:900 18px 'Tajawal',sans-serif;color:#FFD966;text-shadow:0 2px 6px rgba(0,0,0,.55)}
.sp-hint{flex:0 0 auto;text-align:center;font:800 12px 'Tajawal',sans-serif;color:#CFE8DA;line-height:1.5}
.sp-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:10px}
html body .cafe-host.cafe-host .sp-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;width:100%!important;max-width:min(100%,900px)!important;margin:0 auto!important;align-self:center!important}
html body .cafe-host.cafe-host .sp-num{padding:0!important;height:112px!important;font-size:36px!important;border-radius:18px!important}
.sp-num{padding:14px 0;border-radius:14px;cursor:pointer;font:900 18px 'Tajawal',sans-serif;color:#22160A;
  border:2px solid #FFF0B8;background:linear-gradient(180deg,#FFD966,#E0A21F);
  box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55)}
.sp-num[aria-pressed="true"]{background:linear-gradient(180deg,#8FF0BE,#25A567);border-color:#D8FFE9;color:#062015}
.sp-num:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.3)}
.sp-tile{border-radius:22px;padding:34px 18px;text-align:center;
  background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(0,0,0,.28));
  border:2px solid rgba(245,196,81,.5);box-shadow:0 8px 20px rgba(0,0,0,.45)}
.sp-big{font:900 32px 'Tajawal',sans-serif;color:#FFF3C4;line-height:1.2}
.sp-mid{font:900 20px 'Tajawal',sans-serif;color:#FFD966}
.sp-small{font:800 12px 'Tajawal',sans-serif;color:#CFE8DA;line-height:1.5}
.sp-word{font:900 46px 'Tajawal',sans-serif;color:#fff;letter-spacing:.5px;
  text-shadow:0 3px 10px rgba(0,0,0,.6)}
.sp-spy{font:900 40px 'Tajawal',sans-serif;color:#FF9B9B;text-shadow:0 3px 10px rgba(0,0,0,.6)}
.sp-time{flex:0 0 auto;height:12px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;
  border:2px solid rgba(245,196,81,.55)}
.sp-time i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#4ADE80,#FFD24A 60%,#FF6B6B);
  transition:width .25s linear}
.sp-acts{flex:0 0 auto;display:flex;gap:8px;padding-bottom:8px}
.sp-act{flex:1 1 0;padding:14px 0;border-radius:14px;cursor:pointer;font:900 16px 'Tajawal',sans-serif;
  color:#22160A;border:2px solid #FFF0B8;background:linear-gradient(180deg,#FFD966,#E0A21F);
  box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55)}
.sp-act.ghost{color:#FFF3C4;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(0,0,0,.25));
  border-color:rgba(245,196,81,.55);box-shadow:0 5px 0 rgba(0,0,0,.28)}
.sp-act:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(0,0,0,.3)}
.sp-list{display:flex;flex-direction:column;gap:7px}
.sp-pick{padding:13px 12px;border-radius:14px;cursor:pointer;text-align:right;
  font:900 15px 'Tajawal',sans-serif;color:#FFF3C4;border:2px solid rgba(245,196,81,.55);
  background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(0,0,0,.26));
  box-shadow:0 4px 0 rgba(0,0,0,.28)}
.sp-pick:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.28)}
.sp-msg{flex:0 0 auto;text-align:center;font:900 13px 'Tajawal',sans-serif;color:#FFE9A8;min-height:18px}
`;
function inject(){
  if (document.getElementById('sp-css')) return;
  var st=document.createElement('style'); st.id='sp-css'; st.textContent=CSS; document.head.appendChild(st);
}

var S = { n:3, names:[], spy:-1, word:'', cat:'', i:0, left:TALK, timer:0, phase:'setup' };

function pickWord(){
  var g = WORDS[Math.floor(Math.random()*WORDS.length)];
  return { cat:g.c, word:g.list[Math.floor(Math.random()*g.list.length)] };
}

function mount(host){
  inject();
  var root = document.createElement('div'); root.className='sp-root';
  var nm = document.createElement('div'); nm.className='sp-name'; nm.textContent='الجاسوس';
  var hint = document.createElement('div'); hint.className='sp-hint'; hint.textContent='';
  var stage = document.createElement('div'); stage.className='sp-stage';
  var time = document.createElement('div'); time.className='sp-time'; var bar = document.createElement('i'); time.appendChild(bar);
  var msg = document.createElement('div'); msg.className='sp-msg'; msg.textContent='';
  var acts = document.createElement('div'); acts.className='sp-acts';
  root.appendChild(nm); root.appendChild(hint); root.appendChild(stage);
  root.appendChild(time); root.appendChild(msg); root.appendChild(acts);
  host.appendChild(root);
  S.rootEl = root;
  S.n = 3; S.spy = -1; S.word = ''; S.i = 0; S.left = TALK; S.phase = 'setup';
  clearInterval(S.timer); time.style.display='none';
  renderSetup();

  function clear(){
    stage.innerHTML=''; acts.innerHTML=''; msg.textContent=''; hint.textContent='';
  }
  function act(label, fn, ghost){
    var b = document.createElement('button'); b.className = 'sp-act' + (ghost ? ' ghost' : '');
    b.type='button'; b.textContent = label; b.onclick = fn; acts.appendChild(b); return b;
  }

  /* ---------- الإعداد: عدد اللاعبين ---------- */
  function renderSetup(){
    S.phase='setup'; clear(); time.style.display='none';
    hint.textContent = 'كل اللاعبين بيشوفو نفس الكلمة إلا واحد — الجاسوس. اتكلمو من غير ما تقولو الكلمة، وبعدها صوّتو.';
    var g = document.createElement('div'); g.className='sp-grid';
    for (var k=MIN_P; k<=MAX_P; k++){
      (function(k){
        var b = document.createElement('button'); b.className='sp-num'; b.type='button';
        b.textContent = num(k);
        b.setAttribute('aria-pressed', String(k === S.n));
        b.onclick = function(){ snd('tap'); S.n = k; renderSetup(); };
        g.appendChild(b);
      })(k);
    }
    stage.appendChild(g);
    var t = document.createElement('div'); t.className='sp-small';
    t.textContent = 'عدد اللاعبين: ' + num(S.n) + ' — من ' + num(MIN_P) + ' لـ' + num(MAX_P);
    t.style.textAlign='center'; stage.appendChild(t);
    act('ابدأ التوزيع', function(){ snd('tap'); startRound(); });
  }

  function startRound(){
    var w = pickWord();
    S.cat = w.cat; S.word = w.word;
    S.spy = Math.floor(Math.random()*S.n);
    S.i = 0; S.left = TALK;
    renderHandoff();
  }

  /* ---------- تمرير الجهاز ---------- */
  function renderHandoff(){
    S.phase='handoff'; clear(); time.style.display='none';
    hint.textContent = 'مرر الجهاز لصاحبه، وكل واحد يشوف كلمته لوحده.';
    var t = document.createElement('div'); t.className='sp-tile';
    var big = document.createElement('div'); big.className='sp-big'; big.textContent = 'لاعب ' + num(S.i+1);
    var sm = document.createElement('div'); sm.className='sp-small'; sm.textContent = 'الجهاز في إيدك؟ اضغط الزرار تحت.';
    t.appendChild(big); t.appendChild(sm); stage.appendChild(t);
    msg.textContent = 'لاعب ' + num(S.i+1) + ' من ' + num(S.n);
    act('وريني الكلمة', function(){ snd('tap'); renderReveal(); });
  }

  function renderReveal(){
    S.phase='reveal'; clear(); time.style.display='none';
    hint.textContent = 'متخليش حد جنبك يشوف الشاشة.';
    var t = document.createElement('div'); t.className='sp-tile';
    var who = document.createElement('div'); who.className='sp-small'; who.textContent = 'لاعب ' + num(S.i+1);
    t.appendChild(who);
    if (S.i === S.spy){
      var sp = document.createElement('div'); sp.className='sp-spy'; sp.textContent = 'إنت الجاسوس';
      var sm = document.createElement('div'); sm.className='sp-small';
      sm.textContent = 'مش عارف الكلمة. اسمع كلامهم وحاول تعرف الموضوع من غير ما تتكشف.';
      t.appendChild(sp); t.appendChild(sm);
    } else {
      var wd = document.createElement('div'); wd.className='sp-word'; wd.textContent = S.word;
      var ct = document.createElement('div'); ct.className='sp-small'; ct.textContent = 'الموضوع: ' + S.cat;
      t.appendChild(wd); t.appendChild(ct);
    }
    stage.appendChild(t);
    act('تمام، خبّي', function(){ snd('tap'); nextPlayer(); });
  }

  function nextPlayer(){
    S.i++;
    if (S.i < S.n) return renderHandoff();
    renderTalk();
  }

  /* ---------- النقاش ---------- */
  function renderTalk(){
    S.phase='talk'; clear(); time.style.display='block';
    hint.textContent = 'اتكلمو بالدور من غير ما تقولو الكلمة نفسها. لما الوقت يخلص صوّتو.';
    var t = document.createElement('div'); t.className='sp-tile';
    var big = document.createElement('div'); big.className='sp-mid'; big.textContent = 'وقت النقاش';
    var sm = document.createElement('div'); sm.className='sp-small'; sm.textContent = 'الموضوع: ' + S.cat;
    t.appendChild(big); t.appendChild(sm); stage.appendChild(t);
    S.left = TALK;
    bar.style.width = '100%';
    msg.textContent = 'فاضل ' + num(S.left) + ' ثانية';
    clearInterval(S.timer);
    S.timer = setInterval(function(){
      S.left--;
      bar.style.width = Math.max(0, Math.min(100, Math.round(S.left/TALK*100))) + '%';
      msg.textContent = 'فاضل ' + num(Math.max(0,S.left)) + ' ثانية';
      if (S.left <= 0){ clearInterval(S.timer); snd('tap'); renderVote(); }
    }, 1000);
    act('خلصنا، نصوّت', function(){ snd('tap'); clearInterval(S.timer); renderVote(); });
    act('الموضوع تاني', function(){ snd('tap'); clearInterval(S.timer); renderSetup(); }, true);
  }

  /* ---------- التصويت ---------- */
  function renderVote(){
    S.phase='vote'; clear(); time.style.display='none';
    hint.textContent = 'مين الجاسوس في رأيكم؟ اضغطو على الاسم اللي اتفقتو عليه.';
    var list = document.createElement('div'); list.className='sp-list';
    for (var k=0;k<S.n;k++){
      (function(k){
        var b = document.createElement('button'); b.className='sp-pick'; b.type='button';
        b.textContent = 'لاعب ' + num(k+1);
        b.onclick = function(){ snd('tap'); renderResult(k); };
        list.appendChild(b);
      })(k);
    }
    stage.appendChild(list);
    msg.textContent = 'التصويت على لاعب واحد';
  }

  /* ---------- النتيجة ---------- */
  function renderResult(accused){
    S.phase='result'; clear(); time.style.display='none';
    var caught = (accused === S.spy);
    var t = document.createElement('div'); t.className='sp-tile';
    var big = document.createElement('div'); big.className = caught ? 'sp-big' : 'sp-spy';
    big.textContent = caught ? 'المدنيين كسبو!' : 'الجاسوس كسب!';
    var sm = document.createElement('div'); sm.className='sp-small';
    sm.textContent = caught
      ? 'الجاسوس كان لاعب ' + num(S.spy+1) + '، والكلمة كانت «' + S.word + '».'
      : 'اتشاورتو على لاعب ' + num(accused+1) + '، والجاسوس كان لاعب ' + num(S.spy+1) + '. الكلمة كانت «' + S.word + '».';
    t.appendChild(big); t.appendChild(sm);
    var pts = document.createElement('div'); pts.className='sp-mid';
    pts.textContent = caught
      ? 'كل مدني +' + num(10) + ' نقطة'
      : 'الجاسوس +' + num(20) + ' نقطة';
    t.appendChild(pts);
    stage.appendChild(t);
    snd(caught ? 'win' : 'tap');
    act('جولة جديدة', function(){ snd('tap'); startRound(); });
    act('خلصنا', function(){ snd('tap'); finish(caught); }, true);
  }

  function finish(caught){
    clearInterval(S.timer);
    if (window.CafeEndScreen){
      CafeEndScreen.show({ host: S.rootEl, win: caught,
        title: caught ? 'صادتو الجاسوس!' : 'الجاسوس هرب',
        sub: 'الكلمة كانت «' + S.word + '» والجاسوس كان لاعب ' + num(S.spy+1),
        stats: [ {label:'اللاعبين', value:S.n}, {label:'الكلمة', value:S.word},
                 {label:'الجاسوس', value:'لاعب ' + num(S.spy+1)} ],
        button:'رجوع للألعاب', onClose: function(){ try { backHome(); } catch(e){} } });
      return;
    }
    msg.textContent = 'خلصت';
  }

  return { destroy: function(){ clearInterval(S.timer); } };
}

window.CafeGames.register({
  id:'spy', name:'الجاسوس',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/><circle cx="10.5" cy="10.5" r="2.2"/></svg>',
  tagline:'تمرير الجهاز · من 3 لـ8 لاعبين · جاسوس واحد',
  mount: mount
});
})();
