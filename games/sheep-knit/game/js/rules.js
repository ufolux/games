// 规则：一张 n×n 的图，挨着织好的地方（或最下边一行）才能接着织；羊的数字是它身上的毛线够织几针
(function (G) {
  const nb = (n, i, f) => { const x = i % n; if (x) f(i - 1); if (x < n - 1) f(i + 1); if (i >= n) f(i - n); if (i < n * n - n) f(i + n); };
  const R = {
    nb,
    // L: {n, pal:[颜色], g:'字母串' 每格是 pal 的序号（36 进制一位）, cols:[[ [颜色序号, 针数, 藏起来?], … ], …], cap}
    make(L) {
      const g = new Uint8Array(L.n * L.n); for (let i = 0; i < g.length; i++) g[i] = parseInt(L.g[i], 36); let id = 0;
      return { n: L.n, g, done: new Uint8Array(g.length), left: g.length, cap: L.cap || 5, pen: Array(L.cap || 5).fill(null), cols: L.cols.map(c => c.map(([k, w, h]) => ({ id: id++, c: k, w, full: w, hid: !!h }))), moves: [], extra: 0 };
    },
    open(S, i) { if (S.done[i]) return false; if (i >= S.n * (S.n - 1)) return true; let r = false; nb(S.n, i, j => { if (S.done[j]) r = true; }); return r; },
    // 所有够得着的色块：{c 颜色, size 总格数, edge 现在够得着的格子}
    areas(S) {
      const N = S.g.length, seen = new Uint8Array(N), q = new Int32Array(N), out = [];
      for (let s = 0; s < N; s++) if (!S.done[s] && !seen[s] && R.open(S, s)) {
        let h = 0, t = 0; const c = S.g[s], edge = []; q[t++] = s; seen[s] = 1;
        while (h < t) { const i = q[h++]; if (R.open(S, i)) edge.push(i); nb(S.n, i, j => { if (!seen[j] && !S.done[j] && S.g[j] === c) { seen[j] = 1; q[t++] = j; } }); }
        out.push({ c, size: t, edge });
      }
      return out;
    },
    // 从 start 往外织，最多 w 针，返回按顺序织的格子
    path(S, start, w) { const c = S.g[start], seen = new Set([start]), q = [start]; for (let h = 0; h < q.length && q.length < w; h++) nb(S.n, q[h], j => { if (q.length < w && !seen.has(j) && !S.done[j] && S.g[j] === c) { seen.add(j); q.push(j); } }); return q; },
    sheep(S, f, i) { return f === 'p' ? S.pen[i] : S.cols[i] && S.cols[i][0]; },
    free(S) { return S.pen.indexOf(null); },
    // 走一步。f: 'c' 队伍 / 'p' 羊圈；cell: 落点，-1 表示直接进羊圈。返回 null 表示不行
    go(S, f, i, cell) {
      const a = R.sheep(S, f, i); if (!a) return null; let cells = [], slot = f === 'p' ? i : -1;
      if (cell >= 0) { if (S.g[cell] !== a.c || !R.open(S, cell)) return null; cells = R.path(S, cell, a.w); }
      else if (f === 'p') return null;
      const rest = a.w - cells.length; if (rest && f === 'c') { slot = R.free(S); if (slot < 0) return null; }
      for (const k of cells) S.done[k] = 1; S.left -= cells.length; const from = a.w; a.w = rest; let woke = false; if (f === 'c') { S.cols[i].shift(); const nx = S.cols[i][0]; if (nx && nx.hid) { nx.hid = false; woke = true; } } else if (!rest) S.pen[i] = null; if (rest) S.pen[slot] = a; else if (f === 'c') slot = -1;
      S.moves.push([f, i, cell]); return { a, cells, rest, slot, from, woke };
    },
    grow(S) { S.pen.push(null); S.cap++; S.extra++; S.moves.push(['x']); },
    replay(L, moves) { const S = R.make(L); for (const m of moves) { if (m[0] === 'x') R.grow(S); else if (!R.go(S, ...m)) return null; } return S; },
    // 现在能走的每一步（同一色块只算一次）
    options(S, A = R.areas(S)) {
      const o = [], free = R.free(S) >= 0, try1 = (f, i) => { const a = R.sheep(S, f, i); if (!a) return; for (const r of A) if (r.c === a.c) { const rest = Math.max(0, a.w - r.size); if (rest && f === 'c' && !free) continue; o.push({ f, i, cell: r.edge[0], r, rest, a }); } if (f === 'c' && free) o.push({ f, i, cell: -1, rest: a.w, a }); };
      for (let i = 0; i < S.pen.length; i++) try1('p', i); for (let i = 0; i < S.cols.length; i++) try1('c', i); return o;
    },
  };
  G.Rules = R;
})(typeof window === 'undefined' ? module.exports : window);
