// 出题：node tools/make-levels.js 3 60 > part.json，再用 node tools/make-levels.js join part*.json 写进 game/js/levels.js
const fs = require('fs'), path = require('path'), { Rules: R } = require('../game/js/rules.js');
const HAND = { 1: { c: 8, b: ['aaaabb', 'aa', 'bbbbbbaa'], n: 3 }, 2: { c: 6, b: ['aaaabbbb', '', 'bbbbaaaa'] } };
// [冰台, 团数, 颜色, 冰道, 空冰台, 冻住, 盖雪, 随手玩的胜率目标]
const plan = n => {
  const k = (n - 1) % 12, ch = (n - 1) / 12 | 0, breather = k === 0 || k === 6;
  const T = [
    [[0], [0], [4, 3, 3, 8, 1], [5, 4, 3, 8, 1], [6, 5, 4, 10, 1], [6, 5, 4, 8, 1], [6, 5, 4, 8, 1], [7, 6, 5, 10, 1], [8, 7, 5, 10, 1], [8, 7, 5, 8, 1], [8, 7, 6, 10, 0], [8, 7, 6, 8, 1]],
    [[6, 5, 4, 10, 1], [7, 6, 5, 10, 1], [8, 7, 5, 10, 1], [8, 7, 6, 10, 1], [8, 7, 6, 8, 1], [9, 8, 6, 10, 1], [8, 7, 5, 10, 1], [10, 9, 6, 10, 1], [10, 9, 6, 10, 0], [10, 9, 7, 10, 1], [10, 9, 7, 8, 1], [10, 10, 7, 12, 0]],
    [[7, 6, 5, 10, 1], [8, 7, 5, 10, 1], [8, 7, 6, 10, 1], [9, 8, 6, 10, 1], [10, 9, 6, 10, 1], [10, 9, 7, 10, 1], [10, 9, 6, 12, 1], [11, 10, 7, 12, 1], [12, 11, 7, 12, 1], [12, 11, 7, 10, 0], [12, 11, 7, 10, 1], [12, 12, 7, 12, 0]],
    [[10, 9, 6, 12, 1], [10, 9, 7, 10, 1], [11, 10, 7, 10, 1], [12, 11, 7, 12, 1], [12, 11, 8, 12, 1], [12, 11, 8, 10, 0], [12, 11, 7, 12, 1], [13, 12, 8, 12, 1], [14, 13, 8, 12, 1], [14, 13, 8, 10, 0], [14, 13, 8, 10, 1], [14, 14, 8, 14, 0]],
    [[12, 11, 7, 12, 1], [12, 11, 8, 10, 1], [13, 12, 8, 12, 1], [14, 13, 8, 12, 1], [14, 13, 8, 10, 1], [14, 13, 8, 10, 0], [14, 13, 8, 14, 1], [15, 14, 8, 12, 1], [16, 15, 8, 12, 1], [16, 15, 8, 10, 0], [16, 15, 8, 10, 1], [16, 16, 8, 14, 0]]][ch][k];
  const snow = [0, .45, 0, .5, .6][ch], ice = [0, 0, k < 3 ? 1 : k < 8 ? 2 : 3, k % 2 ? 2 : 0, k < 5 ? 2 : 3][ch];
  return { o: { bays: T[0], sets: T[1], colors: T[2], cap: T[3], empty: T[4], ice, snow }, want: breather ? .95 : Math.max(.2, 1 - ch * .1 - k * .05) };
};
if (process.argv[2] === 'join') {
  const all = {}; for (const f of process.argv.slice(3)) Object.assign(all, JSON.parse(fs.readFileSync(f)));
  const list = Object.keys(all).sort((a, b) => a - b).map(k => all[k]);
  const q = L => '{c:' + L.c + ',n:' + L.n + ',b:' + JSON.stringify(L.b.join(' ')) + (L.f ? ',f:' + JSON.stringify(L.f).replace(/"/g, '') : '') + (L.s && Object.keys(L.s).length ? ',s:' + JSON.stringify(L.s).replace(/"/g, '') : '') + '}';
  fs.writeFileSync(path.join(__dirname, '../game/js/levels.js'), '// 六十关，由 tools/make-levels.js 生成。c 冰道能挤几只，n 参考步数，b 每格冰台从里到外，f 抱团几次才化开，s 靠里几只盖着雪\n(function (G) {\n  G.Levels = [\n    ' + list.map(q).join(',\n    ') + '\n  ].map(L => ({ ...L, b: L.b.split(\' \') }));\n})(typeof window === \'undefined\' ? module.exports : window);\n');
  console.log(list.length + ' levels'); process.exit();
}
const A = +process.argv[2], B = +process.argv[3], out = {};
for (let n = A; n <= B; n++) {
  const r = R.rng(n * 7919 + 5), best = (L, k) => { const S = R.settle(R.parse(L), 0); let m = null; for (let i = 0; i < k; i++) { const p = R.solve(S, i ? 50 : 90, i ? r : null); if (p && (!m || p.length < m.length)) m = p; } return m; };
  if (HAND[n]) { const L = HAND[n]; L.n = L.n || best(L, 8).length; out[n] = L; continue; }
  const { o, want } = plan(n); let pick = null; const t0 = Date.now();
  for (let i = 0; i < 24 && Date.now() - t0 < 9000; i++) { const L = R.make(o, r); if (!L) continue; const S = R.settle(R.parse(L), 0); if (S.huddles || R.inLoop(S)) continue; const p = R.solve(S, 60); if (!p) continue; const w = R.casual(S, r, 30), d = Math.abs(w - want); if (!pick || d < pick.d) pick = { L, d, w }; }
  pick.L.n = best(pick.L, 5).length; out[n] = pick.L; process.stderr.write(n + ' win ' + pick.w.toFixed(2) + ' want ' + want.toFixed(2) + ' par ' + pick.L.n + '\n');
}
console.log(JSON.stringify(out));
