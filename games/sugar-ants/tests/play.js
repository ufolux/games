// 用真的界面逐关走到底。node play.js 从 到 [模式]；模式：plan 每次搬停了才点，点之前重新想；rush 手快不等；casual 随便点加用雨滴和加位子
const { make, J } = require('./h.js'), { plan, KEYS } = require(J + 'rules.js').Rules, { Levels } = require(J + 'levels.js'), a = +process.argv[2] || 1, b = +process.argv[3] || Levels.length, mode = process.argv[4] || 'plan'; FPS = +process.env.FPS || 30; let bad = 0; // FPS=20 当作慢手机
for (let i = a - 1; i < b; i++) {
  const o = make(390, 844, 1, 'zh', { lang: 'zh', sound: true, stars: {}, cur: i }, [47, 30], true); o.app.state.save.cur = i; o.tap('start'); const P = o.app.play, S = P.S; let way = plan(S, 24, 90), t = 0, peak = 0, used = 0, more = 0, worst = 0, gone = -1, still = 0, err = ''; if (!way) { console.log(i + 1, 'NO PLAN'); bad++; continue; }
  const sum = () => { const n = {}; S.squads.forEach(s => n[s.c] = (n[s.c] || 0) + s.n); P.ants.forEach(x => { if (!x.back) n[x.s.c] = (n[x.s.c] || 0) + 1; }); return KEYS.split('').every((_, c) => (n[c] || 0) === S.by[c].length); };
  while (o.app.state.over !== 'win' && t < 900) {
    const t0 = process.hrtime.bigint(); o.run(.1, FPS); worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 3e6); t += .1; peak = Math.max(peak, P.ants.length); if (!sum() || S.squads.some(s => s.n < 0)) { err = 'colour count'; break; }
    if (o.app.state.over === 'lose') { if (mode === 'casual' && P.extra < 2) { o.run(.6); o.tap('more'); more++; continue; } err = 'lost'; break; }
    const busy = S.squads.some(s => s.state === 'go') || P.big, idle = !P.ants.length && S.idle() && !busy;
    if (mode === 'casual') { if (P.big && P.big.t > .6) o.at(P.g.cx, P.g.tray.y + P.g.tray.s / 2); const d = P.drops.find(d => !d.fall && d.k >= 1); if (d && (P.drops.length === 4 || idle && S.stuck())) { o.at(d.x, d.y); used++; continue; } const m = S.moves(); if (!busy && m.length && Math.random() < .12) { const s = m.find(s => S.has(s.c)) || m[Math.random() * m.length | 0]; o.cart(s); } }
    else if (way.length && !busy && (mode === 'rush' ? idle || S.can(S.squads[way[0]]) : idle)) { if (mode === 'plan') { way = plan(S, 10, 90) || plan(S, 40, 90) || []; if (!way.length) { err = 'dead end'; break; } } const s = S.squads[way[0]]; if (S.can(s)) { o.cart(s); if (s.state === 'go') way.shift(); else { err = 'tap missed ' + s.id; break; } } else if (idle) { way = plan(S, 24, 90) || []; if (!way.length) { err = 'dead end'; break; } } }
    still = S.gone === gone ? still + .1 : 0; gone = S.gone; if (still > 40) { err = 'stalled'; break; }
  }
  const ok = o.app.state.over === 'win' && !S.left; if (!ok) bad++; console.log(String(i + 1).padStart(2), mode, ok ? 'ok' : 'FAIL ' + err, 'sec', t.toFixed(0), 'ants', peak, 'ms/frame', worst.toFixed(1), 'drops', used, 'seats', more, 'left', S.left);
}
console.log(bad ? bad + ' bad' : 'all good');
process.exit(bad ? 1 : 0);
