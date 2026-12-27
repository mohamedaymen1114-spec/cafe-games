/* ============================================================
   دومينو · قواعد اللعب — Money Cafe Games
   Pure rules engine, no DOM, no rendering. Consumed by domino3d.js.
   Modes: normal (to 100) / quick (one round) / fives (كل الخمسات, to 51) / wild (one round, wild tiles)
   ============================================================ */
(function (global) {
'use strict';

/* بلاطات الوايلد: دلوقتي البلاطات اللي فيها صفر. بتتغير من هنا لو محمد قال غير كده. */
var WILD_RULE = { blanks: true, doubles: false };
var MODES = {
  normal: { id:'normal', target:100, singleRound:false, fives:false, wild:false },
  quick:  { id:'quick',  target:0,   singleRound:true,  fives:false, wild:false },
  fives:  { id:'fives',  target:51,  singleRound:false, fives:true,  wild:false },
  wild:   { id:'wild',   target:0,   singleRound:true,  fives:false, wild:true  }
};

function rnd(seed) {
  var s = (seed >>> 0) || 1;
  return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function shuffle(arr, rand) {
  for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(rand() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
  return arr;
}
function pips(h) { var s = 0; for (var i = 0; i < h.length; i++) s += h[i].a + h[i].b; return s; }
function fullSet(wild) {
  var out = [];
  for (var a = 0; a < 7; a++) for (var b = 0; b <= a; b++) {
    var t = { id: a + '-' + b, a: a, b: b };
    if (wild) t.wild = (WILD_RULE.blanks && (a === 0 || b === 0)) || (WILD_RULE.doubles && a === b);
    out.push(t);
  }
  return out;
}

function Game(opts) {
  opts = opts || {};
  var mode = MODES[opts.mode] || MODES.normal;
  this.mode = mode;
  this.seats = Math.max(2, Math.min(4, opts.players || 2));
  this.teams = !!opts.teams && this.seats === 4;
  this.rand = rnd(opts.seed || (Date.now() & 0x7fffffff));
  this.scores = [];
  for (var i = 0; i < this.seats; i++) this.scores.push(0);
  this.round = 0;
  this.over = false;
  this.log = [];
  this.startRound();
}

Game.prototype.teamOf = function (p) { return this.teams ? (p % 2) : p; };

Game.prototype.startRound = function () {
  this.round++;
  var deck = shuffle(fullSet(this.mode.wild), this.rand);
  var per = this.seats === 2 ? 7 : (this.seats === 3 ? 7 : 7);
  if (deck.length < per * this.seats) per = Math.floor(deck.length / this.seats);
  this.hands = [];
  for (var i = 0; i < this.seats; i++) this.hands.push(deck.splice(0, per));
  this.boneyard = deck;
  this.chain = [];          // [{tile, left, right}] left/right are effective values on the table
  this.left = null; this.right = null;
  this.turn = 0;
  this.passes = 0;
  this.roundOver = false;
  this.roundWinner = null;
  this.lastScore = 0;
  this.log = [];
  this._pickStarter();
  return this.state();
};

// the highest double opens, otherwise the heaviest tile
Game.prototype._pickStarter = function () {
  var best = -1, bestP = 0, bestD = false;
  for (var p = 0; p < this.seats; p++) for (var k = 0; k < this.hands[p].length; k++) {
    var t = this.hands[p][k], d = t.a === t.b, w = t.a + t.b;
    if ((d && !bestD) || (d === bestD && w > best)) { bestD = d; best = w; bestP = p; }
  }
  this.turn = bestP;
};

Game.prototype.endsFor = function (tile, end) {
  // effective (left,right) if this tile is placed on that end; null when illegal
  var open = end === 'l' ? this.left : this.right;
  if (this.chain.length === 0) return { l: tile.a, r: tile.b };
  if (tile.wild) {
    if (tile.a === open) return end === 'l' ? { l: tile.b, r: open } : { l: open, r: tile.b };
    if (tile.b === open) return end === 'l' ? { l: tile.a, r: open } : { l: open, r: tile.a };
    return end === 'l' ? { l: tile.a, r: open } : { l: open, r: tile.a };
  }
  if (tile.b === open) return end === 'l' ? { l: tile.a, r: open } : { l: open, r: tile.a };
  if (tile.a === open) return end === 'l' ? { l: tile.b, r: open } : { l: open, r: tile.b };
  return null;
};

Game.prototype.legalMoves = function (p) {
  var hand = this.hands[p], out = [];
  for (var k = 0; k < hand.length; k++) {
    var t = hand[k];
    if (this.chain.length === 0) { out.push({ tile: t, end: 'r', left: t.a, right: t.b }); continue; }
    var ends = ['l', 'r'];
    for (var e = 0; e < 2; e++) {
      var r = this.endsFor(t, ends[e]);
      if (!r) continue;
      // a tile matching both ends shows up twice, once per end: that is correct play
      out.push({ tile: t, end: ends[e], left: r.l, right: r.r });
    }
  }
  return out;
};

Game.prototype._scoreMove = function () {
  if (!this.mode.fives || this.chain.length === 0) return 0;
  var sum = this.left + this.right;
  return (sum > 0 && sum % 5 === 0) ? sum / 5 : 0;
};

Game.prototype.play = function (p, tileId, end) {
  if (this.roundOver || this.over || p !== this.turn) return null;
  var mv = null, moves = this.legalMoves(p);
  for (var i = 0; i < moves.length; i++) if (moves[i].tile.id === tileId && (moves[i].end === end || moves.length && !end)) { mv = moves[i]; break; }
  if (!mv) for (var j = 0; j < moves.length; j++) if (moves[j].tile.id === tileId) { mv = moves[j]; break; }
  if (!mv) return null;
  var hand = this.hands[p], k = -1;
  for (var h = 0; h < hand.length; h++) if (hand[h].id === tileId) { k = h; break; }
  if (k < 0) return null;
  hand.splice(k, 1);
  if (this.chain.length === 0) { this.left = mv.left; this.right = mv.right; }
  else if (mv.end === 'l') this.left = mv.left; else this.right = mv.right;
  this.chain.push({ tile: mv.tile, left: mv.left, right: mv.right, end: mv.end });
  var gained = this._scoreMove();
  if (gained) { this.scores[p] += gained; this.lastScore = gained; }
  else this.lastScore = 0;
  this.passes = 0;
  this.log.push({ p: p, tile: tileId, end: mv.end, score: gained, sum: this.left + this.right });
  if (hand.length === 0) this._finishRound(p, 'domino');
  else if (this.mode.fives && this.scores[p] >= this.mode.target) this._finishRound(p, 'target');
  else this._advance();
  return this.state();
};

Game.prototype.draw = function (p) {
  if (this.roundOver || this.over || p !== this.turn) return null;
  if (!this.boneyard.length) return null;
  this.hands[p].push(this.boneyard.pop());
  return this.state();
};

Game.prototype.pass = function (p) {
  if (this.roundOver || this.over || p !== this.turn) return null;
  if (this.legalMoves(p).length) return null;
  if (this.boneyard.length) return null;
  this.passes++;
  if (this.passes >= this.seats) { this._finishRound(null, 'blocked'); return this.state(); }
  this._advance();
  return this.state();
};

Game.prototype._advance = function () { this.turn = (this.turn + 1) % this.seats; };

Game.prototype._finishRound = function (winner, why) {
  this.roundOver = true;
  this.roundEnd = why;
  if (why === 'blocked') {
    var low = Infinity; winner = 0;
    for (var p = 0; p < this.seats; p++) { var s = pips(this.hands[p]); if (s < low) { low = s; winner = p; } }
  }
  if (why === 'target') { this.roundWinner = winner; }
  else {
    this.roundWinner = winner;
    if (!this.mode.fives) {
      var total = 0;
      for (var q = 0; q < this.seats; q++) if (q !== winner) total += pips(this.hands[q]);
      this.scores[winner] += total;
      this.lastScore = total;
    }
  }
  if (this.mode.singleRound) this.over = true;
  else if (this.mode.fives && this.scores[this.roundWinner] >= this.mode.target) this.over = true;
  else if (!this.mode.fives && this.scores[this.roundWinner] >= this.mode.target) this.over = true;
};

Game.prototype.winner = function () {
  if (!this.over) return null;
  var best = 0;
  for (var p = 1; p < this.seats; p++) if (this.scores[p] > this.scores[best]) best = p;
  return best;
};

// simple opponent: score in fives mode, otherwise shed heavy tiles, keep doubles for the open ends
Game.prototype.aiChoose = function (p) {
  var moves = this.legalMoves(p);
  if (!moves.length) return null;
  var best = moves[0], bestV = -1e9;
  for (var i = 0; i < moves.length; i++) {
    var m = moves[i], v = 0;
    if (this.mode.fives) {
      var sum = this.left === null ? m.left + m.right : (m.end === 'l' ? m.left + this.right : this.left + m.right);
      if (sum > 0 && sum % 5 === 0) v += 20 + sum / 5 * 3;
    }
    v += (m.tile.a + m.tile.b) * 0.6;
    if (m.tile.a === m.tile.b) v += 1.5;
    v += this.rand() * 0.8;
    if (v > bestV) { bestV = v; best = m; }
  }
  return best;
};

Game.prototype.state = function () {
  return {
    mode: this.mode.id, round: this.round, seats: this.seats, teams: this.teams,
    turn: this.turn, chain: this.chain, left: this.left, right: this.right,
    hand: this.hands[this.turn], hands: this.hands.map(function (h) { return h.length; }),
    boneyard: this.boneyard.length, scores: this.scores.slice(),
    roundOver: this.roundOver, roundEnd: this.roundEnd || null, roundWinner: this.roundWinner,
    over: this.over, lastScore: this.lastScore
  };
};

global.DominoRules = { Game: Game, MODES: MODES, WILD_RULE: WILD_RULE, pips: pips, fullSet: fullSet };
if (typeof module !== 'undefined' && module.exports) module.exports = global.DominoRules;
})(typeof window !== 'undefined' ? window : globalThis);
