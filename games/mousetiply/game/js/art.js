// 画面：小老鼠、奶酪、图标，全部用代码画
(function (G) {
  const TAU = Math.PI * 2, C = { ink: '#4a2c1a', cream: '#fff8e6', pink: '#f6a5a8' };
  const FUR = { you: ['#ffffff', '#dfe4ee', '#8d97ad'], give: ['#d9a877', '#b57f4f', '#7c5130'] };
  const dot = (x, a, b, r, f) => { x.beginPath(); x.arc(a, b, r, 0, TAU); x.fillStyle = f; x.fill(); };
  const oval = (x, a, b, r, s, f, t = 0) => { x.beginPath(); x.ellipse(a, b, r, s, t, 0, TAU); x.fillStyle = f; x.fill(); };
  function rr(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  // 一只老鼠，圆心 0,0，半径 R；肚皮留给数字
  function mouse(x, R, fur, mood, wink, tail) {
    const [hi, lo, line] = FUR[fur]; x.save(); x.lineJoin = x.lineCap = 'round'; x.lineWidth = R * .07; x.strokeStyle = line;
    if (tail) x.beginPath(), x.moveTo(R * .7, R * .72), x.bezierCurveTo(R * 1.25, R * .95, R * 1.1, R * .3, R * 1.32, R * .34), x.strokeStyle = '#ea9aa0', x.lineWidth = R * .1, x.stroke(); x.strokeStyle = line; x.lineWidth = R * .07;
    for (const s of [-1, 1]) { dot(x, s * R * .66, -R * .74, R * .4, lo); x.stroke(); dot(x, s * R * .66, -R * .72, R * .25, C.pink); }
    const g = x.createRadialGradient(-R * .3, -R * .5, R * .1, 0, 0, R * 1.05); g.addColorStop(0, hi); g.addColorStop(1, lo); dot(x, 0, 0, R, g); x.stroke();
    oval(x, 0, R * .3, R * .7, R * .6, C.cream); oval(x, -R * .3, R * .95, R * .2, R * .1, '#f2a3a6'); oval(x, R * .3, R * .95, R * .2, R * .1, '#f2a3a6');
    for (const s of [-1, 1]) {
      oval(x, s * R * .56, -R * .32, R * .13, R * .09, 'rgba(246,130,140,.55)'); x.strokeStyle = C.ink; x.lineWidth = R * .07;
      if (mood === 'happy' || wink) { x.beginPath(); x.arc(s * R * .29, -R * .44, R * .1, mood === 'happy' ? Math.PI * 1.08 : .1, mood === 'happy' ? Math.PI * 1.92 : Math.PI - .1); x.stroke(); }
      else { dot(x, s * R * .29, -R * .47, R * .1, C.ink); dot(x, s * R * .29 - R * .03, -R * .51, R * .035, '#fff'); if (mood === 'sad') { x.beginPath(); x.moveTo(s * R * .17, -R * .7); x.lineTo(s * R * .4, -R * .6); x.stroke(); } }
    }
    oval(x, 0, -R * .36, R * .085, R * .065, '#ee7f88'); x.restore();
  }
  // 三角奶酪：up 尖朝上；s 是老鼠之间的距离，中心在重心
  function tri(x, s, up, r) { const h = s * RH, p = up ? [[0, -h * 2 / 3], [s / 2, h / 3], [-s / 2, h / 3]] : [[0, h * 2 / 3], [-s / 2, -h / 3], [s / 2, -h / 3]]; x.beginPath(); for (let i = 0; i < 3; i++) { const a = p[i], b = p[(i + 1) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c = p[(i + 2) % 3], n = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]; if (!i) x.moveTo(...m); x.arcTo(b[0], b[1], n[0], n[1], r); x.lineTo(...n); } x.closePath(); }
  const RH = 1.06; // 每层老鼠隔多高，按左右间距算
  const TONE = { x: { idle: ['#ffe79a', '#e2b64a'], ok: ['#ffc42e', '#d18d0c'], bad: ['#ffab97', '#d9604e'] }, '+': { idle: ['#d9ebf7', '#8fb2cc'], ok: ['#79c0f2', '#3c82b8'], bad: ['#ffab97', '#d9604e'] }, '?': { idle: ['#f7ede0', '#c3a78c'], ok: ['#f7ede0', '#c3a78c'], bad: ['#f7ede0', '#c3a78c'] } };
  const HOLES = { true: [[-.25, .17, .055], [.27, .2, .04], [.12, -.3, .035]], false: [[-.27, -.19, .045], [.25, -.17, .055], [-.1, .31, .035]] };
  function cheese(x, s, up, kind, tone) {
    const [f, d] = TONE[kind][tone], k = s * .965; x.save(); x.translate(0, s * .045); tri(x, k, up, s * .07); x.fillStyle = d; x.fill(); x.restore(); tri(x, k, up, s * .07); x.fillStyle = f; x.fill();
    x.save(); x.clip();
    if (kind === '?') { x.fillStyle = 'rgba(214,92,82,.5)'; for (let i = -4; i < 5; i++) { x.fillRect(i * s * .17, -s, s * .085, s * 2); x.fillRect(-s, i * s * .17, s * 2, s * .085); } }
    else if (kind === '+') { x.strokeStyle = 'rgba(52,106,158,.42)'; x.lineWidth = s * .022; x.lineCap = 'round'; const q = up ? 1 : -1; for (const [a, b, c, e] of [[-.38, .22, -.24, .12], [.36, .24, .22, .13], [.02, -.42, .08, -.27], [-.14, -.16, -.2, -.05]]) { x.beginPath(); x.moveTo(a * s, b * s * q); x.quadraticCurveTo((a + c) / 2 * s + s * .05, (b + e) / 2 * s * q, c * s, e * s * q); x.stroke(); } }
    else for (const [a, b, r] of HOLES[up]) { dot(x, a * s, b * s, r * s, d); dot(x, a * s, b * s + r * s * .3, r * s * .8, 'rgba(255,255,255,.18)'); }
    x.restore();
  }
  function star(x, a, b, r, f, line) { x.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; x[i ? 'lineTo' : 'moveTo'](a + Math.cos(q) * k, b + Math.sin(q) * k); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * .22; x.strokeStyle = line; x.stroke(); x.fillStyle = f; x.fill(); }
  // 图标画在 1×1 的框里
  function icon(x, id, a, b, s, col) {
    x.save(); x.translate(a, b); x.scale(s, s); x.strokeStyle = x.fillStyle = col; x.lineWidth = .11; x.lineCap = x.lineJoin = 'round'; const P = (...p) => { x.beginPath(); p.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...q)); };
    if (id === 'home') { P([-.42, -.02], [0, -.4], [.42, -.02]); x.stroke(); P([-.28, 0], [-.28, .38], [.28, .38], [.28, 0]); x.stroke(); }
    else if (id === 'undo') { x.beginPath(); x.arc(.02, .06, .3, -Math.PI * .8, Math.PI * .55); x.stroke(); P([-.4, -.34], [-.24, -.1], [.03, -.22]); x.stroke(); }
    else if (id === 'note') { P([-.34, .36], [-.28, .1], [.2, -.38], [.38, -.2], [-.1, .28]); x.closePath(); x.stroke(); }
    else if (id === 'hint') { x.beginPath(); x.arc(0, -.1, .27, Math.PI * .8, Math.PI * 2.2); x.lineTo(.12, .2); x.lineTo(-.12, .2); x.closePath(); x.stroke(); P([-.1, .38], [.1, .38]); x.stroke(); }
    else if (id === 'retry') { x.beginPath(); x.arc(0, .05, .31, -.5, Math.PI * 1.5); x.stroke(); P([-.04, -.46], [.14, -.26], [-.04, -.06]); x.stroke(); }
    else if (id === 'del') { P([-.42, 0], [-.16, -.28], [.4, -.28], [.4, .28], [-.16, .28]); x.closePath(); x.stroke(); P([-.02, -.1], [.2, .1]); x.stroke(); P([.2, -.1], [-.02, .1]); x.stroke(); }
    else if (id === 'sound' || id === 'mute') { P([-.4, -.13], [-.22, -.13], [0, -.32], [0, .32], [-.22, .13], [-.4, .13]); x.closePath(); x.fill(); if (id === 'sound') for (const r of [.18, .34]) { x.beginPath(); x.arc(.06, 0, r, -.8, .8); x.stroke(); } else { P([.16, -.14], [.42, .14]); x.stroke(); P([.42, -.14], [.16, .14]); x.stroke(); } }
    else if (id === 'left') { P([.14, -.3], [-.16, 0], [.14, .3]); x.stroke(); } else if (id === 'right') { P([-.14, -.3], [.16, 0], [-.14, .3]); x.stroke(); }
    else if (id === 'help') { x.beginPath(); x.arc(0, -.16, .2, -Math.PI, Math.PI * .4); x.lineTo(0, .12); x.stroke(); dot(x, 0, .36, .075, col); }
    x.restore();
  }
  G.Art = { RH, C, mouse, cheese, tri, star, icon, rr, dot, oval };
})(typeof window === 'undefined' ? module.exports : window);
