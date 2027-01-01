// 造零件用的几何工具：所有零件都由代码搭出来，没有外部模型
import * as THREE from '../lib/three.module.min.js';
const { PI, cos, sin, max, min, abs, hypot } = Math;

// 圆角矩形轮廓（w=h=2r 时就是圆）。返回 [x, y, 外法线x, 外法线y]
export function outline(w, h, r, seg = 7) {
  r = min(r, w / 2, h / 2);
  return inset => {
    const W = max(w / 2 - inset, .01), H = max(h / 2 - inset, .01), R = max(min(r - inset, W, H), .005), pts = [];
    for (let q = 0; q < 4; q++) {
      const cx = (q === 0 || q === 3 ? 1 : -1) * (W - R), cy = (q < 2 ? 1 : -1) * (H - R);
      for (let i = 0; i <= seg; i++) { const a = (q + i / seg) * PI / 2; pts.push([cx + R * cos(a), cy + R * sin(a), cos(a), sin(a)]); }
    }
    return pts;
  };
}

// 一个零件：三角形连同颜色、材质一起收集，最后合成一个网格
export class Build {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.mt = new THREE.Matrix4(); this.style('#fff'); }
  // 颜色, 金属度, 粗糙度, 发光, 可上色
  style(c, { m = 0, r = .55, g = 0, p = 0 } = {}) { this.sc = new THREE.Color(c); this.sm = [m, r, g, p]; return this; }
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
    this.mt.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
    this.nm = new THREE.Matrix3().getNormalMatrix(this.mt); return this;
  }
  dir(x, y, z, dx, dy, dz) { // 让部件的 +z 轴指向某个方向
    this.mt.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(dx, dy, dz).normalize()), new THREE.Vector3(1, 1, 1));
    this.nm = new THREE.Matrix3().getNormalMatrix(this.mt); return this;
  }
  tri(a, b, c, na, nb, nc) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const g = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]];
    if (hypot(...g) < 1e-9) return;
    const s = [na[0] + nb[0] + nc[0], na[1] + nb[1] + nc[1], na[2] + nb[2] + nc[2]];
    if (g[0] * s[0] + g[1] * s[1] + g[2] * s[2] < 0) { [b, c] = [c, b]; [nb, nc] = [nc, nb]; }
    const v = new THREE.Vector3();
    for (const [q, n] of [[a, na], [b, nb], [c, nc]]) {
      v.set(...q).applyMatrix4(this.mt); this.p.push(v.x, v.y, v.z);
      v.set(...n).applyMatrix3(this.nm).normalize(); this.n.push(v.x, v.y, v.z);
      this.c.push(this.sc.r, this.sc.g, this.sc.b); this.m.push(...this.sm);
    }
  }
  geo(g) { // 收进 three 自带的几何体
    g = g.index ? g.toNonIndexed() : g; const P = g.attributes.position.array, N = g.attributes.normal.array, t = (A, i) => [A[i], A[i + 1], A[i + 2]];
    for (let i = 0; i < P.length; i += 9) this.tri(t(P, i), t(P, i + 3), t(P, i + 6), t(N, i), t(N, i + 3), t(N, i + 6)); return this;
  }
  // 沿轮廓扫一圈剖面 [[向内收多少, z], ...]
  loft(o, prof) {
    const k = prof.length - 1, sn = [], rings = prof.map(([i, z]) => o(i).map(q => [q[0], q[1], z, q[2], q[3]]));
    for (let i = 0; i < k; i++) { const dz = prof[i + 1][1] - prof[i][1], di = prof[i + 1][0] - prof[i][0], l = hypot(dz, di) || 1; sn.push([dz / l, di / l]); }
    const mix = (i, j) => { if (j < 0 || j >= k || sn[i][0] * sn[j][0] + sn[i][1] * sn[j][1] < .6) return sn[i]; const a = [sn[i][0] + sn[j][0], sn[i][1] + sn[j][1]], l = hypot(...a) || 1; return [a[0] / l, a[1] / l]; };
    for (let i = 0; i < k; i++) {
      const A = rings[i], B = rings[i + 1], na = mix(i, i - 1), nb = mix(i, i + 1), m = A.length, N = (q, n) => [q[3] * n[0], q[4] * n[0], n[1]];
      for (let j = 0; j < m; j++) { const a = A[j], b = A[(j + 1) % m], c = B[j], d = B[(j + 1) % m]; this.tri(a, b, c, N(a, na), N(b, na), N(c, nb)); this.tri(b, d, c, N(b, na), N(d, nb), N(c, nb)); }
    }
    return this;
  }
  cap(pts, z, dir, holes = []) {
    const V = a => a.filter((q, i) => { const o = a[(i + 1) % a.length]; return hypot(q[0] - o[0], q[1] - o[1]) > 1e-4; }).map((q, i) => new THREE.Vector2(q[0] + sin(i * 7.3 + q[1]) * 2e-4, q[1] + cos(i * 5.1 + q[0]) * 2e-4)), c = V(pts), hs = holes.map(V), all = [c, ...hs].flat(), n = [0, 0, dir];
    for (const f of THREE.ShapeUtils.triangulateShape(c, hs)) this.tri(...f.map(i => [all[i].x, all[i].y, z]), n, n, n); return this;
  }
  // 实心圆角板，中心在 z，厚 d；holes: [[x,y,w,h,r],...] 是打穿的洞
  plate(w, h, r, d, { round = .12, holes = [], z = 0, seg = 7, front = 1 } = {}) {
    const o = outline(w, h, r, seg), z0 = z - d / 2, z1 = z + d / 2, a = arc(round, z0, 1), b = arc(front ? round : .02, z1, -1);
    this.loft(o, [...a, ...b]); const hs = holes.map(q => hole(q)); // 正反两面
    this.cap(o(a[0][0]), z0, -1, hs.map(f => f(0))); this.cap(o(b[b.length - 1][0]), z1, 1, hs.map(f => f(0)));
    for (const f of hs) this.loft(f, [[0, z1], [0, z0]]); return this;
  }
  // 空心壳：底在 z0，开口朝 +z
  tray(w, h, r, d, { wall = .2, floor = .2, round = .35, holes = [], z0 = 0, seg = 7 } = {}) {
    const o = outline(w, h, r, seg), a = arc(round, z0, 1), e = a[0][0], z1 = z0 + d, hs = holes.map(q => hole(q));
    this.loft(o, [...a, [0, z1 - .04], [.04, z1], [wall - .04, z1], [wall, z1 - .04], [wall, z0 + floor + .12], [wall + .12, z0 + floor]]);
    this.cap(o(e), z0, -1, hs.map(f => f(0))); this.cap(o(wall + .12), z0 + floor, 1, hs.map(f => f(0)));
    for (const f of hs) this.loft(f, [[0, z0 + floor], [0, z0]]); return this;
  }
  // 轴朝 +z 的圆柱、圆环、球
  cyl(r, d, { r2 = r, round = .06, seg = 8, z = 0 } = {}) {
    const o = outline(2 * r, 2 * r, r, seg), R = min(round, d / 2 - .001), dr = r - r2;
    const A = arc(R, z - d / 2, 1), B = arc(R, z + d / 2, -1).map(q => [q[0] + dr, q[1]]);
    this.loft(o, [...A, ...B]); this.cap(o(A[0][0]), z - d / 2, -1); this.cap(o(B[B.length - 1][0]), z + d / 2, 1); return this;
  }
  ring(r, ri, d, { z = 0, seg = 8, b = .05 } = {}) {
    const o = outline(2 * r, 2 * r, r, seg), w = r - ri, z0 = z - d / 2, z1 = z + d / 2;
    return this.loft(o, [[w, z0], [b, z0], [0, z0 + b], [0, z1 - b], [b, z1], [w - b, z1], [w, z1 - b], [w, z0]]);
  }
  ball(r, sx = 1, sy = 1, sz = 1) { const g = new THREE.SphereGeometry(r, 26, 16); g.scale(sx, sy, sz); g.computeVertexNormals(); fixPole(g); return this.geo(g); }
  tube(pts, r, n = 20) { return this.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q => new THREE.Vector3(...q))), n, r, 7)); }
  lathe(pts, seg = 28) { return this.geo(new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(...q)), seg)); } // 轴是 y
  // 直棱柱，轮廓任意（齿轮、十字键、指针用）
  prism(pts, z0, z1) {
    const n = pts.length;
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], l = hypot(b[1] - a[1], b[0] - a[0]) || 1, N = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l, 0]; this.tri([...a, z0], [...b, z0], [...a, z1], N, N, N); this.tri([...b, z0], [...b, z1], [...a, z1], N, N, N); }
    this.cap(pts, z0, -1); return this.cap(pts, z1, 1);
  }
  gear(r, teeth, z0, z1, t = .22) { const a = []; for (let i = 0; i < teeth; i++) for (const [k, q] of [[0, r - t], [.28, r - t], [.38, r], [.68, r], [.78, r - t]]) { const g = (i + k) / teeth * 2 * PI; a.push([cos(g) * q, sin(g) * q]); } return this.prism(a, z0, z1); }
  cross(s, w, z0, z1) { const a = w / 2, b = s / 2; return this.prism([[-a, -b], [a, -b], [a, -a], [b, -a], [b, a], [a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a]], z0, z1); }
  // 合成网格，把中心移到原点，并给每个三角形分配展开图位置
  done() {
    const n = this.p.length / 3, P = new Float32Array(this.p), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { lo[k] = min(lo[k], P[i * 3 + k]); hi[k] = max(hi[k], P[i * 3 + k]); }
    const c = lo.map((v, k) => (v + hi[k]) / 2), sz = lo.map((v, k) => max(hi[k] - v, .01)), uv = new Float32Array(n * 2);
    for (let i = 0; i < n * 3; i++) P[i] -= c[i % 3];
    for (let i = 0; i < n; i += 3) {
      const q = k => [P[(i + k) * 3], P[(i + k) * 3 + 1], P[(i + k) * 3 + 2]], a = q(0), b = q(1), d = q(2), N = this.n;
      const g = [0, 1, 2].map(k => N[i * 3 + k] + N[i * 3 + 3 + k] + N[i * 3 + 6 + k]), ax = abs(g[2]) >= abs(g[0]) * .9 && abs(g[2]) >= abs(g[1]) * .9 ? 2 : abs(g[0]) > abs(g[1]) ? 0 : 1, neg = g[ax] < 0 ? 1 : 0;
      const [u, v] = ax === 2 ? [0, 1] : ax === 0 ? [2, 1] : [0, 2];
      // 正反两面占上面一大排，四个侧面占下面一排
      const cell = ax === 2 ? [neg * .5, .36, .5, .64] : [(ax * 2 + neg) * .25, 0, .25, .36], pad = .012;
      [a, b, d].forEach((s, k) => { uv[(i + k) * 2] = cell[0] + pad + (s[u] / sz[u] + .5) * (cell[2] - 2 * pad); uv[(i + k) * 2 + 1] = cell[1] + pad * 1.6 + (s[v] / sz[v] + .5) * (cell[3] - 3.2 * pad); });
    }
    const g = new THREE.BufferGeometry(), F = (a, k) => new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), k);
    g.setAttribute('position', F(P, 3)); g.setAttribute('normal', F(this.n, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('aMat', F(this.m, 4)); g.setAttribute('uv', F(uv, 2));
    g.computeBoundingSphere(); g.computeBoundingBox(); return { geo: g, c, sz };
  }
}
const hole = ([x, y, w, h = w, r = w / 2]) => { const o = outline(w, h, r, 5); return i => o(i).map(q => [q[0] + x, q[1] + y, q[2], q[3]]); };
// 圆角的剖面：dir=1 从底面转到侧面，-1 从侧面转到顶面
function arc(r, z, dir) { const n = r > .2 ? 5 : 3, a = []; for (let i = 0; i <= n; i++) { const t = i / n * PI / 2; a.push([r - r * sin(t), z + dir * (r - r * cos(t))]); } return dir > 0 ? a : a.reverse(); }
function fixPole(g) { const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) if (hypot(p.getX(i), p.getZ(i)) < 1e-4) n.setXYZ(i, 0, Math.sign(p.getY(i)), 0); }
