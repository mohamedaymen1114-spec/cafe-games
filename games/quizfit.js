/* قالب المسابقات: نفس تخطيط «المعلومات العامة» بعرض الشاشة.
   كل لعبة مسابقة كانت بتحبس المحتوى في عمود ٣٠٠–٣٨٠ بكسل (max-width:min(100%,NNvh))
   وده اللي كان بيخلي ٦٤٠ بكسل فاضي على كل جنب. ده يوسّع السؤال والإجابات لعرض الشاشة. */
(function(){
'use strict';
var P = ['fg','cu','dn','ws','ch','wsp','nb','gp','hg','tf','sy','an','wl','ml','sp','wh','pz','sm'];
var css = '';
P.forEach(function(p){
  css +=
    '.'+p+'-root{padding-left:clamp(16px,3.6vw,64px) !important;padding-right:clamp(16px,3.6vw,64px) !important;'+
      'padding-top:calc(54px + env(safe-area-inset-top)) !important}'+
    /* الإجابات كلها لون واحد محايد: الأحمر والأخضر قبل الإجابة بيوحيوا بصح/غلط */
    '.'+p+'-opts > button:not(.ok):not(.no), .'+p+'-opts > div > button:not(.ok):not(.no){'+
      'background:linear-gradient(180deg,#FFEFC4,#E0A63A) !important;color:#123322 !important;border-color:#F3C56A !important}'+
    '.'+p+'-stage{width:100% !important;max-width:none !important}'+
    '.'+p+'-opts{max-width:none !important;width:100% !important;gap:clamp(10px,1.8vh,18px) !important;'+
      'flex:1 1 auto !important;min-height:clamp(120px,26vh,240px)}'+
    '.'+p+'-opts > button{padding:clamp(14px,2.4vh,26px) 10px !important;font-size:clamp(17px,2.6vh,26px) !important;line-height:1.3 !important}'+
    '.'+p+'-opts > div > button{padding:clamp(14px,2.4vh,26px) 10px !important;font-size:clamp(17px,2.6vh,26px) !important}'+
    '.'+p+'-track{max-width:none !important}'+
    '.'+p+'-msg{font-size:16px !important}';
});
var st = document.createElement('style');
st.id = 'quizfit';
st.textContent = css;
document.head.appendChild(st);
})();
