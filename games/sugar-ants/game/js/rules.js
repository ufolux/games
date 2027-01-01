// 规则：方糖拼画、外圈通路、小车队伍、位子。画面和时间都不在这里
(function (G) {
  const KEYS = 'ROYGDCLBPKNWX', M = 2; // 十三种颜色；画外面留两格让蚂蚁绕行
  const noise = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  const unpack = s => { let o = ''; for (const m of s.matchAll(/([A-Z.])(\d*)/g)) o += m[1].repeat(+m[2] || 1); return o; };
  const pack = s => s.replace(/(.)\1*/g, (m, c) => c + (m.length > 1 ? m.length : ''));
  class Sim {
    constructor(L, slots = 5) {
      const px = unpack(L.px), w = L.w, h = px.length / w, W = w + M * 2, H = h + M * 2, N = W * H;
      Object.assign(this, { w, h, W, H, left: 0, gone: 0, col: new Int8Array(N).fill(-1), claim: new Uint8Array(N), dist: new Float32Array(N).fill(1e9), face: new Float32Array(N).fill(1e9), by: KEYS.split('').map(() => []) });
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = KEYS.indexOf(px[y * w + x]); if (c >= 0) { const i = (y + M) * W + x + M; this.col[i] = c; this.by[c].push(i); this.left++; } }
      this.total = this.left; const q = []; for (let x = 0; x < W; x++) { const i = (H - 1) * W + x; this.dist[i] = 0; q.push(i); } this.flow(q);
      this.slots = Array(slots).fill(null); this.squads = []; this.groups = {}; let solo = 0;
      this.cols = L.q.map((s, k) => (s ? s.split(',') : []).map(t => { const m = t.match(/^(\?)?([A-Z])(\d+)([a-z]*)$/), g = m[4] || '#' + solo++, a = { id: this.squads.length, hide: !!m[1], c: KEYS.indexOf(m[2]), n: +m[3], n0: +m[3], g, k, slot: -1, state: 'q' }; this.squads.push(a); (this.groups[g] = this.groups[g] || []).push(a); return a; }));
    }
    // 空格子离底边多远：只会变近，所以从刚空出来的地方往外推一遍就够
    flow(q) {
      const { W, H, col, dist, face } = this;
      for (let k = 0; k < q.length; k++) {
        const i = q[k], x = i % W, y = i / W | 0, d = dist[i], open = (a, b) => a >= 0 && b >= 0 && a < W && b < H && col[b * W + a] < 0;
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) {
          if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X, diag = a && b;
          if (col[j] >= 0) { if (!diag && d < face[j]) face[j] = d; continue; }
          if (diag && !(open(x + a, y) && open(x, y + b))) continue; const v = d + (diag ? 1.414 : 1); if (v < dist[j] - 1e-3) { dist[j] = v; q.push(j); }
        }
      }
    }
    pick(c) { let b = -1, v = 1e8; const L = this.by[c]; for (let k = 0; k < L.length; k++) { const i = L[k]; if (this.claim[i] || this.face[i] > 1e8) continue; const q = this.face[i] + noise(i) * 2.6; if (q < v) { v = q; b = i; } } return b; }
    has(c) { return this.by[c].some(i => !this.claim[i] && this.face[i] < 1e8); }
    path(i) { // 从底边走到这块糖旁边
      const { W, H, dist, col } = this, out = [i], nb = [1, -1, W, -W]; let c = -1, v = 1e8; for (const d of nb) { const j = i + d; if (j >= 0 && j < W * H && col[j] < 0 && dist[j] < v) { v = dist[j]; c = j; } }
      for (let g = 0; c >= 0 && g < 400; g++) { out.push(c); if (dist[c] <= 0) break; const x = c % W, y = c / W | 0; let b = -1, m = dist[c] - 1e-4; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const X = x + p, Y = y + q; if ((!p && !q) || X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (col[j] >= 0 || (p && q && (col[y * W + X] >= 0 || col[Y * W + x] >= 0))) continue; if (dist[j] < m) { m = dist[j]; b = j; } } c = b; }
      return out.reverse();
    }
    take(s) { const i = this.pick(s.c); if (i >= 0) { this.claim[i] = 1; s.n--; } return i; }
    remove(i) {
      const { W, H, col, dist } = this, c = col[i]; if (c < 0) return; col[i] = -1; this.claim[i] = 1; const L = this.by[c]; L.splice(L.indexOf(i), 1); this.left--; this.gone++;
      const x = i % W, y = i / W | 0; let d = 1e9; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const X = x + p, Y = y + q; if ((!p && !q) || X < 0 || Y < 0 || X >= W || Y >= H || col[Y * W + X] >= 0) continue; if (p && q && (col[y * W + X] >= 0 || col[Y * W + x] >= 0)) continue; d = Math.min(d, dist[Y * W + X] + (p && q ? 1.414 : 1)); }
      if (d < 1e8) { dist[i] = d; this.flow([i]); }
    }
    // 雨水化掉的糖要从同色小车上扣：先扣已经上位子的，再扣排得最靠前的
    wash(i) { const c = this.col[i]; let t = this.slots.find(s => s && s.c === c && s.n > 0); if (!t) { let r = 1e9; for (const L of this.cols) L.forEach((s, k) => { if (s.c === c && s.n > 0 && k < r) { r = k; t = s; } }); } if (!t) t = this.squads.find(s => s.c === c && s.n > 0); if (t) t.n--; this.remove(i); return t; }
    edge(x, y, n) { const o = []; for (const L of this.by) for (const i of L) if (!this.claim[i] && this.face[i] < 1e8) { const a = i % this.W - x, b = (i / this.W | 0) - y; o.push([a * a + b * b, i]); } return o.sort((a, b) => a[0] - b[0]).slice(0, n).map(a => a[1]); }
    front(s) { return s.state === 'q' && this.cols[s.k][0] === s; }
    ready(s) { return this.groups[s.g].every(m => this.front(m)); }
    room() { return this.slots.filter(s => !s).length; }
    can(s) { return this.ready(s) && this.room() >= this.groups[s.g].length; }
    tap(s) { if (!this.can(s)) return null; const g = this.groups[s.g].slice().sort((a, b) => a.k - b.k); for (const m of g) { this.cols[m.k].shift(); m.slot = this.slots.indexOf(null); this.slots[m.slot] = m; m.state = 'go'; } return g; }
    free(g) { for (const m of g) { this.slots[m.slot] = null; m.state = 'out'; } }
    prune() { const out = []; for (const k in this.groups) { const g = this.groups[k]; if (g.every(m => m.state === 'q' && m.n <= 0)) { for (const m of g) { m.state = 'out'; const L = this.cols[m.k]; L.splice(L.indexOf(m), 1); } out.push(...g); } } return out; }
    moves() { const o = [], seen = new Set(); for (const L of this.cols) if (L.length && !seen.has(L[0].g) && this.can(L[0])) { seen.add(L[0].g); o.push(L[0]); } return o; }
    idle() { return !this.slots.some(s => s && s.n > 0 && this.has(s.c)); }
    stuck() { return this.left > 0 && this.idle() && !this.moves().length; }
    settle() { // 不看时间，直接搬到搬不动为止（出题和测试用）
      for (let any = true; any;) { any = false; for (const s of this.slots) if (s && s.n > 0) { const i = this.take(s); if (i >= 0) { this.remove(i); any = true; } } for (const s of this.slots) if (s && this.groups[s.g].every(m => m.n <= 0)) { this.free(this.groups[s.g]); any = true; } }
    }
    clone() {
      const o = Object.assign(Object.create(Sim.prototype), this); for (const k of ['col', 'claim', 'dist', 'face']) o[k] = this[k].slice(); o.by = this.by.map(a => a.slice()); o.squads = this.squads.map(s => ({ ...s })); const at = s => s && o.squads[s.id]; o.slots = this.slots.map(at); o.cols = this.cols.map(L => L.map(at)); o.groups = {}; for (const k in this.groups) o.groups[k] = this.groups[k].map(at); return o;
    }
  }
  // 往前想几步，找一条走得通的点法；返回要点的小车编号
  function plan(S0, width, depth) {
    const A = S0.clone(); for (const L of A.by.map(a => a.slice())) for (const i of L) if (A.claim[i]) A.remove(i); A.settle(); let beam = [{ S: A, way: [] }], best = null; if (!A.left) return [];
    for (let d = 0; d < depth && beam.length; d++) {
      const next = [], seen = new Set();
      for (const b of beam) for (const m of b.S.moves()) { const S = b.S.clone(); S.tap(S.squads[m.id]); S.settle(); const way = [...b.way, m.id]; if (!S.left) return way; const key = S.cols.map(c => c.length) + '|' + S.slots.map(s => s ? s.id : '').sort(); if (seen.has(key)) continue; seen.add(key); next.push({ S, way, v: S.room() * 30 + S.gone * .25 - S.slots.reduce((a, s) => a + (s ? s.n : 0), 0) * .3 }); }
      beam = next.sort((a, b) => b.v - a.v).slice(0, width); if (beam[0]) best = beam[0].way;
    }
    return depth < 60 ? best : null;
  }
  G.Rules = { Sim, plan, KEYS, M, pack, unpack, noise };
})(typeof window === 'undefined' ? module.exports : window);
