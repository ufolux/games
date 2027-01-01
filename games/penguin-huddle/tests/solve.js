// 真的在冰道上滑一遍：每关照着找路的结果点，直到全部抱团。node tests/solve.js 1 60
const { Rules: R } = require('../game/js/rules.js'), { Sim } = require('../game/js/sim.js'), { Levels } = require('../game/js/levels.js');
const A = +process.argv[2] || 1, B = +process.argv[3] || Levels.length;
for (let n = A; n <= B; n++) for (const H of [480, 640]) {
  const L = Levels[n - 1], S = Sim.start(L), rows = Math.ceil(L.b.length / 2), cw = Math.min(40, H / rows / 2.2), g = { len: H + 70, gap: 27, v: 230, gate: L.b.map((_, i) => 20 + (H - 40) / rows * ((i >> 1) + .5) + (i % 2) * 6) };
  let t = 0, taps = 0, most = 0; const log = [], run = f => { let k = 0; while (!f()) { Sim.step(S, 1 / 60, g, (e, p, i) => log.push(e)); t += 1 / 60; most = Math.max(most, Sim.load(S)); for (let a = 0; a < S.ring.length; a++); if (++k > 60 * 40) throw new Error('level ' + n + ' never calms, ring ' + S.ring.length); } };
  const quiet = () => Sim.calm(S) && !S.ring.some(id => S.bays.some(b => Sim.accepts(S, b, S.pens[id].c)));
  while (!Sim.won(S)) {
    const path = R.solve(Sim.abstract(S), 80); if (!path) throw new Error('level ' + n + ' no way after ' + taps); const m = path[0];
    if (m.length === 2) { run(() => { const gt = g.gate[m[0]]; const up = S.ring.map(id => ({ c: S.pens[id].c, d: (gt - S.pens[id].s + g.len) % g.len })).sort((a, b) => a.d - b.d)[0]; return up && up.c === m[1]; }); }
    const r = Sim.tap(S, m[0], () => {}); if (r !== 'go' && r !== 'open') throw new Error('level ' + n + ' tap ' + m + ' -> ' + r); taps++; run(quiet); if (taps > 120) throw new Error('level ' + n + ' too long');
  }
  if (S.pens.some(p => p.h)) throw new Error('hidden left'); if (most > S.cap) throw new Error('over cap');
  if (H === 640) console.log(n, 'taps', taps, 'par', L.n, 'sec', t.toFixed(0), 'most', most + '/' + S.cap);
}
