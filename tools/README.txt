Simulation harness for AI strength.

Rebuild engine.js from the game engine (everything before the UI section):
  n=$(grep -n '^   UI$' games/domino.js | head -1 | cut -d: -f1); cut_at=$((n-3))
  head -$cut_at games/domino.js > tools/engine.js
  printf 'globalThis.__engine={Game:Game,aiChoose:aiChoose,AI_W:AI_W};\n})(globalThis);\n' >> tools/engine.js

Run (from the repo root):
  node tools/sim.cjs 200

Measured 2026-12-16 against a medium baseline, alternating seats:
  easy 31.5%  medium 50.0%  hard 51.0%
