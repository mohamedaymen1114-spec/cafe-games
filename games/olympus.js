/* olympus - six by five, pays anywhere from eight, tumble, orb, four scatters open
   fifteen free spins. the screen comes from slotkit; this file is the game. */
(function(){
'use strict';

var SYM = {
  1: 'zeus', 2: 'bolt', 3: 'ring', 4: 'cup',
  5: 'gemRed', 6: 'gemPurple', 7: 'gemBlue', 8: 'gemGreen',
  9: 'scatter', 10: 'orb'
};

var GAME = window.SlotKit.create({
  id: 'olympus',
  name: 'OLYMPUS',
  cols: 6, rows: 5,
  room: 'assets/machines/olympus/room-olympus.webp',
  rpc: 'play_olympus',
  stake: 50,
  emblem: 'zeus',
  roll: [2,3,4,5,6,7,8,1],
  symbol: function(v){ return SYM[v] || 'gemRed'; },
  freeField: 'free_left',
  /* the painted set the art agent drew for this game, one file per symbol */
  imgFor: function(v){
    var A = 'assets/art/sets/olympus/';
    return {
      1: A + 'olympus_zeus_256.png',
      2: A + 'olympus_lightning_256.png',
      3: A + 'olympus_ring_256.png',
      4: A + 'olympus_kylix_256.png',
      5: A + 'olympus_gem_256.png',
      6: A + 'olympus_helmet_256.png',
      7: A + 'olympus_lyre_256.png',
      8: A + 'olympus_coin_256.png',
      9: A + 'olympus_scatter_256.png'
    }[v] || null;
  },
  /* olympus is the machine that carries the orb panel: the values land on the left
     of the board and stay there through the free round */
  orbPanel: true,
  isScatter: function(v){ return Number(v) === 9; },
  scatterShape: 'scatter',
  tiers: [[10,'كسب كبير'],[25,'كسب ضخم'],[50,'كسب خارق'],[100,'كسب ملحمي'],[500,'كسب أسطوري']],
  /* the opening: a storm over the mountain, two strikes, then the god appears */
  introScene: function(scene){
    var ns = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(ns, 'svg');
    s.setAttribute('viewBox', '0 0 100 100');
    s.setAttribute('class', 'sk-bolt');
    s.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    s.innerHTML = '<path d="M18 0 8 34h9L4 62h10L2 100" fill="none" stroke="#CFE9FF" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M84 0 92 30h-8l10 30h-9l10 40" fill="none" stroke="#CFE9FF" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<path d="M18 0 8 34h9L4 62" fill="none" stroke="#fff" stroke-width=".7"/>';
    scene.appendChild(s);
    var mount = document.createElement('div');
    mount.style.cssText = 'position:absolute;inset:auto 0 0 0;height:34%;'
      + 'background:linear-gradient(180deg,rgba(20,10,40,0),#120a20 62%);'
      + 'clip-path:polygon(0 100%,0 62%,14% 40%,30% 58%,44% 26%,58% 52%,72% 34%,88% 56%,100% 44%,100% 100%)';
    scene.appendChild(mount);
  },
  /* what paid in this step: eight or more of a symbol anywhere on the board */
  litFor: function(grid){
    var counts = {}, c, r, v;
    for (c=0;c<6;c++) for (r=0;r<5;r++){ v = grid[c][r]; counts[v] = (counts[v]||0)+1; }
    var lit = [];
    for (var k in counts) if (Number(k) <= 8 && counts[k] >= 8) lit.push(Number(k));
    return lit;
  }
});

window.CafeGames.register({
  id: 'olympus',
  name: 'ملك أوليمبوس',
  art: '<svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#F3C56A" stroke-width="1.6" stroke-linecap="round"><path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/></svg>',
  tagline: 'كسب في أي مكان · تومبل · مضاعفات',
  mount: GAME.mount
});
window.OlympusGame = { state: GAME.state };
})(typeof window !== 'undefined' ? window : this);
