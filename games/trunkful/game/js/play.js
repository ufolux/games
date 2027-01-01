// 一局的规则，不管画面：沙画、空地、路上的小象。每步 1/60 秒
(function (G) {
  const need = (k, f) => G[k] || require('./' + f + '.js')[k], Sand = need('Sand', 'sand'), Lot = need('Lot', 'lot');
  const U0 = -16, LAP = 152, SLOTS = 8, V = 27 / 60, GAP = LAP / SLOTS, RATE = 5, LANE = 66; // 路是一圈，画在 0 到 120，别处在画面外
  function create(level, pic, seed = 1) {
    const sand = Sand.create(pic, seed), lot = Lot.decode(level.lot), K = pic.pal.length, sum = new Float64Array(K + 1), cnt = new Int32Array(K + 1);
    for (const c of pic.col) cnt[c]++; for (const e of lot.all) if (e.c) sum[e.c] += Lot.SIZE[e.k].cap;
    const quota = () => { for (let c = 1; c <= K; c++) { const a = lot.all.filter(e => e.c === c).sort((p, q) => q.k - p.k); let rest = cnt[c]; a.forEach(e => { e.cap = Math.floor(cnt[c] * Lot.SIZE[e.k].cap / sum[c]); rest -= e.cap; }); for (let i = 0; i < rest && a.length; i++) a[i % a.length].cap++; } }; quota();
    const P = { sand, lot, K, cap: level.cap || 6, t: 0, riders: [], slots: Array(SLOTS).fill(null), off: 0, still: 0, full: 0, drip: 0, // full 是路上站满多久了，drip 是这段时间一共吸了几粒
       over: null, ev: [], U0, LAP, LANE, sum, cnt, quota,
      get busy() { let n = 0; for (const r of P.riders) if (!r.full) n++; return n; }, get left() { return lot.all.filter(e => !e.gone).length + P.busy; },
      go(e) { // 点一只：返回 ok / full / 挡住它的那只
        if (e.gone || P.over) return null; if (P.busy >= P.cap) return 'full'; const b = Lot.block(lot, e); if (b) return b; e.gone = true; P.riders.push({ e, c: e.c, cap: e.cap, got: 0, st: 'lane', t: 0, u: U0, full: false, slot: -1, sip: 0 }); P.still = 0; return 'ok'; },
      step() {
        P.t++; P.off += V; if (P.off >= LAP) P.off -= LAP; let sipped = false;
        for (let k = 0; k < SLOTS; k++) { const u = U0 + (P.off + k * GAP) % LAP, r = P.slots[k]; if (r) { if (u < r.u && r.full) { P.slots[k] = null; r.st = 'out'; } r.u = u; } else if (u - U0 < V * 1.5) { const w = P.riders.find(r => r.st === 'wait'); if (w) { P.slots[k] = w; w.slot = k; w.st = 'road'; w.u = u; } } }
        for (const r of P.riders) { if (r.st === 'lane') { if (++r.t >= LANE) r.st = 'wait'; continue; } if (r.st !== 'road' || r.full) { r.sip = 0; continue; } const x = Math.round(r.u + 8), miss = r.cap - r.got, on = x >= 0 && x < Sand.W; let n = on ? sand.suck(x, r.c, Math.min(RATE, miss)) : 0; r.dry = n ? 0 : (r.dry || 0) + 1; if (!n && on && miss <= 15 && r.dry > 220) n = sand.last(r.c, Math.min(RATE, miss)); r.sip = n; if (n) { r.got += n; P.drip += n; sipped = true; if (r.got >= r.cap) { r.full = true; P.ev.push({ k: 'full', r }); } } }
        P.riders = P.riders.filter(r => r.st !== 'out'); sand.step(); sand.step(); P.still = sipped || P.riders.some(r => r.st === 'lane' || r.st === 'wait') ? 0 : P.still + 1;
        if (!P.over) { if (!sand.left) { P.over = 'win'; P.ev.push({ k: 'win' }); } else if (P.busy < P.cap || P.riders.some(r => r.st === 'lane' || r.st === 'wait')) P.full = P.drip = 0; else if (++P.full > LAP / V * 1.1) { if (P.drip > 40) { P.full = P.drip = 0; return; } P.over = 'stuck'; P.ev.push({ k: 'stuck' }); } }
      },
      turn() { const w = [...new Set(P.riders.filter(r => !r.full).map(r => r.c))]; if (!w.length) return 0; P.still = P.full = P.drip = 0; P.over = null; return sand.turn(w, 300); }, more() { P.cap++; P.still = P.full = P.drip = 0; P.over = null; } };
    return P;
  }
  // 会玩的机器人：出题、验题和首页演示都用它。skill 1 认真挑，0 乱点
  function bot(P, skill, rnd, keep = 0) {
    if (P.over || P.busy >= P.cap - keep || P.riders.some(r => r.st !== 'road' && !r.full && r.t < 20)) return null; const f = Lot.free(P.lot); if (!f.length) return null; if (rnd() > skill) return f[rnd() * f.length | 0];
    const a = P.sand.reach(P.K), need = new Float64Array(P.K + 1); for (const r of P.riders) if (!r.full) need[r.c] += r.cap - r.got; let best = null, v = -1e9; for (const e of f) { const s = a[e.c] * 2.4 - need[e.c] - e.cap * .12; if (s > v) { v = s; best = e; } }
    return v > 0 || P.still > 200 || P.busy < 2 ? best : null;
  }
  G.Play = { create, bot, V, LAP, U0 };
})(typeof window === 'undefined' ? module.exports : window);
