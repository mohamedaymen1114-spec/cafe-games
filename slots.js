/* slots.js - the cafe machines. the cabinet is the screen: the art is the
   object, the reels live inside the window that is drawn on it.
   practice only: nothing here reads or writes a balance. the coin path is
   play_slot on the server and it stays off until the admin flow exists. */
(function(){
if (!window.CafeGames) return;

var CAB_AR = 1086/1448;   /* every cabinet is 1086x1448 with transparent corners */

var MACHINES = {
  fruit: { key:'fruit', name:'فواكه كلاسيك', reels:3, win:{x0:.235,x1:.730,y0:.250,y1:.515},
           syms:['cherry','lemon','bell','bar','seven','grapes','watermelon','scatter'], wild:'seven', pays:{2:1, 3:6.5} },
  five:  { key:'five',  name:'خمس بكرات', reels:5, win:{x0:.212,x1:.828,y0:.178,y1:.442},
           syms:['amethyst','diamond','emerald','heart','ruby','sapphire','star','topaz'], wild:'star', pays:{2:0.5, 3:2, 4:10, 5:63} },
  vip:   { key:'vip',   name:'VIP ذهبي', reels:3, win:{x0:.318,x1:.792,y0:.128,y1:.545},
           syms:['bankroll','bell','chips','crown','diamond','goldbar','spade','star'], wild:'crown', pays:{2:1, 3:6.5} },
  bass: { key:'bass', name:'الصياد', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           /* the art side's own file names, so their set drops in without a code change:
              eleven symbols at 512x512 with alpha, one painted background, one spin plate */
           bg:'bg-fish.webp', spinArt:'ui-spin.webp',
           symFiles:{ money:'sym-money.webp', scatter:'sym-scatter.webp', bass:'sym-wild.webp',
                      chest:'sym-chest.webp', rod:'sym-rod.webp', hook:'sym-hook.webp',
                      fish:'sym-fisher.webp', small:'fish_small.webp', medium:'fish_medium.webp',
                      large:'fish_large.webp', j10:'sym-j10.webp', jj:'sym-jj.webp',
                      jq:'sym-jq.webp', jk:'sym-jk.webp', ja:'sym-ja.webp' },
           syms:['small','medium','large','fish','chest','rod','hook','money','scatter','j10','jj','jq','jk','ja'],
           wild:'bass', scatter:'scatter', pays:{3:1.5, 4:6, 5:25} },
  kora: { key:'kora', name:'بطل الكورة', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           bg:'room-kora.webp', symFiles:{ ball:'sym-kora-ball.webp', cup:'sym-kora-cup.webp',
             whistle:'sym-kora-whistle.webp', boot:'sym-kora-boot.webp', shirt:'sym-kora-shirt.webp',
             money:'sym-kora-money.webp', j10:'sym-kora-j10.webp', jq:'sym-kora-jq.webp',
             jk:'sym-kora-jk.webp', ja:'sym-kora-ja.webp' },
           syms:['ball','cup','whistle','boot','shirt','money','j10','jq','jk','ja'],
           wild:'cup', pays:{3:1.5, 4:6, 5:25} },
  olympus:{ key:'olympus', name:'ملك أوليمبوس', reels:3, win:{x0:.235,x1:.730,y0:.250,y1:.515},
           syms:['bolt','temple','helmet','shield','amphora','coin','owl','scatter'], wild:'bolt', pays:{2:1, 3:9} }
};

var AR = {
  cherry:'كرزة', lemon:'ليمون', bell:'جرس', bar:'قضيب ذهب', seven:'سبعة', grapes:'عنب',
  watermelon:'بطيخ', scatter:'نجمة',
  amethyst:'أميثيست', diamond:'ألماس', emerald:'زمرد', heart:'قلب', ruby:'ياقوت',
  sapphire:'سفير', star:'نجمة', topaz:'توباز',
  bankroll:'رزمة', chips:'شيبس', crown:'تاج', goldbar:'سبيكة', spade:'ورقة',
  bolt:'صاعقة', temple:'معبد', helmet:'خوذة', shield:'درع', amphora:'جرة', coin:'عملة', owl:'بومة'
};

var CSS = `
.sl-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;color:#F3E7CE;font-family:inherit;
  background:radial-gradient(120% 100% at 50% 30%,#2a1c10 0%,#0b0805 70%);}
.sl-root::before{content:"";position:absolute;inset:0;background:url("__ROOM__") center/cover no-repeat;filter:blur(6px) brightness(.55);}
.sl-root::after{content:"";position:absolute;inset:0;background:radial-gradient(80% 80% at 50% 45%,rgba(0,0,0,0) 35%,rgba(0,0,0,.75) 100%);pointer-events:none;}
.sl-top{position:relative;z-index:3;display:flex;align-items:center;gap:10px;padding:8px 16px 0;flex:0 0 auto;}
.sl-name{font-size:14px;font-weight:900;text-shadow:0 2px 6px rgba(0,0,0,.9);}
.sl-bal{margin-inline-start:auto;display:flex;align-items:center;gap:6px;font-size:12px;font-weight:800;
  background:rgba(12,9,5,.72);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:4px 10px;}
.sl-bal b{color:#F3C56A;font-size:13px;}
.sl-bal-coin{width:16px;height:16px;display:block;}
.sl-stake{display:flex;gap:3px;align-items:center;}
.sl-chipstake{width:44px;height:44px;border:0;padding:2px;box-sizing:content-box;background:transparent;
  background-origin:content-box;background-clip:content-box;background-size:100% 100%;background-repeat:no-repeat;
  font-size:0;line-height:0;cursor:pointer;}
.sl-chipstake.on{background-image:inherit;}
.sl-badge{font-size:10.5px;font-weight:900;color:#0d0a06;background:#F3C56A;border-radius:999px;padding:4px 9px;}
.sl-badge-live{background:linear-gradient(180deg,#F3C56A,#C9902F);box-shadow:0 0 0 1px rgba(243,197,106,.5);}
.sl-back{background:rgba(20,14,8,.72);border:1px solid rgba(243,197,106,.4);color:#F3E7CE;border-radius:10px;
  padding:6px 12px;font:inherit;font-size:12px;font-weight:800;}
.sl-stage{position:relative;z-index:2;flex:1 1 auto;min-height:0;}
.sl-unit{position:absolute;left:50%;transform:translateX(-50%);}
.sl-unit img.sl-cabimg{width:100%;height:100%;display:block;filter:drop-shadow(0 24px 40px rgba(0,0,0,.8));}
.sl-window{position:absolute;overflow:hidden;display:flex;direction:ltr;background:#0a0603;
  box-shadow:inset 0 6px 14px rgba(0,0,0,.9),inset 0 -6px 14px rgba(0,0,0,.9),0 0 0 2px rgba(0,0,0,.55);}
.sl-reel{position:relative;flex:1 1 0;height:100%;overflow:hidden;
  background:url("__REEL__") center top/100% auto repeat-y;}
.sl-reel + .sl-reel{box-shadow:inset 1px 0 0 rgba(0,0,0,.65);}
.sl-col{display:flex;flex-direction:column;height:auto;will-change:transform;}
.sl-sym{width:100%;height:var(--cellh,60px);display:block;object-fit:contain;padding:1.5%;box-sizing:border-box;flex:0 0 auto;transition:filter .18s ease,transform .18s ease;}
.sl-cell{display:block;width:100%;height:var(--cellh,60px);position:relative;flex:0 0 auto;}
/* the same idea as the selected chip: one brass ring around the thing that is live,
   plus the brighter art, so a paying cell reads as won at the size it is played */
.sl-cell-win::before{content:"";position:absolute;inset:13% 11%;border-radius:50%;
  box-shadow:0 0 0 1px rgba(18,10,3,.9), 0 0 0 3px rgba(243,197,106,.95), 0 0 18px 6px rgba(255,206,120,.45);}
.sl-sym.sl-win{filter:drop-shadow(0 0 7px rgba(255,206,120,.95)) brightness(1.14);transform:scale(1.04);}
/* a pale ring on a gold bar disappears, so the rest of the window steps back instead
   and the paid row is the only thing at full brightness */
.sl-sym.sl-dim{filter:brightness(.45) saturate(.8);opacity:.72;}
/* the paying symbols break and the pieces fall out of the window: the cell is what
   the player just won, so it cracks in place and drops rather than blinking out */
.sl-cell.sl-break img.sl-sym{opacity:0;transition:opacity .1s linear;}
.sl-shard{position:absolute;pointer-events:none;background-repeat:no-repeat;z-index:3;
  will-change:transform,opacity;filter:drop-shadow(0 0 6px rgba(255,206,120,.7));
  animation:slShard .95s cubic-bezier(.3,.05,.6,1) both;}
@keyframes slShard{
  0%{transform:translate3d(0,0,0) rotate(0deg);opacity:1;}
  16%{transform:translate3d(calc(var(--dx) * .3),-12%,0) rotate(calc(var(--dr) * .18));opacity:1;}
  100%{transform:translate3d(var(--dx),170%,0) rotate(var(--dr));opacity:0;}
}
@media(prefers-reduced-motion:reduce){.sl-shard{animation:none;opacity:0;}}
.sl-line{position:absolute;left:0;right:0;top:50%;height:2px;transform:translateY(-1px);pointer-events:none;
  background:linear-gradient(90deg,rgba(255,220,140,0),rgba(255,225,150,.55) 12%,rgba(255,225,150,.55) 88%,rgba(255,220,140,0));
  box-shadow:0 0 10px rgba(255,205,120,.55);}
.sl-foot{position:absolute;z-index:4;left:0;right:0;width:100%;display:flex;align-items:center;justify-content:center;gap:10px;
  background:linear-gradient(180deg,rgba(10,7,4,.42),rgba(6,4,2,.90));border-top:1px solid rgba(243,197,106,.22);
  box-shadow:0 -10px 24px rgba(0,0,0,.55);}
.sl-side{position:absolute;left:0;top:0;width:206px;z-index:4;display:flex;flex-direction:column;gap:8px;
  padding:10px 12px;box-sizing:border-box;color:#F3E7CE;background:linear-gradient(90deg,rgba(8,5,3,.92),rgba(8,5,3,.55));
  border-right:1px solid rgba(243,197,106,.20);overflow:hidden;}
/* on a phone the paytable is a drawer over the room, not a column beside the
   machine: the cabinet gets the whole width and the table is one tap away */
.sl-side.hidden{display:none;}
.sl-side.drawer{width:min(320px,84%);bottom:0;z-index:9;overflow:auto;padding:14px;
  background:linear-gradient(180deg,rgba(14,9,4,.985),rgba(8,5,3,.985));
  border-right:1px solid rgba(243,197,106,.34);box-shadow:12px 0 34px rgba(0,0,0,.72);}
.sl-side.drawer .sl-pt{font-size:12.5px;}
.sl-side.drawer .sl-pt td{padding:5px 0;}
.sl-side.drawer .sl-wild,.sl-side.drawer .sl-last{font-size:12px;}
.sl-sideclose{margin-top:10px;font:inherit;font-size:12px;font-weight:900;color:#F3E7CE;border:1px solid rgba(243,197,106,.4);
  background:rgba(20,14,8,.9);border-radius:10px;padding:7px 12px;}
.sl-tblbtn{font:inherit;font-size:11.5px;font-weight:900;color:#F3C56A;background:rgba(20,14,8,.72);
  border:1px solid rgba(243,197,106,.4);border-radius:10px;padding:6px 10px;}
.sl-tblbtn.on{background:linear-gradient(180deg,#FFE1A6,#E8A63C);color:#2a1b04;border-color:transparent;}
.sl-side h3{margin:0;font-size:12.5px;font-weight:900;color:#F3C56A;}
.sl-side .sl-pt{width:100%;border-collapse:collapse;font-size:11px;}
.sl-side .sl-pt td{padding:2px 0;border-bottom:1px solid rgba(243,197,106,.10);}
.sl-side .sl-pt td:last-child{text-align:left;color:#F3C56A;font-weight:900;}
.sl-side .sl-pt th{font-size:10px;font-weight:800;color:rgba(243,231,206,.62);text-align:right;padding-bottom:3px;}
.sl-side .sl-wild{font-size:10.5px;color:rgba(243,231,206,.75);line-height:1.5;}
.sl-side .sl-last{margin-top:auto;font-size:10.5px;color:rgba(243,231,206,.8);line-height:1.6;}
.sl-side .sl-last b{color:#F3C56A;}
.sl-msg:empty{display:none;}
.sl-msg{position:absolute;z-index:5;left:50%;bottom:5px;transform:translateX(-50%);text-align:center;white-space:nowrap;
  background:none;border:0;border-radius:0;padding:0;color:#F3C56A;font-size:12px;font-weight:800;
  text-shadow:0 2px 6px rgba(0,0,0,.95);white-space:nowrap;}
.sl-spin{font:inherit;font-size:15px;font-weight:900;color:#20140A;border:0;background:transparent;padding:0;
  width:72px;height:72px;display:grid;place-items:center;cursor:pointer;
  background-image:url("assets/spin-btn-rest.png");background-size:100% 100%;background-repeat:no-repeat;
  filter:drop-shadow(0 8px 14px rgba(0,0,0,.55));}
/* the two files share one footprint, so the press swaps the image and nothing else:
   no transform, no layout shift */
.sl-spin:active{background-image:url("assets/spin-btn-press.png");}
.sl-spin[disabled]{opacity:.55;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5));}
.sl-full{background:#06202c;}
.sl-full::before{filter:none;background-size:cover;}
/* the world stays readable: only the edges of the screen lose light */
.sl-full::after{background:linear-gradient(180deg,rgba(0,10,18,.20),rgba(0,10,18,0) 22%,rgba(0,10,18,0) 62%,rgba(0,10,18,.34));}
/* a gold edge down each side of the play area and one rule under the reels, the
   same brass as the lobby cards */
.sl-full .sl-window{background:transparent;
  box-shadow:inset 3px 0 0 rgba(246,214,138,.85),inset -3px 0 0 rgba(246,214,138,.85),
             0 3px 0 0 rgba(246,214,138,.9),0 0 26px 6px rgba(255,190,90,.22);}
/* nothing behind the symbols but the water: no panel, no per-cell plate, only a
   hairline between the five columns so the reels still read as five reels */
.sl-full .sl-reel{background:none;}
.sl-full .sl-reel + .sl-reel{box-shadow:inset 1px 0 0 rgba(255,255,255,.13);}
.sl-full .sl-cell{background:none;box-shadow:none;}
.sl-full .sl-sym{padding:1%;filter:drop-shadow(0 8px 12px rgba(0,0,0,.6));}
.sl-full .sl-top{gap:8px;}
.sl-full .sl-bal{order:1;margin-inline-start:0;margin-inline-end:auto;
  background:linear-gradient(180deg,#f6d68a,#e2b459);border-color:rgba(255,246,214,.75);color:#2a1b04;
  padding:5px 12px;box-shadow:0 6px 14px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.6);}
.sl-full .sl-bal b{color:#2a1b04;font-size:14px;}
.sl-full .sl-bal span,.sl-full .sl-bal b{color:#2a1b04;}
.sl-full .sl-badge{order:2;}
.sl-full .sl-tblbtn{order:3;}
.sl-full .sl-name{order:4;margin-inline-start:auto;font-size:13px;}
.sl-full .sl-back{order:5;}
.sl-full .sl-msg{bottom:102px;font-size:13px;}
/* a painted background fights any text sitting straight on it, so both bars carry
   a soft vertical scrim rather than a solid block */
.sl-full .sl-top{background:linear-gradient(180deg,rgba(3,14,20,.86) 0%,rgba(3,14,20,.45) 58%,rgba(3,14,20,0) 100%);
  padding-bottom:10px;}
.sl-full .sl-foot{gap:14px;justify-content:space-between;padding:6px 10px 10px 16px;box-sizing:border-box;align-items:center;
  background:linear-gradient(180deg,rgba(3,14,20,0) 0%,rgba(3,14,20,.78) 42%,rgba(2,10,16,.96) 100%);
  border-top:0;}
.sl-bet{display:flex;flex-direction:column;align-items:center;gap:2px;}
.sl-betrow{display:flex;align-items:center;gap:8px;direction:ltr;}
.sl-betbtn{width:38px;height:38px;border-radius:10px;border:1px solid rgba(243,197,106,.55);
  background:rgba(10,7,4,.7);color:#F3C56A;font:inherit;font-size:20px;font-weight:900;line-height:1;cursor:pointer;}
.sl-betval{min-width:60px;text-align:center;font-size:16px;font-weight:900;color:#FFE1A6;}
.sl-betcap{font-size:10px;color:rgba(243,231,206,.7);}
.sl-spin2{flex:1 1 auto;max-width:58%;height:58px;border-radius:14px;border:0;font:inherit;font-size:19px;font-weight:900;
  color:#20140A;background:linear-gradient(180deg,#FFE1A6,#E8A63C);cursor:pointer;
  /* its own dark plate, so the button does not sit on lit sand */
  box-shadow:0 0 0 6px rgba(4,14,20,.82),0 12px 26px rgba(0,0,0,.6),inset 0 0 0 2px rgba(255,246,214,.7);}
.sl-spin2[disabled]{opacity:.55;}
.sl-celeb{position:absolute;inset:0;z-index:40;display:grid;place-items:center;pointer-events:none;
  background:radial-gradient(60% 50% at 50% 50%,rgba(255,190,80,.30),rgba(0,0,0,.72) 78%);
  animation:slCelebIn .28s ease-out both;}
.sl-celeb-card{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;
  padding:22px 34px;border-radius:22px;text-align:center;
  background:linear-gradient(180deg,rgba(46,24,6,.96),rgba(18,10,3,.96));
  box-shadow:0 0 0 2px rgba(255,236,180,.85),0 0 0 6px rgba(120,70,14,.9),0 0 60px 18px rgba(255,180,70,.45);}

/* the win card: a lit gold plate, the net profit in the middle, coins in the air */
.sl-celeb-glow{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(circle at 50% 45%,rgba(255,206,120,.28) 0%,rgba(255,206,120,.08) 38%,rgba(0,0,0,0) 68%);
  animation:slCelebGlow 1.1s ease-in-out infinite alternate}
@keyframes slCelebGlow{from{opacity:.55}to{opacity:1}}
.sl-celeb-coinsfx{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.sl-celeb-coin{position:absolute;bottom:18%;width:var(--sz,14px);height:var(--sz,14px);border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#FFF2C8,#F3C56A 45%,#B9822A 100%);
  box-shadow:0 0 10px rgba(243,197,106,.75);
  animation:slCoinUp 1.25s cubic-bezier(.2,.7,.4,1) forwards}
@keyframes slCoinUp{0%{transform:translate(0,0) scale(.6);opacity:0}
  15%{opacity:1}
  100%{transform:translate(var(--dx,0),-58vh) scale(1);opacity:0}}
.sl-celeb-box{display:flex;flex-direction:column;align-items:center;gap:2px;margin-top:6px;
  padding:10px 22px;border-radius:18px;
  background:linear-gradient(180deg,rgba(243,197,106,.20),rgba(243,197,106,.06));
  border:1px solid rgba(243,197,106,.55);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 24px rgba(0,0,0,.45),0 0 24px rgba(243,197,106,.35)}
.sl-celeb-lbl{font-size:clamp(10px,2.6vw,13px);font-weight:800;color:#E7D9B4;letter-spacing:.3px}
.sl-celeb-net{font-size:clamp(30px,9vw,54px);font-weight:900;line-height:1.1;
  background:linear-gradient(180deg,#FFF6DE,#F3C56A 55%,#D9A03C);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 0 12px rgba(243,197,106,.75));animation:slCelebPop .45s ease-out}
@keyframes slCelebPop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
.sl-celeb-bal{margin-top:6px;font-size:clamp(11px,2.9vw,14px);font-weight:800;color:#B9C7D6}
.sl-celeb-en{font-size:clamp(24px,7vw,44px);font-weight:900;letter-spacing:1px;
  background:linear-gradient(180deg,#FFF4CF,#FFC24A 55%,#E08A16);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 3px 0 rgba(80,40,0,.55));}
.sl-celeb-ar{font-size:clamp(14px,3.6vw,20px);font-weight:900;color:#FFE9B8;}
.sl-celeb-mult{font-size:clamp(20px,5.4vw,32px);font-weight:900;color:#8CF08A;text-shadow:0 2px 8px rgba(0,0,0,.8);}
.sl-celeb-coins{font-size:clamp(13px,3.2vw,17px);font-weight:800;color:#F3E7CE;}
@keyframes slCelebIn{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:scale(1)}}
.sl-room{position:absolute;inset:0;display:flex;flex-direction:column;background:#120c07 url("assets/hall.webp") center/cover no-repeat;}
.sl-room::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.72));pointer-events:none;}
.sl-roomtop{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 16px 4px;}
.sl-roomtitle{font-size:15px;font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,.9);}
.sl-cabs{position:relative;z-index:2;flex:1 1 auto;display:flex;gap:10px;padding:6px 14px 14px;min-height:0;align-items:stretch;}
.sl-cabcard{flex:1 1 0;position:relative;border-radius:16px;overflow:hidden;border:1px solid rgba(243,197,106,.45);
  background:rgba(10,7,4,.6);display:flex;flex-direction:column;box-shadow:0 14px 30px rgba(0,0,0,.7);padding:0;font:inherit;color:#F3E7CE;}
.sl-cabcard img{width:100%;height:100%;object-fit:contain;display:block;}
.sl-cabart{flex:1 1 auto;min-height:0;position:relative;background:radial-gradient(60% 60% at 50% 40%,rgba(243,197,106,.16),rgba(0,0,0,0) 70%);}
.sl-cabname{flex:0 0 auto;padding:7px 8px;font-size:12.5px;font-weight:900;text-align:center;
  background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.75));}
.sl-cabgo{position:absolute;bottom:10px;left:50%;transform:translateX(-50%);font-size:11px;font-weight:900;color:#2a1b04;
  background:linear-gradient(180deg,#FFD982,#E0A93E);border-radius:8px;padding:4px 12px;box-shadow:0 3px 0 #7A5312;}
`;

function injectCSS(roomFile, reelFile){
  var st = document.getElementById('sl-css');
  if (!st){ st = document.createElement('style'); st.id = 'sl-css'; document.head.appendChild(st); }
  st.textContent = CSS.replace('__ROOM__', roomFile).replace('__REEL__', reelFile);
}

function symUrl(m, name, lit){
  /* a machine can point at the art side's own file names; when it does, the win
     state is carried by the glow on the cell rather than a second file, so a
     painted set with no -win variants drops straight in */
  if (m.symFiles && m.symFiles[name]) return 'assets/machines/' + m.key + '/' + m.symFiles[name];
  return 'assets/machines/' + m.key + '/sym-' + m.key + '-' + name + (lit ? '-win' : '') + '.webp';
}

var S = { el:null, host:null, ctx:null, busy:false, stake:50 };

function pick(key){ S.pending = key; }

function sfx(n){ try { if (window.CafeAudio) window.CafeAudio.sfx(n); } catch(e){} }

function mount(host, ctx){
  S.host = host; S.ctx = ctx;
  showRoom();
  return { destroy: function(){ S.el = null; } };
}

function showRoom(){
  var host = S.host, ctx = S.ctx;
  if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
  injectCSS('assets/hall.webp', 'assets/machines/fruit/reel-fruit.webp');
  var root = document.createElement('div'); root.className = 'sl-room';
  var top = document.createElement('div'); top.className = 'sl-roomtop';
  var back = document.createElement('button'); back.className = 'sl-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ if (ctx && ctx.onExit) ctx.onExit(); });
  var t = document.createElement('div'); t.className = 'sl-roomtitle'; t.textContent = 'قاعة الألعاب';
  var badge = document.createElement('div'); badge.className = 'sl-badge'; badge.textContent = 'تدريب';
  top.appendChild(back); top.appendChild(t); top.appendChild(badge);
  var cabs = document.createElement('div'); cabs.className = 'sl-cabs';
  var HALL = [
    { key:'bass', art:'assets/cab-bass.webp', name:'الصياد', go:function(){ showMachine('bass'); } },
    { key:'fruit', art:'assets/cab-fruit.webp', name:'فواكه كلاسيك', go:function(){ showMachine('fruit'); } },
    { key:'five',  art:'assets/cab-five.webp',  name:'خمس بكرات',   go:function(){ showMachine('five'); } },
    { key:'vip',   art:'assets/cab-vip.webp',   name:'VIP ذهبي',     go:function(){ showMachine('vip'); } },
    { key:'olympus', art:'assets/cab-olympus.webp', name:'ملك أوليمبوس', go:function(){ showMachine('olympus'); } },
    { key:'wheel', art:'assets/cab-wheel.webp', name:'عجلة الحظ',    go:function(){ openById('roulette'); } },
    { key:'cups',  art:'assets/cups-table.webp', name:'الكوبايات',   go:function(){ openById('cups'); } },
    { key:'apples', art:'assets/apples-table.webp', name:'التفاح',    go:function(){ openById('apples'); } }
  ];
  function openById(id){
    if (window.CafeGames && window.CafeGames.openGameById) window.CafeGames.openGameById(id);
  }
  HALL.forEach(function(item){
    var card = document.createElement('button'); card.className = 'sl-cabcard';
    var art = document.createElement('div'); art.className = 'sl-cabart';
    var im = document.createElement('img'); im.src = item.art; im.alt = '';
    art.appendChild(im);
    var go = document.createElement('span'); go.className = 'sl-cabgo'; go.textContent = 'العب';
    art.appendChild(go);
    var nm = document.createElement('div'); nm.className = 'sl-cabname'; nm.textContent = item.name;
    card.appendChild(art); card.appendChild(nm);
    card.addEventListener('click', item.go);
    cabs.appendChild(card);
  });
  root.appendChild(top); root.appendChild(cabs);
  host.appendChild(root); S.el = root;
}

function showMachine(key){
  var host = S.host;
  if (S.el && S.el.parentNode) S.el.parentNode.removeChild(S.el);
  var m = MACHINES[key] || MACHINES.fruit;
  S.m = m; S.busy = false;
  injectCSS('assets/machines/' + m.key + '/' + (m.bg || ('room-' + m.key + '.webp')),
            'assets/machines/' + m.key + '/reel-' + m.key + '.webp');

  var root = document.createElement('div'); root.className = 'sl-root' + (m.full ? ' sl-full' : '');
  var top = document.createElement('div'); top.className = 'sl-top';
  var back = document.createElement('button'); back.className = 'sl-back'; back.textContent = 'رجوع';
  back.addEventListener('click', function(){ showRoom(); });
  var nm = document.createElement('div'); nm.className = 'sl-name'; nm.textContent = m.name;
  var bal = document.createElement('div'); bal.className = 'sl-bal';
  var balNum = document.createElement('b');
  var balCoin = document.createElement('img'); balCoin.className = 'sl-bal-coin'; balCoin.alt = '';
  balCoin.src = 'assets/art/coins/coin_front_512.png';
  var balTxt = document.createTextNode('الرصيد');
  bal.appendChild(balCoin); bal.appendChild(balTxt); bal.appendChild(balNum);
  /* the badge says which machine this is: coins when the reels are decided on the
     server, training when they are not */
  var live = false;
  try { live = !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn() && navigator.onLine !== false); } catch(e){}
  var badge = document.createElement('div'); badge.className = 'sl-badge' + (live ? ' sl-badge-live' : '');
  badge.textContent = live ? 'كوينز' : 'تدريب';
  var tblBtn = document.createElement('button'); tblBtn.className='sl-tblbtn'; tblBtn.textContent='الجدول';
  tblBtn.addEventListener('click', function(){ toggleSide(); });
  top.appendChild(back); top.appendChild(nm); top.appendChild(tblBtn); top.appendChild(bal); top.appendChild(badge);

  var stage = document.createElement('div'); stage.className = 'sl-stage';
  var unit = document.createElement('div'); unit.className = 'sl-unit';
  var cab = document.createElement('img'); cab.className = 'sl-cabimg'; cab.src = 'assets/cab-' + m.key + '.webp'; cab.alt = '';
  if (m.full) cab.style.display = 'none';
  unit.appendChild(cab);
  var winEl = document.createElement('div'); winEl.className = 'sl-window';
  var cols = [];
  for (var i=0;i<m.reels;i++){
    var r = document.createElement('div'); r.className = 'sl-reel';
    var col = document.createElement('div'); col.className = 'sl-col';
    r.appendChild(col); winEl.appendChild(r); cols.push(col);
  }
  var line = document.createElement('div'); line.className = 'sl-line';
  winEl.appendChild(line);
  unit.appendChild(winEl);
  stage.appendChild(unit);

  var foot = document.createElement('div'); foot.className = 'sl-foot';
  var stake = document.createElement('div'); stake.className = 'sl-stake';
  /* the three stakes are engraved into the art, so this row is fixed at 50/75/100:
     a fourth stake would be a new piece of art, not a new label */
  [50,75,100].forEach(function(v){
    var b = document.createElement('button');
    b.className = 'sl-chipstake' + (v === S.stake ? ' on' : '');
    b.setAttribute('aria-label', String(v));
    b.style.backgroundImage = 'url("assets/chips/chip-' + v + (v === S.stake ? '-on' : '') + '.png")';
    b.addEventListener('click', function(){
      S.stake = v;
      [].slice.call(stake.children).forEach(function(c){
        c.className = 'sl-chipstake';
        var val = Number(c.getAttribute('aria-label'));
        c.style.backgroundImage = 'url("assets/chips/chip-' + val + '.png")';
      });
      b.className = 'sl-chipstake on';
      b.style.backgroundImage = 'url("assets/chips/chip-' + v + '-on.png")';
    });
    stake.appendChild(b);
  });
  var spin = document.createElement('button'); spin.className = 'sl-spin'; spin.textContent = 'لف';
  spin.addEventListener('click', function(){ doSpin(); });
  if (m.full){
    /* a full-screen game has no cabinet front, so the bet lives on the bar:
       one number between two brass keys, and the wide button on the right */
    spin.className = 'sl-spin2'; spin.textContent = 'تدوير';
    if (m.spinArt){
      /* the art side's button face, with the word kept on the disc so the control
         still says what it does */
      spin.style.backgroundImage = 'url("assets/machines/' + m.key + '/' + m.spinArt + '")';
      spin.style.backgroundSize = '100% 100%';
      spin.style.backgroundRepeat = 'no-repeat';
      spin.style.background = 'transparent url("assets/machines/' + m.key + '/' + m.spinArt + '") center/100% 100% no-repeat';
      /* the primary action is the biggest thing on the bar: about a third of the
         screen wide, with real margin off the corner. the arrow needs no label */
      var spinSide = Math.round(Math.min(140, Math.max(112, stage.getBoundingClientRect().width * 0.32)));
      spin.textContent = '';
      spin.setAttribute('aria-label', 'تدوير');
      spin.style.width = spinSide + 'px'; spin.style.height = spinSide + 'px'; spin.style.maxWidth = spinSide + 'px';
      spin.style.flex = '0 0 auto'; spin.style.borderRadius = '50%';
      spin.style.marginInlineEnd = '20px';
      spin.style.boxShadow = '0 0 0 5px rgba(4,14,20,.82),0 14px 26px rgba(0,0,0,.62)';
    }
    var ST = [50,75,100];
    var betWrap = document.createElement('div'); betWrap.className = 'sl-bet';
    var betRow = document.createElement('div'); betRow.className = 'sl-betrow';
    var minus = document.createElement('button'); minus.className = 'sl-betbtn'; minus.textContent = '−';
    var bval = document.createElement('div'); bval.className = 'sl-betval'; bval.textContent = String(S.stake);
    var plus = document.createElement('button'); plus.className = 'sl-betbtn'; plus.textContent = '+';
    var bcap = document.createElement('div'); bcap.className = 'sl-betcap'; bcap.textContent = 'قيمة اللعب';
    minus.addEventListener('click', function(){ var i = ST.indexOf(S.stake); if (i > 0) S.stake = ST[i-1]; bval.textContent = String(S.stake); });
    plus.addEventListener('click', function(){ var i = ST.indexOf(S.stake); if (i < 0) i = 0; if (i < ST.length-1) S.stake = ST[i+1]; bval.textContent = String(S.stake); });
    betRow.appendChild(minus); betRow.appendChild(bval); betRow.appendChild(plus);
    betWrap.appendChild(betRow); betWrap.appendChild(bcap);
    foot.appendChild(betWrap); foot.appendChild(spin);
  } else {
    foot.appendChild(stake); foot.appendChild(spin);
  }
  stage.appendChild(foot);
  /* the cabinet is centred with left:50% + translateX(-50%), so the foot's own
     left:50% already puts the row on the cabinet's centre line: offsetLeft reports
     the untransformed edge, so adding the width back would double-count it */
  var msg = document.createElement('div'); msg.className = 'sl-msg';
  /* the brass cap is the button; this strip only carries results, plus a one-time
     hint the first time a machine is opened on this phone */
  try {
    if (!localStorage.getItem('cafe-slot-hint')){
      msg.textContent = 'دوس على لف';
      setTimeout(function(){ if (msg.textContent === 'دوس على لف') msg.textContent = ''; }, 3500);
      localStorage.setItem('cafe-slot-hint','1');
    }
  } catch(e){}
  stage.appendChild(msg);

  var col = document.createElement('div'); col.className = 'sl-side';
  stage.appendChild(col);
  S.col = col; S.last = S.last || []; S.renderCol = renderCol;
  S.tblBtn = tblBtn; S.sideOpen = false;
  renderCol();

  /* the drawer is only for a phone in portrait: on a wide screen there is room for
     the column and it stays where it is */
  function toggleSide(){
    S.sideOpen = !S.sideOpen;
    paintSide();
  }
  function paintSide(){
    var wide = stage.getBoundingClientRect().width > stage.getBoundingClientRect().height;
    if (wide){
      col.className = 'sl-side';
      col.style.display = '';
      tblBtn.style.display = 'none';
      S.sideOpen = true;
      return;
    }
    tblBtn.style.display = '';
    col.className = 'sl-side drawer' + (S.sideOpen ? '' : ' hidden');
    tblBtn.className = 'sl-tblbtn' + (S.sideOpen ? ' on' : '');
  }
  S.paintSide = paintSide;
  paintSide();

  function odds(){
    /* every combination the machine can draw, run through the same win check the
       spin uses, so the odds on screen cannot drift from the odds on the reels */
    var k = m.syms.length, tot = Math.pow(k, m.reels), c = {}, t, i;
    for (t=0;t<tot;t++){
      var x = t, mid = [];
      for (i=0;i<m.reels;i++){ mid.push(x % k); x = Math.floor(x / k); }
      var n = 0;
      var base = mid[0] === m.syms.indexOf(m.wild) ? null : mid[0];
      if (base === null){
        for (i=0;i<m.reels;i++){ if (mid[i] !== m.syms.indexOf(m.wild)) { base = mid[i]; break; } }
        n = base === null ? m.reels : 0;
      }
      if (!n && base !== null){
        for (i=0;i<m.reels;i++){ if (mid[i] === base || mid[i] === m.syms.indexOf(m.wild)) n++; else break; }
      }
      c[n] = (c[n] || 0) + 1;
    }
    var out = {};
    for (var key in c) out[key] = c[key] / tot;
    return out;
  }
  function pct(p){ return (p * 100).toFixed(2) + '%'; }

  function renderCol(){
    /* render into the element the screen owns right now, not the one this closure
       captured, so a remount cannot leave a stale panel behind */
    var col = S.col;
    if (!col) return;
    /* the payout table comes from the server when it is reachable, so the plaque
       cannot describe a machine that no longer exists; the local copy is only the
       fallback for the first paint and for offline */
    var srv = S.cfg && S.cfg[m.key];
    var o = odds(), pays = (srv && srv.pays) ? srv.pays : (m.pays || {}), html = '';
    html += '<h3>' + m.name + '</h3>';
    html += '<table class="sl-pt"><tr><th>الناتج</th><th>يدفع</th><th>الاحتمال</th></tr>';
    [2,3,4,5].forEach(function(n){
      if (!pays[n]) return;
      html += '<tr><td>' + n + ' متشابهين</td><td>× ' + pays[n] + '</td><td>' + pct(o[n] || 0) + '</td></tr>';
    });
    html += '</table>';
    html += '<div class="sl-wild">الرمز الجامع: ' + arName(m.wild) + ' · ' + m.syms.length + ' رموز · ' + m.reels + ' بكرات</div>';
    html += '<div class="sl-last"><b>آخر النتائج</b><br>' + (S.last.length ? S.last.slice(0,4).join('<br>') : 'لسه مفيش') + '</div>';
    col.innerHTML = html;
  }

  root.appendChild(top); root.appendChild(stage);
  host.appendChild(root);
  S.el = root; S.unit = unit; S.balEl = balNum; S.badge = badge; S.winEl = winEl; S.cols = cols; S.msg = msg; S.spinBtn = spin; S.stakeEl = stake; S.footEl = foot;

  layout();
  paintStart();
  (function loadSlotConfig(){
    try {
      if (!window.CafeBackend || !CafeBackend.rpc) return;
      CafeBackend.rpc('slot_config', {}).then(function(cfg){
        if (!cfg || !cfg.fruit) return;
        S.cfg = cfg;
        try { renderCol(); } catch(e){ try { console.warn('renderCol', e && e.message); } catch(_){} }
      }).catch(function(){});
    } catch(e){}
  })();
  paintBalance(balNum);

  function layout(){
    var sr = stage.getBoundingClientRect();
    var stageH = sr.height || 300, stageW = sr.width || 844;
    if (m.full){
      /* the screen is the game: the world fills the phone, the reels sit in it,
         and the bar takes the bottom strip */
      var fBar = 136;
      var fH = stageH - fBar, fW = stageW;
      var fx0 = 0.035, fx1 = 0.965;
      /* a symbol is square: five columns across the width set the cell size, and the
         window is exactly three cells tall, so nothing is letterboxed in its cell */
      var cellW = ((fx1 - fx0) * fW) / 5;
      var winH = cellW * 3;
      var topY = Math.max(6, Math.min(fH * 0.30, fH - winH - 10));
      unit.style.width = fW + 'px'; unit.style.height = fH + 'px';
      unit.style.top = '0px'; unit.style.left = '0px'; unit.style.transform = 'none';
      winEl.style.left = (fx0 * fW) + 'px';
      winEl.style.top = topY + 'px';
      winEl.style.width = ((fx1 - fx0) * fW) + 'px';
      winEl.style.height = winH + 'px';
      winEl.style.setProperty('--cellh', cellW + 'px');
      if (S.footEl){
        S.footEl.style.top = (stageH - fBar) + 'px';
        S.footEl.style.height = fBar + 'px';
        S.footEl.style.transform = 'none';
      }
      if (S.col){ S.col.style.top = '0px'; S.col.style.height = fH + 'px'; }
      return;
    }
    var w = m.win, ix = 0.010, iy = 0.008;
    w = { x0: w.x0 + ix, x1: w.x1 - ix, y0: w.y0 + iy, y1: w.y1 - iy };
    /* the whole cabinet fits inside the stage, nothing cropped: the controls are
       no longer painted on the machine's front, they get their own bar below it,
       so the stage loses the bar's height before the cabinet is sized.
       a phone in portrait has no side column, so the machine takes the full width */
    var barH = 80, gap = 6, bleed = 20;
    var wide = stageW > stageH;
    var colW = wide ? 206 : 0;
    var availW = stageW - colW;
    /* the plinth is the one part of a cabinet that can pass behind the control bar,
       so the machine gains 20 px of height without cropping its arch or its tray */
    var H = stageH - barH - gap + bleed;
    if (H * CAB_AR > availW * 0.98) H = (availW * 0.98) / CAB_AR;
    var W = H * CAB_AR;
    var freeTop = gap, freeH = stageH - barH - gap;
    unit.style.width = W + 'px';
    unit.style.height = H + 'px';
    unit.style.top = Math.max(freeTop, freeTop + (freeH - H) / 2) + 'px';
    unit.style.left = (colW + (availW - W) / 2) + 'px';
    unit.style.transform = 'none';
    winEl.style.left = (w.x0 * W) + 'px';
    winEl.style.top = (w.y0 * H) + 'px';
    winEl.style.width = ((w.x1 - w.x0) * W) + 'px';
    winEl.style.height = ((w.y1 - w.y0) * H) + 'px';
    var ch = ((w.y1 - w.y0) * H) / 3;
    winEl.style.setProperty('--cellh', ch + 'px');
    /* the control bar owns the bottom of the stage, and the hint/result strip sits
       just above it so it never lands on the bar or on the machine */
    if (S.footEl){
      S.footEl.style.top = (stageH - barH) + 'px';
      S.footEl.style.height = barH + 'px';
      /* the bar spans the screen, but the controls belong to the machine, so the row
         is centred on the cabinet's centre line rather than the screen's */
      var dx = Math.round((colW + (availW - W) / 2 + W / 2) - stageW / 2);
      S.footEl.style.transform = 'translateX(' + dx + 'px)';
    }
    if (S.col){ S.col.style.top = gap + 'px'; S.col.style.height = (stageH - barH - gap) + 'px'; }
    /* the hint and the result line sit in the control bar beside the cap, so they
       point at the button instead of covering the machine */
    if (S.msg){
      S.msg.style.top = 'auto';
      /* beside the cap, inside the bar: the cap is the left end of the row in RTL,
         so the strip sits immediately to its left with the same vertical centre */
      var rowLeft = (colW + (availW - W) / 2 + W / 2) - 113;
      S.msg.style.bottom = Math.round(barH / 2 - 15) + 'px';
      S.msg.style.left = 'auto';
      S.msg.style.right = Math.round(stageW - rowLeft + 12) + 'px';
      S.msg.style.transform = 'none';
    }
  }
}

function paintBalance(el){
  /* offline the balance is unknown, not zero: a zero he cannot check reads as coins
     taken away */
  if (navigator.onLine === false){ el.textContent = '—'; return; }
  var v = '—';
  try {
    if (S.ctx && S.ctx.coins && typeof S.ctx.coins.balance === 'function') v = String(S.ctx.coins.balance());
  } catch(e){}
  el.textContent = v;
}

function randSym(m){ return m.syms[Math.floor(Math.random()*m.syms.length)]; }

/* the window is a strip, not one symbol drawn three times: the result the server paid
   on sits on the middle row, and the rows above and below are its neighbours in the
   machine's own symbol table, so the three rows differ and the window means something */
function strip3(m, sym, reel){
  var list = m.syms, n = list.length, k = list.indexOf(sym);
  if (k < 0) k = 0;
  var above = list[(k - 1 + n) % n], below = list[(k + 1) % n];
  /* the first reel scrolls the other way so the two sides of the window are not
     mirror images of each other */
  if (reel === 0){ var t = above; above = below; below = t; }
  return [above, sym, below];
}
function rand3(m){ return [randSym(m), randSym(m), randSym(m)]; }

function cellH(){ return (S.winEl.getBoundingClientRect().height || 180) / 3; }

/* the winning cells crack into four pieces and the pieces fall down and out */
function shatterWins(){
  if (!S.winEl) return;
  var cells = S.winEl.querySelectorAll('.sl-cell-win');
  for (var i=0;i<cells.length;i++){
    (function(cell, idx){
      var img = cell.querySelector('img');
      if (!img || !img.getAttribute('src')) return;
      var src = img.getAttribute('src');
      var w = cell.offsetWidth || 60, h = cell.offsetHeight || 60;
      cell.classList.add('sl-break');
      var quads = [[0,0],[50,0],[0,50],[50,50]];
      for (var q=0;q<quads.length;q++){
        var sh = document.createElement('span');
        sh.className = 'sl-shard';
        sh.style.backgroundImage = 'url("' + src + '")';
        sh.style.backgroundSize = w + 'px ' + h + 'px';
        sh.style.backgroundPosition = (-w*quads[q][0]/100) + 'px ' + (-h*quads[q][1]/100) + 'px';
        sh.style.width = (w/2) + 'px'; sh.style.height = (h/2) + 'px';
        sh.style.left = (w*quads[q][0]/100) + 'px'; sh.style.top = (h*quads[q][1]/100) + 'px';
        sh.style.setProperty('--dx', ((q%2?1:-1) * (5 + Math.random()*16)).toFixed(1) + 'px');
        sh.style.setProperty('--dr', ((q%2?1:-1) * (20 + Math.random()*45)).toFixed(0) + 'deg');
        sh.style.animationDelay = (idx*55 + q*24) + 'ms';
        cell.appendChild(sh);
      }
      setTimeout(function(){
        try {
          cell.classList.remove('sl-break');
          var old = cell.querySelectorAll('.sl-shard');
          for (var k=0;k<old.length;k++) old[k].parentNode.removeChild(old[k]);
        } catch(e){}
      }, 1500 + idx*55);
    })(cells[i], i);
  }
}

function paint(board, litCells){
  var m = S.m;
  for (var i=0;i<m.reels;i++){
    var col = S.cols[i];
    col.innerHTML = '';
    col.style.transition = 'none';
    col.style.transform = 'translateY(0)';
    for (var k=0;k<3;k++){
      var won = !!(litCells && litCells[i] === k);
      var anyWin = !!(litCells && Object.keys(litCells).length);
      var cell = document.createElement('span');
      cell.className = 'sl-cell' + (won ? ' sl-cell-win' : '');
      var img = document.createElement('img');
      img.className = 'sl-sym' + (won ? ' sl-win' : (anyWin ? ' sl-dim' : ''));
      img.style.height = 'var(--cellh,60px)';
      var nm = board[i][k], src = symUrl(m, nm, won);
      /* a money plate prints a value per spin: the four plates are separate files,
         chosen from the spin seed, so no two spins print the same board */
      if (nm === 'money' && !(m.symFiles && m.symFiles.money)){
        var v = 1 + (((i * 3 + k + (S.spinSeed || 0)) % 4));
        if (v > 1) src = src.replace('money', 'money' + v);
      }
      img.src = src;
      cell.appendChild(img);
      col.appendChild(cell);
    }
  }
}

function paintStart(){
  var m = S.m, start = [];
  for (var j=0;j<m.reels;j++) start.push(strip3(m, randSym(m), j));
  paint(start);
}

function uuid4(){
  try { if (window.crypto && crypto.randomUUID) return crypto.randomUUID(); } catch(e){}
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c){
    var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function doSpin(){
  if (S.busy) return;
  var m = S.m;
  S.busy = true; S.spinBtn.disabled = true; S.msg.textContent = '...';
  S.spinSeed = Math.floor(Math.random() * 4);
  sfx('tap');
  var finals = [], i;
  for (i=0;i<m.reels;i++) finals.push(strip3(m, randSym(m), i));
  /* a signed-in player on a live connection spins on the server: the reels come back
     decided and the spin id makes a retry the same spin rather than a second one.
     a guest, an offline phone or a failed call stays in training and pays nothing. */
  var useServer = false;
  try {
    useServer = !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn() && navigator.onLine !== false);
  } catch(e){ useServer = false; }
  if (useServer){
    var spinId = uuid4();
    var attempt = function(tries){
      return CafeBackend.rpc('play_slot', { p_machine: m.key, p_stake: S.stake, p_spin_id: spinId })
        .then(function(res){
          if (!res || !res.board || !res.board.length) throw new Error('bad result');
          var board = res.board.map(function(sym, idx){ return strip3(m, sym, idx); });
          animate(board, res);
        })
        .catch(function(err){
          /* the same spin id goes back exactly once. if the first call reached the
             server its stored result comes back (replay) instead of a second draw;
             if it never landed this is simply the first real spin. either way the
             player is charged once and never shown a board the server did not make */
          if (tries < 1){
            return new Promise(function(r){ setTimeout(r, 800); }).then(function(){ return attempt(tries + 1); });
          }
          if (window.CafeWarn) CafeWarn('slot call failed', err);
          /* the call never landed, so this machine is training again and the badge
             has to say so rather than promise coins it cannot move */
          try { S.badge.textContent = 'تدريب'; S.badge.className = 'sl-badge'; } catch(e){ if (window.CafeWarn) CafeWarn('training badge', e); }
          animate(finals, null);
        });
    };
    attempt(0);
    return;
  }
  animate(finals, null);
}

function animate(finals, server){
  var m = S.m, ch = cellH();
  var longest = 0;
  S.cols.forEach(function(col, i){
    var seq = [];
    for (var k=0;k<9;k++) seq.push(randSym(m));
    seq.push(finals[i][0]); seq.push(finals[i][1]); seq.push(finals[i][2]);
    col.innerHTML = '';
    col.style.transition = 'none';
    col.style.transform = 'translateY(0)';
    seq.forEach(function(sname){
      var img = document.createElement('img');
      img.className = 'sl-sym'; img.style.height = 'var(--cellh,60px)'; img.src = symUrl(m, sname, false);
      col.appendChild(img);
    });
    var dur = 1.1 + i * 0.17;
    if (dur > longest) longest = dur;
    /* each reel lands with its own click, so the stop is heard as well as seen */
    setTimeout(function(){ sfx('flip'); }, dur * 1000);
    requestAnimationFrame(function(){
      col.style.transition = 'transform ' + dur + 's cubic-bezier(.18,.72,.12,1)';
      col.style.transform = 'translateY(-' + ((seq.length - 3) * ch) + 'px)';
    });
  });
  setTimeout(function(){
    var hits = winRows(finals, m);
    var lit = {};
    var n = hits.n, name = hits.name;
    if (server){
      /* what the server decided is what is shown, never a second opinion */
      n = server.n;
      name = server.symbol || hits.name;
      if (S.last){
        var usedWild = false;
        if (server.payout > 0){
          for (var w=0;w<m.reels;w++){ if (finals[w][1] === m.wild && finals[w][1] !== name) { usedWild = true; break; } }
        }
        S.last.unshift(server.payout > 0
          ? ((usedWild ? arName(name) + ' + جامع' : arName(name)) + ' × ' + n + ' · ' + server.payout)
          : 'مفيش');
        S.last = S.last.slice(0, 4);
      }
      if (server.balance != null){ S.balance = server.balance; if (S.balEl) S.balEl.textContent = String(server.balance); }
    } else {
      if (S.last){
        S.last.unshift((hits.n >= 2 ? arName(hits.name) + ' × ' + hits.n : 'مفيش'));
        S.last = S.last.slice(0, 4);
      }
    }
    /* the winning cells are read off the server's board and the server's n, so the
       ring can never disagree with what was paid; on a loss nothing is marked */
    if (n >= 2){
      /* the run the server paid for can start on any reel, so find the first run of
         the paid symbol (or the wild standing in for it) that is long enough, and
         ring exactly those cells. no run found means no ring, never a wrong one */
      var want = (server && server.symbol) ? server.symbol : (hits.name || null);
      var marked = false;
      if (want){
        for (var st=0; st<m.reels && !marked; st++){
          var cnt = 0;
          for (var q=st; q<m.reels; q++){
            var sn = finals[q][1];
            if (sn === want || sn === m.wild) cnt++; else break;
          }
          if (cnt >= n){ for (var z=st; z<st+n; z++) lit[z] = 1; marked = true; }
        }
      }
      if (!marked) for (var j=0;j<m.reels;j++) if (hits.reels[j]) lit[j] = 1;
    }
    var paid = server ? (server.payout || 0)
      : (hits.n >= 3 && m.pays[hits.n] ? Math.round(m.pays[hits.n] * (S.stake || 0)) : 0);
    var stakeNow = (server && server.stake) || S.stake || 0;
    if (paid > 0 && stakeNow > 0 && paid >= stakeNow * 10) celebrate(paid / stakeNow, paid, stakeNow, (S.balEl ? S.balEl.textContent : ''));
    sfx(n >= 2 ? 'win' : 'lose');
    if (n >= 2) setTimeout(function(){ sfx('coin'); }, 160);
    paint(finals, lit);
    if (n >= 2) setTimeout(shatterWins, 520);
    S.msg.textContent = server
      /* a 2-match pays 1x, which is exactly the stake back, so the balance does not
         move. saying "كسبت" there tells the player he won while his coins are the
         same as before he pulled, so break-even gets its own honest line */
      ? (server.payout > 0
          ? (server.payout > (server.stake || 0)
              ? ('كسبت ' + arName(name) + ' · ' + server.payout)
              : ('رجعلك اللي حطيته · ' + server.payout))
          : 'جرّب تاني')
      : (hits.n >= 2 ? ('كسبت ' + arName(hits.name) + ' × ' + hits.n) : 'جرّب تاني');
    S.busy = false; S.spinBtn.disabled = false;
    /* the results list is redrawn on its own tick: the spin's own paint runs first,
       and a redraw inside that frame was being dropped */
    /* animate() sits outside mount's closure, so the panel is reached through the
       state object: a bare renderCol() here was a ReferenceError swallowed by the catch */
    setTimeout(function(){
      try { if (S.renderCol) S.renderCol(); } catch(e){ if (window.CafeWarn) CafeWarn('results list', e); }
    }, 60);
  }, (longest + 0.15) * 1000);
}

/* one celebration layer for every machine: the tier is decided by how many times
   the stake the spin paid, so the same four bands serve all the games */
/* the win has to say one thing plainly: how much he actually made, not how much moved.
   net = what came back minus what he staked. the balance is a smaller line under it. */
function celebrate(mult, coins, stake, balanceText){
  var tier = mult >= 45 ? ['EPIC WIN','فوز أسطوري'] : mult >= 35 ? ['MEGA WIN','فوز ميجا']
           : mult >= 20 ? ['SUPER WIN','فوز سوبر'] : ['BIG WIN','فوز كبير'];
  var host = S.el || document.body;
  var net = Math.max(0, (Number(coins) || 0) - (Number(stake) || 0));
  var wrap = document.createElement('div'); wrap.className = 'sl-celeb';
  var glow = document.createElement('div'); glow.className = 'sl-celeb-glow';
  var card = document.createElement('div'); card.className = 'sl-celeb-card';
  var en = document.createElement('div'); en.className = 'sl-celeb-en'; en.textContent = tier[0];
  var ar = document.createElement('div'); ar.className = 'sl-celeb-ar'; ar.textContent = tier[1];
  var mu = document.createElement('div'); mu.className = 'sl-celeb-mult'; mu.textContent = '× ' + Math.round(mult);
  var box = document.createElement('div'); box.className = 'sl-celeb-box';
  var lbl = document.createElement('span'); lbl.className = 'sl-celeb-lbl'; lbl.textContent = 'صافي اللي كسبته';
  var big = document.createElement('b'); big.className = 'sl-celeb-net'; big.textContent = '0';
  box.appendChild(lbl); box.appendChild(big);
  var bal = document.createElement('div'); bal.className = 'sl-celeb-bal';
  bal.textContent = 'رصيدك الجديد ' + (balanceText || '');
  card.appendChild(en); card.appendChild(ar); card.appendChild(mu); card.appendChild(box); card.appendChild(bal);
  /* coins thrown up behind the number */
  var coinsWrap = document.createElement('div'); coinsWrap.className = 'sl-celeb-coinsfx';
  for (var i=0;i<14;i++){
    var c = document.createElement('i');
    c.className = 'sl-celeb-coin';
    c.style.left = (12 + Math.random()*76) + '%';
    c.style.animationDelay = (Math.random()*0.5).toFixed(2) + 's';
    c.style.setProperty('--dx', ((Math.random()*2-1)*70).toFixed(0) + 'px');
    c.style.setProperty('--sz', (10 + Math.random()*12).toFixed(0) + 'px');
    coinsWrap.appendChild(c);
  }
  wrap.appendChild(glow); wrap.appendChild(coinsWrap); wrap.appendChild(card);
  host.appendChild(wrap);
  /* the number climbs to its value: a win he watches land is a win he remembers */
  var t0 = Date.now(), DUR = 900;
  (function climb(){
    var p = Math.min(1, (Date.now() - t0) / DUR);
    var eased = 1 - Math.pow(1 - p, 3);
    big.textContent = '+' + Math.round(net * eased);
    if (p < 1) setTimeout(climb, 40);
  })();
  setTimeout(function(){ if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 3200);
}

function arName(k){ return AR[k] || 'رمز'; }

function winRows(finals, m){
  var mid = finals.map(function(f){ return f[1]; });
  var base = mid[0] === m.wild ? null : mid[0], n = 0, i;
  if (base === null){
    for (i=0;i<mid.length;i++){ if (mid[i] !== m.wild) { base = mid[i]; break; } }
    if (base === null) return { n: mid.length, reels: mid.map(function(){ return true; }), name: m.wild };
  }
  for (i=0;i<mid.length;i++){ if (mid[i] === base || mid[i] === m.wild) n++; else break; }
  return { n: n, reels: mid.map(function(_, idx){ return idx < n; }), name: base };
}

window.CafeGames.register({
  id: 'slots',
  name: 'ماكينات القاعة',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 7h2M12 7h2M16 7h0M8 11h2M12 11h2M16 11h0M8 15h8"/></svg>',
  tagline: 'فواكه · خمس بكرات · VIP',
  mount: mount
});

window.SlotsGame = { pick: pick, machines: MACHINES, state: S, show: showMachine, celebrate: celebrate };
})(typeof window !== 'undefined' ? window : this);
