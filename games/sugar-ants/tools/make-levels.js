// 出题：先按「总能搬得动」的顺序拆画，再打乱一点、拴绳子、盖叶子，用机器人试玩挑难度合适的
// 用法：node make-levels.js [从第几关] [到第几关]，环境变量 SEED 换一批题，结果写进 ../game/js/levels.js
const fs = require('fs'), path = require('path'), { Sim, plan, KEYS, pack } = require('../game/js/rules.js').Rules, { render, P } = require('./pics.js'), OUT = path.join(__dirname, '../game/js/levels.js');
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const lerp = (a, b, k) => a + (b - a) * k, pick = (r, a) => a[r() * a.length | 0];
function spec(i) { const k = i / 39; return { cols: i < 2 ? 3 : i < 8 ? 4 : 5, cap: Math.round(lerp(26, 46, k)), mix: i < 2 ? .4 : lerp(1.2, 7.5, k), pairs: i < 5 ? 0 : i < 12 ? 2 : i < 24 ? 4 : 6, trios: i < 20 ? 0 : i < 32 ? 1 : 2, hide: i < 10 ? 0 : i < 20 ? .12 : .2, lo: i < 4 ? .9 : lerp(.8, .06, k), hi: i < 4 ? 1 : lerp(1, .42, k) }; }
// 拆画：每次挑一种露在外面的颜色搬一批
function peel(pic, sp, r) {
  const S = new Sim({ w: pic.w, px: pic.px, q: [] }), seq = []; let last = -1;
  while (S.left) {
    const opt = KEYS.split('').map((_, c) => c).filter(c => S.has(c)); let c = pick(r, opt); if (c === last && opt.length > 1) c = pick(r, opt); last = c;
    let n = Math.round(sp.cap * (.45 + r() * .75)), m = 0; const rest = S.by[c].length; if (rest - n < 8) n = rest; while (m < n) { const i = S.pick(c); if (i < 0) break; S.remove(i); m++; } seq.push({ c, n: m });
  }
  // 零头并进同色的上一批，免得一堆只搬一两块的小车
  for (let i = seq.length - 1; i > 0; i--) if (seq[i].n < 5) { let j = i + 1; while (j < seq.length && seq[j].c !== seq[i].c) j++; if (j < seq.length && j - i < 7) { seq[j].n += seq[i].n; seq.splice(i, 1); } else { j = i - 1; while (j >= 0 && seq[j].c !== seq[i].c) j--; if (j >= 0 && i - j < 5) { seq[j].n += seq[i].n; seq.splice(i, 1); } } }
  return seq;
}
function build(pic, sp, r) {
  let seq = peel(pic, sp, r).map((s, i) => ({ ...s, key: i + (r() * 2 - 1) * sp.mix })).sort((a, b) => a.key - b.key); const items = seq.map(s => [s]);
  const join = size => { for (let t = 0; t < 40; t++) { const i = 1 + r() * (items.length - size - 1) | 0, g = items.slice(i, i + size); if (g.length < size || g.some(a => a.length > 1) || new Set(g.map(a => a[0].c)).size < size) continue; items.splice(i, size, g.map(a => a[0])); return; } };
  for (let k = 0; k < sp.trios; k++) join(3); for (let k = 0; k < sp.pairs; k++) join(2);
  const cols = Array.from({ length: sp.cols }, () => []); let g = 0;
  for (const it of items) { // 放到最短的队；拴在一起的放相邻的队
    let b = 0, v = 1e9; for (let k = 0; k + it.length <= sp.cols; k++) { const h = cols.slice(k, k + it.length).map(c => c.length), q = Math.max(...h) + (Math.max(...h) - Math.min(...h)) * 1.5 + r() * .8; if (q < v) { v = q; b = k; } }
    const id = it.length > 1 ? String.fromCharCode(97 + g++) : ''; it.forEach((s, k) => cols[b + k].push({ ...s, g: id }));
  }
  return cols.map(L => L.map((s, d) => (d > 1 && !s.g && r() < sp.hide ? '?' : '') + KEYS[s.c] + s.n + s.g).join(','));
}
const gain = (S, s) => { let v = 0; for (const m of S.groups[s.g]) v += Math.min(m.n, S.by[m.c].filter(i => S.face[i] < 1e8).length) / m.n; return v / S.groups[s.g].length; };
function casual(L, r) { const S = new Sim(L); while (S.left) { const m = S.moves(); if (!m.length) return false; const good = m.filter(s => gain(S, s) > .3); S.tap(good.length && r() < .85 ? pick(r, good) : pick(r, m)); S.settle(); } return true; }
const solve = (L, width = 24) => plan(new Sim(L), width, 90); // 找一条一定走得通的顺序
if (require.main === module) {
  const a = +(process.argv[2] || 1) - 1, b = +(process.argv[3] || 40), old = fs.existsSync(OUT) ? require(OUT).Levels : [];
  for (let i = a; i < b; i++) {
    const pic = render(i), sp = spec(i); let best = null; sp.cap = Math.max(14, Math.min(sp.cap, Math.round(pic.px.replace(/\./g, '').length / 15))); const mix = sp.mix;
    for (let t = 0; t < 60; t++) {
      sp.mix = mix * (1 + t * .035); const r = rng(i * 1000 + t * 17 + 5 + 77777 * (+process.env.SEED || 0)), L = { zh: pic.zh, en: pic.en, w: pic.w, px: pack(pic.px), q: build(pic, sp, r) }; let win = 0; const runs = 24; for (let k = 0; k < runs; k++) win += casual(L, r); const rate = win / runs, off = rate < sp.lo ? sp.lo - rate : rate > sp.hi ? rate - sp.hi : 0;
      if (best && off >= best.off) continue; const way = solve(L); if (!way) continue; best = { L, off, rate, way: way.length }; if (!off) break;
    }
    if (!best) throw new Error('level ' + (i + 1)); old[i] = best.L; console.log(i + 1, pic.en, 'rate', best.rate.toFixed(2), 'want', sp.lo.toFixed(2), sp.hi.toFixed(2), 'taps', best.way, 'squads', best.L.q.join().split(',').length);
  }
  fs.writeFileSync(OUT, '// 四十关：w 宽，px 画（颜色字母加连续个数），q 每列小车（颜色、数量、拴绳子的组；? 是盖着叶子）。由 tools/make-levels.js 生成\n(typeof window === \'undefined\' ? module.exports : window).Levels = ' + JSON.stringify(old, null, 0).replace(/\},\{/g, '},\n{') + ';\n');
}
module.exports = { solve, casual, rng, gain };
