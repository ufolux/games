// node tune.js 起 止 bots seeds
const { play, P } = require('./bot.js'); const [, , a, b, bots, seeds] = process.argv;
for (let l = +a; l <= +b; l++) { let out = 'L' + String(l + 1).padEnd(3); for (const k of bots.split(',')) { let w = 0, ts = [], bs = [], ls = []; for (let s = 1; s <= +seeds; s++) { const r = play(l, P[k], s); if (r.r === 'win') { w++; bs.push(r.base); } else ls.push(r.left); ts.push(r.t); } out += ` | ${k} ${w}/${seeds} t${ts.join(',')} b${bs.join(',')} x${ls.join(',')}`; } console.log(out); }
