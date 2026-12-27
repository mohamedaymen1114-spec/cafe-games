/* بالِت مشرق لامع لكل ألعاب الأسئلة: أزرق ملكي + إطار دهبي + أزرار 3D */
(function(){
  var P = ['cp','fg','cu','dn','an','ml','ws','wh','wm','wsp'];
  var B = ['bk','g2','cd','mn','pp','sl','hg','tf','sy','pz'];
  var css = '';
  P.forEach(function(p){
    css +=
    'html body .' + p + '-root, body .cafe-host .' + p + '-root, body .cafe-game .' + p + '-root{background:' +
      'radial-gradient(120% 60% at 50% -10%, #3C6BFF 0%, rgba(60,107,255,0) 62%),' +
      'radial-gradient(90% 50% at 50% 110%, #F5A623 0%, rgba(245,166,35,0) 55%),' +
      'linear-gradient(180deg,#18307E 0%,#0E2060 55%,#0A1746 100%) !important;' +
      'padding:calc(64px + env(safe-area-inset-top)) 46px calc(78px + env(safe-area-inset-bottom)) !important;' +
      'box-sizing:border-box !important}\n' +
    '.' + p + '-name{color:#FFD966 !important;text-shadow:0 2px 6px rgba(0,0,0,.55)}\n' +
    '.' + p + '-box{background:linear-gradient(180deg,#2B4FC4,#16296E) !important;border:2px solid #F5C451 !important;' +
      'box-shadow:0 4px 0 rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.35) !important}\n' +
    '.' + p + '-box span{color:#FFE9A8 !important}\n' +
    '.' + p + '-box b{color:#FFFFFF !important}\n' +
    '.' + p + '-q,' + '.' + p + '-card,' + '.' + p + '-flag{background:linear-gradient(180deg,#3A63E8 0%,#23409F 55%,#1A2F7C 100%) !important;' +
      'border:3px solid #F5C451 !important;color:#FFFFFF !important;text-shadow:0 2px 5px rgba(0,0,0,.45);' +
      'box-shadow:0 14px 30px rgba(0,0,0,.5),inset 0 2px 0 rgba(255,255,255,.28) !important}\n' +
    '.' + p + '-o{border:3px solid #F5C451 !important;color:#FFFFFF !important;text-shadow:0 2px 4px rgba(0,0,0,.4);' +
      'border-radius:15px !important;box-shadow:0 8px 0 rgba(0,0,0,.28),inset 0 3px 0 rgba(255,255,255,.3) !important}\n' +
    '.' + p + '-o:nth-child(1){background:linear-gradient(180deg,#FF6B6B 0%,#D92D2D 100%) !important}\n' +
    '.' + p + '-o:nth-child(2){background:linear-gradient(180deg,#5B8CFF 0%,#2551D6 100%) !important}\n' +
    '.' + p + '-o:nth-child(3){background:linear-gradient(180deg,#4ADE80 0%,#159C4B 100%) !important}\n' +
    '.' + p + '-o:nth-child(4){background:linear-gradient(180deg,#FFC44D 0%,#E08A00 100%) !important}\n' +
    '.' + p + '-o.ok{background:linear-gradient(180deg,#3DE07F,#0E8C42) !important;border-color:#B9F5CE !important;color:#04230F !important;text-shadow:none}\n' +
    '.' + p + '-o.no{background:linear-gradient(180deg,#B93A3A,#6E1414) !important;border-color:#F0A0A0 !important}\n' +
    '.' + p + '-tip{background:linear-gradient(180deg,rgba(43,79,196,.95),rgba(14,32,96,.95)) !important;' +
      'border:2px solid rgba(245,196,81,.75) !important;color:#EAF0FF !important}\n' +
    '.' + p + '-act,' + '.' + p + '-btn:not(.on){background:linear-gradient(180deg,#FFD966,#E0A21F) !important;color:#22160A !important;' +
      'border:2px solid #FFF0B8 !important;border-radius:14px !important;' +
      'box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55) !important}\n' +
    '.' + p + '-act{background:linear-gradient(180deg,#FFD966,#E0A21F) !important;color:#22160A !important;' +
      'border:2px solid #FFF0B8 !important;box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55) !important;border-radius:14px !important}\n' +
    '.' + p + '-msg{color:#FFE9A8 !important;text-shadow:0 1px 3px rgba(0,0,0,.5)}\n';
  });
  B.forEach(function(p){
    css +=
    'html body .' + p + '-root, body .cafe-host .' + p + '-root{background:' +
      'radial-gradient(120% 60% at 50% -10%, #3C6BFF 0%, rgba(60,107,255,0) 62%),' +
      'linear-gradient(180deg,#18307E 0%,#0E2060 58%,#0A1746 100%) !important;' +
      'padding:calc(60px + env(safe-area-inset-top)) 42px calc(70px + env(safe-area-inset-bottom)) !important;' +
      'box-sizing:border-box !important}\n' +
    '.' + p + '-root .' + p + '-name{color:#FFD966 !important;text-shadow:0 2px 6px rgba(0,0,0,.55)}\n' +
    '.' + p + '-act,' + '.' + p + '-btn:not(.on){background:linear-gradient(180deg,#FFD966,#E0A21F) !important;color:#22160A !important;' +
      'border:2px solid #FFF0B8 !important;border-radius:14px !important;' +
      'box-shadow:0 5px 0 rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.55) !important}\n' +
    '.' + p + '-tip{background:linear-gradient(180deg,rgba(43,79,196,.95),rgba(14,32,96,.95)) !important;' +
      'border:2px solid rgba(245,196,81,.7) !important;color:#EAF0FF !important}\n';
  });
  // 2048: board must fill the screen, no dead space under the grid
  css +=
    'html body .g2-root{padding:calc(58px + env(safe-area-inset-top)) 40px calc(66px + env(safe-area-inset-bottom)) !important}\n' +
    'html body .g2-stage{align-content:center !important;gap:14px !important}\n' +
    'html body .g2-board{max-width:min(100%,86vh) !important}\n';
  function inject(){
    if (document.getElementById('bright-css')) return;
    var st = document.createElement('style'); st.id = 'bright-css'; st.textContent = css;
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
  window.CafeBright = { inject: inject };
})();
