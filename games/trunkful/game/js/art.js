// 画面零件：沙子的颜色表、小象（俯看和侧看）、小图标
(function (G) {
  const need = (k, f) => G[k] || require('./' + f + '.js')[k], { SAND } = need('Pics', 'pics'), TAU = Math.PI * 2;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''), mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * k)); };
  const lut = pal => { const o = [null]; for (const c of pal) { const [b, d] = SAND[c], t = []; for (let i = 0; i < 32; i++) { const k = (i - 18) / 14, m = rgb(k < 0 ? mix(b, d, Math.min(.72, -k * .75)) : mix(b, '#ffffff', Math.min(.42, k * .5))); t.push((255 << 24 | m[2] << 16 | m[1] << 8 | m[0]) >>> 0); } o.push(t); } return o; };
  const rr = (x, a, b, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const oval = (x, a, b, r, q, t, c) => { x.beginPath(); x.ellipse(a, b, r, q, t || 0, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } };

  // 俯看的小象，头朝上，画在宽 w 长 l 的格子里（单位是像素）
  function above(x, w, l, c, o = {}) {
    const [b, d] = SAND[c], lt = mix(b, '#ffffff', c === 'w' ? .7 : .28), dk = mix(b, d, .42), lw = Math.max(1.4, w * .045), hy = -l / 2 + w * .5, hr = w * .24; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = d; x.lineWidth = lw;
    const by = (hy + l / 2) / 2 + w * .09, bl = (l / 2 - by) - w * .05, step = Math.sin(o.walk || 0) * w * .09;
    oval(x, 0, by + w * .07, w * .41, bl, 0, 'rgba(50,25,0,.2)');
    for (const [s, q, f] of [[-1, by - bl * .5, 1], [1, by - bl * .5, -1], [-1, by + bl * .58, -1], [1, by + bl * .58, 1]]) { oval(x, s * w * .31, q + step * f, w * .12, w * .15, 0, dk); x.stroke(); }
    x.beginPath(); x.moveTo(0, by + bl * .9); x.quadraticCurveTo(w * .14, by + bl + w * .02, w * .05 + step * .5, l / 2 - w * .005); x.lineWidth = lw * 1.8; x.stroke(); x.lineWidth = lw; // 尾巴
    oval(x, 0, by, w * .37, bl, 0, b); x.stroke(); oval(x, -w * .08, by - bl * .12, w * .2, bl * .66, 0, lt);
    const sw = Math.sin((o.walk || 0) * .5) * w * .05; // 鼻子
    for (const [cc, ww] of [[d, w * .2], [b, w * .2 - lw * 2]]) { x.strokeStyle = cc; x.lineWidth = ww; x.beginPath(); x.moveTo(0, hy); x.quadraticCurveTo(sw, -l / 2 + w * .22, sw + w * .035, -l / 2 + w * .125); x.stroke(); } x.strokeStyle = d; x.lineWidth = lw;
    for (const s of [-1, 1]) { x.save(); x.translate(s * w * .17, hy + w * .1); x.rotate(s * (-.28 + Math.sin((o.walk || 0) * .7) * .1)); x.beginPath(); x.moveTo(0, -w * .13); x.bezierCurveTo(s * w * .16, -w * .27, s * w * .34, -w * .13, s * w * .31, w * .05); x.bezierCurveTo(s * w * .29, w * .2, s * w * .12, w * .22, 0, w * .13); x.closePath(); x.fillStyle = b; x.fill(); x.stroke(); oval(x, s * w * .155, 0, w * .095, w * .12, 0, c === 'w' ? '#f6c9c0' : lt); x.restore(); }
    oval(x, 0, hy + w * .02, hr, hr * 1.04, 0, b); x.stroke(); oval(x, -hr * .25, hy - hr * .1, hr * .5, hr * .55, 0, lt);
    for (const s of [-1, 1]) { oval(x, s * hr * .62, hy - hr * .4, w * .042, w * .05, 0, '#1d1420'); oval(x, s * hr * .62 - w * .012, hy - hr * .4 - w * .018, w * .016, w * .016, 0, '#fff'); }
    if (o.arrow !== false) { const h = Math.min(bl * 1.62, w * .8), a = by + bl * .04; x.beginPath(); x.moveTo(0, a - h * .5); x.lineTo(w * .24, a - h * .02); x.lineTo(w * .09, a - h * .02); x.lineTo(w * .09, a + h * .5); x.lineTo(-w * .09, a + h * .5); x.lineTo(-w * .09, a - h * .02); x.lineTo(-w * .24, a - h * .02); x.closePath(); x.lineWidth = lw * 2.2; x.strokeStyle = mix(d, '#000000', .1); x.stroke(); x.fillStyle = '#fff'; x.fill(); }
  }
  // 侧看的小象，面朝右，脚踩在 y=0，s 是身高。f 是吸了几成
  function side(x, s, c, o = {}) {
    const [b, d, e] = SAND[c], f = o.fill || 0, fat = 1 + f * .24 + (o.pop || 0) * .12, empty = c === 'w' ? '#e9dfca' : mix(b, '#ffffff', .62), lw = Math.max(1.3, s * .035), w = o.walk || 0; x.lineJoin = x.lineCap = 'round'; x.strokeStyle = d; x.lineWidth = lw;
    const bob = Math.abs(Math.sin(w)) * s * .025, bx = -s * .14, by = -s * .47 - bob, rx = s * .42 * (1 + (fat - 1) * .5), ry = s * .31 * fat, hx = s * .27, hy = -s * .62 - bob, hr = s * .225;
    oval(x, bx + s * .04, 0, s * .5, s * .06, 0, 'rgba(0,0,0,.22)');
    const leg = (a, p, c2) => { const q = Math.sin(w + p) * s * .09, up = Math.max(0, Math.cos(w + p)) * s * .05; x.fillStyle = c2; rr(x, a + q - s * .075, -s * .33, s * .15, s * .33 - up, s * .06); x.fill(); x.stroke(); };
    leg(bx - s * .17, Math.PI, mix(empty, d, .35)); leg(bx + s * .26, 0, mix(empty, d, .35)); leg(bx - s * .27, 0, empty); leg(bx + s * .17, Math.PI, empty);
    x.beginPath(); x.moveTo(bx - rx * .95, by - ry * .2); x.quadraticCurveTo(bx - rx * 1.25, by + ry * .1, bx - rx * 1.16, by + ry * .55 + Math.sin(w) * s * .03); x.stroke();
    oval(x, bx, by, rx, ry, 0, empty); if (f > 0) { x.save(); x.clip(); const t = by + ry - ry * 2 * Math.min(1, f * 1.02), a = Math.sin(w * 1.3) * s * .02 * (f < 1 ? 1 : 0); x.fillStyle = b; x.beginPath(); x.moveTo(bx - rx - 2, by + ry + 2); x.lineTo(bx - rx - 2, t + a); x.quadraticCurveTo(bx, t - s * .05, bx + rx + 2, t - a); x.lineTo(bx + rx + 2, by + ry + 2); x.fill(); x.fillStyle = mix(b, '#ffffff', .32); for (let i = 0; i < 14; i++) { const p = bx + ((i * 37 % 29) / 29 * 2 - 1) * rx, q = by + ry - (i * 53 % 31) / 31 * ry * 2 * f; x.fillRect(p, q, s * .035, s * .035); } x.restore(); } oval(x, bx, by, rx, ry); x.stroke();
    const head = f >= 1 ? b : empty, T = o.trunk; // 鼻子：吸沙时举到画底下，不吸时垂着甩
    const pts = T ? [hx + hr * .7, hy + hr * .25, hx + hr * 2.1, hy + hr * .5, T[0], T[1] + s * .28, T[0], T[1]] : o.full ? [hx + hr * .7, hy + hr * .2, hx + hr * 2, hy + hr * .6, hx + hr * 2.1, hy - hr * .6, hx + hr * 1.7, hy - hr * 1.1] : [hx + hr * .7, hy + hr * .25, hx + hr * 1.7, hy + hr * .6, hx + hr * 1.35 + Math.sin(w) * s * .05, hy + hr * 1.7, hx + hr * 1.8 + Math.sin(w) * s * .08, hy + hr * 2];
    for (const [cc, ww] of [[d, s * .15], [head, s * .15 - lw * 2]]) { x.strokeStyle = cc; x.lineWidth = ww; x.beginPath(); x.moveTo(pts[0], pts[1]); x.bezierCurveTo(...pts.slice(2)); x.stroke(); } x.strokeStyle = d; x.lineWidth = lw;
    oval(x, hx, hy, hr, hr * .98, 0, head); x.stroke(); x.beginPath(); x.moveTo(hx + hr * .5, hy + hr * .75); x.quadraticCurveTo(hx + hr * 1.05, hy + hr * 1.05, hx + hr * 1.35, hy + hr * .62); x.lineWidth = s * .05; x.strokeStyle = d; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = s * .028; x.stroke(); x.strokeStyle = d; x.lineWidth = lw;
    if (o.full) { x.beginPath(); x.arc(hx + hr * .42, hy - hr * .02, hr * .2, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } else { oval(x, hx + hr * .42, hy - hr * .1, s * .034, s * .042, 0, '#1d1420'); oval(x, hx + hr * .46, hy - hr * .17, s * .012, s * .012, 0, '#fff'); }
    x.fillStyle = 'rgba(255,110,120,.45)'; oval(x, hx + hr * .4, hy + hr * .42, s * .045, s * .03); x.fill();
    x.save(); x.translate(hx - hr * .35, hy - hr * .1); x.rotate(.12 + Math.sin(w * (o.full ? 3 : 1)) * (o.full ? .3 : .09)); x.beginPath(); x.moveTo(hr * .25, -hr * .75); x.bezierCurveTo(-hr * .6, -hr * 1.3, -hr * 1.55, -hr * .5, -hr * 1.2, hr * .35); x.bezierCurveTo(-hr * .9, hr * 1.1, -hr * .1, hr * .95, hr * .2, hr * .3); x.closePath(); x.fillStyle = head; x.fill(); x.stroke(); oval(x, -hr * .5, -hr * .02, hr * .4, hr * .5, .2, f >= 1 ? mix(b, '#ffffff', .35) : c === 'w' ? '#f6c9c0' : mix(b, '#ffffff', .8)); x.restore();
  }
  const star = (x, a, b, r, c, l, w) => { x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * .48 : r, t = -Math.PI / 2 + i * Math.PI / 5; x[i ? 'lineTo' : 'moveTo'](a + Math.cos(t) * q, b + Math.sin(t) * q); } x.closePath(); x.lineJoin = 'round'; if (l) { x.strokeStyle = l; x.lineWidth = w; x.stroke(); } x.fillStyle = c; x.fill(); };
  function icon(x, k, a, b, r, c) { // 按钮上的图标
    x.save(); x.translate(a, b); x.strokeStyle = x.fillStyle = c; x.lineWidth = r * .26; x.lineCap = x.lineJoin = 'round'; x.beginPath();
    if (k === 'back') { x.moveTo(r * .35, -r * .65); x.lineTo(-r * .35, 0); x.lineTo(r * .35, r * .65); x.stroke(); } else if (k === 'next') { x.moveTo(-r * .35, -r * .65); x.lineTo(r * .35, 0); x.lineTo(-r * .35, r * .65); x.stroke(); }
    else if (k === 'again') { x.arc(0, 0, r * .62, -.9, Math.PI * 1.45); x.stroke(); x.beginPath(); x.moveTo(r * .02, -r * 1.02); x.lineTo(r * .02, -r * .28); x.lineTo(r * .55, -r * .66); x.closePath(); x.fill(); }
    else if (k === 'turn') { x.moveTo(-r * .55, -r * .55); x.bezierCurveTo(r * .9, -r * .9, r * .9, r * .2, r * .45, r * .5); x.stroke(); x.beginPath(); x.moveTo(r * .05, r * .28); x.lineTo(r * .78, r * .18); x.lineTo(r * .3, r * .82); x.closePath(); x.fill(); for (const [p, q] of [[-.62, .1], [-.25, .45], [-.7, .62], [-.15, 0]]) { oval(x, p * r, q * r, r * .13, r * .13, 0, c); } }
    else if (k === 'plus') { x.moveTo(-r * .6, 0); x.lineTo(r * .6, 0); x.moveTo(0, -r * .6); x.lineTo(0, r * .6); x.stroke(); }
    else if (k === 'sound' || k === 'mute') { x.moveTo(-r * .75, -r * .25); x.lineTo(-r * .4, -r * .25); x.lineTo(0, -r * .62); x.lineTo(0, r * .62); x.lineTo(-r * .4, r * .25); x.lineTo(-r * .75, r * .25); x.closePath(); x.fill(); x.lineWidth = r * .18; x.beginPath(); if (k === 'sound') { x.arc(r * .1, 0, r * .42, -.8, .8); x.moveTo(r * .1 + r * .78 * Math.cos(.8), -r * .78 * Math.sin(.8)); x.arc(r * .1, 0, r * .78, -.8, .8); } else { x.moveTo(r * .3, -r * .28); x.lineTo(r * .85, r * .28); x.moveTo(r * .85, -r * .28); x.lineTo(r * .3, r * .28); } x.stroke(); }
    x.restore();
  }
  G.Art = { lut, rr, oval, above, side, star, icon, mix, rgb };
})(typeof window === 'undefined' ? module.exports : window);
