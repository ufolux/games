// 出截图：主要画面
const { make, sheet } = require('./h.js'), now = () => new Date(2027, 0, 9, 12);
for (const lang of ['zh', 'en']) {
  const a = []; let g = make(390, 760, 1.5, lang, { help: 1, stars: { 1: 3, 2: 2, 3: 1 }, day: { 20270107: { t: 50, h: 0, on: 1 }, 20270108: { t: 70, h: 1, on: 1 } } }, [0, 0], now); a.push(g.copy());
  g.btn('daily'); a.push(g.copy()); g.btn('home'); g.btn('levels'); a.push(g.copy()); g.app.begin('L1'); g.run(1.5); a.push(g.copy()); g.app.begin('D20270109'); g.run(1.5); a.push(g.copy()); sheet(a, 'a-' + lang);
  const b = []; g.app.begin('L30'); const P = g.app.play; P.v.forEach((v, i) => { if (!v && i % 2) { g.cell(i); g.btn('k' + P.p.sol[i]); } }); const e = P.v.map((v, i) => v ? -1 : i).filter(i => i >= 0); g.cell(e[0]); g.btn('note'); g.btn('k2'); g.btn('k7'); g.btn('k8'); g.btn('note'); g.cell(e[1]); g.run(2); b.push(g.copy()); g.btn('hint'); g.run(.3); b.push(g.copy()); const wr = P.p.sol[e[1]] % 9 + 1; g.cell(e[1]); g.btn('k' + wr); g.run(.3); b.push(g.copy());
  g.app.begin('L48'); g.run(2); b.push(g.copy()); g.app.begin('L60'); g.run(2); b.push(g.copy()); sheet(b, 'b-' + lang);
  const c = []; g.app.begin('L2'); let Q = g.app.play; Q.v.forEach((v, i) => { if (!v) { g.cell(i); g.btn('k' + Q.p.sol[i]); } }); g.run(1.5); c.push(g.copy()); g.run(2); c.push(g.copy()); g.btn('home'); g.btn('help'); c.push(g.copy()); g.btn('ok'); g.app.begin('D20270109'); Q = g.app.play; Q.v.forEach((v, i) => { if (!v) { g.cell(i); g.btn('k' + Q.p.sol[i]); } }); g.run(3); c.push(g.copy()); sheet(c, 'c-' + lang);
}
const s = []; for (const [w, h] of [[320, 568], [844, 390], [768, 1024], [1280, 720]]) { const g = make(w, h, 1, 'zh', { help: 1 }, [0, 0], now); s.push(g.copy()); g.app.begin('L60'); g.run(2); s.push(g.copy()); } sheet(s, 'sizes');
const z = []; for (const [w, h] of [[667, 375], [844, 390]]) { const g = make(w, h, 1, 'en', { help: 1 }, [0, 0], now); g.btn('levels'); z.push(g.copy()); g.btn('home'); g.btn('daily'); z.push(g.copy()); g.btn('home'); g.btn('help'); z.push(g.copy()); } sheet(z, 'wide');
