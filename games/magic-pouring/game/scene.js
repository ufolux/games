// Draws the board on a canvas. Knows positions and colours, not rules.
(function (root) {
  const G = root.GLASS, TAU = Math.PI * 2;
  // liquid and its lighter surface; the names are in lang.js
  const COLOURS = {
    pink: ['#ff4a7f', '#ff9ab8'], yellow: ['#ffc61c', '#ffe58a'], blue: ['#2c93ff', '#8cc7ff'],
    green: ['#6ccc2c', '#b6ef86'], orange: ['#ff7a1a', '#ffb67c'], violet: ['#9354f5', '#c6a2ff'],
    cream: ['#fff0d9', '#ffffff'], teal: ['#2fdccb', '#a4fff3'],
  };
  const SIGNS = {
    pink: [[0, 1], [.95, .31], [.59, -.81], [-.59, -.81], [-.95, .31]], yellow: 'circle', blue: [[0, 1], [.75, 0], [0, -1], [-.75, 0]],
    green: [[0, .9], [.95, -.75], [-.95, -.75]], orange: [[-.8, .8], [.8, .8], [.8, -.8], [-.8, -.8]], violet: 'ring',
    cream: [[-.3, 1], [.3, 1], [.3, .3], [1, .3], [1, -.3], [.3, -.3], [.3, -1], [-.3, -1], [-.3, -.3], [-1, -.3], [-1, .3], [-.3, .3]],
    teal: [[-1, .4], [1, .4], [1, -.4], [-1, -.4]],
  };

  function place(level, W, H, top, bottom) { // where everything stands, for this screen
    const { side, rows } = level;
    const pitch = 1.16, gap = 1.42, shelf = 0.3, head = 0.36;
    const wide = side * 2 * pitch + gap + 0.5, high = rows * (G.HEIGHT + shelf + head) + 0.5;
    const w = Math.min((W - 26) / wide, (H - top - bottom) / high, 74);
    const cx = W / 2, rowH = (G.HEIGHT + shelf + head) * w;
    const y0 = top + (H - top - bottom - rows * rowH - 0.1 * w) / 2 + (G.HEIGHT + head) * w + 0.1 * w;
    const spots = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < side * 2; c++) {
      const k = c - side + (c >= side ? 1 : 0), off = gap / 2 + pitch / 2 + (Math.abs(k) - 1) * pitch;
      spots.push({ x: cx + Math.sign(k) * off * w, y: y0 + r * rowH, row: r });
    }
    const base = y0 + (rows - 1) * rowH, tubeH = (rows - 1) * (G.HEIGHT + shelf + head) + G.HEIGHT;
    return { W, H, w, cx, spots, rowH, y0, base, side, rows, pitch, gap, shelf, tubeH, halfWide: (side * pitch + gap / 2) * w,
      tube: { x: cx, y: base, outer: G.outline(0, tubeH), inner: G.outline(G.WALL, tubeH), unit: 0 } };
  }

  const trace = (g, pts, w) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * w, -y * w) : g.moveTo(x * w, -y * w)); g.closePath(); };

  function backdrop(P, glow, dpr) { // painted once per level and size
    const c = document.createElement('canvas'); c.width = P.W * dpr; c.height = P.H * dpr;
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const { W, H, w, cx } = P, rnd = root.MP.randomFrom(5);
    // wall of glazed tiles
    g.fillStyle = '#0f4650'; g.fillRect(0, 0, W, H);
    const tw = 58, th = 30;
    for (let y = 0, r = 0; y < H; y += th, r++) for (let x = -(r % 2) * tw / 2; x < W; x += tw) {
      g.fillStyle = `hsl(${187 + rnd() * 6} 68% ${17.5 + rnd() * 3}%)`; g.beginPath(); g.roundRect(x + 1, y + 1, tw - 2, th - 2, 3); g.fill();
      g.fillStyle = 'rgba(190,255,250,.05)'; g.fillRect(x + 4, y + 3, tw - 8, 2);
    }
    // the niche, with an arched top
    const l = cx - P.halfWide - 0.24 * w, r = cx + P.halfWide + 0.24 * w, t = P.y0 - (G.HEIGHT + 0.42) * w, b = P.base + P.shelf * w;
    const rise = Math.min(1.1 * w, 46, Math.max(10, t - 62));
    const arch = grow => { g.beginPath(); g.moveTo(l - grow, b + grow); g.lineTo(l - grow, t); g.quadraticCurveTo(cx, t - rise * 2 - grow * 2, r + grow, t); g.lineTo(r + grow, b + grow); g.closePath(); };
    arch(9); g.fillStyle = '#062a31'; g.fill();
    arch(6); g.fillStyle = '#d9694a'; g.fill();
    arch(6); g.save(); g.clip(); g.fillStyle = 'rgba(255,214,180,.45)'; g.fillRect(l - 6, t - 90, 2, H); g.restore();
    arch(0); g.save(); g.clip();
    const deep = g.createLinearGradient(0, t - rise, 0, b); deep.addColorStop(0, '#0a2a38'); deep.addColorStop(1, '#0b1e2b');
    g.fillStyle = deep; g.fillRect(l, t - 100, r - l, b - t + 120);
    const light = g.createRadialGradient(cx, (t + b) / 2, 0, cx, (t + b) / 2, (b - t) * 0.62);
    light.addColorStop(0, glow + '55'); light.addColorStop(1, glow + '00'); g.fillStyle = light; g.fillRect(l, t - 100, r - l, b - t + 120);
    for (let i = 0; i < 46; i++) { // dust catching the light
      g.fillStyle = `rgba(255,240,215,${0.08 + rnd() * 0.3})`; g.beginPath(); g.arc(l + rnd() * (r - l), t - rise + rnd() * (b - t + rise), 0.5 + rnd() * 1.1, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(l, t - 100, 7, H); // shade of the left jamb
    g.restore();
    // shelves
    for (let row = 0; row < P.rows; row++) {
      const y = P.y0 + row * P.rowH, last = row === P.rows - 1;
      const boards = last ? [[l, r]] : [[l, cx - (P.gap / 2 - 0.08) * w], [cx + (P.gap / 2 - 0.08) * w, r]];
      for (const [a, z] of boards) {
        const d = P.shelf * w;
        g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(a, y + d, z - a, d * 0.5);
        g.fillStyle = '#c98d63'; g.fillRect(a, y - 0.07 * w, z - a, 0.1 * w);
        const wood = g.createLinearGradient(0, y, 0, y + d); wood.addColorStop(0, '#f3c79a'); wood.addColorStop(1, '#d99b6b');
        g.fillStyle = wood; g.beginPath(); g.roundRect(a, y, z - a, d, [0, 0, 4, 4]); g.fill();
        g.strokeStyle = 'rgba(140,72,40,.28)'; g.lineWidth = 1;
        for (let i = 0; i < 2; i++) { const yy = y + d * (0.35 + i * 0.32); g.beginPath(); g.moveTo(a + rnd() * 14, yy); g.bezierCurveTo(a + (z - a) * 0.3, yy - 2, a + (z - a) * 0.6, yy + 2.5, z - rnd() * 20, yy); g.stroke(); }
        g.fillStyle = 'rgba(255,244,225,.55)'; g.fillRect(a, y, z - a, 1.4);
      }
    }
    return c;
  }

  function sign(g, name, x, y, r) {
    const s = SIGNS[name];
    g.beginPath();
    if (s === 'circle') g.arc(x, y, r * 0.85, 0, TAU);
    else if (s === 'ring') { g.arc(x, y, r * 0.75, 0, TAU); g.lineWidth = r * 0.42; g.strokeStyle = 'rgba(20,14,40,.55)'; g.stroke(); return; }
    else { s.forEach(([a, b], i) => i ? g.lineTo(x + a * r, y - b * r) : g.moveTo(x + a * r, y - b * r)); g.closePath(); }
    g.fillStyle = 'rgba(20,14,40,.55)'; g.fill();
  }

  // layers: [[colour name, units], ...] bottom first. tilt: of the glass. lean: of the liquid surface.
  function bottle(g, w, x, y, layers, { tilt = 0, lean = 0, shape = G, unit = G.unitArea, signs = false, cork = 0, glow = 0 } = {}) {
    g.save(); g.translate(x, y);
    if (tilt === 0) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(0.06 * w, 0, 0.5 * w, 0.07 * w, 0, 0, TAU); g.fill(); }
    // back of the glass
    g.save(); g.rotate(tilt); trace(g, shape.outer, w); g.fillStyle = 'rgba(170,235,240,.09)'; g.fill(); g.restore();
    // liquid, in a frame where its surface is level
    if (layers.length) {
      const pts = tilt === lean ? shape.inner : G.turn(shape.inner, tilt - lean);
      g.save(); g.rotate(lean); trace(g, pts, w); g.clip();
      let area = 0, low = -9; const seams = [];
      for (const [name, n] of layers) {
        area += n * unit;
        const upright = tilt === lean && shape === G;
        const lev = upright ? levelUpright(area) : G.levelFor(pts, area);
        g.fillStyle = COLOURS[name][0]; g.fillRect(-9 * w, -lev * w, 18 * w, (lev - low) * w + 1);
        if (signs && n > 0.6 && tilt === 0) for (let i = 0; i < Math.round(n); i++) {
          const bot = Math.max(low, 0), step = (lev - bot) / Math.round(n);
          if (shape === G || i === Math.round(n) - 1) sign(g, name, 0, -(bot + step * (i + 0.45)) * w, 0.13 * w);
        }
        seams.push([lev, name]); low = lev;
      }
      seams.forEach(([lev, name], i) => {
        const [a, b] = G.chord(pts, lev); if (!(b > a)) return;
        const lastOne = i === seams.length - 1;
        g.beginPath(); g.ellipse((a + b) / 2 * w, -lev * w, (b - a) / 2 * w, (lastOne ? 0.085 : 0.05) * w, 0, 0, TAU);
        g.fillStyle = lastOne ? COLOURS[name][1] : COLOURS[name][0]; g.fill();
      });
      g.restore();
    }
    // light and shade on the front, then the rim
    g.rotate(tilt);
    const hgt = shape.outer[shape.outer.length / 2][1];
    g.save(); trace(g, shape.inner, w); g.clip();
    const s = g.createLinearGradient(-0.46 * w, 0, 0.46 * w, 0);
    s.addColorStop(0, 'rgba(10,5,40,.30)'); s.addColorStop(0.16, 'rgba(255,255,255,.05)'); s.addColorStop(0.27, 'rgba(255,255,255,.34)');
    s.addColorStop(0.38, 'rgba(255,255,255,.04)'); s.addColorStop(0.72, 'rgba(10,5,40,.05)'); s.addColorStop(1, 'rgba(10,5,40,.36)');
    g.fillStyle = s; g.fillRect(-w, -hgt * w, 2 * w, hgt * w);
    g.restore();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-0.22 * w, -(hgt - 0.52) * w, 0.045 * w, 0.12 * w, 0.5, 0, TAU); g.fill();
    trace(g, shape.outer, w); g.lineWidth = Math.max(1.2, 0.035 * w); g.lineJoin = 'round';
    if (glow) { g.strokeStyle = `rgba(255,236,170,${glow})`; g.lineWidth *= 2.2; } else g.strokeStyle = 'rgba(205,246,248,.62)';
    g.stroke();
    g.beginPath(); g.roundRect(-0.3 * w, -(hgt + 0.02) * w, 0.6 * w, 0.12 * w, 0.06 * w); g.fillStyle = 'rgba(120,190,200,.55)'; g.fill();
    g.lineWidth = Math.max(1, 0.03 * w); g.strokeStyle = 'rgba(225,252,253,.8)'; g.stroke();
    if (cork > 0) { // drops in from above
      const up = (1 - cork) * 0.9;
      g.globalAlpha = Math.min(1, cork * 3); g.translate(0, -(hgt + up) * w);
      g.fillStyle = '#b87646'; g.beginPath(); g.roundRect(-0.19 * w, -0.06 * w, 0.38 * w, 0.2 * w, 0.03 * w); g.fill();
      g.fillStyle = '#e6ab74'; g.beginPath(); g.roundRect(-0.25 * w, -0.24 * w, 0.5 * w, 0.2 * w, 0.06 * w); g.fill();
      g.fillStyle = '#f7cf9f'; g.beginPath(); g.ellipse(0, -0.22 * w, 0.24 * w, 0.06 * w, 0, 0, TAU); g.fill();
    }
    g.restore();
  }
  const upright = new Map();
  function levelUpright(area) { // the common case, remembered
    const k = Math.round(area * 1e4);
    if (!upright.has(k)) { if (upright.size > 4000) upright.clear(); upright.set(k, G.levelFor(G.inner, area)); }
    return upright.get(k);
  }

  function stream(g, w, name, x0, y0, x1, y1, a, b) { // part a..b of the fall is wet
    if (b <= a) return;
    const at = t => [x0 + (x1 - x0) * Math.min(1, t * 5) ** 0.6, y0 + (y1 - y0) * t];
    g.beginPath();
    for (let i = 0; i <= 14; i++) { const [x, y] = at(a + (b - a) * i / 14); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = COLOURS[name][0]; g.lineWidth = 0.15 * w; g.stroke();
    g.strokeStyle = COLOURS[name][1]; g.lineWidth = 0.045 * w; g.stroke();
  }

  function star(g, x, y, r, turn) {
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a = turn + i * TAU / 8, q = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    g.closePath(); g.fill();
  }
  function mark(g, w, x, y) { // the line to fill the tube up to
    g.strokeStyle = 'rgba(255,226,150,.95)'; g.lineWidth = Math.max(1.5, 0.045 * w); g.lineCap = 'round';
    g.setLineDash([0.1 * w, 0.1 * w]); g.beginPath(); g.ellipse(x, y, 0.42 * w, 0.085 * w, 0, 0, Math.PI); g.stroke(); g.setLineDash([]);
  }
  root.SCENE = { COLOURS, place, backdrop, bottle, stream, star, mark };
})(globalThis);
