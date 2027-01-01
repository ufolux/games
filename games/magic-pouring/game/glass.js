// The bottle: its outline, and how liquid lies in it when it tilts.
// All lengths are in bottle widths; the origin is the middle of the base, y goes up.
(function (root) {
  const HEIGHT = 2.5, LIP = 0.23, WALL = 0.045, UNIT = 0.46;

  // Right half of the outline from the base up: straight sides, a round shoulder, a short neck.
  function outline(inset, height = HEIGHT) {
    const w = 0.46 - inset, neck = LIP - inset * 0.4, r = 0.15, half = [];
    for (let i = 0; i <= 6; i++) {
      const a = -Math.PI / 2 + (i / 6) * Math.PI / 2;
      half.push([w - r + Math.cos(a) * r, inset + r + Math.sin(a) * r]);
    }
    const y0 = height - 0.62, y1 = height - 0.26; // shoulder from y0 to y1
    for (let i = 0; i <= 8; i++) {
      const t = i / 8, e = 0.5 - Math.cos(t * Math.PI) / 2;
      half.push([w + (neck - w) * e, y0 + (y1 - y0) * (0.35 * t + 0.65 * Math.sin(t * Math.PI / 2))]);
    }
    half.push([neck, height]);
    return half.concat(half.slice().reverse().map(([x, y]) => [-x, y]));
  }

  const turn = (pts, a) => { // clockwise on screen for a > 0
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [x * c + y * s, -x * s + y * c]);
  };

  function areaBelow(pts, level) { // area of the polygon under a horizontal line
    let sum = 0, px, py, fx, fy, any = false;
    const add = (x, y) => { if (any) sum += px * y - x * py; else { fx = x; fy = y; any = true; } px = x; py = y; };
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if (ay <= level) add(ax, ay);
      if ((ay <= level) !== (by <= level)) add(ax + (bx - ax) * (level - ay) / (by - ay), level);
    }
    if (any) add(fx, fy);
    return Math.abs(sum) / 2;
  }

  function levelFor(pts, area) { // height of the surface when this much liquid is inside
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let i = 0; i < 18; i++) {
      const mid = (lo + hi) / 2;
      if (areaBelow(pts, mid) < area) lo = mid; else hi = mid;
    }
    return (lo + hi) / 2;
  }

  function chord(pts, level) { // left and right end of the surface
    let l = Infinity, r = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
      if ((ay <= level) !== (by <= level)) {
        const x = ax + (bx - ax) * (level - ay) / (by - ay);
        if (x < l) l = x; if (x > r) r = x;
      }
    }
    return [l, r];
  }

  const outer = outline(0), inner = outline(WALL);
  const unitArea = 2 * (0.46 - WALL) * UNIT;

  // For each fill, the tilt at which liquid just reaches the lip.
  const STEPS = 48, tilts = [];
  for (let i = 0; i <= STEPS; i++) {
    const area = Math.max(0.004, (i / STEPS) * 4 * unitArea);
    let lo = 0.2, hi = 1.95;
    for (let k = 0; k < 22; k++) {
      const a = (lo + hi) / 2, lip = turn([[LIP, HEIGHT]], a)[0][1];
      if (levelFor(turn(inner, a), area) < lip) lo = a; else hi = a;
    }
    tilts.push((lo + hi) / 2);
  }
  function pourTilt(units) {
    const f = Math.max(0, Math.min(1, units / 4)) * STEPS, i = Math.min(STEPS - 1, Math.floor(f));
    return tilts[i] + (tilts[i + 1] - tilts[i]) * (f - i);
  }

  root.GLASS = { HEIGHT, LIP, WALL, UNIT, outer, inner, outline, unitArea, turn, levelFor, chord, pourTilt };
})(globalThis);
