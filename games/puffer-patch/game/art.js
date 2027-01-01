// Everything drawn on the canvas: the sea, the reef patches, the puffers and the icons.
var Art = (() => {
  const TAU = Math.PI * 2, INK = '#17323f', DEEP = '#0a4058', CREAM = '#fff8e6', CORAL = '#ff6f61';
  const BED = ['#f58fb4', '#f88a4b', '#f7cf45', '#93d160', '#62b4f4', '#aa8ae8', '#dc5058', '#f4ecd8', '#a8754d', '#93a3b4'];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, k) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
  const dark = (c, k = 0.3) => mix(c, '#3a1c4a', k), light = (c, k = 0.35) => mix(c, '#ffffff', k);
  const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.roundRect(X, Y, W, H, r); };
  const dot = (x, X, Y, r, c) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } };
  const line = (x, pts, w, c) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.lineWidth = w; x.strokeStyle = c; x.lineCap = x.lineJoin = 'round'; x.stroke(); };
  const at = (x, X, Y, f, sx = 1, sy = sx, a = 0) => { x.save(); x.translate(X, Y); if (a) x.rotate(a); x.scale(sx, sy); f(); x.restore(); };

  // A small plant or shell for each patch, drawn about the origin to fit a square of side 1.
  const motif = [
    (x, c) => { const b = (X, Y, a, l, w) => { const E = X + Math.cos(a) * l, F = Y + Math.sin(a) * l; line(x, [[X, Y], [E, F]], w, c); if (l > 0.1) { b(E, F, a - 0.55, l * 0.68, w * 0.8); b(E, F, a + 0.5, l * 0.66, w * 0.8); } }; b(0, 0.3, -Math.PI / 2, 0.22, 0.075); },
    (x, c) => { for (let i = -3; i < 4; i++) { x.beginPath(); x.moveTo(i * 0.05, 0.26); x.quadraticCurveTo(i * 0.11, 0, i * 0.085 + 0.03, -0.22 + Math.abs(i) * 0.045); x.lineWidth = 0.07; x.lineCap = 'round'; x.strokeStyle = c; x.stroke(); } },
    (x, c) => { [[-0.17, -0.12, 0.075], [0.06, -0.2, 0.055], [0.2, -0.02, 0.08], [-0.02, 0.05, 0.09], [-0.2, 0.17, 0.055], [0.12, 0.22, 0.06]].forEach(([a, b, r]) => dot(x, a, b, r, c)); },
    (x, c) => { [[-0.18, -0.1, -0.08], [-0.06, -0.26, 0.06], [0.07, -0.16, -0.05], [0.19, -0.06, 0.09]].forEach(([a, t, k]) => { x.beginPath(); x.moveTo(a - 0.045, 0.28); x.quadraticCurveTo(a - 0.03 + k, 0.05, a + k, t); x.quadraticCurveTo(a + 0.05 + k, 0.05, a + 0.045, 0.28); x.closePath(); x.fillStyle = c; x.fill(); }); },
    (x, c, d) => { x.beginPath(); x.moveTo(0, 0.24); for (let i = 0; i <= 10; i++) { const a = Math.PI * (1.08 + i * 0.084), r = 0.46 + (i % 2 ? 0.035 : 0); x.lineTo(Math.cos(a) * r * 0.62, 0.2 + Math.sin(a) * r); } x.closePath(); x.fillStyle = c; x.fill(); for (let i = -2; i < 3; i++) line(x, [[i * 0.012, 0.17], [i * 0.095, -0.14 + Math.abs(i) * 0.04]], 0.025, d); },
    (x, c) => { for (let i = -3; i < 4; i++) line(x, [[0, 0.28], [Math.sin(i * 0.32) * 0.44, 0.22 - Math.cos(i * 0.32) * 0.46]], 0.035, c); [0.2, 0.33].forEach((r) => { x.beginPath(); x.arc(0, 0.24, r, -Math.PI / 2 - 0.95, -Math.PI / 2 + 0.95); x.lineWidth = 0.035; x.stroke(); }); },
    (x, c, d) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 - Math.PI / 2, r = i % 2 ? 0.125 : 0.28; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fillStyle = x.strokeStyle = c; x.lineWidth = 0.07; x.lineJoin = 'round'; x.fill(); x.stroke(); for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 - Math.PI / 2; dot(x, Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.022, d); } },
    (x, c, d) => { [[-0.13, 0.1, 0.13], [0.14, 0.06, 0.11], [0, -0.15, 0.1]].forEach(([a, b, r]) => { dot(x, a, b, r, c); dot(x, a - r * 0.3, b - r * 0.3, r * 0.28, d); }); },
    (x, c) => { [-0.15, 0.02, 0.18].forEach((a, j) => { x.beginPath(); for (let i = 0; i <= 12; i++) { const y = 0.28 - i * (0.045 - (j === 1 ? 0 : 0.008)); x.lineTo(a + Math.sin(i * 1.05 + j) * 0.045, y); } x.lineWidth = 0.085; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = c; x.stroke(); }); },
    (x, c) => { [[-0.13, 0.12, 0.16, 0.12], [0.14, 0.14, 0.14, 0.1], [0.02, -0.1, 0.15, 0.11]].forEach(([a, b, w, h]) => { x.beginPath(); x.ellipse(a, b, w, h, -0.15, 0, TAU); x.fillStyle = c; x.fill(); }); }
  ];

  // Patches: squares of one patch run together, patches stand apart. Returns the outline of square i.
  const shape = (n, reg, i, s) => {
    const r = (i / n) | 0, c = i % n, g = Math.max(1.5, s * 0.045), R = s * 0.2, same = (a, b) => a >= 0 && b >= 0 && a < n && b < n && reg[a * n + b] === reg[i];
    const t = same(r - 1, c), b = same(r + 1, c), l = same(r, c - 1), q = same(r, c + 1), x0 = c * s + (l ? 0 : g), y0 = r * s + (t ? 0 : g), x1 = (c + 1) * s - (q ? 0 : g), y1 = (r + 1) * s - (b ? 0 : g);
    return [x0, y0, x1 - x0, y1 - y0, [t || l ? 0 : R, t || q ? 0 : R, b || q ? 0 : R, b || l ? 0 : R], b];
  };
  function beds(x, n, reg, s) {
    for (let i = 0; i < n * n; i++) { const [X, Y, W, H, r, b] = shape(n, reg, i, s); if (!b) { rr(x, X, Y + H * 0.5, W, H * 0.5 + s * 0.055, r); x.fillStyle = dark(BED[reg[i]], 0.45); x.fill(); } }
    for (let i = 0; i < n * n; i++) { const [X, Y, W, H, r] = shape(n, reg, i, s); rr(x, X - 0.3, Y - 0.3, W + 0.6, H + 0.6, r); x.fillStyle = BED[reg[i]]; x.fill(); }
    for (let i = 0; i < n * n; i++) {
      const k = (i / n) | 0, c = i % n, C = BED[reg[i]], m = s * 0.16; x.globalAlpha = 0.55;
      if (c < n - 1 && reg[i + 1] === reg[i]) line(x, [[(c + 1) * s, k * s + m], [(c + 1) * s, (k + 1) * s - m]], Math.max(1, s * 0.028), dark(C, 0.3));
      if (k < n - 1 && reg[i + n] === reg[i]) line(x, [[c * s + m, (k + 1) * s], [(c + 1) * s - m, (k + 1) * s]], Math.max(1, s * 0.028), dark(C, 0.3));
      x.globalAlpha = 0.5; at(x, (c + 0.5) * s, (k + 0.5) * s, () => motif[reg[i]](x, mix(C, reg[i] === 7 ? '#b99f74' : dark(C, 0.5), 0.42), C), s * 0.94); x.globalAlpha = 1;
    }
  }
  function crossed(x, n, reg, i, s, k, bad) {
    const [X, Y, W, H, r] = shape(n, reg, i, s), C = BED[reg[i]], cx = ((i % n) + 0.5) * s, cy = (((i / n) | 0) + 0.5) * s, a = s * 0.19 * k;
    x.globalAlpha = Math.min(1, k); rr(x, X, Y, W, H, r); x.fillStyle = mix(C, '#0b3c52', 0.66); x.fill();
    const col = bad ? '#ff7a5c' : mix(C, '#ffffff', 0.5); line(x, [[cx - a, cy - a], [cx + a, cy + a]], s * (bad ? 0.12 : 0.085), col); line(x, [[cx + a, cy - a], [cx - a, cy + a]], s * (bad ? 0.12 : 0.085), col); x.globalAlpha = 1;
  }

  // The puffer. o: p how full of air (0 to 1.3), look [x,y], lid 0..1, mood 'ok'|'glad'|'oh'|'sad', t time in seconds.
  function puffer(x, X, Y, r, o = {}) {
    const p = o.p === undefined ? 1 : o.p, t = o.t || 0, look = o.look || [0, 0], R = r * (0.62 + 0.26 * p), sq = 1 - 0.1 * (1 - Math.min(1, p));
    at(x, X, Y, () => {
      const flap = Math.sin(t * 7) * 0.22;
      for (const d of [-1, 1]) at(x, d * 0.93, 0.08, () => { x.beginPath(); x.moveTo(-0.08, -0.14); x.quadraticCurveTo(0.3, -0.36, 0.42, -0.04); x.quadraticCurveTo(0.44, 0.24, 0.24, 0.26); x.quadraticCurveTo(0.08, 0.26, -0.08, 0.14); x.closePath(); x.fillStyle = '#f59a3c'; x.fill(); x.lineWidth = 0.065; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke(); line(x, [[0.1, -0.06], [0.28, -0.08]], 0.045, '#c9691f'); line(x, [[0.1, 0.07], [0.26, 0.1]], 0.045, '#c9691f'); }, d, 1, d * flap);
      x.beginPath(); x.moveTo(-0.2, -0.9); x.quadraticCurveTo(-0.08, -1.24, 0.2, -1.2); x.quadraticCurveTo(0.12, -1.05, 0.22, -0.9); x.closePath(); x.fillStyle = '#f59a3c'; x.fill(); x.lineWidth = 0.065; x.strokeStyle = INK; x.lineJoin = 'round'; x.stroke();
      const sp = Math.max(0, p - 0.25) * 0.27;
      if (sp > 0.01) for (let i = 0; i < 16; i++) { const a = (i + 0.5) * (TAU / 16); if (Math.abs(Math.sin(a)) < 0.25) continue; const c = Math.cos(a), s = Math.sin(a), w = 0.095; x.beginPath(); x.moveTo(c * 0.94 - s * w, s * 0.94 + c * w); x.lineTo(c * (1 + sp), s * (1 + sp)); x.lineTo(c * 0.94 + s * w, s * 0.94 - c * w); x.closePath(); x.fillStyle = s > 0.2 ? '#fff3d4' : '#ffd766'; x.fill(); x.lineWidth = 0.055; x.strokeStyle = INK; x.stroke(); }
      dot(x, 0, 0, 1); const g = x.createLinearGradient(0, -1, 0, 1); g.addColorStop(0, '#ffdc5e'); g.addColorStop(1, '#f6ac35'); x.fillStyle = g; x.fill();
      x.save(); dot(x, 0, 0, 1); x.clip(); x.beginPath(); x.ellipse(0, 0.98, 1.08, 0.86, 0, 0, TAU); x.fillStyle = '#fff6dd'; x.fill(); x.beginPath(); x.ellipse(0.12, 1.16, 1.05, 0.5, 0, 0, TAU); x.fillStyle = '#f3ddb0'; x.fill();
      [[-0.34, -0.74, 0.1], [0.02, -0.82, 0.12], [0.38, -0.7, 0.09], [-0.14, -0.55, 0.06], [0.2, -0.52, 0.055], [-0.72, -0.42, 0.08], [0.74, -0.38, 0.07]].forEach(([a, b, q]) => dot(x, a, b, q, '#d98a2b'));
      x.beginPath(); x.ellipse(-0.42, -0.6, 0.2, 0.1, -0.6, 0, TAU); x.fillStyle = 'rgba(255,255,255,.6)'; x.fill(); x.restore();
      dot(x, 0, 0, 1); x.lineWidth = 0.075; x.strokeStyle = INK; x.stroke();
      x.globalAlpha = 0.6; for (const d of [-1, 1]) { x.beginPath(); x.ellipse(d * 0.6, 0.3, 0.15, 0.095, 0, 0, TAU); x.fillStyle = '#ff8f7d'; x.fill(); } x.globalAlpha = 1;
      const lid = o.lid || 0, glad = o.mood === 'glad';
      for (const d of [-1, 1]) {
        if (glad) { x.beginPath(); x.arc(d * 0.45, 0.02, 0.19, Math.PI * 1.1, Math.PI * 1.9); x.lineWidth = 0.1; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); continue; }
        const ex = d * 0.45, ey = -0.08; dot(x, ex, ey, 0.29, '#fff'); x.lineWidth = 0.065; x.strokeStyle = INK; x.stroke();
        const q = o.mood === 'oh' ? 0.12 : 0.175; dot(x, ex + look[0] * 0.09 - d * 0.03, ey + look[1] * 0.08 + 0.01, q, INK); dot(x, ex + look[0] * 0.09 - d * 0.03 - 0.06, ey + look[1] * 0.08 - 0.06, q * 0.36, '#fff');
        if (lid > 0.02) { x.save(); dot(x, ex, ey, 0.3); x.clip(); x.fillStyle = '#ffca4c'; x.fillRect(ex - 0.4, ey - 0.34, 0.8, 0.66 * lid); x.restore(); line(x, [[ex - 0.25, ey - 0.3 + 0.62 * lid], [ex + 0.25, ey - 0.3 + 0.62 * lid]], 0.06, INK); }
      }
      if (o.mood === 'oh' || o.mood === 'sad') { x.beginPath(); x.ellipse(0, 0.42, 0.11, 0.15, 0, 0, TAU); x.fillStyle = '#8c2f3c'; x.fill(); x.lineWidth = 0.06; x.strokeStyle = INK; x.stroke(); }
      else { x.beginPath(); x.ellipse(0, 0.38, glad ? 0.2 : 0.15, glad ? 0.15 : 0.1, 0, 0, TAU); x.fillStyle = '#ee7f72'; x.fill(); x.lineWidth = 0.06; x.strokeStyle = INK; x.stroke(); rr(x, -0.075, 0.3, 0.15, 0.085, 0.02); x.fillStyle = '#fff'; x.fill(); line(x, [[0, 0.3], [0, 0.375]], 0.025, INK); }
    }, R, R * sq, o.turn || 0);
  }

  // The sea, drawn once per size. home: more reef at the bottom.
  function sea(x, W, H, home) {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8fe6dc'); g.addColorStop(0.38, '#3db6c6'); g.addColorStop(1, '#0d6688'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const S = Math.min(Math.max(W, 360), 900) / 400;
    x.fillStyle = '#ffffff'; [[0.05, 0.16, -0.5, -0.12], [0.3, 0.5, 0.02, 0.42], [0.62, 0.72, 0.66, 0.95], [0.84, 1.04, 1.15, 1.6]].forEach(([a, b, c, d], i) => { x.globalAlpha = i % 2 ? 0.09 : 0.13; x.beginPath(); x.moveTo(a * W, 0); x.lineTo(b * W, 0); x.lineTo(d * W, H * 0.9); x.lineTo(c * W, H * 0.9); x.fill(); }); x.globalAlpha = 1;
    const hill = (y, a, c, k) => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) { const u = i / 40; x.lineTo(u * W, y + Math.sin(u * 6.3 * k + a) * 16 * S + Math.sin(u * 15 * k + a * 3) * 7 * S); } x.lineTo(W, H); x.fillStyle = c; x.fill(); };
    const base = home ? H - 150 * S : H - 60 * S;
    hill(base - 92 * S, 1, '#2c9db3', 1.1); hill(base - 48 * S, 3.4, '#1e839f', 0.8);
    const coral = (X, Y, s, c) => at(x, X, Y, () => { const b = (a, b2, an, l, w) => { const E = a + Math.cos(an) * l, F = b2 + Math.sin(an) * l; line(x, [[a, b2], [E, F]], w, c); if (l > 13) { b(E, F, an - 0.5, l * 0.72, w * 0.8); b(E, F, an + 0.46, l * 0.7, w * 0.8); } }; b(0, 0, -Math.PI / 2, 34, 11); }, s);
    const tubes = (X, Y, s, c) => at(x, X, Y, () => [[-26, 52, 22], [0, 84, 26], [27, 40, 20]].forEach(([a, h, w]) => { rr(x, a - w / 2, -h, w, h + 20, [w / 2, w / 2, 0, 0]); x.fillStyle = c; x.fill(); rr(x, a + w * 0.12, -h + 6, w * 0.38, h + 10, w * 0.2); x.fillStyle = dark(c, 0.16); x.fill(); x.beginPath(); x.ellipse(a, -h + w * 0.3, w * 0.33, w * 0.2, 0, 0, TAU); x.fillStyle = dark(c, 0.55); x.fill(); }), s);
    const weed = (X, Y, s, c) => [-12, 0, 13].forEach((d, j) => { x.beginPath(); for (let i = 0; i <= 16; i++) x.lineTo(X + d * s + Math.sin(i * 0.6 + j * 1.3) * 6 * s * (i / 16), Y - i * (6.6 - j * 1.2) * s); x.lineWidth = 9 * s; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = c; x.stroke(); });
    coral(W * 0.12, base - 40 * S, 0.9 * S, '#2a8fb0'); tubes(W * 0.9, base - 30 * S, 0.9 * S, '#2a8fb0'); weed(W * 0.68, base - 36 * S, 0.8 * S, '#237f9f');
    hill(base + 4 * S, 5.2, '#e9cf95', 0.7); hill(base + 34 * S, 2, '#f6e2b0', 1);
    if (home) { tubes(W * 0.1, base + 20 * S, 1.1 * S, '#f58fb4'); coral(W * 0.93, base + 26 * S, 1.35 * S, CORAL); weed(W * 0.235, base + 30 * S, 1.1 * S, '#5fb95a'); weed(W * 0.79, base + 22 * S, 0.9 * S, '#5fb95a'); }
    else { coral(W * 0.02, H - 4, 1.05 * S, CORAL); weed(W * 0.97, H, 1 * S, '#5fb95a'); }
    at(x, W * (home ? 0.36 : 0.24), H - (home ? 52 : 15) * S, () => motif[6](x, '#dc5058', '#ffb3a0'), 44 * S * (home ? 1 : 0.6), undefined, 0.3); at(x, W * (home ? 0.66 : 0.8), H - (home ? 38 : 16) * S, () => motif[4](x, '#fff6ea', '#e2b9a0'), 46 * S * (home ? 1 : 0.55), undefined, -0.3);
  }
  const bubble = (x, X, Y, r, a = 1) => { x.globalAlpha = a; dot(x, X, Y, r, 'rgba(255,255,255,.22)'); x.lineWidth = Math.max(1, r * 0.14); x.strokeStyle = 'rgba(255,255,255,.9)'; x.stroke(); x.beginPath(); x.arc(X, Y, r * 0.62, Math.PI * 1.05, Math.PI * 1.45); x.lineCap = 'round'; x.stroke(); x.globalAlpha = 1; };

  // ---- The jelly look: every square is a jelly in its film; crossing out peels the film away. ----
  const JEL = ['#f77fb0', '#ff8a3d', '#ffc928', '#7ccb3f', '#3fa9f5', '#9a6be6', '#e23b4e', '#fbf3e2', '#b06a35', '#7b8798'];
  const box = (n, reg, i, s) => { const r = (i / n) | 0, c = i % n, g = Math.max(0.8, s * 0.022), G = Math.max(1.6, s * 0.05), q = (a, b) => (a >= 0 && b >= 0 && a < n && b < n && reg[a * n + b] === reg[i] ? g : G), l = q(r, c - 1), t = q(r - 1, c); return [c * s + l, r * s + t, s - l - q(r, c + 1), s - t - q(r + 1, c)]; };
  function jelly(x, X, Y, W, H, C, film = true) {
    const s = Math.min(W, H), R = s * 0.2, b = film ? C : mix(C, '#ffffff', C === JEL[7] ? 0.2 : 0.6);
    rr(x, X, Y + s * 0.06, W, H - s * 0.02, R); x.fillStyle = dark(b, film ? 0.5 : 0.3); x.fill();
    rr(x, X, Y, W, H - s * 0.05, R); const g = x.createLinearGradient(X, Y, X, Y + H); g.addColorStop(0, light(b, 0.22)); g.addColorStop(0.5, b); g.addColorStop(1, dark(b, 0.14)); x.fillStyle = g; x.fill();
    rr(x, X + s * 0.14, Y + s * 0.13, W - s * 0.28, H - s * 0.33, R * 0.7); x.fillStyle = light(b, film ? 0.24 : 0.3); x.globalAlpha = 0.75; x.fill(); x.globalAlpha = 1;
    if (film) { line(x, [[X + s * 0.16, Y + s * 0.11], [X + W * 0.58, Y + s * 0.09]], s * 0.065, 'rgba(255,255,255,.85)'); dot(x, X + W * 0.76, Y + s * 0.11, s * 0.034, 'rgba(255,255,255,.85)'); x.beginPath(); x.moveTo(X + W * 0.26, Y + H * 0.66); x.quadraticCurveTo(X + W * 0.5, Y + H * 0.78, X + W * 0.74, Y + H * 0.64); x.lineWidth = s * 0.04; x.lineCap = 'round'; x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke(); }
  }
  const jellies = (x, n, reg, s) => { for (let i = 0; i < n * n; i++) jelly(x, ...box(n, reg, i, s), JEL[reg[i]]); };
  function peeled(x, n, reg, i, s, k, bad) {
    const [X, Y, W, H] = box(n, reg, i, s), C = JEL[reg[i]], a = s * 0.18 * k, cx = X + W / 2, cy = Y + H * 0.47;
    jelly(x, X, Y, W, H, C, false); const c = bad ? '#e2442f' : dark(C === JEL[7] ? '#d8b98a' : C, 0.22), w = s * (bad ? 0.13 : 0.1);
    for (const d of [-1, 1]) line(x, [[cx - a, cy - a * d], [cx + a, cy + a * d]], w, c);
  }
  // A film coming off square [X,Y,W,H]: q runs 0 to 1, starting at the bottom right corner.
  function film(x, X, Y, W, H, C, q) {
    const k = 2 - q * 2, sq = [[0, 0], [1, 0], [1, 1], [0, 1]], keep = [], off = [];
    sq.forEach((a, i) => { const b = sq[(i + 1) % 4], da = a[0] + a[1] - k, db = b[0] + b[1] - k; (da <= 0 ? keep : off).push(a); if (da * db < 0) { const u = da / (da - db), p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; keep.push(p); off.push(p); } });
    const draw = (pts) => { x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(X + a * W, Y + b * H) : x.moveTo(X + a * W, Y + b * H))); x.closePath(); };
    if (keep.length > 2) { x.save(); draw(keep); x.clip(); jelly(x, X, Y, W, H, C); x.restore(); }
    if (off.length > 2) { draw(off.map(([a, b]) => [k - b - 0.05, k - a - 0.03])); x.lineJoin = 'round'; x.fillStyle = light(C, 0.45); x.globalAlpha = 0.9; x.fill(); x.lineWidth = W * 0.05; x.strokeStyle = light(C, 0.75); x.stroke(); x.globalAlpha = 1; }
    return [X + (k - 1) * W, Y + (k - 1) * H]; // the corner the tweezers hold
  }
  const scrap = (x, X, Y, r, C, a) => at(x, X, Y, () => { x.beginPath(); x.moveTo(-0.9, -0.5); x.quadraticCurveTo(0, -1, 0.8, -0.6); x.quadraticCurveTo(0.5, 0.1, 0.9, 0.7); x.quadraticCurveTo(0, 0.5, -0.7, 0.9); x.quadraticCurveTo(-0.4, 0.1, -0.9, -0.5); x.fillStyle = light(C, 0.3); x.globalAlpha = 0.92; x.fill(); x.lineWidth = 0.14; x.strokeStyle = light(C, 0.7); x.stroke(); line(x, [[-0.4, -0.4], [0.3, -0.5]], 0.16, '#fff'); x.globalAlpha = 1; }, r, r, a);
  const tweezers = (x, X, Y, s) => at(x, X, Y, () => { for (const d of [-1, 1]) { x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(0.5 + d * 0.16, -0.5 + d * 0.2, 1.9, -1.9); x.lineWidth = 0.17; x.lineCap = 'round'; x.strokeStyle = INK; x.stroke(); x.lineWidth = 0.1; x.strokeStyle = d < 0 ? '#f4f7f8' : '#b9c9cf'; x.stroke(); } }, s);

  // The table under the jellies.
  function table(x, W, H, home) {
    const S = Math.min(Math.max(W, 360), 900) / 400; x.fillStyle = '#bfeadb'; x.fillRect(0, 0, W, H);
    x.globalAlpha = 0.5; x.fillStyle = '#a4dfcd'; const w = 46 * S; for (let a = -0.5; a < W / w; a += 2) x.fillRect(a * w, 0, w, H); for (let a = 0; a < H / w; a += 2) x.fillRect(0, a * w, W, w); x.globalAlpha = 1;
    const shade = (X, Y, r) => { x.globalAlpha = 0.16; dot(x, X + 5 * S, Y + 8 * S, r, '#11483f'); x.globalAlpha = 1; };
    const orange = (X, Y, r) => { shade(X, Y, r); dot(x, X, Y, r, '#ff8a3d'); dot(x, X, Y, r * 0.88, '#ffe8c2'); for (let i = 0; i < 8; i++) at(x, X, Y, () => { x.beginPath(); x.moveTo(0.09, 0); x.quadraticCurveTo(0.42, -0.34, 0.74, -0.25); x.quadraticCurveTo(0.84, 0, 0.74, 0.25); x.quadraticCurveTo(0.42, 0.34, 0.09, 0); x.fillStyle = '#ffa64d'; x.fill(); }, r, r, (i * TAU) / 8); };
    const berry = (X, Y, r, a) => { shade(X, Y, r * 0.8); at(x, X, Y, () => { x.beginPath(); x.moveTo(0, 1); x.bezierCurveTo(-1.3, 0.1, -0.9, -0.8, 0, -0.62); x.bezierCurveTo(0.9, -0.8, 1.3, 0.1, 0, 1); x.fillStyle = '#e8435a'; x.fill(); [[-0.4, -0.2], [0.05, -0.28], [0.45, -0.15], [-0.25, 0.18], [0.25, 0.2], [0, 0.55]].forEach(([p, q]) => { x.beginPath(); x.ellipse(p, q, 0.05, 0.09, 0, 0, TAU); x.fillStyle = '#ffd98a'; x.fill(); }); for (let i = -2; i < 3; i++) at(x, 0, -0.62, () => { x.beginPath(); x.ellipse(0, -0.2, 0.13, 0.32, 0, 0, TAU); x.fillStyle = '#58ad4e'; x.fill(); }, 1, 1, i * 0.62); }, r, r, a); };
    const mint = (X, Y, r, a) => at(x, X, Y, () => { for (const d of [-0.5, 0.6]) at(x, 0, 0, () => { x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-0.55, -0.45, -0.3, -1.1, 0, -1.3); x.bezierCurveTo(0.3, -1.1, 0.55, -0.45, 0, 0); x.fillStyle = '#4fae74'; x.fill(); line(x, [[0, -0.1], [0, -1.05]], 0.05, '#2f8457'); }, 1, 1, d); }, r, r, a);
    if (home) { orange(W * 0.04, H * 0.3, 50 * S); berry(W * 0.95, H * 0.27, 32 * S, 0.5); mint(W * 0.95, H * 0.45, 26 * S, -0.6); berry(W * 0.06, H - 42 * S, 30 * S, -0.5); mint(W * 0.17, H - 16 * S, 24 * S, 0.5); orange(W * 0.97, H - 24 * S, 54 * S); }
    else { orange(W * 1.0, H - 2 * S, 34 * S); berry(W * 0.03, H - 20 * S, 22 * S, -0.5); mint(W * 0.12, H + 4 * S, 20 * S, 0.5); }
  }
  const looks = {
    reef: { col: BED, tray: '#0a4058', rim: '#125a78', back: sea, beds, crossed, puff: '#6ce0ea' },
    jelly: { col: JEL, tray: '#4b3450', rim: '#fff6ea', back: table, beds: jellies, crossed: peeled, box, film, scrap, tweezers, jelly }
  };

  // Icons on a 24-unit square about the origin.
  const P = (x, s, w = 2.6) => { x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.stroke(new Path2D(s)); };
  const icon = {
    back: (x) => P(x, 'M4 -7L-4 0L4 7', 3.2), undo: (x) => P(x, 'M-4 -8L-9 -3L-4 2M-9 -3H3A5.5 5.5 0 0 1 3 8H-3'), restart: (x) => P(x, 'M7.5 -4A8.5 8.5 0 1 0 8.5 2M8.5 -9V-3.5H3'),
    hint: (x) => P(x, 'M-3.5 5C-3.5 2 -7 0 -7 -4A7 7 0 0 1 7 -4C7 0 3.5 2 3.5 5ZM-3 9H3'), auto: (x) => P(x, 'M-9 -9L-2 -2M-2 -9L-9 -2M3 3L9 9M9 3L3 9M4 -6L6 -4L10 -9'),
    gear: (x) => { for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; line(x, [[Math.cos(a) * 6.5, Math.sin(a) * 6.5], [Math.cos(a) * 9, Math.sin(a) * 9]], 3.4, x.strokeStyle); } x.beginPath(); x.arc(0, 0, 5.4, 0, TAU); x.lineWidth = 3; x.stroke(); },
    help: (x) => { P(x, 'M-4.5 -4.5A4.6 4.6 0 1 1 0 1V3', 3); dot(x, 0, 8, 1.9, x.strokeStyle); }, x: (x) => P(x, 'M-6 -6L6 6M6 -6L-6 6', 3.2), check: (x) => P(x, 'M-7 0L-2 5.5L7 -5', 3.4)
  };
  const star = (x, X, Y, r, on) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 - Math.PI / 2, q = i % 2 ? r * 0.52 : r; x.lineTo(X + Math.cos(a) * q, Y + Math.sin(a) * q); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * 0.34; x.strokeStyle = x.fillStyle = on ? '#ffc531' : '#d9d3bd'; x.stroke(); x.fill(); };
  return { TAU, INK, DEEP, CREAM, CORAL, BED, mix, dark, light, rr, dot, line, at, motif, shape, beds, crossed, puffer, sea, bubble, icon, star, looks };
})();
