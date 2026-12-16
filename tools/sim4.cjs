// seeded, paired harness: identical deals for every configuration
globalThis.window = globalThis;
let seed = 1234567;
function rng(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
Math.random = rng;
require('./engine.js');
const E = globalThis.__engine;

function pick(g, i, diff){
  if (diff === 'ref') return E.bestMoveRaw(g, i, E.AI_W.medium);
  const saved = g.difficulty; g.difficulty = diff;
  const mv = E.aiChoose(g, i);
  g.difficulty = saved; return mv;
}
function playMatch(a, b, seatA){
  // a sits in seat 0 or 1, b in the other
  const g = new E.Game({ mode:'duo', difficulty:'medium' });
  g.startRound();
  let guard = 0;
  while (!g.matchOver && guard++ < 500){
    if (g.roundOver){ g.startRound(); continue; }
    const i = g.turn;
    const diff = (i === seatA) ? a : b;
    const mv = pick(g, i, diff);
    if (mv) g.play(i, mv.tile.id, mv.end);
    else if (g.mode === 'duo'){ if (!g.draw(i)) g.pass(i); }
    else g.pass(i);
  }
  const winA = g.scores[seatA] > g.scores[1 - seatA];
  return winA;
}
const N = Number(process.argv[2] || 400);
const pairs = [['medium','ref'], ['hard','ref'], ['hard','medium']];
for (const [a,b] of pairs){
  seed = 987654321;               // same deals for every pair
  let wins = 0; const t0 = Date.now();
  for (let k = 0; k < N; k++) if (playMatch(a, b, k % 2)) wins++;
  console.log((a + ' vs ' + b).padEnd(18), (100*wins/N).toFixed(1) + '%  (' + N + ' deals, ' + (Date.now()-t0) + 'ms)');
}
