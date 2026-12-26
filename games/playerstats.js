/* شريط المكسب/الخسارة لليوم الحالي: تحت مكسب وفوق خسارة، من كل الألعاب، وبيتصفّر كل يوم. */
(function(){
'use strict';
var KEY = 'cafe.playerstats.v1';
var S = { wins:0, losses:0, day:'', bar:null, top:null, bottom:null, host:null };
function load(){
  try {
    var raw = localStorage.getItem(KEY);
    if (raw){
      var o = JSON.parse(raw);
      if (o){ S.wins = Math.max(0, o.wins|0); S.losses = Math.max(0, o.losses|0); S.day = o.day || ''; }
    }
  } catch(e){}
}
function today(){ var d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); }
function resetIfNewDay(){
  var t = today();
  if (S.day !== t){ S.day = t; S.wins = 0; S.losses = 0; save(); }
}
function save(){ try { localStorage.setItem(KEY, JSON.stringify({ wins:S.wins, losses:S.losses, day:S.day })); } catch(e){} }
var CSS = `
.ps-wrap{position:absolute;left:3px;top:84px;bottom:150px;width:9px;z-index:58;pointer-events:none;
  display:flex;flex-direction:column;border-radius:999px;overflow:hidden;
  background:rgba(8,10,8,.85);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 0 10px rgba(0,0,0,.6)}
.ps-top{flex:0 0 auto;height:0%;background:linear-gradient(180deg,#C8342C,#7a1f1a);transition:height .5s ease}
.ps-bottom{flex:1 1 auto;background:linear-gradient(180deg,#3FBF7A,#1E7C4A);transition:height .5s ease}
`;
function inject(){
  if (document.getElementById('ps-css')) return;
  var st = document.createElement('style'); st.id = 'ps-css'; st.textContent = CSS;
  document.head.appendChild(st);
}
function paint(){
  if (!S.top || !S.bottom) return;
  resetIfNewDay();
  var total = S.wins + S.losses;
  var lossPct = total ? Math.round(S.losses / total * 100) : 0;
  S.top.style.height = lossPct + '%';
  S.bottom.style.height = (100 - lossPct) + '%';
}
function attach(host){
  if (!host) return;
  inject();
  if (S.bar && S.bar.parentNode) S.bar.parentNode.removeChild(S.bar);
  var wrap = document.createElement('div'); wrap.className = 'ps-wrap';
  var top = document.createElement('i'); top.className = 'ps-top';
  var bottom = document.createElement('i'); bottom.className = 'ps-bottom';
  wrap.appendChild(top); wrap.appendChild(bottom);
  host.appendChild(wrap);
  S.bar = wrap; S.top = top; S.bottom = bottom; S.host = host;
  paint();
}
function bump(win){
  resetIfNewDay();
  if (win) S.wins++; else S.losses++;
  save(); paint();
}
function hookAudio(){
  try {
    if (!window.CafeAudio || CafeAudio.__psWrapped) return;
    var orig = CafeAudio.sfx;
    CafeAudio.sfx = function(name){
      try { if (name === 'win') bump(true); else if (name === 'lose') bump(false); } catch(e){}
      return orig.apply(CafeAudio, arguments);
    };
    CafeAudio.__psWrapped = true;
  } catch(e){}
}
load();
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookAudio); else hookAudio();
window.CafePlayerStats = { state:S, attach:attach, bump:bump, paint:paint, hook:hookAudio };
})();
