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
  symbol: function(v){ return SYM[v] || 'gemRed'; },
  freeField: 'free_left',
  tiers: [[10,'BIG WIN'],[25,'MEGA WIN'],[50,'SUPER WIN'],[100,'EPIC WIN'],[500,'LEGENDARY']],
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
