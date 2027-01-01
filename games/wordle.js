/* كلمة السر: خمّن كلمة من 5 حروف في 6 محاولات. كل محاولة بتلوّن الحروف:
   أخضر = مكانه صح، دهبي = موجود في الكلمة بس في مكان تاني، رمادي = مش فيها. */
(function(){
'use strict';
function snd(n){ try{ if(window.CafeAudio) CafeAudio.sfx(n); }catch(e){} }
var WORDS = [
  'مدرسة','ملعقة','طاولة','نافذة','سيارة','حقيبة',
  'مكتبة','سفينة','حديقة','خريطة','فانوس','ملابس',
  'مروحة','مقلاة','مدينة','عاصمة','رسالة','بطاقة',
  'طماطم','ليمون','سجادة','ستارة','غلاية','ابريق',
  'صينية','مفتاح','قهوجي','شمسية','دولاب','مسمار',
  'مسطرة','مقصلة','بوصلة','زجاجة','مغرفة','جاكيت',
  'صندوق','سحابة','بحيرة','جريدة','عصفور','مفتوح'
];
var KEYS = ['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي','ة','ء'];
var CSS = `
.wl-root{position:absolute;inset:0;display:flex;flex-direction:column;gap:8px;
  background:radial-gradient(120% 90% at 50% 0%,#171a24,#05060a 76%)!important;
  background-color:#05060a!important;
  color:#EDEFF7;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(26px + env(safe-area-inset-top)) 8px calc(4px + env(safe-area-inset-bottom))}
.wl-root.wl-root.wl-root{background:radial-gradient(120% 80% at 50% -10%,#1E6B4A 0%,#14533A 45%,#0B3326 100%)!important;background-color:#14533A!important}
.wl-top{display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:12px;flex:0 0 auto;
  padding:2px 12px;border-radius:14px;border:1px solid rgba(159,182,255,.18);background:rgba(8,14,10,.55)}
.wl-name{text-align:center;font:900 20px 'Tajawal',sans-serif;color:#9FB6FF;white-space:nowrap}
.wl-scores{display:flex;gap:8px;justify-content:center}
.wl-box{display:flex;flex-direction:column;align-items:center;padding:5px 13px;border-radius:12px;
  border:1px solid rgba(159,182,255,.28);background:rgba(9,10,16,.72)}
.wl-box span{font:800 10px 'Tajawal',sans-serif;color:rgba(159,182,255,.85)}
.wl-box b{font:900 15px 'Tajawal',sans-serif;color:#F4F6FF;direction:ltr}
.wl-stage{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:10px;overflow:hidden}
.wl-stage.wl-stage.wl-stage{flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;gap:10px!important}
.wl-grid{display:grid;grid-template-rows:repeat(6,minmax(0,1fr));gap:8px;height:calc(100vh - 386px);max-height:none;flex:0 0 auto;min-height:0;width:auto;max-width:100%;aspect-ratio:1/1}
.wl-row{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;min-height:0}
.wl-c{aspect-ratio:auto;height:100%;display:grid;place-items:center;border-radius:11px;
  border:2px solid rgba(243,197,106,.55);background:linear-gradient(180deg,#1d2433,#121722);
  box-shadow:inset 0 -3px 0 rgba(0,0,0,.5),0 2px 6px rgba(0,0,0,.35);
  font:900 30px 'Tajawal',sans-serif;color:#F4F6FF;text-transform:none;
  box-shadow:inset 0 -3px 0 rgba(0,0,0,.35);transition:transform .12s ease,background .18s ease}
.wl-c.fill{border-color:rgba(159,182,255,.7);background:rgba(159,182,255,.12)}
.wl-c.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;box-shadow:inset 0 -3px 0 rgba(0,0,0,.35),0 4px 10px rgba(63,191,122,.3)}
.wl-c.near{background:linear-gradient(180deg,#E0B23A,#9C7412);border-color:#E0B23A;box-shadow:inset 0 -3px 0 rgba(0,0,0,.35),0 4px 10px rgba(224,178,58,.28)}
.wl-c.no{background:linear-gradient(180deg,#3a3f4d,#23262f);border-color:#3a3f4d;color:#9aa1b1}
.wl-c.pop{animation:wlp .18s}
@keyframes wlp{0%{transform:scale(.9)}100%{transform:scale(1)}}
.wl-keys{flex:0 0 auto;display:flex;flex-direction:column;gap:8px;width:min(100%,620px);max-width:620px;height:auto;align-self:center;justify-content:center}
.wl-kr{display:flex;gap:8px;justify-content:center;align-items:center;width:100%;flex:0 0 auto;min-height:0}
.wl-k{flex:1 1 0;min-width:0;height:56px;min-height:0;display:flex;align-items:center;justify-content:center;padding:0;border-radius:14px;border:1px solid rgba(243,197,106,.38);
  background:linear-gradient(180deg,#1E3A2C,#0B1712);color:#FFE9A8;font:900 26px 'Tajawal',sans-serif;cursor:pointer}
.wl-k.ok{background:linear-gradient(180deg,#3FBF7A,#1E7C4A);border-color:#3FBF7A;color:#04160b}
.wl-k.near{background:linear-gradient(180deg,#E0B23A,#9C7412);border-color:#E0B23A;color:#231a03}
.wl-k.no{background:linear-gradient(180deg,#20211a,#141610);color:#8a8778;border-color:#20211a}
.wl-k.wl-k2{flex:1 1 0;font-size:24px;background:linear-gradient(180deg,#4a3218,#20150a);border-color:rgba(243,197,106,.55)}
/* بند ٢١ (طولي): العنوان كان راكب على صناديق المحاولات، والشبكة كانت ١٠٠vh-386
   فبتدفع الكيبورد وأزرار مسح/تأكيد تحت الشاشة. الترتيب بقى: عنوان، صناديق، شبكة، كيبورد. */
@media (orientation:portrait){
  .wl-root{padding-top:calc(58px + env(safe-area-inset-top))!important}
  .wl-top{flex-direction:column!important;align-items:stretch!important;gap:6px!important;padding:5px 10px!important}
  .wl-name{font-size:17px!important;text-align:center!important;order:-1}
  .wl-scores{justify-content:center!important}
  .wl-grid{height:min(calc(100vh - 500px),42vh)!important;max-width:92vw!important;margin:0 auto!important}
  .wl-k{height:46px!important;font-size:23px!important}
  .wl-k.wl-k2{font-size:15px!important}
  .wl-stage{gap:6px!important}
}
@media (orientation:landscape){ .wl-tip{display:none!important} }
.wl-msg{flex:0 0 auto;text-align:center;font:900 12.5px 'Tajawal',sans-serif;color:#FFE3A8;min-height:17px;margin-top:6px;padding:0 8px}
.wl-tip{flex:0 0 auto;padding:8px 12px;border-radius:13px;border:1px solid rgba(159,182,255,.2);background:rgba(6,7,12,.62);
  font:700 11px 'Tajawal',sans-serif;color:rgba(236,240,255,.8);line-height:1.5}
.wl-over{position:absolute;inset:0;display:grid;place-items:center;background:rgba(3,4,8,.88);border-radius:16px;z-index:5}
.wl-card{text-align:center;padding:18px 22px;border-radius:16px;border:2px solid rgba(243,197,106,.6);
  background:linear-gradient(180deg,#3A2110,#241207);box-shadow:0 18px 40px rgba(0,0,0,.6)}
.wl-card h3{margin:0 0 6px;font:900 18px 'Tajawal',sans-serif;color:#FFE9A8}
.wl-card p{margin:0 0 12px;font:700 13px 'Tajawal',sans-serif;color:#E8D9BE}
.wl-act{padding:11px 24px;border-radius:13px;border:1px solid rgba(243,197,106,.55);
  background:linear-gradient(180deg,#F3C56A,#B9772A);color:#22160A;font:900 13.5px 'Tajawal',sans-serif;cursor:pointer}
`;
function inject(){
  if (document.getElementById('wl-css')) return;
  var st = document.createElement('style'); st.id = 'wl-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function norm(ch){
  if (ch === 'أ' || ch === 'إ' || ch === 'آ') return 'ا';
  if (ch === 'ى') return 'ي';
  if (ch === 'ؤ') return 'و';
  if (ch === 'ئ') return 'ي';
  if (ch === 'ة') return 'ه';
  return ch;
}
var S = { len:5, tries:6, answer:'', cur:'', row:0, over:false, wins:0, plays:0,
          cells:[], keyEls:{}, msgEl:null, rootEl:null, gridEl:null };
function num(v){ return String(v); }
function store(k,v){ try{ if(v===undefined) return localStorage.getItem(k); localStorage.setItem(k,v); }catch(e){ return null; } }
function pick(){
  var pool = WORDS.filter(function(w){ return w.length === S.len; });
  if (!pool.length) pool = WORDS;
  return pool[Math.floor(Math.random() * pool.length)];
}
function paint(){
  for (var r = 0; r < S.tries; r++){
    for (var c = 0; c < S.len; c++){
      var el = S.cells[r * S.len + c];
      if (!el) continue;
      var ch = (r === S.row) ? (S.cur[c] || '') : el.getAttribute('data-ch') || '';
      el.textContent = ch;
      el.classList.toggle('fill', !!ch && r === S.row);
    }
  }
}
function markKeys(guess, res){
  guess.split('').forEach(function(ch, i){
    var k = S.keyEls[norm(ch)];
    if (!k) return;
    var best = res[i];
    if (best === 'ok'){ k.className = 'wl-k ok'; }
    else if (best === 'near'){ if (!k.classList.contains('ok')) k.className = 'wl-k near'; }
    else { if (!k.classList.contains('ok') && !k.classList.contains('near')) k.className = 'wl-k no'; }
  });
}
function submit(){
  if (S.over) return;
  if (S.cur.length !== S.len){
    if (S.msgEl) S.msgEl.textContent = 'الكلمة ناقصة ' + num(S.len) + ' حروف';
    snd('lose');
    return;
  }
  var guess = S.cur, ans = S.answer.split(''), g = guess.split(''), res = [];
  var used = ans.map(function(){ return false; });
  g.forEach(function(ch, i){
    if (norm(ch) === norm(ans[i])){ res[i] = 'ok'; used[i] = true; }
  });
  g.forEach(function(ch, i){
    if (res[i]) return;
    var j = -1;
    for (var k = 0; k < ans.length; k++){ if (!used[k] && norm(ans[k]) === norm(ch)){ j = k; break; } }
    if (j >= 0){ res[i] = 'near'; used[j] = true; } else { res[i] = 'no'; }
  });
  for (var c = 0; c < S.len; c++){
    var el = S.cells[S.row * S.len + c];
    el.setAttribute('data-ch', guess[c]);
    el.textContent = guess[c];
    el.className = 'wl-c ' + res[c] + ' pop';
  }
  markKeys(guess, res);
  if (guess === S.answer || norm(guess) === norm(S.answer)){
    S.over = true; S.wins++;
    store('cafe.wordle.wins', S.wins);
    finish(true);
    return;
  }
  S.row++;
  S.cur = '';
  if (S.winsEl) S.winsEl.textContent = num(S.row);   /* العدّاد كان واقف على ٠ */
  if (S.row >= S.tries){ S.over = true; if (S.msgEl) S.msgEl.textContent = 'خلصت المحاولات'; finish(false); return; }
  paint();
  if (S.msgEl){ var left = S.tries - S.row; S.msgEl.textContent = left === 1 ? 'باقي محاولة واحدة' : ('باقي ' + num(left) + ' محاولات'); }
  snd('tap');
}
function type(ch){
  if (S.over) return;
  if (S.cur.length >= S.len) return;
  S.cur += ch;
  paint(); snd('tap');
}
function back(){
  if (S.over) return;
  S.cur = S.cur.slice(0, -1);
  paint();
}
function finish(won){
  var ov = document.createElement('div'); ov.className = 'wl-over';
  var card = document.createElement('div'); card.className = 'wl-card';
  var h = document.createElement('h3'); h.textContent = won ? 'عرفتها' : 'الكلمة كانت: ' + S.answer;
  var p = document.createElement('p'); p.textContent = won ? ((S.row + 1) === 1 ? 'حلّيتها من أول محاولة' : ('حلّيتها في ' + num(S.row + 1) + ' محاولات')) : 'جرّب كلمة تانية';
  var b = document.createElement('button'); b.className = 'wl-act'; b.textContent = 'من جديد';
  b.onclick = function(){ start(); };
  card.appendChild(h); card.appendChild(p); card.appendChild(b); ov.appendChild(card);
  S.rootEl.appendChild(ov);
  snd(won ? 'win' : 'lose');
}
function start(){
  var ov = S.rootEl.querySelector('.wl-over'); if (ov) ov.remove();
  S.answer = pick(); S.cur = ''; S.row = 0; S.over = false;
  S.gridEl.innerHTML = '';
  S.cells = [];
  for (var r = 0; r < S.tries; r++){
    var row = document.createElement('div'); row.className = 'wl-row';
    for (var c = 0; c < S.len; c++){
      var el = document.createElement('div'); el.className = 'wl-c';
      row.appendChild(el); S.cells.push(el);
    }
    S.gridEl.appendChild(row);
  }
  Object.keys(S.keyEls).forEach(function(k){ S.keyEls[k].className = 'wl-k'; });
  if (S.msgEl) S.msgEl.textContent = '';
  paint();
}
function mount(host, ctx){
  inject();
  try { var go = window.CafeGames.gopts('wordle'); if (go && go.len) S.len = Number(go.len); } catch(e){}
  try { S.wins = Number(store('cafe.wordle.wins')) || 0; } catch(e){ S.wins = 0; }
  var root = document.createElement('div'); root.className = 'wl-root'; S.rootEl = root;
  var top = document.createElement('div'); top.className = 'wl-top';
  var nm = document.createElement('div'); nm.className = 'wl-name'; nm.textContent = 'كلمة السر';
  var sc = document.createElement('div'); sc.className = 'wl-scores';
  var b1 = document.createElement('div'); b1.className = 'wl-box';
  b1.innerHTML = '<span>الكلمة</span><b>' + num(S.len) + ' حروف</b>';
  var b2 = document.createElement('div'); b2.className = 'wl-box';
  b2.innerHTML = '<span>محاولاتك</span><b>0</b>'; S.winsEl = b2.querySelector('b');
  S.winsEl.textContent = num(S.wins);
  sc.appendChild(b1); sc.appendChild(b2);
  top.appendChild(nm); top.appendChild(sc);

  var stage = document.createElement('div'); stage.className = 'wl-stage';
  var grid = document.createElement('div'); grid.className = 'wl-grid'; S.gridEl = grid;
  stage.appendChild(grid);

  var keys = document.createElement('div'); keys.className = 'wl-keys';
  var rows = [KEYS.slice(0, 10), KEYS.slice(10, 20), KEYS.slice(20)];
  rows.forEach(function(rk, i){
    var row = document.createElement('div'); row.className = 'wl-kr';
    rk.forEach(function(ch){
      var b = document.createElement('button'); b.className = 'wl-k'; b.textContent = ch;
      b.onclick = function(){ type(ch); };
      S.keyEls[norm(ch)] = b;
      row.appendChild(b);
    });
    keys.appendChild(row);
  });
  /* the two commands get their own row: squeezing them into the third one left the
     letters beside them half width */
  var cmdRow = document.createElement('div'); cmdRow.className = 'wl-kr';
  var bk2 = document.createElement('button'); bk2.className = 'wl-k wl-k2'; bk2.textContent = 'مسح';
  bk2.onclick = function(){ back(); };
  var ek2 = document.createElement('button'); ek2.className = 'wl-k wl-k2'; ek2.textContent = 'تأكيد';
  ek2.onclick = function(){ submit(); };
  cmdRow.appendChild(bk2); cmdRow.appendChild(ek2);
  keys.appendChild(cmdRow);

  var msg = document.createElement('div'); msg.className = 'wl-msg'; S.msgEl = msg;
  var tip = document.createElement('div'); tip.className = 'wl-tip';
  tip.textContent = 'اكتب كلمة من 5 حروف واضغط تأكيد. أخضر = الحرف في مكانه الصح، دهبي = الحرف في الكلمة بس مش في المكان ده، رمادي = الحرف مش في الكلمة.';

  /* wide screens: the grid on one side and the keyboard on the other, so the tiles
     get the whole height instead of a strip of it */
  /* الرسالة بين اللوح والكيبورد: سطر لوحده فوق الزرارين ومش فوقهم */
  stage.appendChild(msg);
  stage.appendChild(keys);
  root.appendChild(top); root.appendChild(stage); root.appendChild(tip);
  host.appendChild(root);

  document.addEventListener('keydown', function(e){
    if (!document.body.contains(root)) return;
    if (e.key === 'Backspace'){ back(); e.preventDefault(); return; }
    if (e.key === 'Enter'){ submit(); e.preventDefault(); return; }
    if (e.key && e.key.length === 1) type(e.key);
  });
  start();
  return {};
}
window.CafeGames.register({
  id:'wordle', name:'كلمة السر',
  art:'<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#9FB6FF" stroke-width="1.7" stroke-linecap="round"><rect x="3" y="4" width="18" height="4" rx="1.4"/><rect x="3" y="10" width="18" height="4" rx="1.4"/><rect x="3" y="16" width="12" height="4" rx="1.4"/></svg>',
  tagline:'5 حروف · 6 محاولات · ألوان بتقول لك الحرف فين',
  mount: mount
});
window.WordleGame = { state: S, type: type, submit: submit, start: start };
})(typeof window !== 'undefined' ? window : this);
