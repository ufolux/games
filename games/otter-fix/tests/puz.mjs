import { createCanvas, fs } from './env.mjs'; import { makePuzzle } from '../game/js/puzzles.js';
const c = createCanvas(1440, 900), g = c.getContext('2d'); g.fillStyle = '#1f4f8f'; g.fillRect(0, 0, 1440, 900);
[['solder', 0], ['solder', 1], ['solder', 2], ['wires', 0], ['wires', 1], ['pipes', 0], ['pipes', 1]].forEach((q, i) => {
  const p = makePuzzle(q); for (let k = 0; k < 3; k++) p.hint(); for (let k = 0; k < 40; k++) p.tick(.05); p.draw(g, 10 + i % 4 * 360, 10 + (i >> 2) * 450, 340, 420, 1, { font: 'zh' });
  let n = 3; while (!p.solved && n < 99) { p.hint(); n++; } console.log(q, 'solved by hints', p.solved, n);
});
const p = makePuzzle(['solder', 1]); // 故意走死
p.visit(0); p.visit(1); p.visit(3); p.visit(0); p.visit(2); p.visit(4); p.visit(0); console.log('stuck', p.stuck); let n = 0; while (!p.solved && n++ < 60) p.hint(); console.log('recover', p.solved);
fs.writeFileSync('puz.png', c.toBuffer('image/png'));
