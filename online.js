/* ============================================================
   اللعب أونلاين — rooms, join codes, matchmaking
   Talks only to the room RPCs on the server; the coins move there.
   ============================================================ */
(function (global) {
'use strict';

function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function fmt(n){ return window.CafeGames && CafeGames.fmtNum ? CafeGames.fmtNum(n) : String(n); }
function notice(t){ if (window.CafeGames && CafeGames.notice) CafeGames.notice(t); }
function signedIn(){ return !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn()); }
function myId(){
  try { var p = window.CafeBackend && CafeBackend.state && CafeBackend.state(); return p && p.player && p.player.id; } catch(e){}
  return null;
}
function myName(){
  try { var p = window.CafeBackend.state(); return (p && p.player && (p.player.display_name || p.player.player_no)) || 'لاعب'; } catch(e){ return 'لاعب'; }
}
function appUrl(){
  try { return location.origin + location.pathname.replace(/index\.html$/, ''); } catch(e){ return ''; }
}

var CSS = `
.on-ov{position:fixed;inset:0;z-index:900;display:flex;align-items:stretch;justify-content:center;background:radial-gradient(120% 100% at 50% 0%,#0F1A14,#060A08 70%);
  direction:rtl;font-family:'Cairo',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;}
.on-sheet{width:100%;max-width:560px;height:100dvh;max-height:100dvh;overflow-y:auto;border-radius:0;padding:10px 16px calc(20px + env(safe-area-inset-bottom));
  background:radial-gradient(130% 100% at 50% 0%,#1B2B21 0%,#0A100C 58%,#060A08 100%);border:1px solid rgba(243,197,106,.34);box-shadow:0 -20px 60px rgba(0,0,0,.66);
  display:flex;flex-direction:column;gap:12px;color:#EDE3CE;}
.on-sheet h2{margin:0;font-family:'Tajawal','Cairo',sans-serif;font-size:20px;color:#FFE2A8;}
.on-sheet p{margin:0;font-size:13px;line-height:1.9;color:#C9BFA8;}
.on-lbl{font-size:12.5px;font-weight:800;color:#D8C79E;}
.on-seg{display:flex;gap:6px;background:rgba(6,10,8,.72);border:1px solid rgba(243,197,106,.22);border-radius:13px;padding:4px;}
.on-seg button{flex:1;border:0;background:transparent;color:#D8C79E;font-family:'Tajawal','Cairo',sans-serif;font-size:14px;font-weight:800;
  padding:10px 6px;border-radius:10px;cursor:pointer;}
.on-seg button.on{background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;}
.on-btn{width:100%;border:0;border-radius:14px;padding:14px;font-family:'Tajawal','Cairo',sans-serif;font-size:15.5px;font-weight:800;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;cursor:pointer;}
.on-btn.on-ghost{background:rgba(243,197,106,.08);color:#EADFC6;border:1px solid rgba(243,197,106,.28);}
.on-btn:disabled{opacity:.5;}
.on-code{display:flex;align-items:center;justify-content:center;gap:10px;padding:14px;border-radius:16px;
  background:rgba(255,217,138,.1);border:1px dashed rgba(255,217,138,.55);}
.on-code b{font-family:'Tajawal','Cairo',sans-serif;font-size:30px;letter-spacing:6px;color:#FFE2A8;}
.on-seats{display:flex;flex-direction:column;gap:8px;}
.on-seat{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;background:rgba(243,197,106,.07);
  border:1px solid rgba(243,197,106,.2);font-size:14px;font-weight:700;}
.on-seat span.on-dot{width:9px;height:9px;border-radius:50%;background:#5A6B79;flex:0 0 auto;}
.on-seat.on-full span.on-dot{background:#8FE7B0;box-shadow:0 0 8px rgba(143,231,176,.8);}
.on-seat em{margin-inline-start:auto;font-style:normal;font-size:12px;color:#9FB0BE;font-weight:700;}
.on-seat .on-pname{font-weight:800;color:#EAF3FB;max-width:58%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.on-seat.on-vip .on-pname{color:#FFD98A;text-shadow:0 0 12px rgba(255,200,90,.45);}
/* the two names stay on screen for the whole round: a player has to know who is across
   the table, and the seats themselves hide once the board takes the sheet */
.on-vs{display:flex;gap:8px;justify-content:center;align-items:stretch;margin:0 0 6px;}
.on-chip{display:flex;align-items:center;gap:6px;padding:5px 12px;border-radius:999px;
  background:rgba(243,197,106,.08);border:1px solid rgba(243,197,106,.26);font-size:12.5px;font-weight:800;color:#F0E4C8}
.on-chip i{font-style:normal;font-size:10.5px;color:#9FB0BE;font-weight:700}
.on-chip.on-me{border-color:rgba(143,231,176,.5)}
.on-chip.on-foe{border-color:rgba(255,150,120,.45)}
.on-chip.on-vip{color:#FFD98A;border-color:rgba(255,200,90,.55);box-shadow:0 0 12px rgba(255,200,90,.25)}
.on-chip .on-av,.on-seat .on-av{position:relative;width:22px;height:22px;border-radius:50%;overflow:hidden;
  display:grid;place-items:center;flex:0 0 auto;background:var(--ava-tint,#F3C56A)}
.on-seat .on-av{width:26px;height:26px}
.on-av .ava-glyph{display:flex}
.on-av .ava-glyph svg{width:14px;height:14px;color:#2A1B04}
.on-av .ava-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;opacity:0}
.on-av.has-img .ava-img{opacity:1}
.on-av.has-img .ava-glyph{display:none}
.on-chip b.on-lv{font-size:10.5px;font-weight:900;color:#FFE7A8;background:rgba(255,200,90,.16);
  border-radius:999px;padding:1px 7px;line-height:1.35}
.on-row{display:flex;gap:8px;}
.on-row .on-btn{flex:1;}
.on-in{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:14px;text-align:center;font-family:'Tajawal','Cairo',sans-serif;font-size:16px;font-weight:800;letter-spacing:3px;background:rgba(243,197,106,.06);border:1.5px solid rgba(243,197,106,.55);color:#FFE9A8;outline:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}.on-in::placeholder{color:#8E8570;letter-spacing:0;font-weight:700}.on-in:focus{border-color:#F3C56A;box-shadow:0 0 0 2px rgba(243,197,106,.25),inset 0 0 0 1px rgba(0,0,0,.35)}
.on-wait{display:flex;flex-direction:column;align-items:center;gap:10px;padding:18px 12px;border-radius:18px;
  background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);text-align:center;}
.on-wait b{font-family:'Tajawal','Cairo',sans-serif;font-size:18px;color:#FFE2A8;}
.on-wait small{font-size:12.5px;color:#9FB0BE;}
.on-pulse{width:54px;height:54px;border-radius:50%;border:3px solid rgba(255,217,138,.35);border-top-color:#FFD98A;animation:on-spin 1.1s linear infinite;}
@keyframes on-spin{to{transform:rotate(360deg);}}
@media (orientation:landscape) and (max-height:560px){
  .on-ov{align-items:center;padding:8px;}
  .on-sheet{max-width:640px;max-height:96vh;border-radius:20px;padding:12px 14px;gap:8px;}
  .on-sheet h2{font-size:17px;}
  .on-sheet p{font-size:12px;line-height:1.7;}
  .on-code{padding:8px;}
  .on-code b{font-size:24px;}
  .on-btn{padding:10px;font-size:14px;}
  .on-board{width:min(52vh,300px);gap:6px;padding:7px;}
  .on-cell{font-size:28px;border-radius:10px;}
  .on-seat{padding:8px 10px;font-size:12.5px;}
  .on-sheet.on-live .on-code{display:none;}
  .on-sheet.on-live > p{display:none;}
  .on-sheet.on-live .on-seats{flex-direction:row;}
  .on-sheet.on-live .on-seat{flex:1;}
  .on-sheet.on-live .on-msgs{max-height:52px;}
  .on-sheet.on-live .on-emojis button{font-size:16px;padding:3px 0;}
  .on-sheet.on-live .on-sendrow input{padding:7px 10px;font-size:12.5px;}
  .on-sheet.on-live .on-sendrow button{padding:7px 12px;font-size:13px;}
  .on-sheet.on-live .on-board{width:min(44vh,230px);}
  .on-sheet.on-live .on-row{display:none;}
  .on-sheet.on-live .on-sheet h2{font-size:15px;}
  .on-sheet.on-live .on-turn{font-size:12px;min-height:14px;}
  .on-sheet.on-live .on-row{gap:6px;}
}
.on-msgs{display:flex;flex-direction:column;justify-content:flex-end;gap:6px;max-height:84px;overflow:hidden;padding:2px;}
.on-msgs:empty{display:none;}
.on-msg{align-self:flex-start;max-width:82%;font-size:13px;font-weight:700;padding:7px 11px;border-radius:12px;
  background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:#E6EEF5;
  font-family:"Cairo","Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif;word-break:break-word;}
.on-msg.me{align-self:flex-end;background:rgba(255,217,138,.16);border-color:rgba(255,217,138,.4);color:#FFE9C2;}
.on-msg.big{font-size:24px;padding:3px 11px;font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji","Noto Emoji",sans-serif;}
.on-chat{display:none;flex-direction:column;gap:6px;}
.on-sheet.on-live .on-chat{display:flex;}
.on-sheet.on-live .on-code{display:none;}
.on-sheet.on-live > p{display:none;}
.on-sheet.on-live .on-share{display:none;}
.on-sheet.on-live .on-seats{flex-direction:row;}
.on-sheet.on-live .on-seat{flex:1;}
.on-sheet.on-live .on-board{width:min(76vw,300px);}
.on-emojis{display:flex;gap:6px;}
.on-emojis button{flex:1;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);
  font-size:20px;padding:6px 0;cursor:pointer;line-height:1.2;
  font-family:"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji","Noto Emoji",sans-serif;}
.on-sendrow{display:flex;gap:6px;}
.on-sendrow input{flex:1;min-width:0;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:rgba(6,9,13,.7);
  color:#EEF3F7;font-family:'Cairo',sans-serif;font-size:13.5px;padding:10px 12px;}
.on-sendrow input::placeholder{color:#7C8B98;}
.on-sendrow button{border:0;border-radius:12px;padding:10px 16px;font-family:'Tajawal','Cairo',sans-serif;font-weight:800;
  font-size:14px;background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2A1B04;cursor:pointer;}
.on-mute{border:0;background:transparent;color:#9FB0BE;font-size:11.5px;font-weight:700;padding:0;cursor:pointer;align-self:flex-start;}
.on-board{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(3,minmax(0,1fr));gap:8px;width:min(88vw,340px);aspect-ratio:1;padding:9px;border-radius:20px;
  margin:0 auto;background:linear-gradient(160deg,rgba(20,27,36,.92),rgba(12,17,24,.94));border:1px solid rgba(255,255,255,.1);}
.on-cell{font-size:40px;min-height:0;border-radius:14px;border:1px solid rgba(255,255,255,.07);background:linear-gradient(160deg,rgba(255,255,255,.05),rgba(255,255,255,.015));
  display:grid;place-items:center;cursor:pointer;font-family:'Tajawal','Cairo',sans-serif;font-weight:800;color:#F6E7C8;}
.on-cell.x{color:#F0715E;}
.on-cell.on-win{background:linear-gradient(160deg,rgba(143,231,176,.2),rgba(143,231,176,.05));border-color:rgba(143,231,176,.7);}
.on-trow{display:flex;align-items:center;justify-content:center;gap:8px;min-height:34px;}
.on-ring{width:34px;height:34px;flex:0 0 auto;display:none;}
.on-ring.on{display:block;}
.on-ring circle.bg{fill:none;stroke:rgba(255,255,255,.12);stroke-width:3;}
.on-ring circle.fg{fill:none;stroke:#FFD98A;stroke-width:3;stroke-linecap:round;transform:rotate(-90deg);transform-origin:50% 50%;}
.on-ring.low circle.fg{stroke:#F0715E;}
.on-ring text{fill:#FFE2A8;font-size:13px;font-weight:800;text-anchor:middle;dominant-baseline:central;font-family:'Tajawal','Cairo',sans-serif;}
.on-turn{font-size:13px;font-weight:800;text-align:center;color:#D6E2EC;min-height:18px;}
.on-pts{font-size:13px;font-weight:800;color:#FFE2A8;text-align:center;}
.on-mid{display:flex;flex-direction:column;gap:10px;}
.on-main{display:flex;flex-direction:column;gap:8px;min-width:0;}
.on-side{display:flex;flex-direction:column;gap:6px;min-width:0;}
@media (orientation:landscape) and (max-height:560px){
  .on-sheet.on-live{max-width:96vw;padding:10px 12px;gap:6px;}
  .on-sheet.on-live h2{font-size:15px;}
  .on-sheet.on-live .on-mid{flex-direction:row;align-items:center;gap:12px;}
  .on-sheet.on-live .on-main{flex:0 0 auto;}
  .on-sheet.on-live .on-side{flex:1;min-width:0;justify-content:center;}
  .on-sheet.on-live .on-bwrap{flex:0 0 auto;}
  .on-sheet.on-live .on-board{width:min(42vh,190px);height:min(42vh,190px);flex:0 0 auto;gap:6px;padding:7px;}
  .on-sheet.on-live .on-cell{font-size:26px;border-radius:10px;}
  .on-sheet.on-live .on-side{align-self:center;justify-content:center;}
  .on-sheet.on-live .on-msgs{max-height:none;flex:0 0 auto;overflow:visible;}
  .on-sheet.on-live .on-emojis button{font-size:17px;padding:4px 0;}
  .on-sheet.on-live .on-sendrow input{padding:7px 10px;font-size:12.5px;}
  .on-sheet.on-live .on-sendrow button{padding:7px 12px;font-size:13px;}
  .on-sheet.on-live .on-btn{padding:9px;font-size:13.5px;}
  .on-sheet.on-live .on-seats{display:none;}
  .on-sheet.on-live .on-pts{display:none;}
  .on-sheet.on-live .on-seat{padding:7px 10px;font-size:12px;}
  .on-sheet.on-live .on-turn{font-size:12px;min-height:14px;}
}
`;

function inject(){
  if (document.getElementById('on-styles')) return;
  var s = document.createElement('style'); s.id = 'on-styles'; s.textContent = CSS;
  document.head.appendChild(s);
}

var St = { game:'xo', stake:50, room:null, me:null, seat:'host', board:null, seq:0, poll:null, wait:null, started:0, settled:false, overlay:null, result:null };

function overlay(node){
  closeOverlay();
  var ov = el('div','on-ov');
  ov.appendChild(node);
  ov.addEventListener('click', function(e){ if (e.target === ov) closeOverlay(); });
  document.body.appendChild(ov);
  St.overlay = ov;
  return ov;
}
function closeOverlay(){
  stopPoll();
  if (St.overlay && St.overlay.parentNode) St.overlay.parentNode.removeChild(St.overlay);
  St.overlay = null;
}
function stopPoll(){ if (St.poll){ clearInterval(St.poll); St.poll = null; } if (St.wait){ clearInterval(St.wait); St.wait = null; } if (St.ring){ clearInterval(St.ring); St.ring = null; } }

/* ---------------- lobby ---------------- */
function showOnline(){
  inject();
  var sheet = el('div','on-sheet');
  /* the screen wears the app's own header: back, mark, balance, buy, build number.
     the lobby's header used to show through behind the sheet, name and player number
     and all, which is not something a player should ever see */
  (function(){
    var row = el('div','sec-hrow');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:2px 0 8px';
    var back = el('button','sec-back','›');
    back.setAttribute('aria-label','رجوع');
    back.addEventListener('click', function(){ try { closeOverlay(); } catch(e){} });
    row.appendChild(back);
    var bal = 0;
    try { bal = window.CafeBalance ? window.CafeBalance() : ((window.CafeCoins && window.CafeCoins.balance) ? window.CafeCoins.balance() : 0); } catch(e){ bal = 0; }
    var balEl = el('span','sec-coins', Number(bal || 0).toLocaleString('en-US') + ' كوينز');
    balEl.style.cssText = 'font-size:11px;padding:5px 8px;flex:1 1 auto;min-width:0;text-align:center;white-space:nowrap';
    row.appendChild(balEl);
    var buy = el('button','sec-buy','شراء كوينز');
    buy.style.cssText = 'font-size:11px;padding:5px 9px;flex:0 0 auto;white-space:nowrap';
    buy.addEventListener('click', function(){
      try { closeOverlay(); } catch(e){}
      setTimeout(function(){ try { if (window.CafeOpenWallet) window.CafeOpenWallet(); } catch(e){} }, 80);
    });
    row.appendChild(buy);
    row.appendChild(el('span','sec-ver','v' + (window.CafeBuild || '')));
    sheet.appendChild(row);
  })();
  sheet.appendChild(el('h2', null, 'اللعب أونلاين'));
  /* a connection light: the player has to see whether the app is talking to the
     server before he blames the other player for not moving */
  (function(){
    var wrap = el('div');
    wrap.style.cssText = 'display:flex;align-items:center;gap:7px;justify-content:center;margin:-4px 0 6px';
    var dot = el('span');
    dot.style.cssText = 'width:9px;height:9px;border-radius:50%;display:inline-block;transition:background .2s';
    var txt = el('span');
    txt.style.cssText = "font:800 11.5px 'Tajawal','Cairo',sans-serif";
    function paint(){
      var on = (navigator.onLine !== false);
      dot.style.background = on ? '#5FE0A8' : '#FF8A78';
      dot.style.boxShadow = on ? '0 0 8px rgba(95,224,168,.8)' : '0 0 8px rgba(255,138,120,.8)';
      txt.textContent = on ? 'متصل' : 'مقطوع — اتأكد من النت';
      txt.style.color = on ? '#8FF0C4' : '#FFB3A6';
    }
    paint();
    window.addEventListener('online', paint);
    window.addEventListener('offline', paint);
    wrap.appendChild(dot); wrap.appendChild(txt);
    sheet.appendChild(wrap);
  })();
  sheet.appendChild(el('p', null, 'اعمل غرفة وابعت الكود لصاحبك، أو العب مع أي حد مستني. الكوينز بتتحرك على السيرفر: نصيب كل واحد من الدخول بيتخصم لما التاني يدخل.'));

  if (!signedIn()){
    sheet.appendChild(el('p', null, 'محتاج تدخل بحساب الأول عشان تلعب أونلاين.'));
    var b = el('button','on-btn','تمام');
    b.addEventListener('click', closeOverlay);
    sheet.appendChild(b);
    overlay(sheet);
    return;
  }

  var gRow = el('div','on-seg');
  [ {id:'xo', label:'إكس أو'} ].forEach(function(g){
    var b = el('button', g.id === St.game ? 'on' : '', g.label);
    b.addEventListener('click', function(){ St.game = g.id; showOnline(); });
    gRow.appendChild(b);
  });
  sheet.appendChild(el('div','on-lbl','اللعبة'));
  sheet.appendChild(gRow);

  var sRow = el('div','on-seg');
  var stakeList = [50, 75, 100];
  var vipStake = 0;
  /* the VIP room stake is the player's own level from the owner's table: read the
     account level here, and ask the server once for the level -> stake map */
  function onlineMyLevel(){
    try {
      var s2 = window.CafeBackend.state();
      var p2 = (s2 && s2.player) || {};
      return Math.max(Number(p2.vip_level) || 0, 0);
    } catch(e){ return 0; }
  }
  function loadVipStakeMap(cb){
    if (window.__VIP_ROOM_STAKES){ cb(); return; }
    try {
      window.CafeBackend.rpc('vip_benefits_get', {}).then(function(r){
        var map = {};
        var lvls = (r && r.levels) || [];
        for (var i = 0; i < lvls.length; i++){
          if (lvls[i] && lvls[i].vip_room_stake) map[Number(lvls[i].level)] = Number(lvls[i].vip_room_stake);
        }
        window.__VIP_ROOM_STAKES = map; cb();
      }).catch(function(){ window.__VIP_ROOM_STAKES = {}; cb(); });
    } catch(e){ window.__VIP_ROOM_STAKES = {}; cb(); }
  }
  var lvNow = onlineMyLevel();
  var vmap = window.__VIP_ROOM_STAKES;
  if (vmap && lvNow && vmap[lvNow]) {
    vipStake = Number(vmap[lvNow]) || 0;
    if (vipStake) stakeList.push(vipStake);
  } else if (!vmap && lvNow) {
    loadVipStakeMap(function(){ try { showOnline(); } catch(e){} });
  }
  if (vipStake && St.stake !== vipStake && stakeList.indexOf(St.stake) < 0) St.stake = 50;
  stakeList.forEach(function(v){
    var isVip = vipStake && v === vipStake;
    var b = el('button', (v === St.stake ? 'on' : '') + (isVip ? ' on-vip' : ''), fmt(v) + ' كوينز' + (isVip ? ' · VIP' : ''));
    b.addEventListener('click', function(){ St.stake = v; showOnline(); });
    sRow.appendChild(b);
  });
  sheet.appendChild(el('div','on-lbl','الدخول لكل واحد'));
  sheet.appendChild(sRow);
  sheet.appendChild(el('p', null, 'الدخول بيتخصم من الاتنين. الكسبان ياخد دخوله + ٥٠٪ من الكافيه: ' +
    fmt(Math.floor(St.stake * 1.5)) + ' كوينز. الخسران مفيش له رجوع، ومفيش كوينز بتتنقل بين اللاعبين.'));

  var create = el('button','on-btn','اعمل غرفة وابعت الكود');
  create.addEventListener('click', function(){ doCreate(); });
  sheet.appendChild(create);

  var joinRow = el('div');
  joinRow.style.display = 'flex';
  joinRow.style.flexDirection = 'column';
  joinRow.style.gap = '8px';
  var inp = el('input','on-in');
  inp.setAttribute('maxlength','5');
  inp.setAttribute('inputmode','text');
  inp.setAttribute('placeholder','اكتب كود الغرفة');
  inp.setAttribute('aria-label','كود الغرفة');
  joinRow.appendChild(inp);
  var join = el('button','on-btn on-ghost','ادخل بالكود');
  join.style.width = '100%';
  join.addEventListener('click', function(){
    var code = (inp.value || '').trim().toUpperCase();
    if (code.length < 4){ notice('اكتب كود الغرفة'); return; }
    doJoin(code);
  });
  joinRow.appendChild(join);
  sheet.appendChild(joinRow);

  var any = el('button','on-btn on-ghost','العب مع أي حد');
  any.addEventListener('click', function(){ doFind(); });
  sheet.appendChild(any);

  var close = el('button','on-btn on-ghost','رجوع');
  close.addEventListener('click', closeOverlay);
  sheet.appendChild(close);
  overlay(sheet);
}

function errText(e){
  var m = String((e && (e.message || e.error)) || e || 'حصلت مشكلة');
  if (/not enough coins/i.test(m)) return 'الكوينز مش كفاية للدخول ده';
  if (/already/i.test(m) && /room/i.test(m)) return 'انت في غرفة مفتوحة بالفعل';
  if (/not found|no room/i.test(m)) return 'مفيش غرفة بالكود ده';
  if (/own room|yourself/i.test(m)) return 'مش تقدر تدخل غرفتك';
  if (/offline|Failed to fetch/i.test(m)) return 'مفيش نت دلوقتي';
  return m;
}

/* ---------------- create / join / matchmaking ---------------- */
async function doCreate(){
  try{
    var r = await window.CafeRooms.create(St.game, St.stake);
    if (!r || r.ok === false) throw r || new Error('failed');
    St.room = { id: r.room_id, code: r.code, game: r.game, stake: r.stake, status: r.status || 'waiting', pot: r.pot, host_id: myId() };
    St.seat = 'host';
    showRoom();
  }catch(e){ notice(errText(e)); }
}

async function doJoin(code){
  try{
    var r = await window.CafeRooms.join(code);
    if (!r || r.ok === false) throw r || new Error('failed');
    St.room = { id: r.room_id, code: r.code, game: St.game, stake: r.stake, status: r.status || 'playing', pot: r.pot, guest_id: myId() };
    St.seat = 'guest';
    if (typeof r.guest_balance === 'number') refreshWallet();
    showRoom();
  }catch(e){ notice(errText(e)); }
}

async function doFind(){
  try{
    var r = await window.CafeRooms.find(St.game, St.stake);
    if (!r) throw new Error('failed');
    if (r.ok === false) throw r;
    if (r.status === 'matched' && r.room_id){
      St.room = { id: r.room_id, code: r.code, game: St.game, stake: St.stake, status: 'playing', pot: r.pot, guest_id: myId() };
      St.seat = 'guest';
      showRoom();
      return;
    }
    St.seat = 'guest';
    showWaiting(r);
  }catch(e){ notice(errText(e)); }
}

function refreshWallet(){
  try { if (window.CafeBackend && CafeBackend.me) CafeBackend.me(true).catch(function(){}); } catch(e){}
}

/* ---------------- waiting for a match ---------------- */
function showWaiting(r){
  inject();
  stopPoll();
  var sheet = el('div','on-sheet');
  sheet.appendChild(el('h2', null, 'بندور على حد يلعب معاك'));
  var box = el('div','on-wait');
  box.appendChild(el('div','on-pulse'));
  box.appendChild(el('b', null, 'لسه مستني حد'));
  var info = el('small', null, 'اللعبة إكس أو · الدخول ' + fmt(St.stake) + ' كوينز');
  box.appendChild(info);
  var clock = el('small', null, '0:00');
  box.appendChild(clock);
  sheet.appendChild(box);

  var after = el('p', null, 'لو حد دخل هيفتح الجدول على طول. لو استنيت كتير تقدر تلعب مع الكمبيوتر أو تبعت كود لغرفة لصاحبك.');
  sheet.appendChild(after);

  var fallbacks = el('div');
  fallbacks.style.display = 'none';
  var aiBtn = el('button','on-btn','العب مع الكمبيوتر دلوقتي');
  aiBtn.addEventListener('click', function(){ stopPoll(); closeOverlay(); playComputer(); });
  var invBtn = el('button','on-btn on-ghost','ابعت دعوة لصاحبك');
  invBtn.style.marginTop = '8px';
  invBtn.addEventListener('click', function(){ cancelThen(function(){ doCreate(); }); });
  fallbacks.appendChild(aiBtn); fallbacks.appendChild(invBtn);
  sheet.appendChild(fallbacks);

  var cancel = el('button','on-btn on-ghost','إلغاء البحث');
  cancel.addEventListener('click', function(){
    window.CafeRooms.cancelMatch().catch(function(){}).then(function(){ stopPoll(); closeOverlay(); });
  });
  sheet.appendChild(cancel);
  overlay(sheet);

  St.started = Date.now();
  var deadline = 5 * 60 * 1000;
  St.wait = setInterval(function(){
    var s = Math.floor((Date.now() - St.started) / 1000);
    clock.textContent = Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60);
    if (s >= 300) fallbacks.style.display = '';
  }, 500);
  St.poll = setInterval(async function(){
    try{
      var n = await window.CafeRooms.find(St.game, St.stake);
      if (!n) return;
      if (n.ok === false){
        stopPoll(); closeOverlay(); notice(errText(n)); return;
      }
      if (n.status === 'matched' && n.room_id){
        stopPoll();
        St.room = { id: n.room_id, code: n.code, game: St.game, stake: St.stake, status: 'playing', pot: n.pot, guest_id: myId() };
        showRoom();
        return;
      }
      if (n.position) info.textContent = 'اللعبة إكس أو · الدخول ' + fmt(St.stake) + ' كوينز · ترتيبك ' + fmt(n.position);
      if (n.status === 'cancelled'){ stopPoll(); closeOverlay(); notice('البحث اتلغى، جرّب تاني'); }
    }catch(e){}
  }, 3000);
}

function cancelThen(fn){
  stopPoll();
  window.CafeRooms.cancelMatch().catch(function(){}).then(function(){ closeOverlay(); fn(); });
}

function playComputer(){
  var games = (window.CafeGames && CafeGames.games) || [];
  var xo = null;
  for (var i=0;i<games.length;i++) if (games[i].id === 'xo') xo = games[i];
  if (xo && window.CafeGames.mount) window.CafeGames.mount(xo);
}

/* ---------------- the room ---------------- */
var LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function winnerOf(c){
  for (var i=0;i<LINES.length;i++){ var L = LINES[i];
    if (c[L[0]] && c[L[0]] === c[L[1]] && c[L[1]] === c[L[2]]) return { mark:c[L[0]], line:L }; }
  return null;
}

function showRoom(){
  inject();
  stopPoll();
  var R = St.room;
  if (!R) return;
  var sheet = el('div','on-sheet');
  var title = el('h2', null, (R.game === 'xo' ? 'إكس أو أونلاين' : R.game) + ' · دخول ' + fmt(R.stake));
  sheet.appendChild(title);

  var codeBox = el('div','on-code');
  codeBox.appendChild(el('b', null, R.code || '----'));
  sheet.appendChild(codeBox);
  sheet.appendChild(el('p', null, 'ابعت الكود ده لصاحبك. الكسبان ياخد ' + fmt(R.pot || Math.floor(R.stake * 1.5)) + ' كوينز (دخوله + ٥٠٪).'));

  var shareRow = el('div','on-row on-share');
  var copy = el('button','on-btn on-ghost','انسخ الكود');
  copy.addEventListener('click', function(){
    try{
      navigator.clipboard.writeText(R.code).then(function(){ notice('الكود اتنسخ'); }, function(){ notice('الكود: ' + R.code); });
    }catch(e){ notice('الكود: ' + R.code); }
  });
  shareRow.appendChild(copy);
  var wa = el('a','on-btn','ابعته واتساب');
  wa.setAttribute('href', 'https://wa.me/?text=' + encodeURIComponent('تعالى نلعب ' + (R.game === 'xo' ? 'إكس أو' : R.game) +
    ' على كافيه جيمز. كود الغرفة: ' + R.code + ' — ' + appUrl()));
  wa.setAttribute('target','_blank');
  wa.setAttribute('rel','noopener noreferrer');
  wa.style.textAlign = 'center';
  wa.style.textDecoration = 'none';
  shareRow.appendChild(wa);
  sheet.appendChild(shareRow);

  var seats = el('div','on-seats');
  var meChip = null, foeChip = null;
  var hostSeat = el('div','on-seat');
  hostSeat.appendChild(el('span','on-dot'));
  var hostName = el('span','on-pname', (R.host_name || 'المضيف'));
  hostSeat.appendChild(hostName);
  var hostTag = el('em', null, St.seat === 'host' ? 'انت' : '');
  hostSeat.appendChild(hostTag);
  var guestSeat = el('div','on-seat');
  guestSeat.appendChild(el('span','on-dot'));
  var guestName = el('span','on-pname', (R.guest_name || 'الضيف'));
  guestSeat.appendChild(guestName);
  var guestTag = el('em', null, St.seat === 'guest' ? 'انت' : 'مستني');
  guestSeat.appendChild(guestTag);
  /* a VIP seat is gold and carries the player's number under the name, so two players
     with the same display name are still told apart */
  function seatLook(seat, nameEl, nm, no, vip, av){
    if (nm) nameEl.textContent = nm;
    var old = seat.querySelector('.on-av');
    if (old) old.parentNode.removeChild(old);
    if (window.CafeGames && CafeGames.avatarNode) seat.insertBefore(CafeGames.avatarNode(av || 'cup','on-av'), seat.firstChild);
    seat.classList.toggle('on-vip', !!vip && Number(vip) > 0);
    nameEl.title = no ? ('#' + no) : '';
    nameEl.dataset.no = no ? String(no) : '';
  }
  seatLook(hostSeat, hostName, R.host_name, R.host_no, R.host_vip, R.host_avatar);
  seatLook(guestSeat, guestName, R.guest_name, R.guest_no, R.guest_vip, R.guest_avatar);
  seats.appendChild(hostSeat); seats.appendChild(guestSeat);
  sheet.appendChild(seats);

  var trow = el('div','on-trow');
  var ring = document.createElement('div');
  ring.className = 'on-ring';
  ring.innerHTML = '<svg viewBox="0 0 36 36" width="34" height="34">'
    + '<circle class="bg" cx="18" cy="18" r="15"></circle>'
    + '<circle class="fg" cx="18" cy="18" r="15" stroke-dasharray="94.2" stroke-dashoffset="0"></circle>'
    + '<text x="18" y="18">30</text></svg>';
  var status = el('div','on-turn','');
  trow.appendChild(ring); trow.appendChild(status);
  sheet.appendChild(trow);
  var ringFg = ring.querySelector('circle.fg');
  var ringTxt = ring.querySelector('text');
  var lastExpireFor = null;
  function tickRing(){
    if (!St.ring) St.ring = setInterval(tickRing, 250);
    var rm = St.room;
    if (!rm || !rm.turn_deadline || rm.status !== 'playing' || done){
      ring.classList.remove('on'); return;
    }
    var left = (new Date(rm.turn_deadline).getTime() - Date.now()) / 1000;
    if (!isFinite(left)){ ring.classList.remove('on'); return; }
    ring.classList.add('on');
    var secs = Math.max(0, Math.ceil(left));
    ringTxt.textContent = String(secs);
    var frac = Math.max(0, Math.min(1, left / 30));
    ringFg.setAttribute('stroke-dashoffset', String(94.2 * (1 - frac)));
    ring.classList.toggle('low', secs <= 8);
    if (left <= 0 && lastExpireFor !== rm.turn_player_id){
      lastExpireFor = rm.turn_player_id;
      window.CafeRooms.expire(R.id).then(function(res){
        if (!res || !res.expired) return;
        if (res.finished){ notice('الوقت خلص · الخصم كسب'); }
        else { St.room.turn_player_id = res.turn_player_id; St.room.turn_deadline = res.turn_deadline; }
      }).catch(function(){});
    }
  }
  St.ring = setInterval(tickRing, 250);
  var pts = el('div','on-pts','');
  sheet.appendChild(pts);

  var mid = el('div','on-mid');
  var mainCol = el('div','on-main');
  var sideCol = el('div','on-side');
  mid.appendChild(mainCol); mid.appendChild(sideCol);
  sheet.appendChild(mid);

  var boardWrap = el('div');
  boardWrap.style.display = 'none';
  mainCol.appendChild(boardWrap);

  var msgs = el('div','on-msgs');
  sideCol.appendChild(msgs);

  var chat = el('div','on-chat');
  var emojis = el('div','on-emojis');
  var EMO = ['\u{1F600}','\u{1F602}','\u{1F621}','\u{1F62E}','\u{1F44D}','\u2764\uFE0F'];
  EMO.forEach(function(e){
    var b = el('button', null, e);
    b.setAttribute('type','button');
    b.setAttribute('aria-label','ايموجي');
    b.addEventListener('click', function(){ sendMsg(e, true); });
    emojis.appendChild(b);
  });
  chat.appendChild(emojis);
  var sendRow = el('div','on-sendrow');
  var inp = document.createElement('input');
  inp.setAttribute('type','text');
  inp.setAttribute('dir','auto');
  inp.setAttribute('maxlength','120');
  inp.setAttribute('placeholder','اكتب رسالة قصيرة');
  sendRow.appendChild(inp);
  var sendBtn = el('button', null, 'ابعت');
  sendBtn.setAttribute('type','button');
  sendBtn.addEventListener('click', function(){ var v = inp.value; inp.value = ''; sendMsg(v, false); });
  inp.addEventListener('keydown', function(ev){ if (ev.key === 'Enter'){ ev.preventDefault(); var v = inp.value; inp.value = ''; sendMsg(v, false); } });
  sendRow.appendChild(sendBtn);
  chat.appendChild(sendRow);
  var muteBtn = el('button','on-mute','اسكت الخصم');
  muteBtn.setAttribute('type','button');
  muteBtn.addEventListener('click', function(){
    muted = !muted;
    muteBtn.textContent = muted ? 'سمّعني الخصم تاني' : 'اسكت الخصم';
    notice(muted ? 'الخصم اتسكت' : 'الخصم رجع');
  });
  chat.appendChild(muteBtn);
  sideCol.appendChild(chat);

  var muted = false, lastSend = 0, chatSeq = 0;

  function cleanText(t){
    t = String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f]/g, ' ').trim();
    t = t.replace(/https?:\/\/\S+/gi, ' ').replace(/www\.\S+/gi, ' ')
         .replace(/\b[\w-]+\s*\.\s*(com|net|org|io|me|ly|co|info|app)\b/gi, ' ')
         .replace(/[<>]/g, ' ');
    return t.replace(/\s+/g, ' ').trim().slice(0, 120);
  }

  function bubble(txt, mine, big){
    var b = el('div','on-msg' + (mine ? ' me' : '') + (big ? ' big' : ''), txt);
    msgs.appendChild(b);
    while (msgs.children.length > 3) msgs.removeChild(msgs.firstChild);
    msgs.scrollTop = msgs.scrollHeight;
  }

  async function sendMsg(txt, isEmoji){
    if (done || !R.id) return;
    var t = isEmoji ? String(txt) : cleanText(txt);
    if (!t) return;
    var now = Date.now();
    if (now - lastSend < 1500){ notice('استنى لحظة بين الرسائل'); return; }
    lastSend = now;
    bubble(t, true, isEmoji);
    try { await window.CafeRooms.move(R.id, { chat: { v: t, e: !!isEmoji, from: myId() } }); }
    catch(e){ notice('الرسالة مبعتتش'); }
  }

  async function pullChat(){
    if (!R.id) return;
    try{
      var rows = await window.CafeRooms.moves(R.id, chatSeq);
      if (!Array.isArray(rows)) return;
      rows.forEach(function(r){
        chatSeq = Math.max(chatSeq, Number(r.seq) || 0);
        var mv = r.move || {};
        /* the opponent's marks arrive here, not in the room row: play_move records an xo
           move in room_moves and only flips the turn, so without this the board stayed
           empty for the player who was waiting */
        if (Array.isArray(mv.cells) && r.player_id !== myId() && !done){
          St.board = { cells: mv.cells, turn: myId() };
          paint(St.board);
          var wv = winnerOf(mv.cells);
          var mineM = St.seat === 'host' ? 'X' : 'O';
          if (wv){ winLine = wv.line; paint(St.board); if (!done) finish(wv.mark === mineM); }
          else if (mv.cells.filter(Boolean).length === 9){ winLine = null; if (!done) finish(null); }
          return;
        }
        if (!mv.chat || !mv.chat.v) return;
        if (r.player_id === myId()) return;
        if (muted) return;
        bubble(String(mv.chat.v).slice(0, 120), false, !!mv.chat.e);
      });
    }catch(e){}
  }

  var foot = el('div');
  var leave = el('button','on-btn on-ghost','اقفل الغرفة');
  leave.addEventListener('click', function(){
    if (!R.id){ closeOverlay(); return; }
    window.CafeRooms.leave(R.id).catch(function(){}).then(function(){ closeOverlay(); notice('الغرفة اتقفلت'); });
  });
  foot.appendChild(leave);
  sheet.appendChild(foot);
  overlay(sheet);

  var cells = null, winLine = null, done = false;

  function buildBoard(){
    sheet.classList.add('on-live');
    boardWrap.innerHTML = '';
    boardWrap.style.display = '';
    var vs = el('div','on-vs');
    vs.appendChild(meChip = el('div','on-chip on-me',''));
    vs.appendChild(foeChip = el('div','on-chip on-foe',''));
    boardWrap.appendChild(vs);
    paintVs();
    var b = el('div','on-board');
    cells = [];
    for (var i=0;i<9;i++){
      (function(idx){
        var c = el('div','on-cell');
        c.addEventListener('click', function(){ onCell(idx); });
        b.appendChild(c); cells.push(c);
      })(i);
    }
    boardWrap.appendChild(b);
  }

  /* the strip is redrawn from the room every poll, so a name that arrives late (the
     guest joins while the host is already looking) still shows up */
  function paintVs(){
    var R = St.room || {};
    var hostIsMe = St.seat === 'host';
    var meName = hostIsMe ? R.host_name : R.guest_name;
    var foeName = hostIsMe ? R.guest_name : R.host_name;
    var meVip = hostIsMe ? R.host_vip : R.guest_vip;
    var foeVip = hostIsMe ? R.guest_vip : R.host_vip;
    var meNo = hostIsMe ? R.host_no : R.guest_no;
    var meAv = hostIsMe ? R.host_avatar : R.guest_avatar;
    var foeAv = hostIsMe ? R.guest_avatar : R.host_avatar;
    var foeNo = hostIsMe ? R.guest_no : R.host_no;
    if (meChip){
      meChip.textContent = '';
      if (window.CafeGames && CafeGames.avatarNode) meChip.appendChild(CafeGames.avatarNode(meAv || 'cup', 'on-av'));
      meChip.appendChild(document.createTextNode(meName || 'انت'));
      if (meNo) meChip.appendChild(el('i', null, '#' + meNo));
      if (meVip && Number(meVip) > 0) meChip.appendChild(el('b','on-lv', '★ ' + Number(meVip)));
      meChip.classList.toggle('on-vip', !!meVip && Number(meVip) > 0);
    }
    if (foeChip){
      foeChip.textContent = '';
      if (window.CafeGames && CafeGames.avatarNode) foeChip.appendChild(CafeGames.avatarNode(foeAv || 'cup', 'on-av'));
      foeChip.appendChild(document.createTextNode(foeName || 'الخصم'));
      if (foeNo) foeChip.appendChild(el('i', null, '#' + foeNo));
      if (foeVip && Number(foeVip) > 0) foeChip.appendChild(el('b','on-lv', '★ ' + Number(foeVip)));
      foeChip.classList.toggle('on-vip', !!foeVip && Number(foeVip) > 0);
    }
  }

  function paint(state){
    if (!cells) return;
    var arr = (state && state.cells) || [];
    for (var i=0;i<9;i++){
      var v = arr[i] || '';
      cells[i].textContent = v === 'X' ? '×' : (v === 'O' ? '○' : '');
      cells[i].className = 'on-cell' + (v === 'X' ? ' x' : '') + (winLine && winLine.indexOf(i) >= 0 ? ' on-win' : '');
    }
    var turn = state && state.turn;
    if (!done){
      if (turn && turn !== myId()) status.textContent = 'دور الخصم...';
      else status.textContent = 'دورك';
    }
  }

  async function onCell(i){
    if (done || !St.board) return;
    var arr = St.board.cells || [];
    if (arr[i]) return;
    var turn = St.board.turn;
    if (turn && turn !== myId()){ notice('دور الخصم'); return; }
    var mine = St.seat === 'host' ? 'X' : 'O';
    arr[i] = mine;
    var next = St.seat === 'host' ? St.room.guest_id : St.room.host_id;
    St.board = { cells: arr, turn: next };
    paint(St.board);
    var w = winnerOf(arr);
    if (w){ winLine = w.line; paint(St.board); return finish(w.mark === mine); }
    if (arr.filter(Boolean).length === 9){ winLine = null; paint(St.board); return finish(null); }
    try { await window.CafeRooms.move(R.id, { cells: arr, next_turn: next }); }
    catch(e){ notice(errText(e)); }
  }

  async function finish(iWon){
    if (done) return;
    done = true;
    status.textContent = iWon === true ? 'كسبت!' : (iWon === false ? 'خسرت' : 'تعادل');
    try {
      if (iWon === true) await window.CafeRooms.finish(R.id, myId());
      else if (iWon === null) await window.CafeRooms.draw(R.id);
    } catch(e){}
    if (iWon === null){
      pts.textContent = 'تعادل · رجع لك الدخول ' + fmt(R.stake || 0) + ' كوينز';
      refreshWallet();
      return;
    }
    setTimeout(function(){
      settleRoom().then(function(res){
        if (res && res.winner_id === myId()) pts.textContent = 'كسبت ' + fmt(res.pot || R.pot) + ' · رصيدك ' + fmt(res.winner_balance || 0);
        else if (res && res.pot) pts.textContent = 'الكوينز ' + fmt(res.pot) + ' راحت للخصم';
        else pts.textContent = iWon === true ? 'الغرفة اتقفلت' : '';
        refreshWallet();
      });
    }, 400);
  }

  async function settleRoom(){
    try { return await window.CafeRooms.settle(R.id); }
    catch(e){ return null; }
  }

  function applyRoom(room){
    if (!room) return;
    tickRing();
    St.room = Object.assign(St.room, room);
    var hostFull = !!room.host_id, guestFull = !!room.guest_id;
    hostSeat.classList.toggle('on-full', hostFull);
    guestSeat.classList.toggle('on-full', guestFull);
    if (typeof paintVs === 'function') paintVs();
    seatLook(hostSeat, hostName, room.host_name, room.host_no, room.host_vip, room.host_avatar);
    seatLook(guestSeat, guestName, room.guest_name, room.guest_no, room.guest_vip, room.guest_avatar);
    hostTag.textContent = St.seat === 'host' ? 'انت' : (hostFull ? 'خصمك' : '');
    guestTag.textContent = St.seat === 'guest' ? 'انت' : (guestFull ? 'خصمك' : 'مستني');
    if (room.status === 'waiting'){
      status.textContent = 'مستني صاحبك يدخل بالكود';
    } else if (room.status === 'playing'){
      if (!cells) buildBoard();
      if (room.state && room.state.cells){
        var st = { cells: room.state.cells, turn: room.state.next_turn || room.turn_player_id };
        St.board = st;
        paint(st);
        if (winnerOf(room.state.cells) && !done){
          var w = winnerOf(room.state.cells);
          winLine = w.line;
          var mine = St.seat === 'host' ? 'X' : 'O';
          if (w.mark !== mine && !done) finish(false);
        } else if (room.state.cells.filter(Boolean).length === 9 && !done){
          finish(null);
        }
      } else {
        paint({ cells: St.board ? St.board.cells : [], turn: room.turn_player_id });
      }
    } else if (room.status === 'finished' || room.status === 'cancelled'){
      stopPoll();
      done = true;
      var won = room.winner_id === myId();
      status.textContent = room.status === 'cancelled' ? 'الغرفة اتلغت' : (won ? 'كسبت!' : (room.winner_id ? 'خسرت' : 'تعادل'));
      if (room.status === 'finished' && !room.winner_id){
        pts.textContent = 'تعادل · رجع لك الدخول ' + fmt(room.stake || 0) + ' كوينز';
        refreshWallet();
      } else if (room.status === 'finished') settleRoom().then(function(res){
        if (res && res.pot) pts.textContent = (res.winner_id === myId() ? 'كسبت ' : 'الكوينز راحت للخصم ') + fmt(res.pot);
        refreshWallet();
      });
    }
  }

  applyRoom({ status:'waiting' });
  St.poll = setInterval(async function(){
    try{
      var room = await window.CafeRooms.get(R.id);
      if (room) applyRoom(room);
      await pullChat();
    }catch(e){}
  }, 1500);
}

global.CafeOnline = {
  open: showOnline,
  state: St,
  joinCode: function(code){ if (signedIn()) doJoin(code); else showOnline(); },
  create: function(game, stake){ St.game = game || 'xo'; St.stake = Number(stake) || 50; if (signedIn()) doCreate(); else showOnline(); }
};
})(typeof window !== 'undefined' ? window : this);
