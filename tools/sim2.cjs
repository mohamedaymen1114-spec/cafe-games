globalThis.window = globalThis;
require('./engine.js');
const E = globalThis.__engine;

function pick(g, i, diff) {
  if (diff === 'ref') {                     // fixed reference: medium weights, no search
    const m = E.bestMoveRaw(g, i, E.AI_W.medium);
    return m;
  }
  const saved = g.difficulty;
  g.difficulty = diff;
  const mv = E.aiChoose(g, i);
  g.difficulty = saved;
  return mv;
}

function playMatch(testDiff, testSeat) {
  const g = new E.Game({ mode: 'duo', difficulty: 'medium' });
  g.startRound();
  let guard = 0;
  while (!g.matchOver && guard++ < 500) {
    if (g.roundOver) { g.startRound(); continue; }
    const i = g.turn;
    const diff = (i === testSeat) ? testDiff : 'ref';
    const mv = pick(g, i, diff);
    if (mv) g.play(i, mv.tile.id, mv.end);
    else if (g.mode === 'duo') { if (!g.draw(i)) g.pass(i); }
    else g.pass(i);
  }
  const t0 = g.scores[0] > g.scores[1];
  return testSeat === 0 ? t0 : !t0;
}

const N = Number(process.argv[2] || 200);
const out = {};
for (const d of ['easy', 'medium', 'hard']) {
  let wins = 0;
  for (let k = 0; k < N; k++) if (playMatch(d, k % 2)) wins++;
  out[d] = 100 * wins / N;
  console.log(d.padEnd(7), out[d].toFixed(1) + '% vs the same reference player over ' + N + ' matches');
}
console.log('ordering:', out.easy < out.medium && out.medium < out.hard ? 'easy < medium < hard OK' : 'BROKEN',
  '(gaps', (out.medium - out.easy).toFixed(1), '/', (out.hard - out.medium).toFixed(1) + ')');
