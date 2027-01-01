// 找出绳子在哪里、什么时候穿过去的
const { Sim, SimK } = require('../game/js/sim.js'), { Model } = require('../game/js/model.js');
let seed = +process.argv[2] || 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0];
for (let g = 0; g < 12; g++) {
  const n = 14, e = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]], sim = new Sim(n, e), m = Model.make(n, e); sim.settle();
  for (let k = 0; k < 14; k++) {
    const all = Model.moves(m).filter(v => { const t = Model.clone(m); Model.move(t, ...v); return t.w.every(r => r.every(x => Math.abs(x) <= 3)); }), v = pick(all); Model.move(m, ...v);
    const log = []; let prev = null; const st = sim.step.bind(sim); let T = 0;
    sim.step = () => { const r = st(); T++; const c = {}; sim.crossings().forEach(x => c[x.a + ',' + x.b] = x.w); if (prev) for (const q of new Set([...Object.keys(c), ...Object.keys(prev)])) if ((c[q] || 0) !== (prev[q] || 0)) { const [a, b] = q.split(',').map(Number), A = sim.ropes[a].p, B = sim.ropes[b].p; let best = [9]; for (let i = 0; i < SimK.N; i++) for (let j = 0; j < SimK.N; j++) { const d = Math.hypot(A[i * 3] - B[j * 3], A[i * 3 + 1] - B[j * 3 + 1]); if (d < best[0]) best = [d, i, j, A[i * 3 + 2] - B[j * 3 + 2], Math.hypot(A[i * 3], A[i * 3 + 1])]; } log.push(`t${T} ${q}: ${prev[q] || 0}->${c[q] || 0} at i${best[1]} j${best[2]} dz ${best[3].toFixed(3)} r ${best[4].toFixed(2)}`); } prev = c; return r; };
    const before = sim.crossings(); sim.move(...v); sim.step = st;
    const W = {}; sim.crossings().forEach(x => W[x.a + ',' + x.b] = x.w); let wrong = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if ((W[a + ',' + b] || 0) !== m.w[a][b]) wrong.push([a, b, W[a + ',' + b] || 0, m.w[a][b]]);
    if (wrong.length) { console.log('game', g, 'move', k, v, 'wrong', JSON.stringify(wrong)); const q = wrong[0][0] + ',' + wrong[0][1]; console.log('  before', JSON.stringify(before.filter(x => x.a + ',' + x.b === q))); log.filter(l => l.includes(' ' + q + ':')).forEach(l => console.log('  ', l)); break; }
  }
}
