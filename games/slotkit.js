/* slotkit.js - one slot shell, every game a config. the shell owns the screen, the
   opening animation, the reels, the win presentation, the cascade, the free counter,
   the music and the balance line; a game brings its symbols, its paytable, its grid
   shape, its own opening and its server call. nothing here decides a win: the server
   returns the steps and this paints them. */
(function(){
'use strict';

/* the one value-of-play ladder. both slot shells read this, so the +/- buttons and the
   stake he lands on always walk the same list the server accepts */
var CAFE_STAKES = [50,100,200,300,500,1000,2000,3000,5000,10000,20000,30000,50000,100000];
try { window.CAFE_STAKES = CAFE_STAKES; } catch(e){}

var NS = 'http://www.w3.org/2000/svg';

function el(t, c, txt){ var n=document.createElement(t); if (c) n.className=c; if (txt!=null) n.textContent=txt; return n; }
function fmt(n){ try { return Number(n||0).toLocaleString('en-US'); } catch(e){ return String(n||0); } }
function sfx(n){ try { if (window.CafeAudio && CafeAudio.sfx) CafeAudio.sfx(n); } catch(e){} }
function bal(){ try { return window.Coins ? Coins.balance() : 0; } catch(e){ return 0; } }
function uid(){
  try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
    var r = Math.random()*16|0, v = c==='x'?r:(r&0x3|0x8); return v.toString(16);
  });
}

var DEFS = '<defs>'
 + '<linearGradient id="skGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".45" stop-color="#F0C24B"/><stop offset=".75" stop-color="#B67A16"/><stop offset="1" stop-color="#FFE9A8"/></linearGradient>'
 + '<linearGradient id="skRed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF9AA2"/><stop offset=".5" stop-color="#E2263C"/><stop offset="1" stop-color="#7A0A18"/></linearGradient>'
 + '<linearGradient id="skPurple" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D9A6FF"/><stop offset=".5" stop-color="#8B2FD6"/><stop offset="1" stop-color="#3B0A63"/></linearGradient>'
 + '<linearGradient id="skBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A8E6FF"/><stop offset=".5" stop-color="#1E8FD6"/><stop offset="1" stop-color="#08325A"/></linearGradient>'
 + '<linearGradient id="skGreen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B7F7C4"/><stop offset=".5" stop-color="#1FA85A"/><stop offset="1" stop-color="#07401F"/></linearGradient>'
 + '<linearGradient id="skAmber" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE7A8"/><stop offset=".5" stop-color="#E8A020"/><stop offset="1" stop-color="#7A4A05"/></linearGradient>'
 + '<linearGradient id="skTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B9FFF1"/><stop offset=".5" stop-color="#12A594"/><stop offset="1" stop-color="#05403A"/></linearGradient>'
 + '<linearGradient id="skPink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC9EC"/><stop offset=".5" stop-color="#E23C9E"/><stop offset="1" stop-color="#6A0A46"/></linearGradient>'
 + '<radialGradient id="skGlow" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>'
 + '</defs>';

/* the shape library a game picks from: each has its own silhouette and one colour */
var SHAPES = {
  gemRed:    function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skRed)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemPurple: function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skPurple)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemBlue:   function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemGreen:  function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skGreen)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  gemPink:   function(){ return '<path d="M50 8 84 34 50 92 16 34Z" fill="url(#skPink)" stroke="#F5D27A" stroke-width="3"/><path d="M50 8 84 34 50 40 16 34Z" fill="#fff" opacity=".22"/><path d="M36 30 44 22 52 30 44 38Z" fill="url(#skGlow)"/>'; },
  bolt:      function(){ return '<path d="M56 6 26 52h18l-8 42 36-52H54z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3" stroke-linejoin="round"/><path d="M50 24 38 44h8l-4 16 14-24h-8z" fill="#fff" opacity=".35"/>'; },
  ring:      function(){ return '<circle cx="50" cy="56" r="28" fill="none" stroke="url(#skGold)" stroke-width="9"/><path d="M50 14 62 30 50 42 38 30Z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M44 22 50 17 56 22 50 27Z" fill="#fff" opacity=".5"/>'; },
  cup:       function(){ return '<path d="M28 20h44c0 20-8 34-22 34S28 40 28 20z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3"/><ellipse cx="50" cy="20" rx="22" ry="6" fill="#FFF3C4" stroke="#6B4405" stroke-width="2"/><path d="M50 54v16" stroke="url(#skGold)" stroke-width="7" stroke-linecap="round"/><path d="M34 78c0-5 7-8 16-8s16 3 16 8z" fill="url(#skGold)" stroke="#6B4405" stroke-width="3"/><path d="M36 26c2 10 6 16 11 20" stroke="#fff" stroke-width="4" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  zeus:      function(){ return '<circle cx="50" cy="50" r="43" fill="url(#skPurple)" stroke="url(#skGold)" stroke-width="5"/>'
    + '<circle cx="50" cy="50" r="33" fill="none" stroke="#FFE9A8" stroke-width="1.4" opacity=".55"/>'
    + '<path d="M56 18 34 52h13l-6 30 25-36H52z" fill="url(#skGold)" stroke="#5B3304" stroke-width="2.2" stroke-linejoin="round"/>'
    + '<path d="M22 64c-7-13-4-30 8-40" fill="none" stroke="url(#skGold)" stroke-width="2.6" stroke-linecap="round"/>'
    + '<path d="M78 64c7-13 4-30-8-40" fill="none" stroke="url(#skGold)" stroke-width="2.6" stroke-linecap="round"/>'
    + '<ellipse cx="20" cy="56" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(-38 20 56)"/>'
    + '<ellipse cx="25" cy="44" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(-58 25 44)"/>'
    + '<ellipse cx="32" cy="34" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(-78 32 34)"/>'
    + '<ellipse cx="80" cy="56" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(38 80 56)"/>'
    + '<ellipse cx="75" cy="44" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(58 75 44)"/>'
    + '<ellipse cx="68" cy="34" rx="5" ry="2.6" fill="url(#skGold)" transform="rotate(78 68 34)"/>'; },
  fish:      function(){ return '<path d="M18 50c14-20 44-24 62-6-18 18-48 14-62 6z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><path d="M78 44 92 32v36L78 56z" fill="url(#skBlue)" stroke="#F5D27A" stroke-width="3"/><circle cx="34" cy="46" r="4" fill="#08131f"/><path d="M30 34c8-6 20-8 30-6" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>'; },
  hook:      function(){ return '<path d="M60 10v34c0 16-10 26-24 26s-22-8-22-20" fill="none" stroke="url(#skGold)" stroke-width="7" stroke-linecap="round"/><path d="M14 50l-8-12 14 4z" fill="url(#skGold)" stroke="#6B4405" stroke-width="2"/><path d="M64 14h10" stroke="url(#skGold)" stroke-width="6" stroke-linecap="round"/>'; },
  chest:     function(){ return '<rect x="18" y="38" width="64" height="42" rx="6" fill="url(#skAmber)" stroke="#6B4405" stroke-width="3"/><path d="M18 44c0-10 8-16 32-16s32 6 32 16" fill="url(#skAmber)" stroke="#6B4405" stroke-width="3"/><rect x="44" y="52" width="12" height="14" rx="3" fill="#FFE9A8" stroke="#6B4405" stroke-width="2"/>'; },
  card:      function(c){ return '<rect x="24" y="12" width="52" height="76" rx="8" fill="#12141d" stroke="url(#skGold)" stroke-width="3"/><text x="50" y="62" text-anchor="middle" font-size="34" font-weight="900" fill="url(#skGold)" font-family="Tajawal,system-ui,sans-serif">' + (c || 'J') + '</text>'; },
  scatter:   function(){ return '<circle cx="50" cy="50" r="41" fill="url(#skBlue)" stroke="#D7F6FF" stroke-width="3"/>'
    + '<circle cx="50" cy="50" r="33" fill="none" stroke="#EAFBFF" stroke-width="1.6" stroke-dasharray="7 5" opacity=".85"/>'
    + '<path d="M50 18 59 41 82 50 59 59 50 82 41 59 18 50 41 41Z" fill="#FFF6CF" stroke="#0A4A6A" stroke-width="2"/>'
    + '<circle cx="50" cy="50" r="7" fill="#0A4A6A"/>'
    + '<path d="M50 12v-8M50 88v8M12 50h-8M88 50h8" stroke="#BFEFFF" stroke-width="3" stroke-linecap="round"/>'; },
  /* the orb is the machine's multiplier, built from the reference: a round glass ball
     with the value in gold 3D, a gold rim and two gold wings. the colour is the tier,
     not the number: green for the small ones, magenta for the middle, royal blue for the
     big ones, and purple for the accumulated multiplier */
  orb:       function(v){
    var n = Number(v) || 0;
    /* the tiers follow the deployed value ladder 2,3,10,15,20,25,50,75,100,250,500:
       green for the small ones, magenta for the middle, royal blue for the big ones
       (20x keeps the orange flame from the reference), purple for the top */
    var tier = !n ? 'gold'
      : n >= 100 ? 'purple'
      : (n >= 50 || n === 20) ? 'blue'
      : n >= 15 ? 'magenta'
      : 'green';
    var C = {
      gold:    ['#FFF6D2','#FFC845','#B25E07','#3A1A02'],
      green:   ['#7BF3A6','#18B45C','#0A5E2E','#05351A'],
      magenta: ['#FFA8E8','#D6249E','#7A0B58','#3A0528'],
      blue:    ['#A8D0FF','#1E63D6','#0B2F73','#04173A'],
      purple:  ['#D8A8FF','#7B2FD6','#3D0F73','#1C0438']
    }[tier];
    var label = n ? (n + '×') : '×';
    /* the flame replaces the gold wing only on the 20x, the rest keep the gold */
    var wing = n === 20 ? 'url(#skOrbFlame)' : 'url(#skOrbRim' + tier + ')';
    var wingEdge = n === 20 ? '#8A3204' : '#6B3F05';
    return ''
      + '<defs>'
      + '<radialGradient id="skOrbCore' + tier + '" cx="36%" cy="30%" r="76%">'
      +   '<stop offset="0%" stop-color="' + C[0] + '"/><stop offset="40%" stop-color="' + C[1] + '"/>'
      +   '<stop offset="78%" stop-color="' + C[2] + '"/><stop offset="100%" stop-color="' + C[3] + '"/>'
      + '</radialGradient>'
      + '<linearGradient id="skOrbRim' + tier + '" x1="0" y1="0" x2="0" y2="1">'
      +   '<stop offset="0%" stop-color="#FFF6CC"/><stop offset="42%" stop-color="#E8B23F"/>'
      +   '<stop offset="100%" stop-color="#7A4A08"/>'
      + '</linearGradient>'
      + '<linearGradient id="skOrbNum" x1="0" y1="0" x2="0" y2="1">'
      +   '<stop offset="0%" stop-color="#FFF8D8"/><stop offset="48%" stop-color="#FFD35E"/>'
      +   '<stop offset="100%" stop-color="#B97712"/>'
      + '</linearGradient>'
      + '</defs>'
      + '<ellipse cx="50" cy="93" rx="27" ry="5" fill="#000" opacity=".42"/>'
      /* 20x carries the orange flame from the reference, on top of the royal blue ball */
      + (n === 20 ? '<defs><linearGradient id="skOrbFlame" x1="0" y1="1" x2="0" y2="0">'
          + '<stop offset="0%" stop-color="#B2330A"/><stop offset="40%" stop-color="#FF7A18"/>'
          + '<stop offset="100%" stop-color="#FFD98A"/></linearGradient>'
          + '<radialGradient id="skOrbGlow"><stop offset="55%" stop-color="#FF7A18" stop-opacity=".55"/>'
          + '<stop offset="100%" stop-color="#FF7A18" stop-opacity="0"/></radialGradient></defs>'
          + '<circle cx="50" cy="48" r="48" fill="url(#skOrbGlow)"/>' : '')
      /* the wings: two gold flame leaves either side of the ball. 20x turns them into
         the orange flame the reference shows, and two tongues burn above them */
      + '<path d="M20 50C10 38 6 30 8 22c8 5 12 12 14 20 2-9 5-16 11-21-1 11-2 20-2 29Z" fill="' + wing + '" stroke="' + wingEdge + '" stroke-width="1.1"/>'
      + '<path d="M80 50c10-12 14-20 12-28-8 5-12 12-14 20-2-9-5-16-11-21 1 11 2 20 2 29Z" fill="' + wing + '" stroke="' + wingEdge + '" stroke-width="1.1"/>'
      + (n === 20 ? '<path d="M14 44C2 30 2 16 8 4c0 11 4 17 9 21-2-11 0-18 5-24-1 14 2 21 6 26 3 4 2 11-2 14-5 4-10 5-12 3Z" fill="url(#skOrbFlame)" opacity=".98"/>'
          + '<path d="M86 44c12-14 12-28 6-40 0 11-4 17-9 21 2-11 0-18-5-24 1 14-2 21-6 26-3 4-2 11 2 14 5 4 10 5 12 3Z" fill="url(#skOrbFlame)" opacity=".98"/>' : '')
      + '<circle cx="50" cy="50" r="31" fill="url(#skOrbRim' + tier + ')"/>'
      + '<circle cx="50" cy="50" r="26" fill="url(#skOrbCore' + tier + ')"/>'
      + '<ellipse cx="42" cy="38" rx="11" ry="7" fill="#FFFFFF" opacity=".55"/>'
      + '<circle cx="50" cy="50" r="26" fill="none" stroke="#3A1A02" stroke-width="1.2" opacity=".5"/>'
      + '<text x="50" y="59" text-anchor="middle" font-size="' + (String(label).length > 4 ? 17 : 22) + '" font-weight="900"'
      +   ' fill="url(#skOrbNum)" stroke="#5A3200" stroke-width="1.1" paint-order="stroke"'
      +   ' font-family="Tajawal,system-ui,sans-serif">' + label + '</text>';
  }
};

function svgFor(shape, arg){
  var inner = SHAPES[shape] ? SHAPES[shape](arg) : SHAPES.gemRed();
  return '<svg xmlns="' + NS + '" viewBox="0 0 100 100">' + DEFS + inner + '</svg>';
}

var CSS = `
.sk-art{position:relative;width:100%;height:100%;display:grid;place-items:center}
.sk-img{width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.55))}
.sk-scat{position:absolute;bottom:-1px;left:3px;right:3px;text-align:center;font:900 8px/1 Tajawal,system-ui,sans-serif;
  letter-spacing:.01em;white-space:nowrap;overflow:hidden;color:#FFF3C9;text-shadow:0 1px 3px #000,0 0 8px rgba(255,190,70,.8)}
.sk-room{position:absolute;inset:0;display:flex;flex-direction:column;color:#F6EEDC;
  font-family:Tajawal,system-ui,sans-serif;overflow:hidden;background:#0b0710 center/cover no-repeat}
.sk-room::after{content:"";position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 0%,rgba(0,0,0,.08),rgba(0,0,0,.78) 78%);pointer-events:none}
.sk-top{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:8px 14px 2px}
.sk-back{font:900 12px Tajawal,system-ui,sans-serif;color:#2a1b04;border:0;border-radius:10px;padding:6px 14px;
  background:linear-gradient(180deg,#FFD982,#E0A93E);box-shadow:0 3px 0 #7A5312}
.sk-title{font-weight:900;font-size:15px;letter-spacing:.04em;text-shadow:0 2px 8px #000}
.sk-bal{margin-inline-start:auto;font-weight:900;font-size:13px;background:rgba(0,0,0,.5);
  border:1px solid rgba(243,197,106,.45);border-radius:10px;padding:5px 12px}
.sk-info{width:30px;height:30px;border-radius:50%;border:1px solid rgba(243,197,106,.6);
  background:rgba(0,0,0,.45);color:#FFE2A8;font:900 14px Tajawal,system-ui,sans-serif;cursor:pointer;flex:0 0 auto}
.sk-max{flex:0 0 auto;border:1px solid rgba(243,197,106,.5);border-radius:12px;padding:9px 12px;
  background:rgba(0,0,0,.4);color:#FFE2A8;font:900 12px Tajawal,system-ui,sans-serif;cursor:pointer}
.sk-spin{position:relative;flex:0 0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;
  border:0;border-radius:16px;padding:8px 22px;cursor:pointer;
  background:linear-gradient(180deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 46%),linear-gradient(180deg,#7BE05A,#3E9A2A 62%,#2C6E1D);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 0 rgba(20,60,12,.6),0 6px 16px rgba(60,160,50,.35)}
.sk-spin-t{font:900 18px Tajawal,system-ui,sans-serif;color:#fff;text-shadow:0 2px 4px rgba(0,0,0,.45)}
.sk-spin-s{font:800 8px Tajawal,system-ui,sans-serif;color:rgba(255,255,255,.92);letter-spacing:0;white-space:nowrap}
.sk-spin.sk-stop{background:linear-gradient(180deg,#FF8A7A,#D33A2A 62%,#A12418);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 0 rgba(90,12,6,.6),0 6px 16px rgba(200,50,40,.4)}
.sk-auto{padding:14px 18px;border-radius:20px;text-align:center;border:2px solid #E7C04D;
  background:linear-gradient(180deg,#2A1030,#170a1c);box-shadow:0 12px 30px rgba(0,0,0,.6)}
.sk-auto b{display:block;font:900 18px Tajawal,system-ui,sans-serif;color:#FFE2A8;margin-bottom:10px}
.sk-auto-n{margin:0 4px;border:0;border-radius:12px;padding:10px 16px;cursor:pointer;
  background:linear-gradient(180deg,#FBF085,#E7C04D 55%,#A9761B);color:#2A1B04;font:900 15px Tajawal,system-ui,sans-serif}
.sk-auto-x{display:block;margin:12px auto 0;border:0;background:transparent;color:#C9B48A;font:800 12px Tajawal,system-ui,sans-serif;cursor:pointer}
.sk-buy{margin-inline-start:8px;border:1px solid rgba(243,197,106,.55);border-radius:11px;padding:7px 11px;
  background:linear-gradient(180deg,rgba(243,197,106,.9),rgba(200,150,40,.9));color:#2A1B04;
  font-family:inherit;font-size:12px;font-weight:900;cursor:pointer;white-space:nowrap;}
.sk-free{margin-inline-start:8px;font-weight:900;font-size:12px;color:#2a1b04;border-radius:10px;
  padding:5px 12px;background:linear-gradient(180deg,#B8F0FF,#4FC3E8);display:none}
.sk-stage{position:relative;z-index:2;flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:0;padding:6px;container-type:size}
.sk-panel{position:relative;margin:auto;padding:7px;border-radius:16px;box-sizing:border-box;
  width:min(100%,900px,calc(100cqh * var(--sk-ratio)));aspect-ratio:var(--sk-ratio);
  background:linear-gradient(180deg,rgba(38,20,64,.9),rgba(8,5,16,.94));
  box-shadow:0 0 0 2px rgba(243,197,106,.4),0 0 26px rgba(243,197,106,.16),0 20px 44px rgba(0,0,0,.62);
  display:grid;place-items:center}
.sk-grid{display:grid;gap:4px;width:100%;height:100%;min-height:0;min-width:0}
/* a machine with an orb panel puts the board and the panel in one row: the panel owns a
   fixed column and the board takes the rest, so no reel is ever covered */
/* dragon: the stage counter over the board and the three statues beside it */
.drg-hud{position:absolute;inset:0;z-index:5;pointer-events:none}
.drg-count{position:absolute;left:50%;top:-23px;transform:translateX(-50%);display:flex;align-items:baseline;gap:3px;direction:ltr;padding:0 10px;border-radius:10px;line-height:1.35;
  background:linear-gradient(180deg,rgba(38,16,10,.94),rgba(14,6,4,.96));border:2px solid #F3C56A;
  box-shadow:0 0 18px rgba(255,150,60,.5),inset 0 0 14px rgba(255,200,120,.2);font-family:Tajawal,system-ui,sans-serif}
.drg-count b{font-size:15px;font-weight:900;color:#FFE9B0}
.drg-count i{font-style:normal;font-size:10px;font-weight:800;color:#E0A63A}
.drg-statues{position:absolute;right:-42px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:4px}
.drg-statue{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;opacity:.95;
  background:linear-gradient(180deg,rgba(40,18,10,.9),rgba(12,5,3,.94));border:1px solid rgba(243,197,106,.45);transition:all .25s ease}
.drg-statue img{width:26px;height:26px;object-fit:contain;filter:brightness(1.25) saturate(1.15) drop-shadow(0 0 5px rgba(255,180,70,.75))}
.drg-statue.on{opacity:1;border-color:#FFD98A;box-shadow:0 0 18px rgba(255,170,60,.9)}
.drg-statue.on img{filter:none}
.drg-fx{position:absolute;left:50%;top:46px;transform:translateX(-50%);padding:5px 16px;border-radius:12px;
  background:linear-gradient(180deg,rgba(60,20,6,.96),rgba(20,6,2,.96));border:2px solid #FFC66A;color:#FFE9B0;
  font:900 13px/1.4 Tajawal,system-ui,sans-serif;box-shadow:0 0 24px rgba(255,150,50,.7);animation:skOrb .4s ease both}
.sk-orbbadge{position:absolute;top:8px;left:8px;z-index:6;display:flex;flex-direction:column;align-items:center;gap:3px;
  padding:5px 7px;border-radius:12px;background:linear-gradient(180deg,rgba(30,16,44,.92),rgba(12,6,20,.95));
  border:2px solid #F5D27A;box-shadow:0 0 18px rgba(255,190,70,.45),inset 0 0 12px rgba(255,220,140,.16);
  font-family:Tajawal,system-ui,sans-serif;pointer-events:none}
.sk-cell{position:relative;border-radius:9px;background:linear-gradient(180deg,rgba(255,246,220,.1),rgba(0,0,0,.4));
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.16);display:grid;place-items:center;overflow:hidden;
  transition:box-shadow .16s ease}
.sk-art{width:96%;height:96%;min-width:0;min-height:0;display:grid;place-items:center;filter:drop-shadow(0 4px 6px rgba(0,0,0,.65))}
.sk-art svg{width:100%;height:100%;min-width:0;min-height:0;display:block}
.sk-grid.sk-rolling .sk-cell{filter:blur(.6px)}
.sk-cell.sk-drop{animation:skDrop .34s cubic-bezier(.2,1.35,.4,1) both}
@keyframes skDrop{0%{transform:translateY(-52px) scale(.82);opacity:0}70%{opacity:1}100%{transform:none;opacity:1}}
.sk-cell.win{box-shadow:inset 0 0 0 2px #FFD964,0 0 18px rgba(255,217,100,.6)}
.sk-cell.win .sk-art{animation:skThump .5s ease-in-out infinite alternate}
@keyframes skThump{from{transform:scale(1)}to{transform:scale(1.1)}}
.sk-cell.pop{animation:skPop .26s ease forwards}
@keyframes skPop{60%{transform:scale(1.12)}100%{transform:scale(.15);opacity:0}}
/* the control deck: the stake on one side, the result in the middle, the spin on the other */
/* a phone held upright gets a way out, not an empty half-screen */
.sk-rotate{display:none;}
@media (orientation:portrait){
  .sk-rotate{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
    position:absolute;inset:auto 0 0 0;top:56px;z-index:8;background:rgba(6,10,14,.94);
    text-align:center;padding:14px;}
  .sk-rot-ico{font-size:34px;color:#F3C56A;line-height:1;}
  .sk-rot-t{font-size:17px;font-weight:900;color:#FFE2A8;}
  .sk-rot-s{font-size:12.5px;color:#C9D6E0;max-width:240px;line-height:1.6;}
  .sk-rot-b{margin-top:6px;border:0;border-radius:12px;padding:10px 18px;font-family:inherit;font-size:13px;font-weight:900;
    color:#2A1B04;background:linear-gradient(180deg,#FFE9A8,#E0A93E 70%);box-shadow:0 4px 0 #7A5312;cursor:pointer;}
}
.sk-bar{position:relative;z-index:3;display:flex;align-items:center;gap:12px;padding:6px 14px 12px}
.sk-stake{display:flex;align-items:center;gap:6px;background:rgba(6,10,14,.72);border:1px solid rgba(243,197,106,.4);
  border-radius:14px;padding:5px 6px;}
.sk-step{width:34px;height:34px;border-radius:10px;border:1px solid rgba(243,197,106,.35);background:rgba(243,197,106,.12);
  color:#FFE7B6;font-size:20px;font-weight:900;line-height:1;cursor:pointer;}
.sk-step:disabled{opacity:.35;}
.sk-val{display:flex;flex-direction:column;align-items:center;min-width:74px;line-height:1.15;}
.sk-val b{font-family:var(--f-d);font-size:17px;color:#FFE2A8;font-variant-numeric:tabular-nums;}
.sk-val span{font-size:10px;font-weight:800;color:#9FB0BD;}
.sk-msg{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  min-height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.1);background:rgba(6,10,14,.55);
  padding:4px 12px;text-align:center;}
.sk-msg-lab{font-size:10.5px;font-weight:800;color:#9FB0BD;}
.sk-msg-val{font-size:15px;font-weight:900;color:#EFE3CB;font-variant-numeric:tabular-nums;}
.sk-msg.sk-win{border-color:#F3C56A;background:linear-gradient(180deg,rgba(243,197,106,.22),rgba(120,80,10,.28));
  box-shadow:0 0 18px rgba(243,197,106,.25);}
.sk-msg.sk-win .sk-msg-val{color:#FFE7B6;font-size:17px;}
.sk-msg.sk-lose .sk-msg-val{color:#C9D6E0;}
.sk-msg.sk-wait .sk-msg-val{color:#FFE7B6;}
.sk-chip{font:900 13px Tajawal,system-ui,sans-serif;color:#F3E7CE;border:1px solid rgba(243,197,106,.45);
  background:rgba(0,0,0,.45);border-radius:11px;padding:8px 14px}
.sk-spin{margin-inline-start:auto;min-width:104px;height:56px;border-radius:16px;border:0;color:#fff;
  font:900 15px Tajawal,system-ui,sans-serif;padding:6px 14px;white-space:nowrap;
  background:linear-gradient(180deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 46%),linear-gradient(180deg,#7BE05A,#3E9A2A 62%,#2C6E1D);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -2px 0 rgba(20,60,12,.6),0 6px 16px rgba(60,160,50,.35)}
.sk-spin:disabled{opacity:.6}
.sk-msg{font-weight:900;font-size:13px;min-height:18px;color:#FFEFC9}
.sk-intro{position:absolute;inset:0;z-index:9;display:grid;place-items:center;overflow:hidden;
  background:radial-gradient(circle at 50% 45%,#1b0d2c,#05030a 72%)}
.sk-intro.sk-out{animation:skOut .42s ease forwards}
@keyframes skOut{to{opacity:0;visibility:hidden;transform:scale(1.07)}}
.sk-rays{position:absolute;width:190%;aspect-ratio:1;opacity:.75;
  background:conic-gradient(from 0deg,rgba(255,214,120,0) 0deg,rgba(255,214,120,.26) 7deg,rgba(255,214,120,0) 16deg);
  animation:skRays 7s linear infinite}
@keyframes skRays{to{transform:rotate(360deg)}}
.sk-emblem{position:relative;width:min(34vh,180px);aspect-ratio:1;animation:skEmblem .95s cubic-bezier(.2,1.5,.4,1) both}
.sk-emblem svg,.sk-emblem img{width:100%;height:100%;object-fit:contain;display:block;
  filter:drop-shadow(0 0 26px rgba(255,206,110,.8))}
@keyframes skEmblem{0%{transform:scale(.18) rotate(-28deg);opacity:0}55%{opacity:1}100%{transform:scale(1) rotate(0);opacity:1}}
.sk-shock{position:absolute;width:min(34vh,180px);aspect-ratio:1;border-radius:50%;
  border:3px solid rgba(255,214,120,.85);animation:skShock 1.2s .3s ease-out both}
@keyframes skShock{0%{transform:scale(.4);opacity:.9}100%{transform:scale(5);opacity:0}}
.sk-introtitle{position:absolute;bottom:24%;animation:skSlam .55s .45s cubic-bezier(.2,1.6,.4,1) both;
  font-size:clamp(26px,6.4vw,60px);letter-spacing:.08em;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 40%,#C98A18 70%,#FFE79B);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 3px 0 #5b3304) drop-shadow(0 8px 18px rgba(0,0,0,.85))}
@keyframes skSlam{0%{transform:translateY(46px) scale(1.7);opacity:0;filter:blur(7px)}100%{transform:none;opacity:1;filter:none}}
.sk-bolt{position:absolute;inset:0;opacity:0;animation:skFlash 1.1s .1s ease-out 2}
@keyframes skFlash{0%{opacity:0}7%{opacity:.95}15%{opacity:.12}24%{opacity:.75}100%{opacity:0}}
.sk-coin{position:absolute;left:50%;top:50%;width:15px;height:15px;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle at 34% 30%,#FFF9DC,#E8A020 70%);box-shadow:0 0 12px rgba(255,214,120,.85);
  animation:skCoin .9s ease-out forwards}
@keyframes skCoin{0%{transform:translate(-50%,-50%) scale(.3);opacity:1}
  100%{transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(.25);opacity:0}}
.sk-celeb{position:absolute;inset:0;z-index:8;display:grid;place-items:center;pointer-events:none;background:rgba(4,2,8,.62);
  animation:skCeleb 2.8s ease forwards}
@keyframes skCeleb{0%{opacity:0}10%{opacity:1}82%{opacity:1}100%{opacity:0;visibility:hidden}}
.sk-celeb>div{padding:16px 40px;border-radius:22px;text-align:center;
  background:radial-gradient(circle at 50% 40%,rgba(60,30,90,.92),rgba(10,5,18,.96));
  box-shadow:0 0 0 3px #FBF085,0 0 0 8px #A9761B,0 0 0 9px rgba(255,236,180,.5),
             0 0 70px rgba(255,196,90,.5),0 22px 60px rgba(0,0,0,.8);
  animation:skCelebIn .45s cubic-bezier(.2,1.4,.4,1) both}
@keyframes skCelebIn{0%{transform:scale(.7);opacity:0}100%{transform:scale(1);opacity:1}}
.sk-celeb b{display:block;font-size:clamp(30px,7vw,74px);font-weight:900;text-align:center;
  background:linear-gradient(180deg,#FFF6CF,#FFD964 45%,#C98A18);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;filter:drop-shadow(0 3px 0 #5b3304);
  animation:skSlam .4s cubic-bezier(.2,1.6,.4,1) both}
.sk-celeb-wish{display:block;margin-top:6px;font-style:normal;font-size:clamp(12px,2.2vw,18px);
  font-weight:800;color:#FFD98A;text-align:center;opacity:.95}
.sk-celeb-ar{display:block;margin-top:2px;font-style:normal;font-size:clamp(16px,3.4vw,30px);
  font-weight:900;color:#FFE2A8;text-align:center;letter-spacing:0;}
.sk-celeb span{display:block;margin-top:8px;font-size:clamp(22px,5vw,44px);font-weight:900;color:#FFEFC9;text-align:center}
`;

function inject(){
  if (document.getElementById('sk-css')) return;
  var s = document.createElement('style'); s.id='sk-css'; s.textContent = CSS;
  document.head.appendChild(s);
}


/* opening(host, o) paints the entrance every machine uses: rays, the game's own emblem
   (a shape key or an image), a shockwave and the name. o.done fires when it closes. */
function opening(host, o){
  o = o || {};
  var ov = el('div','sk-intro');
  if (o.tint){
    ov.style.background = 'radial-gradient(circle at 50% 45%,' + o.tint + ',#05030a 72%)';
  }
  ov.appendChild(el('div','sk-rays'));
  var scene = el('div','sk-scene');
  scene.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center';
  if (o.scene){ try { o.scene(scene); } catch(e){} }
  if (o.image || o.emblem){
    var em = el('div','sk-emblem');
    if (o.image){
      var im = document.createElement('img');
      im.src = o.image; im.alt = '';
      em.appendChild(im);
    } else em.innerHTML = svgFor(o.emblem);
    scene.appendChild(em);
    scene.appendChild(el('div','sk-shock'));
  }
  ov.appendChild(scene);
  ov.appendChild(el('b','sk-introtitle', o.name || ''));
  host.appendChild(ov);
  var closed = false;
  function close(){
    if (closed) return; closed = true;
    ov.classList.add('sk-out');
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); if (o.done) try{ o.done(); }catch(e){} }, 450);
  }
  ov.addEventListener('click', close);
  setTimeout(close, o.ms || 2700);
  return ov;
}

/* cfg: id, name, cols, rows, rpc, stake, symbol(v)->shape key, emblem (intro shape),
   roll (values the reels show while turning), tiers, freeField, room, introMs,
   introScene(sceneEl), onStep(step, S), litFor(grid, step), freeExtra(S) */
function create(cfg){
  inject();
  var S = { cfg:cfg, stake:cfg.stake||((cfg.stakes&&cfg.stakes[0])||(window.CAFE_STAKES&&CAFE_STAKES[0])||10), busy:false, free:0, grid:[], el:null, host:null, ctx:null,
            rollTimer:null, introOpen:false };

  function mount(host, ctx){
    S.host = host; S.ctx = ctx;
    try { if (window.CafeAudio && CafeAudio.startMusic) CafeAudio.startMusic(); } catch(e){}
    render();
  }

  function setMsg(text, kind){
    if (!S.msgVal) return;
    S.msgVal.textContent = text;
    S.msgLab.textContent = kind === 'win' ? 'الربح' : (kind === 'wait' ? '' : 'النتيجة');
    S.msg.className = 'sk-msg sk-' + (kind || 'idle');
  }

  function render(){
    var host = S.host;
    if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
    var root = el('div','sk-room');
    if (cfg.room) root.style.backgroundImage = 'url("' + cfg.room + '")';
    var top = el('div','sk-top');
    var back = el('button','sk-back','رجوع');
    back.addEventListener('click', function(){ try { if (S.ctx && S.ctx.onExit) S.ctx.onExit(); } catch(e){} });
    top.appendChild(back);
    top.appendChild(el('div','sk-title', cfg.name));
    var balEl = el('div','sk-bal','الرصيد ' + fmt(bal()));
    top.appendChild(balEl);
    var buyBtn = el('button','sk-buy','شراء رصيد');
    buyBtn.addEventListener('click', function(){ try { if (S && S.ctx && S.ctx.openCoins) S.ctx.openCoins(); else if (window.CafeGames && CafeGames.showCoins) CafeGames.showCoins(); } catch(e){} });
    top.appendChild(buyBtn);
    var freeEl = el('div','sk-free',''); top.appendChild(freeEl);

    var stage = el('div','sk-stage');
    var grid = el('div','sk-grid');
    grid.style.gridTemplateColumns = 'repeat(' + cfg.cols + ',minmax(0,1fr))';
    grid.style.gridTemplateRows = 'repeat(' + cfg.rows + ',minmax(0,1fr))';
    grid.style.aspectRatio = cfg.cols + '/' + cfg.rows;
    for (var i=0;i<cfg.cols*cfg.rows;i++) grid.appendChild(el('div','sk-cell'));
    var panel = el('div','sk-panel');
    panel.style.setProperty('--sk-ratio', cfg.cols / cfg.rows);
    panel.appendChild(grid);
    if (cfg.orbPanel){
      /* the 84px column is gone: the multiplier keeps its place in the corner of the
         board instead, so the reels own the whole width */
      var ob = el('div','sk-orbbadge');
      ob.style.display = 'none';
      panel.appendChild(ob);
      S.orbBadgeEl = ob;
    }
    stage.appendChild(panel);

    var bar = el('div','sk-bar');
    var steps = cfg.stakes || CAFE_STAKES;
    var info = el('button','sk-info','i');
    info.addEventListener('click', function(){
      try {
        if (cfg.onInfo) { cfg.onInfo(S); return; }
        if (window.CafeGames && CafeGames.showGameOptions) CafeGames.showGameOptions({ id: cfg.id || '', name: cfg.name });
      } catch(e){}
    });
    bar.appendChild(info);
    var stakeBox = el('div','sk-stake');
    var minus = el('button','sk-step','-');
    var val = el('div','sk-val');
    var valNum = el('b', null, fmt(S.stake));
    val.appendChild(valNum);
    val.appendChild(el('span', null, 'قيمة اللعب'));
    var plus = el('button','sk-step','+');
    function setStake(dir){
      var k = steps.indexOf(S.stake);
      if (k < 0) k = 0;
      k = Math.min(steps.length - 1, Math.max(0, k + dir));
      S.stake = steps[k];
      valNum.textContent = fmt(S.stake);
      minus.disabled = k === 0;
      plus.disabled = k === steps.length - 1;
    }
    minus.addEventListener('click', function(){ setStake(-1); });
    plus.addEventListener('click', function(){ setStake(1); });
    stakeBox.appendChild(minus); stakeBox.appendChild(val); stakeBox.appendChild(plus);
    bar.appendChild(stakeBox);
    var msg = el('div','sk-msg','');
    var msgLab = el('span','sk-msg-lab','استنى');
    var msgVal = el('span','sk-msg-val','دوس لف');
    msg.appendChild(msgLab); msg.appendChild(msgVal);
    bar.appendChild(msg);
    var maxBtn = el('button','sk-max','أقصى');
    maxBtn.addEventListener('click', function(){
      var afford = steps.filter(function(v){ return v <= bal(); });
      S.stake = afford.length ? afford[afford.length - 1] : steps[0];
      valNum.textContent = fmt(S.stake);
      minus.disabled = steps.indexOf(S.stake) === 0;
      plus.disabled = steps.indexOf(S.stake) === steps.length - 1;
    });
    bar.appendChild(maxBtn);

    var spin = el('button','sk-spin');
    spin.appendChild(el('span','sk-spin-t','لفّ'));
    spin.appendChild(el('small','sk-spin-s','اضغط مطوّل للتشغيل التلقائي'));
    var holdTimer = null, held = false;
    spin.addEventListener('pointerdown', function(){
      held = false;
      holdTimer = setTimeout(function(){
        held = true;
        autoPanel();
      }, 550);
    });
    ['pointerup','pointerleave','pointercancel'].forEach(function(ev){
      spin.addEventListener(ev, function(){ if (holdTimer){ clearTimeout(holdTimer); holdTimer = null; } });
    });
    spin.addEventListener('click', function(){
      if (held){ held = false; return; }
      if (S.auto > 0){ S.auto = 0; S.stop = true; setMsg('التشغيل التلقائي وقف','lose'); paintSpin(); return; }
      doSpin();
    });
    bar.appendChild(spin);

    root.appendChild(top); root.appendChild(stage); root.appendChild(bar);
    var rot = el('div','sk-rotate');
    rot.appendChild(el('div','sk-rot-ico','⟳'));
    rot.appendChild(el('div','sk-rot-t','اللعبة بالعرض'));
    rot.appendChild(el('div','sk-rot-s','لف الموبايل بالعرض عشان تشوف كل الريلات'));
    var rotBtn = el('button','sk-rot-b','جرّب العرض');
    rotBtn.addEventListener('click', async function(){
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen();
        if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
      } catch(e){}
    });
    rot.appendChild(rotBtn);
    root.appendChild(rot);
    host.appendChild(root);
    /* a machine can draw its own furniture around the board: the dragon puts its stage
       counter and its three statues here */
    if (cfg.hud){ try { cfg.hud(root, S, panel); } catch(e){} }
    S.el = root; S.gridEl = grid; S.msg = msg; S.msgVal = msgVal; S.msgLab = msgLab; S.balEl = balEl; S.freeEl = freeEl; S.spinBtn = spin;
    idle();
    intro();
    refreshFree();
  }

  /* the opening: rays, the game's own emblem, a shockwave, then the name slams in.
     a game can add its own scene on top through cfg.introScene. tap to skip. */
  function intro(){
    S.introOpen = true;
    opening(S.el, {
      name: cfg.name, emblem: cfg.emblem, image: cfg.image, tint: cfg.tint,
      scene: cfg.introScene, ms: cfg.introMs,
      done: function(){ S.introOpen = false; }
    });
  }

  function idle(){
    if (cfg.firstGrid){ paintGrid(cfg.firstGrid, []); return; }
    var pool = cfg.roll || [1,2,3,4,5,6,7,8];
    var cells = S.gridEl.children;
    for (var i=0;i<cells.length;i++) cells[i].appendChild(cellArt(pool[i % pool.length]));
  }

  function idx(c, r){ return r*cfg.cols + c; }

  /* a painted symbol wins over the drawn one: the game names the file, and the
     word SCATTER sits under the one symbol that opens the free spins */
  function cellArt(v, orbVal){
    var box = document.createElement('div');
    box.className = 'sk-art';
    var shape = cfg.symbol(v);
    var file = (cfg.imgFor && cfg.imgFor(v)) || (cfg.symImg && cfg.symImg[shape]);
    if (file){
      var im = document.createElement('img');
      im.className = 'sk-img'; im.src = file; im.alt = ''; im.draggable = false;
      box.appendChild(im);
      if (shape === cfg.scatterShape || (cfg.isScatter && cfg.isScatter(v))){
        var tag = document.createElement('span');
        tag.className = 'sk-scat'; tag.textContent = 'SCATTER';
        box.appendChild(tag);
      }
    } else {
      box.innerHTML = svgFor(shape, shape === 'orb' ? orbVal : (cfg.label ? cfg.label(v) : null));
    }
    return box;
  }

  function paintGrid(grid, lit, drop){
    var cells = S.gridEl.children;
    /* the values the server reported for this spin, handed to the orb cells in order */
    var queue = (S.orbQueue || []).slice();
    for (var c=0;c<cfg.cols;c++){
      for (var r=0;r<cfg.rows;r++){
        var v = grid[c][r];
        var cell = cells[idx(c,r)];
        cell.className = 'sk-cell';
        cell.innerHTML = '';
        cell.appendChild(cellArt(v, cfg.symbol(v) === 'orb' ? queue.shift() : null));
        if (lit && lit.indexOf(v) >= 0) cell.classList.add('win');
        if (drop){
          cell.classList.add('sk-drop');
          cell.style.animationDelay = (c*26 + r*10) + 'ms';
        } else cell.style.animationDelay = '';
      }
    }
  }

  /* the reels turn while the server answers: every cell swaps art on its own beat */
  function startRoll(){
    if (S.rollTimer) return;
    S.gridEl.classList.add('sk-rolling');
    var cells = S.gridEl.children;
    var pool = cfg.roll || [1,2,3,4,5,6,7,8];
    S.rollTimer = setInterval(function(){
      for (var i=0;i<cells.length;i++){
        if (Math.random() < .5) continue;
        cells[i].className = 'sk-cell';
        cells[i].innerHTML = '';
        cells[i].appendChild(cellArt(pool[(Math.random()*pool.length)|0]));
      }
    }, 80);
  }
  function stopRoll(){
    if (S.rollTimer) clearInterval(S.rollTimer);
    S.rollTimer = null;
    S.gridEl.classList.remove('sk-rolling');
  }

  function freeBanner(n){
    clearCeleb();
    var ov = el('div','sk-celeb');
    var box = el('div');
    box.appendChild(el('b', null, 'لفات مجانية'));
    var word = (n >= 3 && n <= 10) ? 'لفات' : 'لفة';
    box.appendChild(el('i','sk-celeb-ar', 'حصلت على ' + fmt(n) + ' ' + word + ' مجانية'));
    ov.appendChild(box); S.el.appendChild(ov);
    coins(10); sfx('win');
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 1900);
  }

  function refreshFree(){
    if (!S.freeEl) return;
    if (S.free > 0){
      S.freeEl.style.display='';
      var extra = cfg.freeExtra ? cfg.freeExtra(S) : '';
      S.freeEl.textContent = fmt(S.free) + ' / ' + fmt(S.freeTotal || S.free) + ' لفات مجانية' + extra;
    } else S.freeEl.style.display='none';
  }

  function coins(n){
    for (var i=0;i<n;i++){
      var k = el('div','sk-coin');
      var a = Math.random()*Math.PI*2, d = 90 + Math.random()*160;
      k.style.setProperty('--dx', Math.cos(a)*d + 'px');
      k.style.setProperty('--dy', Math.sin(a)*d - 40 + 'px');
      k.style.animationDelay = (i*18) + 'ms';
      S.el.appendChild(k);
      (function(node){ setTimeout(function(){ if (node.parentNode) node.parentNode.removeChild(node); }, 1100); })(k);
    }
  }

  function clearCeleb(){
    try { var old = S.el.querySelectorAll('.sk-celeb'); for (var i=0;i<old.length;i++) old[i].parentNode.removeChild(old[i]); } catch(e){}
  }

  function celebrate(win, stake){
    clearCeleb();
    var mult = stake > 0 ? win/stake : 0;
    var bands = cfg.tiers || [[10,'BIG WIN'],[25,'SUPER WIN'],[50,'EPIC WIN'],[100,'MEGA WIN'],[500,'MEGA WIN']];
    var label = null;
    for (var i=0;i<bands.length;i++) if (mult >= bands[i][0]) label = bands[i][1];
    if (!label) return;
    var ov = el('div','sk-celeb');
    var box = el('div');
    box.appendChild(el('b', null, label));
    var arLab = { 'BIG WIN':'فوز كبير', 'SUPER WIN':'فوز سوبر', 'MEGA WIN':'فوز ميجا',
                  'EPIC WIN':'فوز أسطوري', 'LEGENDARY':'فوز خرافي' }[label];
    if (arLab) box.appendChild(el('i', 'sk-celeb-ar', arLab));
    var amount = el('span', null, fmt(win));
    box.appendChild(amount);
    box.appendChild(el('i','sk-celeb-wish','نتمنى لك التوفيق'));
    ov.appendChild(box);
    S.el.appendChild(ov);
    coins(14);
    var t0 = performance.now(), dur = 900;
    (function tick(t){
      var k = Math.min(1, (t - t0)/dur);
      amount.textContent = fmt(Math.round(win*k));
      if (k < 1) requestAnimationFrame(tick);
    })(t0);
    setTimeout(function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); }, 2900);
    sfx('win');
  }

  function autoPanel(){
    if (S.busy) return;
    var ov = el('div','sk-celeb');
    var box = el('div','sk-auto');
    box.appendChild(el('b', null, 'تشغيل تلقائي'));
    [10,25,50,100].forEach(function(n){
      var b = el('button','sk-auto-n', String(n));
      b.addEventListener('click', function(){
        S.auto = n; S.stop = false;
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        paintSpin(); doSpin();
      });
      box.appendChild(b);
    });
    var off = el('button','sk-auto-x','إلغاء');
    off.addEventListener('click', function(){ if (ov.parentNode) ov.parentNode.removeChild(ov); });
    box.appendChild(off);
    ov.appendChild(box); S.el.appendChild(ov);
  }

  function paintSpin(){
    if (!S.spinBtn) return;
    var t = S.spinBtn.querySelector('.sk-spin-t');
    var sub = S.spinBtn.querySelector('.sk-spin-s');
    if (S.busy){ S.spinBtn.classList.add('sk-stop'); if (t) t.textContent = 'وقف'; if (sub) sub.textContent = ''; }
    else {
      S.spinBtn.classList.remove('sk-stop');
      if (t) t.textContent = 'لفّ';
      if (sub) sub.textContent = S.auto > 0 ? ('متبقي ' + fmt(S.auto) + ' لفة') : 'اضغط مطوّل للتشغيل التلقائي';
    }
  }

  function doSpin(){
    if (S.busy || S.introOpen) return;
    if (!window.CafeBackend || !CafeBackend.signedIn || !CafeBackend.signedIn()){ setMsg(navigator.onLine === false ? 'محتاج إنترنت' : 'سجّل دخول تاني عشان تلعب','lose'); return; }
    var stake = Number(S.stake) || 0;
    var free = S.free > 0;
    if (!free && bal() < stake){ setMsg('الكوينز مش كافية','lose'); try { showCoins(); } catch(e){} return; }
    S.busy = true; setMsg('بندور...','wait'); paintSpin();
    if (!free && S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(Math.max(0, bal() - stake));
    sfx('tap');
    startRoll();
    var args = { p_stake: stake, p_spin_id: uid() };
    if (cfg.machine) args.p_machine = cfg.machine;
    if (cfg.extraArgs) cfg.extraArgs(args, S);
    CafeBackend.rpc(cfg.rpc, args).then(function(res){
      if (cfg.onResult){ try { cfg.onResult(res, S); } catch(e){} }
      if (!res || !res.steps || !res.steps.length) throw new Error('bad result');
      var fl = cfg.freeField || 'free_left';
      var hadFree = S.free;
      S.free = Number(res[fl]) || 0;
      if (S.free > hadFree) S.freeTotal = S.free;
      if (S.free > 0 && hadFree <= 0) setTimeout(function(){ try { freeBanner(S.free); } catch(e){} }, 60);
      if (cfg.onResult) cfg.onResult(res, S);
      refreshFree();
      stopRoll();
      /* the orb values the server reported, in the order it reported them: the reel
         cells that hold an orb take one each, so a 15x and a 20x look different */
      try {
        /* only a real per-orb list is used. the total is never spread over the cells:
           that would put the whole multiplier on every orb and lie about the board */
        S.orbQueue = Array.isArray(res.orbs) ? res.orbs.map(Number) : [];
      } catch(e){ S.orbQueue = []; }
      playSteps(res, stake);
    }).catch(function(err){
      stopRoll();
      S.busy = false; S.auto = 0; paintSpin();
      setMsg(navigator.onLine === false ? 'محتاج إنترنت · جرّب تاني' : 'الجلسة انتهت · سجّل دخول تاني','lose');
      if (S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(bal());
      try { if (window.CafeWarn) CafeWarn(cfg.id + ' call failed', err); } catch(e){}
    });
  }

  /* the panel the original keeps on the left of the board: every orb that landed,
     its value, and the multiplier it makes together. it stays open while the free
     round runs, so the player can see the multiplier he is carrying into the next
     spin instead of reading one badge that disappears */
  function orbPanel(values, total, keep){
    if (!cfg.orbPanel || !values || !values.length) return;
    var box = S.orbBadgeEl;
    if (!box) return;
    var chips = values.slice(-3).map(function(v){
      return '<i style="font-style:normal;display:block;direction:ltr;font-size:11px;font-weight:900;color:#3A1A02;'
        + 'background:linear-gradient(180deg,#FFE9A8,#E0A63A);border-radius:7px;padding:1px 5px;'
        + 'box-shadow:inset 0 1px 0 #FFF8DC,0 1px 3px rgba(0,0,0,.5)">×' + fmt(v) + '</i>';
    }).join('');
    box.innerHTML = '<b style="font-size:9px;font-weight:800;color:#FFD98A;letter-spacing:.4px">الكرات</b>'
      + '<span style="display:flex;gap:3px">' + chips + '</span>'
      + '<b style="font-size:15px;font-weight:900;color:#FFF3D0;direction:ltr;line-height:1">×' + fmt(total) + '</b>';
    box.style.display = 'flex';
    box.style.animation = 'none'; void box.offsetWidth;
    box.style.animation = 'skOrb .45s cubic-bezier(.2,1.6,.35,1) both';
    if (!keep){
      clearTimeout(orbPanel._t);
      orbPanel._t = setTimeout(function(){ if (box && box.parentNode) box.style.display = 'none'; }, 2600);
    }
  }

  /* the multiplier the orbs collected, shown once per spin */
  function orbBadge(v){
    var host = document.body;
    var b = document.createElement('div');
    b.style.cssText = 'position:fixed;left:50%;top:9%;transform:translate(-50%,-50%);z-index:78;pointer-events:none;'
      + 'display:flex;flex-direction:row;align-items:center;gap:8px;padding:5px 18px;border-radius:14px;'
      + 'background:radial-gradient(120% 130% at 50% 0%,rgba(255,225,150,.35),rgba(24,12,40,.92) 62%);'
      + 'border:2px solid #FFD98A;box-shadow:0 0 30px rgba(255,190,70,.65),0 12px 26px rgba(0,0,0,.6);'
      + 'font-family:Tajawal,Cairo,system-ui,sans-serif;animation:skOrb .5s cubic-bezier(.2,1.6,.35,1) both';
    b.innerHTML = '<i style="font-style:normal;font-size:12px;font-weight:800;color:#FFD98A">مضاعف الأورب</i>'
      + '<b style="font-size:26px;font-weight:900;color:#FFF3D0;direction:ltr">×' + fmt(v) + '</b>';
    host.appendChild(b);
    setTimeout(function(){ if (b.parentNode) b.parentNode.removeChild(b); }, 1900);
  }

  function playSteps(res, stake){
    var steps = res.steps, i = 0;
    function next(){
      if (i >= steps.length){
        if (res.balance != null){
          try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(res.balance); } catch(e){}
        }
        if (S.balEl) S.balEl.textContent = 'الرصيد ' + fmt(bal());
        var win = Number(res.win != null ? res.win : res.payout) || 0;
        /* the orb is a multiplier that lands on the board: it is worth nothing if the
           player cannot see what it was worth, so the collected total is shown */
        try {
          var orbList = Array.isArray(res.orbs) ? res.orbs.map(Number) : [];
          orbPanel(orbList, Number(res.orb) || 0, Number(res.free_left) > 0);
        } catch(e){}
        if (win > 0){ setMsg('كسبت ' + fmt(win) + ' كوين','win'); celebrate(win, stake); }
        else { setMsg(S.free > 0 ? 'لفة مجانية · كمّل' : 'حظ أوفر في المرة الجاية','lose'); sfx('lose'); }
        S.busy = false; S.spinBtn.disabled = false;
        if (S.auto > 0 && !S.stop) S.auto--;
        paintSpin();
        /* free spins run themselves, and an auto run keeps pulling until it is spent
           or the player stops it */
        /* a calm pace: the next free spin starts after the win has been read, not on top
           of it */
        if ((S.free > 0 && !S.stop) || (S.auto > 0 && !S.stop))
          setTimeout(function(){ if (!S.busy) doSpin(); }, 1600);
        return;
      }
      var step = steps[i++];
      var grid = step.grid;
      var lit = [];
      if (cfg.litFor) lit = cfg.litFor(grid, step) || [];
      paintGrid(grid, lit, i > 1);
      if (cfg.onStep){ try { cfg.onStep(step, S, grid); } catch(e){} }
      if (lit.length){
        sfx('win');
        var cells = S.gridEl.children;
        for (var c=0;c<cfg.cols;c++) for (var r=0;r<cfg.rows;r++){
          if (lit.indexOf(grid[c][r]) >= 0) cells[idx(c,r)].classList.add('pop');
        }
        setTimeout(next, 520);
      } else { sfx('flip'); setTimeout(next, 240); }
    }
    next();
  }

  return { mount: mount, state: S, cfg: cfg, paint: paintGrid };
}

window.SlotKit = { create: create, opening: opening, shapes: SHAPES, svgFor: svgFor, fmt: fmt };
})(typeof window !== 'undefined' ? window : this);
