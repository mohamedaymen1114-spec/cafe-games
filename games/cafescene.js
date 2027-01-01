/* قالب المشهد للألعاب اللي شكلها سؤال + أربع أزرار:
   خلفية صورة طاولة كافيه حقيقية، والسؤال كارت قاعد عليها، والأزرار تايلز مجسّمة.
   CSS + صورة بس — مفيش WebGL ومفيش تغيير في طريقة اللعب. */
(function(){
  if (window.CafeScene) return;
  window.CafeScene = {
    /* سؤال + أربع أزرار: المشهد كامل (خلفية + كارت + تايلز) */
    on: { cap:1, fg:1, gn:1, gp:1, ml:1, cu:1, tf:1 },
    /* أشكال تانية: خلفية الطاولة بس، من غير سكين الكارت والتايلز */
    bg: { nb:1, wt:1, wl:1, an:1, ws:1, hg:1, wsp:1, sy:1, ch:1, kc:1, hr:1, sp:1, wh:1, dn:1, spt:1, fl:1, g2:1,
      /* محمد ٧:١٢م: جوخ فاضي أو أسود مخضر — صورة الطاولة ورا اللعبة من غير ما نلمسها */
      cd:1, mn:1, sm:1, pp:1, tg:1, rp:1, bg:1, sn:1, pz:1, cp:1, bl:1, bc:1, gd:1, sc:1, bs:1, sk:1, fw:1,
      /* دفعة ٢: باقي اللي كان جوخ مسطّح */
      mm:1, rv:1, dr:1, sl:1, bn:1, fx:1, mz:1, bk:1,
      /* دفعة ٣: آخر الألعاب اللي كانت جوخ مسطّح */
      wm:1, pk:1, dt:1, bw:1 }, 
    /* خلفية + تايلز بس (أزرارهم شفافة فبتغرق في الخشب) */
    tiles: { wsl:1 }
  };
  var CSS = [
    'html body .cafe-host.cafe-host .cafe-scene{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;'
      + 'background:url(assets/tex/cafe-table.jpg) center/cover no-repeat,#1A100A;'
      /* الصورة نفسها فيها حواف خضرا — بنزوّم شوية عشان تتقص */
      + 'transform:scale(1.08)}',
    'html body .cafe-host.cafe-host .cafe-scene::after{content:"";position:absolute;inset:0;'
      + 'background:radial-gradient(58% 42% at 50% 4%,rgba(255,206,140,.22),rgba(255,206,140,0) 70%),'
      + 'linear-gradient(180deg,rgba(5,3,1,.82) 0%,rgba(5,3,1,.42) 17%,rgba(5,3,1,.06) 40%,'
      + 'rgba(5,3,1,.38) 86%,rgba(5,3,1,.74) 100%)}',
    /* بند ٢١: القاعدة دي كانت بتغلب على أي عنصر اللعبة نفسه حاططه absolute، فتحوّله
       relative و top بيبقى نسبة من مكانه في التدفق — فزرار «ابدأ» في الكوبايات
       ولوحة الثعبان كانت بتنزل تحت الشاشة. بنستثني أي عنصر اللعبة مديّاله ستايل
       بنفسها (position/top/left/bottom) ونسيبه يتصرف. */
    /* بند ٢١: بدل ما نفرض position:relative على أولاد الجذر (وكان بيقلب أي عنصر
       اللعبة حاططاه absolute — زرار «ابدأ» في الكوبايات، باد الثعبان، سيف الكوبايات)،
       بنعمل stacking context معزول للجذر والسين راحت ورا المحتوى بـ z-index:-1.
       كده المحتوى فوق الصورة من غير ما نلمس positioning أي لعبة. */
    'html body .cafe-host.cafe-host .cafe-scene-on{isolation:isolate}',
    'html body .cafe-host.cafe-host .cafe-scene-plain [class$="-stage"]{background-color:transparent!important;background-image:none!important}',
    'html body .cafe-host.cafe-host .cafe-scene-on [class$="-top"]{background:none!important;border-color:transparent!important;box-shadow:none!important;'
      + 'border-color:rgba(255,225,180,.14)!important;box-shadow:none!important}',
    'html body .cafe-host.cafe-host .cafe-scene-on:not(.cafe-scene-plain) [class$="-q"]{background:linear-gradient(180deg,#FFFBF0,#EBDCBC)!important;'
      + 'color:#2A190B!important;border:1px solid #D6C098!important;border-radius:18px!important;'
      + 'box-shadow:0 30px 34px -20px rgba(0,0,0,.95),0 6px 10px rgba(0,0,0,.55),inset 0 3px 0 rgba(255,255,255,.85)!important;'
      + 'text-shadow:0 1px 0 rgba(255,255,255,.8)!important}',
    'html body .cafe-host.cafe-host .cafe-scene-on:not(.cafe-scene-plain) [class$="-o"]:not(.ok):not(.no):not(.right):not(.wrong):not(.good):not(.bad){'
      + 'background:linear-gradient(180deg,#E7D2A8,#C6A774)!important;color:#2A190B!important;border:1px solid #B49468!important;'
      + 'box-shadow:0 9px 0 #6A4C26,0 26px 30px -16px rgba(0,0,0,.95),inset 0 2px 0 rgba(255,255,255,.55)!important;'
      + 'text-shadow:0 1px 0 rgba(255,255,255,.55)!important}'
      ,'html body .cafe-host.cafe-host .cafe-scene-tiles [class$="-o"]:not(.ok):not(.no):not(.right):not(.wrong):not(.good):not(.bad){'
      + 'background:linear-gradient(180deg,#E7D2A8,#C6A774)!important;color:#2A190B!important;border:1px solid #B49468!important;'
      + 'box-shadow:0 9px 0 #6A4C26,0 26px 30px -16px rgba(0,0,0,.95),inset 0 2px 0 rgba(255,255,255,.55)!important;'
      + 'text-shadow:0 1px 0 rgba(255,255,255,.55)!important}'
  ].join('\n');
  /* الصورة بتتحمّل من بدري عشان أول ما اللعبة تفتح تبقى جاهزة وميحصلش لمحة سودة */
  try { var pre = new Image(); pre.src = 'assets/tex/cafe-table.jpg'; } catch(e){}
  var st = document.createElement('style'); st.id = 'cafe-scene-css'; st.textContent = CSS;
  document.head.appendChild(st);

  function attach(){
    var host = document.querySelector('.cafe-host');
    if (!host) return;
    var kids = host.children, root = null, i, cn;
    for (i = 0; i < kids.length; i++){
      cn = kids[i].className || '';
      if (typeof cn === 'string' && /-(root|wrap)(\s|$)/.test(cn)) { root = kids[i]; break; }
    }
    if (!root) return;
    var p = (root.className.match(/([a-z0-9]+)-(root|wrap)/) || [])[1];
    var full = !!(p && window.CafeScene.on[p]);
    var tilesOnly = !!(p && window.CafeScene.tiles[p]);
    if (!full && !tilesOnly && !(p && window.CafeScene.bg[p])) return;
    if (root.getAttribute('data-cafe-scene')) return;
    root.setAttribute('data-cafe-scene', '1');
    var d = document.createElement('div');
    d.className = 'cafe-scene'; d.setAttribute('aria-hidden', 'true');
    root.insertBefore(d, root.firstChild);
    root.classList.add('cafe-scene-on');
    if (!full) root.classList.add('cafe-scene-plain');
    if (tilesOnly) root.classList.add('cafe-scene-tiles');
  }
  attach();
  setInterval(attach, 500);
})();
