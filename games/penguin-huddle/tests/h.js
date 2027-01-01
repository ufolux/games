// 在 node 里画游戏。需要 npm 包 @napi-rs/canvas；FONTS 是字体所在文件夹，OUT 是截图输出文件夹
const fs = require('fs'), path = require('path'), { createCanvas, GlobalFonts } = require('@napi-rs/canvas'), { App } = require('../game/js/app.js'), F = process.env.FONTS, OUT = process.env.OUT || '.';
if (F) for (const f of fs.readdirSync(F)) { const n = /lilita/i.test(f) ? 'Lilita One' : /zcool/i.test(f) ? 'ZCOOL KuaiLe' : ''; if (n) GlobalFonts.registerFromPath(path.join(F, f), n); }
exports.createCanvas = createCanvas;
exports.make = (w, h, d, lang = 'zh', saved = null, pad = [0, 0]) => {
  const c = createCanvas(Math.round(w * d), Math.round(h * d)), sound = { on: true, log: [], play(k) { this.log.push(k); } }; let st = saved;
  const app = App.create({ ctx: c.getContext('2d'), mkCanvas: createCanvas, store: { get: () => st, set: v => st = JSON.parse(JSON.stringify(v)) }, sound, buzz() {}, lang, onLang() {} }); app.resize(w, h, d, pad); app.tick(1 / 60);
  const o = { app, sound, c, get store() { return st; }, run(s) { for (let i = 0; i < Math.ceil(s * 60); i++) app.tick(1 / 60); }, at(a, b) { app.down(a, b); app.tick(1 / 60); app.up(); app.tick(1 / 60); }, btn(id) { const b = app.btns.find(b => b.id === id); if (!b) throw new Error('no button ' + id + ' in ' + app.btns.map(b => b.id)); o.at(b.x + b.w / 2, b.y + b.h / 2); }, bay(i) { const L = app.play.L, B = L.bays[i]; o.at(B.x + L.sw / 2, B.y + L.sh / 2); }, copy() { const k = createCanvas(c.width, c.height); k.getContext('2d').drawImage(c, 0, 0); return k; } };
  return o;
};
exports.sheet = (cs, f) => { const h = Math.max(...cs.map(c => c.height)), w = cs.reduce((a, c) => a + c.width + 10, 0), o = createCanvas(w, h), x = o.getContext('2d'); let p = 0; for (const c of cs) { x.drawImage(c, p, 0); p += c.width + 10; } fs.writeFileSync(path.join(OUT, f + '.png'), o.toBuffer('image/png')); };
