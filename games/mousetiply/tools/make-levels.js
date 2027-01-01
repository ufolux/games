// 出 60 关：node make-levels.js > ../game/js/levels.js
const { Rules: R } = require('../game/js/rules.js'), out = [], info = [];
const ramp = (a, b, i, n) => a + (b - a) * i / (n - 1);
const ch = [
  i => i === 0 ? { fix: '2342/01/x' } : { n: 3, give: [0, 3, 3, 2, 2, 2, 1, 1, 1, 1, 0, 0][i], lo: [0, 3, 3, 4, 4, 6, 6, 8, 8, 10, 8, 12][i], hi: [0, 4, 4, 6, 7, 10, 12, 14, 16, 20, 30, 40][i] },
  i => ({ n: 4, give: [5, 4, 4, 3, 3, 2, 2, 1, 1, 0, 0, 0][i], lo: ramp(5, 32, i, 12) | 0, hi: ramp(9, 52, i, 12) | 0 }),
  i => i < 2 ? { n: 3, sum: 1 + i, give: 2, lo: 4, hi: 8 } : { n: 4, sum: [0, 0, 1, 2, 2, 3, 3, 4, 3, 4, 3, 2][i], give: [0, 0, 4, 3, 3, 3, 2, 2, 1, 1, 0, 0][i], lo: ramp(4, 34, i, 12) | 0, hi: ramp(8, 56, i, 12) | 0 },
  i => i < 1 ? { n: 3, hide: 1, give: 2, lo: 4, hi: 9 } : { n: 4, hide: [0, 1, 1, 1, 2, 2, 2, 2, 3, 2, 2, 1][i], sum: [0, 0, 0, 0, 0, 0, 1, 2, 0, 2, 1, 1][i], give: [0, 4, 3, 3, 4, 3, 3, 3, 4, 2, 2, 0][i], lo: ramp(6, 36, i, 12) | 0, hi: ramp(10, 60, i, 12) | 0 },
  i => ({ n: 5, sum: [0, 0, 2, 3, 0, 4, 3, 5, 3, 4, 2, 4][i], hide: [0, 0, 0, 0, 2, 0, 1, 1, 2, 2, 2, 1][i], give: [6, 5, 5, 4, 4, 3, 3, 3, 3, 2, 2, 0][i], lo: ramp(12, 52, i, 12) | 0, hi: ramp(18, 90, i, 12) | 0 }),
];
ch.forEach((f, c) => { for (let i = 0; i < 12; i++) { const q = f(i), p = q.fix ? R.unpack(q.fix) : R.make(R.rng(c * 1000 + i * 37 + 5), { tries: 40000, ...q }); if (!p) throw new Error('no level ' + c + ' ' + i); out.push(R.pack(p)); info.push((c * 12 + i + 1) + ':' + R.grade(p).score + (q.fix ? '' : '[' + q.lo + '-' + q.hi + ']')); } });
console.log('// tools/make-levels.js 生成，写法见 rules.js 的 pack\n(function (G) { G.Levels = ' + JSON.stringify(out, null, 1).replace(/"/g, "'") + '; })(typeof window === \'undefined\' ? module.exports : window);');
console.error(info.join(' '));
