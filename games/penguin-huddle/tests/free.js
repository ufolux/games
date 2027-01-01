// 滑不停前 40 题都出得来、走得通；一格都放不出来时会弹出堵住面板
const { App } = require('../game/js/app.js'), { Rules: R } = require('../game/js/rules.js'), { make } = require('./h.js'); let worst = 0;
for (let n = 1; n <= 40; n++) { const t = Date.now(), L = App.freeLevel(n); worst = Math.max(worst, Date.now() - t); if (!R.solve(R.settle(R.parse(L), 0), 60)) throw new Error('free ' + n); if (JSON.stringify(L) !== JSON.stringify(App.freeLevel(n))) throw new Error('not the same ' + n); }
const g = make(390, 844, .2); const Sim = require('../game/js/sim.js').Sim; g.app.begin(24, false, Sim.start({ c: 2, b: ['aaaabbbb', 'bbbbaaaa'] })); g.run(1.6);
if (g.app.play.panel !== 'stuck') throw new Error('no stuck panel'); g.btn('more'); g.run(.3); if (g.app.play.panel || Sim.room(g.app.play.S) !== 6) throw new Error('more'); g.btn('undo'); g.run(.5);
console.log('ok, slowest ms', worst, '');
