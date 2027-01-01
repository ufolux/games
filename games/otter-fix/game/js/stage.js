// 3D 舞台：工作台、灯光、零件的生成和射线检测
import * as THREE from '../lib/three.module.min.js';
import { Build } from './geo.js';
import { partMaterial, Painter, KIND } from './mat.js';
import { screwGeo, TOOLS } from './devices.js';
const { PI, max, min, hypot } = Math;
export const TILT = -.3, H_ = PI / 2;
export { THREE };

export class Stage {
  constructor({ gl, canvas, mkCanvas, webgl1 }) {
    this.mk = mkCanvas; const r = this.r = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor('#5a2f22'); r.outputColorSpace = THREE.SRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 5, 120); this.painter = new Painter(r);
    this.scene.add(new THREE.HemisphereLight('#fff2e2', '#9a7a94', 1.95));
    const s = this.sun = new THREE.DirectionalLight('#ffe4bc', 2.4); s.position.set(-7, 12, 19); s.target.position.set(1.5, -1, 0); this.scene.add(s, s.target);
    s.castShadow = true; s.shadow.mapSize.set(1024, 1024); const c = s.shadow.camera; c.left = -11; c.right = 11; c.top = 13; c.bottom = -13; c.near = 2; c.far = 50; s.shadow.bias = -.0012; s.shadow.normalBias = .08; s.shadow.radius = 5;
    const t = this.table = new THREE.Group(); t.rotation.x = TILT; t.position.set(0, 0, -2.6); this.scene.add(t); this.buildTable(t);
    this.rig = new THREE.Group(); this.scene.add(this.rig);
    this.screwG = screwGeo(); this.screwM = partMaterial(); this.tools = {}; this.ray = new THREE.Raycaster(); this.v = new THREE.Vector3(); this.seed = 1;
  }
  tex(w, h, draw, mip = true) { const c = this.mk(w, h), g = c.getContext('2d'); draw(g, w, h); const d = g.getImageData(0, 0, w, h).data, t = new THREE.DataTexture(new Uint8Array(d.buffer.slice(d.byteOffset, d.byteOffset + d.length)), w, h); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t; }
  buildTable(t) {
    const S = 1024, tx = this.tex(S, S, g => { // 一张图管整块桌面：木纹、切割垫、灯光
      g.fillStyle = '#b9783f'; g.fillRect(0, 0, S, S); let q = 7; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 5; i++) { g.fillStyle = ['#c08046', '#b27139', '#bd7c42', '#ae6d37', '#b87840'][i]; g.fillRect(0, i * S / 5, S, S / 5); g.fillStyle = 'rgba(70,35,15,.5)'; g.fillRect(0, i * S / 5, S, 3); }
      g.lineWidth = 1.4; for (let i = 0; i < 150; i++) { const y = R() * S, x = R() * S, l = 80 + R() * 320; g.strokeStyle = `rgba(${R() < .5 ? '90,45,20' : '235,180,120'},${.06 + R() * .12})`; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * .3, y + R() * 8 - 4, x + l * .6, y + R() * 8 - 4, x + l, y); g.stroke(); }
      const k = S / 44, X = -6.4, Y = -9.6, W = 12.8, Hh = 19.6, m = (x, y) => [(x + 22) * k, (y + 22) * k]; // 桌面 44×44
      const rr = (x, y, w, h, r) => { const [a, b] = m(x, y); g.beginPath(); g.roundRect(a, b, w * k, h * k, r * k); };
      g.fillStyle = 'rgba(50,25,15,.35)'; rr(X + .12, Y + .22, W, Hh, .7); g.fill(); g.fillStyle = '#4f8f83'; rr(X, Y, W, Hh, .7); g.fill(); g.save(); g.clip();
      for (let i = 0; i <= 13; i++) for (const v of [0, 1]) { g.fillStyle = `rgba(214,240,214,${i % 5 ? .13 : .3})`; const [a, b] = m(v ? X : X + .4 + i, v ? Y + .3 + i * 1.5 : Y); v ? g.fillRect(a, b, W * k, 1.2) : g.fillRect(a, b, 1.2, Hh * k); }
      g.restore(); g.strokeStyle = 'rgba(224,245,220,.55)'; g.lineWidth = 2; rr(X + .35, Y + .35, W - .7, Hh - .7, .45); g.stroke();
      const l = g.createRadialGradient(S * .46, S * .42, 20, S * .5, S * .48, S * .42); l.addColorStop(0, 'rgba(255,228,170,.34)'); l.addColorStop(.45, 'rgba(255,205,140,.08)'); l.addColorStop(1, 'rgba(45,18,50,.62)'); g.fillStyle = l; g.fillRect(0, 0, S, S);
    });
    const top = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshLambertMaterial({ map: tx })); tx.repeat.set(1, -1); tx.offset.set(0, 1); top.receiveShadow = true; t.add(top); const far = new THREE.Mesh(new THREE.PlaneGeometry(200, 120), new THREE.MeshBasicMaterial({ color: '#6b382c' })); far.position.z = -.1; t.add(far);
    const P = new Build(), M = { m: 1, r: .3 }; // 桌上的小摆设合成一个网格
    P.style('#e98a5b', { r: .7 }).at(-5.2, 9.3, 1.1).cyl(.95, 2.0, { r2: 1.25, round: .15 }); P.at(-5.2, 9.3, 2.05).ring(1.38, 1.05, .5); P.style('#4a3226', { r: 1 }).at(-5.2, 9.3, 2.0).cyl(1.1, .2);
    for (let i = 0; i < 13; i++) { const a = i * 2.4, R = .3 + i * .075; P.style(['#7fc47a', '#5fae6c', '#95d184'][i % 3], { r: .5 }).at(-5.2 + Math.cos(a) * R, 9.3 + Math.sin(a) * R, 2.95 - i * .06, 0, 0, a).ball(.5, 1.25, .62, .5); }
    P.style('#fff3df', { r: .35 }).at(5.3, 8.9, .7).cyl(1.0, 1.4, { r2: 1.25, round: .2, seg: 10 }); P.style('#8a4f2a', { r: .15 }).at(5.3, 8.9, 1.36).cyl(1.08, .1, { seg: 10 }); P.style('#fff3df', { r: .35 }).at(5.3, 8.9, 1.4).ring(1.27, 1.08, .2, { seg: 10 }).at(5.3, 8.9, .1).cyl(1.75, .2, { seg: 10 }); P.at(4.0, 8.35, .75, H_, 0, 0).ring(.5, .33, .2); P.style('#ff9fb0', { r: .5 }).at(5.3, 7.62, .7, H_, 0, 0).cyl(.28, .1);
    P.style('#f3d27a', { r: .5 }).at(-6.9, -1, .1).plate(.9, 9, .06, .12, { round: .03 }); P.style('#7a5a2c', { r: .6 }); for (let i = 0; i < 29; i++) P.at(-6.62 - (i % 5 ? 0 : .07), -5.2 + i * .3, .17).plate(i % 5 ? .22 : .36, .035, .01, .02, { round: .005 });
    P.style('#ffcf5e', { r: .5 }).at(6.7, 1.6, .28, 0, 0, .12).dir(6.7, 1.6, .28, .1, 1, 0).cyl(.2, 4.2, { round: .03, seg: 2 }); P.style('#ff8fa3', { r: .6 }).dir(6.47, -.72, .28, .1, 1, 0).cyl(.21, .45); P.style('#f2d9b0', { r: .8 }).dir(6.95, 4.0, .28, .1, 1, 0).cyl(.2, .6, { r2: .05, round: .02, seg: 3 });
    const pg = P.done(), m = this.prop = new THREE.Mesh(pg.geo, partMaterial()); m.position.set(...pg.c); m.castShadow = m.receiveShadow = true; t.add(m);
    const D = new Build(); D.style('#f7ead2', { r: .35 }).at().cyl(1.15, .22, { round: .1, seg: 10 }); D.style('#e2735a', { r: .35 }).ring(1.17, .98, .34, { b: .08, seg: 10 }); const dg = D.done(); this.dish = new THREE.Mesh(dg.geo, partMaterial()); this.dish.castShadow = this.dish.receiveShadow = true; this.scene.add(this.dish);
  }
  tableZ(y) { return -2.6 + y * Math.tan(TILT) * 1; }
  resize(w, h, d) { this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(w * d, h * d, false); const a = w / h; this.cam.aspect = a; const vh = this.vh = max(11.3 / a, 19.5); this.cam.position.set(0, 0, this.D = vh / 2 / Math.tan(PI / 12)); this.cam.far = this.D + 30; this.cam.near = max(4, this.D - 22); this.cam.updateProjectionMatrix(); this.cam.updateMatrixWorld(); this.vw = vh * a; this.dish.visible = false; }
  // 屏幕坐标（css 像素）→ z 平面上的世界坐标
  at(x, y, z = 0) { const k = (this.D - z) / this.D; return new THREE.Vector3((x / this.w - .5) * this.vw * k, (.5 - y / this.h) * this.vh * k, z); }
  toScreen(v) { const p = this.v.copy(v).project(this.cam); return [(p.x * .5 + .5) * this.w, (.5 - p.y * .5) * this.h]; }
  px(z = 0) { return this.h / this.vh * this.D / (this.D - z); } // 一个世界单位在屏幕上多长
  tool(id) { if (!this.tools[id]) { const m = new THREE.Mesh(TOOLS[id](), partMaterial()); m.castShadow = true; m.visible = false; this.scene.add(m); this.tools[id] = m; } return this.tools[id]; }
  // 生成一个零件
  part(def, id, c0, seedBase) {
    const { geo, c, sz } = def.b.done(), P = this.painter, p = { id, def, geo, c, sz, tool: def.tool, puzzle: def.puzzle, clean: 0 };
    p.mat = partMaterial(); p.mesh = new THREE.Mesh(geo, p.mat); p.mesh.castShadow = p.mesh.receiveShadow = true; p.mesh.userData.part = p;
    const u = p.mat.u; u.uSeed.value = seedBase; u.uKind.value = KIND[def.kind || 'dust']; u.uBare.value = def.kind === 'dust' ? .24 : def.kind === 'rust' ? .3 : .27; u.uDirt.value = 1; if (!def.tool) { u.uKind.value = KIND.dust; u.uBare.value = .5; }
    p.mask = P.target(512, 256); P.clear(p.mask); u.uMask.value = p.mask.texture;
    if (def.paint) { p.paint = P.target(1024, 512); P.clear(p.paint); u.uPaint.value = p.paint.texture; }
    if (def.tool) { p.stick = def.paint ? P.target(1024, 512, true) : P.target(512, 256, true); P.clear(p.stick); u.uStick.value = p.stick.texture; }
    p.r = hypot(...sz) / 2; return p;
  }
  free(p) { p.mesh.removeFromParent(); p.geo.dispose(); p.mat.dispose(); for (const k of ['mask', 'paint', 'stick']) p[k]?.dispose(); }
  // 在表面均匀撒点，用来算擦了多少；只数至少一个角度看得见的点
  samples(p, views, n, only, walls = []) {
    const P = p.geo.attributes.position.array, N = p.geo.attributes.normal.array, M = p.geo.attributes.aMat.array, T = P.length / 9, cum = new Float32Array(T); let tot = 0, q = 12345; const R = () => (q = q * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < T; i++) { const o = i * 9, a = [P[o + 3] - P[o], P[o + 4] - P[o + 1], P[o + 5] - P[o + 2]], b = [P[o + 6] - P[o], P[o + 7] - P[o + 1], P[o + 8] - P[o + 2]]; if (!only || M[i * 12 + 3] > .5) tot += hypot(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]); cum[i] = tot; }
    const out = []; for (let k = 0; k < n; k++) { const t = (k + R()) / n * tot; let lo = 0, hi = T - 1; while (lo < hi) { const m = lo + hi >> 1; cum[m] < t ? lo = m + 1 : hi = m; } let a = R(), b = R(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const o = lo * 9, f = (A, j) => A[o + j] * (1 - a - b) + A[o + 3 + j] * a + A[o + 6 + j] * b; out.push({ p: [f(P, 0), f(P, 1), f(P, 2)], n: [f(N, 0), f(N, 1), f(N, 2)], see: 0, ok: 0 }); }
    const B = 120, buf = new Float32Array(B * B), mt = new THREE.Matrix4(); let R0 = p.r; for (const w of walls) R0 = max(R0, w.r + hypot(...w.c.map((v, j) => v - p.c[j])));
    views.forEach((qv, i) => { // 每个角度画一张小深度图，看哪些点没被挡住
      const e = mt.makeRotationFromQuaternion(qv).elements, k = B / 2 / (R0 * 1.02), X = (x, y, z) => (e[0] * x + e[4] * y + e[8] * z) * k + B / 2, Y = (x, y, z) => (e[1] * x + e[5] * y + e[9] * z) * k + B / 2, Z = (x, y, z) => e[2] * x + e[6] * y + e[10] * z; buf.fill(-1e9);
      for (const w of [p, ...walls]) { const A = w.geo.attributes.position.array, o = w.c.map((v, j) => v - p.c[j]); for (let t = 0; t < A.length; t += 9) { const v = []; for (let m = 0; m < 9; m += 3) { const a = A[t + m] + o[0], b = A[t + m + 1] + o[1], c = A[t + m + 2] + o[2]; v.push(X(a, b, c), Y(a, b, c), Z(a, b, c)); } const d = (v[4] - v[7]) * (v[0] - v[6]) + (v[6] - v[3]) * (v[1] - v[7]); if (d > -1e-6 && d < 1e-6) continue; const x1 = min(B - 1, max(v[0], v[3], v[6])), y1 = min(B - 1, max(v[1], v[4], v[7])); for (let y = max(0, Math.ceil(min(v[1], v[4], v[7]) - .5)); y + .5 <= y1 + .01; y++) for (let x = max(0, Math.ceil(min(v[0], v[3], v[6]) - .5)); x + .5 <= x1 + .01; x++) { const f = ((v[4] - v[7]) * (x + .5 - v[6]) + (v[6] - v[3]) * (y + .5 - v[7])) / d, g = ((v[7] - v[1]) * (x + .5 - v[6]) + (v[0] - v[6]) * (y + .5 - v[7])) / d; if (f < 0 || g < 0 || f + g > 1) continue; const z = f * v[2] + g * v[5] + (1 - f - g) * v[8]; if (z > buf[y * B + x]) buf[y * B + x] = z; } } }
      for (const s of out) { if (Z(...s.n) < .25) continue; const x = X(...s.p) | 0, y = Y(...s.p) | 0; if (buf[min(B - 1, y) * B + min(B - 1, x)] - Z(...s.p) < .08 + 2.5 / k) s.see |= 1 << i; }
    });
    return out.filter(s => s.see);
  }
  pick(x, y, meshes) { this.ray.setFromCamera(new THREE.Vector2(x / this.w * 2 - 1, 1 - y / this.h * 2), this.cam); return this.ray.intersectObjects(meshes, false)[0]; }
  render() { this.r.render(this.scene, this.cam); }
}
