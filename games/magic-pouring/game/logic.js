// Rules, solver and level maker. No drawing here. Works in the page and in Node.
//
// A bottle is a string of up to 4 letters, bottom first: "BBCA" has A on top.
// "A" is always the magic colour, the only one the tall tube accepts.
// A state is { bottles: [string], tube: units in the tube, cap: units that fill it }.
(function (root) {
  const CAP = 4;
  const MAGIC = 'A';
  const TUBE = -1; // target index that means "the tall tube"

  const top = b => b[b.length - 1];
  function run(b) { // how many units of the same colour sit on top
    let n = 0;
    while (n < b.length && b[b.length - 1 - n] === top(b)) n++;
    return n;
  }
  const isOneColour = b => b.length > 0 && run(b) === b.length;
  const isSealed = b => b.length === CAP && isOneColour(b) && top(b) !== MAGIC;
  const isWon = s => s.tube >= s.cap;

  // Units that a pour would move; 0 means the pour is not allowed.
  function amount(s, from, to) {
    const b = s.bottles[from];
    if (from === to || !b || !b.length || isSealed(b)) return 0;
    if (to === TUBE) return top(b) === MAGIC ? Math.min(run(b), s.cap - s.tube) : 0;
    const t = s.bottles[to];
    if (t.length && top(t) !== top(b)) return 0;
    return Math.min(run(b), CAP - t.length);
  }

  function pour(s, from, to) {
    const n = amount(s, from, to);
    if (!n) return s;
    const bottles = s.bottles.slice();
    const b = bottles[from];
    bottles[from] = b.slice(0, b.length - n);
    if (to === TUBE) return { bottles, tube: s.tube + n, cap: s.cap };
    bottles[to] += top(b).repeat(n);
    return { bottles, tube: s.tube, cap: s.cap };
  }

  // Moves worth thinking about: skips carrying a one-colour bottle into an empty one,
  // and tries only the first empty bottle, since they are all alike.
  function moves(s) {
    const out = [];
    const firstEmpty = s.bottles.indexOf('');
    s.bottles.forEach((b, i) => {
      if (!b.length || isSealed(b)) return;
      if (top(b) === MAGIC) { if (s.tube < s.cap) out.push([i, TUBE]); return; }
      s.bottles.forEach((t, j) => {
        if (i === j) return;
        if (!t.length && (j !== firstEmpty || isOneColour(b))) return;
        if (amount(s, i, j)) out.push([i, j]);
      });
    });
    return out;
  }

  // Magic colour on top can always go straight to the tube without hurting later moves.
  function drain(s, path) {
    for (let i = 0; i < s.bottles.length; i++) {
      if (amount(s, i, TUBE)) { s = pour(s, i, TUBE); path = [path, [i, TUBE]]; }
    }
    return [s, path];
  }

  const key = s => s.bottles.slice().sort().join('/');

  function distance(s) { // colour blocks still lying on top of magic colour
    let d = 0;
    for (const b of s.bottles) {
      const deep = b.indexOf(MAGIC);
      if (deep < 0) { if (b.length && !isOneColour(b)) d += 0.2; continue; }
      for (let i = deep + 1; i < b.length; i++) if (b[i] !== b[i - 1] && b[i] !== MAGIC) d += 1;
      d += 0.5;
    }
    return d;
  }

  // Best-first search. Returns { status: 'solved' | 'none' | 'limit', path }.
  // 'none' means that every position was tried, so the state cannot be won.
  function solve(start, limit = 20000) {
    const seen = new Set();
    const shelves = []; // open positions, grouped by rough distance to the goal
    const push = (s, path, depth) => {
      const k = key(s);
      if (seen.has(k)) return;
      seen.add(k);
      const p = Math.round(distance(s) * 5 + depth * 0.4);
      (shelves[p] ||= []).push([s, path, depth]);
    };
    const unroll = path => {
      const out = [];
      for (; path; path = path[0]) out.push(path[1]);
      return out.reverse();
    };
    const [s0, p0] = drain(start, null);
    push(s0, p0, 0);
    for (let n = 0; n < limit; n++) {
      const p = shelves.findIndex(q => q && q.length);
      if (p < 0) return { status: 'none', path: [] };
      const [s, path, depth] = shelves[p].pop();
      if (isWon(s)) return { status: 'solved', path: unroll(path) };
      for (const [i, j] of moves(s)) {
        const [next, np] = drain(pour(s, i, j), [path, [i, j]]);
        push(next, np, depth + 1);
      }
    }
    return { status: 'limit', path: [] };
  }

  function randomFrom(seed) { // small seeded generator (mulberry32)
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Fills side*2*rows bottles to the top with a shuffled mix. magicBottles*4 units are magic.
  function deal({ side, rows, colours, magicBottles, head = 2 }, rnd) {
    const n = side * 2 * rows;
    let units = MAGIC.repeat(magicBottles * CAP);
    for (let i = 0; i < n - magicBottles; i++) units += String.fromCharCode(66 + (i % colours)).repeat(CAP);
    const pool = [...units];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const bottles = [];
    for (let i = 0; i < n; i++) bottles.push(pool.slice(i * CAP, i * CAP + CAP).join(''));
    return { bottles, tube: head, cap: magicBottles * CAP + head };
  }

  // Share of careless random games that still win: 1 is trivial, 0 is hard.
  function luck(start, games, rnd) {
    let wins = 0;
    for (let g = 0; g < games; g++) {
      let [s] = drain(start, null);
      for (let step = 0; step < s.bottles.length * 4 && !isWon(s); step++) {
        const m = moves(s);
        if (!m.length) break;
        const [i, j] = m[Math.floor(rnd() * m.length)];
        [s] = drain(pour(s, i, j), null);
      }
      if (isWon(s)) wins++;
    }
    return wins / games;
  }

  root.MP = { CAP, MAGIC, TUBE, top, run, isSealed, isOneColour, isWon, amount, pour, moves, solve, deal, luck, randomFrom };
})(globalThis);
