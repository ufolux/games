// 全部画面都是代码画的：十种小动物、三位对手船长、龙舟、河面和五处风景
(function (G) {
  const TAU = Math.PI * 2;
  const KIND = [ // 主色、深色（描边）、浅色、船身
    { c: '#62cb4c', d: '#2c7a2b', l: '#c9f2a8', b: '#3fa53a' }, // 青蛙
    { c: '#ff9dbb', d: '#b84870', l: '#ffd3df', b: '#f0709a' }, // 小猪
    { c: '#ffd93b', d: '#b77a08', l: '#fff3a8', b: '#f2b90f' }, // 小鸡
    { c: '#ff9638', d: '#ad4d0c', l: '#ffdcae', b: '#f07a1c' }, // 橘猫
    { c: '#a8693c', d: '#5e3314', l: '#e8c195', b: '#8a5129' }, // 小熊
    { c: '#fffdf8', d: '#8e8296', l: '#ffc9d6', b: '#ece6ef' }, // 白兔
    { c: '#3c4b86', d: '#1c2550', l: '#f7f8ff', b: '#36457f' }, // 企鹅
    { c: '#ab72ea', d: '#5f2f9e', l: '#dcbcff', b: '#9458d8' }, // 章鱼
    { c: '#4fbdf5', d: '#1b6ba3', l: '#bfe9ff', b: '#2b9de0' }, // 小象
    { c: '#ef4a44', d: '#8f1a22', l: '#ffc46b', b: '#d93636' }, // 小龙
    { c: '#f6f4ee', d: '#77716a', l: '#ffb02e', b: '#d8d2c4' }, // 大鹅（对手）
    { c: '#9aa3ad', d: '#434a54', l: '#eef1f4', b: '#77818c' }, // 浣熊（对手）
    { c: '#b79ab4', d: '#654a64', l: '#e6cfe2', b: '#98779a' }, // 河马（对手）
  ];
  const ell = (x, a, b, rx, ry, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, TAU); };
  const fs = (x, f, s, w) => { if (f) { x.fillStyle = f; x.fill(); } if (s) { x.strokeStyle = s; x.lineWidth = w || .1; x.stroke(); } };
  function rr(x, a, b, w, h, r) { r = Math.min(r, w / 2, h / 2); x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
  function mix(a, b, t) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); }

  // 一只小动物，头的中心在原点，头半径约为 1。mood：0 平常 1 高兴 2 被拎起来 3 难过
  function critter(x, k, r, mood = 0) {
    const K = KIND[k], o = .09, ball = x.createRadialGradient(-.3, -.42, .1, 0, 0, 1.25); ball.addColorStop(0, mix(K.c, '#ffffff', .38)); ball.addColorStop(.55, K.c); ball.addColorStop(1, mix(K.c, K.d, .28));
    x.save(); x.scale(r, r); x.lineJoin = x.lineCap = 'round';
    const F = (f = ball, w = o) => fs(x, f, K.d, w);
    const two = f => { for (const s of [-1, 1]) { x.save(); x.scale(s, 1); f(s); x.restore(); } };
    // 身子
    x.beginPath(); x.moveTo(-.6, 1.5); x.quadraticCurveTo(-.84, .7, 0, .62); x.quadraticCurveTo(.84, .7, .6, 1.5); x.quadraticCurveTo(0, 1.64, -.6, 1.5); x.closePath(); F(k === 6 ? K.c : ball); ell(x, 0, 1.18, .36, .34); x.fillStyle = k === 6 ? K.l : mix(K.l, K.c, .25); x.fill();
    // 头后面的东西
    if (k === 1) two(() => { x.beginPath(); x.moveTo(.3, -.72); x.quadraticCurveTo(.62, -1.28, .98, -1); x.quadraticCurveTo(1.06, -.62, .78, -.4); F(); });
    if (k === 2) { x.beginPath(); x.moveTo(-.12, -.8); x.quadraticCurveTo(-.34, -1.28, -.02, -1.2); x.quadraticCurveTo(.1, -1.42, .2, -1.16); x.quadraticCurveTo(.46, -1.18, .16, -.8); F('#ff8a3a'); }
    if (k === 3 || k === 11) two(() => { x.beginPath(); x.moveTo(.16, -.84); x.lineTo(.8, -1.26); x.quadraticCurveTo(1, -.8, .88, -.34); x.closePath(); F(k === 11 ? K.d : ball); x.beginPath(); x.moveTo(.44, -.82); x.lineTo(.74, -1.02); x.lineTo(.8, -.58); x.closePath(); x.fillStyle = K.l; x.fill(); });
    if (k === 4) two(() => { ell(x, .7, -.74, .34, .34); F(); ell(x, .7, -.72, .18, .18); x.fillStyle = K.l; x.fill(); });
    if (k === 5) two(s => { x.save(); x.translate(.38, -.72); x.rotate(s > 0 ? .5 : .14); ell(x, 0, -.44, .23, .6); F(); ell(x, 0, -.42, .11, .42); x.fillStyle = K.l; x.fill(); x.restore(); });
    if (k === 7) two(() => { x.beginPath(); x.moveTo(.5, .5); x.bezierCurveTo(1.2, .5, 1.3, 1.1, .96, 1.2); x.bezierCurveTo(.9, .96, .8, .9, .4, 1); F(); });
    if (k === 8) two(() => { x.beginPath(); x.moveTo(.6, -.62); x.bezierCurveTo(1.15, -1.1, 1.62, -.5, 1.4, .05); x.bezierCurveTo(1.26, .44, .9, .5, .66, .36); F(); x.beginPath(); x.moveTo(.84, -.44); x.bezierCurveTo(1.12, -.68, 1.36, -.36, 1.24, .0); x.bezierCurveTo(1.16, .2, .98, .26, .84, .18); x.fillStyle = '#ffc2d4'; x.globalAlpha = .75; x.fill(); x.globalAlpha = 1; });
    if (k === 9) { two(() => { x.beginPath(); x.moveTo(.3, -.8); x.quadraticCurveTo(.34, -1.3, .7, -1.42); x.quadraticCurveTo(.62, -1.12, .68, -.66); F('#ffd257'); x.beginPath(); x.moveTo(.8, -.3); x.lineTo(1.28, -.42); x.lineTo(1.12, -.1); x.lineTo(1.3, .12); x.lineTo(.84, .22); F('#ffa63d'); }); }
    if (k === 12) two(() => { ell(x, .62, -.84, .23, .25); F(); ell(x, .62, -.8, .11, .12); x.fillStyle = '#ff9fb6'; x.fill(); });
    // 头
    if (k === 0) { x.beginPath(); x.ellipse(0, .08, 1.02, .84, 0, 0, TAU); F(); two(() => { ell(x, .5, -.66, .37, .37); F(); }); x.beginPath(); x.ellipse(0, .08, .98, .78, 0, 0, TAU); x.fillStyle = ball; x.fill(); }
    else if (k === 7) { ell(x, 0, -.1, .94, 1); F(); x.fillStyle = mix(K.c, '#ffffff', .4); for (const [a, b, s] of [[-.45, -.72, .12], [-.2, -.86, .07], [.5, -.66, .09]]) { ell(x, a, b, s, s * .8); x.fill(); } }
    else if (k === 10) { ell(x, 0, 0, .82, .9); F(); }
    else if (k === 12) { ell(x, 0, -.18, .8, .76); F(); ell(x, 0, .36, .96, .56); F(); }
    else { ell(x, 0, 0, .98, .9); F(); }
    // 花纹和口鼻
    const ink = '#2b2030', blush = 'rgba(255,90,110,.42)'; let ey = -.06, ex = .4, er = .145;
    if (k === 0) { ey = -.68; ex = .5; er = .17; two(() => { ell(x, .5, -.68, .25, .25); x.fillStyle = '#fff'; x.fill(); }); x.beginPath(); x.ellipse(0, .46, .62, .34, 0, 0, TAU); x.fillStyle = K.l; x.globalAlpha = .8; x.fill(); x.globalAlpha = 1; }
    if (k === 1) { ell(x, 0, .26, .36, .26); F('#ff7fa4', .07); two(() => { ell(x, .13, .26, .06, .09); x.fillStyle = K.d; x.fill(); }); }
    if (k === 2) { x.beginPath(); x.moveTo(-.24, .16); x.quadraticCurveTo(0, -.02, .24, .16); x.quadraticCurveTo(0, .5, -.24, .16); fs(x, '#ff8a2a', '#b3500c', .07); }
    if (k === 3) { x.strokeStyle = K.d; x.lineWidth = .1; x.beginPath(); x.moveTo(0, -.84); x.lineTo(0, -.52); x.moveTo(-.24, -.8); x.lineTo(-.2, -.58); x.moveTo(.24, -.8); x.lineTo(.2, -.58); x.stroke(); ell(x, 0, .36, .42, .28); x.fillStyle = '#fff3e0'; x.fill(); ell(x, 0, .2, .11, .08); x.fillStyle = '#e2506a'; x.fill(); x.lineWidth = .05; two(() => { x.beginPath(); x.moveTo(.6, .24); x.lineTo(1.1, .16); x.moveTo(.6, .36); x.lineTo(1.08, .42); x.stroke(); }); }
    if (k === 4) { ell(x, 0, .32, .44, .34); x.fillStyle = K.l; x.fill(); ell(x, 0, .16, .16, .11); x.fillStyle = '#3a1e0e'; x.fill(); }
    if (k === 5) { ell(x, 0, .18, .1, .075); x.fillStyle = '#f0668a'; x.fill(); }
    if (k === 6) { two(() => { ell(x, .34, .04, .42, .5); x.fillStyle = K.l; x.fill(); }); ell(x, 0, .42, .56, .36); x.fillStyle = K.l; x.fill(); x.beginPath(); x.moveTo(-.2, .16); x.quadraticCurveTo(0, .04, .2, .16); x.quadraticCurveTo(0, .46, -.2, .16); fs(x, '#ffb02e', '#b66a08', .06); }
    if (k === 8) { x.beginPath(); x.moveTo(-.2, .02); x.bezierCurveTo(-.24, .5, -.3, .86, .02, .92); x.bezierCurveTo(.36, .96, .46, .7, .36, .6); x.bezierCurveTo(.2, .72, .12, .6, .2, .02); F(mix(K.c, '#ffffff', .18), .07); }
    if (k === 9) { ell(x, 0, .34, .5, .32); F(K.l, .06); two(() => { ell(x, .15, .24, .05, .06); x.fillStyle = K.d; x.fill(); }); }
    if (k === 10) { x.beginPath(); x.moveTo(-.34, .12); x.quadraticCurveTo(0, -.14, .34, .12); x.quadraticCurveTo(.42, .5, 0, .58); x.quadraticCurveTo(-.42, .5, -.34, .12); fs(x, K.l, '#a8600c', .07); }
    if (k === 11) { two(() => { ell(x, .42, -.02, .36, .25, .35); x.fillStyle = K.d; x.fill(); }); ell(x, 0, .36, .36, .26); x.fillStyle = K.l; x.fill(); ell(x, 0, .2, .12, .09); x.fillStyle = '#20242a'; x.fill(); }
    if (k === 12) { ey = -.34; ex = .34; two(() => { ell(x, .34, .2, .08, .1); x.fillStyle = K.d; x.fill(); }); }
    // 眼睛
    const dark = k === 11 || (k === 6 && false);
    two(s => {
      if (mood === 1) { x.strokeStyle = dark ? '#fff' : ink; x.lineWidth = .11; x.beginPath(); x.arc(ex, ey + .07, er * 1.15, Math.PI * 1.08, Math.PI * 1.92); x.stroke(); }
      else { const e = mood === 2 ? er * 1.25 : er; if (dark) { ell(x, ex, ey, e * 1.25, e * 1.25); x.fillStyle = '#fff'; x.fill(); } ell(x, ex, ey, e, e * 1.12); x.fillStyle = ink; x.fill(); ell(x, ex - s * .05, ey - .06, e * .42, e * .42); x.fillStyle = '#fff'; x.fill(); }
      if (mood === 3) { x.strokeStyle = ink; x.lineWidth = .07; x.beginPath(); x.moveTo(ex - .16, ey - .26); x.lineTo(ex + .14, ey - .18); x.stroke(); }
      if (k !== 11 && k !== 10) { ell(x, .68, k === 12 ? -.02 : .2, .16, .1); x.fillStyle = blush; x.fill(); }
    });
    // 嘴
    const my = { 0: .34, 1: .62, 2: .48, 3: .4, 4: .36, 5: .32, 6: .46, 7: .28, 8: 9, 9: .46, 10: 9, 11: .42, 12: .52 }[k];
    if (my < 5) { x.strokeStyle = ink; x.lineWidth = .075; if (mood === 1 && k !== 1) { x.beginPath(); x.moveTo(-.2, my); x.quadraticCurveTo(0, my + .44, .2, my); x.closePath(); fs(x, '#d8394f', ink, .06); } else if (mood === 2 || k === 7) { ell(x, 0, my + .08, .1, .12); x.fillStyle = '#a82c48'; x.fill(); } else if (mood === 3) { x.beginPath(); x.arc(0, my + .2, .16, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); } else { const w = k === 0 ? .36 : .13; x.beginPath(); if (k === 3 || k === 4 || k === 5) { x.arc(-.12, my, .12, 0, Math.PI * .9); x.moveTo(.24, my); x.arc(.12, my, .12, 0, Math.PI * .9); } else x.arc(0, my - w * .5, w, .15 * Math.PI, .85 * Math.PI); x.stroke(); } }
    x.restore();
  }

  // 龙舟。原点在船尾甲板线，L 是甲板长，h 是一行的高度；back 只画船舱里面
  function hull(x, L, h, K, back) {
    const c = K ? K.b : '#c98d55', d = K ? K.d : '#6f3f1e', w = h * .045, top = h * .02, bot = h * .34;
    x.lineJoin = x.lineCap = 'round';
    if (back) { x.beginPath(); x.moveTo(-h * .1, -h * .05); x.quadraticCurveTo(L / 2, h * .07, L + h * .06, -h * .05); x.lineTo(L, h * .2); x.lineTo(0, h * .2); x.closePath(); x.fillStyle = mix(d, '#1a0f08', .35); x.fill(); return; }
    // 船尾翘起
    const g = x.createLinearGradient(0, 0, 0, bot); g.addColorStop(0, mix(c, '#ffffff', .28)); g.addColorStop(.4, c); g.addColorStop(1, mix(c, d, .55));
    const tail = () => { x.beginPath(); x.moveTo(h * .06, h * .1); x.bezierCurveTo(-h * .2, h * .04, -h * .38, -h * .12, -h * .36, -h * .4); x.bezierCurveTo(-h * .3, -h * .3, -h * .25, -h * .32, -h * .2, -h * .42); x.bezierCurveTo(-h * .2, -h * .22, -h * .06, -h * .08, h * .1, -h * .02); x.closePath(); };
    tail(); fs(x, g, d, w);
    x.beginPath(); x.moveTo(-h * .16, -h * .06); x.quadraticCurveTo(L / 2, h * .12, L + h * .1, -h * .06); x.bezierCurveTo(L + h * .04, bot * .8, L - h * .1, bot, L - h * .22, bot); x.lineTo(h * .14, bot); x.bezierCurveTo(0, bot, -h * .1, bot * .7, -h * .16, -h * .06); x.closePath(); fs(x, g, d, w);
    x.save(); x.clip(); // 船身的花边和波浪
    x.strokeStyle = K ? mix(K.l, '#ffffff', .3) : '#f3d8a4'; x.lineWidth = h * .05; x.beginPath(); x.moveTo(-h * .16, h * .03); x.quadraticCurveTo(L / 2, h * .205, L + h * .1, h * .03); x.stroke();
    x.globalAlpha = .55; x.lineWidth = h * .028; x.beginPath(); for (let a = 0; a < L; a += h * .24) { x.moveTo(a + h * .22, h * .27); x.arc(a + h * .11, h * .27, h * .11, 0, Math.PI, true); } x.stroke(); x.restore();
    // 龙头
    x.save(); x.translate(L + h * .1, -h * .05); const q = h * .5; x.scale(q, q); const lw = .09, mane = K ? mix(K.l, '#ffffff', .1) : '#e9b04a';
    x.beginPath(); x.moveTo(-.34, .14); x.bezierCurveTo(-.3, -.3, -.22, -.55, -.02, -.8); x.lineTo(-.34, -.86); x.lineTo(-.24, -.62); x.lineTo(-.5, -.56); x.lineTo(-.34, -.34); x.lineTo(-.58, -.22); x.lineTo(-.4, .1); x.closePath(); fs(x, mane, d, lw * .8); // 鬃毛
    x.beginPath(); x.moveTo(-.38, .2); x.bezierCurveTo(-.2, -.1, -.3, -.7, .02, -.94); x.bezierCurveTo(.2, -1.08, .42, -1, .5, -.86); x.bezierCurveTo(.66, -.84, .86, -.86, .94, -.7); x.bezierCurveTo(1, -.56, .9, -.48, .78, -.48); x.lineTo(.5, -.44); x.bezierCurveTo(.6, -.34, .74, -.34, .78, -.3); x.bezierCurveTo(.66, -.12, .4, -.16, .3, -.24); x.bezierCurveTo(.24, -.02, .2, .1, 0, .3); x.closePath();
    const hg = x.createLinearGradient(0, -1, 0, .3); hg.addColorStop(0, mix(c, '#ffffff', .3)); hg.addColorStop(1, c); fs(x, hg, d, lw);
    x.beginPath(); x.moveTo(.1, -.94); x.quadraticCurveTo(.02, -1.26, -.26, -1.3); x.quadraticCurveTo(-.1, -1.1, -.08, -.86); x.closePath(); fs(x, '#ffe08a', d, lw * .8);
    ell(x, .34, -.76, .13, .13); fs(x, '#fff', d, lw * .6); ell(x, .37, -.75, .06, .06); x.fillStyle = '#20141c'; x.fill(); ell(x, .84, -.68, .035, .035); x.fillStyle = d; x.fill();
    x.restore();
  }
  function paddle(x, h, a, c) { x.save(); x.rotate(a); x.lineCap = 'round'; x.strokeStyle = '#7a4a22'; x.lineWidth = h * .055; x.beginPath(); x.moveTo(0, -h * .16); x.lineTo(0, h * .26); x.stroke(); ell(x, 0, h * .34, h * .065, h * .13); fs(x, c, '#7a4a22', h * .025); x.restore(); }
  function anchor(x, r) { ell(x, 0, 0, r, r); fs(x, '#fff8e8', '#5a3a22', r * .18); x.strokeStyle = '#3c5c86'; x.lineWidth = r * .22; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, -r * .32); x.lineTo(0, r * .58); x.moveTo(-r * .3, -r * .08); x.lineTo(r * .3, -r * .08); x.moveTo(-r * .52, r * .2); x.quadraticCurveTo(-r * .4, r * .6, 0, r * .6); x.quadraticCurveTo(r * .4, r * .6, r * .52, r * .2); x.stroke(); ell(x, 0, -r * .46, r * .13, r * .13); x.stroke(); }

  // 五处风景：天、山、水
  const LAND = [
    { sky: ['#9fe3ff', '#e9fbe6'], far: '#a9dcb0', near: '#6fc07a', water: ['#57c9bd', '#2b9aa3'], foam: '#d6fff4', ink: '#1f5a5c', deco: 'lotus' },
    { sky: ['#ffc98f', '#fff0cf'], far: '#e8a987', near: '#c9785f', water: ['#59b4cf', '#2d7fae'], foam: '#e6f8ff', ink: '#5b2e2a', deco: 'maple' },
    { sky: ['#1d2260', '#6a4a9c'], far: '#3a3580', near: '#292662', water: ['#35509f', '#1c2c6c'], foam: '#a9c4ff', ink: '#ffe9b8', deco: 'lantern', night: true },
    { sky: ['#57c4ff', '#d5f6ff'], far: '#8fd6c9', near: '#4db8a4', water: ['#33b7e6', '#1478c4'], foam: '#dcfaff', ink: '#0f4c7c', deco: 'palm' },
    { sky: ['#c4d8f5', '#f8f4ff'], far: '#c7d3ee', near: '#a3b6de', water: ['#8ccbe6', '#4c93c4'], foam: '#ffffff', ink: '#2d4774', deco: 'ice' },
  ];
  function scenery(x, w, h, top, i) { // 整张背景，只在换大小或换地方时画一次
    const S = LAND[i], f = G.Rules.rng(i * 97 + 5); let g = x.createLinearGradient(0, 0, 0, top); g.addColorStop(0, S.sky[0]); g.addColorStop(1, S.sky[1]); x.fillStyle = g; x.fillRect(0, 0, w, top + 2);
    if (S.night) { x.fillStyle = '#fff'; for (let j = 0; j < w / 9; j++) { x.globalAlpha = .3 + f() * .6; ell(x, f() * w, f() * top * .7, .6 + f(), .6 + f()); x.fill(); } x.globalAlpha = 1; ell(x, w * .8, top * .3, top * .13, top * .13); x.fillStyle = '#fff3c4'; x.fill(); }
    else { x.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j < 3 + w / 320; j++) { const a = f() * w, b = top * (.12 + f() * .3), s = top * (.06 + f() * .05); for (const [p, q, r] of [[0, 0, 1.2], [1.3, -.5, 1.4], [2.6, 0, 1.1], [1.3, .3, 1.5]]) { ell(x, a + p * s, b + q * s, r * s * 1.1, r * s * .8); x.fill(); } } }
    const ridge = (base, amp, step, c) => { x.beginPath(); x.moveTo(-20, top + 2); let a = -20, b = base; x.lineTo(a, b); while (a < w + step) { const n = a + step * (.7 + f() * .6), m = base - amp * f(); x.quadraticCurveTo((a + n) / 2, Math.min(b, m) - amp * .8, n, m); a = n; b = m; } x.lineTo(w + step, top + 2); x.closePath(); x.fillStyle = c; x.fill(); };
    ridge(top * .78, top * .22, Math.max(90, w / 5), S.far); ridge(top * .95, top * .1, Math.max(60, w / 7), S.near);
    for (let j = 0; j < w / 64; j++) { const a = f() * w, b = top * (.9 + f() * .08), s = top * (.1 + f() * .07); deco(x, S.deco, a, b, s, f); }
    g = x.createLinearGradient(0, top, 0, h); g.addColorStop(0, S.water[0]); g.addColorStop(1, S.water[1]); x.fillStyle = g; x.fillRect(0, top, w, h - top);
    x.fillStyle = mix(S.near, '#000000', .18); x.globalAlpha = .35; x.beginPath(); x.moveTo(0, top); for (let a = 0; a <= w; a += 24) x.lineTo(a, top + 5 + Math.sin(a * .05 + i) * 3 + f() * 2); x.lineTo(w, top); x.fill();
    x.globalAlpha = .16; x.strokeStyle = S.foam; x.lineCap = 'round'; x.lineWidth = 3; for (let j = 0; j < (h - top) * w / 5200; j++) { const a = f() * w, b = top + 10 + f() * (h - top), s = 10 + f() * 22; x.beginPath(); x.moveTo(a - s, b); x.quadraticCurveTo(a - s / 2, b - 5, a, b); x.quadraticCurveTo(a + s / 2, b + 5, a + s, b); x.stroke(); } x.globalAlpha = 1;
  }
  function deco(x, t, a, b, s, f) {
    x.save(); x.translate(a, b); x.lineCap = 'round';
    if (t === 'lotus') { x.strokeStyle = '#3f8f4c'; x.lineWidth = s * .09; for (let j = -2; j <= 2; j++) { x.beginPath(); x.moveTo(j * s * .2, s * .3); x.quadraticCurveTo(j * s * .25, -s * .4, j * s * .42, -s * (.9 - Math.abs(j) * .15)); x.stroke(); } x.fillStyle = '#ff9fc0'; for (let j = -1; j <= 1; j++) { ell(x, j * s * .16, -s * .95, s * .13, s * .28, j * .5); x.fill(); } }
    else if (t === 'maple') { x.strokeStyle = '#7b4428'; x.lineWidth = s * .14; x.beginPath(); x.moveTo(0, s * .3); x.lineTo(0, -s * .6); x.stroke(); for (const [p, q, r, c] of [[0, -1.1, .6, '#f2663a'], [-.42, -.75, .42, '#ff8a3d'], [.42, -.78, .44, '#e04e35']]) { ell(x, p * s, q * s, r * s, r * s * .9); x.fillStyle = c; x.fill(); } }
    else if (t === 'lantern') { x.fillStyle = '#201c50'; x.fillRect(-s * .5, -s * .5, s, s * .8); x.beginPath(); x.moveTo(-s * .8, -s * .45); x.quadraticCurveTo(-s * .3, -s * .6, 0, -s); x.quadraticCurveTo(s * .3, -s * .6, s * .8, -s * .45); x.closePath(); x.fill(); x.fillStyle = '#ffcf5c'; x.fillRect(-s * .28, -s * .32, s * .2, s * .26); x.fillRect(s * .08, -s * .32, s * .2, s * .26); for (const q of [-.68, .68]) { ell(x, q * s, -s * .24, s * .11, s * .14); x.fillStyle = '#ff5a48'; x.fill(); } }
    else if (t === 'palm') { x.strokeStyle = '#9a6a3c'; x.lineWidth = s * .13; x.beginPath(); x.moveTo(0, s * .3); x.quadraticCurveTo(s * .1, -s * .5, s * .3, -s * 1.1); x.stroke(); x.strokeStyle = '#2e9a5c'; x.lineWidth = s * .16; for (let j = 0; j < 5; j++) { const q = Math.PI * (1.05 + j * .225); x.beginPath(); x.moveTo(s * .3, -s * 1.1); x.quadraticCurveTo(s * .3 + Math.cos(q) * s * .5, -s * 1.25 + Math.sin(q) * s * .35, s * .3 + Math.cos(q) * s * .8, -s * .95 + Math.sin(q) * s * .3); x.stroke(); } }
    else { for (const [p, q] of [[0, 1.25], [0, .85], [0, .5]]) { x.beginPath(); x.moveTo(p - s * (.7 - q * .35), -s * (q - .5)); x.lineTo(p, -s * (q + .15)); x.lineTo(p + s * (.7 - q * .35), -s * (q - .5)); x.closePath(); x.fillStyle = '#6c8fc4'; x.fill(); } x.beginPath(); x.moveTo(-s * .2, -s * 1.05); x.lineTo(0, -s * 1.4); x.lineTo(s * .2, -s * 1.05); x.fillStyle = '#fff'; x.fill(); }
    x.restore();
  }
  G.Art = { KIND, LAND, critter, hull, paddle, anchor, scenery, rr, ell, mix };
})(typeof window === 'undefined' ? module.exports : window);
