// 玩法和界面。网页那边只管把触摸、时间和画布交进来
(function (G) {
  const M = typeof module !== 'undefined' && typeof window === 'undefined', req = (n, f) => G[n] || (M ? require(f)[n] : null);
  const Rules = req('Rules', './rules.js'), Gen = req('Gen', './gen.js'), Art = req('Art', './art.js'), Text = req('Text', './text.js'), Levels = req('Levels', './levels.js');
  const FONT = '"Lilita One","ZCOOL KuaiLe","PingFang SC","Noto Sans SC",sans-serif', TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = t => 1 - (1 - t) ** 3, back = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const sig = L => { let h = 7; for (const c of L.cols) for (const s of c) h = (h * 31 + s[0] * 97 + s[1]) % 1000003; return h; };

  function create(E) {
    const { ctx: x, mkCanvas, store, sound, buzz } = E;
    const save = Object.assign({ lang: E.lang, on: true, done: {}, last: 0, cur: null, photo: null }, store.get() || {}); if (!Text[save.lang]) save.lang = 'zh'; sound.on = save.on;
    const keep = () => store.set(save), T = () => Text[save.lang];
    let W = 390, H = 844, D = 1, pad = [0, 0], now = 0, page = 'home', btns = [], U = null, hold = null, toast = null, bgc = {}, sprites = new Map(), thumbs = {}, bits = [], over = null, press = null, scroll = 0, drag = null, sure = 0, busy = 0;
    const S = { save };

    // ---------- 小工具
    const font = (s, c = '#fff', al = 'center') => { x.font = '400 ' + s + 'px ' + FONT; x.fillStyle = c; x.textAlign = al; x.textBaseline = 'middle'; };
    function label(t, a, b, s, c, o, w = s * .2, al = 'center', max = 1e9) { font(s, c, al); const m = x.measureText(t).width; if (m > max) { s *= max / m; font(s, c, al); } if (o) { x.strokeStyle = o; x.lineWidth = w; x.lineJoin = 'round'; x.strokeText(t, a, b); } x.fillText(t, a, b); return Math.min(m, max); }
    const cut = (c, w, h) => { const k = mkCanvas(Math.max(1, Math.round(w * D)), Math.max(1, Math.round(h * D))); return [k, k.getContext('2d')]; };
    function bg(land) { const k = land; if (!bgc[k]) { const [c, g] = cut(0, W, H); g.scale(D, D); Art.back(g, W, H, land); bgc = { [k]: c }; } x.drawImage(bgc[k], 0, 0, W, H); }
    // 羊的图先画好存着。毛量分七档
    function sheep(c, k, size, mood = '', bare = false, step = 0) { const q = bare ? 'b' + Math.round(step) : Math.ceil(clamp(k, 0, 1) * 6), px = Math.max(8, Math.round(size / 4) * 4), key = c + q + mood + px; let s = sprites.get(key); if (!s) { if (sprites.size > 420) sprites.clear(); const [cv, g] = cut(0, px * 1.3, px * 1.3); g.scale(D * px, D * px); g.translate(.65, .68); bare ? Art.bare(g, c, mood, Math.round(step)) : Art.sheep(g, c, q / 6, mood); s = cv; sprites.set(key, s); } return s; }
    // 画一只羊，(a,b) 是脚底
    function putSheep(s, a, b, size, o = {}) {
      const c = s.hid && !o.show ? '#c9b79c' : typeof s.c === 'string' ? s.c : U.L.pal[s.c], k = o.bare ? 0 : .12 + .88 * s.w / Math.max(s.full, 1), im = sheep(c, k, size, o.mood || (s.hid && !o.show ? 'shut' : ''), o.bare, o.step); x.save(); x.translate(a, b); if (o.rot) x.rotate(o.rot); if (o.sx) x.scale(o.sx, o.sy || 1); if (o.alpha !== undefined) x.globalAlpha = o.alpha;
      if (o.shadow !== false) { x.fillStyle = 'rgba(40,30,60,.2)'; Art.el(x, 0, -size * .01, size * .34, size * .07); x.fill(); } x.drawImage(im, -size * .65, -size * 1.18, size * 1.3, size * 1.3);
      if (!o.bare && !o.noNum) { const t = s.hid && !o.show ? '?' : String(s.w), q = .11 + .88 * s.w / Math.max(s.full, 1) * .06, f = size * (t.length > 2 ? .27 : .33) * (.78 + .22 * k); label(t, 0, -size * (.7 + .05 * k), f, '#fff', Art.dark(c, .68), f * .3); } x.restore();
    }
    function button(id, a, b, w, h, o = {}) { const p = press && press.id === id ? 2 : 0; btns.push({ id, x: a - 4, y: b - 4, w: w + 8, h: h + 8, fn: o.fn }); const c = o.c || '#ff7f6b'; x.fillStyle = Art.dark(c, .36); Art.rr(x, a, b + 4, w, h, o.r || h * .42); x.fill(); x.fillStyle = c; Art.rr(x, a, b + p, w, h, o.r || h * .42); x.fill(); x.fillStyle = 'rgba(255,255,255,.25)'; Art.rr(x, a + 5, b + p + 3, w - 10, h * .3, h * .15); x.fill();
      x.save(); x.translate(a + (o.t ? h * .55 : w / 2), b + p + h / 2); if (o.icon) Art.icon(x, o.icon, h * (o.t ? .44 : .5)); x.restore(); if (o.t) label(o.t, a + w / 2 + (o.icon ? h * .26 : 0), b + p + h * .53, o.s || h * .4, '#fff', Art.dark(c, .45), h * .09, 'center', w - h * (o.icon ? 1.15 : .5)); }
    const say = (t, bad) => { toast = { t, at: now, bad }; };
    const burst = (a, b, n, cs, v = 130) => { for (let i = 0; i < n; i++) { const r = Math.random() * TAU, q = v * (.4 + Math.random() * .8); bits.push({ x: a, y: b, vx: Math.cos(r) * q, vy: Math.sin(r) * q - v * .5, c: cs[i % cs.length], t: 0, l: .5 + Math.random() * .5, s: 2.5 + Math.random() * 4, ball: false, r: 0 }); } };

    // ---------- 一局
    function open(lv, moves) {
      const L = lv === 'photo' ? save.photo : Levels[lv]; if (!L) return; let R0 = moves && Rules.replay(L, moves) || Rules.make(L);
      U = { lv, L, S: R0, vis: R0.done.slice(), jobs: [], fresh: [], runs: [], shake: {}, t0: now, land: lv === 'photo' ? 0 : lv / 8 | 0, tip: null, tipAt: now, stuck: false, won: 0, hint: null, qy: R0.cols.map(() => 0), A: null, preview: null, glow: null, knitN: 0, slots: R0.pen.map(a => a), demo: lv === 0 && !R0.moves.length };
      const n = lv === 'photo' ? 0 : lv + 1, t = T().tips[n]; U.tip = t || (L.cap === 4 && (n === 9 || !Object.keys(save.done).length) ? T().pen4 : null); page = 'play'; over = null; hold = null; toast = null; bits = []; sure = 0; save.last = lv; layout(); paintAll(); remember(); if (!U.S.left) finish();
    }
    function remember() { if (U && U.S.left) save.cur = { lv: U.lv, sig: sig(U.L), moves: U.S.moves }; else if (U && save.cur && save.cur.lv === U.lv) save.cur = null; keep(); }
    function layout() {
      if (!U) return; const top = pad[0] + 8, u = clamp(Math.min(W / 390, H / 800), .72, 1.25), wide = W > H * 1.05, bar = 46 * u; let P, X, Y, qx, qw, py;
      if (wide) { P = Math.min(H - top - bar - 46 - pad[1], W * .5); X = W * .27 - P / 2 + 8; X = Math.max(26, X); Y = top + bar + 20 + (H - top - bar - 40 - pad[1] - P) / 2; qx = X + P + 30; qw = W - qx - 16; py = top + bar + 12; } else { P = Math.min(W - 40 * u, (H - pad[0] - pad[1]) * .46, 620); X = (W - P) / 2; Y = top + bar + 14 * u; qx = 10; qw = W - 20; py = Y + P + 22 * u; }
      const n = U.L.n, s = Math.max(2, Math.floor(P * D / n)) / D; P = s * n; if (!wide) X = (W - P) / 2;
      const cap = U.S.cap, sw = Math.min(76 * u, (qw - (cap - 1) * 6) / cap), bot = H - pad[1] - 10 - 50 * u, colN = U.S.cols.length, cw = Math.min(92 * u, qw / colN), room = bot - (py + sw * 1.05) - 8, z = Math.min(cw * .86, room * .47, 84 * u);
      U.g = { u, wide, top, bar, P, X, Y, s, qx, qw, cx: qx + qw / 2, py, sw, sh: sw * 1.02, bot, cw, z, fy: py + sw * 1.05 + Math.max(4, (room - z * 2.3) * .4) + z * 1.02, gap: 0, big: clamp(s * 6.5, 30 * u, 52 * u) }; U.g.gap = clamp((bot - U.g.fy - 8) / 2.15, z * .4, z * .74);
    }
    const slotXY = i => { const g = U.g, c = U.S.cap, w = g.sw + 6; return [g.cx + (i - (c - 1) / 2) * w, g.py + g.sh * .94]; };
    const colXY = (i, r) => { const g = U.g; return [g.cx + (i - (U.S.cols.length - 1) / 2) * g.cw, g.fy + (r ? g.z * .1 + g.gap * r : 0)]; };
    const cellXY = c => { const g = U.g, n = U.L.n; return [g.X + (c % n + .5) * g.s, g.Y + ((c / n | 0) + .5) * g.s]; };
    function paintAll() { const n = U.L.n, k = Math.round(U.g.s * D); U.k = k; U.pic = mkCanvas(n * k, n * k); U.px = U.pic.getContext('2d'); [U.frame] = (() => { const b = 11 * U.g.u, [c, g] = cut(0, U.g.P + b * 5, U.g.P + b * 5); g.scale(D, D); Art.loom(g, b * 2.5, b * 2.5, U.g.P, b); U.b = b; return [c]; })(); for (let i = 0; i < n * n; i++) cell(i); U.A = null; U.glow = null; }
    function cell(i) { const n = U.L.n, k = U.k; Art.cell(U.px, i % n * k, (i / n | 0) * k, k, U.L.pal[U.S.g[i]], U.vis[i] ? 'done' : Rules.open(U.S, i) ? 'open' : ''); }
    const areas = () => U.A || (U.A = Rules.areas(U.S));
    function glow(c) { if (U.glow && U.glow.c === c) return U.glow.im; const n = U.L.n, k = U.k, im = mkCanvas(n * k, n * k), g = im.getContext('2d'); let any = false; for (const a of areas()) if (a.c === c) { any = true; g.fillStyle = '#fff'; for (const i of Rules.path(U.S, a.edge[0], 1e9)) g.fillRect(i % n * k, (i / n | 0) * k, k, k); } U.glow = { c, im: any ? im : null }; return U.glow.im; }

    function go(f, i, c) {
      const a = Rules.sheep(U.S, f, i), from = f === 'p' ? slotXY(i) : colXY(i, 0), start = hold && hold.a === a && hold.moved ? [hold.x, hold.y - hold.lift] : from, r = Rules.go(U.S, f, i, c); if (!r) return false;
      if (f === 'c') { U.qy[i] = 1; if (r.woke) U.shake['c' + i] = now; } else if (!r.rest) U.slots[i] = null;
      if (f === 'p') U.slots[i] = null; U.A = U.glow = U.preview = U.hint = null; U.demo = false; if (U.tip && U.S.moves.length > 1) U.tip = null; sure = 0;
      const near = new Set(r.cells); for (const k of r.cells) Rules.nb(U.L.n, k, j => near.add(j)); near.forEach(cell);
      U.jobs.push({ a, c: a.c, full: a.full, cells: r.cells, k: 0, t: 0, x: start[0], y: start[1], from: start, w: r.from, rest: r.rest, slot: r.slot, st: r.cells.length ? 'fly' : 'pen', dur: clamp(.3 + r.cells.length * .02, .35, 1.25) });
      sound.play(r.cells.length ? 'drop' : 'pen'); buzz(8); remember(); check(); return true;
    }
    function check() { U.stuck = !!U.S.left && !Rules.options(U.S).length ? now : false; }
    function snap() { for (const j of U.jobs) for (const c of j.cells) U.vis[c] = 1; U.jobs = []; U.fresh = []; U.vis = U.S.done.slice(); U.slots = U.S.pen.slice(); paintAll(); }
    function undo() { const m = U.S.moves.slice(); let i = m.length - 1; while (i >= 0 && m[i][0] === 'x') i--; if (i < 0) return say(T().noUndo); m.splice(i, 1); const L = U.L; U.S = Rules.replay(L, m) || Rules.make(L); U.stuck = false; over = null; U.hint = null; layout(); snap(); remember(); sound.play('undo'); }
    function again() { const lv = U.lv; U = null; save.cur = null; open(lv); }
    function grow() { Rules.grow(U.S); U.slots.push(null); over = null; U.stuck = false; layout(); paintAll(); remember(); sound.play('hint'); check(); }
    function finish() { U.won = now; const gold = !U.S.extra, k = U.lv; save.done[k] = Math.max(save.done[k] || 0, gold ? 2 : 1); save.cur = null; keep(); thumbs = {}; }

    // 点一下：自己找最大的同色块
    function auto(f, i) { const a = Rules.sheep(U.S, f, i), A = areas().filter(r => r.c === a.c).sort((p, q) => q.size - p.size); if (!A.length) { U.shake[f + i] = now; say(T().none, true); sound.play('no'); return; } const room = f === 'p' || Rules.free(U.S) >= 0, r = room ? A[0] : A.find(r => r.size >= a.w); if (!r) { U.shake[f + i] = now; say(T().full(a.w - A[0].size), true); sound.play('no'); return; } const mid = r.edge.reduce((m, c) => { const d = Math.abs(c % U.L.n - U.L.n / 2) - (c / U.L.n | 0) * 2; return d < m[1] ? [c, d] : m; }, [r.edge[0], 1e9])[0]; go(f, i, mid); }
    // 拖着的羊落在哪：{cell, cells, rest} 或 {pen} 或 {bad}
    function target() {
      const g = U.g, a = hold.a, n = U.L.n, px = hold.x, py = hold.y - hold.lift, m = 14; if (px > g.X - m && px < g.X + g.P + m && py > g.Y - m && py < g.Y + g.P + m) {
        let b = -1, bd = 1e9; const u = (px - g.X) / g.s - .5, v = (py - g.Y) / g.s - .5; for (const r of areas()) if (r.c === a.c) for (const c of r.edge) { const d = (c % n - u) ** 2 + ((c / n | 0) - v) ** 2; if (d < bd) { bd = d; b = c; } } if (b < 0) return { bad: 'none' };
        if (!U.preview || U.preview.cell !== b || U.preview.a !== a) U.preview = { a, cell: b, cells: Rules.path(U.S, b, a.w) }; const rest = a.w - U.preview.cells.length; return { cell: b, cells: U.preview.cells, rest, bad: rest && hold.f === 'c' && Rules.free(U.S) < 0 ? 'full' : '' };
      }
      const y0 = g.py - 16, y1 = g.py + g.sh + 10; if (hold.f === 'c' && hold.y > y0 - hold.lift * .3 && hold.y < y1 && Math.abs(px - g.cx) < g.qw / 2 + 6) return Rules.free(U.S) >= 0 ? { pen: true } : { bad: 'full0' }; return {};
    }

    // ---------- 时间
    function tick(dt) { now += dt; if (page === 'play' && U) step(dt); for (const b of bits) { b.t += dt; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 4; } bits = bits.filter(b => b.t < b.l); draw(); }
    function step(dt) {
      for (const j of U.jobs) {
        j.t += dt; if (j.st === 'fly') { const k = clamp(j.t / .2, 0, 1), to = cellXY(j.cells[0]); j.x = j.from[0] + (to[0] - j.from[0]) * ease(k); j.y = j.from[1] + (to[1] - j.from[1]) * ease(k) - Math.sin(k * Math.PI) * 18; if (k === 1) { j.st = 'knit'; j.t = 0; } }
        else if (j.st === 'knit') { const want = Math.min(j.cells.length, Math.ceil(j.cells.length * j.t / j.dur)); while (j.k < want) { const c = j.cells[j.k++]; U.vis[c] = 1; cell(c); U.fresh.push([c, now]); j.w--; if (j.k % 5 === 1) sound.play('knit', U.knitN++); } const c = cellXY(j.cells[Math.max(0, j.k - 1)]), q = 1 - Math.pow(.0001, dt); j.x += (c[0] - j.x) * q; j.y += (c[1] - j.y) * q; if (j.k >= j.cells.length) { j.t = 0; j.from = [j.x, j.y]; if (j.rest) j.st = 'pen'; else { j.st = 'gone'; U.runs.push({ c: U.L.pal[j.c], x: j.x, y: j.y, t: 0, d: j.x < U.g.X + U.g.P / 2 ? -1 : 1 }); burst(j.x, j.y - 14, 12, [U.L.pal[j.c], Art.lite(U.L.pal[j.c], .4), '#fff']); sound.play('bare'); } } }
        else if (j.st === 'pen') { const k = clamp(j.t / .34, 0, 1), to = slotXY(j.slot); j.x = j.from[0] + (to[0] - j.from[0]) * ease(k); j.y = j.from[1] + (to[1] - j.from[1]) * ease(k) - Math.sin(k * Math.PI) * 30; if (k === 1) { j.st = 'gone'; U.slots[j.slot] = U.S.pen[j.slot] === j.a ? j.a : U.slots[j.slot]; U.shake['p' + j.slot] = now; if (j.cells.length) sound.play('pen'); } }
      }
      U.jobs = U.jobs.filter(j => j.st !== 'gone'); U.fresh = U.fresh.filter(f => now - f[1] < .2); for (const r of U.runs) r.t += dt; U.runs = U.runs.filter(r => r.t < 1.7); U.qy = U.qy.map(v => Math.max(0, v - dt * 4.5));
      if (!U.jobs.length) { if (!U.S.left && !U.won) { finish(); sound.play('win'); buzz([20, 40, 30]); } if (U.stuck && !over) { over = { k: 'stuck', at: now }; sound.play('stuck'); buzz(40); } } if (U.won && !over && now - U.won > 1.1) over = { k: 'win', at: now };
      if (U.won && now - U.won < 2.2 && Math.random() < dt * 26) { const cs = U.L.pal; bits.push({ x: Math.random() * W, y: -12, vx: (Math.random() - .5) * 60, vy: 40 + Math.random() * 90, c: cs[Math.random() * cs.length | 0], t: 0, l: 3, s: 8 + Math.random() * 9, ball: true, r: 0 }); }
    }

    // ---------- 画
    function draw() { x.setTransform(D, 0, 0, D, 0, 0); x.globalAlpha = 1; btns = []; if (page === 'home') home(); else if (page === 'pick') album(); else play(); for (const b of bits) { x.save(); x.translate(b.x, b.y); x.rotate(b.r); x.globalAlpha = clamp((b.l - b.t) * 3, 0, 1); if (b.ball) { x.scale(b.s * 2, b.s * 2); Art.ball(x, b.c); } else { x.fillStyle = b.c; Art.el(x, 0, 0, b.s, b.s * .7); x.fill(); } x.restore(); } if (page === 'play' && over) panel(); if (toast) { const t = now - toast.at; if (t > 1.9) toast = null; else { const a = page === 'play' ? U.g.X + U.g.P / 2 : W / 2, y = page === 'play' ? U.g.Y + U.g.P - 26 : H * .6, s = 17; font(s); const w = Math.min(W - 30, x.measureText(toast.t).width + 34); x.globalAlpha = clamp((1.9 - t) * 4, 0, 1) * clamp(t * 10, 0, 1); x.fillStyle = toast.bad ? '#b5344c' : '#4b3346'; const cx = clamp(a, w / 2 + 8, W - w / 2 - 8); Art.rr(x, cx - w / 2, y - 18, w, 36, 18); x.fill(); label(toast.t, cx, y + 1, s, '#fff', null, 0, 'center', w - 24); x.globalAlpha = 1; } } if (busy) { x.fillStyle = 'rgba(40,25,60,.6)'; x.fillRect(0, 0, W, H); label(T().photoBusy, W / 2, H / 2, 24, '#fff'); } }
    const shade = () => U && U.land === 4 && page === 'play';

    function play() {
      const g = U.g, L = U.L, t = T(); bg(U.land); const ink = shade() ? '#fff' : '#4b3346';
      const bs = g.bar * .86; button('home', 10, g.top, bs, bs, { icon: 'home', c: '#8a6bd1' }); button('snd', W - 10 - bs, g.top, bs, bs, { icon: save.on ? 'on' : 'off', c: '#8a6bd1' });
      label(U.lv === 'photo' ? t.photoName : t.level(U.lv + 1), W / 2, g.top + bs * .3, 21 * g.u, ink, shade() ? null : 'rgba(255,255,255,.75)', 5); const tot = L.n * L.n, left = U.S.left + U.jobs.reduce((s, j) => s + j.cells.length - j.k, 0), pw = Math.min(150 * g.u, W * .4), q = 1 - left / tot; x.fillStyle = 'rgba(75,51,70,.28)'; Art.rr(x, W / 2 - pw / 2, g.top + bs * .68, pw, 9, 4.5); x.fill(); x.fillStyle = '#ff8f6b'; Art.rr(x, W / 2 - pw / 2, g.top + bs * .68, Math.max(9, pw * q), 9, 4.5); x.fill();
      // 织架和画
      const win = U.won ? now - U.won : 0; x.save(); if (win) { const k = 1 + .035 * Math.sin(Math.min(1, win / .5) * Math.PI); x.translate(g.X + g.P / 2, g.Y + g.P / 2); x.scale(k, k); x.translate(-g.X - g.P / 2, -g.Y - g.P / 2); }
      const b = U.b; x.drawImage(U.frame, g.X - b * 2.5, g.Y - b * 2.5, g.P + b * 5, g.P + b * 5); x.drawImage(U.pic, g.X, g.Y, g.P, g.P); if (U.won && !U.S.extra) { x.strokeStyle = '#ffd34d'; x.lineWidth = 5; x.strokeRect(g.X - 1, g.Y - 1, g.P + 2, g.P + 2); }
      for (const [c, at] of U.fresh) { const k = (now - at) / .2, [a, d] = cellXY(c), s = g.s * (1 + .7 * (1 - k)); x.globalAlpha = (1 - k) * .75; x.fillStyle = '#fff'; x.fillRect(a - s / 2, d - s / 2, s, s); } x.globalAlpha = 1;
      let tg = null; const sel = hold ? hold.a.c : U.hint && U.hint.cell >= 0 ? U.S.g[U.hint.cell] : -1;
      if (sel >= 0 && !U.won) { const im = glow(sel); if (im) { x.globalAlpha = .3 + .22 * Math.sin(now * 7); x.drawImage(im, g.X, g.Y, g.P, g.P); x.globalAlpha = 1; } }
      if (hold && hold.moved) { tg = target(); if (tg.cells) { const c = L.pal[hold.a.c]; x.globalAlpha = .92; for (const i of tg.cells) { const [a, d] = cellXY(i); x.fillStyle = tg.bad ? '#d94a5f' : c; x.fillRect(a - g.s / 2, d - g.s / 2, g.s + .3, g.s + .3); } x.globalAlpha = .5 + .3 * Math.sin(now * 9); x.fillStyle = '#fff'; for (const i of tg.cells) { const [a, d] = cellXY(i); x.fillRect(a - g.s * .16, d - g.s * .16, g.s * .32, g.s * .32); } x.globalAlpha = 1; } }
      if (win && win < 1) { const p = win * 1.5 - .25, lg = x.createLinearGradient(g.X + g.P * (p - .2), g.Y, g.X + g.P * (p + .2), g.Y + g.P * .3); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.5, 'rgba(255,255,255,.65)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = lg; x.fillRect(g.X, g.Y, g.P, g.P); } x.restore();
      if (!U.won) { pen(tg); queue(); const bw = (g.wide ? g.qw : W - 20) / 3 - 8, bx = g.wide ? g.qx : 10, bh = 44 * g.u; button('undo', bx + 4, g.bot, bw, bh, { icon: 'undo', c: '#4fa6d8', s: 17 * g.u }); button('hint', bx + bw + 12, g.bot, bw, bh, { icon: 'hint', c: '#f2a33a', s: 17 * g.u }); button('again', bx + bw * 2 + 20, g.bot, bw, bh, { icon: 'again', c: now < sure ? '#e0525f' : '#77b255', s: 17 * g.u }); }
      // 织着的羊
      for (const j of U.jobs) { if (j.st === 'knit' && j.k) { const [a, d] = cellXY(j.cells[j.k - 1]); x.strokeStyle = Art.dark(L.pal[j.c], .15); x.lineWidth = 2.4; x.beginPath(); x.moveTo(j.x, j.y - g.big * .5); x.quadraticCurveTo((a + j.x) / 2 + 9, (d + j.y) / 2 + 7, a, d); x.stroke(); } const hop = j.st === 'knit' ? Math.abs(Math.sin(now * 17)) * 4 : 0; putSheep({ c: j.c, w: Math.max(0, j.w), full: j.full }, j.x, j.y - hop, g.big, { mood: 'joy', rot: Math.sin(now * 17) * .06, shadow: j.st === 'knit' }); }
      for (const r of U.runs) { const k = r.t, a = r.x + r.d * (k < .35 ? 0 : (k - .35) * 340), y = r.y - (k < .35 ? Math.sin(k / .35 * Math.PI) * 26 : Math.abs(Math.sin((k - .35) * 15)) * 12) + Math.max(0, k - .35) * 50; putSheep({ c: r.c, w: 0, full: 1 }, a, y, g.big * 1.1, { bare: true, mood: 'joy', step: Math.sin(k * 15) > 0 ? 1 : -1, rot: k < .35 ? 0 : r.d * .12 }); }
      if (hold && hold.moved) { const s = Math.min(62 * g.u, g.z); putSheep(hold.a, hold.x, hold.y - hold.lift + s * .2, s, { rot: Math.sin(now * 10) * .08, shadow: false, show: true, mood: tg && tg.bad ? 'shut' : '' }); let w = '', bad = false; if (tg.cell !== undefined) { bad = !!tg.bad; w = bad ? t.full(tg.rest) : tg.rest ? t.rest(tg.rest) : t.all; } else if (tg.pen) w = t.penOk; else if (tg.bad) { bad = true; w = tg.bad === 'none' ? t.none : t.full0; } if (w) { const fs = 15 * g.u; font(fs); const ww = x.measureText(w).width + 22, cx = clamp(hold.x, ww / 2 + 6, W - ww / 2 - 6), y = Math.max(g.top + 14, hold.y - hold.lift - s * .98); x.fillStyle = bad ? '#b5344c' : '#4b3346'; Art.rr(x, cx - ww / 2, y - 14, ww, 28, 14); x.fill(); label(w, cx, y + 1, fs, '#fff'); } }
      if (U.demo && !hold) demo(); if (U.hint) hintHand(); if (U.tip && !U.won && !(hold && hold.moved)) { const w = Math.min(g.P + 10, W - 16), h = 34 * g.u, y = g.Y - 2, cx = g.X + g.P / 2, k = clamp((now - U.tipAt) * 4, 0, 1); x.globalAlpha = k * .95; x.fillStyle = '#4b3346'; Art.rr(x, cx - w / 2, y, w, h, h / 2); x.fill(); label(U.tip, cx, y + h * .53, 15.5 * g.u, '#fff', null, 0, 'center', w - 26); x.globalAlpha = 1; }
    }
    function pen(tg) {
      const g = U.g, S0 = U.S, free = S0.pen.filter(a => !a).length, warn = free === 0 ? 1 : free === 1 ? .5 + .5 * Math.sin(now * 5) : 0, w = (g.sw + 6) * S0.cap + 8, x0 = g.cx - w / 2;
      x.fillStyle = '#8a5a35'; Art.rr(x, x0, g.py - 2, w, g.sh + 8, 14); x.fill(); x.fillStyle = '#c58d55'; Art.rr(x, x0 + 2, g.py - 4, w - 4, g.sh + 6, 13); x.fill();
      for (let i = 0; i < S0.cap; i++) { const [a, b] = slotXY(i), sx = a - g.sw / 2; x.fillStyle = '#ffe9ae'; Art.rr(x, sx, g.py + 1, g.sw, g.sh - 4, 10); x.fill(); x.strokeStyle = 'rgba(190,140,60,.5)'; x.lineWidth = 2; x.lineCap = 'round'; x.beginPath(); for (let k = 0; k < 7; k++) { const u = sx + g.sw * (.14 + .12 * k), v = g.py + g.sh * (.62 + (k * 37 % 10) * .025); x.moveTo(u, v); x.lineTo(u + 5 - k % 3 * 4, v - 6); } x.stroke(); if (warn) { x.fillStyle = 'rgba(232,67,63,' + warn * .38 + ')'; Art.rr(x, sx, g.py + 1, g.sw, g.sh - 4, 10); x.fill(); } if (tg && tg.pen && i === Rules.free(S0)) { x.strokeStyle = '#ff7f6b'; x.lineWidth = 4; Art.rr(x, sx + 1, g.py + 2, g.sw - 2, g.sh - 6, 10); x.stroke(); } }
      for (let i = 0; i < S0.cap; i++) { const a = U.slots[i]; if (!a || S0.pen[i] !== a || (hold && hold.moved && hold.a === a)) continue; const [px, py] = slotXY(i), q = wob('p' + i), s = g.sw * .84; putSheep(a, px + q, py, s, { sy: 1, sx: 1, mood: hold && hold.a === a ? 'joy' : '' }); btns.push({ id: 'p' + i, x: px - g.sw / 2 - 3, y: g.py - 6, w: g.sw + 6, h: g.sh + 10, s: ['p', i] }); }
      x.fillStyle = '#a06a3c'; for (let i = 0; i <= S0.cap; i++) { const a = x0 + 4 + i * (g.sw + 6); Art.rr(x, a - 3, g.py - 8, 6, g.sh + 14, 3); x.fill(); } x.fillStyle = 'rgba(160,106,60,.95)'; Art.rr(x, x0, g.py + g.sh - 2, w, 6, 3); x.fill();
    }
    const wob = k => { const t = now - (U.shake[k] || -9); return t < .4 ? Math.sin(t * 50) * 5 * (1 - t / .4) : 0; };
    function queue() {
      const g = U.g; for (let i = 0; i < U.S.cols.length; i++) { const c = U.S.cols[i], off = U.qy[i]; for (let r = Math.min(3, c.length) - 1; r >= 0; r--) { const a = c[r]; if (hold && hold.moved && hold.a === a) continue; const [px, y0] = colXY(i, r), [, y1] = colXY(i, r + 1), y = y0 + (y1 - y0) * ease(off), s = g.z * (r ? .74 - .05 * r : 1 - .26 * off), q = r ? 0 : wob('c' + i); putSheep(a, px + q, y, s, { alpha: r ? .96 - r * .06 : 1, show: !r, mood: !r && hold && hold.a === a ? 'joy' : '', sx: 1, sy: 1 + (r ? 0 : .015 * Math.sin(now * 3 + i * 1.7)) }); if (!r) btns.push({ id: 'c' + i, x: px - g.cw / 2, y: y0 - g.z * 1.2, w: g.cw, h: g.z * 1.3, s: ['c', i] }); } if (c.length > 3) { const [px, y] = colXY(i, 2); label('+' + (c.length - 3), px + g.z * .46, y - g.z * .1, 14 * g.u, shade() ? '#fff' : '#4b3346', shade() ? '#211f48' : 'rgba(255,255,255,.8)', 4); } }
    }
    function handAt(a, b) { x.save(); x.translate(a, b); Art.hand(x, 44 * U.g.u); x.restore(); }
    function demo() { const o = Rules.options(U.S).find(m => m.f === 'c' && m.cell >= 0 && m.r.size > 30) || Rules.options(U.S)[0]; if (!o) return; const t = (now - U.t0) % 2.4; if (t > 2) return; const p = colXY(o.i, 0), q = cellXY(o.r.edge[o.r.edge.length >> 1]), k = ease(clamp((t - .5) / .9, 0, 1)), a = p[0] + (q[0] - p[0]) * k, b = p[1] - U.g.z * .3 + (q[1] - p[1] - 10) * k; if (k) { x.globalAlpha = .85; putSheep(o.a, a, b + 10, U.g.z * .8, { shadow: false }); x.globalAlpha = 1; } handAt(a + 12, b + 20); }
    function hintHand() { const h = U.hint, t = (now - h.at) % 1.8, p = h.f === 'c' ? colXY(h.i, 0) : slotXY(h.i), q = h.cell < 0 ? slotXY(Math.max(0, Rules.free(U.S))) : cellXY(h.cell), k = ease(clamp((t - .3) / .9, 0, 1)); if (hold) return; handAt(p[0] + (q[0] - p[0]) * k + 10, p[1] - U.g.z * .2 + (q[1] - p[1] + 8) * k + 14); }
    function panel() {
      const t = T(), g = U.g, k = back(clamp((now - over.at) / .35, 0, 1)), win = over.k === 'win', w = Math.min(350 * g.u, W - 24), h = (win ? 218 : 250) * g.u; let cx = W / 2, y = win ? Math.min(H - pad[1] - h - 14, g.Y + g.P + 44 * g.u) : H / 2 - h / 2; if (g.wide && win) { cx = g.qx + g.qw / 2; y = H / 2 - h / 2 + 20; } if (!win) { x.fillStyle = 'rgba(50,30,60,.45)'; x.fillRect(0, 0, W, H); btns = []; }
      const ww = g.wide && win ? Math.min(w, g.qw - 6) : w; x.save(); x.translate(cx, y + h / 2); x.scale(k, k); x.translate(-cx, -y - h / 2); x.fillStyle = 'rgba(60,35,50,.3)'; Art.rr(x, cx - ww / 2, y + 7, ww, h, 26); x.fill(); x.fillStyle = '#fffaf0'; Art.rr(x, cx - ww / 2, y, ww, h, 26); x.fill(); x.strokeStyle = '#e9cfa3'; x.lineWidth = 3; x.setLineDash([9, 7]); Art.rr(x, cx - ww / 2 + 7, y + 7, ww - 14, h - 14, 20); x.stroke(); x.setLineDash([]);
      const u = g.u, bw = ww - 48 * u, L = U.L; if (win) {
        // 光溜溜的羊排队跳舞
        const cs = L.pal.slice(0, 5); cs.forEach((c, i) => putSheep({ c, w: 0, full: 1 }, cx + (i - (cs.length - 1) / 2) * 52 * u, y + 8 * u - Math.abs(Math.sin(now * 6 + i * .8)) * 12, 54 * u, { bare: true, mood: 'joy', step: Math.sin(now * 6 + i * .8) > 0 ? 1 : -1, shadow: false }));
        const all = U.lv === Levels.length - 1 && Levels.every((_, i) => save.done[i]); label(all ? t.allDone : t.win[(U.lv === 'photo' ? 2 : U.lv) % 5], cx, y + 42 * u, 30 * u, '#ff7f6b', null, 0, 'center', ww - 40); label((U.lv === 'photo' ? '' : (save.lang === 'zh' ? '《' + L.zh + '》' : L.en + '. ')) + (U.S.extra ? t.plain : t.gold), cx, y + 76 * u, 15.5 * u, '#7a5a66', null, 0, 'center', ww - 40);
        const last = U.lv === 'photo' || U.lv >= Levels.length - 1; button(last ? 'home' : 'next', cx - bw / 2, y + 100 * u, bw, 48 * u, { t: last ? t.home : t.next, c: '#ff7f6b', s: 22 * u }); button('replay', cx - bw / 2, y + 160 * u, bw / 2 - 6, 38 * u, { t: t.replay, c: '#77b255', s: 16 * u }); button('pick', cx + 6, y + 160 * u, bw / 2 - 6, 38 * u, { t: t.pick, c: '#8a6bd1', s: 16 * u });
      } else { label(t.stuck, cx, y + 40 * u, 28 * u, '#e0525f'); label(t.stuckSub, cx, y + 72 * u, 15.5 * u, '#7a5a66', null, 0, 'center', ww - 40); button('back', cx - bw / 2, y + 94 * u, bw, 46 * u, { t: t.back, icon: 'undo', c: '#4fa6d8', s: 20 * u }); const can = U.S.extra < 2; if (can) button('grow', cx - bw / 2, y + 149 * u, bw, 40 * u, { t: t.more, icon: 'plus', c: '#f2a33a', s: 18 * u }); button('retry', cx - bw / 2, y + 198 * u, bw, 38 * u, { t: t.retry, c: '#77b255', s: 17 * u }); } x.restore();
    }

    // ---------- 首页和画册
    function thumb(i, s) { const k = i + ':' + Math.round(s); if (!thumbs[k]) { const L = i === 'photo' ? save.photo : Levels[i], ok = save.done[i], [c, g] = cut(0, s, s), q = c.width / L.n; for (let j = 0; j < L.n * L.n; j++) { const col = L.pal[parseInt(L.g[j], 36)], X = j % L.n * q, Y = (j / L.n | 0) * q; if (ok && q >= 3) Art.cell(g, X, Y, q + .4, col, 'done'); else { g.fillStyle = ok ? col : Art.mix(Art.CLOTH, '#b9a586', Art.lum(col) < .45 ? .55 : Art.lum(col) < .7 ? .3 : .05); g.fillRect(X, Y, q + .5, q + .5); } } thumbs[k] = c; } return thumbs[k]; }
    const nextLv = () => { const i = Levels.findIndex((_, i) => !save.done[i]); return i < 0 ? 0 : i; };
    const HERD = ['#e8433f', '#ffcd3a', '#3b8be6', '#fdf8ee', '#8e62d8', '#62b848', '#ffa3bb', '#ff8f35'];
    function home() {
      bg(0); const t = T(), wide = W > H * 1.05, u = clamp(Math.min(W / 390, H / 800), .7, 1.3) * (wide ? 1.15 : 1), cx = wide ? W * .3 : W / 2, top = pad[0] + 12, bs = 40 * u; button('snd', W - 12 - bs, top, bs, bs, { icon: save.on ? 'on' : 'off', c: '#8a6bd1' }); button('lang', W - 24 - bs * 2.5, top, bs * 1.5, bs, { t: t.lang, c: '#8a6bd1', s: 17 * u });
      const ty = wide ? H * .2 : top + bs + 48 * u; const row = t.big.length > 2; t.big.forEach((w, i) => { const s = (row ? 104 : 78) * u, y = row ? ty + (i % 2 ? 32 : 24) * u : ty + i * s * 1.02; x.save(); x.translate(cx + (row ? (i - 1) * s * 1.02 : 0), y); x.rotate(row ? (i - 1) * .06 : i ? .025 : -.03); label(w, 0, 5, s, '#4b3346', '#4b3346', s * .24); label(w, 0, 0, s, i ? '#ffcd3a' : '#fff', '#4b3346', s * .2); x.restore(); });
      const sy = ty + (save.lang === 'zh' ? 110 : 142) * u; label(t.sub, cx, sy, 17 * u, '#4b3346', 'rgba(255,255,255,.7)', 5, 'center', wide ? W * .5 : W - 30);
      // 晾着一张织好的画
      const P = Math.min(wide ? H * .58 : H * .27, W * .5), px = wide ? W * .74 : W / 2, py = wide ? H * .18 : sy + 34 * u, show = typeof save.last === 'number' && save.done[save.last] ? save.last : 7; const r = Math.sin(now * 1.1) * .018; x.save(); x.strokeStyle = '#7c4a2a'; x.lineWidth = 4; x.beginPath(); x.moveTo(px - P * .95, py - 6); x.quadraticCurveTo(px, py + 10, px + P * .95, py - 6); x.stroke(); x.translate(px, py); x.rotate(r); x.fillStyle = 'rgba(50,40,70,.2)'; x.fillRect(-P / 2 + 6, 8, P, P); hero(show, P); x.fillStyle = '#ff7f6b'; for (const a of [-.4, .4]) { Art.rr(x, a * P - 5, -10, 10, 24, 4); x.fill(); } x.restore();
      const by = wide ? H * .6 : H - pad[1] - 190 * u, bw = Math.min(290 * u, (wide ? W * .5 : W) - 50), hy = wide ? H - pad[1] - 14 : by - 14 * u, hx = wide ? W * .74 : W / 2, hw = wide ? W * .44 : W;
      HERD.forEach((c, i) => { const a = (i + .5) / HERD.length, z = 62 * u, hop = Math.max(0, Math.sin(now * 2.2 + i * 2.4)) ** 6 * 12; const naked = i === 5; putHerd(c, hx - hw / 2 + hw * a, hy - (i % 2) * 20 * u - hop, z, naked, i); });
      const cur = save.cur, nl = nextLv(); button('start', cx - bw / 2, by, bw, 58 * u, { t: cur ? cur.lv === 'photo' ? t.goPhoto : t.go(cur.lv + 1) : Object.keys(save.done).length ? t.go(nl + 1) : t.start, c: '#ff7f6b', s: 26 * u }); button('pick', cx - bw / 2, by + 74 * u, bw / 2 - 6, 46 * u, { t: t.pick, icon: 'grid', c: '#77b255', s: 18 * u }); button('photo', cx + 6, by + 74 * u, bw / 2 - 6, 46 * u, { t: t.photo, icon: 'photo', c: '#4fa6d8', s: 17 * u }); label(t.photoNote, cx, by + 142 * u, 13 * u, '#4b3346');
    }
    function hero(i, P) { const k = 'h' + i + P; if (!thumbs[k]) { const L = Levels[i], [c, g] = cut(0, P, P), q = c.width / L.n; for (let j = 0; j < L.n * L.n; j++) Art.cell(g, j % L.n * q, (j / L.n | 0) * q, q + .4, L.pal[parseInt(L.g[j], 36)], 'done'); thumbs[k] = c; } x.drawImage(thumbs[k], -P / 2, 0, P, P); }
    function putHerd(c, a, b, s, naked, i) { putSheep({ c, w: 5, full: 5 }, a, b, s, { noNum: true, bare: naked, mood: naked ? 'joy' : (Math.floor(now * .7 + i * 1.3) % 5 === 0 ? 'shut' : ''), step: Math.sin(now * 5) > 0 ? 1 : -1 }); }
    function album() {
      bg(0); const t = T(), top = pad[0] + 12, u = clamp(W / 390, .8, 1.2), bs = 42 * u, per = W > 900 ? 8 : W > 560 ? 6 : 4, gap = 12, m = Math.max(14, (W - 1000) / 2), s = (W - m * 2 - gap * (per - 1)) / per; let y = top + bs + 22 - scroll; const view = top + bs + 8;
      x.save(); x.beginPath(); x.rect(0, view, W, H - view); x.clip(); const items = []; if (save.photo) items.push(['photo']); for (let l = 0; l < 5; l++) items.push([l]);
      for (const [l] of items) { const ids = l === 'photo' ? ['photo'] : Array.from({ length: 8 }, (_, i) => l * 8 + i).filter(i => i < Levels.length), n = ids.filter(i => save.done[i]).length; label(l === 'photo' ? t.photoName : t.lands[l], m, y + 12, 22 * u, '#4b3346', 'rgba(255,255,255,.7)', 5, 'left'); label(t.doneN(n, ids.length), W - m, y + 12, 16 * u, '#4b3346', null, 0, 'right'); y += 34 * u; ids.forEach((i, k) => { const a = m + (k % per) * (s + gap), b = y + (k / per | 0) * (s + gap + 4); if (b > H || b + s < view) return; x.fillStyle = save.done[i] === 2 ? '#ffc933' : save.done[i] ? '#c98a50' : 'rgba(75,51,70,.35)'; Art.rr(x, a - 4, b - 4, s + 8, s + 8, 9); x.fill(); x.drawImage(thumb(i, s), a, b, s, s); if (!save.done[i]) label(i === 'photo' ? '?' : String(i + 1), a + s / 2, b + s / 2 + 1, s * .4, '#fff', '#4b3346', s * .09); if (save.cur && save.cur.lv === i) { x.fillStyle = '#ff7f6b'; Art.el(x, a + s - 4, b + 4, 9, 9); x.fill(); } btns.push({ id: 'lv' + i, x: a - 4, y: Math.max(view, b - 4), w: s + 8, h: Math.min(s + 8, b + s + 4 - view), lv: i }); }); y += Math.ceil(ids.length / per) * (s + gap + 4) + 14; }
      x.restore(); S.maxScroll = Math.max(0, y + scroll - H + pad[1] + 20); button('home', 10, top, bs, bs, { icon: 'home', c: '#8a6bd1' }); label(t.pick, W / 2, top + bs / 2, 27 * u, '#4b3346', 'rgba(255,255,255,.75)', 6); button('snd', W - 10 - bs, top, bs, bs, { icon: save.on ? 'on' : 'off', c: '#8a6bd1' });
    }

    // ---------- 照片
    function photo(px, n) { busy = 1; draw(); const pic = Gen.photo(px, n, 9); let best = null, bs = 9; const r = Gen.rng(px.length + px[0] * 7 + px[99]); for (let k = 0; k < 6; k++) { const av = n * n / (30 + r() * 10), L = Gen.level(pic, { cols: k % 2 ? 4 : 3, cap: 5, mess: r() * 18, keep: 2 + (r() * 2 | 0), lo: Math.round(av * .45), hi: Math.round(av * 1.5), seed: 50 + k }); if (!L) continue; const v = Math.abs(Gen.rate(L, 0, 5) - .6) + (Gen.rate(L, 2, 3) < .6 ? 2 : 0); if (v < bs) { bs = v; best = L; } } busy = 0; if (!best) return say(T().photoBad, true); save.photo = { ...best, zh: '', en: '' }; delete save.done.photo; save.cur = null; thumbs = {}; keep(); open('photo'); }

    // ---------- 手指
    const hit = (a, b) => { for (let i = btns.length - 1; i >= 0; i--) { const q = btns[i]; if (a >= q.x && a <= q.x + q.w && b >= q.y && b <= q.y + q.h) return q; } return null; };
    function down(id, a, b, mouse) {
      sound.wake(); if (busy || press || hold || drag) return; const q = hit(a, b);  if (page === 'pick' && (!q || q.lv !== undefined)) { drag = { id, y: b, s: scroll, q, moved: false }; return; } if (!q) return;
      if (q.s && !over && !U.won) { const s = Rules.sheep(U.S, ...q.s); if (!s) return; hold = { id, f: q.s[0], i: q.s[1], a: s, x: a, y: b, sx: a, sy: b, moved: false, lift: mouse ? 14 : 46, at: now }; U.hint = null; sound.play('pick'); return; } if (q.s) return; press = { id: q.id, p: id, q };
    }
    function move(id, a, b) { if (drag && drag.id === id) { if (Math.abs(b - drag.y) > 7) drag.moved = true; if (drag.moved) scroll = clamp(drag.s + drag.y - b, 0, S.maxScroll || 0); return; } if (hold && hold.id === id) { hold.x = a; hold.y = b; if (Math.hypot(a - hold.sx, b - hold.sy) > 9) hold.moved = true; } }
    function up(id, a, b) {
      if (drag && drag.id === id) { const d = drag; drag = null; if (!d.moved && d.q) { sound.play('tap'); enter(d.q.lv); } return; }
      if (hold && hold.id === id) { move(id, a, b); const h = hold; if (!h.moved) { hold = null; if (now - h.at < .8) auto(h.f, h.i); return; } const t = target(); if (t.bad) { say(t.bad === 'none' ? T().none : t.bad === 'full' ? T().full(t.rest) : T().full0, true); sound.play('no'); U.shake[h.f + h.i] = now; } else if (t.cell !== undefined) go(h.f, h.i, t.cell); else if (t.pen) go(h.f, h.i, -1); hold = null; U.preview = null; return; }
      if (press && press.p === id) { const p = press; press = null; const q = hit(a, b); if (q && q.id === p.id) act(p.id); }
    }
    function enter(lv) { const c = save.cur, L = lv === 'photo' ? save.photo : Levels[lv]; open(lv, c && c.lv === lv && L && c.sig === sig(L) ? c.moves : null); }
    function act(id) {
      sound.play('tap'); if (id === 'home') { remember(); page = 'home'; over = null; bits = []; } else if (id === 'snd') { save.on = sound.on = !save.on; keep(); } else if (id === 'lang') { save.lang = save.lang === 'zh' ? 'en' : 'zh'; keep(); E.onLang(save.lang); } else if (id === 'start') { const c = save.cur; enter(c ? c.lv : nextLv()); } else if (id === 'pick') { page = 'pick'; over = null; bits = []; scroll = 0; } else if (id === 'photo') { if (E.pickPhoto) E.pickPhoto(photo, () => say(T().photoBad, true)); }
      else if (id === 'undo' || id === 'back') undo(); else if (id === 'hint') { if (U.S.left && !U.stuck) { const h = Gen.hint(U.S); if (h) { U.hint = { ...h, at: now }; sound.play('hint'); if (h.cell < 0) say(T().wait); } } } else if (id === 'again') { if (now < sure) again(); else { sure = now + 2.5; say(T().sure); } } else if (id === 'retry' || id === 'replay') again(); else if (id === 'grow') grow(); else if (id === 'next') enter(U.lv + 1);
    }
    const cancel = () => { hold = press = drag = null; };
    function key(k) { const m = { u: 'undo', h: 'hint', r: 'again', m: 'snd', Escape: page === 'home' ? null : 'home', Enter: page === 'home' ? 'start' : over && over.k === 'win' ? 'next' : null }[k]; if (m && btns.some(b => b.id === m)) { act(m); return true; } if (page === 'play' && !over && !U.won && /^[1-9]$/.test(k) && U.S.cols[k - 1] && U.S.cols[k - 1][0]) { auto('c', k - 1); return true; } return false; }
    function resize(w, h, d, p) { const same = w === W && h === H; W = w; H = h; D = d; pad = p || [0, 0]; bgc = {}; sprites.clear(); thumbs = {}; if (!same) cancel(); if (U) { layout(); paintAll(); } }
    return Object.defineProperties(S, Object.getOwnPropertyDescriptors({ resize, tick, down, move, up, cancel, key, photo, act, enter, wheel: d => { if (page === 'pick') scroll = clamp(scroll + d, 0, S.maxScroll || 0); }, get btns() { return btns; }, get U() { return U; }, get page() { return page; }, get over() { return over; }, get toast() { return toast; }, get hold() { return hold; }, slotXY, colXY, cellXY }));
  }
  G.App = { create };
})(typeof window === 'undefined' ? module.exports : window);
