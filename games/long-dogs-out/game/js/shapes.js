// 草地的形状：给一个点（-1 到 1，y 向下），答在不在里面
(function (G) {
  const el = (x, y, a, b, r, s) => ((x - a) / r) ** 2 + ((y - b) / (s || r)) ** 2 <= 1, box = (x, y, a, b, c, d) => x >= a && x <= c && y >= b && y <= d;
  const tri = (x, y, a, b, c) => { const f = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]), i = f(a, b), j = f(b, c), k = f(c, a); return (i >= 0 && j >= 0 && k >= 0) || (i <= 0 && j <= 0 && k <= 0); };
  const Shapes = {
    rect: () => true,
    round: (x, y) => Math.abs(x) ** 5 + Math.abs(y) ** 5 <= 1.02,
    circle: (x, y) => x * x + y * y <= 1.03,
    diamond: (x, y) => Math.abs(x) + Math.abs(y) <= 1.08,
    heart: (x, y) => { const u = x * 1.16, v = -y * 1.12 + .18; return (u * u + v * v - 1) ** 3 - u * u * v ** 3 <= 0.02; },
    bone: (x, y) => box(x, y, -.52, -.62, .52, .62) || el(x, y, -.5, -.68, .5, .33) || el(x, y, .5, -.68, .5, .33) || el(x, y, -.5, .68, .5, .33) || el(x, y, .5, .68, .5, .33),
    paw: (x, y) => el(x, y, 0, .42, .62, .56) || el(x, y, -.74, -.16, .27, .34) || el(x, y, .74, -.16, .27, .34) || el(x, y, -.29, -.62, .27, .38) || el(x, y, .29, -.62, .27, .38),
    house: (x, y) => tri(x, y, [-1.05, -.1], [0, -1.05], [1.05, -.1]) || box(x, y, -.82, -.12, .82, 1),
    fish: (x, y) => el(x, y, -.2, 0, .82, .72) || tri(x, y, [.3, 0], [1.02, -.85], [1.02, .85]),
    tree: (x, y) => tri(x, y, [-.7, -.3], [0, -1.05], [.7, -.3]) || tri(x, y, [-.88, .2], [0, -.75], [.88, .2]) || tri(x, y, [-1.04, .7], [0, -.3], [1.04, .7]) || box(x, y, -.26, .6, .26, 1),
    mushroom: (x, y) => (el(x, y, 0, -.06, 1.02, .95) && y <= .08) || box(x, y, -.42, 0, .42, .88) || el(x, y, 0, .8, .5, .22),
    star: (x, y) => { const v = y + .06, a = Math.atan2(x, -v), r = Math.hypot(x, v), k = Math.PI / 5, m = Math.abs(((a % (2 * k)) + 3 * k) % (2 * k) - k); const R1 = 1.1, R2 = .56, px = R2 * Math.sin(k), py = R2 * Math.cos(k), qx = r * Math.sin(m), qy = r * Math.cos(m); return (px) * (qy - R1) - (py - R1) * (qx) <= 0; },
    moon: (x, y) => el(x, y, 0, 0, 1.02) && !el(x, y, .52, -.22, .68),
    ring: (x, y) => Math.abs(x) ** 4 + Math.abs(y) ** 4 <= 1.03 && !(x * x / .17 + y * y / .14 <= 1),
    butterfly: (x, y) => box(x, y, -.12, -.72, .12, .8) || el(x, y, -.56, -.42, .47, .52) || el(x, y, .56, -.42, .47, .52) || el(x, y, -.46, .48, .4, .44) || el(x, y, .46, .48, .4, .44),
    dogface: (x, y) => el(x, y, 0, -.1, .7, .84) || el(x, y, 0, .5, .42, .5) || el(x, y, -.78, -.05, .25, .68) || el(x, y, .78, -.05, .25, .68) || box(x, y, -.75, -.6, .75, -.3),
    cup: (x, y) => box(x, y, -.9, -.9, .55, .55) || el(x, y, -.17, .5, .72, .48) || (el(x, y, .55, -.18, .46, .5) && !el(x, y, .55, -.18, .18, .22)),
    cross: (x, y) => Math.abs(x) <= .42 || Math.abs(y) <= .38,
    wave: (x, y) => { const u = x - .2 * Math.sin(y * 4.2); return Math.abs(u) <= .8; },
  };
  const maskOf = (name, w, h) => { const f = Shapes[name], m = []; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) m.push(!!f((i + .5) / w * 2 - 1, (j + .5) / h * 2 - 1)); return m; };
  G.Shapes = { list: Object.keys(Shapes), maskOf };
})(typeof window === 'undefined' ? module.exports : window);
