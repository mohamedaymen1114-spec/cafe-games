/* slots.js - the cafe machines. the cabinet is the screen: the art is the
   object, the reels live inside the window that is drawn on it.
   practice only: nothing here reads or writes a balance. the coin path is
   play_slot on the server and it stays off until the admin flow exists. */
(function(){
if (!window.CafeGames) return;

/* the paytable the reference uses: the five rank cards are equal and sit at the bottom,
   the pictures climb above them from 2x the card value to 10x at three of a kind, then
   x5 at four and x20 at five. one structure for every themed set. the server holds the
   same numbers and pays from them; this copy is the plaque and the offline training spin. */
var PAYS = {"kora":{"j10":[0.5,2.5,10],"jj":[0.5,2.5,10],"jq":[0.5,2.5,10],"jk":[0.5,2.5,10],"ja":[0.5,2.5,10],"medal":[1,5,20],"whistle":[1.25,6.25,25],"boot":[1.6,8,32],"shirt":[2,10,40],"glove":[2.5,12.5,50],"stadium":[3.25,16.25,65],"scarf":[5,25,100],"ball":[0.5,2.5,10]},"pharaoh":{"j10":[0.5,2.5,10],"jj":[0.5,2.5,10],"jq":[0.5,2.5,10],"jk":[0.5,2.5,10],"ja":[0.5,2.5,10],"ankh":[1,5,20],"cobra":[1.25,6.25,25],"lotus":[1.6,8,32],"crookflail":[2,10,40],"mask":[2.5,12.5,50],"canopic":[3.25,16.25,65],"pyramid":[5,25,100],"scarab":[0.5,2.5,10]},"warrior":{"j10":[0.5,2.5,10],"jj":[0.5,2.5,10],"jq":[0.5,2.5,10],"jk":[0.5,2.5,10],"ja":[0.5,2.5,10],"shield":[1,5,20],"helmet":[1.25,6.25,25],"axe":[1.6,8,32],"gauntlet":[2,10,40],"horn":[2.5,12.5,50],"crossbow":[3.25,16.25,65],"arrows":[5,25,100],"sword":[0.5,2.5,10]},"bass":{"j10":[0.5,2.5,10],"jj":[0.5,2.5,10],"jq":[0.5,2.5,10],"jk":[0.5,2.5,10],"ja":[0.5,2.5,10],"money":[1,5,20],"small":[1.125,5.625,22.5],"medium":[1.25,6.25,25],"large":[1.6,8,32],"fish":[2,10,40],"chest":[2.5,12.5,50],"rod":[3.25,16.25,65],"hook":[5,25,100],"bass":[0.5,2.5,10]}};
var RANK_ORDER = ['ja','jk','jq','jj','j10'];

/* the ten fixed lines of the grid engine, in the server's own order (row index per reel) */
var GRID_LINES = [[0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],
                  [0,0,1,0,0],[0,1,1,1,0],[1,1,0,1,1],[1,0,0,0,1],[1,2,2,2,1]];
function paysRows(key){
  var t = PAYS[key]; if (!t) return null;
  var rows = Object.keys(t).map(function(k){ return [k, t[k]]; });
  rows.sort(function(a,b){ return b[1][2] - a[1][2] || b[1][0] - a[1][0]; });
  return rows;
}

var CAB_AR = 1086/1448;   /* every cabinet is 1086x1448 with transparent corners */

/* every machine prints SCATTER in its own colour: the plate is the machine's tile,
   the word is always the same so it is learned once */
var SCAT_TINT = { fruit:'#7A2B4E', five:'#3B2A78', vip:'#6B4A12', bass:'#0E5A78',
                  kora:'#1D5B34', pharaoh:'#7A5A18', warrior:'#5A2A1A', olympus:'#2A4A78',
                  dragon:'#1F6B4A', sweets:'#A63A6A', fish:'#0E6B7A', apples:'#4A6B22' };

var MACHINES = {
  fruit: { key:'fruit', name:'فواكه كلاسيك', reels:3, win:{x0:.235,x1:.730,y0:.250,y1:.515},
           syms:['cherry','lemon','bell','bar','seven','grapes','watermelon','scatter'], wild:'seven', pays:{2:1, 3:6.5} },
  five:  { key:'five',  name:'خمس بكرات', reels:5, win:{x0:.212,x1:.828,y0:.178,y1:.442},
           syms:['amethyst','diamond','emerald','heart','ruby','sapphire','star','topaz','scatter'], wild:'star', scatter:'scatter', pays:{2:0.5, 3:2, 4:10, 5:63} },
  vip:   { key:'vip',   name:'VIP ذهبي', reels:3, win:{x0:.318,x1:.792,y0:.128,y1:.545},
           syms:['bankroll','bell','chips','crown','diamond','goldbar','spade','star','scatter'], wild:'crown', scatter:'scatter', pays:{2:1, 3:6.5} },
  bass: { key:'bass', name:'الصياد', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           /* the art side's own file names, so their set drops in without a code change:
              eleven symbols at 512x512 with alpha, one painted background, one spin plate */
           bg:'bg-fish.webp', spinArt:'ui-spin.webp', betBar:'ui-betbar.webp', moneySym:'money',
           collectLabel:'جمع الأسماك',
           symFiles:{ money:'sym-money.webp', scatter:'sym-scatter.webp', bass:'sym-wild.webp',
                      chest:'sym-chest.webp', rod:'sym-rod.webp', hook:'sym-hook.webp',
                      fish:'sym-fisher.webp', small:'fish_small.webp', medium:'fish_medium.webp',
                      large:'fish_large.webp', j10:'sym-j10.webp', jj:'sym-jj.webp',
                      jq:'sym-jq.webp', jk:'sym-jk.webp', ja:'sym-ja.webp' },
           syms:['small','medium','large','fish','chest','rod','hook','money','bass','scatter','j10','jj','jq','jk','ja'],
           wild:'bass', scatter:'scatter', pays:{3:1.5, 4:6, 5:25} },
  /* the three painted sets. they stay out of the hall until play_slot_grid has their
     branches: NEW_LIVE is flipped in the same release that applies the migration */
  dragon: { key:'dragon', bgStorm:'room-dragon-free.webp', name:'التنين', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           symDir:'dragon', moneySym:null, collectLabel:'جمع', bg:'room-dragon.webp',
           spinArt:'ui-spin.webp', betBar:'ui-betbar.webp',
           symFiles:{ j10:'../../machines/bass/sym-j10.webp', jj:'../../machines/bass/sym-jj.webp',
                      jq:'../../machines/bass/sym-jq.webp', jk:'../../machines/bass/sym-jk.webp',
                      ja:'../../machines/bass/sym-ja.webp',
                      /* the painted dragon set: pearl is the wild, lantern is the scatter,
                         the head carries the top value. same ids, same pays, art only. */
                      coin:'sym-coin.webp', jade:'sym-jade.webp', lantern:'sym-head.webp',
                      dragon:'sym-wild.webp', scatter:'sym-scatter.webp' },
           celebPad:'27% 21% 17%', celebScale:0.82,
           syms:['j10','jq','ja','coin','jade','lantern','dragon','scatter'],
           wild:'dragon', scatter:'scatter', pays:{4:0.6, 5:2, 6:4, 8:12} },
  apples: { key:'apples', bgStorm:'room-apples-free.webp', name:'التفاح', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           symDir:'apples', moneySym:null, collectLabel:'جمع', bg:'room-apples.webp',
           spinArt:'ui-spin.webp', betBar:'ui-betbar.webp',
           /* the orchard set the artist sent: eight pieces, the golden apple is the wild,
              the honeycomb is the scatter. nothing borrowed, every file its own */
           symFiles:{ red:'sym-red.webp', green:'sym-green.webp', basket:'sym-basket.webp',
                      leaf:'sym-leaf.webp', honey:'sym-honey.webp', coin:'sym-coin.webp',
                      wild:'sym-wild.webp', scatter:'sym-scatter.webp' },
           celebPad:'27% 21% 17%', celebScale:0.82,
           syms:['green','red','coin','honey','leaf','basket','wild','scatter'],
           wild:'wild', scatter:'scatter', pays:{3:0.76, 4:3.2, 5:15.2} },
  sweets: { key:'sweets', bgStorm:'room-sweets-free.webp', name:'الحلوى', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           symDir:'sweets', moneySym:null, collectLabel:'جمع', bg:'room-sweets.webp',
           spinArt:'ui-spin.webp', betBar:'ui-betbar.webp',
           symFiles:{ j10:'../../machines/bass/sym-j10.webp', jj:'../../machines/bass/sym-jj.webp',
                      jq:'../../machines/bass/sym-jq.webp', jk:'../../machines/bass/sym-jk.webp',
                      ja:'../../machines/bass/sym-ja.webp',
                      /* the painted sweets set: the bow lollipop is the wild, the jar is the
                         scatter, real photographed sweets everywhere else. ids and pays untouched */
                      candy:'sym-donut.webp', cupcake:'sym-cupcake.webp', heart:'sym-fruit.webp',
                      lollipop:'sym-wild.webp', scatter:'sym-scatter.webp' },
           celebPad:'27% 21% 17%', celebScale:0.82,
           syms:['j10','jj','jq','jk','ja','candy','cupcake','heart','lollipop','scatter'],
           wild:'lollipop', scatter:'scatter', pays:{3:1, 4:4, 5:14} },
  fish: { key:'fish', name:'الصيد', full:true, reels:5, win:{x0:.04,x1:.96,y0:.02,y1:.62},
           symDir:'fishing', symPrefix:'fish', moneySym:'shell', collectLabel:'جمع الأصداف', bg:'bg-fish.webp',
           spinArt:'ui-spin.webp', betBar:'ui-betbar.webp',
           symFiles:{ j10:'../../machines/bass/sym-j10.webp', jj:'../../machines/bass/sym-jj.webp',
                      jq:'../../machines/bass/sym-jq.webp', jk:'../../machines/bass/sym-jk.webp',
                      ja:'../../machines/bass/sym-ja.webp' },
           celebPad:'27% 21% 17%', celebScale:0.82,
           syms:['j10','jj','jq','jk','ja','rod','starfish','shell','fish','scatter'],
           wild:'fish', scatter:'scatter', pays:{3:1.5, 4:6, 5:25} },
  kora: { key:'kora', name:'بطل الكورة', full:true, reels:5, win:{x0:.045,x1:.955,y0:.24,y1:.78},
           /* the football set: nine painted symbols, five card ranks, its own night
              stadium, its own win panel and bet bar. the ball collects, the trophy is
              the scatter, the medal carries the value. no spin face in this set, so the
              loader falls back to the default button */
           /* the reels sit lower and a little wider than the fish band: this picture
              has the crowd at the top and empty pitch under the reels, and its win
              panel has a thicker frame, so the text box is smaller */
           bg:'bg-football.webp', betBar:'ui-betbar.webp', moneySym:'medal', spinArt:'ui-spin.webp',
           collectLabel:'جمع',
           celebPad:'27% 21% 17%', celebScale:0.82,
           symFiles:{ ball:'sym-ball.webp', trophy:'sym-trophy.webp', whistle:'sym-whistle.webp',
             boot:'sym-boot.webp', shirt:'sym-shirt.webp', glove:'sym-glove.webp',
             stadium:'sym-stadium.webp', scarf:'sym-scarf.webp', medal:'sym-medal.webp',
             j10:'sym-j10.webp', jj:'sym-jj.webp', jq:'sym-jq.webp', jk:'sym-jk.webp', ja:'sym-ja.webp' },
           syms:['ball','trophy','whistle','boot','shirt','glove','stadium','scarf','medal','j10','jj','jq','jk','ja'],
           wild:'ball', scatter:'trophy', pays:{3:1.5, 4:6, 5:25} },
  pharaoh:{ key:'pharaoh', name:'الفرعون', full:true, reels:5, win:{x0:.10,x1:.90,y0:.30,y1:.72},
           /* the pharaoh set: the temple wall between the columns is the reel area, so
              this band is narrower than the stadium's. the scarab collects, the eye is
              the scatter, the ankh carries the value. no spin face in this set. */
           bg:'bg-egypt.webp', betBar:'ui-betbar.webp', moneySym:'ankh', spinArt:'ui-spin.webp',
           collectLabel:'جمع',
           celebPad:'27% 21% 17%', celebScale:0.82,
           symFiles:{ ankh:'sym-ankh.webp', scarab:'sym-scarab.webp', eye:'sym-eye.webp',
             cobra:'sym-cobra.webp', lotus:'sym-lotus.webp', crookflail:'sym-crookflail.webp',
             mask:'sym-mask.webp', canopic:'sym-canopic.webp', pyramid:'sym-pyramid.webp',
             j10:'sym-j10.webp', jj:'sym-jj.webp', jq:'sym-jq.webp', jk:'sym-jk.webp', ja:'sym-ja.webp' },
           syms:['ankh','scarab','eye','cobra','lotus','crookflail','mask','canopic','pyramid','j10','jj','jq','jk','ja'],
           wild:'scarab', scatter:'eye', pays:{3:1.5, 4:6, 5:25} },
  warrior:{ key:'warrior', name:'المحارب', full:true, reels:5, win:{x0:.045,x1:.955,y0:.42,y1:.76},
           /* the warrior set: the courtyard of the fortress between the walls is the reel
              band, so it sits lower than the stadium. the sword is the wild, the banner is
              the scatter, the shield carries the value. the rank cards are the hammered
              steel ones, not the football set. the hall does not list this machine yet:
              it goes in the hall on the line that says so, and nowhere else */
           bg:'bg-warrior.webp', betBar:'ui-betbar.webp', spinArt:'ui-spin.webp', moneySym:'shield',
           bandTop:0.37,
           collectLabel:'جمع', celebPad:'27% 21% 17%', celebScale:0.82,
           symFiles:{ sword:'sym-sword.webp', shield:'sym-shield.webp', helmet:'sym-helmet.webp',
             axe:'sym-axe.webp', gauntlet:'sym-gauntlet.webp', banner:'sym-banner.webp',
             horn:'sym-horn.webp', crossbow:'sym-crossbow.webp', arrows:'sym-arrows.webp',
             j10:'sym-j10.webp', jj:'sym-jj.webp', jq:'sym-jq.webp', jk:'sym-jk.webp', ja:'sym-ja.webp' },
           syms:['sword','shield','helmet','axe','gauntlet','banner','horn','crossbow','arrows',
                 'j10','jj','jq','jk','ja'],
           wild:'sword', scatter:'banner', pays:{3:1.5,4:6,5:25} },
  /* olympus is a full-screen temple, not a cabinet: the reels sit in the gold trough
     cut into the marble, the pediment and the columns are the frame, the sky is the
     room. three reels and the same pays as before, so the odds are untouched. */
  olympus:{ key:'olympus', name:'ملك أوليمبوس', full:true, reels:5, bgStorm:'room-olympus-free.webp',
           win:{x0:.215,x1:.785,y0:.330,y1:.755},
           bg:'room-olympus.webp', spinArt:'ui-spin.webp', betBar:'ui-betbar.webp',
           collectLabel:'جمع', celebPad:'27% 21% 17%', celebScale:0.82,
           syms:['bolt','temple','helmet','shield','amphora','coin','owl','scatter'], wild:'bolt', pays:{2:1, 3:9} }
};

var AR = {
  cherry:'كرزة', lemon:'ليمون', bell:'جرس', bar:'قضيب ذهب', seven:'سبعة', grapes:'عنب',
  watermelon:'بطيخ', scatter:'نجمة',
  amethyst:'أميثيست', diamond:'ألماس', emerald:'زمرد', heart:'قلب', ruby:'ياقوت',
  sapphire:'سفير', star:'نجمة', topaz:'توباز',
  bankroll:'رزمة', chips:'شيبس', crown:'تاج', goldbar:'سبيكة', spade:'ورقة',
  bolt:'صاعقة', temple:'معبد', helmet:'خوذة', shield:'درع', amphora:'جرة', coin:'عملة', owl:'بومة',
  ball:'كورة', trophy:'كأس', whistle:'صافرة', boot:'جزمة', shirt:'قميص', glove:'جوانتي',
  bass:'السمكة الجامعة',
  stadium:'استاد', scarf:'شال', medal:'ميدالية',
  ankh:'عنخ', scarab:'جعران', eye:'عين حورس', cobra:'كوبرا', lotus:'لوتس',
  crookflail:'صولجان', mask:'قناع', canopic:'إناء', pyramid:'هرم',
  j10:'10', jj:'J', jq:'Q', jk:'K', ja:'A', money:'سمكة ذهبية',
  fish:'سمكة', hook:'صنارة', rod:'قصبة', chest:'صندوق', small:'سمكة صغيرة',
  medium:'سمكة متوسطة', large:'سمكة كبيرة', sword:'سيف', banner:'راية',
  axe:'فأس', gauntlet:'قفاز حديد', horn:'بوق', crossbow:'قوس', arrows:'سهام',
  red:'تفاحة حمرا', green:'تفاحة خضرا', basket:'سلة', leaf:'ورقة', honey:'عسل', wild:'جامع'
};

var CSS = `.sl-full.sl-m-olympus::before{background-size:100% 100%!important;background-position:center!important;}
/* olympus: the summit sits behind the controls in the painted art, so the top of the
   screen fades into the cloud sea and the buttons get a calm strip of their own */
.sl-full.sl-m-olympus .sl-top{background:linear-gradient(180deg,rgba(4,8,18,.94),rgba(4,8,18,.66) 62%,rgba(4,8,18,0));
  padding-bottom:8px}
.sl-full.sl-m-olympus::after{background:linear-gradient(180deg,rgba(4,10,20,.55),rgba(4,10,20,.10) 18%,
  rgba(4,10,20,0) 58%,rgba(4,10,20,.30))}
/* the storm the painted world turns into when the free round opens: one rule for every
   machine, the world it swaps to comes from the machine's own bgStorm */
.sl-full.sl-storm-bg::before{background-image:var(--storm-img)!important}
.sl-m-sweets .sl-cell{background:linear-gradient(180deg,rgba(64,26,48,.94),rgba(26,10,20,.97))!important;
  box-shadow:inset 0 0 0 1px rgba(246,214,138,.40),inset 0 12px 20px -12px rgba(0,0,0,.9)!important;
  border-radius:9px;margin:var(--cellgap,2px);}
.sl-m-sweets .sl-cell-win{background:linear-gradient(180deg,rgba(70,48,30,.96),rgba(28,18,10,.98))!important;
  box-shadow:inset 0 0 0 2px rgba(255,226,142,.95),0 0 22px rgba(255,204,108,.5)!important;}
.sl-m-sweets .sl-sym{padding:3%;}
.sl-full.sl-m-sweets{padding-top:var(--notice-h,0);box-sizing:border-box;}
.sl-m-dragon .sl-cell{background:linear-gradient(180deg,rgba(24,46,36,.94),rgba(10,20,16,.97))!important;
  box-shadow:inset 0 0 0 1px rgba(246,214,138,.40),inset 0 12px 20px -12px rgba(0,0,0,.9)!important;
  border-radius:9px;margin:var(--cellgap,2px);}
.sl-m-dragon .sl-cell-win{background:linear-gradient(180deg,rgba(52,52,26,.96),rgba(20,20,10,.98))!important;
  box-shadow:inset 0 0 0 2px rgba(255,226,142,.95),0 0 22px rgba(255,204,108,.5);}
.sl-m-dragon .sl-sym{padding:3%;}
.sl-full.sl-m-dragon{padding-top:var(--notice-h,0);box-sizing:border-box;}

/* olympus: the symbols sit on plates so the reels read as reels, the frame stays a
   hairline so the pediment and the columns are visible, and the notice bar pushes
   the machine header down instead of covering it */
.sl-full.sl-m-olympus{padding-top:var(--notice-h,0);box-sizing:border-box;}
.sl-full.sl-m-apples{padding-top:var(--notice-h,0);box-sizing:border-box;}
.sl-m-olympus .sl-window{box-shadow:0 0 0 1px rgba(120,74,12,.95),0 0 0 3px rgba(246,214,138,.9),inset 0 0 34px rgba(0,0,0,.6);}
.sl-m-olympus .sl-cell{background:linear-gradient(180deg,rgba(30,38,66,.94),rgba(13,17,32,.97))!important;
  box-shadow:inset 0 0 0 1px rgba(246,214,138,.40),inset 0 12px 20px -12px rgba(0,0,0,.9)!important;
  border-radius:9px;margin:var(--cellgap,2px);}
.sl-m-olympus .sl-cell-win{background:linear-gradient(180deg,rgba(60,52,30,.96),rgba(24,20,12,.98))!important;
  box-shadow:inset 0 0 0 2px rgba(255,226,142,.95),0 0 22px rgba(255,204,108,.5);}
.sl-m-olympus .sl-sym{padding:0;transform:scale(1.22);}
/* olympus: the wild is the machine's own gold bolt, and it sits on the same dark plate
   the rest of the app uses, not on a pale tile: near-black ground, gold frame, a gold
   halo, the bolt lit inside it, and the WILD tag under. the sweep is off here because a
   white sheen over a small cell is what made it read as flat grey */
.sl-m-olympus .sl-wild-plate{background:radial-gradient(70% 60% at 50% 34%,rgba(255,214,130,.26),rgba(0,0,0,0) 70%),
  linear-gradient(180deg,#0B0F18,#03060B 70%)!important;
  border-color:#F3CE84!important;
  box-shadow:0 0 0 1px rgba(0,0,0,.95),0 0 0 4px rgba(0,0,0,.5),0 0 26px 7px rgba(255,206,110,1),
    0 0 60px 18px rgba(255,170,40,.75),inset 0 0 26px rgba(255,226,170,.45)!important}
.sl-m-olympus .sl-wild-plate::before{display:none!important}
.sl-m-olympus .sl-wild-plate::after{border-color:rgba(243,206,132,.55)!important;
  box-shadow:inset 0 0 14px rgba(255,214,130,.30)!important}
.sl-m-olympus .sl-wild-plate img.sl-sym{transform:scale(1.30)!important;
  filter:sepia(1) saturate(3) hue-rotate(-6deg) brightness(1.3) contrast(1.06)
    drop-shadow(0 0 10px rgba(255,232,170,1)) drop-shadow(0 0 22px rgba(255,190,80,.85))!important}

.sl-root{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;color:#F3E7CE;font-family:inherit;
  background:radial-gradient(120% 100% at 50% 30%,#2a1c10 0%,#0b0805 70%);}
.sl-root::before{content:"";position:absolute;inset:0;background:url("__ROOM__") center/cover no-repeat;filter:blur(6px) brightness(.55);}
.sl-root::after{content:"";position:absolute;inset:0;background:radial-gradient(88% 88% at 50% 45%,rgba(0,0,0,0) 42%,rgba(0,0,0,.40) 100%);pointer-events:none;}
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
/* the value the server drew for a money symbol, printed on the symbol itself */
.sl-mval{position:absolute;bottom:3%;left:50%;transform:translateX(-50%);direction:ltr;
  background:rgba(4,14,20,.84);color:#FFD98A;font-size:11px;font-weight:900;line-height:1;
  border-radius:999px;padding:2px 6px;border:1px solid rgba(243,197,106,.75);pointer-events:none;}
/* the same idea as the selected chip: one brass ring around the thing that is live,
   plus the brighter art, so a paying cell reads as won at the size it is played */
.sl-free{display:none;align-items:center;gap:9px;padding:7px 18px;border-radius:999px;
  background:linear-gradient(180deg,rgba(56,36,11,.97),rgba(12,7,2,.98));
  border:1.5px solid rgba(246,214,138,.9);color:#FFE9BE;font-family:'Tajawal','Cairo',system-ui,sans-serif;
  box-shadow:0 10px 22px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,236,180,.5),0 0 26px rgba(255,196,90,.55);}
.sl-free.sl-free-on{display:flex;animation:sl-free-pop .45s cubic-bezier(.2,1.5,.4,1)}
@keyframes sl-free-pop{0%{transform:translateX(-50%) scale(.7);opacity:0}100%{transform:translateX(-50%) scale(1);opacity:1}}
.sl-free i{font-style:normal;font-size:11px;font-weight:800;color:#D9C6A4}
.sl-free b{font-size:23px;font-weight:900;color:#FFF6DC;line-height:1;direction:ltr;
  text-shadow:0 0 14px rgba(255,196,90,.9),0 2px 0 rgba(0,0,0,.45)}
.sl-free span{font-size:11px;font-weight:800;color:#C9B48A}
.sl-free em{font-style:normal;font-size:10.5px;font-weight:800;color:#9FE7B0;margin-inline-start:3px}
.sl-edgeflash{position:fixed;inset:0;z-index:70;pointer-events:none;
  box-shadow:inset 0 0 0 5px rgba(255,214,110,.95),inset 0 0 70px 22px rgba(255,190,60,.55);
  animation:sl-edge .38s ease-in-out 2}
@keyframes sl-edge{0%,100%{opacity:0}45%{opacity:1}}
.sl-bigvid{position:fixed;inset:0;z-index:80;background:#000;display:grid;place-items:center;cursor:pointer}
.sl-bigvid-v{width:100%;height:100%;object-fit:cover;display:block}
.sl-bigvid-skip{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);
  padding:9px 22px;border-radius:999px;background:rgba(0,0,0,.62);border:1px solid rgba(255,255,255,.55);
  color:#fff;font:900 14px 'Tajawal','Cairo',system-ui,sans-serif;letter-spacing:.5px}
.sl-respin{position:absolute;left:50%;top:auto;bottom:21%;transform:translate(-50%,50%);z-index:45;pointer-events:none;
  display:flex;flex-direction:column;align-items:center;gap:2px;padding:12px 30px;border-radius:16px;
  background:radial-gradient(120% 120% at 50% 0%,rgba(180,230,255,.4),rgba(4,16,26,1) 58%);
  border:1px solid rgba(170,225,255,.9);box-shadow:0 0 30px rgba(90,190,255,.6),0 14px 30px rgba(0,0,0,.6);
  font-family:'Tajawal','Cairo',system-ui,sans-serif;animation:sl-rsp .45s cubic-bezier(.2,1.5,.4,1)}
@keyframes sl-rsp{0%{transform:translate(-50%,50%) scale(.6);opacity:0}100%{transform:translate(-50%,50%) scale(1);opacity:1}}
.sl-respin b{font-size:26px;font-weight:900;color:#E8F7FF;line-height:1;text-shadow:0 2px 6px rgba(0,0,0,.8)}
.sl-respin span{font-size:12px;font-weight:900;color:#9FDCFF}
.sl-respin-out{filter:brightness(.32) saturate(.45);transition:filter .22s ease}
.sl-respin-keep{filter:brightness(1.18) drop-shadow(0 0 8px rgba(255,220,120,.7))}
/* the reels that are about to turn again: a gold frame that breathes, so it is read
   from across the room. the ones that stay put go dark and lose their colour */
.sl-reel.sl-respin-hold{filter:brightness(.42) saturate(.25) blur(.3px);transition:filter .2s ease}
.sl-reel.sl-respin-go{box-shadow:0 0 0 3px rgba(255,214,120,.95),0 0 26px 6px rgba(255,196,80,.65),inset 0 0 22px rgba(255,214,120,.35);
  animation:slGo .78s ease-in-out infinite;z-index:3}
@keyframes slGo{
  0%,100%{box-shadow:0 0 0 3px rgba(255,214,120,.95),0 0 22px 4px rgba(255,196,80,.5),inset 0 0 16px rgba(255,214,120,.28)}
  50%{box-shadow:0 0 0 4px rgba(255,240,190,1),0 0 40px 12px rgba(255,206,90,.85),inset 0 0 26px rgba(255,214,120,.45)}
}
/* the pace control: same brass as the rest of the bar, and the label is the state */
.sl-speedchip{border:1px solid rgba(243,197,106,.55);border-radius:999px;padding:6px 14px;
  font:inherit;font-size:12.5px;font-weight:900;color:#FFE9BE;cursor:pointer;white-space:nowrap;
  background-image:linear-gradient(180deg,rgba(74,46,16,.96),rgba(24,13,4,.97));
  box-shadow:inset 0 1px 0 rgba(255,236,180,.4),inset 0 -2px 6px rgba(0,0,0,.55),0 5px 12px rgba(0,0,0,.45)}
.sl-speedchip[data-lv="2"]{color:#FFF3D2;border-color:rgba(255,214,120,.85)}
.sl-speedchip[data-lv="3"]{color:#12200F;background-image:linear-gradient(180deg,#B9F0A6,#5FAE45);
  border-color:rgba(210,255,190,.9)}
.sl-freetoast{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%);z-index:40;pointer-events:none;
  display:flex;flex-direction:column;align-items:center;gap:2px;padding:14px 26px;border-radius:16px;
  background:radial-gradient(120% 120% at 50% 0%,rgba(255,226,150,.35),rgba(20,12,4,.92) 60%);
  border:1px solid rgba(255,232,170,.85);box-shadow:0 0 34px rgba(255,196,90,.55),0 16px 34px rgba(0,0,0,.6);
  font-family:'Tajawal','Cairo',system-ui,sans-serif;animation:sl-ft .5s cubic-bezier(.2,1.5,.4,1)}
.sl-freetoast b{font-size:30px;font-weight:900;color:#FFF3D0;line-height:1;text-shadow:0 2px 6px rgba(0,0,0,.8)}
.sl-freetoast span{font-size:13px;font-weight:900;color:#FFD98A}
@keyframes sl-ft{0%{transform:translate(-50%,-50%) scale(.6);opacity:0}100%{transform:translate(-50%,-50%) scale(1);opacity:1}}
/* the waterfall: the reels past a landed scatter burn and throw light before they
   turn again. it is the same effect on every machine, so no machine can ship without
   it and none of them can look like a different game */
/* a free spin does not turn like a paid one: the whole board is lit from inside and
   the frame breathes gold for as long as the drums are moving */
.sl-freespin{position:relative;filter:saturate(1.14) brightness(1.06)}
.sl-freespin::after{content:'';position:absolute;inset:-8px;border-radius:18px;pointer-events:none;z-index:12;
  border:3px solid rgba(255,214,120,.95);
  background:
    linear-gradient(180deg,rgba(255,214,120,.30),rgba(255,170,40,0) 34%,rgba(255,170,40,0) 68%,rgba(255,214,120,.26)),
    radial-gradient(120% 90% at 50% 0%,rgba(255,214,120,.30),rgba(255,170,40,0) 62%);
  box-shadow:0 0 46px 12px rgba(255,190,70,.75),inset 0 0 60px 10px rgba(255,190,70,.38);
  animation:sl-freespin .9s ease-in-out infinite alternate}
@keyframes sl-freespin{0%{opacity:.7;transform:scale(.996)}100%{opacity:1;transform:scale(1.01)}}
.sl-firefx{position:absolute;inset:-2%;z-index:9;pointer-events:none;border-radius:8px;
  background:linear-gradient(0deg,var(--fa,rgba(255,52,0,.92)) 0%,var(--fb,rgba(255,120,10,.86)) 30%,var(--fb,rgba(255,196,40,.42)) 62%,rgba(255,255,220,0) 100%),
             radial-gradient(48% 40% at 50% 92%,rgba(255,255,235,.95),var(--fb,rgba(255,190,70,.5)) 55%,rgba(255,120,20,0) 80%);
  filter:blur(.4px) saturate(1.25);animation:sl-fire .18s steps(2,end) infinite;}
@keyframes sl-fire{0%{opacity:.8;transform:scaleY(.9) translateY(4%)}45%{opacity:1;transform:scaleY(1.08) translateY(-3%)}100%{opacity:.9;transform:scaleY(.96) translateY(1%)}}
/* the strike that opens the waterfall: one white-hot flash across the reels that are
   about to turn, so the eye goes there before the symbols move */
.sl-wfflash{position:absolute;inset:-2%;z-index:11;pointer-events:none;border-radius:8px;
  background:radial-gradient(60% 70% at 50% 45%,rgba(255,255,255,.95),rgba(255,240,190,.5) 40%,rgba(255,220,140,0) 72%);
  mix-blend-mode:screen;animation:sl-wff .5s ease-out both;}
@keyframes sl-wff{0%{opacity:0}18%{opacity:1}100%{opacity:0}}
.sl-bolt{position:absolute;z-index:10;pointer-events:none;width:3px;height:72%;top:10%;border-radius:2px;
  background:linear-gradient(180deg,rgba(255,255,255,0),#F2FBFF 16%,#9BDCFF 48%,#FFFFFF 74%,rgba(255,255,255,0));
  width:5px;box-shadow:0 0 14px 5px rgba(190,235,255,1),0 0 30px 12px rgba(90,175,255,.65);
  animation:sl-bolt .15s steps(2,end) infinite;}
@keyframes sl-bolt{0%{opacity:0;transform:rotate(9deg) scaleY(.88)}35%{opacity:1;transform:rotate(-5deg) scaleY(1.06)}100%{opacity:.18;transform:rotate(6deg) scaleY(.98)}}
.sl-cell.sl-scat-land::after{content:"";position:absolute;inset:-8%;border-radius:50%;pointer-events:none;z-index:3;
  box-shadow:0 0 0 2px rgba(255,236,180,.95),0 0 26px 10px rgba(255,198,90,.8);
  animation:sl-scatpop .75s ease-out 2 both;}
@keyframes sl-scatpop{0%{opacity:0;transform:scale(.55)}28%{opacity:1;transform:scale(1.05)}100%{opacity:0;transform:scale(1.2)}}
/* ---- the free round: a storm intro, a running total under the reels, and the
   coins that only land when the run is over ---- */
.sl-storm{position:fixed;inset:0;z-index:74;display:grid;place-items:center;pointer-events:none;overflow:hidden;
  background:radial-gradient(70% 70% at 50% 40%,rgba(14,26,46,.86),rgba(2,4,10,.96));
  background-size:cover;background-position:center;
  animation:sl-storm-in .3s ease-out both}
/* the room under the storm keeps its own art, dimmed and cold, so the moment belongs
   to the machine the player is on rather than to a generic black screen */
.sl-storm::before{content:'';position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(58% 58% at 50% 46%,rgba(120,190,255,.14),rgba(0,0,0,0) 70%),
             linear-gradient(180deg,rgba(4,10,22,.55),rgba(1,3,8,.78));
  animation:sl-storm-breathe 2.6s ease-in-out infinite}
@keyframes sl-storm-breathe{0%,100%{opacity:.82}50%{opacity:1}}
@keyframes sl-storm-in{from{opacity:0}to{opacity:1}}
.sl-storm-rain{position:absolute;inset:-20%;opacity:.5;
  background:repeating-linear-gradient(104deg,rgba(190,225,255,.55) 0 1px,rgba(190,225,255,0) 1px 9px);
  animation:sl-rain .55s linear infinite}
@keyframes sl-rain{to{transform:translate(-26px,70px)}}
.sl-storm-bolt{position:absolute;top:-10%;width:5px;height:120%;z-index:2;
  background:linear-gradient(180deg,rgba(255,255,255,0),#FFFFFF 22%,#B9E4FF 52%,#FFFFFF 78%,rgba(255,255,255,0));
  box-shadow:0 0 22px 8px rgba(200,235,255,.95),0 0 60px 24px rgba(90,165,255,.6);
  transform:rotate(7deg);animation:sl-sbolt .42s steps(3,end) both}
@keyframes sl-sbolt{0%{opacity:0}12%{opacity:1}40%{opacity:.15}55%{opacity:1}100%{opacity:0}}
.sl-storm-card{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:4px;
  padding:24px 52px;border-radius:22px;
  background:radial-gradient(120% 130% at 50% 0%,rgba(255,214,130,.20),rgba(10,7,2,.96) 58%),
             linear-gradient(180deg,rgba(46,29,8,.96),rgba(10,6,2,.98));
  border:2.5px solid rgba(246,214,138,.95);
  box-shadow:0 0 0 1px rgba(0,0,0,.85),0 0 0 5px rgba(120,80,20,.35),
    0 0 46px rgba(255,190,80,.55),0 18px 44px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,240,200,.55);
  animation:sl-storm-pop .5s cubic-bezier(.2,1.5,.35,1) both}
@keyframes sl-storm-pop{from{transform:scale(.7);opacity:0}to{transform:scale(1);opacity:1}}
.sl-storm-en{font:900 clamp(24px,5.6vw,46px)/1 'Tajawal','Cairo',sans-serif;letter-spacing:3px;color:#FFE9BE;
  text-shadow:0 0 20px rgba(255,196,90,.9),0 3px 0 rgba(0,0,0,.6)}
.sl-storm-n{font:900 clamp(40px,10vw,86px)/1 'Tajawal','Cairo',sans-serif;color:#FFE9A8;direction:ltr;
  text-shadow:0 0 26px rgba(255,205,110,.9),0 4px 0 rgba(0,0,0,.55)}
.sl-storm-ar{font:900 clamp(13px,3vw,18px)/1 'Tajawal','Cairo',sans-serif;color:#E6CFA2;letter-spacing:1px}

/* before the storm card: the scatters themselves light up and rattle the screen, so the
   round is felt arriving instead of appearing out of nothing */
.sl-scat.sl-scat-hit{animation:sl-scat-hit .34s ease-out 3}
@keyframes sl-scat-hit{0%{transform:scale(1)}35%{transform:scale(1.13);filter:brightness(1.9) drop-shadow(0 0 22px rgba(255,235,170,1))}
  100%{transform:scale(1)}}
.sl-root.sl-quake{animation:sl-quake .38s ease-in-out 2}
@keyframes sl-quake{0%,100%{transform:translate(0,0)}20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-3px)}
  60%{transform:translate(-4px,-2px)}80%{transform:translate(4px,2px)}}
/* the running total of the free round, under the reels, in the size he asked for */
.sl-run{position:absolute;inset-inline-start:14px;top:54px;z-index:36;pointer-events:none;
  display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:5px 13px 6px;border-radius:13px;
  background:linear-gradient(180deg,rgba(52,34,10,.96),rgba(9,6,2,.97));
  border:1px solid rgba(246,214,138,.72);box-shadow:0 8px 18px rgba(0,0,0,.6),0 0 16px rgba(255,196,90,.28)}
.sl-run i{font-style:normal;font:800 9.5px/1 'Tajawal','Cairo',sans-serif;color:#D9C6A4;letter-spacing:.8px}
.sl-run b{font:900 21px/1.06 'Tajawal','Cairo',sans-serif;color:#FFEDC6;direction:ltr;
  text-shadow:0 0 12px rgba(255,190,70,.75),0 2px 0 rgba(0,0,0,.45)}
.sl-run.bump b{animation:sl-runbump .42s cubic-bezier(.2,1.5,.4,1)}
@keyframes sl-runbump{0%{transform:scale(1)}55%{transform:scale(1.22)}100%{transform:scale(1)}}
.sl-coin{position:fixed;z-index:80;width:18px;height:18px;margin:0;border-radius:50%;pointer-events:none;
  background:radial-gradient(circle at 34% 30%,#FFF6CF,#FFC93C 48%,#B57A11 100%);
  box-shadow:0 0 12px rgba(255,200,70,.9),inset 0 0 0 1px rgba(120,80,10,.5);transform:translate(-50%,-50%)}
/* ---- the four win tiers: one layer, four looks. no borrowed film, no fish logo ----
   each tier owns a colour, a frame and a word move, so the screen says which tier it is
   before a single number is read. the Arabic word carries the moment; the English name
   rides above it as a badge, because the audience is Egyptian. */
.sl-tier{position:fixed;inset:0;z-index:78;display:grid;place-items:center;pointer-events:none;overflow:hidden;
  background:radial-gradient(62% 62% at 50% 46%,rgba(0,0,0,.42),rgba(0,0,0,.86));animation:sl-tier-in .22s ease-out both}
@keyframes sl-tier-in{from{opacity:0}to{opacity:1}}
.sl-tier-rays{position:absolute;inset:-45%;opacity:.30;animation:sl-rays 8s linear infinite;
  background:conic-gradient(from 0deg,transparent 0 6deg,var(--c1) 6deg 8deg,transparent 8deg 16deg)}
@keyframes sl-rays{to{transform:rotate(360deg)}}
.sl-tier-card{position:relative;z-index:5;display:flex;flex-direction:column;align-items:center;gap:0;padding:26px 58px 24px;
  border-radius:26px;background:linear-gradient(180deg,rgba(12,8,4,.94),rgba(3,2,0,.97));
  border:2px solid var(--c1);box-shadow:0 0 52px var(--c2),inset 0 1px 0 rgba(255,255,255,.3);
  animation:sl-tier-pop .46s cubic-bezier(.16,1.5,.4,1) both}
@keyframes sl-tier-pop{0%{transform:scale(.62);opacity:0}62%{transform:scale(1.07)}100%{transform:scale(1);opacity:1}}
/* a second frame inside the first, so the card reads as struck metal, not a flat panel */
.sl-tier-card::before{content:'';position:absolute;inset:7px;border-radius:20px;pointer-events:none;
  border:1px solid rgba(255,255,255,.34);box-shadow:inset 0 0 22px rgba(255,255,255,.14)}
.sl-tier-badge{font:800 clamp(11px,2.3vw,15px)/1 'Tajawal','Cairo',sans-serif;letter-spacing:5px;text-transform:uppercase;
  color:var(--c1);opacity:.92;margin-bottom:8px;direction:ltr}
.sl-tier-word{max-width:100%;padding:0 10px;box-sizing:border-box;
  font:900 clamp(30px,8.4vw,70px)/1.06 'Tajawal','Cairo',sans-serif;
  background:linear-gradient(180deg,#FFFDF2,var(--c1) 46%,#7d4a05 60%,var(--c1) 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 3px 0 rgba(0,0,0,.65)) drop-shadow(0 0 20px var(--c2))}
.sl-tier-amt{font:900 clamp(30px,8.2vw,72px)/1 'Tajawal','Cairo',sans-serif;color:#FFF8E4;direction:ltr;
  margin-top:10px;text-shadow:0 0 26px var(--c2),0 4px 0 rgba(0,0,0,.55)}
.sl-tier-mult{font:900 clamp(14px,3.4vw,22px)/1 'Tajawal','Cairo',sans-serif;color:#9CF29A;direction:ltr;margin-top:6px}
.sl-tier-net{font:800 clamp(12px,2.9vw,18px)/1 'Tajawal','Cairo',sans-serif;direction:rtl;margin-top:5px}
/* the amount and the multiplier sit on their own plate, so nothing flying can hide them */
.sl-tier-plate{position:relative;z-index:6;display:flex;flex-direction:column;align-items:center;
  padding:10px 22px 8px;margin-top:12px;border-radius:16px;background:rgba(0,0,0,.55);
  border:1px solid rgba(255,255,255,.16)}
.sl-tier-big{--c1:#FFD98A;--c2:rgba(255,190,70,.78)}
.sl-tier-big .sl-tier-word{animation:sl-w-pop .5s cubic-bezier(.16,1.5,.4,1) both}
@keyframes sl-w-pop{0%{transform:scale(.7)}60%{transform:scale(1.09)}100%{transform:scale(1)}}
.sl-tier-super{--c1:#CFE8FF;--c2:rgba(120,185,255,.85)}
.sl-tier-super .sl-tier-card{border-color:#CFE8FF;box-shadow:0 0 54px rgba(120,185,255,.85),inset 0 1px 0 rgba(255,255,255,.5)}
.sl-tier-super .sl-tier-word{background:linear-gradient(180deg,#FFFFFF,#BFDCFF 44%,#5d7fa8 60%,#EAF4FF 100%);
  -webkit-background-clip:text;background-clip:text;
  animation:sl-w-rise .55s cubic-bezier(.2,1.3,.35,1) both}
@keyframes sl-w-rise{0%{transform:translateY(26px) scale(.86);opacity:0}100%{transform:none;opacity:1}}
.sl-tier-mega{--c1:#D9A6FF;--c2:rgba(165,70,255,.9)}
.sl-tier-mega .sl-tier-card{border-color:#D9A6FF;box-shadow:0 0 58px rgba(165,70,255,.95),inset 0 0 26px rgba(200,130,255,.25)}
.sl-tier-mega .sl-tier-word{background:linear-gradient(180deg,#FFF0FF,#D9A6FF 46%,#5c1a8a 60%,#F3D6FF 100%);
  -webkit-background-clip:text;background-clip:text;
  animation:sl-w-punch .7s cubic-bezier(.16,1.5,.4,1) both}
@keyframes sl-w-punch{0%{transform:scale(.6)}45%{transform:scale(1.14)}70%{transform:scale(.98)}100%{transform:scale(1)}}
.sl-tier-epic{--c1:#FF7A45;--c2:rgba(255,90,40,.95)}
.sl-tier-epic .sl-tier-card{border:2px solid transparent;
  background:linear-gradient(180deg,rgba(14,4,2,.95),rgba(4,1,0,.97)) padding-box,
             conic-gradient(from 0deg,#FF3D2E,#FFB020,#FFE96B,#FF5FA2,#FF3D2E) border-box;
  box-shadow:0 0 62px rgba(255,90,40,.95),inset 0 0 30px rgba(255,120,60,.22)}
.sl-tier-epic .sl-tier-word{background:linear-gradient(180deg,#FFF6E8,#FFD24A 34%,#FF6A3D 58%,#FFE9A8 100%);
  -webkit-background-clip:text;background-clip:text;
  animation:sl-w-burst .8s cubic-bezier(.14,1.6,.35,1) both}
@keyframes sl-w-burst{0%{transform:scale(.5) rotate(-4deg);opacity:0}40%{transform:scale(1.2) rotate(1.5deg)}70%{transform:scale(.97)}100%{transform:scale(1) rotate(0);opacity:1}}
/* one strong flash at the entrance instead of a long scatter of coins */
.sl-tier-flash{position:absolute;inset:0;pointer-events:none;z-index:2;
  background:radial-gradient(circle at 50% 46%,rgba(255,255,255,.95),rgba(255,255,255,0) 42%);
  animation:sl-flash .42s ease-out forwards}
@keyframes sl-flash{0%{opacity:0}12%{opacity:.95}100%{opacity:0}}
.sl-tier-shock{position:absolute;left:50%;top:46%;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;
  border:3px solid var(--c1);opacity:0;z-index:3;animation:sl-shock .62s ease-out .06s forwards}
@keyframes sl-shock{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(9)}}
/* the moment the scatters land and the tail reels turn: a screen-wide strike, six
   bolts across the board, a shockwave ring and a short shake, so it reads as an event
   and not as a small effect */
.sl-strike{position:fixed;inset:0;z-index:73;pointer-events:none;overflow:hidden;animation:sl-strike-in .55s ease-out both}
@keyframes sl-strike-in{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
.sl-strike-core{position:absolute;inset:0;mix-blend-mode:screen;
  background:radial-gradient(46% 46% at 50% 46%,rgba(255,255,255,.95),var(--sa,rgba(255,246,210,.6)) 34%,rgba(255,210,120,0) 72%)}
.sl-strike-bolt{position:absolute;top:-12%;width:6px;height:124%;
  background:linear-gradient(180deg,rgba(255,255,255,0),#FFFFFF 18%,#BCE6FF 48%,#FFFFFF 76%,rgba(255,255,255,0));
  box-shadow:0 0 26px 10px var(--sb,rgba(210,240,255,1)),0 0 70px 26px var(--sa,rgba(90,170,255,.7));
  animation:sl-strike-bolt .42s steps(3,end) both}
@keyframes sl-strike-bolt{0%{opacity:0;transform:rotate(6deg) scaleY(.7)}14%{opacity:1}40%{opacity:.12}56%{opacity:1}100%{opacity:0;transform:rotate(-4deg) scaleY(1.05)}}
.sl-strike-wave{position:absolute;left:50%;top:48%;width:24vmin;height:24vmin;margin:-12vmin 0 0 -12vmin;border-radius:50%;
  border:4px solid var(--sb,rgba(255,235,180,.95));box-shadow:0 0 40px 14px var(--sa,rgba(255,190,80,.7));
  animation:sl-wave .7s cubic-bezier(.2,.8,.3,1) both}
@keyframes sl-wave{from{transform:scale(.2);opacity:1}to{transform:scale(3.6);opacity:0}}
.sl-shake{animation:sl-shake .34s cubic-bezier(.36,.07,.19,.97) both}
@keyframes sl-shake{10%{transform:translate(-5px,2px)}25%{transform:translate(6px,-3px)}40%{transform:translate(-6px,3px)}
  55%{transform:translate(5px,-2px)}70%{transform:translate(-3px,2px)}85%{transform:translate(2px,-1px)}100%{transform:translate(0,0)}}
.sl-cell.sl-scat{display:flex;align-items:center;justify-content:center;}
.sl-scat-plate{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;
  width:86%;height:94%;border-radius:7px;overflow:hidden;box-sizing:border-box;padding-bottom:2px;
  background:
    radial-gradient(78% 62% at 50% 40%,rgba(255,247,222,.30),rgba(255,247,222,0) 70%),
    radial-gradient(120% 110% at 50% 8%,rgba(255,255,255,.22),rgba(255,255,255,0) 46%),
    linear-gradient(180deg,rgba(8,26,42,.96),rgba(4,14,24,.98));
  border:3px solid var(--wb,#FFD98A);
  box-shadow:
    0 0 0 1px rgba(0,0,0,.9),
    0 0 0 5px rgba(0,0,0,.4),
    0 0 18px var(--wb,rgba(255,205,120,.95)),
    0 0 34px var(--wa,rgba(255,160,40,.5)),
    inset 0 0 16px rgba(255,255,255,.30),
    inset 0 2px 0 rgba(255,255,255,.7),
    inset 0 -10px 18px rgba(0,0,0,.65);}
/* four set stones at the corners: the emblem reads as jewellery, not a tile */
.sl-scat-plate::after{content:"";position:absolute;inset:3px;border-radius:9px;pointer-events:none;z-index:1;
  background:
    radial-gradient(circle at 5px 5px,#FFF6D8 0 2.2px,#C98A1E 2.6px 3.6px,transparent 4px),
    radial-gradient(circle at calc(100% - 5px) 5px,#FFF6D8 0 2.2px,#C98A1E 2.6px 3.6px,transparent 4px),
    radial-gradient(circle at 5px calc(100% - 5px),#FFF6D8 0 2.2px,#C98A1E 2.6px 3.6px,transparent 4px),
    radial-gradient(circle at calc(100% - 5px) calc(100% - 5px),#FFF6D8 0 2.2px,#C98A1E 2.6px 3.6px,transparent 4px);}
.sl-scat-plate::before{content:"";position:absolute;inset:0;pointer-events:none;
  background:conic-gradient(from 0deg at 50% 42%,rgba(255,226,150,.30),rgba(255,226,150,0) 18%,
    rgba(255,226,150,.30) 36%,rgba(255,226,150,0) 54%,rgba(255,226,150,.30) 72%,rgba(255,226,150,0) 90%);
  animation:sl-scat-spin 6s linear infinite;}
@keyframes sl-scat-spin{to{transform:rotate(360deg)}}
.sl-scat-plate::after{content:"";position:absolute;inset:0;pointer-events:none;border-radius:inherit;
  background:linear-gradient(115deg,rgba(255,255,255,.28) 0%,rgba(255,255,255,0) 38%,rgba(255,255,255,0) 62%,rgba(255,255,255,.14) 100%);}
.sl-scat-plate img.sl-sym{position:absolute!important;left:5px;top:4px;width:calc(100% - 10px)!important;height:calc(100% - 26%)!important;max-width:none;padding:0;object-fit:contain;
  filter:drop-shadow(0 3px 7px rgba(0,0,0,.85)) drop-shadow(0 0 14px rgba(255,220,150,.9))
         drop-shadow(0 0 26px rgba(255,170,60,.55));position:relative;z-index:2;
  animation:sl-scat-glow 2.4s ease-in-out infinite alternate}
@keyframes sl-scat-glow{from{filter:drop-shadow(0 3px 7px rgba(0,0,0,.85)) drop-shadow(0 0 10px rgba(255,220,150,.7))}
  to{filter:drop-shadow(0 3px 7px rgba(0,0,0,.85)) drop-shadow(0 0 20px rgba(255,235,180,1)) drop-shadow(0 0 34px rgba(255,170,60,.7))}}
.sl-scat-word{position:absolute;left:50%;bottom:4.5%;transform:translateX(-50%);width:64%;
  height:calc(var(--cellh,60px) * .155);z-index:4;color:#2B1902;border-radius:5px;
  background:linear-gradient(180deg,#FFF0CC,#E7AE45 62%,#B87B22);
  box-shadow:inset 0 1px 0 rgba(255,252,235,.95),inset 0 -1px 0 rgba(90,55,10,.55),0 2px 6px rgba(0,0,0,.75)}
/* the wild is its own piece of art, and each machine's is its own: the ring and the
   glow come from that machine's palette, so a wild on the pharaoh does not read as the
   same token as a wild on the bass */
.sl-wild-plate{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;
  width:86%;height:94%;border-radius:10px;overflow:hidden;box-sizing:border-box;
  background:
    radial-gradient(72% 58% at 50% 32%,rgba(255,255,255,.34),rgba(255,255,255,0) 68%),
    radial-gradient(120% 110% at 50% 6%,rgba(255,255,255,.22),rgba(255,255,255,0) 44%),
    linear-gradient(180deg,var(--wa,rgba(14,60,92,.98)),rgba(3,10,18,.99));
  border:3px solid var(--wb,#D8ECFF);
  box-shadow:
    0 0 0 1px rgba(0,0,0,.92),
    0 0 0 4px rgba(0,0,0,.35),
    0 0 18px var(--wb,rgba(190,226,255,.9)),
    0 0 34px var(--wa,rgba(90,170,255,.5)),
    inset 0 0 18px rgba(255,255,255,.30);}
.sl-wild-plate::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;
  background:linear-gradient(112deg,rgba(255,255,255,0) 40%,rgba(255,255,255,.42) 50%,rgba(255,255,255,0) 60%);
  animation:sl-wildsheen 3.6s linear infinite}
@keyframes sl-wildsheen{0%{transform:translateX(-130%)}100%{transform:translateX(130%)}}
.sl-wild-plate::after{content:'';position:absolute;inset:4px;border-radius:6px;pointer-events:none;z-index:1;
  border:1px solid rgba(255,255,255,.42);box-shadow:inset 0 0 12px rgba(255,255,255,.22)}
.sl-wild-plate img.sl-sym{position:absolute!important;left:5px;top:4px;width:calc(100% - 10px)!important;height:calc(100% - 26%)!important;max-width:none;padding:0;object-fit:contain;
  filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));position:relative;z-index:2;}
.sl-wild-word{position:absolute;left:50%;bottom:4.5%;transform:translateX(-50%);width:52%;
  height:calc(var(--cellh,60px) * .155);z-index:4;color:#20180A;border-radius:5px;
  background:linear-gradient(180deg,#FFF3D2,#E9B24A 62%,#BA7E24);
  box-shadow:inset 0 1px 0 rgba(255,252,235,.95),inset 0 -1px 0 rgba(90,55,10,.55),0 2px 6px rgba(0,0,0,.75)}
/* the scatter and the wild are the two symbols the eye has to find first, so they carry
   the strongest glow on the board: a wide halo in the machine's own colour */
.sl-scat-plate,.sl-wild-plate{box-shadow:0 0 0 1px rgba(0,0,0,.92),0 0 0 4px rgba(0,0,0,.42),
  0 0 24px 5px var(--wb,rgba(255,205,120,.95)),0 0 46px 12px var(--wa,rgba(255,160,40,.55)),
  inset 0 0 22px rgba(255,255,255,.34)!important}
/* the wild is the most important symbol on the board, so it is the darkest plate with
   the brightest rim: a near-black tile, a gold frame, and the symbol itself turned gold
   and lit, deliberately stronger than the scatter sitting beside it */
.sl-wild-plate{background:
    radial-gradient(70% 60% at 50% 34%,rgba(255,214,130,.22),rgba(0,0,0,0) 70%),
    linear-gradient(180deg,#0B0F18,#03060B 70%)!important;
  border-color:#F3CE84!important;
  box-shadow:0 0 0 1px rgba(0,0,0,.95),0 0 0 4px rgba(0,0,0,.5),
    0 0 26px 7px rgba(255,206,110,1),0 0 60px 18px rgba(255,170,40,.75),
    inset 0 0 26px rgba(255,226,170,.45)!important}
.sl-wild-plate img.sl-sym{transform:scale(1.42)!important;
  filter:sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.34) contrast(1.06)
  drop-shadow(0 0 10px rgba(255,232,170,1)) drop-shadow(0 0 22px rgba(255,190,80,.85))
  drop-shadow(0 2px 3px rgba(0,0,0,.75))!important}
.sl-wild-word{background:linear-gradient(180deg,#FFF6DC,#FFD37A 60%,#C98B24)!important;color:#1B1204!important}
.sl-cell-win::before{content:"";position:absolute;inset:13% 11%;border-radius:50%;
  box-shadow:0 0 0 1px rgba(18,10,3,.9), 0 0 0 3px rgba(243,197,106,.95), 0 0 18px 6px rgba(255,206,120,.45);}
.sl-sym.sl-win{filter:drop-shadow(0 0 7px rgba(255,206,120,.95)) brightness(1.14);transform:scale(1.04);}
/* the scatter is the symbol the eye has to find, so it breathes a slow shine and
   nothing else on the board does */
.sl-scat-plate img.sl-sym{animation:slScatShine 2.6s ease-in-out infinite}
@keyframes slScatShine{
  0%,100%{filter:drop-shadow(0 0 6px rgba(255,226,160,.55)) brightness(1.02)}
  50%{filter:drop-shadow(0 0 20px rgba(255,242,200,.98)) drop-shadow(0 0 34px rgba(255,196,90,.55)) brightness(1.14)}
}
/* a pale ring on a gold bar disappears, so the rest of the window steps back instead
   and the paid row is the only thing at full brightness */
.sl-sym.sl-dim{filter:brightness(.45) saturate(.8);opacity:.72;}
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
/* the full-screen machines used to drop the reel material and let the scene show
   through, which read as a white strip with pictures floating on it. each reel is a
   real window now: a dark glass panel, a gold hairline, an inner shadow top and
   bottom, and a thin separator per cell */
.sl-full .sl-reel{background:linear-gradient(180deg,rgba(3,14,24,.90) 0%,rgba(2,9,17,.95) 55%,rgba(3,14,24,.92) 100%);
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.34),inset 0 16px 26px -8px rgba(0,0,0,.75),
             inset 0 -16px 26px -8px rgba(0,0,0,.75),inset 0 0 40px rgba(0,0,0,.45);}
.sl-full .sl-reel + .sl-reel{box-shadow:inset 1px 0 0 rgba(243,197,106,.20),inset 0 16px 26px -8px rgba(0,0,0,.75),
  inset 0 -16px 26px -8px rgba(0,0,0,.75),inset 0 0 40px rgba(0,0,0,.45);}
.sl-full .sl-cell{box-shadow:inset 0 -1px 0 rgba(255,255,255,.045),inset 0 1px 0 rgba(0,0,0,.35);}
.sl-full .sl-window{box-shadow:0 0 0 3px rgba(118,72,10,.95),0 0 0 5px rgba(246,214,138,.9),
  0 0 0 7px rgba(66,40,6,.92),inset 0 0 0 2px rgba(243,197,106,.42),0 14px 34px rgba(0,0,0,.62);
  border-radius:12px;}
/* a reel in motion is a blur, a reel that has landed is sharp: that contrast is what
   reads as speed */
.sl-col.sl-rolling{filter:blur(1.3px) saturate(1.06);}
.sl-col{transition:filter .12s linear;}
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
.sl-full .sl-name{order:4;margin-inline-start:auto;font-size:12px;white-space:nowrap;}
.sl-full .sl-back{order:5;}
.sl-full .sl-msg{bottom:136px;font-size:13px;}
/* a painted background fights any text sitting straight on it, so both bars carry
   a soft vertical scrim rather than a solid block */
.sl-full .sl-top{background:linear-gradient(180deg,rgba(3,14,20,.86) 0%,rgba(3,14,20,.45) 58%,rgba(3,14,20,0) 100%);
  padding-bottom:10px;}
.sl-full .sl-foot{gap:14px;justify-content:space-between;padding:6px 10px 10px 16px;box-sizing:border-box;align-items:center;
  /* portrait phones: the three controls have to share the width, so nothing may
     refuse to shrink except the spin disc, which keeps its own fixed size */
  min-width:0;}
.sl-full .sl-foot > *{min-width:0}
  background:linear-gradient(180deg,rgba(3,14,20,0) 0%,rgba(3,14,20,.78) 42%,rgba(2,10,16,.96) 100%);
  border-top:0;}
/* the bet bar is one painted piece: the minus and plus are drawn into the art,
   so the real controls are invisible hit areas over them and the number sits
   inside the navy window. nothing is stacked on top of the artwork */
.sl-free{font-size:12px;font-weight:900;color:#2a1b04;background:linear-gradient(180deg,#FFE1A6,#E8A63C);
  border-radius:999px;padding:6px 11px;white-space:nowrap;box-shadow:0 0 0 4px rgba(4,14,20,.7);}
.sl-bet{display:flex;align-items:center;}
.sl-betbar{position:relative;width:330px;max-width:min(330px,38vw);min-width:0;aspect-ratio:1024/225;
  background:transparent center/100% 100% no-repeat;filter:drop-shadow(0 8px 16px rgba(0,0,0,.55));}
.sl-betwin{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:50%;
  text-align:center;font-size:clamp(14px,4.6vw,20px);font-weight:900;color:#FFE7B8;direction:ltr;
  text-shadow:0 1px 0 rgba(0,0,0,.55);pointer-events:none;}
.sl-bethit{position:absolute;top:4%;bottom:4%;width:19%;border:0;padding:0;margin:0;
  background:transparent;cursor:pointer;border-radius:50%;}
.sl-bethit.minus{left:2%;}
.sl-bethit.plus{right:2%;}
.sl-spin2{flex:1 1 auto;max-width:58%;height:58px;border-radius:14px;border:0;font:inherit;font-size:19px;font-weight:900;
  color:#20140A;cursor:pointer;
  /* a material, not a flat fill: specular band at the top, mid gold, dark rolled
     edge at the bottom, bevelled frame, then its own shadow plate */
  background-image:linear-gradient(180deg,#FFF6D6 0%,#FFD67E 16%,#EDAE44 58%,#C17D1D 100%);
  border-top:2px solid rgba(255,252,232,.95);
  border-bottom:3px solid rgba(112,62,6,.92);
  box-shadow:0 0 0 6px rgba(4,14,20,.82),0 12px 26px rgba(0,0,0,.6),
             inset 0 2px 3px rgba(255,255,255,.65),inset 0 -4px 8px rgba(120,64,4,.45);}
.sl-spin2[disabled]{opacity:.55;}
.sl-spin2.stop{background:linear-gradient(180deg,#F0736A,#B22E22) !important;color:#fff;font-size:17px;font-weight:900;
  border-radius:50%;box-shadow:0 0 0 5px rgba(70,8,4,.5),0 14px 26px rgba(0,0,0,.6) !important}
.sl-msg-bar{position:static !important;transform:none !important;bottom:auto !important;left:auto !important;
  flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center;
  font-size:15px;font-weight:900;color:#FFE9BE;text-shadow:0 2px 6px rgba(0,0,0,.9)}
.sl-maxbtn{flex:0 0 auto;border:1px solid rgba(243,197,106,.55);
  background:linear-gradient(180deg,rgba(70,36,12,.95),rgba(22,11,4,.96));color:#FFE9BE;border-radius:14px;
  padding:11px 20px;font:inherit;font-size:15px;font-weight:900;cursor:pointer;
  box-shadow:inset 0 1px 0 rgba(255,236,180,.3),0 6px 14px rgba(0,0,0,.45)}
.sl-maxbtn:active{transform:translateY(1px)}
.sl-bet{position:relative}
.sl-autochip{display:flex;align-items:center;gap:5px;border:1px solid rgba(243,197,106,.55);border-radius:999px;
  background:linear-gradient(180deg,rgba(60,30,10,.92),rgba(20,10,4,.94));color:#FFE9BE;
  padding:5px 12px;font-size:12px;font-weight:900;white-space:nowrap;
  box-shadow:inset 0 1px 0 rgba(255,236,180,.35),inset 0 -2px 5px rgba(0,0,0,.5),0 4px 10px rgba(0,0,0,.4)}
.sl-autopanel{position:absolute;z-index:40;left:50%;transform:translateX(-50%);bottom:104px;min-width:250px;display:flex;flex-direction:column;gap:8px;
  padding:12px;border-radius:18px;border:1px solid rgba(243,197,106,.55);
  background:linear-gradient(180deg,rgba(26,15,38,.97),rgba(8,5,14,.98));box-shadow:0 18px 40px rgba(0,0,0,.6)}
.sl-autohead{font-size:12.5px;font-weight:900;color:#FFE9BE;text-align:center}
.sl-autorow{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.sl-autoopt{border:1px solid rgba(243,197,106,.5);border-radius:12px;background:linear-gradient(180deg,rgba(58,30,86,.6),rgba(12,6,20,.72));color:#FFE9BE;
  font:inherit;font-size:14px;font-weight:900;padding:9px 0;min-width:46px;cursor:pointer}
.sl-autoopt:active{transform:translateY(1px)}
.sl-autoopt-inf{flex:1 1 100%;color:#9FE7B0;border-color:rgba(159,231,176,.55)}
.sl-autostop{border:0;border-radius:12px;background:rgba(255,255,255,.10);color:#F3E7CE;font:inherit;
  font-size:12px;font-weight:800;padding:7px 0;cursor:pointer}
.sl-total-ok{margin-top:12px;border:0;border-radius:14px;padding:11px 26px;font:inherit;font-size:15px;font-weight:900;
  color:#2A1B04;background:linear-gradient(180deg,#FBF085,#E7C04D 54%,#A9761B);cursor:pointer;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.85),0 8px 18px rgba(224,172,66,.35)}
.sl-celeb{position:absolute;inset:0;z-index:40;display:grid;place-items:center;pointer-events:none;
  background:radial-gradient(60% 50% at 50% 50%,rgba(255,190,80,.30),rgba(0,0,0,.72) 78%);
  animation:slCelebIn .28s ease-out both;}
/* the win panel is painted art now, so the text goes into its navy centre and
   the frame keeps its own shadow instead of a CSS ring */
.sl-celeb-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  width:min(80%,560px);aspect-ratio:1024/591;box-sizing:border-box;
  padding:24% 12% 12%;text-align:center;
  background:transparent center/100% 100% no-repeat;
  filter:drop-shadow(0 18px 40px rgba(0,0,0,.6));}
.sl-celeb-en{font-size:clamp(24px,7vw,44px);font-weight:900;letter-spacing:1px;
  background:linear-gradient(180deg,#FFF4CF,#FFC24A 55%,#E08A16);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 3px 0 rgba(80,40,0,.55));}
.sl-celeb-ar{font-size:clamp(14px,3.6vw,20px);font-weight:900;color:#FFE9B8;}
.sl-celeb-mult{font-size:clamp(20px,5.4vw,32px);font-weight:900;color:#8CF08A;text-shadow:0 2px 8px rgba(0,0,0,.8);}
.sl-celeb-coins{font-size:clamp(13px,3.2vw,17px);font-weight:800;color:#F3E7CE;}
.sl-celeb-en{color:#FFD98A;font-size:calc(22px * var(--cs,1));font-weight:900;letter-spacing:1px;}
.sl-celeb-ar{color:#FFF3D6;font-size:calc(18px * var(--cs,1));font-weight:900;}
.sl-celeb-mult{color:#FFC24A;font-size:calc(34px * var(--cs,1));font-weight:900;line-height:1.05;
  text-shadow:0 2px 0 rgba(60,30,0,.55);}
.sl-celeb-coins{color:#FFE7B8;font-size:calc(15px * var(--cs,1));font-weight:800;opacity:.92;}
.sl-celeb-amt{color:#FFC24A;font-size:calc(30px * var(--cs,1));font-weight:900;line-height:1.1;direction:ltr;
  text-shadow:0 2px 0 rgba(60,30,0,.5);}
@keyframes slCelebIn{from{opacity:0;transform:scale(.86)}to{opacity:1;transform:scale(1)}}
.sl-room{position:absolute;inset:0;display:flex;flex-direction:column;background:#120c07 url("assets/hall.webp") center/cover no-repeat;}
.sl-room::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.72));pointer-events:none;}
.sl-roomtop{position:relative;z-index:2;display:flex;align-items:center;gap:10px;padding:10px 16px 4px;}
.sl-roomtitle{font-size:15px;font-weight:900;text-shadow:0 2px 8px rgba(0,0,0,.9);}
/* the cabinet art is wider than it is tall, so the cards are too: a tall card crops the
   art to a strip and the game looks cut. three across, two rows, and the art fits */
.sl-cabs{position:relative;z-index:2;flex:1 1 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));
  grid-auto-rows:minmax(0,1fr);gap:16px;padding:10px 20px 18px;min-height:0;align-content:stretch;overflow:hidden;}
.sl-cabcard::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(105deg,rgba(255,255,255,0) 38%,rgba(255,246,214,.30) 50%,rgba(255,255,255,0) 62%);
  transform:translateX(-120%);animation:cabSweep 5.5s ease-in-out infinite;}
@keyframes cabSweep{0%,72%{transform:translateX(-120%)}88%,100%{transform:translateX(120%)}}
.sl-cabcard{animation:cabBreath 6s ease-in-out infinite;}
@keyframes cabBreath{0%,100%{transform:scale(1)}50%{transform:scale(1.012)}}
.sl-cabcard:active{transform:scale(.985)}
.sl-cabcard{position:relative;border-radius:16px;overflow:hidden;min-height:0;height:100%;border:1px solid rgba(243,197,106,.45);
  background:rgba(10,7,4,.6);display:flex;flex-direction:column;box-shadow:0 14px 30px rgba(0,0,0,.7);padding:0;font:inherit;color:#F3E7CE;}
.sl-cabcard img{width:100%;height:100%;object-fit:contain;object-position:center center;display:block;
  background:radial-gradient(70% 70% at 50% 45%,rgba(243,197,106,.10),rgba(0,0,0,.55) 80%);}
.sl-cablogo{position:absolute;left:4%;right:4%;top:44%;text-align:center;pointer-events:none;
  font:900 clamp(15px,2.1vw,26px)/1 'Tajawal',system-ui,sans-serif;letter-spacing:.06em;
  color:#FFE9A8;
  background:linear-gradient(180deg,#FFF6CF 0%,#FFD964 34%,#C98A18 62%,#FFE79B 100%);
  -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
  filter:drop-shadow(0 2px 0 #6B3E05) drop-shadow(0 4px 6px rgba(0,0,0,.75));
  transform:perspective(320px) rotateX(11deg);}
.sl-cabname{position:absolute;left:0;right:0;bottom:6%;text-align:center;font-size:11.5px;
  color:#FFEFC9;text-shadow:0 1px 3px rgba(0,0,0,.9);}
.sl-cabart{flex:1 1 auto;min-height:0;position:relative;background:radial-gradient(60% 60% at 50% 40%,rgba(243,197,106,.16),rgba(0,0,0,0) 70%);}
.sl-cabname{flex:0 0 auto;padding:7px 4px 2px;font-size:12.5px;font-weight:900;text-align:center;
  background:none;color:#FFEFC9;text-shadow:0 1px 3px rgba(0,0,0,.95),0 0 10px rgba(0,0,0,.7);}
.sl-cabgo{position:absolute;top:8px;left:8px;font-size:11px;font-weight:900;color:#2a1b04;
  background:linear-gradient(180deg,#FFD982,#E0A93E);border-radius:8px;padding:4px 12px;box-shadow:0 3px 0 #7A5312;}
@media (orientation:portrait){
  .sl-cabs{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:auto;overflow-y:auto;
    padding:6px 10px 16px;gap:10px;}
  .sl-cabcard{height:auto;aspect-ratio:3/4;}
  .sl-cablogo{font-size:clamp(15px,5.2vw,24px);}
}
.sl-cabs{grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;
  overflow-y:auto;overflow-x:hidden;gap:12px;padding:10px 12px 16px;}
.sl-cabcard{width:100%;height:auto;aspect-ratio:auto;animation:none;}
.sl-cabart{width:100%;aspect-ratio:16/9;}
.sl-cabcard img{height:auto;object-fit:contain;}
.sl-roomtitle{color:#fff1cd;}
.sl-cabmeta{width:100%;display:flex;align-items:center;gap:4px;min-height:30px;padding:3px 5px;box-sizing:border-box;background:#241707;}
.sl-cabname{position:static;flex:1 1 0;min-width:0;padding:0;color:#fff1cd;font-size:11px;}
.sl-cabgo{position:static;flex:none;padding:3px 6px;box-shadow:none;}
@media (orientation:portrait){ .sl-cabs{grid-template-columns:repeat(2,minmax(0,1fr));} }

/* shared: the cafe scene behind every game screen */
.sl-root{background:linear-gradient(rgba(12,7,4,.52),rgba(12,7,4,.72)),url(assets/style1/ludo/ludo-scene.png) center/cover no-repeat !important;}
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
  /* a painted set that lives in its own folder: one png per symbol, no -win variants */
  if (m.symDir) return 'assets/art/sets/' + m.symDir + '/' + (m.symPrefix || m.symDir) + '_' + name + '_256.png';
  return 'assets/machines/' + m.key + '/sym-' + m.key + '-' + name + (lit ? '-win' : '') + '.webp';
}

/* off until play_slot_grid carries the dragon, sweets and fish branches: a machine on
   the wall that the server refuses is worse than a machine that is not there yet */
var NEW_LIVE = true;

/* the pace the player picked: 1 normal, 2 fast, 3 very fast. it is his choice and it
   survives a reload, because a slow machine is the first thing he complains about */
var SPEED_LEVELS = [
  { id:1, label:'عادي',      k:1.00 },
  { id:2, label:'سريع',      k:0.70 },
  { id:3, label:'سريع جداً', k:0.45 }
];
function speedId(){ try { var v = Number(localStorage.getItem('cg.sl.speed')); return (v===2||v===3)?v:1; } catch(e){ return 1; } }
function speedFactor(){ var id = speedId(); for (var i=0;i<SPEED_LEVELS.length;i++) if (SPEED_LEVELS[i].id===id) return SPEED_LEVELS[i].k; return 1; }
var S = { el:null, host:null, ctx:null, busy:false, stake:50 };

function pick(key){ S.pending = key; }

function sfx(n){ try { if (window.CafeAudio) window.CafeAudio.sfx(n); } catch(e){} }

function mount(host, ctx){
  S.host = host; S.ctx = ctx;
  /* a machine with no sound reads as broken: the room's music starts with the room */
  try { if (window.CafeAudio && CafeAudio.startMusic) CafeAudio.startMusic(); } catch(e){}
  showRoom();
  return { destroy: function(){ S.el = null; } };
}


/* every machine opens with its own entrance: its own emblem, its own tint, and for the
   fishing room a rising wall of bubbles. the shell that draws it is slotkit's, so all of
   them move the same way and none of them opens on a still frame */
var OPENING = {
  bass:    { img:'assets/machines/bass/sym-wild.webp',      tint:'#0E4E6B', scene:'bubbles' },
  kora:    { img:'assets/machines/kora/sym-ball.webp',      tint:'#14361F', scene:'lights' },
  pharaoh: { img:'assets/machines/pharaoh/sym-ankh.webp',   tint:'#4A2E0C', scene:'sand' },
  fruit:   { emblem:'gemRed',  tint:'#3A1208' },
  five:    { emblem:'gemBlue', tint:'#101B3A' },
  vip:     { emblem:'chest',   tint:'#3A2A05' }
};
function openScene(kind){
  return function(scene){
    if (!scene.animate) return;
    var i, n = kind === 'sand' ? 26 : 18;
    for (i=0;i<n;i++){
      var b = document.createElement('div');
      var d = kind === 'lights' ? 3 + Math.random()*4 : 7 + Math.random()*18;
      b.style.cssText = 'position:absolute;border-radius:50%;pointer-events:none;width:' + d + 'px;height:' + d + 'px;'
        + 'left:' + (Math.random()*100) + '%;bottom:-40px;'
        + (kind === 'bubbles'
            ? 'background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.9),rgba(120,220,255,.25));'
            : kind === 'sand'
            ? 'background:radial-gradient(circle at 50% 50%,rgba(255,226,160,.9),rgba(200,150,60,.15));border-radius:2px;'
            : 'background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.95),rgba(180,255,200,.1));');
      scene.appendChild(b);
      var up = 60 + Math.random()*45;
      b.animate([{ transform:'translateY(0)', opacity:0 }, { opacity:.85, offset:.12 },
                 { transform:'translateY(-' + up + 'vh)', opacity:0 }],
                { duration: 1200 + Math.random()*1000, delay: Math.random()*600, easing:'ease-out', fill:'both' });
    }
  };
}
function openMachine(root, m){
  if (!window.SlotKit || !SlotKit.opening) return;
  var o = OPENING[m.key] || {};
  SlotKit.opening(root, { name: m.name, image: o.img, emblem: o.emblem, tint: o.tint,
                          scene: o.scene ? openScene(o.scene) : null, ms: 2500 });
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
  var badge = document.createElement('div'); badge.className = 'sl-badge'; badge.textContent = ''; badge.style.display = 'none';
  top.appendChild(back); top.appendChild(t); top.appendChild(badge);
  var cabs = document.createElement('div'); cabs.className = 'sl-cabs';
  /* the five old cabinets are out. what stays is the reference line-up he asked for:
     the fishing game, olympus, and the table games we built */
  var HALL = [
    { key:'bass', art:'assets/cards/card-fishing.webp', logo:'BIG BASS', name:'الصياد', go:function(){ showMachine('bass'); } },
    { key:'olympus', art:'assets/cards/card-olympus.webp', logo:'OLYMPUS', name:'ملك أوليمبوس', go:function(){ openById('olympus'); } },
    { key:'wheel', art:'assets/cards/card-roulette.webp', logo:'ROULETTE', name:'عجلة الحظ',    go:function(){ openById('roulette'); } },
    { key:'cups',  art:'assets/cards/card-cups.webp', logo:'CUPS', name:'الكوبايات',   go:function(){ openById('cups'); } },
  ];
  /* the painted sets, live only once the server pays them */
  if (NEW_LIVE){
    /* dragon is out of the hall until it is rebuilt to the study: six columns, connected
       wins around the wild, a stage counter with three dragon effects, no scatter.
       the machine that was here was the wrong game, so it must not be playable. */
    HALL.push({ key:'sweets', art:'assets/cards/card-sweets.png', logo:'SWEETS', name:'الحلوى', go:function(){ showMachine('sweets'); } });
    HALL.push({ key:'fish', art:'assets/cards/card-fish.png', logo:'FISHING', name:'الصيد', go:function(){ showMachine('fish'); } });
  }
  function openById(id){
    if (window.CafeGames && window.CafeGames.openGameById) window.CafeGames.openGameById(id);
  }
  HALL.forEach(function(item){
    var card = document.createElement('button'); card.className = 'sl-cabcard';
    var art = document.createElement('div'); art.className = 'sl-cabart';
    card.type = 'button';
    card.setAttribute('aria-label', 'العب ' + item.logo + ' ' + item.name);
    var im = document.createElement('img'); im.src = item.art; im.alt = ''; im.width = 1200; im.height = 675;
    art.appendChild(im);
    var go = document.createElement('span'); go.className = 'sl-cabgo'; go.textContent = 'العب';
    var nm = document.createElement('div'); nm.className = 'sl-cabname'; nm.textContent = item.name;
    var caption = document.createElement('span'); caption.className = 'sl-cabmeta';
    caption.appendChild(nm); caption.appendChild(go);
    card.appendChild(art); card.appendChild(caption);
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
  S.m = m; S.busy = false; S.auto = 0;
  injectCSS('assets/machines/' + m.key + '/' + (m.bg || ('room-' + m.key + '.webp')),
            'assets/machines/' + m.key + '/reel-' + m.key + '.webp');

  var root = document.createElement('div'); root.className = 'sl-root' + (m.full ? ' sl-full' : '') + ' sl-m-' + m.key;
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
  badge.textContent = live ? 'عملات' : 'تدريب';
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
  /* one tap cycles the three paces and the label always says which one is live */
  var speedChip = document.createElement('button');
  speedChip.className = 'sl-speedchip';
  speedChip.type = 'button';
  function paintSpeed(){
    var id = speedId(), lv = SPEED_LEVELS[0];
    for (var i=0;i<SPEED_LEVELS.length;i++) if (SPEED_LEVELS[i].id === id) lv = SPEED_LEVELS[i];
    speedChip.textContent = lv.label;
    speedChip.setAttribute('data-lv', String(id));
  }
  speedChip.addEventListener('click', function(){
    var id = speedId();
    var next = id === 1 ? 2 : (id === 2 ? 3 : 1);
    try { localStorage.setItem('cg.sl.speed', String(next)); } catch(e){}
    paintSpeed();
    try { CafeAudio.sfx('tap'); } catch(e){}
  });
  paintSpeed();
  var spin = document.createElement('button'); spin.className = 'sl-spin'; spin.textContent = 'لف';
  var spinLabel = spin.textContent;   /* put back when a run of spins ends */
  spin.addEventListener('click', function(){
    /* while a run of spins is going the same key stops it, and the tap that opened
       the run panel does not also pull the reels */
    if (S.suppressClick){ S.suppressClick = false; return; }
    if (S.auto){ S.auto = 0; if (S.paintAuto) S.paintAuto(); return; }
    doSpin();
  });
  /* press and hold opens the run panel, the way the reference machine does */
  var pressT = null;
  spin.addEventListener('pointerdown', function(){
    if (S.auto) return;
    pressT = setTimeout(function(){ pressT = null; S.suppressClick = true; if (S.showAuto) S.showAuto(); }, 480);
  });
  ['pointerup','pointerleave','pointercancel'].forEach(function(evt){
    spin.addEventListener(evt, function(){ if (pressT){ clearTimeout(pressT); pressT = null; } });
  });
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
    /* eleven steps: the plus and minus walk the whole range, the engraved chip row
       below stays for the three the art carries */
    var ST = window.CAFE_STAKES || [10,20,30,50,100,200,300,500,1000];
    /* the counter sits on the bar, between the spin face and the bet, so the top bar
       keeps the exact shape it was approved with */
    var freeEl = document.createElement('div'); freeEl.className = 'sl-free'; freeEl.style.display = 'none';
    var betWrap = document.createElement('div'); betWrap.className = 'sl-bet';
    var maxBtn = document.createElement('button'); maxBtn.className = 'sl-maxbtn'; maxBtn.type = 'button';
    maxBtn.textContent = 'أقصى';
    maxBtn.addEventListener('click', function(){
      if (S.auto) return;
      var bal = 0;
      try { bal = Number(Coins.balance()) || 0; } catch(e){ bal = 0; }
      var top = ST[0];
      for (var k = ST.length - 1; k >= 0; k--){ if (!bal || ST[k] <= bal){ top = ST[k]; break; } }
      S.stake = top; bval.textContent = String(top);
    });
    var bar = document.createElement('div'); bar.className = 'sl-betbar';
    if (m.betBar){
      bar.style.backgroundImage = 'url("assets/machines/' + m.key + '/' + m.betBar + '")';
    }
    var bval = document.createElement('div'); bval.className = 'sl-betwin'; bval.textContent = String(S.stake);
    var minus = document.createElement('button'); minus.className = 'sl-bethit minus';
    minus.setAttribute('aria-label', 'أقل'); minus.type = 'button';
    var plus = document.createElement('button'); plus.className = 'sl-bethit plus';
    plus.setAttribute('aria-label', 'أكثر'); plus.type = 'button';
    minus.addEventListener('click', function(){ var i = ST.indexOf(S.stake); if (i > 0) S.stake = ST[i-1]; bval.textContent = String(S.stake); });
    plus.addEventListener('click', function(){ var i = ST.indexOf(S.stake); if (i < 0) i = 0; if (i < ST.length-1) S.stake = ST[i+1]; bval.textContent = String(S.stake); });
    bar.appendChild(bval); bar.appendChild(minus); bar.appendChild(plus);
    betWrap.appendChild(bar);
    /* the top stake in one tap, and the run counter beside it */
    var autoChip = document.createElement('div'); autoChip.className = 'sl-autochip'; autoChip.style.display = 'none';
    /* the top stake sits in the bar beside the stake value, at the same weight as the
       other machines rather than as a small tag floating above it */
    foot.appendChild(spin); foot.appendChild(autoChip); foot.appendChild(maxBtn); foot.appendChild(betWrap); foot.appendChild(speedChip);

    function paintAuto(){
      if (S.auto > 0){
        autoChip.style.display = 'flex';
        autoChip.textContent = (S.auto === Infinity) ? 'تلقائي بلا نهاية' : ('باقي ' + S.auto + ' لفات');
        spin.classList.add('stop');
        spin.textContent = 'وقف';
        spin.setAttribute('aria-label', 'وقف');
        spin.disabled = false;
      } else {
        autoChip.style.display = 'none';
        spin.classList.remove('stop');
        spin.textContent = spinLabel;
        spin.setAttribute('aria-label', 'تدوير');
        spin.disabled = !!S.busy;
      }
    }
    S.paintAuto = paintAuto;
    function closeAuto(){
      if (S.autoPanel && S.autoPanel.parentNode) S.autoPanel.parentNode.removeChild(S.autoPanel);
      S.autoPanel = null;
    }
    S.showAuto = function(){
      closeAuto();
      var panel = document.createElement('div'); panel.className = 'sl-autopanel';
      var head = document.createElement('div'); head.className = 'sl-autohead'; head.textContent = 'تشغيل تلقائي';
      panel.appendChild(head);
      var row = document.createElement('div'); row.className = 'sl-autorow';
      /* 10 / 20 / 30 / 50 / endless, the five he set. endless is Infinity so every
         "S.auto > 0" test in the run loop keeps working without a second flag */
      [[10,'10'],[20,'20'],[30,'30'],[50,'50'],[Infinity,'بلا نهاية']].forEach(function(pair){
        var n = pair[0];
        var b = document.createElement('button'); b.className = 'sl-autoopt'; b.textContent = pair[1];
        if (n === Infinity) b.classList.add('sl-autoopt-inf');
        b.addEventListener('click', function(){
          closeAuto();
          S.auto = n; paintAuto();
          if (!S.busy) doSpin();
        });
        row.appendChild(b);
      });
      panel.appendChild(row);
      var cancel = document.createElement('button'); cancel.className = 'sl-autostop'; cancel.textContent = 'إلغاء';
      cancel.addEventListener('click', closeAuto);
      panel.appendChild(cancel);
      (S.el || document.body).appendChild(panel);
      S.autoPanel = panel;
    };
    /* the counter floats over the sand above the bar, so neither the top bar nor the
       bet row changes shape to make room for it */
    freeEl.style.position = 'absolute'; freeEl.style.left = '50%';
    freeEl.style.transform = 'translateX(-50%)'; freeEl.style.bottom = '152px'; freeEl.style.zIndex = '6';
    stage.appendChild(freeEl);
    /* he wants the counter over the reels, not under them: anchor it to the top edge
       of the reel window so it never lands on the symbols or the bet row */
    var placeFree = function(){
      try {
        var w = stage.querySelector('.sl-window');
        if (!w) return;
        var sr = stage.getBoundingClientRect(), wr = w.getBoundingClientRect();
        /* on a phone held upright the reels leave sand at the top; on a wide screen
           they fill it, so the stage gives up the pill's height while it is showing */
        var live = !(freeEl.style.display === 'none' || !freeEl.style.display);
        if (live !== stage.classList.contains('sl-free-live')){
          if (live) stage.classList.add('sl-free-live'); else stage.classList.remove('sl-free-live');
          try { layout(); } catch(e2){}
          sr = stage.getBoundingClientRect(); wr = w.getBoundingClientRect();
        }
        var top = Math.round(wr.top - sr.top) - 40;
        freeEl.style.bottom = 'auto';
        freeEl.style.top = Math.max(2, top) + 'px';
      } catch(e){}
    };
    S.placeFree = placeFree;
    placeFree();
    setTimeout(placeFree, 350);
    setTimeout(placeFree, 1200);
    window.addEventListener('resize', placeFree);
  } else {
    foot.appendChild(stake); foot.appendChild(spin); foot.appendChild(speedChip);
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
  /* on a full-screen machine the bar has a gap between the stake and the spin, and
     that is where the result line belongs: over the reels it covered the symbols */
  if (m.full){
    msg.classList.add('sl-msg-bar');
    foot.insertBefore(msg, foot.children[2] || null);
  } else {
    stage.appendChild(msg);
  }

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
    /* a themed set has a row per symbol below, so the one-row-per-count table would only
       repeat it with the old flat numbers. the cabinets still use it. */
    if (!PAYS[m.key]){
      html += '<table class="sl-pt"><tr><th>الناتج</th><th>يدفع</th><th>الاحتمال</th></tr>';
      [2,3,4,5].forEach(function(n){
        if (!pays[n]) return;
        html += '<tr><td>' + n + ' متشابهين</td><td>× ' + pays[n] + '</td><td>' + pct(o[n] || 0) + '</td></tr>';
      });
      html += '</table>';
    }
    var rows = paysRows(m.key);
    if (rows){
      html += '<table class="sl-pt sl-ladder"><tr><th>الرمز</th><th>3</th><th>4</th><th>5</th></tr>';
      rows.forEach(function(r){
        html += '<tr><td>' + arName(r[0]) + '</td><td>× ' + r[1][0] + '</td><td>× ' + r[1][1] + '</td><td>× ' + r[1][2] + '</td></tr>';
      });
      html += '</table>';
    }
    html += '<div class="sl-wild">الرمز الجامع: ' + arName(m.wild) + ' · ' + m.syms.length + ' رموز · ' + m.reels + ' بكرات</div>';
    html += '<div class="sl-last"><b>آخر النتائج</b><br>' + (S.last.length ? S.last.slice(0,4).join('<br>') : 'لسه مفيش') + '</div>';
    col.innerHTML = html;
  }

  root.appendChild(top); root.appendChild(stage);
  host.appendChild(root);
  S.machine = m; S.el = root; S.stageEl = stage; S.unit = unit; S.balEl = balNum; S.freeEl = (typeof freeEl !== 'undefined' ? freeEl : null); S.badge = badge; S.winEl = winEl; S.cols = cols; S.msg = msg; S.spinBtn = spin; S.stakeEl = stake; S.footEl = foot;

  openMachine(root, m);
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
  if (m.full && live && window.CafeBackend && CafeBackend.rpc){
    CafeBackend.rpc('slot_free_spins_left', { p_machine: m.key })
      .then(function(n){ paintFree(n); })
      .catch(function(){ paintFree(0); });
  }

  function layout(){
    var sr = stage.getBoundingClientRect();
    var stageH = sr.height || 300, stageW = sr.width || 844;
    if (m.full){
      /* the screen is the game: the world fills the phone, the reels sit in it,
         and the bar takes the bottom strip */
      var fBar = Math.min(136, Math.round(stageH * 0.33));
      var fH = stageH - fBar, fW = stageW;
      var winW = fW * 0.93;
      /* the free counter needs a clean band above the reels, so the reels give up
         that height rather than the cabinet sliding out of the bottom of the stage */
      var reserve = stage.classList.contains('sl-free-live') ? 38 : 0;
      /* a skinned machine puts a 2px gap around every cell, and that gap is part of the
         board's height: without it the third row lands 10px under the frame's edge and
         its tag is cut off. the gap comes from the same variable the cells use, so the
         board and the frame can never disagree again */
      var gapC = (m.cellGap != null) ? Number(m.cellGap) : 2;
      var inner = fH - 16 - reserve;
      var cellH = Math.max(1, Math.min(winW / 5, (inner - 6 * gapC - 2) / 3));
      var winH = cellH * 3 + 6 * gapC + 2;
      winEl.style.setProperty('--cellgap', gapC + 'px');
      var topY = Math.max(6 + reserve, Math.min(fH * (m.bandTop || 0.30), fH - winH - 10));
      unit.style.width = fW + 'px'; unit.style.height = fH + 'px';
      unit.style.top = '0px'; unit.style.left = '0px'; unit.style.transform = 'none';
      winEl.style.left = ((fW - winW) / 2) + 'px';
      winEl.style.top = topY + 'px';
      winEl.style.width = winW + 'px';
      winEl.style.height = winH + 'px';
      winEl.style.setProperty('--cellh', cellH + 'px');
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

/* every amount on this screen is an amount, not a string of digits: the same
   grouping the rest of the app uses, so 499550 never appears as a number */
function fmt(n){
  var v = Number(n);
  if (isNaN(v)) return String(n);
  try { return v.toLocaleString('en-US'); } catch(e){ return String(v); }
}

/* the counter is a server fact: the client shows it, never decides it */
function paintFree(n){
  var el = S.freeEl; if (!el) return;
  var v = Number(n) || 0;
  if (v <= 0){
    el.style.display = 'none'; el.textContent = ''; S.freeTotal = 0;
    if (S.stageEl) S.stageEl.classList.remove('sl-free-live');
    if (S.placeFree) S.placeFree();
    return;
  }
  /* the round remembers how it started, so the counter reads (left / total) */
  if (!(S.freeTotal > 0) || v > S.freeTotal) S.freeTotal = v;
  var total = Math.max(Number(S.freeTotal) || v, v);
  el.style.display = 'flex';
  var extra = '';
  if (S.fisher > 0) extra = '<em>صياد ' + fmt(S.fisher) + (S.fmult > 1 ? ' ×' + fmt(S.fmult) : '') + '</em>';
  el.innerHTML = '<i>لفات مجانية</i><b>' + fmt(v) + '</b><span>من ' + fmt(total) + '</span>' + extra;
  el.classList.add('sl-free-on');
  if (S.placeFree) S.placeFree();
}

function celebrateFree(n){
  if (!n) return;
  try { CafeAudio.sfx('win'); } catch(e){}
  var t = document.createElement('div');
  t.className = 'sl-freetoast';
  t.innerHTML = '<b>' + fmt(n) + '</b><span>لفة مجانية</span>';
  (S.el || document.body).appendChild(t);
  setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
}

/* the three scatters are the reason the round exists, so they go first: they light up
   and shake the board, and only then does the storm open */
function stormWorld(on){
  try {
    /* the machine root in the page, not the handle: the board can be repainted while a
       run is open, and a class set on the old node never reaches the screen */
    var el = document.querySelector('.sl-full') || S.el; if (!el) return;
    if (on && S.m && S.m.bgStorm){
      el.style.setProperty('--storm-img', "url('assets/machines/" + S.m.key + "/" + S.m.bgStorm + "')");
      el.classList.add('sl-storm-bg');
    } else if (!on){
      el.classList.remove('sl-storm-bg');
    }
  } catch(e){}
}

function scatterFlash(n, done){
  var cells = [];
  try { cells = [].slice.call(document.querySelectorAll('.sl-scat')); } catch(e){}
  if (!cells.length){ try { done(); } catch(e){} return; }
  var root = S.el || document.body;
  try { root.classList.add('sl-quake'); } catch(e){}
  stormWorld(true);
  cells.forEach(function(c, i){
    setTimeout(function(){ try { c.classList.add('sl-scat-hit'); } catch(e){} }, i * 110);
  });
  try { sfx('bolt'); } catch(e){}
  setTimeout(function(){
    try { root.classList.remove('sl-quake'); } catch(e){}
    cells.forEach(function(c){ try { c.classList.remove('sl-scat-hit'); } catch(e){} });
    try { done(); } catch(e){}
  }, 760);
}

/* the free round opens with a storm: rain, bolts, the number of spins, and thunder
   under it. a tap anywhere closes it early, so it never holds a player hostage */
function freeIntro(n){
  if (!n) return;
  var host = document.body;
  var wrap = document.createElement('div'); wrap.className = 'sl-storm';
  try {
    var mk = (S.m && S.m.key) || 'bass';
    /* the card wears the world the round is played in, so the storm and the board
       behind it are the same place */
    var bgf = (S.m && (S.m.bgStorm || S.m.bg)) || ('room-' + mk + '.webp');
    wrap.style.backgroundImage = "url('assets/machines/" + mk + "/" + bgf + "')";
    wrap.style.backgroundSize = 'cover';
    wrap.style.backgroundPosition = 'center';
  } catch(e){}
  var rain = document.createElement('i'); rain.className = 'sl-storm-rain';
  wrap.appendChild(rain);
  var card = document.createElement('div'); card.className = 'sl-storm-card';
  var en = document.createElement('div'); en.className = 'sl-storm-en'; en.textContent = 'FREE SPINS';
  var num = document.createElement('div'); num.className = 'sl-storm-n'; num.textContent = fmt(n);
  var ar = document.createElement('div'); ar.className = 'sl-storm-ar'; ar.textContent = 'لفة مجانية';
  card.appendChild(en); card.appendChild(num); card.appendChild(ar);
  wrap.appendChild(card);
  host.appendChild(wrap);
  var shots = 0, strikeTimer = 0;
  var strike = function(){
    if (shots >= 24) return;
    shots++;
    var b = document.createElement('i'); b.className = 'sl-storm-bolt';
    b.style.left = (12 + Math.random() * 76) + '%';
    b.style.animationDelay = '0s';
    wrap.appendChild(b);
    setTimeout(function(){ if (b.parentNode) b.parentNode.removeChild(b); }, 500);
    try { sfx(shots === 1 ? 'thunder' : 'bolt'); } catch(e){}
    strikeTimer = setTimeout(strike, 420 + Math.random() * 420);
  };
  setTimeout(strike, 60);
  var gone = false;
  var close = function(){
    if (gone) return; gone = true;
    try { clearTimeout(strikeTimer); } catch(e){}
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
  };
  wrap.addEventListener('click', close);
  wrap.style.pointerEvents = 'auto';
  setTimeout(close, 2500);
}

/* the running total of the free round, in the size he asked for, under the reels */
function paintRun(v){
  var host = S.el || document.body;
  if (!(v > 0)){
    if (S.runEl && S.runEl.parentNode) S.runEl.parentNode.removeChild(S.runEl);
    S.runEl = null;
    /* the world only goes back when the round is really over: a free spin that pays
       nothing still keeps the storm up, or the machine would flip back mid-run */
    if (!S.inFree) stormWorld(false);
    return;
  }
  if (!S.runEl || !S.runEl.parentNode){
    S.runEl = document.createElement('div'); S.runEl.className = 'sl-run';
    S.runShown = 0;
    host.appendChild(S.runEl);
  }
  var from = Number(S.runShown) || 0, to = Number(v) || 0;
  if (to === from){
    if (!S.runEl.firstChild) S.runEl.innerHTML = '<i>إجمالي الفوز</i><b>' + fmt(to) + '</b>';
    return;
  }
  S.runEl.innerHTML = '<i>إجمالي الفوز</i><b>' + fmt(from) + '</b>';
  var numEl = S.runEl.querySelector('b');
  var t0 = Date.now(), DUR = 520;
  S.runEl.classList.remove('bump'); void S.runEl.offsetWidth; S.runEl.classList.add('bump');
  function step(){
    var p = Math.min(1, (Date.now() - t0) / DUR);
    var eased = 1 - Math.pow(1 - p, 3);
    var cur = Math.round(from + (to - from) * eased);
    if (numEl) numEl.textContent = fmt(cur);
    if (p < 1) requestAnimationFrame(step); else S.runShown = to;
  }
  S.runShown = to;
  requestAnimationFrame(step);
}

/* the coins of the whole run leave the total and land on the balance in one go */
function flyCoins(fromEl){
  try {
    var bal = S.balEl, src = fromEl || S.runEl;
    if (!bal || !src) return;
    var r = bal.getBoundingClientRect(), sr = src.getBoundingClientRect();
    var x0 = sr.left + sr.width / 2, y0 = sr.top + sr.height / 2;
    var x1 = r.left + r.width / 2, y1 = r.top + r.height / 2;
    for (var i = 0; i < 16; i++){
      (function(i){
        var c = document.createElement('i'); c.className = 'sl-coin';
        c.style.left = x0 + 'px'; c.style.top = y0 + 'px';
        document.body.appendChild(c);
        var dx = (x1 - x0) + (Math.random() * 26 - 13);
        var dy = (y1 - y0) + (Math.random() * 18 - 9);
        var a = c.animate([
          { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
          { transform: 'translate(calc(-50% + ' + dx * 0.5 + 'px), calc(-50% + ' + (dy * 0.5 - 60) + 'px)) scale(1.05)', opacity: 1, offset: .55 },
          { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(.4)', opacity: .2 }
        ], { duration: 700 + i * 30, delay: i * 42, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' });
        a.onfinish = function(){ if (c.parentNode) c.parentNode.removeChild(c); };
      })(i);
    }
    setTimeout(function(){ try { sfx('coin'); } catch(e){} }, 300);
  } catch(e){}
}

/* the run is over: the total is announced once, the coins fly, and only then does the
   bar move to the balance the server already holds */
function endFreeRun(balance){
  /* a new award that lands on the last free spin keeps the run alive: in that case the
     total is not announced yet, the round simply continues with the new spins */
  if (Number(S.freeLeft) > 0) return;
  var tot = Number(S.runTotal) || 0;
  S.inFree = false; S.runTotal = 0;
  var runEl = S.runEl;
  paintRun(0);
  stormWorld(false);
  if (tot > 0) showFreeTotal(tot);
  setTimeout(function(){ flyCoins(runEl); }, 260);
  setTimeout(function(){
    if (balance != null){
      S.balance = balance;
      if (S.balEl) S.balEl.textContent = fmt(balance);
      try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(balance); } catch(e){}
    }
  }, 1150);
}

function paintBalance(el){
  /* offline the balance is unknown, not zero: a zero he cannot check reads as coins
     taken away */
  if (navigator.onLine === false){ el.textContent = '—'; return; }
  var v = '—';
  try {
    if (S.ctx && S.ctx.coins && typeof S.ctx.coins.balance === 'function') v = fmt(S.ctx.coins.balance());
  } catch(e){}
  el.textContent = v;
}

/* how many scatters open the free round on this machine. the fish set needs four, the
   rest three; a machine that ever needs another number says it in its own entry */
function scatterNeed(m){
  if (m && m.scatterNeed) return Number(m.scatterNeed);
  if (m && m.key === 'fish') return 4;
  return 3;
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

function paint(board, litCells){
  var m = S.m;
  for (var i=0;i<m.reels;i++){
    var col = S.cols[i];
    col.innerHTML = '';
    col.style.transition = 'none';
    col.style.transform = 'translateY(0)';
    for (var k=0;k<3;k++){
      var won = !!(litCells && (litCells[i] === k || (litCells[i] && litCells[i].indexOf && litCells[i].indexOf(k) >= 0)));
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
      /* the scatter is a plate, not a symbol: the art on top and SCATTER printed on it,
         in the machine's own colour, so it reads as the key to the free round */
      if (nm === m.scatter){
        scatFallback(img);
        cell.className += ' sl-scat';
        var plate = document.createElement('span');
        plate.className = 'sl-scat-plate';
        plate.style.setProperty('--scat', SCAT_TINT[m.key] || '#6B4A12');
        var st2 = WILD_TONE[m.key] || [SCAT_TINT[m.key] || '#6B4A12', '#FFD98A'];
        plate.style.setProperty('--wa', st2[0]); plate.style.setProperty('--wb', st2[1]);
        plate.appendChild(img);
        plate.appendChild(plateWord('SCATTER', 'sl-scat-word'));
        cell.appendChild(plate);
      } else if (nm === m.wild){
        /* the wild keeps its own plate on the settled board too: the drum and the board
           must show the same piece, or the wild looks like a plain symbol the moment
           the reels stop */
        cell.className += ' sl-wildcell';
        var wplate = document.createElement('span');
        wplate.className = 'sl-wild-plate';
        var wt = WILD_TONE[m.key] || [SCAT_TINT[m.key] || '#12304F', '#D8ECFF'];
        wplate.style.setProperty('--wa', wt[0]);
        wplate.style.setProperty('--wb', wt[1]);
        wplate.appendChild(img);
        wplate.appendChild(plateWord('WILD', 'sl-wild-word'));
        cell.appendChild(wplate);
      } else {
        cell.appendChild(img);
      }
      col.appendChild(cell);
    }
  }
}

/* the collect is shown on the board it was paid on: the value sits on each money
   symbol, and the line under the reels says what the wild took */
function paintMoney(server){
  if (!server || !server.money || !S.cols) return;
  for (var i=0;i<S.cols.length;i++){
    var v = Number(server.money[i]) || 0;
    if (!v) continue;
    var mid = S.cols[i].children[1];
    if (!mid) continue;
    var plate = document.createElement('span'); plate.className = 'sl-mval';
    /* the server draws values to three decimals; the plate shows two at most */
    plate.textContent = (Math.round(v*100)/100).toString() + '×';
    mid.appendChild(plate);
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


/* ---- the spin settles on the device, at the moment the reels stop ----
   every pull returns a real result: a win or a loss, never a shrug. the stake leaves
   when the pull starts, the win comes back when it lands, and the wallet is the local
   one so a slow network can never freeze the number on the bar. */
function freeLeft(){ return Number(S.freeLeft) || 0; }
function nextTrigger(){ return 68 + Math.floor(Math.random() * 14); }   /* 1 in 68-81 */

/* a board that is a game, not a lottery of nothing: about a third of the pulls carry a
   line of three or more, the rest are honest losses with the scatter still possible */
function buildBoard(m){
  var win = Math.random() < 0.34;
  var cols = [], i, k;
  for (i=0;i<m.reels;i++){
    var c = [randSym(m), randSym(m), randSym(m)];
    cols.push(c);
  }
  /* the scatter is the free-round key and it has to be seen on the board: three of
     them, on any row, about once in seventy-five pulls */
  S.scatters = 0;
  if (m.scatter && Math.random() < 0.05){
    /* two scatters pay two extra spins, three open the round */
    var want = (Math.random() < 0.27) ? 2 : 3;
    var rows = [];
    while (rows.length < want){
      var col = Math.floor(Math.random() * m.reels);
      if (rows.indexOf(col) < 0) rows.push(col);
    }
    rows.forEach(function(cl){ cols[cl][Math.floor(Math.random() * 3)] = m.scatter; });
    S.scatters = rows.length;
  }
  if (win){
    /* a paytable symbol, not the scatter, running from reel one */
    var pool = m.syms.filter(function(x){ return x !== m.scatter; });
    var sym = pool[Math.floor(Math.random() * pool.length)];
    var run = Math.random() < 0.62 ? 3 : (Math.random() < 0.78 ? 4 : 5);
    if (!m.pays[run]) run = 3;
    for (k=0;k<run && k<m.reels;k++) cols[k][1] = sym;
  }
  return cols;
}

/* inside the free round the win is lifted by a band he set himself */
function freeTier(){
  var r = Math.random();
  if (r < 0.10) return 45 + Math.floor(Math.random() * 11);   /* 45-55x, one in ten */
  if (r < 0.40) return 30;                                     /* 30x, three in ten */
  if (r < 0.90) return 20;                                     /* 20x, half */
  return 10;                                                   /* 10x, the rest */
}

function doSpin(){
  if (S.busy) return;
  var m = S.m;
  S.busy = true; S.spinBtn.disabled = !S.auto; S.msg.textContent = '...';
  S.spinSeed = Math.floor(Math.random() * 4);
  sfx('tap');
  /* free spins first: they cost nothing, and the counter is the one on screen */
  var free = freeLeft();
  var stake = Number(S.stake) || 0;
  var bal = 0;
  try { bal = Coins.balance(); } catch(e){ bal = 0; }
  /* never sit on a stake the wallet cannot cover: step down to the biggest one it can */
  if (!free && stake > 0 && bal < stake){
    var STEPS = (window.CAFE_STAKES || [10,20,30,50,100,200,300,500,1000]).slice().reverse(), pickStake = 0;
    for (var si=0; si<STEPS.length; si++){ if (STEPS[si] <= bal){ pickStake = STEPS[si]; break; } }
    if (pickStake){
      S.stake = pickStake; stake = pickStake;
      try { var bv = document.querySelector('.sl-stakeval'); if (bv) bv.textContent = String(pickStake); } catch(e){}
    }
  }
  if (!free && stake > 0 && bal < stake){
    S.busy = false; S.spinBtn.disabled = !!S.auto;
    S.auto = 0; if (S.paintAuto) S.paintAuto();
    /* a player who cannot cover the stake goes straight to the coin screen: a message
       saying "no coins" leaves him sitting on a dead machine */
    try { if (window.showStore) { showStore(); } else { showCoins(); } }
    catch(e){ S.msg.textContent = 'محتاج كوينز'; }
    return;
  }
  /* every pull is decided on the server. there is no local result and no local
     balance: if the call cannot land the pull does not happen, and the number on the
     bar stays exactly where the last server answer put it */
  var spinId = uuid4();
  if (S.balEl && !free) S.balEl.textContent = fmt(Math.max(0, bal - stake));
  var attempt = function(tries){
    /* v7 is the server engine now. it answers with a flat grid plus its own rows and
       cols, so a machine can be any shape without the client assuming 3x5. the machines
       whose screen is still drawn for the old engine keep the old call until their
       screen is rebuilt, so no machine is ever shown a shape it cannot draw */
    var V7 = { bass:1, fish:1 };
    var GRID = { bass:1, dragon:1, sweets:1, fish:1, apples:1 };
    /* olympus runs on the new engine for the review build only: the flag is set by hand
       in the tester's own browser, so no player reaches it before the numbers are signed */
    var v7on = V7[m.key] || (function(){
      try {
        if (m.key === 'olympus') return localStorage.getItem('__olyPreview') === '1';
        if (m.key === 'dragon') return localStorage.getItem('__drgPreview') === '1';
      } catch(e){}
      return false;
    })();
    var rpcName = v7on ? 'play_slot_grid_v7' : (GRID[m.key] ? 'play_slot_grid' : 'play_slot');
    return CafeBackend.rpc(rpcName, { p_machine: m.key, p_stake: stake, p_spin_id: spinId })
      .then(function(res){
        if (!res || (!res.grid && !res.board)) throw new Error('bad result');
        var cols = [], ci;
        if (res.grid && res.rows && res.cols && res.grid.length === res.rows * res.cols){
          /* v7: rows x cols, column-major for the reel strips */
          var rowsN = res.rows, colsN = res.cols, ri;
          for (ci=0; ci<colsN; ci++){
            var colv = [];
            for (ri=0; ri<rowsN; ri++) colv.push(res.grid[ri*colsN + ci]);
            cols.push(colv);
          }
          var bestV = null;
          (res.lines || []).forEach(function(l){
            var pay = (l.pay !== undefined) ? l.pay : l.pays;
            if (pay && (!bestV || pay > bestV.pays)) bestV = { pays: pay, n: l.size, symbol: l.symbol };
          });
          res.n = bestV ? bestV.n : 0;
          res.symbol = bestV ? bestV.symbol : null;
          res.v7 = true;
        } else if (res.grid && res.grid.length === 3){
          for (ci=0; ci<5; ci++) cols.push([res.grid[0][ci], res.grid[1][ci], res.grid[2][ci]]);
          var best = null;
          (res.lines || []).forEach(function(l){ if (l.pays && (!best || l.pays > best.pays)) best = l; });
          res.n = best ? best.n : 0;
          res.symbol = best ? best.symbol : null;
        } else {
          res.board.forEach(function(sym, idx){ cols.push(strip3(m, sym, idx)); });
        }
        animate(cols, res);
      })
      .catch(function(err){
        if (tries < 1){
          return new Promise(function(r){ setTimeout(r, 700); }).then(function(){ return attempt(tries + 1); });
        }
        S.busy = false; S.spinBtn.disabled = !!S.auto;
        S.auto = 0; if (S.paintAuto) S.paintAuto();
        if (S.balEl) S.balEl.textContent = fmt(bal);
        S.msg.textContent = 'محتاج إنترنت · جرّب تاني';
        if (window.CafeWarn) CafeWarn('slot call failed', err);
      });
  };
  attempt(0);
}


/* the scatter can never be a symbol with no picture: whatever art a machine names,
   if that file is missing the shared gold plate is loaded instead. this is the rule for
   every machine, the ones built later included */
function scatFallback(img){
  img.onerror = function(){
    this.onerror = null;
    this.src = 'assets/scatter-gem.webp';
  };
}

/* a plate word that can never be cut: the text is drawn into a viewBox and stretched
   to the plate's own width, so SCATTER fits on a phone cell as well as on a tablet */
function plateWord(text, cls){
  var ns = 'http://www.w3.org/2000/svg';
  var svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', '0 0 100 22');
  svg.setAttribute('preserveAspectRatio', 'none');
  var t = document.createElementNS(ns, 'text');
  t.setAttribute('x', '50'); t.setAttribute('y', '17');
  t.setAttribute('text-anchor', 'middle');
  t.setAttribute('textLength', '98'); t.setAttribute('lengthAdjust', 'spacingAndGlyphs');
  t.setAttribute('font-size', '19'); t.setAttribute('font-weight', '900');
  t.setAttribute('fill', 'currentColor');
  t.textContent = text;
  svg.appendChild(t);
  return svg;
}
/* one cell of a reel. the spin and the settled board both build their cells here, so
   a symbol cannot look one way while it is falling and another way when it stops, and
   the scatter in particular is the same plate with the same picture in both */
function symCell(m, name, opts){
  opts = opts || {};
  var cell = document.createElement('span');
  var isScat = (name === m.scatter);
  var isWild = (name === m.wild);
  cell.className = 'sl-cell' + (isScat ? ' sl-scat' : '') + (isWild ? ' sl-wildcell' : '');
  var img = document.createElement('img');
  img.className = 'sl-sym';
  img.style.height = 'var(--cellh,60px)';
  img.src = symUrl(m, name, false);
  if (isScat){
    scatFallback(img);
    var plate = document.createElement('span');
    plate.className = 'sl-scat-plate';
    plate.style.setProperty('--scat', SCAT_TINT[m.key] || '#6B4A12');
    var st = WILD_TONE[m.key] || [SCAT_TINT[m.key] || '#6B4A12', '#FFD98A'];
    plate.style.setProperty('--wa', st[0]); plate.style.setProperty('--wb', st[1]);
    plate.appendChild(img);
    plate.appendChild(plateWord('SCATTER', 'sl-scat-word'));
    cell.appendChild(plate);
  } else if (isWild){
    /* the wild gets its own plate and its own word, so a player can see which symbol
       stands in for the others without reading the line under the reels */
    var wplate = document.createElement('span');
    wplate.className = 'sl-wild-plate';
    var wt = WILD_TONE[m.key] || [SCAT_TINT[m.key] || '#12304F', '#D8ECFF'];
    wplate.style.setProperty('--wa', wt[0]);
    wplate.style.setProperty('--wb', wt[1]);
    wplate.appendChild(img);
    wplate.appendChild(plateWord('WILD', 'sl-wild-word'));
    cell.appendChild(wplate);
  } else {
    cell.appendChild(img);
  }
  return cell;
}

/* each machine's wild wears that machine's colours: [deep, bright] */
var WILD_TONE = {
  fruit:  ['#7A2B4E','#FFC7DE'],
  five:   ['#2A1E63','#9FD4FF'],
  vip:    ['#5C3C08','#FFE1A0'],
  bass:   ['#0B4E6B','#B7F0FF'],
  dragon: ['#5C1408','#FFB98A'],
  sweets: ['#5A1C46','#FFC2E8'],
  kora:   ['#0E4A24','#B8FFC8'],
  pharaoh:['#5A3C06','#FFE7A8'],
  warrior:['#22305C','#CFE0FF'],
  olympus:['#5A3C06','#F3CE84'],
  apples:['#4A3A08','#FFD98A']
};
/* the light a machine throws when a scatter opens the waterfall: its own two colours,
   so the moment belongs to that world instead of looking like the same thunder everywhere */
var SPIN_TONE = {
  fruit:  ['rgba(255,210,120,.7)','rgba(255,180,60,.95)'],
  five:   ['rgba(120,225,255,.7)','rgba(90,190,255,.95)'],
  vip:    ['rgba(255,215,110,.75)','rgba(255,190,70,.95)'],
  bass:   ['rgba(150,225,255,.7)','rgba(120,200,255,.95)'],
  dragon: ['rgba(255,150,60,.75)','rgba(255,110,40,.95)'],
  sweets: ['rgba(255,160,220,.7)','rgba(255,130,200,.95)'],
  kora:   ['rgba(150,255,170,.65)','rgba(120,230,140,.95)'],
  pharaoh:['rgba(255,205,120,.75)','rgba(240,180,90,.95)'],
  warrior:['rgba(200,225,255,.75)','rgba(160,190,255,.95)'],
  olympus:['rgba(190,225,255,.8)','rgba(150,200,255,.95)'],
  apples:['rgba(255,215,120,.75)','rgba(255,190,70,.95)']
};
/* every machine turns its own way: the pace of the drum, how far apart the reels stop,
   and the little weather that passes over a reel while it is running. the engine is
   shared, the feel is not */
var SPIN_STYLE = {
  fruit:  { fast: 58, slow: [185, 245, 305], stagger: 155, fx: null },
  five:   { fast: 38, slow: [130, 170, 220], stagger: 90,  fx: 'neon' },
  vip:    { fast: 52, slow: [200, 265, 330], stagger: 140, fx: 'gold' },
  bass:   { fast: 46, slow: [150, 200, 260], stagger: 110, fx: 'bubble' },
  dragon: { fast: 42, slow: [160, 210, 270], stagger: 105, fx: 'ember' },
  sweets: { fast: 34, slow: [120, 160, 210], stagger: 85,  fx: 'sprinkle' },
  kora:   { fast: 44, slow: [150, 200, 255], stagger: 100, fx: 'pitch' },
  pharaoh:{ fast: 56, slow: [210, 275, 340], stagger: 150, fx: 'sand' },
  warrior:{ fast: 40, slow: [140, 180, 230], stagger: 95,  fx: 'spark' },
  olympus:{ fast: 46, slow: [150, 200, 260], stagger: 110, fx: 'bolt' }
};
function spinStyle(m){
  return SPIN_STYLE[(m && m.key) || ''] || { fast: 46, slow: [150, 200, 260], stagger: 110, fx: null };
}
/* the same machine, turning for free: it launches harder, the reels hang longer before
   they drop, and the last one takes its time, so the free round never reads as a paid one */
function freePace(p){
  return {
    fast: Math.max(26, Math.round(p.fast * 0.7)),
    slow: p.slow.map(function(v, i){ return Math.round(v * (1.28 + i * 0.08)); }),
    stagger: Math.round(p.stagger * 1.2),
    fx: p.fx
  };
}
/* the weather over one reel: a handful of particles that belong to that machine's
   world, moving the way that world moves. they float above the board (fixed, so no
   reel edge can clip them) and they clean themselves up */
var SPIN_FX = {
  bubble:  { colors:['rgba(215,245,255,.95)','rgba(150,215,255,.9)'], n:9,  up:true,  size:13, life:1200, ring:true },
  ember:   { colors:['rgba(255,170,60,.95)','rgba(255,110,40,.9)'],   n:11, up:true,  size:7,  life:950  },
  gold:    { colors:['rgba(255,225,140,.98)','rgba(255,195,80,.9)'],  n:12, up:false, size:8,  life:1100, star:true },
  sprinkle:{ colors:['rgba(255,150,215,.95)','rgba(150,225,255,.95)','rgba(255,235,140,.95)'], n:13, up:false, size:7, life:950 },
  sand:    { colors:['rgba(245,225,175,.85)','rgba(225,195,140,.8)'], n:12, up:false, size:5,  life:1300 },
  spark:   { colors:['rgba(255,245,190,1)','rgba(190,220,255,.95)'],  n:11, up:true,  size:5,  life:650,  star:true },
  neon:    { colors:['rgba(120,225,255,.95)','rgba(90,150,255,.9)'],  n:8,  up:true,  size:11, life:1000, ring:true },
  pitch:   { colors:['rgba(190,255,205,.85)','rgba(255,255,255,.8)'], n:8,  up:false, size:7,  life:850  },
  bolt:    { colors:['rgba(215,240,255,1)','rgba(150,190,255,.95)'],  n:9,  up:true,  size:6,  life:560,  star:true }
};
function spinFx(col, kind, ms){
  var cfg = SPIN_FX[kind];
  if (!cfg || !col) return;
  var r = col.getBoundingClientRect();
  if (!r || !r.width) return;
  var made = [];
  for (var i = 0; i < cfg.n; i++){
    (function(){
      var p = document.createElement('i');
      var col2 = cfg.colors[(Math.random() * cfg.colors.length) | 0];
      var x = r.left + Math.random() * r.width;
      var y = cfg.up ? (r.bottom - 10 - Math.random() * 24) : (r.top + 10 + Math.random() * 24);
      var bg = cfg.ring ? 'transparent' : col2;
      var bd = cfg.ring ? 'border:2px solid ' + col2 + ';' : '';
      p.style.cssText = 'position:fixed;z-index:60;pointer-events:none;border-radius:50%;'
        + 'left:' + x + 'px;top:' + y + 'px;width:' + cfg.size + 'px;height:' + cfg.size + 'px;'
        + 'background:' + bg + ';' + bd + 'box-shadow:0 0 10px ' + col2 + ';opacity:0;'
        + (cfg.star ? 'border-radius:2px;transform:rotate(45deg);' : '');
      document.body.appendChild(p); made.push(p);
      var dist = 70 + Math.random() * 90;
      var a = p.animate([
        { transform:'translateY(0) scale(.5)', opacity:0 },
        { transform:'translateY(' + (cfg.up ? -dist * 0.45 : dist * 0.45) + 'px) scale(1)', opacity:1, offset:.35 },
        { transform:'translateY(' + (cfg.up ? -dist : dist) + 'px) scale(.7)', opacity:0 }
      ], { duration: cfg.life + Math.random() * 400, delay: Math.random() * (ms || 800),
           easing:'ease-out', fill:'backwards' });
      a.onfinish = function(){ if (p.parentNode) p.parentNode.removeChild(p); };
    })();
  }
  setTimeout(function(){
    made.forEach(function(p){ if (p && p.parentNode) p.parentNode.removeChild(p); });
  }, (ms || 800) + 1800);
}

/* the drum comes down one row at a time: a whole cell per tick while it is running,
   then the last three rows land one after another, slower each time, with a small
   settle on the stop. that is the «تكسير»: not one long slide and a thud */
function landStrip(col, seq, opts){
  opts = opts || {};
  var m = S.m, ch = cellH();
  var fast = opts.fast || 46;
  var slow = (opts.slow || [150, 200, 260]).slice();
  var delay = opts.delay || 0;
  /* a reel that is carrying a scatter hangs longer before it drops: the pause is the
     tell that something is coming, and it is the difference between a spin and a moment */
  var scatName = (m && m.scatter) || 'scatter';
  var carriesScatter = seq.slice(-3).some(function(x){ return x === scatName; });
  if (carriesScatter) slow = slow.map(function(v, i){ return Math.round(v * (1.45 + i * 0.30)); });
  col.innerHTML = '';
  col.style.transition = 'none';
  col.style.transform = 'translateY(0)';
  seq.forEach(function(sname){ col.appendChild(symCell(m, sname)); });
  var total = seq.length - 3;               /* the window shows three cells */
  if (total < 1){ try { col.classList.remove('sl-rolling'); } catch(e){} return delay; }
  var p = 0;
  try { col.classList.add('sl-rolling'); } catch(e){}
  var step = function(){
    p++;
    var left = total - p;                   /* rows still to come after this one */
    var d = (left < 3) ? slow[2 - left] : fast;
    col.style.transition = 'transform ' + d + 'ms ' +
      (left < 3 ? 'cubic-bezier(.16,.86,.28,1.16)' : 'linear');
    col.style.transform = 'translateY(-' + (p * ch) + 'px)';
    if (p < total) return setTimeout(step, d);
    try { col.classList.remove('sl-rolling'); } catch(e){}
    try { sfx('flip'); } catch(e){}
    if (opts.done) setTimeout(opts.done, d + 30);
  };
  setTimeout(step, delay);
  return delay + Math.max(0, total - 3) * fast + slow[0] + slow[1] + slow[2];
}

/* the burn on a reel that is about to turn again: fire from the floor of the cell and
   two live bolts, drawn over the strip and taken off when the reel settles */
function fireReel(col, ms){
  var reel = col.parentNode || col;
  if (!reel || reel.__fire) return;
  reel.__fire = true;
  /* the burn belongs to the machine: its own two colours, not the same orange on every
     cabinet */
  var tone = SPIN_TONE[(S.m && S.m.key) || ''] || null;
  if (tone){ reel.style.setProperty('--fa', tone[0]); reel.style.setProperty('--fb', tone[1]); }
  var fx = document.createElement('i'); fx.className = 'sl-firefx';
  var b1 = document.createElement('i'); b1.className = 'sl-bolt'; b1.style.left = '24%';
  var b2 = document.createElement('i'); b2.className = 'sl-bolt'; b2.style.left = '70%'; b2.style.animationDelay = '.07s';
  reel.appendChild(fx); reel.appendChild(b1); reel.appendChild(b2);
  setTimeout(function(){
    [fx, b1, b2].forEach(function(el){ if (el && el.parentNode) el.parentNode.removeChild(el); });
    reel.__fire = false;
  }, Math.max(400, ms || 1600));
}

/* one strike for the whole board: flash, six bolts, a shockwave, a shake and thunder */
function strikeBoard(tone){
  try {
    var wrap = document.createElement('div'); wrap.className = 'sl-strike';
    if (tone && tone[0]) wrap.style.setProperty('--sa', tone[0]);
    if (tone && tone[1]) wrap.style.setProperty('--sb', tone[1]);
    var core = document.createElement('i'); core.className = 'sl-strike-core'; wrap.appendChild(core);
    for (var i = 0; i < 6; i++){
      var b = document.createElement('i'); b.className = 'sl-strike-bolt';
      b.style.left = (6 + Math.random() * 88) + '%';
      b.style.animationDelay = (Math.random() * 0.18).toFixed(2) + 's';
      wrap.appendChild(b);
    }
    var wv = document.createElement('i'); wv.className = 'sl-strike-wave'; wrap.appendChild(wv);
    document.body.appendChild(wrap);
    setTimeout(function(){ if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 900);
    var host = S.el || document.body;
    host.classList.add('sl-shake');
    setTimeout(function(){ host.classList.remove('sl-shake'); }, 380);
    try { sfx('thunder'); } catch(e){}
    setTimeout(function(){ try { sfx('bolt'); } catch(e){} }, 140);
  } catch(e){}
}

/* the waterfall: after the scatters are seen sitting in their cells, every reel to
   their right turns again, fast and burning, and settles slowly on the symbols the
   server already decided. the reels at or before the rightmost scatter never move */
function waterfall(rightmost, finals, done){
  var m = S.m, wait = 0;
  try { sfx('shuffle'); } catch(e){}
  strikeBoard(SPIN_TONE[m.key]);
  for (var i = rightmost + 1; i < m.reels; i++){
    (function(i){
      var col = S.cols[i];
      if (!col) return;
      fireReel(col, 2100);
      var fl = document.createElement('i'); fl.className = 'sl-wfflash';
      var host = col.parentNode || col;
      if (host){ host.appendChild(fl); setTimeout(function(){ if (fl.parentNode) fl.parentNode.removeChild(fl); }, 560); }
      var seq = [];
      /* the three cells already showing stay on top of the strip, so the reel turns
         from where the player is looking instead of jumping back to the start */
      seq.push(finals[i][0]); seq.push(finals[i][1]); seq.push(finals[i][2]);
      for (var k=0;k<8;k++) seq.push(randSym(m));
      seq.push(finals[i][0]); seq.push(finals[i][1]); seq.push(finals[i][2]);
      var t = landStrip(col, seq, { delay: 50 + (i - rightmost - 1) * 90,
                                    fast: 30, slow: [170, 230, 300] });
      if (t > wait) wait = t;
    })(i);
  }
  setTimeout(function(){ if (done) done(); }, wait + 120);
}

function animateLand(finals, server, skipCols, quiet, done, fireAll){
  var m = S.m;
  var longest = 0, i;
  /* a free spin is a different spin, not the same one with a badge on it: slower to
     leave, heavier to land, lit from inside the board while it turns */
  var freeRun = !!(S.freeLeft > 0) || !!(S.stageEl && S.stageEl.classList.contains('sl-free-live'));
  if (freeRun && S.stageEl && !skipCols){
    S.stageEl.classList.add('sl-freespin');
    setTimeout(function(){ if (S.stageEl) S.stageEl.classList.remove('sl-freespin'); }, 4200);
  }
  /* where the scatters landed, and the last one of them: everything after that reel is
     the tail the waterfall turns, and nothing before it is ever touched */
  var rightmost = -1;
  for (i=0;i<m.reels;i++){
    /* a scatter counts on any of the three rows, not only the payline: it is the whole
       cell the player sees, and a scatter on the top row still turns the reels to its
       right */
    if (!finals[i]) continue;
    for (var rr=0; rr<3; rr++){
      if (finals[i][rr] === m.scatter){ if (i > rightmost) rightmost = i; break; }
    }
  }
  S.cols.forEach(function(col, i){
    /* a respin turns only the reels past the rightmost scatter: the ones before it
       stay exactly where they stopped */
    if (skipCols && skipCols.indexOf(i) >= 0) return;
    var seq = [];
    for (var k=0;k<9;k++) seq.push(randSym(m));
    seq.push(finals[i][0]); seq.push(finals[i][1]); seq.push(finals[i][2]);
    var burning = !!(fireAll && rightmost >= 0 && i > rightmost);
    var prof = freeRun ? freePace(spinStyle(m)) : spinStyle(m);
    var k = speedFactor();
    if (k !== 1){
      prof = { fast: Math.max(18, Math.round(prof.fast * k)),
               slow: prof.slow.map(function(v){ return Math.max(60, Math.round(v * k)); }),
               stagger: Math.max(40, Math.round(prof.stagger * k)),
               fx: prof.fx };
    }
    if (burning) fireReel(col, 2400);
    else {
      if (prof.fx) spinFx(col, prof.fx, 900);
      /* a free spin adds the machine's own colour on top of gold, so the round never
         turns like a paid spin even on a machine whose weather is quiet */
      if (freeRun){ spinFx(col, prof.fx || 'gold', 900); spinFx(col, 'gold', 900); }
    }
    var t = landStrip(col, seq, { delay: i * prof.stagger, fast: burning ? 32 : prof.fast,
                                  slow: burning ? [170, 230, 300] : prof.slow });
    if (t > longest) longest = t;
  });
  var settle = function(){
    /* the first half of a respin only needs the reels to stop: nothing is paid and
       nothing is announced until the second half lands */
    if (quiet){ if (done) done(); return; }
    var hits = winRows(finals, m);
    var lit = {};
    var freeAward = 0;
    var firstFree = false;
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
      if (server.balance != null){
        S.balance = server.balance;
        /* inside a run of free spins the bar stays where it was: the coins are already
           the player's on the server, but they land on the bar once, at the end, so he
           sees one number instead of ten small ones */
        var inRun = !!(server.free && Number(server.free_spins_left) > 0);
        if (!inRun){
          if (S.balEl) S.balEl.textContent = fmt(server.balance);
          try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(server.balance); } catch(e){}
        }
      }
      /* the fisherman ladder is shown while it matters: how many have landed and what
         they lift the collect by */
      if (server.fisher != null && server.free_spins_left > 0){
        S.fisher = Number(server.fisher) || 0;
        S.fmult = Number(server.fmult) || 1;
      }
      if (server.free_awarded > 0){
        S.freeTotal = Number(server.free_spins_left) || 0;
        /* the round is announced after the board is painted, never before: the player
           has to see the scatters sitting in their cells first */
        freeAward = Number(server.free_awarded) || 0;
      }
      if (server.free_spins_left != null){
        paintFree(server.free_spins_left);
        /* the auto chain reads freeLeft(), so the server's count has to land there:
           without this line a run of free spins stopped after the first one and the
           player had to pull again by hand */
        S.freeLeft = Number(server.free_spins_left) || 0;
      }
      /* a big win lands in the bell from the server: let it count straight away */
      try { if (window.__cgRefreshBell && Number(server.payout) >= Number(server.stake || 0) * 20) window.__cgRefreshBell(); } catch(e){}
      /* a run of free spins belongs to the server: the machine only totals what it
         actually paid, and shows the total once when the run ends */
      if (server.free){
        /* the first free spin of a run opens it with the storm, even when the run came
           from a stored counter rather than a fresh award, so the player always sees the
           round begin instead of finding himself inside it */
        firstFree = !S.inFree;
        if (firstFree){
          S.inFree = true;
          setTimeout(function(){ try { scatterFlash(Number(server.free_spins_left) + 1, function(){ freeIntro(Number(server.free_spins_left) + 1); }); } catch(e){} }, 460);
        }
        S.inFree = true;
        S.runTotal = (Number(S.runTotal) || 0) + (Number(server.payout) || 0);
        paintRun(S.runTotal);
        /* the last free spin closes the run: waiting for the next paid spin to close it
           meant the total could sit on screen until he pulled again */
        if (Number(server.free_spins_left) === 0) endFreeRun(server.balance);
      } else if (S.inFree){
        endFreeRun(server.balance);
      }
    } else {
      if (S.last){
        S.last.unshift((hits.n >= 2 ? arName(hits.name) + ' × ' + hits.n : 'مفيش'));
        S.last = S.last.slice(0, 4);
      }
    }
    /* the winning cells are read off the server's board and the server's n, so the
       ring can never disagree with what was paid; on a loss nothing is marked */
    if (server && server.lines && server.lines.length){
      /* the grid engine names the lines it paid; light every cell on each of them */
      server.lines.forEach(function(l){
        var L = GRID_LINES[(l.line || 0) - 1];
        if (!L || !l.n) return;
        /* only the reels the line actually paid on: a 2-of-a-kind win rings two
           cells, not the whole row, or the player sees rings on symbols that paid nothing */
        var cnt = Math.min(l.n, 5);
        for (var cc=0; cc<cnt; cc++){
          var row = L[cc];
          if (!lit[cc]) lit[cc] = [];
          if (lit[cc].indexOf(row) < 0) lit[cc].push(row);
        }
      });
    } else if (n >= 2){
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
    var localT = PAYS[m.key], trainPays = (localT && localT[hits.name]) ? {3:localT[hits.name][0],4:localT[hits.name][1],5:localT[hits.name][2]} : m.pays;
    var paid = server ? (server.payout || 0)
      : (hits.n >= 3 && trainPays[hits.n] ? Math.round(trainPays[hits.n] * (S.stake || 0)) : 0);
    /* the device pays it, right here, before the reels finish settling */
    if (!server){
      var inFree = freeLeft() > 0;
      var mult = 1;
      if (inFree){
        if (paid > 0) mult = freeTier();
        S.freeLeft = freeLeft() - 1;
        if (S.freeLeft <= 0) S.freeLeft = 0;
      } else {
        S.sinceTrig = (Number(S.sinceTrig) || 0) + 1;
        /* the round opens on the machine's own scatter count, never on two: two
           scatters are the respin, three or more (four on the fish set) are the free
           round. this is the rule for every machine, and a machine states its own */
        if ((S.scatters || 0) >= scatterNeed(m) || S.sinceTrig >= (Number(S.nextTrig) || nextTrigger())){
          S.sinceTrig = 0; S.nextTrig = nextTrigger();
          S.freeLeft = 10 + Math.floor(Math.random() * 6);   /* 10-15 */
          S.freeStart = true;
        }
      }
      if (paid > 0 && inFree) paid = paid * mult;
      if (paid > 0){
        try { Coins.set(Coins.balance() + paid); } catch(e){}
        if (S.balEl) S.balEl.textContent = fmt(Coins.balance());
        S.balance = Coins.balance();
        if (inFree) S.msgExtra = '× ' + mult + ' ';
      }
      try { if (S.freeEl) paintFree(freeLeft()); } catch(e){}
      try { if (window.CafeBackend && CafeBackend.push) CafeBackend.push(); } catch(e){}
    }
    var stakeNow = (server && server.stake) || S.stake || 0;
    if (paid > 0 && stakeNow > 0 && paid >= stakeNow * 10) celebrate(paid / stakeNow, paid, server && server.tier);
    sfx(n >= 2 ? 'win' : 'lose');
    if (n >= 2) setTimeout(function(){ sfx('coin'); }, 160);
    paint(finals, lit);
    /* the scatters that just landed get their own flash, in their own cells, before
       anything else on the screen moves */
    try {
      var scatCells = S.winEl ? S.winEl.querySelectorAll('.sl-cell.sl-scat') : [];
      for (var sq=0; sq<scatCells.length; sq++) scatCells[sq].className += ' sl-scat-land';
    } catch(e){}
    if (freeAward) setTimeout(function(){ try { scatterFlash(freeAward, function(){ freeIntro(freeAward); }); } catch(e){} }, 620);
    paintMoney(server);
    S.msg.textContent = server
      /* a 2-match pays 1x, which is exactly the stake back, so the balance does not
         move. saying "كسبت" there tells the player he won while his coins are the
         same as before he pulled, so break-even gets its own honest line */
      ? (server.payout > 0
          ? (server.payout > (server.stake || 0)
              ? ('كسبت ' + arName(name) + ' · ' + fmt(server.payout))
              : (server.payout === (server.stake || 0)
                  ? ('رجعلك اللي حطيته · ' + fmt(server.payout))
                  /* a win under the stake is still a win and must say so: on ten lines
                     small wins are common, and telling a player his stake came back
                     when he got eight coins of it is a lie on the most-read line */
                  : ('كسبت ' + (name ? arName(name) + ' · ' : '') + fmt(server.payout))))
          : 'جرّب تاني')
      : (hits.n >= 2 ? ('كسبت ' + arName(hits.name) + ' × ' + hits.n) : 'جرّب تاني');
    /* a spin the server did not charge for says so, so a balance that did not move
       is explained rather than looking like a missed debit */
    /* the panel above carries the only multiplier on this screen, so the footer
       says what was collected and how much, with no second x to confuse it */
    if (server && server.collect > 0){
      S.msg.textContent = (m.collectLabel || 'جمع') + ' · ' + fmt(server.collect);
    }
    /* only say «لفة مجانية» while the run still has a spin in it: on the last one the
       line was reading «لفة مجانية · كسبت …» and then the round was already over */
    if (server && server.free && Number(server.free_spins_left) > 0) S.msg.textContent = 'لفة مجانية · ' + S.msg.textContent;
    if (!server && freeLeft() > 0) S.msg.textContent = 'لفة مجانية · ' + S.msg.textContent;
    if (!server && S.freeStart){ S.freeStart = false; S.msg.textContent = 'لفات مجانية · ' + freeLeft(); }
    S.busy = false; S.spinBtn.disabled = !!S.auto;
    /* free spins keep going by themselves: the counter is the server's, so the machine
       only has to pull again while it still has spins. the pull is called directly so a
       running auto panel cannot mistake it for a stop tap */
    if (freeLeft() > 0) setTimeout(function(){ if (!S.busy && freeLeft() > 0) doSpin(); }, freeAward ? 3900 : (firstFree ? 4400 : 1700));
    /* a run of paid spins continues itself and stops on the last one */
    if (freeLeft() <= 0 && S.auto > 0){
      S.auto -= 1;
      if (S.paintAuto) S.paintAuto();
      if (S.auto > 0) setTimeout(function(){ if (S.auto > 0 && !S.busy) doSpin(); }, 700);
    }
    /* the results list is redrawn on its own tick: the spin's own paint runs first,
       and a redraw inside that frame was being dropped */
    /* animate() sits outside mount's closure, so the panel is reached through the
       state object: a bare renderCol() here was a ReferenceError swallowed by the catch */
    setTimeout(function(){
      try { if (S.renderCol) S.renderCol(); } catch(e){ if (window.CafeWarn) CafeWarn('results list', e); }
    }, 60);
  };
  var wait = longest + 150;
  /* a scatter that landed here and has reels to its right turns them again, on every
     machine, whether the server called it a respin or not. a respin board arrives in
     two halves and the second half is already the waterfall, so it is not repeated */
  if (!quiet && !skipCols && !fireAll && rightmost >= 0 && rightmost < m.reels - 1){
    setTimeout(function(){ waterfall(rightmost, finals, function(){ setTimeout(settle, 140); }); }, wait);
    return;
  }
  setTimeout(settle, wait);
}

/* two scatters stop the reels and the reels past the rightmost one turn again.
   the server hands back the board as it stood before that turn, so what the player
   sees is the board the server actually rolled, not a reconstruction */
function animate(finals, server){
  var m = S.m;
  var g0 = null;
  if (server && server.respin && server.grid0 && server.grid0.length === 3){
    g0 = [];
    for (var ci=0; ci<5; ci++) g0.push([server.grid0[0][ci], server.grid0[1][ci], server.grid0[2][ci]]);
  }
  if (!g0) return animateLand(finals, server, null, false, null);
  animateLand(g0, null, null, true, function(){
    var rightmost = -1;
    for (var c=0;c<5;c++){ for (var r=0;r<3;r++){ if (g0[c][r] === m.scatter && c > rightmost) rightmost = c; } }
    showRespin(rightmost);
    var skip = [];
    for (var k=0;k<=rightmost;k++) skip.push(k);
    /* a real beat between the two: the player has to see the scatters he caught
       before the reels past them turn again */
    setTimeout(function(){
      /* the second half is the waterfall itself: the tail reels burn and turn, then
         settle slowly on what the server rolled for them */
      animateLand(finals, server, skip, false, null, true);
    }, 900);
  });
}

/* the banner and the light on the reels that are about to turn again */
function showRespin(rightmost){
  try { sfx('shuffle'); } catch(e){}
  try {
    /* the reel, not the strip inside it: the strip is the thing being moved */
    S.cols.forEach(function(col, i){
      var reel = col.parentNode || col;
      if (i > rightmost){ reel.classList.add('sl-respin-go'); reel.classList.remove('sl-respin-hold'); }
      else { reel.classList.add('sl-respin-hold'); reel.classList.remove('sl-respin-go'); }
    });
    setTimeout(function(){
      S.cols.forEach(function(col){
        var reel = col.parentNode || col;
        reel.classList.remove('sl-respin-go'); reel.classList.remove('sl-respin-hold');
      });
    }, 2600);
  } catch(e){}
  var t = document.createElement('div');
  t.className = 'sl-respin';
  t.innerHTML = '<b>إعادة لف</b><span>سكاترين</span>';
  (S.el || document.body).appendChild(t);
  setTimeout(function(){ if (t.parentNode) t.parentNode.removeChild(t); }, 1900);
}

/* one celebration layer for every machine: the tier is decided by how many times
   the stake the spin paid, so the same four bands serve all the games */
/* the band comes from the server when the spin was decided there; the thresholds
   here are only the fallback for a training spin, which pays nothing */
var WIN_TIERS = { epic:['EPIC WIN','فوز أسطوري'], mega:['MEGA WIN','فوز ميجا'],
                  super:['SUPER WIN','فوز سوبر'], big:['BIG WIN','فوز كبير'] };
/* the big-win film, per machine. the ones without a film get the edge flash and their
   own panel, so the moment is never silent and never borrowed from another machine */
var WIN_VIDEO = { bass:'videos/bigbass.mp4', fish:'videos/fishing.mp4', sweets:'videos/fruits.mp4' };

function tierOf(mult, band){
  if (band && WIN_TIERS[band]) return band;
  return mult >= 35 ? 'epic' : mult >= 25 ? 'mega' : mult >= 20 ? 'super' : 'big';
}

/* the edges go first: the screen has to say something is coming before the panel does */
function flashEdges(done){
  var f = document.createElement('div');
  f.className = 'sl-edgeflash';
  document.body.appendChild(f);
  setTimeout(function(){
    if (f.parentNode) f.parentNode.removeChild(f);
    if (done) done();
  }, 760);
}

/* the film is fifteen seconds of intro, so only the first beat of it is the win:
   it is cut at 2.6s, and a tap anywhere or on «تخطّي» ends it at once */
function playWinVideo(src, done){
  var wrap = document.createElement('div'); wrap.className = 'sl-bigvid';
  var v = document.createElement('video');
  v.className = 'sl-bigvid-v'; v.src = src; v.playsInline = true;
  /* muted, or the browser refuses to start it without a fresh gesture and the film
     never shows at all. the win sting carries the sound instead */
  v.muted = true; v.volume = 0;
  v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline','');
  var skip = document.createElement('div'); skip.className = 'sl-bigvid-skip'; skip.textContent = 'تخطّي';
  wrap.appendChild(v); wrap.appendChild(skip);
  document.body.appendChild(wrap);
  var ended = false;
  var finish = function(){
    if (ended) return; ended = true;
    try { v.pause(); } catch(e){}
    if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    if (done) done();
  };
  wrap.addEventListener('click', finish);
  skip.addEventListener('click', function(ev){ ev.stopPropagation(); finish(); });
  v.addEventListener('error', finish);
  try { sfx('win'); } catch(e){}
  try { var pr = v.play(); if (pr && pr.catch) pr.catch(finish); } catch(e){ finish(); }
  setTimeout(finish, 2600);
}

/* four tiers, four looks. the machine's own panel is not used here: the tier has to be
   readable at a glance from across the room, so the word, the colour and the amount do
   the work and the artwork never hides them */
var TIER_LOOK = {
  big:  { en:'BIG WIN',   ar:'فوز كبير',   cls:'sl-tier-big',   ms:3000 },
  super:{ en:'SUPER WIN', ar:'فوز جامد',   cls:'sl-tier-super', ms:3400 },
  mega: { en:'MEGA WIN',  ar:'فوز ميجا',   cls:'sl-tier-mega',  ms:3800 },
  epic: { en:'EPIC WIN',  ar:'فوز أسطوري', cls:'sl-tier-epic',  ms:4400 }
};
function celebrate(mult, coins, band){
  var key = tierOf(mult, band);
  var t = TIER_LOOK[key] || TIER_LOOK.big;
  /* the owner picks which word leads: Arabic (default, his audience) or the English
     word as the big one. TIER_VARIANT='en' flips it for the comparison screenshots */
  var enBig = (window.TIER_VARIANT === 'en');
  try { flashEdges(function(){}); } catch(e){}
  try { sfx(key === 'epic' || key === 'mega' ? 'thunder' : 'win'); } catch(e){}
  var wrap = document.createElement('div'); wrap.className = 'sl-tier ' + t.cls;
  var rays = document.createElement('i'); rays.className = 'sl-tier-rays';
  var flash = document.createElement('i'); flash.className = 'sl-tier-flash';
  var shock = document.createElement('i'); shock.className = 'sl-tier-shock';
  var card = document.createElement('div'); card.className = 'sl-tier-card';
  var badge = document.createElement('div'); badge.className = 'sl-tier-badge';
  var word = document.createElement('div'); word.className = 'sl-tier-word';
  var plate = document.createElement('div'); plate.className = 'sl-tier-plate';
  var amt = document.createElement('div'); amt.className = 'sl-tier-amt';
  var mu = document.createElement('div'); mu.className = 'sl-tier-mult';
  badge.textContent = enBig ? t.ar : t.en;
  badge.dir = enBig ? 'rtl' : 'ltr';
  word.textContent = enBig ? t.en : t.ar;
  word.dir = enBig ? 'ltr' : 'rtl';
  amt.textContent = fmt(coins);
  mu.textContent = '× ' + (Math.round(mult * 100) / 100).toFixed(2);
  var stkT = Number(S.stake || 0);
  var netT = stkT ? coins - stkT : coins;
  var nt = document.createElement('div'); nt.className = 'sl-tier-net';
  nt.textContent = 'صافي ' + (netT >= 0 ? '+' : '−') + fmt(Math.abs(netT));
  nt.style.color = netT >= 0 ? '#9CF29A' : '#FFB3A0';
  plate.appendChild(amt); plate.appendChild(mu); plate.appendChild(nt);
  card.appendChild(badge); card.appendChild(word); card.appendChild(plate);
  wrap.appendChild(rays); wrap.appendChild(flash); wrap.appendChild(shock); wrap.appendChild(card);
  document.body.appendChild(wrap);
  /* a few coins, but only down the two side lanes: the amount and the word stay clear,
     which is what the owner asked for after the coins sat on «فوز أسطوري» */
  var drops = key === 'epic' ? 10 : key === 'mega' ? 8 : key === 'super' ? 6 : 4;
  for (var i = 0; i < drops; i++){
    (function(i){
      var c = document.createElement('i'); c.className = 'sl-coin';
      var lane = i % 2 ? (4 + Math.random() * 12) : (84 + Math.random() * 12);
      c.style.left = lane + '%';
      c.style.top = '-6%';
      document.body.appendChild(c);
      var fall = 55 + Math.random() * 40;
      var a = c.animate([
        { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 0 },
        { transform: 'translate(-50%,' + (fall * 0.45) + 'vh) rotate(200deg)', opacity: 1, offset: .3 },
        { transform: 'translate(-50%,' + fall + 'vh) rotate(520deg)', opacity: 0 }
      ], { duration: 1400 + Math.random() * 700, delay: 120 + Math.random() * 700, easing: 'cubic-bezier(.35,.1,.7,1)', fill: 'forwards' });
      a.onfinish = function(){ if (c.parentNode) c.parentNode.removeChild(c); };
    })(i);
  }
  setTimeout(function(){ if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, t.ms);
}

function showWinCard(mult, coins, tier){
  var host = S.el || document.body;
  var wrap = document.createElement('div'); wrap.className = 'sl-celeb';
  var card = document.createElement('div'); card.className = 'sl-celeb-card';
  var pk = (S.machine && S.machine.key) || 'bass';
  /* each painted panel has its own window, so the text box and the type scale come
     from the machine rather than from one fixed set of numbers */
  if (S.machine && S.machine.celebPad) card.style.padding = S.machine.celebPad;
  card.style.setProperty('--cs', String((S.machine && S.machine.celebScale) || 1));
  card.style.backgroundImage = 'url("assets/machines/' + pk + '/ui-winpanel.webp")';
  var en = document.createElement('div'); en.className = 'sl-celeb-en'; en.textContent = tier[0];
  var ar = document.createElement('div'); ar.className = 'sl-celeb-ar'; ar.textContent = tier[1];
  /* the x line has to equal the coins over the stake to the cent, because the
     player does that division himself: 919 on a 50 stake reads 18.38x, not 18 */
  var mu = document.createElement('div'); mu.className = 'sl-celeb-mult';
  var multTxt = '× ' + (Math.round(mult * 100) / 100).toFixed(2);
  mu.textContent = multTxt;
  /* the panel is a painted frame with a fixed window, and the biggest win is the one he
     will screenshot: a four digit multiplier has to shrink to stay inside it rather than
     run into the frame */
  var cs = (S.machine && S.machine.celebScale) || 1;
  var fit = function(txt, base){
    var n = String(txt).length;
    var f = n <= 6 ? 1 : n === 7 ? 0.84 : n === 8 ? 0.74 : n === 9 ? 0.66 : n === 10 ? 0.6 : 0.55;
    return Math.round(base * f * 100) / 100 + 'px';
  };
  mu.style.fontSize = fit(multTxt, 34 * cs);
  /* the amount is the thing he looks at, so it sits alone under the word and is
     set larger than it: "كسبت" on one line, the grouped number on the next */
  var co = document.createElement('div'); co.className = 'sl-celeb-coins'; co.textContent = 'كسبت';
  var cn = document.createElement('div'); cn.className = 'sl-celeb-amt'; cn.textContent = fmt(coins);
  /* the payout is what came back, not what he made: the stake is already gone, so the
     card says what the spin actually left him */
  var stk = Number(S.stake || 0);
  var netv = stk ? coins - stk : coins;
  var nn = document.createElement('div'); nn.className = 'sl-celeb-net';
  nn.textContent = 'صافي ' + (netv >= 0 ? '+' : '−') + fmt(Math.abs(netv));
  nn.style.color = netv >= 0 ? '#9CF29A' : '#FFB3A0';
  /* the amount can run to six figures with the separators, so it shrinks by length too */
  cn.style.fontSize = fit(fmt(coins), 30 * cs);
  card.appendChild(en); card.appendChild(ar); card.appendChild(mu); card.appendChild(co); card.appendChild(cn); card.appendChild(nn);
  wrap.appendChild(card);
  host.appendChild(wrap);
  setTimeout(function(){ if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }, 2400);
}

/* the end of a run of free spins: one card with what the run paid, on the same
   celebration layer the big wins use, and it closes itself */
function showFreeTotal(total){
  if (!(total > 0)) return;
  var host = S.el || document.body;
  var wrap = document.createElement('div'); wrap.className = 'sl-celeb';
  var card = document.createElement('div'); card.className = 'sl-celeb-card';
  /* the same painted frame the win panels use, so the total belongs to the machine */
  var pk = (S.machine && S.machine.key) || 'bass';
  if (S.machine && S.machine.celebPad) card.style.padding = S.machine.celebPad;
  card.style.setProperty('--cs', String((S.machine && S.machine.celebScale) || 1));
  card.style.backgroundImage = 'url("assets/machines/' + pk + '/ui-winpanel.webp")';
  var en = document.createElement('div'); en.className = 'sl-celeb-en'; en.textContent = 'FREE SPINS';
  var ar = document.createElement('div'); ar.className = 'sl-celeb-ar'; ar.textContent = 'إجمالي اللفات المجانية';
  var co = document.createElement('div'); co.className = 'sl-celeb-coins'; co.textContent = fmt(total) + ' كوينز';
  var ok = document.createElement('button'); ok.className = 'sl-total-ok'; ok.type = 'button'; ok.textContent = 'تمام';
  card.appendChild(en); card.appendChild(ar); card.appendChild(co); card.appendChild(ok);
  wrap.appendChild(card);
  host.appendChild(wrap);
  var gone = false;
  function close(){ if (gone) return; gone = true; if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
  ok.addEventListener('click', close);
  setTimeout(close, 7000);
}

function arName(k){
  if (AR[k]) return AR[k];
  /* a symbol with no Arabic name is a bug, not a word: hand the key back so it is obvious
     on screen, and say so in the console so the build gate can catch it */
  try { if (window.CafeWarn) CafeWarn('no arabic name for symbol: ' + k); } catch(e){}
  return k;
}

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
