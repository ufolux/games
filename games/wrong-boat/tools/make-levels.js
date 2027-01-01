// 出题：每关从一批种子里挑最少换法接近目标、又需要动脑的一局。node tools/make-levels.js > game/js/levels.js
const { Rules: R } = require('../game/js/rules.js');
const rep = (n, L) => Array(n).fill(L);
// [每条船的座位数, 目标步数, 抱着船不动的, 指定了主人的船]
const S = [
  [rep(3, 3), 2], [rep(3, 4), 3], [rep(4, 3), 4], [rep(4, 4), 5], [rep(4, 4), 5], [rep(5, 3), 6], [rep(5, 4), 7], [rep(6, 3), 7], [rep(6, 4), 9], [rep(6, 4), 8],
  [[2, 3, 4], 3], [[2, 3, 3, 4], 5], [[2, 3, 4, 4], 6], [[3, 3, 4, 4, 5], 8], [[2, 3, 4, 4, 5], 8], [[2, 2, 3, 3, 4, 5], 8], [[3, 3, 4, 4, 5, 5], 10], [[2, 3, 3, 4, 4, 5], 10], [[2, 3, 3, 4, 4, 5, 5], 12], [[2, 3, 3, 4, 4, 5, 5], 11],
  [rep(4, 3), 4, 1], [rep(4, 4), 6, 2], [rep(5, 4), 7, 2], [[3, 3, 4, 4, 5], 8, 2], [rep(6, 4), 8, 2], [[2, 3, 3, 4, 4, 5], 9, 3], [rep(7, 3), 9, 3], [rep(7, 4), 11, 3], [[3, 3, 4, 4, 4, 5, 5], 12, 3], [rep(8, 4), 12, 3],
  [rep(4, 4), 6, 0, 2], [rep(5, 3), 6, 0, 3], [rep(6, 4), 9, 0, 2], [[3, 3, 3, 4, 4, 4], 9, 0, 3], [rep(7, 4), 11, 0, 3], [[2, 3, 3, 4, 4, 5, 5], 12, 0, 3], [rep(8, 3), 11, 0, 4], [rep(8, 4), 13, 0, 3], [[3, 3, 4, 4, 4, 4, 5, 5], 14, 0, 4], [rep(9, 4), 14, 0, 4],
  [rep(8, 4), 13, 2, 2], [[2, 3, 3, 4, 4, 4, 5, 5], 14, 2, 2], [rep(9, 3), 13, 2, 3], [rep(9, 4), 15, 2, 2], [rep(9, 4), 14, 2, 2], [[2, 3, 3, 3, 4, 4, 4, 5, 5], 15, 3, 2], [rep(10, 3), 15, 2, 3], [[3, 3, 3, 3, 4, 4, 4, 4, 5, 5], 17, 2, 3], [rep(10, 4), 18, 3, 3], [rep(10, 4), 17, 0, 0],
];
const pool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], out = [];
S.forEach(([lens, par, stuck = 0, flags = 0], i) => {
  let top = null;
  for (let t = 0; t < 40; t++) {
    const B = R.scramble(7919 * (i + 1) + t * 131, { lens, stuck, flags, swaps: par + Math.round(t % 4) + 1, kinds: i < 3 ? [0, 1, 2, 3] : pool });
    if (R.doneCount(B)) continue; const s = R.best(B, 4000), long = s.cycles.filter(c => c.length > 2).length;
    const v = -Math.abs(s.cost - par) * 6 + Math.min(long, 1 + i / 12) * 2; if (!top || v > top.v) top = { v, B };
  }
  const s = R.best(top.B, 3e5); out.push(R.pack(top.B, s.cost)); process.stderr.write(`${i + 1}:${s.cost}/${par} `);
});
console.log(`// 五十关，由 tools/make-levels.js 生成：座位数|动物|不动的座位|指定主人|最少换几次\n(function (G) {\n  G.Levels = [\n${out.map(s => `    '${s}',`).join('\n')}\n  ];\n})(typeof window === 'undefined' ? module.exports : window);`);
