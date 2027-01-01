// 出题：从外往里一只只排，先排的先走，所以每一关都一定能清空
(function (G) {
  const R = G.Rules || require('./rules.js').Rules, { DX, DY, UP, LO } = R;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // o: w h mask(布尔数组) trees(棵) len[短,长] bend(0 直 ~ 1 弯) deep(越大越环环相扣) sleep(几只睡着)
  function make(o, seed) {
    const rnd = rng(seed), { w, h } = o, n = w * h, mask = o.mask || new Array(n).fill(true), at = new Int16Array(n).fill(-2), dogs = []; // -2 草地外 -1 空 -3 树 >=0 狗
    const open = []; for (let i = 0; i < n; i++) if (mask[i]) { at[i] = -1; open.push(i); }
    for (let t = 0, g = 0; t < (o.trees || 0) && g < 900; g++) { const c = open[rnd() * open.length | 0], x = c % w, y = c / w | 0; if (at[c] !== -1) continue; let ok = x > 0 && y > 0 && x < w - 1 && y < h - 1; for (let a = -2; a <= 2 && ok; a++) for (let b = -2; b <= 2; b++) if (at[(y + b) * w + x + a] === -3 && x + a >= 0 && x + a < w) ok = false; if (ok) { at[c] = -3; t++; } }
    const nb = (c, d) => { const x = c % w + DX[d], y = (c / w | 0) + DY[d]; return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x; };
    const room = c => { let k = 0; for (let d = 0; d < 4; d++) { const q = nb(c, d); if (q >= 0 && at[q] === -1) k++; } return k; };
    const ray = (c, d) => { let dep = 0, len = 0; for (let q = nb(c, d); q >= 0; q = nb(q, d)) { len++; if (at[q] === -1 || at[q] === -3) return null; if (at[q] >= 0) dep = Math.max(dep, dogs[at[q]].dep); } return { dep, len }; };
    for (;;) {
      const can = []; let top = 0;
      for (let c = 0; c < n; c++) if (at[c] === -1) for (let d = 0; d < 4; d++) { const q = nb(c, d ^ 2); if (q < 0 || at[q] !== -1) continue; const r = ray(c, d); if (r) { can.push([c, d, r.dep, r.len]); top = Math.max(top, r.dep); } }
      if (!can.length) break;
      let sum = 0; for (const k of can) { const r = room(k[0]); k[4] = Math.exp(-(top - k[2]) * (o.deep ?? .5)) * (r <= 1 ? 3 : r === 2 ? 1.5 : 1); sum += k[4]; }
      let p = rnd() * sum, k = can[0]; for (const q of can) { p -= q[4]; if (p <= 0) { k = q; break; } }
      const id = dogs.length, cells = [k[0]]; at[k[0]] = id; let c = nb(k[0], k[1] ^ 2), d = k[1] ^ 2; at[c] = id; cells.push(c);
      const want = o.len[0] + Math.floor(Math.pow(rnd(), 1.4) * (o.len[1] - o.len[0] + 1));
      while (cells.length < want) { const go = []; let s = 0; for (let e = 0; e < 4; e++) { const q = nb(c, e); if (q < 0 || at[q] !== -1) continue; const r = room(q), v = (e === d ? 1 - (o.bend ?? .5) + .1 : (o.bend ?? .5) + .1) * (r === 0 ? 6 : r === 1 ? 3 : 1); go.push([q, e, v]); s += v; } if (!go.length) break; let p = rnd() * s, g = go[0]; for (const q of go) { p -= q[2]; if (p <= 0) { g = q; break; } } c = g[0]; d = g[1]; at[c] = id; cells.push(c); }
      dogs.push({ cells, d: k[1], dep: k[2] + 1 });
    }
    // 落单的格子接到旁边狗的尾巴上，接了还能清空才算
    const text = () => { const s = new Array(n); for (let i = 0; i < n; i++) s[i] = at[i] === -2 ? '-' : at[i] === -3 ? 'T' : '.'; for (const g of dogs) { s[g.cells[0]] = UP[g.d]; for (let i = 1; i < g.cells.length; i++) { const a = g.cells[i], b = g.cells[i - 1]; for (let d = 0; d < 4; d++) if (nb(a, d) === b) s[a] = LO[d]; } } return s.join(''); };
    const fine = () => R.solve({ w, h, g: text() }, () => 0).ok;
    for (let pass = 0; pass < 2; pass++) for (let c = 0; c < n; c++) if (at[c] === -1) for (let d = 0; d < 4; d++) { const q = nb(c, d); if (q < 0 || at[q] < 0) continue; const g = dogs[at[q]]; if (g.cells[g.cells.length - 1] !== q) continue; g.cells.push(c); at[c] = at[q]; if (fine()) break; g.cells.pop(); at[c] = -1; }
    const L = { w, h, g: text() };
    if (o.sleep) { const z = [], N = dogs.length, pick = new Set(); for (let g = 0; z.length < o.sleep && g < 400; g++) { const i = Math.floor(N * .2 + rnd() * N * .75); if (pick.has(i) || dogs[i].cells.length < 3) continue; pick.add(i); z.push([dogs[i].cells[0], Math.max(2, Math.floor(i * (.55 + rnd() * .35)))]); } L.z = z; }
    return L;
  }
  G.Gen = { make, rng };
})(typeof window === 'undefined' ? module.exports : window);
