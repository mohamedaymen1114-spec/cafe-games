/* dragon - five columns by five rows, the W always in the four corners, wins are
   connected groups of three or more, no tumble and no scatter. the multiplier comes
   from a stage counter that fills as real wins land, and the three dragon statues
   fire on the way up. the screen comes from slotkit; this file is the game. */
(function(){
'use strict';

var SYM = {
  1: 'dragonRed', 2: 'dragonGreen', 3: 'dragonBlue',
  4: 'dragonPurple', 5: 'dragonGold', 6: 'dragonEye', 7: 'wild'
};

var GAME = window.SlotKit.create({
  id: 'dragon',
  name: 'كنز التنين',
  cols: 5, rows: 5,
  room: 'assets/machines/dragon/room-dragon.webp',
  rpc: 'play_dragon',
  stake: 50,
  emblem: 'wild',
  roll: [2,3,4,5,6,1],
  symbol: function(v){ return SYM[v] || 'dragonRed'; },
  freeField: 'free_left',
  /* the painted dragon set: every file its own, nothing borrowed */
  imgFor: function(v){
    var A = 'assets/machines/dragon/';
    return {
      1: A + 'sym-ruby.webp',
      2: A + 'sym-jade.webp',
      3: A + 'sym-emerald.webp',
      4: A + 'sym-scale.webp',
      5: A + 'sym-coin.webp',
      6: A + 'sym-head.webp',
      7: A + 'sym-wild.webp'
    }[v] || null;
  },
  isScatter: function(){ return false; },
  tiers: [[10,'كسب كبير'],[25,'كسب ضخم'],[50,'كسب خارق'],[100,'كسب ملحمي'],[200,'كسب أسطوري']],

  /* the counter sits over the board and the three statues stand to its right: both
     read the same number, so the player always knows how close the next dragon is */
  hud: function(root, S, panel){
    var wrap = document.createElement('div');
    wrap.className = 'drg-hud';
    wrap.innerHTML = '<div class="drg-count"><b>0</b><i>/ 15</i></div>'
      + '<div class="drg-statues">'
      + '<span class="drg-statue" data-i="1"><img src="assets/machines/dragon/sym-head.webp" alt=""></span>'
      + '<span class="drg-statue" data-i="2"><img src="assets/machines/dragon/sym-head.webp" alt=""></span>'
      + '<span class="drg-statue" data-i="3"><img src="assets/machines/dragon/sym-head.webp" alt=""></span>'
      + '</div>';
    (panel || root).appendChild(wrap);
    S.drgWrap = wrap;
    /* the opening board wears the machine's shape: the W in the four corners */
    setTimeout(function(){ try { if (cfg.firstGrid) GAME.paint(cfg.firstGrid, []); } catch(e){} }, 80);
  },
  onResult: function(res, S){
    var n = Number(res.stage) || 0;
    var box = S.drgWrap;
    if (!box) return;
    var num = box.querySelector('.drg-count b');
    if (num) num.textContent = String(n);
    var st = box.querySelectorAll('.drg-statue');
    /* a statue lights when the counter passes its stage: 5, 10, 15 */
    for (var i = 0; i < st.length; i++){
      var need = (i + 1) * 5;
      if (n >= need) st[i].classList.add('on'); else st[i].classList.remove('on');
    }
    var eff = res.effects || [];
    if (eff.length){
      var pop = document.createElement('div');
      pop.className = 'drg-fx';
      pop.textContent = eff.indexOf('dragon3') >= 0 ? 'التنين التالت · مضاعفة ×٣' :
                        (eff.indexOf('dragon2') >= 0 ? 'التنين التاني · يشيل أعمدة' : 'التنين الأول · صحى');
      box.appendChild(pop);
      setTimeout(function(){ if (pop.parentNode) pop.parentNode.removeChild(pop); }, 1900);
    }
  },

  firstGrid: (function(){
    /* the shape of the machine, before the first spin: the W in the four corners */
    var g = [], c, r;
    for (c = 0; c < 5; c++){ g[c] = []; for (r = 0; r < 5; r++) g[c][r] = 1 + ((c * 3 + r * 5) % 6); }
    g[0][0] = 7; g[4][0] = 7; g[0][4] = 7; g[4][4] = 7;
    return g;
  })(),

  introScene: function(scene){
    var f = document.createElement('div');
    f.style.cssText = 'position:absolute;inset:0;background:radial-gradient(60% 50% at 50% 60%,rgba(255,140,40,.55),rgba(0,0,0,0) 70%);';
    scene.appendChild(f);
  },

  /* what paid in this step: every connected group of three or more */
  litFor: function(grid, step){
    var lit = [];
    var groups = (step && step.groups) || [];
    for (var i = 0; i < groups.length; i++) lit.push(Number(groups[i].sym));
    if (lit.length) return lit;
    /* the server sends the groups on the spin result, not on the step: fall back to
       the biggest repeated symbol so the board still shows what paid */
    var counts = {}, c, r;
    for (c = 0; c < 5; c++) for (r = 0; r < 5; r++){
      var v = grid[c][r];
      if (v !== 7) counts[v] = (counts[v] || 0) + 1;
    }
    for (var k in counts) if (counts[k] >= 3) lit.push(Number(k));
    return lit;
  }
});

window.CafeGames.register({
  id: 'dragon',
  name: 'كنز التنين',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M3 17c3-1 4-4 6-6 2-2 5-3 7-1 2 2 1 5-1 6-2 1-4 0-5-1"/><path d="M14 5h.01"/></svg>',
  tagline: '٥×٥ · توصيل ٣+ · تماثيل التنين',
  mount: GAME.mount
});
window.DragonGame = { state: GAME.state };
})(typeof window !== 'undefined' ? window : this);
