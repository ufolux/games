// Puzzle rules, the reasoning solver behind hints and grading, and the generator. No page code here.
var Logic = (() => {
  const rng = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const near = (n, i) => { const r = (i / n) | 0, c = i % n, o = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && r + a >= 0 && r + a < n && c + b >= 0 && c + b < n) o.push((r + a) * n + c + b); return o; };
  const side = (n, i) => { const r = (i / n) | 0, c = i % n, o = []; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
  const hits = (n, reg, a, b) => a !== b && (((a / n) | 0) === ((b / n) | 0) || a % n === b % n || reg[a] === reg[b] || (Math.abs(((a / n) | 0) - ((b / n) | 0)) < 2 && Math.abs((a % n) - (b % n)) < 2));

  // All solutions up to max, each as an array of columns by row. skip: a solution to leave out.
  function solve(n, reg, max = 1, skip) {
    const out = [], col = [];
    (function go(r, cols, regs) {
      if (out.length >= max) return;
      if (r === n) { if (!skip || col.some((c, i) => c !== skip[i])) out.push(col.slice()); return; }
      for (let c = 0; c < n; c++) {
        const g = 1 << reg[r * n + c];
        if (cols & (1 << c) || regs & g || (r && Math.abs(col[r - 1] - c) < 2)) continue;
        col[r] = c; go(r + 1, cols | (1 << c), regs | g);
      }
    })(0, 0, 0);
    return out;
  }

  // The next piece of reasoning. open[i]: square i is still possible. hogs: squares already settled.
  // Gives {t, kill:[squares], put, why:[squares], beds:[], lines:[{row|col}]}, or null when stuck.
  function next(n, reg, open, hogs, top = 9) {
    for (const h of hogs) {
      const kill = []; for (let i = 0; i < n * n; i++) if (open[i] && hits(n, reg, h, i)) kill.push(i);
      if (kill.length) return { t: 'near', kill, why: [h], beds: [reg[h]] };
    }
    const units = [];
    for (const k of ['bed', 'row', 'col']) for (let u = 0; u < n; u++) {
      const at = (i) => (k === 'bed' ? reg[i] : k === 'row' ? (i / n) | 0 : i % n);
      if (hogs.some((h) => at(h) === u)) continue;
      const cells = []; for (let i = 0; i < n * n; i++) if (open[i] && at(i) === u) cells.push(i);
      units.push({ k, u, cells });
    }
    const beds = units.filter((x) => x.k === 'bed'), lines = units.filter((x) => x.k !== 'bed');
    for (const x of units) if (x.cells.length === 1) return { t: 'only', put: x.cells[0], kill: [], why: x.cells, beds: x.k === 'bed' ? [x.u] : [], unit: x };
    if (top < 2) return null;
    const group = (k) => {
      for (const kind of ['row', 'col']) {
        const ls = lines.filter((l) => l.k === kind), at = (i) => (kind === 'row' ? (i / n) | 0 : i % n);
        for (const set of pick(beds, k)) {
          const used = new Set(set.flatMap((b) => b.cells.map(at)));
          if (used.size !== k) continue;
          const ids = new Set(set.map((b) => b.u)), kill = [];
          for (let i = 0; i < n * n; i++) if (open[i] && used.has(at(i)) && !ids.has(reg[i])) kill.push(i);
          if (kill.length) return { t: 'beds', k, kind, kill, why: set.flatMap((b) => b.cells), beds: [...ids], lines: [...used] };
        }
        for (const set of pick(ls, k)) {
          const used = new Set(set.flatMap((l) => l.cells.map((i) => reg[i])));
          if (used.size !== k) continue;
          const ids = new Set(set.map((l) => l.u)), kill = [];
          for (let i = 0; i < n * n; i++) if (open[i] && used.has(reg[i]) && !ids.has(at(i))) kill.push(i);
          if (kill.length) return { t: 'lines', k, kind, kill, why: set.flatMap((l) => l.cells), beds: [...used], lines: [...ids] };
        }
      }
    };
    let s = group(1); if (s) return s;
    if (top < 3) return null;
    for (const x of [...units].sort((a, b) => a.cells.length - b.cells.length)) {
      const kill = []; for (let i = 0; i < n * n; i++) if (open[i] && !x.cells.includes(i) && x.cells.every((c) => hits(n, reg, i, c))) kill.push(i);
      if (kill.length) return { t: 'block', kill, why: x.cells, beds: x.k === 'bed' ? [x.u] : [], unit: x };
    }
    if (top < 4) return null;
    s = group(2); if (s) return s;
    if (top < 5) return null;
    return group(3) || null;
  }
  function pick(a, k) { if (k === 1) return a.map((x) => [x]); const o = []; a.forEach((x, i) => pick(a.slice(i + 1), k - 1).forEach((r) => o.push([x, ...r]))); return o; }

  // Plays a board by reasoning alone. Gives the effort it took, or null if reasoning isn't enough.
  function grade(n, reg, given = []) {
    const open = Array(n * n).fill(true), hogs = []; let score = 0, hard = 0;
    for (const g of given) { hogs.push(g); open[g] = false; }
    while (hogs.length < n) {
      const s = next(n, reg, open, hogs); if (!s) return null;
      const w = s.t === 'near' ? 0 : s.t === 'only' ? 1 : s.t === 'block' ? 5 : s.k === 1 ? 3 : s.k === 2 ? 9 : 16;
      score += w; hard = Math.max(hard, w);
      s.kill.forEach((i) => (open[i] = false));
      if (s.put !== undefined) { hogs.push(s.put); open[s.put] = false; }
    }
    return { score, hard };
  }

  const joined = (n, reg, id, without) => {
    const cells = []; for (let i = 0; i < n * n; i++) if (reg[i] === id && i !== without) cells.push(i);
    if (!cells.length) return false;
    const seen = new Set([cells[0]]), q = [cells[0]];
    while (q.length) for (const j of side(n, q.pop())) if (reg[j] === id && j !== without && !seen.has(j)) { seen.add(j); q.push(j); }
    return seen.size === cells.length;
  };

  function make(n, R) {
    const mix = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const sol = [];
    const lay = (r) => { if (r === n) return true; for (const c of mix([...Array(n).keys()])) { if (sol.slice(0, r).includes(c) || (r && Math.abs(sol[r - 1] - c) < 2)) continue; sol[r] = c; if (lay(r + 1)) return true; } return false; };
    lay(0); sol.length = n;
    const reg = Array(n * n).fill(-1), ids = mix([...Array(n).keys()]), pull = ids.map(() => 0.15 + R() * R() * 1.6), size = Array(n).fill(1);
    sol.forEach((c, r) => (reg[r * n + c] = ids[r]));
    for (let left = n * n - n; left;) {
      const edge = []; for (let i = 0; i < n * n; i++) if (reg[i] < 0) for (const j of side(n, i)) if (reg[j] >= 0) edge.push([i, reg[j]]);
      let tot = 0; const w = edge.map(([, g]) => (tot += pull[g] / Math.sqrt(size[g])));
      const x = R() * tot, e = edge[w.findIndex((v) => v >= x)]; reg[e[0]] = e[1]; size[e[1]]++; left--;
    }
    for (let k = 0; k < 160; k++) {
      const alt = solve(n, reg, 1, sol)[0];
      if (!alt) return { n, reg, sol: sol.map((c, r) => r * n + c) };
      const moves = []; alt.forEach((c, r) => { const i = r * n + c; if (sol[r] !== c && joined(n, reg, reg[i], i)) for (const j of side(n, i)) if (reg[j] !== reg[i]) moves.push([i, reg[j]]); });
      if (!moves.length) return null;
      const m = moves[(R() * moves.length) | 0]; reg[m[0]] = m[1];
    }
    return null;
  }
  // A board whose effort falls in lo..hi, or the closest found in the time allowed.
  function board(n, seed, lo = 0, hi = 1e9, tries = 400) {
    const R = rng(seed); let best = null, gap = 1e9;
    for (let k = 0; k < tries; k++) {
      const b = make(n, R); if (!b) continue;
      const g = grade(n, b.reg); if (!g) continue;
      const d = g.score < lo ? lo - g.score : g.score > hi ? g.score - hi : 0;
      if (d < gap) { gap = d; best = { ...b, ...g }; }
      if (!d) break;
    }
    return best;
  }
  return { rng, near, side, hits, solve, next, grade, make, board };
})();
if (typeof module !== 'undefined') module.exports = Logic;
