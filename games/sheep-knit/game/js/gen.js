// 出题：先自己把整张图织一遍，记下用过的羊，再按顺序排进几队，所以每一题都至少有一种走法能织完
(function (G) {
  const R = G.Rules || require('./rules.js').Rules;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // o: {cols 几队, cap 羊圈格数, lo/hi 一只羊的针数, keep 出题时羊圈最多占几格, hide 藏起来的比例, seed}
  function queue(n, g, o) {
    const r = rng(o.seed), L = { n, g, cols: [], cap: 9 }, S = R.make(L), bank = {}, seq = [], pen = []; for (const c of S.g) bank[c] = (bank[c] || 0) + 1;
    const fill = (cell, w) => { const p = R.path(S, cell, w); for (const k of p) S.done[k] = 1; S.left -= p.length; return p.length; };
    while (S.left) {
      const A = R.areas(S), P = []; pen.forEach((p, i) => A.forEach(a => { if (a.c === p.c) P.push([i, a]); }));
      const N = A.filter(a => bank[a.c] > 0);
      if (P.length && (!N.length || r() < (pen.length >= o.keep ? .85 : .5))) { const [i, a] = P[r() * P.length | 0], p = pen[i]; p.w -= fill(a.edge[r() * a.edge.length | 0], p.w); if (!p.w) pen.splice(i, 1); continue; }
      const a = N[r() * N.length | 0], room = pen.length < o.keep; let w = Math.round(o.lo + (o.hi - o.lo) * r()); w = o.step ? Math.max(o.lo, Math.round(w / o.step) * o.step) : w;
      if (!room && w > a.size) w = a.size; if (bank[a.c] - w < o.lo * .6) w = bank[a.c] <= o.hi * 1.35 ? bank[a.c] : Math.ceil(bank[a.c] / 2); w = Math.min(w, bank[a.c]);
      if (!room && w > a.size) { if (pen.length > o.keep + 1) return null; }
      bank[a.c] -= w; seq.push([a.c, w]); const u = fill(a.edge[r() * a.edge.length | 0], w); if (u < w) pen.push({ c: a.c, w: w - u });
    }
    // 打乱一点：有些羊会比该用的时候来得早，只好先进羊圈等着
    const key = seq.map((_, i) => i + (o.mess || 0) * (r() + r() - 1) * 2), ord = seq.map((_, i) => i).sort((a, b) => key[a] - key[b]), cols = Array.from({ length: o.cols }, () => []); let bag = [];
    for (const k of ord) { if (!bag.length) bag = cols.map((_, i) => i); const m = bag.splice(r() * bag.length | 0, 1)[0], s = seq[k]; cols[m].push(r() < (o.hide || 0) && cols[m].length > 1 ? [...s, 1] : s); }
    return cols;
  }
  // 一个会算账的玩家：smart 越大越会挑。用来试难度，也用来给提示
  function score(S, m, A, r, smart) {
    if (m.cell < 0) return -30 - m.a.w * .2 + (S.cols[m.i][1] && A.some(a => a.c === S.cols[m.i][1].c) ? 9 : 0) + r() * 4;
    let v = r() * 6; const full = S.pen.filter(Boolean).length / S.cap, all = m.a.w >= m.r.size;
    if (!m.rest) v += m.f === 'p' ? 34 : 14; else v -= m.f === 'p' ? 0 : 12 + 26 * full; if (m.f === 'p') v += 8; if (all) v += 7; if (smart > 1 && m.f === 'c') { const nx = S.cols[m.i][1]; if (nx && !nx.hid && A.some(a => a.c === nx.c)) v += 5; } return v;
  }
  function pick(S, r, smart) { const A = R.areas(S), o = R.options(S, A); if (!o.length) return null; if (!smart) { const real = o.filter(m => m.cell >= 0), t = real.length ? real : o; return t[r() * t.length | 0]; } let b = null, bv = -1e9; for (const m of o) { const v = score(S, m, A, r, smart); if (v > bv) { bv = v; b = m; } } return b; }
  function copy(S) { return { ...S, done: S.done.slice(), pen: S.pen.map(a => a && { ...a }), cols: S.cols.map(c => c.map(a => ({ ...a }))), moves: [] }; }
  function play(S, r, smart, max = 1e9) { while (S.left && max--) { const m = pick(S, r, smart); if (!m) return false; R.go(S, m.f, m.i, m.cell); } return !S.left; }
  // 提示：挑几步最好的各试走几遍，选最容易织完的
  function hint(S, ms = 120) { const r = rng(S.left * 7 + 3), A = R.areas(S), o = R.options(S, A).map(m => ({ m, v: score(S, m, A, r, 2), win: 0, t: 0 })).sort((a, b) => b.v - a.v).slice(0, 6); if (o.length < 2) return o[0] && o[0].m; const t0 = Date.now(); let k = 0; do { const c = o[k++ % o.length], T = copy(S); R.go(T, c.m.f, c.m.i, c.m.cell); c.win += play(T, r, 2) ? 1 : 0; c.t++; } while (Date.now() - t0 < ms || k < o.length); o.sort((a, b) => b.win / (b.t || 1) - a.win / (a.t || 1) || b.v - a.v); return o[0].m; }
  // 把一张照片（n×n 的 rgb）变成几种颜色的图
  function photo(px, n, k, seed = 1) {
    const r = rng(seed), N = n * n, P = []; for (let i = 0; i < N; i++) P.push([px[i * 3], px[i * 3 + 1], px[i * 3 + 2]]); const D = (a, b) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
    let C = [P[r() * N | 0]]; while (C.length < k) { let b = 0, bd = -1; for (let i = 0; i < N; i++) { const d = Math.min(...C.map(c => D(c, P[i]))) * (.4 + r() * .6); if (d > bd) { bd = d; b = i; } } C.push(P[b]); }
    let g = []; for (let t = 0; t < 12; t++) { g = P.map(p => { let b = 0, bd = 1e18; C.forEach((c, i) => { const d = D(c, p); if (d < bd) { bd = d; b = i; } }); return b; }); C = C.map((c, i) => { const s = [0, 0, 0, 0]; g.forEach((v, j) => { if (v === i) { s[0] += P[j][0]; s[1] += P[j][1]; s[2] += P[j][2]; s[3]++; } }); return s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : c; }); }
    tidy(g, n, 5); const used = [...new Set(g)], hex = c => '#' + C[c].map(v => Math.round(v).toString(16).padStart(2, '0')).join(''); return { n, pal: used.map(hex), g: g.map(v => used.indexOf(v).toString(36)).join('') };
  }
  function tidy(g, n, min) { for (let pass = 0; pass < 8; pass++) { const seen = new Uint8Array(n * n); let ch = 0; for (let s = 0; s < n * n; s++) if (!seen[s]) { const a = [s], near = {}; seen[s] = 1; for (let h = 0; h < a.length; h++) R.nb(n, a[h], d => { if (g[d] === g[s]) { if (!seen[d]) { seen[d] = 1; a.push(d); } } else near[g[d]] = (near[g[d]] || 0) + 1; }); const e = Object.entries(near); if (a.length < min && e.length) { const t = e.sort((p, q) => q[1] - p[1])[0][0]; for (const c of a) g[c] = typeof g[s] === 'number' ? +t : t; ch++; } } if (!ch) break; } }
  function level(pic, o) { for (let k = 0; k < 40; k++) { const cols = queue(pic.n, pic.g, { ...o, seed: o.seed + k * 977 }); if (cols) return { ...pic, cap: o.cap || 5, cols }; } return null; }
  const rate = (L, smart, k, seed = 5) => { let w = 0; for (let i = 0; i < k; i++) w += play(R.make(L), rng(seed + i * 31), smart) ? 1 : 0; return w / k; };
  G.Gen = { rng, level, hint, photo, tidy, rate, play, pick, copy };
})(typeof window === 'undefined' ? module.exports : window);
