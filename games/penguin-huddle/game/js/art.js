// 画面：小企鹅、冰台、冰道、雪地。全部用代码画
(function (G) {
  const TAU = Math.PI * 2;
  // 主色、亮、暗、描边
  const C = [['#3f93f7', '#8cc4ff', '#2468cf', '#1b4b9c'], ['#ffc933', '#ffe98a', '#ec9a10', '#a8650a'], ['#f4505f', '#ff9a9a', '#cf2a44', '#8f1a33'], ['#43c86f', '#9cf0aa', '#1f9a52', '#136b3a'], ['#9b67f2', '#cdadff', '#6c3bcc', '#48249a'], ['#ff94cf', '#ffd0ea', '#ee5cab', '#a83177'], ['#4a5474', '#8b97bd', '#2f3752', '#1b2136'], ['#ff8b32', '#ffc58a', '#e2600f', '#983c07']];
  // 五章的天色：雪地上、雪地下、冰道、冰台、字、光
  const T = [
    { top: '#dff3ff', low: '#b5dcf8', hill: '#f6fcff', hill2: '#cfe9fb', lane: '#5fb4ea', lane2: '#3f93d3', slab: '#ffffff', slab2: '#dcf1ff', side: '#86bfe6', ink: '#1f4f80', pine: '#3d8a86', dark: 0 },
    { top: '#d9fbf0', low: '#a6e3d6', hill: '#f4fffb', hill2: '#c6f1e6', lane: '#42bdb8', lane2: '#2598a0', slab: '#ffffff', slab2: '#dbf9f1', side: '#79cbbf', ink: '#1a5c62', pine: '#2f8f6d', dark: 0 },
    { top: '#ffd9cf', low: '#e7a9d0', hill: '#fff1ec', hill2: '#f6c6d6', lane: '#b77ad8', lane2: '#8b55b8', slab: '#fffaf8', slab2: '#ffe3e6', side: '#d996bd', ink: '#6d2f6e', pine: '#8a5691', dark: 0 },
    { top: '#123a5c', low: '#1d6a7c', hill: '#8fd0d8', hill2: '#4b98aa', lane: '#1b5f86', lane2: '#0f4163', slab: '#eafcff', slab2: '#bfe8ef', side: '#3c8ba0', ink: '#eafffb', pine: '#0f4a55', dark: 1 },
    { top: '#1b1c52', low: '#4a3f92', hill: '#a9a8ea', hill2: '#6b66ba', lane: '#37388c', lane2: '#242465', slab: '#f4f2ff', slab2: '#cfcdf6', side: '#6460b4', ink: '#f3f1ff', pine: '#2a2767', dark: 1 }];
  const oval = (x, a, b, rx, ry, r = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, TAU); };
  const rr = (x, a, b, w, h, r) => { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
  const paint = (x, f, s, w) => { if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w; x.stroke(); } };
  const egg = x => { x.beginPath(); x.moveTo(0, -1.22); x.bezierCurveTo(.62, -1.22, .78, -.72, .84, -.2); x.bezierCurveTo(.9, .3, .98, .5, .86, .78); x.bezierCurveTo(.72, 1.08, .3, 1.1, 0, 1.1); x.bezierCurveTo(-.3, 1.1, -.72, 1.08, -.86, .78); x.bezierCurveTo(-.98, .5, -.9, .3, -.84, -.2); x.bezierCurveTo(-.78, -.72, -.62, -1.22, 0, -1.22); x.closePath(); };
  function hat(x, c, y, k) { // 每种颜色戴不同的东西，不靠颜色也分得清
    const P = C[c]; x.save(); x.translate(0, y); x.scale(k, k); x.lineJoin = x.lineCap = 'round';
    if (c === 0) { x.beginPath(); x.arc(0, .42, .74, Math.PI * 1.1, Math.PI * 1.9); x.strokeStyle = '#fff'; x.lineWidth = .17; x.stroke(); for (const s of [-1, 1]) { oval(x, s * .73, .36, .2, .29); paint(x, '#ffe27a', P[3], .07); } }
    if (c === 1) { x.beginPath(); x.moveTo(-.42, .12); x.lineTo(-.5, -.4); x.lineTo(-.2, -.16); x.lineTo(0, -.52); x.lineTo(.2, -.16); x.lineTo(.5, -.4); x.lineTo(.42, .12); x.quadraticCurveTo(0, .24, -.42, .12); paint(x, '#ff6b5e', P[3], .08); oval(x, 0, -.06, .09, .09); paint(x, '#fff'); }
    if (c === 2) { x.beginPath(); x.moveTo(-.66, .14); x.bezierCurveTo(-.6, -.6, .6, -.6, .66, .14); x.closePath(); paint(x, '#fff', P[3], .08); x.beginPath(); x.moveTo(-.3, -.36); x.lineTo(-.34, .1); x.moveTo(.3, -.36); x.lineTo(.34, .1); x.moveTo(0, -.42); x.lineTo(0, .1); x.strokeStyle = '#ffc2c8'; x.lineWidth = .1; x.stroke(); rr(x, -.74, .02, 1.48, .26, .13); paint(x, '#ffd9dc', P[3], .07); oval(x, 0, -.5, .2, .2); paint(x, '#ffd9dc', P[3], .07); }
    if (c === 3) { for (const s of [-1, 1]) { x.save(); x.translate(0, .02); x.rotate(s * .7); x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(-.3, -.25, -.2, -.6, 0, -.72); x.bezierCurveTo(.2, -.6, .3, -.25, 0, 0); paint(x, '#c8f76a', P[3], .08); x.restore(); } }
    if (c === 4) { x.beginPath(); x.moveTo(-.78, .12); x.quadraticCurveTo(0, .4, .78, .12); x.quadraticCurveTo(.5, -.02, .36, -.1); x.quadraticCurveTo(.3, -.5, .5, -.82); x.quadraticCurveTo(0, -.72, -.36, -.1); x.quadraticCurveTo(-.5, -.02, -.78, .12); paint(x, '#3d2a8c', P[3], .07); oval(x, .05, -.2, .1, .1); paint(x, '#ffe27a'); oval(x, .48, -.8, .11, .11); paint(x, '#ffe27a'); }
    if (c === 5) { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(0, -.02); x.bezierCurveTo(s * .2, -.5, s * .66, -.46, s * .6, -.04); x.bezierCurveTo(s * .6, .32, s * .2, .3, 0, -.02); paint(x, '#ff4f8f', P[3], .08); } oval(x, 0, 0, .14, .15); paint(x, '#ffb0cf', P[3], .06); }
    if (c === 6) { rr(x, -.62, .0, 1.24, .17, .08); paint(x, '#1b2136'); rr(x, -.4, -.56, .8, .62, .08); paint(x, '#2b3350', '#12172a', .06); rr(x, -.4, -.12, .8, .16, .02); paint(x, '#ff5d5d'); }
    if (c === 7) { rr(x, -.72, .06, 1.44, .2, .1); paint(x, '#7a3410'); for (const s of [-1, 1]) { oval(x, s * .3, .12, .28, .24); paint(x, '#8fe7ff', '#b8480a', .1); oval(x, s * .3 - .08, .04, .08, .06); paint(x, '#fff'); } }
    x.restore();
  }
  function eyes(x, y, sp, mood, k = 1) {
    x.lineCap = 'round'; for (const s of [-1, 1]) {
      if (mood === 'joy') { x.beginPath(); x.arc(s * sp, y + .06, .14 * k, Math.PI * 1.08, Math.PI * 1.92); x.strokeStyle = '#26304a'; x.lineWidth = .085; x.stroke(); }
      else if (mood === 'blink') { x.beginPath(); x.moveTo(s * sp - .12, y); x.lineTo(s * sp + .12, y); x.strokeStyle = '#26304a'; x.lineWidth = .08; x.stroke(); }
      else { oval(x, s * sp, y, .125 * k, .165 * k); paint(x, '#222b42'); oval(x, s * sp - .035, y - .06, .05 * k, .055 * k); paint(x, '#fff'); }
      oval(x, s * (sp + .2), y + .25, .12, .075); paint(x, 'rgba(255,120,140,.5)');
    }
  }
  const beak = (x, y, k = 1) => { x.beginPath(); x.moveTo(-.19 * k, y - .03); x.quadraticCurveTo(0, y - .17 * k, .19 * k, y - .03); x.quadraticCurveTo(.06, y + .2 * k, 0, y + .2 * k); x.quadraticCurveTo(-.06, y + .2 * k, -.19 * k, y - .03); paint(x, '#ff9d2e', '#c9650c', .05); };
  // r 是身子半宽；mood: '' blink joy；pose: stand up slide
  function penguin(x, c, pose, mood) {
    const P = C[c]; x.save(); x.lineJoin = x.lineCap = 'round';
    if (pose === 'slide') {
      for (const s of [-1, 1]) { oval(x, s * .36, -1.02, .2, .27, s * .35); paint(x, '#ff9d2e', '#c9650c', .05); x.beginPath(); x.moveTo(s * .6, -.32); x.bezierCurveTo(s * 1.1, -.62, s * 1.34, -.62, s * 1.28, -.38); x.bezierCurveTo(s * 1.2, -.1, s * .9, .12, s * .62, .14); paint(x, P[2], P[3], .07); }
      const g = x.createRadialGradient(-.25, -.5, .1, 0, -.2, 1.1); g.addColorStop(0, P[1]); g.addColorStop(.45, P[0]); g.addColorStop(1, P[2]); oval(x, 0, -.28, .76, .84); paint(x, g, P[3], .08);
      const h = x.createRadialGradient(-.25, .1, .1, 0, .35, .95); h.addColorStop(0, P[1]); h.addColorStop(.5, P[0]); h.addColorStop(1, P[2]); oval(x, 0, .42, .8, .68); paint(x, h, P[3], .08);
      x.beginPath(); x.moveTo(0, .3); x.bezierCurveTo(.2, .05, .64, .12, .62, .5); x.bezierCurveTo(.6, .9, .3, 1, 0, 1); x.bezierCurveTo(-.3, 1, -.6, .9, -.62, .5); x.bezierCurveTo(-.64, .12, -.2, .05, 0, .3); paint(x, '#fff'); eyes(x, .5, .32, mood); beak(x, .7); hat(x, c, -.16, .92);
    } else {
      const up = pose === 'up'; for (const s of [-1, 1]) { oval(x, s * .36, 1.1, .29, .15); paint(x, '#ff9d2e', '#c9650c', .05); }
      for (const s of [-1, 1]) { x.save(); x.translate(s * .74, -.06); x.rotate(s * (up ? -2.2 : -.28)); x.beginPath(); x.moveTo(s * -.12, -.12); x.bezierCurveTo(s * .3, -.05, s * .3, .5, s * .08, .74); x.bezierCurveTo(s * -.1, .72, s * -.16, .3, s * -.12, -.12); paint(x, P[2], P[3], .07); x.restore(); }
      const g = x.createRadialGradient(-.3, -.7, .1, 0, 0, 1.35); g.addColorStop(0, P[1]); g.addColorStop(.4, P[0]); g.addColorStop(1, P[2]); egg(x); paint(x, g, P[3], .08);
      x.beginPath(); x.moveTo(0, -.62); x.bezierCurveTo(.16, -.94, .58, -.84, .58, -.42); x.bezierCurveTo(.58, -.12, .36, -.06, .42, .22); x.bezierCurveTo(.5, .6, .36, .9, 0, .9); x.bezierCurveTo(-.36, .9, -.5, .6, -.42, .22); x.bezierCurveTo(-.36, -.06, -.58, -.12, -.58, -.42); x.bezierCurveTo(-.58, -.84, -.16, -.94, 0, -.62); paint(x, '#fff'); 
      eyes(x, -.4, .3, mood); beak(x, -.17); hat(x, c, -1.12, .9);
    }
    x.restore();
  }
  function lump(x, blink) { // 盖着雪的企鹅，只露眼睛
    for (const s of [-1, 1]) { oval(x, s * .36, 1.1, .29, .15); paint(x, '#ff9d2e', '#c9650c', .05); }
    const g = x.createLinearGradient(0, -1.2, 0, 1.1); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#eef7ff'); g.addColorStop(1, '#b4d3ee'); egg(x); paint(x, g, '#7ea5c9', .08);
    oval(x, -.52, .74, .44, .34); paint(x, '#f7fbff'); oval(x, .46, .82, .5, .3); paint(x, '#eaf4fd'); eyes(x, -.5, .26, blink ? 'blink' : '', .8); beak(x, -.3, .8); x.beginPath(); x.moveTo(-.2, .2); x.bezierCurveTo(-.2, -.05, .24, -.06, .22, .2); x.bezierCurveTo(.2, .36, 0, .36, 0, .54); x.strokeStyle = '#6fa3cf'; x.lineWidth = .15; x.lineCap = 'round'; x.stroke(); oval(x, 0, .78, .09, .09); paint(x, '#6fa3cf');
  }
  // 画好一次存起来
  function sprites(mk, r, d) {
    const S = {}, W = Math.ceil(r * 3.1 * d), H = Math.ceil(r * 3.9 * d);
    return (c, pose, mood) => { const k = c + pose + mood; if (S[k]) return S[k]; const cv = mk(W, H), x = cv.getContext('2d'); x.translate(W / 2, H * .56); x.scale(r * d, r * d); if (c < 0) lump(x, mood === 'blink'); else penguin(x, c, pose, mood); S[k] = { cv, w: W / d, h: H / d, ax: W / d / 2, ay: H / d * .56 }; return S[k]; };
  }
  function pine(x, a, b, s, t) { x.save(); x.translate(a, b); x.scale(s, s); oval(x, 0, .06, .5, .12); paint(x, t.dark ? 'rgba(0,10,40,.25)' : 'rgba(40,90,140,.18)'); rr(x, -.09, -.25, .18, .32, .04); paint(x, '#7b5340'); for (let i = 0; i < 3; i++) { const y = -.2 - i * .36, w = .56 - i * .13; x.beginPath(); x.moveTo(0, y - .62); x.quadraticCurveTo(w * .4, y - .2, w, y); x.quadraticCurveTo(0, y + .16, -w, y); x.quadraticCurveTo(-w * .4, y - .2, 0, y - .62); paint(x, t.pine); x.beginPath(); x.moveTo(0, y - .62); x.quadraticCurveTo(w * .3, y - .3, w * .55, y - .2); x.quadraticCurveTo(w * .2, y - .22, 0, y - .1); x.quadraticCurveTo(-w * .2, y - .26, -w * .5, y - .18); x.quadraticCurveTo(-w * .25, y - .32, 0, y - .62); paint(x, t.hill); } x.restore(); }
  function ground(x, w, h, t, rnd) {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, t.top); g.addColorStop(1, t.low); x.fillStyle = g; x.fillRect(0, 0, w, h);
    if (t.dark) { for (let i = 0; i < 70; i++) { oval(x, rnd() * w, rnd() * h * .5, .5 + rnd(), .5 + rnd() * .8); paint(x, 'rgba(255,255,255,' + (.2 + rnd() * .5) + ')'); }
      for (let k = 0; k < 3; k++) { const y = h * (.06 + k * .06), a = x.createLinearGradient(0, y - 20, 0, y + h * .16); const hue = t === T[3] ? ['90,255,190', '90,220,255', '160,255,150'][k] : ['190,130,255', '255,130,210', '120,170,255'][k]; a.addColorStop(0, 'rgba(' + hue + ',0)'); a.addColorStop(.35, 'rgba(' + hue + ',.3)'); a.addColorStop(1, 'rgba(' + hue + ',0)'); x.beginPath(); x.moveTo(0, y); for (let i = 0; i <= 8; i++) x.lineTo(w * i / 8, y + Math.sin(i * 1.3 + k * 2) * 16); x.lineTo(w, y + h * .16); x.lineTo(0, y + h * .16); paint(x, a); } }
    for (let i = 0; i < 9; i++) { const y = h * (.13 + i * .115), a = x.createLinearGradient(0, y - 12, 0, y + h * .12), c = i % 2 ? t.hill : t.hill2; a.addColorStop(0, c); a.addColorStop(1, c + '00'); x.globalAlpha = t.dark ? .34 : .62; x.beginPath(); x.moveTo(-10, y + 20); const k = 1 + rnd(), p = rnd() * 6; for (let q = 0; q <= 12; q++) x.lineTo(w * q / 12, y + Math.sin(q * k * .7 + p) * 13); x.lineTo(w + 10, y + h * .13); x.lineTo(-10, y + h * .13); paint(x, a); x.globalAlpha = 1; }
    for (let i = 0; i < 90; i++) { const r = .6 + rnd() * 1.6; oval(x, rnd() * w, rnd() * h, r, r * .7); paint(x, t.dark ? 'rgba(255,255,255,.25)' : 'rgba(255,255,255,.8)'); }
  }
  // 冰台：w h 是台面，dir 是冰道在哪边
  function slab(x, w, h, t, c, dir, gate, cells) {
    const d = 8, r = 15; rr(x, 2, 7, w - 4, h + d, r); paint(x, t.dark ? 'rgba(0,8,40,.28)' : 'rgba(30,80,140,.2)'); rr(x, 0, 2, w, h + d - 4, r); paint(x, c >= 0 ? C[c][2] : t.side);
    const y = h * .5 - h * .2; rr(x, dir > 0 ? w - 12 : -gate, y + 4, gate + 12, h * .42 + d - 5, 5); paint(x, c >= 0 ? C[c][2] : t.side); rr(x, dir > 0 ? w - 12 : -gate, y, gate + 12, h * .42, 5); paint(x, c >= 0 ? C[c][1] : t.slab2);
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, c >= 0 ? '#fff' : t.slab); g.addColorStop(1, c >= 0 ? C[c][1] : t.slab2); rr(x, 0, 0, w, h, r); paint(x, g); rr(x, 1.5, 1.5, w - 3, h - 3, r - 1.5); paint(x, null, 'rgba(255,255,255,.95)', 2.4);
    if (cells) for (const [a, b, k] of cells) { oval(x, a, b, k * .4, k * .17); paint(x, c >= 0 ? 'rgba(255,255,255,.45)' : t.dark ? 'rgba(60,110,160,.2)' : 'rgba(70,140,200,.17)'); oval(x, a, b + 1.2, k * .4, k * .17); paint(x, null, 'rgba(255,255,255,.7)', 1); }
  }
  function iceBlock(x, w, h) { const g = x.createLinearGradient(0, 0, w * .6, h); g.addColorStop(0, 'rgba(205,240,255,.86)'); g.addColorStop(.5, 'rgba(120,195,240,.66)'); g.addColorStop(1, 'rgba(70,150,215,.8)'); rr(x, 0, 0, w, h, 14); paint(x, g, 'rgba(255,255,255,.95)', 2.5); x.save(); x.clip(); x.globalAlpha = .55; for (const [a, b] of [[.08, 10], [.3, 20], [.72, 9]]) { x.beginPath(); x.moveTo(w * a + h * .5, 0); x.lineTo(w * a + h * .5 + b, 0); x.lineTo(w * a + b, h); x.lineTo(w * a, h); paint(x, '#fff'); } x.restore(); }
  function mound(x, w, h, t, seed) { const g = x.createLinearGradient(0, -h, 0, h * .5); g.addColorStop(0, t.dark ? '#f2fbff' : '#ffffff'); g.addColorStop(1, t.dark ? t.hill2 : t.low); x.beginPath(); x.moveTo(-w / 2, h * .42); x.bezierCurveTo(-w * .56, -h * .2, -w * .34, -h * .5, -w * .22, -h * .6); x.bezierCurveTo(-w * .1, -h * (1.05 + seed * .1), w * .12, -h * 1.05, w * .22, -h * .62); x.bezierCurveTo(w * .4, -h * .5, w * .56, -h * .1, w / 2, h * .42); x.quadraticCurveTo(0, h * .62, -w / 2, h * .42); paint(x, g, 'rgba(255,255,255,.9)', 2); }
  const star = (x, a, b, r, f, s, w) => { x.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, k = i % 2 ? r * .5 : r; x.lineTo(a + Math.cos(q) * k, b + Math.sin(q) * k); } x.closePath(); x.lineJoin = 'round'; paint(x, f, s, w); };
  const heart = (x, a, b, r, f) => { x.beginPath(); x.moveTo(a, b + r * .8); x.bezierCurveTo(a - r * 1.5, b - r * .3, a - r * .7, b - r * 1.2, a, b - r * .4); x.bezierCurveTo(a + r * .7, b - r * 1.2, a + r * 1.5, b - r * .3, a, b + r * .8); paint(x, f); };
  const flake = (x, a, b, r, f, w = 2) => { x.beginPath(); for (let i = 0; i < 6; i++) { const q = i * Math.PI / 3, c = Math.cos(q), s = Math.sin(q); x.moveTo(a, b); x.lineTo(a + c * r, b + s * r); for (const k of [-.5, .5]) { x.moveTo(a + c * r * .6, b + s * r * .6); x.lineTo(a + c * r * .6 + Math.cos(q + k * 1.6) * r * .36, b + s * r * .6 + Math.sin(q + k * 1.6) * r * .36); } } x.lineCap = 'round'; paint(x, null, f, w); };
  G.Art = { C, T, TAU, oval, rr, paint, penguin, lump, sprites, pine, ground, slab, iceBlock, mound, star, heart, flake };
})(typeof window === 'undefined' ? module.exports : window);
