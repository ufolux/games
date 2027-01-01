// 几张主要画面拼成一张图
const { make, sheet } = require('./h.js'); const g = make(390, 844, 1.3), a = []; g.run(1.2); a.push(g.copy());
g.btn('start'); g.run(.8); a.push(g.copy()); g.app.begin(12, false); g.run(.5); g.bay(1); g.run(.35); g.bay(4); g.run(.3); g.bay(7); g.run(.5); a.push(g.copy()); g.app.begin(60, false); g.run(.4); for (const i of [0, 3, 9, 12, 14]) { g.bay(i); g.run(.33); } a.push(g.copy()); sheet(a, 'look');
