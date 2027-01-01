// 三种电路小谜题。每个都有 draw / down / move / up / hint / solved，坐标是面板内的 0~1
const { PI, cos, sin, hypot, min, max, abs } = Math, TAU = PI * 2;
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const line = (g, ...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

const GRAPHS = [
  { n: [[.22, .8], [.78, .8], [.22, .46], [.78, .46], [.5, .2]], e: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4]] },
  { n: [[.5, .16], [.16, .36], [.84, .36], [.36, .55], [.64, .55], [.22, .84], [.78, .84]], e: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6, 2], [1, 5], [2, 6], [0, 3], [0, 4]] },
  { n: [[.5, .14], [.84, .32], [.84, .68], [.5, .88], [.16, .68], [.16, .32], [.5, .39], [.5, .63]], e: [[0, 1], [1, 2, 2], [2, 3], [3, 4], [4, 5, 2], [5, 0], [0, 6], [1, 6], [5, 6], [6, 7], [2, 7], [4, 7], [3, 7]] },
];
export class Solder {
  constructor(lv) { const G = GRAPHS[lv]; this.N = G.n; this.E = G.e.map(([a, b, k = 1]) => ({ a, b, k, left: k })); this.path = []; this.hist = []; this.total = this.E.reduce((s, e) => s + e.k, 0); this.tip = [.8, .96]; this.iron = [.8, .96]; this.hot = 0; this.sparks = []; this.key = 'solder'; this.multi = G.e.some(e => e[2]); this.fx = this.N.map(() => 0); }
  get at() { return this.path[this.path.length - 1]; } get done() { return this.hist.length; } get solved() { return this.done === this.total; }
  edge(a, b) { return this.E.find(e => e.left && (e.a === a && e.b === b || e.a === b && e.b === a)); }
  get stuck() { return !this.solved && this.path.length > 0 && !this.E.some(e => e.left && (e.a === this.at || e.b === this.at)); }
  near(x, y, r = .085) { let b = -1, d = r; this.N.forEach((n, i) => { const q = hypot(n[0] - x, n[1] - y); if (q < d) { d = q; b = i; } }); return b; }
  visit(i) { // 走到一个焊点；能走就返回 true
    if (!this.path.length) { this.path.push(i); this.fx[i] = 1; return 'start'; } if (i === this.at) return false; const e = this.edge(this.at, i); if (!e) return false; e.left--; this.hist.push(e); this.path.push(i); this.fx[i] = 1; return 'line';
  }
  down(x, y) { this.hold = true; return this.move(x, y); }
  move(x, y) { if (!this.hold) return; this.tip = [x, y]; const i = this.near(x, y); return i >= 0 ? this.visit(i) : 0; }
  up() { this.hold = false; }
  undo() { if (this.hist.length) { this.hist.pop().left++; this.path.pop(); return true; } if (this.path.length) { this.path = []; return true; } return false; }
  reset() { while (this.undo()); }
  solve(at, left) { // 剩下的线能不能一笔走完，返回下一步
    if (!left) return []; for (const e of this.E) if (e.left && (e.a === at || e.b === at)) { const to = e.a === at ? e.b : e.a; e.left--; const r = this.solve(to, left - 1); e.left++; if (r) return [to, ...r]; } return null;
  }
  hint() {
    for (let k = 0; k < 40; k++) { const left = this.total - this.done; if (!this.path.length) { for (let i = 0; i < this.N.length; i++) if (this.solve(i, left)) return this.visit(i); return; } const r = this.solve(this.at, left); if (r) { if (r.length) { this.tip = [...this.N[r[0]]]; return this.visit(r[0]); } return; } this.undo(); }
  }
  tick(dt) { const t = this.hold ? this.tip : this.path.length ? this.N[this.at] : this.tip, k = min(1, dt * 18); for (let i = 0; i < 2; i++) this.iron[i] += (t[i] - this.iron[i]) * k; this.fx = this.fx.map(v => max(0, v - dt * 1.6)); }
  draw(g, X, Y, W, H, t, icon) {
    const P = n => [X + n[0] * W, Y + n[1] * H], s = W / 340; g.lineCap = 'round';
    const pair = (a, b, o) => { const d = hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / d * o, ny = (b[0] - a[0]) / d * o; line(g, a[0] + nx, a[1] + ny, b[0] + nx, b[1] + ny); };
    for (const e of this.E) { const a = P(this.N[e.a]), b = P(this.N[e.b]), dn = e.k - e.left, off = i => e.k === 1 ? 0 : (i - .5) * 9 * s; for (let i = 0; i < e.k; i++) { const ok = i < dn; g.strokeStyle = 'rgba(8,22,48,.45)'; g.lineWidth = 9 * s; pair(a, b, off(i)); g.strokeStyle = ok ? '#f4f7fb' : '#e39a4a'; g.lineWidth = (ok ? 5 : 3.4) * s; g.setLineDash(ok ? [] : [8 * s, 8 * s]); pair(a, b, off(i)); g.setLineDash([]); } }
    for (const e of this.E) if (e.k > 1 && e.left) { const a = P(this.N[e.a]), b = P(this.N[e.b]), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; g.fillStyle = '#16233f'; g.beginPath(); g.roundRect(x - 15 * s, y - 11 * s, 30 * s, 22 * s, 11 * s); g.fill(); g.fillStyle = '#ffd98a'; g.font = `700 ${13 * s}px ${icon.font}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('×' + e.left, x, y + .5 * s); }
    this.N.forEach((n, i) => { const [x, y] = P(n), hit = this.path.includes(i), cur = i === this.at, can = this.path.length && !cur && this.edge(this.at, i); if (this.fx[i] > 0) { const r = (22 + (1 - this.fx[i]) * 26) * s; dot(g, x, y, r, `rgba(255,190,90,${this.fx[i] * .5})`); } if (can) dot(g, x, y, (19 + sin(t * 5) * 2.5) * s, 'rgba(255,217,138,.28)'); dot(g, x, y, 15 * s, '#0f1d3a'); dot(g, x, y, 12.5 * s, hit ? '#eef2f7' : '#e39a4a'); dot(g, x, y, 5 * s, hit ? '#9aa7b8' : '#16233f'); if (hit) dot(g, x - 4 * s, y - 4 * s, 2.6 * s, '#fff'); });
    const [ix, iy] = [X + this.iron[0] * W, Y + this.iron[1] * H]; if (this.path.length && !this.solved) { const r = (16 + sin(t * 23) * 3) * s, q = g.createRadialGradient(ix, iy, 0, ix, iy, r * 1.6); q.addColorStop(0, 'rgba(255,236,180,.95)'); q.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = q; g.beginPath(); g.arc(ix, iy, r * 1.6, 0, TAU); g.fill(); }
    if (!this.solved) { g.save(); g.translate(ix, iy); g.rotate(.72); g.scale(s, s); g.strokeStyle = '#141420'; g.lineWidth = 6; g.beginPath(); g.moveTo(126, 0); g.quadraticCurveTo(190, 10, 220, 90); g.stroke(); g.fillStyle = '#dfe4ea'; g.beginPath(); g.moveTo(0, 0); g.lineTo(16, -4); g.lineTo(52, -5); g.lineTo(52, 5); g.lineTo(16, 4); g.fill(); g.fillStyle = '#ff8a3c'; g.beginPath(); g.roundRect(50, -11, 76, 22, 9); g.fill(); g.fillStyle = 'rgba(120,50,10,.35)'; for (let i = 0; i < 4; i++) g.fillRect(62 + i * 11, -11, 4, 22); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.roundRect(54, -8, 66, 5, 2); g.fill(); g.restore(); }
  }
}

const WC = ['#ff6a5e', '#ffc23e', '#58c16b', '#4aa3df', '#a77bf0', '#f4f1ea', '#ff9ccf', '#39c5bb', '#e8884a', '#8d99ad', '#b7e05a', '#6b5b95'];
export class Wires {
  constructor(lv) { const n = this.n = lv ? 6 : 4; this.key = 'wires'; const R = rng(77 + lv * 31); this.slot = [...Array(n * 2).keys()]; do { for (let i = n * 2 - 1; i > 0; i--) { const j = R() * (i + 1) | 0;[this.slot[i], this.slot[j]] = [this.slot[j], this.slot[i]]; } } while (this.slot.some((w, i) => w === i) ); this.pos = this.slot.map((w, i) => i); this.cur = []; this.slot.forEach((w, i) => this.cur[w] = [...this.sp(i)]); this.drag = -1; this.lit = this.slot.map(() => 0); }
  sp(i) { const n = this.n, top = i < n; return [.14 + .72 * (i % n) / (n - 1), top ? .25 : .765]; } // 插座
  hub(w) { const n = this.n, top = w < n; return [.5 + ((w % n) - (n - 1) / 2) * .052, top ? .505 : .575]; }
  get right() { return this.slot.filter((w, i) => w === i).length; } get solved() { return this.right === this.n * 2 && this.drag < 0; } get label() { return this.right + '/' + this.n * 2; }
  near(x, y) { let b = -1, d = .13; for (let i = 0; i < this.n * 2; i++) { const s = this.sp(i), q = hypot((s[0] - x), (s[1] - y)); if (q < d) { d = q; b = i; } } return b; }
  down(x, y) { const i = this.near(x, y); if (i < 0) return 0; this.drag = this.slot[i]; this.from = i; this.p = [x, y]; return 'grab'; }
  move(x, y) { if (this.drag < 0) return 0; this.p = [x, y]; const i = this.near(x, y); this.over = i; return 0; }
  up() { if (this.drag < 0) return 0; const i = this.near(...this.p); this.drag = -1; this.over = -1; if (i >= 0 && i !== this.from) return this.swap(i, this.from); return 0; }
  swap(a, b) { const r = this.right;[this.slot[a], this.slot[b]] = [this.slot[b], this.slot[a]]; return this.right > r ? 'good' : 'plug'; }
  hint() { const i = this.slot.findIndex((w, k) => w !== k); if (i >= 0) return this.swap(i, this.slot.indexOf(i)); }
  tick(dt) { const k = min(1, dt * 14); this.slot.forEach((w, i) => { const s = w === this.drag ? this.p : this.sp(i), c = this.cur[w]; const q = w === this.drag ? 1 : k; c[0] += (s[0] - c[0]) * q; c[1] += (s[1] - c[1]) * q; this.lit[i] += ((w === i && w !== this.drag ? 1 : 0) - this.lit[i]) * k; }); }
  draw(g, X, Y, W, H, t) {
    const s = W / 340, P = p => [X + p[0] * W, Y + p[1] * H], n = this.n;
    for (const top of [0, 1]) { const y = Y + (top ? .7 : .1) * H; g.fillStyle = 'rgba(8,20,44,.4)'; g.beginPath(); g.roundRect(X + .05 * W, y + 3 * s, W * .9, H * .215, 12 * s); g.fill(); g.fillStyle = '#c9d2dd'; g.beginPath(); g.roundRect(X + .05 * W, y, W * .9, H * .215, 12 * s); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.roundRect(X + .07 * W, y + 3 * s, W * .86, 5 * s, 3 * s); g.fill(); }
    for (let i = 0; i < n * 2; i++) { const [x, y] = P(this.sp(i)), up = i < n, ly = y + (up ? -1 : 1) * H * .088, l = this.lit[i]; if (l > .05) dot(g, x, ly, 13 * s, `rgba(90,240,140,${l * .4})`); dot(g, x, ly, 7 * s, '#33404f'); dot(g, x, ly, 5.6 * s, l > .5 ? '#4fe38a' : '#6c4a4a'); dot(g, x - 1.6 * s, ly - 1.8 * s, 1.7 * s, 'rgba(255,255,255,.7)'); dot(g, x, y, 14 * s, '#8c98a8'); dot(g, x, y, 11 * s, '#2a3442'); if (this.over === i && this.drag >= 0) { g.strokeStyle = '#ffd98a'; g.lineWidth = 3 * s; g.beginPath(); g.arc(x, y, 18 * s, 0, TAU); g.stroke(); } }
    const order = this.slot.filter(w => w !== this.drag).concat(this.drag >= 0 ? [this.drag] : []); g.lineCap = 'round';
    for (const w of order) { const a = P(this.hub(w)), b = P(this.cur[w]), up = w < n ? -1 : 1, bu = this.cur[w][1] < .54 ? 1 : -1, k = H * .15; for (const [c, lw, o] of [['rgba(8,20,44,.4)', 9, 2], [WC[w], 7, 0], ['rgba(255,255,255,.3)', 2, -1.4]]) { g.strokeStyle = c; g.lineWidth = lw * s; g.beginPath(); g.moveTo(a[0] + o * s * .5, a[1] + o * s); g.bezierCurveTo(a[0], a[1] + up * k, b[0], b[1] + bu * k, b[0] + o * s * .5, b[1] + o * s); g.stroke(); } const r = w === this.drag ? 15 : 11.5; dot(g, b[0], b[1] + 2 * s, r * s, 'rgba(8,20,44,.4)'); dot(g, b[0], b[1], r * s, WC[w]); dot(g, b[0], b[1], r * .5 * s, 'rgba(30,20,30,.45)'); dot(g, b[0] - 3.5 * s, b[1] - 4 * s, 2.4 * s, 'rgba(255,255,255,.75)'); }
    const [hx, hy] = P([.5, .54]), hw = (n * .052 + .1) * W; g.fillStyle = '#1b2236'; g.beginPath(); g.roundRect(hx - hw / 2, hy - H * .042, hw, H * .084, 7 * s); g.fill(); g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.roundRect(hx - hw / 2 + 4 * s, hy - H * .036, hw - 8 * s, 4 * s, 2 * s); g.fill(); for (const m of [-1, 1]) dot(g, hx + m * (hw / 2 - 9 * s), hy, 3.4 * s, '#c9d2dd');
  }
}

export class Pipes {
  constructor(lv) { // 随机生成一棵线路树，再把方块转乱
    const n = this.n = lv ? 5 : 4, R = rng(401 + lv * 97), id = (x, y) => y * n + x; this.key = 'pipes'; this.m = Array(n * n).fill(0); const seen = new Set([id(0, n >> 1)]), st = [[0, n >> 1]], D = this.D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    while (st.length) { const [x, y] = st[R() < .25 ? R() * st.length | 0 : st.length - 1], o = D.map((d, i) => [x + d[0], y + d[1], i]).filter(q => q[0] >= 0 && q[1] >= 0 && q[0] < n && q[1] < n && !seen.has(id(q[0], q[1]))); if (!o.length) { st.splice(st.findIndex(q => q[0] === x && q[1] === y), 1); continue; } const [a, b, i] = o[R() * o.length | 0]; this.m[id(x, y)] |= 1 << i; this.m[id(a, b)] |= 1 << (i + 2) % 4; seen.add(id(a, b)); st.push([a, b]); }
    this.src = id(0, n >> 1); this.ends = []; this.m.forEach((v, i) => { if (i !== this.src && (v & v - 1) === 0) this.ends.push(i); });
    this.rot = this.m.map((v, i) => { const k = [1, 2, 3].filter(r => this.turn(v, r) !== v); return k.length ? k[R() * k.length | 0] : 0; }); this.ang = [...this.rot]; this.flow();
  }
  turn(v, r) { r %= 4; return (v << r | v >> 4 - r) & 15; }
  flow() { const n = this.n, on = this.on = Array(n * n).fill(-1), q = [this.src], M = i => this.turn(this.m[i], this.rot[i]); on[this.src] = 0; while (q.length) { const i = q.shift(), x = i % n, y = i / n | 0; this.D.forEach((d, k) => { const a = x + d[0], b = y + d[1], j = b * n + a; if (a < 0 || b < 0 || a >= n || b >= n || on[j] >= 0) return; if (M(i) >> k & 1 && M(j) >> (k + 2) % 4 & 1) { on[j] = on[i] + 1; q.push(j); } }); } }
  get lit() { return this.ends.filter(i => this.on[i] >= 0).length; } get solved() { return this.lit === this.ends.length; } get label() { return this.lit + '/' + this.ends.length; }
  down(x, y) { const n = this.n, a = (x - .08) / .84 * n | 0, b = (y - .1) / .8 * n | 0; if (x < .08 || y < .1 || a >= n || b >= n) return 0; return this.spin(b * n + a, 1); }
  spin(i, k) { const l = this.lit; this.rot[i] += k; this.flow(); return this.lit > l ? 'good' : 'turn'; } move() { return 0; } up() { return 0; }
  hint() { const ok = i => this.turn(this.m[i], this.rot[i]) === this.m[i], seen = new Set([this.src]), q = [this.src]; // 从电源一路往外，找第一块转错的
    while (q.length) { const i = q.shift(), n = this.n; if (!ok(i)) { let k = 1; while (this.turn(this.m[i], this.rot[i] + k) !== this.m[i]) k++; this.flash = i; this.ft = 1; return this.spin(i, k); } this.D.forEach((d, k) => { if (!(this.m[i] >> k & 1)) return; const j = i + d[0] + d[1] * n; if (!seen.has(j)) { seen.add(j); q.push(j); } }); } }
  tick(dt) { const k = min(1, dt * 16); this.ang = this.ang.map((a, i) => a + (this.rot[i] - a) * k); this.ft = max(0, (this.ft || 0) - dt); }
  draw(g, X, Y, W, H, t) {
    const n = this.n, cw = W * .84 / n, ch = H * .8 / n, s = W / 340, c = min(cw, ch), x0 = X + W / 2 - c * n / 2, y0 = Y + H / 2 - c * n / 2;
    for (let i = 0; i < n * n; i++) { const x = x0 + (i % n + .5) * c, y = y0 + ((i / n | 0) + .5) * c, on = this.on[i] >= 0, z = c * .46; g.fillStyle = 'rgba(8,20,44,.45)'; g.beginPath(); g.roundRect(x - z, y - z + 3 * s, z * 2, z * 2, 9 * s); g.fill(); g.fillStyle = on ? '#3d86d6' : '#27589a'; g.beginPath(); g.roundRect(x - z, y - z, z * 2, z * 2, 9 * s); g.fill(); g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.roundRect(x - z + 3 * s, y - z + 3 * s, z * 2 - 6 * s, 5 * s, 3 * s); g.fill(); if (this.flash === i && this.ft > 0) { g.strokeStyle = `rgba(255,217,138,${this.ft})`; g.lineWidth = 4 * s; g.beginPath(); g.roundRect(x - z, y - z, z * 2, z * 2, 9 * s); g.stroke(); }
      g.save(); g.translate(x, y); g.rotate(this.ang[i] * PI / 2); g.lineCap = 'butt'; for (const [col, w] of [['#142a50', 15], [on ? '#ffd257' : '#8fa6c4', 9]]) { g.strokeStyle = col; g.lineWidth = w * s; this.D.forEach((d, k) => { if (this.m[i] >> k & 1) line(g, 0, 0, d[0] * z * 1.0, d[1] * z * 1.0); }); dot(g, 0, 0, w * s * .62, col); } g.restore();
      if (i === this.src) { dot(g, x, y, 17 * s, '#142a50'); dot(g, x, y, 14 * s, '#ff8a3c'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x + 2 * s, y - 9 * s); g.lineTo(x - 6 * s, y + 2 * s); g.lineTo(x - s, y + 2 * s); g.lineTo(x - 2 * s, y + 9 * s); g.lineTo(x + 6 * s, y - 2 * s); g.lineTo(x + s, y - 2 * s); g.fill(); }
      if (this.ends.includes(i)) { if (on) { const r = (24 + sin(t * 4 + i) * 2) * s, q = g.createRadialGradient(x, y, 3, x, y, r * 1.3); q.addColorStop(0, 'rgba(255,240,170,.95)'); q.addColorStop(1, 'rgba(255,210,90,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r * 1.3, 0, TAU); g.fill(); } dot(g, x, y, 13.5 * s, '#142a50'); dot(g, x, y, 11 * s, on ? '#fff0a8' : '#6d84a6'); dot(g, x - 3.5 * s, y - 4 * s, 3 * s, 'rgba(255,255,255,.75)'); } }
  }
}
export const makePuzzle = ([k, lv]) => new { solder: Solder, wires: Wires, pipes: Pipes }[k](lv);
