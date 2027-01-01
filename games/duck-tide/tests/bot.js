require(__dirname+'/../game/js/sim.js'); require(__dirname+'/../game/js/levels.js');
// 机器人：前线低于 guard 就补中路，否则去挖。react = 反应间隔秒，sloppy = 犯错概率
function play(lv, o, seed, log) {
  const S = DuckSim.create(DuckLevels[lv], seed), R = DuckSim.rng(seed * 97 + 5); let next = 0, tgt = 0, t0 = Date.now(), mx = 0;
  while (S.state === 'play' && S.t < 300) {
    if (S.t >= next) {
      next = S.t + o.react; const open = S.lanes.filter(l => l.open), foam = S.lanes.filter(l => l.foam);
      let worst = null, wf = 1e9; for (const l of open) { const f = S.openFront(l); if (f < wf) { wf = f; worst = l; } }
      let pick;
      if (wf < S.L * o.guard || !foam.length) pick = worst;
      else pick = foam.filter(l => l.gate.opened).sort((a, b) => b.gate.mul - a.gate.mul)[0] || foam.slice().sort((a, b) => o.greed ? b.gate.mul - a.gate.mul : a.gate.mul - b.gate.mul || a.i-b.i)[0];
      if (o.greedNext) { const c = foam.filter(l => !l.gate.opened).sort((a,b)=>a.gate.mul-b.gate.mul)[0]; if (c && wf > S.L + 6) pick = c; }
      if (R() < o.sloppy) pick = S.lanes[(R() * S.lanes.length) | 0];
      if (o.only === 'open') pick = worst;
      tgt = pick.foam ? (pick.ox0 + pick.ox1) / 2 : (pick.x0 + pick.x1) / 2;
    }
    S.boat.tx = tgt; S.step(); S.ev.length = 0; mx = Math.max(mx, S.n);
    if (log && S.tick % 60 === 0) console.log(S.t.toFixed(0).padStart(4), 'duck', S.ducks, 'crab', S.crabs, 'left', S.left(), 'front', S.front.toFixed(1), 'base', S.base, 'boat', S.boat.x.toFixed(1), 'gates', S.gates.map(g => g.count + '/' + g.queue + (g.opened ? '*' : '')).join(' '));
  }
  return { r: S.state, t: +S.t.toFixed(0), base: S.base, ms: ((Date.now() - t0) / (S.tick)).toFixed(2), mx, left: S.left() };
}
const P = { mid: { react: 1, guard: .7, sloppy: .15, greedNext: 1 }, good: { react: .3, guard: .95, sloppy: .03, greedNext: 1 }, ok: { react: .7, guard: .85, sloppy: .08, greedNext: 1 }, bad: { react: 1.5, guard: .4, sloppy: .4 }, greedy: { react: .5, guard: .2, sloppy: 0, greed: 1 }, open: { react: .5, guard: 9, sloppy: 0, only: 'open' } };
module.exports = { play, P };
if (require.main === module) { const [, , a, b, log] = process.argv; if (log) console.log(play(+a, P[b], 1, true)); else for (let l = 0; l < DuckLevels.length; l++) if (a === 'all' || +a === l) for (const k of b ? [b] : Object.keys(P)) console.log('L' + (l + 1), k, JSON.stringify(play(l, P[k], 1))); }
