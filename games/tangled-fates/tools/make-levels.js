// 出题：先在抽象模型里把绳子弄乱，再用物理真的缠出来，最后按解法走一遍确认能解开
const { Sim, SimK } = require('../game/js/sim.js'), { Model } = require('../game/js/model.js'), fs = require('fs');
// 孔数, 绳数, 最少步数范围, 单对最多缠几下, 睡着的绳头数, 盖住的孔 [[开盖需要解开几根],...]
const L = [
  [10, 2, 1, 1, 1], [10, 3, 2, 2, 1], [10, 3, 2, 3, 2], [10, 3, 3, 3, 2], [10, 4, 3, 4, 1], [10, 4, 4, 4, 2], [12, 4, 4, 5, 2], [12, 4, 5, 5, 2],
  [12, 5, 4, 5, 1], [12, 5, 5, 5, 2], [12, 4, 4, 5, 2, 1], [12, 5, 5, 6, 2, 1], [12, 5, 6, 6, 2], [14, 5, 6, 7, 2, 2], [14, 5, 6, 7, 3], [14, 6, 6, 7, 2],
  [14, 6, 6, 7, 2, 1], [14, 5, 5, 6, 2, 0, [1]], [14, 5, 6, 7, 2, 0, [1, 2]], [14, 6, 7, 7, 2], [14, 6, 7, 8, 2, 2], [14, 5, 7, 8, 3, 0, [1, 1, 2]], [14, 6, 7, 8, 3], [16, 6, 7, 8, 2, 1, [1, 2]],
  [14, 6, 8, 8, 2], [16, 7, 7, 8, 2], [14, 6, 8, 9, 3, 1], [16, 6, 8, 9, 3, 0, [1, 2, 3]], [16, 7, 8, 9, 2, 1], [16, 7, 8, 9, 3], [14, 6, 9, 9, 3], [16, 7, 9, 9, 2, 2],
  [16, 6, 9, 10, 3, 1, [1, 2, 2]], [16, 7, 9, 10, 3], [14, 6, 9, 11, 3, 1], [16, 7, 9, 11, 3, 2], [16, 7, 9, 11, 3], [16, 7, 9, 11, 3, 1], [16, 7, 9, 12, 3, 2], [16, 7, 9, 12, 3],
];
function build(cfg, seed, until) {
  const [n, r, lo, hi, W, nl = 0, caps = []] = cfg; let s = seed; const rnd = () => (s = (s * 48271) % 2147483647) / 2147483647, pick = a => a[rnd() * a.length | 0]; let tried = 0;
  while (Date.now() < until) {
    tried++;
    // 开局：互不相交的弦
    const holes = [...Array(n).keys()], e = []; let st = holes.slice(); while (st.length > 2 * r) st.splice(rnd() * st.length | 0, 1);
    while (st.length) { const i = rnd() * st.length | 0, j = (i + 1) % st.length, a = st[i], b = st[j]; e.push(rnd() < .5 ? [a, b] : [b, a]); st = st.filter(x => x !== a && x !== b); }
    const lock = []; while (lock.length < nl) { const k = rnd() * 2 * r | 0; if (!lock.includes(k) && !lock.includes(k ^ 1)) lock.push(k); }
    const m = Model.make(n, e, lock), path = []; const steps = hi + 2 + (rnd() * 6 | 0); let ok = true;
    for (let i = 0; i < steps && ok; i++) { const c = Model.moves(m).map(v => { const t = Model.clone(m); Model.move(t, ...v); return { v, t, g: Model.tangle(t), mx: Math.max(...t.w.flat().map(Math.abs)) }; }).filter(x => x.mx <= W); if (!c.length) { ok = false; break; } c.sort((a, b) => b.g - a.g); const x = c[Math.min(c.length - 1, (rnd() ** 2.2) * c.length | 0)]; path.push(x.v); Model.move(m, ...x.v); }
    if (!ok || m.e.some((_, k) => Model.isFree(m, k))) continue;
    const open = Model.openHoles(m), cp = []; if (caps.length >= open.length) continue; for (const k of caps) { const h = pick(open.filter(x => !cp.some(c => c[0] === x))); cp.push([h, k]); } m.caps = cp;
    const quick = Model.solve(m, 60, hi + 3); if (!quick || quick.length < lo || quick.length > hi + 3) continue; const sol = Model.solve(m, 700, hi); if (!sol || sol.length < lo) continue;
    // 真的缠一遍
    const sim = new Sim(n, e), want = (sim, m) => { const c = {}; let clean = true; for (const x of sim.crossings()) { c[x.a + ',' + x.b] = x.w; if (x.n !== Math.abs(x.w)) clean = false; } for (let a = 0; a < r; a++) for (let b = a + 1; b < r; b++) if (!m.gone[a] && !m.gone[b] && (c[a + ',' + b] || 0) !== m.w[a][b]) return 0; return clean ? 2 : 1; };
    sim.settle(); const q = Model.make(n, e, lock); let good = 2; for (const v of path) { Model.move(q, ...v); sim.move(...v); good = want(sim, q); if (!good) break; } sim.settle(2500, 5e-5); if (good && want(sim, q) !== 2) good = 0; if (!good) continue;
    const save = sim.save(), t = Model.clone(m); for (const v of sol) { Model.move(t, ...v); sim.move(...v); if (!want(sim, t)) { good = 0; break; } const f = sim.freeRopes(), p = Model.pop(t); if (f.sort().join() !== p.sort().join()) { good = 0; break; } p.forEach(i => sim.ropes[i].gone = true); } if (!good || Model.left(t)) continue;
    return { n, e: m.e, w: m.w, lock, caps: cp, par: sol.length, sol, tangle: Model.tangle(m), tried, p: save.p.map(a => Array.from(a, x => Math.round(x * 1000))) };
  }
  return null;
}
if (require.main === module) { const [k, of, sec, tag] = process.argv.slice(2).map(Number); for (let i = k; i < L.length; i += of) { const f = `/tmp/lv/${i}.json`; if (fs.existsSync(f)) continue; const x = build(L[i], 1000 + i * 7919 + (tag || 0), Date.now() + sec * 1000); if (x) fs.writeFileSync(f, JSON.stringify(x)); console.log(i + 1, x ? `par ${x.par} tangle ${x.tangle} tried ${x.tried}` : 'no'); } }
module.exports = { build, L };
