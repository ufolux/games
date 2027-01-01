// 乱走很多步，比较物理结果和抽象模型：对不上就是绳子互相穿过去了
const { Sim } = require('../game/js/sim.js'), { Model } = require('../game/js/model.js');
let seed = +process.argv[2] || 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0];
let bad = 0, tot = 0, ms = 0, st = 0, extra = 0, maxn = 0;
for (let g = 0; g < 12; g++) {
  const n = 14, e = [[0, 1], [2, 3], [4, 5], [6, 7], [8, 9], [10, 11]], sim = new Sim(n, e), m = Model.make(n, e); sim.settle();
  for (let k = 0; k < 14; k++) {
    const all = Model.moves(m).filter(v => { const t = Model.clone(m); Model.move(t, ...v); return t.w.every(r => r.every(x => Math.abs(x) <= 3)); }), v = pick(all); Model.move(m, ...v); const t0 = process.hrtime.bigint(); st += sim.move(...v); ms += Number(process.hrtime.bigint() - t0) / 1e6; tot++;
    const c = sim.crossings(), W = {}; c.forEach(x => W[x.a + ',' + x.b] = x); let wrong = 0; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { const x = W[a + ',' + b], w = x ? x.w : 0; if (w !== m.w[a][b]) wrong++; if (x) { maxn = Math.max(maxn, x.n); if (x.n > Math.abs(w)) extra++; } }
    if (wrong) { bad++; console.log('game', g, 'move', k, v, 'wrong', wrong); break; }
  }
}
console.log({ moves: tot, bad, msPerMove: (ms / tot).toFixed(1), settleSteps: (st / tot).toFixed(0), extra, maxn });
