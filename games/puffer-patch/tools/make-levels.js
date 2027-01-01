// Writes game/levels.js: 60 boards, each with one answer that reasoning alone can reach. Run: node tools/make-levels.js
const fs = require('fs'), path = require('path'), L = require('../game/logic.js');
const plan = []; const add = (k, n, lo, hi) => { for (let i = 0; i < k; i++) { const c = lo + ((hi - lo) * i) / Math.max(1, k - 1); plan.push([n, Math.round(c - 2), Math.round(c + 2)]); } };
add(2, 4, 4, 6); add(3, 5, 7, 14); add(4, 6, 10, 20); add(7, 7, 12, 30); add(12, 8, 18, 46); add(16, 9, 24, 64); add(16, 10, 30, 74);
// Four helpers share the work: each makes every fourth board.
const part = process.argv[2];
if (part === undefined) {
  const { execFile } = require('child_process');
  Promise.all([0, 1, 2, 3].map((p) => new Promise((ok, no) => execFile(process.execPath, [__filename, p], (e, out) => (e ? no(e) : ok(JSON.parse(out))))))).then((all) => {
    const rows = all.flat().sort((a, b) => a.i - b.i);
    rows.forEach((r) => console.log(r.i + 1, r.row[0], 'effort', r.score, 'hardest', r.hard, r.row[2] >= 0 ? 'one given' : ''));
    fs.writeFileSync(path.join(__dirname, '../game/levels.js'), '// Made by tools/make-levels.js: [size, bed of every square, square given at the start or -1]\nvar LEVELS = [\n' + rows.map((r) => '  ' + JSON.stringify(r.row)).join(',\n') + '\n];\nif (typeof module !== "undefined") module.exports = LEVELS;\n');
  });
}
const rows = [];
if (part !== undefined) plan.forEach(([n, lo, hi], i) => {
  if (i % 4 !== +part) return;
  const R = L.rng(9000 + i * 131), help = i > 8 && i % 3 === 1; let best, gap = 1e9;
  for (let k = 0; k < 9000 && gap; k++) {
    const b = L.make(n, R); if (!b) continue;
    const sizes = Array(n).fill(0); b.reg.forEach((g) => sizes[g]++);
    if (Math.max(...sizes) > n * 2.4 || sizes.filter((s) => s === 1).length > (i < 12 ? 1 : 0)) continue;
    const given = help ? b.sol[(R() * n) | 0] : -1, g = L.grade(n, b.reg, help ? [given] : []); if (!g) continue;
    const d = g.score < lo ? lo - g.score : g.score > hi ? g.score - hi : 0;
    if (d < gap) { gap = d; best = { ...b, ...g, given }; }
  }
  rows.push({ i, row: [n, best.reg.map((x) => x.toString(36)).join(''), best.given], score: best.score, hard: best.hard });
});
if (part !== undefined) console.log(JSON.stringify(rows));
