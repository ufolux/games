// Plays levels to the end twice: once by taking every hint, once with fingers. Run: node tests/levels-test.js [from] [to]
const { start } = require('./harness.js'), assert = require('assert'); const [from = 0, to = 60] = process.argv.slice(2).map(Number); let hints = 0, kinds = {};
for (let i = from; i < to; i++) {
  const look = i % 2 ? 'jelly' : 'reef', lang = i % 3 ? 'zh-CN' : 'en-US', g = start({ blank: true, lang, W: i % 4 ? 393 : 360, H: i % 4 ? 760 : 640, saved: { seen: true, look, at: i, lang: lang.slice(0, 2) } });
  g.btn('play'); g.run(50); const c = g.peek().cur; assert.equal(c.id, i);
  assert.equal(g.g.peek().cur.sol.length, c.n);
  for (let k = 0; !g.peek().cur.won; k++) {
    assert(k < 200, 'stuck ' + i); if (!g.peek().step) g.btn('hint'); g.run(40); const s = g.peek().step; assert(s, 'no step'); hints++; kinds[s.t] = (kinds[s.t] || 0) + 1;
    assert.notEqual(s.t, 'tell'); assert(!s.kill.some((j) => c.sol.includes(j)), 'hint crosses out an answer'); assert(s.put === undefined || c.sol.includes(s.put)); assert(!/undefined|null|NaN/.test(g.peek().speech), g.peek().speech);
    if (s.guide) { if (s.put !== undefined) g.seat(s.put); else s.kill.forEach((j) => g.cross(j)); } else g.btn('apply'); g.run(60);
  }
  g.run(4000); assert.equal(g.peek().sheet, 'win'); assert.equal(g.peek().sv.stars[i], 3); g.btn('again'); g.run(50);
  const d = g.peek().cur; assert(!d.won && d !== c);
  for (let r = 0; r < d.n && !d.won; r++) { const line = [...Array(d.n).keys()].map((q) => r * d.n + q), sit = line.find((j) => d.sol.includes(j)), runs = [line.filter((j) => j < sit), line.filter((j) => j > sit)]; for (const run of runs) if (run.length > 1) { g.down(...g.sq(run[0])); g.run(16); g.move(...g.sq(run[run.length - 1])); g.run(16); g.up(...g.sq(run[run.length - 1])); g.run(400); } else if (run.length) g.cross(run[0]); runs.flat().forEach((j) => assert(d.m[j] === 1 || d.m[j] === 2, `level ${i + 1} square ${j} is ${d.m[j]}, run ${runs.map((q) => q.join(' '))}, m ${d.m.join('')}`)); if (d.m[sit] !== 2) g.seat(sit); g.run(400); }
  assert(d.won, 'not won ' + i); g.run(4000); assert.equal(g.peek().sheet, 'win'); g.btn('next'); g.run(60); assert(i === 59 ? g.peek().screen === 'levels' : g.peek().cur.id === i + 1);
}
console.log(`levels ${from + 1}-${to}: won by hints (${hints} of them) and by hand`, JSON.stringify(kinds));
