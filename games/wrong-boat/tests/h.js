// 在 node 里开一局：真的画、真的点。FONTS 是放字体的文件夹，OUT 是截图文件夹
const fs = require('fs'), path = require('path'), vm = require('vm'), { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const F = process.env.FONTS, OUT = process.env.OUT || '.', J = path.join(__dirname, '../game/js/');
if (F) { GlobalFonts.registerFromPath(path.join(F, 'LilitaOne-Regular.ttf'), 'Lilita One'); GlobalFonts.registerFromPath(path.join(F, 'ZCOOLKuaiLe-Regular.ttf'), 'ZCOOL KuaiLe'); }
const G = { console }; G.window = G; vm.createContext(G); for (const f of ['rules', 'levels', 'text', 'art', 'sound', 'app']) vm.runInContext(fs.readFileSync(J + f + '.js', 'utf8'), G, { filename: f + '.js' });
exports.G = G;
// PAINT=0 时用空画笔，只走流程，快很多，也不占内存
const blank = () => new Proxy({ measureText: t => ({ width: String(t).length * 12 }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) }, { get: (t, k) => k in t ? t[k] : () => {}, set: () => true });
const mk = (w, h) => process.env.PAINT === '0' ? { width: w, height: h, getContext: blank } : createCanvas(w, h);
exports.make = (w, h, d = 1, lang = 'zh', saved = null, pad = [0, 0], random) => {
  const c = mk(Math.round(w * d), Math.round(h * d)), log = []; let st = saved; const shared = [];
  const app = G.App.create({ ctx: c.getContext('2d'), mkCanvas: mk, store: { get: () => st, set: v => st = JSON.parse(JSON.stringify(v)) }, sound: { on: true, play(k) { log.push(k); }, wake() {} }, buzz() {}, lang, onLang() {}, share: (u, t, f) => { shared.push(u); f('copied'); }, random });
  app.resize(w, h, d, pad); app.tick(1 / 60); let id = 1;
  const o = { app, c, log, shared, get store() { return st; }, run(s) { for (let i = 0; i < Math.ceil(s * 60); i++) app.tick(1 / 60); },
    at(a, b) { id++; app.down(id, a, b); app.tick(1 / 60); app.up(id, a, b); app.tick(1 / 60); }, tap(k) { const b = app.btns.find(b => b.id === k); if (!b) throw new Error('no button ' + k + ' in ' + app.btns.map(b => b.id)); o.at(b.x + b.w / 2, b.y + b.h / 2); },
    seat(i, k = 0) { o.at(...app.seat(k, i)); }, drag(i, j, k = 0) { const p = app.seat(k, i), q = app.seat(k, j); id++; app.down(id, ...p); for (let z = 1; z <= 6; z++) { app.move(id, p[0] + (q[0] - p[0]) * z / 6, p[1] + (q[1] - p[1]) * z / 6); app.tick(1 / 60); } app.up(id, ...q); app.tick(1 / 60); },
    png(f) { fs.writeFileSync(path.join(OUT, f + '.png'), c.toBuffer('image/png')); }, copy() { const k = createCanvas(c.width, c.height); k.getContext('2d').drawImage(c, 0, 0); return k; } };
  return o;
};
exports.sheet = (cs, f) => { const o = createCanvas(cs.reduce((a, c) => a + c.width + 10, 0), Math.max(...cs.map(c => c.height))), x = o.getContext('2d'); let p = 0; for (const c of cs) { x.drawImage(c, p, 0); p += c.width + 10; } fs.writeFileSync(path.join(OUT, f + '.png'), o.toBuffer('image/png')); };
