// 规则（不管画面）：冰台、冰道、找路、出题。一只一只地记，一格冰台八只，数组末尾是最靠冰道的那只
(function (G) {
  const CAP = 8;
  const run = p => { let n = 0; while (n < p.length && p[p.length - 1 - n] === p[p.length - 1]) n++; return n; };
  const pure = p => p.length === CAP && run(p) === CAP;
  // 关卡写法：{c: 冰道能挤几只, b: ['aabbccdd', ...], f: {冰台: 抱团几次才化开}, s: {冰台: 靠里几只盖着雪}}
  const parse = L => ({ cap: L.c, bays: L.b.map((t, i) => ({ p: [...t].map(x => x.charCodeAt(0) - 97), f: (L.f && L.f[i]) || 0 })), loop: {}, huddles: 0 });
  const clone = S => ({ cap: S.cap, huddles: S.huddles, loop: { ...S.loop }, bays: S.bays.map(b => ({ p: b.p.slice(), f: b.f })) });
  const inLoop = S => { let n = 0; for (const k in S.loop) n += S.loop[k]; return n; };
  const frozen = (S, b) => b.f > S.huddles;
  const key = S => S.bays.map(b => b.p.join('') + (frozen(S, b) ? '*' : '')).sort().join('|') + '/' + Object.keys(S.loop).sort().map(k => k + ':' + S.loop[k]).join(',');
  // 冰道上的企鹅一直转圈，直到没有哪一格能收
  function settle(S, from) {
    const N = S.bays.length;
    for (let again = true; again;) {
      again = false;
      for (let d = 1; d <= N; d++) {
        const b = S.bays[(from + d) % N], n = b.p.length; if (!n || n === CAP || frozen(S, b)) continue;
        const c = b.p[n - 1], have = S.loop[c]; if (!have) continue;
        const k = Math.min(have, CAP - n); for (let i = 0; i < k; i++) b.p.push(c);
        if (have === k) delete S.loop[c]; else S.loop[c] = have - k;
        if (pure(b.p)) S.huddles++; again = true;
      }
    }
    return S;
  }
  // 走法：[冰台] 放一组出来，[空冰台, 颜色] 开门接一种颜色
  function moves(S) {
    const out = [], free = S.cap - inLoop(S); let empty = -1;
    S.bays.forEach((b, i) => {
      if (frozen(S, b)) return; if (!b.p.length) { if (empty < 0) empty = i; return; }
      if (!pure(b.p) && run(b.p) <= free) out.push([i]);
    });
    if (empty >= 0) for (const c in S.loop) out.push([empty, +c]);
    return out;
  }
  function apply(S, m) {
    S = clone(S); const b = S.bays[m[0]];
    if (m.length === 1) { const n = run(b.p), c = b.p[b.p.length - 1]; b.p.length -= n; S.loop[c] = (S.loop[c] || 0) + n; }
    else { const k = Math.min(CAP, S.loop[m[1]]); for (let i = 0; i < k; i++) b.p.push(m[1]); if (S.loop[m[1]] === k) delete S.loop[m[1]]; else S.loop[m[1]] -= k; if (pure(b.p)) S.huddles++; }
    return settle(S, m[0]);
  }
  const won = S => !inLoop(S) && S.bays.every(b => !b.p.length || pure(b.p));
  // 越小越好：还剩几段颜色，冰道多挤，同色散在几处
  function score(S) {
    let r = 0; const at = {};
    for (const b of S.bays) { let prev = -1, d = 0; for (const c of b.p) if (c !== prev) { r++; d++; at[c] = (at[c] || 0) + 1; prev = c; } if (pure(b.p)) r -= 3; if (!b.p.length) r -= 1.2; if (frozen(S, b)) r += 1; r += d > 1 ? .15 * d : 0; }
    for (const c in S.loop) r += .9 + S.loop[c] * .12; return r;
  }
  function solve(S0, width = 80, rnd = null, depth = 140) {
    if (won(S0)) return []; let beam = [{ S: S0, path: null }]; const seen = new Set([key(S0)]);
    for (let d = 0; d < depth && beam.length; d++) {
      const next = [];
      for (const n of beam) for (const m of moves(n.S)) {
        const T = apply(n.S, m), k = key(T); if (seen.has(k)) continue; seen.add(k); const q = { S: T, path: [m, n.path], v: score(T) + (rnd ? rnd() * .8 : 0) };
        if (won(T)) { const out = []; for (let p = q.path; p; p = p[1]) out.unshift(p[0]); return out; } next.push(q);
      }
      next.sort((a, b) => a.v - b.v); beam = next.slice(0, width);
    }
    return null;
  }
  // 随手玩的人：多半挑马上能凑上的，偶尔乱点。返回赢的比例
  function casual(S0, rnd, games = 120) {
    let w = 0; for (let g = 0; g < games; g++) { let S = S0; for (let t = 0; t < 160; t++) { const ms = moves(S); if (!ms.length) break; const c = ms.map(m => { const T = apply(S, m); return { T, v: inLoop(T) * .25 - (T.huddles - S.huddles) * 3 + (rnd() * 2.2) }; }).sort((a, b) => a.v - b.v); S = c[0].T; if (won(S)) { w++; break; } } } return w / games;
  }
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // o: bays 冰台数, sets 几团, colors 几种颜色, cap 冰道, empty 空冰台数, ice 冻住几格, snow 盖雪的比例
  function make(o, rnd) {
    const pick = n => rnd() * n | 0, pool = [];
    for (let s = 0; s < o.sets; s++) for (let k = 0; k < 4; k++) pool.push(s % o.colors);
    for (let i = pool.length - 1; i > 0; i--) { const j = pick(i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const full = o.bays - o.empty, bays = Array.from({ length: full }, () => []); let holes = full * 4 - pool.length, k = 0;
    const room = bays.map(() => 4); while (holes > 0) { const i = pick(full); if (room[i] > 1) { room[i]--; holes--; } }
    bays.forEach((b, i) => { for (let n = 0; n < room[i]; n++) b.push(pool[k++]); });
    if (bays.some(b => b.length === 4 && b.every(c => c === b[0]))) return null;
    for (let e = 0; e < o.empty; e++) bays.splice(pick(bays.length + 1), 0, []);
    const L = { c: o.cap, b: bays.map(b => b.map(c => String.fromCharCode(97 + c).repeat(2)).join('')) };
    if (o.ice) { L.f = {}; const id = bays.map((b, i) => i).filter(i => bays[i].length === 4); for (let n = 0; n < o.ice && id.length; n++) L.f[id.splice(pick(id.length), 1)[0]] = 1 + n + (rnd() < .4 ? 1 : 0); }
    if (o.snow) { L.s = {}; bays.forEach((b, i) => { if (b.length > 2 && rnd() < o.snow) L.s[i] = (b.length - 1) * 2; }); }
    return L;
  }
  G.Rules = { CAP, run, pure, parse, clone, inLoop, frozen, settle, moves, apply, won, solve, casual, rng, make, key };
})(typeof window === 'undefined' ? module.exports : window);
