/* ===== نظام الترابيزة الموحد =====
   كل ألعاب الورق والبورد بتقسم الشاشة بنفس النسب:
   ١) بار علوي ١٠٪  ٢) منطقة الخصم ٢٥٪  ٣) اللوح ٤٠٪  ٤) الإيد والأزرار ٢٥٪
   والكاركتر يقف على حد الترابيزة من جوه، مش عايم في الفراغ. */
(function(){
'use strict';
if (window.TableSys) return;
var CSS = ''
 + ':root{--ts-top:10%;--ts-opp:25%;--ts-board:40%;--ts-hand:25%}'
 /* دومينو */
 + '.dm-game>.dm-top{flex:0 0 var(--ts-top) !important;height:var(--ts-top) !important;min-height:0 !important;max-height:var(--ts-top) !important;overflow:visible !important}'
 + '.dm-game>.dm-table{flex:0 0 65% !important;height:65% !important;min-height:0 !important}'
 + '.dm-game>.dm-handwrap{flex:0 0 var(--ts-hand) !important;height:var(--ts-hand) !important;min-height:0 !important}'
 + '.dm-game .dm-table>.dm-seat-top{flex:0 0 38.5% !important;min-height:0 !important}'
 + '.dm-game .dm-table>.dm-mid{flex:1 1 auto !important;min-height:0 !important}'
 /* أحجار اللوح تكبر مع منطقتها (٤٠٪) بدل ما تسبح في فيلت فاضي */
 + '.dm-root .dm-game .dm-chain .dm-tile.dm-b{--w:104px !important;--h:62px !important}'
 + '.dm-root .dm-game .dm-chain{gap:4px !important}'
 /* الذاكرة: مفيش خصم ولا إيد — البار ١٠٪ واللوح ياخد ٦٥٪ والشرايط ٢٥٪ */
 + '.mm-game.mm-root>.mm-hud{flex:0 0 var(--ts-top) !important;height:var(--ts-top) !important;min-height:0 !important}'
 + '.mm-game.mm-root>.mm-mid{flex:1 1 auto !important;min-height:0 !important;justify-content:flex-start !important;gap:6px !important}'
 + '.mm-game.mm-root .mm-board{flex:0 0 74% !important;min-height:0 !important;margin:auto !important}'
 + '.mm-game.mm-root .mm-side{flex:0 0 auto !important}'
 /* الإيد: كل الأحجار كاملة جوّه منطقتها، مفيش قص تحت ولا تراكب مع الأزرار */
 + '.dm-root .dm-game .dm-hand{align-items:center !important;padding:2px 6px 8px !important;overflow:visible !important;min-height:0 !important}'
 + '.dm-root .dm-game .dm-hand .dm-tile.dm-hand{height:96px !important;max-height:96px !important}'
 /* أحجار الخصم: صف أفقي كامل في أعلى منطقته، مش شرائح على الشمال */
 /* ===== أفقي (1640×720 و932×430) ===== */
 + '@media (orientation:landscape){'
 + '.dm-root .dm-game>.dm-top{flex:0 0 10% !important;height:10% !important;min-height:0 !important}'
 + '.dm-root .dm-game>.dm-table{flex:0 0 65% !important;height:65% !important;min-height:0 !important}'
 /* الخصم: أفاتار + اسم + نتيجة + بادج عدد أحجاره — مفيش صف أحجار */
 + '.dm-root .dm-game .dm-seat-top .dm-backstack{display:none !important}'
 + '.dm-root .dm-game .dm-seat-top .dm-oppcount, .dm-root .dm-game .dm-seat-top .dm-count{display:inline-grid !important;place-items:center !important;min-width:32px !important;height:32px !important;padding:0 8px !important;border-radius:999px !important;font:900 16px Tajawal,sans-serif !important;color:#2A1B04 !important;background:linear-gradient(180deg,#FFE9A8,#E0A63A) !important;box-shadow:0 3px 10px rgba(0,0,0,.45) !important}'
 /* اللوح: سلسلة أفقية في التلت العلوي */
 + '.dm-root .dm-game .dm-chain{padding:14px 150px 92px 150px !important}'
 + '.dm-root .dm-game .dm-chain .dm-tile.dm-b{--w:118px !important;--h:59px !important}'
 + '.dm-root .dm-game .dm-chain .dm-tile.dm-b.dm-h{width:118px !important;height:59px !important}'
 + '.dm-root .dm-game .dm-chain .dm-tile.dm-b.dm-v{width:59px !important;height:118px !important}'
 + '.dm-root .dm-game .dm-chain .dm-tile.dm-b .dm-pip{width:15% !important}'
 /* أحجار اللوح بنفس وضوح أحجار الإيد: أبيض ناصع ونقط واضحة، مفيش شفافية ولا أنيميشن */
 + '.dm-root.dm-root .dm-game .dm-chain .dm-tile.dm-b{opacity:1 !important;filter:none !important;background:#fff !important;box-shadow:0 6px 14px rgba(0,0,0,.45) !important}'
 + '.dm-root.dm-root .dm-game .dm-chain .dm-tile.dm-b .dm-face{opacity:1 !important;filter:drop-shadow(0 3px 5px rgba(0,0,0,.55)) brightness(1.08) contrast(1.12) !important}'
 + '.dm-root.dm-root .dm-game .dm-chain .dm-tile.dm-b.dm-new{animation:none !important;opacity:1 !important;outline:0 !important}'
 + '.dm-root.dm-root .dm-game .dm-chain{opacity:1 !important;filter:none !important}'
 + '.dm-root .dm-game .dm-bet{top:auto !important;bottom:6px !important;left:50% !important;right:auto !important;transform:translateX(-50%) !important;font-size:13px !important;opacity:.85 !important}'
 /* الإيد: أحجار كبيرة بإطار دهبي، صف واحد في النص، وشريط الأرقام تحتها */
 + '.dm-root .dm-game>.dm-handwrap{position:absolute !important;left:0 !important;right:0 !important;bottom:0 !important;height:25% !important;padding:2px 0 26px !important;display:flex !important;flex-direction:column !important;align-items:center !important;justify-content:flex-start !important;gap:0 !important}'
 + '.dm-root .dm-game .dm-hand{position:static !important;height:auto !important;display:flex !important;align-items:flex-end !important;justify-content:center !important;gap:10px !important;padding:0 !important}'
 + '.dm-root .dm-game .dm-hand .dm-tile.dm-hand{position:relative !important;width:80px !important;height:138px !important;border-radius:14px !important;margin:0 !important;flex:0 0 auto !important;box-shadow:0 0 0 2px rgba(255,214,140,.9),0 10px 20px rgba(0,0,0,.5) !important}'
 + '.dm-root .dm-game .dm-strip{display:flex !important;position:fixed !important;left:50% !important;top:auto !important;bottom:4px !important;transform:translateX(-50%) !important;margin:0 !important;gap:6px !important;z-index:9 !important}'
 + '.dm-root .dm-game .dm-strip b{background:linear-gradient(180deg,#FFE9A8,#E0A63A) !important;color:#2A1B04 !important;font-weight:900 !important}'
 + '.dm-root .dm-game .dm-strip b{min-width:26px !important;height:22px !important;font-size:12px !important}'
 /* الأزرار على اليمين تحت، والأفاتار في الركن الشمال بدل الكاركتر العائم */
 + '.dm-root .dm-game .dm-actions{position:absolute !important;right:18px !important;bottom:14px !important;top:auto !important;left:auto !important;transform:none !important;display:flex !important;flex-direction:column !important;gap:8px !important}'
 + '.dm-root .dm-game>.pp-wrap{display:none !important}'
 + '.dm-root .dm-game .dm-seat-me{left:18px !important;top:16px !important;bottom:auto !important}'
 /* ملعب الترابيزة: إطار دهبي خفيف جوّه الفيلت عشان الفراغ يبان ملعب مش فراغ */
 + '.dm-root.dm-root .dm-game>.dm-table::after{content:"" !important;display:block !important;position:absolute !important;inset:10px 30px 6px 30px !important;border-radius:20px !important;border:1px solid rgba(255,214,140,.30) !important;background:radial-gradient(ellipse at 50% 45%, rgba(255,246,214,.05), rgba(0,0,0,.10) 72%) !important;box-shadow:inset 0 0 0 5px rgba(255,214,140,.06), inset 0 0 46px rgba(0,0,0,.22) !important;pointer-events:none !important;z-index:0 !important}'
 /* الذاكرة أفقي: اللوح ياخد ارتفاع الشاشة كلها بدل ما يبقى مربع صغير في النص */
 + '@media (orientation:landscape){'
 + '.mm-root .mm-game .mm-mid{flex-direction:row !important;justify-content:center !important;align-items:center !important;gap:0 !important;position:relative !important;padding-left:252px !important}'
 + '.mm-root .mm-game .mm-board{flex:0 0 auto !important;height:calc(100vh - 104px) !important;max-height:none !important;max-width:none !important;width:auto !important;margin:0 auto !important}'
 /* بانل شمال بإطار دهبي: عنوان اللعبة + الأرقام (قاعدة لكل لعبة لوحها مربع على شاشة عريضة) */
 + '.mm-root .mm-game .mm-side{position:absolute !important;left:18px !important;top:50% !important;transform:translateY(-50%) !important;width:216px !important;display:flex !important;flex-direction:column !important;justify-content:center !important;align-items:stretch !important;gap:10px !important;padding:14px 14px 16px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.34) !important;background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;box-shadow:0 18px 44px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.06) !important;z-index:6 !important}'
 + '.mm-root .mm-game .mm-side::before{content:"لعبة الذاكرة" !important;display:block !important;text-align:center !important;font:900 19px Tajawal,Cairo,sans-serif !important;color:#FFE3A8 !important;padding-bottom:8px !important;border-bottom:1px solid rgba(255,214,140,.22) !important;margin-bottom:2px !important;letter-spacing:.2px !important}'
 + '.mm-root .mm-game .mm-stats{flex-direction:column !important;align-items:stretch !important;gap:6px !important}'
 + '.mm-root .mm-game .mm-foot{position:static !important;width:auto !important;margin:0 !important;gap:8px !important}'
 + '.mm-root .mm-game .mm-mid::before{content:none !important;display:none !important}'
 + '.mm-root .mm-game::after{content:"" !important;position:absolute !important;inset:62px 26px 18px 26px !important;border-radius:26px !important;border:1px solid rgba(255,214,140,.28) !important;background:radial-gradient(ellipse at 50% 45%, rgba(255,246,214,.05), rgba(0,0,0,.10) 72%) !important;box-shadow:inset 0 0 46px rgba(0,0,0,.22) !important;pointer-events:none !important;z-index:0 !important}'
 + '}'
 /* الشطرنج أفقي: بانل شمال دهبي (عنوان + قطع اللاعبين) واللوح 3D في المساحة الباقية */
 + '.ch3-wrap{inset:0 0 0 252px !important}'
 + '.ch3-wrap::after{content:"" !important;position:absolute !important;inset:10px 24px 10px 24px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.26) !important;box-shadow:inset 0 0 46px rgba(0,0,0,.22) !important;pointer-events:none !important;z-index:5 !important}'
 + '.ch3hud .ch3-top{position:absolute !important;left:-234px !important;right:auto !important;top:50% !important;transform:translateY(-50%) !important;width:216px !important;display:flex !important;flex-direction:column !important;align-items:stretch !important;gap:9px !important;padding:14px 14px 16px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.34) !important;background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;box-shadow:0 18px 44px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.06) !important;z-index:9 !important}'
 + '.ch3hud .ch3-top::before{content:"شطرنج" !important;display:block !important;text-align:center !important;font:900 19px Tajawal,Cairo,sans-serif !important;color:#FFE3A8 !important;padding-bottom:8px !important;border-bottom:1px solid rgba(255,214,140,.22) !important}'
 + '.ch3hud .ch3-pill{width:100% !important;text-align:center !important;box-sizing:border-box !important;white-space:nowrap !important;font-size:13px !important;padding:6px 8px !important}'
 + '.ch3hud .ch3-status{left:-234px !important;right:auto !important;width:216px !important;top:calc(50% + 150px) !important;bottom:auto !important;font-size:12px !important;line-height:1.6 !important;color:#E4DCCB !important;padding:8px 10px !important;border-radius:14px !important;background:rgba(10,7,4,.86) !important;border:1px solid rgba(255,214,140,.22) !important;box-sizing:border-box !important}'
 /* الريفيرسي أفقي: نفس نظام البانل */
 + '.rv3-wrap{inset:0 0 0 252px !important}'
 + '.rv3-wrap::after{content:"" !important;position:absolute !important;inset:10px 24px 10px 24px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.26) !important;box-shadow:inset 0 0 46px rgba(0,0,0,.22) !important;pointer-events:none !important;z-index:5 !important}'
 + '.rv3hud .rv3-top{position:absolute !important;left:-234px !important;right:auto !important;top:50% !important;transform:translateY(-50%) !important;width:216px !important;display:flex !important;flex-direction:column !important;align-items:stretch !important;gap:9px !important;padding:14px 14px 16px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.34) !important;background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;box-shadow:0 18px 44px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.06) !important;z-index:9 !important}'
 + '.rv3hud .rv3-top::before{content:"ريفيرسي" !important;display:block !important;text-align:center !important;font:900 19px Tajawal,Cairo,sans-serif !important;color:#FFE3A8 !important;padding-bottom:8px !important;border-bottom:1px solid rgba(255,214,140,.22) !important}'
 + '.rv3hud .rv3-pill{width:100% !important;text-align:center !important;box-sizing:border-box !important;white-space:nowrap !important;font-size:13px !important;padding:6px 8px !important}'
 + '.rv3hud .rv3-stats{position:absolute !important;left:-234px !important;right:auto !important;top:calc(50% + 96px) !important;width:216px !important;display:flex !important;flex-direction:column !important;gap:6px !important}'
 + '.rv3hud .rv3-stat{display:flex !important;justify-content:space-between !important;align-items:center !important;padding:6px 12px !important;border-radius:999px !important;background:rgba(18,11,6,.74) !important;border:1px solid rgba(255,255,255,.12) !important;font-size:12px !important;color:#E9E2D4 !important}'
 + '.rv3hud .rv3-status{left:-234px !important;right:auto !important;width:216px !important;top:calc(50% + 176px) !important;bottom:auto !important;font-size:12px !important;line-height:1.6 !important;color:#E4DCCB !important;padding:8px 10px !important;border-radius:14px !important;background:rgba(10,7,4,.86) !important;border:1px solid rgba(255,214,140,.22) !important;box-sizing:border-box !important}'
 /* الباكجامون أفقي: نفس نظام البانل */
 + '.bg3-wrap{inset:0 0 0 252px !important}'
 + '.bg3-wrap::after{content:"" !important;position:absolute !important;inset:10px 24px 10px 24px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.26) !important;box-shadow:inset 0 0 46px rgba(0,0,0,.22) !important;pointer-events:none !important;z-index:5 !important}'
 + '.bg3hud .bg3-top{position:absolute !important;left:-234px !important;right:auto !important;top:50% !important;transform:translateY(-50%) !important;width:216px !important;display:flex !important;flex-direction:column !important;align-items:stretch !important;gap:9px !important;padding:14px 14px 16px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.34) !important;background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;box-shadow:0 18px 44px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.06) !important;z-index:9 !important}'
 + '.bg3hud .bg3-top::before{content:"باكجامون" !important;display:block !important;text-align:center !important;font:900 19px Tajawal,Cairo,sans-serif !important;color:#FFE3A8 !important;padding-bottom:8px !important;border-bottom:1px solid rgba(255,214,140,.22) !important}'
 + '.bg3hud .bg3-pill{width:100% !important;text-align:center !important;box-sizing:border-box !important;white-space:nowrap !important;font-size:13px !important;padding:6px 8px !important}'
 + '.bg3hud .bg3-status{left:-234px !important;right:auto !important;width:216px !important;top:calc(50% + 168px) !important;bottom:auto !important;font-size:12px !important;line-height:1.6 !important;color:#E4DCCB !important;padding:8px 10px !important;border-radius:14px !important;background:rgba(10,7,4,.86) !important;border:1px solid rgba(255,214,140,.22) !important;box-sizing:border-box !important}'
 /* نص الإرشاد: تحت البادج في سطر لوحده، في الفراغ اللي بين اللوح والإيد */
 + '.dm-root.dm-root .dm-game .dm-status{position:fixed !important;left:50% !important;right:auto !important;top:auto !important;bottom:calc(25% + 10px) !important;transform:translateX(-50%) !important;width:max-content !important;max-width:70% !important;min-height:0 !important;margin:0 !important;padding:4px 18px !important;border-radius:999px !important;background:rgba(6,30,24,.6) !important;color:#FFE9A8 !important;font:800 12.5px Tajawal,sans-serif !important;line-height:1.6 !important;white-space:nowrap !important;overflow:hidden !important;text-overflow:ellipsis !important;box-shadow:0 0 0 1px rgba(255,214,140,.22) !important;z-index:8 !important}'
 /* أزرار طرف اللوح: ملزوقة على حد اللوح على خط السلسلة، شكل زر واضح */
 + '.dm-root.dm-root .dm-game .dm-endbtn{top:30% !important;width:auto !important;min-width:60px !important;height:34px !important;padding:0 12px !important;border-radius:999px !important;display:inline-flex !important;align-items:center !important;justify-content:center !important;gap:6px !important;transform:translateY(-50%) !important;font:900 15px Tajawal,sans-serif !important;color:#FFE9A8 !important;background:linear-gradient(180deg,rgba(12,46,38,.97),rgba(5,24,19,.97)) !important;box-shadow:0 0 0 2px rgba(255,214,140,.85),0 6px 16px rgba(0,0,0,.5) !important;z-index:8 !important}'
 + '.dm-root.dm-root .dm-game .dm-endbtn.dm-left{left:120px !important}'
 + '.dm-root.dm-root .dm-game .dm-endbtn.dm-right{right:120px !important}'
 + '.dm-root.dm-root .dm-game .dm-endbtn.dm-left::before{content:"\\25C0";font-size:10px !important;opacity:.9 !important;line-height:1 !important}'
 + '.dm-root.dm-root .dm-game .dm-endbtn.dm-right::after{content:"\\25B6";font-size:10px !important;opacity:.9 !important;line-height:1 !important}'
 + '}'
 /* شاشة ضيقة أفقي: زرار الصوت بيلبس على أفاتار اللاعب — ننزّل الأفاتار سطر */
 + '@media (orientation:landscape) and (max-width:1000px){'
 + '.dm-root .dm-game .dm-seat-me{top:58px !important}'
 + '.dm-root.dm-root .dm-game .dm-endbtn{top:30% !important;min-width:52px !important;height:30px !important;font-size:13px !important}'
 + '}'
 /* الكاركتر قاعد على حد الترابيزة من جوه على اليمين */
 + '.dm-game>.pp-wrap{position:absolute !important;bottom:calc(var(--ts-hand) - 6px) !important;right:10px !important;left:auto !important;width:auto !important;max-width:none !important;justify-content:flex-end !important;z-index:7 !important}';
CSS += '.cafe-pav{display:flex !important;justify-content:center !important;margin:0 0 9px !important}';
CSS += '.cafe-pav .ava-node{width:54px !important;height:54px !important;flex:0 0 54px !important;border-radius:50% !important;border:2px solid rgba(255,214,140,.72) !important;box-shadow:0 8px 20px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12) !important;background:linear-gradient(160deg,#3a2a14,#120c05) !important}';
CSS += '.cafe-pav .ava-glyph svg{width:32px !important;height:32px !important}';
/* ===== ألعاب الورق ٣د: بانل شمال + اللوح في المساحة الباقية ===== */
CSS += '.tn3-root,.bl-root,.tx-root,.cc-root{left:252px !important}';
CSS += '.tn3-root .tn3-top,.bl-root .bl-top,.tx-root .tx-top,.cc-root .cc-top{position:absolute !important;left:-234px !important;right:auto !important;top:50% !important;transform:translateY(-50%) !important;width:216px !important;display:flex !important;flex-direction:column !important;align-items:stretch !important;gap:10px !important;padding:14px 14px 16px !important;border-radius:22px !important;border:1px solid rgba(255,214,140,.34) !important;background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;box-shadow:0 18px 44px rgba(0,0,0,.52),inset 0 1px 0 rgba(255,255,255,.06) !important;z-index:9 !important}';
CSS += '.tn3-root .tn3-title,.bl-root .bl-title,.tx-root .tx-title,.cc-root .cc-title{text-align:center !important;padding-bottom:8px !important;border-bottom:1px solid rgba(255,214,140,.22) !important;font:900 19px Tajawal,Cairo,sans-serif !important;color:#FFE3A8 !important;text-shadow:none !important}';
CSS += '.tn3-root .tn3-row,.bl-root .bl-row,.tx-root .tx-row,.cc-root .cc-row{display:flex !important;flex-direction:column !important;gap:8px !important;align-items:stretch !important;flex-wrap:nowrap !important}';
CSS += '.tn3-root .tn3-box,.bl-root .bl-box,.tx-root .tx-box,.cc-root .cc-box{flex-direction:row !important;justify-content:space-between !important;align-items:center !important;padding:6px 12px !important;border-radius:12px !important;background:rgba(255,255,255,.045) !important;border:1px solid rgba(255,214,140,.16) !important;box-shadow:none !important}';
CSS += '.tn3-msg,.bl-msg,.tx-msg,.cc-msg{left:calc(50% + 126px) !important}';
CSS += '.rv3hud .rv3-stat{background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;border:1px solid rgba(255,214,140,.28) !important}';
CSS += '.rv3hud .rv3-status,.bg3hud .bg3-status,.ch3hud .ch3-status{background:linear-gradient(165deg,rgba(26,17,10,.93),rgba(9,6,3,.95)) !important;border:1px solid rgba(255,214,140,.28) !important}';
CSS += '.tn3-root .tn3-msg,.bl-root .bl-msg,.tx-root .tx-msg,.cc-root .cc-msg{top:calc(50% - 26px) !important;left:calc(50% + 126px) !important}';
CSS += '.cc-root .cc-melds{top:calc(50% + 14px) !important;bottom:auto !important;left:calc(50% + 126px) !important;transform:translateX(-50%) !important}';
var st = document.createElement('style'); st.id = 'ts-css'; st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);

/* بادج عدد أحجار الخصم: الرقم اللي في آخر «نتيجة · عدد» يتحوّل لدائرة دهبي جنب اسمه */
function syncOppCount(){
  var seat = document.querySelector('.dm-seat-top .dm-seat-pill');
  if (!seat) return;
  var sc = seat.querySelector('.dm-seat-score');
  if (!sc) return;
  var txt = (sc.textContent || '').trim();
  var raw = sc.getAttribute('data-tsraw');
  if (!raw || txt !== sc.getAttribute('data-tsout')) { raw = txt; sc.setAttribute('data-tsraw', raw); }
  var m = /^(.*?)\s*·\s*(\d+)\s*$/.exec(raw);
  var score = m ? m[1] : raw, count = m ? m[2] : '';
  if (sc.getAttribute('data-tsout') !== score) { sc.textContent = score; sc.setAttribute('data-tsout', score); }
  if (!count) return;
  var b = seat.querySelector('.dm-oppcount');
  if (!b) { b = document.createElement('span'); b.className = 'dm-oppcount'; seat.appendChild(b); }
  if (b.textContent !== count) b.textContent = count;
}
setInterval(function(){
  try { if (st.parentNode && st.parentNode.lastElementChild !== st) st.parentNode.appendChild(st); } catch(e){}
  syncOppCount();
}, 700);


/* ===== أفاتار جوه بانل الشمال (طلب محمد: العنوان + الأرقام + الأفاتار) ===== */
var PAV = '.mm-root .mm-game .mm-side,.ch3hud .ch3-top,.rv3hud .rv3-top,.bg3hud .bg3-top,.tn3-root .tn3-top,.bl-root .bl-top,.tx-root .tx-top,.cc-root .cc-top';
function paintPanelAvatar(){
  try{
    if (!window.CafeGames || !CafeGames.avatarNode) return;
    var els = document.querySelectorAll(PAV);
    for (var i=0;i<els.length;i++){
      var e = els[i];
      if (!e || e.querySelector('.cafe-pav')) continue;
      var box = document.createElement('div');
      box.className = 'cafe-pav';
      try { box.appendChild(CafeGames.avatarNode(null, 'ava-node', 'chip')); } catch(err){}
      var ttl = null, kids = e.children;
      for (var k=0;k<kids.length;k++){ if(/\S*-title(\s|$)/.test(kids[k].className||'')){ ttl = kids[k]; break; } }
      if (ttl && ttl.nextSibling) e.insertBefore(box, ttl.nextSibling);
      else if (ttl) e.appendChild(box);
      else e.insertBefore(box, e.firstChild);
    }
  }catch(e){}
}
setInterval(paintPanelAvatar, 800);

window.TableSys = { version: 1, css: CSS };
})();
