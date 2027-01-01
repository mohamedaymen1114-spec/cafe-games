/* الشاشة الرئيسية: شبكة مرتبة، تايلات أقسام شكلها 3D، وشريط سفلي مش راكب على الكروت */
(function(){
'use strict';
var CSS = [
/* the lobby scrolls: nothing is allowed to sit under the bottom bar */
'.cafe-home.cafe-lobby{overflow-y:auto !important;-webkit-overflow-scrolling:touch;',
'  padding-bottom:calc(92px + env(safe-area-inset-bottom)) !important}',
'.cafe-lobby .lb-secs{height:auto !important;overflow:visible !important;display:flex !important;',
'  flex-direction:column !important;gap:12px !important}',

/* section doors: two columns of gold-framed 3D tiles with a name plate */
'.cafe-lobby .lb-chips{display:flex !important;flex-direction:row !important;flex-wrap:nowrap !important;gap:8px !important;height:auto !important;overflow-x:auto !important;overflow-y:hidden !important;scrollbar-width:none !important}',
'.cafe-lobby .lb-chips::-webkit-scrollbar{display:none !important}',
/* two whole rows of game cards, then the doors: the grid takes exactly the height
   the two rows need and scrolls inside, so a row is never cut in half */
'.cafe-lobby .lb-groups{flex:0 0 auto !important;height:calc(100vh - 420px) !important;min-height:0 !important;max-height:calc(100vh - 420px) !important;overflow-y:auto !important;-webkit-overflow-scrolling:touch !important;touch-action:pan-y !important;overscroll-behavior:contain !important}',
+ '  .cafe-lobby .lb-gamegrid{grid-auto-rows:118px !important;align-content:start !important}',
'.cafe-lobby .lb-chips{padding-left:12px !important;padding-right:12px !important}',
'.cafe-lobby .lb-chips>*{position:relative !important;height:62px !important;min-height:0 !important;flex:1 1 0 !important;min-width:150px !important;',
'  border-radius:16px !important;border:2px solid #F5C451 !important;padding:0 12px !important;',
'  display:flex !important;align-items:center !important;justify-content:center !important;',
'  font:900 14.5px/1.2 Tajawal,sans-serif !important;color:#FFF3D2 !important;text-align:center !important;',
'  background:linear-gradient(180deg,#3A63E8 0%,#23409F 55%,#1A2F7C 100%) !important;',
'  box-shadow:0 6px 0 rgba(0,0,0,.34),0 12px 22px rgba(0,0,0,.42),inset 0 2px 0 rgba(255,255,255,.32) !important;',
'  text-shadow:0 2px 5px rgba(0,0,0,.55) !important;overflow:hidden !important}',
'.cafe-lobby .lb-chips>*:active{transform:translateY(2px) !important;box-shadow:0 3px 0 rgba(0,0,0,.34) !important}',

/* the games grid: three compact cards per row, name on a plate, picture above */
'.cafe-lobby .lb-groups{display:flex !important;flex-direction:column !important;gap:14px !important;height:auto !important}',
'.cafe-lobby .lb-groups .lb-row,.cafe-lobby .lb-groups .lb-grid{display:grid !important;',
'  grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:10px !important;height:auto !important;overflow:visible !important}',
'.cafe-lobby .lb-groups .lb-card{flex:none !important;width:auto !important;min-width:0 !important;',
'  height:auto !important;min-height:0 !important;aspect-ratio:1/1.12 !important;border-radius:14px !important;',
'  overflow:hidden !important;border:1px solid rgba(245,196,81,.45) !important;',
'  box-shadow:0 8px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18) !important}',
'.cafe-lobby .lb-groups .lb-card .lb-plate,.cafe-lobby .lb-groups .lb-card .lb-name{',
'  font-size:11.5px !important;line-height:1.15 !important;padding:4px 6px !important}',

/* the bottom bar: one clean row of icons, never on top of the content */
'.cafe-lobby .lb-foot{position:fixed !important;left:0 !important;right:0 !important;bottom:0 !important;',
'  display:grid !important;grid-template-columns:repeat(6,1fr) !important;gap:2px 0 !important;',
'  padding:6px 4px calc(6px + env(safe-area-inset-bottom)) !important;height:auto !important;',
'  background:linear-gradient(180deg,rgba(8,14,34,.86),rgba(5,9,22,.98)) !important;',
'  border-top:2px solid rgba(245,196,81,.45) !important;z-index:40 !important}',
'.cafe-lobby .lb-foot .lb-fbtn{height:auto !important;padding:3px 0 !important;gap:2px !important}',
'.cafe-lobby .lb-foot .cafe-3d-ico{width:26px !important;height:26px !important}',
'.cafe-lobby .lb-foot .lb-flab{font-size:9px !important;line-height:1.1 !important}',

/* doors wear their section picture behind a dark scrim, so they read as doors not words */
'.cafe-lobby .lb-chips>*{background-size:cover !important;background-position:center !important}',

'.cafe-lobby .lb-chips>*:nth-child(1){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-tables.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(2){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-cards.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(3){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-cards.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(4){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-mini.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(5){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-mini.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(6){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-tables.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(7){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-all.webp") !important}',
'.cafe-lobby .lb-chips>*:nth-child(8){background-image:linear-gradient(180deg,rgba(6,12,32,.30) 0%,rgba(6,12,32,.62) 55%,rgba(6,12,32,.88) 100%),url("assets/lobby/sections/sec-all.webp") !important}',

/* the name plate is a bar of its own, so the text never sits on the picture */
'.cafe-lobby .lb-groups .lb-card{display:flex !important;flex-direction:column !important}',
'.cafe-lobby .lb-groups .lb-card .lb-plate,.cafe-lobby .lb-groups .lb-card .lb-name{',
'  position:relative !important;z-index:3 !important;margin-top:auto !important;width:100% !important;',
'  background:linear-gradient(180deg,rgba(6,10,20,.10),rgba(6,10,20,.88) 45%,rgba(4,7,15,.97)) !important;',
'  color:#FFF3D2 !important;font-weight:900 !important;text-shadow:0 2px 5px rgba(0,0,0,.9) !important}',
/* nothing hides under the bottom bar */
'.cafe-lobby .lb-groups{padding-bottom:10px !important}',
/* الشريط الترويجي والفوتر كانوا بيبلعوا دوسات آخر صف كروت: الدوسة على «باكجامون» كانت
   تفتح «ريفيرسي» لأن اللي استقبل الضغطة هو الشريط مش الكارت. الشريط بقى شفاف للدوسات
   وأزراره لوحدها بتستقبل، والكروت فوقه في الترتيب */
/* الشريط الترويجي كان بياكل صف كامل من الكروت (47px فاضي + 45px شريط) فالصف التالت
   مكانش بيبان خالص. اتشال من فوق الكروت والشبكة خدت ارتفاعه؛ لسه موجود في الصفحة */
'.cafe-lobby .lb-promo{display:none !important}',
'.cafe-lobby .ge-mid,.cafe-lobby .ge-root{display:none !important;pointer-events:none !important}',
'.cafe-lobby .lb-promo-card{pointer-events:none !important}',
'.cafe-lobby .lb-groups{position:relative !important;z-index:8 !important}',
'.cafe-lobby .lb-gamegrid{position:relative !important;z-index:8 !important}',
/* ٣ صفوف كاملة جوه الارتفاع المتاح: صف 112 + مسافة 12 = 124 × 3 = 364 من 420 */
'.cafe-lobby .lb-secs .lb-groups .lb-gamegrid{grid-auto-rows:96px !important;row-gap:8px !important;align-content:start !important}',
'.cafe-lobby .lb-groups .lb-group-h{height:auto !important;min-height:28px !important;margin:0 0 8px !important;padding:0 !important;display:flex !important;align-items:center !important;gap:8px !important;overflow:visible !important}',
/* اسم اللعبة لازم يتقرا من نظرة: شريط غامق تحت الصورة ونص أبيض تقيل */
'html body .cafe-lobby .lb-gcard-plate{background:linear-gradient(180deg,rgba(0,0,0,0) 0%,rgba(0,0,0,.62) 40%,rgba(0,0,0,.94) 100%) !important;height:40% !important;min-height:34px !important}',
'html body .cafe-lobby .lb-gcard-name{font-size:15px !important;font-weight:900 !important;color:#FFFFFF !important;text-shadow:0 2px 6px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.9) !important}',
/* الشرائح كانت لازقة في حرف الشاشة من الجناب */
'.cafe-lobby .lb-chips.lb-chips{padding-left:14px !important;padding-right:14px !important;box-sizing:border-box !important}',
'.cafe-lobby .lb-chips>.lb-chip:first-child{margin-right:14px !important}',
'.cafe-lobby .lb-chips>.lb-chip:last-child{margin-left:14px !important}',
'.ge-root .ge-mid{max-height:30vh !important}',
/* a game takes the whole screen: the lobby's own bars get out of its way instead of
   sitting on top of the board */
'body.cg-playing .cafe-gbar{display:none !important}',
'body.cg-playing .cafe-lobby{display:none !important}',
'body.cg-playing .lb-rail{display:none !important}',
'body.cg-playing .cafe-practice-badge{bottom:8px !important}',
/* the player-stat quick icons are lobby furniture: inside a game the board owns the screen */
/* Main 11:52ص: كل لعبة على مشهد الكافيه الأخضر — مفيش لعبة بلون مختلف */
/* Main 21:41: مفيش لون مسطّح ياخد أكتر من ربع الشاشة — المشهد الأخضر الغامق بتاع لودو
   كان بيتحط ورا كل لعبة فبيبان زي لون مسطّح. بقى صورة ترابيزة الكافيه الحقيقية. */
'html body .cafe-host [class$="-root"]{background-image:linear-gradient(rgba(12,7,4,.30),rgba(12,7,4,.46)),url(assets/tex/cafe-table.jpg) !important;',
'  background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important;',
'  background-color:#2A1A10 !important}',
/* طرنيب: الجذر كان بينكمش لعمود ١٦٠px على يمين الشاشة (نص اللعبة بره الكادر) */
'html body .cafe-host.cafe-host .tn3-root{width:100% !important;max-width:100% !important;left:0 !important;right:0 !important}',
/* Main 11:52ص: هيدر معتم + اللوحة بعرض الشاشة + مفيش فراغ ميت في كل لعبة */
'html body .cafe-host [class$="-root"]{padding-left:6px !important;padding-right:6px !important;padding-top:0 !important;padding-bottom:4px !important}',
'html body .cafe-host [class$="-root"] > [class$="-top"]{position:relative !important;min-height:50px !important;',
'  padding:12px 96px 12px 14px !important;background:linear-gradient(180deg,#15241C,#0B1410) !important;',
'  border-bottom:1px solid rgba(243,197,106,.30) !important;box-shadow:0 8px 20px rgba(0,0,0,.45) !important}',
'html body .cafe-host [class$="-stage"]{background-color:transparent}',
  
  
  
  'html body .cafe-host .pz-stage,html body .cafe-host .nb-stage{flex:0 0 auto !important}',
  'html body .cafe-host .pz-board,html body .cafe-host .nb-grid{max-width:100%}',
  'html body .cafe-host .pz-tip,html body .cafe-host .nb-tip{flex:1 1 auto !important;display:flex !important;align-items:center !important;justify-content:center !important;text-align:center !important}',
  
  'html body .cafe-host .sl-stage,html body .cafe-host .pp-stage{flex:0 0 auto !important}',
  'html body .cafe-host .sl-board,html body .cafe-host .mn-grid{max-width:100%}',
  'html body .cafe-host .sl-tip,html body .cafe-host .pp-tip{flex:1 1 auto !important;display:flex !important;align-items:center !important;justify-content:center !important;text-align:center !important}',
  'html body .cafe-host .mn-legend{flex:1 1 auto !important;align-items:center !important}',
  'html body .cafe-host .mn-grid{background:linear-gradient(180deg,#0f231a,#0a1610) !important;box-shadow:inset 0 0 0 2px rgba(243,197,106,.35),0 14px 30px rgba(0,0,0,.55) !important}',
  'html body .cafe-host .mn-c{background:linear-gradient(180deg,#E9CF9A,#C49A55 55%,#9A7135) !important}',
  'html body .cafe-host .mn-c.rev{background:linear-gradient(180deg,#173026,#0B1712) !important;box-shadow:inset 0 2px 6px rgba(0,0,0,.65),inset 0 0 0 1px rgba(243,197,106,.14) !important}',
  'html body .cafe-host .mn-c.rev span{color:#FFE9A8 !important}',
  'html body .cafe-host .mn-bar i{background:linear-gradient(90deg,#B98726,#F3C56A) !important}',
  'html body .cafe-host .mn-prog-l,html body .cafe-host .mn-card h3{color:#F3C56A !important}',
  'html body .cafe-host .mn-lg{border-color:rgba(243,197,106,.22) !important;background:rgba(10,18,13,.7) !important}',
  'html body .cafe-host .mn-lg .box{background:linear-gradient(180deg,#E9CF9A,#C49A55 55%,#9A7135) !important;box-shadow:inset 0 0 0 1px rgba(243,197,106,.25) !important}',
  'html body .cafe-host .mn-lg .box.up{background:linear-gradient(180deg,#173026,#0B1712) !important}',
  'html body .cafe-host .sl-t{background:linear-gradient(180deg,#F7EBCB,#DCC28C 55%,#B48F4E) !important;color:#2A1C08 !important}',
  'html body .cafe-host .sl-t.hole{background:rgba(0,0,0,.45) !important;color:transparent !important}',
  'html body .cafe-host .sl-t.ok{background:linear-gradient(180deg,#b9f5cf,#5ec98a 52%,#3a9a63) !important;color:#08210f !important}',
  'html body .cafe-host .sl-board.sl-board{background:linear-gradient(180deg,#2A1C0E,#140C06) !important;box-shadow:inset 0 0 0 2px rgba(243,197,106,.22),0 14px 30px rgba(0,0,0,.55) !important}',
  'html body .cafe-host .sl-t.hole{background:linear-gradient(180deg,#0E0904,#1C1208) !important;box-shadow:inset 0 3px 10px rgba(0,0,0,.85) !important}',
  'html body .cv-mode,html body .cv-rowbtn{background:linear-gradient(160deg,#173026,#0B1712) !important;border-color:rgba(243,197,106,.45) !important}',
  'html body .cv-mode-sub,html body .cv-rowbtn-sub{color:#CFE0D4 !important}',
  'html body .cv-mode.cv-primary{background:linear-gradient(160deg,#FFD98A,#E0AC42) !important;color:#20140A !important;border-color:rgba(243,197,106,.6) !important}',
  'html body .cv-mode.cv-primary .cv-mode-sub{color:#43300F !important}',
  'html body .cv-mode.cv-primary .cv-mode-ico{background:rgba(42,27,4,.14) !important;color:#2A1B04 !important}',
  'html body .cafe-host .sl-track{background:rgba(243,197,106,.16) !important;box-shadow:inset 0 0 0 1px rgba(243,197,106,.3) !important}',
  'html body .cafe-host.cafe-host .sm-3{background:radial-gradient(circle at 40% 30%,#FFF7E2,#DCC793 62%,#8E7440) !important}',
  'html body .cafe-host.cafe-host .sm-act{background:linear-gradient(180deg,#1E3A2C,#0B1712) !important;border-color:rgba(243,197,106,.4) !important;color:#FFE9A8 !important}',
  'html body .cafe-host.cafe-host .sm-tip{background:rgba(10,18,13,.7) !important;border-color:rgba(243,197,106,.2) !important;color:rgba(240,236,255,.85) !important}',
  'html body .cafe-host [class$="-track"]{background:rgba(243,197,106,.16) !important;box-shadow:inset 0 0 0 1px rgba(243,197,106,.3) !important}',
  'html body .cafe-host.cafe-host .sm-stage,html body .cafe-host .dt-stage{flex:0 0 auto !important}',
  'html body .cafe-host .dt-field{max-width:100% !important}',
  'html body .cafe-host .dt-tip{flex:1 1 auto !important;display:flex !important;align-items:center !important;justify-content:center !important;text-align:center !important}',
'html body .cafe-host .sl-mid{align-items:flex-start !important;justify-content:flex-start !important;padding-top:6px !important}',
'html body .cafe-host .cp-name{display:none !important}',
'html body .cafe-host .tg-field{background:linear-gradient(180deg,#F6E7BE 0%,#EBD79F 38%,#7CBF6A 39%,#3E8B3A 62%,#2A6329 100%) !important}',
'html body .cafe-host .tg-box{background:linear-gradient(180deg,#1E3A2C,#0B1712) !important}',
'html body .cafe-host .tg-mate.r{background:linear-gradient(180deg,#2E7D5B,#14503A) !important}',
'html body .cafe-host .tg-pip.on-r{background:linear-gradient(180deg,#8FE0B8,#2E7D5B) !important;box-shadow:0 0 10px rgba(46,125,91,.8) !important}',
'html body .cafe-host .tg-tip{background:linear-gradient(180deg,#173026,#0B1712) !important;color:#EAF7F0 !important}',
'html body .cafe-host .tg-power{background:linear-gradient(180deg,#173026,#0B1712) !important}',
'html body .cafe-host .wt-stage{justify-content:flex-start !important;gap:4px !important;background-color:rgba(11,23,18,.62) !important}',
'html body .cafe-host .wt-scale{flex:1 1 auto !important;height:auto !important;max-height:none !important;max-width:min(100%,860px) !important;min-height:0 !important}',
'html body .cafe-host .wt-beam{bottom:90% !important}',
'html body .cafe-host .wt-knob{bottom:calc(90% - 6px) !important}',
'html body .cafe-host .wt-post{height:88% !important}',
'html body .cafe-host .wt-pan{width:40% !important}',
'html body .cafe-host .wt-pan.l{left:0 !important}',
'html body .cafe-host .wt-pan.r{right:0 !important}',
'html body .cafe-host .bj-top{padding-top:58px !important;padding-right:96px !important;flex-wrap:wrap !important;gap:5px !important}',
'html body .cafe-host .cp-top{padding-top:4px !important}',
  /* أي لعبة صفها العلوي مش هيدر: تحط كلاس no-bg على [class$="-top"] بتاعها */
  'html body .cafe-host [class$="-root"] > [class$="-top"].no-bg{background:transparent !important;background-image:none !important;border-bottom:0 !important;box-shadow:none !important;min-height:0 !important;padding:12px 0 0 !important;width:fit-content !important;margin:0 auto !important}',
  'html body .cafe-host [class$="-root"] > [class$="-top"].no-bg *{background-color:transparent !important}',
  'html body .cafe-host .sl-slot.f{background:rgba(255,255,255,.10) !important;border:2px dashed rgba(255,255,255,.34) !important}',
  'html body .cafe-host .sl-slot.f .sl-ph{color:rgba(243,197,106,.75) !important}',
  'html body .cafe-host [class$="-track"] i{background:linear-gradient(90deg,#B98726,#F3C56A) !important}',
  'html body .cafe-host .sl-root .sl-mid{justify-content:center !important;padding:6px 0 0 !important;width:100% !important}',
  'html body .cafe-host .sl-root .sl-col{flex:0 0 auto !important;width:calc(var(--cw) * 1.12) !important;max-width:none !important}',
  /* كوتشينة على صورة طاولة الكافيه الحقيقية بدل الجوخ المرسوم بالكود (مفيش WebGL) */
  'html body .cafe-host.cafe-host .un-root,html body .cafe-host .sl-root.sl-root.sl-root{background:linear-gradient(180deg,rgba(5,3,1,.55),rgba(5,3,1,.18) 30%,rgba(5,3,1,.18) 70%,rgba(5,3,1,.62)),url(assets/tex/cafe-table.jpg) center/cover no-repeat !important}',
  'html body .cafe-host.cafe-host .un-table,html body .cafe-host .sl-table{display:none !important}',
  /* 2048: بانل النقاط كان مفرود على عرض الشاشة ومقطوع من الجناب، والبروجرس لازق فيه */
  'html body .cafe-host .g2-top{max-width:900px !important;margin:0 auto !important;padding:0 14px !important;width:100% !important}',
  'html body .cafe-host .g2-prog{padding:0 18px 10px !important;gap:10px !important}',
  'html body .cafe-host .cu-stage,html body .cafe-host .gp-stage,html body .cafe-host .cp-stage,html body .cafe-host .fg-stage,html body .cafe-host .dn-stage,html body .cafe-host .an-stage,html body .cafe-host .ml-stage,html body .cafe-host .ws-stage,html body .cafe-host .wh-stage,html body .cafe-host .wm-stage,html body .cafe-host .wsp-stage,html body .cafe-host .tf-stage{justify-content:flex-start !important}',
  /* سكين موحّد لألعاب الأسئلة: بانل السؤال بإطار دهبي على جوخ الكافيه، وكروت الإجابة بحواف ولمعة */
  'html body .cafe-host [class$="-q"]{background:linear-gradient(180deg,rgba(22,38,29,.97),rgba(9,19,14,.99)) !important;border:2px solid rgba(243,197,106,.62) !important;border-radius:16px !important;padding:12px 14px !important;box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 8px 18px rgba(0,0,0,.45) !important;color:#FFF6E4 !important}',
  'html body .cafe-host [class$="-opts"]>*{background-image:linear-gradient(180deg,rgba(255,255,255,.20),rgba(255,255,255,0) 44%,rgba(0,0,0,.14)) !important}',
  'html body .cafe-host .cu-opts,html body .cafe-host .gp-opts,html body .cafe-host .cp-opts,html body .cafe-host .fg-opts,html body .cafe-host .dn-opts,html body .cafe-host .an-opts,html body .cafe-host .ml-opts,html body .cafe-host .ws-opts,html body .cafe-host .wh-opts,html body .cafe-host .wm-opts,html body .cafe-host .wsp-opts{flex:1 1 auto !important;grid-auto-rows:1fr !important;align-content:stretch !important;margin-top:12px !important;max-width:100% !important;box-sizing:border-box !important;padding:0 8px !important}',
  'html body .cafe-host .cu-o,html body .cafe-host .gp-o,html body .cafe-host .cp-o,html body .cafe-host .fg-o,html body .cafe-host .dn-o,html body .cafe-host .an-o,html body .cafe-host .ml-o,html body .cafe-host .ws-o,html body .cafe-host .wh-o,html body .cafe-host .wm-o,html body .cafe-host .wsp-o{display:grid !important;align-content:center !important;justify-items:center !important;min-height:64px !important}',
  'html body .cafe-host .cu-opts,html body .cafe-host .gp-opts,html body .cafe-host .cp-opts,html body .cafe-host .fg-opts,html body .cafe-host .dn-opts,html body .cafe-host .an-opts,html body .cafe-host .ml-opts,html body .cafe-host .ws-opts,html body .cafe-host .wh-opts,html body .cafe-host .wm-opts,html body .cafe-host .wsp-opts,html body .cafe-host .tf-opts{gap:11px !important}',
  'html body .cafe-host .cu-o,html body .cafe-host .gp-o,html body .cafe-host .cp-o,html body .cafe-host .fg-o,html body .cafe-host .dn-o,html body .cafe-host .an-o,html body .cafe-host .ml-o,html body .cafe-host .ws-o,html body .cafe-host .wh-o,html body .cafe-host .wm-o,html body .cafe-host .wsp-o,html body .cafe-host .tf-o{border-radius:16px !important;border:2px solid rgba(245,196,81,.85) !important;box-shadow:inset 0 3px 0 rgba(255,255,255,.30),inset 0 -10px 16px rgba(0,0,0,.28),0 8px 0 rgba(0,0,0,.32),0 12px 22px rgba(0,0,0,.35) !important;font-size:clamp(13px,3.6vw,20px) !important;min-width:0 !important;box-sizing:border-box !important;overflow-wrap:break-word !important;white-space:normal !important;padding:4px 6px !important;text-shadow:0 2px 4px rgba(0,0,0,.45) !important;letter-spacing:0 !important}',
  'html body .cafe-host .bk-c2{background:linear-gradient(180deg,#D9B26A,#8E6430) !important}',
  'html body .cafe-host .bk-c3{background:linear-gradient(180deg,#8FE8B8,#2E7A52) !important}',
  'html body .cafe-host .bk-c4{background:linear-gradient(180deg,#F3C56A,#A9701F) !important}',
  'html body .cafe-host .bk-tray{background:linear-gradient(180deg,#123024,#0B1712) !important;border:1px solid rgba(243,197,106,.25) !important;border-radius:14px !important}',
  'html body .cafe-host .bk-msg{padding-top:2px !important;min-height:20px !important}',
'body.cg-playing .ps-col,body.cg-playing .ps-row-btns{display:none !important}',
  /* محمد ٨:١٤ص: «رجوع» مكرر في ٦ ألعاب — القالب الأساسي بيحط زرار خروج ثابت في الركن،
     فزرار الرجوع بتاع اللعبة نفسه بيتشال (بس لو هو زرار فعلاً، مش وش كارت اسمه -back) */
  'html body .cafe-host button[class$="-back"],html body .cafe-host a[class$="-back"]{display:none !important}',
/* board games: the board takes every pixel it can, and the turn line rides on top of it
   instead of being pushed under the buttons */
'.rv-root{padding-bottom:0 !important;justify-content:center !important;gap:12px !important}',
/* محمد ٧:٢٤ص: أي لعبة لوحتها مربعة — اللوحة تاخد عرض الشاشة (هوامش ٢-٣٪) ومربعة،
   ومفيش فراغ ميت فوقها أو تحتها */
'.ch-board,.dr-board,.sd-board,.g2-board{flex:0 0 auto !important;width:min(97vw,calc(100vh - 200px)) !important;',
'  height:min(97vw,calc(100vh - 200px)) !important;max-width:97vw !important;max-height:calc(100vh - 200px) !important;',
'  aspect-ratio:1/1 !important;margin:0 auto !important;align-self:center !important}',
'.ch-root,.dr-root{justify-content:flex-start !important;gap:6px !important;padding:0 0 6px !important}',
'.sd-root{justify-content:flex-start !important;gap:6px !important;padding:0 0 6px !important}',
'html body .g2-root.g2-root{justify-content:flex-start !important;gap:6px !important;padding:0 4px calc(8px + env(safe-area-inset-bottom)) !important}',
'html body .g2-stage.g2-stage{align-content:center !important;place-items:center !important;gap:10px !important}',
'html body .g2-board.g2-board{width:min(97vw,calc(100vh - 300px)) !important;height:min(97vw,calc(100vh - 300px)) !important;',
'  max-width:none !important;max-height:none !important;aspect-ratio:1/1 !important;margin:0 auto !important}',
'html body .g2-stage.g2-stage{align-content:center !important;place-items:center !important;gap:10px !important}',
'.rv-board{flex:0 0 auto !important;height:auto !important;width:min(97vw,calc(100vh - 190px)) !important;min-height:0 !important;',
'  max-height:100% !important;aspect-ratio:1/1 !important;margin:0 auto !important}',
'.rv-msg{position:relative !important;left:auto !important;transform:none !important;bottom:auto !important;',
'  z-index:9 !important;margin:0 auto !important;',
'  background:rgba(5,10,7,.74) !important;border:1px solid rgba(243,197,106,.45) !important;',
'  border-radius:999px !important;padding:6px 16px !important;white-space:nowrap !important}',
'.rv-tools{position:relative !important;left:auto !important;right:auto !important;transform:none !important;',
'  bottom:auto !important;z-index:9 !important;padding:0 !important;display:grid !important;',
'  grid-template-columns:repeat(3,1fr) !important;gap:8px !important;width:min(97vw,420px) !important}',
'.rv-btn{flex:0 0 auto !important;padding:11px 16px !important;border-radius:999px !important;font-size:13px !important}',
'.rv-score{position:absolute !important;left:14px !important;top:10px !important}',
/* the game's name sits on its own bar above the board, never behind it */
'.rv-top{position:absolute !important;top:0 !important;left:0 !important;right:0 !important;z-index:12 !important;min-height:48px !important;',
'  background:linear-gradient(180deg,rgba(4,8,6,.94),rgba(4,8,6,.66)) !important;',
'  border-bottom:1px solid rgba(243,197,106,.32) !important;padding:8px 12px 10px !important;',
'  box-shadow:0 8px 18px rgba(0,0,0,.45) !important}',
'.rv-name{font:900 17px \'Tajawal\',sans-serif !important;color:#FFD966 !important;',
'  text-shadow:0 2px 6px rgba(0,0,0,.85) !important;letter-spacing:.3px !important}',
'.rv-board{max-height:calc(100% - 120px) !important;margin:0 auto !important}',
/* every board game leaves room for its own status line and buttons: the board may never
   grow past the screen and push them off the bottom */
'.cafe-host [class*="-board"]{max-height:calc(100% - 84px) !important}',
'.cafe-host [class*="-msg"]:not(.rv-msg):not(.cg-msg){position:relative !important;z-index:9 !important;',
'  background:rgba(4,8,6,.58) !important;border-radius:10px !important;margin:2px auto !important;',
'  max-width:min(92vw,520px) !important}',
'.cafe-host [class*="-actions"]{position:relative !important;z-index:9 !important}',
/* طرنيب/كونكان: صندوق الرسالة كان بيقع فوق الكروت على اليمين. بقى شريط في الفراغ
   بين شريط اللاعبين والكروت، في النص، ومش بيركب على حاجة. */
'html body .cafe-host.cafe-host .tn3-msg{position:absolute !important;top:196px !important;bottom:auto !important;left:50% !important;right:auto !important;transform:translateX(-50%) !important;max-width:88vw !important;z-index:20 !important}',
'html body .cafe-host.cafe-host .cc-msg{position:absolute !important;top:340px !important;bottom:auto !important;left:50% !important;right:auto !important;transform:translateX(-50%) !important;max-width:88vw !important;z-index:20 !important}',
/* صفحة دخول اللعبة: كروت المتجر كانت بتاخد ١٧٨px وبعدها ~٣٢٧px فراغ. بتكبر تاخد المساحة */
'html body .ge-root.ge-root .ge-shops{flex:1 1 auto !important;min-height:0 !important;align-items:stretch !important}',
'html body .ge-root.ge-root .ge-shop{height:100% !important;max-height:none !important;display:flex !important;flex-direction:column !important}',
'html body .ge-root.ge-root .ge-shop img{flex:1 1 auto !important;min-height:0 !important;height:0 !important;object-fit:cover !important;width:100% !important}',




/* the action bar sits on its own opaque plate, so a scrolled settings row can never
   show through it and read as two things stacked */
'.ge-root .ge-bot{position:relative !important;z-index:6 !important;background:#070a09 !important}',

/* short screens: the game page becomes one scrolling sheet (flex column, every row at
   its natural height) so its settings and shop are always reachable, never clipped */
'@media (max-height:560px){',
'.ge-root{display:flex !important;flex-direction:column !important;align-items:stretch !important;',
'  overflow-y:auto !important;-webkit-overflow-scrolling:touch !important;gap:8px !important}',
'.ge-root>*{flex:0 0 auto !important}',
'.ge-root .ge-fill{overflow:visible !important;max-height:none !important;min-height:0 !important;height:auto !important}',
'.ge-root .ge-mid{max-height:16vh !important;min-height:0 !important}',
'.ge-root .ge-hero-wrap{min-height:0 !important}',
'}',
'@media (max-height:430px){.ge-root .ge-mid{display:none !important}}',
,

/* أربعة في صف على الشاشة الواسعة: البورد في النص تحت العنوان، زي الشطرنج والداما،
   مش مزنوق على حرف الشاشة وسايب نص الشاشة فاضي */
'@media (orientation:landscape) and (max-height:560px){',
'  .fl-root{display:flex !important;flex-direction:column !important;align-items:center !important;',
'    gap:4px !important;padding:6px 10px 4px !important}',
'  .fl-top{width:100% !important;padding:0 !important;justify-content:flex-start !important}',
'  .fl-board{grid-area:auto !important;flex:0 0 auto !important;',
'    height:calc(100vh - 96px) !important;max-height:calc(100% - 78px) !important;',
'    width:auto !important;aspect-ratio:1/1 !important;',
'    margin:0 auto !important;justify-self:auto !important;align-self:auto !important}',
'  .fl-msg{width:100% !important;padding:0 !important;min-height:0 !important;font-size:14px !important}',
'  .fl-actions{width:100% !important;padding:0 !important;margin-top:2px !important}',
'}',

/* إكس أو على الشاشة الواسعة: البورد في النص وواخد الارتفاع كله، وشريط الإيموجي مش ظاهر جوه اللعب */
'@media (orientation:landscape) and (max-height:560px){',
'  .xo-chat{display:none !important}',
'  .xo-stack{display:flex !important;flex-direction:column !important;align-items:center !important;',
'    justify-content:center !important;height:100% !important;max-height:100% !important;gap:6px !important}',
'  .xo-board{grid-column:auto !important;grid-row:auto !important;height:calc(100vh - 112px) !important;',
'    max-height:none !important;width:auto !important;aspect-ratio:1/1 !important;margin:0 auto !important}',
'  .xo-status{grid-column:auto !important;grid-row:auto !important;align-self:center !important;',
'    text-align:center !important;min-height:0 !important}',
'}',

/* دومينو على الشاشة الواسعة: شريط عدّاد الأرقام (pipStrip) كان قاعد على أزرار «ترتيب/اسحب»،
   اتنقل فوق فوق البورد في مكان فاضي ولبس خلفية عشان يتقرأ كعدّاد مش كأحجار */
'@media (orientation:landscape) and (max-height:560px){',
'  .dm-board .dm-strip{top:23% !important;left:50% !important;right:auto !important;',
'    transform:translateX(-50%) !important;z-index:5 !important;padding:3px 6px !important;',
'    border-radius:8px !important;background:rgba(4,10,8,.55) !important;',
'    box-shadow:0 2px 8px rgba(0,0,0,.35) !important}',
'}',

/* لودو: البورد كان بيتقص 84px زيادة عشان قاعدة «سيب مساحة لسطر الحالة» — لودو أصلاً
   حاطط الحالة والزهر في عمود جانبي، فمش محتاج المساحة دي. وكمان الإيموجي جوه اللعب */
'@media (orientation:landscape) and (max-height:560px){',
'  .cafe-host .ld-board{max-height:none !important}',
'}',
'body.cg-playing .cafe-emo-btn{display:none !important}',

/* فك الحروف (بند ٢٣): الخمس خانات لازم في سطر واحد. الجذر كان بياخد ٤٦px من كل ناحية
   فالمتاح ٣٢٠px بس، والـ٥×٧٠+فراغات = ٣٧٨ فبينكسروا ٤+١. في الطولي نقلل الحواف والفراغ */
'@media (orientation:portrait){',
'  html body .cafe-host.cafe-host .an-root{padding-left:10px !important;padding-right:10px !important}',
'  html body .cafe-host.cafe-host .an-slots{flex-wrap:nowrap !important;gap:5px !important}',
'  html body .cafe-host.cafe-host .an-tiles{gap:5px !important;padding:0 !important;flex-wrap:nowrap !important}',
'}',

].join('\n');
function inject(){
  if (document.getElementById('cg-homefix-css')) return;
  var st=document.createElement('style'); st.id='cg-homefix-css'; st.textContent=CSS;
  document.head.appendChild(st);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
else inject();
/* the lobby is repainted on every return, so keep the sheet at the end of <head> */
try {
  var mo = new MutationObserver(function(){ inject(); var st=document.getElementById('cg-homefix-css');
    if (st && st.parentNode && st.parentNode.lastChild !== st) st.parentNode.appendChild(st); });
  mo.observe(document.head, { childList:true });
} catch(e){}


/* محمد: مفيش حاجة اسمها «جيم جديد» جوه اللعبة — الزرار بيتشال من أي لعبة، والانسحاب بس هو اللي يفضل */
try {
  function killNewGame(){
    var host = document.querySelector('.cafe-host');
    if (!host) return;
    var bs = host.querySelectorAll('button');
    for (var i=0;i<bs.length;i++){
      var t = (bs[i].textContent || '').replace(/\s+/g,' ').trim();
      if (t === 'لعبة جديدة' || t === 'جولة جديدة' || t === '⟲ لعبة جديدة'){
        bs[i].parentNode && bs[i].parentNode.removeChild(bs[i]);
      }
    }
  }
  var host0 = document.querySelector('.cafe-host');
  if (host0){
    new MutationObserver(killNewGame).observe(host0, { childList:true, subtree:true });
  }
  setInterval(killNewGame, 900);
} catch(e){}

/* the game host is display:flex exactly while a game is on screen */
try {
  function syncPlaying(){
    var h = document.querySelector('.cafe-host');
    var on = !!(h && h.children.length && getComputedStyle(h).display !== 'none');
    if (document.body.classList.contains('cg-playing') !== on) document.body.classList.toggle('cg-playing', on);
  }
  var h0 = document.querySelector('.cafe-host');
  if (h0){
    new MutationObserver(syncPlaying).observe(h0, { attributes:true, attributeFilter:['style','class'], childList:true });
  }
  document.addEventListener('DOMContentLoaded', syncPlaying);
  setInterval(syncPlaying, 700);
} catch(e){}
})();

/* كروت أزرار الأسئلة: تدرّج جوه اللون + لمعة فوق + ظل تحت (نفس عيلة زرار «من جديد») */
(function(){
  try{
    var P=['cu','gp','cp','fg','dn','an','ml','ws','wh','wm','wsp','tf'];
    /* لون واحد محايد لكل الإجابات: الأحمر والأخضر قبل الإجابة بيوحيوا بصح/غلط */
    var GOLD='linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,0) 44%,rgba(0,0,0,.14)),linear-gradient(180deg,#FFE9A8 0%,#E7B24E 62%,#C9922F 100%)';
    var G=[GOLD,GOLD,GOLD,GOLD];
    var css='';
    P.forEach(function(p){
      G.forEach(function(g,i){
        css+='html body .cafe-host .'+p+'-o:nth-child('+(i+1)+'){background:'+g+' !important}\n';
      });
      css+='html body .cafe-host .'+p+'-o.ok{background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,0) 44%,rgba(0,0,0,.16)),linear-gradient(180deg,#3DE07F 0%,#0E8C42 100%) !important}\n';
      css+='html body .cafe-host .'+p+'-o.no{background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,0) 44%,rgba(0,0,0,.22)),linear-gradient(180deg,#B93A3A 0%,#6E1414 100%) !important}\n';
      css+='html body .cafe-host .'+p+'-o{color:#22160A !important;text-shadow:0 1px 0 rgba(255,255,255,.5) !important}\n';
    });
    var s=document.createElement('style'); s.id='cafe-quiz-cards'; s.textContent=css;
    (document.head||document.documentElement).appendChild(s);
  }catch(e){}
})();

/* شرائح الفئات: كانت بتتنادى عليها showSectionLobby وهي مش بتعمل حاجة، فالدوسة على
   «ألعاب الورق» مكانتش بتغيّر ولا كارت. الفلترة بقت هنا: كل قسم في اللوبي عنده عنوان
   (.lb-group-h) وتحته شبكة (.lb-gamegrid)، فبنخفي كل الأقسام ما عدا المختار. */
(function(){
  try{
    var ALL='كل الألعاب';
    function label(node){ return (node && node.textContent ? node.textContent : '').trim(); }
    function applyChip(chip){
      var want=label(chip), all=(want===ALL);
      var chips=[].slice.call(document.querySelectorAll('.lb-chip'));
      chips.forEach(function(c){ c.classList.toggle('on', c===chip); });
      var groups=document.querySelector('.lb-groups');
      if(!groups) return;
      var nodes=[].slice.call(groups.querySelectorAll('.lb-group-h, .lb-gamegrid'));
      var cur='';
      nodes.forEach(function(n){
        if(n.classList.contains('lb-group-h')){
          var t=n.querySelector('.lb-group-t');
          cur=t?label(t):'';
          n.style.display=(all||cur===want)?'':'none';
        } else {
          n.style.display=(all||cur===want)?'':'none';
        }
      });
      groups.scrollTop=0;
      nodes.forEach(function(n){
        if(!n.classList.contains('lb-group-h') || n.style.display==='none') return;
        var cnt=n.querySelector('.lb-group-c');
        var grid=n.nextElementSibling;
        var shown=grid&&grid.classList.contains('lb-gamegrid') ? grid.querySelectorAll('.lb-gcard').length : 0;
        if(cnt) cnt.textContent=String(shown);
      });
      var hero=document.querySelector('.lb-hero-name');
      if(hero) hero.textContent=want;
      try{ if(window.CafeAudio) CafeAudio.sfx('tap'); }catch(e){}
    }
    function sweepOverlays(){
      var lobby=document.querySelector('.cafe-lobby');
      if(!lobby) return;
      [].slice.call(lobby.querySelectorAll('.ge-mid,.ge-root')).forEach(function(n){
        try{ n.parentNode.removeChild(n); }catch(e){}
      });
    }
    document.addEventListener('click', function(ev){
      var back=ev.target&&ev.target.closest?ev.target.closest('.cafe-exit'):null;
      if(back) setTimeout(sweepOverlays, 700);
      var t=ev.target;
      var chip=(t&&t.closest)?t.closest('.lb-chip'):null;
      if(!chip) return;
      /* الشريحة بتفتح شاشة القسم بتاعتها (تصميم التطبيق) — مفيش فلترة جوه اللوبي،
         لأن الاتنين مع بعض كانوا بيسيبوا اللوبي بنص أقسام */
      /* الشريحة بتفتح شاشة القسم بتاعها بعد إنترو ٥ ثواني — مفيش فلترة جوه اللوبي:
         الاتنين مع بعض كانوا بيسيبوا اللوبي بعناوين من غير كروت */
      return;
    }, true);
  }catch(e){}
})();

/* شاشة القسم: الكروت كانت بتترسم 636×636 فالصف بيفيض والكارت الرابع يطلع شبح بحجم الشاشة.
   الشبكة بقت ٤ أعمدة بكارت بنسبة ثابتة وصورة cover. */
(function(){
  try{
    var st=document.createElement('style'); st.id='cafe-sec-grid';
    st.textContent=[
      '.sec-screen .sec-row.sec-row{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr)) !important;',
      '  gap:12px !important;padding:0 12px 16px !important;align-content:start !important;width:100% !important;box-sizing:border-box !important}',
      '.sec-screen .sec-card.sec-card{width:100% !important;height:auto !important;min-width:0 !important;min-height:0 !important;flex:none !important;',
      '  aspect-ratio:16/10 !important;border-radius:16px !important;overflow:hidden !important;',
      '  background-size:cover !important;background-position:center !important;background-repeat:no-repeat !important}',
      'html body .sec-card img{width:100% !important;height:100% !important;object-fit:cover !important;display:block !important}',
      'html body .sec-card-plate{height:34% !important;min-height:34px !important;',
      '  background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.62) 40%,rgba(0,0,0,.94) 100%) !important}',
      'html body .sec-card-name{font-size:15px !important;font-weight:900 !important;color:#FFF !important;text-shadow:0 2px 6px rgba(0,0,0,.95) !important}',
      '@media (max-width:900px){.sec-screen .sec-row.sec-row{grid-template-columns:repeat(2,minmax(0,1fr)) !important}}'
    ].join('\n');
    (document.head||document.documentElement).appendChild(st);
  }catch(e){}
})();

/* شاشة القسم: عدد الأعمدة بيتحط inline من الـJS (٣)، فالكارت الرابع بينزل لوحده ويسيب فراغ.
   بنفرض ٤ أعمدة على أي صف أقسام يظهر. */
(function(){
  try{
    function fixRow(row){
      if(!row) return;
      /* الفراغ تحت الكروت: الصف بيتوسّط رأسيًا وكروت ٣٠٠px */
      row.style.setProperty('height','calc(100vh - 150px)','important');
      row.style.setProperty('display','grid','important');
      row.style.setProperty('grid-template-columns','repeat(4,minmax(0,1fr))','important');
      row.style.setProperty('gap','12px','important');
      row.style.setProperty('align-items','start','important');
      row.style.setProperty('grid-auto-rows','300px','important');
      row.style.setProperty('align-content','center','important');
      [].slice.call(row.children).forEach(function(c){ c.style.setProperty('height','300px','important'); c.style.setProperty('align-self','start','important'); });
    }
    function scan(){ [].slice.call(document.querySelectorAll('.sec-screen .sec-row')).forEach(fixRow); }
    var mo=new MutationObserver(function(){ scan(); });
    mo.observe(document.documentElement,{childList:true,subtree:true});
    scan();
    document.addEventListener('click',function(){ setTimeout(scan,300); setTimeout(scan,900); setTimeout(scan,6000); setTimeout(scan,7500); },true);
  }catch(e){}
})();

/* ارتفاع الهيدر الفعلي بيتغير مع عرض الشاشة — الألعاب تاخد padding-top منه */
(function(){function h(){try{var t=document.querySelector('.lb-top');var v=t?Math.round(t.getBoundingClientRect().height):0;if(v>0)document.documentElement.style.setProperty('--hudh',v+'px');}catch(e){}}
h();window.addEventListener('resize',h);setTimeout(h,1200);setTimeout(h,3000);setInterval(h,4000);})();

/* محمد ٦:٢٨م (١/١): على ١٦٤٠×٧٢٠ اللوحة المربعة بتسيب نص الشاشة فاضي، والبانل لازق على الجنب.
   في الوضع الأفقي اللوحة بتاخد ارتفاع الشاشة كلها والألواح بتقعد على الجنبين. */
(function(){
  try{
    if (document.getElementById('cafe-wide-split')) return;
    var st = document.createElement('style');
    st.id = 'cafe-wide-split';
    st.textContent = [
      '@media (min-aspect-ratio:4/3){',
      /* ===== 2048 ===== */
      'html body .cafe-host.cafe-host .g2-root.g2-root{display:grid !important;',
      '  grid-template-columns:minmax(0,1fr) auto minmax(0,1fr) !important;',
      '  grid-template-rows:auto auto auto 1fr 46px 56px !important;',
      '  align-items:start !important;column-gap:22px !important;row-gap:10px !important;',
      '  padding:10px 24px 12px !important}',
      'html body .cafe-host.cafe-host .g2-root.g2-root .cafe-scene{grid-area:1 / 1 / 7 / 4 !important;z-index:0 !important}',
      'html body .cafe-host.cafe-host .g2-root.g2-root > *:not(.cafe-scene){z-index:2 !important}',
      'html body .cafe-host.cafe-host .g2-top.g2-top{grid-column:1 !important;grid-row:1 !important;',
      '  width:100% !important;max-width:none !important;padding:0 !important}',
      'html body .cafe-host.cafe-host .g2-scores{grid-column:1 !important;grid-row:2 !important;',
      '  width:100% !important;justify-content:center !important}',
      'html body .cafe-host.cafe-host .g2-prog.g2-prog{grid-column:1 !important;grid-row:3 !important;',
      '  width:100% !important;padding:0 !important;align-self:start !important}',
      'html body .cafe-host.cafe-host .g2-stage.g2-stage{grid-column:2 !important;grid-row:1 / span 6 !important;',
      '  align-self:center !important;height:auto !important;min-height:0 !important;width:auto !important}',
      'html body .cafe-host.cafe-host .g2-board.g2-board{width:calc(100vh - 30px) !important;',
      '  height:calc(100vh - 30px) !important;max-width:none !important;max-height:none !important;margin:0 auto !important}',
      'html body .cafe-host.cafe-host .g2-msg{grid-column:3 !important;grid-row:1 !important;width:100% !important}',
      'html body .cafe-host.cafe-host .g2-tip{grid-column:3 !important;grid-row:2 / span 2 !important;',
      '  width:100% !important;align-self:start !important}',
      'html body .cafe-host.cafe-host .g2-pad{grid-column:3 !important;grid-row:5 !important;',
      '  width:100% !important;align-self:end !important}',
      'html body .cafe-host.cafe-host .g2-acts.g2-acts{grid-column:3 !important;grid-row:6 !important;',
      '  width:100% !important;align-self:end !important}',
      /* ===== مطابقة الحلويات ===== */
      'html body .cafe-host.cafe-host .cd-root.cd-root{padding:10px 24px 12px !important;',
      '  column-gap:22px !important;align-items:stretch !important}',
      'html body .cafe-host.cafe-host .cd-grid{width:calc(100vh - 26px) !important;',
      '  max-width:calc(100vh - 26px) !important;height:auto !important}',
      'html body .cafe-host.cafe-host .cd-top{width:100% !important}',
      'html body .cafe-host.cafe-host .cd-scores{justify-content:center !important}',
      'html body .cafe-host.cafe-host .cd-prog,html body .cafe-host.cafe-host .cd-msg,',
      'html body .cafe-host.cafe-host .cd-tip,html body .cafe-host.cafe-host .cd-acts{',
      '  width:100% !important;max-width:none !important}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٦:٣٨م: العمود الشمال في مطابقة الحلويات كان فاضي تحت الإرشاد —
   عدّاد «حركات متبقية» بيتحط هناك وبيتابع نفس رقم الحركات بتاع اللعبة. */
(function(){
  try{
    if (document.getElementById('cd-moves-css')) return;
    var st = document.createElement('style');
    st.id = 'cd-moves-css';
    st.textContent = [
      '@media (min-aspect-ratio:4/3){',
      'html body .cafe-host.cafe-host .cd-root.cd-root{grid-template-rows:auto auto auto auto 1fr !important}',
      'html body .cafe-host.cafe-host .cd-stage{grid-row:1 / span 5 !important}',
      'html body .cafe-host.cafe-host .cd-acts{grid-row:5 !important}',
      'html body .cafe-host.cafe-host .cd-moves-mirror{grid-column:3 !important;grid-row:4 !important;align-self:start !important}',
      '}',
      'html body .cafe-host .cd-moves-mirror{display:flex;align-items:center;justify-content:space-between;gap:10px;',
      '  margin-top:10px;padding:12px 16px;border-radius:14px;border:1px solid rgba(255,217,232,.28);',
      '  background:linear-gradient(180deg,rgba(20,8,16,.82),rgba(10,4,10,.9));box-shadow:0 6px 16px rgba(0,0,0,.35)}',
      'html body .cafe-host .cd-moves-mirror span{font:800 13px Tajawal,sans-serif;color:rgba(255,217,232,.9)}',
      'html body .cafe-host .cd-moves-mirror b{font:900 26px Tajawal,sans-serif;color:#FFF3F8;direction:ltr}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);

    function build(){
      var root = document.querySelector('.cd-root'); if (!root) return;
      if (root.querySelector('.cd-moves-mirror')) return;
      var tip = root.querySelector('.cd-tip'); if (!tip) return;
      var boxes = root.querySelectorAll('.cd-box'), src = null;
      for (var i = 0; i < boxes.length; i++){ if (/حرك/.test(boxes[i].textContent || '')){ src = boxes[i]; break; } }
      if (!src) return;
      var sb = src.querySelector('b'); if (!sb) return;
      var m = document.createElement('div');
      m.className = 'cd-moves-mirror';
      m.innerHTML = '<span>حركات متبقية</span><b>' + sb.textContent + '</b>';
      tip.parentNode.insertBefore(m, tip.nextSibling);
      try{
        new MutationObserver(function(){ var b = m.querySelector('b'); if (b) b.textContent = sb.textContent; })
          .observe(sb, {childList:true, characterData:true, subtree:true});
      }catch(e){}
    }
    var tmr = null;
    new MutationObserver(function(){
      if (tmr) return;
      tmr = setTimeout(function(){ tmr = null; build(); }, 80);
    }).observe(document.body, {childList:true, subtree:true});
    build();
  }catch(e){}
})();

/* محمد ٦:٢٦م: كلمة السر — الصف التالت من الكيبورد مقطوع عند الحد السفلي على ١٦٤٠×٧٢٠.
   الكيبورد والشبكة بيتقاسموا الارتفاع بدل ما الكيبورد يطلع بره الشاشة. */
(function(){
  try{
    if (document.getElementById('cafe-wordle-fit')) return;
    var st = document.createElement('style');
    st.id = 'cafe-wordle-fit';
    st.textContent = [
      'html body .cafe-host.cafe-host .wl-root{gap:6px !important;padding-bottom:12px !important}',
      'html body .cafe-host.cafe-host .wl-keys{gap:6px !important;width:min(100%,560px) !important;max-width:560px !important}',
      'html body .cafe-host.cafe-host .wl-kr{gap:6px !important}',
      'html body .cafe-host.cafe-host .wl-k{height:46px !important;font-size:22px !important;border-radius:12px !important}',
      'html body .cafe-host.cafe-host .wl-k.wl-k2{font-size:19px !important}',
      'html body .cafe-host.cafe-host .wl-grid{height:calc(100vh - 410px) !important;max-height:calc(100vh - 410px) !important;margin:0 auto !important}',
      'html body .cafe-host.cafe-host .wl-stage{gap:8px !important;justify-content:center !important}',
      'html body .cafe-host.cafe-host .wl-msg{margin-top:0 !important}',
      '@media (max-height:640px){',
      '  html body .cafe-host.cafe-host .wl-k{height:40px !important;font-size:19px !important}',
      '  html body .cafe-host.cafe-host .wl-grid{height:calc(100vh - 380px) !important;max-height:calc(100vh - 380px) !important}',
      '}',
      /* بند ٢١ (طولي): الصف الأخير من الكيبورد (مسح/تأكيد) كان بيتقص تحت الشاشة */
      '@media (orientation:portrait){',
      '  html body .cafe-host.cafe-host .wl-root{padding-top:calc(58px + env(safe-area-inset-top)) !important}',
      '  html body .cafe-host.cafe-host .wl-top{flex-direction:column !important;align-items:stretch !important;gap:5px !important;padding:5px 10px !important}',
      '  html body .cafe-host.cafe-host .wl-name{font-size:17px !important;text-align:center !important;order:-1}',
      '  html body .cafe-host.cafe-host .wl-grid{height:min(calc(100vh - 560px),38vh) !important;max-height:min(calc(100vh - 560px),38vh) !important}',
      '  html body .cafe-host.cafe-host .wl-k{height:42px !important;font-size:21px !important}',
      '  html body .cafe-host.cafe-host .wl-k.wl-k2{font-size:15px !important}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٦:٤٩م: كاسحة الألغام — اللوحة كانت لازقة يمين ونص الشاشة الشمال جوخ فاضي.
   اللوحة بتاخد ارتفاع الشاشة والألواح بتقعد جنبها على الشمال. */
(function(){
  try{
    if (document.getElementById('cafe-mines-fit')) return;
    var st = document.createElement('style');
    st.id = 'cafe-mines-fit';
    st.textContent = [
      'html body .cafe-host.cafe-host .mn-stage{grid-template-columns:auto 520px !important;justify-content:center !important;',
      '  gap:14px 30px !important;padding:4px 10px !important}',
      'html body .cafe-host.cafe-host .mn-grid{height:100% !important;',
      '  max-height:100% !important;width:auto !important;max-width:none !important;margin:0 auto !important}',
      'html body .cafe-host.cafe-host .mn-prog{align-self:center !important}',
      'html body .cafe-host.cafe-host .mn-legend{align-self:center !important}',
      'html body .cafe-host.cafe-host .mn-prog,html body .cafe-host.cafe-host .mn-legend{max-width:520px !important}',
      /* محمد ٦:٥٣م: شريط الإرشاد ينقل لأعلى العمود الشمال (تحت بانل النقاط) عشان اللوحة تكبر — نقل مش إزالة */
      'html body .cafe-host.cafe-host .mn-tip{position:absolute !important;left:24px !important;right:auto !important;',
      '  top:174px !important;width:calc(54% - 40px) !important;max-width:620px !important;margin:0 !important;z-index:6 !important}',
      'html body .cafe-host.cafe-host .mn-grid{height:370px !important;max-height:370px !important;width:370px !important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٦:٥٥م: «ترتيب العناصر» مكسورة — الصور مكبّرة ومتراكبة.
   بنفرض الشبكة والمقاسات من بره ملف اللعبة عشان أي قاعدة ضايعة جواه متأثرش. */
(function(){
  try{
    if (document.getElementById('cafe-goods-fit')) return;
    var st = document.createElement('style');
    st.id = 'cafe-goods-fit';
    st.textContent = [
      'html body .cafe-host.cafe-host .gd-wrap{position:absolute !important;inset:0 !important;display:flex !important;',
      '  flex-direction:column !important;gap:8px !important;padding:52px 12px 12px !important}',
      'html body .cafe-host.cafe-host .gd-shelf{flex:1 1 auto !important;min-height:0 !important;display:grid !important;',
      '  grid-template-columns:repeat(4,minmax(0,1fr)) !important;grid-template-rows:repeat(6,minmax(0,1fr)) !important;',
      '  gap:6px !important;padding:8px !important;border-radius:14px !important;overflow:hidden !important}',
      'html body .cafe-host.cafe-host .gd-cell{display:grid !important;place-items:center !important;overflow:hidden !important;',
      '  padding:2px !important;min-width:0 !important;min-height:0 !important}',
      'html body .cafe-host.cafe-host .gd-cell img{width:100% !important;height:100% !important;max-width:100% !important;',
      '  max-height:100% !important;object-fit:contain !important;transform:none !important}',
      'html body .cafe-host.cafe-host .gd-top{flex:0 0 auto !important}',
      'html body .cafe-host.cafe-host .gd-bar{flex:0 0 auto !important;position:relative !important;z-index:9 !important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٦:٥٨م: «ترتيب العناصر» — الشبكة بتتقلب ٦ أعمدة × ٤ صفوف في الوضع الأفقي
   (نفس الـ٢٤ خلية، ترتيب بصري بس) والكروت بتبقى مربعة. */
(function(){
  try{
    if (document.getElementById('cafe-goods-grid64')) return;
    var st = document.createElement('style');
    st.id = 'cafe-goods-grid64';
    st.textContent = [
      'html body .cafe-host.cafe-host .gd-shelf{display:grid !important;width:auto !important;max-width:100% !important;',
      '  grid-template-columns:repeat(8,auto) !important;grid-template-rows:repeat(3,auto) !important;',
      '  justify-content:center !important;align-content:center !important;gap:8px !important;overflow:visible !important}',
      'html body .cafe-host.cafe-host .gd-cell{width:calc((100vh - 330px) / 3) !important;height:calc((100vh - 330px) / 3) !important;',
      '  aspect-ratio:1/1 !important;min-width:0 !important;min-height:0 !important}',
      'html body .cafe-host.cafe-host .gd-cell img{width:86% !important;height:86% !important;object-fit:contain !important;transform:none !important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٧:١٢م: سيمون — زرار «ابدأ/من جديد» كان بيتقص عند الحد السفلي، فبيبان إن مفيش زرار.
   اللوحة بتصغر شوية عشان الرسالة والزرار يبانوا كاملين. */
(function(){
  try{
    if (document.getElementById('cafe-simon-fit')) return;
    var st = document.createElement('style');
    st.id = 'cafe-simon-fit';
    st.textContent = [
      'html body .cafe-host.cafe-host .sm-pad{width:min(100%,calc(100vh - 330px)) !important;max-width:min(100%,520px) !important}',
      'html body .cafe-host.cafe-host .sm-root{justify-content:flex-start !important;gap:6px !important;padding-bottom:12px !important}',
      'html body .cafe-host.cafe-host .sm-stage{flex:1 1 auto !important;min-height:0 !important}',
      'html body .cafe-host.cafe-host .sm-msg{min-height:22px !important;position:relative !important;z-index:9 !important}',
      'html body .cafe-host.cafe-host .sm-acts{position:relative !important;z-index:9 !important;flex:0 0 auto !important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٧:١٢م: أونو — اسم اللاعب بيتزنق تحت أيقونة الكوتشينة في شريط المقاعد.
   الاسم بياخد مساحته الأول والمروحة بتتصغّر. */
(function(){
  try{
    if (document.getElementById('cafe-uno-names')) return;
    var st = document.createElement('style');
    st.id = 'cafe-uno-names';
    st.textContent = [
      'html body .cafe-host.cafe-host .un-top{padding:6px 14px 0 !important;gap:6px !important}',
      'html body .cafe-host.cafe-host .un-seat{max-width:35% !important;padding:4px 8px !important}',
      'html body .cafe-host.cafe-host .un-nm{max-width:none !important;flex:1 1 auto !important;min-width:38px !important;font-size:11.5px !important}',
      'html body .cafe-host.cafe-host .un-fan{flex:0 0 auto !important}',
      'html body .cafe-host.cafe-host .un-cnt{flex:0 0 auto !important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٧:٢١م: باكارات — صندوق الرسالة كان بيقعد فوق زرار «وزّع» فيبلع الضغطة،
   فالكروت مش بتتوزّع. الرسالة بقت فوق النص ومش بتاخد ضغطات، والكروت والأزرار كبرت شوية. */
(function(){
  try{
    if (document.getElementById('cafe-baccarat-fit')) return;
    var st = document.createElement('style');
    st.id = 'cafe-baccarat-fit';
    st.textContent = [
      'html body .cafe-host.cafe-host .bc-msg{pointer-events:none !important;top:auto !important;bottom:auto !important;',
      '  left:50% !important;transform:translateX(-50%) !important;margin-top:6px !important;position:relative !important;',
      '  order:-1 !important;z-index:4 !important}',
      'html body .cafe-host.cafe-host .bc-root{--cw:clamp(70px,14vh,132px) !important}',
      'html body .cafe-host.cafe-host .bc-btn{padding:11px 20px !important;font-size:13px !important;min-width:96px !important}',
      'html body .cafe-host.cafe-host .bc-ctl{padding:6px 12px 12px !important;gap:10px !important}',
      'html body .cafe-host.cafe-host .bc-card{box-shadow:0 8px 18px rgba(0,0,0,.62),inset 0 2px 3px rgba(255,255,255,.7) !important}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* محمد ٧:٢٤م: في كاسحة الألغام وشد الحبل فيه زرار «رجوع» بيقعد تحت-شمال فوق أول زرار
   في الشريط السفلي. بنسيب فراغ 86px على شمال الشريط عشان الزرار يبان من غير تراكب.
   وكمان عنوان كاسحة الألغام كان مقطوع من فوق. */
(function(){
  try{
    if (document.getElementById('cafe-bottom-gutter')) return;
    var st = document.createElement('style');
    st.id = 'cafe-bottom-gutter';
    st.textContent = [
      'html body .cafe-host.cafe-host .mn-acts{padding-left:86px !important;box-sizing:border-box !important}',
      'html body .cafe-host.cafe-host .tg-acts{padding-left:86px !important;box-sizing:border-box !important}',
      'html body .cafe-host.cafe-host .mn-top{padding-top:8px !important}',
      'html body .cafe-host.cafe-host .mn-name{padding-top:2px !important}',
      'html body .cv-cover.cv-photo::before{background:linear-gradient(180deg,rgba(6,9,13,.50) 0%,rgba(6,9,13,.18) 12%,rgba(6,9,13,.04) 26%,rgba(6,9,13,.34) 38%,rgba(6,9,13,.74) 48%,rgba(6,9,13,.90) 60%,rgba(6,9,13,.95) 74%,rgba(6,9,13,.97) 100%) !important}',
      'html body .cv-cover.cv-photo{background-image:linear-gradient(180deg,rgba(6,9,13,.28) 0%,rgba(6,9,13,.34) 30%,rgba(6,9,13,.72) 62%,rgba(6,9,13,.93) 100%),url("assets/tex/cafe-table.jpg") !important;background-size:cover,cover !important;background-position:center center !important;background-repeat:no-repeat !important;background-color:#0b120e !important}',
      'html body .cv-cover.cv-photo .cv-mode.cv-primary{border:1.5px solid #FFF3CE !important;background:linear-gradient(180deg,#FFF3CE 0%,#FFE1A0 40%,#F3C56A 64%,#C89A3E 100%) !important;box-shadow:0 8px 0 -1px #A9791F,0 18px 32px rgba(0,0,0,.55),inset 0 2px 0 #FFFDF2,inset 0 -3px 0 rgba(120,80,15,.4) !important}',
      'html body .cv-cover.cv-photo .cv-mode.cv-primary:active{transform:translateY(3px) !important;box-shadow:0 3px 0 -1px #A9791F,0 8px 16px rgba(0,0,0,.5) !important}',
      'html body .cv-cover.cv-photo .cv-title{font-size:34px !important}',
      'html body .cv-cover.cv-photo .cv-modes{gap:12px !important}',
      'html body .cv-top button.cafe-icon{display:none !important}',
      'html body .cv-cover.cv-photo .cv-title{margin-top:0 !important}',
      'html body .cv-cover.cv-photo{padding-top:6px !important;gap:8px !important}',
      'html body .cv-cover.cv-photo .cv-modes{margin-top:2px !important}',
      'html body .ge-root.ge-root{background-image:linear-gradient(180deg,rgba(6,9,13,.30) 0%,rgba(6,9,13,.40) 34%,rgba(6,9,13,.78) 64%,rgba(6,9,13,.94) 100%),url("assets/tex/cafe-table.jpg") !important;background-size:cover,cover !important;background-position:center center !important;background-repeat:no-repeat !important;background-color:#0b120e !important}',
      'html body .ge-root.ge-root .ge-mid{display:none !important}',
      'html body .ge-root.ge-root .ge-hero-wrap{border:1.5px solid rgba(243,197,106,.55) !important;border-radius:18px !important;background:linear-gradient(180deg,rgba(10,16,13,.55),rgba(10,16,13,.78)) !important;box-shadow:0 14px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06) !important;padding:16px 14px !important;gap:6px !important;flex:0 0 auto !important}',
      'html body .cafe-host.cafe-host .spt-acts{max-width:100% !important;overflow:hidden !important;box-sizing:border-box !important}',
      'html body .cafe-host.cafe-host .spt-act{min-width:0 !important;flex:1 1 0 !important;white-space:normal !important;line-height:1.25 !important;padding:12px 6px !important}',
      'html body .ge-root.ge-root .ge-mid-old{height:168px !important;background-size:contain !important;background-position:center center !important;background-repeat:no-repeat !important;box-shadow:0 18px 40px rgba(0,0,0,.6),inset 0 0 0 1.5px rgba(243,197,106,.6) !important}',
      'html body .ge-root.ge-root .ge-stake{padding-left:70px !important}',
      'html body .ge-root.ge-root .ge-bot{padding-left:0 !important}',
      'html body .ge-root.ge-root .ge-name{font-size:27px !important;text-shadow:0 2px 14px rgba(0,0,0,.9) !important}',
      'html body .ge-root.ge-root .ge-play{border:1.5px solid #FFF3CE !important;background:linear-gradient(180deg,#FFF3CE 0%,#FFE1A0 40%,#F3C56A 64%,#C89A3E 100%) !important;box-shadow:0 8px 0 -1px #A9791F,0 18px 32px rgba(0,0,0,.55),inset 0 2px 0 #FFFDF2,inset 0 -3px 0 rgba(120,80,15,.4) !important}',
      'html body .ge-root.ge-root .ge-play:active{transform:translateY(3px) !important;box-shadow:0 3px 0 -1px #A9791F,0 8px 16px rgba(0,0,0,.5) !important}',
      'html body .ge-root.ge-root .ge-shop{border:1.5px solid rgba(243,197,106,.6) !important;box-shadow:0 6px 0 -1px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.08) !important}',
      /* كاسحة الألغام: اللوحة في النص وكبيرة قد ما الشاشة تسمح */
      'html body .cafe-host.cafe-host .mn-top{padding:0 !important;gap:2px !important}',
      'html body .cafe-host.cafe-host .mn-stage{display:block !important;position:relative !important;padding:0 !important}',
      'html body .cafe-host.cafe-host .mn-grid{position:absolute !important;left:50% !important;top:0 !important;transform:translateX(-50%) !important;height:100% !important;width:auto !important;max-height:100% !important;max-width:none !important;aspect-ratio:1/1 !important;margin:0 !important}',
      'html body .cafe-host.cafe-host .mn-prog{position:absolute !important;right:6px !important;top:2px !important;width:min(30%,430px) !important;max-width:430px !important}',
      'html body .cafe-host.cafe-host .mn-legend{position:absolute !important;right:6px !important;bottom:2px !important;width:min(30%,430px) !important;max-width:430px !important}',
      'html body .cafe-host.cafe-host .mn-tip{max-width:min(32%,420px) !important;font-size:11.5px !important;line-height:1.5 !important}',
      'html body .cafe-host.cafe-host .mn-tip{top:190px !important;left:16px !important}',
      /* الفرق بين الصورتين: الكارت ياخد أطول ارتفاع متاح */
      'html body .cafe-host.cafe-host .spt-stage{max-height:calc(100vh - 190px) !important}',
      /* الفرق بين الصورتين: الكارت المربع جوه بانل دهبي بعرض الشاشة */
      'html body .cafe-host.cafe-host .spt-panel-wrap{flex:1 1 auto;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;padding:10px 12px;border-radius:20px;border:2px solid rgba(245,196,81,.55);background:linear-gradient(180deg,rgba(24,16,8,.88),rgba(10,7,4,.92));box-shadow:0 14px 30px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.06)}',
      'html body .cafe-host.cafe-host .spt-panel-wrap .spt-stage{flex:0 0 auto;margin:0 !important}',
      /* ——— موبايل طولي: اللوحات والألعاب تتحسب على العرض مش على ارتفاع الشاشة الأفقي ——— */
      '@media (orientation:portrait){',
      'html body .cafe-host.cafe-host .mn-stage{display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:flex-start !important;gap:8px !important}',
      'html body .cafe-host.cafe-host .mn-grid{position:static !important;left:auto !important;top:auto !important;transform:none !important;width:min(100%,calc(100vh - 430px)) !important;height:auto !important;max-width:100% !important;aspect-ratio:1/1 !important;margin:0 auto !important;flex:0 0 auto !important}',
      'html body .cafe-host.cafe-host .mn-prog{position:static !important;right:auto !important;top:auto !important;width:100% !important;max-width:100% !important;order:-1 !important}',
      'html body .cafe-host.cafe-host .mn-legend{position:static !important;right:auto !important;bottom:auto !important;width:100% !important;max-width:100% !important}',
      'html body .cafe-host.cafe-host .mn-tip{position:absolute !important;top:166px !important;left:10px !important;right:10px !important;width:auto !important;max-width:none !important;margin:0 !important;font-size:10.5px !important;line-height:1.45 !important;padding:6px 9px !important;z-index:2 !important}',
      'html body .cafe-host.cafe-host .spt-panel-wrap{flex:0 0 auto !important;height:auto !important;padding:10px 12px !important;margin:auto 0 !important}',
      'html body .cafe-host.cafe-host .spt-panel-wrap .spt-stage{height:auto !important;width:100% !important;aspect-ratio:1/1 !important;max-height:none !important}',
      '}',
      '@media (orientation:landscape){',
      'html body .cafe-host.cafe-host .spt-panel-wrap .spt-stage{height:auto !important;aspect-ratio:1/1 !important;width:min(100%,calc(100vh - 200px)) !important;max-height:100% !important}',
      '}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  }catch(e){}
})();

/* ——— صورة الكوفر تغطي الصفحة كلها مش صندوق في النص ——— */
(function(){
  function paint(){
    try{
      var cv=document.querySelector('.cv-cover.cv-photo');
      if(!cv) return;
      var host=cv.closest('.cafe-host')||cv.closest('.cafe-root');
      if(!host) return;
      var bi=cv.style.backgroundImage||'';
      if(!bi||bi==='none') return;
      if(host.getAttribute('data-cvbg')===bi) return;
      host.setAttribute('data-cvbg',bi);
      host.style.setProperty('background-image','linear-gradient(180deg,rgba(6,9,13,.28),rgba(6,9,13,.93)),url("assets/tex/cafe-table.jpg")','important');
      host.style.setProperty('background-size','cover','important');
      host.style.setProperty('background-position','center center','important');
      host.style.setProperty('background-repeat','no-repeat','important');
    }catch(e){}
  }
  setInterval(paint,400);
})();

/* ——— الفرق بين الصورتين: بانل عريض حوالين الكارت المربع ——— */
(function(){
  function wrap(){
    try{
      var st=document.querySelector('.spt-stage');
      if(!st||!st.parentNode) return;
      if(st.parentNode.className && (''+st.parentNode.className).indexOf('spt-panel-wrap')>=0) return;
      var w=document.createElement('div'); w.className='spt-panel-wrap';
      st.parentNode.insertBefore(w, st); w.appendChild(st);
    }catch(e){}
  }
  setInterval(wrap,500);
})();
