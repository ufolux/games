// 规则和解题：点两只互换，每条船只坐一种动物。不碰画面
(function (G) {
  // 一局：rows 是 [{len, flag}]，flag 为 -1 或指定的动物；cells 按船依次排开；stuck 是不能动的座位
  function make(rows, cells, stuck) {
    const B = { rows: [], cells: cells.slice(), stuck: cells.map(() => false), rowOf: [], count: {}, n: cells.length };
    let s = 0;
    rows.forEach((r, i) => { B.rows.push({ len: r.len, flag: r.flag === undefined ? -1 : r.flag, start: s }); for (let j = 0; j < r.len; j++) B.rowOf[s++] = i; });
    (stuck || []).forEach(i => B.stuck[i] = true);
    cells.forEach(k => B.count[k] = (B.count[k] || 0) + 1);
    return B;
  }
  const clone = B => Object.assign({}, B, { cells: B.cells.slice() });
  function done(B, r) { // 全家到齐才算坐好
    const R = B.rows[r], k = B.cells[R.start];
    if (B.count[k] !== R.len || (R.flag >= 0 && R.flag !== k)) return false;
    for (let j = 1; j < R.len; j++) if (B.cells[R.start + j] !== k) return false;
    return true;
  }
  const doneCount = B => B.rows.reduce((a, _, r) => a + (done(B, r) ? 1 : 0), 0);
  const won = B => B.rows.every((_, r) => done(B, r));
  const movable = (B, i) => !B.stuck[i] && !done(B, B.rowOf[i]);
  function swap(B, i, j) { const t = B.cells[i]; B.cells[i] = B.cells[j]; B.cells[j] = t; }

  // 边 r→t 表示「坐在 r 船、该去 t 船」。把边拆成尽量多的圈，长 L 的圈要换 L-1 次
  function cycles(A, n, limit) {
    const out = [], M = A.map(a => a.slice());
    for (let r = 0; r < n; r++) for (let t = r + 1; t < n; t++) while (M[r][t] && M[t][r]) { M[r][t]--; M[t][r]--; out.push([r, t]); }
    const memo = new Map(); let nodes = 0;
    const solve = () => { // 剩下的没有两两对调，逐条边试所有简单圈
      let a = -1, b = -1, e = 0, low = 99;
      for (let r = 0; r < n; r++) { let d = 0; for (let t = 0; t < n; t++) d += M[r][t]; e += d; if (d && d < low) { low = d; a = r; } }
      if (!e) return [];
      const key = M.map(r => r.join('')).join(); if (memo.has(key)) return memo.get(key);
      b = M[a].findIndex(x => x > 0);
      let best = null; const path = [a, b], on = new Set(path), ub = Math.floor(e / 3), found = [];
      const walk = v => { if (M[v][a]) found.push(path.slice()); for (let t = 0; t < n; t++) if (M[v][t] && !on.has(t)) { on.add(t); path.push(t); walk(t); path.pop(); on.delete(t); } };
      walk(b); found.sort((x, y) => x.length - y.length);
      for (const c of found) {
        if (best && (best.length >= ub || ++nodes > limit)) break;
        c.forEach((r, i) => M[r][c[(i + 1) % c.length]]--); const s = solve(); c.forEach((r, i) => M[r][c[(i + 1) % c.length]]++);
        if (!best || s.length + 1 > best.length) best = [c, ...s];
      }
      memo.set(key, best); return best;
    };
    return out.concat(solve());
  }
  function best(B, limit = Infinity) { // 最少要换几次，以及每条船归谁
    const n = B.rows.length, kinds = Object.keys(B.count).map(Number), K = kinds.length, m = [], ok = [];
    const stuckRow = {}; B.stuck.forEach((s, i) => { if (s) stuckRow[B.cells[i]] = B.rowOf[i]; });
    for (let r = 0; r < n; r++) {
      const R = B.rows[r]; m[r] = kinds.map(() => 0); let hold = -1;
      for (let j = 0; j < R.len; j++) { const k = B.cells[R.start + j]; m[r][kinds.indexOf(k)]++; if (B.stuck[R.start + j]) hold = k; }
      ok[r] = kinds.map(k => B.count[k] === R.len && (R.flag < 0 || R.flag === k) && (hold < 0 || hold === k) && (stuckRow[k] === undefined || stuckRow[k] === r));
    }
    const order = [...Array(n).keys()].sort((a, b) => Math.max(...m[b]) - Math.max(...m[a]) || a - b), rest = [];
    for (let i = n, s = 0; i >= 0; i--) { rest[i] = s; if (i) { const r = order[i - 1]; s += Math.max(0, ...m[r].filter((_, k) => ok[r][k])); } }
    let top = null, nodes = 0; const to = Array(K).fill(-1);
    const go = (i, sum) => {
      if (top && (Math.ceil((B.n - sum - rest[i]) / 2) >= top.cost || nodes > limit)) return;
      if (i === n) {
        nodes++; const A = [...Array(n)].map(() => Array(n).fill(0));
        for (let r = 0; r < n; r++) for (let k = 0; k < K; k++) if (to[k] !== r) A[r][to[k]] += m[r][k];
        let p = 0; for (let r = 0; r < n; r++) for (let t = r + 1; t < n; t++) p += Math.min(A[r][t], A[t][r]);
        const e = B.n - sum; if (top && p + Math.ceil((e - 2 * p) * 2 / 3) >= top.cost) return;
        const cy = cycles(A, n, limit), cost = e - cy.length; if (!top || cost < top.cost) top = { cost, cycles: cy, to: Object.fromEntries(kinds.map((k, q) => [k, to[q]])) }; return;
      }
      const r = order[i]; kinds.map((_, k) => k).filter(k => to[k] < 0 && ok[r][k]).sort((a, b) => m[r][b] - m[r][a] || a - b).forEach(k => { to[k] = r; go(i + 1, sum + m[r][k]); to[k] = -1; });
    };
    go(0, 0); return top;
  }
  const seat = (B, r, k) => { const R = B.rows[r]; for (let j = R.len - 1; j >= 0; j--) if (B.cells[R.start + j] === k && !B.stuck[R.start + j]) return R.start + j; return -1; };
  function plan(B, limit = 300) { // 一串换法，尽量早点坐满一条船
    const s = best(B, limit); if (!s) return []; const C = clone(B), kind = {}, out = []; for (const k in s.to) kind[s.to[k]] = +k;
    const left = s.cycles.slice();
    while (left.length) {
      let pick = 0, score = -1e9;
      left.forEach((c, i) => { const need = c.map(r => left.reduce((a, d) => a + (d.includes(r) ? 1 : 0), 0)), v = need.filter(x => x === 1).length * 10 - Math.min(...need) - c.length * 2; if (v > score) { score = v; pick = i; } });
      const c = left.splice(pick, 1)[0];
      for (let i = 1; i < c.length; i++) { const a = seat(C, c[0], kind[c[i]]), b = seat(C, c[i], kind[c[(i + 1) % c.length]]); out.push([a, b]); swap(C, a, b); }
    }
    return out;
  }
  const hint = B => plan(B)[0] || null;

  function rng(seed) { let s = (seed >>> 0) % 2147483646 + 1; const f = () => (s = s * 16807 % 2147483647) / 2147483647; f(); f(); f.int = n => Math.floor(f() * n); f.mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = f.int(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }; return f; }
  // 从坐好的样子倒着打乱，所以一定换得回来。同一个种子在哪台手机上都一样
  function scramble(seed, o) {
    const f = rng(seed), lens = o.lens.slice(), kinds = f.mix((o.kinds || [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice()).slice(0, lens.length), cells = [], rows = [];
    f.mix(lens); lens.forEach((L, r) => { rows.push({ len: L, flag: -1 }); for (let j = 0; j < L; j++) cells.push(kinds[r]); });
    const B = make(rows, cells), home = cells.slice(), stuck = [];
    for (const r of f.mix(lens.map((_, i) => i)).slice(0, o.stuck || 0)) stuck.push(B.rows[r].start + f.int(lens[r]));
    for (const r of f.mix(lens.map((_, i) => i)).slice(0, o.flags || 0)) B.rows[r].flag = kinds[r];
    stuck.forEach(i => B.stuck[i] = true);
    const free = cells.map((_, i) => i).filter(i => !B.stuck[i]);
    for (let t = 0, c = 0; c < o.swaps && t < 900; t++) { const i = free[f.int(free.length)], j = free[f.int(free.length)]; if (B.cells[i] === B.cells[j] || B.rowOf[i] === B.rowOf[j]) continue; if (c < o.swaps * .8 && B.cells[i] !== home[i] && B.cells[j] !== home[j]) continue; swap(B, i, j); c++; }
    for (let t = 0; t < 400; t++) { const r = B.rows.findIndex((_, r) => done(B, r)); if (r < 0) break; const i = free.filter(i => B.rowOf[i] === r), j = free.filter(i => B.rowOf[i] !== r); swap(B, i[f.int(i.length)], j[f.int(j.length)]); }
    for (const R of B.rows) { // 船里的座位随便坐，别泄题
      const idx = []; for (let j = 0; j < R.len; j++) if (!B.stuck[R.start + j]) idx.push(R.start + j);
      const v = f.mix(idx.map(i => B.cells[i])); idx.forEach((i, q) => B.cells[i] = v[q]);
    }
    return B;
  }
  // 比赛用的十条船、每条四只，和参考玩法一样的规模
  const raceBoard = (seed, boats = 10) => scramble(seed, { lens: Array(boats).fill(4), swaps: Math.round(boats * 1.9) });
  const pack = (B, par) => [B.rows.map(r => r.len).join(''), B.cells.join(''), B.stuck.map((s, i) => s ? i : -1).filter(i => i >= 0).join('.'), B.rows.map(r => r.flag < 0 ? '-' : r.flag).join(''), par].join('|');
  function unpack(s) { const [l, c, st, fl, par] = s.split('|'); const B = make([...l].map((x, i) => ({ len: +x, flag: fl[i] === '-' ? -1 : +fl[i] })), [...c].map(Number), st ? st.split('.').map(Number) : []); B.par = +par; return B; }
  G.Rules = { make, clone, done, doneCount, won, movable, swap, best, plan, hint, rng, scramble, raceBoard, pack, unpack };
})(typeof window === 'undefined' ? module.exports : window);
