// 画面：羊、针脚、织架、草地，全部用画布现画
(function (G) {
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), rgb = a => 'rgb(' + a.map(v => Math.round(Math.max(0, Math.min(255, v)))).join(',') + ')';
  const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, t) => mix(c, '#241a33', t), lite = (c, t) => mix(c, '#ffffff', t), lum = c => { const [r, g, b] = hex(c); return (r * 3 + g * 6 + b) / 2550; };
  const CLOTH = '#efe3cd', SKIN = '#ffe0cb', INK = '#4b3346', TAU = Math.PI * 2;
  const A = { mix, dark, lite, lum, CLOTH, INK,
    rr(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); },
    el(x, a, b, rx, ry, t = 0) { x.beginPath(); x.ellipse(a, b, rx, ry, t, 0, TAU); },
    // 一针。done：织好的 V 形；open：现在够得着；不然是布上的浅色底
    cell(x, X, Y, s, c, kind) {
      if (kind === 'done') {
        x.fillStyle = dark(c, .3); x.fillRect(X, Y, s, s); x.fillStyle = c; const w = s * .245, h = s * .6; A.el(x, X + s * .27, Y + s * .5, w, h, -.42); x.fill(); A.el(x, X + s * .73, Y + s * .5, w, h, .42); x.fill();
        if (s >= 7) { x.fillStyle = lite(c, lum(c) > .85 ? .7 : .3); A.el(x, X + s * .22, Y + s * .4, w * .4, h * .55, -.42); x.fill(); A.el(x, X + s * .68, Y + s * .44, w * .4, h * .55, .42); x.fill(); }
        return;
      }
      const o = kind === 'open'; const d = lum(c) < .36; x.fillStyle = mix(c, CLOTH, o ? (d ? .42 : .5) : d ? .6 : .74); x.fillRect(X, Y, s, s);
      if (o) { const t = Math.max(1, s * .14); x.fillStyle = dark(c, lum(c) > .8 ? .22 : .04); x.fillRect(X, Y, s, t); x.fillRect(X, Y + s - t, s, t); x.fillRect(X, Y, t, s); x.fillRect(X + s - t, Y, t, s); }
      else { x.fillStyle = 'rgba(120,92,70,.16)'; x.fillRect(X, Y, s, Math.max(1, s * .07)); x.fillRect(X, Y, Math.max(1, s * .07), s); x.fillStyle = dark(mix(c, CLOTH, .12), lum(c) > .8 ? .14 : 0); const q = s * .3; x.fillRect(X + (s - q) / 2, Y + (s - q) / 2, q, q); }
    },
    ears(x, y, r, c) { for (const s of [-1, 1]) { x.fillStyle = c; A.el(x, s * r * 1.22, y - r * .22, r * .52, r * .27, s * .42); x.fill(); x.stroke(); x.fillStyle = '#ff9fb0'; A.el(x, s * r * 1.24, y - r * .2, r * .28, r * .12, s * .42); x.fill(); } },
    face(x, y, r, mood) {
      x.fillStyle = SKIN; A.el(x, 0, y, r, r * .9); x.fill(); x.stroke(); x.fillStyle = INK;
      if (mood === 'shut' || mood === 'joy') { x.save(); x.lineWidth = r * .15; x.lineCap = 'round'; x.strokeStyle = INK; for (const s of [-1, 1]) { x.beginPath(); x.arc(s * r * .4, y - r * (mood === 'joy' ? 0 : .2), r * .17, mood === 'joy' ? Math.PI : 0, mood === 'joy' ? TAU : Math.PI); x.stroke(); } x.restore(); }
      else for (const s of [-1, 1]) { A.el(x, s * r * .4, y - r * .1, r * .14, r * .19); x.fill(); x.fillStyle = '#fff'; A.el(x, s * r * .4 + r * .05, y - r * .17, r * .055, r * .06); x.fill(); x.fillStyle = INK; }
      x.fillStyle = 'rgba(255,120,130,.5)'; for (const s of [-1, 1]) { A.el(x, s * r * .66, y + r * .22, r * .17, r * .11); x.fill(); }
      x.save(); x.lineWidth = r * .1; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.arc(-r * .12, y + r * .24, r * .12, .1, Math.PI - .1); x.moveTo(r * .24, y + r * .25); x.arc(r * .12, y + r * .24, r * .12, .1, Math.PI - .1); x.stroke(); x.restore();
    },
    // 一只羊，宽约 1，脚在 y=.5。k：还剩多少毛（0 到 1）
    sheep(x, c, k, mood) {
      const L = .022; x.lineWidth = L; x.lineJoin = 'round'; const edge = dark(c, lum(c) < .25 ? .75 : .42); x.strokeStyle = INK;
      for (const s of [-1, 1]) { x.fillStyle = INK; A.rr(x, s * (.1 + .05 * k) - .05, .18, .1, .32, .04); x.fill(); }
      const R = .2 + .17 * k, b = .09 + .055 * k, cy = -.02 - .05 * k, N = 9, pts = []; for (let i = 0; i < N; i++) { const a = -Math.PI / 2 + i * TAU / N; pts.push([Math.cos(a) * R * 1.02, cy + Math.sin(a) * R * .93]); }
      x.fillStyle = edge; for (const p of pts) { A.el(x, p[0], p[1], b + L, b + L); x.fill(); } x.fillStyle = c; for (const p of pts) { A.el(x, p[0], p[1], b, b); x.fill(); } A.el(x, 0, cy, R * 1.05, R); x.fill();
      x.save(); x.fillStyle = dark(c, .16); x.globalAlpha = .55; A.el(x, 0, cy + R * .95, R * .8, b * .6); x.fill(); x.restore(); x.fillStyle = lite(c, lum(c) > .85 ? .8 : .28); for (const i of [7, 8, 0]) { A.el(x, pts[i][0] - .015, pts[i][1] - .02, b * .5, b * .42); x.fill(); }
      x.strokeStyle = INK; x.lineWidth = L; const fy = .2 - .02 * (1 - k); A.ears(x, fy, .15, SKIN); A.face(x, fy, .165, mood);
      x.fillStyle = edge; for (const q of [-.075, .075, 0]) { A.el(x, q, fy - .13 - (q ? 0 : .02), .062, .05); x.fill(); } x.fillStyle = c; for (const q of [-.075, .075, 0]) { A.el(x, q, fy - .13 - (q ? 0 : .02), .047, .036); x.fill(); }
    },
    // 毛用完了：光溜溜，只剩一条花短裤
    bare(x, c, mood, step = 0) {
      x.lineWidth = .022; x.strokeStyle = INK; x.lineJoin = 'round'; x.fillStyle = SKIN; for (const s of [-1, 1]) { A.rr(x, s * .1 - .045, .3 - Math.max(0, s * step) * .07, .09, .2, .04); x.fill(); x.stroke(); }
      for (const s of [-1, 1]) { A.el(x, s * .22, .12 - s * step * .05, .05, .11, s * -.5); x.fill(); x.stroke(); } A.el(x, 0, .18, .19, .2); x.fill(); x.stroke();
      x.save(); A.el(x, 0, .18, .18, .19); x.clip(); x.fillStyle = '#fff'; x.fillRect(-.3, .2, .6, .3); x.fillStyle = c; for (let i = -2; i < 3; i++) for (let j = 0; j < 3; j++) { A.el(x, i * .085 + (j % 2) * .042, .25 + j * .06, .02, .02); x.fill(); } x.restore(); x.beginPath(); x.moveTo(-.185, .2); x.lineTo(.185, .2); x.stroke();
      A.ears(x, -.14, .17, SKIN); A.face(x, -.14, .2, mood); x.fillStyle = dark(c, .42); for (const q of [-.06, .06, 0]) { A.el(x, q, -.33 - (q ? 0 : .03), .06, .055); x.fill(); } x.fillStyle = c; for (const q of [-.06, .06, 0]) { A.el(x, q, -.33 - (q ? 0 : .03), .045, .04); x.fill(); }
    },
    // 毛线球
    ball(x, c) { x.fillStyle = c; x.strokeStyle = dark(c, .4); x.lineWidth = .05; A.el(x, 0, 0, .45, .45); x.fill(); x.stroke(); x.save(); A.el(x, 0, 0, .43, .43); x.clip(); x.lineWidth = .035; x.strokeStyle = dark(c, .2); for (let i = -2; i < 3; i++) { A.el(x, i * .16 - .1, -.05, .5, .3, .8); x.stroke(); } x.restore(); },
    // 五种背景：牧场、厨房、树林、海边、夜晚
    lands: [['#c9efa0', '#8fd06a', '#79c058', '#5f9f45'], ['#ffe7bd', '#ffcf91', '#f9bd78', '#c07b3c'], ['#c4eddb', '#83cfb0', '#6bbf9d', '#3f8a70'], ['#cdeeff', '#93d3f2', '#f6dfa9', '#3f8db4'], ['#56508f', '#37356d', '#2c2a5a', '#211f48']],
    back(x, w, h, land, seed = 3) {
      const c = A.lands[land], g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); x.fillStyle = g; x.fillRect(0, 0, w, h); let s = seed * 97 + land * 31; const r = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647;
      x.fillStyle = c[2]; x.globalAlpha = .55; for (const [a, b, q] of [[-.1, .78, .75], [1.05, .86, .8]]) { A.el(x, w * a, h * b + w * q * .62, Math.max(w, h * .6) * q, w * q * .62); x.fill(); } x.globalAlpha = 1;
      const n = Math.round(w * h / 9000); for (let i = 0; i < n; i++) { const a = r() * w, b = r() * h, k = 3 + r() * 4; x.save(); x.translate(a, b); if (land === 4) { x.fillStyle = 'rgba(255,246,200,' + (.25 + r() * .5) + ')'; A.el(x, 0, 0, k * .3, k * .3); x.fill(); } else if (land === 1) { x.fillStyle = 'rgba(255,255,255,.4)'; x.rotate(.78); x.fillRect(-k, -k, k * 2, k * 2); } else if (land === 3) { x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); x.arc(-k, 0, k, Math.PI * 1.15, TAU * .96); x.moveTo(k * .1, 0); x.arc(k, 0, k, Math.PI * 1.15, TAU * .96); x.stroke(); } else if (i % 4 === 0) { x.fillStyle = r() < .5 ? '#fff' : '#ffe27a'; for (let q = 0; q < 5; q++) { A.el(x, Math.cos(q * 1.257) * k * .6, Math.sin(q * 1.257) * k * .6, k * .42, k * .42); x.fill(); } x.fillStyle = '#ffb02e'; A.el(x, 0, 0, k * .35, k * .35); x.fill(); } else { x.strokeStyle = c[3]; x.globalAlpha = .4; x.lineWidth = 1.6; x.lineCap = 'round'; x.beginPath(); for (const q of [-1, 0, 1]) { x.moveTo(q * 2, 2); x.lineTo(q * 4.4, -k - (q ? 0 : 2)); } x.stroke(); } x.restore(); }
    },
    // 木头织架，里面边长 P
    loom(x, X, Y, P, b) {
      x.save(); x.shadowColor = 'rgba(40,20,50,.35)'; x.shadowBlur = b * 1.4; x.shadowOffsetY = b * .5; x.fillStyle = '#a9693c'; A.rr(x, X - b, Y - b, P + b * 2, P + b * 2, b * .9); x.fill(); x.restore();
      const g = x.createLinearGradient(0, Y - b, 0, Y + P + b); g.addColorStop(0, '#e0a465'); g.addColorStop(.5, '#c98a50'); g.addColorStop(1, '#b3733f'); x.fillStyle = g; A.rr(x, X - b, Y - b, P + b * 2, P + b * 2, b * .9); x.fill(); x.strokeStyle = '#7c4a2a'; x.lineWidth = 2; x.stroke();
      x.fillStyle = '#7c4a2a'; const m = Math.round(P / 26); for (let i = 0; i <= m; i++) for (const y of [Y - b * .5, Y + P + b * .5]) { A.el(x, X + P * i / m, y, b * .16, b * .16); x.fill(); } x.fillStyle = CLOTH; x.fillRect(X - 1, Y - 1, P + 2, P + 2); x.strokeStyle = 'rgba(70,35,20,.6)'; x.lineWidth = 1.5; x.strokeRect(X - 1, Y - 1, P + 2, P + 2);
    },
    icon(x, k, s) {
      x.lineCap = x.lineJoin = 'round'; x.lineWidth = s * .13; x.strokeStyle = x.fillStyle = '#fff'; const p = (...a) => { x.beginPath(); a.forEach((q, i) => i ? x.lineTo(q[0] * s, q[1] * s) : x.moveTo(q[0] * s, q[1] * s)); };
      if (k === 'home') { p([-.42, -.02], [0, -.4], [.42, -.02]); x.stroke(); p([-.28, 0], [-.28, .36], [.28, .36], [.28, 0]); x.stroke(); }
      else if (k === 'undo') { x.beginPath(); x.arc(.02 * s, .04 * s, .3 * s, -2.6, 1.9); x.stroke(); p([-.44, -.36], [-.3, -.06], [-.02, -.24]); x.stroke(); }
      else if (k === 'again') { x.beginPath(); x.arc(0, 0, .32 * s, -.9, 4.2); x.stroke(); p([.02, -.4], [.28, -.26], [.16, 0]); x.stroke(); }
      else if (k === 'hint') { x.beginPath(); x.arc(0, -.1 * s, .28 * s, 2.3, .84 + TAU); x.stroke(); p([-.14, .2], [.14, .2]); x.stroke(); p([-.1, .4], [.1, .4]); x.stroke(); }
      else if (k === 'on' || k === 'off') { p([-.42, -.14], [-.22, -.14], [.02, -.34], [.02, .34], [-.22, .14], [-.42, .14]); x.closePath(); x.fill(); if (k === 'on') { x.beginPath(); x.arc(.08 * s, 0, .2 * s, -.8, .8); x.stroke(); x.beginPath(); x.arc(.08 * s, 0, .38 * s, -.8, .8); x.stroke(); } else { p([.18, -.16], [.44, .16]); x.stroke(); p([.44, -.16], [.18, .16]); x.stroke(); } }
      else if (k === 'photo') { A.rr(x, -.42 * s, -.24 * s, .84 * s, .6 * s, .1 * s); x.stroke(); A.el(x, 0, .06 * s, .15 * s, .15 * s); x.stroke(); p([-.16, -.26], [-.08, -.38], [.08, -.38], [.16, -.26]); x.stroke(); }
      else if (k === 'grid') for (const a of [-.22, .22]) for (const b of [-.22, .22]) { A.rr(x, (a - .16) * s, (b - .16) * s, .32 * s, .32 * s, .07 * s); x.fill(); }
      else if (k === 'plus') { p([-.3, 0], [.3, 0]); x.stroke(); p([0, -.3], [0, .3]); x.stroke(); }
    },
    hand(x, s) { x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = s * .05; x.lineJoin = 'round'; x.beginPath(); x.moveTo(-.1 * s, .1 * s); x.lineTo(-.1 * s, -.42 * s); x.arc(0, -.42 * s, .1 * s, Math.PI, TAU); x.lineTo(.1 * s, -.08 * s); x.quadraticCurveTo(.42 * s, -.08 * s, .42 * s, .16 * s); x.quadraticCurveTo(.4 * s, .5 * s, .1 * s, .5 * s); x.quadraticCurveTo(-.16 * s, .5 * s, -.34 * s, .12 * s); x.quadraticCurveTo(-.3 * s, -.06 * s, -.1 * s, .1 * s); x.closePath(); x.fill(); x.stroke(); },
  };
  G.Art = A;
})(typeof window === 'undefined' ? module.exports : window);
