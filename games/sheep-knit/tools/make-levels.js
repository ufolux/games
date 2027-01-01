// 出 40 关：每张图试很多种排法，挑难度最接近目标的。用法 node make-levels.js [每关试几种]，会开几个进程一起算
const fs = require('fs'), path = require('path'), { fork } = require('child_process'), { make, PAL, count } = require('./pictures.js'), J = ['../js/', '../game/js/'].map(p => path.join(__dirname, p)).find(p => fs.existsSync(p + 'gen.js')), { Gen } = require(J + 'gen.js');
const TRY = +process.argv[2] || 120;
function one(i) {
  const p = make(i), u = [...new Set(p.g)], pic = { n: p.n, pal: u.map(c => PAL[c]), g: [...p.g].map(c => u.indexOf(c).toString(36)).join('') }, t = i / (count - 1), aim = i < 3 ? 1 : Math.max(.22, .95 - t - (i % 8 === 7 ? .08 : 0) + (i % 8 === 0 && i ? .15 : 0)), hide = i < 16 ? 0 : i < 24 ? .2 : .3, r = Gen.rng(i * 7919 + 11), pool = [];
  for (let k = 0; k < (i < 3 ? 1 : TRY); k++) {
    const T = (9 + t * 34) * (.75 + r() * .5), av = p.n * p.n / T, cap = i < 3 ? 5 : i >= 8 && r() < .35 ? 4 : 5, L = Gen.level(pic, { cols: i < 2 ? 2 : i < 6 ? 3 : r() < .5 ? 3 : 4, cap, mess: i < 3 ? 0 : r() * 30, keep: 2 + (r() * 3 | 0), lo: Math.max(6, Math.round(av * .45)), hi: Math.round(av * 1.5), hide, seed: i * 1000 + k }); if (L) pool.push({ L, v: Math.abs(Gen.rate(L, 0, 12) - aim) + Math.max(0, .9 - Gen.rate(L, 2, 6)) * 1.5 });
  }
  pool.sort((a, b) => a.v - b.v); for (const q of pool.slice(0, 9)) { q.a = Gen.rate(q.L, 0, 90, 77); q.b = Gen.rate(q.L, 2, 30, 99); q.v = Math.abs(q.a - aim) + Math.max(0, .93 - q.b) * 2; }
  const { L, a, b } = pool.slice(0, 9).sort((a, b) => a.v - b.v)[0];
  return { line: [String(i + 1).padStart(2), p.zh.padEnd(6, '　'), p.n, '羊', L.cols.flat().length, '队', L.cols.length, '圈', L.cap, '目标', aim.toFixed(2), '乱点', a.toFixed(2), '会算', b.toFixed(2)].join(' '), L: { zh: p.zh, en: p.en, n: p.n, pal: pic.pal, g: pic.g, cap: L.cap, cols: L.cols } };
}
if (process.send) process.on('message', i => i < 0 ? process.exit(0) : process.send({ i, ...one(i) }));
else {
  const out = [], N = Math.min(6, Math.max(1, require('os').cpus().length - 1)); let next = 0, got = 0;
  for (let k = 0; k < N; k++) { const c = fork(__filename, [String(TRY)]), give = () => c.send(next < count ? next++ : -1); c.on('message', m => { out[m.i] = m; give(); if (++got === count) { out.forEach(o => console.log(o.line)); fs.writeFileSync(J + 'levels.js', '// 由 tools/make-levels.js 生成\n(function (G) { G.Levels = [\n' + out.map(o => JSON.stringify(o.L)).join(',\n') + '\n]; })(typeof window === \'undefined\' ? module.exports : window);\n'); } }); give(); }
}
