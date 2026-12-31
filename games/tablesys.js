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
 + '.dm-root .dm-game .dm-seat-top .dm-backstack{flex-direction:row !important;flex-wrap:wrap !important;gap:3px !important;align-items:center !important;justify-content:center !important;max-height:none !important;min-height:0 !important;width:auto !important;min-width:0 !important;height:auto !important;position:static !important;margin:0 auto !important}'
 + '.dm-root .dm-game .dm-seat-top .dm-back{width:22px !important;height:44px !important;min-width:22px !important;max-width:none !important;position:static !important;flex:0 0 22px !important;transform:none !important}'
 /* الكاركتر قاعد على حد الترابيزة من جوه على اليمين */
 + '.dm-game>.pp-wrap{position:absolute !important;bottom:calc(var(--ts-hand) - 6px) !important;right:10px !important;left:auto !important;width:auto !important;max-width:none !important;justify-content:flex-end !important;z-index:7 !important}';
var st = document.createElement('style'); st.id = 'ts-css'; st.textContent = CSS;
(document.head || document.documentElement).appendChild(st);
window.TableSys = { version: 1, css: CSS };
})();
