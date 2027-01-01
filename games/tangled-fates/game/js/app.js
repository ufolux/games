// 玩法和界面。画面分三层：底图（2D）、线绳（WebGL）、小动物和按钮（2D）
(function (G) {
  const req = n => (typeof window === 'undefined' ? require(n) : window);
  const { Sim, SimK } = req('./sim.js'), { Model } = req('./model.js'), { RopeView } = req('./rope.js'), { Art: A } = req('./art.js'), { Text } = req('./text.js'), { Levels } = req('./levels.js');
  const now = typeof performance === 'undefined' ? () => 0 : () => performance.now();
  const TAU = Math.PI * 2, INK = '#4b1a24', CREAM = '#fff3d6', RED = '#d92a40', GOLD = '#ffc94d', N = SimK.N, hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255), ease = t => t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), LAST = Levels.length;
  const COL = A.PAIRS.map(p => ({ c: hex(p.c), c2: hex(A.mix(p.c, '#ffffff', .5)) }));
  const limitOf = L => L.par + (L.par < 3 ? 3 : Math.max(4, Math.ceil(L.par * .7)));

  function create({ bg, gl, hud, mkCanvas, store, sound, buzz, lang, onLang, calm }) {
    const save = Object.assign({ v: 1, lang, snd: true, last: 1, stars: {} }, store.get() || {}); sound.on = save.snd;
    const view3 = RopeView.create(gl), c = hud, S = { scene: 'title', over: null, t: 0, save }; let W = 390, H = 760, u = 1, dpr = 1, safe = [0, 0], V = { cx: 0, cy: 0, s: 1 }, btns = [], hot = null, bgKey = '', fx = [], sky = null, P = null, demo = null, page = 0;
    const T = (k, ...a) => { const v = k.split('.').reduce((o, q) => o && o[q], Text[save.lang]); return String(v == null ? '' : v).replace(/\{(\d)\}/g, (_, i) => a[i]); };
    const put = () => store.set(save), zh = () => save.lang === 'zh';
    const face = (s, w = 800) => `${w} ${s}px "Baloo 2",Baloo2,${zh() && w > 700 ? 'KuaiLe,"ZCOOL KuaiLe",' : ''}"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif`, big = s => `400 ${s}px ${zh() ? 'MaShan,"Ma Shan Zheng","Kaiti SC",KaiTi' : 'Berk,"Berkshire Swash",Georgia'},serif`;
    const text = (s, x, y, size, col, o = {}) => { c.font = o.big ? big(size) : face(size, o.w); c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; if (o.max) { const w = c.measureText(s).width; if (w > o.max) { size *= o.max / w; c.font = o.big ? big(size) : face(size, o.w); } } if (o.line) { c.lineJoin = 'round'; c.strokeStyle = o.line; c.lineWidth = o.lw || size * .2; c.strokeText(s, x, y); } c.fillStyle = col; c.fillText(s, x, y); };
    const wrap = (s, size, max) => { c.font = face(size, 700); const q = zh() ? [...s] : s.split(' '), sp = zh() ? '' : ' ', out = []; let l = ''; for (const w of q) { const n = l ? l + sp + w : w; if (c.measureText(n).width > max && l && !/[，。、！？]/.test(w)) { out.push(l); l = w; } else l = n; } out.push(l); return out; };

    // ---------- 布局 ----------
    function resize(w, h, d, s) { W = w; H = h; dpr = d; safe = s || [0, 0]; u = clamp(Math.min(W / 390, (H - safe[0] - safe[1]) / 720), .6, 2); bgKey = ''; sky = mkCanvas(Math.max(1, Math.round(W * d)), Math.max(1, Math.round(H * d))); place(); }
    function place() { const top = safe[0] + 150 * u, bot = H - safe[1] - 168 * u, s = Math.min((W - 10) / 2 / 1.215, (bot - top) / 2 / 1.215); V = { cx: W / 2, cy: S.scene === 'title' ? clamp(H * .5, safe[0] + 190 * u + s * 1.2, H - 220 * u - s) : clamp((top + bot) / 2, top + s * 1.215, H), s }; if (S.scene === 'title') V.s = Math.min(s, W / 2 / 1.3, (H - 380 * u) / 2 / 1.215); bgKey = ''; }
    const toW = (x, y) => [(x - V.cx) / V.s, (y - V.cy) / V.s], toS = (x, y) => [V.cx + x * V.s, V.cy + y * V.s];

    // ---------- 关卡 ----------
    const unpack = L => L.p.map(a => Float32Array.from(a, x => x / 1000));
    function load(i) {
      const L = Levels[i - 1], sim = new Sim(L.n, L.e), m = Model.make(L.n, L.e, L.lock, L.caps); m.w = L.w.map(r => r.slice()); sim.load({ ends: L.e, gone: L.e.map(() => false), p: unpack(L) });
      P = { i, L, sim, m, left: limitOf(L), used: 0, hist: [], phase: 'idle', held: null, target: -1, more: false, met: [], tip: T('tips.' + i), tipT: 1e9, hint: null, tried: 0, blend: 0, old: null, shake: {}, back: 0, deep: 0, think: 0 }; S.over = null; S.scene = 'play'; fx = []; save.last = i; put(); place();
    }
    const nearestOpen = (x, y) => { let b = -1, d = .36; for (const h of [...P.open, P.held.from]) { const [X, Y] = SimK.holePos(h, P.L.n), q = Math.hypot(x - X, y - Y); if (q < d) { d = q; b = h; } } return b; };
    function pegAt(x, y) { let b = null, d = Math.max(.2, 26 / V.s); P.sim.ropes.forEach(r => { if (!r.gone) for (let e = 0; e < 2; e++) { const q = Math.hypot(r.end[e][0] - x, r.end[e][1] - y); if (q < d) { d = q; b = { id: r.id, e }; } } }); return b; }
    function say(s, t = 2.6) { P.tip = s; P.tipT = S.t + t; }
    function grab(k) {
      if (P.L.lock.includes(k.id * 2 + k.e)) { say(T('asleep')); P.shake[k.id * 2 + k.e] = S.t; sound.play('no'); return; }
      P.snap = P.sim.save(); P.open = Model.openHoles(P.m); P.held = { ...k, from: P.sim.ropes[k.id].ends[k.e], t: S.t, tap: false }; P.sim.lift(k.id, k.e); P.phase = 'held'; P.target = P.held.from; P.hint = null; sound.play('lift'); buzz(8);
    }
    function release(h) {
      const k = P.held, moved = h >= 0 && h !== k.from; P.sim.drop(k.id, k.e, moved ? h : k.from); P.held = null; P.target = -1; P.phase = 'settle'; P.wait = 0; P.last = null; sound.play('drop'); buzz(moved ? 14 : 5);
      if (moved) { P.hist.push({ s: P.snap, m: Model.clone(P.m), met: P.met.slice(), left: P.left, used: P.used, mv: [k.id, k.e, h] }); Model.move(P.m, k.id, k.e, h); P.left--; P.used++; P.last = [k.id, k.e, h]; if (P.tipT < 1e8 || P.i < 4) P.tip = ''; }
    }
    const agree = () => { const w = {}; for (const x of P.sim.crossings()) w[x.a + ',' + x.b] = x.w; const n = P.m.e.length; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!P.m.gone[a] && !P.m.gone[b] && (w[a + ',' + b] || 0) !== P.m.w[a][b]) return false; return true; };
    function settled() {
      if (!agree() && P.last && P.tried < 1) { // 极少数时候线会滑过头：从这一步之前重新算一遍
        P.tried++; const shown = P.sim.save().p; P.sim.load(P.snap); P.sim.move(...P.last); P.old = shown; P.blend = 1; P.phase = 'settle'; P.wait = 0; return;
      }
      if (P.tried && P.last && !agree()) { const h = P.hist.pop(); P.old = P.sim.save().p; P.sim.load(h.s); P.blend = 1; P.m = h.m; P.met = h.met; P.left = h.left; P.used = h.used; P.last = null; P.tried = 0; P.redo = (P.redo || 0) + 1; P.phase = 'settle'; P.wait = 0; return; } // 还是对不上就当没走这一步
      P.tried = 0; const free = P.sim.freeRopes();
      if (free.length) { for (const id of free) { P.m.gone[id] = true; const r = P.sim.ropes[id]; r.gone = true; P.met.push(id); fx.push({ k: 'unite', id, t: 0, p: Float32Array.from(r.p), a: r.end[0].slice(), b: r.end[1].slice(), slot: P.met.length - 1 }); } P.last = null; sound.play('unite', P.met.length); buzz([12, 40, 20]); P.phase = 'settle'; P.wait = -.35; return; }
      P.last = null; if (!Model.left(P.m)) { P.phase = 'done'; P.doneT = S.t + .95; } else if (P.left <= 0) { P.phase = 'lost'; P.doneT = S.t + .5; } else P.phase = 'idle';
      if (P.pend && P.phase === 'idle') { const k = pegAt(...toW(...P.pend)); const at = P.pend; P.pend = null; if (k) { grab(k); if (P.held) follow(...at); } }
    }
    function win() { const L = P.L, n = P.used <= L.par + 1 ? 3 : P.used <= L.par + Math.ceil((limitOf(L) - L.par) * .6) ? 2 : 1; P.stars = n; save.stars[P.i] = Math.max(n, save.stars[P.i] || 0); save.last = Math.min(LAST, P.i + 1); put(); S.over = { k: 'win', t: S.t, line: P.i === LAST ? T('allDone') : T('win.' + (P.i % 3)) }; sound.play('win'); buzz([20, 50, 20, 50, 40]); for (let i = 0; i < 26; i++) fx.push({ k: 'heart', x: W * Math.random(), y: H + 20 * u + Math.random() * 120 * u, vx: (Math.random() - .5) * 30 * u, vy: -(140 + Math.random() * 200) * u, r: (5 + Math.random() * 9) * u, c: ['#ff5d78', '#ffc94d', '#ff9ab0'][i % 3], t: 0, life: 3.4, g: 0 }); }
    function undo() { if (P.phase !== 'idle' || !P.hist.length) return sound.play('no'); P.back = Math.max(0, P.back - 1); const h = P.hist.pop(), old = P.sim.save().p; P.sim.load(h.s); P.old = old; P.blend = 1; P.m = h.m; P.met = h.met; P.left = h.left; P.used = h.used; P.hint = null; fx = fx.filter(f => f.k !== 'unite'); sound.play('undo'); }
    function askHint() { if (P.phase === 'over' || P.phase === 'done' || P.phase === 'held' || P.think) return; P.think = 2; say(T('thinking'), 9); }
    // 提示：还在原解法上就照着走；线互相绕成死扣（交叉比净缠绕多）时，建议退回去；其他时候现算
    function doHint() {
      const n = P.hist.length, onPath = P.hist.every((h, i) => P.L.sol[i] && h.mv.join() === P.L.sol[i].join()); let mv = onPath && P.L.sol[n];
      if (!mv) { const knot = P.sim.crossings().some(x => x.n > Math.abs(P.m.w[x.a][x.b])); if (knot && P.back <= 0) P.back = P.deep = Math.min(n, P.deep + 1); if (P.back > 0 && n) { P.hint = { undo: true, t: S.t }; say(T('back'), 4); sound.play('hint'); return; } const sol = Model.solve(P.m, 140, 22); mv = sol && sol[0]; }
      if (!mv) { P.hint = n ? { undo: true, t: S.t } : null; return say(T('back')); } P.hint = { id: mv[0], e: mv[1], h: mv[2], t: S.t }; say(T('hintGo'), 4); sound.play('hint');
    }
    function follow(x, y) { const [X, Y] = toW(x, y - 20 * u), r = Math.hypot(X, Y), f = r > 1.3 ? 1.3 / r : 1; P.sim.drag(P.held.id, P.held.e, X * f, Y * f); P.target = nearestOpen(X * f, Y * f); }

    // ---------- 输入 ----------
    const hit = (x, y) => btns.slice().reverse().find(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    function down(x, y) {
      sound.wake(); const b = hit(x, y); if (b) { hot = b.id; return; } if (S.scene !== 'play' || S.over) return;
      if (P.phase === 'held' && P.held.tap) { const [X, Y] = toW(x, y), h = nearestOpen(X, Y), k = pegAt(X, Y); if (h >= 0) { P.tapTo = h; const p = SimK.holePos(h, P.L.n); P.sim.drag(P.held.id, P.held.e, p[0], p[1]); P.target = h; } else { const same = k && k.id === P.held.id && k.e === P.held.e; release(-1); if (k && !same) P.pend = [x, y]; } return; }
      if (P.phase === 'settle') { P.pend = [x, y]; P.px = [x, y]; return; } if (P.phase !== 'idle') return;
      const [X, Y] = toW(x, y), k = pegAt(X, Y); if (k) { P.px = [x, y]; grab(k); } else { const h = P.L.caps.find(q => { const p = SimK.holePos(q[0], P.L.n); return P.met.length < q[1] && Math.hypot(p[0] - X, p[1] - Y) < .17; }); if (h) { say(T('capped', h[1] - P.met.length)); sound.play('no'); } }
    }
    function move(x, y) { if (!P || S.scene !== 'play') return; if (P.pend) P.pend = [x, y]; if (P.phase === 'held' && !P.held.tap) { if (!P.held.go && Math.hypot(x - P.px[0], y - P.px[1]) < 9 * u) return; P.held.go = true; follow(x, y); } }
    function up(x, y) {
      if (hot) { const b = hit(x, y); const id = hot; hot = null; if (b && b.id === id) { sound.play('tap'); b.fn(); } return; } if (!P || S.scene !== 'play') return; P.pend = null;
      if (P.phase === 'held' && !P.held.tap) { if (!P.held.go) { P.held.tap = true; say(T('full'), 2.4); return; } release(P.target); }
    }
    function key(k) { if (S.scene === 'play' && !S.over) { if (k === 'z' || k === 'Backspace') { undo(); return true; } if (k === 'h') { askHint(); return true; } if (k === 'r') { load(P.i); return true; } } if (k === 'Escape') { if (S.scene !== 'title') go('title'); return true; } if (k === 'Enter') { const b = btns.find(q => q.main); if (b) { b.fn(); return true; } } return false; }
    function go(s) { S.scene = s; S.over = null; P = s === 'play' ? P : null; fx = []; place(); }

    // ---------- 每一帧 ----------
    function tick(dt) {
      dt = Math.min(dt, .05); S.t += dt;
      if (P) {
        const fast = P.phase === 'settle' ? 15 : 9, t0 = now(), n = P.blend > 0 ? 0 : Math.round(fast * clamp(dt * 60, .5, 2)); if (P.phase !== 'idle' || P.sim.moving > 1e-4) for (let i = 0; i < n && (i < 4 || now() - t0 < 7); i++) P.sim.step();
        if (P.blend > 0) P.blend = Math.max(0, P.blend - dt * 5);
        if (P.tapTo != null && P.held) { const p = SimK.holePos(P.tapTo, P.L.n), e = P.sim.ropes[P.held.id].end[P.held.e]; if (Math.hypot(e[0] - p[0], e[1] - p[1]) < .02) { const h = P.tapTo; P.tapTo = null; release(h); } } else P.tapTo = null;
        if (P.phase === 'settle' && P.blend <= 0) { P.wait += dt; if (P.wait > .12 && (P.sim.moving < 3.5e-4 || P.wait > 2.2)) settled(); }
        if (P.phase === 'done' && S.t > P.doneT) { P.phase = 'over'; win(); } if (P.phase === 'lost' && S.t > P.doneT) { P.phase = 'over'; S.over = { k: 'lose', t: S.t }; sound.play('lose'); }
        if (P.think && P.phase === 'idle' && !--P.think) doHint();
      }
      for (const f of fx) { f.t += dt; if (f.k === 'heart' || f.k === 'bit') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += (f.g || 0) * dt; f.vx *= 1 - dt * (f.k === 'bit' ? 2 : .4); } if (f.k === 'unite' && f.t > .62 && !f.boom) { f.boom = true; const [x, y] = toS((f.a[0] + f.b[0]) / 2, (f.a[1] + f.b[1]) / 2); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, v = (60 + Math.random() * 130) * u; fx.push({ k: i % 2 ? 'heart' : 'bit', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30 * u, r: (i % 2 ? 6 : 3) * u * (1 + Math.random() * .6), c: i % 2 ? '#ff4d6a' : '#ffd766', t: 0, life: .9, g: 160 * u }); } sound.play('kiss'); } }
      fx = fx.filter(f => f.t < (f.life || 1.35)); draw();
    }

    // ---------- 画 ----------
    function drawBg() { const k = [W, H, dpr, S.scene, P && P.L.n, V.s | 0].join(); if (k === bgKey) return; bgKey = k; const g = sky.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); A.scenery(g, W, H, S.scene === 'title'); bg.setTransform(1, 0, 0, 1, 0, 0); bg.drawImage(sky, 0, 0); bg.setTransform(dpr, 0, 0, dpr, 0, 0); if (S.scene !== 'levels') A.board(bg, V, P ? P.L.n : demo.n); }
    function ropes() {
      const out = []; if (S.scene === 'levels') return out; const src = P ? P.sim : demo.sim;
      src.ropes.forEach(r => { if (r.gone) return; let p = r.p; if (P && P.blend > 0 && P.old) { const t = ease(P.blend), q = P.old[r.id]; p = new Float32Array(N * 3); for (let i = 0; i < p.length; i++) p[i] = r.p[i] + (q[i] - r.p[i]) * t; } out.push({ p, ...COL[r.id], glow: P && P.hint && P.hint.id === r.id ? .25 + .2 * Math.sin(S.t * 6) : 0 }); });
      for (const f of fx) if (f.k === 'unite' && f.t < .62) { const [a, b] = meet(f), p = new Float32Array(N * 3), t = ease(clamp(f.t / .5, 0, 1)); for (let i = 0; i < N; i++) { const q = i / (N - 1); for (let d = 0; d < 3; d++) p[i * 3 + d] = f.p[i * 3 + d] * (1 - t) + (a[d] + (b[d] - a[d]) * q) * t; } out.push({ p, ...COL[f.id], glow: .3 + t * .5 }); }
      return out;
    }
    function meet(f) { const t = ease(clamp(f.t / .55, 0, 1)), m = [(f.a[0] + f.b[0]) / 2, (f.a[1] + f.b[1]) / 2], sx = f.a[0] <= f.b[0] ? -1 : 1, z = .5 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2) + .1; return [[f.a[0] + (m[0] + sx * .15 - f.a[0]) * t, f.a[1] + (m[1] - f.a[1]) * t, z], [f.b[0] + (m[0] - sx * .15 - f.b[0]) * t, f.b[1] + (m[1] - f.b[1]) * t, z]]; }
    const slot = i => { const n = P.L.e.length, w = Math.min(44 * u, (W - 40 * u) / n); return [W / 2 + (i - (n - 1) / 2) * w, safe[0] + 128 * u]; };
    function peg(x, y, z, r, id, e, mood) { const [X, Y] = toS(x, y), k = 1 + z * .55, R = r * V.s * k; c.fillStyle = `rgba(30,6,12,${.38 - z * .3})`; A.el(c, X + (3 * u + z * 46 * u) * .7, Y + 4 * u + z * 46 * u, R * 1.02, R * .98); c.fill(); A.head(c, X, Y - z * 10 * u, R, id, e, mood); return [X, Y, R]; }
    function pegs() {
      const sim = P ? P.sim : demo.sim, all = []; sim.ropes.forEach(r => { if (!r.gone) for (let e = 0; e < 2; e++) all.push([r, e]); }); all.sort((a, b) => a[0].end[a[1]][2] - b[0].end[b[1]][2] || a[0].end[a[1]][1] - b[0].end[b[1]][1]);
      const rad = P && P.L.n > 14 ? .125 : .14;
      for (const [r, e] of all) { const k = r.id * 2 + e, z = r.end[e][2], lock = P && P.L.lock.includes(k); let [x, y] = r.end[e]; if (P && P.blend > 0 && P.old) { const o = e ? (N - 1) * 3 : 0, t = ease(P.blend); x += (P.old[r.id][o] - x) * t; y += (P.old[r.id][o + 1] - y) * t; } if (P && P.shake[k] && S.t - P.shake[k] < .4) x += Math.sin((S.t - P.shake[k]) * 50) * .02; const mood = lock ? 'sleep' : z > .12 ? 'up' : (S.t * .7 + k * 1.37) % 3.1 < .09 ? 'blink' : 'idle'; const [X, Y, R] = peg(x, y, z, rad, r.id, e, mood); if (lock) for (let i = 0; i < 2; i++) { const t = (S.t * .5 + i * .5 + k * .3) % 1; c.globalAlpha = Math.sin(t * Math.PI); text('z', X + R * (.8 + t * .5), Y - R * (.9 + t * .9), R * (.5 + t * .35), '#fff3d6', { line: '#4b1a24', lw: R * .14 }); c.globalAlpha = 1; } }
    }
    function button(id, x, y, w, h, label, fn, o = {}) { const d = hot === id ? 2 * u : 0; btns.push({ id, x: x - w / 2, y: y - h / 2, w, h, fn, main: o.main }); c.globalAlpha = o.off ? .5 : 1; A.rr(c, x - w / 2, y - h / 2 + 4 * u, w, h, h / 2); c.fillStyle = o.soft ? '#b98a4b' : '#8e1328'; c.fill(); A.rr(c, x - w / 2, y - h / 2 + d, w, h, h / 2); c.fillStyle = o.soft ? CREAM : RED; c.fill(); c.strokeStyle = o.soft ? '#e9c27a' : GOLD; c.lineWidth = 1.5 * u; A.rr(c, x - w / 2 + 3 * u, y - h / 2 + 3 * u + d, w - 6 * u, h - 6 * u, h / 2 - 3 * u); c.stroke(); const ic = o.icon, s = o.size || h * .4; c.font = face(s); const tw = label ? Math.min(c.measureText(label).width, w - (ic ? 52 : 26) * u) : 0, ix = label ? x - tw / 2 - s * .2 : x; if (ic) icon(ic, label ? ix - s * .25 : x, y + d, s * .62, o.soft ? INK : CREAM); if (label) text(label, ic ? x + s * .62 : x, y + d + s * .06, s, o.soft ? INK : CREAM, { max: w - (ic ? 52 : 26) * u }); c.globalAlpha = 1; }
    function icon(k, x, y, r, col) { c.save(); c.translate(x, y); c.scale(r, r); c.strokeStyle = c.fillStyle = col; c.lineWidth = .28; c.lineCap = c.lineJoin = 'round'; c.beginPath(); if (k === 'undo') { c.moveTo(-.75, -.35); c.lineTo(.3, -.35); c.arc(.3, .2, .55, -Math.PI / 2, Math.PI / 2); c.lineTo(-.35, .75); c.moveTo(-.35, -.8); c.lineTo(-.82, -.35); c.lineTo(-.35, .1); c.stroke(); } else if (k === 'again') { c.arc(0, .05, .74, -.35, 4.5); c.stroke(); c.beginPath(); c.moveTo(.28, -.28); c.lineTo(.8, -.2); c.lineTo(.92, -.78); c.stroke(); } else if (k === 'hint') { c.arc(0, -.22, .62, 2.5, .64 + 0); c.stroke(); c.beginPath(); c.moveTo(-.5, .15); c.lineTo(-.28, .5); c.lineTo(.28, .5); c.lineTo(.5, .15); c.moveTo(-.2, .9); c.lineTo(.2, .9); c.stroke(); } else if (k === 'home') { c.moveTo(-.85, 0); c.lineTo(0, -.8); c.lineTo(.85, 0); c.moveTo(-.58, -.1); c.lineTo(-.58, .8); c.lineTo(.58, .8); c.lineTo(.58, -.1); c.stroke(); } else if (k === 'on' || k === 'off') { c.moveTo(-.9, -.3); c.lineTo(-.5, -.3); c.lineTo(0, -.75); c.lineTo(0, .75); c.lineTo(-.5, .3); c.lineTo(-.9, .3); c.closePath(); c.fill(); c.stroke(); c.beginPath(); if (k === 'on') { c.arc(.12, 0, .48, -.8, .8); c.moveTo(.68, -.72); c.arc(.05, 0, .95, -.85, .85); } else { c.moveTo(.4, -.35); c.lineTo(1, .35); c.moveTo(1, -.35); c.lineTo(.4, .35); } c.stroke(); } else if (k === 'grid') { for (const a of [-.5, .5]) for (const b of [-.5, .5]) { A.rr(c, a - .36, b - .36, .72, .72, .18); c.fill(); } } c.restore(); }
    const sndBtn = (x, y) => button('snd', x, y, 42 * u, 42 * u, '', () => { save.snd = sound.on = !save.snd; put(); }, { soft: 1, icon: save.snd ? 'on' : 'off' });

    function title() {
      const y0 = Math.max(safe[0] + 62 * u, V.cy - V.s * 1.22 - 74 * u), tt = T('title'); A.lantern(c, 46 * u, safe[0] + 112 * u, 19 * u, Math.sin(S.t * 1.1) * .05); A.lantern(c, W - 46 * u, safe[0] + 104 * u, 16 * u, Math.sin(S.t * 1.3 + 1) * .05);
      text(tt, W / 2, y0, zh() ? 60 * u : 50 * u, '#fff1cf', { big: 1, line: '#a3182f', lw: 9 * u, max: W - 104 * u }); wrap(T('sub'), 15.5 * u, W - 60 * u).forEach((l, i) => text(l, W / 2, y0 + (46 + i * 20) * u, 15.5 * u, '#ffe3ae', { w: 700 }));
      const by = Math.min(H - safe[1] - 128 * u, V.cy + V.s * 1.215 + 62 * u), started = save.last > 1 || save.stars[1]; button('play', W / 2, by, 236 * u, 58 * u, started ? T('go', save.last) : T('play'), () => load(started ? save.last : 1), { main: 1, size: 23 * u });
      button('levels', W / 2 - 62 * u, by + 66 * u, 112 * u, 44 * u, T('levels'), () => { page = (save.last - 1) / 20 | 0; go('levels'); }, { soft: 1, size: 17 * u }); button('lang', W / 2 + 40 * u, by + 66 * u, 80 * u, 44 * u, T('lang'), () => { save.lang = zh() ? 'en' : 'zh'; put(); onLang(save.lang); }, { soft: 1, size: 16 * u }); sndBtn(W / 2 + 108 * u, by + 66 * u);
      A.elder(c, W / 2 - 150 * u, H - safe[1] - 42 * u, 25 * u, 'happy', S.t); 
    }
    function levels() {
      text(T('levels'), W / 2, safe[0] + 44 * u, 30 * u, '#fff1cf', { big: 1, line: '#a3182f', lw: 7 * u }); button('home', 34 * u, safe[0] + 42 * u, 42 * u, 42 * u, '', () => go('title'), { soft: 1, icon: 'home' });
      const cols = W > 620 * u ? 8 : 5, rows = LAST / cols, w = Math.min(74 * u, (W - 24 * u) / cols), h = Math.min(86 * u, (H - safe[0] - safe[1] - 110 * u) / rows), x0 = W / 2 - w * (cols - 1) / 2, y0 = safe[0] + 92 * u + h * .45, r = Math.min(w * .4, h * .36);
      for (let i = 1; i <= LAST; i++) { const x = x0 + (i - 1) % cols * w, y = y0 + ((i - 1) / cols | 0) * h, st = save.stars[i] || 0, d = hot === 'l' + i ? .94 : 1; btns.push({ id: 'l' + i, x: x - w / 2, y: y - h / 2, w, h, fn: () => load(i) }); c.fillStyle = 'rgba(6,20,30,.35)'; A.el(c, x + 2 * u, y + 3 * u, r * d, r * d); c.fill(); c.fillStyle = st ? '#a33a35' : '#1c5563'; A.el(c, x, y, r * d, r * d); c.fill(); c.fillStyle = st ? '#fdeec6' : '#2f7480'; A.el(c, x, y, r * .82 * d, r * .82 * d); c.fill(); text(i, x, y + r * .06, r * .8, st ? INK : '#cfeae6'); if (i === save.last) { c.strokeStyle = GOLD; c.lineWidth = 2.5 * u; A.el(c, x, y, r * (1.1 + .03 * Math.sin(S.t * 4)), r * (1.1 + .03 * Math.sin(S.t * 4))); c.stroke(); } if (st) for (let k = 0; k < 3; k++) A.star(c, x + (k - 1) * r * .52, y + r * 1.02 - (k === 1 ? -r * .06 : 0), r * .27, k < st ? GOLD : '#15404c'); }
    }
    function play() {
      const L = P.L, y = safe[0] + 30 * u; button('home', 32 * u, y, 42 * u, 42 * u, '', () => go('title'), { soft: 1, icon: 'home' }); sndBtn(W - 32 * u, y); text(T('level', P.i), 62 * u, y + 1 * u, 19 * u, '#fff1cf', { al: 'left', max: 84 * u });
      const lx = W / 2, ly = safe[0] + 48 * u, low = P.left <= 2 && P.phase !== 'over'; A.lantern(c, lx, ly, 32 * u * (low ? 1 + .04 * Math.sin(S.t * 9) : 1), Math.sin(S.t * 1.2) * .035); text(P.left, lx, ly + 1 * u, 29 * u, '#fff6dc', { line: '#8e1328', lw: 5 * u }); text(T('moves'), lx + 46 * u, ly + 13 * u, 13 * u, '#ffe3ae', { al: 'left', w: 700, max: 78 * u });
      for (let i = 0; i < L.e.length; i++) { const [x, yy] = slot(i), r = 14 * u; c.fillStyle = 'rgba(6,24,34,.55)'; A.rr(c, x - 20 * u, yy - 15 * u, 40 * u, 30 * u, 15 * u); c.fill(); A.heart(c, x, yy - 1 * u, 9 * u, 'rgba(255,227,174,.22)'); const fl = fx.find(f => f.k === 'unite' && f.slot === i); if (i < P.met.length && !fl) duo(x, yy, r, P.met[i]); }
      // 空孔、盖子、目标
      for (const [h, k] of L.caps) { const [x, yy] = toS(...SimK.holePos(h, L.n)), n = k - P.met.length; if (n > 0) A.lid(c, x, yy, .135 * V.s, n); }
      if (P.phase === 'held') for (const h of P.open) { const [x, yy] = toS(...SimK.holePos(h, L.n)), on = h === P.target, r = .125 * V.s; c.strokeStyle = on ? '#fff1a8' : 'rgba(255,214,107,.75)'; c.lineWidth = (on ? 4 : 2.2) * u; A.el(c, x, yy, r * (on ? 1.12 : .92 + .05 * Math.sin(S.t * 5)), r * (on ? 1.12 : .92 + .05 * Math.sin(S.t * 5))); c.stroke(); if (on) { c.fillStyle = 'rgba(255,226,120,.35)'; c.fill(); A.heart(c, x, yy, r * .5, '#ffd766'); } }
      if (P.hint && !P.hint.undo && P.phase === 'idle') { const [x, yy] = toS(...SimK.holePos(P.hint.h, L.n)), e = P.sim.ropes[P.hint.id].end[P.hint.e], [X, Y] = toS(e[0], e[1]), q = .5 + .5 * Math.sin(S.t * 6), mx = (x + X) / 2 + (V.cx - (x + X) / 2) * .5, my = (yy + Y) / 2 + (V.cy - (yy + Y) / 2) * .5; c.strokeStyle = '#ffe27a'; c.lineWidth = 4 * u; A.el(c, x, yy, (.12 + .03 * q) * V.s, (.12 + .03 * q) * V.s); c.stroke(); A.el(c, X, Y, (.175 + .02 * q) * V.s, (.175 + .02 * q) * V.s); c.stroke(); c.fillStyle = 'rgba(255,226,122,.3)'; A.el(c, x, yy, .12 * V.s, .12 * V.s); c.fill(); P.arrow = [X, Y, mx, my, x, yy]; } else P.arrow = null;
      pegs();
      if (P.arrow) { const [X, Y, mx, my, x, yy] = P.arrow; for (let i = 0; i < 7; i++) { const t = (i / 7 + S.t * .35) % 1, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t; c.globalAlpha = Math.sin(t * Math.PI); c.fillStyle = '#fff'; A.el(c, a * X + b * mx + d * x, a * Y + b * my + d * yy, 7 * u, 7 * u); c.fill(); c.fillStyle = '#f0a81e'; A.el(c, a * X + b * mx + d * x, a * Y + b * my + d * yy, 5 * u, 5 * u); c.fill(); } c.globalAlpha = 1; }
      // 月老和他的话
      const by = H - safe[1] - 42 * u; const ey = by - 72 * u, ex = W / 2 - Math.min(W / 2 - 42 * u, 176 * u); A.elder(c, ex, ey - 4 * u, 23 * u, S.over ? (S.over.k === 'win' ? 'happy' : 'sad') : P.phase === 'done' ? 'happy' : 'idle', S.t); c.save(); c.restore(); if (P.tip && S.t < P.tipT) { const ls = wrap(P.tip, 15.5 * u, Math.min(W - 128 * u, 290 * u)), w = Math.max(...ls.map(l => c.measureText(l).width)) + 28 * u, h = (ls.length * 20 + 16) * u, x = ex + 36 * u, yy = ey - h / 2 + 2 * u; c.fillStyle = CREAM; A.rr(c, x, yy, w, h, 14 * u); c.fill(); c.beginPath(); c.moveTo(x + 3 * u, ey - 6 * u); c.lineTo(x - 9 * u, ey + 2 * u); c.lineTo(x + 3 * u, ey + 8 * u); c.fill(); ls.forEach((l, i) => text(l, x + 14 * u, yy + (18 + i * 20) * u, 15.5 * u, INK, { al: 'left', w: 700 })); }
      const bw = Math.min(114 * u, (W - 40 * u) / 3), o = { soft: 1, size: 16.5 * u }; if (P.hint && P.hint.undo) { c.strokeStyle = '#ffe27a'; c.lineWidth = (4 + 2 * Math.sin(S.t * 6)) * u; A.rr(c, W / 2 - bw * 1.5 - 9 * u, by - 27 * u, bw + 6 * u, 54 * u, 27 * u); c.stroke(); } button('undo', W / 2 - bw - 6 * u, by, bw, 48 * u, T('undo'), undo, { ...o, icon: 'undo', off: !P.hist.length }); button('hint', W / 2, by, bw, 48 * u, T('hint'), askHint, { size: 16.5 * u, icon: 'hint' }); button('again', W / 2 + bw + 6 * u, by, bw, 48 * u, T('again'), () => load(P.i), { ...o, icon: 'again' });
    }
    const duo = (x, y, r, id, m = 'happy') => { A.head(c, x - r * .72, y, r * .82, id, 0, m); A.head(c, x + r * .72, y, r * .82, id, 1, m); };
    function effects() {
      for (const f of fx) {
        if (f.k === 'heart' || f.k === 'bit') { c.globalAlpha = clamp((f.life - f.t) * 2.5, 0, 1); if (f.k === 'heart') A.heart(c, f.x, f.y, f.r, f.c); else A.star(c, f.x, f.y, f.r * 1.4, f.c); c.globalAlpha = 1; }
        if (f.k === 'unite' && P) { const [a, b] = meet(f), r = P.L.n > 14 ? .125 : .14; if (f.t < .8) { const hop = f.t > .55 ? Math.sin((f.t - .55) / .25 * Math.PI) * .05 : 0; for (const [q, e] of [[a, 0], [b, 1]]) peg(q[0], q[1] - hop, q[2] * .5, r, f.id, e, f.t > .5 ? 'happy' : 'up'); } else { const t = ease(clamp((f.t - .8) / .5, 0, 1)), [x, y] = toS((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), [X, Y] = slot(f.slot), R = .17 * V.s * (1 - t) + 14 * u * t; duo(x + (X - x) * t, y + (Y - y) * t - Math.sin(t * Math.PI) * 30 * u, R, f.id); } }
      }
    }
    function overlay() {
      const o = S.over, q = clamp((S.t - o.t) * 3, 0, 1), e = 1 - (1 - q) ** 3, w = Math.min(330 * u, W - 32 * u), h = (o.k === 'win' ? 324 : 296) * u, x = W / 2, y = H / 2 + (1 - e) * 60 * u; btns = []; c.fillStyle = `rgba(6,18,28,${.62 * e})`; c.fillRect(0, 0, W, H); c.globalAlpha = e; c.fillStyle = '#8e1328'; A.rr(c, x - w / 2, y - h / 2 + 6 * u, w, h, 28 * u); c.fill(); c.fillStyle = CREAM; A.rr(c, x - w / 2, y - h / 2, w, h, 28 * u); c.fill(); c.strokeStyle = '#d9a448'; c.lineWidth = 2 * u; A.rr(c, x - w / 2 + 8 * u, y - h / 2 + 8 * u, w - 16 * u, h - 16 * u, 21 * u); c.stroke();
      const top = y - h / 2; A.elder(c, x, top - 8 * u, 44 * u, o.k === 'win' ? 'happy' : 'sad', S.t); c.fillStyle = CREAM; c.fillRect(x - 62 * u, top + 33 * u, 124 * u, 42 * u);
      text(o.k === 'win' ? o.line : T('lose'), x, top + 84 * u, 33 * u, RED, { big: 1, max: w - 44 * u });
      if (o.k === 'win') { for (let i = 0; i < 3; i++) { const k = clamp((S.t - o.t - .25 - i * .18) * 5, 0, 1), s = k < 1 ? k * 1.25 : 1; A.star(c, x + (i - 1) * 62 * u, top + (i === 1 ? 138 : 146) * u, 25 * u, '#ecd6a8'); if (i < P.stars) A.star(c, x + (i - 1) * 62 * u, top + (i === 1 ? 138 : 146) * u, 26 * u * s, '#ffb722'); } text(T('winSub', P.used), x, top + 190 * u, 17 * u, INK, { w: 700 }); if (P.i < LAST) button('next', x, top + 240 * u, w - 70 * u, 54 * u, T('next'), () => load(P.i + 1), { main: 1, size: 21 * u }); else button('next', x, top + 240 * u, w - 70 * u, 54 * u, T('levels'), () => go('levels'), { main: 1, size: 21 * u }); button('again2', x, top + 291 * u, 130 * u, 36 * u, T('again'), () => load(P.i), { soft: 1, size: 15 * u }); }
      else { text(T('loseSub', Model.left(P.m)), x, top + 126 * u, 17 * u, INK, { w: 700, max: w - 40 * u }); button('retry', x, top + 178 * u, w - 70 * u, 54 * u, T('retry'), () => load(P.i), { main: 1, size: 21 * u }); button('more', x, top + 240 * u, w - 70 * u, 48 * u, T('more'), () => { P.left += 5; P.phase = 'idle'; S.over = null; }, { soft: 1, size: 18 * u }); }
      c.globalAlpha = 1;
    }
    function draw() {
      drawBg(); view3.draw(ropes(), { cx: V.cx * dpr, cy: V.cy * dpr, s: V.s * dpr }, Math.round(W * dpr), Math.round(H * dpr), S.scene !== 'levels'); btns = []; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
      if (S.scene === 'title') { pegs(); title(); } else if (S.scene === 'levels') levels(); else play(); effects(); if (S.over) overlay();
    }
    { const L = Levels[Math.min(15, LAST - 1)], sim = new Sim(L.n, L.e); sim.load({ ends: L.e, gone: L.e.map(() => false), p: unpack(L) }); demo = { n: L.n, sim }; }
    return { resize, tick, draw, down, move, up, key, state: S, get play() { return P; }, get btns() { return btns; }, get view() { return V; }, load, go, toS, cancel() { hot = null; if (P && P.phase === 'held' && !P.held.tap) release(-1); } };
  }
  G.App = { create, limitOf };
})(typeof window === 'undefined' ? module.exports : window);
