// 六件待修的旧物。坐标：x 向右，y 向上，z 朝着玩家
import { Build } from './geo.js';
const PI = Math.PI, H = PI / 2;
const PLA = { p: 1, r: .5 }, MET = { m: 1, r: .36 }, GLS = { r: .42 }, RUB = { r: .8 }, PCB = '#2468a8', GOLD = '#f0c060', DARK = '#35313d';
// 正面壳：开口朝后的壳，洞的左右不用自己反过来
const face = (b, w, h, r, d, z, o = {}) => b.at(0, 0, z, 0, PI, 0).tray(w, h, r, d, { ...o, holes: (o.holes || []).map(q => [-q[0], ...q.slice(1)]) }).at();
const chip = (b, x, y, w, h, z) => { b.style('#2b2a33', { r: .45 }).at(x, y, z).plate(w, h, .05, .22, { round: .03 }); b.style('#cfd3da', MET); for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) b.at(x + i * w * .3, y + s * (h / 2 + .06), z - .06).plate(w * .12, .14, .02, .06, { round: .01 }); b.at(); };
function pcb(b, w, h, r, z, holes) {
  b.style(PCB, { r: .5 }).at().plate(w, h, r, .14, { round: .03, z, holes }); b.style(GOLD, MET);
  for (let i = 0; i < 9; i++) { const x = ((i * 37 % 19) / 19 - .5) * w * .78, y = ((i * 53 % 23) / 23 - .5) * h * .8; b.at(x, y, z + .08).cyl(.085, .05, { round: .01, seg: 3 }); }
  b.style('#8fc6ee', { r: .5 }); for (let i = 0; i < 6; i++) b.at(-w * .36 + i * w * .07, -h * .1, z + .075).plate(.05, h * .5, .02, .02, { round: .005 }); b.at();
}
const cell = (b, x, y, z, l, r, col, rz = 0) => { const u = [Math.cos(rz), Math.sin(rz), 0], at = k => b.dir(x + u[0] * k, y + u[1] * k, z, ...u); b.style(col, { r: .4 }); at(0).cyl(r, l, { round: .08 }); b.style('#e8e4da', MET); at(l / 2 + .05).cyl(r * .45, .14, { round: .03 }); b.style('#fff3d6', { r: .5 }); at(-l * .2).ring(r + .015, r - .05, l * .22); b.at(); };
const mk = f => { const b = new Build(); f(b); return b; };

const console_ = () => ({
  id: 'console', color: '#ff8fb0', base: 'front', home: [.1, -.25, .06],
  parts: {
    front: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => {
      b.style('#f7ecd9', PLA); face(b, 5.4, 6.8, 1.5, .85, .8, { holes: [[0, 1.25, 3.5, 2.7, .35], [-1.35, -1.6, 1.25, 1.25, .25], [1.0, -1.95, .74], [1.85, -1.3, .74], [-.35, -2.85, .5, .2, .1], [.35, -2.85, .5, .2, .1]] });
      for (const s of [-1, 1]) b.at(s * 1.55, 3.35, .33, 0, 0, -s * .25).cyl(.62, .8, { round: .3, seg: 9 }); // 两只小圆耳朵
      b.style('#ffb8c6', { r: .6 }); for (const s of [-1, 1]) b.at(s * 1.57, 3.5, .74).cyl(.3, .06, { round: .03 });
      b.style('#d9c8ae', { r: .7 }); for (let i = 0; i < 4; i++) b.at(1.1 + i * .28, -2.75, .8, 0, 0, -.5).plate(.1, .6, .05, .05, { round: .02 }); }) },
    screen: { v: 1, tool: 'sponge', kind: 'dust', b: mk(b => {
      b.style('#4a4453', { r: .5 }).at(0, 1.25, .42).plate(3.9, 3.1, .3, .3, { round: .08 }); b.style('#20313a', GLS).at(0, 1.25, .6).plate(3.3, 2.5, .25, .1, { round: .04 });
      b.style('#9ff0d0', { r: .3, g: 1 }); for (const s of [-1, 1]) b.at(s * .6, 1.55, .66).plate(.34, .5, .15, .03, { round: .01 }); // 开机后的笑脸
      b.at(0, .88, .66).plate(1.0, .2, .1, .03, { round: .01 }); for (const s of [-1, 1]) b.at(s * .52, .98, .66, 0, 0, s * .75).plate(.42, .2, .1, .03, { round: .01 }); }) },
    keys: { v: 1, tool: 'blower', kind: 'dust', b: mk(b => {
      b.style('#8d8896', RUB).at(.15, -1.85, .36).plate(4.5, 2.4, .5, .22, { round: .06 }); b.style(DARK, { r: .5 }).at(-1.35, -1.6, .4).cross(1.14, .4, 0, .72);
      b.style('#ff6a5e', { r: .35 }).at(1.0, -1.95, .75).cyl(.33, .7, { round: .12 }); b.style('#ffc23e', { r: .35 }).at(1.85, -1.3, .75).cyl(.33, .7, { round: .12 });
      b.style('#6f6a7a', { r: .5 }); for (const s of [-1, 1]) b.at(s * .35, -2.85, .68).plate(.42, .15, .07, .4, { round: .04 }); }) },
    board: { puzzle: ['solder', 0], b: mk(b => { pcb(b, 4.5, 5.9, 1.1, -.42); chip(b, .6, 1.2, 1.5, 1.2, -.22); chip(b, -1.3, .9, .8, .8, -.22); cell(b, 0, -1.7, -.1, 2.8, .32, '#56b36b'); b.style('#ffd94a', { r: .4 }).at(-1.4, 2.1, -.2).cyl(.24, .35); b.at(-.8, 2.2, -.2).cyl(.24, .35); }) },
    back: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => { b.style('#f7ecd9', PLA).at(0, 0, -.8).tray(5.4, 6.8, 1.5, .75, { holes: [[-1.9, 2.3, .4], [1.9, 2.3, .4], [-1.9, -2.5, .4], [1.9, -2.5, .4]] }); b.style('#e3d3ba', { r: .6, p: 1 }); for (let i = 0; i < 5; i++) b.at(0, 1.6 - i * .32, -.82).plate(2.2, .13, .06, .06, { round: .02 }); }) },
  },
  tear: [
    { part: 'back', out: [0, 0, -3], pose: [.25, PI - .3, 0], screws: [[-1.9, 2.3, -.78, 0, -1], [1.9, 2.3, -.78, 0, -1], [-1.9, -2.5, -.78, 0, -1], [1.9, -2.5, -.78, 0, -1]] },
    { part: 'board', out: [0, 0, -3], pose: [.25, PI - .3, 0] },
    { part: 'keys', out: [0, 0, -3], pose: [.25, PI - .3, 0] },
    { part: 'screen', out: [0, 0, -3], pose: [.25, PI - .3, 0] }],
});

const camera_ = () => ({
  id: 'camera', color: '#7fd6c2', base: 'front', home: [.15, -.35, 0],
  parts: {
    lens: { tool: 'drill', kind: 'rust', b: mk(b => {
      b.style('#d8d4cc', MET).at(0, -.35, 1.45).ring(1.62, 1.1, .6, { b: .09, seg: 10 }); b.style('#3b3640', { r: .4 }).at(0, -.35, 1.5).ring(1.2, .7, .9, { b: .08, seg: 10 }); b.style('#b9c2cc', MET).at(0, -.35, 1.75).ring(.95, .74, .5, { seg: 10 });
      b.style('#1b2a48', GLS).at(0, -.35, 1.45).ball(.8, 1, 1, .45); b.style('#7cc4ff', { r: .2, g: .6 }).at(-.25, -.1, 1.79).ball(.13, 1, 1, .4); b.style('#5a5560', { r: .5 }).at(0, -.35, 1.1).cyl(1.25, .6, { seg: 10 }); }) },
    front: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => {
      b.style('#f4efe2', PLA); face(b, 6.6, 5.4, 1.15, 1.5, 1.15, { round: .45, holes: [[0, -.35, 2.66], [2.1, 1.65, 1.3, .9, .2], [-2.1, 1.65, 1.1, .75, .2]] });
      b.style('#4a4453', { r: .6 }).at(0, -2.25, 1.17).plate(4.2, .28, .12, .08, { round: .03 }); b.style('#ff7a59', { r: .4 }).at(-2.45, -.5, 1.2).cyl(.36, .3, { round: .12 }); b.style('#ffd24a', { r: .5, p: 0 }); for (let i = 0; i < 3; i++) b.at(2.35, -.1 - i * .38, 1.17).plate(.75, .2, .09, .06, { round: .02 }); }) },
    flash: { v: 1, tool: 'blower', kind: 'dust', b: mk(b => { b.style('#4f4a58', { r: .5 }).at(0, 1.65, .72).plate(6, 1.15, .25, .3, { round: .06 }); b.style('#fff6d8', { r: .25, g: 1 }).at(2.1, 1.65, .96).plate(1.18, .78, .14, .3, { round: .06 }); b.style('#cfd6dd', MET); for (let i = -2; i <= 2; i++) b.at(2.1 + i * .22, 1.65, 1.12).plate(.05, .7, .02, .03, { round: .01 }); b.style('#16222c', GLS).at(-2.1, 1.65, .95).plate(1.0, .65, .14, .3, { round: .06 }); }) },
    roller: { tool: 'drill', kind: 'rust', b: mk(b => { b.style('#c9ccd2', MET); for (const y of [-1.75, -2.25]) b.at(0, y, .1, 0, H, 0).cyl(.24, 5.2, { round: .05 }); b.style('#e0b050', MET).at(-2.72, -1.75, .1, 0, H, 0).gear(.42, 12, -.12, .12, .12); b.at(-2.72, -2.4, .1, 0, H, 0).gear(.32, 9, -.12, .12, .12); b.style('#8b8894', { m: .8, r: .4 }); for (const s of [-1, 1]) b.at(s * 2.45, -2, .1).plate(.16, 1.3, .06, .8, { round: .03 }); }) },
    board: { puzzle: ['wires', 0], b: mk(b => { pcb(b, 5.4, 2.9, .3, 0); b.at(0, 0, 0); chip(b, -1.3, .5, 1.3, 1, .2); chip(b, .3, .65, .8, .7, .2); cell(b, .9, -.75, .36, 2.8, .36, '#f08a3c'); b.style('#8d5bd0', { r: .4 }).at(1.9, .7, .3).cyl(.3, .5); b.style('#e8e4da', MET).at(-1.6, -.8, .2).plate(1.1, .6, .08, .2, { round: .04 }); }) },
    back: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => { b.style('#f4efe2', PLA).at(0, 0, -1.15).tray(6.6, 5.4, 1.15, .8, { round: .45, holes: [[-2.3, 1.72, .4], [2.3, 1.72, .4], [-2.3, -1.72, .4], [2.3, -1.72, .4]] }); b.style('#4a4453', { r: .5 }).at(0, .1, -1.17).plate(3.6, 3, .3, .1, { round: .04 }); }) },
  },
  tear: [
    { part: 'lens', out: [0, 0, 3.2], pose: [.2, -.35, 0], twist: -2.4 },
    { part: 'back', out: [0, 0, -3], pose: [.25, PI - .3, 0], screws: [[-2.3, 1.72, -1.13, 0, -1], [2.3, 1.72, -1.13, 0, -1], [-2.3, -1.72, -1.13, 0, -1], [2.3, -1.72, -1.13, 0, -1]] },
    { part: 'board', out: [0, 0, -3], pose: [.25, PI - .3, 0] },
    { part: 'roller', out: [0, 0, -3], pose: [.25, PI - .3, 0] },
    { part: 'flash', out: [0, 0, -3], pose: [.25, PI - .3, 0] }],
});

const radio_ = () => {
  const dots = [[0, 0]]; for (const [r, n] of [[.5, 6], [.92, 12], [1.27, 17]]) for (let i = 0; i < n; i++) dots.push([Math.cos(i / n * 2 * PI) * r, Math.sin(i / n * 2 * PI) * r]);
  return {
    id: 'radio', color: '#f2604c', base: 'shell', home: [.12, -.3, 0],
    parts: {
      grill: { v: 1, tool: 'drill', kind: 'rust', b: mk(b => { b.style('#d9b36a', MET).at(-1.65, -.15, 1.22).plate(3.1, 3.1, 1.55, .16, { round: .05, seg: 10, holes: dots.map(q => [q[0], q[1], .3]) }); b.style('#e8cf98', MET).ring(1.62, 1.42, .3, { seg: 10 }); }) },
      knobs: { v: 1, tool: 'blower', kind: 'dust', b: mk(b => { b.style('#5a5162', { r: .5 }).at(1.9, -1.15, .98).plate(2.7, 1.1, .5, .12, { round: .04 }); for (const s of [-1, 1]) { b.style('#fff1d8', { r: .4 }).at(1.9 + s * .68, -1.15, 1.25).cyl(.48, .5, { round: .1, seg: 9 }); b.style('#ff9a3e', { r: .4 }).at(1.9 + s * .68, -.95, 1.52).plate(.1, .36, .05, .05, { round: .02 }); } }) },
      antenna: { tool: 'drill', kind: 'rust', b: mk(b => { b.style('#cdd3da', MET); b.at(-1.5, 3.0, -.5, 0, 0, -1.28).lathe([[0, -.3], [.24, -.3], [.24, .5], [.17, .55], [.17, 2.4], [.12, 2.45], [.12, 4.3], [0, 4.3]], 14); b.at(-1.5 + Math.sin(1.28) * 4.4, 3.0 + Math.cos(1.28) * 4.4, -.5).ball(.24); b.style('#8b8894', { m: .8, r: .4 }).at(-1.7, 2.72, -.5).plate(.9, .8, .2, .6, { round: .08 }); }) },
      shell: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => {
        b.style('#f6e6c8', PLA); face(b, 7.2, 5, 1.25, 1.7, 1.15, { round: .5, holes: [[-1.65, -.15, 2.7], [1.9, .95, 2.4, 1.1, .25], [1.22, -1.15, .5], [2.58, -1.15, .5]] });
        b.style('#c98a4b', { r: .6 }); for (const s of [-1, 1]) b.at(s * 2.3, -2.55, .2).plate(.9, .35, .15, 1.2, { round: .08 }); }) },
      dial: { v: 1, tool: 'sponge', kind: 'dust', b: mk(b => { b.style('#4a4453', { r: .5 }).at(1.9, .95, .78).plate(2.8, 1.5, .25, .2, { round: .05 }); b.style('#ffe9b0', { r: .3, g: .8 }).at(1.9, .95, .92).plate(2.3, 1.0, .2, .12, { round: .03 }); b.style('#7a5a3c', { r: .5 }); for (let i = 0; i < 9; i++) b.at(1.0 + i * .225, 1.12, .99).plate(.045, i % 4 ? .24 : .42, .01, .03, { round: .005 }); b.style('#ff4f3e', { r: .4, g: .6 }).at(2.2, .9, 1).plate(.07, .8, .02, .05, { round: .01 }); }) },
      board: { puzzle: ['pipes', 0], b: mk(b => { pcb(b, 6, 3.7, .5, -.1); chip(b, 1.6, .7, 1.4, 1, .1); cell(b, 1.3, -1.0, .2, 2.5, .36, '#4aa3df'); b.style('#8b8894', { m: .8, r: .4 }).at(-1.65, -.15, .3).cyl(1.1, .5, { seg: 10 }); b.style('#4a4453', RUB).at(-1.65, -.15, .6).cyl(1.3, .2, { seg: 10 }); b.style('#2f2b36', RUB).at(-1.65, -.15, .7).ball(.5, 1, 1, .4); }) },
      back: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => { b.style('#f6e6c8', PLA).at(0, 0, -1.15).tray(7.2, 5, 1.25, .6, { round: .4, holes: [[-2.6, 1.5, .4], [2.6, 1.5, .4], [0, -1.7, .4], ...[-1, 0, 1].map(i => [i * 1.1, .8, .8, .2, .1]), ...[-1, 0, 1].map(i => [i * 1.1, .3, .8, .2, .1])] }); }) },
    },
    tear: [
      { part: 'antenna', out: [0, 2.6, .6], pose: [.15, -.3, 0] },
      { part: 'grill', out: [0, 0, 3], pose: [.15, .3, 0] },
      { part: 'back', out: [0, 0, -3], pose: [.25, PI - .3, 0], screws: [[-2.6, 1.5, -1.13, 0, -1], [2.6, 1.5, -1.13, 0, -1], [0, -1.7, -1.13, 0, -1]] },
      { part: 'board', out: [0, 0, -3], pose: [.25, PI - .3, 0] },
      { part: 'knobs', out: [0, 0, -3], pose: [.25, PI - .3, 0] },
      { part: 'dial', out: [0, 0, -3], pose: [.25, PI - .3, 0] }],
  };
};

const clock_ = () => ({
  id: 'clock', color: '#ffc93c', base: 'body', home: [.1, -.3, 0],
  parts: {
    bells: { tool: 'drill', kind: 'rust', b: mk(b => {
      b.style('#e6b652', MET); for (const s of [-1, 1]) { b.at(s * 1.7, 2.75, 0, 0, 0, -s * .55).lathe([[0, 1.05], [.3, 1.02], [.75, .8], [1.05, .4], [1.15, 0], [1.05, 0], [.9, .38], [.6, .7], [0, .88]], 26); b.style('#f3d58a', MET).at(s * 2.29, 3.72, 0).ball(.2); b.style('#9a9aa6', MET).at(s * 1.6, 2.58, 0, 0, 0, -s * .55).lathe([[0, -.1], [.12, -.1], [.12, .9], [0, .9]], 10); b.style('#e6b652', MET); }
      b.style('#b9bfc8', MET).at().tube([[-1.5, 3.7, 0], [-1.1, 4.5, 0], [0, 4.85, 0], [1.1, 4.5, 0], [1.5, 3.7, 0]], .13); b.at(0, 3.25, 0).lathe([[0, -.5], [.09, -.5], [.09, .45], [0, .45]], 8); b.at(0, 3.75, 0, 0, 0, H).cyl(.24, .5, { round: .06 }).at(0, 2.62, 0).plate(2.6, .24, .1, .5, { round: .06 }); }) },
    bezel: { tool: 'drill', kind: 'rust', b: mk(b => { b.style('#e2dccf', MET).at(0, 0, .95).ring(3.0, 2.45, .5, { b: .14, seg: 12 }); }) },
    dial: { v: 1, tool: 'sponge', kind: 'dust', b: mk(b => {
      b.style('#fff6e2', { r: .5, g: .25 }).at(0, 0, .5).cyl(2.5, .14, { round: .04, seg: 12 }); b.style('#5b4636', { r: .5 }); for (let i = 0; i < 12; i++) { const a = i * PI / 6, l = i % 3 ? .26 : .5; b.at(Math.cos(a) * 2.05, Math.sin(a) * 2.05, .6, 0, 0, a).plate(l, i % 3 ? .1 : .18, .04, .06, { round: .02 }); }
      b.style('#3d3340', { r: .4 }).at(0, 0, .68, 0, 0, .9).prism([[-.3, -.1], [1.1, -.05], [1.3, 0], [1.1, .05], [-.3, .1]], 0, .07); b.at(0, 0, .78, 0, 0, 2.25).prism([[-.35, -.07], [1.6, -.04], [1.8, 0], [1.6, .04], [-.35, .07]], 0, .07); b.style('#ff5d4a', { r: .35 }).at(0, 0, .82).cyl(.17, .22); b.style('#ff9d8a', { r: .5 }); for (const s of [-1, 1]) b.at(s * .85, -.75, .58).cyl(.28, .04, { round: .01 }); }) },
    gears: { puzzle: ['pipes', 1], b: mk(b => { b.style('#a67c34', { m: .75, r: .62 }).at(0, 0, -.25).plate(3.9, 3.9, 1.3, .16, { round: .04 }); b.style('#f0c766', MET).at(-.75, .55, 0).gear(1.05, 18, -.1, .1); b.style('#d9dde2', MET).at(.75, .75, .08).gear(.62, 11, -.1, .1, .16); b.style('#e59a5a', MET).at(.55, -.75, 0).gear(.95, 16, -.1, .1); b.style('#d9dde2', MET).at(-.95, -.95, .06).gear(.55, 10, -.1, .1, .16); b.style('#8e5a2e', MET); for (const [x, y] of [[-.75, .55], [.75, .75], [.55, -.75], [-.95, -.95]]) b.at(x, y, .18).cyl(.16, .2); b.style(PCB, { r: .5 }).at(0, -1.62, -.05).plate(2.1, .55, .1, .14, { round: .03 }); }) },
    body: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => {
      b.style('#f1e9da', PLA).at(0, 0, -1.15).tray(6.3, 6.3, 3.15, 2.1, { round: .7, wall: .3, seg: 12 }); for (const s of [-1, 1]) b.at(s * 1.9, -3.0, -.1, 0, 0, s * .5).lathe([[0, -.75], [.25, -.75], [.38, -.55], [.3, -.2], [.42, .3], [0, .3]], 16);
      b.style('#c9ccd2', MET).at(.0, .9, -1.25).cyl(.5, .3, { round: .06 }); b.at(-.9, -.8, -1.25).cyl(.34, .3, { round: .06 }); b.at(.9, -.8, -1.25).cyl(.34, .3, { round: .06 }); }) },
  },
  tear: [
    { part: 'bells', out: [0, 3, 1], pose: [.2, -.3, 0], screws: [[-.95, 2.62, .27, 0, 1], [.95, 2.62, .27, 0, 1]] },
    { part: 'bezel', out: [0, 0, 3], pose: [.15, .3, 0], twist: 1.6 },
    { part: 'dial', out: [0, 0, 3], pose: [.25, .3, 0] },
    { part: 'gears', out: [0, 0, 3], pose: [.25, .3, 0], screws: [[-1.55, 1.55, -.14, 0, 1], [1.55, 1.55, -.14, 0, 1]] }],
});

const robot_ = () => ({
  id: 'robot', color: '#62b6f0', base: 'body', home: [.1, -.35, 0],
  parts: {
    head: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => {
      b.style('#eef0ea', PLA).at(0, 2.75, 0).plate(4.4, 2.7, .95, 2.3, { round: .55 }); b.style('#25323f', GLS).at(0, 2.7, 1.14).plate(3.3, 1.7, .6, .14, { round: .05 });
      b.style('#8dffe0', { r: .3, g: 1 }); for (const s of [-1, 1]) b.at(s * .72, 2.78, 1.22).plate(.4, .62, .2, .05, { round: .02 }); b.at(0, 2.3, 1.22).plate(.5, .12, .06, .05, { round: .02 });
      b.style('#b9bfc8', MET).at(0, 4.35, 0).lathe([[0, -.35], [.1, -.35], [.1, .4], [0, .4]], 10); b.style('#ff7a59', { r: .35, g: .7 }).at(0, 4.85, 0).ball(.28); b.style('#ffc93c', { r: .4 }); for (const s of [-1, 1]) b.at(s * 2.25, 2.75, 0, 0, H, 0).cyl(.55, .3, { round: .1 }); }) },
    arms: { tool: 'drill', kind: 'rust', b: mk(b => { for (const s of [-1, 1]) { b.style('#c2c8d0', MET).at(s * 2.45, .55, 0).ball(.52); b.at().tube([[s * 2.5, .5, 0], [s * 3.1, -.1, .15], [s * 3.0, -1.0, .5]].map(q => q), .24); b.style('#ffc93c', { m: .7, r: .35 }).at(s * 3.0, -1.35, .62, .5, 0, 0).ring(.5, .24, .42, { seg: 7 }); } b.style('#8b8894', MET).at(0, .55, -.1, 0, H, 0).cyl(.16, 4.6); }) },
    door: { v: 1, tool: 'sponge', kind: 'dust', b: mk(b => { b.style('#ffe3b8', { r: .5 }).at(0, -.35, 1.06).plate(3.55, 2.95, .5, .2, { round: .07, holes: [[0, 0, 1.3]] }); b.style('#ff9a3e', { r: .4 }).ring(.86, .64, .34, { seg: 9 }); }) },
    core: { puzzle: ['solder', 1], b: mk(b => { pcb(b, 2.9, 2.3, .3, .1); b.style('#ff6a7a', { r: .25, g: 1 }).at(0, -.02, .55).cyl(.55, .7, { round: .2 }); b.style('#d9dde2', MET).at(0, -.02, .3).ring(.78, .5, .3); cell(b, -1.02, 0, .35, 1.7, .26, '#56b36b', H); cell(b, 1.02, 0, .35, 1.7, .26, '#4aa3df', H); }) },
    tracks: { tool: 'blower', kind: 'mud', b: mk(b => { for (const s of [-1, 1]) { b.style('#4b4652', RUB).at(s * 1.65, -2.95, 0, 0, H, 0).plate(3.4, 1.5, .75, 1.0, { round: .1 }); for (let i = -3; i <= 3; i++) for (const y of [-.77, .77]) b.at(s * 1.65, -2.95 + y, i * .36, 0, H, 0).plate(.2, .14, .04, .95, { round: .03 }); b.style('#ffc93c', { r: .4 }); for (const z of [-.85, 0, .85]) b.at(s * 2.17, -2.95, z, 0, H, 0).cyl(.38, .12, { round: .04 }); } b.style('#8b8894', { m: .7, r: .4 }).at(0, -2.75, 0).plate(2.6, .5, .2, 1.6, { round: .1 }); }) },
    body: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => { b.style('#eef0ea', PLA).at(0, -.35, -1.05).tray(4.5, 3.9, .9, 2.1, { round: .5, wall: .55, floor: .3 }); b.style('#b9bfc8', MET).at(0, 1.5, 0, H, 0, 0).cyl(.55, .5); }) },
  },
  tear: [
    { part: 'head', out: [0, 3.2, 1], pose: [.15, -.35, 0], twistY: 1.6 },
    { part: 'arms', out: [0, 1.5, 3], pose: [.15, .3, 0] },
    { part: 'door', out: [0, 0, 3], pose: [.15, .3, 0], screws: [[-1.42, .77, 1.17, 0, 1], [1.42, .77, 1.17, 0, 1], [-1.42, -1.47, 1.17, 0, 1], [1.42, -1.47, 1.17, 0, 1]] },
    { part: 'core', out: [0, 0, 3], pose: [.15, .3, 0] },
    { part: 'tracks', out: [0, -3, .8], pose: [.1, .35, 0] }],
});

const buds_ = () => {
  const bud = s => mk(b => { b.style('#fbf3e4', PLA).at(s * 1.45, 1.35, .1).ball(.86, 1, .95, .95); b.at(s * 1.45, .2, .0).lathe([[0, -1.15], [.28, -1.1], [.36, -.9], [.36, .6], [.3, .8], [0, .9]], 18); b.style('#6a6472', RUB).at(s * .72, 1.5, .35, 0, -s * 1.1, 0).cyl(.42, .5, { r2: .32, round: .12 }); b.style('#3a3540', { r: .5 }).at(s * 1.6, 1.6, .9, .1, s * .2, 0).cyl(.24, .08, { round: .03 }); b.style('#9dffb8', { r: .3, g: 1 }).at(s * 1.45, 2.05, .62).ball(.09); b.style('#e0b050', MET).at(s * 1.45, -.98, 0, H, 0, 0).cyl(.24, .12); });
  return {
    id: 'buds', color: '#b79cf2', base: 'body', home: [.22, -.3, 0],
    parts: {
      lid: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => { b.style('#fbf3e4', PLA).at(0, 2.55, 0, H, 0, 0).tray(6.4, 3, 1.5, 1.75, { round: .85, wall: .22, seg: 9 }); b.style('#cfd3da', MET).at(0, .95, -1.5).plate(1.9, .3, .1, .16, { round: .04 }); }) },
      budL: { tool: 'blower', kind: 'dust', b: bud(-1) }, budR: { tool: 'blower', kind: 'dust', puzzle: ['wires', 1], b: bud(1) },
      plate: { tool: 'drill', kind: 'rust', b: mk(b => { b.style('#4a4756', { m: .4, r: .4 }).at(0, .42, 0, -H, 0, 0).plate(5.85, 2.45, 1.22, .22, { round: .05, holes: [[-1.45, 0, 1.0], [1.45, 0, 1.0]] }); b.style('#7d7990', { m: .7, r: .35 }); for (const s of [-1, 1]) b.at(s * 1.45, .55, 0, -H, 0, 0).ring(.68, .5, .18); for (const s of [-1, 1]) b.at(s * 1.45, -.2, 0, -H, 0, 0).ring(.56, .48, 1.1, { b: .02 }); }) },
      board: { puzzle: ['solder', 2], b: mk(b => { b.at(); const c = new Build(); pcb(c, 4.9, 1.9, .9, 0); chip(c, -1.2, .1, .9, .8, .2); cell(c, 1.0, 0, .36, 1.9, .36, '#4aa3df'); // 转到平躺
        b.p = c.p.map((v, i, a) => i % 3 === 0 ? v : i % 3 === 1 ? a[i + 1] - 1.55 : -a[i - 1]); b.n = c.n.map((v, i, a) => i % 3 === 0 ? v : i % 3 === 1 ? a[i + 1] : -a[i - 1]); b.c = c.c; b.m = c.m; }) },
      body: { tool: 'sponge', kind: 'mud', paint: 1, b: mk(b => { b.style('#fbf3e4', PLA).at(0, -2.55, 0, -H, 0, 0).tray(6.4, 3, 1.5, 3.3, { round: .85, wall: .22, seg: 9 }); b.style('#cfd3da', MET).at(0, .55, -1.5).plate(1.9, .3, .1, .16, { round: .04 }); b.style('#9dffb8', { r: .3, g: 1 }).at(0, -.3, 1.5).ball(.13, 1, 1, .5); }) },
    },
    tear: [
      { part: 'lid', out: [0, 3, 1], pose: [.5, -.35, 0] },
      { part: 'budL', out: [-1, 3, .5], pose: [.9, -.3, .1] }, { part: 'budR', out: [1, 3, .5], pose: [.9, -.3, .1] },
      { part: 'plate', out: [0, 3, .5], pose: [1.0, -.3, .1], screws: [[-2.55, .54, 0, 1, 0], [2.55, .54, 0, 1, 0], [0, .54, .8, 1, 0], [0, .54, -.8, 1, 0]] },
      { part: 'board', out: [0, 3, .5], pose: [1.0, -.3, .1] }],
  };
};

export const DEVICES = [console_, camera_, radio_, clock_, robot_, buds_];
// 螺丝：头朝 +z
export const screwGeo = () => mk(b => { b.style('#d5d8de', MET).at(0, 0, .03).cyl(.19, .1, { round: .04, seg: 4 }); b.style('#4a4652', { r: .6 }).at(0, 0, .085).cross(.26, .07, 0, .012); b.style('#a9adb6', MET).at(0, 0, -.25).cyl(.09, .5, { round: .03, seg: 3 }); }).done().geo;
// 工具
export const TOOLS = {
  sponge: () => mk(b => { b.style('#3fa79a', { r: .9 }).at(0, 0, .14).plate(2.1, 1.35, .25, .28, { round: .1 }); b.style('#ffd257', { r: .9 }).at(0, 0, .58).plate(2.1, 1.35, .28, .62, { round: .17 }); b.style('#e3ac2f', { r: 1 }); for (let i = 0; i < 11; i++) b.at(-.85 + i * .17, (i * 7 % 5) * .2 - .4, .885).cyl(.07, .03, { round: .01, seg: 2 }); }).done().geo,
  drill: () => mk(b => { b.style('#8a5f3a', { r: .9 }).at(0, 0, .2).cyl(.5, .4, { r2: .34, round: .05 }); b.style('#cdd3da', MET).at(0, 0, .6).cyl(.16, .6); b.style('#3f9fb5', { r: .4 }).at(0, 0, 1.75).cyl(.48, 1.8, { r2: .58, round: .16 }); b.style('#ffd257', { r: .4 }).at(0, 0, 2.35).ring(.64, .5, .2); b.style('#3f9fb5', { r: .4 }).at(0, -.75, 2.3, .95, 0, 0).cyl(.36, 1.5, { round: .14 }); b.style('#ff8a4c', { r: .4 }).at(0, -.5, 1.72).plate(.2, .35, .08, .3, { round: .05 }); }).done().geo,
  blower: () => mk(b => { b.style('#fff1d8', { r: .4 }).at(0, 0, .85).cyl(.11, 1.7, { r2: .27, round: .04 }); b.style('#ff7a59', { r: .45 }).at(0, 0, 2.5).ball(.68, 1, 1, 1.2); b.style('#e05f40', { r: .5 }).at(0, 0, 1.75).ring(.38, .2, .24); for (const a of [-.4, 0, .4]) b.at(0, 0, 2.5 + a).ring(.7 - Math.abs(a) * .12, .55, .07); }).done().geo,
  driver: () => mk(b => { b.style('#cdd3da', MET).at(0, 0, .9).cyl(.09, 1.8, { round: .03 }); b.style('#ffb53e', { r: .35 }).at(0, 0, 2.5).cyl(.32, 1.5, { r2: .38, round: .16 }); b.style('#4a4453', { r: .6 }); for (let i = 0; i < 6; i++) b.at(Math.cos(i * PI / 3) * .36, Math.sin(i * PI / 3) * .36, 2.5).plate(.1, .1, .04, 1.0, { round: .03 }); }).done().geo,
  brush: () => mk(b => { b.style('#ffffff', { r: .6, p: 1 }).at(0, 0, .42).cyl(.24, .85, { r2: .36, round: .1 }); b.style('#d9b36a', MET).at(0, 0, 1.0).cyl(.4, .4, { round: .05 }); b.style('#b8703c', { r: .4 }).at(0, 0, 2.2).cyl(.3, 2.1, { r2: .2, round: .1 }); }).done().geo,
};
