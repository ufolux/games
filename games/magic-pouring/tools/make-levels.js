// Deals random boards, keeps the ones that the solver wins and whose difficulty fits the plan.
require('../game/logic.js');
const fs = require('fs'), path = require('path');
// [bottles per side, shelves, other colours, magic bottles, lowest luck, highest luck]
const plan = [
  [1,2,2,2,1,1],[1,3,3,3,.95,1],[1,3,3,2,.8,.97],[2,2,4,3,.8,.95],[2,2,4,2,.4,.6],
  [2,3,4,4,.9,1],[2,3,5,3,.6,.85],[2,3,5,3,.5,.75],[2,3,5,2,.3,.5],[2,3,6,2,.1,.2],
  [2,4,5,5,.9,1],[2,4,5,4,.7,.9],[2,4,6,4,.5,.8],[2,4,6,3,.4,.6],[2,4,6,3,.1,.25],
  [3,3,5,5,.8,1],[3,3,6,4,.6,.85],[3,3,6,3,.3,.5],[3,3,7,3,.2,.35],[3,3,7,2,.02,.1],
  [3,4,5,7,.9,1],[3,4,6,5,.7,.9],[3,4,6,4,.5,.7],[3,4,7,4,.3,.5],[2,4,7,2,.01,.07],
  [2,3,7,2,.05,.15],[2,4,7,3,.05,.15],[3,3,7,3,.05,.15],[3,4,7,4,.1,.25],[3,4,7,3,.01,.07],
  [3,4,6,6,.8,1],[2,4,7,2,.01,.1],[3,3,7,2,.01,.07],[3,4,7,4,.05,.2],[3,3,7,2,0,.03],
  [2,3,7,2,0,.04],[2,4,7,2,0,.03],[3,4,7,3,.01,.07],[3,4,7,3,0,.04],[3,4,7,2,0,.02],
];
const rnd = MP.randomFrom(20261231);
const out = plan.map(([side, rows, colours, magicBottles, lo, hi], i) => {
  for (let t = 0; t < 3000; t++) {
    const s = MP.deal({ side, rows, colours, magicBottles }, rnd);
    const first = s.bottles.filter(b => MP.top(b) === 'A').length;
    if (!first || s.bottles.some(b => MP.isOneColour(b))) continue;
    const r = MP.solve(s, 6000);
    if (r.status !== 'solved') continue;
    let l = MP.luck(s, 25, rnd);
    if (l < lo - .15 || l > hi + .15) continue;
    l = MP.luck(s, 150, rnd);
    if (l < lo || l > hi) continue;
    console.log(`${i + 1}: ${side}x${rows} colours ${colours}+1 tube ${s.cap} luck ${l.toFixed(2)} solution ${r.path.length} (try ${t + 1})`);
    return `  [${side}, ${rows}, ${s.tube}, ${s.cap}, '${s.bottles.join(' ')}'],`;
  }
  throw new Error('no board for level ' + (i + 1));
});
fs.writeFileSync(path.join(__dirname, '../game/levels.js'),
`// Made by tools/make-levels.js: every board has been solved by the solver.
// [bottles per side, shelves, units already in the tube, units that fill it, bottles (bottom first)]
// Bottles run shelf by shelf from the top, left to right.
globalThis.LEVELS = [
${out.join('\n')}
];
`);
