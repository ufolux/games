// 每关是不是只有一个答案（硬算一遍，和出题的推理无关），再看推理能不能从头做到尾
const { Rules: R } = require('../game/js/rules.js'), { Levels } = require('../game/js/levels.js'), list = Levels.map((s, i) => ['L' + (i + 1), R.unpack(s)]);
for (let i = 0; i < 60; i++) { const d = new Date(2026, 11, 1 + i * 6); list.push(['D' + i, R.daily({ y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() })]); } for (let i = 1; i <= 60; i++) list.push(['E' + i, R.endless(i)]);
let n = 0; for (const [name, p] of list) {
  const S = R.shape(p.n), v = R.start(p); let found = 0, steps = 0;
  (function go(i) { if (found > 1) return; if (++steps > 3e7) throw new Error(name + ' too long'); while (i < v.length && v[i]) i++; if (i === v.length) { found++; return; } for (let x = 1; x < 10; x++) { v[i] = x; if (S.touch[i].every(k => { if (p.kind[k] === '?') return true; const a = S.tris[k].at.map(j => v[j]), f = a.filter(y => y); if (p.kind[k] === '+') { const s = f.reduce((m, y) => m + y, 0), e = 3 - f.length; return s + e <= p.want[k] && s + e * 9 >= p.want[k]; } const s = f.reduce((m, y) => m * y, 1); return f.length === 3 ? s === p.want[k] : p.want[k] % s === 0 && p.want[k] / s <= 9 ** (3 - f.length); })) go(i + 1); } v[i] = 0; })(0);
  if (found !== 1 || !R.grade(p)) throw new Error(name + ' answers: ' + found); n++;
}
console.log(n + ' puzzles: one answer each, no guessing needed');
