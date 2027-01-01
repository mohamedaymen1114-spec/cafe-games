/* ============================================================
   ألعاب القهوة — app shell
   Registry for games, coin wallet, settings, home screen.
   Each game lives in games/<id>.js and registers itself:
       CafeGames.register({ id, name, icon, tagline, mount(host, ctx) })
   ============================================================ */
(function (global) {
'use strict';

var FONT_CSS = `/* Cairo variable (weights 400-800) shipped locally under the family name the whole app
   already asks for. The old Tajawal files were 9 KB subsets with missing Arabic letters
   (س ص و vanished), so the header text rendered as broken words. */
@font-face{font-family:'Tajawal';font-style:normal;font-weight:400 800;font-display:swap;src:url("fonts/cairo-arabic.woff2") format('woff2');unicode-range:U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC, U+102E0-102FB, U+10E60-10E7E, U+10EC2-10EC7, U+10EC9-10EEE, U+10EF0-10EFF, U+1EE00-1EE03, U+1EE05-1EE1F, U+1EE21-1EE22, U+1EE24, U+1EE27, U+1EE29-1EE32, U+1EE34-1EE37, U+1EE39, U+1EE3B, U+1EE42, U+1EE47, U+1EE49, U+1EE4B, U+1EE4D-1EE4F, U+1EE51-1EE52, U+1EE54, U+1EE57, U+1EE59, U+1EE5B, U+1EE5D, U+1EE5F, U+1EE61-1EE62, U+1EE64, U+1EE67-1EE6A, U+1EE6C-1EE72, U+1EE74-1EE77, U+1EE79-1EE7C, U+1EE7E, U+1EE80-1EE89, U+1EE8B-1EE9B, U+1EEA1-1EEA3, U+1EEA5-1EEA9, U+1EEAB-1EEBB, U+1EEF0-1EEF1}
@font-face{font-family:'Tajawal';font-style:normal;font-weight:400 800;font-display:swap;src:url("fonts/cairo-latin.woff2") format('woff2');unicode-range:U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD}
@font-face{font-family:'IBM Plex Sans Arabic';font-style:normal;font-weight:400;font-display:swap;src:url("fonts/plex-400.woff2") format('woff2')}
@font-face{font-family:'IBM Plex Sans Arabic';font-style:normal;font-weight:600;font-display:swap;src:url("fonts/plex-600.woff2") format('woff2')}
@font-face{font-family:'IBM Plex Sans Arabic';font-style:normal;font-weight:700;font-display:swap;src:url("fonts/plex-700.woff2") format('woff2')}`;

var CSS = `
:root{--bg1:#191108;--bg2:#2A1C10;--card:#33241A;--card2:#412F21;--line:rgba(255,226,186,.16);
  --ink:#EEF3F7;--muted:#8FA0AE;--gold:#F3C56A;--gold2:#D8A43A;--mint:#6FE3B4;--danger:#E2685C;
  --r-lg:24px;--r-md:16px;--r-sm:12px;}
.cafe-root{position:relative;box-sizing:border-box;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;
  font-family:'IBM Plex Sans Arabic',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;color:var(--ink);
  background:radial-gradient(120% 80% at 50% -10%,#6B4726 0%,#402A18 38%,var(--bg1) 100%);
  -webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none;touch-action:manipulation;direction:rtl;
  font-size:15px;line-height:1.5;}
.cafe-root *{box-sizing:border-box;}
.cafe-root.cafe-bg{background-size:cover,cover;background-position:center top,center top;background-repeat:no-repeat,no-repeat;}
.cafe-home{flex:1;display:flex;flex-direction:column;gap:14px;padding:16px 16px 24px;overflow-y:auto;
  animation:cafe-in .32s cubic-bezier(.22,1,.36,1);}
@keyframes cafe-in{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:none;}}
.cafe-screen-in{animation:cafe-in .26s cubic-bezier(.22,1,.36,1);}
.cafe-emo{position:relative;display:inline-flex;flex:0 0 auto;align-self:center;}
.cafe-emo-btn{width:34px;height:34px;border-radius:11px;border:1px solid rgba(255,255,255,.14);background:rgba(18,25,34,.72);
  font-size:17px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0;color:#EEF3F7;}
.cafe-emo-btn:active{transform:scale(.93);}
.cafe-emo-pop{position:absolute;top:calc(100% + 6px);inset-inline-start:0;display:none;gap:4px;padding:6px;border-radius:14px;
  background:rgba(14,20,28,.96);border:1px solid rgba(255,255,255,.14);box-shadow:0 14px 30px rgba(0,0,0,.55);z-index:30;}
.cafe-emo-pop.on{display:flex;}
.cafe-emo-e{width:30px;height:30px;border-radius:9px;border:0;background:rgba(255,255,255,.07);font-size:17px;line-height:1;cursor:pointer;padding:0;}
.cafe-emo-e:active{transform:scale(.9);}
.cafe-emo-bub{position:absolute;top:10px;left:50%;transform:translateX(-50%) scale(.86);opacity:0;pointer-events:none;z-index:8;
  min-width:48px;padding:5px 11px;border-radius:16px;background:rgba(16,22,30,.94);color:#F5F9FC;
  border:1px solid rgba(255,255,255,.18);font-size:22px;line-height:1.2;text-align:center;
  box-shadow:0 10px 22px rgba(0,0,0,.5);transition:opacity .16s ease,transform .22s cubic-bezier(.2,1.4,.4,1);}
.cafe-emo-bub.on{opacity:1;transform:translateX(-50%) scale(1);}
.cafe-plate{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center;z-index:0;pointer-events:none;
  filter:brightness(.96);}
.cafe-plate::after{content:"";}
.cafe-home,.cafe-host{position:relative;z-index:1;}
.cafe-root.cafe-bg .cafe-home:not(.cafe-lobby){background:transparent !important;}
.lb-coin{width:18px;height:18px;object-fit:contain;flex:0 0 auto;display:block;}
.lb-fbtn{display:flex;align-items:center;justify-content:center;gap:8px;}
.lb-fico{width:20px;height:20px;object-fit:contain;flex:0 0 auto;display:block;}
.cafe-root.cafe-bg .cafe-home::before{content:none !important;}
.cafe-emo-bub.me{background:rgba(24,34,46,.95);border-color:color-mix(in srgb,var(--acc,#F3C56A) 46%,transparent);}

.cafe-head{display:flex;align-items:center;justify-content:space-between;gap:12px;}
.cafe-user{display:flex;align-items:center;gap:11px;}
.cafe-ava{width:44px;height:44px;border-radius:15px;display:grid;place-items:center;font-weight:800;font-size:18px;color:#2A1B04;
  background:linear-gradient(150deg,#FFE1A3,#E8B45B);box-shadow:0 6px 18px rgba(232,180,91,.28);}
.cafe-user b{display:block;font-size:15px;font-weight:800;letter-spacing:.1px;}
.cafe-user span{display:block;font-size:11.5px;color:var(--muted);}
.cafe-icon{width:42px;height:42px;border-radius:14px;border:1px solid var(--line);background:var(--card);color:var(--ink);
  display:grid;place-items:center;cursor:pointer;transition:transform .12s ease,background .18s ease;}
.cafe-icon:active{transform:scale(.94);background:var(--card2);}

.cafe-practice-toggle{width:100%;margin-top:8px;border-radius:14px;padding:11px 14px;font-family:'Tajawal','Cairo',sans-serif;
  font-size:13.5px;font-weight:800;cursor:pointer;border:1px dashed rgba(255,255,255,.22);background:rgba(255,255,255,.05);color:#D7E2EC;}
.cafe-practice-toggle.on{border-style:solid;border-color:rgba(143,231,176,.7);background:linear-gradient(180deg,rgba(143,231,176,.18),rgba(143,231,176,.06));color:#DFF7E7;}
.cafe-gear-dot{position:absolute;top:6px;inset-inline-end:6px;width:8px;height:8px;border-radius:50%;background:#F3C56A;box-shadow:0 0 0 2px #151D27;}
.cafe-icon{position:relative;}
.cl-row{padding:10px 0 4px;border-bottom:1px solid rgba(255,255,255,.07);}
.cl-head{display:flex;align-items:center;gap:8px;margin-bottom:4px;}
.cl-v{font-family:'Tajawal','Cairo',sans-serif;font-size:12px;font-weight:800;color:#0E2418;background:#F3C56A;border-radius:99px;padding:2px 8px;}
.cl-date{font-size:11.5px;color:#9FB0BE;font-weight:700;}
.cl-list{margin:2px 0 8px;padding-inline-start:18px;}
.cl-list li{font-size:13px;line-height:1.7;color:#DCE6EE;font-weight:600;}
.pf-h3{font-family:'Tajawal','Cairo',sans-serif;font-size:15px;margin:14px 0 6px;color:#FFE2A8;}
.pf-stat{padding:9px 0 11px;border-bottom:1px solid rgba(255,255,255,.07);}
.pf-stat-top{display:flex;align-items:baseline;justify-content:space-between;gap:10px;}
.pf-stat-name{font-weight:800;font-size:14px;}
.pf-stat-pct{font-family:'Tajawal','Cairo',sans-serif;font-size:16px;color:#F3C56A;}
.pf-bar{height:7px;border-radius:99px;background:rgba(255,255,255,.09);margin:7px 0 5px;overflow:hidden;}
.pf-bar-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,#5FCE93,#9BEFC0);}
.pf-stat-sub{font-size:12px;color:#9FB0BE;font-weight:700;}
.cafe-practice-badge{position:fixed;left:50%;bottom:66px;transform:translateX(-50%);z-index:950;display:none;
  padding:5px 12px;border-radius:999px;font-family:'Tajawal','Cairo',sans-serif;font-size:11.5px;font-weight:800;
  color:#0E2418;background:linear-gradient(180deg,#9BEFC0,#5FCE93);box-shadow:0 8px 20px rgba(0,0,0,.45);pointer-events:none;}
@media (orientation:landscape) and (max-height:560px){ .cafe-practice-badge{bottom:6px;font-size:11px;padding:4px 10px;} }
.cafe-wallet{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;border-radius:var(--r-md);
  border:1px solid rgba(243,197,106,.28);background:linear-gradient(120deg,rgba(243,197,106,.16),rgba(243,197,106,.04));
  color:var(--ink);font:inherit;cursor:pointer;transition:transform .12s ease;}
.cafe-wallet:active{transform:scale(.985);}
.cafe-wallet-left{display:flex;align-items:center;gap:9px;flex:0 0 auto;min-width:0;}
.cafe-wallet-num{font-size:19px;font-weight:800;color:#FFE2A8;letter-spacing:.3px;white-space:nowrap;flex:0 0 auto;}
.cafe-wallet-cta{font-size:12px;font-weight:700;color:var(--gold);}

.cafe-label{font-size:12px;font-weight:700;color:var(--muted);letter-spacing:.2px;margin:2px 2px -6px;}

.cafe-hero{position:relative;display:flex;align-items:center;gap:14px;width:100%;padding:16px;border-radius:var(--r-lg);cursor:pointer;
  border:1px solid rgba(243,197,106,.35);text-align:right;font:inherit;color:var(--ink);
  background:linear-gradient(140deg,#233044 0%,#1A2431 55%,#151D27 100%);
  box-shadow:0 18px 40px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.07);
  transition:transform .14s ease,box-shadow .18s ease;}
.cafe-hero:active{transform:scale(.985);}
.cafe-hero::after{content:"";position:absolute;inset:0;border-radius:var(--r-lg);pointer-events:none;
  background:radial-gradient(80% 60% at 85% 10%,rgba(243,197,106,.18),transparent 60%);}
.cafe-hero-art{width:88px;height:88px;flex:0 0 auto;display:grid;place-items:center;border-radius:22px;
  background:linear-gradient(160deg,#1D2735,#121A24);border:1px solid rgba(243,197,106,.35);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 10px 24px rgba(0,0,0,.45);}
.cafe-hero-body{flex:1;min-width:0;}
.cafe-hero-body h2{margin:0 0 2px;font-size:22px;font-weight:800;letter-spacing:.2px;}
.cafe-hero-body p{margin:0 0 10px;font-size:12.5px;color:#A9B9C6;line-height:1.6;}
.cafe-pill{display:inline-block;padding:7px 16px;border-radius:999px;font-size:13px;font-weight:800;color:#2A1B04;
  background:linear-gradient(180deg,#FFD98A,#E0AC42);box-shadow:0 4px 12px rgba(224,172,66,.35);}

.cafe-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;}
.cafe-grid.cafe-grid-live{grid-template-columns:repeat(3,minmax(0,1fr));}
.cafe-grid.cafe-grid-soon{margin-top:10px;}
.cafe-card{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;
  padding:14px 6px 12px;border-radius:var(--r-md);border:1px solid var(--line);background:linear-gradient(180deg,var(--card2),var(--card));
  color:var(--ink);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;min-height:104px;text-align:center;
  transition:transform .12s ease;}
.cafe-card:active{transform:scale(.96);}
.cafe-ico{display:grid;place-items:center;width:34px;height:34px;color:#9FB3C4;}
.cafe-card.cafe-live{border-color:rgba(243,197,106,.45);background:linear-gradient(180deg,#243040,#1A2330);}
.cafe-card.cafe-live .cafe-ico{color:#F3C56A;}
.cafe-card.cafe-soon{opacity:.62;cursor:default;}
.cafe-card.cafe-soon .cafe-ico{color:#7E93A6;}
.cafe-card.cafe-acc{border-color:color-mix(in srgb,var(--acc) 52%,transparent);}
.cafe-card.cafe-acc.cafe-art{box-shadow:0 10px 26px rgba(0,0,0,.34),inset 0 0 0 1px color-mix(in srgb,var(--acc) 30%,transparent);}
.cafe-card.cafe-acc.cafe-art::after{background:linear-gradient(180deg,rgba(6,9,13,0) 30%,rgba(6,9,13,.55) 62%,rgba(6,9,13,.92) 100%),
  linear-gradient(0deg,color-mix(in srgb,var(--acc) 26%,transparent) 0%,transparent 58%);}
.cafe-card.cafe-acc.cafe-art .cafe-card-name{color:var(--acc);}
.cafe-hero.cafe-acc{border-color:color-mix(in srgb,var(--acc) 55%,transparent);
  box-shadow:0 16px 36px rgba(0,0,0,.42),inset 0 0 0 1px color-mix(in srgb,var(--acc) 22%,transparent);}
/* top-up / memberships */
.tp-step{font-size:12px;font-weight:800;color:var(--gold);margin:14px 0 8px;letter-spacing:.2px;}
.tp-plans{display:flex;flex-direction:column;gap:8px;}
.tp-plan{display:flex;flex-direction:column;gap:3px;width:100%;text-align:right;font:inherit;color:var(--ink);
  padding:12px 14px;border-radius:15px;border:1px solid var(--line);background:rgba(255,255,255,.04);cursor:pointer;}
.tp-plan.tp-on{border-color:rgba(243,197,106,.75);background:linear-gradient(160deg,rgba(243,197,106,.18),rgba(243,197,106,.06));}
.tp-plan-top{display:flex;align-items:baseline;justify-content:space-between;gap:10px;}
.tp-plan-top b{font-size:15px;font-weight:800;}
.tp-plan-price{font-size:13.5px;font-weight:800;color:#FFE2A8;white-space:nowrap;}
.tp-plan-per{font-size:11.5px;color:#93A6B6;font-weight:700;}
.tp-plan-perks{font-size:11.5px;color:#B9C8D4;line-height:1.6;}
.tp-methods{display:flex;flex-direction:column;gap:7px;}
.tp-method{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;text-align:right;font:inherit;
  color:var(--ink);padding:11px 13px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.04);cursor:pointer;}
.tp-method.tp-off{opacity:.55;cursor:default;}
.tp-method.tp-on{border-color:rgba(243,197,106,.75);background:linear-gradient(160deg,rgba(243,197,106,.16),rgba(243,197,106,.05));}
.tp-method.tp-on .tp-method-tag{background:linear-gradient(180deg,#8FE7B0,#4FBF82);color:#0B2A18;}
.tp-method-l{display:flex;flex-direction:column;gap:2px;min-width:0;}
.tp-method-l b{font-size:13.5px;}
.tp-method-num{font-size:14px;font-weight:800;color:#FFE2A8;letter-spacing:.6px;direction:ltr;text-align:right;}
.tp-method.tp-off .tp-method-num{color:#8FA0AE;font-weight:700;letter-spacing:0;direction:rtl;}
.tp-method-tag{font-size:11px;font-weight:800;color:#2A1B04;background:linear-gradient(180deg,#FFD98A,#E0AC42);
  border-radius:999px;padding:4px 10px;flex:0 0 auto;}
.tp-method.tp-off .tp-method-tag{background:rgba(255,255,255,.12);color:#9FB0BE;}
.tp-file{display:flex;flex-direction:column;gap:8px;}
.tp-prev{width:100%;max-height:180px;object-fit:contain;border-radius:14px;border:1px solid var(--line);background:#0B1016;}
.cafe-btn.tp-dis{opacity:.5;}
.tp-tick{width:64px;height:64px;margin:6px auto 10px;border-radius:50%;display:grid;place-items:center;font-size:32px;font-weight:800;
  color:#0B2A18;background:linear-gradient(180deg,#8FE7B0,#4FBF82);box-shadow:0 12px 26px rgba(79,191,130,.35);}
.cafe-badge{position:absolute;top:8px;left:8px;font-size:9.5px;font-weight:800;color:#0B0F14;background:rgba(243,197,106,.85);
  border-radius:999px;padding:2px 7px;}
/* ---------- coin shop ---------- */
.sh-head{display:flex;align-items:center;justify-content:space-between;gap:10px;}
.sh-bal{display:flex;align-items:center;gap:6px;background:rgba(12,9,5,.78);border:1px solid rgba(243,197,106,.45);
  border-radius:999px;padding:6px 12px;flex:0 0 auto;}
.sh-bal-coin{width:16px;height:16px;display:block;}
.sh-bal-dot{width:14px;height:14px;border-radius:50%;background:linear-gradient(180deg,#FFD98A,#E0AC42);
  box-shadow:inset 0 -2px 0 rgba(0,0,0,.2);}
.sh-bal b{font-family:var(--f-d);font-size:15px;color:#FFE2A8;}
.sh-kinds{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 8px;}
.sh-kind{flex:0 0 auto;border:1px solid var(--line);background:rgba(255,255,255,.05);color:#B9C8D4;font-family:inherit;
  font-size:12.5px;font-weight:800;padding:7px 12px;border-radius:999px;cursor:pointer;}
.sh-kind.sh-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;border-color:transparent;}
.sh-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:4px;}
.sh-item{display:flex;flex-direction:column;gap:7px;padding:8px;border-radius:16px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1B2531,#141C26);}
.sh-item.sh-eq{border-color:rgba(143,231,176,.55);}
.sh-thumb{position:relative;width:100%;aspect-ratio:4/3;border-radius:12px;background:#0B1016 center/cover no-repeat;display:grid;place-items:center;
  color:#67808F;overflow:hidden;}
.sh-thumb svg{width:34px;height:34px;}
.sh-img{width:100%;height:100%;object-fit:cover;display:block;}
.sh-name{font-size:12.6px;font-weight:800;line-height:1.5;min-height:38px;}
.sh-kindtag{position:absolute;top:6px;inset-inline-start:6px;background:rgba(8,12,16,.74);color:#C4D3DF;
  font-size:10px;font-weight:800;border-radius:999px;padding:2px 8px;}
.sh-act{width:100%;border:0;border-radius:11px;padding:9px 6px;font-family:var(--f-d);font-size:13px;font-weight:800;cursor:pointer;
  background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.sh-act.sh-own{background:rgba(255,255,255,.1);color:#E6EEF4;border:1px solid rgba(255,255,255,.16);}
.sh-act.sh-eq{background:rgba(143,231,176,.16);color:#8FE7B0;border:1px solid rgba(143,231,176,.4);}
.sh-act:disabled{opacity:.75;cursor:default;}
.sh-confirm{position:sticky;bottom:0;margin-top:12px;padding:12px 14px;border-radius:16px;background:rgba(12,18,24,.97);
  border:1px solid rgba(243,197,106,.5);display:flex;flex-direction:column;gap:9px;}
.sh-confirm p{margin:0;font-size:12.8px;font-weight:800;line-height:1.7;}
.sh-crow{display:flex;gap:8px;}
.sh-crow .cafe-btn{flex:1;margin:0;}
.sh-inv{display:flex;flex-direction:column;}
.sh-eqtag{font-size:11px;font-weight:800;color:#0B2A18;background:linear-gradient(180deg,#8FE7B0,#4FBF82);
  border-radius:999px;padding:3px 9px;flex:0 0 auto;}
.sh-mini{border:1px solid rgba(243,197,106,.55);background:rgba(243,197,106,.14);color:#FFE2A8;font-family:inherit;
  font-size:11.5px;font-weight:800;border-radius:999px;padding:5px 12px;cursor:pointer;flex:0 0 auto;}
.sh-mini:disabled{opacity:.55;cursor:default;}
/* photographic game art: the real table, not symbols */
.cafe-hero.cafe-hero-photo{display:block;padding:0;min-height:172px;overflow:hidden;
  background-size:cover;background-position:center 58%;background-color:#1A2431;border-color:rgba(243,197,106,.42);}
.cafe-hero.cafe-hero-photo::before{content:"";position:absolute;inset:0;
  background:linear-gradient(270deg,rgba(6,9,13,.93) 0%,rgba(6,9,13,.74) 38%,rgba(6,9,13,.12) 72%,rgba(6,9,13,.32) 100%);}
.cafe-hero.cafe-hero-photo::after{content:"";position:absolute;inset:0;border-radius:var(--r-lg);
  background:radial-gradient(70% 70% at 96% 0%,rgba(243,197,106,.20),transparent 62%);}
.cafe-hero-inner{position:relative;z-index:2;display:flex;flex-direction:column;align-items:flex-start;
  justify-content:flex-end;gap:3px;min-height:172px;padding:16px 18px;}
.cafe-hero-inner h2{margin:0;font-size:27px;font-weight:800;letter-spacing:.2px;text-shadow:0 2px 14px rgba(0,0,0,.75);}
.cafe-hero-inner p{margin:0 0 10px;font-size:12.5px;color:#D6E1EA;line-height:1.6;text-shadow:0 1px 10px rgba(0,0,0,.8);}
.cafe-card.cafe-art{min-height:122px;padding:0;justify-content:flex-end;overflow:hidden;
  background-size:cover;background-position:center;}
.cafe-card.cafe-art::after{content:"";position:absolute;inset:0;border-radius:inherit;
  background:linear-gradient(180deg,rgba(6,9,13,0) 30%,rgba(6,9,13,.55) 62%,rgba(6,9,13,.92) 100%);}
.cafe-card.cafe-art .cafe-card-name{position:relative;z-index:2;width:100%;padding:7px 4px 11px;font-size:13px;
  font-weight:800;color:#F4F8FB;text-shadow:0 2px 10px rgba(0,0,0,.9);}
.cafe-card.cafe-soon.cafe-art{opacity:.92;}
.cafe-card.cafe-soon.cafe-art::before{content:"";position:absolute;inset:0;border-radius:inherit;
  background:linear-gradient(180deg,rgba(8,11,16,.30),rgba(8,11,16,.10) 45%,rgba(8,11,16,.30));}


.cafe-foot{font-size:11.5px;color:#728596;text-align:center;line-height:1.8;margin-top:auto;padding-top:10px;}

/* sheets + overlays */
.cafe-lobby-spacer{flex:1;}
.cafe-ov{position:fixed;inset:0;background:rgba(3,6,10,.92);display:flex;align-items:flex-end;
  /* above the section screens (9600) and their intro (9700): a sheet opened from a
     section header used to land behind the section and never show */
  justify-content:center;z-index:2147483400;animation:cafe-fade .2s ease;}
@keyframes cafe-fade{from{opacity:0}to{opacity:1}}
#cafe-net{position:fixed;left:50%;transform:translateX(-50%);z-index:70;pointer-events:none;
  font-size:10.5px;font-weight:800;letter-spacing:.2px;border-radius:999px;
  text-shadow:0 1px 4px rgba(0,0,0,.9);}
#cafe-net.cafe-net-on{top:auto;bottom:6px;width:7px;height:7px;padding:0;border-radius:50%;
  background:rgba(243,197,106,.55);box-shadow:0 0 6px rgba(243,197,106,.35);}
/* the little status dot sat on the bottom edge of every game screen */
body.in-game #cafe-net.cafe-net-on{display:none !important;}
#cafe-net.cafe-net-off{top:auto;bottom:var(--net-bottom, 48px);padding:3px 12px;color:#FFD79A;
  background:rgba(60,26,6,.88);border:1px solid rgba(243,197,106,.45);
  box-shadow:0 6px 18px rgba(0,0,0,.55);}
.cafe-sheet{width:100%;max-width:440px;max-height:92%;overflow-y:auto;border-radius:26px 26px 0 0;padding:10px 18px calc(18px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,rgba(26,15,38,.98),rgba(8,5,14,.99));border:1px solid rgba(243,197,106,.42);border-bottom:0;
  box-shadow:0 -20px 50px rgba(0,0,0,.6);animation:cafe-up .28s cubic-bezier(.22,1,.36,1);}
@keyframes cafe-up{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}
.cafe-grip{width:44px;height:4px;border-radius:999px;background:rgba(255,255,255,.18);margin:4px auto 14px;}
.cafe-full{width:100%;max-width:100%;height:100%;max-height:100%;border-radius:0;border:0;display:flex;flex-direction:column;
  padding:calc(14px + env(safe-area-inset-top)) 14px calc(18px + env(safe-area-inset-bottom));
  background:linear-gradient(180deg,#150d24,#08050f 55%,#05030a);animation:cafe-fade .2s ease-out;}
@keyframes cafe-fade{from{opacity:.45}to{opacity:1}}
.cafe-full .tf-head{display:flex;align-items:center;gap:10px;margin-bottom:12px;}
body.has-notice .cafe-full{padding-top:calc(var(--notice-h,42px) + 10px + env(safe-area-inset-top));}
.cafe-full .tf-head h2{margin:0;font-size:19px;font-weight:900;color:#ffe1a6;text-align:start;}
.cafe-full .tf-x{margin-inline-start:auto;width:40px;height:40px;border-radius:13px;border:1px solid rgba(243,197,106,.42);
  background:rgba(0,0,0,.38);color:#ffe1a6;font-size:17px;font-weight:900;}
.cafe-full .tf-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;}
.cafe-sheet h2{margin:0 0 6px;font-size:20px;font-weight:800;text-align:center;}
.vp-plan-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;margin:2px 0 12px}
.vp-plan-btn{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;border-radius:13px;
  background:rgba(10,7,4,.6);border:1px solid rgba(246,214,138,.3);color:#EADFC6;
  font:800 9.5px 'Tajawal','Cairo',system-ui,sans-serif}
.vp-plan-btn img{width:28px;height:28px;object-fit:contain}
.vp-plan-btn b{font-size:9.5px;color:#FFE9A8}
.cafe-sheet p{margin:0 0 12px;font-size:13px;line-height:1.85;color:#B9C8D4;}
.cafe-big{font-size:40px;font-weight:800;text-align:center;color:#FFE2A8;margin:6px 0 12px;letter-spacing:.5px;}
.cafe-btn{display:block;width:100%;border:0;border-radius:15px;padding:14px 16px;font-family:inherit;font-size:15px;font-weight:800;
  cursor:pointer;color:#2A1B04;
  background:linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 48%),
             linear-gradient(180deg,#FBF085 0%,#E7C04D 54%,#A9761B 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(92,58,10,.55),
             0 8px 18px rgba(224,172,66,.32),0 0 22px rgba(255,196,90,.18);
  margin-top:10px;text-align:center;text-decoration:none;transition:transform .12s ease,box-shadow .18s ease;}
.cafe-btn:active{transform:translateY(1px) scale(.99);box-shadow:none;}
.cafe-btn.cafe-ghost{background:linear-gradient(180deg,rgba(58,30,86,.42),rgba(12,6,20,.62));
  color:#FFE9BE;border:1px solid rgba(243,197,106,.42);box-shadow:inset 0 1px 0 rgba(255,236,180,.26);}
.cafe-toggle{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border-radius:15px;
  background:linear-gradient(180deg,rgba(58,30,86,.42),rgba(12,6,20,.62));
  border:1px solid rgba(243,197,106,.38);font-size:14px;font-weight:700;margin-bottom:10px;color:#FFE9BE;}
.cafe-switch{width:50px;height:29px;border-radius:999px;background:rgba(8,12,9,.85);position:relative;cursor:pointer;flex:0 0 auto;
  border:1px solid rgba(243,197,106,.35);transition:background .2s ease,border-color .2s ease;}
.cafe-switch::after{content:"";position:absolute;top:3px;right:3px;width:23px;height:23px;border-radius:50%;background:#fff;
  transition:right .2s cubic-bezier(.22,1,.36,1);box-shadow:0 2px 6px rgba(0,0,0,.35);}
.cafe-switch.cafe-on{background:linear-gradient(180deg,#F3C56A,#B9832A);border-color:#F3C56A;
  box-shadow:0 0 0 2px rgba(243,197,106,.22),inset 0 1px 2px rgba(255,255,255,.35);}
.cafe-switch.cafe-on::after{right:24px;}
.cafe-field{margin-bottom:10px;}
.cafe-field label{display:block;font-size:12px;font-weight:700;color:var(--muted);margin-bottom:6px;}
.cafe-input{width:100%;border-radius:13px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:var(--ink);
  font-family:inherit;font-size:15px;font-weight:700;padding:13px 14px;outline:none;}
.cafe-input:focus{border-color:rgba(243,197,106,.6);}
.cafe-area{width:100%;min-height:110px;resize:vertical;border-radius:13px;border:1px solid var(--line);background:rgba(0,0,0,.35);color:var(--ink);font-family:inherit;font-size:14px;line-height:1.7;padding:11px 13px;}
.cafe-area:focus{outline:none;border-color:rgba(243,197,106,.6);}
.cafe-mode{display:flex;flex-direction:column;align-items:flex-start;gap:2px;width:100%;text-align:right;
  border:1px solid rgba(243,197,106,.28);border-radius:15px;background:rgba(243,197,106,.07);color:#F6EAD2;
  padding:11px 14px;margin-bottom:8px;font-family:inherit;cursor:pointer}
.cafe-mode b{font:900 14.5px 'Tajawal',sans-serif;color:#FFE9A8}
.cafe-mode span{font:700 11.5px 'Tajawal',sans-serif;color:#A9BAC7}
.cafe-mode-on{border-color:#F3C56A;background:linear-gradient(180deg,rgba(243,197,106,.22),rgba(243,197,106,.08))}
.cafe-empty{border:1px dashed rgba(243,197,106,.35);border-radius:16px;padding:18px 16px;text-align:center;color:#A9BAC7;font-size:13px;line-height:1.9;background:rgba(243,197,106,.05);}

/* ---------- shared game cover ---------- */
.cv-chip{display:flex;align-items:center;gap:7px;padding:10px 15px;min-height:40px;border-radius:999px;cursor:pointer;font-family:inherit;
  border:1px solid rgba(243,197,106,.35);background:rgba(243,197,106,.14);color:#FFE9BE;font-size:12.5px;font-weight:800;}
.cv-chip .cv-chip-v{font-size:14.5px;color:#FFE2A8;}
.cv-cover{flex:1;display:flex;flex-direction:column;gap:10px;padding:14px 16px calc(18px + env(safe-area-inset-bottom));overflow-y:auto;
  animation:cafe-in .32s cubic-bezier(.22,1,.36,1);}
.cv-top{display:flex;align-items:center;gap:10px;}
.cv-art{flex:0 0 auto;display:grid;place-items:center;padding:4px 0 0;filter:drop-shadow(0 20px 34px rgba(0,0,0,.5));}
.cv-title{margin:2px 0 0;font-size:30px;font-weight:800;text-align:center;letter-spacing:.3px;
  background:linear-gradient(180deg,#FFFFFF,color-mix(in srgb,var(--acc,#F3C56A) 86%,#fff) 80%);-webkit-background-clip:text;background-clip:text;color:transparent;}
.cv-tag{margin:0;font-size:13.2px;color:#8FA0AE;text-align:center;font-weight:600;line-height:1.7;}
.cv-cover{position:relative;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;min-height:0;}
.cv-cover::before{content:"";position:absolute;left:0;right:0;top:0;height:42%;pointer-events:none;
  background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 34%,transparent) 0%,color-mix(in srgb,var(--acc,#F3C56A) 8%,transparent) 55%,transparent 100%);}
.cv-cover > *{position:relative;z-index:1;}
.cv-modes{display:flex;flex-direction:column;gap:10px;margin-top:6px;}
.cv-mode{display:flex;align-items:center;gap:13px;padding:15px 16px;border-radius:20px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1C2632,#151D27);color:var(--ink);font-family:inherit;font-size:16.5px;font-weight:800;
  cursor:pointer;text-align:right;box-shadow:0 10px 24px rgba(0,0,0,.32);transition:transform .14s ease;}
.cv-mode:active{transform:scale(.98);}
.cv-mode .cv-mode-ico{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:0 0 auto;
  background:rgba(255,255,255,.07);}
.cv-mode .cv-mode-sub{display:block;font-size:12.6px;font-weight:600;color:#A6B6C4;margin-top:4px;line-height:1.75;letter-spacing:.1px;}
html.cafe-nobuild .ap-ver,html.cafe-nobuild .rl-ver,html.cafe-nobuild .cp-ver,html.cafe-nobuild .cafe-ver{display:none!important;}
/* the version line in the settings screen stays visible: anyone can see which build the app is on */
.cv-mode.cv-primary{border-color:rgba(243,197,106,.5);
  background:linear-gradient(160deg,rgba(243,197,106,.2),rgba(243,197,106,.05) 60%,#151D27);}
.cv-mode.cv-primary .cv-mode-ico{background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.cv-mode.cv-primary .cv-mode-sub{color:#E4D0A8;}
.cv-row{display:flex;align-items:center;justify-content:space-between;gap:10px;}
.cv-label{font-size:12.5px;font-weight:700;color:#8FA0AE;}
.cv-seg{display:flex;gap:4px;background:rgba(0,0,0,.32);padding:4px;border-radius:14px;border:1px solid var(--line);}
.cv-seg button{border:0;background:transparent;color:#8FA0AE;font-family:inherit;font-size:12.5px;font-weight:700;
  padding:10px 14px;border-radius:10px;cursor:pointer;}
.cv-seg button.cv-on{background:linear-gradient(180deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));color:#2A1B04;}
.cv-rowbtn{display:flex;align-items:center;gap:11px;padding:12px 14px;border-radius:16px;border:1px solid var(--line);
  background:linear-gradient(160deg,rgba(28,38,50,.94),rgba(17,25,34,.96));color:var(--ink);font-family:inherit;
  font-size:14px;font-weight:800;cursor:pointer;text-align:right;box-shadow:0 8px 18px rgba(0,0,0,.3);width:100%;}
.cv-rowbtn:active{transform:scale(.99);}
.cv-rowbtn-ico{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex:0 0 auto;
  background:rgba(243,197,106,.14);color:#F3C56A;border:1px solid rgba(243,197,106,.3);}
.cv-rowbtn-ico svg{width:17px;height:17px;}
.cv-rowbtn-body{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0;}
.cv-rowbtn-sub{font-size:12px;font-weight:700;color:#93A6B6;font-family:var(--f-b);}
.cv-rowbtn-arrow{color:#6F8394;font-size:18px;line-height:1;}
.gm-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 2px;border-bottom:1px solid rgba(255,255,255,.06);}
.gm-lbl{font-size:13px;font-weight:800;color:#C6D2DC;}
.gm-seg{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px;min-width:0;background:rgba(0,0,0,.32);padding:5px 7px;border-radius:12px;border:1px solid rgba(255,255,255,.08);}
.gm-seg button{flex:0 0 auto;min-width:34px;text-align:center;border:0;background:transparent;color:#8FA0AE;font-family:inherit;font-size:12.5px;font-weight:800;padding:7px 9px;border-radius:9px;cursor:pointer;}
.gm-seg button.gm-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.gm-sw{display:flex;gap:8px;}
.gm-sw-btn{width:34px;height:34px;border-radius:50%;border:2px solid rgba(255,255,255,.18);cursor:pointer;padding:0;position:relative;
  box-shadow:inset 0 2px 6px rgba(0,0,0,.4);}
.gm-sw-btn.gm-on{border-color:#F3C56A;box-shadow:0 0 0 3px rgba(243,197,106,.45),inset 0 2px 6px rgba(0,0,0,.4);}
.gm-sw-btn.gm-on::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;font-size:15px;font-weight:900;color:#F3C56A;text-shadow:0 1px 3px rgba(0,0,0,.8);}
.gm-sw-green{background:linear-gradient(160deg,#12624A,#07281E);}
.gm-sw-blue{background:linear-gradient(160deg,#1B4E7A,#08203A);}
.gm-sw-red{background:linear-gradient(160deg,#7A2229,#310B10);}
.gm-sw-night{background:linear-gradient(160deg,#3A2E1E,#120D07);}
.gm-slider{width:132px;accent-color:#E3AE44;}
.gm-resume{border:1px solid rgba(243,197,106,.45);background:rgba(243,197,106,.16);color:#FFE2A8;font-family:inherit;
  font-size:12.5px;font-weight:800;padding:8px 14px;border-radius:11px;cursor:pointer;}
.gm-hint-inline{font-size:11.5px;color:#6F8394;font-weight:700;}
body[data-table="green"] .dm-board,body[data-table="green"] .ld-board::before{background-image:radial-gradient(70% 55% at 50% 40%,rgba(255,255,255,.09),rgba(0,0,0,.24) 75%),repeating-linear-gradient(45deg,rgba(0,0,0,.022) 0 8px,rgba(255,255,255,.014) 8px 16px),linear-gradient(160deg,#0F4A38,#07281E);}
body[data-table="blue"] .dm-board,body[data-table="blue"] .ld-board::before{background-image:radial-gradient(70% 55% at 50% 40%,rgba(255,255,255,.11),rgba(0,0,0,.26) 75%),repeating-linear-gradient(45deg,rgba(0,0,0,.022) 0 8px,rgba(255,255,255,.016) 8px 16px),linear-gradient(160deg,#1B4E7A,#08203A);}
body[data-table="red"] .dm-board,body[data-table="red"] .ld-board::before{background-image:radial-gradient(70% 55% at 50% 40%,rgba(255,255,255,.1),rgba(0,0,0,.26) 75%),repeating-linear-gradient(45deg,rgba(0,0,0,.022) 0 8px,rgba(255,255,255,.016) 8px 16px),linear-gradient(160deg,#7A2229,#310B10);}
body[data-table="night"] .dm-board,body[data-table="night"] .ld-board::before{background-image:radial-gradient(70% 55% at 50% 40%,rgba(255,255,255,.12),rgba(0,0,0,.3) 75%),repeating-linear-gradient(45deg,rgba(0,0,0,.03) 0 8px,rgba(255,255,255,.02) 8px 16px),linear-gradient(160deg,#232F45,#0A0F18);}
.cv-foot{margin-top:auto;padding-top:10px;font-size:11.5px;color:#6F8394;text-align:center;line-height:1.9;}
.cv-record{align-self:center;display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;gap:6px;margin:8px 0 0;padding:7px 12px;white-space:nowrap;max-width:100%;
  border-radius:999px;background:rgba(9,13,19,.58);border:1px solid color-mix(in srgb,var(--acc,#F3C56A) 34%,transparent);
  font-size:12px;font-weight:700;color:#D6E0E8;background:rgba(6,10,15,.8);}
.cv-record b{font-family:var(--f-d);font-size:12px;font-weight:800;color:color-mix(in srgb,var(--acc,#F3C56A) 55%,#fff);}
.cv-record .cv-record-label{font-size:11px;font-weight:700;color:#93A4B2;}
.cv-record .cv-record-sep{color:#5A6B79;}
.cv-link{background:none;border:0;color:#F3C56A;font-family:inherit;font-size:12.5px;font-weight:800;cursor:pointer;padding:10px 8px;}
.cafe-note{font-size:12px;color:#728596;text-align:center;line-height:1.8;margin-top:12px;}

.cafe-icon.cafe-mail{position:relative;}
.cafe-mail-badge{position:absolute;top:-5px;left:-5px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;
  background:linear-gradient(180deg,#FF8A78,#D8412F);color:#fff;font-size:10.5px;font-weight:800;
  display:grid;place-items:center;box-shadow:0 3px 8px rgba(0,0,0,.45);}
.ib-row{display:flex;gap:11px;align-items:flex-start;padding:12px;border-radius:16px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1B2531,#141C26);margin-bottom:9px;cursor:pointer;text-align:right;width:100%;
  font-family:inherit;color:var(--ink);}
.ib-row.ib-new{border-color:rgba(243,197,106,.42);background:linear-gradient(160deg,rgba(243,197,106,.14),rgba(20,28,38,.96));}
.ib-ico{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-size:17px;flex:0 0 auto;background:rgba(255,255,255,.06);}
.ib-body{flex:1;min-width:0;display:block;}
.ib-title{display:block;font-size:13.5px;font-weight:800;margin-bottom:3px;}
.ib-text{display:block;font-size:11.8px;color:#9FB0BE;line-height:1.75;font-weight:600;}
.ib-meta{display:block;font-size:10.5px;color:#6F8394;margin-top:5px;font-weight:700;unicode-bidi:isolate;}
.ib-when{unicode-bidi:isolate;}
.ib-coin{color:#FFE2A8;}
.cafe-mail.ring{animation:cafeBellRing 3.2s ease-in-out infinite;}
@keyframes cafeBellRing{0%,84%,100%{transform:rotate(0)}86%{transform:rotate(-13deg)}89%{transform:rotate(11deg)}92%{transform:rotate(-7deg)}95%{transform:rotate(4deg)}}
.cafe-mail-badge.pop{animation:cafeBadgePop .46s cubic-bezier(.2,1.5,.4,1);}
@keyframes cafeBadgePop{0%{transform:scale(.45)}62%{transform:scale(1.3)}100%{transform:scale(1)}}
.ib-headwrap{display:flex;flex-direction:column;gap:2px;min-width:0;}
.ib-sub{font-size:11px;font-weight:800;color:#F3C56A;letter-spacing:.2px;}
.ib-sub.muted{color:#7B8C9A;}
.ib-list{display:flex;flex-direction:column;}
.ib-day{align-self:flex-start;font-size:10.5px;font-weight:800;color:#8DA0AE;background:rgba(255,255,255,.05);
  border:1px solid rgba(255,255,255,.06);border-radius:999px;padding:3px 10px;margin:13px 2px 8px;letter-spacing:.3px;}
.ib-day:first-child{margin-top:2px;}
.ib-dot{width:7px;height:7px;border-radius:50%;background:#F3C56A;box-shadow:0 0 8px rgba(243,197,106,.85);flex:0 0 auto;margin-top:6px;}
.ib-row{position:relative;}
.ib-row .ib-ico{box-shadow:inset 0 0 0 1px rgba(255,255,255,.05);}

.sc-grid{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 12px;}
.sc-chip{border:1px solid var(--line);background:rgba(255,255,255,.05);color:var(--ink);font-family:inherit;
  font-size:13px;font-weight:800;padding:9px 15px;border-radius:12px;cursor:pointer;}
.sc-chip.sc-on{border-color:#F3C56A;background:rgba(243,197,106,.2);color:#FFE2A8;}
.sc-note{font-size:11px;color:#6F8394;line-height:1.85;margin:2px 0 10px;}
.sc-err{min-height:16px;font-size:12px;color:#F08A7E;text-align:center;margin:4px 0;}
.sc-ok{min-height:16px;font-size:12px;color:#6FE3B4;text-align:center;margin:4px 0;}
.pf-invite{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;
  background:rgba(111,227,180,.1);border:1px solid rgba(111,227,180,.32);margin:8px 0;}
.pf-row-label{display:block;font-size:10.5px;color:#8FA0AE;font-weight:800;letter-spacing:.3px;margin-bottom:2px;}
.pf-invite b{font-family:var(--f-d);font-size:18px;letter-spacing:2px;direction:ltr;color:#9DF3CE;}

/* ---------- landscape / wide screens ---------- */
@media (orientation: landscape) and (max-height: 620px){
  .cafe-home{padding:10px 18px 14px;gap:10px;}
  .cafe-head{padding-top:0;justify-content:flex-start;}
  .cafe-head .cafe-user{order:-1;margin-inline-end:auto;}
  .cafe-hero{padding:12px 14px;justify-content:space-between;}
  .cafe-hero-art{width:96px;height:96px;}
  .cafe-hero-body{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:2px;}
  .cafe-hero-body h2{font-size:22px;}
  .cafe-hero-body p{max-width:520px;}
  .cafe-grid{grid-template-columns:repeat(4,1fr);}
  .cafe-wallet{padding:10px 14px;}
  .cafe-foot{font-size:10.5px;}
  .cv-cover{max-width:760px;margin:0 auto;width:100%;padding:10px 16px 12px;gap:8px;}
  .cv-title{font-size:24px;}
  .cv-tag{font-size:12px;}
  .cv-art{max-height:22vh;overflow:hidden;}
  .cv-modes{flex-direction:row;flex-wrap:wrap;margin-top:2px;}
  .cv-mode{flex:1 1 240px;padding:11px 13px;}
  .cv-mode .cv-mode-sub{font-size:11.5px;}
  .cv-row{gap:8px;}
  .cv-rowbtn{padding:9px 12px;}
  .cv-foot{margin-top:6px;padding-top:4px;font-size:10.5px;}
  .cafe-sheet{max-height:88vh;overflow-y:auto;}
  .au-wrap{max-width:720px;margin:0 auto;width:100%;}
  .pf-row{padding:8px 4px;}
}
/* ---------- shared components ---------- */
.ui-head{display:flex;align-items:center;gap:10px;padding:12px 14px 8px;}
.ui-head-title{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0;}
.ui-head-title b{font-family:var(--f-d);font-size:19px;font-weight:800;}
.ui-head-title span{font-size:11.5px;color:#8FA0AE;font-weight:700;}
.ui-coin{display:flex;align-items:center;gap:7px;padding:8px 13px;border-radius:999px;cursor:pointer;font-family:inherit;
  border:1px solid rgba(243,197,106,.35);background:rgba(243,197,106,.14);color:#FFE9BE;font-size:12.5px;font-weight:800;}
.ui-coin-dot{width:14px;height:14px;border-radius:50%;background:linear-gradient(180deg,#FFE6AE,#E7B453);box-shadow:inset 0 -1px 2px rgba(0,0,0,.25);}
.ui-coin-v{font-size:14px;color:#FFE2A8;}
.ui-card{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1C2632,#151D27);color:var(--ink);font-family:inherit;text-align:right;width:100%;cursor:pointer;}
.ui-card-ico{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;flex:0 0 auto;background:rgba(255,255,255,.06);}
.ui-card-body{flex:1;display:flex;flex-direction:column;gap:3px;min-width:0;}
.ui-card-title{font-family:var(--f-d);font-size:16px;font-weight:800;}
.ui-card-text{font-size:12px;color:#9FB0BE;font-weight:600;line-height:1.75;}
.ui-card-gold{border-color:rgba(243,197,106,.45);background:linear-gradient(160deg,rgba(243,197,106,.18),rgba(243,197,106,.04) 60%,#151D27);}
.ui-card-green{border-color:rgba(111,227,180,.4);background:linear-gradient(160deg,rgba(111,227,180,.14),rgba(20,28,38,.96));}
.ui-card-amber{border-color:rgba(255,176,102,.42);background:linear-gradient(160deg,rgba(255,176,102,.15),rgba(20,28,38,.96));}
.ui-card-rose{border-color:rgba(255,138,168,.4);background:linear-gradient(160deg,rgba(255,138,168,.14),rgba(20,28,38,.96));}
.ui-card-blue{border-color:rgba(122,190,255,.4);background:linear-gradient(160deg,rgba(122,190,255,.14),rgba(20,28,38,.96));}
.ui-card-gold .ui-card-ico{background:rgba(243,197,106,.18);color:#F3C56A;}
.ui-card-green .ui-card-ico{background:rgba(111,227,180,.16);color:#6FE3B4;}
.ui-card-amber .ui-card-ico{background:rgba(255,176,102,.16);color:#FFB066;}
.ui-card-rose .ui-card-ico{background:rgba(255,138,168,.16);color:#FF8AA8;}
.ui-card-blue .ui-card-ico{background:rgba(122,190,255,.16);color:#7ABEFF;}
.ui-row{display:flex;align-items:center;gap:10px;padding:12px 4px;border-bottom:1px solid var(--line);
  width:100%;background:none;border-left:0;border-right:0;border-top:0;font-family:inherit;color:var(--ink);text-align:right;cursor:pointer;}
.ui-row:last-child{border-bottom:0;}
.ui-row-body{flex:1;display:flex;flex-direction:column;gap:2px;min-width:0;}
.ui-row-title{font-size:13.5px;font-weight:800;}
.ui-row-text{font-size:11.5px;color:#8FA0AE;font-weight:600;}
.ui-row-v{font-family:var(--f-d);font-size:15px;font-weight:800;}
.ui-row-chev{color:#6F8394;font-size:17px;}
.ui-seg{display:flex;gap:4px;background:rgba(0,0,0,.32);padding:4px;border-radius:12px;border:1px solid rgba(255,255,255,.08);}
.ui-seg button{border:0;background:transparent;color:#8FA0AE;font-family:inherit;font-size:12.5px;font-weight:800;padding:7px 12px;border-radius:9px;cursor:pointer;}
.ui-seg button.ui-on{background:linear-gradient(180deg,#FFD98A,#E0AC42);color:#2A1B04;}
.ui-stat{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border-radius:16px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1B2531,#141C26);min-width:0;}
.ui-stat-l{font-size:11px;color:#8FA0AE;font-weight:800;}
.ui-stat-v{font-family:var(--f-d);font-size:19px;font-weight:800;}
.ui-empty{padding:22px 16px;text-align:center;font-size:12.5px;color:#7D8FA0;line-height:1.9;font-weight:600;
  border:1px dashed rgba(255,255,255,.12);border-radius:16px;}
[dir="ltr"] .ui-card,[dir="ltr"] .ui-row{text-align:left;}
[dir="ltr"] .cv-mode,[dir="ltr"] .cv-rowbtn,[dir="ltr"] .ib-row,[dir="ltr"] .au-card{text-align:left;}

/* ---------- typography ---------- */
.cafe-root{--f-d:'Tajawal','IBM Plex Sans Arabic',system-ui,sans-serif;
  --f-b:'IBM Plex Sans Arabic',system-ui,-apple-system,'Segoe UI',Tahoma,sans-serif;
  font-family:var(--f-b);font-weight:600;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;}
.cv-title,.cafe-head,.cafe-h1,.dm-chip-v,.ld-pill-v,.cv-mode,.cv-chip-v,.cafe-big,h1,h2,h3{font-family:var(--f-d);font-weight:800;letter-spacing:0;}
.cv-title{font-size:34px;line-height:1.25;}
.cv-mode{font-size:17px;line-height:1.4;}
.cv-mode .cv-mode-sub{font-family:var(--f-b);font-weight:600;font-size:12.8px;line-height:1.8;letter-spacing:0;}
.cv-tag{font-family:var(--f-b);font-weight:600;font-size:13.4px;line-height:1.9;}
.cafe-btn{font-family:var(--f-d);font-weight:800;font-size:16.5px;letter-spacing:0;}
.cafe-body,.cafe-note{font-family:var(--f-b);font-weight:600;line-height:1.9;}

/* ---------- play again shortcut ---------- */
.cafe-again{display:flex;align-items:center;gap:12px;width:100%;margin:8px 0 4px;padding:14px 16px;border-radius:18px;
  border:1px solid rgba(243,197,106,.55);background:linear-gradient(160deg,rgba(243,197,106,.20),rgba(243,197,106,.06));
  color:var(--ink);font:inherit;font-size:16px;font-weight:800;cursor:pointer;text-align:right;
  box-shadow:0 10px 22px rgba(0,0,0,.32);}
.cafe-again:active{transform:scale(.99);}
.cafe-again-ico{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;flex:0 0 auto;
  background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.cafe-again-ico svg{width:22px;height:22px;}
.cafe-again-body{display:flex;flex-direction:column;gap:2px;min-width:0;}
.cafe-again-body small{font-size:12px;font-weight:600;color:#D9C6A4;}
.cafe-again-go{margin-inline-start:auto;font-size:20px;color:#F3C56A;}

/* ---------- cold-start intro ---------- */
/* Fade up from black on the untouched plate, a slow push toward the door, the brass
   wordmark resolving over the push, then a cut to the lobby. 2.6 s, any tap skips,
   once per page load. The lobby is already mounted underneath, so nothing waits. */
.cg-gintro{position:fixed;inset:0;z-index:9500;background:#000;display:flex;
  flex-direction:column;justify-content:flex-end;align-items:center;
  padding-bottom:calc(20px + env(safe-area-inset-bottom));transition:opacity .26s ease}
.cg-gintro.cg-gintro-out{opacity:0;pointer-events:none}
.cg-gintro-v{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
/* the game films: the whole frame sits above the bar on a blurred ground taken from
   the same game, and the bar is the machine's gold rather than the app's red */
.cg-gameintro .cg-gintro-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  filter:blur(22px) brightness(.42) saturate(1.1);transform:scale(1.18)}
/* the whole film is shown, never cropped: it sits above the bar and the space around
   it is the blurred art of the same game, so nothing is zoomed and nothing is black */
.cg-gameintro .cg-gintro-v{position:absolute;left:0;right:0;top:0;z-index:1;
  bottom:calc(96px + env(safe-area-inset-bottom));width:100%;height:auto;
  object-fit:contain;border-radius:0;box-shadow:none}
.cg-gameintro .cg-gintro-bar{position:absolute;left:7%;right:7%;bottom:calc(34px + env(safe-area-inset-bottom));z-index:4}
.cg-gameintro .cg-gintro-cap{position:absolute;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));z-index:4;text-align:center}
.cg-gameintro .cg-gintro-bar{z-index:2;height:18px;background:rgba(18,12,6,.9);
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.55),0 6px 16px rgba(0,0,0,.55)}
.cg-gameintro .cg-gintro-fill{background:linear-gradient(180deg,#FFE9A8,#E0A63A);box-shadow:0 0 14px rgba(243,197,106,.6),inset 0 1px 0 rgba(255,255,255,.45)}
.cg-gameintro .cg-gintro-pct{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  color:#1a1206;text-shadow:0 1px 0 rgba(255,255,255,.45);z-index:3;font:900 12px 'Tajawal','Cairo',system-ui,sans-serif}
.cg-gameintro .cg-gintro-cap{z-index:2;color:#F3C56A}
/* the app film is 16:9 and the phone is not: show the whole frame rather than crop the wordmark */
.tf-note{margin:2px 4px 12px;color:#9FB2C4;font:600 12.5px/1.75 'Tajawal','Cairo',system-ui,sans-serif;text-align:right}
.tf-lbl{display:block;margin:12px 4px 6px;color:#C9D6E2;font:700 12.5px 'Tajawal','Cairo',system-ui,sans-serif;text-align:right}
.tf-in{width:100%;box-sizing:border-box;padding:13px 14px;border-radius:14px;border:1px solid rgba(243,197,106,.28);background:#131A24;color:#F3F7FB;font:800 17px 'Tajawal','Cairo',system-ui,sans-serif;text-align:center;outline:none}
.tf-in:focus{border-color:rgba(243,197,106,.7);box-shadow:0 0 0 3px rgba(243,197,106,.12)}
.tf-prev{margin:14px 2px;padding:11px 12px;border-radius:12px;background:rgba(243,197,106,.08);border:1px solid rgba(243,197,106,.22);color:#F3C56A;font:700 13px/1.8 'Tajawal','Cairo',system-ui,sans-serif;text-align:right}
.tf-go{width:100%;margin-top:6px;padding:15px;border:0;border-radius:16px;background:linear-gradient(180deg,#3BD08A,#1FA86A);color:#04140C;font:900 16px 'Tajawal','Cairo',system-ui,sans-serif;cursor:pointer}
.tf-go[disabled]{opacity:.55}
.tf-msg{margin:12px 4px 0;font:800 13px/1.8 'Tajawal','Cairo',system-ui,sans-serif;text-align:center;color:#9FB2C4}
.tf-msg.ok{color:#3BD08A}.tf-msg.no{color:#FF7A7A}
.tf-eq{margin:14px 2px;padding:13px 12px;border-radius:14px;background:rgba(243,197,106,.08);border:1px solid rgba(243,197,106,.22);color:#E7D9B4;font:700 14px/2 'Tajawal','Cairo',system-ui,sans-serif;text-align:right}
.tf-eq b{color:#F3C56A;font-weight:900;font-size:16px}
.tf-agree{display:flex;align-items:center;gap:9px;margin:12px 4px 4px;color:#C9D6E2;font:700 13px 'Tajawal','Cairo',system-ui,sans-serif;text-align:right;cursor:pointer}
.tf-agree input{width:20px;height:20px;accent-color:#3BD08A;margin:0;flex:0 0 auto}
.sh-transfer{margin-top:8px;padding:9px 14px;border-radius:12px;border:1px solid rgba(243,197,106,.45);background:rgba(243,197,106,.1);color:#F3C56A;font:800 13px 'Tajawal','Cairo',system-ui,sans-serif;cursor:pointer}
.vpb-badge{display:flex;flex-direction:column;align-items:center;gap:2px;margin:2px 0 10px}
.vpb-badge-n{font:900 30px 'Tajawal','Cairo',system-ui,sans-serif;color:#FFE2A8;letter-spacing:.5px;text-shadow:0 0 18px rgba(243,197,106,.55)}
.vpb-badge-s{font:700 11.5px 'Tajawal','Cairo',system-ui,sans-serif;color:#9FB2C4}
.vpb-art{position:relative;width:118px;height:118px;margin:0 auto 12px;border-radius:50%;
  background:radial-gradient(circle at 50% 35%,#2A3B52,#101823 70%);
  box-shadow:0 0 0 var(--ring,2px) rgba(243,197,106,.85),
             0 0 0 calc(var(--ring,2px) + 6px) rgba(243,197,106,var(--glowA,.12)),
             0 0 var(--glow,8px) rgba(243,197,106,.5),
             0 10px 26px rgba(0,0,0,.5);
  display:grid;place-items:center;overflow:visible}
.vpb-art .vpb-av{border-radius:50%}
/* a level is not a number on a label: the ring itself carries it */
.vpb-art.t4::after{content:"";position:absolute;inset:-9px;border-radius:50%;border:1px solid rgba(243,197,106,.4);pointer-events:none}
.vpb-art.t8::after{content:"";position:absolute;inset:-13px;border-radius:50%;border:2px dashed rgba(243,197,106,.5);
  animation:vpbSpin 22s linear infinite;pointer-events:none}
.vpb-art.t12::before{content:"";position:absolute;inset:-17px;border-radius:50%;pointer-events:none;
  background:conic-gradient(from 0deg,rgba(243,197,106,0) 0deg,rgba(255,226,168,.95) 40deg,rgba(243,197,106,.1) 90deg,
             rgba(243,197,106,0) 180deg,rgba(255,226,168,.95) 220deg,rgba(243,197,106,.1) 270deg,rgba(243,197,106,0) 360deg);
  -webkit-mask:radial-gradient(circle,transparent 0 62%,#000 64% 100%);
  mask:radial-gradient(circle,transparent 0 62%,#000 64% 100%);
  animation:vpbSpin 6s linear infinite}
.vpb-art.t12{animation:vpbPulse 2.6s ease-in-out infinite}
@keyframes vpbSpin{to{transform:rotate(360deg)}}
@keyframes vpbPulse{0%,100%{box-shadow:0 0 0 var(--ring) rgba(243,197,106,.95),0 0 0 calc(var(--ring) + 6px) rgba(243,197,106,var(--glowA)),
  0 0 var(--glow) rgba(243,197,106,.5),0 10px 26px rgba(0,0,0,.5)}
  50%{box-shadow:0 0 0 var(--ring) rgba(255,232,180,1),0 0 0 calc(var(--ring) + 8px) rgba(243,197,106,.34),
  0 0 calc(var(--glow) * 1.9) rgba(255,214,130,.8),0 10px 26px rgba(0,0,0,.5)}}
.vpb-av{width:100%;height:100%;object-fit:cover;display:block}
.vpb-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:6px 0 10px}
.vpb-tile{background:rgba(255,255,255,.04);border:1px solid rgba(243,197,106,.22);border-radius:12px;padding:9px 6px;text-align:center}
.vpb-tile b{display:block;font:900 15px 'Tajawal','Cairo',system-ui,sans-serif;color:#F3C56A}
.vpb-tile span{display:block;margin-top:3px;font:700 10.5px/1.45 'Tajawal','Cairo',system-ui,sans-serif;color:#9FB2C4}
.vpb-perk{display:flex;align-items:center;gap:8px;padding:10px 11px;border-radius:12px;background:rgba(243,197,106,.07);border:1px solid rgba(243,197,106,.2);margin-bottom:10px;color:#E7D9B4;font:700 12.5px 'Tajawal','Cairo',system-ui,sans-serif}
.vpb-perk-ico{width:18px;height:18px;color:#F3C56A;flex:0 0 auto}
.vpb-perk-ico svg{width:100%;height:100%;display:block}

/* ---- the level card: royal ground, light behind the badge, a metal per tier ---- */
.vpb2{position:relative;overflow:hidden;border-radius:22px;padding:16px 14px 14px;
  background:radial-gradient(120% 70% at 50% 0%,#152441 0%,#0B1424 45%,#05080F 100%);
  border:1px solid rgba(243,197,106,.28);
  box-shadow:0 18px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.06)}
.vpb2::before{content:"";position:absolute;inset:7px;border-radius:16px;pointer-events:none;
  border:1px solid rgba(243,197,106,.16)}
.vpb2-rays{position:absolute;left:50%;top:-40px;width:340px;height:340px;transform:translateX(-50%);
  pointer-events:none;opacity:.5;
  background:repeating-conic-gradient(from 0deg at 50% 30%,rgba(243,197,106,.20) 0deg 3deg,rgba(243,197,106,0) 3deg 11deg);
  -webkit-mask:radial-gradient(circle at 50% 30%,#000 0 42%,transparent 72%);
  mask:radial-gradient(circle at 50% 30%,#000 0 42%,transparent 72%)}
.vpb2-sheen{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:22px}
.vpb2-sheen::after{content:"";position:absolute;top:-60%;left:-40%;width:60%;height:220%;transform:rotate(18deg);
  background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.16),rgba(255,255,255,0));
  animation:vpb2Sheen 5.5s ease-in-out infinite}
@keyframes vpb2Sheen{0%{left:-55%}45%{left:115%}100%{left:115%}}
.vpb2-badge{position:relative;width:104px;height:104px;margin:2px auto 8px;border-radius:50%;
  display:grid;place-items:center;
  background:conic-gradient(from 210deg,var(--m1),var(--m2) 22%,var(--m1) 42%,var(--m3) 62%,var(--m1) 82%,var(--m2));
  box-shadow:inset 0 3px 6px rgba(255,255,255,.55),inset 0 -5px 10px rgba(0,0,0,.55),
             0 0 0 3px rgba(6,10,18,.9),0 10px 26px rgba(0,0,0,.6),0 0 26px var(--glowc,rgba(243,197,106,.45))}
.vpb2-badge::after{content:"";position:absolute;inset:9px;border-radius:50%;
  background:radial-gradient(circle at 50% 30%,#1A2740,#0A1120 75%);
  box-shadow:inset 0 0 12px rgba(0,0,0,.9),inset 0 2px 3px rgba(255,255,255,.12)}
.vpb2-badge-n{position:relative;z-index:2;font:900 27px 'Tajawal','Cairo',system-ui,sans-serif;letter-spacing:.5px;
  background:linear-gradient(180deg,#FFF4D6,var(--m2) 55%,var(--m1));
  -webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 1px 0 rgba(0,0,0,.7)) drop-shadow(0 0 8px var(--glowc,rgba(243,197,106,.5)))}
.vpb2-sub{text-align:center;font:700 11.5px 'Tajawal','Cairo',system-ui,sans-serif;color:#93A6BA;margin-bottom:2px}
.vpb2-metalname{text-align:center;font:900 13px 'Tajawal','Cairo',system-ui,sans-serif;letter-spacing:1px;margin-bottom:12px;
  color:var(--m2);text-shadow:0 0 10px var(--glowc,rgba(243,197,106,.35))}
.vpb2-frame{position:relative;width:132px;height:132px;margin:0 auto 14px;border-radius:50%;padding:6px;
  background:conic-gradient(from 200deg,var(--m1),var(--m2) 20%,var(--m1) 40%,var(--m3) 58%,var(--m1) 78%,var(--m2));
  box-shadow:inset 0 2px 5px rgba(255,255,255,.5),inset 0 -4px 9px rgba(0,0,0,.6),
             0 0 0 2px rgba(6,10,18,.85),0 12px 26px rgba(0,0,0,.6),0 0 22px var(--glowc,rgba(243,197,106,.4))}
.vpb2-frame::after{content:"";position:absolute;inset:-7px;border-radius:50%;pointer-events:none;
  border:1px solid var(--m2);opacity:.45}
.vpb2-hi .vpb2-frame::after{inset:-11px;border-style:dashed;opacity:.6;animation:vpbSpin 26s linear infinite}
.vpb2-max .vpb2-frame{box-shadow:inset 0 2px 6px rgba(255,255,255,.6),inset 0 -4px 10px rgba(0,0,0,.65),
  0 0 0 2px rgba(6,10,18,.9),0 12px 28px rgba(0,0,0,.65),0 0 34px var(--glowc,rgba(243,197,106,.6))}
.vpb2-av{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;
  box-shadow:inset 0 0 14px rgba(0,0,0,.8)}
.vpb2-nums{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 12px}
.vpb2-num{position:relative;padding:11px 6px 9px;text-align:center;border-radius:14px;
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));
  border:1px solid rgba(243,197,106,.34);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 6px rgba(0,0,0,.45),0 6px 14px rgba(0,0,0,.35)}
.vpb2-num b{display:block;font:900 16px 'Tajawal','Cairo',system-ui,sans-serif;
  background:linear-gradient(180deg,#FFF6DE,#F3C56A 60%,#D9A03C);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 0 7px rgba(243,197,106,.5))}
.vpb2-num span{display:block;margin-top:4px;font:700 10px/1.4 'Tajawal','Cairo',system-ui,sans-serif;color:#9FB2C4}
.vpb2-feats{display:flex;flex-direction:column;gap:7px;margin-bottom:12px}
.vpb2-feat{display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:12px;
  background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.012));
  border:1px solid rgba(243,197,106,.26);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 4px 10px rgba(0,0,0,.28);
  color:#E9DFC6;font:700 12.5px/1.55 'Tajawal','Cairo',system-ui,sans-serif}
.vpb2-feat:nth-child(odd){border-color:rgba(243,197,106,.36)}
.vpb2-ico{width:22px;height:22px;flex:0 0 auto;color:#F3C56A;filter:drop-shadow(0 0 6px rgba(243,197,106,.45))}
.vpb2-ico svg{width:100%;height:100%;display:block}
.vpb2-buy{width:100%;padding:14px;border:0;border-radius:14px;cursor:pointer;
  font:900 15px 'Tajawal','Cairo',system-ui,sans-serif;color:#20140A;
  background:linear-gradient(180deg,var(--m2),var(--m1));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -3px 8px rgba(0,0,0,.35),0 8px 20px rgba(0,0,0,.45)}
/* six metals, six tempers */
.mat-bronze{--m1:#8A5A32;--m2:#D9A472;--m3:#F0C79A;--glowc:rgba(217,164,114,.42)}
.mat-silver{--m1:#7C8794;--m2:#D7DEE7;--m3:#FFFFFF;--glowc:rgba(215,222,231,.42)}
.mat-gold{--m1:#A8791F;--m2:#F3C56A;--m3:#FFEFC0;--glowc:rgba(243,197,106,.5)}
.mat-platinum{--m1:#8E9AA8;--m2:#E8EFF7;--m3:#FFFFFF;--glowc:rgba(232,239,247,.55)}
.mat-diamond{--m1:#6FA8C9;--m2:#CFEFFF;--m3:#FFFFFF;--glowc:rgba(160,225,255,.6)}
.mat-ruby{--m1:#8C1F2F;--m2:#E35C6B;--m3:#FFB3BC;--glowc:rgba(227,92,107,.55)}
.mat-onyx{--m1:#1B1B22;--m2:#C9A227;--m3:#FFE9A8;--glowc:rgba(255,214,120,.55)}
.mat-diamond .vpb2-badge,.mat-diamond .vpb2-frame{filter:saturate(1.05) brightness(1.04)}
.mat-onyx .vpb2-badge,.mat-onyx .vpb2-frame{filter:contrast(1.08)}

.vpb2-feats{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:12px}
.vpb2-perk{display:flex;align-items:center;gap:8px;padding:9px 10px;border-radius:12px;
  background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.012));
  border:1px solid rgba(243,197,106,.26);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 4px 10px rgba(0,0,0,.28)}
.vpb2-perk:nth-child(odd){border-color:rgba(243,197,106,.38)}
.vpb2-pico{width:24px;height:24px;flex:0 0 auto;display:grid;place-items:center;filter:drop-shadow(0 0 6px rgba(243,197,106,.45))}
.vpb2-pico svg{width:100%;height:100%;display:block}
.vpb2-pbody{min-width:0;display:flex;flex-direction:column}
.vpb2-pbody b{font:900 14px 'Tajawal','Cairo',system-ui,sans-serif;
  background:linear-gradient(180deg,#FFF6DE,#F3C56A 60%,#D9A03C);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 0 6px rgba(243,197,106,.45))}
.vpb2-pbody span{font:700 10.5px/1.4 'Tajawal','Cairo',system-ui,sans-serif;color:#9FB2C4;margin-top:1px}
.vpb2-swatch{display:block;width:22px;height:22px;border-radius:7px;
  box-shadow:inset 0 1px 2px rgba(255,255,255,.5),inset 0 -2px 4px rgba(0,0,0,.45),0 0 10px rgba(255,255,255,.25)}
/* the portrait film fills the phone: nothing behind it, nothing beside it */
.cg-appintro{background:#000;}
/* nothing behind the film and no frame around it */
.cg-appintro::before{content:none}
/* a 9:16 film on a 9:16 phone: it covers the screen, and the bar and the caption sit
   on top of the dark bottom of the frame */
.cg-appintro{background:#050403;overflow:hidden}
.cg-appintro-bg{position:absolute;inset:-6%;width:112%;height:112%;object-fit:cover;filter:blur(26px) brightness(.42) saturate(1.25);transform:scale(1.04);z-index:0}
.cg-appintro .cg-gintro-v{object-fit:contain;inset:0;width:100%;height:100%;border-radius:0;box-shadow:0 24px 60px rgba(0,0,0,.75);z-index:1}
.cg-appintro .cg-gintro-bar,.cg-appintro .cg-gintro-cap{z-index:3}
/* the caption stays above the bar, the way it already sat before the portrait film */
.cg-appintro .cg-gintro-cap{bottom:calc(60px + env(safe-area-inset-bottom));padding:6px 16px;border-radius:999px;background:rgba(6,10,18,.62);border:1px solid rgba(243,197,106,.35);color:#F3C56A;font-size:14px;letter-spacing:.3px}
.cg-appintro .cg-gintro-bar{bottom:calc(18px + env(safe-area-inset-bottom));width:62%;max-width:520px;height:10px;background:rgba(10,8,6,.72);box-shadow:0 0 0 1px rgba(243,197,106,.4),0 4px 14px rgba(0,0,0,.6)}
.cg-appintro .cg-gintro-pct{inset:auto 0 -22px 0;height:18px;font:800 11px 'Tajawal','Cairo',sans-serif;color:#FFD37A;letter-spacing:.5px}
.cg-appintro .cg-gintro-fill{background:linear-gradient(180deg,#FFE9A8,#E0A63A)}
.cg-gintro-skip{position:absolute;top:calc(12px + env(safe-area-inset-top));left:14px;z-index:9;
  border:1px solid rgba(243,197,106,.55);background:rgba(6,10,18,.66);color:#FFD37A;
  font:800 13px 'Tajawal','Cairo',sans-serif;padding:7px 16px;border-radius:999px;cursor:pointer}
.cg-gintro-skip:active{transform:scale(.96)}
/* the loading bar is red on a dark gold-edged track, the way he asked for it: the
   white plate it used to sit on read as a browser bar, not part of the app */
.cg-gintro-bar{position:relative;width:86%;max-width:760px;height:14px;border-radius:999px;
  background:rgba(14,10,6,.92);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(243,197,106,.5),0 6px 16px rgba(0,0,0,.55)}
.cg-gintro-fill{position:absolute;top:0;bottom:0;right:0;width:0%;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);transition:width .1s linear;
  box-shadow:0 0 14px rgba(243,197,106,.6),inset 0 1px 0 rgba(255,255,255,.35)}
.cg-gintro-pct{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  font:900 11px 'Tajawal','Cairo',system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.9)}
.cg-gintro-cap{margin-top:10px;color:#F3C56A;font:900 13.5px 'Tajawal','Cairo',system-ui,sans-serif;
  letter-spacing:.4px;text-shadow:0 2px 8px rgba(0,0,0,.95)}
.cafe-intro{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#000;
  transition:opacity .30s ease;}
.cafe-intro.cafe-intro-out{opacity:0;pointer-events:none;}
.cafe-intro-stage{position:absolute;inset:0;overflow:hidden;background:#050403;}
.cafe-intro-plate{position:absolute;left:-1.35%;top:0;width:102.7%;height:100%;object-fit:cover;
  transform-origin:155px 208px;
  animation:cafe-push 2.15s cubic-bezier(.32,.02,.26,1) both;}
@keyframes cafe-push{
  0%{transform:translate(120px,-4px) scale(1.85);}
  100%{transform:translate(278px,-13px) scale(3.05);}
}
.cafe-intro-veil{position:absolute;inset:0;background:#000;pointer-events:none;
  animation:cafe-veil 1.05s ease-out both;}
@keyframes cafe-veil{0%{opacity:1;}100%{opacity:0;}}
.cafe-intro-warm{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(70% 58% at 50% 52%, rgba(255,196,110,.16) 0%, rgba(255,180,90,.05) 45%, transparent 72%);
  animation:cafe-warm 2.6s ease-out both;}
@keyframes cafe-warm{0%{opacity:0;}55%{opacity:1;}100%{opacity:.75;}}
.cafe-intro-mark{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;
  pointer-events:none;}
.cafe-intro-name{font-family:var(--f-d);font-size:clamp(30px,6.2vw,52px);font-weight:800;letter-spacing:.5px;
  background:linear-gradient(180deg,#FFF6DF 0%,#F3C56A 62%,#C9973A 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent;
  text-shadow:0 10px 30px rgba(0,0,0,.55);
  animation:cafe-name-rise 1.0s cubic-bezier(.22,1,.36,1) .55s both;}
@keyframes cafe-name-rise{0%{opacity:0;transform:translateY(14px) scale(.985);}100%{opacity:1;transform:none;}}
.cafe-intro-rule{width:min(38vw,260px);height:1px;background:linear-gradient(90deg,transparent,rgba(243,197,106,.85),transparent);
  animation:cafe-rule 1.1s ease-out .85s both;}
@keyframes cafe-rule{0%{opacity:0;transform:scaleX(.4);}100%{opacity:1;transform:none;}}
.cafe-intro-sub{font-family:'Tajawal','Cairo',sans-serif;font-size:12.5px;font-weight:700;letter-spacing:.6px;
  color:rgba(243,214,160,.72);animation:cafe-name-rise .9s ease-out 1.0s both;}

/* ---------- accounts ---------- */
.au-wrap{flex:1;display:flex;flex-direction:column;gap:6px;padding:14px 18px calc(12px + env(safe-area-inset-bottom));overflow-y:auto;width:100%;max-width:600px;margin-inline:auto;}
/* محمد 8:45ص: كل الصفوف 44px والفراغ 6px عشان زرار «العب من غير حساب» يبان من غير سكرول */
.au-wrap .cafe-input{padding:10px 13px;font-size:14.5px;}
.au-wrap .cafe-btn{padding:11px 16px;font-size:15px;}
.au-wrap .au-tabs{padding:4px;margin:0 0 6px;}
.au-wrap .au-tab{padding:7px 0;}
/* البابين تحت في صف واحد: نفس الحاجة في نص المساحة */
.au-doors{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:2px;}
.au-doors > *{width:100% !important;margin-top:0 !important;min-width:0;white-space:nowrap;}
.au-logo{width:60px;height:60px;margin:2px auto 0;display:grid;place-items:center;
  filter:drop-shadow(0 14px 26px rgba(0,0,0,.55));}
.au-logo img{display:block;width:100%;height:100%;object-fit:contain;}
.cg-brand-splash{position:fixed;inset:0;z-index:99998;display:grid;place-items:center;overflow:hidden;
  background:radial-gradient(ellipse at 50% 32%,#28503b 0%,#0c2019 47%,#060e0b 83%);cursor:pointer;
  transition:opacity .3s ease;opacity:1;}
.cg-brand-lockup{grid-area:1/1;display:block;width:min(88vw,560px);height:min(79dvh,570px);object-fit:contain;
  opacity:0;transform:translateY(10px) scale(.94);filter:drop-shadow(0 12px 22px #0009);}
.cg-brand-fallback{grid-area:1/1;font:900 34px Tajawal,system-ui,sans-serif;color:#ffdea0;}
.cg-brand-splash:has(.cg-brand-lockup:not([hidden])).cg-brand-ready .cg-brand-fallback{visibility:hidden;}
.cg-brand-lockup[hidden]{display:none;}
.cg-brand-ready .cg-brand-lockup{opacity:1;transform:none;transition:transform .55s ease,opacity .45s ease;transition-delay:.04s;}
.cg-brand-out{opacity:0;pointer-events:none;}
.cg-wide-mode{border:1px solid #eed3917a;border-radius:8px;padding:6px 9px;background:#2d2111;color:#fff1cf;
  white-space:nowrap;font:800 11px Tajawal,system-ui,sans-serif;cursor:pointer;}
.cg-brand-splash .cg-wide-mode{position:absolute;bottom:calc(18px + env(safe-area-inset-bottom));inset-inline-end:16px;}
.cg-wide-hint{font:700 12px Tajawal,system-ui,sans-serif;color:#ffe4a1;}
.cg-brand-splash .cg-wide-hint{position:absolute;bottom:calc(55px + env(safe-area-inset-bottom));text-align:center;}
.cg-brand-splash.cg-hint-open.cg-brand-out{transition-delay:.6s;}
@media(orientation:landscape){.cg-wide-mode,.cg-wide-hint{display:none;}}

@media(prefers-reduced-motion:reduce){.cg-brand-splash,.cg-brand-ready .cg-brand-lockup{transition:none;}}

.au-title{margin:0;text-align:center;font-family:var(--f-d);font-size:30px;font-weight:800;
  background:linear-gradient(180deg,#FFFFFF,#F3C56A 85%);-webkit-background-clip:text;background-clip:text;color:transparent;}
.au-sub{margin:0;text-align:center;font-size:12.5px;color:#8FA0AE;font-weight:600;line-height:1.8;}
.au-label{font-size:12px;font-weight:800;color:#8FA0AE;margin:6px 2px -4px;}
.au-card{display:flex;align-items:center;gap:12px;padding:13px 14px;border-radius:18px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1B2531,#141C26);color:var(--ink);font-family:inherit;cursor:pointer;text-align:right;
  box-shadow:0 10px 22px rgba(0,0,0,.32);}
.au-card .au-ava{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;font-size:21px;
  background:rgba(243,197,106,.14);border:1px solid rgba(243,197,106,.3);}
.au-card b{font-family:var(--f-d);font-size:16px;font-weight:800;}
.au-card span{display:block;font-size:11px;color:#8FA0AE;font-weight:700;letter-spacing:.5px;direction:ltr;text-align:right;}
.au-new{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:20px;border:1px solid var(--line);
  background:linear-gradient(160deg,#1A2430,#121A23);}
.au-avas{display:flex;gap:8px;flex-wrap:wrap;}
.au-avas button{width:42px;height:42px;border-radius:13px;border:1px solid var(--line);background:rgba(255,255,255,.05);
  font-size:20px;cursor:pointer;color:var(--ink);}
.au-avas button.au-on{border-color:#F3C56A;background:rgba(243,197,106,.2);box-shadow:0 0 0 2px rgba(243,197,106,.25) inset;}
.au-ava,.ava-node{position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%;
  background:radial-gradient(circle at 34% 28%, color-mix(in srgb, var(--ava-tint,#F3C56A) 82%, #fff), color-mix(in srgb, var(--ava-tint,#F3C56A) 42%, #10161F) 72%);
  box-shadow:0 6px 16px rgba(0,0,0,.45), inset 0 2px 6px rgba(255,255,255,.35);}
.au-ava .ava-glyph,.ava-node .ava-glyph{display:flex;color:rgba(12,16,22,.72);}
.au-ava .ava-img,.ava-node .ava-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 32%;transform:scale(1.18) translateY(2%);opacity:0;transition:opacity .15s;}
.au-ava.has-img .ava-glyph,.ava-node.has-img .ava-glyph{display:none;}
.au-ava.has-img .ava-img,.ava-node.has-img .ava-img{opacity:1;}
.av-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:10px 0 4px;}
.ld-ava,.cafe-chip .ava-node{width:26px;height:26px;flex:0 0 26px;border-radius:50%;box-shadow:0 1px 3px rgba(0,0,0,.5);}
.ld-ava .ava-glyph svg,.cafe-chip .ava-node .ava-glyph svg{width:15px;height:15px;}
.mc-wrap{position:relative;margin:6px 0 14px;}
.mc-wrap img{display:block;width:100%;height:auto;}
.mc-svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;}
.mc-name,.mc-coins{position:absolute;display:flex;align-items:center;justify-content:center;box-sizing:border-box;
  font-weight:900;color:#3B2415;transform:rotate(-2.6deg);letter-spacing:.2px;white-space:nowrap;overflow:visible;}
.mc-name{left:15%;width:47%;top:63.5%;height:13%;font-size:14px;padding:0 3%;}
.mc-coins{left:68%;width:24%;top:63%;height:13%;font-size:12px;padding:0 2%;gap:2px;}
.art-hero{display:block;width:100%;border-radius:18px;margin:4px 0 12px;box-shadow:0 14px 34px rgba(0,0,0,.5);}
.art-hero.trophy{max-width:260px;margin-inline:auto;box-shadow:none;filter:drop-shadow(0 18px 26px rgba(0,0,0,.45));}
.st-row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0 6px;}
.st-opt{display:flex;flex-direction:column;gap:4px;align-items:center;padding:14px 8px;border-radius:16px;border:1px solid var(--line);
  background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));color:inherit;font:inherit;}
.st-bar-wrap{position:absolute;left:0;right:0;bottom:0;padding:10px 12px 14px;display:flex;flex-direction:column;align-items:center;gap:8px;
  background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.78) 45%)}
.st-note{font-size:11.5px;font-weight:700;color:#f6e7c8;text-align:center;text-shadow:0 2px 6px #000}
.st-shop{align-self:center;padding:7px 16px;border-radius:10px;border:1px solid rgba(246,214,138,.5);background:rgba(30,20,10,.9);color:#ffe9b8;font-weight:900;font-size:12px}
.st-bar{display:flex;align-items:center;gap:8px;width:100%;max-width:720px;padding:8px;border-radius:18px;
  background:linear-gradient(180deg,#2a1e12,#150e07);border:1px solid rgba(246,214,138,.38);box-shadow:0 14px 30px rgba(0,0,0,.6)}
.st-step{width:44px;height:44px;flex:0 0 44px;border-radius:12px;border:1px solid rgba(120,220,140,.45);
  background:linear-gradient(180deg,#2f7a42,#17472a);color:#dcffe4;font-size:24px;font-weight:900;display:grid;place-items:center;line-height:1}
.st-step[disabled]{opacity:.35}
.st-amount{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;line-height:1.15}
.st-amount b{font-size:clamp(19px,4.2vw,27px);font-weight:900;color:#ffd98a;letter-spacing:.5px}
.st-amount span{font-size:11px;font-weight:700;color:rgba(255,255,255,.62);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.st-clear{height:44px;flex:0 0 auto;padding:0 14px;border-radius:12px;border:1px solid rgba(255,120,120,.45);
  background:linear-gradient(180deg,#6d2020,#3d1010);color:#ffd9d9;font-weight:900;font-size:13px}
.st-start{height:44px;flex:0 0 auto;padding:0 20px;border-radius:12px;border:1px solid rgba(255,255,255,.35);
  background:linear-gradient(180deg,#6ee87a,#1f9c37);color:#08340f;font-weight:900;font-size:15px;display:flex;align-items:center;gap:8px}
.st-start[disabled]{opacity:.5}
.st-opt b{font-size:22px;font-weight:900;color:#FFD98A;}
.st-opt span{font-size:11px;font-weight:700;color:rgba(255,255,255,.6);}
.st-opt.on{border-color:#F3C56A;box-shadow:0 0 0 2px rgba(243,197,106,.35) inset,0 8px 20px rgba(243,197,106,.18);}
.st-opt.on b{color:#FFE7A8;}
.av-cell{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 6px 8px;border-radius:16px;
  border:1px solid var(--line);background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02));color:inherit;font:inherit;}
.av-cell .au-ava{width:54px;height:54px;}
.av-cell .au-ava .ava-glyph svg{width:28px;height:28px;}
.av-cell.on{border-color:#F3C56A;box-shadow:0 0 0 2px rgba(243,197,106,.35) inset, 0 8px 20px rgba(243,197,106,.18);}
.av-cell.lock{opacity:.92;}
.av-cell-name{font-size:11px;font-weight:700;color:rgba(255,255,255,.62);min-height:13px;}
.av-price{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;color:#FFD98A;
  background:rgba(0,0,0,.45);border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:2px 8px;}
.av-lock{position:absolute;top:6px;inset-inline-start:6px;font-size:12px;line-height:1;background:rgba(0,0,0,.55);
  border-radius:999px;padding:3px 5px;border:1px solid rgba(255,255,255,.18);}
.av-on-tag{position:absolute;top:6px;inset-inline-end:6px;font-size:10px;font-weight:800;color:#0B1017;background:#F3C56A;
  border-radius:999px;padding:2px 7px;}
.av-sec{display:flex;align-items:center;gap:8px;margin:14px 0 0;font-size:13px;font-weight:800;color:#FFD98A;letter-spacing:.2px;}
.av-sec:after{content:"";flex:1;height:1px;background:linear-gradient(90deg,rgba(243,197,106,.4),transparent);}
.au-note{font-size:11.5px;color:#6F8394;line-height:1.55;text-align:center;margin:0;}
.au-tabs{display:flex;gap:8px;background:rgba(255,255,255,.05);border:1px solid rgba(243,197,106,.18);border-radius:14px;padding:5px;margin:2px 0 12px;}
.au-tab{flex:1;appearance:none;border:0;background:transparent;color:#9FB2C2;font-family:'IBM Plex Sans Arabic',sans-serif;font-weight:600;font-size:14px;padding:9px 0;border-radius:10px;cursor:pointer;transition:.18s;}
.au-tab.au-on{background:linear-gradient(180deg,#FFE08F,#E3AE44);color:#2A1B04;box-shadow:0 4px 12px rgba(0,0,0,.35);}
.au-err{min-height:0;font-size:12px;color:#F08A7E;text-align:center;margin:0;}
.au-err:empty{display:none;}
.cafe-toast{position:fixed;left:50%;top:74px;transform:translateX(-50%);width:max-content;max-width:min(86vw,560px);z-index:9999;
  background:rgba(18,26,34,.96);color:#F3E7CF;border:1px solid rgba(243,197,106,.35);border-radius:14px;
  padding:11px 16px;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:12.5px;line-height:1.7;text-align:center;
  box-shadow:0 12px 30px rgba(0,0,0,.55);transition:opacity .4s, transform .4s;}
.cafe-toast-out{opacity:0;transform:translateX(-50%) translateY(-8px);}
/* while a notice is up the lobby's cards make room for it, so nothing is ever covered */
body.cafe-toast-on .cafe-lobby .lb-row{margin-top:calc(var(--toast-h,44px) + 10px)}
body.cafe-ov-on .cafe-toast{top:auto;bottom:20px;}
@media (orientation:landscape){ .cafe-lobby .lb-row{transition:margin-top .16s ease} }

.pf-id{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;border-radius:14px;
  background:rgba(243,197,106,.1);border:1px solid rgba(243,197,106,.32);margin-bottom:10px;}
.pf-id b{font-family:var(--f-d);font-size:17px;letter-spacing:1.5px;direction:ltr;color:#FFE2A8;}
.pf-row{display:flex;align-items:center;justify-content:space-between;padding:11px 4px;border-bottom:1px solid var(--line);font-size:13.5px;}
.pf-row:last-child{border-bottom:0;}
.pf-row span{color:#8FA0AE;font-weight:700;}
.pf-row b{font-family:var(--f-d);font-weight:800;font-size:15px;}

/* ---------- photoreal cover backgrounds ---------- */
.cv-cover.cv-photo{position:relative;background-size:cover;background-position:center center;background-repeat:no-repeat;background-color:#0A0F16;}
.cv-cover.cv-photo::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;
  background:radial-gradient(120% 46% at 50% 104%,color-mix(in srgb,var(--acc,#F3C56A) 22%,transparent) 0%,transparent 64%),
  linear-gradient(180deg,rgba(6,9,13,.74) 0%,rgba(6,9,13,.30) 12%,rgba(6,9,13,.06) 25%,rgba(6,9,13,.42) 33%,rgba(6,9,13,.80) 40%,rgba(6,9,13,.92) 46%,rgba(6,9,13,.94) 54%,rgba(6,9,13,.96) 70%,rgba(6,9,13,.98) 100%);}
.cv-cover.cv-photo > *{position:relative;z-index:1;}
.cv-cover.cv-photo .cv-art{display:none;}
.cv-cover.cv-photo .cv-title{margin-top:auto;background:none;-webkit-background-clip:border-box;background-clip:border-box;-webkit-text-fill-color:color-mix(in srgb,var(--acc,#F3C56A) 34%,#FFF6E4);color:color-mix(in srgb,var(--acc,#F3C56A) 34%,#FFF6E4);letter-spacing:.5px;text-shadow:0 1px 2px rgba(0,0,0,.95),0 6px 18px rgba(0,0,0,.9),0 14px 44px rgba(0,0,0,.8);}
.cv-cover.cv-photo .cv-tag{color:#D9E2EA;text-shadow:0 2px 12px rgba(0,0,0,.85);}
.cv-cover.cv-photo .cv-mode{background:linear-gradient(160deg,rgba(24,32,43,.88),rgba(11,16,23,.92));
  border-color:rgba(255,255,255,.14);
  box-shadow:0 14px 30px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.07);}
.cv-cover.cv-photo .cv-mode.cv-primary{background:linear-gradient(160deg,color-mix(in srgb,var(--acc,#F3C56A) 72%,#fff),color-mix(in srgb,var(--acc,#F3C56A) 88%,#000));color:#20140A;
  border-color:color-mix(in srgb,var(--acc,#F3C56A) 62%,#fff);box-shadow:0 16px 34px color-mix(in srgb,var(--acc,#F3C56A) 26%,transparent),inset 0 1px 0 rgba(255,255,255,.5);}
.cv-cover.cv-photo .cv-mode.cv-primary .cv-mode-ico{background:rgba(42,27,4,.14);color:#2A1B04;}
.cv-cover.cv-photo .cv-mode.cv-primary .cv-mode-sub{color:#43300F;font-weight:700;}
.cv-cover.cv-photo .cv-foot{margin-top:12px;color:#AEbcc9;text-shadow:0 2px 10px rgba(0,0,0,.85);}
.cv-cover.cv-photo .cv-seg{background:rgba(6,9,13,.88);border-color:rgba(255,255,255,.15);}
.cv-cover.cv-photo .cv-label{color:#C8D3DD;text-shadow:0 2px 10px rgba(0,0,0,.85);}
.cv-cover.cv-photo .cv-chip,.cv-cover.cv-photo .cafe-icon{background:rgba(9,13,19,.6);
}
/* ---------- buying coins ---------- */
.cn-list{display:flex;flex-direction:column;gap:8px;margin:6px 0 4px;}
/* a package row: the coin, the amount, the price, and the ask button on one line */
.cn-list .cn-card{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;padding:8px 12px;}
.cn-list .cn-card .cn-coin{flex:0 0 auto;}
.cn-list .cn-card .cn-amt{flex:1 1 auto;min-width:0;text-align:start;margin:0;}
.cn-list .cn-card .cn-amt b{font-size:15px;}
.cn-list .cn-card .cn-price{flex:0 0 auto;margin:0;font-size:13px;}
.cn-list .cn-card .cn-go{flex:0 0 auto;margin:0;min-width:74px;}
.cn-row{display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:16px;border:1px solid rgba(243,197,106,.32);
  background:linear-gradient(180deg,rgba(32,24,14,.95),rgba(18,13,8,.95));}
.cn-row.cn-on{border-color:#F3C56A;box-shadow:0 0 0 1px rgba(243,197,106,.45),0 10px 22px rgba(0,0,0,.4);}
.cn-amt{display:flex;flex-direction:column;line-height:1.15;}
.cn-amt b{font-family:var(--f-d);font-size:19px;color:#FFE2A8;}
.cn-amt span{font-size:11.5px;color:#9FB0BD;font-weight:700;}
.cn-price{margin-inline-start:auto;font-size:13px;font-weight:800;color:#EAD7A8;white-space:nowrap;}
.cn-go{flex:0 0 auto;border:0;border-radius:12px;padding:9px 14px;font-family:inherit;font-size:13px;font-weight:900;
  color:#2A1B04;cursor:pointer;
  background:linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 48%),
             linear-gradient(180deg,#FBF085,#E7C04D 54%,#A9761B);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(92,58,10,.55),0 5px 12px rgba(224,172,66,.32);}
.cn-go:disabled{opacity:.55;}
.cn-pend{display:flex;flex-direction:column;gap:4px;padding:9px 12px;border-radius:13px;background:rgba(255,255,255,.05);
  border:1px solid var(--line);font-size:12.5px;color:#C9D6E0;}
.cn-pend b{color:#FFE2A8;font-size:13px;}
.cn-pend.cn-wait b{color:#F3C56A;}
.cn-pend.cn-ok b{color:#7FE0A6;}
.cn-pend.cn-no b{color:#F09A9A;}
.cn-pay{margin:6px 0;padding:10px 12px;border-radius:13px;border:1px dashed rgba(243,197,106,.5);
  background:rgba(243,197,106,.07);font-size:12.5px;color:#F2E4C4;display:flex;flex-direction:column;gap:5px;}
.cn-pay b{color:#FFE2A8;letter-spacing:.5px;}
.sh-buy{margin:10px 0 2px;padding:13px 14px;border-radius:18px;border:1px solid #F3C56A;
  background:linear-gradient(180deg,rgba(58,42,18,.98),rgba(28,20,10,.98));box-shadow:0 12px 26px rgba(0,0,0,.45);}
.sh-buy-t{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:8px;}
.sh-buy-t b{font-family:var(--f-d);font-size:19px;color:#FFE2A8;}
.sh-buy-t span{font-size:14px;font-weight:900;color:#F3C56A;}
.sh-buy .cn-pay{margin:0 0 10px;}
.cn-methods{display:flex;flex-wrap:wrap;gap:7px;padding:2px 0 6px;}
.cn-method{flex:0 0 auto;display:flex;align-items:center;gap:6px;border-radius:12px;padding:8px 11px;
  border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#E7DCC6;
  font-family:inherit;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap;}
.cn-method.on{border-color:#F3C56A;background:rgba(243,197,106,.16);color:#FFE7B6;}
.cn-mdot{display:grid;place-items:center;width:22px;height:22px;border-radius:7px;font-size:9.5px;font-weight:900;
  color:#fff;background:linear-gradient(160deg,#8a8f96,#5b6169);letter-spacing:.3px;}
.cn-method.on .cn-mdot{background:linear-gradient(160deg,#FFD98A,#E0AC42);color:#2A1B04;}
.cn-numline{display:flex;flex-direction:column;gap:3px;margin-top:6px;}
.cn-numlab{font-size:11px;font-weight:800;color:#B9C8D4;}
.cn-numrow{display:flex;align-items:center;gap:8px;}
.cn-num{font-family:var(--f-d);font-size:19px;letter-spacing:1px;color:#FFE7B6;direction:ltr;font-variant-numeric:tabular-nums;}
.cn-copy{border:1px solid rgba(243,197,106,.5);background:rgba(243,197,106,.12);color:#FFE7B6;border-radius:9px;
  padding:4px 9px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer;}
.cn-paynote{font-size:11.5px;color:#C9D6E0;line-height:1.6;}
.cn-track{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;padding:6px 2px 10px;scrollbar-width:none;}
.cn-track::-webkit-scrollbar{display:none;}
.cn-card{flex:0 0 132px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:6px;
  padding:12px 10px 10px;border-radius:18px;border:1px solid rgba(243,197,106,.45);cursor:pointer;
  background:linear-gradient(180deg,rgba(20,14,28,.88),rgba(9,6,16,.94));
  box-shadow:inset 0 1px 0 rgba(255,236,180,.4),0 10px 22px rgba(0,0,0,.45);}
.cn-card.cn-on{border-color:#F3C56A;box-shadow:0 0 0 1px rgba(243,197,106,.5),0 10px 22px rgba(0,0,0,.45);}
.cn-coin{display:block;object-fit:contain;filter:drop-shadow(0 6px 10px rgba(0,0,0,.5));}
.cn-card .cn-amt{align-items:center;}
.cn-card .cn-amt b{font-size:16px;}
.cn-card .cn-price{margin-inline-start:0;font-size:12px;}
.cn-card .cn-go{width:100%;padding:8px 0;font-size:12.5px;}
.sh-msg{margin:8px 0 0;padding:9px 12px;border-radius:12px;background:rgba(243,197,106,.12);
  border:1px solid rgba(243,197,106,.4);font-size:12.5px;font-weight:800;color:#FFE7B6;line-height:1.6;}
.cn-sec{font-size:12.5px;font-weight:900;color:#B9C8D4;margin:12px 0 2px;}
.vs-table{display:flex;flex-direction:column;gap:7px;margin:9px 0 6px;}
.vs-row{display:grid;grid-template-columns:minmax(58px,.9fr) minmax(76px,1.05fr) minmax(76px,1.05fr);align-items:center;gap:8px;
  padding:9px 12px;border-radius:13px;background:rgba(255,255,255,.05);border:1px solid rgba(243,197,106,.18);
  font-size:13.5px;font-weight:800;color:#EFE3CB;}
.vs-row span{text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap;}
.vs-row span:first-child{text-align:start;font-family:var(--f-d);font-size:15px;color:#FFE2A8;letter-spacing:.4px;}
.vs-row:nth-child(odd){background:rgba(255,255,255,.032);}
.vs-head{background:transparent;border:0;padding:0 12px 2px;color:#B9C8D4;font-size:11.5px;font-weight:900;}
.vs-head b{text-align:center;font-size:11.5px;color:#B9C8D4;}
.vs-head b:first-child{text-align:start;}
.vp-track{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:8px 6px 6px;scroll-padding-inline-start:6px;
  -webkit-overflow-scrolling:touch;scrollbar-width:none;}
.vp-track::-webkit-scrollbar{display:none;}
/* a phone on its side is 390px tall: the level card is taller than that, so on short
   screens the card shrinks to fit the window and scrolls inside itself instead of
   running off the bottom of the sheet */
@media (max-height:480px){
  /* one column instead of a sideways carousel: a horizontal scroller swallows the
     vertical swipe, so the sheet could not be scrolled and the card looked cut */
  .vp-track{flex-direction:column;height:auto;overflow:visible;scroll-snap-type:none;padding:6px 6px 4px;gap:12px}
  .vp-card{flex:0 0 auto;width:100%;overflow:visible;padding:10px 12px 12px;gap:4px}
  /* one column, so the sideways arrows and dots would do nothing */
  .vp-nav{display:none!important}
  .vpb2-badge{width:60px;height:60px;margin:0 auto 3px}
  .vpb2-badge-n{font-size:17px}
  .vpb2-frame{width:72px;height:72px;margin:0 auto 6px;padding:4px}
  .vpb2-sub{font-size:10px;margin-bottom:1px}
  .vpb2-metalname{font-size:11px;margin-bottom:6px}
  .vpb2-nums{gap:5px;margin:2px 0 6px}
  .vpb2-num{padding:6px 4px 5px;border-radius:10px}
  .vpb2-num b{font-size:12.5px}
  .vpb2-num span{font-size:9px;margin-top:2px}
  .vpb2-feats{gap:5px;margin-bottom:8px}
  .vpb2-feat{padding:6px 8px;font-size:11px;border-radius:10px}
  .vpb2-ico{width:17px;height:17px}
}
.vp-card{flex:0 0 min(64%,300px);scroll-snap-align:start;display:flex;flex-direction:column;gap:6px;
  padding:11px 12px 10px;border-radius:20px;border:1px solid rgba(243,197,106,.45);
  background:linear-gradient(180deg,rgba(18,12,26,.86),rgba(8,5,14,.92));
  box-shadow:inset 0 1px 0 rgba(255,236,180,.5),inset 0 -2px 0 rgba(90,58,10,.5),
             0 12px 26px rgba(0,0,0,.5),0 0 26px rgba(255,196,90,.14);}
.vp-crown{width:34px;height:34px;color:#F3C56A;align-self:center;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6));}
.vp-crown svg{width:100%;height:100%;display:block;}
.vp-name{text-align:center;font-family:var(--f-d);font-size:20px;letter-spacing:.5px;
  background:linear-gradient(180deg,#FFF3C9,#FFD964 55%,#C98A18);-webkit-background-clip:text;background-clip:text;
  -webkit-text-fill-color:transparent;filter:drop-shadow(0 2px 0 #5b3304);}
.vp-line{display:flex;align-items:center;gap:8px;justify-content:center;font-size:13.5px;font-weight:900;color:#FFE2A8;}
.vp-ico{width:18px;height:18px;border-radius:50%;flex:0 0 auto;display:inline-block;}
.vp-ico-star{background:radial-gradient(circle at 40% 35%,#FFF0BC,#E0AC42 70%);box-shadow:inset 0 0 0 2px #8a5f12;}
.vp-ico-gift{background:linear-gradient(180deg,#FF9A8B,#D8453A);border-radius:4px;box-shadow:inset 0 -6px 0 rgba(0,0,0,.18);}
.vp-feats{display:flex;flex-direction:column;gap:5px;margin-top:2px;}
.vp-perks{display:flex;flex-direction:column;gap:4px;margin-top:2px}
.vp-perk{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;color:#FFE7B6}
.vp-perk-ico{width:14px;height:14px;border-radius:50%;display:grid;place-items:center;flex:0 0 auto;
  font-size:9px;font-weight:900;color:#2A1B04;
  background:radial-gradient(circle at 40% 35%,#FFF0BC,#E0AC42 72%);box-shadow:inset 0 0 0 1px #8a5f12}
.vp-note{font-size:10.5px;color:#B9A98C;text-align:center;line-height:1.5;margin-top:2px}
.vp-feat{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 9px;border-radius:10px;
  background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07);font-size:12px;}
.vp-feat b{color:#C9D6E0;font-weight:800;}
.vp-feat span{color:#FFE7B6;font-weight:900;}
.vp-buy{margin-top:auto;border:0;border-radius:14px;padding:9px;font-family:inherit;font-size:14px;font-weight:900;
  color:#2A1B04;cursor:pointer;
  background:linear-gradient(180deg,rgba(255,255,255,.55) 0%,rgba(255,255,255,0) 48%),
             linear-gradient(180deg,#FBF085,#E7C04D 54%,#A9761B);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -2px 0 rgba(92,58,10,.55),0 6px 14px rgba(224,172,66,.35);}
.vp-nav{display:flex;align-items:center;justify-content:center;gap:12px;margin:6px 0 2px;}
.vp-arrow{width:36px;height:36px;border-radius:50%;border:1px solid rgba(243,197,106,.5);background:rgba(0,0,0,.4);
  color:#F3C56A;font-size:20px;font-weight:900;line-height:1;cursor:pointer;}
.vp-dots{display:flex;align-items:center;gap:5px;}
.vp-dot{width:6px;height:6px;border-radius:50%;background:rgba(243,197,106,.35);display:block;}
.vp-dot.on{width:16px;border-radius:3px;background:#F3C56A;}
.vs-card{display:flex;flex-direction:column;gap:6px;padding:11px 13px;border-radius:16px;
  border:1px solid rgba(243,197,106,.3);background:linear-gradient(180deg,rgba(32,24,14,.95),rgba(18,13,8,.95));}
.vs-top{display:flex;align-items:center;justify-content:space-between;gap:8px;}
.vs-top b{font-family:var(--f-d);font-size:17px;color:#FFE2A8;letter-spacing:.4px;}
.vs-tag{font-size:10.5px;font-weight:900;color:#2A1B04;background:linear-gradient(180deg,#FFD98A,#E0AC42);
  border-radius:999px;padding:2px 9px;}
.vs-perks{font-size:12.5px;color:#C9D6E0;line-height:1.5;}
.vs-price{font-size:12px;font-weight:800;color:#EAD7A8;}
.ad-field{display:flex;flex-direction:column;gap:5px;margin:7px 0;}
.ad-lab{font-size:12px;font-weight:800;color:#B9C8D4;}
.ad-inp{width:100%;box-sizing:border-box;border-radius:12px;border:1px solid rgba(255,255,255,.16);
  background:rgba(255,255,255,.06);color:#F4EAD6;font-family:inherit;font-size:14px;padding:10px 12px;}
.ad-inp::placeholder{color:#7C8A96;}
.ad-add{display:flex;flex-direction:column;gap:6px;margin:8px 0 6px;}

`;

function injectStyles(){
  if (!document.getElementById('cafe-fonts')){
    var f = document.createElement('style'); f.id = 'cafe-fonts'; f.textContent = FONT_CSS; document.head.appendChild(f);
  }
  if (document.getElementById('cafe-styles')) return;
  var s = document.createElement('style');
  s.id = 'cafe-styles';
  s.textContent = CSS;
  document.head.appendChild(s);
}
function el(tag, cls, text){
  var n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
/* a write that throws means the setting the player just changed is gone the next
   time he opens the app, so it is reported rather than swallowed: true on a write
   that landed, false on one that did not */
function store(key, val){
  try{
    if (val === undefined){ var v = window.localStorage.getItem(key); return v === null ? null : JSON.parse(v); }
    window.localStorage.setItem(key, JSON.stringify(val));
    return true;
  }catch(e){ if (window.CafeWarn) CafeWarn('save ' + key, e); return false; }
}

var ICO = {
  coin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.2" fill="url(#cg)" stroke="#C9942F" stroke-width="1.6"/><circle cx="12" cy="12" r="4.6" stroke="#B8842A" stroke-width="1.5"/><defs><linearGradient id="cg" x1="4" y1="3" x2="20" y2="21"><stop stop-color="#FFE6AE"/><stop offset="1" stop-color="#E7B453"/></linearGradient></defs></svg>',
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.07A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.07A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6h.07A1.7 1.7 0 0 0 10 3.04V3a2 2 0 1 1 4 0v.07A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.07a1.7 1.7 0 0 0 1.56 1H21a2 2 0 1 1 0 4h-.07a1.7 1.7 0 0 0-1.53 1z"/></svg>',
  dice: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" stroke="none"/></svg>',
  checker: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/></svg>',
  pool: '<svg width="26" height="26" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="currentColor" opacity=".85"/><circle cx="12" cy="12" r="3.2" fill="#0E141C"/></svg>',
  card: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="6.5" y="3.5" width="11" height="17" rx="2.6"/><circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none"/></svg>',
  spade: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3.4c3 3.6 5.8 5.9 5.8 8.7a3.9 3.9 0 0 1-5.8 3.3 3.9 3.9 0 0 1-5.8-3.3c0-2.8 2.8-5.1 5.8-8.7z"/><path d="M10.6 17.9h2.8l-.6 2.7h-1.6z"/></svg>',
  balls: '<svg width="26" height="26" viewBox="0 0 24 24"><circle cx="9" cy="7.5" r="3.1" fill="currentColor"/><circle cx="15" cy="12" r="3.1" fill="currentColor" opacity=".65"/><circle cx="9" cy="16.5" r="3.1" fill="currentColor" opacity=".4"/></svg>',
  balloon: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><ellipse cx="12" cy="9" rx="5.8" ry="6.6"/><path d="M12 15.6v5.2"/></svg>',
  basket: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4.5 9.5h15l-1.8 10H6.3z"/><path d="M8.5 9.5 12 3.8l3.5 5.7"/></svg>',
  rocket: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 2.8c3.2 2.6 4.6 5.9 4.6 9.1 0 2-.6 3.7-1.6 5.1H9c-1-1.4-1.6-3.1-1.6-5.1 0-3.2 1.4-6.5 4.6-9.1z"/><circle cx="12" cy="9.6" r="1.9"/><path d="M9.2 17.2 6.6 20l2.9-.6M14.8 17.2 17.4 20l-2.9-.6"/></svg>',
  domino: '<svg width="54" height="68" viewBox="0 0 54 68"><rect x="1.5" y="1.5" width="51" height="65" rx="11" fill="#FCFBF6" stroke="#E3DCC9" stroke-width="2"/><line x1="8" y1="34" x2="46" y2="34" stroke="#DED6C1" stroke-width="2"/><g fill="#1B2230"><circle cx="17" cy="13" r="4"/><circle cx="27" cy="13" r="4"/><circle cx="37" cy="13" r="4"/><circle cx="17" cy="23" r="4"/><circle cx="27" cy="23" r="4"/><circle cx="37" cy="23" r="4"/><circle cx="17" cy="45" r="4"/><circle cx="37" cy="45" r="4"/><circle cx="17" cy="55" r="4"/><circle cx="37" cy="55" r="4"/></g></svg>'
};

var COINS_KEY = 'cafe-coins';
var DAILY_AMOUNT = 100;
/* no outside payment route lives here: buying coins goes through CafePurchase */
var DAILY_KEY = 'cafe-coins-day';
var DEVICE_KEY = 'cafe-device-id';
function todayKey(){
  var d = new Date();
  return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate();
}
function deviceId(){
  var id = store(DEVICE_KEY);
  if (!id){
    id = 'CAFE-' + Math.random().toString(36).slice(2,6).toUpperCase() + Math.random().toString(36).slice(2,4).toUpperCase();
    store(DEVICE_KEY, id);
  }
  return id;
}
/* the balance a new player starts with, on the device and on the server alike */
var STARTING_COINS = 1000000;
var Coins = {
  /* quiet: the launch claim must not open a sheet on top of the lobby — the weekly
     card belongs to the player tapping the daily box, not to every app open */
  claimDaily: function(opts){
    if (window.CafeCoins && window.CafeCoins.ready() && window.CafeBackend && window.CafeBackend.signedIn()){
      window.CafeCoins.dailyGift().then(function(r){
        if (r && r.granted) showDaily(r.granted, r.vip_bonus_pct);
        refreshWallet();
      }).catch(function(e){
        var m = String((e && e.message) || '');
        if (/already_claimed_today/.test(m)) {
          notice('خدت هدية النهاردة، تعالا بكرة');
          if (!(opts && opts.quiet)) { try { showWeeklyGift(); } catch(e3){} }
        }
        else notice(m || 'مش قادر أخد الهدية دلوقتي');
      });
      return 0;
    }
    if (!Profile.id()) return 0;
    var dkey = DAILY_KEY + ':' + Profile.id();
    var last = store(dkey), today = todayKey();
    if (last === today) return 0;
    store(dkey, today);
    this.add(DAILY_AMOUNT);
    return DAILY_AMOUNT;
  },
  deviceId: deviceId,
  serverReady: function(){ return !!(window.CafeBackend && window.CafeBackend.signedIn()); },
  balance: function(){
    /* the server's number, cached from its last answer. there is no local ledger: with
       no server answer the number is unknown, and an unknown balance never pays a spin */
    if (this.serverReady()){
      var st = window.CafeBackend.state();
      var sc = st && st.player ? st.player.coins : null;
      if (typeof sc === 'number' && !isNaN(sc)) return sc;
    }
    var key = coinsKey(), v = store(key);
    if (typeof v !== 'number' || isNaN(v)){
      var seed = null;
      try {
        var st = window.CafeBackend && window.CafeBackend.state ? window.CafeBackend.state() : null;
        if (st && st.player && typeof st.player.coins === 'number' && st.player.coins > 0) seed = st.player.coins;
      } catch(e){}
      if (seed == null){ var legacy = store(COINS_KEY); seed = (typeof legacy === 'number' && !isNaN(legacy)) ? legacy : 1000000; }
      v = seed;
      store(key, v);
    }
    return v;
  },
  /* the server is a mirror, not the gate: push the number and never wait on it */
  push: function(){
    var n = this.balance();
    try {
      if (window.CafeBackend && window.CafeBackend.signedIn && window.CafeBackend.signedIn() && window.CafeBackend.setBalance)
        window.CafeBackend.setBalance(n);
    } catch(e){}
  },
  set: function(v){
    var n = Math.max(0, Math.round(v));
    if (this.serverReady()){
      /* signed in: the number is the server's, so this only mirrors the last answer */
      try { if (window.CafeBackend && CafeBackend.setBalance) CafeBackend.setBalance(n); } catch(e){}
      refreshWallet();
      return;
    }
    store(coinsKey(), n);
    if (Profile.id()) Profile.update({ coins: n });
    refreshWallet();
  },
  add: function(n){
    if (this.serverReady()){
      if (window.CafeCoins && window.CafeCoins.ready()) return;   // the coin function owns the change
      notice('الكوينز بقت على السيرفر. الجوايز هتشتغل أول ما الخدمة تتفعّل.');
      return;
    }
    this.set(this.balance() + n);
  },
  can: function(n){ return this.balance() >= n; },
  topupUrl: function(){ return null; }
};
/* the games live in their own files and settle their own rounds: the wallet has to be
   reachable from there, or a spin cannot move a coin */
try { window.Coins = Coins; } catch(e){}


/* ---------------- local player accounts ---------------- */
var PROFILE_KEY = 'cafe-profile', PROFILES_KEY = 'cafe-profiles';
function profileList(){ var v = store(PROFILES_KEY); return Array.isArray(v) ? v : []; }
function saveProfileList(list){ store(PROFILES_KEY, list); }
function newPlayerId(){
  var taken = profileList().map(function(p){ return String(p.id); });
  for (var attempt = 0; attempt < 40; attempt++){
    var n = String(Math.floor(100000000 + Math.random() * 900000000));
    if (taken.indexOf(n) < 0) return n;
  }
  return String(Date.now()).slice(-9);
}
function isNumericId(id){ return /^[0-9]{8,9}$/.test(String(id || '')); }
function migrateProfiles(){
  var list = profileList(), changed = false;
  list = list.map(function(p){
    if (isNumericId(p.id)) return p;
    var oldId = p.id, newId = newPlayerId();
    var bal = store('cafe-coins:' + oldId);
    if (typeof bal === 'number' && !isNaN(bal)) store('cafe-coins:' + newId, bal);
    var day = store(DAILY_KEY + ':' + oldId);
    if (day) store(DAILY_KEY + ':' + newId, day);
    p.id = newId; changed = true;
    return p;
  });
  if (changed) saveProfileList(list);
  var cur = store(PROFILE_KEY);
  if (cur && !isNumericId(cur.id)){
    var match = list.filter(function(x){ return x.name === cur.name; })[0];
    if (match) store(PROFILE_KEY, match);
  }
}
/* 16 characters: the first 8 free, the last 8 unlock with coins.
   `file` is the drop-in slot: put a%02d.jpg in avatars/ and it replaces the glyph.
   Prices and ownership are server-side (shop items keyed avatar:<id>); nothing here grants one. */
var AVATARS = [
  { id:'cup', n:1, file:'avatars/a01.jpg', price:0, tint:'#F3C56A', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 9h2.5a2.5 2.5 0 0 1 0 5H16"/><path d="M7 4.5c0-1 1-1.5 1-2.5M11 4.5c0-1 1-1.5 1-2.5"/></svg>' },
  { id:'die', n:2, file:'avatars/a02.jpg', price:0, tint:'#2FE39A', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/></svg>' },
  { id:'domino', n:3, file:'avatars/a03.jpg', price:0, tint:'#FF8A3D', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="M6 12h12"/><circle cx="10" cy="7.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="14" cy="7.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="10" cy="16.5" r="1.2" fill="currentColor" stroke="none"/></svg>' },
  { id:'star', n:4, file:'avatars/a04.jpg', price:0, tint:'#FFC93C', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'moon', n:5, file:'avatars/a05.jpg', price:0, tint:'#8FB8FF', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15.5 2.5a9.5 9.5 0 1 0 6 17.3A8 8 0 0 1 15.5 2.5z" fill="currentColor" stroke="none"/></svg>' },
  { id:'crown', n:6, file:'avatars/a06.jpg', price:0, tint:'#C86BFF', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-1.4-9-4.6 3.4L12 5.5 9 12.4 4.4 9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'ball', n:7, file:'avatars/a07.jpg', price:0, tint:'#5AD2E8', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M3.5 12h17"/></svg>' },
  { id:'heart', n:8, file:'avatars/a08.jpg', price:0, tint:'#FF6F91', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0 1 12 8.2a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/></svg>' },
  { id:'p1', n:9, file:'avatars/a09.jpg', price:300, tint:'#FFB020', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-1.4-9-4.6 3.4L12 5.5 9 12.4 4.4 9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p2', n:10, file:'avatars/a10.jpg', price:300, tint:'#2FE39A', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p3', n:11, file:'avatars/a11.jpg', price:300, tint:'#4FC3F7', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-1.4-9-4.6 3.4L12 5.5 9 12.4 4.4 9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p4', n:12, file:'avatars/a12.jpg', price:600, tint:'#C86BFF', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p5', n:13, file:'avatars/a13.jpg', price:600, tint:'#FF7A59', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-1.4-9-4.6 3.4L12 5.5 9 12.4 4.4 9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p6', n:14, file:'avatars/a14.jpg', price:600, tint:'#F3C56A', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p7', n:15, file:'avatars/a15.jpg', price:1200, tint:'#FF4D6D', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18h18l-1.4-9-4.6 3.4L12 5.5 9 12.4 4.4 9z" fill="currentColor" stroke="none"/></svg>' },
  { id:'p8', n:16, file:'avatars/a16.jpg', price:1200, tint:'#9C6BFF', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5 6.1 20.6l1.2-6.5L2.5 9.5l6.6-.9z" fill="currentColor" stroke="none"/></svg>' }
];
function avatarEntry(id){
  return AVATARS.filter(function(x){ return x.id === id; })[0] || AVATARS[0];
}
function avatarSvg(id){
  var a = avatarEntry(id);
  return a.svg.replace('<svg ', '<svg width="24" height="24" ');
}
function avatarNode(id, cls, size){
  var a = avatarEntry(id);
  var n = el('div', cls || 'au-ava');
  n.style.setProperty('--ava-tint', a.tint);
  if (size) n.setAttribute('data-size', size);
  var g = el('span','ava-glyph'); g.innerHTML = avatarSvg(a.id);
  n.appendChild(g);
  if (a.file){
    var img = document.createElement('img');
    img.className = 'ava-img'; img.alt = '';
    img.addEventListener('load', function(){ n.classList.add('has-img'); });
    img.src = a.file;
    n.appendChild(img);
  }
  return n;
}
function avatarBox(id, cls){ return avatarNode(id, cls); }
window.CafeAvatar = {
  list: function(){ return AVATARS.slice(); },
  get: avatarEntry,
  node: avatarNode,
  current: function(){ var p = Profile.current(); return avatarEntry(p ? p.avatar : 'cup'); }
};
var Profile = {
  adopt: function(row){
    if (!row) return null;
    var p = { id: String(row.player_no || row.player_code || ''), uuid: row.id,
      name: row.display_name || 'لاعب القهوة', avatar: row.avatar || 'cup',
      coins: (typeof row.coins === 'number' ? row.coins : 0), server: true, games: {} };
    var prev = this.current();
    if (prev && prev.games) p.games = prev.games;
    store(PROFILE_KEY, p);
    var list = profileList().filter(function(x){ return x.uuid !== p.uuid; });
    list.push(p); saveProfileList(list);
    return p;
  },
  current: function(){ var p = store(PROFILE_KEY); return (p && p.id) ? p : null; },
  id: function(){ var p = this.current(); return p ? p.id : null; },
  all: profileList,
  create: function(name, avatar){
    var p = { id: newPlayerId(), name: (name || '').trim() || 'لاعب القهوة', avatar: avatar || '☕',
      created: Date.now(), games: {}, coins: STARTING_COINS };
    var list = profileList(); list.push(p); saveProfileList(list);
    store(PROFILE_KEY, p);
    store('cafe-coins:' + p.id, p.coins);
    return p;
  },
  signIn: function(id){
    var p = profileList().filter(function(x){ return x.id === id; })[0];
    if (!p) return null;
    store(PROFILE_KEY, p);
    return p;
  },
  signOut: function(){ store(PROFILE_KEY, null); },
  update: function(patch){
    var p = this.current(); if (!p) return null;
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) p[k] = patch[k];
    store(PROFILE_KEY, p);
    saveProfileList(profileList().map(function(x){ return x.id === p.id ? p : x; }));
    return p;
  },
  addCoinsTo: function(id, n){
    var p = profileList().filter(function(x){ return x.id === id; })[0];
    if (!p) return null;
    var cur = store('cafe-coins:' + id); if (typeof cur !== 'number' || isNaN(cur)) cur = 500;
    var next = Math.max(0, Math.round(cur + n));
    store('cafe-coins:' + id, next);
    var cur2 = this.current();
    if (cur2 && cur2.id === id){ p.coins = next; this.update({ coins: next }); refreshWallet(); }
    else { p.coins = next; saveProfileList(profileList().map(function(x){ return x.id === id ? p : x; })); }
    return next;
  },
  record: function(gameId, outcome){
    var p = this.current(); if (!p) return;
    var games = p.games || {};
    var s = games[gameId] || { played: 0, won: 0, drawn: 0, streak: 0, best: 0 };
    var win = (outcome === true || outcome === 'win');
    var draw = (outcome === 'draw');
    s.played = (s.played || 0) + 1;
    if (win) s.won = (s.won || 0) + 1;
    if (draw) s.drawn = (s.drawn || 0) + 1;
    s.streak = win ? ((s.streak || 0) + 1) : 0;
    s.best = Math.max(s.best || 0, s.streak);
    games[gameId] = s;
    this.update({ games: games });
  }
};
function coinsKey(){
  var id = Profile.id();
  return id ? 'cafe-coins:' + id : COINS_KEY;
}

var GAMES = [];
var ROADMAP = [
  {id:'ludo', name:'لودو', icon:ICO.dice},
  {id:'backgammon', name:'طاولة', icon:ICO.checker},
  {id:'pool', name:'بلياردو', icon:ICO.pool},
  {id:'uno', name:'أونو', icon:ICO.card},
  {id:'solitaire', name:'سوليتير', icon:ICO.spade},
  {id:'ballsort', name:'ترتيب الكور', icon:ICO.balls},
  {id:'balloon', name:'بالون ماستر', icon:ICO.balloon},
  {id:'itemsort', name:'ترتيب الأغراض', icon:ICO.basket},
  {id:'rocket', name:'لعبة الصاروخ', icon:ICO.rocket}
];

var S = { root:null, homeEl:null, hostEl:null, current:null, overlay:null, settings:{sound:true} };

function register(def){ GAMES.push(def); if (S.root) renderHome(); }

/* modules can send the player to another game by id (hall -> a cabinet) */
/* every catch that wraps something the player can see must either log or surface a
   state; this is the log half, and it keeps a short breadcrumb so a test can read
   what the interface swallowed instead of guessing */
window.__cafeErrors = window.__cafeErrors || [];
window.CafeWarn = function(where, e){
  var msg = (e && (e.message || e.toString && e.toString())) || 'unknown';
  try {
    console.warn('[cafe] ' + where + ': ' + msg);
    window.__cafeErrors.push({ where: where, msg: String(msg), at: Date.now() });
    if (window.__cafeErrors.length > 40) window.__cafeErrors.shift();
  } catch(_){}
};

window.CafeGames = window.CafeGames || {};
window.CafeGames.openGameById = function(id){
  for (var i=0;i<GAMES.length;i++) if (GAMES[i].id === id){ openGame(GAMES[i]); return true; }
  return false;
};

function recordResult(game, outcome){
  try { Profile.record(game, outcome); } catch(e){}
}

/* ---------------- entry stake (coins are server-owned) ---------------- */
/* the entry ladder is the server's own list (settings.stake_ladder). it used to be
   three rungs with a 75 in it that the server has never accepted, so the bar offered
   a stake the match would then refuse. */
var STAKE_KEY = 'cg.stake.v1', BONUS_PCT = 50;
var STAKE_OPTIONS = (function(){
  var d = [50,100,200,300,500,1000,2000,3000,5000,10000,20000,30000,50000,100000];
  try {
    var l = window.CAFE_STAKE_LADDER;
    if (Array.isArray(l) && l.length > 2){
      var a = l.map(Number).filter(function(x){ return isFinite(x) && x > 0; });
      a.sort(function(x,y){ return x - y; });
      if (a.length > 2) return a;
    }
  } catch(e){}
  return d;
})();
/* محمد ٦:٣٩م: مفيش مبلغ لعب متحدد لوحده — الافتراضي «بدون مبلغ» */
function stakeCurrent(){ var v = Number(store(STAKE_KEY)); return STAKE_OPTIONS.indexOf(v) >= 0 ? v : 0; }
function stakePayout(stake){ return stake + Math.floor(stake * BONUS_PCT / 100); }

/* ---- entry ticket: the stake is charged on entry, the server holds it on a
   ticket, and the ticket is settled once at the end. The id is kept on the
   device so a win is still paid if the app reloads mid-match; a match that is
   abandoned keeps the charge and the ticket expires on the server. */
var TICKET_KEY = 'cg.ticket.v1';
function readTicket(){
  try { var raw = store(TICKET_KEY); return raw ? JSON.parse(raw) : null; } catch(e){ return null; }
}
function writeTicket(t){
  try { store(TICKET_KEY, t ? JSON.stringify(t) : ''); } catch(e){}
}
function openMatchTicket(game, difficulty, stake){
  var CC = window.CafeCoins;
  var st = Number(stake) || 0;
  if (window.CAFE_QA_BUILD && /[?&]qa=1(&|$)/.test(location.search)) return Promise.resolve(true);
  var signed = !!(window.CafeBackend && window.CafeBackend.signedIn());
  if (!signed || !st || !CC || !CC.openTicket) return Promise.resolve(true);
  return CC.openTicket(game || 'game', difficulty === 'hard' ? 'hard' : 'medium', st)
    .then(function (r) {
      if (r && r.ticket_id){
        writeTicket({ id: r.ticket_id, game: game || 'game', difficulty: difficulty,
                      stake: st, at: Date.now(), seed: (r.seed || 0) });
        refreshWallet();
        return true;
      }
      var code = (r && r.error) || 'failed';
      notice(code === 'not_enough_coins' ? 'الكوينز مش كفاية' : 'مشكلة في الكوينز، جرب تاني');
      return false;
    })
    .catch(function (e) {
      notice('مشكلة في الكوينز، جرب تاني');
      return false;
    });
}

/* server minimums, mirrored so the client does not settle too early */
var MIN_SETTLE_SECONDS = { xo: 30, memory: 45, ludo: 75, goods: 45, balloons: 60, mahjong: 180 };
function settleWaitMs(game, startedAt){
  var min = ((MIN_SETTLE_SECONDS[game] || 90) * 1000) + 700;
  var spent = Math.max(0, Date.now() - (Number(startedAt) || 0));
  return Math.max(0, min - spent);
}

/* the one place a match is paid for: the server charges the stake and pays the
   win bonus in a single call. Nothing here writes a balance. */
function settleGame(game, difficulty, outcome, stake){
  var st = Number(stake) || 0;
  if (window.CAFE_QA_BUILD && /[?&]qa=1(&|$)/.test(location.search)) return Promise.resolve(null);
  var CC = window.CafeCoins;
  var signed = !!(window.CafeBackend && window.CafeBackend.signedIn());
  if (!signed){
    if (outcome === 'win' && st) Coins.add(st + Math.floor(st * BONUS_PCT / 100));
    return Promise.resolve(null);
  }
  /* the ticket from this match: settle it once and drop it */
  var t = readTicket();
  if (t && t.id && t.game === game && CC && CC.settleTicket){
    /* the server refuses a settle that arrives before the game's minimum and
       leaves the ticket open. Wait out the rest of the minimum first so a fast
       win is paid instead of bouncing, then settle once. */
    return new Promise(function(res){ setTimeout(res, settleWaitMs(game, t.at)); })
      .then(function(){ return CC.settleTicket(t.id, outcome); })
      .then(function (r) {
        var code = r && r.error;
        if (r && r.ok && r.outcome === 'win') { try { CafeAudio.sfx('coin'); } catch(e){} }
        if ((r && r.ok) || code === 'already_settled' || code === 'expired' || code === 'ticket_not_found') writeTicket(null);
        if (code === 'expired') notice('التذكرة انتهت، الماتش اتلغى');
        if (window.CafeBackend) window.CafeBackend.me(true).catch(function(){});
        refreshWallet();
        return r;
      })
      .catch(function (e) {
        notice('مشكلة في الكوينز');
        return null;
      });
  }
  /* no ticket (a match that started on an older build): charge at the end as before */
  if (!CC || !CC.postGameStake) return Promise.resolve(null);
  if (!st) return Promise.resolve(null);
  return CC.postGameStake(game, difficulty === 'hard' ? 'hard' : 'medium', outcome, st)
    .then(function (r) {
      if (r && typeof r.balance === 'number' && window.CafeBackend) window.CafeBackend.me(true).catch(function(){});
      refreshWallet();
      return r;
    })
    .catch(function (e) {
      notice(String((e && e.message) || 'مشكلة في الكوينز'));
      return null;
    });
}

/* a game that keeps a run log settles through the server's replay, never by claiming
   an outcome: the ticket is closed by settle_game_run and the server says who won */
function settleRun(game, log){
  if (window.CAFE_QA_BUILD && /[?&]qa=1(&|$)/.test(location.search)) return Promise.resolve(null);
  var CC = window.CafeCoins;
  var signed = !!(window.CafeBackend && window.CafeBackend.signedIn());
  if (!signed) return Promise.resolve(null);
  var t = readTicket();
  if (!t || !t.id || t.game !== game || !CC || !CC.settleRun) return Promise.resolve(null);
  return new Promise(function(res){ setTimeout(res, settleWaitMs(game, t.at)); })
    .then(function(){ return CC.settleRun(t.id, log || []); })
    .then(function (r) {
      var code = r && r.error;
      if (r && r.ok && r.outcome === 'win') { try { CafeAudio.sfx('coin'); } catch(e){} }
      if ((r && r.ok) || code === 'already_settled' || code === 'expired' || code === 'ticket_not_found') writeTicket(null);
      if (code === 'expired') notice('التذكرة انتهت، الماتش اتلغى');
      if (code === 'invalid_log' || code === 'not_same_item' || code === 'repeated_cell' || code === 'empty_cell') notice('الماتش مااتسجلش، جرب تاني');
      if (window.CafeBackend) window.CafeBackend.me(true).catch(function(){});
      refreshWallet();
      return r;
    })
    .catch(function (e) {
      notice('مشكلة في الكوينز');
      return null;
    });
}

/* offline play keeps its own local purse; signed-in play is charged by the server */
function chargeEntry(stake){
  var st = Number(stake) || 0;
  if (!st) return true;
  if (window.CafeBackend && window.CafeBackend.signedIn()) return true;
  if (Coins.balance() < st) return false;
  Coins.add(-st);
  return true;
}

function pickStake(game, difficulty, cb){
  if (typeof game === 'function'){ cb = game; game = ''; difficulty = ''; }
  if (window.CAFE_QA_BUILD && /[?&]qa=1(&|$)/.test(location.search)){ try{ cb(stakeCurrent()); }catch(e){ console.error('QA pickStake', e); } return; }
  var bal = Coins.balance();
  var idx = -1;
  var chosen = 0;

  var wrap = el('div','st-bar-wrap');
  var note = el('div','st-note');
  var bar = el('div','st-bar');

  var go = el('button','st-start');
  go.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  go.appendChild(el('span', null, 'ابدأ'));

  var clear = el('button','st-clear','امسح');

  var plus = el('button','st-step','+');
  var minus = el('button','st-step','\u2212');
  var amount = el('div','st-amount');
  var amtNum = el('b');
  var amtSub = el('span');
  amount.appendChild(amtNum); amount.appendChild(amtSub);

  bar.appendChild(go);
  bar.appendChild(clear);
  bar.appendChild(plus);
  bar.appendChild(amount);
  bar.appendChild(minus);

  var shop = el('button','st-shop','افتح المتجر');
  shop.style.display = 'none';
  shop.addEventListener('click', function(){
    if (COIN_STORE_ENABLED){ closeOverlay(); showCoinStore(); return; }
    notice('الكوينز مش للبيع دلوقتي: بتجيلها من الهدية اليومية ومكافآت اللعب');
  });

  function paint(){
    var enough = chosen === 0 || bal >= chosen;
    amtNum.textContent = chosen ? fmtNum(chosen) : '0';
    amtSub.textContent = chosen ? ('تاخد ' + fmtNum(stakePayout(chosen)) + ' لو كسبت') : 'ماتش تدريب';
    plus.disabled = idx >= STAKE_OPTIONS.length - 1;
    go.disabled = !enough;
    go.lastChild.textContent = enough ? 'ابدأ' : 'مش كفاية';
    note.textContent = chosen
      ? (enough ? ('رصيدك ' + fmtNum(bal) + ' · الدخول ' + fmtNum(chosen)) : ('محتاج ' + fmtNum(chosen) + ' كوينز ورصيدك ' + fmtNum(bal)))
      : 'من غير دخول، اللعب تدريب';
    shop.style.display = enough ? 'none' : '';
  }
  if (window.CafeBackend && window.CafeBackend.signedIn()){
    window.CafeBackend.me(true).then(function(p2){
      if (p2 && typeof p2.coins === 'number'){ bal = p2.coins; Coins.sync && Coins.sync(p2.coins); paint(); }
    }).catch(function(){});
  }
  plus.addEventListener('click', function(){
    CafeAudio.sfx('tap');
    if (idx < STAKE_OPTIONS.length - 1){ idx++; chosen = STAKE_OPTIONS[idx]; }
    paint();
  });
  minus.addEventListener('click', function(){
    CafeAudio.sfx('tap');
    if (idx > 0){ idx--; chosen = STAKE_OPTIONS[idx]; }
    else { idx = -1; chosen = 0; }
    paint();
  });
  clear.addEventListener('click', function(){ CafeAudio.sfx('tap'); idx = -1; chosen = 0; paint(); });
  function doStart(){
    store(STAKE_KEY, chosen);
    go.disabled = true;
    var label = go.lastChild.textContent;
    go.lastChild.textContent = 'بنجهز التذكرة...';
    openMatchTicket(game, difficulty, chosen).then(function (ok) {
      if (!ok){ go.disabled = false; go.lastChild.textContent = label; paint(); return; }
      closeOverlay();
      cb(chosen);
    });
  }
  go.addEventListener('click', function(){
    if (go.disabled) return;
    if (chosen > 0){
      confirmSpend(chosen, doStart, function(){ pickStake(game, difficulty, cb); });
      return;
    }
    doStart();
  });

  wrap.appendChild(note);
  wrap.appendChild(shop);
  wrap.appendChild(bar);
  var CC = window.CafeCoins;
  if (CC && CC.economy && window.CafeBackend && window.CafeBackend.signedIn()){
    CC.economy().then(function(r){
      if (r && typeof r.bonus_pct === 'number' && r.bonus_pct !== BONUS_PCT){ BONUS_PCT = r.bonus_pct; paint(); }
    }).catch(function(){});
  }
  paint();
  openOverlay(wrap);
}

/* محمد ٦:٣٩م: الشريط بيخصم كوينز من غير تأكيد — مفيش خصم من غير موافقة صريحة */
function confirmSpend(amount, onOk, onCancel){
  if (!document.getElementById('st-conf-css')){
    var s = document.createElement('style');
    s.id = 'st-conf-css';
    s.textContent = [
      '.st-conf{display:grid;place-items:center;padding:18px;max-width:460px;width:100%}',
      '.st-conf-card{width:100%;border-radius:20px;padding:20px 18px 16px;text-align:center;',
      '  background:linear-gradient(180deg,#1B2A22,#0C1712);border:1px solid rgba(243,197,106,.45);',
      '  box-shadow:0 18px 44px rgba(0,0,0,.6)}',
      '.st-conf-t{font:900 18px Tajawal,sans-serif;color:#FFD966;margin-bottom:8px}',
      '.st-conf-m{font:800 15px Tajawal,sans-serif;color:#EAF2E6;line-height:1.6;margin-bottom:16px}',
      '.st-conf-row{display:flex;gap:10px}',
      '.st-conf-ok,.st-conf-no{flex:1 1 0;border:0;border-radius:14px;padding:14px 10px;',
      '  font:900 15px Tajawal,sans-serif;cursor:pointer}',
      '.st-conf-ok{background:linear-gradient(180deg,#F3C56A,#B9772A);color:#22160A}',
      '.st-conf-no{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.22);color:#EAF2E6}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(s);
  }
  var wrap = el('div','st-conf');
  wrap.setAttribute('dir','rtl');
  var card = el('div','st-conf-card');
  card.appendChild(el('div','st-conf-t','تأكيد الدخول'));
  card.appendChild(el('div','st-conf-m','هتخصم ' + fmtNum(amount) + ' كوينز من رصيدك. موافق؟'));
  var row = el('div','st-conf-row');
  var ok = el('button','st-conf-ok','موافق');
  var no = el('button','st-conf-no','إلغاء');
  row.appendChild(ok); row.appendChild(no);
  card.appendChild(row);
  wrap.appendChild(card);
  ok.addEventListener('click', function(){ try{ CafeAudio.sfx('tap'); }catch(e){} closeOverlay(); if (onOk) onOk(); });
  no.addEventListener('click', function(){ try{ CafeAudio.sfx('tap'); }catch(e){} closeOverlay(); if (onCancel) onCancel(); });
  openOverlay(wrap);
}

function settleGameOld(game, difficulty, outcome){
  var CC = window.CafeCoins;
  if (!CC || !CC.ready() || !window.CafeBackend || !window.CafeBackend.signedIn()){
    return Promise.resolve(null);
  }
  return CC.postGame(game, difficulty === 'hard' ? 'hard' : 'medium', outcome)
    .then(function (r) {
      if (r && typeof r.balance === 'number' && window.CafeBackend) window.CafeBackend.me(true).catch(function(){});
      refreshWallet();
      return r;
    })
    .catch(function (e) {
      notice(String((e && e.message) || 'مشكلة في الكوينز'));
      return null;
    });
}

/* every server answer that carries a balance goes through here, so the top bar, the
   store and the table all read the same number the server just returned */
function applyBalance(res){
  if (!res || typeof res.balance !== 'number') return;
  try { if (window.CafeBackend && window.CafeBackend.setBalance) window.CafeBackend.setBalance(res.balance); } catch(e){}
  refreshWallet();
}

function refreshWallet(){
  if (!S.walletNum) return;
  S.walletNum.textContent = fmtNum(Coins.balance());
}

/* the packaged shell serves the app from its own asset origin. google refuses oauth
   inside an embedded webview, and the redirect target is not in the allow-list, so the
   button is hidden there and left alone on the web. */
function inShell(){
  try { return /^appassets\.androidplatform\.net$/i.test(location.hostname); } catch (e) { return false; }
}

function openOverlay(node){
  closeOverlay();
  try { document.body.classList.add('cafe-ov-on'); } catch(e){}
  var dir = (LANG === 'ar') ? 'rtl' : 'ltr';
  var ov = el('div','cafe-ov');
  ov.setAttribute('dir', dir);
  ov.style.direction = dir;
  ov.appendChild(node);
  ov.addEventListener('click', function(e){ if (e.target === ov) closeOverlay(); });
  S.root.appendChild(ov);
  S.overlay = ov;
}
function closeOverlay(){
  if (S.overlay && S.overlay.parentNode) S.overlay.parentNode.removeChild(S.overlay);
  S.overlay = null;
  try { document.body.classList.remove('cafe-ov-on'); } catch(e){}
}
function sheet(){ var s = el('div','cafe-sheet'); s.appendChild(el('div','cafe-grip')); return s; }


/* ---------------- top-up / memberships ---------------- */
function fmtPrice(n){ return fmtNum(Number(n) || 0) + ' جنيه'; }
function periodLabel(p){ return p === 'monthly' ? 'شهري' : (p === 'seasonal' ? 'موسمي' : 'مدى الحياة'); }


function shopGlyph(kind){ return SHOP_ICONS[kind] || '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M4.6 8h14.8l-1.2 11.1a2 2 0 0 1-2 1.9H7.8a2 2 0 0 1-2-1.9L4.6 8Z"/><path d="M8.6 8V6.7a3.4 3.4 0 0 1 6.8 0V8"/></svg>'; }
/* the filter row and the item list both need this; without it the store threw a
   ReferenceError right after the header, so no item and no buy button ever rendered */
var SHOP_KINDS = ['coins','piece_set','table','theme','cafe'];
function kindName(k){ return t('store.k.' + k); }
function shopErrText(e){
  var m = String((e && e.message) || '');
  if (/offline/i.test(m)) return t('store.offline');
  if (/not enough coins/i.test(m)) return t('store.notenough');
  if (/already own/i.test(m)) return t('store.already');
  if (/do not own|not available|disabled|unknown|not found/i.test(m)) return t('store.unavailable');
  if (/sign in|jwt|401|permission|42501/i.test(m)) return t('store.signin');
  return t('store.err');
}
function shopThumb(it){
  var th = el('div','sh-thumb');
  var url = '';
  try { url = (it.preview_path && window.CafeBackend) ? window.CafeBackend.previewUrl(it.preview_path) : ''; } catch(e){ url = ''; }
  if (url){
    var img = document.createElement('img');
    img.className = 'sh-img';
    img.alt = '';
    img.src = url;
    img.addEventListener('error', function(){ if (img.parentNode) img.parentNode.removeChild(img); th.innerHTML = shopGlyph(it.kind); });
    th.appendChild(img);
  } else {
    th.innerHTML = shopGlyph(it.kind);
  }
  return th;
}

/* inventory: owned items with equip, reused by the profile and the store */
function inventorySection(host){
  var B = window.CafeBackend;
  if (!B || !B.signedIn()) return null;
  var box = el('div','sh-inv');
  host.appendChild(box);
  function paint(){
    box.innerHTML = '';
    box.appendChild(el('p','cafe-note', t('store.loading')));
    B.myItems().then(function(r){
      var items = (r && r.items) || [];
      box.innerHTML = '';
      if (!items.length){ box.appendChild(el('p','cafe-note', t('store.myEmpty'))); return; }
      box.appendChild(el('div','tp-step', t('store.my')));
      items.forEach(function(it){
        var row = el('div','ui-row');
        var body = el('span','ui-row-body');
        body.appendChild(el('span','ui-row-title', it.name || it.key));
        body.appendChild(el('span','ui-row-text', kindName(it.kind)));
        row.appendChild(body);
        if (it.equipped){
          row.appendChild(el('span','sh-eqtag', t('store.equipped')));
        } else {
          var b = el('button','sh-mini', t('store.equip'));
          b.addEventListener('click', function(){
            b.disabled = true; b.textContent = '...';
            B.equipItem(it.key).then(function(r){
              if (r && r.ok === false) throw new Error(String(r.error || 'failed'));
              try { CafeAudio.sfx('win'); } catch(e){}
              paint();
            }).catch(function(e){ notice(shopErrText(e)); paint(); });
          });
          row.appendChild(b);
        }
        box.appendChild(row);
      });
      box.appendChild(el('p','cafe-note', t('store.myNote')));
    }).catch(function(){ box.innerHTML = ''; });
  }
  paint();
  return paint;
}

/* character picker: 8 free + 8 coin characters, one data-driven list (AVATARS).
   Owning a paid one is a server fact (shop item avatar:<id>); the picker only reads it. */
var AVATAR_OWNED = {};
function avatarRefreshOwned(){
  var B = window.CafeBackend;
  if (!B || !B.signedIn()){ AVATAR_OWNED = {}; return Promise.resolve(); }
  return B.myItems().then(function(r){
    var set = {};
    ((r && r.items) || []).forEach(function(it){
      var k = String(it.key || it.item_key || '');
      if (k.indexOf('avatar:') === 0) set[k.slice(7)] = true;
    });
    AVATAR_OWNED = set;
  }).catch(function(){ AVATAR_OWNED = {}; });
}
function avatarOwned(a){ return !a.price || !!AVATAR_OWNED[a.id]; }

function showAvatarPicker(){
  var p = Profile.current();
  var cur = p ? avatarEntry(p.avatar).id : AVATARS[0].id;
  var s = sheet();
  s.appendChild(el('div','cafe-grip'));
  var head = el('div','sh-head');
  head.appendChild(el('h2', null, t('ava.title')));
  s.appendChild(head);
  s.appendChild(el('p','cafe-note', t('ava.note')));

  /* a real photo: the Google account picture, or any picture from the phone */
  var B = window.CafeBackend;
  var photoRow = el('div','av-photo-row');
  var gp = null;
  try { gp = B && B.googlePhoto && B.googlePhoto(); } catch(e){ gp = null; }
  if (gp){
    var gbtn = el('button','cafe-btn cafe-ghost','استخدم صورة حساب جوجل');
    gbtn.addEventListener('click', function(){
      B.setAvatarUrl(gp).then(function(){ CafeAudio.sfx('win'); closeOverlay(); renderHome(); }).catch(function(){ notice('مش قادر أحفظ الصورة دلوقتي'); });
    });
    photoRow.appendChild(gbtn);
  }
  var fbtn = el('button','cafe-btn cafe-ghost','صورة من الموبايل');
  var finp = document.createElement('input');
  finp.type = 'file'; finp.accept = 'image/*'; finp.style.display = 'none';
  fbtn.addEventListener('click', function(){ finp.click(); });
  finp.addEventListener('change', function(){
    var f = finp.files && finp.files[0];
    if (!f) return;
    if (f.size > 4 * 1024 * 1024){ notice('الصورة كبيرة، اختار واحدة أصغر'); return; }
    fbtn.textContent = 'بيرفع الصورة...';
    B.uploadAvatar(f).then(function(url){ return B.setAvatarUrl(url); })
      .then(function(){ CafeAudio.sfx('win'); closeOverlay(); renderHome(); })
      .catch(function(){ fbtn.textContent = 'صورة من الموبايل'; notice('الرفع مش ناجح، جرّب تاني'); });
  });
  photoRow.appendChild(fbtn);
  photoRow.appendChild(finp);
  s.appendChild(photoRow);

  function grid(list){
    var g = el('div','av-grid');
    list.forEach(function(a){
      var owned = avatarOwned(a);
      var cell = el('button', 'av-cell' + (a.id === cur ? ' on' : '') + (owned ? '' : ' lock'));
      cell.appendChild(avatarNode(a.id, 'au-ava'));
      if (!owned) cell.appendChild(el('span','av-lock','🔒'));
      if (a.id === cur) cell.appendChild(el('span','av-on-tag', t('ava.on')));
      cell.appendChild(el('span','av-cell-name', a.price ? '' : t('ava.free')));
      if (a.price) cell.appendChild(el('span','av-price','🪙 ' + fmtNum(a.price)));
      cell.addEventListener('click', function(){
        if (!avatarOwned(a)){ notice(t('ava.soon')); return; }
        Profile.update({ avatar: a.id });
        try { CafeAudio.sfx('win'); } catch(e){}
        closeOverlay();
        if (S.homeEl) renderHome();
        setTimeout(showAvatarPicker, 60);
      });
      g.appendChild(cell);
    });
    return g;
  }
  s.appendChild(el('div','av-sec', t('ava.free')));
  s.appendChild(grid(AVATARS.filter(function(a){ return !a.price; })));
  s.appendChild(el('div','av-sec', t('ava.paid')));
  s.appendChild(grid(AVATARS.filter(function(a){ return a.price; })));
  var done = el('button','cafe-btn', t('ok'));
  done.addEventListener('click', closeOverlay);
  s.appendChild(done);
  openOverlay(s);
  avatarRefreshOwned().then(function(){ /* repaint on next open */ });
}

function showMyItems(){
  var s = sheet();
  s.appendChild(el('h2', null, t('store.my')));
  var close = el('button','cafe-btn', t('ok'));
  close.addEventListener('click', closeOverlay);
  if (!window.CafeBackend || !window.CafeBackend.signedIn()){
    s.appendChild(el('p','cafe-note', t('store.signin')));
    s.appendChild(close);
    openOverlay(s);
    return;
  }
  inventorySection(s);
  var toStore = el('button','cafe-btn', t('store.short'));
  toStore.addEventListener('click', function(){ closeOverlay(); setTimeout(showStore, 80); });
  s.appendChild(toStore);
  s.appendChild(close);
  openOverlay(s);
}

function showStore(){
  if (guestMode()){ notice('المتجر والكوينز محتاجين حساب. سجّل دخول الأول.'); return; }
  var s = sheet();
  var st = { kind:'all', items:[], stale:false, loading:true, error:null, confirm:null, busy:null };
  var opened = false;
  function money(n){ return fmtNum(Number(n) || 0); }

  function render(){
    var sc = s.scrollTop;
    s.innerHTML = '';
    s.appendChild(el('div','cafe-grip'));
    var head = el('div','sh-head');
    head.appendChild(el('h2', null, t('store.title')));
    var bal = el('div','sh-bal');
    var sbc = document.createElement('img'); sbc.className = 'sh-bal-coin'; sbc.alt = '';
    sbc.src = 'assets/art/coins/coin_front_512.png'; bal.appendChild(sbc);
    bal.appendChild(el('b', null, money(Coins.balance())));
    head.appendChild(bal);
    s.appendChild(head);
    var counter = el('img','art-hero');
    counter.src = 'assets/shop-counter.webp';
    counter.alt = '';
    s.appendChild(counter);
    s.appendChild(el('p','cafe-note', t('store.note')));

    if (!window.CafeBackend || !window.CafeBackend.signedIn()){
      s.appendChild(el('p','cafe-note', t('store.signin')));
    } else if (st.loading){
      s.appendChild(el('p','cafe-note', t('store.loading')));
    } else if (st.error && !st.items.length){
      s.appendChild(el('p','cafe-note', t('store.err')));
      var retry = el('button','cafe-btn cafe-ghost', t('store.retry'));
      retry.addEventListener('click', function(){ st.loading = true; st.error = null; render(); load(); });
      s.appendChild(retry);
    } else {
      if (st.stale) s.appendChild(el('p','cafe-note', t('store.offline')));
      var kinds = el('div','sh-kinds');
      var opts = [{ id:'all', label: t('store.all') }];
      SHOP_KINDS.forEach(function(k){ opts.push({ id:k, label: kindName(k) }); });
      opts.forEach(function(o){
        var b = el('button','sh-kind' + (st.kind === o.id ? ' sh-on' : ''), o.label);
        b.addEventListener('click', function(){ st.kind = o.id; render(); });
        kinds.appendChild(b);
      });
      s.appendChild(kinds);

      var list = st.items.filter(function(it){ return st.kind === 'all' || it.kind === st.kind; });
      if (!list.length){
        s.appendChild(uiEmpty(st.items.length ? t('store.emptyKind') : t('store.empty')));
      } else {
        var grid = el('div','sh-grid');
        list.forEach(function(it){
          var card = el('div','sh-item' + (it.equipped ? ' sh-eq' : ''));
          var th = shopThumb(it);
          th.appendChild(el('span','sh-kindtag', kindName(it.kind)));
          card.appendChild(th);
          card.appendChild(el('div','sh-name', it.name || it.key));
          var act;
          if (it.equipped) act = el('button','sh-act sh-eq', t('store.equipped'));
          else if (it.owned) act = el('button','sh-act sh-own', t('store.equip'));
          else act = el('button','sh-act', t('store.buy') + ' · ' + money(it.price_coins));
          if (st.busy === it.key){ act.textContent = '...'; act.disabled = true; }
          if (it.equipped) act.disabled = true;
          act.addEventListener('click', function(){
            if (st.busy) return;
            if (it.equipped) return;
            if (!it.owned && st.stale){ notice(t('store.offline')); return; }
            if (it.owned) equip(it);
            else { st.confirm = it.key; render(); }
          });
          card.appendChild(act);
          grid.appendChild(card);
        });
        s.appendChild(grid);
      }

      if (st.confirm){
        var c = st.items.filter(function(x){ return x.key === st.confirm; })[0];
        if (c){
          var bar = el('div','sh-confirm');
          var q = (LANG === 'en')
            ? ('Buy ' + (c.name || c.key) + ' for ' + money(c.price_coins) + ' coins?')
            : ('تشتري ' + (c.name || c.key) + ' بـ ' + money(c.price_coins) + ' كوينز؟');
          bar.appendChild(el('p', null, q));
          var crow = el('div','sh-crow');
          var yes = el('button','cafe-btn', st.busy === c.key ? t('store.buying') : t('store.confirmYes'));
          if (st.busy === c.key) yes.disabled = true;
          yes.addEventListener('click', function(){ buy(c); });
          var no = el('button','cafe-btn cafe-ghost', t('store.cancel'));
          no.addEventListener('click', function(){ st.confirm = null; render(); });
          crow.appendChild(yes); crow.appendChild(no);
          bar.appendChild(crow);
          s.appendChild(bar);
        }
      }
    }

    var mine = el('button','cafe-btn cafe-ghost', t('store.my'));
    mine.addEventListener('click', function(){ closeOverlay(); setTimeout(showMyItems, 80); });
    s.appendChild(mine);
    var close = el('button','cafe-btn', t('ok'));
    close.addEventListener('click', closeOverlay);
    s.appendChild(close);
    s.scrollTop = sc;
    if (!opened){ opened = true; openOverlay(s); }
  }

  function equip(it){
    if (!window.CafeBackend) return;
    st.busy = it.key; render();
    window.CafeBackend.equipItem(it.key).then(function(r){
      if (r && r.ok === false) throw new Error(String(r.error || 'failed'));
      st.items.forEach(function(x){ if (x.kind === it.kind) x.equipped = false; });
      it.equipped = true;
      st.busy = null; st.confirm = null; render();
      try { CafeAudio.sfx('win'); } catch(e){}
    }).catch(function(e){
      st.busy = null; render();
      notice(shopErrText(e));
    });
  }

  function buy(it){
    if (!window.CafeBackend) return;
    st.busy = it.key; render();
    window.CafeBackend.buyItem(it.key).then(function(r){
      if (r && r.ok === false) throw new Error(String(r.error || 'failed'));
      it.owned = true; it.equipped = false;
      if (r && typeof r.balance === 'number' && window.CafeBackend.me) window.CafeBackend.me(true).catch(function(){});
      refreshWallet();
      st.busy = null; st.confirm = null; render();
      notice(t('store.bought'));
      try { CafeAudio.sfx('win'); } catch(e){}
    }).catch(function(e){
      st.busy = null; render();
      notice(shopErrText(e));
    });
  }

  function loadTrial(){
    var B = window.CafeBackend;
    if (!B || !B.signedIn()) return;
    B.rpc('trial_topup_status', {}).then(function(r){ st.trial = r || { on:false }; render(); })
      .catch(function(){ st.trial = { on:false }; render(); });
  }

  function load(){
    var B = window.CafeBackend;
    if (!B || !B.signedIn()){ st.loading = false; render(); return; }
    loadTrial();
    B.shopItems().then(function(r){
      st.items = ((r && r.items) || []).map(function(it){
        return { key: it.key, kind: it.kind, name: it.name, price_coins: it.price_coins,
                 preview_path: it.preview_path, game: it.game, sort: it.sort,
                 owned: !!it.owned, equipped: !!it.equipped };
      });
      st.loading = false; st.error = null; st.stale = false;
      try { store('cg.shop.v1', { items: st.items, at: Date.now() }); } catch(e){}
      render();
    }).catch(function(e){
      var cached = null;
      try { cached = store('cg.shop.v1'); } catch(e2){ cached = null; }
      st.loading = false;
      if (cached && cached.items && cached.items.length){
        st.items = cached.items; st.stale = true; st.error = null;
      } else {
        st.error = e;
      }
      render();
    });
  }

  render();
  load();
}

function coinErr(e){
  var m = String((e && e.message) || '');
  if (/admin only/i.test(m)) return 'ده للأدمن بس.';
  if (/bad amount/i.test(m)) return 'المبلغ مش من الباقات.';
  if (/bad method/i.test(m)) return 'طريقة الدفع مش معروفة.';
  if (/store closed/i.test(m)) return 'المتجر مش مفتوح لسه.';
  if (/already decided/i.test(m)) return 'الطلب ده اتحسم خلاص.';
  if (/no request/i.test(m)) return 'الطلب مش موجود.';
  if (/auth required|JWT|token/i.test(m)) return 'سجّل دخول الأول.';
  if (/permission denied/i.test(m)) return 'مش مسموح بالطلب ده.';
  return 'مش عارف أنفذ الطلب دلوقتي. جرّب تاني.';
}

/* the VIP shelf: the tiers as he set them, shown as what they are. nothing here
   sells anything, because nothing here can grant a tier. */
/* his twelve levels, one row each. points = what it takes to reach the level,
   gift = the coin present on arriving. level 9 is blank because he did not give it:
   a blank row shows as "لسه" rather than an invented number. */
var VIP_RULES = { pointsPerEGP: 1 };
/* what each level unlocks, in the order the owner listed it: the frame first, then
   the badge, the stats, no ads, the exclusive skins and the mic */
/* the owner's ladder lives on the server (settings.vip_benefits); this is the last
   copy the app read, so a level page never shows numbers of its own invention */
/* one icon per kind of perk, so a level page reads at a glance */
var VIP_ICONS = {
  frame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><rect x="7.5" y="7.5" width="9" height="9" rx="2.4"/></svg>',
  gift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11" rx="2"/><path d="M2.6 9h18.8M12 9v11"/><path d="M12 9C10 9 7.6 8 8.2 6.2 8.8 4.6 11.4 5.6 12 9zM12 9c2 0 4.4-1 3.8-2.8C15.2 4.6 12.6 5.6 12 9z"/></svg>',
  color:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M12 3.5c4.7 0 8.5 3.6 8.5 8 0 2.6-2 4.4-4.6 4.4h-1.4c-1.4 0-2.3 1-2.3 2.2 0 1.5-1.1 2.4-2.6 2.4-4.4 0-8.1-3.9-8.1-8.5S7.3 3.5 12 3.5z"/><circle cx="8.6" cy="9.4" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="7.6" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.4" cy="9.4" r="1.1" fill="currentColor" stroke="none"/></svg>',
  transfer:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5h15l-3.2-3.2M20 15.5H5l3.2 3.2"/></svg>',
  room:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 20V9.5L12 4l8 5.5V20z"/><path d="M9.5 20v-5.5h5V20"/></svg>',
  holiday:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3.2l2.3 4.9 5.3.7-3.9 3.7 1 5.3L12 15.3l-4.7 2.5 1-5.3L4.4 8.8l5.3-.7z"/></svg>',
  priority:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v10"/><circle cx="12" cy="18.4" r="1.5" fill="currentColor" stroke="none"/></svg>',
  trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5.5V7A3 3 0 0 0 8 10M16 5.5h2.5V7a3 3 0 0 1-2.5 3"/><path d="M12 12.5V16M9 20h6M10 20l.6-4h2.8l.6 4"/></svg>'
};
var VIP_COLOR_NAMES = ['أزرق فاتح','أزرق سماوي','أزرق ملكي','أزرق غامق','ذهبي','ذهبي دافئ','عنبري','برتقالي',
  'برتقالي غامق','نحاسي','نحاسي محروق','أحمر فاخر'];
var VIP_BENEFITS = null;
function loadVipBenefits(cb){
  if (VIP_BENEFITS){ if (cb) cb(VIP_BENEFITS); return; }
  try {
    CafeBackend.rpc('vip_benefits_get', {}).then(function(r){
      VIP_BENEFITS = r || null;
      try {
        var map = {};
        var lvls = (VIP_BENEFITS && VIP_BENEFITS.levels) || [];
        for (var i = 0; i < lvls.length; i++){
          if (lvls[i] && lvls[i].vip_room_stake) map[Number(lvls[i].level)] = Number(lvls[i].vip_room_stake);
        }
        window.__VIP_ROOM_STAKES = map;
      } catch(e){}
      if (cb) cb(VIP_BENEFITS);
    }).catch(function(){ if (cb) cb(null); });
  } catch(e){ if (cb) cb(null); }
}
var VIP_PERKS = {
  1: ['إطار واسم بلون دهبي مخصص'],
  2: ['بادج VIP في البروفايل'],
  3: ['إحصائيات متقدمة أكتر من العادي'],
  4: ['من غير إعلانات'],
  5: ['سكينات وأفاتار حصرية'],
  6: ['المايك في الألعاب الأونلاين'],
  7: ['زيادة في الهدية اليومية'],
  8: ['زيادة أكبر في الهدية اليومية']
};
/* the four subscription plans the owner asked for: one screen each. the daily coin
   figure is a proposal until he gives his own number, so it is written here once and
   nowhere else. the buy button never charges: it opens the coin wallet, where the
   existing top-up request goes to review like every other request. */
var PLAN_SCREENS = [
  { key:'basic', metal:'bronze',  name:'عادية',    egp:50,   daily:200,   badge:'assets/badges/badge-basic.webp',
    perks:['200 كوينز يومي','دخول كل الألعاب','شارة العادية'] },
  { key:'pro', metal:'silver',    name:'برو',      egp:100,  daily:500,   badge:'assets/badges/badge-pro.webp',
    perks:['500 كوينز يومي','بونص شحن 10%','حد تحويل يومي 5,000','شارة برو'] },
  { key:'mythic', metal:'gold',   name:'أسطورية',  egp:500,  daily:3000,  badge:'assets/badges/badge-legendary.webp',
    perks:['3,000 كوينز يومي','بونص شحن 25%','حد تحويل يومي 20,000','شارة أسطورية','دخول البطولات'] },
  { key:'promax', metal:'platinum', name:'برو ماكس', egp:3000, daily:25000, badge:'assets/badges/badge-promax.webp',
    perks:['25,000 كوينز يومي','بونص شحن 50%','حد تحويل يومي 100,000','شارة برو ماكس','دخول البطولات وأولوية دعم'] },
  /* the pass is its own product at 40 EGP. it has no badge art yet and its perks are
     the owner's to name, so the screen says that instead of inventing benefits */
  { key:'pass', metal:'gold', name:'الباس', egp:40, daily:0, hidden:true, badge:'',
    perks:[] }
];
var VIP_LEVELS = [
  { level:1,  points:50,      gift:200 },
  { level:2,  points:100,     gift:300 },
  { level:3,  points:400,     gift:500 },
  { level:4,  points:1500,    gift:3000 },
  { level:5,  points:5000,    gift:6000 },
  { level:6,  points:12000,   gift:35000 },
  { level:7,  points:80000,   gift:100000 },
  { level:8,  points:200000,  gift:200000 },
  { level:9,  points:null,    gift:null },
  { level:10, points:500000,  gift:1000000 },
  { level:11, points:800000,  gift:5000000 },
  { level:12, points:1000000, gift:10000000 }
];
/* the frames are one per level: the badge beside the name is the level, the frame is
   the ring around the avatar. nothing here is for sale; the level is what unlocks it */
/* the account's level is whatever the owner granted OR whatever the points earn,
   whichever is higher. reading only the points meant an approved VIP purchase showed
   nothing: the approval writes players.vip_level, and the badge ignored it */
function myVipLevel(){
  try {
    var stt = (window.CafeBackend && CafeBackend.state) ? CafeBackend.state() : null;
    var p = (stt && stt.player) || {};
    var byPts = vipLevelFor(Number(p.vip_points || p.vip_pts) || 0);
    var byLvl = Number(p.vip_level) || 0;
    return Math.max(byPts, byLvl);
  } catch(e){ return 0; }
}
function vipLevelFor(points){
  var lv = 0;
  for (var i=0;i<VIP_LEVELS.length;i++){
    var r = VIP_LEVELS[i];
    if (r.points != null && points >= r.points) lv = r.level;
  }
  return lv;
}
var VIP_LOCAL = VIP_LEVELS.filter(function(r){ return r.points != null; }).map(function(r){
  return { label: 'VIP' + r.level, perks: 'الهدية ' + fmtNum(r.gift) + ' كوين', price: r.points, currency: 'نقطة', period: 'lifetime', level: r.level };
});
function showVipShelf(startLevel){
  /* the shelf opens for everyone: it is a price list, not an account feature */
  if (guestMode()){ notice('الباقات محتاجة حساب. سجّل دخول الأول.'); return; }
  var s = sheet();
  var st = { plans:null, err:false };
  var opened = false;
  function render(){
    var sc = s.scrollTop;
    s.innerHTML = '';
    s.appendChild(el('div','cafe-grip'));
    s.appendChild(el('h2', null, 'مستويات VIP'));
    /* the four subscriptions live above the level shelf: the shelf is what points buy,
       a plan is what money buys, and the owner asked to see each one on its own screen */
    var planRow = el('div','vp-plan-row');
    PLAN_SCREENS.forEach(function(pl){
      var pb = el('button','vp-plan-btn');
      pb.type = 'button';
      var pim = document.createElement('img'); pim.src = pl.badge; pim.alt = ''; pb.appendChild(pim);
      pb.appendChild(el('span', null, pl.name));
      pb.appendChild(el('b', null, fmtNum(pl.egp) + ' جنيه'));
      pb.addEventListener('click', function(){ CafeAudio.sfx('tap'); openPlanScreen(pl.key); });
      planRow.appendChild(pb);
    });
    s.appendChild(planRow);
    var track = el('div','vp-track');
    var dots = el('div','vp-dots');
    VIP_LEVELS.forEach(function(r, i){
      var ben = null;
      if (VIP_BENEFITS && VIP_BENEFITS.levels){
        for (var bi = 0; bi < VIP_BENEFITS.levels.length; bi++)
          if (Number(VIP_BENEFITS.levels[bi].level) === r.level) ben = VIP_BENEFITS.levels[bi];
      }
      /* the level page is a card, not a table: a royal dark ground, a light behind the
         badge, a metal that changes with the tier, and numbers that read from across
         the room. the metal is the tier's, not a colour swap. */
      var lv = Number(r.level) || 1;
      var TIER = lv <= 2 ? 'bronze' : lv <= 4 ? 'silver' : lv <= 6 ? 'gold'
               : lv <= 8 ? 'platinum' : lv <= 10 ? 'diamond' : lv === 11 ? 'ruby' : 'onyx';
      var card = el('div','vp-card vpb2 mat-' + TIER + (lv >= 8 ? ' vpb2-hi' : '') + (lv >= 12 ? ' vpb2-max' : ''));
      var rays = el('div','vpb2-rays'); card.appendChild(rays);
      var sheen = el('div','vpb2-sheen'); card.appendChild(sheen);

      var badge = el('div','vpb2-badge');
      badge.appendChild(el('span','vpb2-badge-n','VIP' + lv));
      card.appendChild(badge);
      card.appendChild(el('div','vpb2-sub','المستوى ' + lv + ' من 12'));
      card.appendChild(el('div','vpb2-metalname', TIER === 'bronze' ? 'برونز' : TIER === 'silver' ? 'فضة'
        : TIER === 'gold' ? 'ذهبي' : TIER === 'platinum' ? 'بلاتين' : TIER === 'diamond' ? 'ماس'
        : TIER === 'ruby' ? 'ياقوت' : 'أونيكس'));

      var frame = el('div','vpb2-frame');
      var av = document.createElement('img');
      av.className = 'vpb2-av'; av.alt = '';
      try { av.src = (S.player && S.player.avatar_url) || ('avatars/a0' + ((lv % 8) + 1) + '.jpg'); }
      catch(e){ av.src = 'avatars/a01.jpg'; }
      frame.appendChild(av);
      card.appendChild(frame);

      if (ben){
        var nums = el('div','vpb2-nums');
        function num(label, value){
          var t = el('div','vpb2-num');
          t.appendChild(el('b', null, value));
          t.appendChild(el('span', null, label));
          return t;
        }
        nums.appendChild(num('التحويل في اليوم', fmtNum(ben.transfer_limit || 0)));
        nums.appendChild(num('زيادة الهدية', '+' + fmtNum(ben.gift_bonus_pct || 0) + '٪'));
        nums.appendChild(num('بونص الشحن', '+' + fmtNum(ben.topup_bonus_pct || 0) + '٪'));
        card.appendChild(nums);
        /* every perk shows itself: a coin with its number, the colour itself, the
           frame itself. nothing on this card is a sentence about a perk */
        var feats = el('div','vpb2-feats');
        function perk(iconHtml, value, label, extraCls){
          var t = el('div','vpb2-perk' + (extraCls ? ' ' + extraCls : ''));
          var ic = el('span','vpb2-pico'); ic.innerHTML = iconHtml;
          t.appendChild(ic);
          var body = el('div','vpb2-pbody');
          if (value != null) body.appendChild(el('b', null, value));
          body.appendChild(el('span', null, label));
          t.appendChild(body);
          feats.appendChild(t);
          return t;
        }
        var COINI = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.2" fill="#F3C56A"/><circle cx="12" cy="12" r="7" fill="#D9A03C"/><text x="12" y="16" text-anchor="middle" font-size="9" font-weight="900" fill="#3A2708">C</text></svg>';
        perk('<svg viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.9"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><rect x="8" y="8" width="8" height="8" rx="2.4"/></svg>', null, 'إطار الدرجة');
        if (ben.weekly_gift) perk(COINI, fmtNum(ben.weekly_gift), 'هدية أسبوعية');
        if (ben.name_color) {
          var ct = perk('<span class="vpb2-swatch" style="background:' + ben.name_color + '"></span>', null, VIP_COLOR_NAMES[lv] || 'لون الاسم');
          ct.classList.add('vpb2-color');
        }
        if (ben.transfer_limit) perk(COINI, fmtNum(ben.transfer_limit), 'تحويل يومي');
        if (ben.vip_room_stake) perk('<svg viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.8" stroke-linejoin="round"><path d="M4 20V9.5L12 4l8 5.5V20z"/><path d="M9.5 20v-5.5h5V20"/></svg>', fmtNum(ben.vip_room_stake), 'غرف VIP');
        if (lv >= 6) perk('<svg viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="2" stroke-linecap="round"><path d="M12 4v10"/><circle cx="12" cy="18.4" r="1.6" fill="#F3C56A" stroke="none"/></svg>', null, 'أولوية الشكاوى');
        if (lv >= 6) perk('<svg viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.8" stroke-linejoin="round"><path d="M8 4h8v4.5a4 4 0 0 1-8 0z"/><path d="M12 12.5V16M9 20h6"/></svg>', null, 'البطولات');
        if (lv >= 6) perk('<svg viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3.2l2.3 4.9 5.3.7-3.9 3.7 1 5.3L12 15.3l-4.7 2.5 1-5.3L4.4 8.8l5.3-.7z"/></svg>', null, 'هدايا المناسبات');
        card.appendChild(feats);
      } else {
        card.appendChild(el('div','vp-note','بنجهّز أرقام الدرجة…'));
      }
      /* buying a level is its own purchase: it asks the server for that level and the
         owner approves it. it no longer jumps to the coin screen. */
      var buy = el('button','vpb2-buy','اشتري الدرجة');
      buy.addEventListener('click', function(){
        try { CafeAudio.sfx('tap'); } catch(e){}
        var price = null;
        try {
          var tiers = (typeof VIP_TIERS !== 'undefined' && VIP_TIERS) ? VIP_TIERS : null;
          if (tiers && tiers.length){
            for (var ti = 0; ti < tiers.length; ti++)
              if (String(tiers[ti].label || '').indexOf('VIP' + lv) === 0) price = tiers[ti].price;
          }
        } catch(e){}
        var pay = (typeof st === 'object' && st && st.plans && st.plans.vodafone) || '';
        var f = sheet();
        f.appendChild(el('h2', null, 'باقة VIP' + lv));
        f.appendChild(el('p','cafe-note','الطلب بيتبعت لصاحب التطبيق، وبيفعّل الدرجة أول ما يتأكد الدفع. الكوينز مش بتتخصم من هنا.'));
        if (pay) f.appendChild(el('p','cafe-note','حوّل على: ' + pay));
        var msg = el('p','sc-err',''); msg.style.cssText='color:#ff9a9a;font-size:12.5px;font-weight:800;min-height:16px';
        f.appendChild(msg);
        var go = el('button','cafe-btn','ابعت طلب الباقة');
        var busy = false;
        go.addEventListener('click', async function(){
          if (busy) return;
          busy = true; go.disabled = true; go.textContent = 'بيبعت…';
          try {
            var be = window.CafeBackend;
            if (!be || !be.requestVip) throw new Error('محتاج نت');
            var r = await be.requestVip(lv, price);
            if (!r || r.ok === false) throw new Error((r && r.error) || 'الطلب ماحصلش');
            closeOverlay();
            notice('طلب باقة VIP' + lv + ' وصل — هيتفعّل بعد تأكيد الدفع');
          } catch(e){
            msg.textContent = (e && e.message) ? e.message : 'الطلب ماحصلش';
            go.disabled = false; go.textContent = 'ابعت طلب الباقة'; busy = false;
          }
        });
        f.appendChild(go);
        var cancel = el('button','cafe-btn cafe-ghost','إلغاء');
        cancel.addEventListener('click', function(){ closeOverlay(); showVipShelf(startLevel); });
        f.appendChild(cancel);
        openOverlay(f);
      });
      card.appendChild(buy);
      track.appendChild(card);
      var dot = el('i','vp-dot' + (i === 0 ? ' on' : ''));
      dots.appendChild(dot);
    });
    s.appendChild(track);
    /* a level can be asked for by name: ?screen=vip&level=6 lands on that card */
    if (startLevel){
      var target = track.children[Math.max(0, Math.min(11, Number(startLevel) - 1))];
      if (target) setTimeout(function(){ try { target.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch(e){} }, 80);
    }
    var nav = el('div','vp-nav');
    var prev = el('button','vp-arrow','‹');
    var next = el('button','vp-arrow','›');
    nav.appendChild(prev); nav.appendChild(dots); nav.appendChild(next);
    s.appendChild(nav);
    function step(dir){
      var card = track.querySelector('.vp-card');
      var w = card ? card.getBoundingClientRect().width + 12 : 280;
      track.scrollBy({ left: -dir * w, behavior: 'smooth' });
    }
    prev.addEventListener('click', function(){ step(-1); });
    next.addEventListener('click', function(){ step(1); });
    if (!VIP_BENEFITS){
      loadVipBenefits(function(b){ if (b && !opened){ opened = true; render(); } });
    }
    track.addEventListener('scroll', function(){
      var card = track.querySelector('.vp-card');
      var w = card ? card.getBoundingClientRect().width + 12 : 280;
      var idx = Math.round(Math.abs(track.scrollLeft) / w);
      [].forEach.call(dots.children, function(d, i){ d.classList.toggle('on', i === idx); });
    });
    s.appendChild(el('p','cafe-note','كل ' + fmtNum(VIP_RULES.pointsPerEGP) + ' جنيه تتحوّل لنقطة VIP واحدة. الهدية تنزل مرة واحدة أول ما توصل المستوى.'));
    /* the shelf sells levels now: it does not send anyone to the coin screen */
    var b = el('button','cafe-btn cafe-ghost','تمام');
    b.addEventListener('click', closeOverlay);
    s.appendChild(b);
    s.scrollTop = sc;
    if (!opened){ opened = true; openOverlay(s); }
  }

  function load(){
    /* the shelf never waits on the server: it paints the known plans and lets the
       server replace them when it answers */
    if (st.plans === null){ st.plans = VIP_LOCAL.slice(); render(); }
    window.CafePurchase.tiers().then(function(rows){
      if (Array.isArray(rows) && rows.length){ st.plans = rows; render(); }
    }).catch(function(){ if (!st.plans) st.err = true; render(); });
  }
  render();
  load();
}

function payMethodLabel(m){
  if (m === 'instapay') return 'إنستاباي';
  if (m === 'wallet') return 'محفظة';
  return 'كاش';
}

/* nothing can be requested until there is somewhere to send the money */
function storeOpen(){
  var p = window.__payDetails;
  return !!(p && (String(p.vodafone || '').trim() || String(p.instapay || '').trim()));
}

/* the wallet. coins are bought with money that moves outside the app: a request is
   a row, an admin confirms it after the money arrives, and only then do coins exist. */
/* the six ways he takes money: same wallet number, a different app in the payer's hand */
var PAY_METHODS = [
  { id:'vodafone', name:'فودافون كاش', short:'VF' },
  { id:'etisalat', name:'اتصالات كاش', short:'ET' },
  { id:'orange',   name:'أورانج كاش',  short:'OR' },
  { id:'we',       name:'وي كاش',      short:'WE' },
  { id:'wepay',    name:'وي باي',      short:'WP' },
  { id:'instapay', name:'إنستاباي',    short:'IP' }
];

/* ---------------- transferring coins between two accounts ---------------- */
/* the player writes the receiver's number and the amount: the receiver gets 97%, the
   cafe keeps 3%, and the whole amount leaves the sender. the server owns every number
   here, so this screen only shows the arithmetic and reports what came back */
function showTransfer(){
  if (guestMode()){ notice('التحويل محتاج حساب. سجّل دخول الأول.'); return; }
  var s = sheet();
  var st = { busy:false, msg:'', cls:'' };
  var toEl = null, amtEl = null;

  function money(n){ return fmtNum(Number(n) || 0); }
  function digits(v){ return Number(String(v == null ? '' : v).replace(/[^0-9]/g, '')) || 0; }
  function feeOf(v){ return Math.floor(v * 3 / 100); }

  function render(){
    var toVal = toEl ? toEl.value : '';
    var amtVal = amtEl ? amtEl.value : '';
    s.innerHTML = '';
    s.appendChild(el('div','cafe-grip'));
    var head = el('div','sh-head');
    head.appendChild(el('h2', null, 'تحويل كوينز'));
    var bal = el('div','sh-bal');
    bal.appendChild(el('b', null, money(Coins.balance())));
    bal.appendChild(el('span', null, 'كوينز'));
    head.appendChild(bal);
    s.appendChild(head);

    s.appendChild(el('div','tf-note','اكتب رقم اللاعب اللي هيستلم والمبلغ. المستلم بياخد 97٪، والكافيه بياخد 3٪ عمولة، والكامل بيتخصم منك. مفيش تحويل لنفسك ومفيش تحويل أكتر من رصيدك.'));

    s.appendChild(el('label','tf-lbl','رقم اللاعب المستلم'));
    toEl = document.createElement('input');
    toEl.className = 'tf-in'; toEl.type = 'tel'; toEl.inputMode = 'numeric';
    toEl.placeholder = 'مثال 10000154'; toEl.value = toVal;
    toEl.addEventListener('input', paint);
    s.appendChild(toEl);

    s.appendChild(el('label','tf-lbl','المبلغ'));
    amtEl = document.createElement('input');
    amtEl.className = 'tf-in'; amtEl.type = 'tel'; amtEl.inputMode = 'numeric';
    amtEl.placeholder = 'أقل مبلغ 50 كوينز'; amtEl.value = amtVal;
    amtEl.addEventListener('input', paint);
    s.appendChild(amtEl);

    var prev = el('div','tf-prev');
    prev.setAttribute('id','tf-prev');
    s.appendChild(prev);

    var agree = el('label','tf-agree');
    var cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = !!st.agree;
    cb.addEventListener('change', function(){ st.agree = cb.checked; paint(); });
    agree.appendChild(cb);
    agree.appendChild(el('span', null, 'شفت الحسبة دي وموافق على العمولة 3٪'));
    s.appendChild(agree);

    var go = el('button','tf-go','تحويل');
    go.type = 'button';
    go.disabled = true;
    go.setAttribute('id','tf-go');
    go.addEventListener('click', submit);
    s.appendChild(go);

    var msg = el('div','tf-msg' + (st.cls ? ' ' + st.cls : ''), st.msg);
    s.appendChild(msg);

    paint();
  }

  /* the split is shown before anything is sent, so the fee is never a surprise */
  function paint(){
    var box = document.getElementById('tf-prev');
    var go = document.getElementById('tf-go');
    if (!box) return;
    var amt = digits(amtEl && amtEl.value);
    if (!amt){
      box.className = 'tf-prev';
      box.textContent = 'العمولة 3٪ بتظهر هنا قبل ما تحوّل.';
      if (go) go.disabled = true;
      return;
    }
    var fee = feeOf(amt), net = amt - fee;
    /* the equation is the whole point: what leaves him, what arrives, what the fee is,
       side by side, before anything is sent */
    box.className = 'tf-eq';
    box.innerHTML = 'بتبعت <b>' + money(amt) + '</b> &larr; صاحبك يستلم <b>' + money(net) +
                    '</b> &larr; العمولة <b>' + money(fee) + '</b>';
    if (go) go.disabled = !(st.agree && amt >= 50 && amt <= Coins.balance());
  }

  function submit(){
    if (st.busy) return;
    if (!st.agree){ st.msg = 'لازم توافق على العمولة الأول'; st.cls = 'no'; render(); return; }
    var no = digits(toEl && toEl.value);
    var amt = digits(amtEl && amtEl.value);
    st.cls = '';
    if (!no){ st.msg = 'اكتب رقم اللاعب المستلم'; st.cls = 'no'; render(); return; }
    if (!amt){ st.msg = 'اكتب المبلغ'; st.cls = 'no'; render(); return; }
    if (amt < 50){ st.msg = 'أقل مبلغ 50 كوينز'; st.cls = 'no'; render(); return; }
    if (amt > Coins.balance()){ st.msg = 'مش كفاية: رصيدك ' + money(Coins.balance()); st.cls = 'no'; render(); return; }
    var rid = 'tr-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
    st.busy = true; st.msg = 'بنتحقق...'; render();
    CafeBackend.rpc('transfer_coins', { p_to_player_no: no, p_amount: amt, p_request_id: rid })
      .then(function(r){
        st.busy = false;
        if (!r || r.ok === false){
          /* the server refuses by returning, not by throwing, so the refusal and the
             record behind it both survive */
          var em = String((r && r.error) || '');
          if (/on hold/i.test(em)) st.msg = 'الحساب موقوف. كلّم الإدارة.';
          else if (/cannot receive|receive more/i.test(em)) st.msg = 'المستلم عدّى حد الاستلام النهاردة';
          else st.msg = 'التحويل ماتمّش، جرّب تاني';
          st.cls = 'no'; render(); return;
        }
        try { if (typeof r.balance === 'number' && Coins.sync) Coins.sync(r.balance); } catch(e){}
        st.msg = 'تم · ' + r.to_name + ' استلم ' + money(r.net) + ' كوينز، والعمولة ' + money(r.fee);
        st.cls = 'ok';
        st.agree = false;
        toEl = null; amtEl = null;
        render();
        st.msg = 'تم · ' + r.to_name + ' استلم ' + money(r.net) + ' كوينز، والعمولة ' + money(r.fee);
        var m = s.querySelector('.tf-msg'); if (m){ m.textContent = st.msg; m.className = 'tf-msg ok'; }
        var pr = s.querySelector('#tf-prev'); if (pr) pr.textContent = 'رصيدك دلوقتي ' + money(r.balance) + ' كوينز';
      }, function(e){
        st.busy = false;
        var m = String((e && e.message) || '');
        if (/daily send limit/i.test(m)) st.msg = 'عديت حد التحويل اليومي بتاعك';
        else if (/cannot receive more/i.test(m)) st.msg = 'المستلم عدّى حد الاستلام النهاردة';
        else if (/not enough coins/i.test(m)) st.msg = 'مش كفاية: رصيدك ' + money(Coins.balance());
        else if (/yourself/i.test(m)) st.msg = 'مش ممكن تحوّل لنفسك';
        else if (/no player/i.test(m)) st.msg = 'مفيش لاعب بالرقم ده';
        else if (/smallest transfer/i.test(m)) st.msg = 'أقل مبلغ 50 كوينز';
        else if (/signed in/i.test(m)) st.msg = 'سجّل دخول الأول';
        else st.msg = 'التحويل ماتمّش، جرّب تاني';
        st.cls = 'no';
        render();
      });
  }

  render();
  openOverlay(s);
}

function showCoins(){
  if (guestMode()){ notice('المتجر والكوينز محتاجين حساب. سجّل دخول الأول.'); return; }
  var s = sheet();
  var st = { pkgs:null, mine:null, pay:null, admin:false, busy:null, pick:null, err:false, method:'vodafone' };
  var opened = false;
  function money(n){ return fmtNum(Number(n) || 0); }
  /* the two statuses in his own words: a request is not a payment until it is verified */
  function statusText(r){
    if (r.status === 'pending') return 'لا يوجد عملية دفع';
    if (r.status === 'confirmed') return 'تم الدفع';
    return 'مرفوض';
  }
  function statusCls(r){
    return r.status === 'pending' ? ' cn-wait' : (r.status === 'confirmed' ? ' cn-ok' : ' cn-no');
  }

  function render(){
    var sc = s.scrollTop;
    /* the server's list is the truth; the local 22 slots only stand in when it is
       empty, and empty slots stay invisible until the owner names a price */
    if (st.pkgs && !st.pkgs.length){ var _lp = coinPacksFromLocal(); if (_lp.length) st.pkgs = _lp; }
    s.innerHTML = '';
    s.appendChild(el('div','cafe-grip'));
    var head = el('div','sh-head');
    head.appendChild(el('h2', null, 'محفظة الكوينز'));
    var bal = el('div','sh-bal');
    var ic = document.createElement('img'); ic.className = 'sh-bal-coin'; ic.alt = '';
    ic.src = 'assets/art/coins/coin_front_512.png';
    bal.appendChild(ic);
    bal.appendChild(el('b', null, money(Coins.balance())));
    head.appendChild(bal);
    var trBtn = el('button','sh-transfer','تحويل كوينز');
    trBtn.type = 'button';
    trBtn.addEventListener('click', function(){
      try { CafeAudio.sfx('tap'); } catch(e){}
      closeOverlay();
      showTransfer();
    });
    head.appendChild(trBtn);
    s.appendChild(head);

    var pick = null;
    if (storeOpen() && st.pkgs) for (var pi = 0; pi < st.pkgs.length; pi++) if (st.pkgs[pi].coins === st.pick) pick = st.pkgs[pi];
    if (pick){
      var box = el('div','sh-buy');
      var bt = el('div','sh-buy-t');
      bt.appendChild(el('b', null, money(pick.coins) + ' كوينز'));
      bt.appendChild(el('span', null, money(pick.price_egp) + ' جنيه'));
      box.appendChild(bt);
      box.appendChild(el('div','cn-sec','ادفع بـ'));
      var chips = el('div','cn-methods');
      PAY_METHODS.forEach(function(m){
        var chip = el('button','cn-method' + (st.method === m.id ? ' on' : ''));
        chip.type = 'button';
        chip.appendChild(el('span','cn-mdot', m.short));
        chip.appendChild(el('span', null, m.name));
        chip.addEventListener('click', function(ev){
          ev.stopPropagation();
          st.method = m.id;
          try { CafeAudio.sfx('tap'); } catch(e){}
          render();
        });
        chips.appendChild(chip);
      });
      box.appendChild(chips);
      var payBox = el('div','cn-pay');
      payBox.appendChild(el('b', null, 'حوّل المبلغ على'));
      function numLine(label, value){
        if (!value) return;
        var row = el('div','cn-numline');
        row.appendChild(el('span','cn-numlab', label));
        var numRow = el('div','cn-numrow');
        numRow.appendChild(el('span','cn-num', value));
        var cp = el('button','cn-copy','انسخ');
        cp.type = 'button';
        cp.addEventListener('click', function(ev){
          ev.stopPropagation();
          try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value); } catch(e){}
          notice('اتنسخ الرقم');
        });
        numRow.appendChild(cp);
        row.appendChild(numRow);
        payBox.appendChild(row);
      }
      if (st.pay){
        numLine('فودافون كاش · اتصالات كاش · أورانج كاش · وي كاش · وي باي', st.pay.vodafone);
        numLine('إنستاباي', st.pay.instapay);
      }
      payBox.appendChild(el('div','cn-paynote','حوّل المبلغ، ابعت الطلب، والكوينز تنزل بعد التأكيد'));
      box.appendChild(payBox);
      var crow = el('div','sh-crow');
      var yes = el('button','cafe-btn', st.busy ? 'بنبعت...' : 'حوّلت، ابعت الطلب');
      if (st.busy) yes.disabled = true;
      yes.addEventListener('click', function(){ send(pick); });
      var no = el('button','cafe-btn cafe-ghost','رجوع');
      no.addEventListener('click', function(){ st.pick = null; st.msg = ''; render(); });
      crow.appendChild(yes); crow.appendChild(no);
      box.appendChild(crow);
      s.appendChild(box);
    }
    if (st.msg) s.appendChild(el('p','sh-msg', st.msg));

    s.appendChild(el('div','cn-sec','تشتري كوينز'));
    if (!st.pkgs){
      s.appendChild(el('p','cafe-note', st.err ? 'مش عارف أجيب الأسعار دلوقتي.' : 'بنجهز الأسعار...'));
      if (st.err){
        var rt = el('button','cafe-btn cafe-ghost','جرّب تاني');
        rt.addEventListener('click', function(){ st.err = false; render(); load(); });
        s.appendChild(rt);
      }
    } else if (!st.pkgs.length){
      s.appendChild(el('p','cafe-note','مفيش باقات متاحة دلوقتي.'));
    } else {
      var SHELVES = [
        { title:'شوية كوينز', min:0,      max:3000 },
        { title:'صندوق كوينز', min:3001,  max:20000 },
        { title:'بنك كوينز',   min:20001, max:Infinity }
      ];
      /* every package in one vertical list, smallest to largest, with the biggest
         ones reachable by the same scroll as the rest. no hidden horizontal shelf. */
      st.pkgs = st.pkgs.slice().sort(function(a,b){ return Number(a.coins) - Number(b.coins); });
      SHELVES.forEach(function(sh){
        var group = st.pkgs.filter(function(p){ return p.coins >= sh.min && p.coins <= sh.max; });
        if (!group.length) return;
        s.appendChild(el('div','cn-sec', sh.title + ' · ' + group.length + ' باقة'));
        var track = el('div','cn-track cn-list');
        group.forEach(function(p){
          var card = el('div','cn-card' + (st.pick === p.coins ? ' cn-on' : ''));
          var size = p.coins >= 500000 ? 84 : (p.coins >= 50000 ? 70 : (p.coins >= 5000 ? 54 : 38));
          var coin = document.createElement('img');
          coin.className = 'cn-coin'; coin.alt = '';
          coin.src = p.coins >= 500000 ? 'assets/art/coins/coins_bank_512.png'
                   : (p.coins >= 50000 ? 'assets/art/coins/coins_box_512.png'
                   : (p.coins >= 5000 ? 'assets/art/coins/coins_few_512.png'
                   : 'assets/art/coins/coin_front_512.png'));
          coin.style.width = size + 'px'; coin.style.height = size + 'px';
          card.appendChild(coin);
          var amt = el('div','cn-amt');
          amt.appendChild(el('b', null, money(p.coins)));
          amt.appendChild(el('span', null, 'كوينز'));
          card.appendChild(amt);
          card.appendChild(el('div','cn-price', money(p.price_egp) + ' جنيه'));
          var go = el('button','cn-go', st.busy === p.coins ? '...' : (st.pick === p.coins ? 'مختار' : 'اطلب'));
          go.disabled = !!st.busy;
          go.addEventListener('click', function(ev){
            ev.stopPropagation();
            st.pick = (st.pick === p.coins ? null : p.coins); st.msg = ''; render(); s.scrollTop = 0;
          });
          card.appendChild(go);
          card.addEventListener('click', function(){
            st.pick = (st.pick === p.coins ? null : p.coins); st.msg = ''; render(); s.scrollTop = 0;
          });
          track.appendChild(card);
        });
        s.appendChild(track);
      });
      if (!storeOpen()){
        s.appendChild(el('p','cafe-note','اكتب الرقم اللي حوّلت منه والرقم اللي حوّلت له في الفورم — أول ما نتأكد من التحويل الكوينز بتنزل.'));
      } else {
        s.appendChild(el('p','cafe-note','الطلب لوحده مش بيضيف كوينز. الكوينز بتوصل بعد ما نتأكد إن الفلوس وصلت.'));
      }

      /* no free coins anywhere: the only way a balance rises is a real transfer
         confirmed by an admin, or a win. the trial button is gone for good. */
    }

    if (!pick && st.pay && (st.pay.vodafone || st.pay.instapay || st.pay.note)){
      var pay = el('div','cn-pay');
      pay.appendChild(el('b', null, 'التحويل على'));
      if (st.pay.vodafone) pay.appendChild(el('div', null, 'فودافون كاش: ' + st.pay.vodafone));
      if (st.pay.instapay) pay.appendChild(el('div', null, 'إنستاباي: ' + st.pay.instapay));
      if (st.pay.note) pay.appendChild(el('div', null, st.pay.note));
      s.appendChild(pay);
    }

    if (st.mine && st.mine.length){
      s.appendChild(el('div','cn-sec','طلباتي'));
      var ml = el('div','cn-list');
      st.mine.slice(0, 5).forEach(function(r){
        var row = el('div','cn-pend' + statusCls(r));
        row.appendChild(el('b', null, money(r.coins) + ' كوينز · ' + money(r.price_egp) + ' جنيه'));
        row.appendChild(el('span', null, statusText(r) + (r.admin_note ? ' · ' + r.admin_note : '')));
        ml.appendChild(row);
      });
      s.appendChild(ml);
      /* the player's side is one line: his request is waiting. the code that turns a
         request into coins is the owner's, on the admin panel, not here. */
      if (st.mine.filter(function(r){ return r.status === 'pending'; }).length){
        s.appendChild(el('p','cafe-note','طلبك مستني تأكيد. الكوينز تنزل أول ما يتأكد التحويل.'));
      }
    }

    if (st.admin){
      var ab = el('button','cafe-btn cafe-ghost','طلبات مستنية (أدمن)');
      ab.addEventListener('click', function(){ closeOverlay(); setTimeout(showCoinAdmin, 80); });
      s.appendChild(ab);
    }
    var adm = el('button','cafe-btn cafe-ghost','لوحة الأدمن');
    adm.style.cssText = 'margin-top:8px;opacity:.75;font-size:12px';
    adm.addEventListener('click', function(){ closeOverlay(); setTimeout(showAdminDoor, 80); });
    s.appendChild(adm);

    s.appendChild(el('p','cafe-note','الهدية اليومية بترجع كل يوم، والكوينز مش بتتحول لفلوس ومش بتتنقل بين اللاعبين.'));

    var shopBtn = el('button','cafe-btn cafe-ghost','متجر الأدوات');
    shopBtn.addEventListener('click', function(){ closeOverlay(); setTimeout(showStore, 80); });
    s.appendChild(shopBtn);
    var passBtn = el('button','cafe-btn cafe-ghost','الباس');
    passBtn.addEventListener('click', function(){ closeOverlay(); setTimeout(function(){ openPlanScreen('pass'); }, 80); });
    s.appendChild(passBtn);
    var a = el('button','cafe-btn cafe-ghost','باقات VIP');
    a.addEventListener('click', function(){ closeOverlay(); setTimeout(showVipShelf, 80); });
    s.appendChild(a);
    var b = el('button','cafe-btn','تمام');
    b.addEventListener('click', closeOverlay);
    s.appendChild(b);
    s.scrollTop = sc;
    if (!opened){ opened = true; openOverlay(s); }
  }

  /* the three things he checks before he approves: the number the money came from,
     the number it went to, and the picture of the transfer. the coins are not touched
     here: the row lands as pending and only the admin's approval moves a coin. */
  function send(p){
    var f = sheet();
    f.appendChild(el('h2', null, 'تأكيد التحويل'));
    f.appendChild(el('p','cafe-note','حوّل ' + money(p.price_egp) + ' جنيه على الرقم اللي فوق، وبعدها اكتب بياناتك هنا وارفع صورة التحويل.'));

    function field(label, attrs, value){
      var w = el('div');
      w.style.cssText = 'margin-bottom:10px';
      var l = el('div', null, label);
      l.style.cssText = 'font-size:12px;font-weight:800;color:#b9c4d6;margin-bottom:6px';
      var i = document.createElement('input');
      i.className = 'cafe-area';
      i.style.cssText = 'width:100%;height:44px;padding:10px 12px;border-radius:12px;font-family:inherit;font-size:15px';
      Object.keys(attrs || {}).forEach(function(k){ i.setAttribute(k, attrs[k]); });
      if (value) i.value = value;
      w.appendChild(l); w.appendChild(i); f.appendChild(w);
      return i;
    }
    var from = field('الرقم اللي حوّلت منه', { inputmode:'tel', dir:'ltr', placeholder:'01xxxxxxxxx' });
    var to = field('الرقم اللي حوّلت له', { inputmode:'tel', dir:'ltr', placeholder:'01xxxxxxxxx' }, (st.pay && (st.pay.vodafone || st.pay.instapay)) || '');
    var amount = field('المبلغ اللي حوّلته (جنيه)', { inputmode:'numeric', dir:'ltr' }, String(p.price_egp || ''));
    /* optional, never required: the reference on the transfer slip. an old request
       without it still goes through untouched */
    var txn = field('رقم العملية (اختياري)', { inputmode:'text', dir:'ltr', placeholder:'من رسالة التحويل' });

    var fw = el('div'); fw.style.cssText = 'margin-bottom:10px';
    var fl = el('div', null, 'صورة التحويل');
    fl.style.cssText = 'font-size:12px;font-weight:800;color:#b9c4d6;margin-bottom:6px';
    var file = document.createElement('input');
    file.type = 'file'; file.accept = 'image/*,application/pdf';
    /* the browser paints its own "Choose File" button in English: hide it and give the
       form an Arabic picker that names the file the player chose */
    file.style.display = 'none';
    var pick = el('button','cafe-btn cafe-ghost','اختار صورة التحويل');
    pick.type = 'button';
    var pickName = el('span', null, 'مفيش صورة مختارة');
    pickName.style.cssText = 'font-size:12px;color:#b9c4d6;font-weight:700';
    pick.addEventListener('click', function(){ try { file.click(); } catch(e){} });
    file.addEventListener('change', function(){
      var f0 = file.files && file.files[0];
      pickName.textContent = f0 ? f0.name : 'مفيش صورة مختارة';
    });
    fw.appendChild(fl); fw.appendChild(pick); fw.appendChild(pickName); fw.appendChild(file); f.appendChild(fw);

    var msg = el('p','sc-err','');
    msg.style.cssText = 'color:#ff9a9a;font-size:12.5px;font-weight:800;margin:4px 0';
    f.appendChild(msg);

    var go = el('button','cafe-btn','ابعت الطلب');
    var busy = false;
    go.addEventListener('click', async function(){
      if (busy) return;
      msg.textContent = '';
      var fromV = String(from.value || '').replace(/[^0-9+]/g,'');
      var toV = String(to.value || '').replace(/[^0-9+]/g,'');
      var amtV = Number(String(amount.value || '').replace(/[^0-9.]/g,''));
      if (fromV.length < 8){ msg.textContent = 'اكتب الرقم اللي حوّلت منه صح'; return; }
      if (toV.length < 8){ msg.textContent = 'اكتب الرقم اللي حوّلت له صح'; return; }
      if (!amtV){ msg.textContent = 'اكتب المبلغ اللي حوّلته'; return; }
      if (!file.files || !file.files[0]){ msg.textContent = 'ارفع صورة التحويل'; return; }
      /* the limits are checked here first, so the message names the real problem
         instead of a generic failure after a long upload */
      var pf = file.files[0];
      if (pf.size > 5 * 1024 * 1024){ msg.textContent = 'الصورة أكبر من 5 ميجا — صوّرها تاني بجودة أقل'; return; }
      var ptype = String(pf.type || '');
      if (ptype && !/^image\/(jpeg|png|webp)$/.test(ptype) && ptype !== 'application/pdf'){
        msg.textContent = 'نوع الملف مش مدعوم — ارفع صورة JPG أو PNG أو PDF';
        return;
      }
      busy = true; go.disabled = true; go.textContent = 'بيرفع الصورة…';
      try {
        var path = await CafeBackend.uploadProof(file.files[0]);
        go.textContent = 'بيبعت الطلب…';
        var txnV = String(txn.value || '').trim().slice(0, 40);
        var r = await CafeBackend.submitTopupFull(p.coins, amtV, st.method, path, fromV, toV, txnV);
        if (!r || r.ok === false) throw new Error((r && r.error) || 'الطلب ماحصلش');
        st.msg = 'الطلب وصل. الكوينز تنزل أول ما نتأكد إن التحويل وصلك.';
        try { CafeAudio.sfx('win'); } catch(e){}
        try { notice('الطلب وصل — الكوينز تنزل أول ما نتأكد إن التحويل وصلك', true); } catch(e){}
        closeOverlay(); loadMine(); render(); s.scrollTop = 0;
      } catch(e){
        var raw = (e && e.message) ? String(e.message) : '';
        if (raw.indexOf('topup_one_pending_per_player') >= 0 || raw.indexOf('duplicate key') >= 0){
          msg.textContent = 'عندك طلب شحن لسه مستني المراجعة — استنى ما يتراجع الأول';
        } else {
          msg.textContent = raw || 'الطلب ماحصلش — جرب تاني';
        }
        go.disabled = false; go.textContent = 'ابعت الطلب';
      } finally { busy = false; }
    });
    f.appendChild(go);
    var cancel = el('button','cafe-btn cafe-ghost','إلغاء');
    cancel.addEventListener('click', function(){ closeOverlay(); render(); });
    f.appendChild(cancel);
    openOverlay(f);
  }

  function loadMine(){
    var be = window.CafeBackend;
    if (be && be.myTopups){
      be.myTopups().then(function(items){
        st.mine = (items || []).map(function(r){
          return { coins: Number(r.coins) || 0, amount: r.amount, status: r.status, created_at: r.created_at,
                   method: r.method, note: r.note };
        });
        render();
      }).catch(function(){});
      return;
    }
    window.CafePurchase.mine().then(function(r){
      st.mine = Array.isArray(r) ? r : [];
      render();
    }).catch(function(){});
  }

  /* the shelf never depends on the network being up or the account being ready: the
     packages and the numbers are known, so the screen paints at once and the server
     answers later if it can */
  var LOCAL_PKGS = [
    {coins:1000, price_egp:10}, {coins:2000, price_egp:20}, {coins:3000, price_egp:40},
    {coins:5000, price_egp:60}, {coins:7000, price_egp:80}, {coins:9000, price_egp:90},
    {coins:10000, price_egp:100}, {coins:15000, price_egp:150}, {coins:20000, price_egp:200},
    {coins:50000, price_egp:500}, {coins:100000, price_egp:1000}, {coins:200000, price_egp:2000},
    {coins:500000, price_egp:5000}, {coins:1000000, price_egp:10000}
  ];
  var LOCAL_PAY = { vodafone: '01113610936', instapay: '01112494998', note: 'حوّل على الرقم، ابعت الطلب، والكوينز تنزل بعد التأكيد' };
  function load(){
    var B = window.CafeBackend;
    st.pkgs = LOCAL_PKGS.slice();
    st.pay = LOCAL_PAY; window.__payDetails = LOCAL_PAY;
    st.err = false; render();
    if (!B || !B.signedIn()){ return; }
    /* the owner's own price list is what he sells: the shelf shows it, and the
       server still decides whether a request is one it will take */

    loadMine();
    window.CafePurchase.payDetails().then(function(p){ if (p && (p.vodafone || p.instapay)){ st.pay = p; window.__payDetails = p; render(); } }).catch(function(){});
    window.CafePurchase.isAdmin().then(function(r){ st.admin = !!(r && r.admin); render(); }).catch(function(){});
    /* if the owner's table on the server has its own list, that list wins for the
       coin amounts it names, so an edit there shows up here without a rebuild */
    try {
      window.CafePurchase.packagesTable().then(function(rows){
        if (!rows || !rows.length) return;
        var byCoins = {}, out = [];
        LOCAL_PKGS.forEach(function(p){ byCoins[p.coins] = { coins: p.coins, price_egp: p.price_egp }; });
        rows.forEach(function(r){ var c = Number(r.coins); if (!c) return; byCoins[c] = { coins: c, price_egp: Number(r.price_egp) }; });
        Object.keys(byCoins).map(Number).sort(function(x,y){ return x - y; }).forEach(function(c){ out.push(byCoins[c]); });
        st.pkgs = out; render();
      }).catch(function(){});
    } catch(e) {}
  }

  render();
  load();
}

/* the queue behind the wallet: only an admin sees it, and a tap here is the only
   thing in the app that can turn a request into coins. */
/* the owner's door: a code opens the panel, the panel lists every pending transfer and
   confirming one is what puts coins on a player's balance. the player never sees this. */
function showAdminDoor(){
  var s = sheet();
  s.appendChild(el('div','cafe-grip'));
  s.appendChild(el('h2', null, 'لوحة الأدمن'));
  s.appendChild(el('p','cafe-note','اكتب كود الأدمن عشان تفتح الطلبات المستنية.'));
  var inp = el('input','cafe-input');
  inp.setAttribute('placeholder','كود الأدمن');
  inp.setAttribute('maxlength','24');
  s.appendChild(inp);
  var go = el('button','cafe-btn','افتح');
  go.addEventListener('click', function(){
    var code = String(inp.value || '').trim();
    if (!code){ notice('اكتب الكود'); return; }
    go.disabled = true; go.textContent = '...';
    window.CafeBackend.rpc('admin_requests_code', { p_code: code }).then(function(rows){
      go.disabled = false; go.textContent = 'افتح';
      closeOverlay();
      setTimeout(function(){ showAdminPanel(code, Array.isArray(rows) ? rows : []); }, 80);
    }).catch(function(){ go.disabled = false; go.textContent = 'افتح'; notice('الكود مش صح'); });
  });
  s.appendChild(go);
  var close = el('button','cafe-btn cafe-ghost','تمام');
  close.addEventListener('click', closeOverlay);
  s.appendChild(close);
  openOverlay(s);
}

function showAdminPanel(code, rows){
  var s = sheet();
  s.appendChild(el('div','cafe-grip'));
  s.appendChild(el('h2', null, 'الطلبات المستنية'));
  if (!rows.length) s.appendChild(el('p','cafe-note','مفيش طلبات مستنية.'));
  rows.forEach(function(r){
    var card = el('div','cn-row');
    var amt = el('div','cn-amt');
    amt.appendChild(el('b', null, fmtNum(Number(r.coins) || 0)));
    amt.appendChild(el('span', null, 'كوينز · ' + fmtNum(Number(r.price_egp) || 0) + ' جنيه'));
    card.appendChild(amt);
    card.appendChild(el('div','cn-price', String(r.player || '')));
    var yes = el('button','cn-go','تأكيد');
    yes.addEventListener('click', function(){
      yes.disabled = true; yes.textContent = '...';
      window.CafeBackend.rpc('admin_confirm_code', { p_id: r.id, p_code: code, p_approve: true })
        .then(function(res){
          notice('اتأكد · الكوينز نزلت');
          try { if (res && res.balance != null && window.CafeBackend.setBalance) CafeBackend.setBalance(res.balance); } catch(e){}
          refreshWallet();
          closeOverlay();
          window.CafeBackend.rpc('admin_requests_code', { p_code: code }).then(function(list){
            setTimeout(function(){ showAdminPanel(code, Array.isArray(list) ? list : []); }, 80);
          }).catch(function(){});
        })
        .catch(function(){ yes.disabled = false; yes.textContent = 'تأكيد'; notice('مش عارف أأكد دلوقتي'); });
    });
    card.appendChild(yes);
    s.appendChild(card);
  });
  var close = el('button','cafe-btn','تمام');
  close.addEventListener('click', closeOverlay);
  s.appendChild(close);
  openOverlay(s);
}

function showCoinAdmin(){
  if (guestMode()){ notice('محتاج حساب.'); return; }
  var s = sheet();
  var st = { rows:null, busy:null, err:false, pay:null, tiers:null, saving:false, draft:{} };
  var opened = false;
  function money(n){ return fmtNum(Number(n) || 0); }

  function render(){
    var sc = s.scrollTop;
    s.innerHTML = '';
    s.appendChild(el('div','cafe-grip'));
    s.appendChild(el('h2', null, 'لوحة الأدمن'));
    s.appendChild(el('p','cafe-note','الأدمن بس. من هنا بتتحط أرقام التحويل والباقات، والتأكيد بيضيف الكوينز ويكتب صف في السجل.'));

    /* his numbers: empty by default, saved as data, no rebuild */
    s.appendChild(el('div','cn-sec','أرقام التحويل'));
    var pay = st.pay || {};
    ['vodafone','instapay','note'].forEach(function(k){
      var wrap = el('div','ad-field');
      var lab = el('span','ad-lab', k === 'vodafone' ? 'فودافون كاش' : (k === 'instapay' ? 'إنستاباي' : 'ملاحظة'));
      var inp = document.createElement('input');
      inp.className = 'ad-inp';
      inp.type = 'text';
      inp.value = (st.draft[k] !== undefined) ? st.draft[k] : (pay[k] || '');
      inp.setAttribute('inputmode', k === 'note' ? 'text' : 'tel');
      inp.addEventListener('input', function(){ st.draft[k] = inp.value; });
      wrap.appendChild(lab); wrap.appendChild(inp);
      s.appendChild(wrap);
    });
    var saveRow = el('button','cafe-btn', st.saving ? 'بنحفظ...' : 'احفظ الأرقام');
    saveRow.disabled = !!st.saving;
    saveRow.addEventListener('click', function(){ savePay(); });
    s.appendChild(saveRow);

    /* his tiers: same empty-by-default rule */
    s.appendChild(el('div','cn-sec','باقات VIP'));
    if (st.tiers && st.tiers.length){
      var tl = el('div','cn-list');
      st.tiers.forEach(function(t){
        var row = el('div','cn-pend' + (t.active ? ' cn-wait' : ' cn-no'));
        row.appendChild(el('b', null, (t.label || '') + (t.price === null ? '' : ' · ' + money(t.price) + ' جنيه')));
        if (t.perks) row.appendChild(el('span', null, t.perks));
        if (!t.active) row.appendChild(el('span', null, 'مقفولة'));
        if (t.active){
          var del = el('button','cn-go','حذف');
          del.addEventListener('click', function(){ removeTier(t); });
          row.appendChild(del);
        }
        tl.appendChild(row);
      });
      s.appendChild(tl);
    } else {
      s.appendChild(el('p','cafe-note','مفيش باقات. اللي هيتضاف هنا هو اللي هيظهر في شاشة الباقات.'));
    }
    var add = el('div','ad-add');
    var l1 = document.createElement('input'); l1.className='ad-inp'; l1.placeholder='اسم الباقة'; l1.id='ad-tier-label';
    var l2 = document.createElement('input'); l2.className='ad-inp'; l2.placeholder='المزايا'; l2.id='ad-tier-perks';
    var l3 = document.createElement('input'); l3.className='ad-inp'; l3.placeholder='السعر بالجنيه'; l3.type='number'; l3.id='ad-tier-price';
    add.appendChild(l1); add.appendChild(l2); add.appendChild(l3);
    s.appendChild(add);
    var addBtn = el('button','cafe-btn cafe-ghost','أضف باقة');
    addBtn.addEventListener('click', function(){
      var lab = document.getElementById('ad-tier-label'), per = document.getElementById('ad-tier-perks'), pr = document.getElementById('ad-tier-price');
      addTier(lab ? lab.value : '', per ? per.value : '', pr ? pr.value : '');
    });
    s.appendChild(addBtn);

    s.appendChild(el('div','cn-sec','طلبات الكوينز'));
    if (st.rows === null){
      s.appendChild(el('p','cafe-note', st.err ? 'مش قادر أجيب الطلبات.' : 'بجيب الطلبات...'));
    } else if (!st.rows.length){
      s.appendChild(el('p','cafe-note','مفيش طلبات مستنية.'));
    } else {
      var list = el('div','cn-list');
      st.rows.forEach(function(r){
        var card = el('div','cn-pend cn-wait');
        card.appendChild(el('b', null, money(r.coins) + ' كوينز · ' + money(r.price_egp) + ' جنيه'));
        card.appendChild(el('span', null, (r.player || '') + ' · كود ' + (r.code || '') + ' · ' + payMethodLabel(r.method)));
        if (r.note) card.appendChild(el('span', null, r.note));
        var row = el('div','sh-crow');
        var ok = el('button','cafe-btn', st.busy === r.id ? '...' : 'الفلوس وصلت');
        ok.disabled = !!st.busy;
        ok.addEventListener('click', function(){ decide(r, true); });
        var no = el('button','cafe-btn cafe-ghost','مرفوض');
        no.disabled = !!st.busy;
        no.addEventListener('click', function(){ decide(r, false); });
        row.appendChild(ok); row.appendChild(no);
        card.appendChild(row);
        list.appendChild(card);
      });
      s.appendChild(list);
    }
    var rf = el('button','cafe-btn cafe-ghost','تحديث');
    rf.addEventListener('click', function(){ st.rows = null; st.err = false; render(); load(); });
    s.appendChild(rf);
    var cl = el('button','cafe-btn','تمام');
    cl.addEventListener('click', closeOverlay);
    s.appendChild(cl);
    s.scrollTop = sc;
    if (!opened){ opened = true; openOverlay(s); }
  }

  function decide(r, approve){
    st.busy = r.id; render();
    window.CafePurchase.confirm(r.id, approve, null).then(function(){
      st.busy = null;
      notice(approve ? ('اتأكد. اتحط ' + money(r.coins) + ' كوينز.') : 'الطلب اترفض.');
      st.rows = null; render(); load();
    }).catch(function(e){
      st.busy = null; render();
      notice(coinErr(e));
    });
  }

  function savePay(){
    st.saving = true; render();
    window.CafePurchase.paySettingsSet(st.draft.vodafone || '', st.draft.instapay || '', st.draft.note || '').then(function(p){
      st.saving = false; st.pay = p || null; st.draft = {};
      window.__payDetails = p || null;
      notice('الأرقام اتحفظت.');
      render();
    }).catch(function(e){ st.saving = false; render(); notice(coinErr(e)); });
  }
  function addTier(label, perks, price){
    if (!String(label || '').trim()){ notice('اكتب اسم الباقة.'); return; }
    window.CafePurchase.tierAdd(label, perks, price, 'lifetime').then(function(){
      notice('الباقة اتضافت.');
      st.tiers = null; render(); load();
    }).catch(function(e){ notice(coinErr(e)); });
  }
  function removeTier(t){
    window.CafePurchase.tierRemove(t.id).then(function(){
      notice('الباقة اتقفلت.');
      st.tiers = null; render(); load();
    }).catch(function(e){ notice(coinErr(e)); });
  }

  function load(){
    window.CafePurchase.pending().then(function(r){
      st.rows = Array.isArray(r) ? r : [];
      st.err = false; render();
    }).catch(function(){ st.rows = null; st.err = true; render(); });
    window.CafePurchase.payDetails().then(function(p){ st.pay = p || null; render(); }).catch(function(){});
    window.CafePurchase.tiersAdmin().then(function(t){ st.tiers = Array.isArray(t) ? t : []; render(); }).catch(function(){});
  }

  render();
  load();
}

function landscapeControl(){
  var control=el('button','cg-wide-mode','بالعرض');
  control.type='button';
  control.setAttribute('aria-label','اللعب بالعرض');
  var busy=false;
  function withTimeout(p,ms){
    return Promise.race([Promise.resolve(p), new Promise(function(_,rej){ setTimeout(function(){ rej(new Error('timeout')); },ms); })]);
  }
  control.addEventListener('click',async function(e){
    e.stopPropagation();
    if (busy) return;
    busy=true;
    var label='بالعرض';
    control.textContent='بندوّر...';
    function hint(){
      control.textContent=label;
      var box=control.parentElement;
      if (!box) return;
      var h=box.querySelector('.cg-wide-hint');
      if (!h){
        h=el('span','cg-wide-hint','لف الموبايل بالعرض وفعّل تدوير الشاشة.');
        h.setAttribute('role','status');
        h.addEventListener('click',function(ev){ ev.stopPropagation(); });
        box.appendChild(h);
      }
      var splash=control.closest('.cg-brand-splash');
      if (splash) splash.classList.add('cg-hint-open');
    }
    try {
      if (!screen.orientation || typeof screen.orientation.lock!=='function') throw new Error('no-lock');
      if (!document.fullscreenElement && document.documentElement.requestFullscreen){
        try { await withTimeout(document.documentElement.requestFullscreen(),1200); } catch(err){}
      }
      await withTimeout(screen.orientation.lock('landscape'),1500);
      control.textContent=label;
    } catch(err){
      hint();
    } finally { busy=false; }
  });
  return control;
}

/* One cold-start overlay, shared by the lobby and the sign-in screen. */
/* the ten seconds before the lobby. the app's own film when one is published at
   videos/app-intro.mp4, otherwise the brand lockup. one layer, never both. */
/* the ten seconds before the lobby, with the same bar the games use: the app's own
   film when one is published at videos/app-intro.mp4, otherwise the brand lockup.
   exactly one of them runs, and the bar is the clock either way. */
/* inside the apk the film is served from the packaged copy, not over the network:
   the shell loads the live site, so a relative path would download 1.5MB every open
   and the three second rule would cut the intro before its first frame */
function appShellOn(){
  try { return inShell() || /[?&]app=1(&|$)/.test(location.search); } catch(e){ return false; }
}
function introFilmSrc(){
  return appShellOn() ? 'https://appassets.androidplatform.net/videos/app-intro.mp4' : 'videos/app-intro.mp4';
}

function showAppIntroFilm(done){
  var layer = el('div','cg-gintro cg-appintro');
  layer.setAttribute('dir','rtl');
  /* the film is portrait and the app is landscape: a blurred copy of the same film
     fills the screen behind it, and the film itself is shown whole, never cropped */
  var bg = document.createElement('video');
  bg.className = 'cg-appintro-bg'; bg.src = introFilmSrc();
  bg.muted = true; bg.playsInline = true; bg.preload = 'auto';
  bg.setAttribute('playsinline',''); bg.setAttribute('webkit-playsinline','');
  var v = document.createElement('video');
  v.className = 'cg-gintro-v'; v.src = introFilmSrc();
  v.playsInline = true; v.preload = 'auto';
  v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline','');
  var bar = el('div','cg-gintro-bar');
  var fill = el('div','cg-gintro-fill');
  var pct = el('div','cg-gintro-pct','0%');
  bar.appendChild(fill); bar.appendChild(pct);
  var cap = el('div','cg-gintro-cap','جار تحميل اللعبة');
  layer.appendChild(bg); layer.appendChild(v); layer.appendChild(bar); layer.appendChild(cap);
  document.body.appendChild(layer);
  /* the film is a greeting, not a gate: four seconds at most, and a tap leaves it */
  var DUR = 4, t0 = Date.now(), closed = false, playing = false;
  var guardStart = null, guardEnd = null;
  function finish(){
    if (closed) return; closed = true;
    if (guardStart) clearTimeout(guardStart);
    if (guardEnd) clearTimeout(guardEnd);
    /* the sound belongs to the film: it stops with it */
    try { v.pause(); v.currentTime = 0; } catch(e){}
    try { bg.pause(); bg.currentTime = 0; } catch(e){}
    layer.classList.add('cg-gintro-out');
    layer.style.opacity = '0';
    layer.style.pointerEvents = 'none';
    setTimeout(function(){
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      if (done) done();
    }, 260);
  }
  function tick(){
    if (closed) return;
    var t = Math.min(DUR, (Date.now() - t0) / 1000);
    /* once the film is really running its own clock drives the bar, so a slow phone
       never shows a bar that runs ahead of the picture */
    if (playing && v.duration > 0) t = Math.min(DUR, v.currentTime);
    var pc = Math.round(t / DUR * 100);
    fill.style.width = pc + '%';
    pct.textContent = pc + '%';
    if (pc >= 100){ finish(); return; }
    setTimeout(tick, 90);
  }
  /* the intro is mandatory: nothing the player does closes it. it leaves when the film
     ends, and the guards below only step in when the film cannot play at all */
  function startFilm(){
    try { bg.muted = true; bg.play().catch(function(){}); } catch(e){}
    /* a phone blocks sound until the first tap, and a play() with sound that is refused
       never shows a frame: the film starts muted, which always plays, and the sound is
       switched on the moment the picture is running. the first tap turns it on too. */
    try {
      v.muted = true; v.volume = 1;
      var pr = v.play();
      /* never unmute from script: chrome answers a scripted unmute by PAUSING the
         element, which is why the film showed no picture at all. the sound comes on
         from the first real tap, through unmute() below. */
      if (pr && pr.catch) pr.catch(function(){
        try { v.muted = true; var p2 = v.play(); if (p2 && p2.catch) p2.catch(function(){}); } catch(e){}
      });
    } catch(e){ try { v.muted = true; v.play(); } catch(x){} }
  }
  function unmute(){
    try { v.muted = false; } catch(e){}
  }
  try { document.addEventListener('pointerdown', unmute, {once:true}); document.addEventListener('touchstart', unmute, {once:true}); } catch(e){}
  v.addEventListener('ended', finish, {once:true});
  v.addEventListener('playing', function(){ playing = true; }, {once:true});
  /* nothing waits on loadeddata: the film shows if it arrives, and the layer leaves
     on its own clock either way */
  startFilm();
  /* the film is allowed to load: three seconds was short enough that a phone on a slow
     connection saw a flash and nothing else */
  guardStart = setTimeout(function(){ if (!playing) finish(); }, 3000);
  v.addEventListener('error', finish, {once:true});
  bg.addEventListener('error', function(){}, {once:true});
  guardEnd = setTimeout(finish, 5500);
  /* one tap anywhere leaves the film, and a tap that lands while it fades goes through */
  try { layer.addEventListener('pointerdown', function(e){ try{ e.preventDefault(); }catch(x){} finish(); }, {passive:false}); } catch(e){}
  setTimeout(tick, 90);
  return layer;
}

/* the cinematic film in index.html is the opening: while it is on screen the
   splash film stays out of the way, so two films never play at once */
function cinemaOnScreen(){
  try { var f = document.getElementById('film'); return !!(f && !f.hidden && document.body.contains(f)); } catch(e){ return false; }
}
function showIntro(){
  if (S.introShown || S._introBusy) return false;
  if (cinemaOnScreen()){ S.introShown = true; return false; }
  S._introBusy = true;
  /* one cold-start screen: the film, which carries its own three second deadline and
     its own skip control. nothing here waits on the network, so the lobby is always
     one short step behind it */
  try { showAppIntroFilm(null); } catch(e){}
  S.introShown = true;
  return true;
}

function inGameNow(){
  try { return document.body.classList.contains('in-game'); } catch(e){ return false; }
}
function showDaily(n, vipPct){
  /* a gift sheet on top of a running board hides the dice and the roll button */
  if (inGameNow()){ try { notice('خدت هدية النهاردة: ' + fmtNum(n) + ' كوينز'); } catch(e){} return; }
  var s = sheet();
  s.appendChild(el('h2', null, 'هدية اليوم'));
  s.appendChild(el('div','cafe-big', '+' + fmtNum(n)));
  if (Number(vipPct) > 0){
    s.appendChild(el('div','cafe-note', 'منهم زيادة VIP +' + fmtNum(vipPct) + '٪ على هدية اليوم'));
  }
  s.appendChild(el('p', null, 'كل يوم بتفتح التطبيق بتاخد ' + fmtNum(n) + ' كوينز مجانًا. الكوينز بتتصفر يوميًا وبتتزود تاني كل يوم.'));
  var b = el('button','cafe-btn','يلا نلعب');
  b.addEventListener('click', closeOverlay);
  s.appendChild(b);
  s.appendChild(el('div','cafe-note','الكوينز بتيجي من الهدية اليومية ومكافآت اللعب، وتقدر تشتري كوينز من محفظة الكوينز.'));
  openOverlay(s);
}

function showWeeklyGift(){
  var s = sheet();
  s.appendChild(el('h2', null, 'هدية الأسبوع'));
  s.appendChild(el('div','cafe-note','بتتقبض مرة واحدة كل أسبوع، والرقم بيزيد مع مستوى VIP'));
  var msg = el('div','cafe-note','');
  var b = el('button','cafe-btn','اقبض هدية الأسبوع');
  function back(){ b.disabled = false; b.textContent = 'اقبض هدية الأسبوع'; }
  b.addEventListener('click', function(){
    try { CafeAudio.sfx('tap'); } catch(e){}
    b.disabled = true; b.textContent = 'بنقبض…';
    window.CafeBackend.rpc('claim_weekly_gift', {}).then(function(r){
      if (r && r.ok){
        b.textContent = 'اتقبضت';
        msg.textContent = 'نزل لك ' + fmtNum(r.granted) + ' كوين';
        try { CafeAudio.sfx('win'); } catch(e){}
        refreshWallet();
      } else if (r && r.error === 'already_claimed_this_week'){
        b.textContent = 'خدتها الأسبوع ده';
        msg.textContent = 'تعالى الأسبوع الجاي';
      } else if (r && r.error === 'no_weekly_gift_for_level'){
        b.textContent = 'مش متاحة لمستواك';
        msg.textContent = 'هدية الأسبوع بتبدأ من VIP1';
      } else { back(); msg.textContent = 'مش قادر دلوقتي، جرب تاني'; }
    }).catch(function(){ back(); msg.textContent = 'مش قادر دلوقتي، جرب تاني'; });
  });
  s.appendChild(b);
  s.appendChild(msg);
  openOverlay(s);
}

/* ---------------- shared audio: procedural, no files ---------------- */
var CafeAudio = (function(){
  var ctx = null, master = null, musicGain = null, sfxGain = null, timer = null, step = 0, last = 0;
  var st = { music: 0.35, sfx: 0.6, muted: false, musicOff: false, sfxOff: false };
  /* the bed is a background loop, so it is mixed well under the effects, but the
     old 0.22 multiplier put a track that averages -21 dBFS at about -44 dBFS, which
     is silence on a phone speaker. the file is normalised at build time and this is
     the gain it is played at. */
  var MUSIC_LEVEL = 0.70;
  function load(){
    try { var v = JSON.parse(localStorage.getItem('cafe-audio') || 'null'); if (v) st = Object.assign(st, v); } catch(e){}
  }
  function save(){
    try { localStorage.setItem('cafe-audio', JSON.stringify(st)); return true; }
    catch(e){ if (window.CafeWarn) CafeWarn('save sound', e); return false; }
  }
  load();

  function ensure(){
    if (!ctx){
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = st.muted ? 0 : 1; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = st.music * MUSIC_LEVEL; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = st.sfx * 0.34; sfxGain.connect(master);
    }
    if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
    return ctx;
  }

  function tone(freq, dur, gain, type, slideTo, dest){
    var c = ensure(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(gain, c.currentTime + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(); o.stop(c.currentTime + dur + 0.03);
  }
  function noise(dur, freq, gain, q){
    var c = ensure(); if (!c) return;
    var len = Math.max(1, Math.floor(c.sampleRate * dur));
    var buf = c.createBuffer(1, len, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i=0;i<len;i++) d[i] = (Math.random()*2-1) * Math.pow(1 - i/len, 2.6);
    var src = c.createBufferSource(); src.buffer = buf;
    var bp = c.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value = freq || 1800; bp.Q.value = q || 1.1;
    var g = c.createGain(); g.gain.value = gain;
    src.connect(bp); bp.connect(g); g.connect(sfxGain);
    src.start();
  }

  /* real recorded sounds: Kenney's CC0 interface pack, served from audio/ so
     they work offline. The synth below is only a fallback until a file decodes. */
  var FILES = {
    tap:'audio/tap.wav', pick:'audio/pick.wav', place:'audio/place.wav', deal:'audio/deal.wav',
    flip:'audio/flip.wav', coin:'audio/coin.wav', win:'audio/win.wav', lose:'audio/lose.wav',
    invalid:'audio/invalid.wav', back:'audio/back.wav', close:'audio/close.wav'
  };
  var bufs = {}, loading = false;
  function loadAll(){
    var c = ensure(); if (!c || loading) return; loading = true;
    Object.keys(FILES).forEach(function(k){
      fetch(FILES[k]).then(function(r){ return r.arrayBuffer(); })
        .then(function(b){ return c.decodeAudioData(b); })
        .then(function(buf){ bufs[k] = buf; })
        .catch(function(){});
    });
  }
  function playFile(k, gain, rate){
    var c = ensure(); if (!c || !bufs[k]) return false;
    try {
      var src = c.createBufferSource(); src.buffer = bufs[k];
      if (rate) src.playbackRate.value = rate;
      var g = c.createGain(); g.gain.value = (gain == null ? 1 : gain);
      src.connect(g); g.connect(sfxGain); src.start();
      return true;
    } catch (e) { return false; }
  }
  function seq(list, gap){ list.forEach(function(n, i){ setTimeout(function(){ playFile(n); }, i * (gap || 60)); }); }

  var SFX = {
    /* a soft, short click: quieter than the music, with a tiny tail so it does not
       snap. the old one was loud and flat, which is what he heard as ugly */
    tap:    function(){ if (!playFile('tap', 0.32, 1.12)) { tone(880, 0.035, 0.03, 'sine', 660); setTimeout(function(){ tone(660, 0.03, 0.02, 'sine'); }, 22); } },
    pick:   function(){ if (!playFile('pick', 0.85)) { noise(0.05, 2600, 0.16, 1.4); tone(660, 0.05, 0.05, 'triangle', 520); } },
    place:  function(){ if (!playFile('place', 1)) { noise(0.08, 1500, 0.3, 1.2); tone(180, 0.1, 0.1, 'sine', 110); } },
    deal:   function(){ if (!playFile('deal', 0.9)) noise(0.05, 1500, 0.22, 1.0); },
    flip:   function(){ if (!playFile('flip', 0.9)) tone(660, 0.06, 0.07, 'sine', 880); },
    dice:   function(){ seq(['place', 'flip', 'place'], 70); },
    shuffle:function(){ seq(['deal', 'deal', 'flip'], 80); },
    coin:   function(){ if (!playFile('coin', 0.85)) { tone(988, 0.07, 0.08, 'triangle'); setTimeout(function(){ tone(1319, 0.12, 0.07, 'triangle'); }, 70); } },
    win:    function(){ if (!playFile('win', 1)) { [523,659,784,1047].forEach(function(f,k){ setTimeout(function(){ tone(f, 0.18, 0.1, 'triangle'); }, k*100); }); } },
    lose:   function(){ if (!playFile('lose', 1)) { [392,330,262].forEach(function(f,k){ setTimeout(function(){ tone(f, 0.2, 0.09, 'triangle'); }, k*130); }); } },
    invalid:function(){ if (!playFile('invalid', 0.9)) tone(140, 0.14, 0.1, 'square', 110); },
    back:   function(){ if (!playFile('back', 0.8)) tone(300, 0.08, 0.08, 'sine', 220); },
    close:  function(){ if (!playFile('close', 0.8)) tone(260, 0.08, 0.08, 'sine', 200); },
    step:   function(){ if (!playFile('flip', 0.55)) tone(660, 0.04, 0.05, 'triangle'); },
    hit:    function(){ if (!playFile('invalid', 0.7)) tone(150, 0.18, 0.16, 'sawtooth', 70); },
    home:   function(){ if (!playFile('coin', 0.7)) { tone(660, 0.14, 0.12, 'triangle'); } },
    match:  function(){ if (!playFile('coin', 0.8)) tone(784, 0.12, 0.1, 'triangle'); },
    miss:   function(){ if (!playFile('invalid', 0.55)) tone(300, 0.12, 0.08, 'sine', 220); },
    draw:   function(){ if (!playFile('deal', 0.8)) tone(440, 0.16, 0.1, 'sine'); },
    error:  function(){ if (!playFile('invalid', 0.9)) tone(110, 0.16, 0.14, 'square'); },
    pass:   function(){ if (!playFile('back', 0.7)) tone(210, 0.13, 0.1, 'triangle', 150); },
    /* the storm that opens a run of free spins: a long low rumble, then the crack that
       lands on the reels. synthesised, so it works offline like the rest */
    thunder:function(){ noise(1.3, 150, 0.55, 0.55); setTimeout(function(){ noise(1.0, 95, 0.45, 0.5); }, 190); setTimeout(function(){ noise(0.7, 320, 0.22, 0.8); }, 420); },
    bolt:   function(){ noise(0.12, 5200, 0.5, 1.7); tone(70, 0.3, 0.22, 'sawtooth', 45); },
    /* the three new games: a balloon pop, a tile tap, and a short win. all under a
       second and quieter than the music */
    pop:    function(){ if (!playFile('pop', 0.7)) { noise(0.055, 1900, 0.3, 1.7); tone(300, 0.06, 0.07, 'sine', 95); } },
    tile:   function(){ if (!playFile('tile', 0.6)) { noise(0.032, 4300, 0.2, 2.1); tone(1150, 0.03, 0.04, 'triangle', 900); } },
    fanfare:function(){ if (!playFile('fanfare', 0.8)) { [523,659,784].forEach(function(f,k){ setTimeout(function(){ tone(f, 0.13, 0.07, 'triangle'); }, k*90); }); } },
    /* billiards: the cue strike, ball on ball, and a ball dropping into a pocket */
    cue:    function(){ noise(0.045, 3400, 0.34, 1.5); tone(150, 0.09, 0.12, 'triangle', 85); },
    ball:   function(){ noise(0.026, 5200, 0.20, 2.2); tone(880, 0.022, 0.03, 'sine', 700); },
    pocket: function(){ noise(0.16, 620, 0.20, 0.9); tone(110, 0.20, 0.13, 'sine', 62); },
    rail:   function(){ noise(0.05, 900, 0.17, 1.2); tone(92, 0.07, 0.08, 'sine', 60); }
  };

  /* real recorded café loop (CC0, see audio/LICENSE-music.txt).
     the synth below only covers the seconds before the file is decoded. */
  var CHORDS = [[220,277,330],[196,247,294],[175,220,262],[196,247,311]];
  var MUSIC_SRC = 'audio/music-cafe.mp3';
  var musicBuf = null, musicNode = null, musicLoading = false;

  function loadMusic(){
    if (musicBuf || musicLoading || !ctx) return;
    musicLoading = true;
    fetch(MUSIC_SRC).then(function(r){ return r.arrayBuffer(); })
      .then(function(b){ return new Promise(function(res, rej){ ctx.decodeAudioData(b, res, rej); }); })
      .then(function(buf){ musicBuf = trimLoop(buf); musicLoading = false;
        if (!st.musicOff && !st.muted && !musicNode) startMusic(); })
      .catch(function(){ musicLoading = false; });
  }
  /* the recorded bed starts with 2.57 s of silence and ends on a fade, so looping
     the raw file would give a silent hole and a level jump every two minutes.
     the audible part is cut out and its tail is crossfaded into its head, which
     makes the seam inaudible instead of a click. */
  function trimLoop(buf){
    try {
      var sr = buf.sampleRate;
      var start = Math.floor(2.57 * sr), end = Math.floor(119.85 * sr);
      var len = end - start, fade = Math.floor(1.2 * sr);
      if (len < fade * 3) return buf;
      var out = ctx.createBuffer(buf.numberOfChannels, len, sr);
      for (var ch = 0; ch < buf.numberOfChannels; ch++){
        var src = buf.getChannelData(ch), dst = out.getChannelData(ch), i, j, w;
        for (i = 0; i < len; i++) dst[i] = src[start + i];
        for (j = 0; j < fade; j++){
          w = j / fade;
          dst[j] = dst[j] * w + dst[len - fade + j] * (1 - w);
        }
      }
      return out;
    } catch(e){ return buf; }
  }
  function playLoop(){
    if (!musicBuf || !ctx || musicNode) return true;
    try {
      musicNode = ctx.createBufferSource();
      musicNode.buffer = musicBuf;
      musicNode.loop = true;
      musicNode.connect(musicGain);
      musicNode.start(0);
      return true;
    } catch(e){ musicNode = null; return false; }
  }
  function stopLoop(){ if (musicNode){ try { musicNode.stop(); } catch(e){} try { musicNode.disconnect(); } catch(e){} musicNode = null; } }
  function startMusic(){
    ensure();
    loadMusic();
    if (playLoop()) return;              /* real track playing */
    if (timer) return;                    /* synth fallback already running */
    timer = setInterval(function(){
      if (st.muted || st.musicOff || st.music <= 0.001 || !ctx) return;
      if (playLoop()){ clearInterval(timer); timer = null; return; }
      var ch = CHORDS[step % CHORDS.length];
      ch.forEach(function(f, i){ tone(f, 2.6, 0.05, 'sine', null, musicGain); });
      if (step % 2 === 0) tone(ch[2] * 2, 1.1, 0.035, 'triangle', null, musicGain);
      step++;
    }, 2600);
  }
  function stopMusic(){ stopLoop(); if (timer){ clearInterval(timer); timer = null; } }

  /* the launch sting: two-operator FM, three rising notes, about nine tenths of a
     second, and the music bed ducks under it so the sting is the only thing heard */
  function sting(){
    var c = ensure();
    if (!c || st.muted) return;
    var now = c.currentTime + 0.02;
    if (musicGain && !st.musicOff){
      var bed = st.music * MUSIC_LEVEL;
      try {
        musicGain.gain.cancelScheduledValues(now);
        musicGain.gain.setTargetAtTime(bed * 0.15, now, 0.05);
        musicGain.gain.setTargetAtTime(bed, now + 1.05, 0.28);
      } catch(e){}
    }
    [392.00, 523.25, 659.25].forEach(function(f, i){
      var t0 = now + i * 0.22;
      var car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
      car.type = 'sine'; car.frequency.value = f;
      mod.type = 'sine'; mod.frequency.value = f * 2;
      mg.gain.value = f * 0.85;
      mod.connect(mg); mg.connect(car.frequency);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
      car.connect(g); g.connect(master);
      car.start(t0); mod.start(t0);
      car.stop(t0 + 0.36); mod.stop(t0 + 0.36);
    });
  }

  /* ---------- the section music: four loops, one at a time, crossfaded ---------- */
  var TRACKS = {
    table: 'assets/music/table.mp3',
    cards: 'assets/music/cards.mp3',
  };
  var trackId = null, trackEl = null, lastTrack = null, trackEls = {};

  function fadeTo(node, to, ms){
    if (!node) return;
    var from = node.volume || 0, t0 = Date.now();
    if (node._fade) clearInterval(node._fade);
    node._fade = setInterval(function(){
      var k = Math.min(1, (Date.now() - t0) / ms);
      try { node.volume = Math.max(0, Math.min(1, from + (to - from) * k)); } catch(e){}
      if (k >= 1){
        clearInterval(node._fade); node._fade = null;
        if (to === 0){ try { node.pause(); } catch(e){} }
      }
    }, 40);
  }

  function playTrack(id){
    if (!TRACKS[id]) return;
    lastTrack = id;
    if (st.muted || st.musicOff) return;
    if (trackId === id && trackEl) return;
    var old = trackEl;
    if (old) fadeTo(old, 0, 380);
    /* one element per track, reused: a fresh Audio on every section change piles
       up decoders on a weak phone */
    var node = trackEls[id];
    if (!node){ node = new Audio(TRACKS[id]); node.loop = true; node.preload = 'auto'; trackEls[id] = node; }
    node.volume = 0;
    try {
      var pr = node.play();
      if (pr && pr.then) pr.then(function(){ fadeTo(node, Math.min(1, st.music * 1.5), 420); })
                           .catch(function(){ /* the browser waits for a tap */ });
      else fadeTo(node, Math.min(1, st.music * 1.5), 420);
    } catch(e){}
    trackEl = node; trackId = id;
  }

  function stopTrack(){
    var old = trackEl;
    trackEl = null; trackId = null;
    if (old) fadeTo(old, 0, 320);
  }

  return {
    playTrack: playTrack, stopTrack: stopTrack, currentTrack: function(){ return trackId; },
    sfx: function(name){ if (st.muted || st.sfxOff) return; var f = SFX[name]; if (f) { last = Date.now(); f(); } },
    tone: function(f, dur, gain, type, to){ if (st.muted || st.sfxOff) return; tone(f, dur, gain, type, to); },
    noise: function(dur, freq, gain, q){ if (st.muted || st.sfxOff) return; noise(dur, freq, gain, q); },
    startMusic: startMusic, stopMusic: stopMusic, sting: sting,
    state: function(){ return { music: st.music, sfx: st.sfx, muted: st.muted, musicOff: st.musicOff, sfxOff: st.sfxOff }; },
    setMusic: function(v){ st.music = Math.max(0, Math.min(1, v)); if (musicGain) musicGain.gain.value = st.music * MUSIC_LEVEL; save(); },
    setSfx: function(v){ st.sfx = Math.max(0, Math.min(1, v)); if (sfxGain) sfxGain.gain.value = st.sfx * 0.34; save(); },
    setMuted: function(m){
      st.muted = !!m;
      if (master) master.gain.value = st.muted ? 0 : 1;
      var saved = save();
      /* a muted bed must be stopped, not just silenced: a playing source still
         costs battery in a pocket. a browser that refuses to start audio must not
         take the save result down with it, or the sheet cannot report the write */
      try {
        if (st.muted) { stopMusic(); stopTrack(); }
        else if (!st.musicOff) { startMusic(); if (lastTrack) playTrack(lastTrack); }
      } catch(e){ if (window.CafeWarn) CafeWarn('sound switch', e); }
      return saved;
    },
    setMusicOff: function(v){ st.musicOff = !!v; save(); if (st.musicOff) { stopMusic(); stopTrack(); } else if (!st.muted) { startMusic(); if (lastTrack) playTrack(lastTrack); } },
    setSfxOff: function(v){ st.sfxOff = !!v; save(); },
    running: function(){ return !!(ctx && ctx.state === 'running'); },
    lastAt: function(){ return last; },
    unlock: function(){ var c = ensure(); if (c && c.state === 'suspended' && c.resume) { try { c.resume(); } catch(e){} } loadAll(); return c; }
  };
})();

/* ---------- one sound for every tap, and one mute button on every screen ---------- */
(function(){
  /* a game that already plays its own sound for a card or a piece would otherwise
     get a second, wrong click on top of it, so the selector map comes first */
  var MAP = [
    ['.un-card','deal'], ['.sl-card','place'], ['.tn-card','deal'], ['.bc-card','flip'],
    ['.bj-btn','tap'], ['.sc-tile','tile'], ['.ch-sq','place'], ['.dr-sq','place'],
    ['.bg-sq','place'], ['.fl-cell','place']
  ];
  document.addEventListener('click', function(e){
    var t = e.target; if (!t || !t.closest) return;
    try {
      for (var i=0;i<MAP.length;i++){
        if (t.closest(MAP[i][0])){ CafeAudio.sfx(MAP[i][1]); return; }
      }
      if (t.closest('button, .cafe-btn, .gm-btn, .sec-buy, [role="button"]')) CafeAudio.sfx('tap');
    } catch(x){}
  }, true);
})();

(function(){
  if (document.getElementById('cafe-mute-btn')) return;
  var st = document.createElement('style');
  st.textContent = `
  #cafe-mute-btn{position:fixed;left:8px;top:8px;transform:none;z-index:9999;
    width:48px;height:48px;border:1px solid rgba(243,197,106,.45);border-radius:13px;
    background:rgba(8,12,9,.72);display:grid;place-items:center;padding:0;cursor:pointer;
    box-shadow:2px 3px 12px rgba(0,0,0,.5);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}
  #cafe-mute-btn:active{transform:scale(.94)}
  /* جوه أي لعبة: الزرار في الهيدر فوق شمال. على الرئيسية سايبه مكانه فوق شريط التنقل */
  body.in-game #cafe-mute-btn{top:8px!important;bottom:auto!important;left:8px!important;transform:none!important;z-index:9999!important}

  #cafe-mute-btn svg{width:20px;height:20px;display:block}
  #cafe-mute-btn.off{border-color:rgba(226,104,92,.6)}
  `;
  document.head.appendChild(st);
  var b = document.createElement('button');
  b.id = 'cafe-mute-btn';
  b.setAttribute('aria-label', 'كتم الصوت');
  function paint(){
    var muted = false;
    try { muted = CafeAudio.state().muted; } catch(e){}
    b.classList.toggle('off', muted);
    b.setAttribute('aria-pressed', muted ? 'true' : 'false');
    b.title = muted ? 'الصوت مقفول · دوس تفتحه' : 'الصوت شغّال · دوس تقفله';
    b.innerHTML = muted
      ? '<svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z" fill="#E2685C"/><path d="M15.5 9l5 6M20.5 9l-5 6" stroke="#E2685C" stroke-width="1.9" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z" fill="#F3C56A"/><path d="M15 8.6a4.6 4.6 0 010 6.8M17.6 6.2a8 8 0 010 11.6" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round"/></svg>';
  }
  b.addEventListener('click', function(e){
    e.stopPropagation();
    var now = false;
    try { now = CafeAudio.state().muted; } catch(err){}
    try { CafeAudio.setMuted(!now); } catch(err){}
    paint();
    if (now){ try { CafeAudio.sfx('tap'); } catch(err){} }
  });
  function attach(){
    if (!document.body.contains(b)) document.body.appendChild(b);
    paint();
  }
  attach();
  /* a screen that rebuilds the page (a game, a section, the admin view) can drop the
     button with the rest of the body, so it is put back on any DOM change */
  setInterval(attach, 1200);
  window.CafeMuteBtn = { paint: paint, attach: attach };
})();

/* the phone refuses audio before a real touch: the first tap unlocks the engine
   and starts the music, and leaving the app stops it so nothing plays over a
   call or in the background */
(function(){
  var started = false;
  function firstGesture(){
    try { CafeAudio.unlock(); } catch(e){}
    if (!started){
      started = true;
      var a = CafeAudio.state();
      if (!a.muted && !a.musicOff) { try { CafeAudio.startMusic(); } catch(e){} }
    }
  }
  ['pointerdown','touchstart','keydown'].forEach(function(ev){
    try { document.addEventListener(ev, firstGesture, { passive: true }); } catch(e){ document.addEventListener(ev, firstGesture); }
  });
  document.addEventListener('visibilitychange', function(){
    try {
      if (document.hidden){ CafeAudio.stopMusic(); }
      else {
        var a = CafeAudio.state();
        if (!a.muted && !a.musicOff){ CafeAudio.unlock(); CafeAudio.startMusic(); }
      }
    } catch(e){}
  });
  window.addEventListener('pagehide', function(){ try { CafeAudio.stopMusic(); } catch(e){} });
})();

/* the connection line: offline is a mode of the app, not a failure of it.
   online means the balance and the machines are real; offline means training
   without coins, and nothing played offline touches a balance. */
(function(){
  var el = document.createElement('div');
  el.id = 'cafe-net';
  el.setAttribute('aria-live', 'polite');
  /* online is the normal state, so it gets a quiet dot and no words; offline is the
     state that changes what he can do, so it gets the loud line, at the top of the
     screen where the footer cannot sit under it */
  function paint(){
    var on = navigator.onLine !== false;
    el.textContent = on ? '' : 'من غير إنترنت · تدريب من غير كوينز';
    el.className = on ? 'cafe-net-on' : 'cafe-net-off';
    el.setAttribute('title', on ? 'متصل' : 'من غير إنترنت');
  }
  function mount(){ if (!el.parentNode) document.body.appendChild(el); paint(); }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  window.addEventListener('online', paint);
  window.addEventListener('offline', paint);
  setInterval(paint, 5000);
})();

/* one tap sound for every button, without doubling a button's own sound */
document.addEventListener('click', function(e){
  try {
    var t = e.target;
    while (t && t !== document && !(t.tagName === 'BUTTON' || t.getAttribute && (t.getAttribute('role') === 'button' || t.classList.contains('h2card')))) t = t.parentNode;
    if (!t || t === document) return;
    if (Date.now() - CafeAudio.lastAt() < 70) return;
    CafeAudio.sfx('tap');
  } catch(err){}
}, false);

window.CafeGames = window.CafeGames || {};
window.CafeGames.avatarNode = function(id, cls, size){
  var p = Profile.current();
  return avatarNode(id || (p ? p.avatar : AVATARS[0].id), cls || 'ava-node', size);
};
window.CafeGames.myAvatar = function(){ var p = Profile.current(); return p ? p.avatar : AVATARS[0].id; };
/* the trial top-up exists for test builds only. a release build sets this to false and
   deploy.mjs refuses to publish while it is true, so the button cannot ride into a Play
   release. the server flag is the second lock: with settings.trial_topup.on off the
   function refuses even if a client asks */
var TRIAL_BUILD = false;
/* ===== بالِت التطبيق: كل الألعاب تاخد ألوانها من هنا ===== */
window.CAFE_PAL = window.CAFE_PAL || {
  gold:0xD9A94C, goldLight:0xF3C56A, goldPale:0xF6DCA0,
  cream:0xF2E4C2, stone:0xE4D3AE, stone2:0xCBB68C, sand:0xC9A96B, sandDark:0xB99760,
  green:0x123024, greenMid:0x1B3F2F, greenDeep:0x1E5C41, greenDark:0x0A1E15,
  brown:0x6B4A2A, brownLight:0x8A5A2B, brownDark:0x2B1A0E,
  peach:0xE8A87C, sunset:0xE07A4F, terracotta:0xB03A2E, ink:0x22160A
};
/* ===== المنطقة الآمنة: كل لعبة تحسب مقاساتها من أبعاد الشاشة الحقيقية،
   مش من أرقام ثابتة. محمد ٨:٠٢ص: «كل لعبة فيها هامش آمن ٢٤px من كل حرف». ===== */
window.CafeSafe = window.CafeSafe || (function(){
  var MARGIN = 24;      /* هامش آمن من كل حرف */
  var BOTTOM = 64;      /* شريط الأزرار السفلي اللي بيمشي فوق كل لعبة */
  function rect(hostEl, opt){
    opt = opt || {};
    var h = hostEl || (typeof S !== 'undefined' && S.hostEl) || document.body;
    var r = h.getBoundingClientRect();
    var m = (opt.margin == null) ? MARGIN : opt.margin;
    var bt = (opt.bottom == null) ? BOTTOM : opt.bottom;
    var tp = opt.top || 0;
    var w = Math.max(0, r.width - m * 2);
    var hh = Math.max(0, r.height - m * 2 - bt - tp);
    return {
      x: r.left + m, y: r.top + m + tp, w: w, h: hh,
      right: r.left + m + w, bottom: r.top + m + tp + hh,
      cx: r.left + m + w / 2, cy: r.top + m + tp + hh / 2,
      side: Math.min(w, hh),
      hostW: r.width, hostH: r.height, margin: m, bottomPad: bt
    };
  }
  /* يظبط مقاس عنصر على المنطقة الآمنة بالكامل */
  function fit(el, hostEl, opt){
    var q = rect(hostEl, opt);
    el.style.width = q.w + 'px'; el.style.height = q.h + 'px';
    return q;
  }
  /* مربّع جوه المنطقة الآمنة: أصغر الاتنين */
  function square(hostEl, opt){
    var q = rect(hostEl, opt);
    var s = Math.min(q.w, q.h);
    return { size: s, x: q.cx - s / 2, y: q.cy - s / 2, w: s, h: s,
             left: q.cx - s / 2, top: q.cy - s / 2, right: q.cx + s / 2, bottom: q.cy + s / 2,
             hostW: q.hostW, hostH: q.hostH, margin: q.margin };
  }
  return { rect: rect, fit: fit, square: square, MARGIN: MARGIN, BOTTOM: BOTTOM };
})();
if (window.CafeGames) window.CafeGames.safeRect = window.CafeSafe.rect;
if (window.CafeGames) window.CafeGames.safeSquare = window.CafeSafe.square;
var BUILD_VERSION = '2131';   /* stamped by deploy.mjs on every build */
var DEV_MODE = /[?&]dev=1/.test(location.search);
try { if (!DEV_MODE){ var _vs = document.createElement('style'); _vs.id='cafe-dev-hide';
  _vs.textContent = '.cafe-ver,.ge-ver,.sec-ver,.game-ver,.cafe-build-row{display:none !important}';
  document.head.appendChild(_vs); } } catch(e){}
var APP_VERSION = '114';
var SEEN_KEY = 'cafe-seen-version';
var CHANGELOG = [
  { v:'114', date:'18 ديسمبر', items:['الكوبايات والتفاح بقوا طاولة كاملة بتاخد الشاشة، والقطع بقت كبيرة وواضحة على الجوخ.','الكوبايات بتتبدل بحركة حقيقية، والكورة بتظهر تحت الكوباية اللي فيها.','التفاحة المختارة بتطلع لفوق وتطير للعدّاد، والرقم بيعد لوحده.','ماكينة السلوت بقت واخدة الشاشة كلها، وجدول الدفع بقى زرار واحد على الجنب.','صوت لكل لعبة: الدوران، والوقفة، والكسبان والخسران، وموسيقى الكافيه بقت مسموعة.'] },
  { v:'98', date:'16 ديسمبر', items:['العضوية بقت كارت حقيقي: اسمك ورصيدك مكتوبين عليه.'], },
  { v:'96', date:'16 ديسمبر', items:['ظل الكأس بقى ناعم حوالين الكاس نفسه مش مستطيل.'], },
  { v:'95', date:'16 ديسمبر', items:['كأس البطولات بقى حقيقي بخلفية شفافة وظل تحته، وشريط لودو العلوي بقى أغمق شوية.'], },
  { v:'94', date:'16 ديسمبر', items:['خلفية جديدة زاهية ورا كل الألعاب الأربعة، والألواح لسه واضحة فوقها.'], },
  { v:'93', date:'16 ديسمبر', items:['كأس حقيقي في البطولات، وصورة الكافيه في أول المتجر.'], },
  { v:'92', date:'16 ديسمبر', items:['إصلاح: زر بدء لودو كان بيفشل بعد اختيار كوينز الدخول.'], },
  { v:'91', date:'16 ديسمبر', items:['هدية اليوم بقت تتحسب على السيرفر تاني (كانت واقفة).','صورتك ظاهرة جنب اسمك جوه إكس أو والذاكرة ولودو.'], },
  { v:'90', date:'16 ديسمبر', items:['نصوص كروت الألعاب بقت تقول إن كوينز الدخول تختارها قبل الماتش.'], },
  { v:'89', date:'16 ديسمبر', items:['كوينز الدخول: تختار 50 أو 75 أو 100 قبل الماتش، وتشوف هتاخد كام لو كسبت. الدخول بيتخصم على السيرفر.','الخسارة بتاكل كوينز الدخول، والفوز بيرجّعها ومعاها 50٪ مكافأة.'], },
  { v:'88', date:'16 ديسمبر', items:['صور الشخصيات ظهرت في الشبكة (كانت بتتحمّل كسولة ومش بتوصل).'], },
  { v:'87', date:'16 ديسمبر', items:['صور الشخصيات بقت متوسطة في دايرة البروفايل وفي شريط اللعبة.'], },
  { v:'86', date:'16 ديسمبر', items:['16 شخصية جاهزة: 8 مجاناً و8 بالكوينز، وكل واحدة بصورتها.'], },
  { v:'85', date:'16 ديسمبر', items:['مفيش رسوم دخول خلاص: الخسارة مش بتكلفك كوينز، واللعب بقى مجاني.'], },
  { v:'84', date:'16 ديسمبر', items:['شخصيات اللعيبة: 16 شخصية، 8 مجاناً و8 بالكوينز، بتظهر جنب اسمك.'], },
  { v:'83', date:'16 ديسمبر', items:['الألوان بقت زاهية: أخضر وأمبر واضحين في الخلفية، ولون كل لعبة بقى مشبع مش باهت.'], },
  { v:'69', date:'16 ديسمبر', items:['فقاعة الإيموجي بقت غامقة عشان الإيموجي يبان واضح عليها.'] },
  { v:'68', date:'16 ديسمبر', items:['إيموجي في الدومينو واللودو: زرار وش بيطلع 6 إيموجي، وإيموجي بيك يطلع فوق الطاولة والكمبيوتر بيرد عليك بواحد.'] },
  { v:'67', date:'16 ديسمبر', items:['سجلّك في كل لعبة بقى ظاهر على غلافها قبل ما تلعب: عدد الماتشات، نسبة الفوز، وأحسن سلسلة انتصارات.','الشاشات بقت بتدخل بحركة ناعمة بدل ما تقلب مرة واحدة.'] },
  { v:'66', date:'16 ديسمبر', items:['كل لعبة بقى ليها لونها جوه اللعبة نفسها: عنوان الغلاف وكارت «العب» وزراير اللعب ودور مين بيلعب، كله بلون اللعبة بدل الدهبي الموحّد.'] },
  { v:'65', date:'16 ديسمبر', items:['ترتيب الألعاب في الرئيسية ثابت: الألعاب اللي بتتلاعب الأول، وبعدها اللي جاي في صف لوحده، في الطولي والعرض.'] },
  { v:'64', date:'16 ديسمبر', items:['خلفية القهوة: صورة أهوة حقيقية بنور دافي وشاي بيطلع بخار ورا الشاشة كلها، بدل اللون الغامق السادة.'] },
  { v:'63', date:'16 ديسمبر', items:['كل لعبة بقى ليها لونها: إطار الكارت واسم اللعبة بلون اللعبة، وكل صف في الرئيسية ليه لونه بدل ما كانوا كلهم نفس اللون.'] },
  { v:'62', date:'16 ديسمبر', items:['الشاشة بالعرض: طاولة الدومينو بقت واخدة كل المساحة، وإيدك وزرايرك في عمود على الجنب بدل ما كانوا تحت الطاولة. واللودو بقى أكبر وبيستغل العرض.'] },
  { v:'61', date:'16 ديسمبر', items:['غلاف إكس-أو بقى صورة أصلية لطقم X و O خشب على قاعدة خشب، مش صورة من برّه.'] },
  { v:'59', date:'16 ديسمبر', items:['غلاف إكس-أو بقى قطع خشب X و O حقيقية على ترابيزة، وغلاف لعبة الذاكرة بقى كروت مقلوبة على الطاولة بدل ما كانوا الاتنين على صورة دومينو.'] },
  { v:'58', date:'16 ديسمبر', items:['شاشتين جداد من الرئيسية: البطولات، والشكاوي اللي بتبعت لنا على واتساب باسمك ورقم لاعبك.'] },
  { v:'57', date:'16 ديسمبر', items:['وضع الستة في الوضع الطولي: الخمسة خصوم بقوا في سطر واحد، والطاولة بقت أوسع وأطول.'] },
  { v:'56', date:'16 ديسمبر', items:['وضع الستة: نقط الخصوم الخمسة بقت جوه شرايط الخصوم نفسها، فشريط النقط فوق اتنضف والطاولة كبرت.'] },
  { v:'55', date:'16 ديسمبر', items:['وضع الستة في الوضع الطولي: شرايط النقط بقت في سطر واحد فوق، والطاولة خدت مساحة أكبر.'] },
  { v:'54', date:'16 ديسمبر', items:['خط أكبر وتد وسع للأزرار: أسماء الخصوم وعدّاد الحجار في وضع الستة، وزر الكوينز وإعدادات اللعبة بقوا أوضح وأسهل في اللمس.'] },
  { v:'53', date:'16 ديسمبر', items:['لون الطاولة بقى بيظهر من أول تشغيل، مش بس بعد ما تختاره من إعدادات اللعبة.'] },
  { v:'52', date:'16 ديسمبر', items:['دومينو ستة على دبل تسعة: أنت وخمسة كمبيوتر، 9 حجار لكل واحد، والنقط من إيد الخمسة.'] },
  { v:'51', date:'16 ديسمبر', items:['وصف الدومينو على الشاشة الرئيسية بقى يطابق الأوضاع الأربعة.'] },
  { v:'50', date:'16 ديسمبر', items:['دومينو أربعة كل واحد لوحده، جنب طاولة الفرق.','لودو بيقول بصراحة إن 4 لاعبين هو أقصى عدد.'] },
  { v:'49', date:'16 ديسمبر', items:['دومينو تلاتة: العب أنت واتنين كمبيوتر، كل واحد لوحده، والنقط بتتحسب من إيدين الخصمين.'] },
  { v:'47', date:'16 ديسمبر', items:['دومينو أربعة أفراد في الوضع الأفقي: اللوحة بقت تاخد مساحتها، والقاعدتين على الجنب بقوا عدّاد صغير.'] },
  { v:'46', date:'16 ديسمبر', items:['شاشة تطورات اللعبة: كل اللي اتغير، الأحدث الأول.'] },
  { v:'45', date:'16 ديسمبر', items:['سجلّك بقى في الملف الشخصي: نسبة الفوز وأحسن سلسلة لكل لعبة.'] },
  { v:'43', date:'16 ديسمبر', items:['وضع التدريب: العب أي لعبة من غير كوينز ومن غير ما تكسب أو تخسر.'] },
  { v:'39', date:'16 ديسمبر', items:['الكمبيوتر في إكس أو بقى بيرد عليك بإيموجي.'] },
  { v:'36', date:'16 ديسمبر', items:['لو إكس أو تعادل، الدخول بيرجع لك.'] }
];

function changelogUnseen(){
  try { return store(SEEN_KEY) !== APP_VERSION; } catch(e){ return false; }
}
function markChangelogSeen(){
  try { store(SEEN_KEY, APP_VERSION); } catch(e){}
  if (S.gearDot) S.gearDot.style.display = 'none';
}

function showChangelog(){
  var s = sheet();
  s.appendChild(el('h2', null, 'تطورات اللعبة'));
  s.appendChild(el('p', null, 'كل اللي اتغير في كافيه جيمز، الأحدث الأول.'));
  CHANGELOG.forEach(function(e){
    var row = el('div','cl-row');
    var head = el('div','cl-head');
    head.appendChild(el('span','cl-v', 'v' + e.v));
    head.appendChild(el('span','cl-date', e.date));
    row.appendChild(head);
    var ul = el('ul','cl-list');
    e.items.forEach(function(txt){ ul.appendChild(el('li', null, txt)); });
    row.appendChild(ul);
    s.appendChild(row);
  });
  var b = el('button','cafe-btn', t('ok'));
  b.addEventListener('click', function(){ markChangelogSeen(); closeOverlay(); });
  s.appendChild(b);
  openOverlay(s);
  markChangelogSeen();
}

/* the sheet says what actually happened: if the device refused the write, the
   change is live for this session and gone on the next open, and it says so */
function markSaveFailed(sheetEl){
  if (!sheetEl) return;
  var n = sheetEl.querySelector('.cafe-savefail');
  if (!n){
    n = el('p','cafe-note cafe-savefail','التغيير شغال دلوقتي، بس الجهاز رفض يحفظه. هيرجع زي ما كان لما تقفل التطبيق وتفتحه تاني.');
    var first = sheetEl.querySelector('.cafe-toggle');
    if (first && first.parentNode) first.parentNode.insertBefore(n, first.nextSibling);
    else sheetEl.appendChild(n);
  }
}

function showSettings(){
  var s = sheet();
  s.appendChild(el('h2', null, t('settings.title')));
  var langRow = el('div','gm-row');
  langRow.appendChild(el('span','gm-lbl', t('settings.language')));
  langRow.appendChild(uiSeg([
    { value: 'ar', label: t('settings.arabic') },
    { value: 'en', label: t('settings.english') }
  ], LANG, function(v){ closeOverlay(); setLang(v); setTimeout(showSettings, 60); }));
  s.appendChild(langRow);
  /* one switch for the whole app: music and effects go off together, the bed's
     source is stopped rather than muted to zero, and the choice is remembered */
  var row = el('div','cafe-toggle');
  row.appendChild(el('span', null, t('settings.sound')));
  var soundOn = !CafeAudio.state().muted;
  S.settings.sound = soundOn;
  var sw = el('button','cafe-switch' + (soundOn ? ' cafe-on' : ''));
  sw.setAttribute('aria-label', t('settings.sound'));
  sw.addEventListener('click', function(){
    soundOn = !soundOn;
    S.settings.sound = soundOn;
    sw.classList.toggle('cafe-on', soundOn);
    var saved = CafeAudio.setMuted(!soundOn);
    if (saved === false && s) { S.settings.saveFailed = true; markSaveFailed(s); }
    try {
      if (soundOn) CafeAudio.sfx('tap');
      if (window.DominoGame && window.DominoGame.setSound) window.DominoGame.setSound(soundOn);
    } catch(e){ if (window.CafeWarn) CafeWarn('sound switch follow-up', e); }
  });
  row.appendChild(sw);
  s.appendChild(row);
  /* one admin surface, and it is the store's request queue. the old panel that
     typed a player id and added coins on this device only is gone: for a signed-in
     account it printed "added" and never moved the balance, because the server owns
     the number. the row only appears for an account the server calls an admin. */
  var adminRow = el('button','cafe-btn cafe-ghost', t('settings.admin'));
  adminRow.style.display = 'none';
  adminRow.addEventListener('click', function(){
    closeOverlay();
    setTimeout(function(){ try { if (window.CafePurchase) CafePurchase.openAdmin(); } catch(e){} }, 80);
  });
  s.appendChild(adminRow);
  try {
    if (window.CafePurchase && CafePurchase.isAdmin) CafePurchase.isAdmin().then(function(r){
      if (r && r.admin) adminRow.style.display = '';
    }).catch(function(){});
  } catch(e){}
  s.appendChild(el('p', null, t('settings.about')));
  var storeRow = el('button','cafe-btn cafe-ghost', t('store.short'));
  storeRow.addEventListener('click', function(){ closeOverlay(); setTimeout(showStore, 80); });
  s.appendChild(storeRow);
  if (!variantIsPlay()){
    var a = el('button','cafe-btn cafe-ghost', t('settings.topup'));
    a.addEventListener('click', function(){ closeOverlay(); setTimeout(showVipShelf, 80); });
    s.appendChild(a);
  }
  var clRow = el('button','cafe-btn cafe-ghost','تطورات اللعبة' + (changelogUnseen() ? ' · جديد' : ''));
  clRow.addEventListener('click', function(){ closeOverlay(); setTimeout(showChangelog, 80); });
  s.appendChild(clRow);
  var pv = el('a','cafe-btn cafe-ghost', t('settings.privacy'));
  pv.setAttribute('href', './privacy.html');
  pv.setAttribute('target','_blank');
  pv.setAttribute('rel','noopener noreferrer');
  s.appendChild(pv);
  var b = el('button','cafe-btn', t('ok'));
  b.addEventListener('click', closeOverlay);
  s.appendChild(b);
  if (S.settings.saveFailed) markSaveFailed(s);
  s.appendChild(el('div','cafe-note', t('home.footer')));
  openOverlay(s);
}


/* ---------------- shared game cover ---------------- */
var EMOJI_SET = ['\u{1F600}','\u{1F602}','\u{1F621}','\u{1F62E}','\u{1F44D}','\u{2764}\uFE0F'];
var EMOJI_REPLY = ['\u{1F600}','\u{1F44D}','\u{1F602}','\u{1F62E}'];

function emojiBubble(box, txt, mine){
  if (!box) return;
  var b = box.querySelector('.cafe-emo-bub');
  if (!b){ b = el('div','cafe-emo-bub'); box.appendChild(b); }
  b.textContent = txt;
  b.classList.toggle('me', !!mine);
  b.classList.add('on');
  clearTimeout(b._emoT);
  b._emoT = setTimeout(function(){ b.classList.remove('on'); }, 2100);
}

// one emoji button + popover; the picked emoji pops over the board and the
// computer answers with one of its own so the table does not feel dead
function emojiPicker(box){
  var wrap = el('div','cafe-emo');
  var btn = el('button','cafe-emo-btn','\u{1F600}');
  btn.setAttribute('aria-label','إيموجي');
  var pop = el('div','cafe-emo-pop');
  EMOJI_SET.forEach(function(e){
    var b = el('button','cafe-emo-e', e);
    b.addEventListener('click', function(ev){
      if (ev && ev.stopPropagation) ev.stopPropagation();
      pop.classList.remove('on');
      emojiBubble(box, e, true);
      try { CafeAudio.sfx('tap'); } catch(err){}
      setTimeout(function(){ emojiBubble(box, EMOJI_REPLY[Math.floor(Math.random()*EMOJI_REPLY.length)], false); }, 950);
    });
    pop.appendChild(b);
  });
  btn.addEventListener('click', function(ev){
    if (ev && ev.stopPropagation) ev.stopPropagation();
    var on = pop.classList.contains('on');
    document.querySelectorAll('.cafe-emo-pop.on').forEach(function(x){ x.classList.remove('on'); });
    if (!on) pop.classList.add('on');
  });
  wrap.appendChild(btn); wrap.appendChild(pop);
  return wrap;
}

function recordLine(){
  var gid = S.gameId; if (!gid) return null;
  var p = Profile.current(); if (!p) return null;
  var st = (p.games || {})[gid];
  var box = el('div','cv-record');
  box.appendChild(el('span','cv-record-label','سجلّك'));
  if (!st || !st.played){
    box.appendChild(el('b', null, 'أول ماتش ليك'));
    return box;
  }
  var played = st.played || 0, won = st.won || 0;
  var pct = played ? Math.round(won * 100 / played) : 0;
  box.appendChild(el('b', null, fmtNum(played) + ' ماتش'));
  box.appendChild(el('span','cv-record-sep','·'));
  box.appendChild(el('b', null, fmtNum(pct) + '% فوز'));
  if (st.best) { box.appendChild(el('span','cv-record-sep','·')); box.appendChild(el('b', null, 'أحسن سلسلة ' + fmtNum(st.best))); }
  return box;
}

function cover(cfg){
  var root = el('div','cv-cover');
  var top = el('div','cv-top');
  var back = el('button','cafe-icon','‹');
  back.setAttribute('aria-label','رجوع');
  back.addEventListener('click', function(){ if (cfg.onBack) cfg.onBack(); });
  top.appendChild(back);
  top.appendChild(el('div','cafe-lobby-spacer'));
  var chip = el('button','cv-chip');
  chip.appendChild(el('span', null, 'كوينز'));
  chip.appendChild(el('span','cv-chip-v', fmtNum(Coins.balance())));
  chip.addEventListener('click', showCoins);
  top.appendChild(chip);
  root.appendChild(top);

  var photo = cfg.photo && global.CAFE_ART && global.CAFE_ART[cfg.photo];
  if (photo){
    root.classList.add('cv-photo');
    root.style.backgroundImage = 'url("' + photo + '")';
    /* لو الصورة مش موجودة (بعض الألعاب بتبعت اسم بدل مسار) نحط صورة طاولة الكافيه */
    try { var _ph = new Image(); _ph.onerror = function(){ root.style.backgroundImage = 'url("assets/tex/cafe-table.jpg")'; }; _ph.src = photo; } catch(e){}
  }
  else {
    var art = el('div','cv-art');
    if (cfg.artNode) art.appendChild(cfg.artNode);
    else art.innerHTML = cfg.art || '';
    root.appendChild(art);
  }
  if (cfg.title) root.appendChild(el('h1','cv-title', cfg.title));
  if (cfg.tagline) root.appendChild(el('p','cv-tag', cfg.tagline));

  var rec = recordLine();
  if (rec) root.appendChild(rec);

  if (cfg.modes && cfg.modes.length){
    var modes = el('div','cv-modes');
    cfg.modes.forEach(function(m){
      if (!m) return;                       // a game may offer a conditional row (resume) or nothing
      var b = el('button','cv-mode' + (m.primary ? ' cv-primary' : ''));
      var ico = el('span','cv-mode-ico');
      if (m.icon) ico.innerHTML = m.icon;
      b.appendChild(ico);
      var body = el('span');
      body.appendChild(el('span', null, m.label));
      if (m.sub) body.appendChild(el('span','cv-mode-sub', m.sub));
      b.appendChild(body);
      b.addEventListener('click', m.onClick);
      modes.appendChild(b);
    });
    root.appendChild(modes);
  }

  if (cfg.difficulty){
    var row = el('div','cv-row');
    row.appendChild(el('span','cv-label', cfg.difficulty.label || 'مستوى الكمبيوتر'));
    var seg = el('div','cv-seg');
    (cfg.difficulty.options || []).forEach(function(o){
      var b = el('button', o.value === cfg.difficulty.value ? 'cv-on' : '', o.label);
      b.addEventListener('click', function(){ cfg.difficulty.onChange(o.value); });
      seg.appendChild(b);
    });
    row.appendChild(seg);
    root.appendChild(row);
  }

  if (cfg.optionsRow){
    var orow = el('button','cv-rowbtn');
    var oico = el('span','cv-rowbtn-ico');
    oico.innerHTML = ICO.gear;
    orow.appendChild(oico);
    var obody = el('span','cv-rowbtn-body');
    obody.appendChild(el('span', null, cfg.optionsRow.label || 'إعدادات اللعبة'));
    var osub = el('span','cv-rowbtn-sub');
    osub.textContent = cfg.optionsRow.summary ? cfg.optionsRow.summary() : '';
    obody.appendChild(osub);
    orow.appendChild(obody);
    orow.appendChild(el('span','cv-rowbtn-arrow','‹'));
    orow.addEventListener('click', function(){ CafeAudio.sfx('tap'); if (cfg.optionsRow.onClick) cfg.optionsRow.onClick(); });
    root.appendChild(orow);
  }

  if (cfg.foot || cfg.onRules){
    var foot = el('div','cv-foot');
    if (cfg.foot) foot.appendChild(el('div', null, cfg.foot));
    if (cfg.onRules){
      var link = el('button','cv-link','القواعد');
      link.addEventListener('click', cfg.onRules);
      foot.appendChild(link);
    }
    root.appendChild(foot);
  }
  return root;
}


/* ============================================================
   i18n — one dictionary per language, every shell string goes through t()
   ============================================================ */
var STRINGS = {
  ar: {
    'app.title': 'كافيه جيمز', 'app.sub': 'دومينو · لودو · إكس أو · الذاكرة',
    'nav.coins': 'كوينز', 'nav.settings': 'الإعدادات', 'nav.mute': 'كتم الصوت', 'nav.mail': 'صندوق الرسائل',
    'home.games': 'كافيه جيمز', 'home.play': 'العب دلوقتي', 'home.topup': 'رصيد الكوينز',
    'home.footer': 'الكوينز بتيجي من الهدية اليومية ومكافآت اللعب، وتقدر تشتري كوينز من محفظة الكوينز.\nألعاب جديدة بتتضاف واحدة واحدة.',
    'soon': 'قريبًا', 'ok': 'تمام', 'back': 'رجوع',
    'profile.title': 'الملف الشخصي', 'profile.name': 'الاسم', 'profile.id': 'ID اللاعب',
    'profile.copyId': 'انسخ الـ ID', 'profile.copied': 'اتنسخ ✓', 'profile.coins': 'الكوينز',
    'profile.invite': 'كود الدعوة', 'profile.copy': 'انسخ', 'profile.friends': 'أصحابك اللي جو بكودك',
    'profile.nextBonus': 'مكافأة الصاحب الجاي', 'profile.inviteNote': 'ابعت الكود لصاحبك، وهو يكتبه وقت ما يعمل حساب. انت وهو الاتنين بتاخدوا كوينز.',
    'profile.inbox': 'صندوق الرسائل', 'profile.signOut': 'تسجيل الخروج',
    'profile.note': 'حسابك وكوينزك على السيرفر: افتح من أي تليفون بنفس البريد وكلمة السر وهتلاقي كل حاجة زي ما هي.',
    'profile.avatar': 'شخصيتك',
    'ava.title': 'اختار شخصيتك', 'ava.free': 'مجاناً', 'ava.paid': 'بالكوينز',
    'ava.on': 'شغالة', 'ava.pick': 'اختارها', 'ava.locked': 'مقفولة',
    'ava.note': 'شخصيتك بتظهر جنب اسمك في كل الألعاب وفي الترتيب. تغييرها في أي وقت ومجاني بعد ما تفتحها.',
    'ava.soon': 'الشخصيات دي بتتفتح بالكوينز من المتجر. هتشتغل أول ما المتجر يفتح.',
    'inbox.title': 'صندوق الرسائل', 'inbox.markAll': 'علّم الكل مقروء', 'inbox.loading': 'بنجيب الرسائل...',
    'inbox.empty': 'مفيش رسائل لسه. أول ما حد يبعتلك كوينز أو تاخد مكافأة هتلاقيها هنا.',
    'inbox.coins': 'كوينز', 'inbox.message': 'رسالة',
    'notif.title': 'الإشعارات', 'notif.unread': '{n} غير مقروء', 'notif.none': 'كل الإشعارات مقروءة',
    'notif.today': 'النهاردة', 'notif.yest': 'امبارح', 'notif.week': 'آخر أسبوع', 'notif.old': 'أقدم',
    'notif.empty': 'مفيش إشعارات لسه. أول ما يوصلك شحن أو هدية أو فوز كبير هتلاقيه هنا.',
    'when.now': 'دلوقتي', 'when.min': 'منذ {n} دقيقة', 'when.hour': 'منذ {n} ساعة', 'when.day': 'منذ {n} يوم',
    'send.title': 'ابعت كوينز لصاحبك', 'send.sub': 'اكتب رقم اللاعب اللي في ملفه الشخصي، واختار المبلغ.',
    'send.number': 'رقم اللاعب', 'send.amount': 'المبلغ بالكوينز', 'send.send': 'ابعت', 'send.sending': 'بيبعت...',
    'send.sentBtn': 'اتبعت ✓', 'send.done': 'تمام',
    'send.note': 'الحد اليومي 1000 كوينز إرسال و 2000 استلام لكل لاعب. الكوينز جوه اللعبة بس، ملهاش فلوس ولا سحب.',
    'send.ok': 'اتبعت {amt} كوينز لـ {who} · رصيدك {bal}',
    'send.errNumber': 'اكتب رقم اللاعب صح', 'send.errAmount': 'اختار مبلغ أكبر من صفر',
    'send.errUnknown': 'مش عارف أبعت دلوقتي، جرّب تاني',
    'send.errSelf': 'مش ممكن تبعت كوينز لنفسك', 'send.errNoPlayer': 'مفيش لاعب بالرقم ده. راجع الرقم تاني.',
    'send.errPoor': 'الكوينز مش كفاية', 'send.errSendCap': 'وصلت لحد الإرسال اليومي: 1000 كوينز',
    'send.errRecvCap': 'اللاعب ده وصل لحد الاستلام النهاردة: 2000 كوينز',
    'opts.titleDomino': 'إعدادات الدومينو', 'opts.titleLudo': 'إعدادات اللودو', 'opts.title': 'إعدادات اللعبة',
    'opts.difficulty': 'مستوى الكمبيوتر', 'opts.table': 'لون الطاولة', 'opts.length': 'طول الماتش',
    'opts.rounds': 'عدد الجولات', 'opts.sound': 'الصوت', 'opts.music': 'الموسيقى', 'opts.sfx': 'المؤثرات',
    'opts.resume': 'استكمال آخر ماتش', 'opts.resumeBtn': 'استكمل', 'opts.noSave': 'مفيش ماتش محفوظ',
    'opts.done': 'تمام', 'opts.note': 'لون الطاولة بيتحفظ على حسابك، والصوت على الجهاز ده.',
    'opts.noteGuest': 'من غير حساب: لون الطاولة والصوت بيتحفظوا على الجهاز ده بس.',
    'opts.rowLabel': 'إعدادات اللعبة',
    'table.green': 'أخضر', 'table.blue': 'أزرق', 'table.red': 'أحمر', 'table.night': 'ليلي',
    'diff.medium': 'متوسط', 'diff.hard': 'صعب',
    'round.one': 'جولة واحدة', 'round.bestOf': 'أحسن من {n}',
    'settings.title': 'الإعدادات', 'settings.sound': 'الصوت', 'settings.music': 'الموسيقى', 'settings.sfx': 'المؤثرات',
    'settings.language': 'اللغة', 'settings.arabic': 'العربي', 'settings.english': 'English',
    'settings.admin': 'لوحة الأدمن (إضافة كوينز)', 'settings.topup': 'الباقات والاشتراكات',
    'coins.title': 'محفظة الكوينز', 'coins.topup': 'الباقات والاشتراكات',
    'settings.privacy': 'سياسة الخصوصية',
    'store.short': 'متجر الكوينز', 'store.shortSub': 'طاولات وقطع وزهر وثيمات · بالكوينز',
    'store.title': 'متجر الكوينز',
    'store.note': 'كل حاجة هنا بالكوينز اللي بتكسبها من اللعب والهدية اليومية. مفيش فلوس جوه المتجر نفسه.',
    'store.signin': 'محتاج تدخل بحساب الأول عشان تشتري.',
    'store.loading': 'بجيب المتجر...', 'store.retry': 'جرّب تاني',
    'store.err': 'مقدرتش أجيب المتجر دلوقتي. جرّب تاني بعد شوية.',
    'store.offline': 'مفيش نت. دي آخر لستة محفوظة عندك، والشراء محتاج اتصال.',
    'store.empty': 'المتجر لسه بيتجهز. أول ما تتحط حاجات جديدة هتلاقيها هنا.',
    'store.emptyKind': 'مفيش حاجات في القسم ده دلوقتي.',
    'store.all': 'الكل',
    'store.k.table': 'طاولات', 'store.k.piece_set': 'قطع', 'store.k.coins': 'كوينز', 'store.k.cafe': 'كافيه', 'store.k.dice': 'زهر',
    'store.k.sticker_pack': 'استيكرات', 'store.k.emoji_pack': 'ايموجي', 'store.k.theme': 'ثيمات',
    'store.buy': 'اشتري', 'store.confirmYes': 'اشتري', 'store.cancel': 'إلغاء', 'store.buying': 'بشتري...',
    'store.equip': 'استخدم', 'store.equipped': 'مستخدم ✓', 'store.owned': 'عندك',
    'store.bought': 'اتشترى ✓ · تقدر تستخدمه من حاجاتي.',
    'store.notenough': 'الكوينز مش كفاية للحاجة دي.',
    'store.already': 'انت شاري الحاجة دي قبل كده.',
    'store.unavailable': 'الحاجة دي مش متاحة دلوقتي.',
    'store.my': 'حاجاتي', 'store.myEmpty': 'لسه مفيش حاجات عندك. اشتري من المتجر.',
    'store.myNote': 'حاجاتك بتتسجل على حسابك وبتفضل معاك على أي موبايل.',
    'settings.about': 'كافيه جيمز: دومينو ولودو دلوقتي، وبعدهم طاولة وبلياردو وطرنيب وأونو وألعاب تانية. كلها شغالة بدون إنترنت.'
  },
  en: {
    'app.title': 'Money Cafe Games', 'app.sub': 'Domino · Ludo · XO · Memory',
    'nav.coins': 'Coins', 'nav.settings': 'Settings', 'nav.mute': 'Mute', 'nav.mail': 'Inbox',
    'home.games': 'Money Cafe Games', 'home.play': 'Play now', 'home.topup': 'Get coins',
    'home.footer': 'Coins come from the daily gift and match rewards, and you can buy coins from the wallet.\nNew games arrive one at a time.',
    'soon': 'Soon', 'ok': 'Done', 'back': 'Back',
    'profile.title': 'Profile', 'profile.name': 'Name', 'profile.id': 'Player ID',
    'profile.copyId': 'Copy ID', 'profile.copied': 'Copied ✓', 'profile.coins': 'Coins',
    'profile.invite': 'Invite code', 'profile.copy': 'Copy', 'profile.friends': 'Friends who joined with your code',
    'profile.nextBonus': 'Next friend bonus', 'profile.inviteNote': 'Send the code to a friend and they type it when they sign up. You both get coins.',
    'profile.inbox': 'Inbox', 'profile.signOut': 'Sign out',
    'profile.note': 'Your account and coins live on the server: open the app on any phone with the same email and password.',
    'profile.avatar': 'Your character',
    'ava.title': 'Pick your character', 'ava.free': 'Free', 'ava.paid': 'Coins',
    'ava.on': 'In use', 'ava.pick': 'Use', 'ava.locked': 'Locked',
    'ava.note': 'Your character shows next to your name in every game and on the leaderboard. Switching is free once you own it.',
    'ava.soon': 'These unlock with coins in the store. They go live when the store opens.',
    'inbox.title': 'Inbox', 'inbox.markAll': 'Mark all read', 'inbox.loading': 'Loading messages...',
    'inbox.empty': 'No messages yet. When someone sends you coins or you earn a reward it shows up here.',
    'inbox.coins': 'coins', 'inbox.message': 'Message',
    'notif.title': 'Notifications', 'notif.unread': '{n} unread', 'notif.none': 'All caught up',
    'notif.today': 'Today', 'notif.yest': 'Yesterday', 'notif.week': 'This week', 'notif.old': 'Older',
    'notif.empty': 'No notifications yet. Top-ups, gifts and big wins show up here.',
    'when.now': 'just now', 'when.min': '{n} min ago', 'when.hour': '{n} h ago', 'when.day': '{n} d ago',
    'send.title': 'Send coins to a friend', 'send.sub': 'Type the player number from their profile and pick an amount.',
    'send.number': 'Player number', 'send.amount': 'Amount in coins', 'send.send': 'Send', 'send.sending': 'Sending...',
    'send.sentBtn': 'Sent ✓', 'send.done': 'Done',
    'send.note': 'Daily limit: 1000 coins sent and 2000 received per player. Coins are game-only, never money, never withdrawable.',
    'send.ok': 'Sent {amt} coins to {who} · balance {bal}',
    'send.errNumber': 'Check the player number', 'send.errAmount': 'Pick an amount above zero',
    'send.errUnknown': 'Could not send right now, try again',
    'send.errSelf': 'You cannot send coins to yourself', 'send.errNoPlayer': 'No player with that number.',
    'send.errPoor': 'Not enough coins', 'send.errSendCap': 'Daily send limit reached: 1000 coins',
    'send.errRecvCap': 'That player has reached today’s 2000 coin receive limit',
    'opts.titleDomino': 'Domino options', 'opts.titleLudo': 'Ludo options', 'opts.title': 'Game options',
    'opts.difficulty': 'Computer level', 'opts.table': 'Table colour', 'opts.length': 'Match length',
    'opts.rounds': 'Rounds', 'opts.sound': 'Sound', 'opts.music': 'Music', 'opts.sfx': 'Effects',
    'opts.resume': 'Resume last match', 'opts.resumeBtn': 'Resume', 'opts.noSave': 'No saved match',
    'opts.done': 'Done', 'opts.note': 'Your options are saved to your account and stay the same in every match.',
    'opts.noteGuest': 'No account: the table colour and the sound are saved on this device only.',
    'opts.rowLabel': 'Game options',
    'table.green': 'Green', 'table.blue': 'Blue', 'table.red': 'Red', 'table.night': 'Night',
    'diff.medium': 'Medium', 'diff.hard': 'Hard',
    'round.one': 'Single game', 'round.bestOf': 'Best of {n}',
    'settings.title': 'Settings', 'settings.sound': 'Sound', 'settings.music': 'Music', 'settings.sfx': 'Effects',
    'settings.language': 'Language', 'settings.arabic': 'العربي', 'settings.english': 'English',
    'settings.admin': 'Admin panel (add coins)', 'settings.topup': 'Plans and memberships',
    'coins.title': 'Coin wallet', 'coins.topup': 'Plans and memberships',
    'settings.privacy': 'Privacy policy',
    'store.short': 'Coin shop', 'store.shortSub': 'Tables, pieces, dice and themes - all in coins',
    'store.title': 'Coin shop',
    'store.note': 'Everything here costs the coins you win by playing and the daily gift. No money changes hands inside the shop itself.',
    'store.signin': 'Sign in first to buy.',
    'store.loading': 'Loading the shop...', 'store.retry': 'Try again',
    'store.err': 'Could not load the shop. Try again in a moment.',
    'store.offline': 'Offline. This is your last saved list; buying needs a connection.',
    'store.empty': 'The shop is still being stocked. New items show up here.',
    'store.emptyKind': 'Nothing in this section yet.',
    'store.all': 'All',
    'store.k.table': 'Tables', 'store.k.piece_set': 'Pieces', 'store.k.coins': 'Coins', 'store.k.cafe': 'Cafe', 'store.k.dice': 'Dice',
    'store.k.sticker_pack': 'Stickers', 'store.k.emoji_pack': 'Emoji', 'store.k.theme': 'Themes',
    'store.buy': 'Buy', 'store.confirmYes': 'Buy', 'store.cancel': 'Cancel', 'store.buying': 'Buying...',
    'store.equip': 'Use', 'store.equipped': 'In use ✓', 'store.owned': 'Owned',
    'store.bought': 'Bought ✓ - use it from My items.',
    'store.notenough': 'Not enough coins for this one.',
    'store.already': 'You already own this item.',
    'store.unavailable': 'This item is not available right now.',
    'store.my': 'My items', 'store.myEmpty': 'Nothing yet. Buy something from the shop.',
    'store.myNote': 'Your items are saved to your account and stay with you on any phone.',
    'settings.about': 'Money Cafe Games: domino and ludo today, with backgammon, billiards, tarneeb, uno and more coming. All of it works offline.'
  }
};
var LANG = 'ar';
function langKey(){ return 'cafe-lang:' + playerKey(); }
function t(key, vars){
  var d = STRINGS[LANG] || STRINGS.ar;
  var s = (d[key] != null) ? d[key] : STRINGS.ar[key];
  if (s == null) return key;
  if (vars) for (var k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}
function fmtNum(n){
  /* Latin digits in both languages on purpose: the rest of the app (scores,
     trays, the coin chip) uses them, and they stay readable at small sizes */
  var v = Number(n);
  if (isNaN(v)) return String(n);
  try { return v.toLocaleString('en-US'); } catch(e){ return String(v); }
}
function applyLang(){
  var dir = (LANG === 'ar') ? 'rtl' : 'ltr';
  document.documentElement.setAttribute('lang', LANG);
  document.documentElement.setAttribute('dir', dir);
  if (document.body){ document.body.setAttribute('dir', dir); document.body.style.direction = dir; }
  if (S.root){ S.root.setAttribute('dir', dir); S.root.style.direction = dir; }
  var ovs = document.querySelectorAll('.cafe-ov');
  for (var i = 0; i < ovs.length; i++){ ovs[i].setAttribute('dir', dir); ovs[i].style.direction = dir; }
}
function setLang(l){
  LANG = (l === 'en') ? 'en' : 'ar';
  if (store(langKey(), LANG) === false && S.settings) S.settings.saveFailed = true;
  applyLang();
  if (S.current && S.current.remount) { /* games keep their own text for now */ }
  if (Profile.current()) renderHome();
}

/* ============================================================
   Shared components — every screen is built from these
   ============================================================ */
function uiHeader(cfg){
  var head = el('div','ui-head');
  if (cfg.onBack){
    var back = el('button','cafe-icon','‹');
    back.setAttribute('aria-label', t('back'));
    back.addEventListener('click', cfg.onBack);
    head.appendChild(back);
  }
  var title = el('div','ui-head-title');
  if (cfg.title) title.appendChild(el('b', null, cfg.title));
  if (cfg.sub) title.appendChild(el('span', null, cfg.sub));
  head.appendChild(title);
  var coin = el('button','ui-coin');
  coin.appendChild(el('span','ui-coin-dot'));
  coin.appendChild(el('span','ui-coin-v', fmtNum(Coins.balance())));
  if (cfg.onCoins) coin.addEventListener('click', cfg.onCoins);
  head.appendChild(coin);
  return head;
}
function uiCard(cfg){
  var c = el(cfg.onClick ? 'button' : 'div', 'ui-card' + (cfg.accent ? ' ui-card-' + cfg.accent : ''));
  if (cfg.icon){ var ic = el('span','ui-card-ico'); ic.innerHTML = cfg.icon; c.appendChild(ic); }
  var body = el('span','ui-card-body');
  if (cfg.title) body.appendChild(el('span','ui-card-title', cfg.title));
  if (cfg.text) body.appendChild(el('span','ui-card-text', cfg.text));
  c.appendChild(body);
  if (cfg.onClick) c.addEventListener('click', cfg.onClick);
  return c;
}
function uiRow(cfg){
  var r = el(cfg.onClick ? 'button' : 'div', 'ui-row');
  var body = el('span','ui-row-body');
  body.appendChild(el('span','ui-row-title', cfg.title));
  if (cfg.text) body.appendChild(el('span','ui-row-text', cfg.text));
  r.appendChild(body);
  if (cfg.value != null) r.appendChild(el('b','ui-row-v', String(cfg.value)));
  if (cfg.chevron) r.appendChild(el('span','ui-row-chev','‹'));
  if (cfg.onClick) r.addEventListener('click', cfg.onClick);
  return r;
}
function uiSeg(options, value, onPick){
  var seg = el('div','ui-seg');
  options.forEach(function(o){
    var b = el('button', String(o.value) === String(value) ? 'ui-on' : '', o.label);
    b.addEventListener('click', function(){ onPick(o.value); });
    seg.appendChild(b);
  });
  return seg;
}
function uiStat(label, value){
  var s = el('div','ui-stat');
  s.appendChild(el('span','ui-stat-l', label));
  s.appendChild(el('b','ui-stat-v', String(value)));
  return s;
}
function uiEmpty(text){
  return el('div','ui-empty', text);
}

/* ---------------- per-player game options ---------------- */
var GOPTS_KEY = 'cafe-gopts';
var TABLES = [
  { id:'green', label:'أخضر' },
  { id:'blue',  label:'ذهبي' },
  { id:'red',   label:'أحمر' },
  { id:'night', label:'كريمي' }
];
var GOPTS_DEFAULTS = {
  domino: { difficulty:'medium', table:'green', target:100 },
  ludo:   { difficulty:'medium', table:'green', rounds:1, mode:'normal' },
  billiards: { mode:'normal' },
  billiards3d: { mode:'normal' },
  uno:    { mode:'normal' },
  xo:     { difficulty:'medium', table:'green', rounds:3 },
  memory: { difficulty:'medium', table:'green' },
  g2048:  { target:2048, table:'green' },
  rps:    { rounds:3, table:'green' },
  blocks: { size:8, table:'green' },
  candy:  { moves:20, target:1000, table:'green' },
  mines:  { size:8, table:'green' },
  simon:  { speed:620, table:'green' },
  puzzle: { size:3, pic:0, table:'green' },
  slide:  { size:4, table:'green' },
  pipes:  { size:5, table:'green' },
  numbers:{ size:4, table:'green' },
  weights:{ rounds:5, max:40, table:'green' },
  wordle: { len:5, table:'green' },
  anagram:{ rounds:5, table:'green' },
  wordsearch:{ size:8, words:5, table:'green' },
  hangman:{ tries:6, table:'green' },
  wordspeed:{ dur:45, table:'green' },
  syllables:{ rounds:5, table:'green' },
  truefalse:{ count:10, per:12, table:'green' },
  guesspic:{ count:8, per:15, table:'green' },
  capitals:{ count:10, per:12, table:'green' },
  flags:{ count:10, per:14, table:'green' },
  currency:{ count:10, per:12, table:'green' },
  general:{ count:10, per:12, table:'green' },
  deeny:{ count:10, per:14, table:'green' },
  animals:{ count:10, per:12, table:'green' },
  who:{ count:10, per:16, table:'green' },
  wordminute:{ count:12, per:5, table:'green' },
  chain:{ count:10, per:14, table:'green' },
  krush:{ count:1, per:60, table:'green' },
  wasl:{ count:10, per:16, table:'green' },
  penalty:{ count:5, per:12, table:'green' },
  darts:{ count:9, per:12, table:'green' },
  bowling:{ count:3, per:12, table:'green' },
  snake:{ count:1, per:13, table:'green' }
};
function playerKey(){
  var p = null;
  try { p = Profile.current(); } catch(e){}
  return (p && p.id) ? String(p.id) : 'guest';
}
function gopts(game){
  var all = store(GOPTS_KEY + ':' + playerKey()) || {};
  var d = GOPTS_DEFAULTS[game] || {}, got = all[game] || {}, out = {}, k;
  for (k in d) out[k] = (k in got) ? got[k] : d[k];
  /* the match length is 100 points: an older build stored 101, and a saved 101
     would keep printing "up to 101" on the lobby line forever */
  if (game === 'domino'){ var tg = Number(out.target); if (tg === 101 || tg === 151) out.target = 100; else if (tg === 51) out.target = 50; }
  return out;
}
function setGopts(game, patch){
  var key = GOPTS_KEY + ':' + playerKey();
  var all = store(key) || {};
  var cur = gopts(game), k;
  for (k in patch) cur[k] = patch[k];
  all[game] = cur;
  store(key, all);
  if (cur.table) applyTable(cur.table);
  return cur;
}
/* the vivid backdrop behind every game surface. Injected as its own stylesheet
   after the game modules so it wins over each game's built-in texture, with a
   scrim that keeps the boards readable. */
var VIVID_MAP = { green:'bg-a.jpg', blue:'bg-b.jpg', red:'bg-c.jpg', night:'bg-a.jpg' };
function applyVividBackdrop(tableId){
  var id = 'cafe-vivid-bg';
  var file = VIVID_MAP[tableId || 'green'] || 'bg-a.jpg';
  var scrim = tableId === 'night'
    ? 'linear-gradient(180deg, rgba(2,4,8,.62) 0%, rgba(2,4,8,.80) 100%)'
    : 'linear-gradient(180deg, rgba(4,8,10,.30) 0%, rgba(4,8,10,.58) 100%)';
  var st = document.getElementById(id);
  if (!st){ st = document.createElement('style'); st.id = id; document.head.appendChild(st); }
  st.textContent = '.dm-root,.ld-root,.xo-root,.mm-root{'
    + 'background-color:#0A0E12 !important;'
    + 'background-image:' + scrim + ', url(assets/' + file + ') !important;'
    + 'background-size:cover !important;background-position:center 42% !important;'
    + 'background-repeat:no-repeat !important;background-blend-mode:normal !important;}'
    + '.ld-root{background-image:linear-gradient(180deg, rgba(3,6,9,.55) 0px, rgba(3,6,9,.28) 92px, rgba(3,6,9,0) 190px),' + scrim + ', url(assets/' + file + ') !important;}'
    + '.xo-hud .ava-node,.mm-hud .ava-node{width:26px;height:26px;flex:0 0 26px;margin-inline-start:6px;margin-inline-end:2px;}'
    + '.xo-hud,.mm-hud{flex-wrap:nowrap;gap:8px;}';
}

function applyTable(id){
  try { document.body.setAttribute('data-table', id || 'green'); } catch(e){}
  try { applyVividBackdrop(id); } catch(e){}
}

function showGameOptions(cfg){
  cfg = cfg || {};
  var s = sheet();
  s.appendChild(el('h2', null, cfg.title || t('opts.title')));
  s.appendChild(el('div','cafe-build-row', 'نسخة التطبيق v' + BUILD_VERSION));
  var o = gopts(cfg.game || 'domino');
  /* the sheet also opens from the lobby with no game attached, so a table colour
     has to exist to be marked as the chosen one */
  var tableOk = false;
  for (var ti = 0; ti < TABLES.length; ti++) if (TABLES[ti].id === o.table) tableOk = true;
  if (!tableOk) o.table = TABLES[0].id;
  function again(){ closeOverlay(); showGameOptions(cfg); }

  if (cfg.difficulties){
    var r1 = el('div','gm-row');
    r1.appendChild(el('span','gm-lbl', t('opts.difficulty')));
    var seg = el('div','gm-seg');
    cfg.difficulties.forEach(function(d){
      var b = el('button', o.difficulty === d.value ? 'gm-on' : '', t('diff.' + d.value));
      b.addEventListener('click', function(){
        setGopts(cfg.game, { difficulty: d.value });
        if (cfg.onDifficulty) cfg.onDifficulty(d.value);
        CafeAudio.sfx('tap'); again();
      });
      seg.appendChild(b);
    });
    r1.appendChild(seg); s.appendChild(r1);
  }

  var r2 = el('div','gm-row');
  r2.appendChild(el('span','gm-lbl', t('opts.table')));
  var sw = el('div','gm-sw');
  TABLES.forEach(function(tb){
    var b = el('button','gm-sw-btn gm-sw-' + tb.id + (o.table === tb.id ? ' gm-on' : ''));
    b.setAttribute('aria-label', t('table.' + tb.id));
    b.addEventListener('click', function(){
      setGopts(cfg.game || 'domino', { table: tb.id });
      if (cfg.onTable) cfg.onTable(t.id);
      CafeAudio.sfx('tap'); again();
    });
    sw.appendChild(b);
  });
  r2.appendChild(sw); s.appendChild(r2);

  /* any number of extra choice rows a game wants to show in this sheet */
  if (cfg.extra && cfg.extra.length){
    cfg.extra.forEach(function(row){
      var re = el('div','gm-row');
      re.appendChild(el('span','gm-lbl', row.label));
      var sege = el('div','gm-seg');
      row.options.forEach(function(c){
        var be = el('button', String(row.value) === String(c.value) ? 'gm-on' : '', c.label);
        be.addEventListener('click', function(){
          if (row.onChange) row.onChange(c.value);
          CafeAudio.sfx('tap'); again();
        });
        sege.appendChild(be);
      });
      re.appendChild(sege); s.appendChild(re);
    });
  }

  if (cfg.choices){
    var r3 = el('div','gm-row');
    r3.appendChild(el('span','gm-lbl', t(cfg.choices.field === 'rounds' ? 'opts.rounds' : 'opts.length')));
    var seg3 = el('div','gm-seg');
    cfg.choices.options.forEach(function(c){
      var b = el('button', String(o[cfg.choices.field]) === String(c.value) ? 'gm-on' : '', c.label);
      b.addEventListener('click', function(){
        var patch = {}; patch[cfg.choices.field] = c.value;
        setGopts(cfg.game, patch);
        if (cfg.choices.onChange) cfg.choices.onChange(c.value);
        CafeAudio.sfx('tap'); again();
      });
      seg3.appendChild(b);
    });
    r3.appendChild(seg3); s.appendChild(r3);
  }

  var au = CafeAudio.state();
  var r4 = el('div','gm-row');
  r4.appendChild(el('span','gm-lbl', t('opts.sound')));
  var swBtn = el('button','cafe-switch' + (au.muted ? '' : ' cafe-on'));
  swBtn.addEventListener('click', function(){
    var saved = CafeAudio.setMuted(!CafeAudio.state().muted);
    swBtn.classList.toggle('cafe-on', !CafeAudio.state().muted);
    /* same promise as the main sheet: a switch that did not save says so */
    if (saved === false && s) markSaveFailed(s);
    try { CafeAudio.sfx('tap'); } catch(e){ if (window.CafeWarn) CafeWarn('sound tap', e); }
  });
  r4.appendChild(swBtn); s.appendChild(r4);

  /* one switch for the whole app, here as well as in الإعدادات: off stops the bed
     and the effects together, and the choice is remembered on the device */

  if (cfg.onResume){
    var r5 = el('div','gm-row');
    r5.appendChild(el('span','gm-lbl', t('opts.resume')));
    var has = false;
    try { has = !!(cfg.canResume && cfg.canResume()); } catch(e){ has = false; }
    if (has){
      var rb = el('button','gm-resume', t('opts.resumeBtn'));
      rb.addEventListener('click', function(){ closeOverlay(); cfg.onResume(); });
      r5.appendChild(rb);
    } else {
      r5.appendChild(el('span','gm-hint-inline', t('opts.noSave')));
    }
    s.appendChild(r5);
  }

  var done = el('button','cafe-btn', t('opts.done'));
  done.addEventListener('click', function(){ closeOverlay(); if (cfg.onClose) cfg.onClose(); });
  s.appendChild(done);
  /* a guest has no account, so the line must not promise the colour is on one */
  var noteKey = 'opts.note';
  try { if (typeof guestMode === 'function' && guestMode()) noteKey = 'opts.noteGuest'; } catch(e){}
  s.appendChild(el('div','cafe-note', t(noteKey)));
  openOverlay(s);
}

function notice(msg, ok){
  if (!ok) { try { CafeAudio.sfx('invalid'); } catch(e){} }
  var n = el('div','cafe-toast', msg);
  document.body.appendChild(n);
  /* reserve exactly the space between the card row and the notice's bottom edge,
     so the notice can never sit on a card or a button at any screen size */
  var rowEl = document.querySelector('.cafe-lobby .lb-row');
  var tRect = n.getBoundingClientRect();
  var reserve = rowEl ? Math.max(0, Math.round(tRect.bottom + 8 - rowEl.getBoundingClientRect().top)) : 0;
  document.documentElement.style.setProperty('--toast-h', Math.min(reserve, 130) + 'px');
  document.body.classList.add('cafe-toast-on');
  setTimeout(function(){ n.classList.add('cafe-toast-out'); }, 2600);
  setTimeout(function(){ try{ n.remove(); }catch(e){} document.body.classList.remove('cafe-toast-on'); }, 3200);
}

var USE_SERVER_AUTH = true;
/* The same emblem is used for login and the lobby header. */
var LOGO_MARK = '<img src="assets/brand/logo-emblem.webp" width="192" height="192" alt="">';
function logoBadge(){
  var d = el('div','au-logo');
  d.innerHTML = LOGO_MARK;
  return d;
}

/* one clear line when the server rejects the session or the build is old,
   instead of a tap that looks like it did nothing */
window.CafeOnApiError = function(kind, msg){
  try {
    if (kind === 'auth'){
      notice('انتهت جلستك، سجّل دخول تاني');
      try { window.CafeBackend.signOut(); } catch(e){}
      if (S.homeEl){ renderAuth(); }
      return;
    }
    if (kind === 'timeout'){
      /* the server did not answer in time: say it, and never leave the screen waiting */
      if (S.timeoutShown && Date.now() - S.timeoutShown < 8000) return;
      S.timeoutShown = Date.now();
      notice('السيرفر مش بيرد دلوقتي، جرّب تاني بعد شوية');
      return;
    }
    if (kind === 'stale'){
      if (S.staleShown) return;
      S.staleShown = true;
      var s = sheet();
      s.appendChild(el('div','cafe-grip'));
      s.appendChild(el('h2', null,'النسخة قديمة'));
      s.appendChild(el('p','cafe-note','التطبيق بيحاول يستخدم حاجة مش موجودة على السيرفر. حدّث الصفحة عشان تكمّل.'));
      var b = el('button','cafe-btn','حدّث دلوقتي');
      b.addEventListener('click', function(){ location.reload(); });
      s.appendChild(b);
      openOverlay(s);
    }
  } catch(e){}
};

function renderAuthServer(){
  var h = S.homeEl;
  h.innerHTML = '';
  var wrap = el('div','au-wrap');
  wrap.appendChild(logoBadge());
  wrap.appendChild(el('h1','au-title', t('app.title')));
  wrap.appendChild(el('p','au-sub','دومينو · لودو · إكس أو · الذاكرة'));

  if (!window.CafeBackend){
    wrap.appendChild(el('p','au-note','محتاج نت مرة واحدة عشان تعمل حساب. افتح التطبيق وانت متصل بالنت.'));
    h.appendChild(wrap);
    return;
  }

  var mode = 'in';
  var tabs = el('div','au-tabs');
  var bIn = el('button','au-tab au-on','دخول');
  var bUp = el('button','au-tab','حساب جديد');
  tabs.appendChild(bIn); tabs.appendChild(bUp);
  wrap.appendChild(tabs);

  var email = el('input','cafe-input'); email.type='email'; email.setAttribute('placeholder','البريد الإلكتروني'); email.setAttribute('dir','ltr');
  var pass = el('input','cafe-input'); pass.type='password'; pass.setAttribute('placeholder','كلمة السر'); pass.setAttribute('dir','ltr');
  var name = el('input','cafe-input'); name.setAttribute('placeholder','اسمك في اللعبة'); name.setAttribute('maxlength','18');
  name.style.display = 'none';
  var inv = el('input','cafe-input'); inv.setAttribute('placeholder','كود دعوة صاحبك (اختياري)');
  inv.setAttribute('maxlength','6'); inv.setAttribute('dir','ltr');
  inv.style.display = 'none';
  wrap.appendChild(name); wrap.appendChild(inv); wrap.appendChild(email); wrap.appendChild(pass);

  var msg = el('p','au-err','');
  wrap.appendChild(msg);

  var go = el('button','cafe-btn','دخول');
  wrap.appendChild(go);

  // Google sign-in: same account system, one tap. Email stays the main path.
  var orRow = el('div','au-or','أو');
  orRow.style.cssText = 'display:flex;align-items:center;gap:10px;margin:4px 0 2px;color:#8FA0AE;font-size:12px;font-weight:800;';
  orRow.innerHTML = '<span style="flex:1;height:1px;background:rgba(255,255,255,.10)"></span>أو<span style="flex:1;height:1px;background:rgba(255,255,255,.10)"></span>';
  var gbtn = el('button','cafe-btn cafe-ghost au-google');
  gbtn.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:10px;background:linear-gradient(180deg,#F6EEDC,#E4D3AE);color:#2B1A0E;border:1px solid rgba(243,197,106,.6);';
  gbtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">'
    + '<path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-2.8-.4-4.1H24v7.8h12.1c-.2 2-1.6 5-4.5 7l-.1.3 6.5 5 .5.1c4.1-3.8 6.6-9.4 6.6-16.1z"/>'
    + '<path fill="#34A853" d="M24 46c5.9 0 10.9-1.9 14.5-5.3l-6.9-5.4c-1.8 1.3-4.3 2.2-7.6 2.2-5.8 0-10.7-3.8-12.4-9.1l-.3 0-6.8 5.2-.1.3C7.9 41 15.4 46 24 46z"/>'
    + '<path fill="#FBBC05" d="M11.6 28.4c-.5-1.4-.8-2.9-.8-4.4s.3-3 .7-4.4l0-.3-6.9-5.3-.2.1C2.9 17.3 2 20.5 2 24s.9 6.7 2.4 9.6l7.2-5.2z"/>'
    + '<path fill="#EA4335" d="M24 10.9c4.1 0 6.9 1.8 8.5 3.3l6.2-6C34.9 4.6 29.9 2 24 2 15.4 2 7.9 7 4.4 14.4l7.1 5.2c1.8-5.3 6.7-8.7 12.5-8.7z"/>'
    + '</svg><span>الدخول بحساب جوجل</span>';
  gbtn.addEventListener('click', function(){
    if (!window.CafeBackend || !window.CafeBackend.googleSignIn) return;
    msg.textContent = '';
    gbtn.disabled = true;
    gbtn.querySelector('span').textContent = 'بنجهز جوجل...';
    try { window.CafeBackend.googleSignIn(); }
    catch (e) { gbtn.disabled = false; gbtn.querySelector('span').textContent = 'الدخول بحساب جوجل'; msg.textContent = 'مش قادر افتح جوجل. جرّب تاني.'; }
  });
  if (!inShell()){
    wrap.appendChild(orRow);
    wrap.appendChild(gbtn);
  }

  /* the fastest door in the app: one tap and the account is real, on the server, with
     the coins on it. the training door stays underneath for a phone with no network */
  var quick = el('button','cafe-btn','ابدأ اللعب دلوقتي');
  quick.style.cssText = 'margin-top:4px;';
  quick.addEventListener('click', function(){
    if (quick.disabled) return;
    quick.disabled = true; quick.textContent = 'بنجهز حسابك...';
    serverAccount('لاعب القهوة').then(function(ok){
      quick.disabled = false; quick.textContent = 'ابدأ اللعب دلوقتي';
      if (!ok){
        /* no account yet: play now, the account lands in the background */
        try { Profile.create('لاعب القهوة', AVATARS[0].id); } catch(e){}
        enterApp();
        notice('بتلعب على الجهاز، وحسابك بيتظبط في الخلفية');
        return;
      }
      try { Profile.create('لاعب القهوة', AVATARS[0].id); } catch(e){}
      window.CafeBackend.me(true).then(function(){ refreshWallet(); enterApp(); }).catch(function(){ enterApp(); });
    });
  });
  var doors = el('div','au-doors'); doors.appendChild(quick);

  var guest = el('button','cafe-btn cafe-ghost','العب من غير حساب');
  guest.style.cssText = 'margin-top:2px;flex:0 0 auto;background:linear-gradient(180deg,#F6EEDC,#E4D3AE);color:#2B1A0E;border:1px solid rgba(243,197,106,.6);';
  guest.addEventListener('click', function(){ enterGuest(); });
  doors.appendChild(guest); wrap.appendChild(doors);

  // a Google round trip that failed lands back here with the reason stashed
  try {
    var oerr = sessionStorage.getItem('cg.oauth.err');
    if (oerr){
      sessionStorage.removeItem('cg.oauth.err');
      msg.textContent = oerr;
    }
  } catch (e) {}

  bIn.addEventListener('click', function(){ mode='in'; bIn.className='au-tab au-on'; bUp.className='au-tab'; name.style.display='none'; inv.style.display='none'; go.textContent='دخول'; });
  bUp.addEventListener('click', function(){ mode='up'; bUp.className='au-tab au-on'; bIn.className='au-tab'; name.style.display=''; inv.style.display=''; go.textContent='اعمل حساب'; });

  function busy(on){ go.disabled = on; go.textContent = on ? '...' : (mode === 'in' ? 'دخول' : 'اعمل حساب'); }

  async function submit(){
    var e = (email.value || '').trim(), p = pass.value || '';
    if (!e || p.length < 6){ msg.textContent = 'اكتب بريد صحيح وكلمة سر 6 حروف على الأقل'; return; }
    msg.textContent = '';
    busy(true);
    try {
      if (mode === 'up'){
        await window.CafeBackend.signUp(e, p, (name.value || '').trim() || e.split('@')[0], (inv.value || '').trim());
        if (!window.CafeBackend.signedIn()) await window.CafeBackend.signIn(e, p);
      } else {
        await window.CafeBackend.signIn(e, p);
      }
      var row = await window.CafeBackend.me(true);
      Profile.adopt(row);
      enterApp();
    } catch (err) {
      var m = String(err && err.message || '');
      if (m === 'offline') msg.textContent = 'مفيش نت. جرّب تاني وانت متصل.';
      else if (/Invalid login/i.test(m)) msg.textContent = 'البريد أو كلمة السر غلط';
      else if (/already registered|User already/i.test(m)) msg.textContent = 'البريد ده معمول بيه حساب قبل كده. اعمل دخول.';
      else msg.textContent = m || 'حصلت مشكلة، جرّب تاني';
    }
    busy(false);
  }

  go.addEventListener('click', submit);
  pass.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') submit(); });

  wrap.appendChild(el('p','au-note','حسابك وكوينزك على السيرفر، بتفتح من أي تليفون بنفس البريد وكلمة السر.'));
  h.appendChild(wrap);
}


function renderAuthLocal(){
  var h = S.homeEl;
  h.innerHTML = '';
  var wrap = el('div','au-wrap');
  wrap.appendChild(logoBadge());
  wrap.appendChild(el('h1','au-title', t('app.title')));
  wrap.appendChild(el('p','au-sub','دومينو · لودو · إكس أو · الذاكرة · بدون إنترنت'));

  var list = profileList();
  if (list.length){
    wrap.appendChild(el('div','au-label','لاعبين على الجهاز ده'));
    list.forEach(function(p){
      var b = el('button','au-card');
      b.appendChild(avatarBox(p.avatar));
      var info = el('div');
      info.appendChild(el('b', null, p.name));
      info.appendChild(el('span', null, p.id));
      b.appendChild(info);
      b.addEventListener('click', function(){
        Profile.signIn(p.id);
        S.homeEl.style.display = 'flex';
        renderHome();
        var d = Coins.claimDaily();
        if (d) setTimeout(function(){ showDaily(d); }, 300);
      });
      wrap.appendChild(b);
    });
  }

  var form = el('div','au-new');
  form.appendChild(el('div','au-label','حساب جديد'));
  var input = el('input','cafe-input');
  input.setAttribute('placeholder','اكتب اسمك');
  input.setAttribute('maxlength','18');
  /* a name is already there so one tap is enough to get into the games; he can
     change it by typing over it */
  input.value = 'لاعب القهوة';
  form.appendChild(input);
  var picked = AVATARS[0].id;
  var row = el('div','au-avas');
  AVATARS.forEach(function(a, i){
    var b = el('button', i === 0 ? 'au-on' : '');
    b.innerHTML = avatarSvg(a.id);
    b.addEventListener('click', function(){
      picked = a.id;
      Array.prototype.forEach.call(row.children, function(c){ c.className = ''; });
      b.className = 'au-on';
    });
    row.appendChild(b);
  });
  form.appendChild(row);
  var go = el('button','cafe-btn','ابدأ اللعب');
  go.addEventListener('click', function(){
    if (!input.value.trim()){
      input.focus();
      notice('اكتب اسمك الأول وبعدين اضغط «ابدأ اللعب».');
      input.style.borderColor = '#C8322B';
      setTimeout(function(){ input.style.borderColor = ''; }, 1600);
      return;
    }
    if (go.disabled) return;
    /* one tap, and the account is real: the coins live on the server from the first
       spin, so the number on the bar moves and the wallet survives a reinstall */
    var nm = input.value.trim();
    go.disabled = true; go.textContent = 'بنجهز حسابك...';
    serverAccount(nm).then(function(ok){
      go.disabled = false; go.textContent = 'ابدأ اللعب';
      Profile.create(nm, picked);
      if (ok){
        try { window.CafeBackend.me(true).then(function(){ refreshWallet(); }).catch(function(){}); } catch(e){}
        enterApp();
      } else {
        S.homeEl.style.display = 'flex';
        renderHome();
        notice('مش قادر أوصل للسيرفر دلوقتي. هتلعب تدريب لحد ما النت يرجع.');
      }
      var d = Coins.claimDaily();
      if (d) setTimeout(function(){ showDaily(d); }, 300);
    });
  });
  form.appendChild(go);
  wrap.appendChild(form);
  wrap.appendChild(el('p','au-note','الحساب على الجهاز ده بس. الكوينز والسجل محفوظين على تليفونك، مش على سيرفر، ومش بيتنقلوا بين الأجهزة. كل لاعب ليه ID خاص بيه تقدر تشحنه بكود.'));
  h.appendChild(wrap);
}

function renderAuth(){
  showSplash();
  /* navigator.onLine lies: a webview that has just started, or a phone that has just
     woken up, reports false while the network is already there. the first screen is
     never gated on it; a failed request shows the message instead, and the screen
     takes itself away the moment a retry gets through. */
  if (USE_SERVER_AUTH && window.CafeBackend) return renderAuthServer();
  return renderAuthLocal();
}

function guestMode(){
  try { var p = Profile.current(); return !!(p && p.guest); } catch(e){ return false; }
}
/* no account, no coins, no server: table games only, and it works with the network off */
/* the account behind "ابدأ اللعب": one per device, created on the server so the
   coins are server coins. the password is generated here and kept on the device, so
   the player never sees a form and a reinstall can still sign back in with the id */
var SERVER_ACCOUNT_KEY = 'cg.acct.v1';
function serverAccount(name){
  if (!window.CafeBackend) return Promise.resolve(false);
  if (window.CafeBackend.signedIn()) return Promise.resolve(true);
  var dev = deviceId();
  var acc = null;
  try { acc = JSON.parse(localStorage.getItem(SERVER_ACCOUNT_KEY) || 'null'); } catch(e){}
  if (!acc || !acc.email){
    var pw = 'P' + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2) + '!9';
    acc = { email: 'p-' + String(dev).replace(/[^A-Za-z0-9]/g,'').toLowerCase() + '@cafegames.test', pass: pw };
    try { localStorage.setItem(SERVER_ACCOUNT_KEY, JSON.stringify(acc)); } catch(e){}
  }
  var work = window.CafeBackend.signUp(acc.email, acc.pass, name)
    .then(function(){
      if (window.CafeBackend.signedIn()) return true;
      return window.CafeBackend.signIn(acc.email, acc.pass).then(function(){ return true; });
    })
    .catch(function(){
      return window.CafeBackend.signIn(acc.email, acc.pass).then(function(){ return true; }).catch(function(){ return false; });
    });
  /* the network is never allowed to hold the first screen: three seconds, then the
     player starts and the account finishes in the background */
  var guard = new Promise(function(r){ setTimeout(function(){ r('timeout'); }, 3000); });
  return Promise.race([work, guard]).then(function(v){ return v === true; });
}

/* no network, no app. the coins are the server's, so a screen that lets him play
   without one would be lying about his balance. one message, one retry, nothing else. */
function showSplash(){ return showIntro(); }

function showNoNet(){
  try {
    var old = document.getElementById('cg-nonet');
    if (old) return;
    var box = document.createElement('div');
    box.id = 'cg-nonet';
    box.setAttribute('dir','rtl');
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;'
      + 'align-items:center;justify-content:center;gap:18px;text-align:center;padding:24px;'
      + 'background:radial-gradient(120% 120% at 50% 0%,#1b1208,#0a0704 70%);color:#F3E7CE;'
      + 'font-family:Tajawal,system-ui,sans-serif';
    var ic = document.createElement('div');
    ic.style.cssText = 'font-size:52px;line-height:1';
    ic.textContent = '📶';
    var t = document.createElement('div');
    t.style.cssText = 'font-size:22px;font-weight:900';
    t.textContent = 'محتاج إنترنت';
    var p = document.createElement('div');
    p.style.cssText = 'font-size:14px;opacity:.8;max-width:320px;line-height:1.6';
    p.textContent = 'اللعب والرصيد على السيرفر، فلازم تكون متصل عشان تفتح اللعبة.';
    var b = document.createElement('button');
    b.style.cssText = 'font:900 16px Tajawal,system-ui,sans-serif;color:#2a1b04;border:0;'
      + 'border-radius:12px;padding:14px 34px;background:linear-gradient(180deg,#FFD982,#E0A93E);'
      + 'box-shadow:0 4px 0 #7A5312';
    b.textContent = 'جرّب تاني';
    b.addEventListener('click', function(){ location.reload(); });
    box.appendChild(ic); box.appendChild(t); box.appendChild(p); box.appendChild(b);
    document.body.appendChild(box);
    /* the player should never have to tap retry on a screen that is already wrong:
       probe once every four seconds and take the screen away by itself */
    if (!window.__cgNoNetTimer){
      window.__cgNoNetTimer = setInterval(function(){
        if (navigator.onLine === false) return;
        hideNoNet();
        clearInterval(window.__cgNoNetTimer); window.__cgNoNetTimer = null;
      }, 4000);
    }
  } catch(e){}
}
function hideNoNet(){
  try { var b = document.getElementById('cg-nonet'); if (b && b.parentNode) b.parentNode.removeChild(b); } catch(e){}
}

function enterGuest(){
  /* محمد ٨:٣٩ص: الزرار ده كان بيرمي على «محتاج إنترنت» والجهاز متصل، فمحدش يقدر
     يدخل من غير حساب. بقى يمشي على نفس مسار «ابدأ اللعب دلوقتي»: بروفايل محلي
     ودخول اللوبي، والحساب الحقيقي ييجي بعدين لو حب */
  try { if (!Profile.current()) Profile.create('لاعب القهوة', AVATARS[0].id); } catch(e){}
  try { enterApp(); } catch(e){ try { showNoNet(); } catch(x){} return; }
  try { notice('بتلعب من غير حساب — تقدر تعمل حساب في أي وقت'); } catch(e){}
}

/* test hook: ?perf=1 / ?test=1 can jump straight to the home screen for screenshots */
try { if (/[?&](test|perf)=1/.test(location.search)) window.__enterApp = enterApp; } catch(e){}
function enterApp(){
  S.homeEl.style.display = 'flex';
  renderHome();
  if (window.CafeBackend && !guestMode()){
    window.CafeBackend.heartbeat();
    window.CafeBackend.ledger().catch(function(){});
    setTimeout(function(){ Coins.claimDaily({ quiet: true }); }, 600);   // 100 free coins once a day
  }
}

/* ---------------- inbox ---------------- */
function fmtWhen(ts){
  try {
    var d = new Date(ts), diff = Math.max(0, Date.now() - d.getTime());
    var m = Math.floor(diff / 60000);
    if (m < 1) return t('when.now');
    if (m < 60) return t('when.min', { n: fmtNum(m) });
    var h = Math.floor(m / 60);
    if (h < 24) return t('when.hour', { n: fmtNum(h) });
    var dd = Math.floor(h / 24);
    if (dd < 7) return t('when.day', { n: fmtNum(dd) });
    return d.getDate() + '/' + (d.getMonth() + 1);
  } catch(e){ return ''; }
}
var KIND_SVG = {
  gift: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="9" width="18" height="12" rx="2.4"/><path d="M3 13h18M12 9v12"/><path d="M12 9S9.6 4 7.4 5.2C5.6 6.2 7 9 12 9zM12 9s2.4-5 4.6-3.8C18.4 6.2 17 9 12 9z"/></svg>',
  app_update: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v8A2.5 2.5 0 0 0 6.5 20h11A2.5 2.5 0 0 0 20 17.5v-8"/><path d="M3 9.5 12 4l9 5.5-9 5z"/><path d="M12 9v9"/></svg>',
  message: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#9FE7C4" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 12.2c0 3.9-3.8 7-8.5 7-1 0-2-.15-2.9-.42L4 20.5l1.4-3.6C4.2 15.7 3.5 14 3.5 12.2c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7z"/></svg>',
  topup: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#5FE0A8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v10.5"/><path d="M7.6 9.8 12 14.2l4.4-4.4"/><path d="M4 15.2v3.1A2.7 2.7 0 0 0 6.7 21h10.6A2.7 2.7 0 0 0 20 18.3v-3.1"/></svg>',
  topup_reject: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#FF8A78" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.4"/><path d="M9 9l6 6M15 9l-6 6"/></svg>',
  transfer: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#8FD3FF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.2" cy="12" r="5.4"/><path d="M15 6.8a5.4 5.4 0 0 1 0 10.4"/><path d="M9.2 9.9v4.2M7.4 12.1h3.6"/></svg>',
  tournament: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v4.2a5 5 0 0 1-10 0z"/><path d="M7 5.2H4.6v1.6A3.2 3.2 0 0 0 7.8 10"/><path d="M17 5.2h2.4v1.6A3.2 3.2 0 0 1 16.2 10"/><path d="M12 13.2V17"/><path d="M8.4 20h7.2l-.7-3H9.1z"/></svg>',
  admin: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#C8A6FF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5v3a1.6 1.6 0 0 0 1.6 1.6h2.2L15 19V5L7.8 8.9H5.6A1.6 1.6 0 0 0 4 10.5z"/><path d="M18.4 9.2a4 4 0 0 1 0 5.6"/></svg>',
  complaint: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#9FE7C4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 11.6c0 3.6-3.6 6.6-8.2 6.6-1 0-1.9-.14-2.8-.4L4.2 20.2l1.3-3.4A6.2 6.2 0 0 1 3.6 11.6c0-3.6 3.6-6.6 8.2-6.6s8.6 3 8.6 6.6z"/><path d="M12 8.4v4.2"/><path d="M12 15.1h.01"/></svg>',
  bigwin: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#FFD166" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2l2.3 5.1 5.5.6-4.1 3.7 1.1 5.5-4.8-2.7-4.8 2.7 1.1-5.5L4.2 8.9l5.5-.6z"/></svg>',
  referral: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#7FE3D0" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.4" r="3.4"/><path d="M3.4 19.4c0-3.1 2.5-5.2 5.6-5.2s5.6 2.1 5.6 5.2"/><path d="M16.2 6.2a3 3 0 0 1 0 5.6"/><path d="M18 14.6c1.7.6 2.8 2.2 2.8 4.2"/></svg>',
  vip: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.6 7.6l3.6 3.1L12 5l4.8 5.7 3.6-3.1-1.5 10.2H5.1z"/><path d="M5.1 20.4h13.8"/></svg>',
  system: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#C8D3DD" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><path d="M12 7.9h.01"/></svg>'
};
var KIND_TINT = {
  gift:'rgba(243,197,106,.14)', app_update:'rgba(143,211,255,.14)', message:'rgba(159,231,196,.13)',
  topup:'rgba(95,224,168,.15)', topup_reject:'rgba(255,138,120,.15)', transfer:'rgba(143,211,255,.14)',
  tournament:'rgba(243,197,106,.16)', admin:'rgba(200,166,255,.15)', complaint:'rgba(159,231,196,.13)',
  bigwin:'rgba(255,209,102,.18)', referral:'rgba(127,227,208,.14)', vip:'rgba(243,197,106,.16)',
  system:'rgba(200,211,221,.12)'
};
function kindIcon(k){
  return KIND_SVG[k] || '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#C8D3DD" stroke-width="1.7"><rect x="2.6" y="5" width="18.8" height="14" rx="3.2"/><path d="M3.4 7.2 12 13l8.6-5.8"/></svg>';
}

/* the server writes its notifications in English; show them in Arabic */
function arabicNotice(n){
  var t = String(n.title || ''), b = String(n.body || ''), m;
  var title = t, body = b;
  if ((m = t.match(/^(.+) sent you coins$/i))){
    title = m[1] + ' بعتلك كوينز';
    body = b.replace(/^(.+) \(#(\d+)\) sent you (\d+) coins$/i, '$1 (#$2) بعتلك $3 كوينز');
  } else if ((m = t.match(/^(\d+) coins from the cafe$/i))){
    title = m[1] + ' كوينز من القهوة';
    body = b.replace(/^The owner added (\d+) coins: (.*)$/i, 'صاحب التطبيق ضاف لك $1 كوينز: $2');
  } else if (/^Welcome bonus$/i.test(t)){
    title = 'مكافأة ترحيب';
    body = b.replace(/^You joined with an invite code, so here are (\d+) coins\.$/i, 'انت جيت بكود دعوة، ودي $1 كوينز ترحيب.');
  } else if (/joined with your code$/i.test(t)){
    title = t.replace(/joined with your code$/i, 'انضم بكودك');
    body = b.replace(/\.\s*You earned (\d+) coins\.?$/i, '. خدت $1 كوينز.');
  }
  return { title: title, body: body };
}

function refreshMailBadge(){
  var b = S.mailBadge;
  if (!b || !window.CafeBackend || !window.CafeBackend.signedIn()) return;
  window.CafeBackend.unreadCount().then(function(n){
    if (!S.mailBadge) return;
    n = Number(n) || 0;
    var before = Number(S.mailUnread || 0);
    S.mailUnread = n;
    S.mailBadge.textContent = n > 99 ? '99+' : fmtNum(n);
    S.mailBadge.style.display = n > 0 ? 'grid' : 'none';
    if (S.mailBtn){ S.mailBtn.classList.toggle('ring', n > 0); S.mailBtn.classList.toggle('unread', n > 0); }
    if (n > before){
      S.mailBadge.classList.remove('pop');
      void S.mailBadge.offsetWidth;
      S.mailBadge.classList.add('pop');
    }
  }).catch(function(){});
}



/* ---------------- tournaments: a full screen, read live from the server ---------------- */
function tfScreen(title, onBack){
  var box = el('div','cafe-full');
  var head = el('div','tf-head');
  if (onBack){
    var bk = el('button','tf-x','‹');
    bk.style.marginInlineStart = '0';
    bk.addEventListener('click', onBack);
    head.appendChild(bk);
  }
  head.appendChild(el('h2', null, title));
  var x = el('button','tf-x','✕');
  x.addEventListener('click', closeOverlay);
  head.appendChild(x);
  box.appendChild(head);
  var body = el('div','tf-body');
  box.appendChild(body);
  openOverlay(box);
  return body;
}


/* ---------------- the board: names, avatars, and a card behind every name ---------------- */
function avatarDot(url, name, size){
  var d = el('div');
  d.style.cssText = 'width:' + size + 'px;height:' + size + 'px;border-radius:50%;flex:0 0 ' + size + 'px;overflow:hidden;'
    + 'border:1px solid rgba(243,197,106,.5);background:linear-gradient(180deg,#3a2a12,#1a1207);'
    + 'display:flex;align-items:center;justify-content:center;color:#ffe1a6;font-weight:900;font-size:' + Math.round(size*0.42) + 'px';
  if (url){
    var im = document.createElement('img');
    im.src = url; im.alt = '';
    im.style.cssText = 'width:100%;height:100%;object-fit:cover';
    im.addEventListener('error', function(){ im.remove(); d.textContent = (name || '؟').trim().charAt(0); });
    d.appendChild(im);
  } else {
    d.textContent = (name || '؟').trim().charAt(0);
  }
  return d;
}

function showLeaderboard(kind){
  var cur = kind || 'coins';
  var body = tfScreen('الترتيب');
  var chips = el('div');
  chips.style.cssText = 'display:flex;gap:8px;margin-bottom:12px';
  [['coins','بالكوينز'],['profit','أكبر ربح النهاردة']].forEach(function(c){
    var b = el('button', null, c[1]);
    b.style.cssText = 'flex:1;padding:10px;border-radius:13px;font-family:inherit;font-size:12.5px;font-weight:900;cursor:pointer;'
      + (cur === c[0]
         ? 'background:linear-gradient(180deg,#ffe1a6,#dfa63c);color:#241703;border:0'
         : 'background:rgba(0,0,0,.35);color:#b9c4d6;border:1px solid rgba(243,197,106,.3)');
    b.addEventListener('click', function(){ closeOverlay(); showLeaderboard(c[0]); });
    chips.appendChild(b);
  });
  body.appendChild(chips);
  var listBox = el('div');
  listBox.appendChild(el('p','cafe-note','بنجيب الترتيب...'));
  body.appendChild(listBox);

  var be = window.CafeBackend;
  if (!be || !be.leaderboard){ listBox.innerHTML = ''; listBox.appendChild(el('p','cafe-note','الترتيب محتاج نت.')); return; }
  be.leaderboard(cur, 30).then(function(items){
    listBox.innerHTML = '';
    if (!items.length){ listBox.appendChild(el('p','cafe-note','مفيش حد في الترتيب لسه — العب وانت أول واحد.')); return; }
    items.forEach(function(r){ listBox.appendChild(boardRow(r, cur)); });
  });
}

function boardRow(r, kind){
  var row = el('div');
  row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;margin-bottom:7px;cursor:pointer;'
    + 'background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07)';
  var place = el('b', null, String(r.place));
  place.style.cssText = 'min-width:22px;color:' + (r.place <= 3 ? '#ffe1a6' : '#9fb0c9') + ';font-size:13px';
  row.appendChild(place);
  row.appendChild(avatarDot(r.avatar, r.name, 34));
  var mid = el('div');
  mid.style.cssText = 'flex:1;min-width:0';
  var nm = el('div', null, r.name || 'لاعب');
  nm.style.cssText = 'font-size:13.5px;font-weight:900;color:#f4f7ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  mid.appendChild(nm);
  var sub = el('div', null, '#' + r.player_no + (Number(r.vip) > 0 ? (' · VIP ' + r.vip) : ''));
  sub.style.cssText = 'font-size:11px;color:#9fb0c9;font-weight:700';
  mid.appendChild(sub);
  row.appendChild(mid);
  var val = el('b', null, r.hidden ? 'مخفية' : fmtNum(r.value));
  val.style.cssText = 'font-size:13px;color:' + (r.hidden ? '#9fb0c9' : '#ffd07a');
  row.appendChild(val);
  row.addEventListener('click', function(){ showPlayerCard(r.player_no); });
  return row;
}

function showPlayerCard(no){
  var body = tfScreen('بطاقة اللاعب', function(){ closeOverlay(); showLeaderboard('coins'); });
  body.appendChild(el('p','cafe-note','بنجيب البيانات...'));
  var be = window.CafeBackend;
  if (!be || !be.playerCard){ body.innerHTML = ''; body.appendChild(el('p','cafe-note','محتاج نت.')); return; }
  be.playerCard(no).then(function(c){
    body.innerHTML = '';
    if (!c || !c.ok){ body.appendChild(el('p','cafe-note','مش لاقي اللاعب ده.')); return; }
    var head = el('div');
    head.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:10px;margin:8px 0 18px';
    head.appendChild(avatarDot(c.avatar, c.name, 76));
    var nm = el('div', null, c.name || 'لاعب');
    nm.style.cssText = 'font-size:18px;font-weight:900;color:#ffe1a6';
    head.appendChild(nm);
    body.appendChild(head);

    function line(label, value, gold){
      var row = el('div');
      row.style.cssText = 'display:flex;justify-content:space-between;padding:12px 14px;border-radius:14px;margin-bottom:8px;'
        + 'background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);font-size:13.5px;color:#e8eefb';
      row.appendChild(el('span', null, label));
      var v = el('b', null, value);
      v.style.color = gold ? '#ffd07a' : '#f4f7ff';
      row.appendChild(v);
      body.appendChild(row);
    }
    line('رقم اللاعب', '#' + c.player_no, false);
    line('درجة VIP', Number(c.vip) > 0 ? ('VIP ' + c.vip) : 'عادي', true);
    line('المستوى', String(c.level == null ? 0 : c.level) + ' من 1000', true);
    line('الكوينز', c.hidden ? 'مخفية' : fmtNum(c.coins), !c.hidden);
    if (c.banned) line('الحالة', 'موقوف', false);
  });
}

function showTournaments(){
  var body = tfScreen('البطولات');
  body.appendChild(el('p','cafe-note','بنجيب البطولات...'));
  var box = window.CafeBackend;
  if (!box || !box.tournaments){ body.innerHTML = ''; body.appendChild(el('p','cafe-note','البطولات محتاجة نت.')); return; }
  box.tournaments().then(function(items){
    body.innerHTML = '';
    if (!items || !items.length){
      body.appendChild(el('p','cafe-note','مفيش بطولات شغالة دلوقتي. أول ما تنزل بطولة هتلاقيها هنا بالجوايز والترتيب.'));
      return;
    }
    items.forEach(function(tn){ body.appendChild(tfCard(tn)); });
  });
}

function tfCard(tn){
  var card = el('div');
  card.style.cssText = 'margin:0 0 10px;padding:13px;border-radius:16px;cursor:pointer;'
    + 'border:1px solid rgba(243,197,106,.34);background:linear-gradient(180deg,rgba(33,24,12,.94),rgba(12,8,5,.96));'
    + 'box-shadow:0 10px 24px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.05)';
  var top = el('div');
  top.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px';
  var nm = el('b', null, tn.name || 'بطولة');
  nm.style.cssText = 'font-size:15px;color:#ffe1a6';
  top.appendChild(nm);
  var live = tn.status === 'running';
  var tag = el('span', null, live ? 'شغالة' : 'خلصت');
  tag.style.cssText = 'font-size:11px;font-weight:900;padding:3px 9px;border-radius:999px;'
    + (live ? 'background:rgba(79,208,122,.16);color:#8ef0a4;border:1px solid rgba(79,208,122,.45)'
            : 'background:rgba(243,197,106,.14);color:#f3c56a;border:1px solid rgba(243,197,106,.4)');
  top.appendChild(tag);
  card.appendChild(top);

  var when = el('div', null, 'من ' + shortDate(tn.starts_at) + ' لـ ' + shortDate(tn.ends_at));
  when.style.cssText = 'font-size:11.5px;color:#b9c4d6;margin-top:6px;font-weight:700';
  card.appendChild(when);
  /* everybody who plays during the window is in it: say how many that is */
  var cnt = el('div', null, (Number(tn.players_count) || 0) + ' لاعب داخلين · من غير تسجيل، أي حد يلعب بيتحسب');
  cnt.style.cssText = 'font-size:11.5px;color:#ffd07a;margin-top:4px;font-weight:800';
  card.appendChild(cnt);

  var pr = (tn.prizes || []).slice(0, 3).map(function(x){ return 'المركز ' + x.place + ': ' + fmtNum(x.coins); }).join(' · ');
  var pz = el('div', null, pr ? ('الجوايز — ' + pr) : '');
  pz.style.cssText = 'font-size:12px;color:#ffd07a;margin-top:6px;font-weight:800';
  card.appendChild(pz);

  var go = el('div', null, 'افتح الترتيب ›');
  go.style.cssText = 'font-size:12px;color:#8fd0ff;margin-top:8px;font-weight:900';
  card.appendChild(go);
  card.addEventListener('click', function(){ showTournamentDetail(tn); });
  return card;
}

function showTournamentDetail(tn){
  var body = tfScreen(tn.name || 'بطولة', showTournaments);
  var when = el('div', null, 'من ' + shortDate(tn.starts_at) + ' لـ ' + shortDate(tn.ends_at));
  when.style.cssText = 'font-size:12px;color:#b9c4d6;font-weight:700;margin-bottom:8px';
  body.appendChild(when);
  var metric = el('div', null, tn.metric === 'coins' ? 'الترتيب بالكوينز اللي كسبها' : 'الترتيب بعدد المرات اللي كسب');
  metric.style.cssText = 'font-size:11.5px;color:#9fb0c9;font-weight:800;margin-bottom:6px';
  body.appendChild(metric);
  var pcount = el('div', null, (Number(tn.players_count) || 0) + ' لاعب داخلين البطولة');
  pcount.style.cssText = 'font-size:12.5px;color:#ffd07a;font-weight:900;margin-bottom:4px';
  body.appendChild(pcount);
  body.appendChild(el('div','cafe-note','مفيش تسجيل: كل لاعب يلعب خلال وقت البطولة بيدخل لوحده.'));

  var prizes = tn.prizes || [];
  if (prizes.length){
    var phead = el('div', null, 'الجوايز');
    phead.style.cssText = 'font-size:12.5px;color:#ffe1a6;font-weight:900;margin:6px 0';
    body.appendChild(phead);
    prizes.forEach(function(x){
      var row = el('div');
      row.style.cssText = 'display:flex;justify-content:space-between;padding:9px 12px;border-radius:12px;'
        + 'background:rgba(243,197,106,.08);border:1px solid rgba(243,197,106,.22);margin-bottom:6px;font-size:13px;color:#f4f7ff';
      row.appendChild(el('span', null, 'المركز ' + x.place));
      var c = el('b', null, fmtNum(x.coins) + ' كوينز'); c.style.color = '#ffd07a';
      row.appendChild(c);
      body.appendChild(row);
    });
  }

  var shead = el('div', null, 'الترتيب');
  shead.style.cssText = 'font-size:12.5px;color:#ffe1a6;font-weight:900;margin:14px 0 8px';
  body.appendChild(shead);

  var st = tn.standings || [];
  if (!st.length){
    body.appendChild(el('p','cafe-note','مفيش نتايج في البطولة دي لسه — العب وانت أول واحد.'));
    return;
  }
  st.forEach(function(r){
    var row = el('div');
    row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:12px;'
      + 'background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.07);margin-bottom:6px;font-size:13px;color:#e8eefb';
    var place = el('b', null, String(r.place));
    place.style.cssText = 'min-width:20px;color:#ffe1a6';
    row.appendChild(place);
    row.appendChild(el('span', null, (r.name || 'لاعب') + ' · #' + r.player_no));
    var sc = el('b', null, tn.metric === 'coins' ? fmtNum(r.score) : (fmtNum(r.score) + ' فوز'));
    sc.style.cssText = 'margin-inline-start:auto;color:#ffd07a';
    row.appendChild(sc);
    body.appendChild(row);
  });
}

function shortDate(iso){
  try {
    var d = new Date(iso);
    var days = ['الأحد','الاتنين','التلات','الأربع','الخميس','الجمعة','السبت'];
    var months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    var hh = d.getHours(), mm = d.getMinutes();
    var ap = hh < 12 ? 'ص' : 'م';
    var h12 = hh % 12; if (h12 === 0) h12 = 12;
    return days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()] + ' · ' + h12 + ':' + (mm < 10 ? '0' + mm : mm) + ' ' + ap;
  } catch(e){ return ''; }
}


/* the owner's announcement: one line under the header, on or off from the panel */

/* ---------------- the player's own theme: five palettes, gold on all of them ---------------- */
var THEMES = {
  default: { bg1:'#191108', bg2:'#2A1C10', card:'#33241A', card2:'#412F21', line:'rgba(255,226,186,.16)',
             ink:'#EEF3F7', muted:'#8FA0AE', gold:'#F3C56A', gold2:'#D8A43A',
             root:'radial-gradient(120% 80% at 50% -10%,#6B4726 0%,#402A18 38%,#191108 100%)',
             lobby:'radial-gradient(120% 90% at 70% 0%,rgba(255,196,110,.12),rgba(0,0,0,0) 60%),linear-gradient(180deg,#1b1207 0%,#0d0a06 100%)' },
  light:   { bg1:'#FBF6EC', bg2:'#F3E7D2', card:'#FFFDF8', card2:'#F7EDDC', line:'rgba(160,120,60,.28)',
             ink:'#2E2317', muted:'#7C6A54', gold:'#B8842A', gold2:'#D8A43A',
             root:'radial-gradient(120% 80% at 50% -10%,#FFF3DA 0%,#F6E7CC 45%,#EFDFC4 100%)',
             lobby:'radial-gradient(120% 90% at 70% 0%,rgba(255,214,150,.5),rgba(255,255,255,0) 60%),linear-gradient(180deg,#FFF8EC 0%,#F2E4CC 100%)' },
  dark:    { bg1:'#0B3326', bg2:'#14533A', card:'#123F2E', card2:'#17513A', line:'rgba(243,197,106,.22)',
             ink:'#F5FBF6', muted:'#A9C9B7', gold:'#F3C56A', gold2:'#D8A43A',
             root:'radial-gradient(120% 80% at 50% -10%,#1E6B4A 0%,#14533A 45%,#0B3326 100%)',
             lobby:'radial-gradient(120% 90% at 70% 0%,rgba(243,197,106,.14),rgba(0,0,0,0) 60%),linear-gradient(180deg,#14533A 0%,#0B3326 100%)' },
  emerald: { bg1:'#042A22', bg2:'#064035', card:'#0A4E3F', card2:'#0D6350', line:'rgba(255,214,143,.28)',
             ink:'#EAFFF7', muted:'#9FD9C7', gold:'#FFD98F', gold2:'#E0AE4C',
             root:'radial-gradient(120% 80% at 50% -10%,#0C7A60 0%,#064737 45%,#032019 100%)',
             lobby:'radial-gradient(120% 90% at 70% 0%,rgba(255,214,143,.18),rgba(0,0,0,0) 60%),linear-gradient(180deg,#074C3C 0%,#03251D 100%)' },
  burgundy:{ bg1:'#2B0510', bg2:'#43081A', card:'#5A0D22', card2:'#6E122B', line:'rgba(255,208,140,.28)',
             ink:'#FFF0F3', muted:'#E0AEB8', gold:'#FFD08A', gold2:'#D89A44',
             root:'radial-gradient(120% 80% at 50% -10%,#7E1230 0%,#4A0A1B 45%,#24040D 100%)',
             lobby:'radial-gradient(120% 90% at 70% 0%,rgba(255,208,140,.16),rgba(0,0,0,0) 60%),linear-gradient(180deg,#4E0B1D 0%,#22040C 100%)' },
  teal:    { bg1:'#03262E', bg2:'#053A45', card:'#074D5C', card2:'#0A6374', line:'rgba(255,214,143,.28)',
             ink:'#E8FBFF', muted:'#9BD3DE', gold:'#FFD98F', gold2:'#E0AE4C',
             root:'radial-gradient(120% 80% at 50% -10%,#0B7A90 0%,#05414F 45%,#021C23 100%)',
             lobby:'radial-gradient(120% 90% at 70% 0%,rgba(255,214,143,.18),rgba(0,0,0,0) 60%),linear-gradient(180deg,#064855 0%,#021A21 100%)' }
};
function applyTheme(name){
  var t = THEMES[name] || THEMES['default'];
  var r = document.documentElement;
  r.style.setProperty('--bg1', t.bg1); r.style.setProperty('--bg2', t.bg2);
  r.style.setProperty('--card', t.card); r.style.setProperty('--card2', t.card2);
  r.style.setProperty('--line', t.line); r.style.setProperty('--ink', t.ink);
  r.style.setProperty('--muted', t.muted); r.style.setProperty('--gold', t.gold);
  r.style.setProperty('--gold2', t.gold2);
  var st = document.getElementById('cafe-theme-css');
  if (!st){ st = document.createElement('style'); st.id = 'cafe-theme-css'; document.head.appendChild(st); }
  st.textContent = '.cafe-root{background:' + t.root + ' !important}'
                 + '.cafe-lobby{background:' + t.lobby + ' !important}'
                 + '.cafe-full{background:linear-gradient(180deg,' + t.bg2 + ',' + t.bg1 + ' 55%,' + t.bg1 + ') !important}'
                 + '.cafe-sheet{background:linear-gradient(180deg,' + t.card + ',' + t.bg1 + ') !important}'
                 + '.cafe-full .tf-head h2{color:' + t.gold + ' !important}'
                 + '.cafe-full .tf-x{color:' + t.gold + ' !important;border-color:' + t.line + ' !important}';
  document.body.setAttribute('data-theme', name || 'default');
  try { localStorage.setItem('cafe.theme', name || 'default'); } catch(e){}
}
window.applyTheme = applyTheme;

function showThemes(){
  var body = tfScreen('شكل التطبيق');
  var cur = null;
  try { cur = localStorage.getItem('cafe.theme') || 'default'; } catch(e){ cur = 'default'; }
  body.appendChild(el('p','cafe-note','اختار الشكل اللي يعجبك — بيتحفظ على حسابك، وهتلاقيه زي ما هو على أي تليفون.'));
  var grid = el('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px';
  [['default','كافيه','#33241A','#F3C56A'],['light','فاتح','#F7EDDC','#B8842A'],
   ['dark','ليلي','#1A1A1F','#F3C56A'],['emerald','زمردي','#0A4E3F','#FFD98F'],
   ['burgundy','نبيتي','#5A0D22','#FFD08A'],['teal','تركواز','#074D5C','#FFD98F']].forEach(function(t){
    var card = el('div');
    card.style.cssText = 'border-radius:14px;padding:9px 6px;cursor:pointer;text-align:center;'
      + 'background:' + t[2] + ';border:2px solid ' + (cur === t[0] ? '#FFD98F' : 'rgba(255,255,255,.18)');
    var dot = el('div');
    dot.style.cssText = 'width:26px;height:26px;border-radius:50%;margin:0 auto 6px;background:' + t[3];
    card.appendChild(dot);
    var nm = el('div', null, t[1]);
    nm.style.cssText = 'font-size:12.5px;font-weight:900;color:' + t[3];
    card.appendChild(nm);
    card.addEventListener('click', function(){
      applyTheme(t[0]);
      var be = window.CafeBackend;
      if (be && be.setTheme) be.setTheme(t[0]).catch(function(){});
      closeOverlay(); showThemes();
    });
    grid.appendChild(card);
  });
  body.appendChild(grid);
}
/* ---------------- updating the shell from inside the shell ---------------- */
/* the pages themselves arrive on every open; this is only for the phone wrapper */
function checkAppUpdate(btn){
  var bridge = window.AppUpdate;
  if (!bridge || !btn) return;
  var was = btn.textContent;
  btn.disabled = true; btn.textContent = 'بدور على نسخة…';
  var base = location.href.replace(/[^/]*$/, '');
  var done = false;
  function finish(){ if (done) return; done = true; btn.disabled = false; btn.textContent = was; }
  /* the page reads the version file itself, with a cache-busting query; only if the
     page cannot read it does the shell try its own http client */
  fetch(base + 'game-version.json?cb=' + Date.now(), { cache:'no-store' })
    .then(function(r){ if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function(j){
      var cur = 0;
      try { cur = Number(String(bridge.current() || '').split('|')[1]) || 0; } catch(e){}
      window.onGameUpdateCheck({ ok:true, current: (bridge.current() || '').split('|')[0] || '—',
        currentCode: cur, latest: j.name, latestCode: j.code, newer: Number(j.code) > cur, apk: j.apk });
      finish();
    })
    .catch(function(){
      try { bridge.check(base + 'game-version.json'); } catch(e){ toast('مش قادر أدور على نسخة'); }
      setTimeout(finish, 12000);
    });
}
window.checkAppUpdate = checkAppUpdate;
window.onGameUpdateCheck = function(r){
  var btn = document.querySelector('.cafe-btn'); /* reset any button that is still spinning */
  var bridge = window.AppUpdate;
  if (!r || !r.ok){ toast('مش قادر أقرأ النسخة الجديدة'); return; }
  if (!r.newer){ toast('انت على آخر نسخة (' + r.current + ')'); return; }
  if (confirm('نسخة جديدة ' + r.latest + '\nانت على ' + r.current + '. أنزّلها دلوقتي؟')){
    try { bridge.install(location.href.replace(/[^/]*$/, '') + r.apk); } catch(e){ toast('مش قادر أنزّل'); }
  }
};
window.onGameUpdateInstall = function(r){
  if (r && r.ok) toast('نزلت — كمّل التحديث من الشاشة اللي هتفتح');
  else toast('التنزيل ماحصلش');
};
window.showThemes = showThemes;

function showAppNotice(){
  var be = window.CafeBackend;
  if (!be || !be.notice) return;
  be.notice().then(function(n){
    if (!n || !n.enabled || !n.text) return;
    var old = document.getElementById('cafe-notice');
    if (old) old.remove();
    var bar = document.createElement('div');
    bar.id = 'cafe-notice';
    bar.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:60;padding:10px 14px;'
      + 'background:linear-gradient(180deg,#ffd79a,#e0a63c);color:#2a1b04;font-weight:900;font-size:12.5px;'
      + 'text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.35)';
    bar.textContent = n.text;
    document.body.appendChild(bar);
    try {
      document.body.classList.add('has-notice');
      requestAnimationFrame(function(){
        document.documentElement.style.setProperty('--notice-h', (bar.offsetHeight || 40) + 'px');
      });
    } catch(e){}
  });
}
window.showAppNotice = showAppNotice;

window.showTournaments = showTournaments;
window.showLeaderboard = showLeaderboard;

function showComplaints(){
  var s = sheet();
  s.appendChild(el('h2', null, 'الشكاوي'));
  s.appendChild(el('p','sc-note','اكتب المشكلة بالتفصيل، وهنبعت معاها اسمك ورقم لاعبك عشان نعرفك.'));
  var area = el('textarea','cafe-area');
  area.setAttribute('placeholder','اكتب الشكوى هنا');
  area.setAttribute('maxlength','1200');
  s.appendChild(area);
  var msg = el('p','sc-err','');
  s.appendChild(msg);
  area.addEventListener('input', function(){ if (msg.textContent) msg.textContent = ''; });
  var go = el('button','cafe-btn','ابعت الشكوى على واتساب');
  s.appendChild(go);
  var done = el('button','cafe-btn cafe-ghost', t('ok'));
  done.addEventListener('click', closeOverlay);
  s.appendChild(done);
  go.addEventListener('click', function(){
    var text = String(area.value || '').trim();
    if (text.length < 10){ msg.className = 'sc-err'; msg.textContent = 'اكتب الشكوى الأول (10 حروف على الأقل)'; return; }
    var prof = Profile.current() || {};
    var body = 'شكوى في تطبيق كافيه جيمز'
      + '\nالاسم: ' + (prof.name || 'لاعب')
      + '\nرقم اللاعب: ' + (prof.id || '-')
      + '\n\n' + text;
    msg.className = 'sc-ok';
    msg.textContent = 'اتفتح واتساب والشكوى جاهزة، ابعت الرسالة من هناك.';
    window.open('https://wa.me/201112494998?text=' + encodeURIComponent(body), '_blank');
  });
  openOverlay(s);
}

function notifDayKey(ts){
  var d = new Date(ts);
  if (isNaN(d.getTime())) return 'old';
  var now = new Date();
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  var day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  var diff = Math.round((today - day) / 86400000);
  if (diff <= 0) return 'today';
  if (diff === 1) return 'yest';
  if (diff < 7) return 'week';
  return 'old';
}

function showInbox(){
  var s = sheet();
  var head = el('div','cv-row');
  var hw = el('div','ib-headwrap');
  hw.appendChild(el('h2', null, t('notif.title')));
  var sub = el('span','ib-sub muted', '');
  hw.appendChild(sub);
  head.appendChild(hw);
  var all = el('button','gm-resume', t('inbox.markAll'));
  head.appendChild(all);
  s.appendChild(head);
  var list = el('div','ib-list');
  list.appendChild(el('p','cafe-note', t('inbox.loading')));
  s.appendChild(list);
  var close = el('button','cafe-btn', t('ok'));
  close.addEventListener('click', closeOverlay);
  s.appendChild(close);
  openOverlay(s);

  function paintSub(unread){
    if (unread > 0){ sub.classList.remove('muted'); sub.textContent = t('notif.unread', { n: fmtNum(unread) }); }
    else { sub.classList.add('muted'); sub.textContent = t('notif.none'); }
  }

  all.addEventListener('click', function(){
    all.disabled = true;
    window.CafeBackend.markAllRead().then(function(){
      refreshMailBadge(); closeOverlay(); showInbox();
    }).catch(function(){ all.disabled = false; });
  });

  window.CafeBackend.inbox(60).then(function(rows){
    list.innerHTML = '';
    if (!rows || !rows.length){
      paintSub(0);
      list.appendChild(uiEmpty(t('notif.empty')));
      return;
    }
    var unread = 0, lastDay = null;
    rows.forEach(function(n){
      var dk = notifDayKey(n.created_at);
      if (dk !== lastDay){ lastDay = dk; list.appendChild(el('span','ib-day', t('notif.' + dk))); }
      if (!n.read_at) unread++;
      var row = el('button','ib-row' + (n.read_at ? '' : ' ib-new'));
      var ico = el('span','ib-ico');
      ico.innerHTML = kindIcon(n.kind);
      ico.style.background = KIND_TINT[n.kind] || 'rgba(255,255,255,.06)';
      row.appendChild(ico);
      var ar = (LANG === 'ar') ? arabicNotice(n) : { title: n.title, body: n.body };
      var b = el('span','ib-body');
      b.appendChild(el('span','ib-title', ar.title || t('inbox.message')));
      if (ar.body) b.appendChild(el('span','ib-text', ar.body));
      var meta = el('span','ib-meta');
      meta.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
      meta.appendChild(el('span','ib-when', fmtWhen(n.created_at)));
      if (n.coins){
        var cspan = el('span','ib-coin');
        cspan.setAttribute('dir', LANG === 'ar' ? 'rtl' : 'ltr');
        cspan.textContent = ' · ' + fmtNum(n.coins) + ' ' + t('inbox.coins');
        meta.appendChild(cspan);
      }
      b.appendChild(meta);
      row.appendChild(b);
      if (!n.read_at) row.appendChild(el('span','ib-dot',''));
      row.addEventListener('click', function(){
        if (n.read_at) return;
        window.CafeBackend.markRead(n.id).then(function(){
          n.read_at = new Date().toISOString();
          row.classList.remove('ib-new');
          var dot = row.querySelector('.ib-dot'); if (dot) dot.remove();
          unread = Math.max(0, unread - 1);
          paintSub(unread);
          refreshMailBadge();
        }).catch(function(){});
      });
      list.appendChild(row);
    });
    paintSub(unread);
  }).catch(function(){
    list.innerHTML = '';
    paintSub(0);
    list.appendChild(uiEmpty(t('notif.empty')));
  });
}

/* ---------------- send coins to another player ---------------- */
var SEND_ERRORS = [
  [/amount must be positive/i, 'المبلغ لازم يكون أكبر من صفر'],
  [/cannot send coins to yourself/i, 'مش ممكن تبعت كوينز لنفسك'],
  [/no player with number/i, 'مفيش لاعب بالرقم ده. راجع الرقم تاني.'],
  [/not enough coins/i, 'الكوينز مش كفاية'],
  [/daily send limit/i, 'وصلت لحد الإرسال اليومي بتاعك — الحد بيزيد مع مستوى VIP'],
  [/cannot receive more today/i, 'اللاعب ده وصل لحد الاستلام النهاردة: 2000 كوينز']
];
function arabicSendError(msg){
  for (var i = 0; i < SEND_ERRORS.length; i++) if (SEND_ERRORS[i][0].test(msg)) return SEND_ERRORS[i][1];
  return 'مش عارف أبعت دلوقتي، جرّب تاني';
}


/* the old Play Billing store stays off: the wallet is the only purchase path.
   the names stay declared so nothing references a missing identifier. */
var COIN_STORE_ENABLED = false;
var COINS_PER_EGP = 100;
/* the owner's price list has 22 shelves. the slots live here so the day he names the
   prices they go in one place; a slot with no price or no coins is simply not shown,
   and whatever the server sends always wins over a local slot */
var COIN_PACKS = [];
for (var _cps = 1; _cps <= 22; _cps++) COIN_PACKS.push({ slot:_cps, coins:null, egp:null, label:'' });
function coinPacksFromLocal(){
  return COIN_PACKS.filter(function(p){ return p.coins && p.egp; })
    .map(function(p){ return { coins: Number(p.coins), price_egp: Number(p.egp), label: p.label || '' }; });
}

function coinPackPrice(p){ return fmtPrice(p.price); }

/* Play Billing (Digital Goods API) is wired on the day the flag goes on. */
function buyCoinPack(pack){
  return Promise.reject(new Error('coin_store_off'));
}

function showCoinStore(){
  if (!COIN_STORE_ENABLED){ notice('متجر الكوينز مقفول دلوقتي.'); return; }
  var s = sheet();
  s.appendChild(el('div','cafe-grip'));
  s.appendChild(el('h2', null, 'متجر الكوينز'));
  s.appendChild(el('p','cafe-note','الكوينز بتتشرى من جوجل بلاي. السعر النهائي هو اللي بيظهر في نافذة الدفع.'));
  var list = el('div','cs-packs');
  COIN_PACKS.forEach(function(p){
    var b = el('button','cs-pack');
    var top = el('div','cs-pack-top');
    top.appendChild(el('b', null, fmtNum(p.coins) + ' كوينز'));
    top.appendChild(el('span','cs-price', coinPackPrice(p)));
    b.appendChild(top);
    b.appendChild(el('span','cs-per', fmtNum(100) + ' كوينز = ' + fmtPrice(1)));
    b.addEventListener('click', function(){
      buyCoinPack(p).catch(function(){ notice('الشراء مش متاح دلوقتي.'); });
    });
    list.appendChild(b);
  });
  s.appendChild(list);
  var close = el('button','cafe-btn cafe-ghost','تمام');
  close.addEventListener('click', closeOverlay);
  s.appendChild(close);
  openOverlay(s);
}

window.CafeCoinStore = { enabled: COIN_STORE_ENABLED, rate: COINS_PER_EGP, packs: COIN_PACKS,
  show: showCoinStore, buy: buyCoinPack, price: coinPackPrice };

/* ---- sound control: music and effects separately, remembered on the phone ---- */
function soundOn(){ var a = CafeAudio.state(); return !a.muted && (!a.musicOff || !a.sfxOff); }
function paintSoundIcon(){
  var b = S.soundBtn; if (!b) return;
  var on = soundOn();
  b.innerHTML = on ? '🔊' : '🔇';
  b.classList.toggle('cafe-muted', !on);
}
function showSoundSheet(){
  var s = sheet();
  s.appendChild(el('div','cafe-grip'));
  s.appendChild(el('h2', null, 'الصوت'));
  s.appendChild(el('p','cafe-note','الموسيقى والمؤثرات بيتحفظوا على الجهاز. أول لمسة في التطبيق بتشغّل الصوت.'));
  [['music','الموسيقى'],['sfx','المؤثرات']].forEach(function(pair){
    var row = el('div','gm-row');
    row.appendChild(el('span','gm-lbl', pair[1]));
    var a = CafeAudio.state();
    var on = pair[0] === 'music' ? !(a.muted || a.musicOff) : !(a.muted || a.sfxOff);
    var b = el('button','cafe-switch' + (on ? ' cafe-on' : ''));
    b.addEventListener('click', function(){
      var cur = CafeAudio.state();
      var now = pair[0] === 'music' ? !(cur.muted || cur.musicOff) : !(cur.muted || cur.sfxOff);
      if (pair[0] === 'music') CafeAudio.setMusicOff(now); else CafeAudio.setSfxOff(now);
      b.classList.toggle('cafe-on', !now);
      paintSoundIcon();
      if (pair[0] === 'sfx' && !now) CafeAudio.sfx('tap');
    });
    row.appendChild(b);
    s.appendChild(row);
  });
  var close = el('button','cafe-btn','تمام');
  close.addEventListener('click', closeOverlay);
  s.appendChild(close);
  openOverlay(s);
}

function showProfile(){
  var p = Profile.current(); if (!p) return;
  var s = sheet();
  var head = el('div','cv-row');
  head.appendChild(el('h2', null, t('profile.title')));
  head.appendChild(avatarBox(p.avatar));
  s.appendChild(head);

  var nameRow = el('div','pf-row');
  nameRow.appendChild(el('span', null, t('profile.name')));
  nameRow.appendChild(el('b', null, p.name));
  s.appendChild(nameRow);

  var idBox = el('div','pf-id');
  idBox.appendChild(el('span', null, t('profile.id')));
  idBox.appendChild(el('b', null, p.id));
  s.appendChild(idBox);
  var copy = el('button','cafe-btn cafe-ghost', t('profile.copyId'));
  copy.addEventListener('click', function(){
    try { navigator.clipboard.writeText(p.id); copy.textContent = t('profile.copied'); } catch(e){ copy.textContent = p.id; }
  });
  s.appendChild(copy);

  var coinsRow = el('div','pf-row');
  coinsRow.appendChild(el('span', null, t('profile.coins')));
  coinsRow.appendChild(el('b', null, fmtNum(Coins.balance())));
  s.appendChild(coinsRow);

  var invBox = el('div');
  s.appendChild(invBox);
  inventorySection(invBox);
  var tourBtn = el('button','cafe-btn cafe-ghost','البطولات');
  tourBtn.addEventListener('click', function(){ closeOverlay(); showTournaments(); });
  s.appendChild(tourBtn);
  var boardBtn = el('button','cafe-btn cafe-ghost','الترتيب');
  boardBtn.addEventListener('click', function(){ closeOverlay(); showLeaderboard('coins'); });
  s.appendChild(boardBtn);

  /* only inside the phone app: the web version updates itself on every open */
  if (window.AppUpdate){
    var updBtn = el('button','cafe-btn cafe-ghost','تحديث التطبيق');
    updBtn.addEventListener('click', function(){ checkAppUpdate(updBtn); });
    s.appendChild(updBtn);
  }
  var themeBtn = el('button','cafe-btn cafe-ghost','شكل التطبيق');
  themeBtn.addEventListener('click', function(){ closeOverlay(); showThemes(); });
  s.appendChild(themeBtn);

  var hideBtn = el('button','cafe-btn cafe-ghost','اخفاء كوينزي من الترتيب');
  hideBtn.addEventListener('click', function(){
    var be = window.CafeBackend;
    if (!be || !be.setHideCoins){ hideBtn.textContent = 'محتاج نت'; return; }
    hideBtn.disabled = true;
    be.playerCard(p.id).then(function(c){
      var next = !(c && c.hidden);
      return be.setHideCoins(next).then(function(r){
        hideBtn.disabled = false;
        if (r && r.ok) hideBtn.textContent = next ? 'كوينزي مخفية — دوس تظهرها' : 'اخفاء كوينزي من الترتيب';
        else hideBtn.textContent = 'ماحصلش، جرب تاني';
      });
    }).catch(function(){ hideBtn.disabled = false; hideBtn.textContent = 'ماحصلش، جرب تاني'; });
  });
  s.appendChild(hideBtn);

  var inviteBox = el('div');
  s.appendChild(inviteBox);
  if (window.CafeBackend && window.CafeBackend.inviteInfo){
    window.CafeBackend.inviteInfo().then(function(info){
      if (!info || !info.invite_code) return;
      inviteBox.innerHTML = '';
      var box = el('div','pf-invite');
      var left = el('div');
      left.appendChild(el('span','pf-row-label', t('profile.invite')));
      left.appendChild(el('b', null, String(info.invite_code)));
      box.appendChild(left);
      var cp = el('button','gm-resume', t('profile.copy'));
      cp.addEventListener('click', function(){
        try { navigator.clipboard.writeText(String(info.invite_code)); cp.textContent = t('profile.copied'); }
        catch(e){ cp.textContent = String(info.invite_code); }
      });
      box.appendChild(cp);
      inviteBox.appendChild(box);
      var refRow = el('div','pf-row');
      refRow.appendChild(el('span', null, t('profile.friends')));
      refRow.appendChild(el('b', null, String(info.referrals || 0)));
      inviteBox.appendChild(refRow);
      var nextRow = el('div','pf-row');
      nextRow.appendChild(el('span', null, t('profile.nextBonus')));
      nextRow.appendChild(el('b', null, fmtNum(info.next_bonus || 50) + ' ' + t('inbox.coins')));
      inviteBox.appendChild(nextRow);
      inviteBox.appendChild(el('p','cafe-note', t('profile.inviteNote')));
    }).catch(function(){});
  }

  if (COIN_STORE_ENABLED){
    var coinsRow = el('button','cafe-btn cafe-ghost', 'متجر الكوينز');
    coinsRow.addEventListener('click', function(){ closeOverlay(); showCoinStore(); });
    s.appendChild(coinsRow);
  }
  var inboxRow = el('button','cafe-btn cafe-ghost', t('profile.inbox'));
  inboxRow.addEventListener('click', function(){ closeOverlay(); showInbox(); });
  s.appendChild(inboxRow);

  var games = p.games || {};
  var keys = Object.keys(games).filter(function(k){ return (games[k] || {}).played > 0; });
  s.appendChild(el('h3','pf-h3','سجلّي'));
  if (!keys.length){
    s.appendChild(el('p','cafe-note','لسه مفيش ماتشات متسجلة. العب أول ماتش وهتلاقي سجلك هنا.'));
  } else {
    keys.forEach(function(k){
      var st = games[k] || {};
      var gname = (GAMES.filter(function(x){ return x.id === k; })[0] || {}).name || k;
      var played = st.played || 0, won = st.won || 0;
      var pct = played ? Math.round(won * 100 / played) : 0;
      var row = el('div','pf-stat');
      var top = el('div','pf-stat-top');
      top.appendChild(el('span','pf-stat-name', gname));
      top.appendChild(el('b','pf-stat-pct', pct + '%'));
      row.appendChild(top);
      var bar = el('div','pf-bar');
      var fill = el('div','pf-bar-fill'); fill.style.width = Math.max(2, Math.min(100, pct)) + '%';
      bar.appendChild(fill); row.appendChild(bar);
      row.appendChild(el('div','pf-stat-sub', won + ' فوز من ' + played + (st.best ? ' · أحسن سلسلة ' + st.best : '')));
      s.appendChild(row);
    });
  }

  var avaRow = el('button','cafe-btn cafe-ghost', t('profile.avatar'));
  avaRow.addEventListener('click', function(){ showAvatarPicker(); });
  s.appendChild(avaRow);
  var signOut = el('button','cafe-btn cafe-ghost', t('profile.signOut'));
  signOut.addEventListener('click', function(){
    Profile.signOut(); closeOverlay(); backHome();
  });
  s.appendChild(signOut);
  s.appendChild(el('p','cafe-note', t('profile.note')));
  openOverlay(s);
}

function artUrl(key){
  var a = global.CAFE_ART;
  return (a && key && a[key]) ? a[key] : null;
}

var VARIANT_KEY = 'cafe-variant';
function variantIsPlay(){
  try {
    var q = String(location.search || '');
    if (q.indexOf('variant=play') >= 0){ try { sessionStorage.setItem(VARIANT_KEY, 'play'); } catch(e){} return true; }
    if (sessionStorage.getItem(VARIANT_KEY) === 'play') return true;
  } catch(e){}
  return false;
}

var PRACTICE_KEY = 'cafe-practice-v1';
function practiceOn(){ try{ return localStorage.getItem(PRACTICE_KEY) === '1'; }catch(e){ return false; } }
function setPractice(v){ try{ localStorage.setItem(PRACTICE_KEY, v ? '1' : '0'); }catch(e){} refreshPracticeBadge(); }
function refreshPracticeBadge(){
  var b = document.getElementById('cafe-practice-badge');
  if (!b){
    b = el('div','cafe-practice-badge','تدريب · من غير كوينز');
    b.id = 'cafe-practice-badge';
    document.body.appendChild(b);
  }
  var onHome = !S.homeEl || S.homeEl.style.display !== 'none';
  b.style.display = (practiceOn() && onHome) ? 'block' : 'none';
}

var GAME_ACCENT = { domino:'#2FE39A', ludo:'#FF8A3D', xo:'#FFC93C', memory:'#F3C56A' };
/* Build chips (v###) are a test aid. Flip to false for the delivery build. */
var SHOW_BUILD_CHIP = /[?&]debug=1/.test(location.search);
(function(){ if (SHOW_BUILD_CHIP) return;
  try { document.documentElement.classList.add('cafe-nobuild'); } catch(e){}
})();
var HOME2_CSS = 'h2-title' ;
function ensureHome2Css(){
  if (document.getElementById('cg-home2-css')) return;
  var st = document.createElement('style');
  st.id = 'cg-home2-css';
  st.textContent = [
   '.h2-title{font-size:19px;font-weight:900;letter-spacing:.2px;margin:14px 2px 10px;color:#F6EFDF}',
   '.h2-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}',
   '.h2card{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:1/1.02;border-radius:20px;padding:0;border:1px solid rgba(255,240,200,.20);background:#121A16;box-shadow:0 14px 26px -8px rgba(0,0,0,.85),0 3px 0 rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.18);text-align:right;font-family:inherit;cursor:pointer}',
   '.h2card:active{transform:translateY(1px)}',
   '.h2card::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,rgba(255,255,255,0) 38%,rgba(255,246,214,.22) 50%,rgba(255,255,255,0) 62%);transform:translateX(-120%);animation:h2sweep 6s ease-in-out infinite}',
   '@keyframes h2sweep{0%,74%{transform:translateX(-120%)}90%,100%{transform:translateX(120%)}}',
   '.h2card{animation:h2breath 7s ease-in-out infinite}',
   '@keyframes h2breath{0%,100%{transform:scale(1)}50%{transform:scale(1.01)}}',
   '.h2off{filter:saturate(.65) brightness(.85)}',
   '.h2art{position:absolute;inset:0;background-size:cover;background-position:center}',
   '.h2tiles{position:absolute;inset:15% 4% 36% 4%;width:92%;height:49%;object-fit:contain;filter:drop-shadow(0 8px 10px rgba(0,0,0,.55));z-index:1}',
   '.h2scrim{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 34%,rgba(4,8,6,.55) 62%,rgba(4,8,6,.92) 100%)}',
   '.h2pill{position:absolute;top:9px;inset-inline-start:9px;font-size:10px;font-weight:900;padding:3px 8px;border-radius:999px;background:rgba(6,12,9,.72);border:1px solid rgba(243,197,106,.45);color:#FFE2A0}',
   '.h2body{position:relative;z-index:2;margin:0 10px 10px;display:flex;flex-direction:column;gap:3px;min-width:0}',
   '.h2name{font-size:16px;font-weight:900;color:#FFF6E4;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 8px rgba(0,0,0,.9)}',
   '.h2sub{font-size:10.5px;color:#CBD9D2;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
   '.h2go{margin-top:3px;height:26px;flex:0 0 auto;border-radius:9px;display:grid;place-items:center;font-size:12px;font-weight:900;color:#2A1B04;background:linear-gradient(180deg,#FFD982,#E0A93E);box-shadow:0 3px 0 #7A5312,0 6px 12px rgba(0,0,0,.45)}',
   '.h2hall{position:relative;overflow:hidden;margin-top:11px;width:100%;height:112px;border-radius:20px;padding:0;border:1px solid rgba(255,240,200,.18);box-shadow:0 14px 26px -8px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.12);text-align:right;font-family:inherit;cursor:pointer}',
   '.h2hallart{position:absolute;inset:0;background:url("assets/hall.webp") center/cover no-repeat}',
   '.h2hallneon{position:absolute;top:11px;left:14px;right:auto;font-size:11px;font-weight:900;color:#FF9BD2;text-shadow:0 0 10px rgba(255,60,160,.85),0 0 22px rgba(255,60,160,.45)}',
   '.h2hallname{position:absolute;inset:auto auto 44px 14px;font-size:18px;font-weight:900;color:#FFF3DC;text-shadow:0 2px 10px rgba(0,0,0,.9)}',
   '.h2hallsub{position:absolute;inset:auto auto 26px 14px;font-size:11px;font-weight:700;color:#E4D6C4;text-shadow:0 1px 6px rgba(0,0,0,.9)}',
   '.h2hallgo{position:absolute;inset:auto 14px 14px auto;width:104px;height:30px;border-radius:9px;display:grid;place-items:center;font-size:12.5px;font-weight:900;color:#2A1B04;background:linear-gradient(180deg,#FFD982,#E0A93E);box-shadow:0 3px 0 #7A5312,0 6px 12px rgba(0,0,0,.45)}',
   '.h2wide{position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;margin-top:11px;width:100%;height:84px;border-radius:16px;padding:0;border:1px solid rgba(255,240,200,.16);text-align:right;font-family:inherit;cursor:pointer;background:#121A16}',
   '.h2wide .h2art{background-size:cover;background-position:center 45%}',
         '.h2row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-top:11px}',
   '.h2tile{border:1px solid rgba(255,240,200,.14);background:linear-gradient(180deg,rgba(24,34,28,.92),rgba(14,20,17,.92));border-radius:15px;padding:11px 6px 9px;display:flex;flex-direction:column;align-items:center;gap:5px;font-family:inherit;cursor:pointer}',
   '.h2tile b{font-size:12.5px;color:#F6EFDF;font-weight:900}',
   '.h2tile span{font-size:9.5px;color:#8FA69C;font-weight:700}',
   '.h2cab{background:linear-gradient(180deg,#143223,#0A1710)}',
   '.cafe-ava{position:relative;overflow:hidden}',
   '.cafe-ava .ava-glyph{display:flex}',
   '.cafe-ava .ava-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%;opacity:0;transition:opacity .15s}',
   '.cafe-ava.has-img .ava-img{opacity:1}',
   '.cafe-ava.has-img .ava-glyph{display:none}',
   '.av-photo-row{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}',
   /* five across, four down, and the page scrolls: the cards stay big and the edges
      stay visible instead of shrinking to fit */
   '@media (orientation:landscape) and (min-width:700px){ .h2-grid{grid-template-columns:repeat(5,minmax(0,1fr)) !important;gap:14px} .h2card{height:200px !important;aspect-ratio:auto !important} .h2card .h2cabbox{height:104px !important;flex-basis:104px !important} .cafe-head{padding-bottom:4px} .cafe-wallet{padding:8px 12px} .cafe-practice{padding:8px 12px} }',
   '@media (orientation:landscape) and (min-width:700px){ .cafe-home{overflow-y:auto !important;-webkit-overflow-scrolling:touch} }',
   '.cafe-lobby{padding:6px 6px 8px;gap:8px;display:flex;flex-direction:column;height:100%;overflow:hidden;'
     + 'background:linear-gradient(180deg,rgba(28,10,38,.62) 0%,rgba(12,5,20,.86) 100%),url("assets/hall.webp") center/cover no-repeat}',
   '.lb-top{display:flex;align-items:center;gap:10px;flex:0 0 auto}',
   '.lb-id{display:flex;align-items:center;gap:8px;background:rgba(30,20,10,.72);border:1px solid rgba(246,231,200,.22);border-radius:14px;padding:4px 12px 4px 4px;color:#fff}',
   '.lb-ava{width:42px;height:42px;border-radius:12px;overflow:hidden;background:#20160a;display:grid;place-items:center;flex:0 0 auto}',
   '.lb-ava img{width:100%;height:100%;object-fit:cover}',
   '.lb-ava .au-ava{width:34px;height:34px}',
   '.lb-who{display:flex;flex-direction:column;line-height:1.15;text-align:start}',
   '.lb-who b{font-size:14px;color:#fff;font-weight:900}',
   '.lb-nameline{display:flex;align-items:center;gap:6px}',
   '@keyframes cgSplashIn{from{opacity:0;transform:perspective(400px) rotateX(10deg) scale(.86)}to{opacity:1;transform:perspective(400px) rotateX(10deg) scale(1)}}',
   '@keyframes cgSplashOut{to{opacity:0;visibility:hidden}}',
   '.lb-vip{font-size:9.5px;font-weight:900;color:#2a1b04;background:linear-gradient(180deg,#FFE08A,#D9A23C);border-radius:6px;padding:1px 5px}',
   '.lb-ava-ring{position:absolute;inset:-4px;border-radius:50%;pointer-events:none;border:3px solid var(--vf,#FFD98A);box-shadow:0 0 12px var(--vg,rgba(255,200,90,.85)),inset 0 0 10px rgba(0,0,0,.35)}',
   '.vf-1,.vf-2{--vf:#C8A15A;--vg:rgba(200,161,90,.7)}',
   '.vf-3,.vf-4{--vf:#D8DEE8;--vg:rgba(216,222,232,.75)}',
   '.vf-5,.vf-6{--vf:#FFD98A;--vg:rgba(255,200,90,.9)}',
   '.vf-7,.vf-8{--vf:#FFB84D;--vg:rgba(255,150,40,.9)}',
   '.vf-9,.vf-10{--vf:#FF8A5C;--vg:rgba(255,90,50,.9)}',
   '.vf-11,.vf-12{--vf:#FF6FB5;--vg:rgba(255,60,160,.9)}',
   '.lb-who span{font-size:10px;color:rgba(255,255,255,.55);font-weight:700}',
   '.lb-coins{display:flex;align-items:center;gap:7px;background:linear-gradient(180deg,#f6d68a,#e2b459);color:#2a1b04;border:0;border-radius:12px;padding:8px 14px;font-weight:900;flex:0 0 auto}',
   '.lb-coins b{font-size:15px}',
   '.lb-coins span{font-size:11px;font-weight:800;opacity:.75}',
   '.lb-nav{display:flex;gap:8px;margin-inline-start:auto;overflow-x:auto}',
   '.lb-tab{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:#f6e7c8;border-radius:12px;padding:9px 18px;font-weight:800;font-size:13px;white-space:nowrap}',
   '.lb-tab.on{background:linear-gradient(180deg,#f6d68a,#e2b459);color:#2a1b04;border-color:transparent}',
   '.lb-row{flex:1 1 auto;display:flex;gap:10px;min-height:0}',
   '.lb-card{position:relative;flex:1 1 0;border:0;border-radius:16px;background-color:#0c1710;background-size:cover;background-position:center;overflow:hidden;padding:0;box-shadow:0 12px 26px rgba(0,0,0,.5)}',
   '.lb-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.55) 72%,rgba(0,0,0,.88) 100%)}',
   '.lb-name{position:absolute;bottom:14px;left:12px;right:74px;font-weight:900;font-size:clamp(13px,1.75vw,19px);line-height:1.2;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 6px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.9);z-index:2}',
   '.lb-play{position:absolute;bottom:12px;right:10px;left:auto;background:linear-gradient(180deg,#f6d68a,#e2b459);color:#2a1b04;border-radius:10px;padding:6px 16px;font-weight:900;font-size:12.5px;z-index:3}',
   '.lb-more{flex:0 0 16%;border:1.5px dashed rgba(246,231,200,.35);border-radius:16px;background:rgba(30,20,10,.4);color:#f6e7c8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-weight:800;font-size:12px;padding:8px}',
   '.lb-plus{width:40px;height:40px;border-radius:12px;background:rgba(246,214,138,.18);display:grid;place-items:center;font-size:22px;color:#f6d68a}',
   '.lb-foot{display:flex;gap:8px;flex:0 0 auto}',
   '.lb-fbtn{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:#f6e7c8;border-radius:12px;padding:10px 8px;font-weight:800;font-size:12px}',
   '@media (orientation:portrait){ .lb-row{flex-direction:column} .lb-more{flex:0 0 auto;min-height:58px;flex-direction:row} .lb-card{min-height:17vh} .lb-nav{flex:1 1 auto;margin-inline-start:8px} .lb-tab{padding:8px 12px;font-size:12px} .lb-coins b{font-size:14px} }',
   '.cafe-ver{font-size:10px;font-weight:800;letter-spacing:.03em;color:rgba(246,231,200,.62);padding:3px 7px;border-radius:9px;border:1px solid rgba(246,231,200,.18);background:rgba(10,16,20,.45);align-self:center}',
   '.cafe-build{text-align:center;font-size:11px;color:rgba(246,231,200,.45);margin:10px 0 18px;letter-spacing:.04em}',
   '.cafe-build-row{font-size:12px;color:rgba(246,231,200,.6);text-align:center;margin:0 0 10px}',
   '.cs-packs{display:flex;flex-direction:column;gap:8px;margin:8px 0 12px}',
   '.cs-pack{display:flex;flex-direction:column;gap:4px;align-items:stretch;text-align:right;padding:12px 14px;border-radius:14px;border:1px solid rgba(255,214,120,.35);background:rgba(20,52,38,.85)}',
   '.cs-pack-top{display:flex;justify-content:space-between;align-items:center;gap:10px}',
   '.cs-pack-top b{font-size:16px;color:#ffe6a8}',
   '.cs-price{font-weight:800;color:#ffd36a}',
   '.cs-per{font-size:12px;color:#b9c9bd}',
   '.h2cabbox{position:relative;width:100%;flex:0 0 58%;overflow:hidden;display:grid;place-items:center;padding:10px 10px 2px}',
   '.h2cabimg{width:100%;height:100%;object-fit:contain;object-position:center bottom}',
   '.h2cablast{grid-column:1 / -1;height:126px;flex-direction:row;align-items:stretch}',
   '.h2cablast .h2cabbox{width:42%;flex:0 0 42%;height:100%;padding:8px 6px 8px 10px}',
   '.h2cablast .h2body{flex:1 1 auto;justify-content:center;margin:10px 4px 10px 12px}',
   '.h2tic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(243,197,106,.12);border:1px solid rgba(243,197,106,.3);color:#F3C56A}'
  ].join('\n').replace(/(^|\n)\.h2/g, '$1#cafe .h2');
  document.head.appendChild(st);
}
/* the machines stay in the build: one switch decides what the player sees, so putting
   any of them back is a one-line change and nothing is deleted */
var BILLIARDS_3D = true;
/* the 3D table hands back to the 2D screen if the device cannot start WebGL */
if (typeof window !== 'undefined'){ window.addEventListener('cafe-billiards-2d', function(){ try { launch('billiards'); } catch(e){} }); }   /* the 3D table; the 2D screen stays in the build behind this flag */
/* the slot machines are switched off in the interface at the owner's request (26 dec).
   the files, the games and the code all stay: one flag brings them back. */
var SLOTS_ENABLED = false;
var SLOTS_HIDDEN = { bass:1, olympus:1, five:1, vip:1, pharaoh:1, mythic:1, wild:1, sport:1, fruit:1, modern:1 };
var SLOTS_TAB_HIDDEN = { dragon:1, apples:1, kora:1, warrior:1, sweets:1 };
function slotsOn(k){ return SLOTS_ENABLED && !SLOTS_HIDDEN[k]; }
function slotsTabOn(k){ return slotsOn(k) && !SLOTS_TAB_HIDDEN[k]; }
function renderHomeGrid(h){
  ensureHome2Css();
  var byId = {}; GAMES.forEach(function(g){ byId[g.id] = g; });
  h.appendChild(el('div','h2-title','ألعاب الطاولة'));
  var grid = el('div','h2-grid');
  var cards = [
    /* the machines sit in the same lobby as the table games: a game nobody can see
       from the home screen does not exist for the player */
    {id:'ludo',   art:'assets/ludo-board.webp',     name:'لودو',    sub:'ارمي الزهر ووصّل حجارك', pill:'4 لاعبين', bright:true},
    {id:'domino', art:'assets/domino-surface.webp', name:'دومينو',  sub:'5-5 و6-6',              pill:'2/4 لاعبين', tiles:true},
    {id:'xo',     art:'assets/xo-board.webp',       name:'إكس أو',  sub:'ثلاثة على التوالي',      pill:'3×3'},
    {id:null,     art:'assets/koutshina.webp',      name:'كوتشينة', sub:'طرنيب · بليوت · رامي',   pill:''}
  ];
  cards.filter(function(c){ return !c.machine || slotsOn(c.machine); }).forEach(function(c){
    var b = el('button','h2card');
    b.style.cssText = 'aspect-ratio:1/1.02;width:100%;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;padding:0;flex:0 0 auto';
    var art = el('div','h2art'); art.style.backgroundImage = 'url("' + c.art + '")';
    if (c.bright) art.style.filter = 'saturate(1.25) brightness(1.14) contrast(1.05)';
    b.appendChild(art);
    if (c.tiles){ var tl = el('img','h2tiles'); tl.src = 'assets/domino-tiles.svg'; tl.alt = ''; b.appendChild(tl); }
    var sc = el('div','h2scrim');
    if (c.bright) sc.style.background = 'linear-gradient(180deg,rgba(0,0,0,0) 42%,rgba(4,8,6,.30) 66%,rgba(4,8,6,.86) 100%)';
    b.appendChild(sc);
    if (c.pill) b.appendChild(el('div','h2pill', c.pill));
    var body = el('div','h2body');
    body.appendChild(el('div','h2name', c.name));
    body.appendChild(el('div','h2sub', c.sub));
    body.appendChild(el('div','h2go', c.id ? 'العب' : 'قريب'));
    b.appendChild(body);
    var def = c.id ? byId[c.id] : null;
    if (def){
      b.addEventListener('click', function(){
        CafeAudio.sfx('tap'); openGame(def);
        if (c.machine) setTimeout(function(){
          try { if (window.SlotsGame && SlotsGame.showMachine) SlotsGame.showMachine(c.machine); } catch(e){}
        }, 400);
      });
    } else {
      b.disabled = true; b.classList.add('h2off');
    }
    grid.appendChild(b);
  });
  h.appendChild(grid);

  var hall = el('div','h2hall');
  hall.style.cssText = 'width:100%;position:relative;overflow:hidden;display:block;margin-top:11px;flex:0 0 auto';
  hall.style.setProperty('height','112px','important');
  hall.appendChild(el('div','h2hallart'));
  hall.appendChild(el('div','h2hallneon','ماكينة واحدة'));
  hall.appendChild(el('div','h2hallname','قاعة الألعاب'));
  hall.appendChild(el('div','h2hallsub','عجلة الحظ'));
  hall.appendChild(el('div','h2hallgo','ادخل القاعة'));
  hall.addEventListener('click', function(){ CafeAudio.sfx('tap'); notice('قاعة الألعاب بتفتح قريب'); });
  h.appendChild(hall);

  var mem = byId.memory;
  if (mem){
    var w = el('div','h2wide');
    w.style.cssText = 'width:100%;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;margin-top:11px;flex:0 0 auto';
    w.style.setProperty('height','74px','important');
    var wart = el('div','h2art'); wart.style.backgroundImage = 'url("assets/bg-b.jpg")'; w.appendChild(wart);
    w.appendChild(el('div','h2scrim'));
    var wb = el('div','h2body');
    wb.appendChild(el('div','h2name','لعبة الذاكرة'));
    wb.appendChild(el('div','h2sub','اقلَب الكروت ووصّل الأزواج'));
    w.appendChild(wb);
    w.addEventListener('click', function(){ CafeAudio.sfx('tap'); openGame(mem); });
    h.appendChild(w);
  }

  var row = el('div','h2row');
  function tile(label, sub, svg, fn){
    var t = el('button','h2tile');
    var ic = el('div','h2tic'); ic.innerHTML = svg; t.appendChild(ic);
    t.appendChild(el('b', null, label));
    t.appendChild(el('span', null, sub));
    t.addEventListener('click', function(){ CafeAudio.sfx('tap'); fn(); });
    row.appendChild(t);
  }
  tile('المتجر','كوينز وأفاتار','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 5h2l2.2 9.5h9.6L19 8H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/></svg>', showStore);
  tile('الشكاوي','كلّمنا','<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M4 7l8 6 8-6"/></svg>', showComplaints);
  h.appendChild(row);

}

var LOBBY_CSS = `
.cafe-lobby{padding:10px 12px 12px;gap:10px;display:flex;flex-direction:column;height:100%;overflow:hidden;
  background:radial-gradient(120% 90% at 70% 0%,rgba(255,196,110,.12),rgba(0,0,0,0) 60%),linear-gradient(180deg,#1b1207 0%,#0d0a06 100%);}
.cafe-lobby .lb-top{display:flex;align-items:center;gap:10px;flex:0 0 auto;min-height:0}
.cafe-lobby .lb-bell{position:relative;flex:0 0 auto;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;
  background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.02));border:1px solid rgba(243,197,106,.3);
  color:#F3D79A;padding:0;cursor:pointer;}
.cafe-lobby .lb-bell svg{width:18px;height:18px}
.cafe-lobby .lb-bell.unread{border-color:rgba(243,197,106,.7);box-shadow:0 0 14px rgba(243,197,106,.32)}
.cafe-lobby .lb-bell-badge{position:absolute;top:-4px;left:-4px;min-width:16px;height:16px;padding:0 4px;border-radius:9px;
  background:linear-gradient(180deg,#FF8A78,#D8412F);color:#fff;font-size:10px;font-weight:800;display:grid;place-items:center;
  box-shadow:0 3px 8px rgba(0,0,0,.45);}
.cafe-lobby .lb-bell-badge.pop{animation:cafeBadgePop .46s cubic-bezier(.2,1.5,.4,1);}
/* five doors: four sections and everything in one place */
.lb-secs{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:100%;align-content:start;}
/* the home screen: a wide banner, the family chips, then an even grid of games */
.cafe-3d-ico{width:27px;height:27px;object-fit:contain;display:block;
  filter:drop-shadow(0 3px 4px rgba(0,0,0,.6)) saturate(1.1) brightness(1.06);transition:transform .16s}
.lb-fbtn.on .cafe-3d-ico,.g-fbtn.on .cafe-3d-ico{transform:scale(1.14);filter:drop-shadow(0 0 8px rgba(255,210,110,.85)) saturate(1.2) brightness(1.14)}
.lb-fbtn:active .cafe-3d-ico{transform:scale(.94)}
@media (max-height:430px){ .cafe-3d-ico{width:23px;height:23px} }
.lb-secs.lb-grid{display:flex;flex-direction:column;gap:8px;height:100%;min-height:0;overflow:hidden}
.lb-hero{position:relative;flex:0 0 76px;min-height:0;border:0;padding:0;border-radius:20px;overflow:hidden;
  background:#0b1119 center/contain no-repeat;box-shadow:0 16px 34px rgba(0,0,0,.6),inset 0 0 0 2px rgba(243,197,106,.72);}
.lb-hero::after{content:'';position:absolute;inset:0;background:linear-gradient(270deg,rgba(6,10,8,.93) 0%,rgba(6,10,8,.72) 38%,rgba(6,10,8,.18) 72%,rgba(6,10,8,0) 100%);}
.lb-hero:active{transform:scale(.994)}
.lb-hero-in{position:absolute;inset:0;z-index:2;display:flex;flex-direction:row;justify-content:space-between;align-items:center;
  gap:10px;padding:0 16px;text-align:right;overflow:hidden}
.lb-hero-txt{display:flex;flex-direction:column;gap:2px;min-width:0}
.lb-hero-kicker{font:800 11px 'Tajawal','Cairo',system-ui,sans-serif;letter-spacing:1px;color:#FFD37A;opacity:.9}
.lb-hero-logo{height:20px;width:auto;object-fit:contain;display:block;filter:drop-shadow(0 2px 4px rgba(0,0,0,.6))}
.lb-hero-name{font:900 20px 'Tajawal','Cairo',system-ui,sans-serif;line-height:1.05;
  background:linear-gradient(180deg,#FFF3C4,#F3C56A 55%,#B8822B);-webkit-background-clip:text;background-clip:text;color:transparent;
  filter:drop-shadow(0 2px 0 rgba(0,0,0,.55))}
.lb-hero-sub{font:700 10px 'Tajawal','Cairo',system-ui,sans-serif;color:#EDE3CF;opacity:.92}
.lb-hero-go{flex:0 0 auto;padding:6px 14px;border-radius:999px;font:900 12.5px 'Tajawal','Cairo',system-ui,sans-serif;color:#231703;
  background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);box-shadow:0 6px 14px rgba(0,0,0,.45),inset 0 1px 0 #FFF6D8}
.lb-chips{display:flex;flex-wrap:wrap;gap:9px;flex:0 0 auto;overflow:visible;padding:2px 0 4px}
.lb-chip{flex:1 1 calc(50% - 5px);min-width:0;display:inline-flex;align-items:center;justify-content:center;min-height:48px;
  padding:10px 12px;border-radius:14px;border:1.5px solid rgba(243,197,106,.6);
  background:rgba(12,20,16,.82);color:#F4E7CB;font:900 16px 'Tajawal','Cairo',system-ui,sans-serif;
  box-shadow:0 6px 14px rgba(0,0,0,.45)}
.lb-chip.on{background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);color:#231703;border-color:#FFE9A8}
/* the game's own page: three rows, nothing shared with the lobby or the sections */
.ge-root{position:fixed;inset:0;z-index:9650;display:flex;flex-direction:column;
  gap:10px;background:radial-gradient(120% 100% at 50% 0%,#1B6A4A,#14533A 58%,#103F2C 100%);direction:rtl;color:#F6E7C8;
  font-family:'Tajawal','Cairo',system-ui,sans-serif;
  padding:calc(10px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom));
  opacity:0;transform:translateY(8px);transition:opacity .2s ease,transform .2s ease;pointer-events:none}
.ge-root.ge-in{opacity:1;transform:none;pointer-events:auto}
.ge-root.ge-out{opacity:0;transform:translateY(6px)}
.ge-top{display:flex;align-items:center;gap:8px}
.ge-back{width:40px;height:40px;flex:0 0 40px;border-radius:50%;border:1.5px solid rgba(243,197,106,.5);
  background:rgba(10,16,20,.75);color:#F3C56A;font:900 20px/1 'Tajawal',system-ui,sans-serif}
.ge-coins{min-height:38px;display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;
  border:1.5px solid rgba(243,197,106,.55);background:rgba(10,16,20,.75);
  font:900 14px 'Tajawal',system-ui,sans-serif;color:#FFF3D2}
.ge-buy{min-height:38px;padding:0 14px;border-radius:999px;border:0;color:#231703;
  background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);font:900 13px 'Tajawal',system-ui,sans-serif}
.ge-ver{margin-inline-start:auto;font:800 10px 'Tajawal',system-ui,sans-serif;color:rgba(246,231,200,.45)}
.ge-mid{position:relative;flex:0 0 auto;height:118px;max-height:34vh;min-height:0;border-radius:20px;overflow:hidden;background-color:#0E3B2A;background-image:radial-gradient(120% 120% at 50% 0%,#1B6A4A,#0B2E20 70%);background-size:cover;background-position:center;background-repeat:no-repeat;
  box-shadow:0 14px 34px rgba(0,0,0,.55),inset 0 0 0 1.5px rgba(243,197,106,.5)}
.ge-mid:after{content:'';position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,rgba(0,0,0,0) 42%,rgba(4,6,10,.92) 100%)}
.ge-fill{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:6px;padding:2px 2px 4px}
.ge-h{display:flex;align-items:center;justify-content:center;text-align:center;gap:8px;font:900 13px 'Tajawal','Cairo',system-ui,sans-serif;color:#F3C56A;margin:4px 0 0}
.ge-h:after{content:'';flex:1 1 auto;height:1px;background:linear-gradient(90deg,rgba(243,197,106,.45),rgba(243,197,106,0))}
.ge-setrow{display:flex;flex-direction:column;gap:4px}
.ge-setl{font:800 11px 'Tajawal',system-ui,sans-serif;color:rgba(243,197,106,.9)}
.ge-mgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ge-mcard{display:flex;flex-direction:column;gap:2px;padding:9px 6px;border-radius:13px;text-align:center;align-items:center;justify-content:center;min-height:42px;
  border:1.5px solid rgba(243,197,106,.35);background:linear-gradient(180deg,rgba(24,34,28,.95),rgba(10,16,13,.95));color:#F4E7CB}
.ge-mcard b{font:900 14px 'Tajawal','Cairo',system-ui,sans-serif}
.ge-mcard span{font:700 11.5px 'Tajawal',system-ui,sans-serif;color:rgba(246,231,200,.68);line-height:1.45}
.ge-mcard.on{border-color:#FFE9A8;background:linear-gradient(180deg,rgba(255,233,168,.24),rgba(243,197,106,.08));
  box-shadow:0 0 0 1px rgba(255,233,168,.25)}
.ge-two{display:flex;gap:12px;flex:1 1 auto;min-height:0;align-items:stretch}
.ge-two>.ge-fill{flex:1 1 42%}
.ge-two>.ge-shopwrap{flex:1 1 58%}
.ge-two.ge-two-solo>.ge-shopwrap{flex:1 1 100%}
@media (orientation:portrait){.ge-two{flex-direction:column}.ge-two>.ge-fill,.ge-two>.ge-shopwrap{flex:0 0 auto}
  /* بند ٢١: الكروت كانت بتتوسّط في مساحة ٥٠٠px فيطلع فراغ ~١٨٠px فوقها. بتلزق تحت البانل. */
  .ge-two>.ge-shopwrap{justify-content:flex-start;padding-top:2px}}
.ge-shopwrap{flex:0 0 auto;display:flex;flex-direction:column;gap:3px;min-height:0;overflow:hidden;justify-content:center}
.ge-shops{display:flex;gap:9px;overflow-x:auto;overflow-y:hidden;padding-bottom:4px;flex:0 0 auto;align-items:stretch}
.ge-shops.ge-fit{justify-content:center}.ge-shops.ge-fit .ge-scard{flex:0 0 auto;width:296px;max-width:296px}
.ge-scard .sh-thumb.th-emerald{background:radial-gradient(120% 100% at 50% 0%,#1B7A56,#0B3A2A 70%);box-shadow:inset 0 0 0 2px rgba(243,197,106,.55)}
.ge-scard .sh-thumb.th-night{background:radial-gradient(120% 100% at 50% 0%,#4A3A24,#120D07 72%);box-shadow:inset 0 0 0 2px rgba(243,197,106,.55)}
.ge-scard .sh-thumb.th-cards{background:repeating-linear-gradient(45deg,#12324F 0 8px,#0C2338 8px 16px);box-shadow:inset 0 0 0 2px rgba(243,197,106,.55)}
.ge-scard{flex:0 0 42%;min-width:118px;display:flex;flex-direction:column;gap:6px;padding:8px;border-radius:14px;
  border:1.5px solid rgba(243,197,106,.32);background:linear-gradient(180deg,rgba(20,28,24,.95),rgba(9,14,12,.95))}
.ge-scard .sh-thumb{position:relative;flex:0 0 auto;height:96px;min-height:0;border-radius:10px;overflow:hidden;background:rgba(0,0,0,.35)}
.ge-scard .sh-thumb img,.ge-scard .sh-thumb .sh-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.ge-scard .sh-thumb.sh-art{background:radial-gradient(120% 100% at 50% 0%,#1B6A4A,#0A2418 75%)}
.ge-sname{font:800 11.5px 'Tajawal',system-ui,sans-serif;color:#F4E7CB;text-align:center;line-height:1.25;min-height:16px}
.ge-sbuy{min-height:32px;border-radius:10px;border:0;color:#231703;
  background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);font:900 11.5px 'Tajawal',system-ui,sans-serif}
.ge-sbuy.arm{background:linear-gradient(180deg,#FFC9C0,#E86B52);color:#2a0b04}
.ge-sbuy.own{background:rgba(255,255,255,.12);color:#CFE8D6;border:1px solid rgba(243,197,106,.35)}
.ge-shopnote{font:800 12px 'Tajawal',system-ui,sans-serif;color:rgba(246,231,200,.62);margin:2px 0;text-align:center}
.ge-hero-wrap{display:flex;flex-direction:column;gap:8px;flex:0 0 auto;min-height:0}
.ge-title{position:static;padding:0 4px;text-align:center}
.ge-name{margin:0;font:900 24px 'Tajawal','Cairo',system-ui,sans-serif;color:#FFF3D2;text-shadow:0 2px 12px #000}
.ge-tag{margin:3px 0 0;font:700 12px 'Tajawal','Cairo',system-ui,sans-serif;color:rgba(255,243,210,.92);
  line-height:1.55;text-shadow:0 2px 8px #000}
.ge-bot{display:flex;flex-direction:column;gap:9px;margin-top:auto;flex:0 0 auto}
.ge-modes{display:flex;flex-wrap:wrap;gap:8px}
.ge-mode{flex:1 1 calc(50% - 4px);min-height:42px;border-radius:13px;border:1.5px solid rgba(243,197,106,.55);
  background:rgba(12,20,16,.85);color:#F4E7CB;font:900 13.5px 'Tajawal',system-ui,sans-serif}
.ge-mode.on{background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);color:#231703;border-color:#FFE9A8}
.ge-lbl{font:800 12px 'Tajawal',system-ui,sans-serif;color:rgba(243,197,106,.9)}
.ge-tables{display:flex;flex-direction:column;align-items:center;gap:7px;padding:4px 2px}
.ge-sw{display:flex;gap:8px;margin-inline-start:0}
.ge-tab{width:36px;height:36px;border-radius:12px;border:2px solid rgba(255,255,255,.18);box-shadow:inset 0 0 0 1px rgba(0,0,0,.35)}
.ge-tab.on{border-color:#FFE9A8;box-shadow:0 0 0 2px rgba(255,233,168,.35),inset 0 0 0 1px rgba(0,0,0,.35)}
.ge-tab-green{background:linear-gradient(180deg,#127a3c,#0b4a25)}
.ge-tab-blue{background:linear-gradient(180deg,#E3B65C,#8A5F1C)}
.ge-tab-red{background:linear-gradient(180deg,#8f2230,#4f121b)}
.ge-tab-night{background:linear-gradient(180deg,#F7F1DF,#C9BC9A)}
.ge-stake{display:flex;align-items:center;gap:10px;padding:7px 12px;border-radius:13px;
  border:1.5px solid rgba(243,197,106,.45);background:rgba(10,16,20,.85)}
.ge-stake-l{font:800 12.5px 'Tajawal',system-ui,sans-serif;color:rgba(243,197,106,.9)}
.ge-stake-v{font:900 15px 'Tajawal',system-ui,sans-serif;color:#FFF3D2;margin-inline-start:auto}
.ge-stake-b{min-height:32px;padding:0 14px;border-radius:10px;border:1.5px solid rgba(243,197,106,.6);
  background:rgba(243,197,106,.14);color:#FFE9A8;font:800 12.5px 'Tajawal',system-ui,sans-serif}
.ge-acts{display:flex;gap:10px}
.ge-play{flex:1 1 auto;height:52px;border:0;border-radius:16px;color:#231703;
  background:linear-gradient(180deg,#FFE9A8,#F3C56A 60%,#C89A3E);
  font:900 20px 'Tajawal','Cairo',system-ui,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.5),inset 0 1px 0 #FFF6D8}
.ge-shop{flex:0 0 38%;height:52px;border-radius:16px;border:1.5px solid rgba(243,197,106,.6);
  background:rgba(12,20,16,.9);color:#F4E7CB;font:900 15px 'Tajawal','Cairo',system-ui,sans-serif}
.lb-groups{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:flex;flex-direction:column;gap:4px;padding-bottom:10px}
.lb-group-h{display:flex;align-items:center;gap:8px;padding:9px 4px 3px}
.lb-group-t{font:900 14px 'Tajawal','Cairo',system-ui,sans-serif;color:#F3C56A;letter-spacing:.01em;white-space:nowrap}
.lb-group-c{font:800 11px 'Tajawal','Cairo',system-ui,sans-serif;color:#F3C56A;background:rgba(243,197,106,.14);
  border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:1px 7px;min-width:22px;text-align:center}
.lb-group-h:after{content:'';flex:1 1 auto;height:1px;background:linear-gradient(90deg,rgba(243,197,106,.38),rgba(243,197,106,0))}
.lb-gamegrid{flex:1 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;display:grid;
  grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:96px;gap:10px;align-content:start;padding-bottom:18px}
.lb-gcard{position:relative;height:100%;border:0;padding:0;border-radius:14px;overflow:hidden;cursor:pointer;
  background:#0b1119 center/contain no-repeat;
  box-shadow:0 8px 18px rgba(0,0,0,.5),inset 0 0 0 1.5px rgba(243,197,106,.6);
  filter:saturate(1.04) brightness(1.02) contrast(1.02);}
.lb-gcard:active{transform:scale(.97);filter:saturate(1.1) brightness(1.12) contrast(1.03)}
.lb-gcard-plate{position:absolute;left:0;right:0;bottom:0;height:26%;min-height:26px;
  display:flex;align-items:center;justify-content:center;
  background:linear-gradient(180deg,rgba(0,0,0,.80),#000);border-top:1.5px solid rgba(243,197,106,.85);
  font:900 14px/1.12 'Tajawal','Cairo',system-ui,sans-serif;color:#FFF6E2 !important;text-align:center;
  text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.9);white-space:normal;overflow:hidden;padding:3px 4px;box-sizing:border-box;
  min-height:32px}
.cafe-lobby .lb-gcard-plate,.cafe-lobby .lb-gcard-name{color:#FFFFFF !important}
@media (max-width:560px){ .lb-gamegrid{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:110px} .lb-chip{font-size:15px;padding:9px 16px} }
@media (max-height:420px){ .lb-hero{flex-basis:62px} .lb-hero-name{font-size:17px} .lb-gamegrid{grid-auto-rows:96px;grid-template-columns:repeat(4,minmax(0,1fr))} .lb-hero-sub{display:none} .lb-chip{min-height:36px;padding:7px 14px;font-size:13px} }

/* the stack: half panels on top, full panels under them, all sharing the height */
.lb-secs.lb-stack{display:flex;flex-direction:column;gap:9px;height:100%;min-height:0}
.lb-halfrow{display:flex;gap:9px;flex:1 1 0;min-height:0}
.lb-stack .lb-sec,.lb-halfrow .lb-sec{flex:1 1 0;min-height:0;aspect-ratio:auto;width:auto}
/* held sideways there is not enough height for a stack of four, so the same four
   panels sit two by two and still fill the screen */
@media (orientation:landscape){
  .lb-secs.lb-stack{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:8px}
  .lb-halfrow{display:contents}
  .lb-stack .lb-sec{height:auto}
}
.lb-sec{position:relative;border:0;padding:0;border-radius:20px;overflow:hidden;cursor:pointer;
  aspect-ratio:4/3;background:#0b1119 center/cover no-repeat;
  box-shadow:0 12px 26px rgba(0,0,0,.55),inset 0 0 0 1px rgba(243,197,106,.45);}
.lb-sec::after{content:'';position:absolute;inset:0;border-radius:20px;pointer-events:none;
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.55),inset 0 0 26px rgba(0,0,0,.55);}
.lb-sec:active{transform:scale(.985);filter:brightness(1.1);}
.lb-sec.wide{grid-column:1 / -1;aspect-ratio:16/6.4;}
.lb-sec-plate{position:absolute;left:9px;right:9px;bottom:9px;display:flex;align-items:center;gap:8px;
  padding:8px 11px;border-radius:13px;background:linear-gradient(180deg,rgba(12,9,4,.86),rgba(6,5,3,.94));
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.5),0 6px 16px rgba(0,0,0,.55);text-align:right;}
.lb-sec-name{flex:1 1 auto;min-width:0;font:900 14px 'Tajawal','Cairo',system-ui,sans-serif;color:#F6E3B4;
  text-shadow:0 2px 8px rgba(0,0,0,.85);white-space:normal;line-height:1.32;}
.lb-sec-count{position:absolute;top:9px;right:9px;z-index:2;font:800 10.5px 'Tajawal','Cairo',system-ui,sans-serif;
  color:#2a1b04;background:linear-gradient(180deg,#f6d68a,#e2b459);border-radius:999px;padding:3px 9px;
  box-shadow:0 4px 12px rgba(0,0,0,.5);}
.lb-sec-lock{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;color:#F6E3B4;background:rgba(12,16,14,.62);border:1px solid rgba(246,227,180,.5);backdrop-filter:blur(2px)}
.lb-sec-lock svg{width:24px;height:24px}
.lb-sec.locked{filter:saturate(.55) brightness(.78)}
.lb-sec-go{flex:0 0 auto;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;
  background:rgba(243,197,106,.16);color:#F3C56A;font-size:15px;font-weight:900;}
@media (orientation:landscape){ .lb-sec{aspect-ratio:16/9} .lb-sec.wide{aspect-ratio:16/4.2} }
/* held sideways the four doors are a square block that owns the screen: no door
   stretches across two columns, and the block takes the height it is given instead
   of pushing the bar off the bottom */
@media (orientation:landscape){
  .lb-secs.lb-stack{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;
    height:100%;min-height:0;gap:8px;align-content:stretch}
  .lb-secs .lb-halfrow{display:contents}
  .lb-secs .lb-sec,.lb-secs .lb-sec.wide{grid-column:auto;aspect-ratio:auto;height:100%;min-height:0;width:auto}
  .lb-secs .lb-sec-plate{padding:5px 9px;bottom:6px;left:6px;right:6px}
  .lb-secs .lb-sec-name{font-size:12.5px;line-height:1.2}
  .lb-secs .lb-sec-count{top:6px;right:6px;font-size:9.5px;padding:2px 7px}
  .lb-secs .lb-sec-go{width:22px;height:22px;font-size:13px}
  .lb-secs .lb-sec-lock{width:38px;height:38px}
  .lb-secs .lb-sec-lock svg{width:20px;height:20px}
}

/* a section's own lobby: its art behind, its name above, games that page sideways */
.sec-screen{position:fixed;inset:0;z-index:9600;display:flex;flex-direction:column;overflow:hidden;
  background:#05080c;opacity:0;transition:opacity .24s ease;}
.sec-screen.in{opacity:1}
.sec-screen.out{opacity:0}
.sec-bg{position:absolute;inset:0;background-color:#070c12;background-image:var(--art);
  background-position:center;background-size:cover;background-repeat:no-repeat}
.sec-veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(4,7,11,.72),rgba(4,7,11,.12) 46%,rgba(4,7,11,.82))}
.sec-head{position:relative;z-index:5;display:flex;flex-direction:column;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 14px 10px;background:#0a120d;box-shadow:0 8px 18px rgba(0,0,0,.55)}
.sec-hrow{display:flex;align-items:center;gap:10px}
.sec-back{width:38px;height:38px;border-radius:50%;border:1px solid rgba(243,197,106,.45);background:rgba(8,12,18,.72);
  color:#F3C56A;font-size:20px;font-weight:900;display:grid;place-items:center;cursor:pointer;padding:0;line-height:1}
.sec-titlerow{position:relative;z-index:2;display:flex;justify-content:center;align-items:center;padding:7px 18px 9px;background:#0a120d;box-shadow:0 1px 0 rgba(243,197,106,.22),0 6px 14px rgba(0,0,0,.55)}
.sec-logo{flex:0 0 auto;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;background:rgba(6,10,8,.55);box-shadow:inset 0 0 0 1px rgba(243,197,106,.35)}
.sec-logo img{display:block;width:100%;height:auto;border-radius:50%}
.game-ver{position:absolute;top:52px;left:6px;z-index:60;font:800 10px/1 'Tajawal','Cairo',system-ui,sans-serif;
  color:#F3C56A;background:rgba(6,9,7,.6);border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:3px 7px;
  pointer-events:none;letter-spacing:.3px}
.sec-ver{flex:0 0 auto;font:800 10px 'Tajawal','Cairo',system-ui,sans-serif;color:rgba(243,214,160,.72);letter-spacing:.3px}
.sec-buy{flex:0 0 auto;border:0;border-radius:999px;padding:8px 13px;font:900 12px 'Tajawal','Cairo',system-ui,sans-serif;
  color:#2a1b04;background:linear-gradient(180deg,#FFE9A8,#E0A63A);box-shadow:0 3px 0 #8a5a10;cursor:pointer}
.sec-buy:active{transform:translateY(2px);box-shadow:0 1px 0 #8a5a10}
.sec-title{display:block;flex:0 0 auto;width:auto;max-width:100%;margin:0 auto;text-align:center;font:900 17px 'Tajawal','Cairo',system-ui,sans-serif;color:var(--sacc,#F6E3B4);
  text-shadow:0 2px 12px rgba(0,0,0,1),0 0 3px rgba(0,0,0,.9);white-space:normal;line-height:1.3;overflow:visible}
.sec-coins{flex:0 0 auto;font:800 12px 'Tajawal','Cairo',system-ui,sans-serif;color:#FFE2A8;
  background:rgba(8,12,18,.66);border:1px solid rgba(243,197,106,.35);border-radius:999px;padding:6px 11px}
.sec-body{position:relative;z-index:2;flex:1 1 auto;min-height:0;display:flex;align-items:center;padding:6px 0 14px}
.sec-row{display:flex;gap:12px;width:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;
  padding:6px 6% calc(14px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch;scrollbar-width:none}
.sec-row::-webkit-scrollbar{display:none}
.sec-card{position:relative;flex:0 0 min(40%,290px);scroll-snap-align:center;border:0;padding:0;border-radius:16px;
  overflow:hidden;background:#0b1119 center 16%/cover no-repeat;cursor:pointer;
  box-shadow:0 14px 30px rgba(0,0,0,.6),inset 0 0 0 1px color-mix(in srgb,var(--sacc,#F3C56A) 45%,transparent);aspect-ratio:16/9;}
.sec-card::after{content:'';position:absolute;inset:0;border-radius:18px;pointer-events:none;
  box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--sacc,#F3C56A) 45%,transparent)}
.sec-card:active{transform:scale(.985)}
.sec-card-plate{position:absolute;left:0;right:0;bottom:0;height:40%;min-height:44px;display:flex;align-items:flex-end;
  justify-content:space-between;gap:6px;padding:0 9px 7px;
  background:linear-gradient(180deg,rgba(6,9,14,0) 0%,rgba(5,7,11,.94) 16%,#04060A 38%)}
.sec-card-name{flex:1 1 auto;min-width:0;font:900 12.5px 'Tajawal','Cairo',system-ui,sans-serif;color:#F6E3B4;text-shadow:0 2px 8px rgba(0,0,0,.9);white-space:normal;line-height:1.16;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:clip}
.sec-screen.sec-mini .sec-card-name{white-space:normal;line-height:1.18;font-size:10.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-overflow:clip}
.sec-screen.sec-mini .sec-card-go{min-width:36px;font-size:9.5px;padding:6px 4px}
.sec-card-go{flex:0 0 auto;min-width:42px;text-align:center;font:800 10px/1 'Tajawal','Cairo',system-ui,sans-serif;
  color:#2a1b04;background:linear-gradient(180deg,color-mix(in srgb,var(--sacc,#F3C56A) 78%,#fff),var(--sacc,#E2B459));
  border-radius:999px;padding:5px 8px}
.sec-card.soon{filter:saturate(.9) brightness(.86)}
.sec-screen.sec-slots .sec-card.soon::before{top:14px;right:14px}
.sec-card.soon::before{content:'قريباً';position:absolute;top:9px;right:9px;z-index:4;font:900 10px 'Tajawal','Cairo',system-ui,sans-serif;
  color:#2a1b04;background:linear-gradient(180deg,#FFE9A8,#E0A63A);border-radius:999px;padding:3px 10px;box-shadow:0 2px 8px rgba(0,0,0,.7)}
/* the four subscription plans: one screen each, the same shell as a section, so the
   player never leaves the app's language. the badge is the plan's own metal. */
.sec-screen.sec-plan .sec-body{display:flex;flex-direction:column;gap:9px;padding:4px 14px 8px;overflow-y:auto;align-items:stretch}
.plan-switch{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;flex:0 0 auto}
.plan-chip{display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 2px;border-radius:12px;
  background:rgba(10,7,4,.62);border:1px solid rgba(246,214,138,.26);color:#EADFC6;
  font:800 9.5px 'Tajawal','Cairo',system-ui,sans-serif}
.plan-chip i{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font:900 15px/1 'Tajawal',system-ui,sans-serif;font-style:normal;color:rgba(30,20,6,.85);
  box-shadow:inset 0 -2px 5px rgba(0,0,0,.45),inset 0 2px 4px rgba(255,255,255,.55),0 2px 6px rgba(0,0,0,.5)}
.plan-chip i.m-bronze{background:radial-gradient(circle at 35% 30%,#E8B487,#A9662F 78%)}
.plan-chip i.m-silver{background:radial-gradient(circle at 35% 30%,#F4F7FB,#9AA6B4 78%)}
.plan-chip i.m-gold{background:radial-gradient(circle at 35% 30%,#FFF0B8,#D9A03C 78%)}
.plan-chip i.m-platinum{background:radial-gradient(circle at 35% 30%,#FFFFFF,#AEB9CC 60%,#DCE6F5 80%)}
.plan-chip.on{background:linear-gradient(180deg,rgba(246,214,138,.22),rgba(10,7,4,.72));border-color:#F3C56A;
  box-shadow:0 0 0 1px rgba(243,197,106,.5);color:#FFF3D2}
.plan-card{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;gap:7px;border-radius:22px;
  padding:12px 14px 12px;position:relative;overflow:hidden;
  background:radial-gradient(120% 90% at 50% 0%,rgba(44,33,15,.94),rgba(6,8,12,.97) 72%);
  box-shadow:inset 0 0 0 2px rgba(243,197,106,.42),0 18px 40px rgba(0,0,0,.55)}
.plan-badge{width:126px;height:126px;object-fit:contain;filter:drop-shadow(0 10px 18px rgba(0,0,0,.6))}
.plan-name{font:900 21px 'Tajawal','Cairo',system-ui,sans-serif;color:#F6E3B4;margin:0}
.plan-price{font:900 30px/1.1 'Tajawal','Cairo',system-ui,sans-serif;color:#FFE9A8;display:flex;align-items:baseline;gap:6px}
.plan-price small{font:800 12px 'Tajawal','Cairo',system-ui,sans-serif;color:#C9B183}
.plan-daily{display:flex;align-items:center;gap:7px;background:rgba(243,197,106,.12);
  border:1px solid rgba(243,197,106,.34);border-radius:999px;padding:5px 12px}
.plan-daily{direction:rtl}.plan-daily b{font:900 15px 'Tajawal','Cairo',system-ui,sans-serif;color:#FFE9A8}
.plan-daily span{font:700 11px 'Tajawal','Cairo',system-ui,sans-serif;color:#D8C79E}
.plan-split{width:100%;display:flex;align-items:center;gap:8px;flex:0 0 auto;margin:4px 0 0}
.plan-split span{font:800 11px 'Tajawal','Cairo',system-ui,sans-serif;color:#C9B183;white-space:nowrap}
.plan-split b{flex:1 1 auto;height:1px;background:linear-gradient(90deg,rgba(243,197,106,.05),rgba(243,197,106,.55),rgba(243,197,106,.05))}
.plan-status{display:flex;align-items:center;gap:6px;border-radius:999px;padding:4px 12px;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);
  font:800 11px 'Tajawal','Cairo',system-ui,sans-serif;color:#C8D3DE}
.plan-status.on{background:rgba(95,224,168,.14);border-color:rgba(95,224,168,.45);color:#8FF0C4}
.plan-card-tight{flex:1 1 auto}
.plan-emblem{width:126px;height:126px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 35% 30%,#FFF0B8,#D9A03C 72%,#A9761F);
  box-shadow:inset 0 -3px 8px rgba(0,0,0,.4),inset 0 3px 6px rgba(255,255,255,.5),0 10px 18px rgba(0,0,0,.55)}
.plan-emblem svg{width:66px;height:66px}
.plan-perks{width:100%;flex:1 1 auto;display:flex;flex-direction:column;justify-content:center;gap:11px;margin:0;padding:2px 4px}
.plan-perk{display:flex;align-items:center;gap:9px;font:700 13.5px 'Tajawal','Cairo',system-ui,sans-serif;color:#EADFC6}
.plan-perk i{flex:0 0 auto;width:16px;height:16px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);color:#2a1b04;font:900 10px/1 'Tajawal',system-ui,sans-serif;font-style:normal}
.plan-buy{width:100%;margin-top:auto;border:0;border-radius:16px;padding:13px 10px;cursor:pointer;
  font:900 16px 'Tajawal','Cairo',system-ui,sans-serif;color:#2a1b04;
  background:linear-gradient(180deg,#FFE9A8,#E0A63A);box-shadow:0 10px 22px rgba(224,166,58,.35)}
.plan-buy:active{transform:translateY(2px)}
.plan-coin{width:100%;border:1px solid rgba(246,214,138,.45);border-radius:14px;padding:9px 10px;cursor:pointer;
  background:rgba(10,7,4,.6);color:#F6E3B4;font:800 12.5px 'Tajawal','Cairo',system-ui,sans-serif}
.plan-note{margin:0;font:700 10.5px/1.6 'Tajawal','Cairo',system-ui,sans-serif;color:#A99B80;text-align:center}
@media (max-height:700px){.plan-badge{width:82px;height:82px}.plan-name{font-size:18px}.plan-price{font-size:24px}
  .plan-perk{font-size:11.5px}.plan-buy{padding:11px 8px;font-size:15px}}
/* a card whose art has not arrived is a tile, not a black hole */
.sec-card.no-art{background:radial-gradient(120% 110% at 50% 0%,#26384c,#0c141d 72%);
  box-shadow:inset 0 0 0 1px rgba(243,197,106,.28)}
.sec-foot{position:relative;z-index:3;padding:0 10px calc(6px + env(safe-area-inset-bottom));overflow-x:auto;scrollbar-width:none}
.sec-foot::-webkit-scrollbar{display:none}
.sec-foot .lb-fbtn{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:2px;padding:5px 5px;border-radius:10px;min-width:0;
  background:rgba(10,7,4,.74);border:1px solid rgba(246,214,138,.3);color:#F6E3B4;
  font:700 9.5px 'Tajawal','Cairo',system-ui,sans-serif}
.sec-foot .lb-fbtn svg{width:16px;height:16px}
.sec-foot .lb-fbtn:active{transform:translateY(2px)}
/* each section gets its own shape, not one row recoloured: the table games sit in a
   two-column grid so all seven are visible at once, the machines are wide cabinets
   one at a time, the mini games are square tiles, and the paper games read like cards */
.sec-screen.sec-tables .sec-body,.sec-screen.sec-mini .sec-body,.sec-screen.sec-slots .sec-body,.sec-screen.sec-all .sec-body{align-items:stretch;padding:6px 12px 12px}
.sec-screen.sec-tables .sec-row,.sec-screen.sec-mini .sec-row{display:grid;gap:10px;overflow-y:auto;overflow-x:hidden;
  scroll-snap-type:none;padding:4px 0 calc(14px + env(safe-area-inset-bottom));align-content:stretch;grid-auto-rows:minmax(0,1fr)}
.sec-screen.sec-tables .sec-row{grid-template-columns:repeat(2,minmax(0,1fr))}
/* the card art is never cropped: it is shown whole inside the card, over the card's own
   dark ground, so every picture reads complete instead of a cut-off slice */
.sec-screen.sec-tables .sec-card,.sec-screen.sec-mini .sec-card{background-size:contain;background-repeat:no-repeat;background-position:center;background-color:#0c1310}
/* the picture is the card: it keeps the card's own shape and is never squeezed into a
   one-line bar, so the art reads whole. the row pages sideways and the name sits under it */
.sec-screen.sec-tables .sec-row,.sec-screen.sec-mini .sec-row{display:flex;flex-direction:row;flex-wrap:nowrap;
  overflow-x:auto;overflow-y:hidden;height:auto;align-items:flex-start;gap:10px;padding-bottom:4px}
.sec-screen.sec-tables .sec-card,.sec-screen.sec-mini .sec-card{flex:0 0 auto;width:min(44%,200px);aspect-ratio:1/1;height:auto;min-height:0}
.sec-screen.sec-tables .sec-card-plate,.sec-screen.sec-mini .sec-card-plate{height:auto;min-height:0;padding:5px 7px}
/* slots and all-games held sideways: the grid row was handing the cards a zero height, so
   they are forced into the same picture-card row the tables lobby uses */
.sec-screen.sec-slots .sec-row,.sec-screen.sec-all .sec-row{display:flex !important;flex-direction:row !important;
  flex-wrap:nowrap !important;height:auto !important;overflow-x:auto !important;overflow-y:hidden !important;
  gap:10px !important;align-items:flex-start !important;padding-bottom:4px !important}
.sec-screen.sec-slots .sec-card,.sec-screen.sec-all .sec-card{flex:0 0 auto !important;width:min(44%,200px) !important;
  height:auto !important;min-height:0 !important;aspect-ratio:1/1 !important;
  background-size:cover !important;background-repeat:no-repeat !important;background-position:center !important;background-color:#0c1310 !important}
.sec-screen.sec-slots .sec-card-plate,.sec-screen.sec-all .sec-card-plate{height:auto !important;min-height:0 !important;padding:7px 9px !important;border-radius:0 0 16px 16px !important;background:rgba(6,10,8,.90) !important;-webkit-backdrop-filter:blur(6px) !important;backdrop-filter:blur(6px) !important;border-top:1px solid rgba(243,197,106,.28) !important}.sec-screen.sec-slots .sec-card-name,.sec-screen.sec-all .sec-card-name{font-size:13.5px !important;font-weight:900 !important;color:#FFEFC8 !important;text-shadow:0 1px 2px rgba(0,0,0,.95),0 0 8px rgba(0,0,0,.8) !important;-webkit-text-fill-color:#FFEFC8 !important;background:none !important}

  .sec-screen.sec-slots .sec-card,.sec-screen.sec-all .sec-card{flex:0 0 auto;width:min(44%,200px);aspect-ratio:1/1;
    height:auto;min-height:0;background-size:cover;background-repeat:no-repeat;background-position:center;background-color:#0c1310}
  .sec-screen.sec-slots .sec-card-plate,.sec-screen.sec-all .sec-card-plate{height:auto;min-height:0;padding:5px 7px}
}
.sec-screen.sec-mini .sec-row{grid-template-columns:repeat(3,minmax(0,1fr))}
.sec-screen.sec-tables .sec-card{flex:none;aspect-ratio:auto;height:100%;min-height:0}
.sec-screen.sec-mini .sec-card{flex:none;aspect-ratio:auto;height:100%;min-height:0}
.sec-screen.sec-tables .sec-row,.sec-screen.sec-mini .sec-row{height:100%;grid-auto-rows:minmax(0,1fr)}
.sec-card.span-all{grid-column:1/-1}
.sec-screen.sec-slots .sec-row,.sec-screen.sec-all .sec-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-content:start;overflow-y:auto;overflow-x:hidden;
  scroll-snap-type:none;padding:6px 12px calc(14px + env(safe-area-inset-bottom));align-content:start;grid-auto-rows:auto}
.sec-screen.sec-slots .sec-card,.sec-screen.sec-all .sec-card{flex:none;aspect-ratio:16/10;height:auto;min-height:0}
.sec-screen.sec-all .sec-row{grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(104px,auto)}
.sec-screen.sec-all .sec-card{aspect-ratio:auto;min-height:104px;height:auto}
.sec-screen.sec-all .sec-card-plate{flex-direction:column;align-items:stretch;gap:2px;left:5px;right:5px;bottom:5px;padding:3px 4px}
.sec-screen.sec-all .sec-card-name{font-size:10.5px;line-height:1.1;text-align:center;-webkit-line-clamp:1;white-space:nowrap;overflow:hidden}
.sec-screen.sec-all .sec-card-go{width:100%;min-width:0;text-align:center;font-size:9.5px;padding:2px 0;line-height:1.15}
@media (max-height:760px){.sec-screen.sec-slots .sec-row{grid-template-columns:repeat(3,minmax(0,1fr))}.sec-screen.sec-slots .sec-card{aspect-ratio:1/1.06}.sec-screen.sec-slots .sec-card-plate{flex-direction:column;align-items:stretch;gap:3px;padding:4px}.sec-screen.sec-slots .sec-card-name{font-size:10.5px;line-height:1.12}.sec-screen.sec-slots .sec-card-go{width:100%;text-align:center;padding:3px 4px;font-size:9.5px}}
.sec-screen.sec-cards .sec-row{display:grid;grid-template-columns:1fr;gap:10px;height:100%;
  grid-auto-rows:minmax(0,1fr);overflow:hidden;padding:6px 12px calc(26px + env(safe-area-inset-bottom))}
.sec-screen.sec-cards .sec-card{flex:none;aspect-ratio:auto;height:100%;min-height:0;
  background-size:cover;background-position:center 42%;background-color:#0d1a14}
/* held sideways there is width but little height, so the grids widen instead of
   stacking two tall cards that get cut */
@media (orientation:landscape){
  /* one full card in the frame and only a sliver of the next one, instead of a
     card cut in half at the edge */
  .sec-screen.sec-slots .sec-body,.sec-screen.sec-cards .sec-body{align-items:stretch}
  .sec-screen.sec-slots .sec-row,.sec-screen.sec-cards .sec-row{align-items:stretch}
  .sec-screen.sec-slots .sec-card,.sec-screen.sec-cards .sec-card{flex:0 0 calc(100% - 60px);aspect-ratio:auto;align-self:stretch;height:100%;min-height:0}
  .sec-screen.sec-tables .sec-row{grid-template-columns:repeat(3,minmax(0,1fr))}
  .sec-screen.sec-mini .sec-row{grid-template-columns:repeat(4,minmax(0,1fr))}
  .sec-screen.sec-tables .sec-card,.sec-screen.sec-mini .sec-card{aspect-ratio:auto;height:100%;min-height:0}
}
.sec-screen.sec-slots .sec-card{box-shadow:0 16px 34px rgba(0,0,0,.62),0 0 22px color-mix(in srgb,var(--sacc,#FF7BD5) 28%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--sacc,#FF7BD5) 50%,transparent)}
.sec-card.soon .sec-card-go{background:rgba(255,255,255,.14);color:#E7EDF3}
.sec-soon-art{position:absolute;left:0;right:0;top:6%;height:58%;margin:0 auto;width:auto;max-width:70%;object-fit:contain;
  opacity:.95;filter:drop-shadow(0 12px 20px rgba(0,0,0,.75));z-index:2}
.sec-empty{position:relative;z-index:2;margin:auto;text-align:center;color:#9FB0BE;font:700 13.5px 'Tajawal','Cairo',system-ui,sans-serif;line-height:1.9;padding:0 28px}

/* the five-second door: the section's own art behind its name and the red bar */
.sec-intro{position:fixed;inset:0;z-index:9700;display:grid;place-items:center;background:#05080c center/cover no-repeat;
  opacity:1;transition:opacity .26s ease}
.sec-intro.out{opacity:0}
.sec-intro::before{content:'';position:absolute;inset:0;background:radial-gradient(60% 55% at 50% 45%,rgba(0,0,0,.25),rgba(3,5,8,.9))}
.sec-intro-in{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%}
.sec-intro-kicker{font:800 12px 'Tajawal','Cairo',system-ui,sans-serif;color:#F3C56A;letter-spacing:1.2px;
  padding:5px 14px;border-radius:999px;background:rgba(6,10,18,.7);border:1px solid rgba(243,197,106,.35)}
.sec-intro-name{font:900 30px 'Tajawal','Cairo',system-ui,sans-serif;color:#FBF1DA;text-align:center;
  text-shadow:0 4px 22px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.9);padding:0 18px}

body.has-notice .cafe-lobby{padding-top:calc(var(--notice-h,42px) + 8px)}
.cafe-lobby .lb-id{display:flex;align-items:center;gap:8px;background:rgba(30,20,10,.72);border:1px solid rgba(246,231,200,.22);
  border-radius:14px;padding:4px 12px 4px 4px;color:#fff;flex:0 0 auto}
.cafe-lobby .lb-ava{width:40px;height:40px;border-radius:12px;overflow:hidden;background:#20160a;display:grid;place-items:center;flex:0 0 auto}
.cafe-lobby .lb-ava img{width:100%;height:100%;object-fit:cover}
.cafe-lobby .lb-ava .au-ava{width:32px;height:32px}
.cafe-lobby .lb-who{display:flex;flex-direction:column;line-height:1.15;text-align:start}
.cafe-lobby .lb-who b{font-size:14px;color:#fff;font-weight:900}
.cafe-lobby .lb-who span{font-size:10px;color:rgba(255,255,255,.55);font-weight:700}
.cafe-lobby .lb-coins{display:flex;align-items:center;gap:7px;background:linear-gradient(180deg,#f6d68a,#e2b459);color:#2a1b04;
  border:0;border-radius:12px;padding:8px 14px;font-weight:900;flex:0 0 auto}
.cafe-lobby .lb-coins b{font-size:15px}
.cafe-lobby .lb-coins span{font-size:11px;font-weight:800;opacity:.75}
.cafe-lobby .lb-nav{display:flex;gap:8px;margin-inline-start:auto;overflow-x:auto;min-width:0}
.cafe-lobby .lb-tab{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:#f6e7c8;
  border-radius:12px;padding:9px 18px;font-weight:800;font-size:13px;white-space:nowrap}
.cafe-lobby .lb-tab.on{background:linear-gradient(180deg,rgba(255,255,255,.5) 0%,rgba(255,255,255,0) 48%),linear-gradient(180deg,#FBF085,#E7C04D 54%,#A9761B);color:#2a1b04;border-color:transparent;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 -2px 0 rgba(92,58,10,.45),0 0 18px rgba(255,196,90,.22)}
.cafe-lobby .lb-row{flex:1 1 auto;display:flex;gap:8px;min-height:0}
.cafe-lobby .lb-card{position:relative;flex:1 1 0;border:0;border-radius:16px;background-color:#0c1710;background-size:cover;background-position:center;
  overflow:hidden;padding:0;box-shadow:0 12px 26px rgba(0,0,0,.5)}
.cafe-lobby .lb-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 38%,rgba(0,0,0,.55) 72%,rgba(0,0,0,.88) 100%)}
.cafe-lobby .lb-name{position:absolute;bottom:14px;left:12px;right:74px;font-weight:900;font-size:clamp(15px,2.1vw,23px);
  line-height:1.2;color:#fff;z-index:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  text-shadow:0 2px 6px rgba(0,0,0,.95),0 1px 2px rgba(0,0,0,.9)}
.cafe-lobby .lb-play{position:absolute;bottom:12px;right:12px;background:linear-gradient(180deg,#f6d68a,#e2b459);color:#2a1b04;
  border-radius:10px;padding:6px 20px;font-weight:900;font-size:13px}
.cafe-lobby .lb-more{flex:0 0 16%;border:1.5px dashed rgba(246,231,200,.35);border-radius:16px;background:rgba(30,20,10,.4);
  color:#f6e7c8;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;font-weight:800;font-size:12px;padding:8px}
.cafe-lobby .lb-plus{width:40px;height:40px;border-radius:12px;background:rgba(246,214,138,.18);display:grid;place-items:center;font-size:22px;color:#f6d68a}
.cafe-lobby .lb-foot{display:flex;gap:8px;flex:0 0 auto;overflow-x:auto;scrollbar-width:none}
.cafe-lobby .lb-foot::-webkit-scrollbar{display:none}
.cafe-lobby .lb-fbtn{flex:0 0 auto;min-width:58px;padding:6px 8px;
  background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));
  border:1px solid rgba(243,197,106,.35);color:#FFE9BE;border-radius:12px}
.cafe-lobby .lb-fbtn:active{transform:translateY(1px)}
.lb-flab{font-size:11px;font-weight:900;white-space:nowrap}
.lb-fglyph{font-size:17px;line-height:1}
.cafe-lobby .lb-fbtn{flex:1;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.16);color:#f6e7c8;
  border-radius:12px;padding:10px 8px;font-weight:800;font-size:12px}
@media (orientation:portrait){
  .cafe-lobby .lb-row{flex-direction:column}
  .cafe-lobby .lb-more{flex:0 0 auto;min-height:56px;flex-direction:row}
  .cafe-lobby .lb-card{min-height:21vh}
  .cafe-lobby .lb-nav{flex:1 1 auto;margin-inline-start:8px}
  .cafe-lobby .lb-tab{padding:8px 12px;font-size:12px}
  .cafe-lobby .lb-coins b{font-size:14px}
}
/* narrow landscape (640x360 and similar): every tab stays on screen and every
   card label stays on one line */
@media (orientation:landscape) and (max-width:780px){
  .cafe-lobby{padding:8px 8px 8px;gap:8px}
  .cafe-lobby .lb-top{gap:6px}
  .cafe-lobby .lb-id{padding:3px 8px 3px 3px;gap:6px;border-radius:11px}
  .cafe-lobby .lb-ava{width:30px;height:30px;border-radius:9px}
  .cafe-lobby .lb-who b{font-size:14.5px;line-height:1.2;max-width:132px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cafe-lobby .lb-who span{font-size:9px}
  .cafe-lobby .lb-coins{padding:5px 9px;border-radius:10px}
  .cafe-lobby .lb-coins b{font-size:12px}
  .cafe-lobby .lb-coins span{font-size:9px}
  .cafe-lobby .lb-nav{gap:5px;overflow:visible;flex-wrap:nowrap}
  .cafe-lobby .lb-tab{padding:6px 9px;font-size:10.5px;border-radius:10px}
  .cafe-lobby .cafe-ver{font-size:9.5px;padding:2px 6px}
  .cafe-lobby .lb-name{font-size:12.5px;right:64px;left:10px;bottom:11px;line-height:1.2;white-space:nowrap}
  .cafe-lobby .lb-play{padding:5px 12px;font-size:11px;bottom:9px;right:9px}
  .cafe-lobby .lb-more{flex:0 0 14%;font-size:10.5px;padding:6px}
  /* five across, so nine machines read as a row of five and a row of four: bigger
     cards, no sideways scrolling to find the rest */
  /* cards flow in rows that always fill the width: a short last row stretches its
     cards instead of leaving a hole at the end of the lobby */
  .cafe-lobby .lb-row-many{display:flex;flex-wrap:wrap;gap:8px;align-content:stretch;
    overflow:hidden;-webkit-overflow-scrolling:touch;padding-bottom:2px}
  .cafe-lobby .lb-row-many .lb-card{flex:1 1 calc(20% - 8px);min-width:0;min-height:0}

  .cafe-lobby .lb-plus{width:30px;height:30px;font-size:17px}
  .cafe-lobby .lb-fbtn{padding:7px 6px;font-size:10.5px}
}
@media (orientation:portrait){
  .cafe-lobby .lb-top{flex-wrap:wrap}
  .cafe-lobby .lb-nav{flex:1 0 100%;order:9;margin:6px 0 0;overflow-x:auto}
  .cafe-lobby .lb-row-many{display:flex;flex-wrap:wrap;gap:9px;overflow:hidden;align-content:stretch}
  .cafe-lobby .lb-row-many .lb-card{flex:1 1 calc(50% - 9px);min-width:0;min-height:20vh;
    background-size:cover !important}
}
/* machine cards, both orientations: the play button sits in the top corner so the
   name owns the bottom strip and is never clipped */
.cafe-lobby .lb-row-many .lb-play{top:8px !important;bottom:auto !important;right:8px;padding:4px 10px;font-size:10.5px}
.cafe-lobby .lb-row-many .lb-name{right:10px !important;left:10px !important;bottom:9px !important;
  font-size:12.5px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

`;

function lobbyCss(){
  if (document.getElementById('lb-css')) return;
  var st = document.createElement('style'); st.id = 'lb-css'; st.textContent = LOBBY_CSS;
  document.head.appendChild(st);
}

var LB_SECTION = 'tables';


/* ---- shell pass: gold card frames, right category rail, icon nav bar ---- */
function shellCss(){
  if (document.getElementById('lb-shell-css')) return;
  var st = document.createElement('style'); st.id = 'lb-shell-css';
  st.textContent = `
.cafe-lobby .lb-stage{flex:1 1 auto;display:flex;gap:10px;min-height:0;min-width:0;margin-bottom:54px}
/* the two doors are in the flow under the row: the row keeps that space for them,
   so a card can never sit under the purple strip or the bottom bar */
.cafe-lobby .lb-gcard{min-height:0}
/* the seven category chips sat in four rows of 74px and ate 332px: the game row was
   pushed under the purple strip. one row of seven, scrolling sideways if needed */
@media (orientation:landscape){
  .cafe-lobby .lb-chips{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
    gap:8px!important;overflow-x:auto!important;overflow-y:hidden!important;align-items:stretch;
    height:auto!important;min-height:0!important;scrollbar-width:none}
  .cafe-lobby .lb-chips::-webkit-scrollbar{display:none}
  .cafe-lobby .lb-chip{flex:1 1 0!important;min-width:140px!important;width:auto!important;
    min-height:64px!important;height:auto!important}
}
.cafe-lobby .lb-rowwrap{min-height:0}
.cafe-lobby .lb-rowwrap{position:relative;flex:1 1 auto;min-width:0;display:flex}
.cafe-lobby .lb-row{flex:1 1 auto;min-width:0}
.cafe-lobby .lb-rail{flex:0 0 64px;display:flex;flex-direction:column;gap:8px;min-height:0}
.cafe-lobby .lb-railtab{flex:1 1 0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;padding:8px 4px;
  border-radius:16px;border:1px solid rgba(246,214,138,.34);color:#f3e2bd;font-weight:900;font-size:10.5px;line-height:1.3;text-align:center;
  background:linear-gradient(180deg,rgba(86,44,142,.94),rgba(46,22,82,.94));box-shadow:0 8px 18px rgba(0,0,0,.4)}
.cafe-lobby .lb-railtab.on{background:linear-gradient(180deg,#f6d68a,#e2b459);color:#2a1b04;border-color:transparent;box-shadow:0 0 20px rgba(246,196,90,.4)}
.cafe-lobby .lb-railtab svg{width:21px;height:21px}
.cafe-lobby{background:
  linear-gradient(180deg,rgba(30,12,40,.58) 0%,rgba(14,6,22,.86) 100%),
  url("assets/hall.webp") center/cover no-repeat}
.cafe-lobby .lb-rail{display:none !important}
/* every panel on the home screen is glass: the hall has to read through it */
.cafe-lobby .lb-id,.cafe-lobby .lb-coins,.cafe-lobby .lb-foot,.cafe-lobby .lb-fbtn,
.cafe-lobby .lb-tab:not(.on){
  background:rgba(8,6,14,.78) !important;
  border-color:rgba(243,197,106,.42) !important}
.cafe-lobby .lb-coins{color:#FFE9BE !important}
.cafe-lobby .lb-coins b{color:#FFF3D0 !important;text-shadow:0 1px 3px rgba(0,0,0,.7)}
.cafe-lobby .lb-plus{background:linear-gradient(180deg,#FBF085,#E7C04D 55%,#A9761B) !important;color:#2A1B04 !important}
.cafe-lobby .lb-promo{display:flex;gap:10px;flex:0 0 auto;padding:2px 2px 0}
.cafe-lobby .lb-promo-card{flex:1 1 0;display:flex;align-items:center;gap:8px;min-height:38px;
  border-radius:14px;padding:6px 10px;cursor:pointer;border:1px solid rgba(243,197,106,.5);
  background:linear-gradient(180deg,rgba(60,26,90,.72),rgba(12,6,20,.88));
  box-shadow:inset 0 1px 0 rgba(255,236,180,.35),0 8px 18px rgba(0,0,0,.45);color:#FFF3D0}
.cafe-lobby .lb-promo-card:active{transform:translateY(1px)}
.lb-promo-art{width:26px;height:26px;object-fit:contain;filter:drop-shadow(0 3px 6px rgba(0,0,0,.6))}
.lb-promo-tx{display:flex;flex-direction:column;align-items:flex-start;line-height:1.25}
.lb-promo-tx b{font-size:12.5px;font-weight:900}
.lb-promo-tx i{font-size:10.5px;font-style:normal;color:#D9C6A4}
.cafe-lobby .lb-foot{background:rgba(6,4,10,.5) !important;border:1px solid rgba(243,197,106,.35);
  border-radius:16px;padding:6px 10px}
/* the cards give up height before the strip pushes them out of the screen */
.cafe-lobby .lb-row{min-height:0;overflow:hidden}
/* a short phone cannot hold banners, cards, a promo strip and the doors: the strip
   is the one that goes, so the card captions are never cut */
@media (max-height:440px){ .cafe-lobby .lb-promo-card{min-height:32px} .lb-promo-art{width:22px;height:22px} }
.cafe-lobby .lb-card{min-height:0}
.cafe-lobby .lb-card-image{min-height:0}
.cafe-lobby .lb-card{transition:transform .16s ease,box-shadow .2s ease,filter .2s ease}
.cafe-lobby .lb-card:active{transform:scale(.985);filter:brightness(1.12)}
.cafe-lobby .lb-title,.cafe-lobby .lb-card-label{text-shadow:0 2px 10px rgba(255,196,90,.35),0 1px 2px rgba(0,0,0,.8)}
.cafe-lobby .lb-banners{display:flex;gap:10px;flex:0 0 auto;height:clamp(68px,15vh,104px);padding:2px}
.cafe-lobby .lb-banner{position:relative;flex:1 1 0;border:0;padding:0;border-radius:16px;overflow:hidden;
  background-size:cover;background-position:50% 42%;box-shadow:0 0 0 2px rgba(255,236,180,.66),0 0 0 5px rgba(96,62,18,.8),0 12px 24px rgba(0,0,0,.55)}
.cafe-lobby .lb-banner::after{content:"";position:absolute;inset:0;
  background:linear-gradient(90deg,rgba(10,6,2,.72) 0%,rgba(10,6,2,.18) 52%,rgba(10,6,2,0) 80%)}
.cafe-lobby .lb-bnlab{position:absolute;inset-inline-start:14px;bottom:10px;z-index:2;font-weight:900;
  font-size:clamp(13px,1.7vw,19px);color:#ffeec2;text-shadow:0 2px 0 rgba(90,50,8,.9),0 3px 8px rgba(0,0,0,.9)}
.cafe-lobby .lb-bntag{position:absolute;inset-inline-start:14px;top:10px;z-index:2;font-weight:900;font-size:10.5px;
  padding:3px 9px;border-radius:8px;background:linear-gradient(180deg,#ffd76a,#e39a1c);color:#3a2202}
.cafe-lobby .lb-coins .lb-plus{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;
  background:rgba(42,27,4,.9);color:#ffd76a;font-size:14px;font-weight:900;line-height:1}
.cafe-lobby .lb-more{background:linear-gradient(180deg,rgba(246,214,138,.20),rgba(96,62,18,.35)),radial-gradient(70% 60% at 50% 40%,rgba(255,196,90,.22),rgba(0,0,0,0) 70%);
  border:2px solid rgba(246,214,138,.4)}
.cafe-lobby .lb-card{border-radius:20px;
  box-shadow:0 0 0 2px rgba(255,246,207,.92),0 0 0 6px rgba(169,118,27,.95),0 0 0 7px rgba(255,214,120,.45),
             0 18px 34px rgba(0,0,0,.62),0 0 30px rgba(255,196,90,.22)}
.cafe-lobby .lb-shade{background:linear-gradient(180deg,rgba(0,0,0,.06) 0%,rgba(0,0,0,0) 32%,rgba(0,0,0,.42) 62%,rgba(0,0,0,.86) 100%)}
.cafe-lobby .lb-plate{position:absolute;left:0;right:0;bottom:44px;top:auto;display:flex;flex-direction:column;align-items:center;gap:2px;padding:2px 8px;z-index:2;pointer-events:none}
.cafe-lobby .lb-en{font-weight:900;font-size:clamp(13px,1.5vw,17px);letter-spacing:.4px;color:#ffeec2;text-shadow:0 2px 0 rgba(90,50,8,.92),0 3px 8px rgba(0,0,0,.85);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.cafe-lobby .lb-name{position:static;padding:1px 10px;border-radius:8px;background:rgba(20,10,2,.62);border:1px solid rgba(246,214,138,.28);font-size:clamp(10px,1.1vw,12.5px);color:#f6e7c8;max-width:100%;right:auto;left:auto;bottom:auto;white-space:nowrap}
.cafe-lobby .lb-play{position:absolute;left:8px;right:8px;bottom:8px;top:auto;display:grid;place-items:center;height:30px;border-radius:10px;
  background:linear-gradient(180deg,#6ee87a,#1f9c37);color:#08340f;font-weight:900;font-size:13px;border:1px solid rgba(255,255,255,.35);
  box-shadow:0 6px 14px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.5)}
.cafe-lobby .lb-ribbon{position:absolute;top:9px;inset-inline-start:9px;z-index:3;padding:3px 9px;border-radius:8px;font-weight:900;font-size:10.5px;
  background:linear-gradient(180deg,#ffd76a,#e39a1c);color:#3a2202;box-shadow:0 4px 10px rgba(0,0,0,.5);transform:rotate(-4deg)}
.cafe-lobby .lb-row-many .lb-play{top:auto !important;bottom:8px !important;left:8px;right:8px}
.cafe-lobby .lb-row{align-items:stretch;padding:5px 4px}
.cafe-lobby .lb-row-many{overflow-y:hidden;max-height:100%;padding:5px 4px}
.cafe-lobby .lb-row-many .lb-card{height:auto;min-height:0;align-self:stretch;max-height:100%}
.cafe-lobby .lb-more{border:2px solid rgba(246,214,138,.28);border-radius:18px}
.cafe-lobby .lb-ribbon.new{background:linear-gradient(180deg,#9ff08a,#39b34a);color:#0b3210}
.cafe-lobby .lb-arrow{position:absolute;top:50%;transform:translateY(-50%);width:32px;height:52px;border-radius:12px;border:1px solid rgba(246,214,138,.35);
  background:rgba(24,14,4,.72);color:#f6d68a;font-size:20px;font-weight:900;display:grid;place-items:center;z-index:6}
.cafe-lobby .lb-arrow.prev{inset-inline-start:4px}
.cafe-lobby .lb-arrow.next{inset-inline-end:4px}
.cafe-lobby .lb-foot{background:rgba(16,10,3,.55);border:1px solid rgba(246,214,138,.18);border-radius:16px;padding:6px;gap:6px}
.cafe-lobby .lb-fbtn{flex-direction:column;gap:3px;padding:8px 4px;border-radius:12px;background:transparent;border:0;font-size:11px}
.cafe-lobby .lb-fbtn.on{background:linear-gradient(180deg,rgba(246,214,138,.22),rgba(226,180,89,.10));color:#ffe9b8}
.cafe-lobby .lb-fico{width:22px;height:22px}
@media (orientation:landscape){ .cafe-lobby .lb-nav{display:flex;flex:0 0 auto} }
@media (orientation:landscape){
  /* a wide screen shows the whole wall in one line: as many columns as there are
     cards, so the row never ends with empty cells */
  .cafe-lobby .lb-row-many{grid-template-columns:repeat(var(--cols,5),minmax(0,1fr))}
}
@media (orientation:portrait){ .cafe-lobby .lb-rail{display:none} }
/* Match the art's aspect ratio. Use only as many rows as there are real cards. */
.cafe-lobby .lb-rail{min-height:0;overflow-y:auto;scrollbar-width:thin;scrollbar-color:#9c7438 transparent}
@media (orientation:landscape) and (max-height:490px){
  .cafe-lobby .lb-railtab{min-height:31px;padding:2px;gap:2px;font-size:9px;border-radius:9px}
  .cafe-lobby .lb-railtab svg{width:14px;height:14px}
}

.cafe-lobby .lb-row,.cafe-lobby .lb-row-many{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));
  grid-auto-rows:max-content;align-content:start;gap:12px;overflow-x:hidden;overflow-y:auto;padding:7px 7px 12px;
  scrollbar-width:thin;scrollbar-color:#ac8040 transparent}
.cafe-lobby .lb-row .lb-illustrated,.cafe-lobby .lb-row-many .lb-illustrated{display:block;
  width:100%;height:auto;min-height:0!important;max-height:none;align-self:start;border-radius:12px}
.cafe-lobby .lb-card-image{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}

.cafe-lobby .lb-card-caption{display:flex;align-items:center;justify-content:space-between;gap:4px;
  min-height:30px;padding:3px 5px;background:#241707;color:#fff1cd;font:800 11px/1.25 Tajawal,system-ui,sans-serif}
.cafe-lobby .lb-card-label{flex:1 1 0;text-align:center;min-width:0}
.cafe-lobby .lb-card-action{flex:none;border-radius:6px;background:#f3ca6c;color:#2a1705;padding:4px 6px}
.cafe-lobby .lb-row .lb-more{min-height:64px}
.cafe-lobby .lb-brand{display:flex;align-items:center;flex:0 0 auto;width:clamp(29px,6vw,48px);}
.cafe-lobby .lb-brand img{display:block;width:100%;height:auto;}
@media (orientation:portrait){
  .cafe-lobby .lb-row,.cafe-lobby .lb-row-many{grid-template-columns:repeat(2,minmax(0,1fr))}
  /* seven machines leave one empty cell in a two-column grid: the odd last card
     takes the whole row, and every row shares the height so nothing is left dark */
  .cafe-lobby .lb-row > .lb-card:last-child:nth-child(odd),
  .cafe-lobby .lb-row-many > .lb-card:last-child:nth-child(odd){grid-column:1 / -1}
  /* four rows have to fit the phone screen without scrolling: cap the art height so
     the last row keeps its name strip instead of sliding under the daily box */
  .cafe-lobby .lb-row .lb-card-image,
  .cafe-lobby .lb-row-many .lb-card-image{max-height:88px}
  .cafe-lobby .lb-row > .lb-card:last-child:nth-child(odd) .lb-card-image,
  .cafe-lobby .lb-row-many > .lb-card:last-child:nth-child(odd) .lb-card-image{aspect-ratio:3.7/1;object-fit:cover;max-height:88px}
  .cafe-lobby .lb-row,.cafe-lobby .lb-row-many{padding-bottom:10px}
  /* twelve doors do not fit one portrait row: the last one was cut at the edge, so
     they sit in two even rows instead of scrolling sideways */
  .cafe-lobby .lb-foot{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;
    overflow:visible;padding:5px 6px}
  .cafe-lobby .lb-fbtn{flex:none;min-width:0;padding:6px 2px;border-radius:10px}
  .cafe-lobby .lb-flab{font-size:9.5px;line-height:1.15;white-space:normal;text-align:center}
}
/* ---- the bottom strip: a row of shaped tiles, each with its own mark inside it ---- */
.cafe-lobby .lb-foot{gap:6px;padding:7px;border-radius:18px;
  background:linear-gradient(180deg,rgba(34,21,8,.86),rgba(10,6,2,.9));
  border:1px solid rgba(246,214,138,.34);
  box-shadow:inset 0 1px 0 rgba(255,236,180,.22),0 -6px 22px rgba(0,0,0,.45),0 10px 24px rgba(0,0,0,.5)}
.cafe-lobby .lb-fbtn{position:relative;flex:1 1 0;min-width:0;display:flex;flex-direction:column;
  align-items:center;justify-content:center;gap:3px;padding:7px 4px 6px;border-radius:13px;
  border:1px solid rgba(246,214,138,.42);
  background:
    radial-gradient(120% 90% at 50% 0%,rgba(255,232,178,.20),rgba(255,232,178,0) 62%),
    linear-gradient(180deg,rgba(255,240,205,.13),rgba(150,96,26,.14) 58%,rgba(26,15,5,.5));
  box-shadow:inset 0 1px 0 rgba(255,244,214,.42),inset 0 -6px 12px rgba(0,0,0,.28),0 4px 10px rgba(0,0,0,.38);
  color:#FFEBC0;overflow:hidden}
.cafe-lobby .lb-fbtn::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,0) 42%)}
.cafe-lobby .lb-fbtn:active{transform:translateY(1px);filter:brightness(1.12)}
.cafe-lobby .lb-fbtn.on{border-color:rgba(255,246,207,.95);
  background:linear-gradient(180deg,#FFE7A6,#E8B44A 58%,#B57C22);color:#2A1B04;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.65),0 4px 12px rgba(0,0,0,.4),0 0 14px rgba(255,196,90,.35)}
.cafe-lobby .lb-fico{width:19px;height:19px;flex:0 0 auto;display:block;color:#FFD98A;
  fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;
  filter:drop-shadow(0 1px 1px rgba(0,0,0,.55))}
.cafe-lobby .lb-fbtn.on .lb-fico{color:#4A2C05}
.cafe-lobby .lb-flab{font-size:10.5px;font-weight:900;white-space:nowrap;line-height:1.1;
  text-shadow:0 1px 2px rgba(0,0,0,.7)}
.cafe-lobby .lb-fbtn.on .lb-flab{text-shadow:none}
/* a 360 wide screen: twelve tiles in two rows of six, each still big enough to read */
@media (max-width:400px){
  .cafe-lobby .lb-foot{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;padding:6px}
  .cafe-lobby .lb-fbtn{flex:none;min-width:0;padding:6px 2px 5px;gap:2px;border-radius:11px}
  .cafe-lobby .lb-fico{width:17px;height:17px}
  .cafe-lobby .lb-flab{font-size:9px;white-space:normal;line-height:1.1;text-align:center}
}
@media (orientation:landscape) and (max-height:430px){
  .cafe-lobby .lb-fbtn{padding:5px 3px 4px;gap:2px}
  .cafe-lobby .lb-fico{width:16px;height:16px}
  .cafe-lobby .lb-flab{font-size:9px}
}
`;
  document.head.appendChild(st);
}
/* ---- the lobby home: landscape first, portrait keeps the same order ---- */
/* the fishing game is a full-screen slot: open the hall, then step straight into
   the bass machine so one tap from the lobby lands on the reels */
function openFishSlot(){
  if (!(window.CafeGames && CafeGames.openGameById)) return;
  CafeGames.openGameById('slots');
  var tries = 0;
  var t = setInterval(function(){
    if (window.SlotsGame && window.SlotsGame.show){ clearInterval(t); window.SlotsGame.show('bass'); }
    else if (++tries > 25) { clearInterval(t); }
  }, 80);
}
function renderLobbyHome(){
  lobbyCss(); shellCss();
  var h = S.homeEl;
  h.innerHTML = '';
  h.className = 'cafe-home cafe-lobby';
  var prof = Profile.current() || { name: 'لاعب القهوة', avatar: 'cup', id: '' };
  var bal = Coins.balance();

  var top = el('div','lb-top');
  var logo = el('span','lb-brand');
  logo.innerHTML = LOGO_MARK;
  logo.setAttribute('aria-label', t('app.title'));
  logo.setAttribute('role','img');
  top.appendChild(logo);
  top.appendChild(landscapeControl());
  var bell = el('button','lb-bell');
  bell.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 16.2v-4.7a5.8 5.8 0 0 1 11.6 0v4.7l1.5 2.2H4.7z"/><path d="M10 19.6a2 2 0 0 0 4 0"/></svg>';
  bell.setAttribute('aria-label','الإشعارات');
  S.mailBtn = bell;
  S.mailBadge = el('span','lb-bell-badge','0');
  S.mailBadge.style.display = 'none';
  bell.appendChild(S.mailBadge);
  bell.addEventListener('click', function(){ CafeAudio.sfx('tap'); showInbox(); });
  top.appendChild(bell);
  setTimeout(function(){ try { refreshMailBadge(); } catch(e){} }, 80);
  var idBox = el('button','lb-id');
  var photo = null;
  try { photo = (window.CafeBackend && window.CafeBackend.playerPhoto && window.CafeBackend.playerPhoto()) || null; } catch(e){}
  var ava = el('div','lb-ava');
  if (photo){ var im = document.createElement('img'); im.src = photo; im.alt=''; ava.appendChild(im); }
  else { ava.appendChild(avatarNode(prof.avatar, 'au-ava')); }
  idBox.appendChild(ava);
  var who = el('div','lb-who');
  var nameLine = el('div','lb-nameline');
  nameLine.appendChild(el('b', null, prof.name));
  /* the level badge sits beside the name, so a level is seen before it is read */
  try {
    var lv = myVipLevel();
    if (lv > 0){
      nameLine.appendChild(el('span','lb-vip', 'VIP' + lv));
      /* the frame is the level made visible: a metal ring round the avatar, one colour
         per tier, so a VIP is seen before the name is read */
      ava.className += ' lb-ava-vip vf-' + Math.min(lv, 12);
      ava.setAttribute('title', 'VIP' + lv);
      /* a ring element rather than a shadow on the box: the photo fills the box, so a
         shadow drawn on it was hidden behind the picture */
      try {
        ava.style.position = 'relative';
        /* the avatar box clips its photo, and it was clipping the ring with it */
        ava.style.overflow = 'visible';
        var ring = document.createElement('i');
        ring.className = 'lb-ava-ring';
        /* styled here rather than by a class: the lobby header is painted by its own
           stylesheet, and a rule in the other one silently never applied */
        var METAL = [['#C8A15A','rgba(200,161,90,.75)'],['#D8DEE8','rgba(216,222,232,.8)'],
                     ['#FFD98A','rgba(255,200,90,.9)'],['#FFB84D','rgba(255,150,40,.9)'],
                     ['#FF8A5C','rgba(255,90,50,.9)'],['#FF6FB5','rgba(255,60,160,.9)']];
        var mm = METAL[Math.min(5, Math.floor((Math.min(lv,12) - 1) / 2))] || METAL[0];
        ring.style.cssText = 'position:absolute;inset:-4px;border-radius:50%;pointer-events:none;'
          + 'border:3px solid ' + mm[0] + ';box-shadow:0 0 12px ' + mm[1] + ',inset 0 0 10px rgba(0,0,0,.35)';
        ava.appendChild(ring);
      } catch(e){}
    }
  } catch(e){}
  who.appendChild(nameLine);
  who.appendChild(el('span', null, String(prof.id)));
  idBox.appendChild(who);
  idBox.addEventListener('click', function(){ CafeAudio.sfx('tap'); showProfile(); });
  top.appendChild(idBox);

  var coins = el('button','lb-coins');
  coins.appendChild(el('b', null, fmtNum(bal)));
  coins.appendChild(el('span', null, 'كوينز'));
  coins.appendChild(el('span','lb-plus','+'));
  coins.addEventListener('click', function(){ CafeAudio.sfx('tap'); showCoins(); });
  S.walletNum = coins.querySelector('b');
  top.appendChild(coins);

  top.appendChild(el('span','cafe-ver','v' + BUILD_VERSION));
  h.appendChild(top);

  var row = el('div','lb-row');

  /* five doors: the four sections and everything in one place. each door carries a
     painted banner of its own, a gold frame, and the section's name on a plate. */
  /* the lobby is a stack, not a grid of small tiles: two half panels on top, then
     two full-width panels, so the pictures fill the screen and nothing is left empty */
  /* four doors, the way the lobby was asked for: the two game families, everything in
     one place, and the small games. the paper games live inside the small games door so
     nothing is lost by dropping their own door */
  /* the seven families the owner asked for, plus the everything door. a family with
     no game in it yet stays out of the list until its first game lands, so the app
     never shows an empty tab. */
  var SECTIONS = [
    { key:'tables', name:'ألعاب الطاولة', art:'assets/lobby/sections/sec-tables.webp', artP:'assets/lobby/sections/sec-tables-p.webp', wide:true },
    { key:'cards',  name:'ألعاب الورق', art:'assets/lobby/sections/sec-cards.webp', artP:'assets/lobby/sections/sec-cards-p.webp', half:true },
    { key:'words',  name:'ألعاب الكلمات', art:'assets/lobby/sections/sec-cards.webp', artP:'assets/lobby/sections/sec-cards-p.webp', half:true },
    { key:'quiz',   name:'مسابقات', art:'assets/lobby/sections/sec-mini.webp', artP:'assets/lobby/sections/sec-mini-p.webp', half:true },
    { key:'mini',   name:'ألعاب مصغرة', art:'assets/lobby/sections/sec-mini.webp', artP:'assets/lobby/sections/sec-mini-p.webp', half:true },
    { key:'arcade', name:'أركيد ورياضة', art:'assets/lobby/sections/sec-tables.webp', artP:'assets/lobby/sections/sec-tables-p.webp', half:true },
    { key:'manage', name:'إدارة', art:'assets/lobby/sections/sec-all.webp', artP:'assets/lobby/sections/sec-all-p.webp', half:true },
    { key:'all',    name:'كل الألعاب', art:'assets/lobby/sections/sec-all.webp', artP:'assets/lobby/sections/sec-all-p.webp', wide:true }
  ];
  /* each section wears its own colour: the lobby header, the card ring and the
     play plate all take the section accent instead of one gold for everything */
  var SECTION_ACCENT = { tables:'#F3C56A', cards:'#5BE3C8', words:'#8FA8FF', quiz:'#FFC65A', mini:'#FF6B5A', arcade:'#59D6FF', manage:'#B58CFF', all:'#F3C56A', slots:'#FF7BD5' };

  /* ---- extra play styles: a quick, a slow, a clock and a computer style per game ---- */
  var MODE_DEFS = {
    billiards3d: [
      { v:'normal', n:'عادي',  d:'طاولة عادية' },
      { v:'fast',   n:'سريع',  d:'الكور بتجري وبتوصل أسرع' },
      { v:'slow',   n:'بطيء',  d:'الكور بتقف أسرع · تحكم أدق' },
      { v:'timed',  n:'ضد الوقت', d:'15 ثانية لكل ضربة' }
    ],
    billiards: [
      { v:'normal', n:'عادي',  d:'طاولة عادية' },
      { v:'fast',   n:'سريع',  d:'الكور بتجري وبتوصل أسرع' },
      { v:'slow',   n:'بطيء',  d:'الكور بتقف أسرع · تحكم أدق' },
      { v:'timed',  n:'ضد الوقت', d:'15 ثانية لكل ضربة' }
    ],
    ludo: [
      { v:'normal', n:'عادي', d:'زهر عادي' },
      { v:'fast',   n:'سريع', d:'دور سريع وحركة أسرع' },
      { v:'slow',   n:'بطيء', d:'وقت أطول بين الأدوار' },
      { v:'timed',  n:'ضد الوقت', d:'20 ثانية لكل دور' }
    ],
    uno: [
      { v:'normal', n:'عادي', d:'سرعة اللعب العادية' },
      { v:'fast',   n:'سريع', d:'الخصوم بيلعبوا بسرعة' },
      { v:'slow',   n:'بطيء', d:'وقت أطول لكل دور' },
      { v:'timed',  n:'ضد الوقت', d:'20 ثانية لكل دور' }
    ]
  };
  function pickMode(id, cb){
    var list = MODE_DEFS[id];
    var cur = 'normal';
    try { cur = gopts(id).mode || 'normal'; } catch(e){}
    var s = sheet();
    s.appendChild(el('h2', null, 'نمط اللعب'));
    s.appendChild(el('div','cafe-build-row', 'اختار النمط قبل ما تبدأ'));
    list.forEach(function(m){
      var b = el('button','cafe-mode' + (cur === m.v ? ' cafe-mode-on' : ''));
      b.appendChild(el('b', null, m.n));
      b.appendChild(el('span', null, m.d));
      b.addEventListener('click', function(){
        try { setGopts(id, { mode: m.v }); } catch(e){}
        CafeAudio.sfx('tap');
        var fn = cb; cb = null;
        try { closeOverlay(); } catch(e){ if (window.CafeWarn) CafeWarn('mode close', e); }
        /* the game opens on the next tick: opening it while the sheet is still closing
           left the lobby painted over it */
        if (fn) setTimeout(function(){ try { fn(m.v); } catch(e){ if (window.CafeWarn) CafeWarn('mode open', e); } }, 60);
      });
      s.appendChild(b);
    });
    openOverlay(s);
  }

  /* ---- the game's own page ----
     a self-contained screen with three rows: the top bar, the game's picture with its
     name and line, and the controls. it owns its layout completely, so nothing in the
     lobby or the section screens can push it around. */
  function gameArtFor(id, nm){
    var all = [], best = null, bestScore = 0;
    try { all = sectionGames('all'); } catch(e){ all = []; }
    for (var i = 0; i < all.length; i++){
      var it = all[i];
      if (!it || !it.art) continue;
      var src = String(it.go || '');
      var r = /launch\('([A-Za-z0-9_]+)'/.exec(src);
      var lid = r ? r[1] : '';
      /* a card that picks its game at run time (launch(BILLIARDS_3D ? 'billiards3d' : …))
         still names the id, so the banner gets its real art instead of an empty band */
      if (!lid && src.indexOf("'" + id + "'") >= 0) lid = id;
      var sc = 0;
      if (lid === id) sc = 100;
      else if (lid && (lid.indexOf(id) === 0 || id.indexOf(lid) === 0)) sc = 70;
      if (nm && it.name && it.name === nm) sc = Math.max(sc, 90);
      if (sc > bestScore){ bestScore = sc; best = it.art; }
    }
    if (best) return best;
    try { if (GAME_INTRO_ART && GAME_INTRO_ART[id]) return GAME_INTRO_ART[id]; } catch(e){}
    return 'assets/bg2-green-900x1600.jpg';
  }
  /* ---- the middle of the game's page: its real settings and its own shop ----
     nothing here is decoration: every settings card writes a key the engine already
     reads, and every shop card is a real item the server sells. */
  var TARGET_OPTS = {
    g2048: [
      { v:512,  n:'512',  d:'أسهل' },
      { v:1024, n:'1024', d:'متوسط' },
      { v:2048, n:'2048', d:'الهدف الكامل' }
    ]
  };
  var ROUNDS_OPTS = {
    rps: [
      { v:3, n:'3 جولات', d:'أسرع مباراة' },
      { v:5, n:'5 جولات', d:'متوسطة' },
      { v:7, n:'7 جولات', d:'مباراة طويلة' }
    ]
  };
  var ROUNDS_OPTS_W = null;
  var MOVES_OPTS = {
    candy: [
      { v:20, n:'20 حركة', d:'سريعة' },
      { v:30, n:'30 حركة', d:'متوسطة' },
      { v:40, n:'40 حركة', d:'طويلة' }
    ]
  };
  var SIZE_OPTS = {
    mines: [
      { v:8,  n:'8×8 · 10 ألغام',  d:'سريعة' },
      { v:10, n:'10×10 · 18 لغم',  d:'متوسطة' },
      { v:12, n:'12×12 · 28 لغم',  d:'صعبة' }
    ],
    blocks: [
      { v:8,  n:'8×8',  d:'الكلاسيك' },
      { v:9,  n:'9×9',  d:'مساحة أكبر' },
      { v:10, n:'10×10', d:'أصعب' }
    ]
  };
  var DIFF_OPTS = [
    { v:'easy',   n:'سهل',   d:'الخصم بيغلط أكتر' },
    { v:'medium', n:'متوسط', d:'المستوى العادي' },
    { v:'hard',   n:'صعب',   d:'الخصم بأقصى تركيز' }
  ];
  function entrySettings(id){
    var d = null;
    try { d = GOPTS_DEFAULTS[id] || null; } catch(e){ d = null; }
    var out = [];
    if (!d) return out;
    if ('difficulty' in d) out.push({ key:'difficulty', title:'الصعوبة', opts: DIFF_OPTS });
    if ('target' in d){
      var TO = TARGET_OPTS[id] || [
        { v:50,  n:'مباراة قصيرة', d:'أول 50 نقطة' },
        { v:100, n:'مباراة كاملة', d:'أول 100 نقطة' }
      ];
      out.push({ key:'target', title:'الهدف', opts: TO });
    }
    if ('moves' in d) out.push({ key:'moves', title:'عدد الحركات', opts: MOVES_OPTS[id] || [{ v:20, n:'20' }] });
    if ('size' in d) out.push({ key:'size', title:'حجم الشبكة', opts: SIZE_OPTS[id] || [{ v:8, n:'8×8' }] });
    if ('rounds' in d){
      var RO = ROUNDS_OPTS[id] || [
        { v:1, n:'جولة واحدة', d:'أسرع' },
        { v:3, n:'3 جولات',    d:'الأغلبية تكسب' }
      ];
      out.push({ key:'rounds', title:'عدد الجولات', opts: RO });
    }
    if (MODE_DEFS[id] && MODE_DEFS[id].length){
      out.push({ key:'mode', title:'نمط اللعب', opts: MODE_DEFS[id].map(function(m){
        return { v:m.v, n:m.n, d:m.d };
      })});
    }
    return out;
  }
  function entryHead(txt){
    return el('div','ge-h', txt);
  }
  function entryFill(id, g){
    var fill = el('div','ge-fill');
    var sets = entrySettings(id);
    if (sets.length) fill.appendChild(entryHead('إعدادات اللعبة'));
    sets.forEach(function(set){
      var row = el('div','ge-setrow');
      row.appendChild(el('span','ge-setl', set.title));
      var grid = el('div','ge-mgrid');
      grid.style.gridTemplateColumns = 'repeat(' + Math.min(set.opts.length, 3) + ',minmax(0,1fr))';
      var cur = null;
      try { cur = gopts(id)[set.key]; } catch(e){ cur = null; }
      set.opts.forEach(function(o){
        var b = el('button','ge-mcard' + (String(cur) === String(o.v) ? ' on' : ''));
        b.type = 'button';
        b.appendChild(el('b', null, o.n));
        if (o.d && set.key === 'mode') b.appendChild(el('span', null, o.d));
        b.addEventListener('click', function(){
          var patch = {};
          patch[set.key] = o.v;
          try { setGopts(id, patch); } catch(e){}
          try { CafeAudio.sfx('tap'); } catch(e){}
          var all = grid.querySelectorAll('.ge-mcard');
          for (var k = 0; k < all.length; k++) all[k].classList.remove('on');
          b.classList.add('on');
        });
        grid.appendChild(b);
      });
      row.appendChild(grid);
      fill.appendChild(row);
    });
    return fill;
  }
  var SHOP_SEED = [
    { key:'felt-emerald', name:'طاولة زمردي', price_coins:400, thumb:'th-emerald', img:'assets/cards/card-tarneeb.webp' },
    { key:'felt-night',   name:'طاولة ليلي',  price_coins:400, thumb:'th-night',   img:'assets/bg-a-wide.jpg' },
    { key:'cards-gold',   name:'ظهر ورق دهبي', price_coins:600, thumb:'th-cards',  img:'assets/cards/card-back.webp' }
  ];
  function fillGameShop(strip, id){
    var B = window.CafeBackend;
    function note(txt){ strip.innerHTML = ''; strip.appendChild(el('p','ge-shopnote', txt)); }
    function paint(items){
      strip.innerHTML = '';
      strip.classList.remove('ge-fit');
      var mine = items.filter(function(it){ return it.game === id; });
      if (!mine.length) mine = items.filter(function(it){ return !it.game; });
      if (!mine.length) mine = items.slice(0, 3);
      if (!mine.length){ seedPaint(); return; }
      mine.slice(0, 6).forEach(function(it){
        var card = el('div','ge-scard');
        try { card.appendChild(shopThumb(it)); } catch(e){}
        card.appendChild(el('div','ge-sname', it.name || it.key));
        var price = fmtNum(Number(it.price_coins) || 0);
        var act;
        if (it.owned){
          act = el('button','ge-sbuy own','عندك ✓');
          act.type = 'button'; act.disabled = true;
        } else {
          act = el('button','ge-sbuy','شراء · ' + price);
          act.type = 'button';
          var armed = 0, timer = null;
          act.addEventListener('click', function(){
            if (act.disabled) return;
            try { CafeAudio.sfx('tap'); } catch(e){}
            if (!armed){
              armed = 1;
              act.classList.add('arm');
              act.textContent = 'تأكيد؟';
              timer = setTimeout(function(){
                armed = 0; act.classList.remove('arm'); act.textContent = 'شراء · ' + price;
              }, 3000);
              return;
            }
            if (timer) clearTimeout(timer);
            armed = 0;
            act.classList.remove('arm');
            act.disabled = true;
            act.textContent = '...';
            if (!B || !B.buyItem){ act.disabled = false; act.textContent = 'شراء · ' + price; note('المتجر محتاج نت.'); return; }
            B.buyItem(it.key).then(function(r){
              if (r && r.ok === false) throw new Error(String(r.error || 'failed'));
              it.owned = true;
              act.classList.add('own');
              act.textContent = 'عندك ✓';
              try { refreshWallet(); } catch(e){}
              try { CafeAudio.sfx('win'); } catch(e){}
              try { notice('اتشرى ✓'); } catch(e){}
            }).catch(function(){
              act.disabled = false;
              act.textContent = 'شراء · ' + price;
              try { notice('الشراء ما تمش'); } catch(e){}
            });
          });
        }
        card.appendChild(act);
        strip.appendChild(card);
      });
    }
    function seedPaint(){
      strip.innerHTML = '';
      strip.classList.add('ge-fit');
      SHOP_SEED.forEach(function(it){
        var card = el('div','ge-scard');
        var th = el('div','sh-thumb sh-art');
        if (it.img){ var im=document.createElement('img'); im.src=it.img; im.alt=it.name; im.loading='lazy'; th.appendChild(im); }
        card.appendChild(th);
        card.appendChild(el('div','ge-sname', it.name));
        var act = el('button','ge-sbuy','افتح بـ ' + fmtNum(it.price_coins));
        act.type = 'button';
        act.addEventListener('click', function(){ try { notice('سجّل دخول الأول عشان تشتري من المتجر'); } catch(e){} });
        card.appendChild(act);
        strip.appendChild(card);
      });
    }
    if (!B || !B.signedIn || !B.signedIn()){ seedPaint(); return; }
    if (!B.shopItems){ seedPaint(); return; }
    note('بيتحمّل…');
    B.shopItems().then(function(r){ paint(((r && r.items) || [])); }).catch(function(){
      var cached = null;
      try { cached = store('cg.shop.v1'); } catch(e){ cached = null; }
      if (cached && cached.items && cached.items.length) paint(cached.items);
      else seedPaint();
    });
  }

  function openGameEntry(id, cab){
    try { closeOverlay(); } catch(e){}
    var g = null;
    try { g = GAMES.filter(function(x){ return x.id === id; })[0] || null; } catch(e){}
    if (!g || !g.name){ launch(id, cab, true); return; }
    /* a leftover page would sit invisible over the whole app and eat every tap */
    try { [].slice.call(document.querySelectorAll('.ge-root')).forEach(function(x){ if (x.parentNode) x.parentNode.removeChild(x); }); } catch(e){}
    var root = el('div','ge-root');
    root.setAttribute('dir','rtl');
    setTimeout(function(){
      try { if (root.parentNode && !root.classList.contains('ge-in')) root.parentNode.removeChild(root); } catch(e){}
    }, 600);

    var top = el('div','ge-top');
    var back = el('button','ge-back','›');
    back.type = 'button';
    back.setAttribute('aria-label','رجوع');
    back.addEventListener('click', function(){
      CafeAudio.sfx('tap');
      root.classList.add('ge-out');
      setTimeout(function(){ if (root.parentNode) root.parentNode.removeChild(root); }, 200);
    });
    top.appendChild(back);
    top.appendChild(el('span','ge-coins', fmtNum(Coins.balance()) + ' كوينز'));
    var buy = el('button','ge-buy','شراء كوينز');
    buy.type = 'button';
    buy.addEventListener('click', function(){ try { CafeAudio.sfx('tap'); } catch(e){} showCoins(); });
    top.appendChild(buy);
    top.appendChild(el('span','ge-ver','v' + BUILD_VERSION));
    root.appendChild(top);

    var _art = gameArtFor(id, g.name);
    var mid = el('div','ge-mid');
    var CARD_ENTRY = { baloot:1, concan:1, trix:1, tarneeb:1, tarneeb3d:1, baloot3d:1, concan3d:1, trix3d:1, sumo:1, sumo3d:1, hockey3d:1, pong3d:1, archery3d:1, race3d:1, songs3d:1, places3d:1, restaurant3d:1 };
    if (CARD_ENTRY[id]){
      /* كروت: البانر بيتغطى بصورة ترابيزة حقيقية بدل ما يبقى باند غامق فاضي */
      mid.style.backgroundImage = 'url("assets/bg-a-wide.jpg")';
      mid.style.backgroundSize = 'cover';
    } else {
      mid.style.backgroundImage = 'url("' + _art + '")';
    }
    /* picture and name are one block, so no space can open up between them */
    var heroWrap = el('div','ge-hero-wrap');
    heroWrap.appendChild(mid);
    var title = el('div','ge-title');
    title.appendChild(el('h2','ge-name', g.name));
    if (g.tagline) title.appendChild(el('p','ge-tag', g.tagline));
    heroWrap.appendChild(title);
    root.appendChild(heroWrap);
    /* the middle: the game's real settings, then its shop on its own row so the
       cards are never squeezed to a strip under the action bar */
    var shopWrap = el('div','ge-shopwrap');
    shopWrap.appendChild(entryHead('متجر اللعبة'));
    var strip = el('div','ge-shops');
    shopWrap.appendChild(strip);
    /* settings and shop side by side: the landscape width carries both, so neither the
       settings cards nor the shop cards get cut off by the action bar */
    var midRow = el('div','ge-two');
    var fillEl = entryFill(id, g);
    if (fillEl.childNodes.length){ midRow.appendChild(fillEl); midRow.appendChild(shopWrap); }
    else { midRow.classList.add('ge-two-solo'); midRow.appendChild(shopWrap); }
    root.appendChild(midRow);
    fillGameShop(strip, id);

    var bot = el('div','ge-bot');
    /* the table colour: four swatches, the same choice the settings sheet offers, so the
       page carries something real to do before the game starts */
    try {
      var curTable = (gopts(id).table) || 'green';
      var trow = el('div','ge-tables');
      trow.appendChild(el('span','ge-lbl','لون الطاولة'));
      var sw = el('div','ge-sw');
      TABLES.forEach(function(tb){
        var b = el('button','ge-tab ge-tab-' + tb.id + (curTable === tb.id ? ' on' : ''));
        b.type = 'button';
        b.setAttribute('aria-label', tb.label);
        b.addEventListener('click', function(){
          try { setGopts(id, { table: tb.id }); } catch(e){}
          try { CafeAudio.sfx('tap'); } catch(e){}
          var all = sw.querySelectorAll('.ge-tab');
          for (var k = 0; k < all.length; k++) all[k].classList.remove('on');
          b.classList.add('on');
        });
        sw.appendChild(b);
      });
      trow.appendChild(sw);
      bot.appendChild(trow);
    } catch(e){}

    /* الوضع ومبلغ اللعب على نفس شاشة الدخول: اللاعب يختار وبيدوس «العب» على طول */
    var COIN_MODE_GAMES = { roulette:1 };
    var geNote = null;
    function geSay(txt){
      if (!geNote){
        geNote = el('div','ge-note');
        geNote.style.cssText = 'margin:8px 2px 0;padding:9px 12px;border-radius:12px;text-align:center;font:900 13px Tajawal,sans-serif;line-height:1.6;color:#FFE9C9;background:linear-gradient(180deg,rgba(120,40,40,.9),rgba(70,16,16,.9));border:1px solid rgba(255,170,120,.45)';
        bot.appendChild(geNote);
      }
      geNote.textContent = txt || '';
      geNote.style.display = txt ? 'block' : 'none';
    }
    function geSignedIn(){ try { return !!(window.CafeBackend && CafeBackend.signedIn && CafeBackend.signedIn()); } catch(e){ return false; } }
    if (COIN_MODE_GAMES[id]){
      var modeNow = geSignedIn() ? 'coins' : 'practice';
      try { var _m = gopts(id).mode; if (_m === 'coins' || _m === 'practice') modeNow = _m; } catch(e){}
      var mrow = el('div','ge-setrow');
      mrow.appendChild(el('span','ge-setl','الوضع'));
      var mgrid = el('div','ge-mgrid');
      mgrid.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
      var mbtns = {};
      [['coins','كوينز', geSignedIn() ? 'من رصيدك' : 'سجّل دخول الأول'],
       ['practice','تدريب','بدون كوينز']].forEach(function(o){
        var mb = el('button','ge-mcard' + (modeNow === o[0] ? ' on' : ''));
        mb.type = 'button';
        mb.appendChild(el('b', null, o[1]));
        mb.appendChild(el('span', null, o[2]));
        if (o[0] === 'coins' && !geSignedIn()) mb.style.opacity = '.55';
        mb.addEventListener('click', function(){
          try { CafeAudio.sfx('tap'); } catch(e){}
          if (o[0] === 'coins' && !geSignedIn()){ geSay('سجّل دخول الأول عشان تلعب بالكوينز. تقدر تلعب تدريب دلوقتي.'); return; }
          modeNow = o[0];
          try { setGopts(id, { mode: o[0] }); } catch(e){}
          for (var k in mbtns) mbtns[k].classList.remove('on');
          mb.classList.add('on');
          geSay('');
        });
        mbtns[o[0]] = mb;
        mgrid.appendChild(mb);
      });
      mrow.appendChild(mgrid);
      bot.appendChild(mrow);

      var srow2 = el('div','ge-setrow');
      srow2.appendChild(el('span','ge-setl','مبلغ اللعب'));
      var sgrid = el('div','ge-mgrid');
      var ladder = [50,100,200,500];
      var curStake = stakeCurrent();
      if (ladder.indexOf(curStake) < 0) ladder.push(curStake);
      sgrid.style.gridTemplateColumns = 'repeat(' + ladder.length + ',minmax(0,1fr))';
      var sbtns = [];
      ladder.forEach(function(v){
        var sb = el('button','ge-mcard' + (v === curStake ? ' on' : ''));
        sb.type = 'button';
        sb.appendChild(el('b', null, fmtNum(v)));
        sb.addEventListener('click', function(){
          try { CafeAudio.sfx('tap'); } catch(e){}
          try { store(STAKE_KEY, String(v)); } catch(e){}
          sbtns.forEach(function(x){ x.classList.remove('on'); });
          sb.classList.add('on');
          curStake = v;
          geSay('');
        });
        sbtns.push(sb);
        sgrid.appendChild(sb);
      });
      srow2.appendChild(sgrid);
      bot.appendChild(srow2);
    }
    if (!COIN_MODE_GAMES[id]){
      var stakeRow = el('div','ge-stake');
      stakeRow.appendChild(el('span','ge-stake-l','قيمة الدخول'));
      stakeRow.appendChild(el('b','ge-stake-v', fmtNum(stakeCurrent()) + ' كوينز'));
      var change = el('button','ge-stake-b','تغيير');
      change.type = 'button';
      change.addEventListener('click', function(){
        try { CafeAudio.sfx('tap'); } catch(e){}
        try { showGameOptions({ game: id }); } catch(e){}
      });
      stakeRow.appendChild(change);
      bot.appendChild(stakeRow);
    }

    var acts = el('div','ge-acts');
    var play = el('button','ge-play','العب');
    play.type = 'button';
    play.addEventListener('click', function(){
      try { CafeAudio.sfx('tap'); } catch(e){}
      /* الكوينز مسار فلوس: لو الرصيد مش كفاية نقولها بصراحة بدل ما اللعبة تسقط في التدريب */
      if (COIN_MODE_GAMES[id]){
        var md = 'practice';
        try { md = gopts(id).mode || md; } catch(e){}
        if (md === 'coins'){
          if (!geSignedIn()){ geSay('سجّل دخول عشان تلعب بالكوينز.'); return; }
          var balNow = 0; try { balNow = Number(Coins.balance()) || 0; } catch(e){ balNow = 0; }
          var stNow = stakeCurrent();
          if (balNow < stNow){
            geSay('معندكش كوينز كافية — الرصيد ' + fmtNum(balNow) + ' ومبلغ اللعب ' + fmtNum(stNow) + '. قلّل المبلغ أو العب تدريب.');
            return;
          }
        }
      }
      /* محمد ٧:٢٧م: صفحة الدخول كانت تفضل فوق اللعبة ثواني — بتتشال فورًا واللعبة تفتح على طول */
      try { if (root.parentNode) root.parentNode.removeChild(root); } catch(e){}
      launch(id, cab, true);
    });
    var shop = el('button','ge-shop','المتجر');
    shop.type = 'button';
    shop.addEventListener('click', function(){ try { CafeAudio.sfx('tap'); } catch(e){} showStore(); });
    acts.appendChild(play);
    acts.appendChild(shop);
    bot.appendChild(acts);
    root.appendChild(bot);

    document.body.appendChild(root);
    requestAnimationFrame(function(){ root.classList.add('ge-in'); });
  }

  function launch(id, cab, skipMode){
    /* the game's own page first: its picture, name, modes, stake and play button */
    if (!skipMode){ openGameEntry(id, cab); return; }
    /* the play style first, then the table. The sheet is opened from this same tap, and
       the game opens after the sheet has finished closing: opening it from inside the
       sheet's own callback left the lobby on top of the game. */
    if (MODE_DEFS[id] && !skipMode){
      var _self = id, _cab = cab;
      try {
        pickMode(_self, function(){
          var g = GAMES.filter(function(x){ return x.id === _self; })[0] || null;
          if (!g){ notice('اللعبة دي لسه بتتحمّل'); return; }
          if (_cab && window.SlotsGame) window.SlotsGame.pick(_cab);
          setTimeout(function(){ openGame(g); }, 280);
        });
        return;
      } catch(e){ if (window.CafeWarn) CafeWarn('mode sheet', e); }
    }
    if (id === 'fishing'){ CafeAudio.sfx('tap'); openFishSlot(); return; }
    var g = GAMES.filter(function(x){ return x.id === id; })[0] || null;
    if (!g){ notice('اللعبة دي لسه بتتحمّل'); return; }
    if (cab && window.SlotsGame) window.SlotsGame.pick(cab);
    openGame(g);
  }
  /* a handle for the automated checks: the same path a card tap takes, minus the tap */
  try { window.__cafeLaunch = function(id){ launch(id, null, true); }; } catch(e){}

  /* every game sits in one section only; the fifth door repeats them all */
  function sectionGames(key){
    var tables = [
      { name:'دومينو', art:'assets/cards/card-domino.webp', go:function(){ launch('domino'); } },
      { name:'لودو', art:'assets/cards/card-ludo.webp', go:function(){ launch('ludo3d'); } },
      { name:'إكس أو', art:'assets/cards/card-xo-3d.png', go:function(){ launch('xo3d'); } },
      { name:'الذاكرة', art:'assets/cards/card-memory-3d.png', go:function(){ launch('memory'); } },
      { name:'الذاكرة 3D', art:'assets/cards/card-memory-3d.png', go:function(){ launch('memory3d'); } },
      { name:'بلياردو', art:'assets/cards/card-billiards.webp', go:function(){ launch(BILLIARDS_3D ? 'billiards3d' : 'billiards'); } },
      { name:'شطرنج', art:'assets/cards/card-chess-3d.png', go:function(){ launch('chess3d'); } },
      { name:'سلم وتعبان', art:'assets/cards/card-snakeladder.webp', go:function(){ launch('snakeladder'); } },
      { name:'سلم وتعبان 3D', art:'assets/cards/card-snakeladder.webp', go:function(){ launch('snakeladder3d'); } },
      /* محمد ٧:١٦م: باكجامون 3D بتفضل على ٠٪ (شاشة سودة) — الكارت بيفتح نسخة 2D اللي بتشتغل */
      { name:'باكجامون', art:'assets/cards/card-backgammon.webp', go:function(){ launch('backgammon'); } },
      { name:'داما', art:'assets/draughts/board-field.webp', go:function(){ launch('draughts3d'); } },
      { name:'سودوكو 3D', art:'assets/cards/card-sudoku.webp', go:function(){ launch('sudoku3d'); } },
      { name:'أربعة في صف 3D', art:'assets/cards/card-fourline.webp', go:function(){ launch('fourline3d'); } },
      { name:'ريفيرسي', art:'assets/cards/card-reversi.webp', go:function(){ launch('reversi3d'); } }
    ];
    /* the slot machines are gone from the app (owner's decision, 26 dec): the eleven
       machines, the wheel cabinet and their art. the section below stays empty so the
       door hides itself instead of opening on nothing. */
    var slots = [];
    var mini = [
      { name:'2048', art:'assets/cards/card-2048.png', go:function(){ launch('g2048'); } },
      { name:'بلوك بلاست', art:'assets/cards/card-blocks.png', go:function(){ launch('blocks'); } },
      { name:'مطابقة الحلويات', art:'assets/cards/card-candy.webp', go:function(){ launch('candy'); } },
      { name:'كاسحة الألغام', art:'assets/cards/card-mines.webp', go:function(){ launch('mines'); } },
      { name:'سيمون', art:'assets/cards/card-simon.webp', go:function(){ launch('simon'); } },
      { name:'بازل صور', art:'assets/cards/card-puzzle.webp', go:function(){ launch('puzzle'); } },
      { name:'انزلاق المربعات', art:'assets/cards/card-slide.webp', go:function(){ launch('slide'); } },
      { name:'توصيل الأنابيب', art:'assets/cards/card-pipes.webp', go:function(){ launch('pipes'); } },
      { name:'ترتيب الأرقام', art:'assets/cards/card-numbers.webp', go:function(){ launch('numbers'); } },
      { name:'تحدي الأوزان', art:'assets/cards/card-weights.webp', go:function(){ launch('weights'); } },
      { name:'حجر ورقة مقص', art:'assets/cards/card-rps.png', go:function(){ launch('rps'); } },
      { name:'ترتيب العناصر', art:'assets/items/honey.webp', go:function(){ launch('goods'); } },
      { name:'ترتيب العناصر 3D', art:'assets/items/honey.webp', go:function(){ launch('goods3d'); } },
      { name:'البالونات', art:'assets/cards/card-balloons.webp', go:function(){ launch('balloons'); } },
      { name:'البالونات 3D', art:'assets/cards/card-balloons.webp', go:function(){ launch('balloons3d'); } },
      { name:'ما جونغ 3D', art:'assets/cards/card-mahjong.webp', go:function(){ launch('mahjong3d'); } },
      { name:'السومو الصيني', art:'assets/cards/card-sumo.svg', go:function(){ launch('sumo3d'); } },
      { name:'هوكي الطاولة', art:'assets/bg-a-wide.jpg', go:function(){ launch('hockey3d'); } },
      { name:'تنس طاولة', art:'assets/bg-a-wide.jpg', go:function(){ launch('pong3d'); } },
      { name:'الرماية بالسهام', art:'assets/bg-a-wide.jpg', go:function(){ launch('archery3d'); } },
      { name:'سباق سيارات', art:'assets/bg-a-wide.jpg', go:function(){ launch('race3d'); } },
      { name:'تخمين الأغاني', art:'assets/bg-a-wide.jpg', go:function(){ launch('songs3d'); } },
      { name:'خمّن المكان', art:'assets/bg-a-wide.jpg', go:function(){ launch('places3d'); } },
      { name:'إدارة مطعم', art:'assets/bg-a-wide.jpg', go:function(){ launch('restaurant3d'); } },
      { name:'روليت', art:'assets/cards/card-roulette.webp', go:function(){ launch('roulette'); } },
      { name:'الكوبايات', art:'assets/cards/card-cups.webp', go:function(){ launch('cups'); } },
      { name:'الكوبايات 3D', art:'assets/cards/card-cups.webp', go:function(){ launch('cups3d'); } },
      { name:'عجلة الفواكه', art:'assets/cards/card-fruitwheel.webp', go:function(){ launch('fruitwheel'); } },
      { name:'كورة الألوان 3D', art:'assets/cards/card-ballsort.webp', go:function(){ launch('ballsort3d'); } },
      { name:'بلاك جاك', art:'assets/cards/card-blackjack.webp', go:function(){ launch('blackjack'); } },
      { name:'باكارات', art:'assets/cards/card-baccarat.webp', go:function(){ launch('baccarat'); } },
      { name:'الصاروخ', soon:true, art:'assets/cards/card-rocket.webp' }
    ];
    var cards = [
      { name:'أونو', art:'assets/cards/card-uno.webp', go:function(){ launch('uno'); } },
      { name:'سوليتير', art:'assets/cards/card-solitaire.webp', go:function(){ launch('solitaire'); } },
      { name:'طرنيب', art:'assets/cards/card-tarneeb.webp', go:function(){ launch('tarneeb3d'); } },
      { name:'بلوت', art:'assets/cards/card-baloot.svg', go:function(){ launch('baloot3d'); } },
      { name:'كونكان', art:'assets/cards/card-concan.svg', go:function(){ launch('concan3d'); } },
      { name:'تريكس', art:'assets/cards/card-trix.svg', go:function(){ launch('trix3d'); } },
      { name:'ورق الخدش', art:'assets/cards/card-scratch.webp', go:function(){ launch('scratch'); } }
    ];
    /* the slot tab shows only the machines that are switched on, plus the two cabinets
       the owner kept: the modern one and the wheel */
    var slotsShown = slots.filter(function(it){
      var m = /launch\('slots','(\w+)'\)/.exec(String(it.go || ''));
      if (m) return slotsTabOn(m[1]);
      var g = /launch\('(\w+)'\)/.exec(String(it.go || ''));
      if (g) return slotsTabOn(g[1] === 'fruitwheel' ? 'wheel' : g[1]);
      return true;
    });
    if (SLOTS_ENABLED && slotsTabOn('modern') && !slotsShown.some(function(it){ return it.name === 'ألعاب حديثة'; })){
      slotsShown.push({ name:'ألعاب حديثة', art:'assets/cards/card-sweets.png', go:function(){ launch('slots','sweets'); } });
    }
    if (SLOTS_ENABLED && slotsTabOn('wheel') && !slotsShown.some(function(it){ return it.name === 'عجلة الحظ'; })){
      slotsShown.push({ name:'عجلة الحظ', art:'assets/cards/card-fruitwheel.webp', go:function(){ launch('wheelluck'); } });
    }
    /* words, quiz, arcade and management fill up as their games land: until then
       they are empty and their door is hidden, never shown empty */
    var words = [
      { name:'كلمة السر', art:'assets/cards/card-wordle.webp', go:function(){ launch('wordle'); } },
      { name:'فك الحروف', art:'assets/cards/card-anagram.webp', go:function(){ launch('anagram'); } },
      { name:'وصل الكلمات', art:'assets/cards/card-wordsearch.webp', go:function(){ launch('wordsearch'); } },
      { name:'تخمين الحروف', art:'assets/cards/card-hangman.webp', go:function(){ launch('hangman'); } },
      { name:'سرعة الكلمات', art:'assets/cards/card-wordspeed.webp', go:function(){ launch('wordspeed'); } },
      { name:'مقاطع الكلمات', art:'assets/cards/card-syllables.webp', go:function(){ launch('syllables'); } }
    ];
    var quiz = [
      { name:'صح ولا غلط', art:'assets/cards/card-truefalse.webp', go:function(){ launch('truefalse'); } },
      { name:'من سيربح', art:'assets/cards/card-millionaire.webp', go:function(){ launch('millionaire'); } },
      { name:'خمّن الصورة', art:'assets/cards/card-guesspic.webp', go:function(){ launch('guesspic'); } },
      { name:'العواصم', art:'assets/cards/card-capitals.webp', go:function(){ launch('capitals'); } },
      { name:'تخمين العلم', art:'assets/cards/card-flags.webp', go:function(){ launch('flags'); } },
      { name:'تخمين العملة', art:'assets/cards/card-currency.webp', go:function(){ launch('currency'); } },
      { name:'المعلومات العامة', art:'assets/cards/card-general.webp', go:function(){ launch('general'); } },
      { name:'مسابقة دينية', art:'assets/cards/card-deeny.webp', go:function(){ launch('deeny'); } },
      { name:'تخمين الحيوان', art:'assets/cards/card-animals.webp', go:function(){ launch('animals'); } },
      { name:'من أنا', art:'assets/cards/card-who.webp', go:function(){ launch('who'); } },
      { name:'كلمة في دقيقة', art:'assets/cards/card-wordminute.webp', go:function(){ launch('wordminute'); } },
      { name:'لعبة الحروف', art:'assets/cards/card-huruf.webp', go:function(){ launch('huruf'); } },
      { name:'الجاسوس', art:'assets/cards/card-spy.webp', go:function(){ launch('spy'); } },
      { name:'الفرق بين الصورتين', art:'assets/cards/card-spot.webp', go:function(){ launch('spot'); } },
      { name:'سلسلة الكلمات', art:'assets/cards/card-chain.webp', go:function(){ launch('chain'); } },
      { name:'كلمات كراش', art:'assets/cards/card-krush.webp', go:function(){ launch('krush'); } },
      { name:'وصلة', art:'assets/cards/card-wasl.webp', go:function(){ launch('wasl'); } }
    ];
    var arcade = [
      { name:'ضربات الترجيح', art:'assets/cards/card-penalty.webp', go:function(){ launch('penalty'); } },
      { name:'دارت', art:'assets/cards/card-darts.webp', go:function(){ launch('darts'); } },
      { name:'بولينج', art:'assets/cards/card-bowling.webp', go:function(){ launch('bowling'); } },
      { name:'الثعبان', art:'assets/cards/card-snake.webp', go:function(){ launch('snake'); } },
      { name:'شد الحبل', art:'assets/cards/card-tug.webp', go:function(){ launch('tug'); } }
    ], manage = [];
    if (key === 'tables') return tables;
    if (key === 'slots') return slotsShown;
    if (key === 'mini') return mini;
    if (key === 'cards') return cards;
    if (key === 'words') return words;
    if (key === 'quiz') return quiz;
    if (key === 'arcade') return arcade;
    if (key === 'manage') return manage;
    /* the everything door carries every single game, the slot machines included. the two
       extra slot entries are the same games as cards that are already here, so they are
       left out of this one list only - nothing is dropped from its own section */
    var seen = {}, out = [];
    tables.concat(slotsShown, mini, cards, words, quiz, arcade, manage).forEach(function(g){
      if (g.name === 'ألعاب حديثة' || g.name === 'عجلة الحظ') return;
      if (seen[g.name]) return;
      seen[g.name] = 1; out.push(g);
    });
    return out;
  }

  function paintSection(){
    /* the home screen: one wide banner on top, then a regular grid of game cards,
       four to a row, every card the same size, so the page reads in one look */
    row.innerHTML = '';
    row.className = 'lb-secs lb-grid';
    var heroSec = SECTIONS[0];
    var hero = el('button','lb-hero');
    hero.type = 'button';
    hero.style.backgroundImage = 'url("assets/lobby/hero-games.png")';
    hero.style.backgroundPosition = 'center 46%';
    hero.setAttribute('aria-label', heroSec.name);
    var heroIn = el('span','lb-hero-in');
    var heroTxt = el('span','lb-hero-txt');
    var lg = document.createElement('img');
    lg.className = 'lb-hero-logo'; lg.src = 'assets/store/logo/logo-horizontal.png'; lg.alt = 'Money Cafe Games';
    heroTxt.appendChild(lg);
    heroTxt.appendChild(el('span','lb-hero-name', heroSec.name));
    var liveTables = sectionGames('tables').filter(function(g){ return !g.soon; }).length;
    heroTxt.appendChild(el('span','lb-hero-sub', fmtNum(liveTables) + ' لعبة على الطاولة · العب مع أصحابك'));
    heroIn.appendChild(heroTxt);
    heroIn.appendChild(el('span','lb-hero-go','العب دلوقتي'));
    hero.appendChild(heroIn);
    hero.addEventListener('click', function(){ CafeAudio.sfx('tap'); showSectionLobby(heroSec); });
    row.appendChild(hero);

    /* the doors of the other families, as small equal chips, so nothing is lost */
    var chips = el('div','lb-chips');
    SECTIONS.filter(function(sec){ return sec.key !== 'slots' || SLOTS_ENABLED; })
      .filter(function(sec){ return sec.key === 'all' || sectionGames(sec.key).length > 0; })
      .forEach(function(sec, si){
      var c = el('button','lb-chip' + (si === 0 ? ' on' : ''), sec.name);
      c.type = 'button';
      c.addEventListener('click', function(){ CafeAudio.sfx('tap'); showSectionLobby(sec); });
      chips.appendChild(c);
    });
    row.appendChild(chips);

    /* the home screen is divided by family, each family with its own heading, so the
       page reads as sections instead of one long undivided list */
    var groups = el('div','lb-groups');
    var drawn = {};
    SECTIONS.forEach(function(sec){
      if (sec.key === 'all') return;
      if (sec.key === 'slots' && !SLOTS_ENABLED) return;
      var list = sectionGames(sec.key).filter(function(g){ return !g.soon; });
      if (!list.length) return;
      var head = el('div','lb-group-h');
      head.appendChild(el('span','lb-group-t', sec.name));
      head.appendChild(el('span','lb-group-c', fmtNum(list.length)));
      groups.appendChild(head);
      var grid = el('div','lb-gamegrid');
      list.forEach(function(g){
        if (drawn[g.name]) return;
        drawn[g.name] = 1;
        grid.appendChild(gameCard(g));
      });
      groups.appendChild(grid);
    });
    row.appendChild(groups);
  }

  /* one game card: the whole picture, the name on a soft shadow under it */
  function gameCard(g){
    var c = el('button','lb-gcard');
    c.type = 'button';
    if (g.art) c.style.backgroundImage = 'url("' + g.art + '")';
    c.setAttribute('aria-label', g.name);
    if (g.art){
      var art = document.createElement('img');
      art.className = 'lb-gcard-art'; art.src = g.art; art.alt = '';
      c.appendChild(art);
    }
    var plate = el('span','lb-gcard-plate');
    plate.appendChild(el('span','lb-gcard-name', g.name));
    c.appendChild(plate);
    c.addEventListener('click', function(){
      CafeAudio.sfx('tap');
      if (g.go) g.go();
    });
    return c;
  }

  /* the five seconds that open a section: its own art, its name, and the same red
     bar the app and the games use. tapping it skips the wait. */
  function sectionIntro(sec, done){
    var layer = el('div','sec-intro');
    layer.style.backgroundImage = 'url("' + sec.art + '")';
    layer.setAttribute('dir','rtl');
    var inner = el('div','sec-intro-in');
    inner.appendChild(el('div','sec-intro-kicker','قسم'));
    inner.appendChild(el('div','sec-intro-name', sec.name));
    var bar = el('div','cg-gintro-bar');
    var fill = el('div','cg-gintro-fill');
    var pct = el('div','cg-gintro-pct','0%');
    bar.appendChild(fill); bar.appendChild(pct);
    inner.appendChild(bar);
    layer.appendChild(inner);
    document.body.appendChild(layer);
    var DUR = 5, t0 = Date.now(), closed = false;
    function finish(){
      if (closed) return; closed = true;
      layer.classList.add('out');
      setTimeout(function(){
        if (layer.parentNode) layer.parentNode.removeChild(layer);
        if (done) done();
      }, 260);
    }
    function tick(){
      if (closed) return;
      var t = Math.min(DUR, (Date.now() - t0) / 1000);
      var pc = Math.round(t / DUR * 100);
      fill.style.width = pc + '%';
      pct.textContent = pc + '%';
      if (pc >= 100){ finish(); return; }
      setTimeout(tick, 80);
    }
    layer.addEventListener('click', finish);
    setTimeout(tick, 80);
  }

  /* a section's own intro plays once per session: opening the same tab again should
     not cost another five seconds */
  var SECTION_INTRO_DONE = {};
  function showSectionLobby(sec){
    if (!sec) return;
    if (SECTION_INTRO_DONE[sec.key]){ openSectionScreen(sec); return; }
    SECTION_INTRO_DONE[sec.key] = 1;
    sectionIntro(sec, function(){ openSectionScreen(sec); });
  }

  /* the section's own full screen: its art blurred behind, its name above, its games
     paging sideways with real space between them */
  /* every section gets its own loop: the table games section the café table bed, the
     mini games their own light one, the slots floor its bed, cards the cards bed */
  var SECTION_MUSIC = { tables:'table', mini:'table', cards:'cards', slots:'slots' };
  /* one layout for the family screens, injected as the last stylesheet so no earlier
     rule can win: a grid of square picture cards that scrolls, with the name plate
     pinned to the bottom of every card */
  var SEC_GRID_CSS = [
    '.sec-screen .sec-row{display:flex !important;flex-wrap:wrap !important;align-items:flex-start !important;',
    'justify-content:flex-start !important;gap:10px !important;overflow-y:auto !important;overflow-x:hidden !important;',
    'height:auto !important;padding:2px 0 12px !important;scroll-snap-type:none !important}',
    '.sec-screen .sec-card{position:relative !important;flex:0 0 calc(50% - 5px) !important;width:auto !important;',
    'height:auto !important;min-height:0 !important;aspect-ratio:1/1 !important;border-radius:16px !important;',
    '@media (min-width:620px){.sec-screen .sec-card{flex:0 0 calc(33.333% - 7px) !important}}',
    'overflow:hidden !important;background-size:cover !important;background-repeat:no-repeat !important;',
    'background-position:center !important;background-color:#0c1310 !important}',
    '.sec-screen .sec-card-plate{position:absolute !important;left:0 !important;right:0 !important;bottom:0 !important;',
    'height:auto !important;min-height:40px !important;display:flex !important;align-items:flex-end !important;',
    'justify-content:space-between !important;gap:6px !important;padding:0 8px 6px !important;z-index:6 !important;',
    'background:linear-gradient(180deg,rgba(6,9,14,0) 0%,rgba(5,7,11,.90) 40%,rgba(4,6,10,.98) 100%) !important}',
    '.sec-screen .sec-card-name{display:-webkit-box !important;font-size:13px !important;line-height:1.15 !important;',
    'color:#FFF3D2 !important;text-shadow:0 2px 6px rgba(0,0,0,.95) !important;',
    '-webkit-line-clamp:2 !important;-webkit-box-orient:vertical !important;overflow:hidden !important;',
    'white-space:normal !important}',
    '.sec-screen .sec-card-go{display:inline-flex !important;align-items:center !important;justify-content:center !important}'
  ].join('');
  var SEC_CSS_DONE = false;
  function ensureSectionCss(){
    if (SEC_CSS_DONE) return;
    SEC_CSS_DONE = true;
    try {
      var st = document.createElement('style');
      st.id = 'sec-grid-fix';
      st.appendChild(document.createTextNode(SEC_GRID_CSS));
      document.head.appendChild(st);
    } catch(e){}
  }
  function openSectionScreen(sec){
    ensureSectionCss();
    CUR_SECTION = sec;
    try { LAST_SECTION = sec; window.LAST_SECTION = sec; } catch(e){}
    try { var _sm = SECTION_MUSIC[sec && sec.key]; if (_sm && window.CafeAudio) CafeAudio.playTrack(_sm); } catch(e){}
    window.CafeOpenSection = openSectionScreen;
    var scr = el('div','sec-screen sec-' + sec.key);
    scr.setAttribute('dir','rtl');
    scr.style.setProperty('--sacc', SECTION_ACCENT[sec.key] || '#F3C56A');
    var bg = el('div','sec-bg');
    bg.style.setProperty('--art', 'url("' + (sec.artP || sec.art) + '")');
    scr.appendChild(bg);
    scr.appendChild(el('div','sec-veil'));
    var head = el('div','sec-head');
    var back = el('button','sec-back','›');
    back.setAttribute('aria-label','رجوع للرئيسية');
    back.addEventListener('click', function(){
      CafeAudio.sfx('tap');
      try { dropGameBar(); } catch(e){}
      CUR_SECTION = null;
      try { lobbyMusic(); } catch(e){}
      scr.classList.remove('in'); scr.classList.add('out');
      setTimeout(function(){ if (scr.parentNode) scr.parentNode.removeChild(scr); }, 240);
    });
    var hrow = el('div','sec-hrow');
    hrow.appendChild(back);
    /* the section wears the lobby's own header: mark, balance and the buy button, so a
       player never has to go home to top up */
    var mark = el('span','sec-logo');
    mark.innerHTML = LOGO_MARK;
    mark.setAttribute('role','img');
    mark.setAttribute('aria-label', t('app.title'));
    hrow.appendChild(mark);
    var coins = el('span','sec-coins', fmtNum(Coins.balance()) + ' كوينز');
    hrow.appendChild(coins);
    var buy = el('button','sec-buy','شراء كوينز');
    buy.addEventListener('click', function(){ try { CafeAudio.sfx('tap'); } catch(e){} showCoins(); });
    hrow.appendChild(buy);
    /* the build number rides in every section header too, so a screenshot always says
       which build it came from */
    hrow.appendChild(el('span','sec-ver','v' + BUILD_VERSION));
    head.appendChild(hrow);
    /* the section's name is the second line of the header itself, so nothing can ever
       cover it */
    var titleRow = el('div','sec-titlerow');
    var secTitle = el('h2','sec-title', sec.name);
    secTitle.style.textAlign = 'center';
    secTitle.style.width = 'auto';
    secTitle.style.margin = '0 auto';
    secTitle.style.direction = 'rtl';
    titleRow.appendChild(secTitle);
    head.appendChild(titleRow);
    scr.appendChild(head);
    var body = el('div','sec-body');
    /* the section carries its own footer bar (sec-foot); a second floating bar on top
       of it was cutting the icons in half */
    body.style.paddingBottom = '8px';
    var games = sectionGames(sec.key);
    if (!games.length){
      body.appendChild(el('p','sec-empty','القسم ده لسه بيتجهّز.'));
    } else {
      var rowEl = el('div','sec-row');
      /* the ones that are not playable yet sit at the end of the row, never between
         two games a player can actually open */
      games = games.slice().sort(function(a,b){ return (a.soon?1:0) - (b.soon?1:0); });
      var cols = sec.key === 'all' ? 3 : (sec.key === 'mini' ? 3 : 2);
      var oddLast = games.length % cols !== 0;
      games.forEach(function(g, gi){
        var spanAll = oddLast && gi === games.length - 1 && games.length > 1;
        var c = el('button','sec-card' + (g.soon ? ' soon' : '') + (g.art ? '' : ' no-art') + (spanAll ? ' span-all' : ''));
        c.type = 'button';
        if (g.art) c.style.backgroundImage = 'url("' + g.art + '")';
        if (g.soonArt){
          var sa = document.createElement('img');
          sa.className = 'sec-soon-art'; sa.src = g.soonArt; sa.alt = '';
          c.appendChild(sa);
        }
        c.setAttribute('aria-label', g.name);
        var plate = el('span','sec-card-plate');
        plate.appendChild(el('span','sec-card-name', g.name));
        /* a soon card carries its «قريباً» badge on the art; a second one in the plate
           said the same thing twice */
        if (!g.soon) plate.appendChild(el('span','sec-card-go', 'العب'));
        c.appendChild(plate);
        c.addEventListener('click', function(){
          CafeAudio.sfx('tap');
          if (g.soon){ notice(g.name + ' جاية قريب.'); return; }
          /* the game opens over the lobby: the section screen must step out of the way
             first, or it stays on top and the player sees the lobby instead of the game */
          scr.classList.remove('in'); scr.classList.add('out');
          setTimeout(function(){ if (scr.parentNode) scr.parentNode.removeChild(scr); }, 180);
          setTimeout(function(){ if (g.go) g.go(); }, 210);
        });
        rowEl.appendChild(c);
      });
      body.appendChild(rowEl);
    }
    scr.appendChild(body);
    try { if (window.CafeHomeFoot) scr.appendChild(window.CafeHomeFoot(true)); }
    catch(e){ try { if (window.CafeWarn) CafeWarn('section foot failed', e); } catch(e2){} }
    document.body.appendChild(scr);
    requestAnimationFrame(function(){ scr.classList.add('in'); });
  }

  /* one screen per subscription plan: the same header, the same footer bar and the
     same metal language as the sections, so a plan is a place in the app, not a
     popup. switching plans stays on this screen; back returns where the player came
     from. */
  /* a date the player reads, latin digits, day/month/year */
  function planDate(v){
    try {
      var d = new Date(v);
      if (isNaN(d.getTime())) return String(v);
      var dd = String(d.getDate()), mm = String(d.getMonth() + 1);
      return dd + '/' + mm + '/' + d.getFullYear();
    } catch(e){ return String(v || ''); }
  }
  function openPlanScreen(key){
    var plan = PLAN_SCREENS[0];
    for (var pi = 0; pi < PLAN_SCREENS.length; pi++) if (PLAN_SCREENS[pi].key === key) plan = PLAN_SCREENS[pi];
    var scr = el('div','sec-screen sec-plan');
    scr.setAttribute('dir','rtl');
    scr.style.setProperty('--sacc', '#F3C56A');
    var bg = el('div','sec-bg');
    bg.style.setProperty('--art','url("assets/bg2-green-900x1600.jpg")');
    scr.appendChild(bg);
    scr.appendChild(el('div','sec-veil'));
    var head = el('div','sec-head');
    var back = el('button','sec-back','›');
    back.setAttribute('aria-label','رجوع');
    back.addEventListener('click', function(){
      CafeAudio.sfx('tap');
      scr.classList.remove('in'); scr.classList.add('out');
      setTimeout(function(){ if (scr.parentNode) scr.parentNode.removeChild(scr); }, 240);
    });
    var hrow = el('div','sec-hrow');
    hrow.appendChild(back);
    var mark = el('span','sec-logo');
    mark.innerHTML = LOGO_MARK;
    mark.setAttribute('role','img');
    mark.setAttribute('aria-label', t('app.title'));
    hrow.appendChild(mark);
    hrow.appendChild(el('span','sec-coins', fmtNum(Coins.balance()) + ' كوينز'));
    var buyc = el('button','sec-buy','شراء كوينز');
    buyc.addEventListener('click', function(){ try { CafeAudio.sfx('tap'); } catch(e){} showCoins(); });
    hrow.appendChild(buyc);
    hrow.appendChild(el('span','sec-ver','v' + BUILD_VERSION));
    head.appendChild(hrow);
    var titleRow = el('div','sec-titlerow');
    var tt = el('h2','sec-title','باقة ' + plan.name);
    tt.style.textAlign = 'center'; tt.style.width = 'auto'; tt.style.margin = '0 auto'; tt.style.direction = 'rtl';
    titleRow.appendChild(tt);
    head.appendChild(titleRow);
    scr.appendChild(head);

    var body = el('div','sec-body');
    if (!plan.hidden){
    var sw = el('div','plan-switch');
    PLAN_SCREENS.forEach(function(pl){
      if (pl.hidden) return;
      var chip = el('button','plan-chip' + (pl.key === plan.key ? ' on' : ''));
      chip.type = 'button';
      /* at 30px the full badge turns into a grey smudge, so the tab wears the metal
         itself: a disc and a star, the same four metals as the badges below */
      chip.appendChild(el('i','m-' + pl.metal, '★'));
      chip.appendChild(el('span', null, pl.name));
      chip.addEventListener('click', function(){
        CafeAudio.sfx('tap');
        if (pl.key === plan.key) return;
        scr.classList.remove('in'); scr.classList.add('out');
        setTimeout(function(){ if (scr.parentNode) scr.parentNode.removeChild(scr); }, 200);
        setTimeout(function(){ openPlanScreen(pl.key); }, 210);
      });
      sw.appendChild(chip);
    });
    body.appendChild(sw);
    }

    var card = el('div','plan-card' + (plan.hidden ? ' plan-card-tight' : ''));
    if (plan.badge){
      var badge = document.createElement('img');
      badge.className = 'plan-badge'; badge.src = plan.badge; badge.alt = plan.name;
      card.appendChild(badge);
    } else {
      /* no badge art for this one yet: the app's own crown in a gold ring, never a
         borrowed or invented picture */
      var emb = el('div','plan-emblem');
      emb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#3A2708" stroke-width="1.7" stroke-linejoin="round">'
        + '<path d="M4 17h16M4 17l-1.4-8.4 4.9 3.2L12 5.6l4.5 6.2 4.9-3.2L20 17"/>'
        + '<path d="M4.6 20h14.8" stroke-width="1.4"/></svg>';
      card.appendChild(emb);
    }
    card.appendChild(el('h3','plan-name', plan.name));
    /* where the player stands: the plan's own record when the server has one, and
       «مش مشترك» when it has none. no subscription has been sold yet, so today every
       account reads the plain line */
    var pl0 = {};
    try { pl0 = (window.CafeBackend && CafeBackend.state && CafeBackend.state().player) || {}; } catch(e){ pl0 = {}; }
    var subKey = pl0.sub_plan || pl0.plan_key || '';
    var subUntil = pl0.sub_until || pl0.plan_until || '';
    var stt = el('div','plan-status' + (subKey === plan.key ? ' on' : ''));
    stt.appendChild(el('span', null, subKey === plan.key
      ? ('اشتراكك الحالي' + (subUntil ? ' — بينتهي في ' + planDate(subUntil) : ''))
      : 'مش مشترك في باقة'));
    card.appendChild(stt);
    var price = el('div','plan-price');
    price.appendChild(el('b', null, fmtNum(plan.egp)));
    price.appendChild(el('small', null, 'جنيه'));
    card.appendChild(price);
    /* one string, not two spans: the number has to come first in the reading order,
       and two flex items flipped it round so it read «كوينز كل يوم 200» */
    var daily = el('div','plan-daily');
    if (!plan.daily) daily.style.display = 'none';
    daily.style.direction = 'rtl';
    var dailyB = el('b', null, fmtNum(plan.daily));
    daily.appendChild(dailyB);
    daily.appendChild(document.createTextNode('\u00A0كوينز كل يوم'));
    card.appendChild(daily);
    if (plan.perks.length){
      var split = el('div','plan-split');
      split.appendChild(el('b', null, ''));
      split.appendChild(el('span', null, 'اللي بتاخده'));
      split.appendChild(el('b', null, ''));
      card.appendChild(split);
    }
    var perks = el('div','plan-perks');
    if (!plan.perks.length) perks.appendChild(el('div','plan-perk','مزايا الباس بتتحدد من صاحب التطبيق'));
    plan.perks.forEach(function(txt){
      var row = el('div','plan-perk');
      row.appendChild(el('i', null, '✓'));
      row.appendChild(el('span', null, txt));
      perks.appendChild(row);
    });
    card.appendChild(perks);
    var buyB = el('button','plan-buy','اشترك في ' + plan.name);
    buyB.type = 'button';
    buyB.addEventListener('click', function(){
      CafeAudio.sfx('tap');
      /* money gate: this button never charges. it opens the coin wallet, and the
         top-up request there is reviewed before anything is activated */
      notice('باقة ' + plan.name + ' · ' + fmtNum(plan.egp) + ' جنيه — الطلب بيتعمل من محفظة الكوينز وبيتراجع قبل التفعيل.');
      showCoins();
    });
    card.appendChild(buyB);
    var coinB = el('button','plan-coin','شراء كوينز من المحفظة');
    coinB.type = 'button';
    coinB.addEventListener('click', function(){ CafeAudio.sfx('tap'); showCoins(); });
    card.appendChild(coinB);
    card.appendChild(el('p','plan-note','الكوينز جوه اللعبة بس: ملهاش سحب ولا فلوس، ومش بتتنقل بين اللاعبين.'));
    body.appendChild(card);
    scr.appendChild(body);
    try { if (window.CafeHomeFoot) scr.appendChild(window.CafeHomeFoot(true)); } catch(e){}
    document.body.appendChild(scr);
    requestAnimationFrame(function(){ scr.classList.add('in'); });
  }
  window.CafeOpenPlan = openPlanScreen;
  try { window.CafeOpenWallet = showCoins; window.CafeBuild = BUILD_VERSION;
    window.CafeBalance = function(){ try { return Coins.balance(); } catch(e){ return 0; } }; } catch(e){}

  function setSection(name){
    LB_SECTION = name;
    var tabs = h.querySelectorAll('.lb-sect');
    for (var i = 0; i < tabs.length; i++){
      var on = tabs[i].getAttribute('data-sect') === name;
      if (on) tabs[i].classList.add('on'); else tabs[i].classList.remove('on');
    }
    paintSection();
    setTimeout(updateArrows, 0);
  }
  var stage = el('div','lb-stage');
  var wrap = el('div','lb-rowwrap');
  wrap.appendChild(row);

  var prevB = el('button','lb-arrow prev','\u2039');
  var nextB = el('button','lb-arrow next','\u203A');
  function scrollRow(dir){
    var step = Math.max(180, Math.round(row.clientWidth * 0.5));
    row.scrollBy({ left: dir * step, behavior: 'smooth' });
  }
  prevB.addEventListener('click', function(){ CafeAudio.sfx('tap'); scrollRow(-1); });
  nextB.addEventListener('click', function(){ CafeAudio.sfx('tap'); scrollRow(1); });
  wrap.appendChild(prevB); wrap.appendChild(nextB);

  function secByKey(k){
    for (var i = 0; i < SECTIONS.length; i++){ if (SECTIONS[i].key === k) return SECTIONS[i]; }
    return SECTIONS[0];
  }
  var rail = el('div','lb-rail');
  var RAIL = [
    { label:'الألعاب', sect:'tables',   svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.6"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.6"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6"/></svg>', fn:function(){ showSectionLobby(secByKey('tables')); } },
    { label:'السلوتس', sect:'slots', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M9 4v16M15 4v16"/><circle cx="6" cy="9" r="1.1"/><circle cx="12" cy="9" r="1.1"/><circle cx="18" cy="9" r="1.1"/></svg>', fn:function(){ showSectionLobby(secByKey('slots')); } },
    { label:'الورق', sect:'cards', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9.5 8.5c0 1.2 1 1.8 2.5 2.8 1.5-1 2.5-1.6 2.5-2.8a1.6 1.6 0 0 0-2.5-1.3 1.6 1.6 0 0 0-2.5 1.3Z"/></svg>', fn:function(){ showSectionLobby(secByKey('cards')); } },
    { label:'المصغرة', sect:'mini', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 7h8M8 11h3M13 11h3M8 15h3M13 15h3"/></svg>', fn:function(){ showSectionLobby(secByKey('mini')); } },
    { label:'الباقات', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 8h16v12H4z"/><path d="M2 8h20v3H2zM12 8v12"/></svg>', fn:function(){ showVipShelf(); } },
    { label:'العضوية', svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6"/></svg>', fn:function(){ showMyItems(); } }
  ];
  RAIL.filter(function(item){ return item.sect !== 'slots' || SLOTS_ENABLED; }).forEach(function(item, ri){
    var rb = el('button','lb-railtab' + (ri === 0 ? ' on' : '') + (item.sect ? ' lb-sect' : ''));
    if (item.sect) rb.setAttribute('data-sect', item.sect);
    rb.innerHTML = item.svg;
    rb.appendChild(el('span', null, item.label));
    rb.addEventListener('click', function(){ CafeAudio.sfx('tap'); item.fn(); });
    rail.appendChild(rb);
  });
  stage.appendChild(rail);
  stage.appendChild(wrap);

  function updateArrows(){
    var over = row.scrollWidth - row.clientWidth > 8;
    prevB.style.display = over ? 'grid' : 'none';
    nextB.style.display = over ? 'grid' : 'none';
  }

  paintSection();
  h.appendChild(stage);
  setTimeout(updateArrows, 30);

  /* the strip under the cards: the two doors that need a picture to be noticed */
  var promo = el('div','lb-promo');
  [{ lab:'الصندوق اليومي', sub:'كوينز كل يوم', art:'assets/art/coins/coins_box_512.png',
     go:function(){ CafeAudio.sfx('tap'); try { Coins.claimDaily(); } catch(e){ try { Coins.claimDaily(); } catch(e2){} } } },
   { lab:'عجلة الحظ', sub:'لفّة كل يوم', art:'assets/cards/card-roulette.webp',
     go:function(){ CafeAudio.sfx('tap'); launch('wheelluck'); } }]
  .forEach(function(it){
    var b = el('button','lb-promo-card');
    var im = document.createElement('img');
    im.src = it.art; im.alt = ''; im.className = 'lb-promo-art';
    b.appendChild(im);
    var tx = el('span','lb-promo-tx');
    tx.appendChild(el('b', null, it.lab));
    tx.appendChild(el('i', null, it.sub));
    b.appendChild(tx);
    b.addEventListener('click', it.go);
    promo.appendChild(b);
  });
  /* the two doors sit under the hero, inside the scrolling list: appended to the
     hero they were laid out past the lobby box and landed under the bottom bar */
  var promoHost = document.querySelector('.cafe-lobby .lb-groups');
  if (promoHost) promoHost.insertBefore(promo, promoHost.firstChild); else h.appendChild(promo);

  /* the bottom strip is drawn, not typed: each door is a tile with its own mark
     inside it, so the word sits in the shape instead of floating on the bar */
  function footIcon(key){
    var g = document.createElementNS('http://www.w3.org/2000/svg','svg');
    g.setAttribute('viewBox','0 0 24 24');
    g.setAttribute('class','lb-fico');
    g.setAttribute('aria-hidden','true');
    g.innerHTML = FOOT_SVG[key] || FOOT_SVG.coin;
    return g;
  }
  var soon = function(what){ return function(){ notice(what + ' قريباً جداً.'); }; };
  h.appendChild(buildHomeFoot());
}

/* the same gold bar the home carries, so a section lobby is never a dead end */
function buildHomeFoot(compact){
  var foot = el('div', compact ? 'lb-foot sec-foot' : 'lb-foot');
  /* the lobby bar is its own row: the home bar is a grid inside the lobby shell, and
     reusing its class inside a section screen stacked the buttons in a column. the
     compact bar carries its own geometry so the cascade cannot reshape it */
  if (compact){
    foot.style.cssText = 'display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:4px;height:56px;'
      + 'flex:0 0 auto;padding:0 6px;overflow:hidden;scrollbar-width:none;'
      + 'background:linear-gradient(180deg,rgba(20,13,5,.92),rgba(10,6,2,.96));'
      + 'border-top:1px solid rgba(246,214,138,.28)';
  }
  /* the owner sent a 3D gold icon set: every bar shows the picture, not a line icon */
  /* every bar item gets its own picture. the 3D set has no language, no complaint and
     no second gift, so those three keep the gold line icon instead of repeating a
     picture that already stands for something else */
  var FOOT_IMG = { settings:'support', store:'shop', coin:'coins', crown:'vip', mail:'messages',
    daily:'daily', trophy:'happy', friends:'chat', wheel:'wheel' };
  var fico = function(key){
    var img = FOOT_IMG[key];
    if (img){
      var i = document.createElement('img');
      i.src = 'assets/icons3d/' + img + '.png';
      i.alt = ''; i.className = 'cafe-3d-ico'; i.setAttribute('aria-hidden','true');
      return i;
    }
    var g = document.createElementNS('http://www.w3.org/2000/svg','svg');
    g.setAttribute('viewBox','0 0 24 24'); g.setAttribute('class','lb-fico'); g.setAttribute('aria-hidden','true');
    g.innerHTML = FOOT_SVG[key] || FOOT_SVG.coin; return g;
  };
  var soonF = function(what){ return function(){ notice(what + ' قريباً جداً.'); }; };
  /* a section bar carries the six the player needs from inside a section and no more:
     twelve at sixty pixels each ran off the screen and cut the first icon in half */
  (compact ? [['الإعدادات', function(){ showGameOptions({}); }, 'settings'],
   ['المتجر', function(){ showStore(); }, 'store'],
   ['العضوية', function(){ showVipShelf(); }, 'crown'],
   ['الرسائل', function(){ showInbox(); }, 'mail'],
   ['الصندوق اليومي', function(){ try { Coins.claimDaily(); } catch(e){ try { Coins.claimDaily(); } catch(e2){} } }, 'daily'],
   ['البطولات', soonF('البطولات'), 'trophy']]
  : [['الإعدادات', function(){ showGameOptions({}); }, 'settings'],
   ['المتجر', function(){ showStore(); }, 'store'],
   ['شراء كوينز', function(){ showCoins(); }, 'coin'],
   ['العضوية', function(){ showVipShelf(); }, 'crown'],
   ['الرسائل', function(){ showInbox(); }, 'mail'],
   ['الصندوق اليومي', function(){ try { Coins.claimDaily(); } catch(e){ try { Coins.claimDaily(); } catch(e2){} } }, 'daily'],
   ['البطولات', soonF('البطولات'), 'trophy'],
   ['الأصدقاء', function(){ showProfile(); }, 'friends'],
   ['الهدايا', soonF('الهدايا'), 'gift'],
   ['عجلة الحظ', soonF('عجلة الحظ'), 'wheel'],
   ['اللغة', function(){ setLang(LANG === 'ar' ? 'en' : 'ar'); }, 'globe'],
   ['الشكوى', function(){ showComplaints(); }, 'complaint']])
  .forEach(function(row3){
    var b = el('button','lb-fbtn');
    if (compact) b.style.cssText = 'flex:0 0 auto;width:52px;height:46px;display:flex;flex-direction:column;'
      + 'align-items:center;justify-content:center;gap:2px;padding:2px;border-radius:10px;'
      + 'background:rgba(10,7,4,.74);border:1px solid rgba(246,214,138,.3);color:#F6E3B4';
    var ic = fico(row3[2]);
    if (compact) ic.style.cssText = ic.tagName === 'IMG'
      ? 'width:18px;height:18px;flex:0 0 auto;object-fit:contain;filter:drop-shadow(0 2px 3px rgba(0,0,0,.6))'
      : 'width:16px;height:16px;flex:0 0 auto;fill:none;stroke:#F3C56A;'
      + 'stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round';
    b.appendChild(ic);
    var lab = el('span','lb-flab', row3[0]);
    if (compact) lab.style.cssText = 'font:800 8.5px/1 Tajawal,Cairo,system-ui,sans-serif;color:#F6E3B4';
    b.appendChild(lab);
    b.addEventListener('click', function(){ CafeAudio.sfx('tap'); row3[1](); });
    foot.appendChild(b);
  });
  return foot;
}
try { window.CafeHomeFoot = buildHomeFoot; } catch(e){}

/* the section a game was opened from: leaving the game goes back there, and only
   the home itself is the root */
var CUR_SECTION = null;
var LAST_SECTION = null;

/* the gold bar icons, at module scope so the section lobbies can build the same bar */
var FOOT_SVG = {
  settings:'<circle cx="12" cy="12" r="3.1"/><path d="M19.1 13.6a7.6 7.6 0 0 0 0-3.2l1.9-1.4-1.9-3.2-2.2.9a7.4 7.4 0 0 0-2.8-1.6L13.8 3h-3.6l-.3 2.1a7.4 7.4 0 0 0-2.8 1.6l-2.2-.9L3 9l1.9 1.4a7.6 7.6 0 0 0 0 3.2L3 15l1.9 3.2 2.2-.9a7.4 7.4 0 0 0 2.8 1.6l.3 2.1h3.6l.3-2.1a7.4 7.4 0 0 0 2.8-1.6l2.2.9L21 15l-1.9-1.4Z"/>',
  store:'<path d="M4 9h16l-1.2-4.2a1 1 0 0 0-1-.8H6.2a1 1 0 0 0-1 .8L4 9Z"/><path d="M5 9v9a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9"/><path d="M9.5 19v-5h5v5"/>',
  coin:'<ellipse cx="12" cy="7.6" rx="6.4" ry="2.7"/><path d="M5.6 7.6v3.9c0 1.5 2.9 2.7 6.4 2.7s6.4-1.2 6.4-2.7V7.6"/><path d="M5.6 11.5v3.9c0 1.5 2.9 2.7 6.4 2.7s6.4-1.2 6.4-2.7v-3.9"/>',
  crown:'<path d="M4 17.5h16"/><path d="M4.6 17.5 3 7.4l4.9 3.3L12 4.8l4.1 5.9L21 7.4l-1.6 10.1"/>',
  mail:'<rect x="3.4" y="5.6" width="17.2" height="12.8" rx="2.2"/><path d="m4 7.2 8 5.8 8-5.8"/>',
  daily:'<rect x="3.6" y="8.4" width="16.8" height="11.6" rx="2"/><path d="M3.6 12.2h16.8"/><path d="M12 8.4V20"/><path d="M12 8.4S10.7 4.6 8.6 4.6a1.9 1.9 0 0 0 0 3.8H12Zm0 0s1.3-3.8 3.4-3.8a1.9 1.9 0 0 1 0 3.8H12Z"/>',
  trophy:'<path d="M8.2 4h7.6v3.6a3.8 3.8 0 0 1-7.6 0V4Z"/><path d="M8.2 5.6H5.6V7a2.9 2.9 0 0 0 2.9 2.9"/><path d="M15.8 5.6h2.6V7a2.9 2.9 0 0 1-2.9 2.9"/><path d="M12 11.4v4.1"/><path d="M10 15.5h4l.6 4.5h-5.2l.6-4.5Z"/><path d="M8.4 20h7.2"/>',
  friends:'<circle cx="9.2" cy="9" r="3"/><path d="M3.7 19a5.5 5.5 0 0 1 11 0"/><path d="M16.2 6.3a3 3 0 0 1 0 5.5"/><path d="M17.7 19a5.5 5.5 0 0 0-2.1-4.3"/>',
  gift:'<path d="M4.2 12.2h15.6v6.9a1.2 1.2 0 0 1-1.2 1.2H5.4a1.2 1.2 0 0 1-1.2-1.2v-6.9Z"/><path d="M2.8 8.6h18.4v3.6H2.8z"/><path d="M12 8.6v11.7"/><path d="M12 8.6S10.8 4.7 8.8 4.7a1.9 1.9 0 0 0 0 3.9H12Zm0 0s1.2-3.9 3.2-3.9a1.9 1.9 0 0 1 0 3.9H12Z"/>',
  wheel:'<circle cx="12" cy="12" r="8.4"/><path d="M12 3.6v16.8M3.6 12h16.8M6.1 6.1l11.8 11.8M17.9 6.1 6.1 17.9"/><circle cx="12" cy="12" r="2.3"/>',
  globe:'<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/><path d="M12 3.6c2.4 2.4 3.6 5.3 3.6 8.4s-1.2 6-3.6 8.4c-2.4-2.4-3.6-5.3-3.6-8.4S9.6 6 12 3.6Z"/>',
  complaint:'<path d="M20.4 12.2a7.6 7.6 0 0 1-8.1 7.5 8.3 8.3 0 0 1-3.1-.8L4.1 20.4l1.5-4.4a7.4 7.4 0 0 1-1-3.8A7.6 7.6 0 0 1 12.4 4.6a7.6 7.6 0 0 1 8 7.6Z"/><path d="M12.4 8.7v3.9"/><path d="M12.4 15.4h.01"/>'
};

function renderHome(){
  if (typeof renderLobbyHome === 'function'){ renderLobbyHome(); return; }
  var h = S.homeEl;
  h.innerHTML = '';
  var head = el('div','cafe-head');
  var prof = Profile.current() || { name: 'لاعب القهوة', avatar: '☕', id: '' };
  var user = el('button','cafe-user');
  var photo = null;
  try { photo = (window.CafeBackend && window.CafeBackend.playerPhoto && window.CafeBackend.playerPhoto()) || prof.avatarUrl || null; } catch(e){ photo = null; }
  var avn;
  if (photo){
    avn = el('div','cafe-ava has-img');
    var pim = document.createElement('img'); pim.className = 'ava-img'; pim.alt = ''; pim.src = photo;
    avn.appendChild(pim);
  } else {
    avn = avatarNode(prof.avatar, 'cafe-ava', 'chip');
  }
  user.appendChild(avn);
  var who = el('div');
  who.appendChild(el('b', null, prof.name));
  who.appendChild(el('span', null, String(prof.id)));
  user.appendChild(who);
  user.addEventListener('click', showProfile);
  head.appendChild(user);
  var mute = el('button','cafe-icon cafe-sound');
  mute.setAttribute('aria-label','الصوت');
  S.soundBtn = mute;
  paintSoundIcon();
  mute.addEventListener('click', function(){ CafeAudio.unlock(); showSoundSheet(); });
  var verChip = el('span','cafe-ver','v' + BUILD_VERSION);
  head.appendChild(verChip);
  var mail = el('button','cafe-icon cafe-mail');
  mail.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.2 16.2v-4.7a5.8 5.8 0 0 1 11.6 0v4.7l1.5 2.2H4.7z"/><path d="M10 19.6a2 2 0 0 0 4 0"/></svg>';
  mail.setAttribute('aria-label','الإشعارات');
  S.mailBtn = mail;
  S.mailBadge = el('span','cafe-mail-badge','0');
  S.mailBadge.style.display = 'none';
  mail.appendChild(S.mailBadge);
  mail.addEventListener('click', function(){ CafeAudio.sfx('tap'); showInbox(); });
  head.appendChild(mail);
  refreshMailBadge();
  head.appendChild(mute);
  var gear = el('button','cafe-icon');
  gear.innerHTML = ICO.gear;
  gear.setAttribute('aria-label','الإعدادات');
  S.gearDot = el('span','cafe-gear-dot','');
  S.gearDot.style.display = changelogUnseen() ? 'block' : 'none';
  gear.appendChild(S.gearDot);
  gear.addEventListener('click', showSettings);
  head.appendChild(gear);
  h.appendChild(head);

  var wallet = el('button','cafe-wallet');
  var wl = el('div','cafe-wallet-left');
  var ci = el('span'); ci.innerHTML = ICO.coin; wl.appendChild(ci);
  S.walletNum = el('span','cafe-wallet-num', fmtNum(Coins.balance()));
  wl.appendChild(S.walletNum);
  wallet.appendChild(wl);
  if (!variantIsPlay()) wallet.appendChild(el('span','cafe-wallet-cta', t('home.topup')));
  wallet.addEventListener('click', showCoins);
  h.appendChild(wallet);

  var pracBtn = el('button','cafe-practice-toggle','');
  function paintPractice(){
    pracBtn.classList.toggle('on', practiceOn());
    pracBtn.textContent = practiceOn() ? 'وضع التدريب مفعّل · كل الألعاب من غير كوينز' : 'وضع التدريب: العب من غير كوينز';
  }
  paintPractice();
  pracBtn.addEventListener('click', function(){
    setPractice(!practiceOn());
    paintPractice();
    notice(practiceOn() ? 'التدريب اتفعّل: مفيش دخول ومفيش مكافأة' : 'التدريب اتقفل: رجعت للعب بالكوينز');
  });
  h.appendChild(pracBtn);
  refreshPracticeBadge();

  renderHomeGrid(h);

  var lastId = lastGameId(), lastDef = null, li;
  for (li=0; li<GAMES.length; li++) if (GAMES[li].id === lastId) lastDef = GAMES[li];
  if (lastDef){
    var again = el('button','cafe-again');
    var agIco = el('span','cafe-again-ico');
    agIco.innerHTML = (typeof lastDef.icon === 'string' && lastDef.icon.indexOf('<') === 0)
      ? lastDef.icon
      : '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
    again.appendChild(agIco);
    var agBody = el('span','cafe-again-body');
    agBody.appendChild(el('b', null, 'العب تاني'));
    agBody.appendChild(el('small', null, lastDef.name + ' · نفس آخر وضع لعبت بيه'));
    again.appendChild(agBody);
    again.appendChild(el('span','cafe-again-go','‹'));
    again.addEventListener('click', function(){ CafeAudio.sfx('tap'); playAgain(); });
    h.appendChild(again);
  }
  h.appendChild(el('div','cafe-foot', t('home.footer')));
  h.appendChild(el('div','cafe-build','v' + BUILD_VERSION));
  /* the wallet is the server's number: refresh it on every home open so a stale
     stored value can never sit in front of a player */
  if (window.CafeBackend && window.CafeBackend.signedIn()){
    window.CafeBackend.me(true).then(function(){ refreshWallet(); }).catch(function(){});
  }
}

function screenIn(node){
  if (!node) return;
  node.classList.remove('cafe-screen-in');
  void node.offsetWidth;
  node.classList.add('cafe-screen-in');
}

function backHome(){
  try {
    var a0 = CafeAudio.state();
    if (!a0.muted && !a0.musicOff){ CafeAudio.unlock(); lobbyMusic(); }
  } catch(e){}
  if (S.current && S.current.destroy) { try { S.current.destroy(); } catch(e){} }
  S.current = null;
  clearTimeout(S.gameDog);
  dropExitButton();
  dropGameBar();
  closeOverlay();
  S.hostEl.innerHTML = '';
  S.hostEl.style.display = 'none';
  try{document.body.classList.remove('in-game')}catch(e){}
  S.homeEl.style.display = 'flex';
  S.gameId = null;
  if (Profile.current()) renderHome(); else renderAuth();
  screenIn(S.homeEl);
  /* one step back, not two: the player returns to the section they came through,
     even if the live CUR_SECTION was lost while the game was mounted */
  try {
    var _sec = CUR_SECTION || LAST_SECTION || (window.LAST_SECTION || null);
    if (_sec && window.CafeOpenSection){
      setTimeout(function(){ try { window.CafeOpenSection(_sec); } catch(e){} }, 90);
    }
  } catch(e){}
}

var LAST_GAME_KEY = 'cafe-last-game';
function lastGameId(){ try { return store(LAST_GAME_KEY) || null; } catch(e){ return null; } }
function setLastGame(id){ try { store(LAST_GAME_KEY, id); } catch(e){} }

/* One screen, two taps: mount the game the player played last and press its main
   mode for him. The cover is still there for anything else. */
function playAgain(){
  var id = lastGameId(), def = null, i;
  for (i=0;i<GAMES.length;i++) if (GAMES[i].id === id) def = GAMES[i];
  if (!def) return;
  openGame(def);
  setTimeout(function(){
    var b = S.hostEl.querySelector('.cv-mode.cv-primary') || S.hostEl.querySelector('.cv-mode');
    if (b) b.click();
  }, 80);
}

window.CafeGames = window.CafeGames || {};

/* the film that runs between the tap and the game. five seconds, the bar fills as it
   plays, and there is no way past it until it is full */
var GAME_INTRO = {
  domino:'videos/domino.mp4', ludo:'videos/ludo.mp4', xo:'videos/xo.mp4',
  memory:'videos/memory.mp4',
  roulette:'videos/roulette.mp4', cups:'videos/cups.mp4'
};
/* the still behind the film: the game's own art, so the space around the frame is
   the machine the player tapped and never a black bar */
var GAME_INTRO_ART = {
  domino:'assets/domino-surface.webp', ludo:'assets/ludo-board.webp', xo:'assets/xo-board.webp',
  memory:'assets/bg-b.jpg',
  roulette:'assets/cards/card-roulette.webp', cups:'assets/cards/card-cups.webp'
};
function playGameIntro(def, done){
  var src = GAME_INTRO[def && def.id];
  if (!src){ done(); return; }
  var layer = el('div','cg-gintro cg-gameintro');
  layer.setAttribute('dir','rtl');
  var bg = el('img','cg-gintro-bg'); bg.alt = '';
  bg.src = (GAME_INTRO_ART[def && def.id]) || src;
  layer.appendChild(bg);
  var v = document.createElement('video');
  v.className = 'cg-gintro-v'; v.src = src; v.muted = true; v.playsInline = true;
  v.setAttribute('playsinline',''); v.setAttribute('webkit-playsinline',''); v.preload = 'auto';
  var bar = el('div','cg-gintro-bar');
  var fill = el('div','cg-gintro-fill');
  var pct = el('div','cg-gintro-pct','0%');
  bar.appendChild(fill); bar.appendChild(pct);
  var cap = el('div','cg-gintro-cap','جار تحميل اللعبة');
  layer.appendChild(v); layer.appendChild(bar); layer.appendChild(cap);
  document.body.appendChild(layer);
  var DUR = 2.2, t0 = Date.now(), closed = false;
  setTimeout(function(){ finish(); }, 4000);   /* a stuck video can never hold the game */
  function finish(){
    if (closed) return; closed = true;
    try { v.pause(); } catch(e){}
    layer.classList.add('cg-gintro-out');
    setTimeout(function(){ if (layer.parentNode) layer.parentNode.removeChild(layer); done(); }, 260);
  }
  function tick(){
    if (closed) return;
    var t = Math.min(DUR, (Date.now() - t0) / 1000);
    var pc = Math.round(t / DUR * 100);
    fill.style.width = pc + '%';
    pct.textContent = pc + '%';
    if (pc >= 100){ finish(); return; }
    setTimeout(tick, 80);
  }
  function startFilm(){
    try {
      if (v.duration && isFinite(v.duration) && v.duration > 0){
        v.playbackRate = Math.max(0.4, Math.min(1, v.duration / DUR));
      }
      var pr = v.play(); if (pr && pr.catch) pr.catch(function(){});
    } catch(e){}
  }
  if (v.readyState >= 2) startFilm(); else v.addEventListener('loadeddata', startFilm, {once:true});
  /* the clock is the source of truth: a film that cannot start must not leave him on
     a black screen with a bar that never moves */
  setTimeout(tick, 80);
  setTimeout(function(){ try { if (v.paused) v.style.opacity = '0'; } catch(e){} }, 700);
}

/* the intro plays once per game per session. five seconds on every tap made a correct
   button feel like it opened nothing, so a repeat tap goes straight in. */
function openGame(def){
  try {
    if (def && S.seenIntro && S.seenIntro[def.id]){ openGameNow(def); return; }
  } catch(e){}
  if (def && GAME_INTRO[def.id] && !def._introBusy){
    def._introBusy = true;
    playGameIntro(def, function(){
      def._introBusy = false;
      try { S.seenIntro = S.seenIntro || {}; S.seenIntro[def.id] = true; } catch(e){}
      openGameNow(def);
    });
    return;
  }
  openGameNow(def);
}
/* which section a game belongs to: its own loop, never the same one for everything */
var SECTION_OF = {
  /* board games share the café table loop, card games the cards loop, the slots floor its own */
  domino:'table', ludo:'table', xo:'table', memory:'table', chess:'table', draughts:'table', draughts3d:'table', chess3d:'table', reversi3d:'table', xo3d:'table',
  backgammon:'table', reversi:'table', sudoku:'table', sudoku3d:'table', mahjong:'table', mahjong3d:'table', fourline:'table', fourline3d:'table',
  ballsort:'table', ballsort3d:'table', billiards:'table', billiards3d:'table', snakeladder:'table', snakeladder3d:'table',
  memory3d:'table', balloons:'table', balloons3d:'table', apples:'table', cups:'table', cups3d:'table', goods:'table', goods3d:'table',
  uno:'cards', solitaire:'cards', tarneeb:'cards', baccarat:'cards', blackjack:'cards',
  scratch:'cards', koutshina:'cards', koushina:'cards',
  slots:'slots', roulette:'slots', olympus:'slots', dragon:'slots', fruitwheel:'slots'
};
function sectionTrack(id){ return SECTION_OF[id] || null; }
/* back on the home screen the section loops stop and the lobby bed returns */
function lobbyMusic(){ try { if (window.CafeAudio){ CafeAudio.stopTrack(); CafeAudio.startMusic(); } } catch(e){} }
function openGameNow(def){
  /* a sheet left open on the lobby (the daily gift) sat on top of the board and ate
     every tap, so the game looked dead: close it before the game takes the screen */
  try { closeOverlay(); } catch(e){}
  /* a game opens over the lobby, never under a section: a second launch from a section
     left the section screen on top of the game, so the player saw the grid instead */
  try { var _ss = document.querySelectorAll('.sec-screen'); for (var _i=0;_i<_ss.length;_i++) _ss[_i].parentNode.removeChild(_ss[_i]); } catch(e){}
  try { CafeAudio.stopMusic(); } catch(e){}
  try { var tk = sectionTrack(def && def.id); if (tk) CafeAudio.playTrack(tk); } catch(e){}
  S.homeEl.style.display = 'none';
  S.hostEl.style.display = 'flex';
  try{document.body.classList.add('in-game')}catch(e){}
  S.hostEl.innerHTML = '';
  S.hostEl.style.setProperty('--acc', GAME_ACCENT[def.id] || '#F3C56A');
  S.gameId = def.id;
  /* the build number rides on every game too: a screenshot of any screen in the app
     can say which build it came from */
  /* رقم النسخة يظهر في وضع الاختبار بس (?test=1 أو ?perf=1) — مش للاعب */
  try {
    var _testMode = /[?&](test|perf|qa)=1/.test(location.search);
    if (_testMode){
      var _gv = el('span','game-ver','v' + BUILD_VERSION);
      _gv.setAttribute('dir','ltr');
      S.hostEl.appendChild(_gv);
    }
  } catch(e){}
  setLastGame(def.id);
  var ctx = {
    mode: (function(){ try { return gopts(def && def.id).mode || 'normal'; } catch(e){ return 'normal'; } })(),
    coins: Coins,
    stake: stakeCurrent(),
    settings: S.settings,
    onExit: backHome,
    openCoins: showCoins
  };
  /* a game that throws must never leave a dead screen: say it in Arabic and go home */
  try {
    S.current = def.mount(S.hostEl, ctx) || {};
  } catch (e) {
    try { console.error('game mount failed', def && def.id, e); } catch(x){}
    showGameError(def, e);
    return;
  }
  /* the game screen is opaque from its first frame: fading the whole host let the lobby
     show through the board for the first second, so the host stays solid and only the
     game's own content fades in */
  try { S.hostEl.style.background = '#0A2A20'; } catch(e){}
  var _fade = null;
  try {
    var _kids = S.hostEl.children;
    for (var _k=0; _k<_kids.length; _k++){
      if (!_kids[_k].classList || !_kids[_k].classList.contains('game-ver')){ _fade = _kids[_k]; break; }
    }
  } catch(e){}
  screenIn(_fade || S.hostEl);
  try { if (window.CafePlayerStats) CafePlayerStats.attach(S.hostEl, def && def.id); } catch(e){}
  refreshPracticeBadge();
  /* a section lobby carries the icon bar; the game takes it away with it */
  try { dropGameBar(); } catch(e){}
  mountExitButton(def);
  /* no icon bar inside a game: the player asked for the game's own buttons only, and
     the bar's space goes back to the board */
  gameWatchdog(def);
}

/* the one way out of every game: the same button, the same corner, always visible */

/* الانسحاب: تأكيد صريح، وبعدها الجولة تتحسب خسارة */
function confirmWithdraw(){
  var old = document.getElementById('cafe-wd');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var ov = el('div'); ov.id = 'cafe-wd';
  ov.style.cssText = 'position:fixed;inset:0;z-index:950;display:grid;place-items:center;background:rgba(4,10,30,.72);padding:20px;font-family:Tajawal,Cairo,sans-serif';
  var card = el('div');
  card.style.cssText = 'width:min(86vw,320px);border-radius:20px;padding:20px 16px;text-align:center;color:#fff;background:linear-gradient(180deg,#14533A,#0B3326);border:2px solid rgba(243,197,106,.55);box-shadow:0 22px 50px rgba(0,0,0,.6)';
  card.innerHTML = '<div style="font:900 17px Tajawal,sans-serif;color:#F3C56A;margin-bottom:6px">تنسحب من الجيم؟</div>' +
                   '<div style="font:700 12.5px Tajawal,sans-serif;line-height:1.7;color:#EFE2C4">الجولة هتتحسب <b style="color:#FF8A8A">خسارة</b> ومش هتكسب كوينز ولا نقاط منها.</div>';
  var row = el('div'); row.style.cssText = 'display:flex;gap:10px;margin-top:14px';
  var keep = el('button'); keep.textContent = 'أكمّل'; keep.style.cssText = 'flex:1 1 0;padding:12px 0;border-radius:14px;border:2px solid rgba(255,246,226,.85);background:linear-gradient(180deg,#F7E3AE,#E0B45C);color:#231A08;font:900 13px Tajawal,sans-serif;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.4)';
  var out = el('button'); out.textContent = 'أيوه، انسحاب'; out.style.cssText = 'flex:1 1 0;padding:12px 0;border-radius:14px;border:2px solid rgba(240,160,160,.5);background:linear-gradient(180deg,#8C2F2F,#521010);color:#FFE9E9;font:900 13px Tajawal,sans-serif;cursor:pointer;box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.35)';
  keep.onclick = function(){ ov.remove(); };
  out.onclick = function(){
    try { if (window.CafePlayerStats) CafePlayerStats.bump(false); } catch(e){}
    try { CafeAudio.sfx('lose'); } catch(e){}
    ov.remove(); backHome();
  };
  ov.addEventListener('click', function(e){ if (e.target === ov) ov.remove(); });
  row.appendChild(keep); row.appendChild(out);
  card.appendChild(row); ov.appendChild(card);
  document.body.appendChild(ov);
}

/* محمد ٥:٤٨ص: «انسحاب من الجميع» مالوش لازمة في لعبة لاعب واحد (ذاكرة، سودوكو،
   ٢٠٤٨، بازل...). في الألعاب دي الزرار الأحمر بيتشال ويفضل زرار رجوع هادي،
   عشان اللعبة متبقاش طريق مسدود. */
var TABLE_GAMES = { ludo:1, backgammon:1, domino:1, tarneeb:1, uno:1, billiards:1, billiards3d:1,
  reversi:1, reversi3d:1, xo:1, xo3d:1,
  baloot:1, concan:1, trix:1 };
function mountGameSound(){
  var old = document.getElementById('cafe-game-sound');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var b = el('button','cafe-game-sound');
  b.id = 'cafe-game-sound';
  b.setAttribute('aria-label','الصوت');
  var paint = function(){ var on = soundOn(); b.innerHTML = on ? '🔊' : '🔇'; b.classList.toggle('cafe-muted', !on); };
  paint();
  b.addEventListener('click', function(){
    try { CafeAudio.unlock(); } catch(e){}
    try { CafeAudio.sfx('tap'); } catch(e){}
    showSoundSheet();
    setTimeout(paint, 350); setTimeout(paint, 900);
  });
  document.body.appendChild(b);
}
function mountExitButton(def){
  try { var stale = document.getElementById('cafe-wd'); if (stale && stale.parentNode) stale.parentNode.removeChild(stale); } catch(e){}
  var old = document.getElementById('cafe-exit-btn');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  mountGameSound();
  var b = el('button','cafe-exit');
  b.id = 'cafe-exit-btn';
  var solo = !(def && TABLE_GAMES[def.id]);
  if (solo){
    b.className = 'cafe-exit cafe-exit-solo';
    b.setAttribute('aria-label','رجوع للقاعة');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H10"/><path d="M14.5 8l4 4-4 4"/><path d="M18.5 12H9"/></svg><span>رجوع</span>';
    b.addEventListener('click', function(){
      try { CafeAudio.sfx('tap'); } catch(e){}
      backHome();
    });
    document.body.appendChild(b);
    S.exitBtn = b;
    return;
  }
  b.setAttribute('aria-label','انسحاب');
  b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h3.5A2.5 2.5 0 0 1 20 6.5v11A2.5 2.5 0 0 1 17.5 20H14"/><path d="M9.5 8 5.5 12l4 4"/><path d="M5.5 12H15"/></svg><span>انسحاب</span>';
  b.addEventListener('click', function(){
    try { CafeAudio.sfx('tap'); } catch(e){}
    confirmWithdraw();
  });
  document.body.appendChild(b);
  S.exitBtn = b;
  /* online is its own door: it sits beside the exit on the games that have it */
  if (def && def.id === 'xo' && window.CafeOnline){
    var on = el('button','cafe-online-btn');
    on.id = 'cafe-online-btn';
    on.innerHTML = '<span class="cafe-on-dot"></span><span>أونلاين</span>';
    on.addEventListener('click', function(){
      try { CafeAudio.sfx('tap'); } catch(e){}
      try { window.CafeOnline.open(); } catch(e){}
    });
    document.body.appendChild(on);
    S.onlineBtn = on;
  }
}
/* the same gold bar the lobbies carry, icons only, so a game is never a dead end
   either. it takes its own 40px strip and the host gives that space back, so no game
   has to know the bar exists. */
function mountGameBar(){
  var old = document.getElementById('cafe-gbar');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var bar = el('div','cafe-gbar'); bar.id = 'cafe-gbar';
  var ico = function(key){
    var g = document.createElementNS('http://www.w3.org/2000/svg','svg');
    g.setAttribute('viewBox','0 0 24 24'); g.setAttribute('aria-hidden','true');
    g.innerHTML = FOOT_SVG[key] || FOOT_SVG.coin; return g;
  };
  var soonB = function(what){ return function(){ notice(what + ' قريباً جداً.'); }; };
  [['الإعدادات', function(){ showGameOptions({}); }, 'settings'],
   ['المتجر', function(){ showStore(); }, 'store'],
   ['شراء كوينز', function(){ showCoins(); }, 'coin'],
   ['العضوية', function(){ showVipShelf(); }, 'crown'],
   ['الرسائل', function(){ showInbox(); }, 'mail'],
   ['الصندوق اليومي', function(){ try { Coins.claimDaily(); } catch(e){} }, 'daily'],
   ['البطولات', soonB('البطولات'), 'trophy'],
   ['الأصدقاء', function(){ showProfile(); }, 'friends'],
   ['الهدايا', soonB('الهدايا'), 'gift'],
   ['عجلة الحظ', soonB('عجلة الحظ'), 'wheel'],
   ['اللغة', function(){ setLang(LANG === 'ar' ? 'en' : 'ar'); }, 'globe'],
   ['الشكوى', function(){ showComplaints(); }, 'complaint']]
  .forEach(function(row){
    var b = el('button','g-fbtn');
    b.setAttribute('aria-label', row[0]);
    b.appendChild(ico(row[2]));
    b.addEventListener('click', function(){ try { CafeAudio.sfx('tap'); } catch(e){} row[1](); });
    bar.appendChild(b);
  });
  document.body.appendChild(bar);
  if (S.hostEl) S.hostEl.style.marginBottom = '40px';
  return bar;
}
function dropGameBar(){
  var b = document.getElementById('cafe-gbar');
  if (b && b.parentNode) b.parentNode.removeChild(b);
  if (S.hostEl) S.hostEl.style.marginBottom = '';
}
function dropExitButton(){
  var old = document.getElementById('cafe-exit-btn');
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var gs = document.getElementById('cafe-game-sound');
  if (gs && gs.parentNode) gs.parentNode.removeChild(gs);
  S.exitBtn = null;
  var on = document.getElementById('cafe-online-btn');
  if (on && on.parentNode) on.parentNode.removeChild(on);
  S.onlineBtn = null;
}
/* if a game paints nothing for twelve seconds, it is stuck: say it instead of freezing */
function gameWatchdog(def){
  clearTimeout(S.gameDog);
  S.gameDog = setTimeout(function(){
    try {
      if (!S.gameId) return;
      var host = S.hostEl;
      /* any painted child counts, not just the first one: a game whose lobby screen is
         hidden once the match starts was read as "nothing painted", and the error card
         replaced a working board twelve seconds into the match */
      var kids = host ? host.querySelectorAll('*') : [];
      var visible = false;
      for (var i = 0; i < kids.length; i++){
        if (kids[i].getBoundingClientRect().height > 40){ visible = true; break; }
      }
      if (!visible) showGameError(def, { message: 'مفيش رد من اللعبة' });
    } catch(e){}
  }, 12000);
}
function showGameError(def, e){
  clearTimeout(S.gameDog);
  var name = (def && def.name) || 'اللعبة';
  var why = (e && (e.message || e.error)) ? String(e.message || e.error) : '';
  S.hostEl.innerHTML = '';
  S.hostEl.style.display = 'flex';
  var box = el('div','cafe-game-error');
  box.appendChild(el('b', null, 'مش قادرين نفتح ' + name));
  box.appendChild(el('p', null, /timeout|مفيش رد/i.test(why)
    ? 'السيرفر اتأخر في الرد. اتأكد من النت وجرّب تاني.'
    : 'حصلت مشكلة وقت التحميل. جرّب تفتحها تاني، ولو كررت معاك قولنا.'));
  var back = el('button','cafe-btn','رجوع للقاعة');
  back.addEventListener('click', function(){ backHome(); });
  box.appendChild(back);
  S.hostEl.appendChild(box);
  mountExitButton(def);
}

var SHELL_CSS = `
.cafe-gbar{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;height:calc(44px + env(safe-area-inset-bottom,0px));padding-bottom:env(safe-area-inset-bottom,0px);display:flex;align-items:center;gap:6px;
  padding:0 18px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;
  background:linear-gradient(180deg,rgba(20,13,5,.94),rgba(8,5,1,.98));border-top:1px solid rgba(246,214,138,.30);
  -webkit-mask-image:linear-gradient(90deg,transparent,#000 22px,#000 calc(100% - 22px),transparent);
  mask-image:linear-gradient(90deg,transparent,#000 22px,#000 calc(100% - 22px),transparent)}
.cafe-gbar::-webkit-scrollbar{display:none}
.cafe-gbar .g-fbtn{flex:0 0 auto;width:34px;height:28px;display:grid;place-items:center;border-radius:8px;
  background:rgba(10,7,4,.72);border:1px solid rgba(246,214,138,.28);color:#F3C56A;padding:0}
.cafe-gbar .g-fbtn:active{transform:scale(.94)}
.cafe-gbar svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.cafe-exit{position:fixed;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right));z-index:2147483000;
  display:flex;align-items:center;justify-content:center;gap:7px;padding:12px 16px;min-height:48px;min-width:48px;border-radius:16px;cursor:pointer;
  border:2px solid #F3C56A;background:linear-gradient(180deg,#2E7A54 0%,#1B5238 55%,#123B28 100%);
  color:#FFF6E4;font-family:'Tajawal','Cairo',system-ui,sans-serif;font-weight:900;font-size:13.5px;line-height:1;white-space:nowrap;
  text-shadow:0 1px 2px rgba(0,0,0,.5);
  box-shadow:0 6px 0 rgba(8,26,18,.85),0 12px 22px rgba(0,0,0,.55),inset 0 2px 0 rgba(255,255,255,.18)}
.cafe-exit-solo{border-color:rgba(243,197,106,.55);background:linear-gradient(180deg,rgba(30,46,36,.96),rgba(12,24,18,.97));color:#E8F0E4;
  box-shadow:0 4px 0 rgba(6,14,10,.8),0 10px 18px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.16)}
.cafe-exit-solo svg{color:#F3C56A}
.cafe-exit::after{content:"";position:absolute;inset:2px;border-radius:13px;pointer-events:none;
  background:linear-gradient(115deg,rgba(255,255,255,.45),rgba(255,255,255,0) 45%,rgba(255,255,255,.22) 78%,rgba(255,255,255,0))}
.cafe-exit:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(8,26,18,.85),0 8px 16px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.2)}
.cafe-exit svg{display:block;flex:0 0 auto;color:#FFF2CC;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}
.cafe-game-sound{position:fixed;top:calc(8px + env(safe-area-inset-top));left:calc(8px + env(safe-area-inset-left));z-index:2147483000;
  width:48px;height:48px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:19px;line-height:1;cursor:pointer;
  border:2px solid rgba(243,197,106,.85);background:linear-gradient(180deg,#2E7A54 0%,#1B5238 55%,#123B28 100%);color:#FFF6E4;
  box-shadow:0 6px 0 rgba(8,26,18,.85),0 12px 22px rgba(0,0,0,.55),inset 0 2px 0 rgba(255,255,255,.18)}
.cafe-game-sound:active{transform:translateY(2px);box-shadow:0 3px 0 rgba(8,26,18,.85),0 8px 16px rgba(0,0,0,.5)}
.cafe-online-btn{position:fixed;top:calc(8px + env(safe-area-inset-top));right:calc(8px + env(safe-area-inset-right) + 78px);z-index:2147483000;
  display:flex;align-items:center;gap:7px;padding:8px 13px;border-radius:12px;cursor:pointer;
  border:1px solid rgba(120,230,160,.7);background:linear-gradient(180deg,rgba(12,44,26,.96),rgba(4,18,10,.97));
  color:#C8F7D6;font-family:'Tajawal','Cairo',system-ui,sans-serif;font-weight:900;font-size:13px;line-height:1;
  box-shadow:0 6px 16px rgba(0,0,0,.6),inset 0 1px 0 rgba(200,255,220,.3),0 0 14px rgba(80,220,130,.35)}
.cafe-online-btn:active{transform:translateY(1px);filter:brightness(1.15)}
.cafe-on-dot{width:8px;height:8px;border-radius:50%;background:#6EF08F;box-shadow:0 0 8px rgba(110,240,143,.95);animation:cafe-on-pulse 1.6s ease-in-out infinite}
@keyframes cafe-on-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.55;transform:scale(.82)}}
.cafe-game-error{margin:auto;max-width:420px;display:flex;flex-direction:column;align-items:center;gap:10px;
  padding:22px 18px;border-radius:18px;text-align:center;direction:rtl;
  background:linear-gradient(180deg,rgba(30,19,7,.94),rgba(10,6,2,.96));border:1px solid rgba(246,214,138,.35);
  box-shadow:0 16px 34px rgba(0,0,0,.55);color:#FFE9BE;font-family:'Tajawal','Cairo',system-ui,sans-serif}
.cafe-game-error b{font-size:16px}
.cafe-game-error p{margin:0;font-size:13px;line-height:1.9;color:#D9C6A4}
@media (max-height:430px){ .cafe-exit{padding:6px 10px;font-size:12px} }
`;
function injectShellCSS(){
  if (document.getElementById('cafe-shell-css')) return;
  var st = document.createElement('style');
  st.id = 'cafe-shell-css';
  st.textContent = SHELL_CSS;
  document.head.appendChild(st);
}

function mount(root){
  injectStyles();
  injectShellCSS();
  try { applyVividBackdrop(gopts('domino').table); } catch(e){}
  S.root = root;
  root.classList.add('cafe-root');
  /* wide lobby plate: 2400x1080 with the centre 1920x1080 as the safe area, the
     outer 240 each side crops away on taller phones. WebP at the same pixels. */
  root.classList.add('cafe-bg');
  root.style.backgroundImage = 'none';
  /* the lobby only needs room, light and wall: the door and the chalkboard are
     focal objects that land behind cards and pills, so the crop pushes in on the
     blank wall between them at 200% and both fall outside the frame. */
  root.style.backgroundSize = 'cover';
  root.style.backgroundPosition = 'center center';
  root.setAttribute('dir','rtl');
  root.innerHTML = '';
  /* plate as its own layer: the lobby background gradient on .cafe-root sits behind
     it, and the UI sits above it at z-index 1 */
  var plate = document.createElement('img');
  plate.className = 'cafe-plate';
  plate.setAttribute('alt','');
  plate.setAttribute('src','assets/lobby-plate-v2.webp');
  root.appendChild(plate);
  S.homeEl = el('div','cafe-home');
  S.hostEl = el('div','cafe-host');
  S.hostEl.style.cssText = 'flex:1;display:none;flex-direction:column;min-height:0;';
  root.appendChild(S.homeEl);
  root.appendChild(S.hostEl);
  migrateProfiles();
  try { LANG = store(langKey()) === 'en' ? 'en' : 'ar'; } catch(e){}
  applyLang();
  try { CafeAudio.unlock(); } catch(e){}
  showIntro(root);
  /* the balance is the server's: re-read it whenever the app comes back to the screen */
  try {
    if (!window.__cafeVisHook){
      window.__cafeVisHook = true;
      document.addEventListener('visibilitychange', function(){
        if (document.hidden) return;
        try {
          if (window.CafeBackend && CafeBackend.signedIn()){
            CafeBackend.me(true).then(function(){ try { refreshWallet(); } catch(e){} }).catch(function(){});
            try { refreshMailBadge(); } catch(e){}
          }
        } catch(e){}
      });
      /* the bell keeps counting while the app is open: one light read every two minutes */
      setInterval(function(){
        try {
          if (document.hidden) return;
          if (window.CafeBackend && CafeBackend.signedIn()) refreshMailBadge();
        } catch(e){}
      }, 120000);
      window.__cgRefreshBell = function(){ try { refreshMailBadge(); } catch(e){} };
    }
  } catch(e){}
  if (!Profile.current()){
    renderAuth();
  } else {
    renderHome();
    var daily = Coins.claimDaily({ quiet: true });
    if (daily) setTimeout(function(){ showDaily(daily); }, 320);
  }
  return api;
}


/* ---------------- presenter (café host character) ---------------- */
var PRESENTER_CSS = `
.pp-wrap{position:absolute;left:auto;right:20px;max-width:calc(100% - 40px);bottom:calc(206px + env(safe-area-inset-bottom));z-index:12;display:flex;align-items:flex-end;gap:6px;
  pointer-events:none;transition:transform .3s cubic-bezier(.22,1,.36,1);}
.pp-fig{width:62px;height:76px;filter:drop-shadow(0 10px 16px rgba(0,0,0,.45));animation:pp-breathe 3.6s ease-in-out infinite;transform-origin:50% 90%;}
@keyframes pp-breathe{0%,100%{transform:translateY(0) scaleY(1);}50%{transform:translateY(-1.5px) scaleY(1.012);}}
.pp-fig.pp-pop{animation:pp-pop .45s cubic-bezier(.2,1.4,.4,1);}
@keyframes pp-pop{0%{transform:scale(.85) translateY(6px);}60%{transform:scale(1.06) translateY(-2px);}100%{transform:none;}}
.pp-bubble{max-width:min(132px,28vw);background:rgba(255,255,255,.96);color:#16202C;border-radius:14px 14px 14px 4px;padding:7px 10px;
  font-family:'IBM Plex Sans Arabic',system-ui,sans-serif;font-size:11.5px;font-weight:800;line-height:1.5;box-shadow:0 8px 18px rgba(0,0,0,.35);
  opacity:0;transform:translateY(6px);transition:opacity .22s ease,transform .22s ease;}
.pp-bubble.pp-on{opacity:1;transform:none;}
`;

var POSES = {
  idle: '<circle cx="46" cy="34" r="19" fill="#E8B48C"/><path d="M27 32c0-12 8-19 19-19s19 7 19 19c0-6-6-9-19-9s-19 3-19 9z" fill="#241811"/><circle cx="39" cy="34" r="2.4" fill="#241811"/><circle cx="53" cy="34" r="2.4" fill="#241811"/><path d="M41 42c2 2 8 2 10 0" stroke="#241811" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="#F2F5F7"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="none" stroke="#D9E1E7" stroke-width="1.5"/><path d="M46 52v40" stroke="#D9E1E7" stroke-width="1.2"/><path d="M62 70c8 0 12 4 12 9s-5 8-12 8" fill="none" stroke="#E8B48C" stroke-width="6" stroke-linecap="round"/><rect x="64" y="72" width="14" height="12" rx="3" fill="#FCFBF6" stroke="#E4DDCB" stroke-width="1.5"/><path d="M66 72c0-3 2-4 4-4" stroke="#FCFBF6" stroke-width="2"/>',
  think: '<circle cx="46" cy="34" r="19" fill="#E8B48C"/><path d="M27 32c0-12 8-19 19-19s19 7 19 19c0-6-6-9-19-9s-19 3-19 9z" fill="#241811"/><circle cx="40" cy="32" r="2.3" fill="#241811"/><circle cx="54" cy="32" r="2.3" fill="#241811"/><path d="M42 43c2-1 7-1 9 0" stroke="#241811" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="#F2F5F7"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="none" stroke="#D9E1E7" stroke-width="1.5"/><path d="M46 52v40" stroke="#D9E1E7" stroke-width="1.2"/><path d="M60 78c6 2 8-2 8-8s-2-10-8-8" fill="none" stroke="#E8B48C" stroke-width="6" stroke-linecap="round"/><circle cx="70" cy="58" r="3" fill="#F3C56A" opacity=".85"/><circle cx="76" cy="50" r="2" fill="#F3C56A" opacity=".6"/>',
  win: '<circle cx="46" cy="34" r="19" fill="#E8B48C"/><path d="M27 32c0-12 8-19 19-19s19 7 19 19c0-6-6-9-19-9s-19 3-19 9z" fill="#241811"/><path d="M37 32c2-3 5-3 7 0M50 32c2-3 5-3 7 0" stroke="#241811" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M39 40c3 5 11 5 14 0" stroke="#241811" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="#F2F5F7"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="none" stroke="#D9E1E7" stroke-width="1.5"/><path d="M26 66 12 44M66 66l14-22" stroke="#E8B48C" stroke-width="7" stroke-linecap="round"/><circle cx="11" cy="41" r="4.5" fill="#E8B48C"/><circle cx="81" cy="41" r="4.5" fill="#E8B48C"/><circle cx="8" cy="30" r="2.5" fill="#F3C56A"/><circle cx="84" cy="30" r="2.5" fill="#F3C56A"/><circle cx="20" cy="22" r="2" fill="#63C08A"/><circle cx="72" cy="22" r="2" fill="#5AA9E6"/>',
  lose: '<g transform="rotate(-8 46 34)"><circle cx="46" cy="34" r="19" fill="#E8B48C"/><path d="M27 32c0-12 8-19 19-19s19 7 19 19c0-6-6-9-19-9s-19 3-19 9z" fill="#241811"/><path d="M37 33c2 2 5 2 7 0M50 33c2 2 5 2 7 0" stroke="#241811" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M41 44c2-2 8-2 10 0" stroke="#241811" stroke-width="2" fill="none" stroke-linecap="round"/></g><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="#F2F5F7"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="none" stroke="#D9E1E7" stroke-width="1.5"/><path d="M28 70 20 86M64 70l8 16" stroke="#E8B48C" stroke-width="7" stroke-linecap="round"/>',
  react: '<circle cx="46" cy="34" r="19" fill="#E8B48C"/><path d="M27 32c0-12 8-19 19-19s19 7 19 19c0-6-6-9-19-9s-19 3-19 9z" fill="#241811"/><circle cx="39" cy="33" r="3.4" fill="#241811"/><circle cx="53" cy="33" r="3.4" fill="#241811"/><ellipse cx="46" cy="43" rx="4" ry="3" fill="#241811"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="#F2F5F7"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="none" stroke="#D9E1E7" stroke-width="1.5"/><path d="M26 68 14 50" stroke="#E8B48C" stroke-width="7" stroke-linecap="round"/><circle cx="12" cy="47" r="4.5" fill="#E8B48C"/>',
  turn: '<circle cx="46" cy="34" r="19" fill="#E8B48C"/><path d="M27 32c0-12 8-19 19-19s19 7 19 19c0-6-6-9-19-9s-19 3-19 9z" fill="#241811"/><circle cx="39" cy="34" r="2.4" fill="#241811"/><circle cx="53" cy="34" r="2.4" fill="#241811"/><path d="M41 41c3 3 8 3 11 0" stroke="#241811" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="#F2F5F7"/><path d="M24 92V66c0-9 10-14 22-14s22 5 22 14v26z" fill="none" stroke="#D9E1E7" stroke-width="1.5"/><path d="M64 70 82 56" stroke="#E8B48C" stroke-width="7" stroke-linecap="round"/><path d="M82 56l6-6" stroke="#E8B48C" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="48" r="4" fill="#F3C56A"/>'
};

var Presenter = {
  el: null, fig: null, bubble: null, hideTimer: null, pose: 'idle',
  mount: function(host, opts){
    opts = opts || {};
    var wrap = el('div','pp-wrap');
    if (opts.bottom != null) wrap.style.bottom = 'calc(' + opts.bottom + 'px + env(safe-area-inset-bottom))';
    var bub = el('div','pp-bubble');
    var fig = el('div','pp-fig');
    wrap.appendChild(bub);
    wrap.appendChild(fig);
    host.appendChild(wrap);
    Presenter.el = wrap; Presenter.fig = fig; Presenter.bubble = bub;
    Presenter.set('idle');
    return wrap;
  },
  set: function(pose){
    if (!Presenter.fig || !POSES[pose]) return;
    Presenter.pose = pose;
    Presenter.fig.innerHTML = '<svg viewBox="0 0 100 100" width="62" height="76">' + POSES[pose] + '</svg>';
    Presenter.fig.classList.remove('pp-pop');
    void Presenter.fig.offsetWidth;
    Presenter.fig.classList.add('pp-pop');
  },
  say: function(text, pose){
    if (!Presenter.bubble) return;
    if (pose) Presenter.set(pose);
    Presenter.bubble.textContent = text;
    Presenter.bubble.classList.add('pp-on');
    if (Presenter.hideTimer) clearTimeout(Presenter.hideTimer);
    Presenter.hideTimer = setTimeout(function(){
      if (Presenter.bubble) Presenter.bubble.classList.remove('pp-on');
    }, 2600);
  },
  hide: function(v){ if (Presenter.el) Presenter.el.style.display = v ? 'none' : 'flex'; }
};

if (typeof document !== 'undefined'){
  var st = document.getElementById('cafe-presenter-styles');
  if (!st){ st = document.createElement('style'); st.id = 'cafe-presenter-styles'; st.textContent = PRESENTER_CSS; document.head.appendChild(st); }
}

/* one seeded generator for every game: the server hands the seed with the ticket and
   replays the same sequence, so the board is never the client's own choice */
function gameRng(seed){
  var s = ((seed | 0) >>> 0) || 1;
  function step(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s; }
  return {
    seed: s,
    next: step,
    int: function(n){ return Math.floor((step() / 4294967296) * n); },
    shuffle: function(a){ for (var i=a.length-1;i>0;i--){ var j=Math.floor((step()/4294967296)*(i+1)); var t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
  };
}
var api = { mount: mount, register: register, rng: gameRng, settleRun: settleRun, ticketSeed: function(){ var t = readTicket(); return (t && t.seed) || 0; }, games: GAMES, coins: Coins, settleGame: settleGame, recordResult: recordResult, pickStake: pickStake, confirmSpend: confirmSpend, openTicket: openMatchTicket, avatarNode: function(id, cls, size){ var p = Profile.current(); return avatarNode(id || (p ? p.avatar : AVATARS[0].id), cls || 'ava-node', size); }, myAvatar: function(){ var p = Profile.current(); return p ? p.avatar : AVATARS[0].id; }, chargeEntry: chargeEntry, stakeCurrent: stakeCurrent, stakePayout: stakePayout, showChangelog: showChangelog, practice: { on: practiceOn, set: setPractice }, notice: notice, audio: CafeAudio, state: S, cover: cover, icons: ICO, presenter: Presenter,
  gopts: gopts, setGopts: setGopts, applyTable: applyTable, showGameOptions: showGameOptions, tables: TABLES,
  refreshMail: refreshMailBadge, showInbox: showInbox, showCoins: showCoins, showStore: showStore, showMyItems: showMyItems,
  t: t, fmtNum: fmtNum, lang: function(){ return LANG; }, setLang: setLang, ui: { header: uiHeader, card: uiCard, row: uiRow, seg: uiSeg, stat: uiStat, empty: uiEmpty },
  emoji: { picker: emojiPicker, bubble: emojiBubble },
  flags: { presenter: false }, buildVersion: BUILD_VERSION,
  openGameById: function(id){ for (var i=0;i<GAMES.length;i++) if (GAMES[i].id === id){ openGame(GAMES[i]); return true; } return false; } };
global.CafeGames = api;
if (typeof window !== 'undefined') window.CafeAudio = CafeAudio;

if (typeof window !== 'undefined'){
  var boot = function(){
    var node = document.querySelector('[data-cafe]');
    if (!node || node.getAttribute('data-ready')) return;
    node.setAttribute('data-ready','1');
    // a short host is fine on a short phone (landscape): only stretch it when
    // the viewport itself has the room, so nothing lands off-screen
    if (node.clientHeight < 420 && (window.innerHeight || 0) >= 560) node.style.height = '640px';
    var B = window.CafeBackend;
    var back = (B && B.consumeOAuthRedirect) ? B.consumeOAuthRedirect() : null;
    if (back && back.error){
      var why = String(back.description || back.error || '');
      var msg2 = 'الدخول بجوجل ما كملش. جرّب تاني.';
      if (/access_denied|cancel/i.test(why + ' ' + back.error)) msg2 = 'انت لغيت الدخول بجوجل. تقدر تدخل بالبريد وكلمة السر.';
      else if (/already|exists|identity/i.test(why + ' ' + back.code)) msg2 = 'فيه حساب بالبريد ده بالفعل. ادخل بالبريد وكلمة السر، وبعدها استخدم جوجل.';
      try { sessionStorage.setItem('cg.oauth.err', msg2); } catch (e) {}
      mount(node);
      return;
    }
    // a stored session with no local profile: the Google round trip just
    // landed, or the page reloaded between the tokens and the player row.
    var needRow = !!(back && back.session) || !!(B && B.signedIn && B.signedIn() && !Profile.current());
    if (needRow){
      node.innerHTML = '<div class="au-wrap"><div class="au-logo">' + LOGO_MARK + '</div>'
        + '<h1 class="au-title">' + t('app.title') + '</h1>'
        + '<p class="au-sub">بندخل بحساب جوجل...</p></div>';
      B.me(true).then(function (row){
        if (row) { Profile.adopt(row); mount(node); return; }
        mount(node);
        setTimeout(function(){ notice('مفيش حساب لعب مرتبط بحساب جوجل ده. اعمل حساب جديد بالبريد.'); }, 700);
      }).catch(function (){
        mount(node);
        setTimeout(function(){ notice('دخلت بجوجل بس مقدرتش أجيب بيانات الحساب. جرّب تاني وانت متصل.'); }, 700);
      });
      return;
    }
    mount(node);
  };
  /* a connection that drops brings the message back at once; one that returns clears it */
  window.addEventListener('offline', function(){ showNoNet(); });
  window.addEventListener('online', function(){ hideNoNet(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
}
/* the app is a landscape app: ask the device to hold it that way. browsers only allow
   the lock after a gesture, so the first touch asks, and a refusal is not an error */
(function lockLandscape(){
  function ask(){
    try {
      var so = screen.orientation;
      if (so && so.lock) so.lock('landscape').catch(function(){});
    } catch(e){}
  }
  try {
    if (screen.orientation && screen.orientation.lock) ask();
    document.addEventListener('pointerdown', function once(){ ask(); document.removeEventListener('pointerdown', once); }, { once: true });
    document.addEventListener('touchstart', function once2(){ ask(); document.removeEventListener('touchstart', once2); }, { once: true });
  } catch(e){}
})();

/* a link can open a screen directly: ?screen=vip&level=6. it exists so a screen can be
   reached without hunting for a button, and it is how the page is checked */
(function deepLink(){
  try {
    var q = new URLSearchParams(location.search || '');
    var want = q.get('screen');
    if (!want) return;
    var lv = Number(q.get('level')) || 1;
    var tries = 0;
    var timer = setInterval(function(){
      tries++;
      if (tries > 120){ clearInterval(timer); return; }
      if (!document.querySelector('.lb-fbtn') && !document.querySelector('.cafe-ver')) return;
      clearInterval(timer);
      /* the session is restored a moment after the lobby paints, so keep asking until
         the screen is actually there */
      var tries2 = 0;
      var timer2 = setInterval(function(){
        tries2++;
        if (document.querySelector('.vp-card') || tries2 > 12){ clearInterval(timer2); return; }
        try { showAppNotice(); } catch(e){}
        try { if (want === 'vip') showVipShelf(lv); else if (want === 'tournaments') showTournaments(); else if (want === 'board') showLeaderboard('coins'); }
        catch(e){ try { (window.__errs = window.__errs || []).push('VIPOPEN ' + (e && e.message) + ' | ' + (e && e.stack ? String(e.stack).split('\n')[1] : '')); } catch(x){} }
      }, 1200);
    }, 400);
  } catch(e){}
})();
  /* the owner's notice is read on every open, not only from a link */
  try { var _t = localStorage.getItem('cafe.theme'); if (_t) applyTheme(_t); } catch(e){}
  setTimeout(function(){ try { showAppNotice(); } catch(e){} }, 2200);
  setTimeout(function(){
    try {
      var be = window.CafeBackend;
      if (be && be.myTheme) be.myTheme().then(function(t){ if (t) applyTheme(t); }).catch(function(){});
    } catch(e){}
  }, 1200);
})(typeof window !== 'undefined' ? window : this);


/* ---- home fixes: the green felt home, and one row of doors that never covers a card ---- */
(function(){
  if (typeof document === 'undefined') return;
  var css = [
    /* the home keeps the green felt whatever palette is saved */
    '.cafe-home.cafe-lobby{background:radial-gradient(120% 90% at 70% 0%,rgba(243,197,106,.14),rgba(0,0,0,0) 60%),linear-gradient(180deg,#14533A 0%,#0B3326 100%) !important}',
    /* twelve doors in ONE row, and a bar that stays short */
    '.cafe-lobby .lb-foot{grid-template-columns:repeat(12,minmax(0,1fr)) !important;grid-auto-rows:min-content !important;max-height:72px !important;gap:4px !important;padding:6px 8px !important;overflow:hidden !important}',
    '.cafe-lobby .lb-foot .lb-fbtn{min-width:0 !important;padding:4px 2px !important;border-radius:10px !important}',
    '.cafe-lobby .lb-foot .lb-flab{font-size:9px !important;line-height:1.05 !important;white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important}',
    /* nothing may hide under the bar: the scroll area gives it the exact room */
    '.cafe-home.cafe-lobby{padding-bottom:84px !important}',
    /* the category panels were almost black: let the art show the way the hero does */
    '.cafe-lobby .lb-card .lb-shade,.cafe-lobby .lb-row .lb-shade{background:linear-gradient(180deg,rgba(0,0,0,0) 42%,rgba(0,0,0,.28) 74%,rgba(0,0,0,.62) 100%) !important}',
    '.cafe-lobby .lb-card img,.cafe-lobby .lb-card .lb-card-image{filter:saturate(1.12) brightness(1.1) !important}',
    /* the category panels sat under a near-black veil: lift them to the hero's level */
    '.cafe-lobby .lb-railtab{filter:brightness(1.16) saturate(1.12) !important}',
    '.cafe-lobby .lb-railtab .lb-shade{background:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.22) 75%,rgba(0,0,0,.55) 100%) !important}',
    /* no scrollbar down the side of the lobby */
    '.cafe-home,.cafe-home *{scrollbar-width:none !important;-ms-overflow-style:none !important}',
    '.cafe-home::-webkit-scrollbar,.cafe-home *::-webkit-scrollbar{width:0 !important;height:0 !important;display:none !important}',
    /* no scrollbars anywhere: a bar on the side of a game screen reads as a broken page */
    'html,body{overflow-x:hidden !important}',
    'html,body,*{scrollbar-width:none !important;-ms-overflow-style:none !important}',
    '*::-webkit-scrollbar{width:0 !important;height:0 !important;display:none !important}',
    '.cafe-sheet,.cafe-full{max-width:100vw !important}',
    /* the section page wears the home's felt, and shows three games a row */
    '.sec-screen{background:radial-gradient(120% 80% at 50% -10%,#1E6B4A 0%,#14533A 45%,#0B3326 100%) !important}',
    '.sec-screen .sec-veil{background:linear-gradient(180deg,rgba(6,26,18,.35),rgba(6,26,18,.72)) !important}',
    '.sec-screen .sec-row{display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr)) !important;gap:12px !important;overflow-y:auto !important;overflow-x:hidden !important;align-items:start !important}',
    '.sec-screen .sec-card{width:auto !important;max-width:none !important;flex:none !important;border-radius:16px !important;overflow:hidden !important}'
  ].join('\n');
  function put(){
    var st = document.getElementById('cafe-home-fix-css');
    if (!st){ st = document.createElement('style'); st.id = 'cafe-home-fix-css'; document.head.appendChild(st); }
    st.textContent = css;
  }
  put();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', put);
  /* the strip is re-rendered on every tab change, so the twelve-in-a-row is set on the
     element itself: an inline important beats every stylesheet rule that is trying to
     put it back into two rows */
  function fixBar(){
    var b = document.querySelector('.cafe-lobby .lb-foot');
    if (!b) return;
    b.style.setProperty('grid-template-columns','repeat(12,minmax(0,1fr))','important');
    b.style.setProperty('grid-auto-rows','min-content','important');
    b.style.setProperty('max-height','72px','important');
    b.style.setProperty('overflow','hidden','important');
  }
  fixBar();
  setInterval(fixBar, 700);
  /* the section page: green felt instead of the dark art, and three games a row */
  function fixSection(){
    var rows = document.querySelectorAll('.sec-screen .sec-row');
    for (var i=0;i<rows.length;i++){
      var r = rows[i];
      if (r.style.getPropertyValue('display') === 'grid') continue;
      r.style.setProperty('display','grid','important');
      r.style.setProperty('grid-template-columns','repeat(3,minmax(0,1fr))','important');
      r.style.setProperty('gap','12px','important');
      r.style.setProperty('max-width','1280px','important');
      r.style.setProperty('margin','0 auto','important');
      r.style.setProperty('align-items','start','important');
      var cards = r.querySelectorAll('.sec-card');
      for (var j=0;j<cards.length;j++){
        cards[j].style.setProperty('width','100%','important');
        cards[j].style.setProperty('max-width','none','important');
        cards[j].style.setProperty('flex','none','important');
        cards[j].style.setProperty('height','auto','important');
        cards[j].style.setProperty('aspect-ratio','4 / 3','important');
        cards[j].style.setProperty('min-height','0','important');
        cards[j].style.setProperty('background-size','cover','important');
        cards[j].style.setProperty('background-repeat','no-repeat','important');
        cards[j].style.setProperty('background-position','center','important');
      }
    }
    var bgs = document.querySelectorAll('.sec-screen .sec-bg');
    for (var k=0;k<bgs.length;k++) bgs[k].style.setProperty('opacity','0.22','important');
  }
  fixSection();
  setInterval(fixSection, 700);
})();
