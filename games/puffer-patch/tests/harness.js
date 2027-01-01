// Runs the real game files against a real 2D canvas, with a clock and fingers that the test drives.
const fs = require('fs'), path = require('path'), vm = require('vm'), { createCanvas, GlobalFonts, Path2D } = require('@napi-rs/canvas');
const fonts = path.join(__dirname, '../work/fonts'); if (fs.existsSync(fonts + '/fredoka.ttf')) { GlobalFonts.registerFromPath(fonts + '/fredoka.ttf', 'Fredoka'); GlobalFonts.registerFromPath(fonts + '/kuaile.ttf', 'ZCOOL KuaiLe'); }
if (fs.existsSync('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc')) GlobalFonts.registerFromPath('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 'PingFang SC');
const root = path.join(__dirname, '../game');
exports.start = ({ W = 393, H = 760, dpr = 2, lang = 'zh-CN', saved, calm = false, day = '2027-01-01T12:00:00', blank = false } = {}) => {
  let now = 1000, q = [], timers = [], id = 1; const on = { c: {}, w: {}, d: {} }, store = new Map(saved ? [['puffer-patch', JSON.stringify(saved)]] : []), said = [], sounds = [];
  const add = (k) => (e, f) => (on[k][e] = on[k][e] || []).push(f);
  const nil = () => { const o = {}; const f = () => ({ addColorStop() {} }); return new Proxy(o, { get: (_, k) => (k === 'measureText' ? (t) => ({ width: t.length * 9 }) : k in o ? o[k] : f), set: (_, k, v) => ((o[k] = v), true) }); };
  const make = (w, h) => (blank ? { width: w, height: h, c: nil(), getContext() { return this.c; } } : createCanvas(w, h));
  const main = make(W * dpr, H * dpr); main.addEventListener = add('c'); main.setPointerCapture = () => {};
  const say = { set textContent(v) { said.push(v); } };
  const Base = Date; class Day extends Base { constructor(...a) { a.length ? super(...a) : super(day); } }
  const g = { innerWidth: W, innerHeight: H, devicePixelRatio: dpr, navigator: { language: lang, vibrate() {} }, matchMedia: () => ({ matches: calm }), performance: { now: () => now }, Path2D, console, Date: Day, Math: Object.create(Math, Object.getOwnPropertyDescriptors(Math)), JSON,
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v) }, requestAnimationFrame: (f) => q.push(f), addEventListener: add('w'),
    setTimeout: (f, ms) => (timers.push({ f, at: now + (ms || 0), id: ++id }), id), clearTimeout: (i) => (timers = timers.filter((t) => t.id !== i)),
    document: { hidden: false, title: '', documentElement: {}, getElementById: (i) => (i === 'c' ? main : say), createElement: () => make(1, 1), addEventListener: add('d') } };
  g.self = g.window = g; vm.createContext(g); const R = require('../game/logic.js').rng(5); g.Math.random = R;
  for (const f of ['logic', 'levels', 'lang', 'sound', 'art']) vm.runInContext(fs.readFileSync(`${root}/${f}.js`, 'utf8'), g);
  g.sounds = sounds; vm.runInContext('Sound.play = (k) => sounds.push(k); Sound.wake = () => {};', g);
  const src = fs.readFileSync(`${root}/game.js`, 'utf8').replace(/\}\s*$/, 'self.peek = () => ({ screen, sheet, cur, step, ui, B, sv, fx, speech, W, H });\n}');
  vm.runInContext(src, g);
  const fire = (k, e, o) => (on[k][e] || []).forEach((f) => f({ button: 0, pointerId: 1, preventDefault() {}, ...o }));
  const api = { g, said, sounds, store, peek: () => g.peek(),
    run(ms) { for (const end = now + ms; now < end;) { now += 16; const f = q; q = []; f.forEach((v) => v(now)); const due = timers.filter((t) => t.at <= now); timers = timers.filter((t) => t.at > now); due.forEach((t) => t.f()); } },
    down: (a, b) => fire('c', 'pointerdown', { clientX: a, clientY: b }), move: (a, b) => fire('c', 'pointermove', { clientX: a, clientY: b }), up: (a, b) => fire('c', 'pointerup', { clientX: a, clientY: b }),
    tap(a, b) { api.down(a, b); api.run(40); api.up(a, b); api.run(40); },
    key: (k, o) => { fire('w', 'keydown', { key: k, ...o }); api.run(40); },
    btn(i) { const b = api.peek().ui.find((v) => v.id === i); if (!b) throw Error('no button ' + i + ' among ' + api.peek().ui.map((v) => v.id)); api.tap(b.X + b.w / 2, b.Y + b.h / 2); },
    sq(i) { const { B, cur } = api.peek(); return [B.x + ((i % cur.n) + 0.5) * B.s, B.y + (((i / cur.n) | 0) + 0.5) * B.s]; },
    cross: (i) => { api.tap(...api.sq(i)); api.run(360); }, seat: (i) => { api.tap(...api.sq(i)); api.tap(...api.sq(i)); },
    shot(f) { fs.writeFileSync(f, main.toBuffer('image/png')); } };
  api.run(100); return api;
};
