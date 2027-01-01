// 冰道上怎么滑：出门、跟队、拐进同色冰台。所有状态都是普通数据，撤回就是整个换回去
(function (G) {
  const R = typeof module === 'undefined' ? G.Rules : require('./rules.js').Rules, CAP = 8;
  function start(L) {
    const S = { cap: L.c, more: 0, huddles: 0, taps: 0, pens: [], ring: [], bays: [] };
    L.b.forEach((t, i) => { const b = { p: [], q: [], f: (L.f && L.f[i]) || 0, open: false, done: false, later: false, inn: 0 }; [...t].forEach((x, k) => { b.p.push(S.pens.length); S.pens.push({ c: x.charCodeAt(0) - 97, h: !!(L.s && L.s[i] > k), st: 'bay', bay: i, k, t: 9, s: 0 }); }); S.bays.push(b); reveal(S, b); });
    return S;
  }
  const col = (S, b, k) => S.pens[b.p[k]].c, top = (S, b) => { let n = 0; const L = b.p.length; while (n < L && col(S, b, L - 1 - n) === col(S, b, L - 1)) n++; return n; };
  function reveal(S, b, ev) { const n = top(S, b), L = b.p.length; for (let i = 0; i < n; i++) { const p = S.pens[b.p[L - 1 - i]]; if (p.h) { p.h = false; if (ev) ev('reveal', p); } } }
  const frozen = (S, b) => b.f > S.huddles, load = S => S.ring.length + S.bays.reduce((a, b) => a + b.q.length, 0), room = S => S.cap + S.more - load(S);
  const accepts = (S, b, c) => !b.done && !frozen(S, b) && !b.q.length && b.p.length < CAP && (b.p.length ? col(S, b, b.p.length - 1) === c : b.open);
  const calm = S => S.bays.every(b => !b.q.length && !b.inn);
  const abstract = S => { const loop = {}; for (const id of S.ring) { const c = S.pens[id].c; loop[c] = (loop[c] || 0) + 1; } for (const b of S.bays) for (const id of b.q) { const c = S.pens[id].c; loop[c] = (loop[c] || 0) + 1; } return R.settle({ cap: S.cap + S.more, huddles: S.huddles, loop, bays: S.bays.map(b => ({ p: b.p.map(i => S.pens[i].c), f: b.f })) }, 0); };
  // 点一格会怎样：go 放出来 / full 冰道太挤 / open 开门 / shut 关门 / ice 冻着 / done 已抱团 / wait 正忙
  function can(S, i) { const b = S.bays[i]; if (b.done) return 'done'; if (frozen(S, b)) return 'ice'; if (b.q.length || b.inn) return 'wait'; if (!b.p.length) return b.open ? 'shut' : 'open'; return top(S, b) <= room(S) ? 'go' : 'full'; }
  function tap(S, i, ev) {
    const b = S.bays[i], r = can(S, i); if (r === 'open') b.open = true; else if (r === 'shut') b.open = false; else if (r === 'wait') b.later = !b.later || b.q.length > 0;
    if (r === 'go') { const n = top(S, b); for (let k = 0; k < n; k++) { const id = b.p.pop(), p = S.pens[id]; p.st = 'out'; p.t = -k * .07; p.k0 = p.k; b.q.push(id); } b.wait = 0; S.taps++; if (b.p.length) reveal(S, b, ev); }
    return r;
  }
  // g: {len 整圈长, gap 两只间隔, v 速度, gate[i] 每格门口在圈上的位置}
  const HOP = .2, IN = .42;
  function step(S, dt, g, ev) {
    const P = S.pens, L = g.len, ring = S.ring; ring.sort((a, b) => P[a].s - P[b].s);
    const block = []; S.bays.forEach((b, i) => { if (b.q.length) { const p = P[b.q[0]]; if (p.t > -.05) block.push(g.gate[i]); } });
    const n = ring.length, old = ring.map(id => P[id].s), took = [];
    for (let j = 0; j < n; j++) {
      const p = P[ring[j]], a = old[j], ahead = n > 1 ? old[(j + 1) % n] + (j === n - 1 ? L : 0) : a + L; let to = Math.min(a + g.v * dt * (p.fast > 0 ? 1.5 : 1), Math.max(a, ahead - g.gap)); if (p.fast > 0) p.fast -= dt;
      for (const q of block) { const stop = q - g.gap * .85, s2 = stop < 0 ? stop + L : stop; if (a <= s2 && to > s2) to = s2; }
      p.slow = to - a < g.v * dt * .4; let in_ = -1, first = 1e9;
      for (let i = 0; i < S.bays.length; i++) { let gt = g.gate[i]; if (gt <= a) gt += L; if (gt <= to && gt < first && accepts(S, S.bays[i], p.c)) { in_ = i; first = gt; } }
      if (in_ >= 0) { took.push(ring[j]); enter(S, ring[j], in_, ev); } else p.s = to >= L ? to - L : to;
    }
    if (took.length) S.ring = ring.filter(id => !took.includes(id));
    S.bays.forEach((b, i) => {
      for (const id of b.q) P[id].t += dt;
      if (b.q.length) { const p = P[b.q[0]]; if (p.t >= HOP) { b.wait = (b.wait || 0) + dt; const near = b.wait > 2 ? g.gap * .4 : g.gap * .8; let ok = true; for (const id of S.ring) { let d = Math.abs(P[id].s - g.gate[i]); d = Math.min(d, L - d); if (d < near) { ok = false; break; } } if (ok) { b.q.shift(); b.wait = 0; p.st = 'ring'; p.s = g.gate[i]; p.t = 0; p.fast = .22; S.ring.push(P.indexOf(p)); ev('dive', p, i); } } }
      if (b.inn) { for (const id of b.p) { const p = P[id]; if (p.st === 'in') { p.t += dt; if (p.t >= IN) { p.st = 'bay'; p.t = 0; b.inn--; ev('land', p, i, b.p.length); } } } if (!b.inn && b.p.length === CAP && top(S, b) === CAP) { b.done = true; b.dt = 0; S.huddles++; ev('huddle', null, i); S.bays.forEach((o, k) => { if (o.f && o.f === S.huddles) ev('thaw', null, k); }); } }
      if (b.later && !b.q.length && !b.inn) { b.later = false; ev('later', null, i); }
    });
    for (const p of P) if (p.st === 'bay' || p.st === 'ring') p.t += dt;
  }
  function enter(S, id, i, ev) { const b = S.bays[i], p = S.pens[id]; p.st = 'in'; p.t = 0; p.bay = i; p.k = b.p.length; b.p.push(id); b.open = false; b.inn++; ev('turn', p, i); }
  const won = S => S.bays.every(b => b.done || (!b.p.length && !b.q.length)) && !S.ring.length;
  const stuck = S => calm(S) && !won(S) && !S.bays.some((b, i) => { const r = can(S, i); return r === 'go' || (r === 'open' && S.ring.length) || (b.open && S.ring.length); }) && !S.ring.some(id => S.bays.some(b => accepts(S, b, S.pens[id].c)));
  G.Sim = { start, tap, can, step, top, room, load, frozen, calm, won, stuck, abstract, accepts, HOP, IN, CAP };
})(typeof window === 'undefined' ? module.exports : window);
