// 五十关全用点和拖走到过关；顺带试撤回、提示、重来、点不动的、输掉再赛。node tests/play.js [从] [到]
const { make, G } = require('./h.js'), R = G.Rules, die = m => { throw new Error(m); }, size = [[360, 560], [390, 844], [412, 915], [768, 1024], [1180, 760]];
const plan = s => R.plan(s.B);
for (let i = +(process.argv[2] || 0); i < +(process.argv[3] || 50); i++) {
  const B0 = R.unpack(G.Levels[i]), b = R.best(B0), [w, h] = size[i % 5]; if (b.cost !== B0.par) die(`${i + 1} par ${B0.par} real ${b.cost}`); if (R.doneCount(B0)) die('already done ' + i); if (!R.best(B0, 300)) die('no plan');
  const a = make(w, h, 1, i % 2 ? 'en' : 'zh', null, i % 3 ? [0, 0] : [30, 20]); a.app.open.level(i); a.run(.1); const race = i % 5 === 4; let P = a.app.play, s = P.sides[0];
  if (race) { a.seat(0); if (s.sel >= 0) die('tap before go'); a.run(70); if (!a.app.state.over || a.app.state.over.win) die('rival did not win ' + i); a.tap('again'); a.run(2.2); P = a.app.play; s = P.sides[0]; if (P.phase !== 'go') die('count ' + P.phase); }
  else {
    const st = s.B.stuck.indexOf(true); if (st >= 0) { a.seat(st); if (s.sel >= 0) die('stuck moved'); }
    let p = plan(s)[0]; a.seat(p[0]); if (s.sel !== p[0]) die(`${i + 1} ${w}x${h} tap ${p[0]} sel ${s.sel}`); a.seat(p[0]); if (s.sel !== -1) die('deselect'); const c0 = s.B.cells.join(); a.seat(p[0]); a.seat(p[1]); if (s.swaps !== 1) die('swap'); a.tap('undo'); if (s.swaps || s.B.cells.join() !== c0) die('undo'); a.run(.5);
    if (i % 4 === 1) { a.tap('hint'); if (!s.hint) die('hint'); a.run(.3); } if (i % 4 === 2) { a.seat(p[0]); a.seat(p[1]); a.tap('reset'); P = a.app.play; s = P.sides[0]; if (s.swaps || s.B.cells.join() !== c0) die('reset'); }
  }
  let n = 0; for (const [u, v] of R.plan(s.B, Infinity)) { const before = s.swaps; if (n++ % 3 === 2) a.drag(u, v); else { a.seat(u); a.run(n % 2 ? .02 : .3); a.seat(v); } if (s.swaps !== before + 1) die(`${i + 1} ${w}x${h} step ${n} ${u} ${v}`); }
  if (!R.won(s.B) || P.phase !== 'end') die('not won'); if (s.swaps !== B0.par) die(`${i + 1} took ${s.swaps} par ${B0.par}`); a.run(3.5); const o = a.app.state.over; if (!o || !o.win) die('no card'); if (o.stars !== (s.hinted ? 2 : 3)) die('stars ' + o.stars); if (a.store.stars[i] !== o.stars) die('save');
  if (i < 49) { a.tap('next'); if (a.app.play.i !== i + 1) die('next'); } else { a.tap('next'); if (a.app.state.screen !== 'home') die('end'); } process.stdout.write(i + 1 + ' ');
}
console.log('\nok');
