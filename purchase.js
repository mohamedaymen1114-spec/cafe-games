/* ============================================================
   buying coins: the only place in the app that touches money.
   One entry point (CafePurchase.openWallet) and one set of calls.
   A Play build swaps send() and packages() here for Play Billing and
   nothing else changes: no screen calls the backend for money, and no
   screen opens an outside payment route.
   ============================================================ */
(function (global) {
'use strict';

var MODE = 'transfer';   /* 'transfer' today; 'play-billing' in a Play build */

function B(){ return global.CafeBackend; }
function need(){
  if (!B() || !B().signedIn()) throw new Error('auth required');
  return B();
}

var P = {
  mode: function(){ return MODE; },
  openWallet: function(){ if (typeof global.showCoins === 'function') global.showCoins(); },
  openAdmin: function(){ if (typeof global.showCoinAdmin === 'function') global.showCoinAdmin(); },
  packages: function(){ return need().coinsPackages(); },
  packagesTable: function(){ return need().coinsPackagesTable(); },
  mine: function(){ return need().coinsMine(); },
  isAdmin: function(){ return need().coinsIsAdmin(); },
  pending: function(){ return need().coinsPending(); },
  confirm: function(id, approve, note){ return need().coinsConfirm(id, approve, note); },
  payDetails: function(){ return need().paySettings(); },
  tiers: function(){ return need().vipTiers(); },
  /* his own settings, behind the same admin check the server enforces */
  paySettingsSet: function(v, i, n){ return need().paySettingsSet(v, i, n); },
  tiersAdmin: function(){ return need().vipTiersAdmin(); },
  tierAdd: function(label, perks, price, period){ return need().vipTierAdd(label, perks, price, period); },
  tierRemove: function(id){ return need().vipTierRemove(id); },
  /* the transfer path: this writes a request row and can never credit a coin.
     a Play build replaces this one function with the billing call. */
  send: function(coins){
    if (MODE !== 'transfer') throw new Error('billing not installed');
    return need().coinsRequest(coins, 'cash');
  }
};

global.CafePurchase = P;
})(window);
