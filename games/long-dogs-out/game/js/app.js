// 玩法和界面。只往一块画布上画；触摸、存档、声音由 main.js 接进来
(function (G) {
  const need = (k, f) => G[k] || require('./' + f + '.js')[k], Rules = need('Rules', 'rules'), Gen = need('Gen', 'gen'), Shapes = need('Shapes', 'shapes'), Art = need('Art', 'art'), Text = need('Text', 'text'), Levels = need('Levels', 'levels');
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), FONT = '"Lilita One","ZCOOL KuaiLe","PingFang SC","Noto Sans SC",sans-serif', { DX, DY } = Rules;
  function create({ ctx, mkCanvas, store, sound, buzz, lang, onLang }) {
    const save = Object.assign({ lang, sound: true, stars: {}, cur: 0, play: null, free: 1, seen: {} }, store.get() || {}); sound.on = save.sound;
    const S = { save, screen: 'home', over: null }, x = ctx; let W = 0, H = 0, D = 1, top = 0, bot = 0, t = 0, P = null, btns = [], hot = null, ptr = new Map(), tip = null, flash = 0, shake = 0, parts = [], page = 0, A = null, B2 = null, drawn = null, still = false, homeRun = -1, homeNext = null, thumbs = {}, pinch = null, settle = 0;
    const T = () => Text[save.lang], put = () => store.set(save), say = (s, d = 3) => { tip = { s, t: d }; };

    // ---------- 开一关 ----------
    const freeLevel = n => { const r = Gen.rng(n * 7919 + 13), w = clamp(9 + Math.floor(n * .6), 9, 21), sh = Shapes.list.filter(s => s !== 'dogface' && (w > 12 || !['star', 'moon', 'fish', 'tree', 'butterfly', 'cup'].includes(s))), name = r() < .3 ? 'rect' : sh[r() * sh.length | 0], h = Math.round(w * (name === 'heart' || name === 'butterfly' || name === 'fish' ? 1.1 : 1.35)); let best = null, bs = -1; for (let i = 0; i < 5; i++) { const o = { w, h, mask: Shapes.maskOf(name, w, h), len: [2, 9], bend: .5, deep: .4 + i * .4, trees: n > 3 ? w * h / 90 | 0 : 0, sleep: n > 5 ? Math.max(1, w * h / 110 | 0) : 0 }, L = Gen.make(o, n * 100 + i), q = Rules.solve(L, () => .5); if (q.ok && q.hard > bs && q.hard < 5 + n * .5) { bs = q.hard; best = L; } else if (!best && q.ok) best = L; } return best || Gen.make({ w: 9, h: 12, len: [2, 7] }, n); };
    function open(mode, i, back) { // mode: 'lv' 关卡, 'free' 随便遛遛；back: 接着上次
      const L = mode === 'lv' ? Levels[i] : freeLevel(i), B = Rules.decode(L), lives = 3; P = { mode, i, B, lives, bumps: 0, cont: false, land: Art.LAND[mode === 'lv' ? i / 12 | 0 : i % 5], movers: [], press: null, hint: null, streak: 0, last: -9, phase: 'play', bloom: 0, flowers: [], z: 1, px: 0, py: 0, start: t, total: B.dogs.length };
      // 挨着的狗尽量不同毛色
      const near = B.dogs.map(() => new Set()); B.own.forEach((o, c) => { if (o < 0) return; if ((c + 1) % B.w && B.own[c + 1] >= 0) { near[o].add(B.own[c + 1]); near[B.own[c + 1]].add(o); } const q = B.own[c + B.w]; if (q >= 0) { near[o].add(q); near[q].add(o); } });
      const cnt = [0, 0, 0, 0, 0]; B.dogs.forEach(d => { const bad = [0, 0, 0, 0, 0]; near[d.id].forEach(j => { if (j !== d.id && B.dogs[j].coat >= 0) bad[B.dogs[j].coat]++; }); let b = 0, v = 1e9; for (let k = 0; k < 5; k++) { const q = bad[k] * 10 + cnt[k] * .35 + (d.id * 7 + k * 3) % 5 * .3; if (q < v) { v = q; b = k; } } d.coat = b; cnt[b]++; d.T = Art.track(d.cells, d.d, B.w); d.box = d.cells.reduce((o, c) => [Math.min(o[0], c % B.w), Math.min(o[1], c / B.w | 0), Math.max(o[2], c % B.w + 1), Math.max(o[3], (c / B.w | 0) + 1)], [99, 99, 0, 0]); });
      if (back) { back.gone.forEach(id => B.dogs[id] && !B.dogs[id].gone && Rules.leave(B, B.dogs[id])); back.red.forEach(id => { if (B.dogs[id]) B.dogs[id].red = true; }); P.lives = back.lives; P.bumps = back.bumps; P.cont = back.cont; }
      S.screen = 'play'; S.over = null; parts = []; tip = null; flash = shake = 0; thumbs = {}; if (mode === 'lv') save.cur = i; layout(); drawn = null; note();
      if (mode === 'lv' && T().tips[i + 1] && !back) say(T().tips[i + 1], 7); if (P.lives <= 0) { P.phase = 'over'; S.over = 'lose'; }
    }
    function note() { save.play = P && P.B.left ? { mode: P.mode, i: P.i, gone: P.B.dogs.filter(d => d.gone).map(d => d.id), red: P.B.dogs.filter(d => d.red && !d.gone).map(d => d.id), lives: P.lives, bumps: P.bumps, cont: P.cont } : null; put(); }
    const next = () => P.mode === 'free' ? open('free', save.free) : P.i + 1 < Levels.length ? open('lv', P.i + 1) : goHome();
    function goHome() { S.screen = 'home'; S.over = null; P = null; homeRun = -1; homeNext = null; thumbs = {}; }

    // ---------- 画面位置 ----------
    function layout() { if (!P) return; const a = { x: 8, y: top + 96, w: W - 16, h: H - top - bot - 96 - 92 - (P.mode === 'lv' && T().tips[P.i + 1] ? 40 : 0) }; P.a = a; P.fit = Math.min(a.w / (P.B.w + .5), a.h / (P.B.h + .9), 84); P.zmax = Math.max(1, 46 / P.fit); P.z = clamp(P.z, 1, P.zmax); pan(0, 0); }
    function pan(dx, dy) { const s = P.fit * P.z, mx = Math.max(0, (P.B.w * s - P.a.w) / 2 + s * .6), my = Math.max(0, (P.B.h * s - P.a.h) / 2 + s * .8); if (P.z <= 1.01) { P.px = P.py = 0; } else { P.px = clamp(P.px + dx, -mx, mx); P.py = clamp(P.py + dy, -my, my); } P.s = s; P.ox = P.a.x + P.a.w / 2 - P.B.w * s / 2 + P.px; P.oy = P.a.y + P.a.h / 2 - P.B.h * s / 2 + P.py; }
    function zoomTo(z, mx, my) { const s0 = P.s, cx = (mx - P.ox) / s0, cy = (my - P.oy) / s0; P.z = clamp(z, 1, P.zmax); pan(0, 0); pan(mx - (P.ox + cx * P.s), my - (P.oy + cy * P.s)); }
    const toS = (a, b) => [P.ox + a * P.s, P.oy + b * P.s], onView = d => { const b = d.box; return P.ox + b[2] * P.s > 0 && P.ox + b[0] * P.s < W && P.oy + b[3] * P.s > 0 && P.oy + b[1] * P.s < H; };
    const coat = d => d.red ? Art.RED : Art.COATS[d.coat], busy = d => P.movers.some(m => m.d === d);
    const inB = (c, f) => { c.save(); c.setTransform(D * P.s, 0, 0, D * P.s, D * P.ox, D * P.oy); f(c); c.restore(); };
    function layers() { // 草地一层、狗一层；狗走了只擦它那几格
      for (const c of [A, B2]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W * D + 1, H * D + 1); }
      inB(A, c => { Art.lawn(c, P.B, P.land); for (const f of P.flowers) if (f.k >= 1) Art.flower(c, f.x, f.y, f.r, f.c, f.a); }); const list = P.B.dogs.filter(d => !d.gone && onView(d)); still = list.length > 130; inB(B2, c => { for (const d of list) if (!busy(d)) stamp(c, d); }); drawn = { s: P.s, ox: P.ox, oy: P.oy };
    }
    const fine = () => P.s * D > 20;
    function stamp(c, d) { if (still) Art.tail(c, d.T, coat(d), Math.sin(d.id * 5) * .8); Art.dog(c, d.T, coat(d), { fine: fine(), nap: Rules.asleep(P.B, d) }); if (Rules.asleep(P.B, d)) badge(c, d); }
    function badge(c, d) { const p = d.T.at(Math.max(.1, d.T.n * .5 - .3)), r = Math.max(.36, 8.5 / P.s), n = d.wake - P.B.out; Art.oval(c, p[0], p[1], r, r, 0, '#fff'); Art.oval(c, p[0], p[1], r * .86, r * .86, 0, '#3a50ad'); c.save(); c.translate(p[0], p[1]); c.scale(r / 10, r / 10); c.fillStyle = '#fff'; c.font = `${n > 99 ? 9 : 12}px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, 0, .6); c.restore(); }
    const wipe = d => { if (!drawn) return; inB(B2, c => d.cells.forEach(k => c.clearRect(k % P.B.w, k / P.B.w | 0, 1, 1))); }, redraw = d => { if (drawn) { wipe(d); inB(B2, c => stamp(c, d)); } };

    // ---------- 点一只狗 ----------
    function pick(mx, my) { const a = (mx - P.ox) / P.s, b = (my - P.oy) / P.s, R = clamp(22 / P.s, .5, 1.3); let best = null, v = R; const i0 = Math.floor(a), j0 = Math.floor(b), r = Math.ceil(R); for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= P.B.w || j >= P.B.h) continue; const o = P.B.own[j * P.B.w + i]; if (o < 0) continue; const q = i === i0 && j === j0 ? 0 : Math.hypot(a - i - .5, b - j - .5) - .35; if (q < v) { v = q; best = P.B.dogs[o]; } } return best; }
    function act(d) {
      if (P.phase !== 'play' || d.gone || busy(d)) return; P.hint = null; if (tip && P.B.out) tip = null; sound.wake();
      if (Rules.asleep(P.B, d)) { say(T().nap(d.wake - P.B.out)); sound.play('snore'); const p = d.T.at(d.T.n), q = toS(p[0], p[1]); for (let i = 0; i < 3; i++) parts.push({ k: 'z', x: q[0] + 8, y: q[1] - 8, vx: 14 + i * 6, vy: -34 - i * 12, t: -i * .18, l: 1.1, r: 11 + i * 4 }); return; }
      const b = Rules.block(P.B, d), head = d.T.at(d.T.n), h = toS(head[0], head[1]);
      if (!b) {
        const woke = P.B.dogs.filter(q => !q.gone && q.wake === P.B.out + 1), naps = P.B.dogs.filter(q => q !== d && !q.gone && q.wake > P.B.out); Rules.leave(P.B, d); wipe(d); P.movers.push({ d, adv: 0, v: 5, out: true, foot: 0 }); naps.forEach(redraw);
        P.streak = t - P.last < 2.2 ? P.streak + 1 : 0; P.last = t; sound.play('bark', P.streak); if (woke.length) sound.play('wake'); woke.forEach(q => { const p = q.T.at(q.T.n), s = toS(p[0], p[1]); parts.push({ k: 'txt', s: '!', x: s[0], y: s[1] - 14, vy: -30, vx: 0, t: 0, l: .8, r: 26, c: '#fff' }); }); buzz(8);
        for (let i = 0; i < 6; i++) parts.push({ k: 'puff', x: h[0], y: h[1], vx: (Math.random() - .5) * 90 - DX[d.d] * 50, vy: (Math.random() - .5) * 90 - DY[d.d] * 50, t: 0, l: .45, r: 3 + Math.random() * 5 });
        if (parts.filter(p => p.k === 'txt').length < 4 && (P.streak % 3 === 0 || P.B.left < 6)) parts.push({ k: 'txt', s: T().woof[Math.random() * T().woof.length | 0], x: clamp(h[0], 30, W - 30), y: h[1] - P.s * .6 - 6, vx: 0, vy: -36, t: 0, l: .8, r: 20, c: '#fff' });
        if (P.total >= 60 && P.B.out % 30 === 0 && P.lives < 3) { P.lives++; say(T().bonus); sound.play('bone'); }
        if (!P.B.left) { P.phase = 'clear'; P.endAt = t; finish(); } else note();
      } else {
        const known = d.red && d.hit === b.by; P.movers.push({ d, adv: 0, v: 6, gap: b.gap + .42, hitAt: b, known, back: false }); wipe(d); d.hit = b.by; d.was = d.red; P.streak = 0; P.last = -9; buzz(5);
      }
    }
    function bump(m) { // 撞上的那一下
      const d = m.d, p = d.T.at(d.T.n + m.gap + .4), q = toS(p[0], p[1]); d.red = true; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + Math.random(); parts.push({ k: 'star', x: q[0], y: q[1], vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, t: 0, l: .5, r: 5 + Math.random() * 3 }); }
      if (m.hitAt.by >= 0) { const o = P.B.dogs[m.hitAt.by]; if (!o.gone && !busy(o)) P.movers.push({ d: o, jolt: 0, dx: DX[d.d], dy: DY[d.d] }), wipe(o); }
      if (m.known) { sound.play('thud'); shake = .15; say(T().again, 2); return; }
      if (P.phase !== 'play') return; P.lives--; P.bumps++; flash = 1; shake = .32; P.drop = { t: 0, i: P.lives }; sound.play('bump'); buzz([30, 30, 50]); if (m.hitAt.by < 0) say(T().tree); note(); if (P.lives <= 0) { P.phase = 'over'; P.endAt = t; }
    }
    const starsOf = () => P.cont ? 1 : P.bumps === 0 ? 3 : P.bumps <= 2 ? 2 : 1;
    function finish() { P.stars = starsOf(); if (P.mode === 'lv') { save.stars[P.i] = Math.max(save.stars[P.i] || 0, P.stars); save.cur = Math.min(Levels.length - 1, P.i + 1); } else save.free++; save.play = null; put(); P.word = Math.random() * T().win.length | 0; const cells = P.B.lawn.map((v, i) => v && !P.B.tree[i] ? i : -1).filter(i => i >= 0), n = Math.min(260, Math.max(14, cells.length * .42)) | 0, step = cells.length / n; for (let k = 0; k < n; k++) { const c = cells[Math.floor((k + Math.random() * .9) * step)]; if (c === undefined) continue; const a = c % P.B.w + .5, b = (c / P.B.w | 0) + .5; P.flowers.push({ x: a + (Math.random() - .5) * .4, y: b + (Math.random() - .5) * .4, r: .32 + Math.random() * .26, c: P.land.fl[Math.random() * P.land.fl.length | 0], a: Math.random() * 6, k: 0, w: Math.hypot(a - P.B.w / 2, b - P.B.h / 2) / Math.max(P.B.w, P.B.h) * 1.3 }); } }
    function hint() { if (P.phase !== 'play') return; const m = Rules.movable(P.B).filter(d => !busy(d)); if (!m.length) return; const c = [W / 2, P.a.y + P.a.h / 2]; let b = null, v = 1e9; for (const d of m) { const p = d.T.at(d.T.n), q = toS(p[0], p[1]), k = Math.hypot(q[0] - c[0], q[1] - c[1]); if (k < v) { v = k; b = d; } } P.hint = b; if (P.z > 1.01) { const p = b.T.at(b.T.n), q = toS(p[0], p[1]); if (q[0] < 40 || q[0] > W - 40 || q[1] < P.a.y + 20 || q[1] > P.a.y + P.a.h - 20) pan(c[0] - q[0], c[1] - q[1]); } sound.play('hint'); }

    // ---------- 按键 ----------
    function press(id) {
      sound.wake(); sound.play('tap');
      if (id === 'sound') { save.sound = sound.on = !save.sound; put(); } else if (id === 'lang') { save.lang = save.lang === 'zh' ? 'en' : 'zh'; put(); onLang(save.lang); }
      else if (id === 'start') { if (homeRun < 0) { homeRun = 0; homeNext = () => { const s = save.play; if (s && s.mode === 'lv') open('lv', s.i, s); else open('lv', save.cur); }; sound.play('bark', 3); } }
      else if (id === 'free') { if (homeRun < 0) { homeRun = 0; homeNext = () => { const s = save.play; if (s && s.mode === 'free') open('free', s.i, s); else open('free', save.free); }; sound.play('bark', 2); } }
      else if (id === 'pick') { S.screen = 'levels'; page = save.cur / 12 | 0; } else if (id === 'home') goHome(); else if (id === 'levels') { const m = P && P.mode; note2(); if (m === 'free') goHome(); else { page = P ? P.i / 12 | 0 : page; P = null; S.over = null; S.screen = 'levels'; } }
      else if (id === 'prev') page = (page + 4) % 5; else if (id === 'nextp') page = (page + 1) % 5; else if (id.startsWith('lv')) { const i = +id.slice(2), s = save.play; open('lv', i, s && s.mode === 'lv' && s.i === i ? s : null); }
      else if (id === 'hint') hint(); else if (id === 'zoom') { if (P.z > 1.05) { P.z = 1; pan(0, 0); } else { const d = P.B.dogs.find(d => !d.gone && Rules.free(P.B, d)); zoomTo(clamp(30 / P.fit, 1.6, P.zmax), W / 2, P.a.y + P.a.h / 2); } }
      else if (id === 'again') open(P.mode, P.i); else if (id === 'next') next(); else if (id === 'more') { P.lives = 3; P.cont = true; P.phase = 'play'; S.over = null; note(); sound.play('bone'); }
    }
    const note2 = () => { if (P && P.phase === 'play') note(); };
    const hit = (a, b) => { for (let i = btns.length - 1; i >= 0; i--) { const k = btns[i]; if (a >= k.x - 4 && a <= k.x + k.w + 4 && b >= k.y - 4 && b <= k.y + k.h + 4) return k.id; } return null; };
    function down(id, a, b) {
      if (ptr.size >= 2) return; ptr.set(id, { a, b, a0: a, b0: b, drag: false }); sound.wake();
      if (ptr.size === 2) { hot = null; if (P) P.press = null; const q = [...ptr.values()]; q.forEach(k => k.drag = true); if (P && !S.over) pinch = { d: Math.hypot(q[0].a - q[1].a, q[0].b - q[1].b), z: P.z, mx: (q[0].a + q[1].a) / 2, my: (q[0].b + q[1].b) / 2 }; return; }
      hot = hit(a, b); if (!hot && S.screen === 'play' && !S.over && P.phase === 'play' && b > P.a.y - 30 && b < P.a.y + P.a.h + 20) { P.press = pick(a, b); P.pressT = 0; }
    }
    function move(id, a, b) {
      const p = ptr.get(id); if (!p) return; const dx = a - p.a, dy = b - p.b; p.a = a; p.b = b;
      if (pinch && ptr.size === 2) { const q = [...ptr.values()], mx = (q[0].a + q[1].a) / 2, my = (q[0].b + q[1].b) / 2; pan(mx - pinch.mx, my - pinch.my); pinch.mx = mx; pinch.my = my; zoomTo(pinch.z * Math.hypot(q[0].a - q[1].a, q[0].b - q[1].b) / pinch.d, mx, my); settle = .12; return; }
      if (!p.drag && Math.hypot(a - p.a0, b - p.b0) > 12) { p.drag = true; p.sw = true; if (hot && hit(a, b) !== hot) hot = null; if (P) P.press = null; }
      if (p.drag && P && !S.over && !hot && P.z > 1.01) { pan(dx, dy); settle = .12; }
    }
    function up(id, a, b) {
      const p = ptr.get(id); if (!p) return; ptr.delete(id); if (pinch) { if (ptr.size < 2) pinch = null; return; }
      if (hot) { const h = hot; hot = null; if (hit(a, b) === h) press(h); return; } if (S.screen === 'levels' && p.drag && Math.abs(a - p.a0) > 50) { press(a < p.a0 ? 'nextp' : 'prev'); return; }
      if (P && P.press) { const d = P.press; P.press = null; if (!p.drag) act(d); }
    }
    const cancel = () => { ptr.clear(); hot = null; pinch = null; if (P) P.press = null; };
    function wheel(a, b, dy) { if (P && !S.over) { zoomTo(P.z * Math.exp(-dy * .0016), a, b); settle = .12; } }
    function key(k) { k = k.toLowerCase(); const m = { h: 'hint', z: 'zoom', r: 'again', escape: S.screen === 'play' ? 'levels' : 'home', enter: S.over === 'win' ? 'next' : S.over === 'lose' ? 'more' : S.screen === 'home' ? 'start' : '' }[k]; if (m && btns.some(b => b.id === m)) { press(m); return true; } return false; }

    // ---------- 往前走一帧 ----------
    function tick(dt) { t += dt; step(dt); draw(dt); }
    function step(dt) {
      if (tip && (tip.t -= dt) <= 0) tip = null; flash = Math.max(0, flash - dt * 1.7); shake = Math.max(0, shake - dt); settle = Math.max(0, settle - dt);
      for (const p of parts) { p.t += dt; if (p.t > 0) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 2.5; p.vy *= 1 - dt * 2.5; } } parts = parts.filter(p => p.t < p.l);
      if (homeRun >= 0) { homeRun += dt; if (homeRun > .95) { const f = homeNext; homeRun = -1; homeNext = null; f(); } }
      if (!P) return; if (P.press) P.pressT += dt; if (P.drop && (P.drop.t += dt) > .6) P.drop = null;
      for (const m of P.movers.slice()) {
        if (m.jolt !== undefined) { m.jolt += dt; if (m.jolt > .26 || m.d.gone) { m.done = true; } continue; }
        if (m.out) { m.v = Math.min(m.v + dt * 2600 / P.s, 1500 / P.s + 6); m.adv += m.v * dt; m.foot -= m.v * dt; if (m.foot < 0 && parts.length < 90) { m.foot = Math.max(.7, 26 / P.s); const p = m.d.T.at(m.adv + .2), q = toS(p[0], p[1]); m.side = -(m.side || 1); parts.push({ k: 'paw', x: q[0] - Math.sin(p[2]) * P.s * .18 * m.side, y: q[1] + Math.cos(p[2]) * P.s * .18 * m.side, vx: 0, vy: 0, t: 0, l: .9, r: clamp(P.s * .16, 2.2, 7), a: p[2] }); } const p = m.d.T.at(m.adv), q = toS(p[0], p[1]), e = P.s * 1.2; if (q[0] < -e || q[1] < -e || q[0] > W + e || q[1] > H + e) m.done = true; }
        else if (!m.back) { m.v += dt * 1700 / P.s; m.adv += m.v * dt; if (m.adv >= m.gap) { m.adv = m.gap; m.back = true; m.hold = .09; bump(m); } }
        else if (m.hold > 0) m.hold -= dt; else { m.adv -= (4 + m.gap * 3.4) * dt; if (m.adv <= 0) m.done = true; }
      }
      const done = P.movers.filter(m => m.done); if (done.length) { P.movers = P.movers.filter(m => !m.done); done.forEach(m => { if (!m.d.gone && !busy(m.d)) redraw(m.d); }); }
      if (P.phase === 'clear') { const q = t - P.endAt; if (!P.movers.length || q > 1.6) { P.bloom += dt; if (!P.rang) { P.rang = true; sound.play('win'); buzz([20, 40, 20, 40, 60]); } let fresh = false; for (const f of P.flowers) if (f.k < 1) { f.k = clamp((P.bloom - f.w) / .28, 0, 1); if (f.k >= 1) fresh = true; } if (P.bloom > 1.25 && !S.over) { S.over = 'win'; P.cardT = 0; } } }
      if (P.phase === 'over' && !S.over && t - P.endAt > .9) { S.over = 'lose'; P.cardT = 0; sound.play('lose'); } if (S.over) P.cardT = (P.cardT || 0) + dt;
    }

    // ---------- 画 ----------
    const txt = (s, a, b, size, c, o = {}) => { x.font = `${o.w || 400} ${size}px ${FONT}`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; if (o.max) { let k = x.measureText(s).width; if (k > o.max) { size *= o.max / k; x.font = `400 ${size}px ${FONT}`; } } if (o.line) { x.lineJoin = 'round'; x.lineWidth = o.lw || size * .22; x.strokeStyle = o.line; x.strokeText(s, a, b); } x.fillStyle = c; x.fillText(s, a, b); };
    function button(id, a, b, w, h, o) { const p = hot === id ? 3 : 0, r = o.r ?? h * .42; x.fillStyle = o.dark || 'rgba(70,30,0,.28)'; Art.rr(x, a, b + 5, w, h, r); x.fill(); x.fillStyle = o.fill || '#fff'; Art.rr(x, a, b + p, w, h, r); x.fill(); if (o.icon) Art.icon(x, o.icon, o.label ? a + h * .55 : a + w / 2, b + p + h / 2, h * .62, o.ink || '#4a2a12'); if (o.label) txt(o.label, a + w / 2 + (o.icon ? h * .25 : 0), b + p + h / 2 + 1, o.size || h * .44, o.ink || '#4a2a12', { max: w - 26 - (o.icon ? h * .5 : 0) }); btns.push({ id, x: a, y: b, w, h }); }
    function wrap(s, size, max) { x.font = `400 ${size}px ${FONT}`; const w = save.lang === 'zh' ? [...s] : s.split(/(?<= )/), o = ['']; for (const k of w) { if (x.measureText(o[o.length - 1] + k).width > max && o[o.length - 1]) o.push(''); o[o.length - 1] += k; } return o; }
    function draw(dt) { btns = []; x.setTransform(D, 0, 0, D, 0, 0); if (S.screen === 'home') home(); else if (S.screen === 'levels') levels(); else play(dt); }

    const HOME = [1, 2, 3, 4, 9, 14, 19, 18, 17, 16, 15, 20, 25, 30]; // 首页那只超长狗走的格子，宽 5 格
    const homeDog = Art.track(HOME, 2, 5), homeB = { w: 1, h: 1 };
    function meadow(L) { x.fillStyle = L.lawn; x.fillRect(0, 0, W, H); const u = Math.max(56, W / 7); x.fillStyle = L.lawn2; for (let i = 0; i * u < W; i += 2) x.fillRect(i * u, 0, u, H); }
    function home() {
      const L = Art.LAND[0]; meadow(L); const avail = H - top - bot, s = Math.min(W / 5.15, 104, avail / 8.9), ox = W / 2 - s * 2.5, oy = top + Math.max(54, (avail - s * 7.2) * .42);
      const deco = [[.4, -.75, 0], [4.55, 6.45, 2], [3.3, 8.45, 1], [.45, 8.3, 0], [4.7, 8.3, 2], [2.2, -.9, 1], [-1.2, 2, 1], [6.3, 3.2, 0], [6, 6, 1], [-1.4, 5.4, 2], [-2.6, .4, 0], [7.6, .8, 2]]; for (const [a, b, c] of deco) Art.flower(x, ox + a * s, oy + b * s, s * .15, L.fl[c], a);
      x.save(); x.translate(ox, oy); x.scale(s, s); const run = homeRun < 0 ? 0 : homeRun * homeRun * 21 + homeRun * 2; x.save(); x.translate(.09, .17); x.globalAlpha = .18; x.lineCap = x.lineJoin = 'round'; Art.stroke(x, homeDog.line(run, run + homeDog.n), .62, '#1c3a08'); x.restore(); Art.tail(x, homeDog, Art.COATS[0], Math.sin(t * 9) * .9, run); Art.dog(x, homeDog, Art.COATS[0], { fine: true, adv: run, run: homeRun < 0 ? 0 : homeRun * 40, blink: t % 3.4 < .13 });
      // 两只小的在草地上
      for (const [c, d, k, q] of [[[5 * 7 + 3, 5 * 7 + 4], 1, 2, 1], [[5 * 7 + 2, 5 * 7 + 1], 3, 3, 2]]) if (avail > s * 8.6) { const T2 = Art.track(c, d, 5); x.save(); x.translate(q === 1 ? .25 : -.1, .15); Art.tail(x, T2, Art.COATS[k], Math.sin(t * 7 + q * 2)); Art.dog(x, T2, Art.COATS[k], { fine: true, blink: (t + q) % 2.9 < .12 }); x.restore(); } x.restore();
      const zh = save.lang === 'zh', [a, b] = T().big, f = s * (zh ? .98 : .86); txt(a, ox + s * 1.95, oy + s * 1.42, f, '#fff', { line: '#4a2a12', lw: f * .2, max: s * 3.5 }); txt(b, ox + s * 1.95, oy + s * (zh ? 2.47 : 2.4), f, '#ffe05a', { line: '#4a2a12', lw: f * .2, max: s * 3.55 });
      const bx = ox + s * 1.12, bw = s * 3.78, bh = clamp(s * .78, 46, 66), any = Object.keys(save.stars).length || save.play; button('start', bx, oy + s * 4.1, bw, bh, { label: any ? T().go(save.cur + 1) : T().start, fill: '#ff5a3c', dark: '#b8321a', ink: '#fff', size: bh * .46 }); button('pick', bx, oy + s * 4.1 + bh + 16, bw / 2 - 6, bh * .86, { label: T().pick }); button('free', bx + bw / 2 + 6, oy + s * 4.1 + bh + 16, bw / 2 - 6, bh * .86, { label: T().free });
      const q = s > 56 ? wrap(T().sub, 17, bw) : []; q.forEach((r, i) => txt(r, bx + bw / 2, oy + s * 4.1 + bh * 1.86 + 46 + i * 22, 17, '#2f5a14'));
      button('sound', W - 60, top + 10, 44, 42, { icon: save.sound ? 'on' : 'off' }); button('lang', W - 124, top + 10, 56, 42, { label: T().lang, size: 18 });
    }
    function levels() {
      const L = Art.LAND[page]; x.fillStyle = L.bg; x.fillRect(0, 0, W, H); const cw = Math.min(W - 24, 520), x0 = (W - cw) / 2, y0 = top + 120, ch = H - y0 - bot - 40, g = 10, tw = (cw - g * 2) / 3, th = Math.min((ch - g * 3) / 4, tw * 1.25);
      button('home', 12, top + 10, 46, 44, { icon: 'back' }); txt('★ ' + Object.values(save.stars).reduce((a, b) => a + b, 0) + ' / 180', W - 16, top + 33, 20, L.ink, { al: 'right' });
      button('prev', x0, top + 64, 46, 42, { icon: 'back' }); button('nextp', x0 + cw - 46, top + 64, 46, 42, { icon: 'next' }); txt(T().lands[page], W / 2, top + 86, 30, '#fff', { line: L.ink, max: cw - 120 });
      for (let k = 0; k < 12; k++) { const i = page * 12 + k, a = x0 + k % 3 * (tw + g), b = y0 + (k / 3 | 0) * (th + g), now = i === save.cur, p = hot === 'lv' + i ? 3 : 0; x.fillStyle = L.edge; Art.rr(x, a, b + 5, tw, th, 16); x.fill(); x.fillStyle = now ? '#fff' : L.bg2; Art.rr(x, a, b + p, tw, th, 16); x.fill(); const im = thumb(i, Math.min(tw - 20, th - 44)); x.drawImage(im, a + tw / 2 - im.width / D / 2, b + p + (th - 30) / 2 - im.height / D / 2 + 2, im.width / D, im.height / D); txt(i + 1, a + tw / 2, b + p + (th - 30) / 2 + 3, Math.min(30, th * .28), '#fff', { line: L.ink }); const st = save.stars[i] || 0; for (let j = 0; j < 3; j++) Art.star(x, a + tw / 2 + (j - 1) * 20, b + p + th - 15, 8, j < st ? '#ffc928' : 'rgba(255,255,255,.55)', j < st ? L.ink : null, 2.5); btns.push({ id: 'lv' + i, x: a, y: b, w: tw, h: th }); }
      for (let i = 0; i < 5; i++) Art.oval(x, W / 2 + (i - 2) * 18, H - bot - 20, i === page ? 6 : 4, i === page ? 6 : 4, 0, i === page ? '#fff' : 'rgba(255,255,255,.55)');
    }
    function thumb(i, m) { const k = i + '_' + (m | 0); if (thumbs[k]) return thumbs[k]; const L = Levels[i], s = Math.max(1, m * D / Math.max(L.w, L.h)), c = mkCanvas(Math.ceil(L.w * s), Math.ceil(L.h * s)), y = c.getContext('2d'); y.fillStyle = Art.LAND[i / 12 | 0].lawn; for (let q = 0; q < L.g.length; q++) if (L.g[q] !== '-') y.fillRect(q % L.w * s, (q / L.w | 0) * s, s + .6, s + .6); return thumbs[k] = c; }

    function play(dt) {
      const L = P.land, B = P.B; x.fillStyle = L.bg; x.fillRect(0, 0, W, H); x.fillStyle = L.bg2; x.beginPath(); x.ellipse(W * .15, H * 1.02, W * .9, H * .2, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(W * 1.0, H * .02, W * .75, H * .13, 0, 0, TAU); x.fill();
      const same = drawn && drawn.s === P.s && drawn.ox === P.ox && drawn.oy === P.oy; if (!same && (!drawn || settle <= 0 || B.left < 110)) layers();
      const k = drawn.s === P.s ? 1 : P.s / drawn.s; x.save(); if (shake > 0) x.translate(Math.sin(t * 90) * shake * 22, Math.cos(t * 77) * shake * 12);
      const blit = c => x.drawImage(c.canvas, P.ox - drawn.ox * k, P.oy - drawn.oy * k, W * k, H * k); blit(A);
      x.save(); x.translate(P.ox, P.oy); x.scale(P.s, P.s); for (const f of P.flowers) if (f.k > 0 && (f.k < 1 || !f.set)) Art.flower(x, f.x, f.y, f.r * (f.k < 1 ? 1.25 * Math.sin(f.k * 2.2) : 1), f.c, f.a); x.restore();
      for (const p of parts) if (p.k === 'paw') paw(p); blit(B2);
      x.save(); x.translate(P.ox, P.oy); x.scale(P.s, P.s); if (!still) for (const d of B.dogs) if (!d.gone && !busy(d) && onView(d)) { const g = Math.sin(t * .8 + d.id * 2.1); Art.tail(x, d.T, coat(d), Rules.asleep(B, d) ? .3 : g > .1 ? Math.sin(t * 11 + d.id) * Math.min(1, g * 2) : .2); }
      if (!still) for (const d of B.dogs) if (!d.gone && !busy(d) && !Rules.asleep(B, d) && (t + d.id * 1.37) % 4.3 < .12 && onView(d)) Art.dog(x, d.T, coat(d), { fine: fine(), blink: true });
      const h = P.press || P.hint; if (h && !h.gone && !busy(h)) { lane(h, P.press ? 1 : .0); x.lineCap = x.lineJoin = 'round'; Art.stroke(x, h.T.line(0, h.T.n + .2), P.press ? .92 : .98 + Math.sin(t * 7) * .12, P.press ? '#fff' : '#ffef3a'); Art.tail(x, h.T, coat(h), Math.sin(t * 16)); Art.dog(x, h.T, coat(h), { fine: fine(), nap: Rules.asleep(B, h) }); if (Rules.asleep(B, h)) badge(x, h); }
      for (const m of P.movers) { const d = m.d; if (m.jolt !== undefined) { const q = Math.sin(m.jolt * 24) * (1 - m.jolt / .26) * .16; x.save(); x.translate(m.dx * q, m.dy * q); Art.tail(x, d.T, coat(d), 1); Art.dog(x, d.T, coat(d), { fine: fine(), blink: true, nap: Rules.asleep(B, d) }); if (Rules.asleep(B, d)) badge(x, d); x.restore(); continue; } Art.tail(x, d.T, coat(d), Math.sin(t * 30), m.adv); Art.dog(x, d.T, coat(d), { fine: fine(), adv: m.adv, run: m.adv * 5, blink: m.back }); }
      x.restore(); for (const p of parts) if (p.k !== 'paw' && p.t > 0) part(p); x.restore();
      if (flash > 0) { const r = Math.max(W, H) * .5, g = x.createRadialGradient(W / 2, H / 2, r * .45, W / 2, H / 2, r * 1.15); g.addColorStop(0, 'rgba(255,40,50,0)'); g.addColorStop(1, `rgba(255,40,50,${(flash * .75).toFixed(3)})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      hud(); if (S.over) card();
    }
    function lane(d, a) { if (!a) return; const p = d.T.at(d.T.n + .55), e = Math.max(P.B.w, P.B.h) + 9; x.save(); x.lineCap = 'round'; for (const [w, c] of [[.34, 'rgba(40,20,0,.55)'], [.2, '#fff']]) { x.setLineDash([.01, .5]); x.lineDashOffset = -t * 2.4 % .51; x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(p[0] + DX[d.d] * e, p[1] + DY[d.d] * e); x.stroke(); } x.restore(); }
    function paw(p) { x.globalAlpha = .4 * (1 - p.t / p.l); x.save(); x.translate(p.x, p.y); x.rotate(p.a); Art.oval(x, 0, 0, p.r * .6, p.r * .5, 0, P.land.ink); for (const q of [-.6, 0, .6]) Art.oval(x, p.r * .75 - Math.abs(q) * p.r * .3, q * p.r * .8, p.r * .24, p.r * .2, 0, P.land.ink); x.restore(); x.globalAlpha = 1; }
    function part(p) { const k = p.t / p.l; x.globalAlpha = clamp((1 - k) * 2, 0, 1); if (p.k === 'puff') Art.oval(x, p.x, p.y, p.r * (1 + k), p.r * (1 + k), 0, 'rgba(255,255,255,.85)'); else if (p.k === 'star') Art.star(x, p.x, p.y, p.r, '#ffe05a', '#7a3a00', 2); else txt(p.k === 'z' ? 'Z' : p.s, p.x, p.y, p.r * (k < .15 ? .5 + k * 3.4 : 1), '#fff', { line: P.land.ink, lw: 5 }); x.globalAlpha = 1; }
    function hud() {
      const I = P.land.ink, y = top + 10; if (P.z > 1.01) { x.fillStyle = P.land.bg; x.fillRect(0, 0, W, P.a.y - 18); x.fillRect(0, P.a.y + P.a.h + 14, W, H); x.fillStyle = 'rgba(60,20,0,.14)'; x.fillRect(0, P.a.y - 18, W, 4); } button('levels', 12, y, 46, 44, { icon: 'back' }); txt(P.mode === 'lv' ? T().level(P.i + 1) : T().freeN(P.i), W / 2, y + 13, 24, '#fff', { line: I, max: W - 250 }); txt(T().left(P.B.left), W / 2, y + 39, 17, I, { max: W - 240 });
      for (let i = 0; i < 3; i++) { const a = W - 27 - (2 - i) * 33, b = y + 22; Art.bone(x, a, b, 23, i < P.lives ? '#fff' : 'rgba(255,255,255,.28)', i < P.lives ? I : null); if (P.drop && P.drop.i === i) { const k = P.drop.t / .6; x.globalAlpha = 1 - k; Art.bone(x, a + k * 6, b + k * k * 90, 23 * (1 + k * .3), '#ffb3b3', '#a3141c'); x.globalAlpha = 1; } }
      const bw = Math.min(W - 24, 420), bx = (W - bw) / 2, by = y + 54; x.fillStyle = 'rgba(255,255,255,.45)'; Art.rr(x, bx, by, bw, 8, 4); x.fill(); const q = 1 - P.B.left / P.total; if (q > 0) { x.fillStyle = '#ff5a3c'; Art.rr(x, bx, by, Math.max(8, bw * q), 8, 4); x.fill(); }
      if (P.phase === 'play') { const w = Math.min(108, (W - 48) / 3), b = H - bot - 66, zoom = P.fit < 30, n = zoom ? 3 : 2, x0 = W / 2 - (n * w + (n - 1) * 12) / 2; button('again', x0, b, w, 50, { icon: 'again' }); button('hint', x0 + w + 12, b, w, 50, { icon: 'hint', fill: '#ffe05a', dark: '#c98a10' }); if (zoom) button('zoom', x0 + (w + 12) * 2, b, w, 50, { icon: P.z > 1.05 ? 'unzoom' : 'zoom' }); }
      if (tip && !S.over) { const r = wrap(tip.s, 17, Math.min(W - 64, 420)); let w = 0; r.forEach(s => w = Math.max(w, x.measureText(s).width)); const h = r.length * 23 + 14, b = H - bot - 76 - h; x.globalAlpha = clamp(tip.t * 3, 0, 1); x.fillStyle = 'rgba(40,18,6,.88)'; Art.rr(x, W / 2 - w / 2 - 18, b, w + 36, h, 16); x.fill(); r.forEach((s, i) => txt(s, W / 2, b + 19 + i * 23, 17, '#fff')); x.globalAlpha = 1; }
    }
    function card() {
      const win = S.over === 'win', e = 1 - Math.pow(1 - clamp(P.cardT / .35, 0, 1), 3), w = Math.min(W - 24, 400), h = win ? 262 : 286, a = (W - w) / 2, b = H - bot - 14 - h + (1 - e) * (h + 80), c = Art.COATS[win ? P.i % 5 : 2]; if (!win) { x.fillStyle = `rgba(40,18,6,${.35 * e})`; x.fillRect(0, 0, W, H); }
      x.fillStyle = 'rgba(70,30,0,.25)'; Art.rr(x, a, b + 7, w, h, 28); x.fill(); x.fillStyle = '#fffaf0'; Art.rr(x, a, b, w, h, 28); x.fill(); Art.face(x, W / 2, b - 6 + Math.sin(t * 5) * 2, 52, c, !win); const I = '#4a2a12';
      if (win) { const last = P.mode === 'lv' && P.i + 1 === Levels.length; txt(last ? T().allDone : T().win[P.word], W / 2, b + 74, 29, I, { max: w - 40 }); for (let i = 0; i < 3; i++) { const k = clamp((P.cardT - .25 - i * .16) / .22, 0, 1), s = i < P.stars ? k * (1 + .5 * (1 - k)) : 1; if (s > 0) Art.star(x, W / 2 + (i - 1) * 52, b + 122 - (i === 1 ? 5 : 0), 20 * s, i < P.stars ? '#ffc928' : '#eadfce', i < P.stars ? I : null, 4); } txt(P.bumps ? T().bumped(P.bumps) : T().perfect, W / 2, b + 162, 17, '#8a6a4a'); button('next', a + 74, b + h - 78, w - 90, 56, { label: last ? T().home : T().next, fill: '#ff5a3c', dark: '#b8321a', ink: '#fff', size: 25 }); button('again', a + 16, b + h - 78, 48, 56, { icon: 'again', fill: '#f4e4cc', dark: '#d8c2a0', r: 18 }); }
      else { txt(T().lose, W / 2, b + 76, 29, I, { max: w - 40 }); txt(T().loseSub(P.B.left), W / 2, b + 108, 17, '#8a6a4a', { max: w - 40 }); button('more', a + 18, b + 134, w - 36, 56, { label: T().more, fill: '#ff5a3c', dark: '#b8321a', ink: '#fff', size: 24 }); button('again', a + 18, b + 208, w - 36, 50, { label: T().retry, fill: '#f4e4cc', dark: '#d8c2a0', size: 21 }); }
    }
    function resize(w, h, d, pad) { W = w; H = h; D = d; top = pad[0]; bot = pad[1]; A = mkCanvas(Math.round(w * d), Math.round(h * d)).getContext('2d'); B2 = mkCanvas(Math.round(w * d), Math.round(h * d)).getContext('2d'); drawn = null; thumbs = {}; layout(); }
    return { state: S, resize, tick, down, move, up, cancel, wheel, key, toS, open, get btns() { return btns; }, get play() { return P; }, get tip() { return tip; } };
  }
  G.App = { create };
})(typeof window === 'undefined' ? module.exports : window);
