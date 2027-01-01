/* قالب المسابقات: نفس تخطيط «المعلومات العامة» بعرض الشاشة.
   كل لعبة مسابقة كانت بتحبس المحتوى في عمود ٣٠٠–٣٨٠ بكسل (max-width:min(100%,NNvh))
   وده اللي كان بيخلي ٦٤٠ بكسل فاضي على كل جنب. ده يوسّع السؤال والإجابات لعرض الشاشة. */
(function(){
'use strict';
var P = ['fg','cu','dn','ws','ch','wsp','nb','gp','hg','tf','sy','an','wl','wsl','ml','sp','wh','pz','sm','hr','cp','cap','bn','fx','cv'];
var css = '';
P.forEach(function(p){
  css +=
    '.'+p+'-root{padding-left:clamp(16px,3.6vw,64px) !important;padding-right:clamp(16px,3.6vw,64px) !important;'+
      'padding-top:calc(var(--hudh,51px) + 26px + env(safe-area-inset-top)) !important}'+
    /* الإجابات كلها لون واحد محايد: الأحمر والأخضر قبل الإجابة بيوحيوا بصح/غلط */
    '.'+p+'-opts > button:not(.ok):not(.no), .'+p+'-opts > div > button:not(.ok):not(.no){'+
      'background:linear-gradient(180deg,#FFEFC4,#E0A63A) !important;color:#123322 !important;border-color:#F3C56A !important}'+
    '.'+p+'-stage{width:100% !important;max-width:none !important;display:flex !important;flex-direction:column !important;'+
      'align-items:center !important;justify-content:center !important;gap:clamp(14px,2.2vh,22px) !important}'+
    /* صندوق السؤال ٦٥–٧٥٪ من العرض ونصه ٢٦–٣٢px */
    '.'+p+'-q{width:min(100%,90vw) !important;max-width:none !important;margin:0 auto !important;'+
      'font-size:clamp(24px,3.4vh,32px) !important;padding:clamp(18px,3vh,30px) 20px !important}'+
    /* الإجابات: كل زرار ~٤٨٪ عرض و~٢٨٪ ارتفاع، بفراغ حقيقي بينها */
    '.'+p+'-opts{max-width:none !important;width:min(100%,90vw) !important;margin:0 auto !important;'+
      'grid-template-columns:1fr 1fr !important;grid-auto-rows:minmax(0,1fr) !important;'+
      'gap:clamp(16px,2.4vh,24px) !important;flex:0 1 auto !important;'+
      'height:clamp(200px,30vh,260px) !important;min-height:0 !important}'+
    '.'+p+'-opts > button{padding:0 12px !important;font-size:clamp(30px,4.2vh,36px) !important;line-height:1.2 !important}'+
    '.'+p+'-opts > div > button{padding:0 12px !important;font-size:clamp(30px,4.2vh,36px) !important;line-height:1.2 !important}'+
    '.'+p+'-track{max-width:none !important}'+
    'html body .cafe-host .'+p+'-root{padding-top:calc(var(--hudh,51px) + 26px + env(safe-area-inset-top)) !important}'+
    'html body .cafe-host .'+p+'-name{margin-top:8px !important}'+
    /* الشريط المكرر تحت: نسيب رسالة الصح/الغلط ونشيل شريط الشرح الطويل */
    'html body .cafe-host .'+p+'-tip{display:none !important}'+
    '.'+p+'-msg{font-size:16px !important;margin:6px auto !important}'+
    /* شريط النتيجة/الشرح وشريط التقدم لازم يكونوا جوه الشاشة بمسافة، مش ملزوقين في الحد */
    'html body .cafe-host .'+p+'-root.'+p+'-root{padding-bottom:calc(22px + env(safe-area-inset-bottom)) !important}'+
    'html body .cafe-host .'+p+'-root.'+p+'-root.'+p+'-root{padding-bottom:calc(22px + env(safe-area-inset-bottom)) !important}'+
    'html body .cafe-host .'+p+'-track.'+p+'-track{margin:6px auto 10px !important}'+
    'html body .cafe-host .'+p+'-msg.'+p+'-msg{margin:2px auto 12px !important}';
});
/* من سيربح: في اللاندسكيب السلم يبقى عمود ضيق على الجنب، والسؤال والإجابات واخدين باقي العرض
   (كان السلم واخد نص الشاشة فاضي والمحتوى محبوس في عمود ٥٠٠px) */
css += '@media (min-width:900px) and (orientation:landscape){'+
  'html body .cafe-host .ml-stage{display:grid !important;grid-template-columns:minmax(0,1fr) clamp(250px,20vw,330px) !important;'+
    'grid-template-rows:auto auto auto auto !important;gap:12px clamp(16px,2vw,28px) !important;align-items:center !important;'+
    'align-content:center !important;justify-items:stretch !important;width:100% !important;max-width:none !important}'+
  'html body .cafe-host .ml-ladder{grid-column:2 !important;grid-row:1 / span 4 !important;width:100% !important;max-width:none !important;'+
    'align-self:center !important;gap:3px !important;padding-left:44px !important}'+
  'html body .cafe-host .ml-step{padding:3px 10px !important;font-size:15px !important}'+
  'html body .cafe-host .ml-q{grid-column:1 !important;grid-row:1 !important;width:100% !important;max-width:none !important;'+
    'font-size:clamp(24px,3.2vh,32px) !important;padding:clamp(16px,2.6vh,26px) 20px !important}'+
  'html body .cafe-host .ml-opts{grid-column:1 !important;grid-row:2 !important;width:100% !important;max-width:none !important;'+
    'height:clamp(180px,26vh,230px) !important;gap:clamp(12px,2vh,20px) !important}'+
  'html body .cafe-host .ml-o{font-size:clamp(24px,3.2vh,32px) !important;padding:0 10px !important}'+
  'html body .cafe-host .ml-acts{grid-column:1 !important;grid-row:3 !important;width:100% !important;max-width:none !important}'+
  'html body .cafe-host .ml-msg{grid-column:1 !important;grid-row:4 !important}'+
  'html body .cafe-host .ml-tip.ml-tip{display:none !important}'+
  'html body .cafe-host .ml-root.ml-root{padding-bottom:calc(20px + env(safe-area-inset-bottom)) !important}'+
'}';
var st = document.createElement('style');
st.id = 'quizfit';
st.textContent = css;
document.head.appendChild(st);
})();
