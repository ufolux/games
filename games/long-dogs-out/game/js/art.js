// 画面：腊肠狗（俯视）、草地、树、花、按钮图标。全部现场画，没有图片
(function (G) {
  const TAU = Math.PI * 2, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  // 毛色：身体 描边 耳朵 高光 嘴 项圈
  const COATS = [['#cf6b2c', '#6e2c10', '#9a4217', '#ec9a58', '#f6c592', '#18b5a4'], ['#7b4a31', '#35190d', '#54301e', '#a2704f', '#cf9c72', '#ffc928'], ['#3d373b', '#120e11', '#221d21', '#675d63', '#d48f48', '#f2504b'], ['#f6dba6', '#99692c', '#d9a65a', '#fff1d0', '#fffaf0', '#3f7fe0'], ['#8c9cad', '#3c4958', '#657588', '#b9c6d3', '#e6ecf1', '#ff8a2a']];
  const RED = ['#e9434a', '#7d1119', '#b3222b', '#ff8b88', '#ffc7c0', '#ffffff'];
  // 五块草地：底 底深 草 草深 边 点 花 树 树深 字
  const LAND = [
    { bg: '#ffd96b', bg2: '#f9c746', lawn: '#8ed05f', lawn2: '#82c554', edge: '#5a9a37', dot: '#5f9f3c', fl: ['#ffffff', '#ff7f9f', '#fff07a'], tree: '#3d9a50', tree2: '#2a7a3f', ink: '#4a2a12' },
    { bg: '#ffc9d6', bg2: '#fbb3c5', lawn: '#c9b6f2', lawn2: '#bda8ec', edge: '#8a6fc9', dot: '#8f78cc', fl: ['#7a4fd0', '#ffffff', '#ff6fa0'], tree: '#5b8f5a', tree2: '#417243', ink: '#47215c' },
    { bg: '#4cc3d9', bg2: '#37b1c9', lawn: '#ffe2a0', lawn2: '#fbd88c', edge: '#d9a24a', dot: '#cf9c48', fl: ['#ff7b54', '#ffffff', '#ffb03a'], tree: '#33a06c', tree2: '#1e7f54', ink: '#123f52' },
    { bg: '#7fb0e6', bg2: '#6c9fd9', lawn: '#f3f8fd', lawn2: '#e6eff8', edge: '#a9c3de', dot: '#a5bdd6', fl: ['#e8414b', '#ffd23f', '#3fa7e8'], tree: '#3f8f74', tree2: '#2b6d57', ink: '#1d3557' },
    { bg: '#ff8f6b', bg2: '#f97a56', lawn: '#ffc6a6', lawn2: '#ffba95', edge: '#d3693f', dot: '#d47a51', fl: ['#ffffff', '#ffe05a', '#d93a6a'], tree: '#8a9a3a', tree2: '#6b7a27', ink: '#5a1d1a' },
  ];
  // 沿着身体走：t 以格为单位，0 是尾巴，n 是头；超过 n 就一直往前
  function track(cells, d, w) {
    const n = cells.length - 1, P = cells.map(c => [c % w + .5, (c / w | 0) + .5]), v = i => i < 0 ? [P[0][0] * 2 - P[1][0], P[0][1] * 2 - P[1][1]] : i <= n ? P[i] : [P[n][0] + DX[d] * (i - n), P[n][1] + DY[d] * (i - n)];
    const bend = i => { const a = v(i - 1), b = v(i + 1), c = v(i); return Math.abs(a[0] + b[0] - 2 * c[0]) + Math.abs(a[1] + b[1] - 2 * c[1]) > .1; };
    const at = t => { const i = Math.round(t), u = t - i + .5, c = v(i), a = v(i - 1), b = v(i + 1), ax = (a[0] + c[0]) / 2, ay = (a[1] + c[1]) / 2, bx = (b[0] + c[0]) / 2, by = (b[1] + c[1]) / 2, k = 1 - u; return [k * k * ax + 2 * k * u * c[0] + u * u * bx, k * k * ay + 2 * k * u * c[1] + u * u * by, Math.atan2(k * (c[1] - ay) + u * (by - c[1]), k * (c[0] - ax) + u * (bx - c[0]))]; };
    return { n, at, line(t0, t1) { const o = [at(t0)]; for (let i = Math.max(0, Math.round(t0)); i <= Math.min(n, Math.round(t1)); i++) if (bend(i)) for (let k = -5; k <= 5; k += 2) { const t = i + k / 10; if (t > t0 && t < t1) o.push(at(t)); } o.push(at(t1)); return o; } };
  }
  const stroke = (x, pts, w, c, dx = 0, dy = 0) => { x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0] + dx, p[1] + dy) : x.moveTo(p[0] + dx, p[1] + dy)); x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
  const oval = (x, a, b, r, s, rot, c) => { x.beginPath(); x.ellipse(a, b, r, s, rot, 0, TAU); x.fillStyle = c; x.fill(); };
  // 一只狗。坐标以格为单位（调用前先缩放）。o: adv 往前走了几格, run 腿的摆动, nap 睡着, blink 闭眼, fine 画细节
  function dog(x, T, C, o = {}) {
    const a = o.adv || 0, pts = T.line(a, a + T.n - .1), H = T.at(a + T.n); x.lineCap = x.lineJoin = 'round';
    if (o.lift) { stroke(x, pts, .66, 'rgba(0,0,0,.2)', .1, .2); oval(x, H[0] + .1, H[1] + .2, .42, .34, H[2], 'rgba(0,0,0,.2)'); }
    if (o.fine) for (const [t, k] of [[a + .12, 1], [a + Math.max(T.n - .72, .4), -1]]) { const p = T.at(t), s = Math.sin(p[2]), c = Math.cos(p[2]); for (const q of [-1, 1]) { const f = (o.run ? Math.sin(o.run + k * q * 1.57) * .15 : .03); oval(x, p[0] + c * f - s * q * .3, p[1] + s * f + c * q * .3, .15, .1, p[2], C[1]); oval(x, p[0] + c * (f + .01) - s * q * .29, p[1] + s * (f + .01) + c * q * .29, .11, .065, p[2], C[3]); } }
    stroke(x, pts, .62, C[1]); stroke(x, pts, .5, C[0]); if (T.n > 1.4 || a) stroke(x, T.line(a + .12, a + T.n - .5), .15, C[3]); else stroke(x, T.line(a + .05, a + T.n - .5), .15, C[3]);
    { const p = T.at(a + T.n - .4), s = Math.sin(p[2]), c = Math.cos(p[2]); x.lineCap = 'butt'; stroke(x, [[p[0] + s * .28, p[1] - c * .28], [p[0] - s * .28, p[1] + c * .28]], .15, C[5]); x.lineCap = 'round'; }
    x.save(); x.translate(H[0], H[1]); x.rotate(H[2]);
    oval(x, -.02, 0, .33, .31, 0, C[1]); oval(x, .24, 0, .245, .2, 0, C[1]);
    oval(x, -.03, 0, .28, .26, 0, C[0]); oval(x, .22, 0, .21, .15, 0, C[4]); oval(x, .08, 0, .17, .1, 0, C[0]);
    for (const q of [-1, 1]) { oval(x, -.1, q * .29, .25, .15, q * .22, C[1]); oval(x, -.1, q * .285, .2, .1, q * .22, C[2]); }
    oval(x, .405, 0, .075, .09, 0, '#1b1214');
    if (o.nap || o.blink) { x.lineWidth = .05; x.strokeStyle = '#1b1214'; for (const q of [-1, 1]) { x.beginPath(); x.moveTo(.11, q * .09); x.lineTo(.11, q * .2); x.stroke(); } }
    else for (const q of [-1, 1]) { oval(x, .11, q * .145, .062, .062, 0, '#1b1214'); if (o.fine) oval(x, .13, q * .145 - .02, .022, .022, 0, '#fff'); }
    if (o.nap) { x.beginPath(); x.moveTo(-.02, -.27); x.quadraticCurveTo(-.34, -.24, -.46, .02); x.quadraticCurveTo(-.34, .24, -.02, .27); x.closePath(); x.fillStyle = '#4a63c8'; x.fill(); x.lineWidth = .1; x.strokeStyle = '#fff'; x.beginPath(); x.moveTo(-.02, -.26); x.lineTo(-.02, .26); x.stroke(); oval(x, -.42, .02, .08, .08, 0, '#fff'); }
    x.restore();
  }
  // 尾巴每帧都画，摇起来
  function tail(x, T, C, wag, a = 0) { const p = T.at(a), c = Math.cos(p[2]), s = Math.sin(p[2]), k = wag * .2; x.beginPath(); x.moveTo(p[0] - c * .2, p[1] - s * .2); x.quadraticCurveTo(p[0] - c * .36, p[1] - s * .36, p[0] - c * .44 - s * k, p[1] - s * .44 + c * k); x.lineCap = 'round'; x.lineWidth = .15; x.strokeStyle = C[1]; x.stroke(); x.lineWidth = .07; x.strokeStyle = C[0]; x.stroke(); }
  const rr = (x, a, b, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  // 草地：一格格拼，外圈圆角，下面露一道厚边
  function lawn(x, B, P) {
    const { w, h } = B, on = (i, j) => i >= 0 && j >= 0 && i < w && j < h && B.lawn[j * w + i], all = (pad, dy, col) => { x.fillStyle = col; x.beginPath(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { const r = .5; const a = i - pad, b = j - pad + dy, W = 1 + pad * 2; const c = [on(i, j - 1) || on(i - 1, j), on(i, j - 1) || on(i + 1, j), on(i, j + 1) || on(i + 1, j), on(i, j + 1) || on(i - 1, j)].map(v => v ? 0 : r); x.moveTo(a + c[0], b); x.lineTo(a + W - c[1], b); if (c[1]) x.quadraticCurveTo(a + W, b, a + W, b + c[1]); x.lineTo(a + W, b + W - c[2]); if (c[2]) x.quadraticCurveTo(a + W, b + W, a + W - c[2], b + W); x.lineTo(a + c[3], b + W); if (c[3]) x.quadraticCurveTo(a, b + W, a, b + W - c[3]); x.lineTo(a, b + c[0]); if (c[0]) x.quadraticCurveTo(a, b, a + c[0], b); } x.fill(); };
    const t = Math.max(.16, Math.min(w, h) * .018), e = Math.max(.35, h * .014);
    all(t, e * 1.7, 'rgba(60,20,0,.16)'); all(t, e, P.edge); all(t, 0, P.lawn);
    x.fillStyle = P.lawn2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j) && (i >> 1) & 1) x.fillRect(i - .01, j - .01, 1.02, 1.02);
    x.fillStyle = P.dot; x.beginPath(); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (on(i, j)) { x.moveTo(i + .6, j + .5); x.arc(i + .5, j + .5, .1, 0, TAU); } x.fill();
    for (const c of B.trees) tree(x, c % w + .5, (c / w | 0) + .5, P);
  }
  function tree(x, a, b, P) { oval(x, a + .06, b + .12, .46, .44, 0, 'rgba(0,0,0,.18)'); const blob = (r, c, dx, dy) => { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 6; i++) { const t = i * TAU / 6 + .3; x.moveTo(a + dx + Math.cos(t) * r * .55 + r * .5, b + dy + Math.sin(t) * r * .55); x.arc(a + dx + Math.cos(t) * r * .55, b + dy + Math.sin(t) * r * .55, r * .5, 0, TAU); } x.fill(); }; blob(.44, P.tree2, 0, .03); blob(.35, P.tree, -.03, -.03); oval(x, a - .14, b - .16, .09, .07, -.6, 'rgba(255,255,255,.35)'); }
  function flower(x, a, b, r, c, k) { x.fillStyle = c; for (let i = 0; i < 5; i++) { const t = i * TAU / 5 + k; x.beginPath(); x.arc(a + Math.cos(t) * r * .55, b + Math.sin(t) * r * .55, r * .42, 0, TAU); x.fill(); } oval(x, a, b, r * .3, r * .3, 0, c === '#ffffff' ? '#ffb52e' : '#fff6d8'); }
  function bone(x, a, b, s, c, line) { x.save(); x.translate(a, b); x.rotate(-.5); for (const [g, col] of line ? [[s * .1, line], [0, c]] : [[0, c]]) { x.fillStyle = col; x.beginPath(); for (const i of [-1, 1]) for (const j of [-1, 1]) { x.moveTo(i * s * .32 + s * .16 + g, j * s * .13); x.arc(i * s * .32, j * s * .13, s * .16 + g, 0, TAU); } x.fill(); x.fillRect(-s * .32, -s * .12 - g, s * .64, s * .24 + g * 2); } x.restore(); }
  function star(x, a, b, r, c, line, lw) { x.beginPath(); for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * .52 : r; x[i ? 'lineTo' : 'moveTo'](a + Math.cos(t) * q, b + Math.sin(t) * q); } x.closePath(); x.lineJoin = 'round'; if (line) { x.lineWidth = lw || r * .3; x.strokeStyle = line; x.stroke(); } x.fillStyle = c; x.fill(); }
  // 正面的狗脸，用在过关和没骨头的牌子上
  function face(x, a, b, r, C, sad) {
    x.save(); x.translate(a, b); x.scale(r, r); x.lineJoin = x.lineCap = 'round'; const E = (p, q, u, v, t, c) => oval(x, p, q, u, v, t, c);
    for (const q of [-1, 1]) { E(q * .74, .12, .3, .62, -q * .2, C[1]); E(q * .74, .12, .24, .56, -q * .2, C[2]); }
    E(0, -.1, .72, .76, 0, C[1]); E(0, -.1, .66, .7, 0, C[0]); E(0, -.48, .2, .2, 0, C[3]); E(0, .36, .46, .42, 0, C[1]); E(0, .34, .41, .37, 0, C[4]); E(0, .17, .16, .115, 0, '#1b1214'); E(-.05, .13, .05, .03, 0, '#fff');
    for (const q of [-1, 1]) { if (sad) { E(q * .3, -.18, .1, .12, 0, '#1b1214'); E(q * .3 + .03, -.23, .035, .035, 0, '#fff'); x.lineWidth = .06; x.strokeStyle = C[1]; x.beginPath(); x.moveTo(q * .18, -.44); x.lineTo(q * .42, -.36); x.stroke(); } else { x.lineWidth = .075; x.strokeStyle = '#1b1214'; x.beginPath(); x.arc(q * .3, -.13, .12, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); E(q * .46, .1, .1, .07, 0, 'rgba(255,110,110,.45)'); } }
    x.lineWidth = .05; x.strokeStyle = '#1b1214'; x.beginPath(); x.moveTo(0, .28); x.lineTo(0, .38); if (sad) { x.moveTo(-.15, .54); x.quadraticCurveTo(0, .4, .15, .54); x.stroke(); E(-.42, .1, .06, .09, 0, '#7fd0ff'); } else { x.stroke(); x.beginPath(); x.moveTo(-.12, .46); x.lineTo(.12, .46); x.quadraticCurveTo(.14, .78, 0, .8); x.quadraticCurveTo(-.14, .78, -.12, .46); x.fillStyle = '#ff6f86'; x.fill(); x.beginPath(); x.moveTo(-.2, .4); x.quadraticCurveTo(-.1, .5, 0, .4); x.quadraticCurveTo(.1, .5, .2, .4); x.stroke(); }
    x.restore();
  }
  const ICON = {
    hint(x, c) { x.beginPath(); x.arc(0, -.12, .32, Math.PI * .8, Math.PI * .2); x.lineTo(.14, .28); x.lineTo(-.14, .28); x.closePath(); x.stroke(); x.beginPath(); x.moveTo(-.11, .43); x.lineTo(.11, .43); x.stroke(); },
    zoom(x) { x.beginPath(); x.arc(-.08, -.08, .3, 0, TAU); x.moveTo(.15, .15); x.lineTo(.42, .42); x.moveTo(-.22, -.08); x.lineTo(.06, -.08); x.moveTo(-.08, -.22); x.lineTo(-.08, .06); x.stroke(); },
    unzoom(x) { x.beginPath(); x.arc(-.08, -.08, .3, 0, TAU); x.moveTo(.15, .15); x.lineTo(.42, .42); x.moveTo(-.22, -.08); x.lineTo(.06, -.08); x.stroke(); },
    again(x, c) { x.beginPath(); x.arc(0, .03, .32, -Math.PI * .32, Math.PI * 1.25); x.stroke(); x.beginPath(); x.moveTo(.0, -.5); x.lineTo(.3, -.27); x.lineTo(-.03, -.06); x.closePath(); x.fillStyle = c; x.fill(); },
    back(x) { x.beginPath(); x.moveTo(.1, -.34); x.lineTo(-.24, 0); x.lineTo(.1, .34); x.stroke(); }, next(x) { x.beginPath(); x.moveTo(-.12, -.34); x.lineTo(.22, 0); x.lineTo(-.12, .34); x.stroke(); },
    on(x, c) { x.beginPath(); x.moveTo(-.38, -.13); x.lineTo(-.2, -.13); x.lineTo(.02, -.33); x.lineTo(.02, .33); x.lineTo(-.2, .13); x.lineTo(-.38, .13); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); x.beginPath(); x.arc(.06, 0, .2, -.8, .8); x.stroke(); x.beginPath(); x.arc(.06, 0, .36, -.8, .8); x.stroke(); },
    off(x, c) { x.beginPath(); x.moveTo(-.38, -.13); x.lineTo(-.2, -.13); x.lineTo(.02, -.33); x.lineTo(.02, .33); x.lineTo(-.2, .13); x.lineTo(-.38, .13); x.closePath(); x.fillStyle = c; x.fill(); x.stroke(); x.beginPath(); x.moveTo(.18, -.13); x.lineTo(.42, .13); x.moveTo(.42, -.13); x.lineTo(.18, .13); x.stroke(); },
  };
  const icon = (x, k, a, b, s, c) => { x.save(); x.translate(a, b); x.scale(s, s); x.lineWidth = .11; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = c; ICON[k](x, c); x.restore(); };
  G.Art = { COATS, RED, LAND, track, dog, tail, lawn, tree, flower, bone, star, face, icon, rr, oval, stroke };
})(typeof window === 'undefined' ? module.exports : window);
