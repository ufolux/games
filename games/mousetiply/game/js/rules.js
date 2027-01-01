// 规则：老鼠站成三角，每块奶酪碰着三只老鼠。黄奶酪 = 三个数相乘，蓝奶酪 = 相加，蒙布的看不见数
(function (G) {
  const ALL = 1022, bit = v => 1 << v, pop = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; }, low = m => 31 - Math.clz32(m & -m);
  const shapes = {};
  function shape(n) {
    if (shapes[n]) return shapes[n]; const id = (r, c) => r * (r + 1) / 2 + c, cells = [], tris = [];
    for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) cells.push({ r, c });
    for (let r = 0; r < n - 1; r++) for (let c = 0; c <= r; c++) { tris.push({ up: true, at: [id(r, c), id(r + 1, c), id(r + 1, c + 1)] }); if (c < r) tris.push({ up: false, at: [id(r, c), id(r, c + 1), id(r + 1, c + 1)] }); }
    const touch = cells.map((_, i) => tris.map((t, k) => t.at.includes(i) ? k : -1).filter(k => k >= 0));
    return shapes[n] = { n, cells, tris, touch, id };
  }
  // 题目：{ n, sol, give: [下标], kind: 每块奶酪 'x' '+' '?' }；存成一行字
  const pack = p => p.n + p.sol.join('') + '/' + p.give.map(i => i.toString(36)).join('') + '/' + p.kind;
  const unpack = s => { const [a, g, kind] = s.split('/'); return fit({ n: +a[0], sol: [...a.slice(1)].map(Number), give: [...g].map(c => parseInt(c, 36)), kind }); };
  const calc = (k, a, b, c) => k === '+' ? a + b + c : a * b * c;
  function fit(p) { const S = shape(p.n); p.want = S.tris.map((t, k) => calc(p.kind[k], ...t.at.map(i => p.sol[i]))); return p; }
  // 一块奶酪允许三个角各是什么
  function allow(kind, want, A, B, C) {
    let a = 0, b = 0, c = 0;
    for (let i = 1; i < 10; i++) if (A & bit(i)) for (let j = 1; j < 10; j++) if (B & bit(j)) { const k = kind === '+' ? want - i - j : want / (i * j); if (k >= 1 && k <= 9 && k === Math.floor(k) && C & bit(k)) { a |= bit(i); b |= bit(j); c |= bit(k); } }
    return [a, b, c];
  }
  const fromVals = (p, v) => p.sol.map((_, i) => v[i] ? bit(v[i]) : ALL);
  function round(p, m) { const S = shape(p.n), o = m.slice(); let ch = false; S.tris.forEach((t, k) => { if (p.kind[k] === '?') return; const r = allow(p.kind[k], p.want[k], ...t.at.map(i => m[i])); t.at.forEach((i, j) => { const x = o[i] & r[j]; if (x !== o[i]) { o[i] = x; ch = true; } }); }); return ch ? o : null; }
  function deduce(p, v) { let m = fromVals(p, v), n = 0, x; while ((x = round(p, m))) { m = x; n++; if (m.some(y => !y)) return null; } return { m, n }; }
  const start = p => { const v = p.sol.map(() => 0); p.give.forEach(i => v[i] = p.sol[i]); return v; };
  // 下一步最容易想到的一步：不用猜
  function next(p, v) {
    const S = shape(p.n);
    for (let k = 0; k < S.tris.length; k++) { if (p.kind[k] === '?') continue; const e = S.tris[k].at.filter(i => !v[i]); if (e.length === 1) { const o = S.tris[k].at.filter(i => v[i]).map(i => v[i]), val = p.kind[k] === '+' ? p.want[k] - o[0] - o[1] : p.want[k] / o[0] / o[1]; return { how: 1, cell: e[0], val, tris: [k], o, kind: p.kind[k], want: p.want[k] }; } }
    const m = fromVals(p, v); let best = null;
    S.cells.forEach((_, i) => { if (v[i]) return; const ks = S.touch[i].filter(k => p.kind[k] !== '?'), sets = ks.map(k => allow(p.kind[k], p.want[k], ...S.tris[k].at.map(j => m[j]))[S.tris[k].at.indexOf(i)]);
      for (let b = 1; b < 1 << ks.length; b++) { const c = pop(b); if (best && c >= best.tris.length) continue; let x = ALL; sets.forEach((s, j) => { if (b >> j & 1) x &= s; }); if (pop(x) === 1) best = { how: 2, cell: i, val: low(x), tris: ks.filter((_, j) => b >> j & 1) }; } });
    if (best) return best; let q = m, n = 0, x;
    while ((x = round(p, q))) { q = x; n++; const i = q.findIndex((y, i) => !v[i] && pop(y) === 1); if (i >= 0) return { how: 3, cell: i, val: low(q[i]), tris: S.touch[i].filter(k => p.kind[k] !== '?'), n }; }
    return null;
  }
  // 从头推到尾，推不完返回 null；分数越高越难
  function grade(p) { const v = start(p); let s = 0, hard = 0, left = v.filter(x => !x).length; while (left--) { const h = next(p, v); if (!h) return null; if (h.val !== p.sol[h.cell]) throw new Error('bad deduction ' + pack(p)); v[h.cell] = h.val; s += h.how === 1 ? 1 : h.how === 2 ? 2 + h.tris.length : 5 + h.n * 2; if (h.how > 1) hard++; } return { score: s, hard }; }
  const rng = s => { s = s >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  // 出题：give 给几个数，sum 几块相加，hide 几块蒙布；分数要落在 lo 到 hi
  function make(R, q) {
    const S = shape(q.n), N = S.cells.length, T = S.tris.length; let near = null;
    const some = (n, k) => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
    for (let t = 0; t < (q.tries || 4000); t++) {
      const sol = S.cells.map(() => 1 + Math.floor(R() * 9)), cnt = {}; sol.forEach(v => cnt[v] = (cnt[v] || 0) + 1);
      if ((cnt[1] || 0) > 1 || Object.values(cnt).some(c => c > (N > 10 ? 3 : 2))) continue;
      const kind = Array(T).fill('x'), o = some(T, (q.sum || 0) + (q.hide || 0)); o.forEach((k, i) => kind[k] = i < (q.sum || 0) ? '+' : '?');
      const p = fit({ n: q.n, sol, give: some(N, q.give || 0).sort((a, b) => a - b), kind: kind.join('') });
      const d = deduce(p, start(p)); if (!d || d.m.some(x => pop(x) > 1)) continue; const g = grade(p); if (!g) continue;
      const off = g.score < q.lo ? q.lo - g.score : g.score > q.hi ? g.score - q.hi : 0; if (!off) return p; if (!near || off < near.off) near = { off, p };
    }
    return near && near.p;
  }
  const dayNum = d => d.y * 10000 + d.m * 100 + d.d;
  const daily = d => make(rng(dayNum(d) * 7919), { n: 4, lo: 22, hi: 60, tries: 6000 }) || make(rng(dayNum(d)), { n: 4, give: 1, lo: 0, hi: 99 });
  function endless(n) { const R = rng(n * 104729 + 17), q = [{ n: 4, give: 1, lo: 12, hi: 40 }, { n: 4, sum: 2, give: 1, lo: 12, hi: 40 }, { n: 4, lo: 18, hi: 60 }, { n: 4, hide: 1, give: 2, lo: 12, hi: 50 }, { n: 5, sum: 3, give: 3, lo: 18, hi: 70 }][(n - 1) % 5]; return make(R, q) || make(R, { n: 4, give: 3, lo: 0, hi: 99 }); }
  G.Rules = { shape, pack, unpack, fit, calc, next, grade, deduce, start, make, rng, daily, endless, pop };
})(typeof window === 'undefined' ? module.exports : window);
