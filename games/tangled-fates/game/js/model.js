// 抽象模型：只记绳头在哪个孔、每一对绳净缠了几下。出题、算最少步数、给提示都用它。
(function (G) {
  // 局面：{n, e:[[h0,h1]...], w:[i][j], gone:[], lock:Set(绳头编号 r*2+e), caps:[[孔, 解开几根后打开]]}
  const between = (h, a, b, n) => { h = (h - a + n) % n; b = (b - a + n) % n; return h > 0 && h < b; };
  const clone = s => ({ n: s.n, e: s.e.map(x => x.slice()), w: s.w.map(x => x.slice()), gone: s.gone.slice(), lock: s.lock, caps: s.caps });
  const make = (n, e, lock, caps) => ({ n, e: e.map(x => x.slice()), w: e.map(() => e.map(() => 0)), gone: e.map(() => false), lock: new Set(lock || []), caps: caps || [] });
  function move(s, r, m, to) { const from = s.e[r][m], sg = m ? 1 : -1; for (let b = 0; b < s.e.length; b++) { if (b === r || s.gone[b]) continue; const A = between(from, s.e[b][0], s.e[b][1], s.n), B = between(to, s.e[b][0], s.e[b][1], s.n); if (A !== B) { const d = (A ? -1 : 1) * sg; s.w[r][b] += d; s.w[b][r] += d; } } s.e[r][m] = to; }
  const isFree = (s, r) => !s.gone[r] && s.w[r].every((x, b) => !x || s.gone[b]);
  function pop(s) { const out = []; for (let go = 1; go;) { go = 0; for (let r = 0; r < s.e.length; r++) if (isFree(s, r)) { s.gone[r] = true; out.push(r); go = 1; } } return out; }
  const left = s => s.gone.filter(x => !x).length;
  function openHoles(s) { const used = new Set(), done = s.e.length - left(s); s.e.forEach((x, r) => { if (!s.gone[r]) { used.add(x[0]); used.add(x[1]); } }); const shut = new Set(s.caps.filter(c => done < c[1]).map(c => c[0])), o = []; for (let h = 0; h < s.n; h++) if (!used.has(h) && !shut.has(h)) o.push(h); return o; }
  const moves = s => { const o = openHoles(s), out = []; s.e.forEach((x, r) => { if (!s.gone[r]) for (let m = 0; m < 2; m++) if (!s.lock.has(r * 2 + m)) for (const h of o) out.push([r, m, h]); }); return out; };
  const tangle = s => { let t = 0; for (let a = 0; a < s.e.length; a++) if (!s.gone[a]) for (let b = a + 1; b < s.e.length; b++) if (!s.gone[b]) t += Math.abs(s.w[a][b]); return t; };
  const key = s => s.e.map((x, r) => s.gone[r] ? '-' : x.join(',')).join(';') + '|' + s.w.map((x, a) => s.gone[a] ? '' : x.filter((_, b) => b > a && !s.gone[b]).join()).join(';');
  // 逐层搜索，每层只留最有希望的 width 个；width 足够大时就是最少步数
  function solve(s0, width = 3000, maxDepth = 40) {
    let layer = [{ s: s0, path: null, n: 0 }]; const seen = new Set([key(s0)]); if (!left(s0)) return [];
    for (let d = 1; d <= maxDepth && layer.length; d++) {
      const next = [];
      for (const c of layer) for (const mv of moves(c.s)) { const t = clone(c.s); move(t, ...mv); pop(t); const path = { mv, prev: c.path }; if (!left(t)) { const o = []; for (let p = path; p; p = p.prev) o.unshift(p.mv); return o; } const k = key(t); if (seen.has(k)) continue; seen.add(k); next.push({ s: t, path, n: tangle(t) + left(t) * 1.5 }); }
      if (next.length > width) { next.sort((a, b) => a.n - b.n); next.length = width; layer = next; } else layer = next;
    }
    return null;
  }
  G.Model = { make, clone, move, pop, isFree, openHoles, moves, tangle, left, solve, key };
})(typeof window === 'undefined' ? module.exports : window);
