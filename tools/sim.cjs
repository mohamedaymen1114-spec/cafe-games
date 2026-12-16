globalThis.window = globalThis;
require('./engine.js');
const E = globalThis.__engine;

function playMatch(testDiff, testSeat, baseDiff){
  const g = new E.Game({ mode:'duo', difficulty: baseDiff });
  g.startRound();
  let guard = 0;
  while (!g.matchOver && guard++ < 500) {
    if (g.roundOver) { g.startRound(); continue; }
    const i = g.turn;
    g.difficulty = (i === testSeat) ? testDiff : baseDiff;
    const mv = E.aiChoose(g, i);
    if (mv) g.play(i, mv.tile.id, mv.end);
    else if (g.mode === 'duo') { if (!g.draw(i)) g.pass(i); }
    else g.pass(i);
  }
  const t0 = g.scores[0] > g.scores[1];
  return testSeat === 0 ? t0 : !t0;
}
const N = Number(process.argv[2] || 200);
for (const d of ['easy','medium','hard']) {
  let wins = 0;
  for (let k = 0; k < N; k++) if (playMatch(d, k % 2, 'medium')) wins++;
  console.log(d.padEnd(7), (100*wins/N).toFixed(1) + '% win rate vs medium baseline over ' + N + ' matches');
}
