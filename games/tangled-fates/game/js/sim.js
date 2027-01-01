// 绳子的物理：每根绳是一串三维点，张力把它拉直，绳与绳不能互相穿过。z 朝上，圈的半径是 1。
(function (G) {
  const N = 34, S = N - 1, R = 0.055, D2 = 2 * R, LIFT = 0.42, STEP = 0.02, TENSION = 3, ITER = 5;
  const holeAngle = (i, n) => -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n;
  const holePos = (i, n) => { const a = holeAngle(i, n); return [Math.cos(a), Math.sin(a)]; };

  class Rope {
    constructor(id, ends, n) {
      this.id = id; this.ends = ends.slice(); this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.gone = false;
      this.end = ends.map(h => [...holePos(h, n), 0]);            // 两个绳头现在的位置
      this.goal = this.end.map(e => e.slice());                   // 绳头想去的位置
      const [a, b] = this.end; for (let i = 0; i < N; i++) { const t = i / S; this.p[i * 3] = a[0] + (b[0] - a[0]) * t; this.p[i * 3 + 1] = a[1] + (b[1] - a[1]) * t; }
    }
  }

  class Sim {
    constructor(n, pairs) { this.n = n; this.ropes = pairs.map((e, i) => new Rope(i, e, n)); this.mem = new Map(); this.tick = 0; this.moving = 1; this.c = new Float32Array(N); this.held = null; }
    memOf(a, b) { const k = a.id * 64 + b.id; let m = this.mem.get(k); if (!m) { m = { n: new Float32Array(S * S * 3), t: new Int32Array(S * S).fill(-9) }; this.mem.set(k, m); } return m; }
    forget() { this.mem.clear(); }

    // 张力：隐式求解，拉得紧也稳定；每一小步的位移有上限，避免穿过别的绳
    pull(r) {
      const p = r.p, q = r.q, c = this.c, k = TENSION, lim = STEP; q.set(p);
      for (let e = 0; e < 2; e++) { const o = e ? S * 3 : 0, x = r.end[e], g = r.goal[e]; let dx = g[0] - x[0], dy = g[1] - x[1], dz = g[2] - x[2]; const l = Math.hypot(dx, dy), m = l > lim ? lim / l : 1; x[0] += dx * m; x[1] += dy * m; x[2] += Math.max(-lim, Math.min(lim, dz)); p[o] = x[0]; p[o + 1] = x[1]; p[o + 2] = x[2]; }
      for (let d = 0; d < 3; d++) {
        const b = 1 + 2 * k; c[1] = -k / b; let prev = (p[3 + d] + k * p[d]) / b; p[3 + d] = prev;
        for (let i = 2; i < S; i++) { const w = b + k * c[i - 1]; c[i] = -k / w; const rhs = p[i * 3 + d] + (i === S - 1 ? k * p[S * 3 + d] : 0); prev = (rhs + k * prev) / w; p[i * 3 + d] = prev; }
        for (let i = S - 2; i > 0; i--) p[i * 3 + d] -= c[i] * p[i * 3 + 3 + d];
      }
      for (let i = 1; i < S; i++) { const o = i * 3, dx = p[o] - q[o], dy = p[o + 1] - q[o + 1], dz = p[o + 2] - q[o + 2], l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l > lim) { const m = lim / l; p[o] = q[o] + dx * m; p[o + 1] = q[o + 1] + dy * m; p[o + 2] = q[o + 2] + dz * m; } }
    }

    near(A, B, out) { // 找出可能碰到的小段
      const a = A.p, b = B.p; let ax0 = 9, ax1 = -9, ay0 = 9, ay1 = -9;
      for (let i = 0; i < N * 3; i += 3) { if (a[i] < ax0) ax0 = a[i]; if (a[i] > ax1) ax1 = a[i]; if (a[i + 1] < ay0) ay0 = a[i + 1]; if (a[i + 1] > ay1) ay1 = a[i + 1]; }
      ax0 -= 0.25; ax1 += 0.25; ay0 -= 0.25; ay1 += 0.25;
      for (let j = 0; j < S; j++) {
        const o = j * 3, x = (b[o] + b[o + 3]) / 2, y = (b[o + 1] + b[o + 4]) / 2, z = (b[o + 2] + b[o + 5]) / 2; if (x < ax0 || x > ax1 || y < ay0 || y > ay1) continue;
        const hb = Math.hypot(b[o + 3] - b[o], b[o + 4] - b[o + 1], b[o + 5] - b[o + 2]) / 2;
        for (let i = 0; i < S; i++) { const u = i * 3, dx = (a[u] + a[u + 3]) / 2 - x, dy = (a[u + 1] + a[u + 4]) / 2 - y; const dz = (a[u + 2] + a[u + 5]) / 2 - z, ha = Math.hypot(a[u + 3] - a[u], a[u + 4] - a[u + 1], a[u + 5] - a[u + 2]) / 2, lim = ha + hb + D2 * 1.7; if (dx * dx + dy * dy + dz * dz < lim * lim) out.push(A, B, i, j); }
      }
    }

    contact(A, B, i, j, m, tick) {
      const a = A.p, b = B.p, u = i * 3, v = j * 3;
      const d1x = a[u + 3] - a[u], d1y = a[u + 4] - a[u + 1], d1z = a[u + 5] - a[u + 2], d2x = b[v + 3] - b[v], d2y = b[v + 4] - b[v + 1], d2z = b[v + 5] - b[v + 2];
      const rx = a[u] - b[v], ry = a[u + 1] - b[v + 1], rz = a[u + 2] - b[v + 2], aa = d1x * d1x + d1y * d1y + d1z * d1z + 1e-9, ee = d2x * d2x + d2y * d2y + d2z * d2z + 1e-9, f = d2x * rx + d2y * ry + d2z * rz, c = d1x * rx + d1y * ry + d1z * rz, bb = d1x * d2x + d1y * d2y + d1z * d2z, den = aa * ee - bb * bb;
      let s = den > 1e-10 ? (bb * f - c * ee) / den : 0.5; s = s < 0 ? 0 : s > 1 ? 1 : s; let t = (bb * s + f) / ee; if (t < 0) { t = 0; s = -c / aa; } else if (t > 1) { t = 1; s = (bb - c) / aa; } s = s < 0 ? 0 : s > 1 ? 1 : s;
      let nx = rx + d1x * s - d2x * t, ny = ry + d1y * s - d2y * t, nz = rz + d1z * s - d2z * t; const k = i * S + j, mk = k * 3; let dist = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (dist > D2 * 2) { m.t[k] = -9; return; }
      let gap = dist; const known = m.t[k] >= tick - 1;
      if (known && nx * m.n[mk] + ny * m.n[mk + 1] + nz * m.n[mk + 2] <= 0) { gap = nx * m.n[mk] + ny * m.n[mk + 1] + nz * m.n[mk + 2]; nx = m.n[mk]; ny = m.n[mk + 1]; nz = m.n[mk + 2]; } // 已经陷过头：按原来的一侧推回去
      else { if (dist < 1e-6) { nx = 0; ny = 0; nz = 1; } else { nx /= dist; ny /= dist; nz /= dist; } m.n[mk] = nx; m.n[mk + 1] = ny; m.n[mk + 2] = nz; }
      m.t[k] = tick; const depth = D2 - gap; if (depth <= 0) return;
      const w0 = i ? 1 - s : 0, w1 = i < S - 1 ? s : 0, w2 = j ? 1 - t : 0, w3 = j < S - 1 ? t : 0, sum = w0 * w0 + w1 * w1 + w2 * w2 + w3 * w3; if (sum < 0.02) return;
      const l = Math.min(depth, R) / sum * 0.8;
      if (w0) { a[u] += nx * l * w0; a[u + 1] += ny * l * w0; a[u + 2] += nz * l * w0; } if (w1) { a[u + 3] += nx * l * w1; a[u + 4] += ny * l * w1; a[u + 5] += nz * l * w1; }
      if (w2) { b[v] -= nx * l * w2; b[v + 1] -= ny * l * w2; b[v + 2] -= nz * l * w2; } if (w3) { b[v + 3] -= nx * l * w3; b[v + 4] -= ny * l * w3; b[v + 5] -= nz * l * w3; }
    }

    step() {
      const rs = this.ropes.filter(r => !r.gone), list = []; this.tick++; let mv = 0;
      for (const r of rs) this.pull(r);
      for (let a = 0; a < rs.length; a++) for (let b = a + 1; b < rs.length; b++) this.near(rs[a], rs[b], list);
      const ms = []; for (let k = 0; k < list.length; k += 4) ms.push(this.memOf(list[k], list[k + 1]));
      for (let it = 0; it < ITER; it++) for (let k = 0; k < list.length; k += 4) this.contact(list[k], list[k + 1], list[k + 2], list[k + 3], ms[k >> 2], this.tick);
      for (const r of rs) { const p = r.p, q = r.q; for (let i = 1; i < S; i++) { const o = i * 3, h = p[o] * p[o] + p[o + 1] * p[o + 1]; if (h > 0.97 && (r !== this.held || p[o + 2] < 0.14)) { const f = Math.sqrt(0.97 / h); p[o] *= f; p[o + 1] *= f; } const d = Math.abs(p[o] - q[o]) + Math.abs(p[o + 1] - q[o + 1]) + Math.abs(p[o + 2] - q[o + 2]); if (d > mv) mv = d; } }
      return this.moving = mv;
    }

    // 俯视图里的交叉：返回每一对绳的交叉数和带符号的总数
    crossings() {
      const rs = this.ropes.filter(r => !r.gone), out = [];
      for (let x = 0; x < rs.length; x++) for (let y = x + 1; y < rs.length; y++) {
        const a = rs[x].p, b = rs[y].p; let n = 0, w = 0;
        for (let i = 0; i < S; i++) { const u = i * 3, ax = a[u], ay = a[u + 1], dx = a[u + 3] - ax, dy = a[u + 4] - ay; for (let j = 0; j < S; j++) { const v = j * 3, ex = b[v + 3] - b[v], ey = b[v + 4] - b[v + 1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue; const gx = b[v] - ax, gy = b[v + 1] - ay, s = (gx * ey - gy * ex) / den, t = (gx * dy - gy * dx) / den; if (s < 0 || s >= 1 || t < 0 || t >= 1) continue; n++; const za = a[u + 2] + (a[u + 5] - a[u + 2]) * s, zb = b[v + 2] + (b[v + 5] - b[v + 2]) * t; w += Math.sign(den) * (za > zb ? 1 : -1); } }
        if (n) out.push({ a: rs[x].id, b: rs[y].id, n, w });
      }
      return out;
    }
    freeRopes() { const c = this.crossings(), busy = new Set(); for (const k of c) { busy.add(k.a); busy.add(k.b); } return this.ropes.filter(r => !r.gone && !busy.has(r.id)).map(r => r.id); }

    lift(id, e) { const r = this.ropes[id]; this.held = r; r.goal[e] = [r.end[e][0], r.end[e][1], LIFT]; }
    drag(id, e, x, y) { const g = this.ropes[id].goal[e]; g[0] = x; g[1] = y; }
    drop(id, e, h) { const r = this.ropes[id], p = holePos(h, this.n); r.ends[e] = h; r.goal[e] = [p[0], p[1], 0]; this.held = null; }
    settle(max = 900, eps = 2e-4) { let calm = 0, i = 0; for (; i < max && calm < 12; i++) calm = this.step() < eps ? calm + 1 : 0; return i; }
    // 不看画面直接走一步（出题、检查、提示用）
    move(id, e, h) { const r = this.ropes[id], p = holePos(h, this.n); this.lift(id, e); let i = 0; while (r.end[e][2] < LIFT - 0.01 && i++ < 90) this.step(); this.drag(id, e, p[0], p[1]); i = 0; while (Math.hypot(r.end[e][0] - p[0], r.end[e][1] - p[1]) > 1e-3 && i++ < 400) this.step(); this.drop(id, e, h); return this.settle(); }
    save() { return { ends: this.ropes.map(r => r.ends.slice()), gone: this.ropes.map(r => r.gone), p: this.ropes.map(r => Float32Array.from(r.p)) }; }
    load(s) { this.forget(); this.held = null; this.ropes.forEach((r, i) => { r.ends = s.ends[i].slice(); r.gone = s.gone[i]; r.p.set(s.p[i]); r.end = r.ends.map(h => [...holePos(h, this.n), 0]); r.goal = r.end.map(e => e.slice()); }); }
  }
  G.Sim = Sim; G.SimK = { N, S, R, LIFT, holeAngle, holePos };
})(typeof window === 'undefined' ? module.exports : window);
