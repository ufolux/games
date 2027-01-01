// 首页卡片的封面：node tools/make-cover.js
const fs = require('fs'), path = require('path'), { G } = require('../tests/h.js'), { createCanvas } = require('@napi-rs/canvas'), A = G.Art;
const c = createCanvas(480, 480), x = c.getContext('2d'); A.scenery(x, 480, 480, 120, 0);
const h = 150, L = 330, X = 62, row = (y, k, crew, up) => {
  x.save(); x.translate(X, y); A.hull(x, L, h, k < 0 ? null : A.KIND[k], true); crew.forEach((a, j) => { x.save(); x.translate(56 + j * 108, -30 - (up === j ? 34 : 0)); if (up === j) { A.ell(x, 0, 0, 62, 62); x.fillStyle = 'rgba(255,246,170,.95)'; x.fill(); x.strokeStyle = '#ffb01f'; x.lineWidth = 6; x.stroke(); } A.critter(x, a, 46, k >= 0 ? 1 : up === j ? 2 : 0); x.restore(); }); A.hull(x, L, h, k < 0 ? null : A.KIND[k], false);
  if (k >= 0) crew.forEach((_, j) => { x.save(); x.translate(86 + j * 108, 12); A.paddle(x, h, .35, A.KIND[k].l); x.restore(); }); x.restore(); };
row(190, 7, [7, 7, 7], -1); row(312, -1, [0, 0, 3], 2); row(434, -1, [3, 0, 3], 1);
fs.writeFileSync(path.join(__dirname, '../cover.webp'), c.toBuffer('image/webp', 88)); fs.writeFileSync(path.join(process.env.OUT || '.', 'cover.png'), c.toBuffer('image/png'));
