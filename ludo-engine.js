/* ============================================================
   لودو — rules engine + computer player (no DOM)
   Egyptian café ludo: 4 players, 4 tokens each, one die.
   Board: 15x15 grid, 52-cell track, 5-cell home column, home.
   ============================================================ */
(function (global) {
'use strict';

var TRACK = [
  [6,1],[6,2],[6,3],[6,4],[6,5],
  [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],
  [0,7],
  [0,8],[1,8],[2,8],[3,8],[4,8],[5,8],
  [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
  [7,14],
  [8,14],[8,13],[8,12],[8,11],[8,10],[8,9],
  [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
  [14,7],
  [14,6],[13,6],[12,6],[11,6],[10,6],[9,6],
  [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
  [7,0],
  [6,0]
];

var START = [0, 13, 26, 39];
var SAFE = [0, 8, 13, 21, 26, 34, 39, 47];

var HOME_COL = [
  [[7,1],[7,2],[7,3],[7,4],[7,5]],
  [[1,7],[2,7],[3,7],[4,7],[5,7]],
  [[7,13],[7,12],[7,11],[7,10],[7,9]],
  [[13,7],[12,7],[11,7],[10,7],[9,7]]
];

var YARD = [
  [[1,1],[1,4],[4,1],[4,4]],
  [[1,10],[1,13],[4,10],[4,13]],
  [[10,10],[10,13],[13,10],[13,13]],
  [[10,1],[10,4],[13,1],[13,4]]
];

var FINISH = 57;          // 0..51 track, 52..56 home column, 57 home
var HOME_START = 52;
var TOKENS = 4;

function Ludo(opts){
  opts = opts || {};
  this.players = opts.players || 4;
  this.difficulty = opts.difficulty || 'medium';
  this.tokens = [];        // [player][token] = -1 base, 0..57
  this.turn = 0;
  this.dice = 0;
  this.sixStreak = 0;
  this.rolls = 0;
  this.winner = -1;
  this.ranking = [];
  this.log = [];
  this.newGame();
}

Ludo.prototype.newGame = function(){
  var p, t;
  this.tokens = [];
  for (p=0;p<4;p++){
    this.tokens[p] = [];
    for (t=0;t<TOKENS;t++) this.tokens[p][t] = -1;
  }
  this.turn = 0;
  this.dice = 0;
  this.sixStreak = 0;
  this.rolls = 0;
  this.winner = -1;
  this.ranking = [];
  this.log = [];
};

Ludo.prototype.active = function(){ return this.players; };

/* absolute track cell index for a token position, or null when off track */
Ludo.prototype.cellOf = function(player, pos){
  if (pos < 0 || pos > 51) return null;
  return (START[player] + pos) % 52;
};

Ludo.prototype.coordOf = function(player, pos){
  var i;
  if (pos < 0) return YARD[player][0];
  if (pos <= 51) return TRACK[(START[player] + pos) % 52];
  if (pos < FINISH) return HOME_COL[player][pos - HOME_START];
  return [7,7];
};

Ludo.prototype.isSafeCell = function(cell){
  for (var i=0;i<SAFE.length;i++) if (SAFE[i] === cell) return true;
  return false;
};

Ludo.prototype.roll = function(rng){
  this.dice = rng ? rng() : (1 + Math.floor(Math.random() * 6));
  this.rolls++;
  return this.dice;
};

Ludo.prototype.legalMoves = function(player, dice){
  var out = [], t, pos, target;
  for (t=0;t<TOKENS;t++){
    pos = this.tokens[player][t];
    if (pos === FINISH) continue;
    if (pos < 0){
      if (dice === 6) out.push({token:t, from:-1, to:0, enter:true});
      continue;
    }
    target = pos + dice;
    if (target > FINISH) continue;
    out.push({token:t, from:pos, to:target, enter:false});
  }
  return out;
};

Ludo.prototype.tokensAt = function(player, cell){
  var out = [], t, pos, c;
  for (t=0;t<TOKENS;t++){
    pos = this.tokens[player][t];
    c = this.cellOf(player, pos);
    if (c !== null && c === cell) out.push(t);
  }
  return out;
};

Ludo.prototype.capturesOf = function(player, move){
  var cell, opp, p, hits = [], mine;
  if (move.to > 51) return hits;
  cell = this.cellOf(player, move.to);
  if (this.isSafeCell(cell)) return hits;
  for (p=0;p<this.players;p++){
    if (p === player) continue;
    mine = this.tokensAt(p, cell);
    for (var i=0;i<mine.length;i++) hits.push({player:p, token:mine[i]});
  }
  return hits;
};

Ludo.prototype.apply = function(player, move){
  var hits = this.capturesOf(player, move), i, res;
  this.tokens[player][move.token] = move.to;
  for (i=0;i<hits.length;i++) this.tokens[hits[i].player][hits[i].token] = -1;
  res = { player:player, move:move, captured:hits, finished:(move.to === FINISH) };
  this.log.push(res);
  if (this.allHome(player)){
    this.ranking.push(player);
    if (this.winner < 0) this.winner = player;
  }
  return res;
};

Ludo.prototype.allHome = function(player){
  for (var t=0;t<TOKENS;t++) if (this.tokens[player][t] !== FINISH) return false;
  return true;
};

Ludo.prototype.homeCount = function(player){
  var n = 0;
  for (var t=0;t<TOKENS;t++) if (this.tokens[player][t] === FINISH) n++;
  return n;
};

/* whose turn next, given the die and whether anything was captured */
Ludo.prototype.nextTurn = function(extra){
  if (extra) return this.turn;
  this.sixStreak = 0;
  this.turn = (this.turn + 1) % this.players;
  return this.turn;
};

/* ---------------- computer player ---------------- */
var W = {
  easy:   {capture:0, home:0, safe:0, risk:0, out:0, random:0.6},
  medium: {capture:9, home:12, safe:2.2, risk:-3.2, out:5, random:0.1},
  hard:   {capture:12, home:16, safe:3.2, risk:-5.5, out:6.5, random:0}
};

/* how exposed is a track cell to opponents' next roll */
Ludo.prototype.exposure = function(player, to){
  var cell, p, t, pos, behind, hits = 0;
  if (to > 51) return 0;
  cell = this.cellOf(player, to);
  if (this.isSafeCell(cell)) return 0;
  for (p=0;p<this.players;p++){
    if (p === player) continue;
    for (t=0;t<TOKENS;t++){
      pos = this.tokens[p][t];
      if (pos < 0 || pos > 51) continue;
      behind = (cell - this.cellOf(p, pos) + 52) % 52;
      if (behind >= 1 && behind <= 6) hits++;
    }
  }
  return hits;
};

function scoreMove(g, player, move, w){
  var s = 0, hits, i, prog, pos;
  hits = g.capturesOf(player, move);
  s += hits.length * w.capture;
  if (move.to === FINISH) s += w.home;
  if (move.enter) s += w.out;
  if (move.to > 51 && move.to < FINISH) s += 2.5;      // safe inside the home column
  prog = (move.to - Math.max(move.from, 0));
  s += prog * 0.25;
  if (move.to <= 51){
    s -= g.exposure(player, move.to) * w.risk;
    if (g.isSafeCell(g.cellOf(player, move.to))) s += w.safe;
  }
  /* prefer keeping a spread: reward the token that is furthest ahead */
  if (move.from > 0) s += move.from * 0.05;
  return s;
}

Ludo.prototype.aiMove = function(player, dice){
  var moves = this.legalMoves(player, dice), w, best = null, bestScore = -1e9, i, sc;
  if (!moves.length) return null;
  w = W[this.difficulty] || W.medium;
  if (Math.random() < w.random) return moves[Math.floor(Math.random() * moves.length)];
  for (i=0;i<moves.length;i++){
    sc = scoreMove(this, player, moves[i], w) + Math.random() * 0.2;
    if (sc > bestScore){ bestScore = sc; best = moves[i]; }
  }
  return best;
};

/* play a full turn for one player; returns the events of that turn */
Ludo.prototype.playTurn = function(player, diceRoll){
  var events = [], dice, moves, mv, res, extra, guard = 0;
  do {
    dice = diceRoll ? diceRoll() : this.roll();
    events.push({ type:'roll', player:player, dice:dice });
    if (dice === 6) this.sixStreak++; else this.sixStreak = 0;
    if (this.sixStreak === 3){
      events.push({ type:'forfeit', player:player });
      this.sixStreak = 0;
      this.turn = (this.turn + 1) % this.players;
      return events;
    }
    moves = this.legalMoves(player, dice);
    if (!moves.length){
      events.push({ type:'stuck', player:player, dice:dice });
      extra = (dice === 6);
      if (extra) { this.sixStreak = this.sixStreak; }
      else { this.turn = (this.turn + 1) % this.players; }
      if (!extra) return events;
      guard++;
      continue;
    }
    mv = this.aiMove(player, dice);
    res = this.apply(player, mv);
    events.push({ type:'move', player:player, move:mv, captured:res.captured, finished:res.finished });
    if (this.winner >= 0) return events;
    extra = (dice === 6);
    if (!extra) this.turn = (this.turn + 1) % this.players;
    guard++;
  } while (extra && guard < 12);
  return events;
};

var api = { Ludo: Ludo, TRACK: TRACK, START: START, SAFE: SAFE, YARD: YARD, HOME_COL: HOME_COL, FINISH: FINISH };
if (typeof window !== 'undefined') window.LudoEngine = api;
if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : this);
