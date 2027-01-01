// 所有二维画面都是现场画的：夜空、木圈、月亮、小动物、月老、灯笼
(function (G) {
  const TAU = Math.PI * 2;
  const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const el = (c, x, y, rx, ry, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const mix = (a, b, t) => { const h = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // 每根线的颜色和住在两头的小动物
  const PAIRS = [
    { k: 'rabbit', c: '#e3243b' }, { k: 'fox', c: '#ffa51f' }, { k: 'frog', c: '#1fae8b' }, { k: 'pig', c: '#ff86ad' }, { k: 'mouse', c: '#7b5bd6' }, { k: 'penguin', c: '#2f86f0' }, { k: 'bear', c: '#8f5230' },
  ];
  const FUR = { rabbit: ['#fffaf2', '#e9d9cf'], fox: ['#f58a3c', '#cf6320'], frog: ['#8fd05c', '#5da53a'], pig: ['#ffc2cf', '#ec93a9'], mouse: ['#cfcbe0', '#a39dc0'], penguin: ['#39507e', '#22335a'], bear: ['#b9794a', '#8d5430'] };

  function ears(c, k) {
    const [a, b] = FUR[k];
    if (k === 'rabbit') for (const s of [-1, 1]) { c.fillStyle = b; el(c, s * .42, -1.08, .25, .56, s * .2); c.fill(); c.fillStyle = a; el(c, s * .4, -1.1, .22, .53, s * .2); c.fill(); c.fillStyle = '#f9b5bd'; el(c, s * .41, -1.06, .11, .36, s * .2); c.fill(); }
    else if (k === 'fox') for (const s of [-1, 1]) { c.fillStyle = b; c.beginPath(); c.moveTo(s * .95, -.2); c.quadraticCurveTo(s * 1.02, -1.1, s * .84, -1.3); c.quadraticCurveTo(s * .4, -1.1, s * .2, -.75); c.fill(); c.fillStyle = '#4a2a26'; c.beginPath(); c.moveTo(s * .82, -.5); c.quadraticCurveTo(s * .86, -.95, s * .77, -1.08); c.quadraticCurveTo(s * .52, -.95, s * .42, -.72); c.fill(); }
    else if (k === 'frog') for (const s of [-1, 1]) { c.fillStyle = a; el(c, s * .5, -.78, .36, .36); c.fill(); }
    else if (k === 'pig') for (const s of [-1, 1]) { c.fillStyle = b; c.beginPath(); c.moveTo(s * .3, -.8); c.quadraticCurveTo(s * .62, -1.25, s * .98, -1.02); c.quadraticCurveTo(s * 1.02, -.6, s * .8, -.45); c.fill(); }
    else if (k === 'mouse') for (const s of [-1, 1]) { c.fillStyle = b; el(c, s * .74, -.76, .48, .48); c.fill(); c.fillStyle = '#f6bccb'; el(c, s * .74, -.74, .31, .31); c.fill(); }
    else if (k === 'bear') for (const s of [-1, 1]) { c.fillStyle = b; el(c, s * .7, -.74, .34, .34); c.fill(); c.fillStyle = '#e8b98c'; el(c, s * .69, -.72, .18, .18); c.fill(); }
    else if (k === 'penguin') { c.fillStyle = a; c.beginPath(); c.moveTo(-.2, -.82); c.quadraticCurveTo(-.24, -1.12, .02, -1.24); c.quadraticCurveTo(.02, -1.12, .1, -1.08); c.quadraticCurveTo(.2, -1.12, .28, -1.06); c.quadraticCurveTo(.16, -.96, .2, -.82); c.fill(); }
  }
  // mood: idle 平常, blink 眨眼, up 被提起来, happy 团圆, sleep 睡着
  function head(c, x, y, r, pair, mate, mood = 'idle') {
    const P = PAIRS[pair], k = P.k, [a, b] = FUR[k]; c.save(); c.translate(x, y); c.scale(r, r); c.lineCap = 'round'; c.lineJoin = 'round';
    // 线色的围领，和线对上号
    c.fillStyle = mix(P.c, '#000000', .28); el(c, 0, .16, 1.06, 1.02); c.fill(); c.fillStyle = P.c; el(c, 0, .09, 1.06, 1.02); c.fill();
    c.strokeStyle = mix(P.c, '#ffffff', .45); c.lineWidth = .07; for (let i = 0; i < 9; i++) { const t = .2 + i * .34; c.beginPath(); c.moveTo(Math.cos(t) * .97, .09 + Math.sin(t) * .93); c.lineTo(Math.cos(t + .12) * 1.05, .09 + Math.sin(t + .12) * 1.01); c.stroke(); }
    ears(c, k);
    let g = c.createRadialGradient(-.35, -.45, .1, 0, 0, 1.05); g.addColorStop(0, mix(a, '#ffffff', .35)); g.addColorStop(.5, a); g.addColorStop(1, b); c.fillStyle = g; el(c, 0, -.02, .94, .9); c.fill();
    c.save(); el(c, 0, -.02, .94, .9); c.clip();
    if (k === 'fox') { c.fillStyle = '#fff4e4'; el(c, -.55, .55, .66, .5, .5); c.fill(); el(c, .55, .55, .66, .5, -.5); c.fill(); el(c, 0, .75, .4, .4); c.fill(); }
    if (k === 'penguin') { c.fillStyle = '#fdfaf2'; el(c, -.34, .18, .46, .6, .15); c.fill(); el(c, .34, .18, .46, .6, -.15); c.fill(); el(c, 0, .5, .6, .42); c.fill(); }
    if (k === 'bear') { c.fillStyle = '#f0cda4'; el(c, 0, .38, .42, .34); c.fill(); }
    c.restore();
    const ex = k === 'frog' ? .5 : .38, ey = k === 'frog' ? -.78 : -.04, ink = k === 'penguin' ? '#1d2a48' : '#3a2230'; c.strokeStyle = c.fillStyle = ink; c.lineWidth = .1;
    if (k === 'frog') { c.fillStyle = '#fffdf2'; for (const s of [-1, 1]) { el(c, s * ex, ey, .25, .25); c.fill(); } c.fillStyle = ink; }
    for (const s of [-1, 1]) {
      if (mood === 'happy') { c.beginPath(); c.arc(s * ex, ey + .07, .15, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); }
      else if (mood === 'sleep' || mood === 'blink') { c.beginPath(); c.arc(s * ex, ey - .06, .15, Math.PI * .12, Math.PI * .88); c.stroke(); }
      else { const q = mood === 'up' ? .17 : .135; el(c, s * ex, ey, q, q * 1.15); c.fill(); c.fillStyle = '#fff'; el(c, s * ex - .05, ey - .06, .055, .055); c.fill(); c.fillStyle = ink; }
    }
    c.fillStyle = 'rgba(255,96,110,.42)'; for (const s of [-1, 1]) { el(c, s * .62, .26, .17, .11); c.fill(); } c.fillStyle = ink; c.lineWidth = .075;
    if (k === 'pig') { c.fillStyle = '#f2899f'; el(c, 0, .22, .27, .2); c.fill(); c.fillStyle = '#b9506a'; for (const s of [-1, 1]) { el(c, s * .1, .22, .045, .07); c.fill(); } }
    else if (k === 'penguin') { c.fillStyle = '#ffab2e'; c.beginPath(); c.moveTo(-.17, .12); c.quadraticCurveTo(0, .02, .17, .12); c.quadraticCurveTo(.08, .34, 0, .36); c.quadraticCurveTo(-.08, .34, -.17, .12); c.fill(); }
    else if (k !== 'frog') { c.fillStyle = k === 'rabbit' ? '#ee7d8c' : ink; el(c, 0, .2, .09, .065); c.fill(); }
    const my = k === 'pig' ? .52 : k === 'penguin' ? .5 : k === 'frog' ? .2 : .34; c.strokeStyle = ink;
    if (mood === 'up') { c.fillStyle = '#a5364a'; el(c, 0, my + .1, .1, .13); c.fill(); } else if (mood === 'happy') { c.fillStyle = '#a5364a'; c.beginPath(); c.arc(0, my, .19, 0, Math.PI); c.fill(); } else if (k !== 'penguin') { const w = k === 'frog' ? .3 : .11; c.beginPath(); if (k === 'frog') c.arc(0, my - .12, w, .35, Math.PI - .35); else { c.arc(-w, my, w, .1, Math.PI * .9); c.moveTo(w * 2 * .99, my); c.arc(w, my, w, .1, Math.PI * .9); } c.stroke(); }
    // 一个戴花，一个戴叶子
    c.save(); c.translate(k === 'frog' ? (mate ? .04 : -.02) : mate ? .6 : -.6, k === 'frog' ? -.78 : -.62);
    if (mate) { c.rotate(.5); c.fillStyle = '#3f9a5a'; el(c, .02, -.1, .13, .27, .5); c.fill(); c.fillStyle = '#6cc47b'; el(c, -.14, -.02, .11, .23, -.7); c.fill(); } else { c.fillStyle = '#ffd447'; for (let i = 0; i < 5; i++) { const t = i * TAU / 5 - .3; c.fillStyle = '#fff1b8'; el(c, Math.cos(t) * .16, Math.sin(t) * .16, .13, .13); c.fill(); } c.fillStyle = '#f29a2e'; el(c, 0, 0, .1, .1); c.fill(); }
    c.restore(); c.restore();
  }

  const heart = (c, x, y, r, col) => { c.save(); c.translate(x, y); c.scale(r, r); c.fillStyle = col; c.beginPath(); c.moveTo(0, .9); c.bezierCurveTo(-1.5, -.1, -.85, -1.15, 0, -.45); c.bezierCurveTo(.85, -1.15, 1.5, -.1, 0, .9); c.fill(); c.restore(); };
  const star = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fill(); };

  // 祥云：几个圆头叠成的卷云
  function cloud(c, x, y, s, col, line) { c.save(); c.translate(x, y); c.scale(s, s); const b = [[-1.5, .12, .34], [-.95, -.16, .5], [-.1, -.4, .68], [.8, -.14, .5], [1.45, .14, .32]]; c.fillStyle = col; c.beginPath(); for (const [u, v, r] of b) { c.moveTo(u + r, v); c.arc(u, v, r, 0, TAU); } c.fill(); rr(c, -1.84, .1, 3.62, .38, .19); c.fill(); c.strokeStyle = line; c.lineWidth = .055; c.lineCap = 'round'; for (const [u, v, r] of b.slice(1, 4)) { c.beginPath(); for (let t = 0; t < 1; t += .05) { const a = -2.7 + t * 5.6, q = r * (.78 - t * .55); c.lineTo(u + Math.cos(a) * q, v + Math.sin(a) * q); } c.stroke(); } c.restore(); }
  // 桂花枝
  function branch(c, x, y, s, flip, seed) {
    const R = rng(seed); c.save(); c.translate(x, y); c.scale(s * flip, s); c.strokeStyle = '#3c2430'; c.lineCap = 'round'; c.lineWidth = .09; c.beginPath(); c.moveTo(-.2, -.1); c.bezierCurveTo(.6, .1, 1.1, .1, 1.9, .55); c.stroke(); c.lineWidth = .05; c.beginPath(); c.moveTo(.7, .07); c.quadraticCurveTo(1, .5, 1.05, .95); c.moveTo(1.2, .2); c.quadraticCurveTo(1.6, .05, 2.05, .05); c.stroke();
    const leaf = (u, v, a, l) => { c.save(); c.translate(u, v); c.rotate(a); c.fillStyle = '#2f6b57'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .32, l, 0); c.quadraticCurveTo(l * .5, l * .32, 0, 0); c.fill(); c.fillStyle = '#3f8a6b'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -l * .32, l, 0); c.fill(); c.restore(); };
    [[.25, .02, .9, .5], [.5, .05, -.6, .45], [.95, .1, -.7, .5], [1.3, .25, 1.1, .5], [1.75, .47, .5, .55], [1.7, .08, -.4, .45], [1.0, .7, 2.4, .42], [1.05, .95, 1.1, .5], [2, .05, .3, .4], [.8, .25, 2.5, .4]].forEach(a => leaf(...a));
    for (const [u, v] of [[.55, .12], [1.02, .62], [1.35, .22], [1.72, .5], [1.9, .08], [.2, 0]]) for (let i = 0; i < 9; i++) { const q = R() * .2, a = R() * TAU, X = u + Math.cos(a) * q, Y = v + Math.sin(a) * q; for (let j = 0; j < 4; j++) { c.fillStyle = j % 2 ? '#ffd66b' : '#ffc23d'; el(c, X + Math.cos(j * 1.57 + a) * .035, Y + Math.sin(j * 1.57 + a) * .035, .034, .034); c.fill(); } }
    c.restore();
  }
  function lantern(c, x, y, r, sway = 0) { // 挂绳顶端在 (x, y - 2r)
    c.save(); c.translate(x, y - r * 2); c.rotate(sway); c.translate(0, r * 2); c.scale(r, r); c.strokeStyle = '#e9b44c'; c.lineWidth = .05; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -.9); c.stroke();
    const g = c.createRadialGradient(-.3, -.3, .1, 0, 0, 1.3); g.addColorStop(0, '#ff7a52'); g.addColorStop(.55, '#e3243b'); g.addColorStop(1, '#a81430'); c.fillStyle = g; el(c, 0, 0, 1.18, .92); c.fill(); c.strokeStyle = 'rgba(255,205,120,.45)'; c.lineWidth = .045; for (const w of [.42, .86]) { el(c, 0, 0, 1.18 * w, .92); c.stroke(); }
    c.fillStyle = '#e9b44c'; rr(c, -.5, -1.03, 1, .2, .08); c.fill(); rr(c, -.5, .83, 1, .2, .08); c.fill(); c.strokeStyle = '#e3243b'; c.lineWidth = .06; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * .11, 1.02); c.lineTo(i * .13, 1.55); c.stroke(); } c.restore();
  }

  function scenery(c, W, H, flowers) { // 夜空、云、屋檐
    const u = Math.min(W / 390, H / 760), R = rng(20270101); let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d2438'); g.addColorStop(.55, '#1a4a5a'); g.addColorStop(1, '#2f7a78'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,240,205,${.25 + R() * .6})`; el(c, R() * W, R() * H * .8, (.5 + R() * 1.1) * u, (.5 + R() * 1.1) * u); c.fill(); }
    const cl = [[.02, .3, 30], [.97, .2, 34], [.06, .74, 36], [.95, .77, 42], [.5, .9, 54], [.16, .93, 46], [.85, .94, 50]]; cl.forEach(([x, y, s], i) => cloud(c, x * W, y * H, s * u, i < 4 ? '#245a68' : '#2c6c76', i < 4 ? '#3c7f88' : '#4b959a'));
    c.fillStyle = '#0e2b3a'; const ry = H - 34 * u, roof = (x, w, h) => { c.beginPath(); c.moveTo(x - w * .62, ry + h * .55); c.quadraticCurveTo(x - w * .4, ry + h * .4, x - w * .2, ry - h * .5); c.lineTo(x + w * .2, ry - h * .5); c.quadraticCurveTo(x + w * .4, ry + h * .4, x + w * .62, ry + h * .55); c.lineTo(x + w * .46, H + 4); c.lineTo(x - w * .46, H + 4); c.fill(); }; for (let x = 0, i = 0; x < W + 120 * u; x += (78 + i * 17 % 40) * u, i++) roof(x, (92 + i * 31 % 50) * u, (20 + i * 13 % 16) * u); c.fillRect(0, H - 14 * u, W, 20 * u);
    c.fillStyle = '#ffc65c'; for (let i = 0; i < W / (36 * u); i++) if (R() < .6) { rr(c, (i * 36 + R() * 14) * u, H - (19 + R() * 4) * u, 6 * u, 8 * u, 1.5 * u); c.fill(); }
    if (flowers) { branch(c, -8 * u, 34 * u, 62 * u, 1, 7); branch(c, W + 8 * u, 58 * u, 56 * u, -1, 99); }
  }
  function board(c, v, n, shut) { // 月亮、木圈、孔
    const { cx, cy, s } = v, R = rng(77); c.save(); c.translate(cx, cy); c.scale(s, s);
    let g = c.createRadialGradient(0, 0, .9, 0, 0, 1.75); g.addColorStop(0, 'rgba(255,236,180,.55)'); g.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = g; el(c, 0, 0, 1.75, 1.75); c.fill();
    c.fillStyle = 'rgba(6,20,30,.4)'; el(c, .02, .06, 1.225, 1.225); c.fill();
    g = c.createRadialGradient(-.25, -.3, .1, 0, 0, .95); g.addColorStop(0, '#fffaea'); g.addColorStop(.7, '#fbe9bf'); g.addColorStop(1, '#efcf92'); c.fillStyle = g; el(c, 0, 0, .9, .9); c.fill();
    for (const [x, y, r] of [[-.34, .3, .17], [.36, -.34, .13], [.24, .42, .1], [-.46, -.22, .09], [.02, -.06, .2], [.52, .1, .07]]) { c.fillStyle = 'rgba(214,170,98,.2)'; el(c, x, y, r, r * .9); c.fill(); c.fillStyle = 'rgba(255,252,236,.5)'; el(c, x + .02, y + .025, r * .82, r * .72); c.fill(); }
    const ringPath = (a, b) => { c.beginPath(); c.arc(0, 0, b, 0, TAU); c.arc(0, 0, a, 0, TAU, true); };
    c.fillStyle = 'rgba(70,20,10,.3)'; ringPath(.82, .9); c.save(); c.translate(.03, .05); c.fill(); c.restore();
    g = c.createLinearGradient(-.9, -1, .9, 1); g.addColorStop(0, '#b4533f'); g.addColorStop(.45, '#8f3531'); g.addColorStop(1, '#6a2029'); c.fillStyle = g; ringPath(.81, 1.21); c.fill();
    c.save(); ringPath(.81, 1.21); c.clip(); for (let i = 0; i < 120; i++) { c.strokeStyle = `rgba(${R() < .5 ? '255,190,140' : '50,8,14'},${.05 + R() * .1})`; c.lineWidth = .004 + R() * .012; const q = .8 + R() * .42, a = R() * TAU; c.beginPath(); c.ellipse(0, 0, q, q * (.985 + R() * .03), R(), a, a + .5 + R() * 1.6); c.stroke(); } c.restore();
    c.lineWidth = .018; c.strokeStyle = '#e9b44c'; for (const q of [.845, 1.175]) { el(c, 0, 0, q, q); c.stroke(); } c.lineWidth = .014; c.strokeStyle = 'rgba(255,214,170,.5)'; c.beginPath(); c.arc(0, 0, 1.2, Math.PI * .95, Math.PI * 1.6); c.stroke(); c.beginPath(); c.arc(0, 0, .818, 0, Math.PI * .55); c.stroke();
    const A = G.SimK || require('./sim.js').SimK; for (let i = 0; i < n; i++) { const [x, y] = A.holePos(i, n), m = A.holeAngle(i, n) + Math.PI / n; c.save(); c.rotate(m); c.translate(1, 0); c.rotate(.785); c.fillStyle = '#e9b44c'; c.fillRect(-.019, -.019, .038, .038); c.restore(); c.fillStyle = '#c98b4a'; el(c, x, y, .135, .135); c.fill(); g = c.createRadialGradient(x + .03, y + .04, .01, x, y, .12); g.addColorStop(0, '#4a1a1c'); g.addColorStop(1, '#1d080d'); c.fillStyle = g; el(c, x, y, .115, .115); c.fill(); }
    c.restore();
  }
  function lid(c, x, y, r, num) { c.fillStyle = 'rgba(20,6,10,.35)'; el(c, x + r * .1, y + r * .16, r, r); c.fill(); c.fillStyle = '#b9752c'; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU, q = r * (1 + .06 * Math.cos(a * 12)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); const g = c.createRadialGradient(x - r * .3, y - r * .3, r * .1, x, y, r); g.addColorStop(0, '#ffdf9a'); g.addColorStop(1, '#dd9a43'); c.fillStyle = g; el(c, x, y, r * .86, r * .86); c.fill(); c.strokeStyle = '#a9641f'; c.lineWidth = r * .07; el(c, x, y, r * .64, r * .64); c.stroke(); c.fillStyle = '#7a3a12'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${r * .95}px Baloo2,sans-serif`; c.fillText(num, x, y + r * .07); }

  // 月老：长眉毛长胡子的玉兔，原创形象
  function elder(c, x, y, r, mood = 'idle', t = 0) {
    c.save(); c.translate(x, y); c.scale(r, r); c.lineCap = 'round';
    c.fillStyle = '#8e1a2e'; c.beginPath(); c.moveTo(-1.05, 1.75); c.quadraticCurveTo(-.95, .55, 0, .5); c.quadraticCurveTo(.95, .55, 1.05, 1.75); c.fill(); c.fillStyle = '#c42840'; c.beginPath(); c.moveTo(-.95, 1.75); c.quadraticCurveTo(-.85, .62, -.1, .55); c.lineTo(.1, 1.75); c.fill(); c.strokeStyle = '#e9b44c'; c.lineWidth = .07; c.beginPath(); c.moveTo(0, .6); c.lineTo(.1, 1.75); c.stroke();
    for (const s of [-1, 1]) { const w = Math.sin(t * 2 + s) * .04; c.fillStyle = '#e6d8d6'; el(c, s * .44, -1.05, .25, .62, s * .28 + w); c.fill(); c.fillStyle = '#fffaf4'; el(c, s * .42, -1.07, .22, .58, s * .28 + w); c.fill(); c.fillStyle = '#f6b3bb'; el(c, s * .43, -1.02, .1, .4, s * .28 + w); c.fill(); }
    const g = c.createRadialGradient(-.3, -.4, .1, 0, 0, 1); g.addColorStop(0, '#ffffff'); g.addColorStop(.7, '#fdf3ea'); g.addColorStop(1, '#e4d0c8'); c.fillStyle = g; el(c, 0, -.05, .88, .8); c.fill();
    c.fillStyle = '#e3243b'; rr(c, -.34, -1.02, .68, .3, .12); c.fill(); c.fillStyle = '#e9b44c'; el(c, 0, -.86, .1, .1); c.fill();
    c.fillStyle = '#f2ece8'; c.beginPath(); c.moveTo(-.5, .2); c.quadraticCurveTo(-.62, .9, -.12, 1.5); c.quadraticCurveTo(.02, 1.62, .1, 1.46); c.quadraticCurveTo(.62, .9, .5, .2); c.quadraticCurveTo(0, .5, -.5, .2); c.fill(); c.strokeStyle = '#cfc2c0'; c.lineWidth = .035; for (const s of [-.22, 0, .22]) { c.beginPath(); c.moveTo(s, .5); c.quadraticCurveTo(s * 1.3, .9, s * .4, 1.32); c.stroke(); }
    c.strokeStyle = '#3a2230'; c.lineWidth = .08; for (const s of [-1, 1]) { c.beginPath(); if (mood === 'sad') c.arc(s * .34, -.16, .12, Math.PI * .15, Math.PI * .85); else if (mood === 'happy' || (t % 4) < .13) c.arc(s * .34, -.02, .13, Math.PI * 1.1, Math.PI * 1.9); else { c.fillStyle = '#3a2230'; el(c, s * .34, -.08, .1, .12); c.fill(); continue; } c.stroke(); }
    for (const s of [-1, 1]) { c.save(); c.translate(s * .36, -.36); c.rotate(s * (mood === 'sad' ? .5 : .15)); for (const [f, q] of [['#b9aab0', .035], ['#ffffff', 0]]) { c.fillStyle = f; el(c, s * .3, .2, .08 + q, .25 + q, -s * .3); c.fill(); el(c, s * .08, 0, .27 + q, .1 + q); c.fill(); } el(c, s * .3, .14, .075, .2, -s * .3); c.fill(); c.restore(); }
    c.fillStyle = 'rgba(255,96,110,.45)'; for (const s of [-1, 1]) { el(c, s * .58, .16, .15, .1); c.fill(); } c.fillStyle = '#ee7d8c'; el(c, 0, .12, .08, .06); c.fill(); c.fillStyle = '#f2ece8'; el(c, -.16, .26, .2, .09, .2); c.fill(); el(c, .16, .26, .2, .09, -.2); c.fill(); c.restore();
  }
  G.Art = { PAIRS, head, heart, star, cloud, lantern, scenery, board, lid, elder, mix, el, rr, rng };
})(typeof window === 'undefined' ? module.exports : window);
