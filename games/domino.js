/* ============================================================
   دومينو · Money Cafe Games
   Offline double-six dominoes (Egyptian café rules)
   Pure JS, no dependencies. Mount with: DominoGame.mount(element)
   ============================================================ */
(function (global) {
'use strict';

/* ------------------------------------------------------------
   Styles (injected so the game is one self-contained file)
   ------------------------------------------------------------ */
var CSS = `
.dm-root{--felt1:#1C8A63;--felt2:#0B4A35;--gold:#F3C56A;--gold2:#D8A43A;--ink:#EEF3F7;--muted:#8FA0AE;
  --card:#151D27;--card2:#1C2632;--line:rgba(255,255,255,.08);--ivory:#FCFBF6;--edge:#E4DDCB;--pip:#1A2231;
  position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;
  font-family:'Cairo',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);font-size:15px;line-height:1.5;
  background:radial-gradient(120% 80% at 50% -10%,#16202C 0%,#0E141C 45%,#080B10 100%);
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:manipulation;direction:rtl;}
.dm-root *{box-sizing:border-box;}
/* ---- cafe table: wood surface, warm lamp, contact shadows ---- */
.dm-root,.ld-root{
  background-color:#3A2415;
  background-image:
    radial-gradient(120% 62% at 50% -18%, rgba(255,214,150,.30) 0%, rgba(255,205,140,.10) 38%, rgba(255,200,130,0) 66%),
    radial-gradient(80% 50% at 50% 118%, rgba(0,0,0,.62) 0%, rgba(0,0,0,0) 62%),
    repeating-linear-gradient(91deg, rgba(0,0,0,.13) 0px, rgba(0,0,0,.13) 2px, rgba(255,255,255,.045) 2px, rgba(255,255,255,.045) 4px, rgba(0,0,0,.06) 4px, rgba(0,0,0,.06) 9px, rgba(255,255,255,.02) 9px, rgba(255,255,255,.02) 13px),
    repeating-linear-gradient(89deg, rgba(0,0,0,.16) 0px, rgba(0,0,0,0) 26px, rgba(0,0,0,.16) 54px),
    linear-gradient(168deg,#6B4526 0%,#4A2E19 38%,#33200F 72%,#22150A 100%);
  background-blend-mode:normal,normal,overlay,multiply,normal;
}
.dm-root::before,.ld-root::before{
  content:"";position:absolute;inset:0;pointer-events:none;z-index:0;
  background:
    radial-gradient(38% 22% at 50% 0%, rgba(255,226,170,.20), rgba(255,226,170,0) 70%),
    radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%);
}
.dm-root>*,.ld-root>*{position:relative;z-index:1;}

.dm-root.dm-theme-wood{background:radial-gradient(120% 80% at 50% -10%,#3A2A1C,#1E1610 60%,#120D09 100%);}
.dm-root.dm-theme-night{background:radial-gradient(120% 80% at 50% -10%,#F7F1DF,#D8C9A2 55%,#B9A87E 100%);}

/* ---------- lobby ---------- */
.dm-home{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;justify-content:safe center;gap:16px;padding:18px 18px 34px;overflow-y:auto;-webkit-overflow-scrolling:touch;
  animation:dm-in .32s cubic-bezier(.22,1,.36,1);}
@keyframes dm-in{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
.dm-lobby-top{display:flex;align-items:center;gap:10px;width:100%;}
.dm-lobby-spacer{flex:1;}
.dm-icon-btn{width:42px;height:42px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);
  font-size:20px;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:0 0 auto;
  transition:transform .12s ease,background .18s ease;}
.dm-icon-btn:active{transform:scale(.94);background:var(--card2);}
.dm-chip{display:flex;align-items:center;gap:6px;padding:2px 9px;border-radius:999px;background:rgba(255,255,255,.05);
  border:1px solid var(--line);font-size:11px;font-weight:700;color:var(--ink);min-height:0;line-height:1.35;}
.dm-chip .dm-chip-v{font-size:12.5px;font-weight:800;color:#FFE2A8;}
.dm-top .dm-chip{padding:1px 8px;}
/* the table's coin readout is a thin bar, not the big pill it was */
.dm-top .dm-chip.dm-chip-btn{min-height:0;height:26px;padding:0 9px;border-radius:13px;font-size:11px;gap:5px;}
.dm-top .dm-chip.dm-chip-btn .dm-chip-v{font-size:13px;line-height:1;}
.dm-top .dm-chip.dm-chip-btn svg{width:12px;height:12px;display:block;}
.dm-top .dm-round{font-size:11px;}
.dm-chip-btn{cursor:pointer;min-height:40px;font-family:inherit;background:rgba(243,197,106,.12);border-color:rgba(243,197,106,.32);color:#FFE9BE;}
.dm-logo{display:flex;gap:10px;margin-bottom:2px;}
.dm-cover-art{display:flex;align-items:center;justify-content:center;gap:-10px;height:150px;}
.dm-cover-art .dm-tile{margin:0 -6px;}
.dm-title{font-size:34px;font-weight:800;letter-spacing:.5px;text-align:center;line-height:1.2;
  background:linear-gradient(180deg,#FFFFFF,#F3C56A 75%);-webkit-background-clip:text;background-clip:text;color:transparent;}
.dm-sub{font-size:12.5px;color:var(--muted);text-align:center;margin-top:-10px;font-weight:600;}
.dm-modes{display:flex;flex-direction:column;gap:12px;width:100%;max-width:400px;margin-top:6px;}
.dm-mode{position:relative;display:flex;align-items:center;gap:14px;width:100%;padding:16px;border-radius:20px;
  border:1px solid var(--line);background:linear-gradient(160deg,var(--card2),var(--card));color:var(--ink);
  font-family:inherit;font-size:17px;font-weight:800;cursor:pointer;text-align:right;
  box-shadow:0 10px 26px rgba(0,0,0,.32);transition:transform .14s ease,box-shadow .18s ease;}
.dm-mode:active{transform:scale(.98);}
.dm-mode .dm-mode-ico{width:46px;height:46px;border-radius:15px;display:grid;place-items:center;flex:0 0 auto;
  background:rgba(255,255,255,.07);color:#CFE0EA;}
.dm-mode .dm-mode-sub{display:block;font-size:12px;font-weight:600;color:var(--muted);margin-top:4px;line-height:1.6;}
.dm-mode.dm-primary{border-color:rgba(243,197,106,.5);
  background:linear-gradient(160deg,rgba(243,197,106,.22),rgba(243,197,106,.06) 60%,var(--card));}
.dm-mode.dm-primary .dm-mode-ico{background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.dm-mode.dm-primary .dm-mode-sub{color:#D9C39A;}
.dm-row{display:flex;align-items:center;gap:10px;width:100%;max-width:400px;justify-content:space-between;}
.dm-label{font-size:12.5px;font-weight:700;color:var(--muted);}
.dm-seg{display:flex;gap:4px;background:rgba(0,0,0,.32);padding:4px;border-radius:14px;border:1px solid var(--line);}
.dm-seg button{border:0;background:transparent;color:var(--muted);font-family:inherit;font-size:12.5px;font-weight:700;
  padding:8px 14px;border-radius:10px;cursor:pointer;transition:background .18s ease,color .18s ease;}
.dm-seg button.dm-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.dm-hint{font-size:11.5px;color:#6F8394;text-align:center;max-width:340px;line-height:1.9;}

/* ---------- game screen ---------- */
.dm-game{position:relative;flex:1;display:flex;flex-direction:column;min-height:0;animation:dm-in .3s cubic-bezier(.22,1,.36,1);}
.dm-game::before{content:"";position:absolute;left:0;right:0;top:0;height:96px;pointer-events:none;z-index:0;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 30%,transparent) 0%,transparent 100%);}
.dm-game > *{position:relative;z-index:1;}
.dm-top{display:flex;align-items:center;gap:8px;padding:calc(10px + var(--notice-h,0px)) 12px 8px;position:relative;z-index:2;}
.dm-scores{display:flex;gap:6px;flex:1;justify-content:center;flex-wrap:wrap;}
.dm-chip.dm-me{border-color:rgba(243,197,106,.45);background:rgba(243,197,106,.14);color:#FFE9BE;}
.dm-round{font-size:12px;color:var(--muted);white-space:nowrap;font-weight:700;}

.dm-table{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;padding:34px 10px 0;}
.dm-mid{display:flex;flex:1;min-height:0;gap:6px;width:100%;align-items:center;}
.dm-seat{display:flex;align-items:center;justify-content:center;flex:0 0 auto;}
.dm-seat-side{width:40px;flex-direction:column;gap:4px;align-items:center;overflow:visible;}
/* my own plate sits bottom-left, opposite the opponent, the way the café table reads */
.dm-seat-me{position:absolute;left:10px;bottom:216px;z-index:6;display:flex;flex-direction:row;align-items:center;gap:6px;
  padding:3px 10px 3px 4px;border-radius:999px;
  background:linear-gradient(180deg,rgba(24,50,40,.92),rgba(6,22,16,.95));
  border:1px solid rgba(214,176,90,.62);
  box-shadow:inset 0 1px 0 rgba(255,238,196,.30), 0 4px 12px rgba(0,0,0,.45);}
.dm-seat-me .dm-ava{width:26px;height:26px;border-radius:50%;overflow:hidden;flex:0 0 auto;background:#0d2a20;
  box-shadow:0 0 0 2px rgba(226,190,110,.9), 0 0 0 3px rgba(0,0,0,.45), 0 2px 6px rgba(0,0,0,.45);}
.dm-seat-me .dm-ava svg,.dm-seat-me .dm-ava img{width:100%;height:100%;display:block;}
.dm-seat-me b{font-size:12px;font-weight:900;color:#FFE9BE;}
/* the turn clock and the emoji button live on the right edge, as on the café table */
.dm-timer{position:absolute;right:38px;top:82px;z-index:9;min-width:44px;height:34px;
  padding:0 6px;border-radius:999px;display:grid;place-items:center;font-size:15px;font-weight:900;color:#FFE9BE;
  background:linear-gradient(180deg,rgba(30,58,46,.95),rgba(6,22,16,.97));
  border:2px solid rgba(226,190,110,.9);
  box-shadow:0 4px 12px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,240,200,.35), inset 0 -2px 4px rgba(0,0,0,.4);}

.dm-timer.dm-low{color:#FFB4A2;border-color:rgba(255,120,90,.6);}
.dm-emoji-wrap{position:absolute;right:8px;bottom:10px;z-index:8;}
.dm-emoji-wrap button{width:34px;height:34px;border-radius:50%;}
.dm-seat-me i{font-style:normal;font-size:10px;color:#CFE6DA;font-weight:700;}
.dm-seat-top .dm-seat-pill .dm-ava{width:24px;height:24px;border-radius:50%;overflow:hidden;flex:0 0 auto;background:#0d2a20;margin-inline-end:2px;
  box-shadow:0 0 0 2px rgba(226,190,110,.85), 0 0 0 3px rgba(0,0,0,.4);}
.dm-seat-top .dm-seat-pill .dm-ava svg,.dm-seat-top .dm-seat-pill .dm-ava img{width:100%;height:100%;display:block;}
.dm-seat-top .dm-seat-score{font-size:10px;font-weight:900;color:#F2FBF4;padding:1px 8px;border-radius:999px;line-height:15px;white-space:nowrap;flex:0 0 auto;
  background:linear-gradient(90deg,#1F9E58 0 var(--pct,0%),rgba(6,26,18,.72) var(--pct,0%) 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.20),0 2px 6px rgba(0,0,0,.35);}
.dm-sixstrip{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;width:100%;padding:4px 2px 6px;}
.dm-sixstrip .dm-ava{display:none;}
.dm-sixstrip .dm-sixchip{flex-direction:column;justify-content:center;gap:1px;padding:4px 2px;border-radius:12px;line-height:1.15;}
.dm-sixchip{display:flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;
  background:linear-gradient(180deg,rgba(26,48,40,.92),rgba(7,22,17,.95));
  border:1px solid rgba(214,176,90,.5);font-size:11px;font-weight:800;color:#E6F0EA;
  box-shadow:inset 0 1px 0 rgba(255,238,196,.28), 0 3px 9px rgba(0,0,0,.35);}
.dm-sixchip.dm-active{background:linear-gradient(160deg,color-mix(in srgb,var(--acc,#F3C56A) 28%,transparent),color-mix(in srgb,var(--acc,#F3C56A) 14%,transparent));border-color:color-mix(in srgb,var(--acc,#F3C56A) 50%,transparent);color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.dm-sixcount{color:#FFE2A8;}
.dm-sixpts{color:#BFD3E0;font-weight:800;font-size:11px;}
.dm-sixnums{display:flex;align-items:baseline;justify-content:center;gap:2px;white-space:nowrap;}
/* nine tiles in a hand need to fit a phone width */
.dm-six .dm-board{max-height:none;}
.dm-six .dm-mid{align-items:stretch;}
.dm-six .dm-board{margin:0;}
.dm-six .dm-hand{gap:4px;}
.dm-six .dm-tile.dm-hand{width:34px;height:68px;}
.dm-six .dm-tile.dm-hand .dm-pip{width:3px;height:3px;}
/* the four ways to play fit one screen on a phone held sideways: two columns,
   compact cards, and the rules line still readable */
.dm-root .cv-modes{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:0;max-width:100%;}
.dm-root .cv-mode{padding:6px 9px;border-radius:14px;gap:7px;font-size:13.5px;line-height:1.25;}
.dm-root .cv-mode .cv-mode-sub{font-size:10px;line-height:1.42;margin-top:1px;}
.dm-root .cv-seg button.cv-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.dm-root .cv-mode .cv-mode-ico{width:30px;height:30px;border-radius:10px;}
.dm-root .cv-mode .cv-mode-ico svg{width:16px;height:16px;}
.dm-root .cv-record{display:none;}
.dm-root .cv-record b{font-size:11px;}
.dm-root .cv-title{font-size:22px;margin-top:0;}
/* the chosen way wears the app's gold, not a mint green that belongs to no screen */
.dm-root .cv-cover.cv-photo .cv-mode.cv-primary{background:linear-gradient(160deg,#FFD98A,#D9A23A);color:#2A1B04;
  border-color:rgba(255,217,138,.55);box-shadow:0 10px 26px rgba(217,162,58,.28);}
.dm-root .cv-cover.cv-photo .cv-mode.cv-primary .cv-mode-sub{color:#4A3408;font-weight:700;}
.dm-root .cv-cover.cv-photo .cv-mode.cv-primary .cv-mode-ico{background:rgba(42,27,4,.14);color:#2A1B04;}
/* the balance chip clears the maintenance bar, and the cover's own back arrow steps
   aside because the app already carries one */
.dm-root .cv-top{padding-top:var(--notice-h,0px);}
.dm-root .cv-top .cafe-icon{display:none;}
.dm-root .cv-cover.cv-photo{padding-bottom:6px;}
.dm-root .cv-cover.cv-photo .cv-foot{display:none;}
.dm-root .cv-cover.cv-photo .cv-tag{margin-top:0;font-size:10.5px;}
/* the four ways the way the original shows them: four cards, each a big domino
   picture with the way's name across it, all four fully on screen with no scrolling */
.dm-root .cv-cover.cv-photo{padding:2px 12px 2px;gap:3px;}
/* the balance chip is a thin bar, not a big pill, so the four cards get the room */
.dm-root .cv-cover.cv-photo .cv-top{min-height:0;padding-top:var(--notice-h,0px);gap:6px;align-items:center;}
.dm-root .cv-cover.cv-photo .cv-chip{height:26px;min-height:26px;padding:0 10px;border-radius:13px;font-size:11px;gap:6px;}
.dm-root .cv-cover.cv-photo .cv-chip-v{font-size:12.5px;}
.dm-root .cv-cover.cv-photo .cafe-lobby-spacer{display:none;}
.dm-root .cv-cover.cv-photo .cv-title{font-size:19px;line-height:1.1;margin:0;}
/* the cover parks the title at the bottom (margin-top:auto), which is what pushed the
   fourth card off screen: bring the whole block up and keep every row compact */
.dm-root .cv-cover.cv-photo .cv-title{margin-top:0 !important;}
.dm-root .cv-cover.cv-photo .cv-row{gap:6px;}
.dm-root .cv-cover.cv-photo .cv-seg button{padding:4px 10px;font-size:11.5px;}
.dm-root .cv-cover.cv-photo .cv-rowbtn{padding:3px 12px;font-size:11.5px;min-height:0;}
.dm-root .cv-cover.cv-photo .cv-rowbtn{gap:8px;}
.dm-root .cv-cover.cv-photo .cv-rowbtn-ico{width:22px;height:22px;border-radius:8px;}
.dm-root .cv-cover.cv-photo .cv-rowbtn-ico svg{width:13px;height:13px;}
/* one line instead of a label stacked over its summary */
.dm-root .cv-cover.cv-photo .cv-rowbtn-body{flex-direction:row;align-items:baseline;gap:8px;white-space:nowrap;overflow:hidden;}
.dm-root .cv-cover.cv-photo .cv-rowbtn-sub{font-size:10.5px;color:#A9BCCB;}
.dm-root .cv-cover.cv-photo .cv-rowbtn-arrow{font-size:14px;}
.dm-root .cv-cover.cv-photo .cv-label{font-size:12px;}
.dm-root .cv-cover.cv-photo .cv-tag{font-size:10px;line-height:1.4;margin:1px 0 6px;}
.dm-root .cv-cover.cv-photo .cv-modes{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;
  width:min(100%,264px);margin:0 auto;}
.dm-root .cv-cover.cv-photo .cv-mode{position:relative;display:block;aspect-ratio:1.55/1;padding:0;
  border-radius:14px;overflow:hidden;background:radial-gradient(120% 110% at 50% 0%,#4A3520,#241A10 72%);
  border:1px solid rgba(243,197,106,.32);box-shadow:0 6px 14px rgba(0,0,0,.35);
  font-size:15px;line-height:1.05;letter-spacing:.3px;color:#FFF0CC;text-shadow:0 2px 5px rgba(0,0,0,.9);}
.dm-root .cv-cover.cv-photo .cv-mode .cv-mode-ico{position:absolute;left:9%;right:9%;top:7%;bottom:30%;
  width:auto;height:auto;border-radius:0;background:transparent;display:flex;align-items:center;justify-content:center;}
/* the pair of tiles that fills each card: two domino faces, tilted, one colour each */
.dm-root .cv-cover.cv-photo .dm-way-pair{display:flex;align-items:center;justify-content:center;width:100%;height:100%;}
.dm-root .cv-cover.cv-photo .dm-way-tile{display:flex;height:100%;align-items:center;justify-content:center;
  transform:rotate(var(--rot,0deg));filter:drop-shadow(0 5px 10px rgba(0,0,0,.55));}
.dm-root .cv-cover.cv-photo .dm-way-tile + .dm-way-tile{margin-inline-start:-7%;}
.dm-root .cv-cover.cv-photo .dm-way-tile svg{height:100%;width:auto;display:block;}
.dm-root .cv-cover.cv-photo .cv-mode > span:not(.cv-mode-ico){position:absolute;left:0;right:0;bottom:0;
  display:flex;flex-direction:column;align-items:center;padding:1px 4px 2px;
  background:linear-gradient(180deg,rgba(14,9,4,0) 0%,rgba(14,9,4,.55) 40%,rgba(14,9,4,.92) 100%);}
.dm-root .cv-cover.cv-photo .cv-mode .cv-mode-sub{font-size:8.5px;line-height:1.3;margin-top:0;color:#E8D9B8;}
/* the four bet rooms, as the original lays them out: a green strip with the stake,
   the number big, and how many players are in that room right now */
.dm-rooms{width:min(94vw,520px);}
.dm-rooms h2{margin:0 0 2px;}
.dm-rooms-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:8px 0 10px;}
.dm-room{display:flex;flex-direction:column;align-items:stretch;gap:0;padding:0;border-radius:12px;overflow:hidden;
  border:1px solid rgba(243,197,106,.4);background:linear-gradient(180deg,#F6EEDC,#E7DAC0);
  box-shadow:0 6px 14px rgba(0,0,0,.42);cursor:pointer;font-family:inherit;}
.dm-room:active{transform:scale(.985);}
.dm-room-top{display:flex;align-items:center;justify-content:center;gap:5px;padding:4px 6px;
  background:linear-gradient(180deg,#2FA45E,#1E7B45);color:#EAFFF2;font-size:11.5px;font-weight:900;}
.dm-room-top svg{width:11px;height:11px;}
.dm-room-num{display:block;padding:9px 4px 3px;font-size:26px;line-height:1;font-weight:900;color:#D2691E;
  font-family:var(--f-d);text-align:center;letter-spacing:0;}
.dm-room-foot{display:flex;align-items:center;justify-content:flex-start;gap:3px;padding:0 7px 5px;
  font-size:10px;font-weight:800;color:#6B5B45;}
.dm-room-foot svg{width:9px;height:9px;}
.dm-root .cv-sub{font-size:12px;margin-top:2px;}
@media (min-width:520px){ .dm-six .dm-tile.dm-hand{width:46px;height:92px;} }
.dm-seat-top{padding:2px 0 4px;}
.dm-seat-head{display:flex;align-items:center;gap:6px;justify-content:center;}
.dm-ava{width:22px;height:22px;border-radius:8px;display:grid;place-items:center;font-size:11px;font-weight:800;
  background:rgba(255,255,255,.1);color:#CFE0EA;flex:0 0 auto;}
.dm-seat.dm-active .dm-ava{background:linear-gradient(160deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));color:#2A1B04;}
.dm-seat-name{font-size:10.5px;color:var(--muted);white-space:nowrap;font-weight:700;max-width:70px;overflow:hidden;text-overflow:ellipsis;}
.dm-seat.dm-active .dm-seat-name{color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.dm-count{font-size:10px;color:#6F8394;font-weight:800;}
.dm-seat.dm-active .dm-count{color:color-mix(in srgb,var(--acc,#F3C56A) 58%,#fff);}
.dm-backstack{display:flex;gap:3px;align-items:center;justify-content:center;flex-wrap:wrap;max-width:100%;}
.dm-seat-side .dm-backstack{flex-direction:column;max-height:100%;}
/* ضهر الحجر: كان أبيض كريمي فاضي فبيتقري كحجر مقلوب من غير وش. بقى ضهر
   دومينو حقيقي: جوخ أخضر غامق بحرف دهبي ونقشة في النص. */
.dm-back{width:17px;height:34px;border-radius:5px;
  border:1px solid rgba(243,197,106,.78);
  background:linear-gradient(160deg,#227754 0%,#14533A 48%,#0B3326 100%);
  box-shadow:0 3px 7px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.14);
  position:relative;overflow:hidden;}
.dm-back::before{content:"";position:absolute;inset:14% 12%;border-radius:3px;
  border:1px solid rgba(243,197,106,.5);
  background:radial-gradient(circle at 50% 50%, rgba(243,197,106,.45) 0 22%, rgba(243,197,106,0) 24%);}
.dm-back::after{content:"";position:absolute;left:8%;right:8%;top:50%;height:1px;
  background:linear-gradient(90deg,rgba(243,197,106,0),rgba(243,197,106,.85),rgba(243,197,106,0));}
.dm-seat-top .dm-back{width:20px;height:40px;}

.dm-board{flex:1 1 auto;width:100%;min-height:180px;max-height:48vh;margin:auto 0;position:relative;display:flex;align-items:center;justify-content:center;padding:14px;
  border-radius:22px;border:0;
  /* the same lit café table as the lobby: felt with a real grain, a warm lamp
     from above, a soft vignette and a wooden rail around the edge */
  background:
    /* a real felt weave, lit from the middle and falling off to a dark edge */
    radial-gradient(62% 52% at 50% 42%, rgba(150,255,226,.20) 0%, rgba(150,255,226,.07) 40%, rgba(150,255,226,0) 66%),
    radial-gradient(120% 100% at 50% 50%, rgba(0,0,0,0) 42%, rgba(0,0,0,.42) 100%),
    url("assets/art/dm-felt-teal.jpg") center/300px 300px repeat,
    linear-gradient(160deg,#1E7C6C,#0C443C 78%,#082F2A 100%);
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.10),
    inset 0 10px 26px rgba(0,0,0,.32),
    inset 0 -12px 26px rgba(0,0,0,.40),
    inset 0 0 80px rgba(0,0,0,.42),
    0 14px 30px rgba(0,0,0,.55);}
/* a warm lamp from above and a soft edge shadow, so the felt reads as cloth not paint */
.dm-board::before{content:"";position:absolute;inset:0;border-radius:22px;pointer-events:none;
  background:
    radial-gradient(72% 58% at 50% 44%, rgba(255,255,255,.10) 0%, rgba(255,255,255,0) 60%),
    radial-gradient(120% 90% at 50% 50%, rgba(0,0,0,0) 50%, rgba(0,0,0,.36) 100%);}
.dm-chain{display:flex;flex-wrap:wrap;gap:5px;align-items:center;justify-content:center;align-content:center;max-height:100%;overflow:hidden;}
.dm-strip{position:absolute;left:50%;transform:translateX(-50%);top:58%;display:flex;gap:4px;z-index:4;}
.dm-strip b{min-width:23px;height:20px;border-radius:5px;display:flex;align-items:center;justify-content:center;
  font-size:10.5px;font-weight:900;color:#F6EEDC;
  background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(0,0,0,.38));
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.18),0 2px 6px rgba(0,0,0,.42);}
.dm-empty{font-size:12.5px;color:#9FB3A9;text-align:center;line-height:1.8;padding:0 14px;font-weight:600;}

/* ---------- tiles ---------- */
.dm-tile{position:relative;display:flex;border-radius:13px;flex:0 0 auto;
  /* warm ivory, a thin darker edge, and an ochre base along the bottom: the three
     things that stop a tile reading as a white rectangle with dots on it */
  background:
    linear-gradient(176deg, rgba(255,255,255,.88) 0%, rgba(255,255,255,.22) 15%, rgba(255,255,255,0) 34%),
    radial-gradient(120% 105% at 50% 6%, #FFFEF6 0%, #FBF3DF 42%, #F2E6C8 74%, #E8D9B4 100%);
  border:0;
  box-shadow:
    0 0 0 1px rgba(226,208,168,.92),
    0 3px 0 0 #CBB894,
    0 10px 18px rgba(0,0,0,.42), 0 3px 7px rgba(0,0,0,.30),
    inset 0 0 0 1px rgba(255,255,255,.55), inset 0 -3px 7px rgba(170,140,88,.20);
  transition:transform .16s cubic-bezier(.22,1,.36,1), box-shadow .16s ease, opacity .18s ease;}
.dm-tile::after{content:"";position:absolute;left:0;right:0;bottom:0;height:5.5%;min-height:4px;
  border-radius:0 0 9px 9px;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.35) 0%,rgba(255,255,255,0) 100%);
  box-shadow:inset 0 1px 0 rgba(255,214,160,.55);}
.dm-tile.dm-v{flex-direction:column;}
.dm-tile.dm-h{flex-direction:row;}
.dm-tile.dm-v > .dm-half{width:100%;align-self:stretch;}
.dm-tile.dm-h > .dm-half{height:100%;align-self:stretch;}
/* the split line is a real flex item sitting between the halves, so it always lands
   exactly on the join, at any tile size: two halves, each with its own pips */
.dm-tile.dm-v .dm-div{display:block;flex:0 0 auto;align-self:center;width:82%;height:2px;border-radius:1px;
  background:linear-gradient(90deg,rgba(120,100,70,0),rgba(150,132,98,.9) 16%,rgba(150,132,98,.9) 84%,rgba(120,100,70,0));}
.dm-tile.dm-h .dm-div{display:block;flex:0 0 auto;align-self:center;height:82%;width:2px;border-radius:1px;
  background:linear-gradient(180deg,rgba(120,100,70,0),rgba(150,132,98,.9) 16%,rgba(150,132,98,.9) 84%,rgba(120,100,70,0));}
.dm-half{position:relative;flex:1;min-width:0;min-height:0;}
.dm-div{display:none;}
/* round dots at any tile size: the width carries the size, aspect-ratio keeps it a circle */
.dm-pip{position:absolute;width:17%;aspect-ratio:1;height:auto;transform:translate(-50%,-50%);border-radius:50%;
  background:radial-gradient(circle at 32% 26%,#787878 0%,#2E2E2E 34%,#050505 100%);
  box-shadow:inset 0 -1px 1px rgba(255,255,255,.26), inset 0 1px 1px rgba(255,255,255,.16),
    0 1px 1px rgba(255,255,255,.55);}
.dm-half-b .dm-pip{width:17%;aspect-ratio:1;height:auto;}

.dm-tile.dm-b{--w:60px;--h:37px;border-radius:8px;}
.dm-tile.dm-b.dm-h{width:var(--w);height:var(--h);}
.dm-tile.dm-b.dm-v{width:var(--h);height:var(--w);}
.dm-tile.dm-b.dm-double{box-shadow:0 0 0 1px rgba(226,208,168,.92), 0 3px 0 0 #CBB894, 0 10px 18px rgba(0,0,0,.42);}
.dm-tile.dm-new{animation:dm-drop .38s cubic-bezier(.2,1.4,.45,1);}
@keyframes dm-drop{0%{transform:translateY(-22px) rotate(-6deg) scale(.85);opacity:.2;}
  60%{transform:translateY(2px) rotate(1deg) scale(1.02);opacity:1;}100%{transform:none;opacity:1;}}

.dm-handwrap{flex:0 0 auto;margin-top:auto;padding:8px 10px calc(12px + env(safe-area-inset-bottom));}
.dm-status{text-align:center;font-size:13px;font-weight:800;min-height:22px;padding:0 0 8px;color:#CFE0EA;}
.dm-status.dm-warn{color:#FFD98A;}
.dm-hand{display:flex;gap:0;justify-content:center;align-items:flex-end;min-height:96px;flex-wrap:nowrap;padding:0 6px;}
.dm-hand .dm-tile.dm-hand{margin-inline-start:-9px;box-shadow:0 0 0 1px rgba(226,208,168,.92), 0 3px 0 0 #CBB894, 0 12px 20px rgba(0,0,0,.44);}
.dm-hand .dm-tile.dm-hand:first-child{margin-inline-start:0;}
.dm-hand .dm-tile.dm-hand.dm-playable, .dm-hand .dm-tile.dm-hand.dm-sel{transform:translateY(-10px);}
.dm-tile.dm-hand{width:50px;height:95px;cursor:pointer;}
/* a hand tile carries the class dm-hand too, so the hand CONTAINER's own rules
   (padding, align-items:flex-end, min-height) were landing on the tile and squeezing
   each half to 24px. Put the tile back to a plain column of two full-width halves. */
.dm-root .dm-tile.dm-hand{padding:0 !important;min-height:0 !important;align-items:stretch !important;justify-content:flex-start !important;flex-wrap:nowrap !important;gap:0 !important;}
.dm-tile.dm-hand.dm-deal{animation:dm-deal .42s cubic-bezier(.2,1.2,.4,1) backwards;}
@keyframes dm-deal{from{transform:translateY(46px) rotate(9deg) scale(.8);opacity:0;}to{transform:none;opacity:1;}}
.dm-tile.dm-hand.dm-playable{box-shadow:0 0 0 2px #FFD84A, 0 0 18px 3px rgba(255,208,64,.85), 0 4px 0 0 #C89A2B, 0 12px 20px rgba(0,0,0,.45);}
.dm-tile.dm-hand.dm-playable:active{transform:translateY(-8px);}
.dm-tile.dm-hand.dm-sel{transform:translateY(-12px) scale(1.05);
  box-shadow:0 3px 0 #DCD4C0, 0 14px 26px rgba(0,0,0,.5), 0 0 0 3px rgba(243,197,106,1);}
.dm-tile.dm-hand.dm-dead{opacity:1;filter:none;box-shadow:0 0 0 2px #D8B24A, 0 4px 0 0 #A9832A, 0 10px 16px rgba(0,0,0,.42);}
.dm-tile.dm-hand.dm-dead .dm-pip{opacity:1;}
.dm-tile.dm-hand.dm-out{animation:dm-play .2s ease forwards;}
@keyframes dm-play{to{transform:translateY(-30px) scale(.9);opacity:0;}}

.dm-actions{display:flex;gap:10px;justify-content:center;align-items:center;margin-top:10px;min-height:40px;}
.dm-btn{border:0;border-radius:15px;padding:12px 22px;font-family:inherit;font-size:14.5px;font-weight:800;cursor:pointer;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 62%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 92%,#000));color:#2A1B04;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.75), inset 0 -2px 0 rgba(110,70,15,.35),
    0 0 0 1px rgba(110,70,15,.55), 0 6px 16px rgba(0,0,0,.35);
  transition:transform .12s ease,box-shadow .18s ease;}
.dm-btn:active{transform:translateY(1px) scale(.99);box-shadow:none;}
.dm-btn.dm-ghost{background:linear-gradient(180deg,rgba(38,62,52,.95),rgba(10,26,20,.98));color:#F1E8D4;
  border:1px solid rgba(214,176,90,.55);
  box-shadow:inset 0 1px 0 rgba(255,238,196,.25), 0 4px 12px rgba(0,0,0,.4);}
.dm-btn[disabled]{opacity:.4;pointer-events:none;}

.dm-endbtn{position:absolute;top:50%;transform:translateY(-50%);width:48px;height:48px;border-radius:50%;border:0;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));color:#2A1B04;font-family:inherit;font-size:15px;font-weight:800;cursor:pointer;z-index:5;
  display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(0,0,0,.5),0 0 0 1px rgba(120,80,20,.35);animation:dm-pulse 1.3s infinite;}
.dm-endbtn.dm-left{left:16px;} .dm-endbtn.dm-right{right:16px;}
@keyframes dm-pulse{0%,100%{box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 0 rgba(243,197,106,.55);}50%{box-shadow:0 10px 24px rgba(0,0,0,.5),0 0 0 14px rgba(243,197,106,0);}}

/* ---------- overlays ---------- */
.dm-ov{position:absolute;inset:0;background:rgba(3,6,10,.92);display:flex;align-items:flex-end;
  justify-content:center;z-index:20;animation:dm-fade .2s ease;}
@keyframes dm-fade{from{opacity:0;}to{opacity:1;}}
.dm-card{width:100%;max-width:440px;max-height:92%;overflow-y:auto;border-radius:26px 26px 0 0;
  padding:12px 18px calc(20px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,#1B2532,#121A24);border:1px solid var(--line);border-bottom:0;
  box-shadow:0 -20px 50px rgba(0,0,0,.65);animation:dm-up .3s cubic-bezier(.22,1,.36,1);}
@keyframes dm-up{from{transform:translateY(48px);opacity:.4;}to{transform:none;opacity:1;}}
.dm-card::before{content:"";display:block;width:44px;height:4px;border-radius:999px;background:rgba(255,255,255,.18);margin:2px auto 14px;}
.dm-card h2{margin:0 0 6px;font-size:22px;font-weight:800;text-align:center;}
.dm-card .dm-card-sub{font-size:12.5px;color:#A9BAC6;text-align:center;margin-bottom:12px;line-height:1.8;font-weight:600;}
.dm-rows{display:flex;flex-direction:column;gap:7px;margin:12px 0;}
.dm-rowline{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border-radius:14px;
  background:rgba(255,255,255,.05);border:1px solid var(--line);font-size:13.5px;font-weight:700;}
.dm-rowline.dm-win{background:linear-gradient(120deg,rgba(243,197,106,.2),rgba(243,197,106,.05));border-color:rgba(243,197,106,.45);}
.dm-rowline .dm-pips{color:#FFE2A8;font-weight:800;}
.dm-pts{text-align:center;font-size:16px;font-weight:800;color:#FFE2A8;margin:12px 0;}
.dm-card-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:4px;}
.dm-card-actions .dm-btn{flex:1;min-width:130px;text-align:center;}
.dm-card-actions .dm-btn, .dm-card-actions a.dm-btn{display:flex;align-items:center;justify-content:center;}
.dm-list{margin:10px 0;padding-inline-start:20px;font-size:13px;line-height:2;color:#C6D5E0;font-weight:600;}
.dm-list li::marker{color:var(--gold);}
.dm-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;border-radius:15px;
  background:rgba(255,255,255,.05);border:1px solid var(--line);font-size:14px;font-weight:700;margin-bottom:10px;}
.dm-switch{width:50px;height:29px;border-radius:999px;background:rgba(255,255,255,.16);position:relative;border:0;cursor:pointer;flex:0 0 auto;}
.dm-switch::after{content:"";position:absolute;top:3px;right:3px;width:23px;height:23px;border-radius:50%;background:#fff;transition:right .2s cubic-bezier(.22,1,.36,1);}
.dm-switch.dm-on{background:linear-gradient(180deg,#7BE3B6,#3FB98A);}
.dm-switch.dm-on::after{right:24px;}
.dm-banner{position:absolute;top:36%;left:50%;transform:translate(-50%,-50%) scale(.7);z-index:15;font-size:40px;font-weight:800;
  letter-spacing:1px;background:linear-gradient(180deg,#FFFFFF,#F3C56A);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 10px 26px rgba(0,0,0,.65));opacity:0;pointer-events:none;white-space:nowrap;}
.dm-banner.dm-show{animation:dm-pop 1.4s ease forwards;}
@keyframes dm-pop{0%{opacity:0;transform:translate(-50%,-50%) scale(.6);}22%{opacity:1;transform:translate(-50%,-50%) scale(1.08);}
  72%{opacity:1;transform:translate(-50%,-50%) scale(1);}100%{opacity:0;transform:translate(-50%,-60%) scale(1);}}
.dm-winart{display:block;margin:0 auto 6px;}

@media (max-height:660px){
  .dm-tile.dm-hand{width:36px;height:72px;}
  .dm-tile.dm-b{--w:48px;--h:24px;}
  .dm-hand{min-height:74px;}
  .dm-title{font-size:28px;}
}
@media (max-width:345px){
  .dm-tile.dm-hand{width:34px;height:68px;}
  .dm-tile.dm-b{--w:46px;--h:23px;}
}
@media (min-width:520px){
  .dm-tile.dm-hand{width:52px;height:104px;}
  .dm-tile.dm-b{--w:66px;--h:33px;}
  .dm-hand{min-height:106px;}
}
/* landscape phone: everything has to fit inside 390px of height, so the hand
   strip and the buttons get a tight budget and the board takes what is left */
@media (max-width:480px){
  /* narrow phones: the two score chips used to wrap on top of the round counter,
     and seven hand tiles did not fit, so the last one was cut off */
  .dm-top{flex-wrap:wrap;row-gap:6px;}
  .dm-scores{flex:1 1 100%;order:3;}
  .dm-round{order:2;margin-inline-start:auto;}
  .dm-tile.dm-hand{width:44px;height:88px;}
  .dm-hand{gap:5px;min-height:88px;}
}
@media (orientation:landscape) and (max-height:560px){
  /* 844x390 and similar: the board owns the top 60%, the hand lies on the
     bottom band, the buttons sit at the bottom right, and nothing is clipped */
  .dm-game{display:flex;flex-direction:column;height:100%;max-height:100%;overflow:hidden;}
  .dm-top{flex:0 0 auto;padding:4px 10px 2px;}
  /* the whole play area is the 16:9 table photograph: frame, felt and the
     walnut apron along the bottom. everything else is a transparent layer. */
  .dm-game{position:relative;background:url("assets/art/dm-table-wide.jpg") center/100% 100% no-repeat;background-size:100% 100%;}
  .dm-game > .dm-top{flex:0 0 auto;padding:calc(3px + var(--notice-h,0px)) 34px 0;position:relative;z-index:6;}
.dm-game > .dm-top .dm-chip{padding:1px 8px;font-size:10.5px;border-radius:8px;}
  /* the wallet sits bottom-left over the felt, the way the original puts it */
  .dm-game > .dm-top .dm-chip.dm-chip-btn{position:fixed;left:12px;bottom:12px;z-index:9;
    height:30px;padding:0 12px;border-radius:999px;font-size:12px;}
  .dm-game > .dm-top .dm-chip.dm-chip-btn .dm-chip-v{font-size:14px;}
.dm-game > .dm-top .dm-icon-btn{width:26px;height:26px;border-radius:9px;}
.dm-game > .dm-top .dm-round{font-size:10px;opacity:.75;}
  .dm-game > .dm-table{flex:1 1 auto;min-height:0;padding:0;background:none;position:static;}
  .dm-game .dm-board{position:absolute;inset:0;background:none!important;box-shadow:none!important;border:0!important;
                      border-radius:0;padding:0;max-height:none!important;min-height:0!important;margin:0;}
  .dm-game .dm-mid{position:absolute;inset:0;padding:0;}
  .dm-game .dm-chain{position:absolute;inset:0;padding:44px 56px 24%;box-sizing:border-box;display:flex;flex-wrap:wrap;
                     align-items:center;justify-content:center;align-content:center;gap:5px;}
  .dm-game .dm-empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:0 22% 14%;background:none;box-shadow:none;border:0;color:#EADFC4;text-shadow:0 2px 8px rgba(0,0,0,.85);}
  .dm-game .dm-seat-top{position:absolute;top:42px;left:50%;right:auto;transform:translateX(-50%);z-index:5;
                        display:flex;flex-direction:column;align-items:center;gap:2px;}
  .dm-game .dm-seat-top .dm-seat-name{font-size:10px;color:#E7D9B8;text-shadow:0 1px 3px rgba(0,0,0,.9);max-width:none;}
  .dm-game .dm-seat-side{display:none;}
  /* the mascot sprite lives outside the board and had no bubble of its own: keep it off the felt */
  .dm-root .pp-wrap, .cafe-host.dm-root .pp-wrap{display:none!important;}
  .dm-game .dm-seat-pill{display:inline-flex;align-items:center;gap:8px;height:auto;min-height:26px;padding:2px 12px;border-radius:999px;
                        background:rgba(14,32,24,.72);border:1px solid rgba(240,225,190,.22);
                        box-shadow:0 2px 8px rgba(0,0,0,.45);}
  .dm-game .dm-seat-pill .dm-seat-name{font-size:10.5px;font-weight:800;color:#EFE2C4;max-width:none;}
  .dm-game .dm-seat-pill .dm-count{font-size:11px;font-weight:800;color:#F3C56A;}
  .dm-game .dm-banner{top:56%;}
  .dm-game > .dm-handwrap{position:absolute;left:0;right:0;bottom:0;height:18.8%;margin:0;padding:0;
                          background:none;border:0;box-shadow:none;display:block;}
  .dm-game .dm-hand{position:absolute;bottom:100%;left:0;right:0;height:90px;display:flex!important;
                    align-items:flex-end;justify-content:center;gap:6px;overflow:visible!important;
                    flex-wrap:nowrap;z-index:7;padding:0!important;transform:none!important;}
  .dm-game .dm-hand .dm-tile.dm-hand{position:static!important;margin:0!important;flex:0 0 auto!important;
                    width:44px!important;height:88px!important;transform:none!important;
                    box-shadow:0 6px 12px rgba(0,0,0,.42),0 2px 4px rgba(0,0,0,.3)!important;}
  .dm-game .dm-hand .dm-tile.dm-hand.dm-playable{transform:translateY(-10px)!important;}
  .dm-game .dm-hand .dm-tile.dm-hand.dm-sel{transform:translateY(-14px)!important;}
  .dm-game .dm-status{position:absolute;left:12px;top:50%;transform:translateY(-50%);max-width:42%;
                      font-size:11.5px;text-align:start;color:#F0DDB6;text-shadow:0 1px 3px rgba(0,0,0,.9);
                      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0;}
  .dm-game .dm-actions{position:absolute;right:12px;top:50%;transform:translateY(-50%);margin:0;
                       display:flex;flex-direction:row;align-items:center;gap:8px;}
  .dm-game .dm-actions .dm-btn{height:38px;min-width:64px;padding:0 12px;font-size:12px;white-space:nowrap;}
  .dm-game .dm-tile.dm-b{--w:56px;--h:28px;}
  .dm-game .dm-actions .dm-btn.dm-off, .dm-game .dm-actions .dm-btn:disabled{opacity:.34;filter:saturate(.35) brightness(.85);pointer-events:none;}
  .dm-game .dm-spot{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);width:300px;height:116px;
                    border:1.5px dashed rgba(240,225,190,.28);border-radius:18px;pointer-events:none;
                    background:radial-gradient(closest-side,rgba(0,0,0,.18),rgba(0,0,0,0) 78%);}
  .dm-handwrap .dm-tile.dm-hand{width:44px!important;height:88px!important;flex:0 0 auto;
                    box-shadow:0 1px 2px rgba(0,0,0,.9),0 3px 5px -1px rgba(0,0,0,.75),0 12px 20px rgba(0,0,0,.4)!important;
                    filter:drop-shadow(0 3px 2px rgba(0,0,0,.55));}
  .dm-handwrap .dm-six .dm-tile.dm-hand{width:40px!important;height:80px!important;flex:0 0 auto;}
  .dm-six .dm-hand{gap:0;}
  .dm-title{font-size:22px;}
}

/* the pieces that sit on the mat in either orientation */
.dm-bet{position:absolute;left:0;right:32px;bottom:11px;text-align:center;font-size:11.5px;font-weight:800;
  color:#BEE8CE;opacity:.9;text-shadow:0 1px 3px rgba(0,0,0,.75);pointer-events:none;}
/* the wall: the deck that is left, face down down the right edge of the mat */
.dm-wall{position:absolute;right:8px;top:12px;bottom:12px;width:40px;display:flex;flex-direction:column;
  align-items:center;justify-content:flex-start;gap:3px;z-index:4;pointer-events:none;}
.dm-wall i{display:block;width:37px;height:21px;border-radius:5px;position:relative;overflow:hidden;opacity:.86;
  border:1px solid rgba(120,68,20,.85);
  background:linear-gradient(180deg,#F0A23C 0%,#D97A22 46%,#B85E15 100%);
  box-shadow:0 2px 5px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,214,150,.75), inset 0 -2px 3px rgba(90,44,8,.55);}
.dm-wall i::before{content:"";position:absolute;inset:12%;border-radius:2px;
  border:1px solid rgba(120,62,14,.55);
  background:linear-gradient(180deg,rgba(255,226,168,.55),rgba(190,100,26,.25));}
.dm-wall i::after{content:"";position:absolute;left:0;right:0;bottom:0;height:9%;
  background:linear-gradient(180deg,#8A4410,#6B3208);}
.dm-wall span{margin-top:3px;font-size:10px;font-weight:900;color:#FFE2A8;
  background:rgba(10,7,3,.8);border:1px solid rgba(243,197,106,.45);border-radius:999px;padding:1px 6px;}

/* ---------- portrait: a mat on a wood floor ---------- */

/* ---------- premium pass: ivory, gold, motion ---------- */
/* 2. a real ivory tile: warm depth, a glass glint in the corner, a bevelled edge */
.dm-tile{
  background:
    radial-gradient(34% 22% at 24% 10%, rgba(255,255,255,.92) 0%, rgba(255,255,255,0) 62%),
    linear-gradient(176deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,.10) 17%, rgba(255,255,255,0) 38%),
    radial-gradient(120% 105% at 50% 6%, #FFFDF4 0%, #F9EFD6 38%, #F0E0BA 70%, #E2CD9F 100%);
  box-shadow:
    inset 0 2px 3px rgba(255,255,255,.90),
    inset 0 -4px 7px rgba(150,118,66,.34),
    inset 2px 0 3px rgba(255,255,255,.45),
    0 0 0 1px rgba(233,218,182,.95),
    0 3px 0 0 #CBB894,
    0 10px 18px rgba(0,0,0,.42), 0 3px 7px rgba(0,0,0,.30);
}
/* 6. the snap: a fast drop with an instant gold flash, then it settles */
.dm-tile.dm-new{animation:dm-snap .26s cubic-bezier(.2,1.5,.4,1) both;}
@keyframes dm-snap{
  0%{transform:translateY(-14px) scale(1.22) rotate(-4deg);opacity:.35;
     filter:drop-shadow(0 0 20px rgba(255,214,120,1)) brightness(1.35);}
  55%{transform:translateY(1px) scale(.965);opacity:1;filter:drop-shadow(0 0 10px rgba(255,214,120,.55));}
  100%{transform:none;filter:none;}}
/* 9. a light knock when something heavy lands */
.dm-game.dm-shake{animation:dm-shake .32s ease-in-out;}
@keyframes dm-shake{
  0%,100%{transform:translate(0,0);}
  20%{transform:translate(2px,-2px);}40%{transform:translate(-3px,1px);}
  60%{transform:translate(2px,2px);}80%{transform:translate(-2px,-1px);}}
/* 4. gold furniture: capsules, chips and buttons get a real gilt edge and an inner light */
.dm-seat-pill,.dm-chip,.dm-btn,.dm-strip b{
  background-image:linear-gradient(180deg,rgba(58,46,24,.96),rgba(12,28,22,.97));
  box-shadow:
    inset 0 0 0 1.5px rgba(255,214,140,.80),
    inset 0 1px 0 rgba(255,246,216,.55),
    inset 0 -2px 6px rgba(0,0,0,.55),
    0 4px 12px rgba(0,0,0,.50);}
.dm-btn{background-image:linear-gradient(180deg,rgba(70,56,28,.96),rgba(16,34,26,.97));
  color:#FFE7B8;text-shadow:0 1px 2px rgba(0,0,0,.8);}
.dm-btn.dm-ghost{color:#EAF3EE;}
/* 10. the live ends breathe, so the player can see where a tile can go */
.dm-endbtn{animation:none;position:absolute;top:50%;transform:translateY(-50%);z-index:6;
  background:linear-gradient(180deg,#2E6049,#0A2A20);color:#FFE3A6;font-weight:900;
  box-shadow:inset 0 0 0 2px rgba(255,214,140,.9),0 6px 14px rgba(0,0,0,.55);}
/* the pulse is opacity on a static layer, so it stays on the compositor at 60fps */
.dm-endbtn::before{content:"";position:absolute;inset:-6px;border-radius:50%;pointer-events:none;z-index:-1;
  background:radial-gradient(circle,rgba(255,214,120,.9) 0%,rgba(255,198,60,0) 70%);
  animation:dm-glowpulse 1.4s ease-in-out infinite;}
@keyframes dm-glowpulse{0%,100%{opacity:.35;}50%{opacity:.95;}}
/* kept for compatibility; nothing animates box-shadow any more */
/* 11. the win card: a gilt frame and falling confetti */
.dm-card{box-shadow:inset 0 0 0 2px rgba(255,214,140,.65),inset 0 1px 0 rgba(255,246,216,.4),0 24px 60px rgba(0,0,0,.65)!important;}
.dm-confetti{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit;}
.dm-confetti i{position:absolute;top:-14px;width:7px;height:11px;border-radius:2px;opacity:0;will-change:transform;
  animation:dm-fall 1.9s linear 2 forwards;}
@keyframes dm-fall{
  0%{transform:translateY(-16px) rotate(0deg);opacity:0;}
  8%{opacity:1;}
  100%{transform:translateY(115vh) rotate(560deg);opacity:.9;}}


/* ---------- pro pass: depth, gold frame, clear names ---------- */
/* 4. real 3D buttons: a gilt rim, a lit top face and a shadow under it */
.dm-btn{
  background-image:linear-gradient(180deg,#F2D48A 0%,#E0B459 42%,#C08F2C 100%)!important;
  color:#2A1B04!important;text-shadow:0 1px 0 rgba(255,246,214,.55);
  border:0;border-radius:14px;
  box-shadow:inset 0 1px 0 rgba(255,250,225,.95),inset 0 -3px 0 rgba(120,78,10,.55),
             0 5px 0 rgba(96,62,8,.75),0 10px 18px rgba(0,0,0,.5)!important;
  transition:transform .09s ease, box-shadow .09s ease;}
.dm-btn:active{transform:translateY(3px);
  box-shadow:inset 0 1px 0 rgba(255,250,225,.8),inset 0 -2px 0 rgba(120,78,10,.5),
             0 2px 0 rgba(96,62,8,.75),0 5px 10px rgba(0,0,0,.5)!important;}
.dm-btn.dm-ghost{
  background-image:linear-gradient(180deg,#3C6B57 0%,#25503F 55%,#123126 100%)!important;
  color:#EAF6EE!important;text-shadow:0 1px 2px rgba(0,0,0,.7);
  box-shadow:inset 0 1px 0 rgba(200,255,225,.35),inset 0 -3px 0 rgba(0,0,0,.45),
             0 5px 0 rgba(6,26,18,.8),0 10px 18px rgba(0,0,0,.5)!important;}
/* 5. player names on a clear banner, not small text */
.dm-seat-name{font-size:13px!important;font-weight:900!important;color:#FFF3D2!important;
  letter-spacing:.2px;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 10px rgba(0,0,0,.5);
  max-width:none!important;}
.dm-seat-me b{font-size:15px!important;font-weight:900!important;}
.dm-seat-me{background:linear-gradient(180deg,rgba(24,52,40,.96),rgba(6,24,18,.97))!important;
  border-radius:14px!important;padding:6px 12px!important;
  box-shadow:inset 0 0 0 1.5px rgba(255,214,140,.85),inset 0 1px 0 rgba(255,246,216,.4),
             0 6px 16px rgba(0,0,0,.55)!important;}
/* 6. a thin gold frame around the whole table and gold rules */
.dm-game{box-shadow:inset 0 0 0 2px rgba(255,214,140,.75),inset 0 0 0 5px rgba(0,0,0,.35),
                     inset 0 0 76px rgba(0,0,0,.58),0 22px 46px rgba(0,0,0,.65)!important;}
.dm-game > .dm-top{box-shadow:0 1px 0 rgba(255,214,140,.35),0 2px 0 rgba(0,0,0,.35);}
.dm-handwrap{box-shadow:0 -1px 0 rgba(255,214,140,.35),0 -2px 0 rgba(0,0,0,.35);}
/* 7. a light reflection on the tile face and a deeper shadow under the table */
.dm-tile::after{height:26%!important;min-height:0!important;bottom:auto!important;top:0;
  border-radius:9px 9px 0 0!important;
  background:linear-gradient(180deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.06) 55%,rgba(255,255,255,0) 100%)!important;
  box-shadow:none!important;}
/* 1. the ends that can take the chosen tile glow gold */
.dm-chain.dm-picking .dm-tile:first-child,
.dm-chain.dm-picking .dm-tile:last-child{
  box-shadow:inset 0 2px 3px rgba(255,255,255,.9),0 0 0 3px #FFD97A,0 0 22px 8px rgba(255,198,60,.75),0 10px 18px rgba(0,0,0,.45)!important;
  }


/* 3. the avatar gets a premium gilt frame and a VIP chip (the photo itself comes from the account) */
.dm-seat-me .dm-ava,.dm-seat-top .dm-seat-pill .dm-ava{
  box-shadow:0 0 0 2px #F6D98C,0 0 0 4px rgba(0,0,0,.45),0 0 14px rgba(255,198,60,.45)!important;
  border-radius:50%;position:relative;}
.dm-seat-me .dm-ava::after{content:"VIP";position:absolute;right:-6px;bottom:-4px;
  font-size:8px;font-weight:900;letter-spacing:.4px;color:#3A2404;padding:1px 4px;border-radius:6px;
  background:linear-gradient(180deg,#FFE7A6,#D9A23A);
  box-shadow:0 1px 3px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,250,225,.9);}
.dm-ava .dm-face,.dm-ava .ava-node{width:100%;height:100%;border-radius:50%;overflow:hidden;display:block;}
.dm-ava .dm-face img,.dm-ava .ava-node img,.dm-ava .ava-img{width:100%;height:100%;object-fit:cover;display:block;}
.dm-ava .dm-face .ava-glyph,.dm-ava .ava-node .ava-glyph{display:none;}
.dm-grade{position:absolute;inset:0;pointer-events:none;z-index:40;border-radius:inherit;
  background:
    radial-gradient(46% 34% at 50% 40%, rgba(255,238,196,.20) 0%, rgba(255,214,140,.07) 46%, rgba(0,0,0,0) 74%),
    radial-gradient(122% 100% at 50% 46%, rgba(0,0,0,0) 32%, rgba(0,0,0,.58) 100%);
  mix-blend-mode:soft-light;}
/* a still bloom on the things that are meant to glow: a wide soft halo, no blur filter */
.dm-winner-badge{display:block;width:max-content;margin:2px auto 8px;padding:5px 16px;border-radius:999px;
  font:900 12px 'Tajawal',sans-serif;letter-spacing:2.5px;color:#2a1b04;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);box-shadow:0 4px 14px rgba(243,197,106,.45)}
.dm-chip,.dm-seat-me,.dm-timer,.dm-strip b{
  filter:drop-shadow(0 0 6px rgba(255,206,110,.28));}
@media (orientation: portrait){
  /* the room: dark planks under the mat, so the corners show floor rather than felt */
  .dm-game{background:url("assets/bg2-green-900x1600.jpg") center center/cover no-repeat,#0b3b2a;}
  .dm-game::before{display:none;}
  .dm-table{padding:6px 8px 0;}
  /* the mat takes every pixel between the opponent's plate and the hand */
  .dm-mid{gap:0;align-items:stretch;}
  .dm-board{flex:1 1 auto;max-height:none;min-height:0;margin:0;}
  /* the mat: rounded felt, a vignette so the corners fall away, a woven grain,
     a lighter play zone and a shadow where it meets the floor */
  /* the felt is the approved background image; the board is only a layer holder */
  .dm-board{border-radius:0;background:none !important;box-shadow:none !important;padding:0;}
  .dm-board::before{display:none;}
  .dm-board::after{display:none;}
  /* two scales: the hand is a different object from the board */
  .dm-tile.dm-hand{width:50px;height:95px;border-radius:9px;}
  .dm-hand{min-height:112px;}
  .dm-tile.dm-b{--w:60px;--h:37px;}
  /* pieces laid down, overlapping, not cells in a row */
  .dm-chain{gap:0;}
  .dm-chain .dm-tile.dm-b{margin-inline-start:-5px;box-shadow:0 8px 14px rgba(0,0,0,.45),0 2px 4px rgba(0,0,0,.35);}
  .dm-chain .dm-tile.dm-b:first-child{margin-inline-start:0;}
  /* a tile that cannot be played goes dimmer, but the pips MUST stay readable:
     grayscale(.9) + brightness(.62) turned the whole stone into a blank grey card */
  .dm-hand .dm-tile.dm-hand.dm-dead{filter:grayscale(.35) brightness(.92) contrast(1.08);}
  /* the opponent seat reads as a seat, not an empty top */
  .dm-seat-top{background:linear-gradient(180deg,rgba(10,26,20,.82),rgba(8,20,16,.68));
    border:1px solid rgba(240,225,190,.16);border-radius:16px;padding:5px 12px 7px;margin:0 auto 2px;
    box-shadow:0 8px 18px rgba(0,0,0,.45);max-width:78%;}
}

/* ---------- landscape: the same mat, seen from the side of the table ---------- */
@media (orientation: landscape){
  /* their table is three flat layers: a full screen gradient, a gold ring as the
     table edge, and a glow over the felt. no wood floor, no shadow under a mat. */
  /* the felt: a real woven texture, a lamp over the middle and a dark fall-off
     at the edge, instead of one flat green fill */
  .dm-game{background:
    radial-gradient(62% 52% at 50% 42%, rgba(150,255,226,.18) 0%, rgba(150,255,226,.06) 40%, rgba(150,255,226,0) 66%),
    radial-gradient(120% 100% at 50% 50%, rgba(0,0,0,0) 40%, rgba(0,0,0,.46) 100%),
    url("assets/art/dm-felt-teal.jpg") center/260px 260px repeat,
    linear-gradient(160deg,#1E7C6C,#0C443C 78%,#082F2A 100%) !important;}
  .dm-game::before{display:none;}
  /* the horizon: a dark silhouette along the bottom, which is what gives the felt
     a distance and a scale instead of reading as a bare green rectangle */
  .dm-game::after{display:none;}
  .dm-game .dm-board{position:absolute !important;inset:0 !important;border-radius:0 !important;border:0 !important;
    padding:0 !important;max-height:none !important;min-height:0 !important;
    background:none !important;box-shadow:none !important;}
  /* the table edge: a gold ring with a fully transparent centre, laid over the felt */
  .dm-game .dm-board::before{display:none;}
  /* a soft glow and a faint ray burst over the felt */
  .dm-game .dm-board::after{display:none;}
  /* the chain sits inside the ring and stops clear of the hand and the wall */
  .dm-game .dm-chain{position:absolute !important;inset:0 !important;padding:34px 100px 126px 52px !important;}
  .dm-game .dm-empty{display:none !important;}
  .dm-game .dm-spot{display:none !important;}
  .dm-game .dm-bet{left:0 !important;right:0 !important;bottom:auto !important;top:53% !important;text-align:center !important;font-size:11px !important;font-weight:700 !important;opacity:.7;}
  .dm-game .dm-wall{right:24px;top:112px;bottom:150px;width:34px;}
  /* the hand sits clear of the screen edge */
  .dm-game > .dm-handwrap{bottom:calc(64px + env(safe-area-inset-bottom)) !important}
  /* the value chips duplicated the tiles on the hand: gone */
  .dm-game .dm-strip{display:none !important}
  /* the opponent's seat: avatar, name and score on one row, tiles under them */
  .dm-game .dm-seat-top{top:10px !important;left:0 !important;right:0 !important;transform:none !important;
    width:auto !important;max-width:100% !important;display:flex !important;align-items:center !important;
    justify-content:center !important;gap:18px !important;padding:8px 18px !important;border-radius:18px !important;margin:0 !important}
  .dm-game .dm-seat-top .dm-seat-head{flex:0 0 auto !important}
  .dm-game .dm-seat-top .dm-backstack{margin:0 !important}
  /* the stock is a small pile with its number, not a column down the edge */
  .dm-game .dm-wall{right:24px !important;top:96px !important;bottom:auto !important;width:72px !important;height:72px !important;background:linear-gradient(180deg,rgba(10,26,20,.88),rgba(8,20,16,.72)) !important;border:1px solid rgba(243,197,106,.5) !important;border-radius:16px !important;align-items:center !important;justify-content:center !important;
    display:flex !important;align-items:center !important;justify-content:center !important;
    background:rgba(6,26,20,.85) !important;border:1px solid rgba(243,197,106,.45) !important;border-radius:16px !important;
    box-shadow:0 8px 18px rgba(0,0,0,.45) !important}
  .dm-game .dm-wall i{display:none !important;width:0 !important;height:0 !important;opacity:0 !important;position:absolute !important}
  .dm-game .dm-wall span{margin:0 !important;font-size:24px !important;color:#FFE2A8 !important}
  .dm-game .dm-wall::before,.dm-game .dm-wall::after{display:none !important;content:none !important}
  /* the opponent pill: text and avatar never sit on top of each other */
  .dm-game .dm-seat-top .dm-seat-pill{display:flex !important;align-items:center !important;gap:10px !important;
    padding:6px 14px !important;border-radius:14px !important;background:rgba(8,24,18,.86) !important}
  .dm-game .dm-seat-top .dm-ava{margin:0 6px 0 0 !important;flex:0 0 auto !important}
  /* my own seat sits 20px clear of the screen edge */
  .dm-game .dm-seat-me{left:20px !important}
  /* one stock number only: the side seats' counters duplicate the stock pile */
  .dm-game .dm-seat-side{display:none !important}
  .dm-game .dm-wall i{width:31px;height:17px;}

  /* 1+3. a darker warm teal with a real spotlight in the middle and a heavy vignette */
  .dm-game{
    background:
      radial-gradient(44% 32% at 50% 39%, rgba(255,246,214,.22) 0%, rgba(180,255,232,.10) 36%, rgba(0,0,0,0) 70%),
      radial-gradient(118% 96% at 50% 44%, rgba(0,0,0,0) 26%, rgba(0,0,0,.66) 100%),
      url("assets/art/dm-felt-teal.jpg") center/240px 240px repeat,
      linear-gradient(165deg,#126854,#07362E 70%,#041F1B 100%) !important;
    /* 5. the table edge: rounded, with a shadow under it */
    border-radius:26px;
    box-shadow:inset 0 0 0 2px rgba(0,0,0,.30), inset 0 0 76px rgba(0,0,0,.58), 0 20px 44px rgba(0,0,0,.62);}
  /* 8. a turn ring around the avatar of whoever is on the clock */
  .dm-seat.dm-active .dm-ava{position:relative;}
  .dm-seat.dm-active .dm-ava::after{content:"";position:absolute;inset:-4px;border-radius:50%;z-index:-1;
    background:conic-gradient(#FFDA85 var(--turn,100%), rgba(255,255,255,.10) 0);
    -webkit-mask:radial-gradient(circle, transparent 60%, #000 62%);
            mask:radial-gradient(circle, transparent 60%, #000 62%);
    filter:drop-shadow(0 0 6px rgba(255,198,60,.7));}
  .dm-seat.dm-active .dm-ava{box-shadow:0 0 0 2px rgba(255,214,140,.9),0 0 14px rgba(255,198,60,.5);}

  /* seven tiles across the bottom, at 23 per cent of the screen height */
  .dm-game > .dm-handwrap{position:absolute !important;left:0;right:0;bottom:calc(30px + env(safe-area-inset-bottom));height:112px !important;padding:0 !important;justify-content:center !important;}
  .dm-game .dm-hand{position:absolute !important;bottom:0 !important;left:0 !important;right:0 !important;height:112px !important;
    display:flex !important;align-items:flex-end !important;justify-content:center !important;gap:8px !important;padding:0 12px !important;}
  .dm-game .dm-hand .dm-tile.dm-hand{position:relative !important;width:50px !important;height:100px !important;border-radius:11px !important;
    margin:0 !important;flex:0 0 auto !important;}
  .dm-game .dm-tile.dm-b{--w:66px;--h:33px;}
  .dm-game .dm-seat-top{top:48px !important;}
  .dm-game .dm-status{left:16px !important;top:14px !important;bottom:auto !important;transform:none !important;
    max-width:34% !important;text-align:start !important;}
  .dm-game .dm-actions{right:74px !important;top:auto !important;bottom:132px !important;transform:none !important;}
}


/* the tile is a photograph of a real domino; every painted background is switched off */
.dm-tile{background:transparent !important;background-image:none !important;border:0 !important;box-shadow:none !important}
.dm-face{position:absolute;inset:0;width:100%;height:100%;object-fit:fill;z-index:0;pointer-events:none;
  filter:drop-shadow(0 3px 5px rgba(0,0,0,.5));border-radius:13px}
.dm-half,.dm-div{position:relative;z-index:1}
.dm-pip{background:#221A10 !important;box-shadow:none !important}

/* shared: the cafe scene behind every game screen */
.dm-root{background:linear-gradient(180deg,#1E6B4A 0%,#14533A 55%,#0B3326 100%) !important;}
/* لاندسكيب: اللوبي ياخد عرض الشاشة بدل عمود 300px في النص */
@media (min-width:900px) and (orientation:landscape){
  .dm-home{justify-content:center !important;padding:16px 40px 26px !important}
  .dm-home > .cv-cover{width:100% !important;max-width:calc(100% - 48px) !important;margin:0 auto !important;border-radius:24px !important;background:linear-gradient(180deg,rgba(20,83,58,.92),rgba(11,51,38,.96)) !important;border:1px solid rgba(243,197,106,.4) !important;padding:18px 26px !important}
  /* ستارة الصورة الغامقة بتاعة الكارت: مش محتاجينها لأن خلفية الكارت خضرا مش صورة —
     كانت بترسم شريط أسود فوق عنوان الشاشة */
  .dm-home > .cv-cover.cv-photo::before{background:none !important}
  .dm-root .cv-modes{grid-template-columns:1fr 1fr !important;gap:18px !important;width:100% !important;max-width:1400px !important;margin:0 auto !important}
  .dm-root .cv-mode{min-height:132px !important;border-radius:18px !important}
  .dm-root .cv-cover .cv-mode{aspect-ratio:3.1/1 !important;max-height:262px !important}
  .dm-root .cv-cover .cv-modes{grid-template-columns:repeat(4,minmax(0,1fr)) !important;gap:14px !important;max-width:1450px !important}
  .dm-home > .cv-cover{max-height:85vh !important;display:flex !important;flex-direction:column !important;justify-content:center !important;overflow:visible !important}
  .dm-root .cv-cover .cv-mode{aspect-ratio:auto !important;height:260px !important;max-height:none !important;display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;padding:16px 10px !important;gap:10px !important}
  .dm-root .cv-cover .cv-mode .cv-mode-ico{position:static !important;inset:auto !important;width:120px !important;height:120px !important;margin:0 auto !important;display:flex !important;align-items:center !important;justify-content:center !important}
  .dm-root .cv-cover .dm-way-tile{height:120px !important}
  .dm-root .cv-cover .dm-way-tile svg{height:120px !important;width:auto !important}
  .dm-root .cv-cover .cv-mode > span:not(.cv-mode-ico){position:static !important;left:auto !important;right:auto !important;bottom:auto !important;background:none !important;padding:0 !important}
  .dm-root .cv-cover .cv-mode .cv-mode-sub{font-size:11px !important;margin-top:3px !important}
  .dm-root .cv-cover .cv-mode{background:linear-gradient(180deg,#1E6B4C,#12503A) !important;border:1px solid rgba(243,197,106,.45) !important;box-shadow:0 8px 20px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.06) !important}
  .dm-root .cv-cover .cv-title{font-size:34px !important;font-weight:900 !important;color:#F3C56A !important;text-shadow:0 3px 10px rgba(0,0,0,.75) !important;letter-spacing:.5px !important}
  .dm-root .cv-cover .cv-tag{font-size:15px !important;color:#EADFC0 !important}
  .dm-card.dm-rooms{width:min(94vw,720px) !important;max-width:720px !important;background:linear-gradient(180deg,#14533A,#0B3326) !important;border:1px solid rgba(243,197,106,.5) !important;border-radius:22px !important;padding:20px 24px !important}
  .dm-rooms h2{color:#FFE9A8 !important;font-size:24px !important;text-align:center !important}
  .dm-rooms .dm-card-sub{color:rgba(255,246,226,.82) !important;text-align:center !important;font-size:14px !important}
  .dm-rooms-grid{display:grid !important;grid-template-columns:repeat(4,minmax(0,1fr)) !important;gap:12px !important;width:100% !important}
  .dm-rooms .dm-room{min-height:112px !important;border-radius:16px !important}
  .dm-root .cv-mode{display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:center !important;gap:6px !important}
  .dm-root .cv-mode img{width:88px !important;height:88px !important;object-fit:contain !important;margin:0 auto !important;display:block !important}
  .dm-root .cv-mode .cv-mode-t,.dm-root .cv-mode .cv-mode-sub{text-align:center !important}
  .dm-root .cv-mode .cv-mode-ico{width:56px !important;height:56px !important}
  .dm-root .cv-mode .cv-mode-t{font-size:19px !important}
}

/* محمد 9:15ص: على الترابيزة الواسعة كان «الخصم» مدفون تحت بادج النقط،
   و«دورك - نزّل حجر» لازق في الحرف اليمين. الاتنين بقوا في مكان مقروء. */
.dm-game .dm-seat-top{position:absolute !important;width:max-content !important;max-width:74% !important;left:50% !important;right:auto !important;top:2px !important;transform:translateX(-50%) !important;
  transform:translateX(-50%) !important;align-items:center !important}
.dm-game .dm-seat-top .dm-seat-name{padding:2px 12px !important;background:rgba(10,28,20,.85) !important;
  border:1px solid rgba(240,225,190,.28) !important;border-radius:999px !important;white-space:nowrap !important;
  color:#F2E6C8 !important;text-shadow:none !important}
.dm-game .dm-seat-top .dm-back{width:14px !important;height:24px !important;}
.dm-game .dm-seat-top .dm-backstack{gap:2px !important;}
.dm-game .dm-seat-top .dm-seat-score{background:rgba(243,197,106,.16) !important;border-radius:999px !important;
  padding:2px 10px !important;white-space:nowrap !important}
.dm-game .dm-status{position:fixed !important;left:24px !important;top:82px !important;right:auto !important;max-width:42% !important;
  bottom:auto !important;transform:none !important;max-width:40% !important;text-align:start !important;z-index:7 !important}
.dm-game .dm-status{color:#FFE9A8 !important;text-shadow:0 1px 4px rgba(0,0,0,.85) !important;font-weight:900 !important;}
.dm-game .dm-timer{display:flex !important;align-items:center !important;justify-content:center !important;gap:4px !important;height:auto !important;min-height:34px !important;min-width:0 !important;width:auto !important;background:linear-gradient(180deg,rgba(10,26,20,.88),rgba(8,20,16,.72)) !important;border:1px solid rgba(243,197,106,.5) !important;border-radius:14px !important;color:#FFE9A8 !important;font-weight:900 !important;font-size:14px !important;line-height:1 !important;padding:0 12px !important;white-space:nowrap !important;text-align:center !important}
.dm-game .dm-timer::before{content:"⏱ " !important;font-size:13px !important;opacity:.9 !important}
.dm-game .dm-timer.dm-low{color:#FF7B63 !important;border-color:rgba(255,110,80,.85) !important;background:linear-gradient(180deg,rgba(70,12,8,.92),rgba(40,6,4,.85)) !important}
.dm-game .dm-wall{display:none !important}
/* البورتريه: السلسلة كانت صغيرة في نص ترابيزة واسعة فالنص كله فراغ،
   والحالة كانت طالعة فوق الشريط ومقطوعة من حد الشاشة. */
.dm-game .dm-status{top:96px !important;left:14px !important;max-width:54% !important;font-size:12px !important;line-height:1.35 !important;}
.dm-game .dm-chain{gap:2px !important;}
.dm-game .dm-chain .dm-tile.dm-b{--w:78px !important;--h:48px !important;}
.dm-game .dm-board{padding:8px !important;}
/* «قيمة اللعب» كانت مرمية في نص الترابيزة الفاضية → بقت شيب صغير جنب الجولة فوق،
   وسطر الحالة بقى شريط كامل العرض تحت الهيدر فمستحيل يتقص من حد الشاشة. */
.dm-game .dm-bet{top:56px !important;bottom:auto !important;left:auto !important;right:10px !important;
  text-align:end !important;font-size:11px !important;opacity:.85 !important;background:rgba(10,28,20,.6) !important;
  border:1px solid rgba(243,197,106,.32) !important;border-radius:999px !important;padding:3px 10px !important;width:max-content !important;}
.dm-game .dm-status{left:12px !important;right:12px !important;max-width:none !important;width:auto !important;
  text-align:center !important;white-space:normal !important;}
/* اسم الخصم ونتيجته كانوا فوق بعض جوه الشيب (سطر فوق سطر) → سطر واحد أفقي */
.dm-game .dm-seat-head{display:flex !important;flex-direction:row !important;align-items:center !important;justify-content:center !important;gap:6px !important;flex-wrap:nowrap !important;}
.dm-game .dm-seat-pill{display:inline-flex !important;flex-direction:row !important;align-items:center !important;gap:6px !important;height:auto !important;}
.dm-game .dm-seat-pill .dm-seat-name,.dm-game .dm-seat-pill .dm-seat-score{position:static !important;transform:none !important;}
/* قيمة اللعب نزلت تحت يمين على الجوخ الفاضي، بعيد عن منطقة اللعب */
.dm-game .dm-bet{top:auto !important;bottom:8px !important;right:10px !important;left:auto !important;}
/* شريط القيم المفتوحة بقى نصّين حجر حقيقيين مش أزرار */
/* الجوخ كان بارتفاع ٣٥٨px جوه حاوية ٤٤٢px → شريط أخضر ميت تحت الترابيزة.
   الترابيزة بقت تاخد الارتفاع كله لحد الإيد. */
.dm-game .dm-board{height:100% !important;min-height:0 !important;max-height:none !important;margin:0 !important;}
.dm-game .dm-strip b{min-width:26px !important;height:24px !important;border-radius:6px !important;
  background:linear-gradient(180deg,#FBF6E6,#E6DCC4) !important;color:#1A2231 !important;
  border:1px solid rgba(120,90,40,.55) !important;box-shadow:0 2px 4px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.9) !important;
  font-weight:900 !important;}
`;

function injectStyles(){
  if (document.getElementById('dm-styles')) return;
  var st = document.createElement('style');
  st.id = 'dm-styles';
  st.textContent = CSS;
  document.head.appendChild(st);
}

/* ------------------------------------------------------------
   Small helpers
   ------------------------------------------------------------ */
function $(sel, root){ return (root||document).querySelector(sel); }
function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function rnd(n){ return Math.floor(Math.random()*n); }
function shuffle(a){
  for (var i=a.length-1;i>0;i--){ var j=rnd(i+1); var t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}
function store(key, val){
  try{
    if (val === undefined) { var v = window.localStorage.getItem(key); return v === null ? null : JSON.parse(v); }
    window.localStorage.setItem(key, JSON.stringify(val));
  }catch(e){ return null; }
  return null;
}

/* ------------------------------------------------------------
   Rules engine - double-six, Egyptian café rules
   ------------------------------------------------------------ */
var SUIT_MAX = 6;
function makeSet(suitMax){
  var top = (typeof suitMax === 'number') ? suitMax : SUIT_MAX;
  var t = [];
  for (var a=0;a<=top;a++) for (var b=a;b<=top;b++) t.push({a:a,b:b,id:a+'-'+b});
  return t;
}
function makeSetLegacy(){
  var t = [];
  for (var a=0;a<=SUIT_MAX;a++) for (var b=a;b<=SUIT_MAX;b++) t.push({a:a,b:b,id:a+'-'+b});
  return t;
}
function pips(t){ return t.a + t.b; }
function handPips(h){ var s=0; for (var i=0;i<h.length;i++) s += h[i].a + h[i].b; return s; }
function hasSuit(t,v){ return t.a===v || t.b===v; }
function tileName(t){ return t.a+'|'+t.b; }

function Game(opts){
  opts = opts || {};
  /* the four ways the café plays domino, as the official rules state them:
     العادية to 100 · السريع one round · الأمريكي to 51 counting fives ·
     الجنون one round on the opponent's leftover pips */
  var OFFICIAL = { normal:1, fast:1, american:1, mad:1 };
  this.mode = OFFICIAL[opts.mode] ? opts.mode
    : (opts.mode === 'teams' ? 'teams' : ((opts.mode === 'trio' || opts.mode === 'four' || opts.mode === 'six') ? opts.mode : 'duo'));
  this.official = !!OFFICIAL[this.mode];
  this.difficulty = opts.difficulty || 'medium';
  this.players = this.mode === 'teams' ? 4 : (this.mode === 'four' ? 4 : (this.mode === 'trio' ? 3 : (this.mode === 'six' ? 6 : 2)));
  this.suitMax = this.mode === 'six' ? 9 : 6;
  this.target = this.mode === 'normal' ? 100 : this.mode === 'american' ? 100
    : (this.mode === 'fast' || this.mode === 'mad') ? 1 : ((Number(opts.target) > 1 ? Number(opts.target) : 0) || (this.mode === 'teams' ? 150 : 100));
  this.scores = (this.mode === 'trio' || this.mode === 'four' || this.mode === 'six') ? new Array(this.players).fill(0) : [0,0];
  this.roundNo = 0;
  this.hands = [[],[],[],[],[],[]];
  this.boneyard = [];
  this.chain = [];                // {tile, l, r}
  this.left = null; this.right = null;
  this.turn = 0;
  this.lastWinner = null;         // player index, or 'tie'
  this.forcedOpen = null;         // tile id that must open this round
  this.passCount = 0;
  this.roundOver = false;
  this.matchOver = false;
  this.roundResult = null;
  this.voids = [{},{},{},{},{},{}];     // inferred: player -> {suit:true} they cannot hold
  this.playLog = [];              // {player, tile, end}
  this.fivesLog = [];             // american: every open-end total that paid
}
Game.prototype.teamOf = function(i){ return this.mode === 'teams' ? (i % 2) : i; };
Game.prototype.myScore = function(){ return this.scores[0]; };
Game.prototype.oppScore = function(){ return this.scores[1]; };

Game.prototype.startRound = function(){
  this.roundNo++;
  var set = shuffle(makeSet(this.suitMax));
  this.hands = [[],[],[],[],[],[]];
  var perHand = this.mode === 'six' ? 9 : (this.official ? 5 : 7);
  for (var i=0;i<this.players;i++) this.hands[i] = set.splice(0,perHand);
  /* every mode keeps the tiles nobody was dealt: that is the wall the player sees
     on the right, and the pile a stuck player draws from. before this, the solo
     modes threw the rest of the deck away and the draw button always read 0 */
  this.boneyard = set;
  this.chain = []; this.left = null; this.right = null;
  this.roundOver = false; this.roundResult = null;
  this.passCount = 0;
  this.voids = [{},{},{},{},{},{}];
  this.playLog = [];
  this.forcedOpen = null;

  var starter = -1, best = null;
  if (this.roundNo === 1 || this.lastWinner === null || this.lastWinner === 'tie'){
    // heaviest double in hand; if none, heaviest tile
    var bestD = -1, bestT = -1, dHolder = -1, tHolder = -1, dTile = null, tTile = null;
    for (var p=0;p<this.players;p++){
      for (var k=0;k<this.hands[p].length;k++){
        var t = this.hands[p][k];
        if (t.a === t.b && t.a > bestD){ bestD = t.a; dHolder = p; dTile = t; }
        if (pips(t) > bestT){ bestT = pips(t); tHolder = p; tTile = t; }
      }
    }
    if (dHolder >= 0){ starter = dHolder; this.forcedOpen = dTile.id; }
    else { starter = tHolder; this.forcedOpen = tTile.id; }
  } else {
    starter = this.lastWinner;
  }
  this.turn = starter;
  return starter;
};

Game.prototype.handOf = function(i){ return this.hands[i]; };

Game.prototype.legalMoves = function(i){
  var hand = this.hands[i], out = [], k, t;
  if (this.chain.length === 0){
    if (this.forcedOpen){
      for (k=0;k<hand.length;k++) if (hand[k].id === this.forcedOpen) return [{tile:hand[k], end:'c'}];
    }
    for (k=0;k<hand.length;k++) out.push({tile:hand[k], end:'c'});
    return out;
  }
  for (k=0;k<hand.length;k++){
    t = hand[k];
    if (hasSuit(t, this.left)) out.push({tile:t, end:'l'});
    if (hasSuit(t, this.right)) out.push({tile:t, end:'r'});
  }
  return out;
};
Game.prototype.canPlay = function(i){ return this.legalMoves(i).length > 0; };
Game.prototype.endsFor = function(i, tileId){
  var hand = this.hands[i], t = null, k;
  for (k=0;k<hand.length;k++) if (hand[k].id === tileId) t = hand[k];
  if (!t) return [];
  if (this.chain.length === 0){
    if (this.forcedOpen && this.forcedOpen !== tileId) return [];
    return ['c'];
  }
  var ends = [];
  if (hasSuit(t, this.left)) ends.push('l');
  if (hasSuit(t, this.right)) ends.push('r');
  return ends;
};

Game.prototype.nextPlayer = function(i){ return (i + 1) % this.players; };

Game.prototype.play = function(i, tileId, end){
  if (this.roundOver) return null;
  var hand = this.hands[i], idx = -1, k, t = null;
  for (k=0;k<hand.length;k++) if (hand[k].id === tileId) idx = k;
  if (idx < 0) return null;
  t = hand[idx];
  if (this.chain.length === 0){
    if (this.forcedOpen && this.forcedOpen !== tileId) return null;
    this.chain.push({tile:t, l:t.a, r:t.b});
    this.left = t.a; this.right = t.b;
  } else if (end === 'l'){
    if (!hasSuit(t, this.left)) return null;
    var lv = (t.a === this.left) ? t.b : t.a;
    this.chain.unshift({tile:t, l:lv, r:this.left});
    this.left = lv;
  } else {
    if (!hasSuit(t, this.right)) return null;
    var rv = (t.a === this.right) ? t.b : t.a;
    this.chain.push({tile:t, l:this.right, r:rv});
    this.right = rv;
  }
  hand.splice(idx,1);
  this.passCount = 0;
  this.forcedOpen = null;
  this.playLog.push({player:i, tile:t, end:end});
  if (this.mode === 'american'){
    var openSum = this.left + this.right;
    if (openSum % 5 === 0){ this.scores[i] += openSum; this.fivesLog.push({player:i, points:openSum}); }
  }
  if (hand.length === 0){ this.finishRound('domino', i); return t; }
  this.turn = this.nextPlayer(i);
  return t;
};

Game.prototype.draw = function(i){
  if (!this.boneyard.length) return null;
  var t = this.boneyard.pop();
  this.hands[i].push(t);
  return t;
};

Game.prototype.pass = function(i){
  this.passCount++;
  if (this.chain.length){
    this.voids[i][this.left] = true;
    this.voids[i][this.right] = true;
  }
  if (this.passCount >= this.players){ this.finishRound('blocked', null); return true; }
  this.turn = this.nextPlayer(i);
  return false;
};

Game.prototype.finishRound = function(kind, winner){
  var g = this, n = this.players, i, res;
  res = {kind:kind, winner:winner, points:0, rows:[], winnerTeam:-1, tie:false};
  for (i=0;i<n;i++) res.rows.push({player:i, tiles:this.hands[i].length, pips:handPips(this.hands[i])});
  if (this.mode === 'normal' || this.mode === 'mad' || this.mode === 'fast'){
    if (kind === 'domino'){ res.winner = winner; res.winnerTeam = winner; res.points = handPips(this.hands[1-winner]); }
    else {
      var a0 = handPips(this.hands[0]), a1 = handPips(this.hands[1]);
      if (a0 === a1){ res.tie = true; res.winner = 'tie'; }
      else { var ww = a0 < a1 ? 0 : 1; res.winner = ww; res.winnerTeam = ww; res.points = Math.abs(a0 - a1); }
    }
    if (this.mode === 'mad' || this.mode === 'fast') res.single = true;
  } else if (this.mode === 'american'){
    /* الجمع مش الطرح: اللي يخلّص أحجاره الأول ياخد بيبس اللي في إيد الخصم،
       والرصيد بيبدأ صفر والهدف 100 — الطرح من صفر كان بيخلّي النتيجة صفر على طول */
    if (kind === 'domino'){ res.winner = winner; res.winnerTeam = winner; res.points = handPips(this.hands[1-winner]); }
    else {
      var a0 = handPips(this.hands[0]), a1 = handPips(this.hands[1]);
      if (a0 === a1){ res.tie = true; res.winner = 'tie'; }
      else { var aw = a0 < a1 ? 0 : 1; res.winner = aw; res.winnerTeam = aw; res.points = Math.abs(a0 - a1); }
    }
  } else if (kind === 'domino'){
    if (this.mode === 'duo'){
      res.points = handPips(this.hands[1-winner]);
      res.winnerTeam = winner;
    } else if (this.mode === 'trio' || this.mode === 'four' || this.mode === 'six'){
      var tsum = 0;
      for (i=0;i<n;i++) if (i !== winner) tsum += handPips(this.hands[i]);
      res.points = tsum;
      res.winnerTeam = winner;
    } else {
      var opp = 0;
      for (i=0;i<n;i++) if (this.teamOf(i) !== this.teamOf(winner)) opp += handPips(this.hands[i]);
      res.points = opp;
      res.winnerTeam = this.teamOf(winner);
    }
  } else if (this.mode === 'duo'){
    var p0 = handPips(this.hands[0]), p1 = handPips(this.hands[1]);
    if (p0 === p1){ res.tie = true; res.winner = 'tie'; }
    else {
      var w = p0 < p1 ? 0 : 1;
      res.winner = w; res.winnerTeam = w; res.points = handPips(this.hands[1-w]);
    }
  } else if (this.mode === 'trio' || this.mode === 'four' || this.mode === 'six'){
    var low = -1, lowPips = 1e9, tieT = false, total = 0, pi;
    for (i=0;i<n;i++){ pi = handPips(this.hands[i]); total += pi;
      if (pi < lowPips){ lowPips = pi; low = i; tieT = false; } else if (pi === lowPips){ tieT = true; } }
    if (tieT){ res.tie = true; res.winner = 'tie'; }
    else { res.winner = low; res.winnerTeam = low; res.points = total - lowPips; }
  } else {
    var tA = handPips(this.hands[0]) + handPips(this.hands[2]);
    var tB = handPips(this.hands[1]) + handPips(this.hands[3]);
    if (tA === tB){ res.tie = true; res.winner = 'tie'; }
    else {
      var wt = tA < tB ? 0 : 1, cand = [], j;
      for (j=0;j<4;j++) if (this.teamOf(j) === wt) cand.push(j);
      cand.sort(function(x,y){ return handPips(g.hands[x]) - handPips(g.hands[y]); });
      res.winner = cand[0]; res.winnerTeam = wt; res.points = wt === 0 ? tB : tA;
    }
  }
  if (!res.tie) this.scores[res.winnerTeam] += res.points;
  res.scores = this.scores.slice();
  res.target = this.target;
  res.hands = this.hands.map(function(h){ return h.slice(); });
  this.lastWinner = res.tie ? 'tie' : res.winner;
  this.roundOver = true;
  this.roundResult = res;
  if (res.single) this.matchOver = true;
  else if (!res.tie && this.scores[res.winnerTeam] >= this.target) this.matchOver = true;
  return res;
};

/* how many tiles containing this number the viewer cannot see */
Game.prototype.unseenOf = function(suit, viewer){
  var seen = 0, i, t;
  for (i=0;i<this.chain.length;i++){ t = this.chain[i].tile; if (t.a===suit || t.b===suit) seen++; }
  for (i=0;i<this.hands[viewer].length;i++){ t = this.hands[viewer][i]; if (t.a===suit || t.b===suit) seen++; }
  return (this.suitMax + 1) - seen;
};
Game.prototype.isDeadEnd = function(suit, viewer){ return this.unseenOf(suit, viewer) <= 0; };
Game.prototype.opponentsOf = function(i){
  var out = [], k;
  for (k=0;k<this.players;k++) if (this.teamOf(k) !== this.teamOf(i)) out.push(k);
  return out;
};

/* ------------------------------------------------------------
   Computer opponent
   ------------------------------------------------------------ */
var AI_W = {
  medium: {shed:0.95, flex:1.15, double:1.4, dead:2.7, voidEnd:2.2, risk:0.8},
  hard:   {shed:1.28, flex:1.95, double:1.9, dead:5.4, voidEnd:4.3, risk:1.85, hardExtra:1}
};
/* how much each level fears the opponent's best reply: 0 = no search */
var AI_SEARCH = { medium: 0.2, hard: 0.6 };

/* tiles neither I nor the table can see: how many copies of each value are
   still out there. Cached once per decision, which is close enough for the
   three plies the hard search looks ahead. */
var HARD_UNSEEN = null;
function unseenSuitCounts(g, i){
  var seen = {}, cnt = {}, k, t, all = makeSet();
  for (k = 0; k < g.hands[i].length; k++) seen[g.hands[i][k].id] = 1;
  for (k = 0; k < g.chain.length; k++) seen[g.chain[k].tile.id] = 1;
  for (k = 0; k < all.length; k++){
    t = all[k];
    if (seen[t.id]) continue;
    cnt[t.a] = (cnt[t.a] || 0) + 1;
    if (t.b !== t.a) cnt[t.b] = (cnt[t.b] || 0) + 1;
  }
  return cnt;
}
function hardBonus(g, i, rest, nl, nr, W){
  var un = HARD_UNSEEN || unseenSuitCounts(g, i), s = 0, k, v;
  var ends = (nl === nr) ? [nl] : [nl, nr];
  for (k = 0; k < ends.length; k++){
    v = ends[k];
    var left = un[v] || 0;
    if (left === 0) s += 3.4 * W.risk;                 // nobody can answer there
    else s += Math.min(2.2, 4.5 / left) * W.risk;      // few copies left = I control it
  }
  var opps = g.opponentsOf(i), minOpp = 99;
  for (k = 0; k < opps.length; k++) minOpp = Math.min(minOpp, g.hands[opps[k]].length);
  if (minOpp <= 2){
    for (k = 0; k < ends.length; k++) if ((un[ends[k]] || 0) === 0) s += 4.5;   // shut them out
  }
  if (rest.length === 1) s += 6;
  else if (rest.length === 2) s += 2;
  return s;
}

function evalMove(g, i, mv, W){
  var t = mv.tile, rest = [], k, x, nl = g.left, nr = g.right;
  for (k=0;k<g.hands[i].length;k++) if (g.hands[i][k].id !== t.id) rest.push(g.hands[i][k]);
  if (mv.end === 'c'){ nl = t.a; nr = t.b; }
  else if (mv.end === 'l'){ nl = (t.a === g.left) ? t.b : t.a; }
  else { nr = (t.a === g.right) ? t.b : t.a; }

  var s = pips(t) * W.shed;
  var flex = 0;
  for (k=0;k<rest.length;k++){
    x = rest[k];
    if (hasSuit(x, nl)) flex++;
    if (nl !== nr && hasSuit(x, nr)) flex++;
  }
  s += flex * W.flex;
  if (t.a === t.b) s += W.double;

  var ends = [nl]; if (nl !== nr) ends.push(nr);
  var deadCount = 0, e;
  for (k=0;k<ends.length;k++) if (g.isDeadEnd(ends[k], i)) deadCount++;
  s += deadCount * W.dead;

  var opps = g.opponentsOf(i), j, vhits = 0, v = null;
  for (j=0;j<opps.length;j++){
    v = g.voids[opps[j]];
    if (v[nl]) vhits++;
    if (nl !== nr && v[nr]) vhits++;
  }
  s += vhits * W.voidEnd;

  // closing the table: only worth it when my hand is the lighter one
  if (deadCount === ends.length && rest.length > 0){
    var mine = handPips(rest);
    var unseenTiles = 28 - g.chain.length - 1 - g.hands[i].length;
    var expOpp = (unseenTiles / Math.max(1, opps.length)) * 7;
    s += (mine < expOpp ? 6 : -6) * W.risk;
  }
  if (rest.length === 0) s += 10000;
  else if (W.hardExtra) s += hardBonus(g, i, rest, nl, nr, W);
  return s;
}

function snapshot(g){
  return {
    hands: g.hands.map(function(h){ return h.slice(); }),
    chain: g.chain.slice(), left: g.left, right: g.right, turn: g.turn,
    passCount: g.passCount, voids: g.voids.map(function(v){ var o={},k; for(k in v) o[k]=v[k]; return o; }),
    roundOver: g.roundOver, playLogLen: g.playLog.length, scores: g.scores.slice(),
    roundResult: g.roundResult, matchOver: g.matchOver, lastWinner: g.lastWinner,
    forcedOpen: g.forcedOpen, boneyard: g.boneyard.slice()
  };
}
function restore(g, s){
  g.hands = s.hands.map(function(h){ return h.slice(); });
  g.chain = s.chain.slice(); g.left = s.left; g.right = s.right; g.turn = s.turn;
  g.passCount = s.passCount; g.voids = s.voids.map(function(v){ var o={},k; for(k in v) o[k]=v[k]; return o; });
  g.roundOver = s.roundOver; g.playLog.length = s.playLogLen; g.scores = s.scores.slice();
  g.roundResult = s.roundResult; g.matchOver = s.matchOver; g.lastWinner = s.lastWinner;
  g.forcedOpen = s.forcedOpen; g.boneyard = s.boneyard.slice();
}

/* deterministic best move for a given weight table, no lookahead, no blunder */
function bestMoveRaw(g, i, W){
  var moves = g.legalMoves(i);
  if (!moves.length) return null;
  var best = null, bestScore = -1e9, k, sc;
  for (k=0;k<moves.length;k++){
    sc = evalMove(g, i, moves[k], W);
    if (sc > bestScore){ bestScore = sc; best = moves[k]; }
  }
  return best;
}

/* how much the opponents can gain right after my move (two-ply, one reply deep) */
function replyPenalty(g, i, W){
  var opps = g.opponentsOf(i), worst = 0, k;
  for (k=0;k<opps.length;k++){
    if (g.roundOver) break;
    var o = opps[k];
    var mv = bestMoveRaw(g, o, W);
    if (mv){
      var sc = evalMove(g, o, mv, W);
      if (sc > 10000) sc = 400;          // they can go out: heavy, but not infinite
      if (sc > worst) worst = sc;
    }
  }
  return worst;
}

/* ---------------- hard: three-ply paranoid search ----------------
   For every legal move, play it, then price the opponent's best answer, then
   my best answer to that. Deterministic, no randomness, no dice or deal
   changes: it only sees further ahead than medium does. */
var HARD_FEAR = 0.85;

function evalBestFor(g, p, W, depth){
  var moves = g.legalMoves(p);
  if (!moves.length) return { sc: 0, mv: null };
  var best = -1e9, bestMv = null, k, sc, snap;
  for (k = 0; k < moves.length; k++){
    sc = evalMove(g, p, moves[k], W);
    if (sc >= 10000) return { sc: 10000, mv: moves[k] };   // this move ends the round
    if (depth > 1){
      snap = snapshot(g);
      g.play(p, moves[k].tile.id, moves[k].end);
      sc -= HARD_FEAR * worstReply(g, p, W, depth - 1);
      restore(g, snap);
    }
    if (sc > best){ best = sc; bestMv = moves[k]; }
  }
  return { sc: best, mv: bestMv };
}

function worstReply(g, i, W, depth){
  var opps = g.opponentsOf(i), worst = 0, k, r, sc;
  for (k = 0; k < opps.length; k++){
    r = evalBestFor(g, opps[k], W, depth);
    sc = (r.sc >= 10000) ? 6000 : r.sc;   // they go out: heavy but not infinite
    if (sc > worst) worst = sc;
  }
  return worst;
}

function aiChoose(g, i){
  var moves = g.legalMoves(i);
  if (!moves.length) return null;
  var W = AI_W[g.difficulty] || AI_W.medium;

  if (g.difficulty === 'hard'){
    HARD_UNSEEN = unseenSuitCounts(g, i);
    var hr = evalBestFor(g, i, W, 3);
    if (hr.mv) return hr.mv;
  }

  var fear = AI_SEARCH[g.difficulty] || 0;
  if (!fear){
    var best0 = null, bestS0 = -1e9, k0, sc0;
    for (k0=0;k0<moves.length;k0++){
      sc0 = evalMove(g, i, moves[k0], W) + Math.random() * 0.35;
      if (sc0 > bestS0){ bestS0 = sc0; best0 = moves[k0]; }
    }
    return best0;
  }

  // medium and hard: for every legal move, play it on a snapshot, then price the
  // opponent's best answer and pick the move with the best worst case.
  var best = null, bestScore = -1e9, k, sc, base, pen, snap;
  for (k=0;k<moves.length;k++){
    base = evalMove(g, i, moves[k], W);
    if (base >= 10000){ return moves[k]; }        // this move wins the round
    snap = snapshot(g);
    g.play(i, moves[k].tile.id, moves[k].end);
    pen = replyPenalty(g, i, W);
    restore(g, snap);
    sc = base - fear * pen;
    if (sc > bestScore){ bestScore = sc; best = moves[k]; }
  }
  return best;
}

/* ------------------------------------------------------------
   Sound - synthesised, no audio files needed
   ------------------------------------------------------------ */
/* measured frames per second: call __fps(ms) and it resolves with the real number */
window.__fps = window.__fps || function(ms){
  return new Promise(function(res){
    var n = 0, t0 = performance.now(), span = ms || 1500;
    function tick(){
      n++;
      var dt = performance.now() - t0;
      if (dt < span) requestAnimationFrame(tick); else res(Math.round(n * 1000 / dt));
    }
    requestAnimationFrame(tick);
  });
};

var Sound = (function(){
  var ctx = null, on = true, noiseBuf = null;
  function ensure(){
    if (!on) return null;
    try{
      if (!ctx){
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      return ctx;
    }catch(e){ return null; }
  }
  function tone(freq, dur, gain, type, slideTo){
    if (window.CafeAudio && window.CafeAudio.tone){ window.CafeAudio.tone(freq, dur, gain, type, slideTo); return; }
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), c.currentTime + dur);
    g.gain.setValueAtTime(gain, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur + 0.02);
  }
  function noise(dur, freq, gain, q){
    if (window.CafeAudio && window.CafeAudio.noise){ window.CafeAudio.noise(dur, freq, gain, q); return; }
    var c = ensure(); if (!c) return;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    if (!noiseBuf || noiseBuf.length !== len){
      noiseBuf = c.createBuffer(1, len, c.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i=0;i<len;i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 2.5);
    }
    var src = c.createBufferSource();
    src.buffer = noiseBuf;
    var bp = c.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = freq || 1800; bp.Q.value = q || 1.1;
    var g = c.createGain();
    g.gain.value = gain;
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start();
  }
  return {
    unlock: function(){ ensure(); },
    setOn: function(v){ on = !!v; },
    isOn: function(){ return on; },
    place: function(){ noise(0.075, 2500, 0.5, 1.4); tone(170, 0.09, 0.16, 'sine', 95); },
    draw:  function(){ noise(0.055, 1100, 0.3, 0.9); },
    deal:  function(){ noise(0.05, 1500, 0.22, 1.0); },
    pass:  function(){ tone(210, 0.13, 0.1, 'triangle', 150); },
    error: function(){ tone(110, 0.16, 0.14, 'square'); },
    win:   function(){ [523,659,784,1047].forEach(function(f, k){ setTimeout(function(){ tone(f, 0.16, 0.14, 'triangle'); }, k*95); }); },
    lose:  function(){ [392,330,262].forEach(function(f, k){ setTimeout(function(){ tone(f, 0.2, 0.13, 'triangle'); }, k*130); }); }
  };
})();

/* the recorded sounds, through the one audio engine (respects the mute switch) */
if (window.CafeAudio){
  Sound.place = function(){ window.CafeAudio.sfx('place'); };
  Sound.draw = function(){ window.CafeAudio.sfx('draw'); };
  Sound.deal = function(){ window.CafeAudio.sfx('deal'); };
  Sound.pass = function(){ window.CafeAudio.sfx('pass'); };
  Sound.error = function(){ window.CafeAudio.sfx('error'); };
}

/* ------------------------------------------------------------
   UI
   ------------------------------------------------------------ */
/* pip anchors measured off the rendered tile art: 0.25/0.5/0.75 across,
   0.23/0.5/0.77 down each half, pip drawn at 0.205 of the half width */
var PIP_POS = {
  0: [],
  1: [[50,50]],
  2: [[25,23],[75,77]],
  3: [[25,23],[50,50],[75,77]],
  4: [[25,23],[75,23],[25,77],[75,77]],
  5: [[25,23],[75,23],[50,50],[25,77],[75,77]],
  6: [[25,23],[75,23],[25,50],[75,50],[25,77],[75,77]],
  7: [[25,22],[50,22],[75,22],[25,50],[75,50],[50,50],[50,78]],
  8: [[25,22],[50,22],[75,22],[25,50],[75,50],[25,78],[50,78],[75,78]],
  9: [[25,22],[50,22],[75,22],[25,50],[50,50],[75,50],[25,78],[50,78],[75,78]]
};

var S = {
  g: null, sel: null, busy: false, root: null, els: {}, ctx: null,
  settings: {difficulty:'medium', sound:true, theme:'green'},
  target: 100,
  overlay: null, timers: [], mode: 'duo', stake: 0, awarded: false
};
var ENTRY = { duo: 0, teams: 0, trio: 0, four: 0, six: 0 };
function practiceMode(){ return !!(window.CafeGames && CafeGames.practice && CafeGames.practice.on()); }

var ENTRY_FEE = 0;
var BONUS = { medium: 25, hard: 50 };   // on top of the entry fee coming back
var WIN_BONUS = 75;   // entry fee back + medium bonus
var COIN_SVG = '<svg width="15" height="15" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#f0c96a" stroke="#a87c25"/><circle cx="8" cy="8" r="3.6" fill="none" stroke="#a87c25" stroke-width="1.4"/></svg>';
/* card art for the four ways: two domino tiles drawn here, one colour each.
   no borrowed picture, no logo - the words are the way's own name. */
function dmTileArt(a, b, col){
  var P = {1:[[50,50]],2:[[30,30],[70,70]],3:[[28,28],[50,50],[72,72]],
           4:[[30,30],[70,30],[30,70],[70,70]],
           5:[[28,28],[72,28],[50,50],[28,72],[72,72]],
           6:[[30,24],[30,50],[30,76],[70,24],[70,50],[70,76]]};
  function face(n, oy){
    var out = '', i, pp = P[n] || [];
    for (i=0;i<pp.length;i++) out += '<circle cx="'+pp[i][0]+'" cy="'+(pp[i][1]+oy)+'" r="7" fill="#2A1A10"/>';
    return out;
  }
  return '<svg viewBox="0 0 100 200" width="100%" height="100%">'
    + '<defs><linearGradient id="iv'+a+b+'" x1="0" y1="0" x2="0" y2="1">'
    + '<stop offset="0" stop-color="#FFF8E6"/><stop offset="1" stop-color="#E8D9BC"/></linearGradient></defs>'
    + '<rect x="4" y="4" width="92" height="192" rx="14" fill="url(#iv'+a+b+')" stroke="'+col+'" stroke-width="5"/>'
    + '<line x1="12" y1="100" x2="88" y2="100" stroke="'+col+'" stroke-width="3" opacity=".55"/>'
    + face(a, 0) + face(b, 100) + '</svg>';
}
function dmWayArt(x, y, col){
  return '<span class="dm-way-pair">'
    + '<span class="dm-way-tile" style="--rot:-13deg">' + dmTileArt(x[0], x[1], col) + '</span>'
    + '<span class="dm-way-tile" style="--rot:9deg">' + dmTileArt(y[0], y[1], col) + '</span>'
    + '</span>';
}
var ICON_FAST = dmWayArt([6,4],[3,5],'#FF7A2E');
var ICON_DRAW = dmWayArt([6,6],[5,2],'#3FBF6A');
var ICON_WILD = dmWayArt([5,5],[6,3],'#FFC32E');
var ICON_FIVE = dmWayArt([5,3],[2,3],'#3E9BFF');
var ICON_ONE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';
var ICON_TWO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="9" r="3.2"/><circle cx="17" cy="9" r="3.2"/><path d="M1.5 21c0-3.7 2.9-6 6.5-6s6.5 2.3 6.5 6z"/><path d="M15 15.2c3.6 0 6.5 2.3 6.5 5.8h-5.2c0-2.2-.6-4.1-1.6-5.5z"/></svg>';
var SPEED = 1;
try { if (typeof location !== 'undefined' && /[?&]fast=1/.test(location.search)) SPEED = 0.12; } catch (e) {}

function coins(){
  if (S.ctx && S.ctx.coins) return S.ctx.coins;
  return { balance: function(){ return 999; }, add: function(){}, can: function(){ return true; },
           topupUrl: function(){ return 'https://wa.me/201112494998'; } };
}

function clearTimers(){
  for (var i=0;i<S.timers.length;i++) clearTimeout(S.timers[i]);
  S.timers = [];
}
function schedule(fn, ms){
  var id = setTimeout(function(){ fn(); }, Math.max(0, ms * SPEED));
  S.timers.push(id);
  return id;
}

function makeTile(v1, v2, orient, variant){
  var t = el('div', 'dm-tile dm-' + orient + (variant ? ' dm-' + variant : ''));
  /* the owner's painted tile: one picture per face, so the stone keeps its own
     pips, its bevel and its sheen at any size */
  var lo = Math.min(v1, v2), hi = Math.max(v1, v2);
  var face = document.createElement('img');
  face.className = 'dm-face';
  face.src = 'assets/style1/domino/domino-' + lo + '-' + hi + '.png';
  face.alt = '';
  face.draggable = false;
  t.appendChild(face);
  if (v1 === v2) t.classList.add('dm-double');
  return t;
}

function applyTheme(){
  if (!S.root) return;
  S.root.classList.remove('dm-theme-wood','dm-theme-night','dm-theme-green');
  S.root.classList.add('dm-theme-' + (S.settings.theme || 'green'));
}

function mountModule(host, ctx){
  injectStyles();
  /* the helper number row duplicated the board, and the player figure sat on the hand */
  if (!document.getElementById('dm-fix-table')){
    var _fx = document.createElement('style'); _fx.id = 'dm-fix-table';
    _fx.textContent = '.dm-game .dm-strip{display:none !important}' +
      '.dm-game .pp-wrap{bottom:calc(286px + env(safe-area-inset-bottom)) !important}';
    document.head.appendChild(_fx);
  }
  setTimeout(function(){ if (window.dmSizeRing) window.dmSizeRing(); }, 60);
  setTimeout(function(){ if (window.dmSizeRing) window.dmSizeRing(); }, 600);
  S.root = host;
  S.ctx = ctx || {};
  if (ctx && ctx.settings){ var keepTheme = S.settings.theme; S.settings = ctx.settings; if (!S.settings.theme) S.settings.theme = keepTheme || 'green'; }
  var saved = store('dm-settings');
  if (saved && typeof saved === 'object'){
    if (saved.difficulty) S.settings.difficulty = saved.difficulty;
    if (saved.theme) S.settings.theme = saved.theme;
  }
  if (window.CafeGames && window.CafeGames.gopts){
    var go = window.CafeGames.gopts('domino');
    if (go.difficulty) S.settings.difficulty = go.difficulty;
    if (go.target) S.target = Number(go.target) || 100;
    window.CafeGames.applyTable(go.table);
  }
  Sound.setOn(S.settings.sound !== false);
  host.classList.add('dm-root');
  host.setAttribute('dir','rtl');
  host.style.position = 'relative';
  host.style.display = 'flex';
  host.style.flexDirection = 'column';
  host.style.minHeight = '0';
  applyTheme();
  host.innerHTML = '';
  S.homeEl = el('div','dm-home');
  S.gameEl = el('div','dm-game');
  /* one static grade layer over the whole table: the warm pool in the middle, the
     fall-off at the edges, and a soft-light lift so the gold and the ivory read rich.
     it never animates, so it costs nothing per frame. */
  S.els.grade = el('div','dm-grade');
  S.gameEl.appendChild(S.els.grade);
  S.gameEl.style.display = 'none';
  host.appendChild(S.homeEl);
  host.appendChild(S.gameEl);
  buildGame();
  if (window.CafeGames && window.CafeGames.presenter && window.CafeGames.flags.presenter) window.CafeGames.presenter.mount(host, { bottom: 296 });
  renderLobby();
  return { destroy: function(){ clearTimers(); closeOverlay(); S.g = null; } };
}

var WAYS = ['normal','fast','mad','american'];
/* آخر طريقة اختارها اللاعب: اللعبة بتفتكرها وتفتح على قيمة اللعب على طول.
   مبلغ اللعب بيفضل بوب أب إجباري كل مرة — الفلوس مش بتتخطى */
function pickWay(m){
  if (WAYS.indexOf(m) >= 0) store('dm-way', m);
  startMatch(m);
}

function renderLobby(){
  try { if (window.CafeAudio && CafeAudio.playTrack) CafeAudio.playTrack('table'); } catch(e){}
  var h = S.homeEl;
  h.innerHTML = '';
  var bonus = BONUS[S.settings.difficulty] || 15;
  var art = el('div','dm-cover-art');
  var t1 = makeTile(5,5,'v','hand');
  t1.style.cssText = 'width:62px;height:124px;transform:rotate(-11deg) translate(6px,10px)';
  var t2 = makeTile(4,2,'v','hand');
  t2.style.cssText = 'width:62px;height:124px;transform:rotate(2deg) translateY(-8px)';
  var t3 = makeTile(6,3,'v','hand');
  t3.style.cssText = 'width:62px;height:124px;transform:rotate(12deg) translate(-6px,8px)';
  art.appendChild(t1); art.appendChild(t2); art.appendChild(t3);

  var cv = window.CafeGames.cover({
    photo: 'domino',
    title: 'دومينو',
    tagline: 'أربع طرق · زي ما القهوة بتلعبها',
    modes: [
      { label: 'DRAW', sub: 'عادية', icon: ICON_DRAW, onClick: function(){ pickWay('normal'); } },
      { label: 'FAST', sub: 'السريع', icon: ICON_FAST, onClick: function(){ pickWay('fast'); } },
      { label: 'WILD', sub: 'الجنون', icon: ICON_WILD, onClick: function(){ pickWay('mad'); } },
      { label: 'ALL FIVE', sub: 'أمريكي', icon: ICON_FIVE, onClick: function(){ pickWay('american'); } }
    ],
    difficulty: {
      value: S.settings.difficulty,
      options: [{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
      onChange: function(v){ S.settings.difficulty = v; store('dm-settings', S.settings); renderLobby(); }
    },
    optionsRow: {
      label: window.CafeGames.t('opts.rowLabel'),
      summary: function(){
        var o = window.CafeGames.gopts('domino');
        var tb = {green:'أخضر',blue:'ذهبي',red:'أحمر',night:'كريمي'}[o.table] || 'أخضر';
        return (o.difficulty === 'hard' ? 'صعب' : 'متوسط') + ' · لحد ' + o.target + ' · طاولة ' + tb;
      },
      onClick: function(){
        window.CafeGames.showGameOptions({
          game: 'domino', title: window.CafeGames.t('opts.titleDomino'),
          difficulties: [{value:'medium',label:'متوسط'},{value:'hard',label:'صعب'}],
          onDifficulty: function(v){ S.settings.difficulty = v; store('dm-settings', S.settings); },
          choices: { field:'target', label:'طول الماتش',
            options: [{value:50,label:window.CafeGames.fmtNum(50)},{value:100,label:window.CafeGames.fmtNum(100)},{value:150,label:window.CafeGames.fmtNum(150)}],
            onChange: function(v){ S.target = Number(v) || 100; } },
          extra: [
            { label: 'الطريق', value: (S.mode === 'duo' ? 'normal' : S.mode),
              options: [
                { value:'normal', label:'DRAW' }, { value:'fast', label:'FAST' },
                { value:'mad', label:'WILD' }, { value:'american', label:'ALL FIVE' }
              ],
              onChange: function(v){ S.mode = v; S.paidIn = false; } },
            { label: 'عدد اللاعبين', value: (S.mode === 'duo' ? 2 : S.mode === 'trio' ? 3 : S.mode === 'four' ? 4 : S.mode === 'six' ? 6 : 2),
              options: [
                { value:2, label:'2' }, { value:3, label:'3' },
                { value:4, label:'4' }, { value:6, label:'6' }
              ],
              onChange: function(v){ S.mode = Number(v) === 2 ? 'duo' : Number(v) === 3 ? 'trio' : Number(v) === 4 ? 'four' : 'six'; S.paidIn = false; } },
            { label: 'قيمة اللعب', value: 'rooms',
              options: [{ value:'rooms', label: S.stake ? (window.CafeGames.fmtNum(S.stake) + ' · غيّر') : 'اختار غرفة' }],
              onChange: function(){ closeOverlay(); showRooms(S.mode); } }
          ],
          canResume: canResume, onResume: resumeMatch,
          onClose: renderLobby
        });
      }
    },
    foot: 'كل طريقة بقواعدها · قيمة اللعب بتتخصم قبل الماتش والكسبان بياخده',
    onRules: showRules
  });
  h.appendChild(cv);
  if (!S.wayAuto){
    S.wayAuto = true;
    var lastWay = store('dm-way');
    var canGo = lastWay && WAYS.indexOf(lastWay) >= 0 && !practiceMode();
    if (canGo){ try { if (canResume()) canGo = false; } catch(e){} }
    if (canGo){
      setTimeout(function(){ try { if (S.homeEl && S.homeEl.style.display !== 'none') startMatch(lastWay); } catch(e){} }, 320);
    }
  }
}

function buildGame(){
  var g = S.gameEl;
  g.innerHTML = '';
  var top = el('div','dm-top');
  var menu = el('button','dm-icon-btn');
  menu.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/></svg>';
  menu.setAttribute('aria-label','القائمة');
  menu.addEventListener('click', showMenu);
  var scores = el('div','dm-scores');
  S.els.chipMe = el('div','dm-chip dm-me');
  S.els.chipMe.innerHTML = '<span></span><span class="dm-chip-v">0</span>';
  S.els.chipOpp = el('div','dm-chip');
  S.els.chipOpp.innerHTML = '<span></span><span class="dm-chip-v">0</span>';
  scores.appendChild(S.els.chipMe);
  scores.appendChild(S.els.chipOpp);
  S.els.round = el('div','dm-round','');
  S.els.coinChip = el('button','dm-chip dm-chip-btn');
  var cico = el('span'); cico.innerHTML = COIN_SVG; S.els.coinChip.appendChild(cico);
  S.els.coinChip.appendChild(el('span','dm-chip-v','0'));
  S.els.coinChip.addEventListener('click', function(){ if (S.ctx && S.ctx.openCoins) S.ctx.openCoins(); });
  top.appendChild(menu); top.appendChild(scores); top.appendChild(S.els.round); top.appendChild(S.els.coinChip);
  g.appendChild(top);

  var table = el('div','dm-table');
  S.els.seatTop = el('div','dm-seat dm-seat-top');
  table.appendChild(S.els.seatTop);
  var mid = el('div','dm-mid');
  S.els.seatLeft = el('div','dm-seat dm-seat-side');
  S.els.seatRight = el('div','dm-seat dm-seat-side');
  S.els.board = el('div','dm-board');
  S.els.chain = el('div','dm-chain');
  S.els.spot = el('div','dm-spot');
  S.els.board.appendChild(S.els.spot);
  S.els.board.appendChild(S.els.chain);
  S.els.bet = el('div','dm-bet');
  S.els.board.appendChild(S.els.bet);
  S.els.strip = el('div','dm-strip');
  S.els.board.appendChild(S.els.strip);
  S.els.wall = el('div','dm-wall');
  S.els.board.appendChild(S.els.wall);

  mid.appendChild(S.els.seatLeft);
  mid.appendChild(S.els.board);
  mid.appendChild(S.els.seatRight);
  S.els.seatMe = el('div','dm-seat-me');
  table.appendChild(S.els.seatMe);
  S.els.timer = el('div','dm-timer','20');
  table.appendChild(S.els.timer);
  S.els.emojiWrap = el('div','dm-emoji-wrap');
  table.appendChild(S.els.emojiWrap);
  table.appendChild(mid);
  g.appendChild(table);

  var wrap = el('div','dm-handwrap');
  S.els.status = el('div','dm-status');
  S.els.hand = el('div','dm-hand');
  var actions = el('div','dm-actions');
  S.els.drawBtn = el('button','dm-btn','اسحب');
  S.els.drawBtn.addEventListener('click', humanDraw);
  S.els.passBtn = el('button','dm-btn','عدّي');
  S.els.passBtn.addEventListener('click', humanPass);
  S.els.sortBtn = el('button','dm-btn dm-ghost','ترتيب');
  S.els.sortBtn.addEventListener('click', function(){
    if (!S.g) return;
    S.g.hands[0].sort(function(a,b){ return (b.a+b.b) - (a.a+a.b) || b.a - a.a; });
    renderHand(); Sound.draw();
  });
  actions.appendChild(S.els.drawBtn);
  actions.appendChild(S.els.passBtn);
  actions.appendChild(S.els.sortBtn);
  wrap.appendChild(S.els.status);
  wrap.appendChild(S.els.hand);
  wrap.appendChild(actions);
  g.appendChild(wrap);

  if (window.CafeGames && window.CafeGames.emoji && S.els.emojiWrap){
    try { S.els.emojiWrap.appendChild(window.CafeGames.emoji.picker(S.els.board)); } catch(e){}
  }
  S.els.banner = el('div','dm-banner');
  g.appendChild(S.els.banner);
}

function scoreLine(g, scores){
  if (g.mode === 'teams') return 'إحنا ' + scores[0] + ' - هم ' + scores[1];
  var parts = [];
  for (var i=0;i<g.players;i++) parts.push(pname(i) + ' ' + scores[i]);
  return parts.join(' · ');
}

/* the two things on the mat that are not tiles: what the round is worth, and how
   much of the deck is left. both are read off the game, never invented */
function paintTable(){
  var g = S.g;
  if (S.els.bet) S.els.bet.textContent = S.stake ? ('قيمة اللعب: ' + Number(S.stake).toLocaleString('en-US')) : 'ماتش تدريب';
  if (S.els.strip) S.els.strip.innerHTML = pipStrip(g);
  var wall = S.els.wall;
  if (!wall) return;
  var n = (g && g.boneyard) ? g.boneyard.length : 0;
  if (!n){ wall.innerHTML = ''; return; }
  var html = '', bars = Math.min(14, n);
  for (var i=0;i<bars;i++) html += '<i></i>';
  wall.innerHTML = html + '<span>' + n + '</span>';
}

/* how many tiles of each value are still unseen: the full set, minus what has
   been laid on the table and what is in my own hand. read off the game, never invented */
function pipStrip(g){
  if (!g || !g.hands) return '';
  var left = [0,0,0,0,0,0,0], a, b, i, t, seen = [];
  for (a=0;a<=6;a++) for (b=a;b<=6;b++){ if (a===b) left[a]++; else { left[a]++; left[b]++; } }
  var chain = g.chain || [], mine = g.hands[0] || [];
  for (i=0;i<chain.length;i++) seen.push(chain[i] && chain[i].tile ? chain[i].tile : chain[i]);
  for (i=0;i<mine.length;i++) seen.push(mine[i]);
  for (i=0;i<seen.length;i++){
    t = seen[i]; if (!t || typeof t.a !== 'number') continue;
    if (t.a === t.b) left[t.a]--; else { left[t.a]--; left[t.b]--; }
  }
  var html = '';
  for (i=0;i<=6;i++) html += '<b>' + Math.max(0, left[i]) + '</b>';
  return html;
}

function pname(i){
  var g = S.g;
  if (!g) return '';
  if (g.mode === 'duo') return i === 0 ? 'أنت' : 'الخصم';
  if (g.mode === 'trio' || g.mode === 'four' || g.mode === 'six') return ['أنت','خصم 1','خصم 2','خصم 3','خصم 4','خصم 5'][i];
  return ['أنت','خصم 1','شريكك','خصم 2'][i];
}

function renderGame(){
  var g = S.g;
  if (!g) return;
  var soloMode = (g.mode === 'trio' || g.mode === 'four' || g.mode === 'six');
  var pairMode = (g.mode === 'duo' || g.official);
  S.els.chipMe.children[0].textContent = g.mode === 'teams' ? 'إحنا' : 'أنت';
  if (S.els.chipMe && window.CafeGames && CafeGames.avatarNode && !S.els.chipMe.querySelector('.ava-node')){
    try { S.els.chipMe.insertBefore(CafeGames.avatarNode(null,'ava-node'), S.els.chipMe.firstChild); } catch(e){}
  }
  S.els.chipMe.children[1].textContent = g.official ? (g.scores[0] + '/' + g.target) : g.scores[0];
  S.els.chipOpp.children[0].textContent = g.mode === 'teams' ? 'هم' : (soloMode ? 'خصم 1' : 'الخصم');
  S.els.chipOpp.children[1].textContent = g.official ? (g.scores[1] + '/' + g.target) : g.scores[1];
  S.els.chipOpp.style.display = (g.mode === 'six') ? 'none' : '';
  S.els.oppChips = S.els.oppChips || [];
  var NUMW = ['', '', '2', '3', '4', '5'];
  for (var ci=2; ci<(soloMode ? g.players : 2); ci++){
    var ch = S.els.oppChips[ci-2];
    if (!ch){
      ch = el('div','dm-chip');
      ch.innerHTML = '<span></span><span class="dm-chip-v">0</span>';
      S.els.chipOpp.parentNode.appendChild(ch);
      S.els.oppChips[ci-2] = ch;
    }
    ch.style.display = (g.mode === 'six') ? 'none' : '';
    ch.children[0].textContent = 'خصم ' + NUMW[ci];
    ch.children[1].textContent = g.scores[ci];
  }
  for (var cj=(soloMode ? g.players-2 : 0); cj<S.els.oppChips.length; cj++){
    if (S.els.oppChips[cj]) S.els.oppChips[cj].style.display = 'none';
  }
  S.els.round.textContent = 'جولة ' + g.roundNo + ' · ' + g.target;
  if (S.root) S.root.classList.toggle('dm-six', g.mode === 'six');
  if (S.els.coinChip) S.els.coinChip.children[1].textContent = String(coins().balance());
  renderSeats(); renderBoard(); renderHand(); renderStatus(); renderActions();
  saveMatch();
}

/* ---- keep the match so he can pick it up later ---- */
var SAVE_KEY = 'dm-saved';
function saveMatch(){
  try {
    var g = S.g;
    if (!g || g.matchOver || g.roundOver || g.turn !== 0 || !g.chain.length) return;
    store(SAVE_KEY, { mode:g.mode, difficulty:g.difficulty, target:g.target,
      roundNo:g.roundNo, stake:S.stake, snap:snapshot(g) });
  } catch(e){}
}
function clearSaved(){ try { store(SAVE_KEY, null); } catch(e){} }
function canResume(){ try { var d = store(SAVE_KEY); return !!(d && d.snap && d.snap.chain && d.snap.chain.length); } catch(e){ return false; } }
function resumeMatch(){
  var d = store(SAVE_KEY);
  if (!d){ if (window.CafeGames) window.CafeGames.notice('مفيش ماتش محفوظ'); return; }
  try {
    S.mode = d.mode === 'teams' ? 'teams' : ((d.mode === 'trio' || d.mode === 'four' || d.mode === 'six') ? d.mode : 'duo');
    S.stake = d.stake || 0;
    S.awarded = false;
    WIN_BONUS = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
    var g = new Game({ mode:S.mode, difficulty:d.difficulty || S.settings.difficulty, target:d.target });
    restore(g, d.snap);
    g.roundNo = d.roundNo || 1;
    S.g = g; S.sel = null; S.lastPlayId = null; S.busy = false;
    S.homeEl.style.display = 'none';
    S.gameEl.style.display = '';
    Sound.unlock();
    renderGame();
    banner('كملنا الماتش');
    nextTurn();
  } catch(e){
    clearSaved();
    if (window.CafeGames) window.CafeGames.notice('الماتش المحفوظ مش سليم، ابدأ واحد جديد');
  }
}

function seatFill(seat, idx, label, side){
  var g = S.g, n, head, stack, i, av;
  seat.innerHTML = '';
  seat.classList.toggle('dm-active', g.turn === idx && !g.roundOver);
  if (g.mode === 'duo' && side !== 'top') return;
  if (idx === null) return;
  n = g.hands[idx].length;
  av = (label.indexOf('خصم') === 0) ? label.slice(-1) : label.replace('ال','').charAt(0);
  head = el('div','dm-seat-head');
  if (side === 'top'){
    /* one pill, one fact: the name and how many tiles he still holds */
    var pill = el('span','dm-seat-pill');
    if (g.official){
      var av = el('span','dm-ava');
      try {
        var avn2 = CafeGames.avatarNode ? CafeGames.avatarNode('die', 'dm-face', 40) : null;
        if (avn2) av.appendChild(avn2); else throw 0;
      } catch(e){ av.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="20" fill="#123A2C"/><circle cx="20" cy="15" r="7" fill="#E8C77A"/><path d="M6 40c0-8 6.3-13 14-13s14 5 14 13z" fill="#E8C77A"/></svg>'; }
      pill.appendChild(av);
    }
    pill.appendChild(el('span','dm-seat-name', label));
    if (g.official){
      var sc = el('span','dm-seat-score', (g.scores[idx]||0) + '/' + g.target + ' · ' + n);
      sc.style.setProperty('--pct', Math.max(0, Math.min(100, Math.round(((g.scores[idx]||0)/g.target)*100))) + '%');
      pill.appendChild(sc);
    } else {
      pill.appendChild(el('span','dm-count', String(n)));
    }
    head.appendChild(pill);
  } else {
    head.appendChild(el('span','dm-ava', av));
    head.appendChild(el('span','dm-count', String(n)));
  }
  seat.appendChild(head);
  stack = el('div','dm-backstack');
  for (i=0;i<n;i++) stack.appendChild(el('div','dm-back'));
  seat.appendChild(stack);
}

function renderSeats(){
  var g = S.g;
  /* the official ways read their scores off the table itself: the opponent's plate
     carries his, mine sits bottom-left, and the top bar keeps only the coins */
  if (S.els.seatMe){
    if (g.official){
      var mine = (g.scores[0]||0) + '/' + g.target;
      S.els.seatMe.innerHTML = '';
      var av = el('span','dm-ava');
      try {
        var avn = CafeGames.avatarNode ? CafeGames.avatarNode(CafeGames.myAvatar(), 'dm-face', 40) : null;
        if (avn) av.appendChild(avn); else throw 0;
      } catch(e){ av.innerHTML = '<svg viewBox="0 0 40 40" width="40" height="40"><circle cx="20" cy="20" r="20" fill="#123A2C"/><circle cx="20" cy="15" r="7" fill="#E8C77A"/><path d="M6 40c0-8 6.3-13 14-13s14 5 14 13z" fill="#E8C77A"/></svg>'; }
      S.els.seatMe.appendChild(av);
      S.els.seatMe.appendChild(el('b', null, mine));
      S.els.seatMe.appendChild(el('i', null, 'أنت'));
      S.els.seatMe.style.display = '';
    } else S.els.seatMe.style.display = 'none';
  }
  if (S.els.chipMe) S.els.chipMe.style.display = g.official ? 'none' : '';
  if (S.els.chipOpp) S.els.chipOpp.style.display = (g.official || g.mode === 'six') ? 'none' : '';
  if (g.mode === 'six'){
    S.els.seatLeft.style.display = 'none';
    S.els.seatRight.style.display = 'none';
    S.els.seatTop.style.display = 'none';
    var strip = S.els.sixStrip;
    if (!strip){
      strip = el('div','dm-sixstrip');
      S.els.sixStrip = strip;
      S.els.seatTop.parentNode.insertBefore(strip, S.els.seatTop);
    }
    strip.style.display = '';
    strip.innerHTML = '';
    for (var si=1; si<g.players; si++){
      var sc = el('div','dm-sixchip' + (g.turn === si && !g.roundOver ? ' dm-active' : ''));
      sc.appendChild(el('span','dm-ava', ['','1','2','3','4','5'][si]));
      sc.appendChild(el('span','dm-sixname', 'خصم ' + ['','1','2','3','4','5'][si]));
      var nums = el('span','dm-sixnums');
      nums.appendChild(el('b','dm-sixcount', String(g.hands[si].length)));
      nums.appendChild(el('span','dm-sixpts', ' · ' + g.scores[si]));
      sc.appendChild(nums);
      strip.appendChild(sc);
    }
    return;
  }
  if (S.els.sixStrip) S.els.sixStrip.style.display = 'none';
  S.els.seatTop.style.display = '';
  if (g.mode === 'duo' || g.official){
    seatFill(S.els.seatTop, 1, 'الخصم', 'top');
    S.els.seatLeft.style.display = 'none';
    S.els.seatRight.style.display = 'none';
  } else if (g.mode === 'trio' || g.mode === 'four'){
    S.els.seatLeft.style.display = '';
    seatFill(S.els.seatLeft, 1, 'خصم 1', 'side');
    seatFill(S.els.seatTop, 2, 'خصم 2', 'top');
    if (g.mode === 'four'){
      S.els.seatRight.style.display = '';
      seatFill(S.els.seatRight, 3, 'خصم 3', 'side');
    } else {
      S.els.seatRight.style.display = 'none';
    }
  } else {
    S.els.seatLeft.style.display = '';
    S.els.seatRight.style.display = '';
    seatFill(S.els.seatTop, 2, 'شريكك', 'top');
    seatFill(S.els.seatLeft, 1, 'خصم 1', 'side');
    seatFill(S.els.seatRight, 3, 'خصم 2', 'side');
  }
}

/* a light knock on the table when something heavy lands */
function knock(){
  var r = S.root || document.querySelector('.dm-game');
  if (!r) return;
  r.classList.remove('dm-shake');
  void r.offsetWidth;
  r.classList.add('dm-shake');
  setTimeout(function(){ r.classList.remove('dm-shake'); }, 360);
}

function boardTileSize(){
  var w = window.innerWidth || 390, h = window.innerHeight || 780;
  /* a short but wide screen has the room: the played tiles were 48px on a 1230px-wide
     table and read as specks. scale with the height, and never shrink below 48 */
  if (h < 640) return Math.round(Math.min(72, Math.max(48, h * 0.115)));
  if (w >= 520) return 66;
  return 60;
}

function renderBoard(){
  if (S.els.chain) S.els.chain.classList.toggle('dm-picking', S.sel !== null);
  var g = S.g, chain = S.els.chain, i, it, t, isDouble;
  var old = S.els.board.querySelectorAll('.dm-endbtn');
  for (i=0;i<old.length;i++) old[i].parentNode.removeChild(old[i]);
  chain.innerHTML = '';
  if (S.els.spot) S.els.spot.style.display = g.chain.length ? 'none' : '';
  if (!g.chain.length){
    var hint = g.forcedOpen ? 'الدور يفتح بالحجر المطلوب' : 'نزّل أول حجر';
    chain.appendChild(el('div','dm-empty', hint));
  } else {
    for (i=0;i<g.chain.length;i++){
      it = g.chain[i];
      isDouble = it.tile.a === it.tile.b;
      t = makeTile(it.l, it.r, isDouble ? 'v' : 'h', 'b');
      var bs = boardTileSize();
      t.style.width = (isDouble ? bs / 2 : bs) + 'px';
      t.style.height = (isDouble ? bs : bs / 2) + 'px';
      if (S.lastPlayId && it.tile.id === S.lastPlayId) t.classList.add('dm-new');
      chain.appendChild(t);
    }
    S.lastPlayId = null;
  }
  if (S.sel !== null && g.turn === 0 && !S.busy && !g.roundOver){
    var ends = g.endsFor(0, S.sel);
    if (ends.length === 2){
      var bl = el('button','dm-endbtn dm-left', '◀ ' + g.left);
      var br = el('button','dm-endbtn dm-right', g.right + ' ▶');
      bl.addEventListener('click', function(){ humanPlay(S.sel, 'l'); });
      br.addEventListener('click', function(){ humanPlay(S.sel, 'r'); });
      S.els.board.appendChild(bl);
      S.els.board.appendChild(br);
    }
  }
}

function renderHand(){
  var g = S.g, hand = S.els.hand, i, tile, t, ends;
  hand.innerHTML = '';
  var count = g.hands[0].length;
  var avail = hand.clientWidth || S.root.clientWidth || 340;
  var w = Math.floor((avail - 4 - (count-1)*4) / count);
  w = Math.max(24, Math.min(52, w));
  var myTurn = g.turn === 0 && !S.busy && !g.roundOver;
  var deal = !!S.dealAnim;
  hand.style.overflowX = count > 7 ? 'auto' : 'hidden';
  for (i=0;i<count;i++){
    tile = g.hands[0][i];
    t = makeTile(tile.a, tile.b, 'v', 'hand');
    t.style.width = w + 'px';
    t.style.height = Math.round(w*2) + 'px';
    t.setAttribute('data-id', tile.id);
    ends = g.endsFor(0, tile.id);
    if (myTurn && ends.length) t.classList.add('dm-playable');
    if (!ends.length) t.classList.add('dm-dead');
    if (S.sel === tile.id) t.classList.add('dm-sel');
    if (deal){ t.classList.add('dm-deal'); t.style.animationDelay = (i * 42) + 'ms'; }
    t.addEventListener('click', (function(id){ return function(){ onHandTile(id); }; })(tile.id));
    hand.appendChild(t);
  }
  S.dealAnim = false;
}

function renderStatus(){
  var g = S.g, txt = '', warn = false, moves;
  if (!g) return;
  if (g.roundOver) txt = 'الجولة خلصت';
  else if (g.turn === 0){
    moves = g.legalMoves(0);
    if (moves.length) txt = (S.sel !== null) ? 'اختار الطرف اللي هتنزل عليه' : 'دورك - نزّل حجر';
    else if (g.mode !== 'teams' && g.boneyard.length){ txt = 'مفيش حجر ينفع - اسحب من الأرض'; warn = true; }
    else { txt = 'مفيش حجر ينفع - عدّي الدور'; warn = true; }
  } else {
    /* the opponent's turn always reads the same way on every table */
    txt = (g.mode === 'duo') ? 'دور خصمك...' : ('دور ' + pname(g.turn) + '...');
  }
  if (practiceMode() && txt) txt = 'تدريب · ' + txt;
  S.els.status.textContent = txt;
  S.els.status.className = 'dm-status' + (warn ? ' dm-warn' : '');
}

function pinBtn(b, on){
  if (!b) return;
  b.disabled = !on;
  b.className = b.className.replace(/ dm-off/g, '') + (on ? '' : ' dm-off');
}

function renderActions(){
  var g = S.g, myTurn, moves, stuck;
  if (!g) return;
  myTurn = g.turn === 0 && !S.busy && !g.roundOver;
  moves = myTurn ? g.legalMoves(0) : [];
  stuck = myTurn && moves.length === 0;
  pinBtn(S.els.drawBtn, !!(stuck && g.mode !== 'teams' && g.boneyard.length));
  pinBtn(S.els.passBtn, !!(stuck && (g.mode === 'teams' || !g.boneyard.length)));
  S.els.drawBtn.textContent = 'اسحب (' + g.boneyard.length + ')';
  paintTable();
  pinBtn(S.els.sortBtn, !!myTurn);
}

function banner(text){
  var b = S.els.banner;
  if (!b) return;
  b.textContent = text;
  b.classList.remove('dm-show');
  void b.offsetWidth;
  b.classList.add('dm-show');
}

/* ------------------------------------------------------------
   Flow
   ------------------------------------------------------------ */
function closeOverlay(){
  if (S.overlay && S.overlay.parentNode) S.overlay.parentNode.removeChild(S.overlay);
  S.overlay = null;
}
function openOverlay(card){
  closeOverlay();
  var ov = el('div','dm-ov');
  ov.appendChild(card);
  /* the root can be swapped out under us (the game remounts); if it is no longer in
     the document the overlay would be built inside a detached node and never seen */
  var host = (S.root && S.root.isConnected) ? S.root : document.body;
  host.appendChild(ov);
  S.overlay = ov;
  return ov;
}

/* the four rooms: one list, one place to change them */
var ROOM_STAKES = [100, 1000, 10000, 50000];
var PERSON_SVG = '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';

/* how many players are in each room right now: a real count from the server
   (players who opened a domino match at that stake in the last hour) */
function roomCounts(cb){
  var be = window.CafeBackend;
  if (!be || !be.rpc || !be.signedIn || !be.signedIn()){ cb({}); return; }
  be.rpc('room_activity', { p_game: 'domino' }).then(function(rows){
    var m = {};
    (rows || []).forEach(function(r){ m[Number(r.stake)] = Number(r.players) || 0; });
    cb(m);
  }).catch(function(){ cb({}); });
}

function showRooms(mode, done){
  var card = el('div','dm-card dm-rooms');
  card.appendChild(el('h2', null, 'اختار قيمة اللعب المناسبة'));
  card.appendChild(el('div','dm-card-sub','اختار الغرفة عشان تبدأ اللعبة. قيمة اللعب بتتخصم مرة واحدة عند الدخول، والكسبان بياخد قيمة اللعب + مكافأة.'));
  var grid = el('div','dm-rooms-grid');
  card.appendChild(grid);
  var feet = [];
  ROOM_STAKES.forEach(function(st){
    var b = el('button','dm-room');
    var top = el('span','dm-room-top');
    top.innerHTML = '<span>' + window.CafeGames.fmtNum(st) + '</span>' + COIN_SVG;
    b.appendChild(top);
    b.appendChild(el('b','dm-room-num', window.CafeGames.fmtNum(st)));
    var foot = el('span','dm-room-foot');
    foot.innerHTML = '<span>…</span>' + PERSON_SVG;
    b.appendChild(foot);
    feet.push({ st: st, foot: foot });
    b.addEventListener('click', function(){
      closeOverlay();
      var CG = window.CafeGames;
      /* the entry ticket has to be opened on the server before the match starts,
         otherwise the stake is never charged and the win is never paid */
      var open = (CG && CG.openTicket) ? CG.openTicket('domino', S.settings.difficulty, st) : Promise.resolve(true);
      open.then(function(ok){
        if (!ok){ showNoCoins(st); return; }
        done(st);
      });
    });
    grid.appendChild(b);
  });
  var back = el('button','dm-btn dm-ghost','رجوع');
  back.addEventListener('click', closeOverlay);
  var acts = el('div','dm-card-actions');
  acts.appendChild(back);
  card.appendChild(acts);
  openOverlay(card);
  roomCounts(function(m){
    feet.forEach(function(f){
      var n = m[f.st];
      f.foot.firstChild.textContent = (typeof n === 'number' ? window.CafeGames.fmtNum(n) : '0');
    });
  });
}

function startMatch(mode){
  clearTimers();
  closeOverlay();
  var m = mode || S.mode, prac = practiceMode();
  if (!prac && !S.paidIn){
    return showRooms(mode, function(stake){ S.stake = stake; S.paidIn = true; startMatch(mode); });
  }
  var fee = prac ? 0 : (S.stake || 0);
  S.paidIn = false;
  if (fee && !(window.CafeGames && CafeGames.chargeEntry && CafeGames.chargeEntry(fee))){ showNoCoins(fee); return; }
  S.mode = m;
  S.practice = prac;
  S.stake = prac ? 0 : fee;
  S.awarded = false;
  WIN_BONUS = (S.stake && window.CafeGames && CafeGames.stakePayout) ? CafeGames.stakePayout(S.stake) : 0;
  S.g = new Game({mode:S.mode, difficulty:S.settings.difficulty, target: (S.mode === 'teams' ? S.target + 50 : S.target)});
  S.sel = null; S.lastPlayId = null; S.busy = false;
  try { if (window.CafeAudio && CafeAudio.stopTrack) CafeAudio.stopTrack(); } catch(e){}
  S.homeEl.style.display = 'none';
  S.gameEl.style.display = '';
  Sound.unlock();
  mountOpponent();
  S.g.startRound();
  S.dealAnim = true;
  renderGame();
  banner('جولة ' + S.g.roundNo);
  nextTurn();
}

function showNoCoins(fee){
  var card = el('div','dm-card'), acts;
  card.appendChild(el('h2', null, 'الكوينز خلصت'));
  card.appendChild(el('div','dm-card-sub','محتاج ' + fee + ' كوينز تدخل بيها الماتش، ومعاك ' + coins().balance() + '.'));
  card.appendChild(el('div','dm-card-sub','الكوينز مجانية: مفيش شراء ولا فلوس حقيقية جوه التطبيق. اطلب شحن من محمد على واتساب.'));
  acts = el('div','dm-card-actions');
  var a = el('a','dm-btn','اطلب شحن كوينز');
  a.setAttribute('href', coins().topupUrl());
  a.setAttribute('target','_blank');
  a.setAttribute('rel','noopener noreferrer');
  a.style.textAlign = 'center';
  var b = el('button','dm-btn dm-ghost','رجوع');
  b.addEventListener('click', closeOverlay);
  acts.appendChild(a); acts.appendChild(b);
  card.appendChild(acts);
  openOverlay(card);
}

function turnClock(){
  if (!S.els.timer) return;
  if (S.clockTimer) clearInterval(S.clockTimer);
  var left = 20;
  S.els.timer.textContent = left;
  S.els.timer.classList.remove('dm-low');
  S.clockTimer = setInterval(function(){
    left--;
    if (!S.els.timer) return;
    S.els.timer.textContent = left > 0 ? left : 0;
    S.els.timer.classList.toggle('dm-low', left <= 5);
    try{ document.documentElement.style.setProperty('--turn', Math.max(0, Math.round(left/20*100)) + '%'); }catch(e){}
    if (left <= 0){
      clearInterval(S.clockTimer);
      /* the clock running out costs the turn and nothing else: no coins, no penalty */
      try{
        if (S.g && !S.g.matchOver && S.g.turn === 0 && S.els.passBtn && !S.els.passBtn.disabled){
          humanPass();
          if (S.els.status) S.els.status.textContent = 'الوقت خلص — الدور عدّى';
        }
      }catch(e){}
    }
  }, 1000);
}

function nextTurn(){
  var g = S.g;
  if (!g) return;
  turnClock();
  S.sel = null;
  if (g.roundOver){ renderGame(); showRoundOverlay(); return; }
  if (g.turn === 0){
    S.busy = false;
    renderGame();
    /* the bubble belongs to the opponent; the status line already says it is your turn */
    return;
  }
  S.busy = true;
  renderGame();
  schedule(aiTurn, 760);
}

function aiTurn(){
  var g = S.g, i, moves, mv, blocked;
  if (!g || g.roundOver || g.turn === 0) return;
  i = g.turn;
  moves = g.legalMoves(i);
  if (!moves.length){
    /* the café rule for every way to play: can't play, draw; still can't, pass */
    if ((g.mode === 'duo' || g.official) && g.boneyard.length){
      g.draw(i);
      Sound.draw();
      renderGame();
      schedule(aiTurn, 340);
      return;
    }
    blocked = g.pass(i);
    Sound.pass();
    if (blocked){ renderGame(); showRoundOverlay(); return; }
    renderGame();
    schedule(nextTurn, 520);
    return;
  }
  mv = aiChoose(g, i);
  if (!mv){ mv = moves[0]; }
  /* Think time: a forced move comes fast, a real choice takes a beat, and it is
     never the same number twice - a fixed delay is what makes a computer feel
     like a machine. */
  var think = (moves.length === 1 ? 340 : 560 + Math.min(moves.length, 5) * 130) + Math.random() * 240;
  schedule(function(){
    var played = g.play(i, mv.tile.id, mv.end);
    if (played) S.lastPlayId = played.id;
    Sound.place();
    if (played && played.a === played.b) knock();
    aiSay(played, g, moves);
    if (g.roundOver){ renderGame(); showRoundOverlay(); return; }
    renderGame();
    schedule(nextTurn, 620);
  }, think);
}

/* One short line from the opponent, about what just happened. Nothing generic:
   a double, a near-win, a block, a big lead, or a plain tile. */
var OPP_LINES = {
  dbl:    ['دوبل! خد بالك', 'الدوبل ده هيفتح الطاولة', 'حجرين في حجر، شفت؟'],
  close:  ['فاضلي حجر واحد بس', 'قربت أخلص، ركّز', 'أنا على وش خلاص'],
  block:  ['قفلت عليك؟', 'مفيش حجر ينزل من ده', 'الطاولة اتقفلت شكلك'],
  behind: ['لسه بدري', 'أنا وراك، ما تفرحش', 'الجولة لسه طويلة'],
  plain:  ['حجر عادي', 'دورك', 'يلا بينا', 'شوف هتعمل إيه']
};
function aiSay(played, g, moves){
  if (!window.CafeGames || !window.CafeGames.presenter) return;
  if (Math.random() > 0.9) return;
  var pool = OPP_LINES.plain, a = played ? played.a : 0, b = played ? played.b : 0;
  var myLeft = (g.hands && g.hands[g.turn]) ? g.hands[g.turn].length : 99;
  if (a === b) pool = OPP_LINES.dbl;
  else if (myLeft <= 2) pool = OPP_LINES.close;
  else if (moves.length === 1) pool = OPP_LINES.plain;
  else if (myLeft > 5) pool = OPP_LINES.behind;
  window.CafeGames.presenter.say(pool[Math.floor(Math.random() * pool.length)], 'react');
}

/* The opponent's face in the corner of the table. Without this the lines above
   have nowhere to appear, which is why the table felt silent before. */
function mountOpponent(){
  try {
    var P = window.CafeGames && window.CafeGames.presenter;
    if (!P || !P.mount || !S.gameEl) return;
    if (P.el && P.el.parentNode === S.gameEl) return;
    P.mount(S.gameEl, { bottom: 176 });
  } catch(e){}
}

function onHandTile(tileId){
  var g = S.g, ends;
  if (!g || S.busy || g.turn !== 0 || g.roundOver) return;
  ends = g.endsFor(0, tileId);
  if (!ends.length){ Sound.error(); return; }
  if (ends.length === 1){ humanPlay(tileId, ends[0]); return; }
  S.sel = (S.sel === tileId) ? null : tileId;
  renderBoard(); renderHand(); renderStatus();
}

function humanPlay(tileId, end){
  var g = S.g;
  if (!g || S.busy || g.turn !== 0) return;
  S.sel = null;
  var played = g.play(0, tileId, end);
  if (!played){ Sound.error(); renderGame(); return; }
  S.lastPlayId = played.id;
  Sound.place();
  if (played.a === played.b) knock();
  renderGame();
  if (g.roundOver){ showRoundOverlay(); return; }
  nextTurn();
}

function humanDraw(){
  var g = S.g, t;
  if (!g || S.busy || g.turn !== 0 || g.roundOver) return;
  t = g.draw(0);
  if (!t) return;
  Sound.draw();
  renderGame();
}

function humanPass(){
  var g = S.g, blocked;
  if (!g || S.busy || g.turn !== 0 || g.roundOver) return;
  blocked = g.pass(0);
  Sound.pass();
  if (blocked){ renderGame(); showRoundOverlay(); return; }
  nextTurn();
}

function nextRound(){
  var g = S.g;
  closeOverlay();
  if (!g) return;
  if (g.matchOver){ showMatchOverlay(); return; }
  g.startRound();
  S.sel = null; S.lastPlayId = null; S.dealAnim = true;
  renderGame();
  banner('جولة ' + g.roundNo);
  nextTurn();
}

function showRoundOverlay(){
  var g = S.g, r = g && g.roundResult, card, rows, i, line, sub, pts, title, btn;
  if (!r) return;
  if (!r.tie && r.winnerTeam === 0) Sound.win(); else if (!r.tie) Sound.lose();
  if (window.CafeGames && window.CafeGames.presenter){
    if (r.tie) window.CafeGames.presenter.say('اتقفلت! مفيش نقط', 'react');
    else if (r.winnerTeam === 0) window.CafeGames.presenter.say('دومينو! جولة ليك', 'win');
    else window.CafeGames.presenter.say('الجولة دي للخصم', 'lose');
  }
  card = el('div','dm-card');
  title = r.tie ? 'اللعب اتقفل' : (r.kind === 'domino' ? 'دومينو!' : 'اللعب اتقفل');
  card.appendChild(el('h2', null, title));
  if (r.tie) sub = 'مجموع النقط متساوي - مفيش نقط في الجولة';
  else if (r.kind === 'domino') sub = (r.winner === 0) ? 'أنت خلّصت حجارك' : pname(r.winner) + ' خلّص حجاره';
  else sub = (r.winner === 0) ? 'أنت معاك أقل نقط' : pname(r.winner) + ' معاه أقل نقط';
  card.appendChild(el('div','dm-card-sub', sub));

  rows = el('div','dm-rows');
  if (g.mode === 'duo' || g.official){
    for (i=0;i<2;i++){
      line = el('div','dm-rowline' + ((!r.tie && r.winner === i) ? ' dm-win' : ''));
      line.appendChild(el('span', null, pname(i)));
      var rest = el('span','dm-pips', r.rows[i].tiles + ' حجر · ' + r.rows[i].pips + ' نقط');
      line.appendChild(rest);
      rows.appendChild(line);
    }
  } else if (g.mode === 'trio' || g.mode === 'four' || g.mode === 'six'){
    for (i=0;i<g.players;i++){
      line = el('div','dm-rowline' + ((!r.tie && r.winner === i) ? ' dm-win' : ''));
      line.appendChild(el('span', null, pname(i)));
      line.appendChild(el('span','dm-pips', r.rows[i].tiles + ' حجر · ' + r.rows[i].pips + ' نقط'));
      rows.appendChild(line);
    }
  } else {
    var teamRow = function(label, idxs, team){
      var tp = 0, tt = 0, k;
      for (k=0;k<idxs.length;k++){ tp += r.rows[idxs[k]].pips; tt += r.rows[idxs[k]].tiles; }
      var ln = el('div','dm-rowline' + ((!r.tie && r.winnerTeam === team) ? ' dm-win' : ''));
      ln.appendChild(el('span', null, label));
      ln.appendChild(el('span','dm-pips', tt + ' حجر · ' + tp + ' نقط'));
      return ln;
    };
    rows.appendChild(teamRow('إحنا (إنت + شريكك)', [0,2], 0));
    rows.appendChild(teamRow('هم (خصم 1 + خصم 2)', [1,3], 1));
  }
  card.appendChild(rows);

  pts = r.tie ? 'مفيش نقط في الجولة دي' : ('+' + r.points + (r.winnerTeam === 0 ? (g.mode === 'teams' ? ' لفريقك' : ' نقطة ليك') : (g.mode === 'teams' ? ' للفريق التاني' : (' لـ' + pname(r.winnerTeam)))));
  card.appendChild(el('div','dm-pts', pts));
  card.appendChild(el('div','dm-card-sub', scoreLine(g, r.scores) + ' · لحد ' + r.target));

  var acts = el('div','dm-card-actions');
  btn = el('button','dm-btn', g.matchOver ? 'شوف النتيجة' : 'الجولة الجاية');
  btn.addEventListener('click', function(){
    if (g.matchOver) showMatchOverlay(); else nextRound();
  });
  acts.appendChild(btn);
  card.appendChild(acts);
  openOverlay(card);
}

function showMatchOverlay(){
  var g = S.g, won = g.scores[0] >= g.target, card, acts, stake = S.stake || 0, settleP = null;
  closeOverlay();
  clearSaved();
  if (!S.awarded){
    S.awarded = true;
    if (practiceMode()) { /* training: nothing charged, nothing paid */ }
    else if (window.CafeGames && window.CafeGames.settleGame) { if (window.CafeGames.recordResult) window.CafeGames.recordResult('domino', won ? 'win' : 'loss');
      settleP = window.CafeGames.settleGame('domino', S.settings.difficulty, won ? 'win' : 'loss', S.stake); }
    else if (won) coins().add(WIN_BONUS);
  }
  card = el('div','dm-card');
  var art = el('div');
  art.innerHTML = won
    ? '<svg class="dm-winart" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="33" fill="rgba(243,197,106,.14)" stroke="rgba(243,197,106,.5)" stroke-width="2"/><path d="M24 18h24v10a12 12 0 0 1-24 0z" fill="#F3C56A"/><path d="M24 21h-5a6 6 0 0 0 6 6M48 21h5a6 6 0 0 1-6 6" stroke="#F3C56A" stroke-width="2.4" fill="none"/><rect x="33" y="40" width="6" height="9" rx="2" fill="#F3C56A"/><rect x="26" y="49" width="20" height="5" rx="2.5" fill="#F3C56A"/></svg>'
    : '<svg class="dm-winart" width="72" height="72" viewBox="0 0 72 72"><circle cx="36" cy="36" r="33" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.18)" stroke-width="2"/><path d="M27 27l18 18M45 27L27 45" stroke="#8FA0AE" stroke-width="4" stroke-linecap="round"/></svg>';
  card.appendChild(art);
  card.appendChild(el('h2', null, won ? 'انتصار' : 'خسرت الماتش'));
  /* the café table stamps the winner with a badge under the title */
  if (won) card.appendChild(el('div','dm-winner-badge','WINNER'));
  if (won){
    var cf = el('div','dm-confetti'), ci, cols = ['#FFD97A','#F3C56A','#7FE3B4','#FF9F6B','#FFFFFF'];
    for (ci=0; ci<18; ci++){
      var bit = document.createElement('i');
      bit.style.left = (Math.random()*100).toFixed(1) + '%';
      bit.style.background = cols[ci % cols.length];
      bit.style.animationDelay = (Math.random()*1.6).toFixed(2) + 's';
      bit.style.animationDuration = (1.5 + Math.random()*1.1).toFixed(2) + 's';
      cf.appendChild(bit);
    }
    card.appendChild(cf);
  }
  card.appendChild(el('div','dm-card-sub', scoreLine(g, g.scores)));
  /* the money line only speaks once the settle says money really moved */
  var ptsEl = el('div','dm-pts','جاري حساب النتيجة…');
  card.appendChild(ptsEl);
  var sayPaid = function(){
    ptsEl.textContent = (won ? 'كسبت ' + WIN_BONUS + ' كوينز (الدخول رجع + المكافأة)' : 'خسرت كوينز الدخول ' + (S.stake || 0)) + ' · رصيدك ' + coins().balance();
  };
  var sayPractice = function(){
    ptsEl.textContent = 'ماتش تجريبي · مفيش كوينز اتحركت · رصيدك ' + coins().balance();
  };
  if (practiceMode()) sayPractice();
  else if (!settleP) sayPractice();
  else settleP.then(function(r){ if (r && r.ok) sayPaid(); else sayPractice(); })
              .catch(function(){ sayPractice(); });
  acts = el('div','dm-card-actions');
  var again = el('button','dm-btn','لعبة جديدة');
  again.addEventListener('click', function(){ startMatch(S.mode); });
  var home = el('button','dm-btn dm-ghost','الألعاب');
  home.addEventListener('click', function(){ if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  acts.appendChild(again); acts.appendChild(home);
  card.appendChild(acts);
  openOverlay(card);
  if (won) Sound.win(); else Sound.lose();
  if (window.CafeGames && window.CafeGames.presenter)
    window.CafeGames.presenter.say(won ? 'مبروك الماتش!' : 'متزعلش، جرب تاني', won ? 'win' : 'lose');
}

function showMenu(){
  var card = el('div','dm-card'), acts;
  card.appendChild(el('h2', null, 'الإعدادات'));

  var dRow = el('div','dm-toggle');
  dRow.appendChild(el('span', null, 'مستوى الكمبيوتر'));
  var seg = el('div','dm-seg');
  [['medium','متوسط'],['hard','صعب']].forEach(function(pair){
    var b = el('button', S.settings.difficulty === pair[0] ? 'dm-on' : '', pair[1]);
    b.addEventListener('click', function(){
      S.settings.difficulty = pair[0];
      if (S.g) S.g.difficulty = pair[0];
      store('dm-settings', S.settings);
      showMenu();
    });
    seg.appendChild(b);
  });
  dRow.appendChild(seg);
  card.appendChild(dRow);

  var sRow = el('div','dm-toggle');
  sRow.appendChild(el('span', null, 'الصوت'));
  var sw = el('button','dm-switch' + (S.settings.sound ? ' dm-on' : ''));
  sw.addEventListener('click', function(){
    S.settings.sound = !S.settings.sound;
    Sound.setOn(S.settings.sound);
    store('dm-settings', S.settings);
    showMenu();
  });
  sRow.appendChild(sw);
  card.appendChild(sRow);

  var tRow = el('div','dm-toggle');
  tRow.appendChild(el('span', null, 'لون الترابيزة'));
  var tseg = el('div','dm-seg');
  [['green','أخضر'],['wood','خشب'],['night','ليلي']].forEach(function(pair){
    var b = el('button', S.settings.theme === pair[0] ? 'dm-on' : '', pair[1]);
    b.addEventListener('click', function(){
      S.settings.theme = pair[0];
      applyTheme();
      store('dm-settings', S.settings);
      showMenu();
    });
    tseg.appendChild(b);
  });
  tRow.appendChild(tseg);
  card.appendChild(tRow);

  [['music','موسيقى'],['sfx','مؤثرات']].forEach(function(pair){
    var r = el('div','dm-toggle');
    r.appendChild(el('span', null, pair[1]));
    var inp = document.createElement('input');
    inp.type = 'range'; inp.min = '0'; inp.max = '100'; inp.step = '5';
    var cur = (window.CafeAudio ? window.CafeAudio.state()[pair[0]] : 0.5) * 100;
    inp.value = String(Math.round(cur));
    inp.style.cssText = 'width:110px;accent-color:#E3AE44;';
    inp.addEventListener('input', function(){
      var v = Number(inp.value) / 100;
      if (!window.CafeAudio) return;
      if (pair[0] === 'music') window.CafeAudio.setMusic(v); else window.CafeAudio.setSfx(v);
    });
    inp.addEventListener('change', function(){ if (window.CafeAudio) window.CafeAudio.sfx('tap'); });
    r.appendChild(inp);
    card.appendChild(r);
  });

  acts = el('div','dm-card-actions');
  var rules = el('button','dm-btn dm-ghost','القواعد');
  rules.addEventListener('click', showRules);
  var home = el('button','dm-btn dm-ghost','الألعاب');
  home.addEventListener('click', function(){ if (S.ctx && S.ctx.onExit) S.ctx.onExit(); });
  var resume = el('button','dm-btn','كمّل');
  resume.addEventListener('click', closeOverlay);
  acts.appendChild(rules); acts.appendChild(home); acts.appendChild(resume);
  card.appendChild(acts);
  openOverlay(card);
}

function showRules(){
  var card = el('div','dm-card'), ul = el('ul','dm-list'), acts;
  card.appendChild(el('h2', null, 'قواعد الدومينو المصري'));
  card.appendChild(el('div','dm-card-sub','نفس طاولة القهوة - دبل ستة'));
  [
    '28 حجر من 0|0 لحد 6|6، و7 حجار لكل لاعب.',
    'اتنين: 14 حجر في الأرض. أربعة (فرق): كل الحجارة بتتوزع ومفيش أرض.',
    'أول جولة: اللي معاه 6|6 يفتح بيه. من الجولة التانية: اللي كسب اللي فات يفتح بأي حجر.',
    'بتنزل حجر يطابق رقم واحد من طرفي الشكل.',
    'مالكش حجر؟ في الاتنين اسحب من الأرض لحد ما تلاقي. في الأربعة عدّي دورك.',
    'الجولة تخلص لما حد يخلّص حجارته، أو لما اللعب يتقفل ومحدش يقدر ينزل.',
    'الكسبان ياخد مجموع نقط إيد الخصوم. القفلة: صاحب أقل نقط يكسب وياخد إيد الكل، ولو اتعادلوا مفيش نقط.',
    'الماتش لـ 101 في الاتنين، و151 في الفرق.'
  ].forEach(function(txt){ ul.appendChild(el('li', null, txt)); });
  card.appendChild(ul);
  acts = el('div','dm-card-actions');
  var ok = el('button','dm-btn','تمام');
  ok.addEventListener('click', closeOverlay);
  acts.appendChild(ok);
  card.appendChild(acts);
  openOverlay(card);
}

function goLobby(){
  try { if (window.CafeAudio && CafeAudio.playTrack) CafeAudio.playTrack('table'); } catch(e){}
  clearTimers();
  closeOverlay();
  S.g = null; S.busy = false; S.sel = null;
  S.gameEl.style.display = 'none';
  S.homeEl.style.display = 'flex';
  renderLobby();
}

/* ------------------------------------------------------------
   Boot
   ------------------------------------------------------------ */
var api = {
  __qaResult: function(){ try{ showMatchOverlay(); }catch(e){ return String(e); } },
  mount: mountModule,
  setSound: function(v){ S.settings.sound = v; Sound.setOn(v); },
  start: startMatch,
  state: S,
  Game: Game,
  aiChoose: aiChoose
};

if (typeof window !== 'undefined'){
  window.DominoGame = api;
  /* the gold ring is a circle, so it cannot be sized from two percentages of a
     landscape box; measure the felt and hand the size to the CSS */
  function sizeRing(){
    var b = document.querySelector('.dm-game .dm-board');
    if (!b) return;
    var w = b.clientWidth || window.innerWidth;
    var h = b.clientHeight || window.innerHeight;
    var d = Math.max(180, Math.round(Math.min(h * 0.84, w * 0.62)));
    b.style.setProperty('--dm-ring', d + 'px');
  }
  window.dmSizeRing = sizeRing;
  window.addEventListener('resize', function(){
    sizeRing();
    if (S.g && S.gameEl && S.gameEl.style.display !== 'none') renderHand();
  });
  window.addEventListener('orientationchange', function(){ setTimeout(sizeRing, 120); });
  if (window.CafeGames && window.CafeGames.register){
    window.CafeGames.register({
      id: 'domino',
      name: 'دومينو',
      art: '<svg width="52" height="66" viewBox="0 0 54 68"><rect x="1.5" y="1.5" width="51" height="65" rx="11" fill="#FCFBF6" stroke="#E3DCC9" stroke-width="2"/><line x1="8" y1="34" x2="46" y2="34" stroke="#DED6C1" stroke-width="2"/><g fill="#1B2230"><circle cx="17" cy="13" r="4"/><circle cx="27" cy="13" r="4"/><circle cx="37" cy="13" r="4"/><circle cx="17" cy="23" r="4"/><circle cx="27" cy="23" r="4"/><circle cx="37" cy="23" r="4"/><circle cx="17" cy="45" r="4"/><circle cx="37" cy="45" r="4"/><circle cx="17" cy="55" r="4"/><circle cx="37" cy="55" r="4"/></g></svg>',
      icon: '<svg width="26" height="34" viewBox="0 0 26 34" aria-hidden="true"><rect x="1" y="1" width="24" height="32" rx="5" fill="#fbf8ef" stroke="#e8b95c" stroke-width="2"/><line x1="4" y1="17" x2="22" y2="17" stroke="#c7bda3" stroke-width="1.5"/><circle cx="8" cy="8" r="2.3" fill="#1b2230"/><circle cx="13" cy="8" r="2.3" fill="#1b2230"/><circle cx="18" cy="8" r="2.3" fill="#1b2230"/><circle cx="8" cy="26" r="2.3" fill="#1b2230"/><circle cx="18" cy="26" r="2.3" fill="#1b2230"/></svg>',
      tagline: 'دبل ستة - اتنين، تلاتة، أو أربعة',
      mount: mountModule
    });
  }
}
})(typeof window !== 'undefined' ? window : this);
