// 玩法和界面
(function (G) {
  const need = (n, f) => G[n] || require(f)[n], Rules = need('Rules', './rules.js'), Levels = need('Levels', './levels.js'), Art = need('Art', './art.js'), Text = need('Text', './text.js');
  const WALL = [['#4fa39a', '#22615f'], ['#5c7fa8', '#2b4467'], ['#6a93c9', '#33508c'], ['#d08a6a', '#8a4338'], ['#8a78c2', '#43356f']];
  const C = { wood: '#c98b50', wood2: '#8d5628', ink: '#4a2c1a', cream: '#fff3cf', gold: '#ffc42e' }, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const FIRST = { y: 2026, m: 12 }, ymd = d => d.y * 10000 + d.m * 100 + d.d, toD = n => ({ y: Math.floor(n / 10000), m: Math.floor(n / 100) % 100, d: n % 100 });
  function create({ ctx: X, mkCanvas, store, sound, buzz, lang, onLang, share, now = () => new Date() }) {
    const clean = s => { const d = { v: 1, lang, on: true, stars: {}, day: {}, free: 1, last: 1, cur: null }; if (!s || typeof s !== 'object') return d; for (const k in d) if (typeof s[k] === typeof d[k] && s[k] !== null) d[k] = s[k]; if (s.cur && typeof s.cur === 'object') d.cur = s.cur; if (!Text[d.lang]) d.lang = lang; d.free = clamp(d.free | 0, 1, 1e6); d.last = clamp(d.last | 0, 1, Levels.length); return d; };
    const A = { save: clean(store.get()), btns: [], scene: 'home', over: null, play: null }; let W = 390, H = 700, S = 2, pad = [0, 0], u = 1, T, t = 0, press = null, toast = null, chap = 0, mon = null, bits = [], cache = new Map(), wall = null, blink = [0, 3];
    const fx = { s: 1 }; T = Text[A.save.lang]; sound.on = A.save.on;
    const today = () => { const d = now(); return { y: d.getFullYear(), m: d.getMonth() + 1, d: d.getDate() }; };
    const put = () => store.set(A.save), say = (s, time = 2.6) => { toast = { s, t: time }; };
    const zh = () => A.save.lang === 'zh', fam = () => '"Lilita One","ZCOOL KuaiLe","PingFang SC","Noto Sans SC",sans-serif';

    // —— 一局 ——
    function puzzle(key) { const n = +key.slice(1); return key[0] === 'L' ? Rules.unpack(Levels[n - 1]) : key[0] === 'D' ? Rules.daily(toD(n)) : Rules.endless(n); }
    function begin(key, fresh) {
      const p = puzzle(key), shape = Rules.shape(p.n), N = shape.cells.length, c = A.save.cur; let v = Rules.start(p);
      const P = A.play = { key, kind: key[0], n: +key.slice(1), p, shape, v, note: v.map(() => 0), undo: [], time: 0, hints: 0, sel: -1, pen: false, hint: null, hop: Array(N).fill(-1), pulse: shape.tris.map(() => -1), shake: Array(N).fill(-1), was: [], won: 0, bad: null, stars: 0, in: 0 };
      if (!fresh && c && c.key === key && Array.isArray(c.v) && c.v.length === N && c.v.every((x, i) => Number.isInteger(x) && x >= 0 && x <= 9 && (!p.give.includes(i) || x === p.sol[i]))) { P.v = c.v.slice(); if (Array.isArray(c.note) && c.note.length === N) P.note = c.note.map(x => x & 1022); P.time = Math.max(0, +c.time || 0); P.hints = Math.max(0, c.hints | 0); if (Array.isArray(c.seen)) P.seen = c.seen; }
      P.seen = P.seen || []; P.was = shape.tris.map((_, k) => state(k)); P.sel = P.v.findIndex(x => !x); if (P.sel < 0) P.sel = -1;
      if (P.kind === 'L') A.save.last = P.n; A.scene = 'play'; A.over = null; toast = null; bits = []; layout(); A.keep(); put(); if (check()) win(); return P;
    }
    const state = k => { const P = A.play, a = P.shape.tris[k].at.map(i => P.v[i]); if (P.p.kind[k] === '?' || a.some(x => !x)) return 'idle'; return Rules.calc(P.p.kind[k], ...a) === P.p.want[k] ? 'ok' : 'bad'; };
    const check = () => { const P = A.play; return P.v.every(x => x) && P.shape.tris.every((_, k) => state(k) !== 'bad'); };
    const locked = i => A.play.p.give.includes(i);
    function pick(i) { const P = A.play; if (P.won) return; P.bad = null; if (locked(i)) { P.shake[i] = 0; sound.play('no'); say(T.given, 1.8); return; } if (P.hint && P.hint.cell !== i) P.hint = null; P.sel = i; P.hop[i] = 0; sound.play('pick'); }
    function enter(n) {
      const P = A.play; if (!P || P.won || A.over) return; const i = P.sel; if (i < 0 || locked(i)) { say(T.choose, 1.8); sound.play('no'); return; }
      const old = [i, P.v[i], P.note[i]];
      if (P.pen && n) { if (P.v[i]) P.v[i] = 0; P.note[i] ^= 1 << n; sound.play('note'); }
      else if (!n) { if (!P.v[i] && !P.note[i]) return; if (P.v[i]) P.v[i] = 0; else P.note[i] = 0; sound.play('undo'); }
      else if (P.v[i] === n) { P.v[i] = 0; sound.play('undo'); }
      else { P.v[i] = n; P.note[i] = 0; P.hop[i] = 0; sound.play('put', n); buzz(8); }
      P.undo.push(old); if (P.undo.length > 300) P.undo.shift(); P.hint = P.bad = null; settle(); A.keep();
    }
    function settle() {
      const P = A.play; let good = 0, bad = 0; P.shape.tris.forEach((_, k) => { const s = state(k); if (s !== P.was[k]) { if (s === 'ok') { P.pulse[k] = 0; good++; burst(k); } if (s === 'bad') { P.pulse[k] = 0; bad++; } } P.was[k] = s; });
      if (check()) return win(); if (good) { sound.play('ok', Math.min(5, P.was.filter(s => s === 'ok').length - 1)); buzz(18); } else if (bad) { sound.play('bad'); buzz([20, 40, 20]); }
    }
    function undo() { const P = A.play; if (P.won) return; const o = P.undo.pop(); if (!o) { say(T.nothing, 1.6); return; } [P.v[o[0]], P.note[o[0]]] = [o[1], o[2]]; P.sel = o[0]; P.hint = P.bad = null; P.was = P.shape.tris.map((_, k) => state(k)); sound.play('undo'); A.keep(); }
    function hint() {
      const P = A.play; if (P.won) return; toast = null;
      const wrong = P.v.map((x, i) => x && x !== P.p.sol[i] ? i : -1).filter(i => i >= 0);
      if (wrong.length) { if (!P.bad) P.hints++; P.hint = null; P.bad = wrong; P.sel = wrong[0]; sound.play('hint'); A.keep(); return; }
      if (P.hint) { const h = P.hint, pen = P.pen; P.sel = h.cell; P.pen = false; const line = h.how === 1 ? T.f1(h.kind, h.want, h.o[0], h.o[1], h.val) : T.f2(h.val); enter(h.val); P.pen = pen; if (!P.won) say(line, 3); return; }
      const h = Rules.next(P.p, P.v); if (!h) return; P.hint = h; P.sel = h.cell; if (!P.seen.includes(h.cell)) { P.seen.push(h.cell); P.hints++; } sound.play('hint'); A.keep();
    }
    const starsFor = h => h === 0 ? 3 : h <= 2 ? 2 : 1;
    function win() {
      const P = A.play; P.won = .001; P.sel = -1; P.hint = P.bad = null; toast = null; P.stars = starsFor(P.hints); A.save.cur = null;
      if (P.kind === 'L') { A.save.stars[P.n] = Math.max(A.save.stars[P.n] || 0, P.stars); A.save.last = Math.min(Levels.length, P.n + 1); }
      else if (P.kind === 'D') { const o = A.save.day[P.n]; if (!o) A.save.day[P.n] = { t: Math.round(P.time), h: P.hints, on: ymd(today()) === P.n ? 1 : 0 }; } else A.save.free = Math.max(A.save.free, P.n + 1);
      P.line = Math.floor(Math.random() * 5); put(); sound.play('win'); buzz([30, 50, 30, 50, 60]);
    }
    const streak = () => { const d = now(); let n = 0; d.setHours(12, 0, 0, 0); const k = () => { const o = A.save.day[d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()]; return o && o.on; }; if (!k()) d.setDate(d.getDate() - 1); while (k()) { n++; d.setDate(d.getDate() - 1); } return n; };
    A.streak = streak;
    A.keep = () => { const P = A.play; if (P && !P.won && A.scene === 'play') { A.save.cur = { key: P.key, v: P.v, note: P.note, time: Math.round(P.time), hints: P.hints, seen: P.seen }; put(); } };
    const clock = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, q = String(s % 60).padStart(2, '0'); return h ? h + ':' + String(m).padStart(2, '0') + ':' + q : m + ':' + q; };
    const name = (k, n) => k === 'L' ? T.level(n) : k === 'D' ? T.daily + ' ' + T.date(toD(n).y, toD(n).m, toD(n).d) : T.freeN(n);
    async function send() { const P = A.play, rows = []; for (let r = 0; r < P.p.n; r++) rows.push(' '.repeat((P.p.n - 1 - r) * 2) + '🐭'.repeat(r + 1)); const s = T.title + ' ' + name(P.kind, P.n) + '\n⏱ ' + clock(P.time) + '  💡 ' + P.hints + '\n' + rows.join('\n'); A.shared = s; const r = share ? await share(s) : 'stop'; if (r === 'copied') say(T.copied, 2); }

    // —— 排版 ——
    const L = { };
    function layout() {
      const wide = W > H * 1.05; L.wide = wide; u = wide ? clamp(Math.min(H / 430, W / 800), .62, 1.5) : clamp(Math.min(W / 390, H / 700), .72, 1.6); L.top = pad[0] + 6 * u; L.bar = 46 * u; cache.clear();
      if (!A.play) return; const n = A.play.p.n, g = 8 * u; let bx, by, bw, bh;
      if (wide) { const pw = Math.min(330 * u, W * .44); L.pan = { x: W - pw, y: 0, w: pw, h: H }; const kw = Math.min(pw - 28 * u, 300 * u), kh = Math.min(64 * u, (H - pad[0] - pad[1] - 90 * u) / 5); L.key = { x: W - pw / 2 - kw / 2, y: 0, w: kw, h: kh, cols: 5 }; const tot = kh * 2 + g + 62 * u; L.key.y = Math.max(L.top + L.bar + 10 * u, (H - tot) / 2); L.tool = { y: L.key.y + kh * 2 + g * 2.2, h: 54 * u }; bx = 0; by = L.top + L.bar + 48 * u; bw = W - pw; bh = H - pad[1] - by - 22 * u; L.tip = { x: bw / 2, y: L.top + L.bar + 22 * u, w: bw - 30 * u }; }
      else { const kw = Math.min(W - 20 * u, 470 * u), kh = 52 * u, ph = kh * 2 + 54 * u + g * 4.6 + Math.max(pad[1], 6 * u); L.pan = { x: 0, y: H - ph, w: W, h: ph }; L.key = { x: (W - kw) / 2, y: H - ph + g * 1.5, w: kw, h: kh, cols: 5 }; L.tool = { y: L.key.y + kh * 2 + g * 2.1, h: 54 * u }; bx = 0; by = L.top + L.bar + 62 * u; bw = W; bh = L.pan.y - by - 24 * u; L.tip = { x: W / 2, y: L.top + L.bar + 30 * u, w: Math.min(W - 24 * u, 460 * u) }; }
      const s = Math.min((bw - 16 * u) / (n - 1 + .84), bh / ((n - 1) * Art.RH + .8), 128 * u); L.s = s; L.R = s * .338; const ht = (n - 1) * Art.RH * s + L.R * 2.15; const oy = by + Math.max(0, (bh - ht) * (wide ? .5 : .55)) + L.R * 1.15;
      L.cell = A.play.shape.cells.map(c => ({ x: bx + bw / 2 + (c.c - c.r / 2) * s, y: oy + c.r * Art.RH * s })); L.tri = A.play.shape.tris.map(q => ({ x: q.at.reduce((a, i) => a + L.cell[i].x, 0) / 3, y: q.at.reduce((a, i) => a + L.cell[i].y, 0) / 3, up: q.up })); L.floor = oy + (n - 1) * Art.RH * s + L.R * .96; L.mid = bx + bw / 2; L.bw = bw;
    }
    A.L = L;
    A.resize = (w, h, s, p = [0, 0]) => { W = w; H = h; S = s; pad = p; wall = null; layout(); };

    // —— 画 ——
    const font = (px, n) => { X.font = '400 ' + px + 'px ' + (n ? '"Lilita One","ZCOOL KuaiLe",sans-serif' : fam()); };
    function word(s, a, b, px, col, al = 'center', maxW = 0, num = false) { s = String(s); font(px, num); if (maxW) { const w = X.measureText(s).width; if (w > maxW) font(px * maxW / w, num); } X.textAlign = al; X.textBaseline = 'middle'; X.fillStyle = col; X.fillText(s, a, b); }
    function wrap(s, px, w) { font(px); const part = zh() ? s.match(/[A-Za-z0-9]+|「[^」]*」|[^A-Za-z0-9][，。？！：；、」]*/g) || [] : s.split(/(?<= )/), out = ['']; for (const q of part) { if (X.measureText(out[out.length - 1] + q.trimEnd()).width > w && out[out.length - 1]) out.push(''); out[out.length - 1] += q; } return out.map(x => x.trim()); }
    function para(s, a, b, px, col, w, max = 2, al = 'center') { let l = wrap(s, px, w); while (l.length > max && px > 9) { px *= .94; l = wrap(s, px, w); } if (l.length > 1) for (let q = w * .96; q > w * .45; q *= .96) { const m = wrap(s, px, q); if (m.length > l.length) break; l = m; } // 两行尽量一样长
    l.forEach((q, i) => word(q, a, b + (i - (l.length - 1) / 2) * px * 1.28, px, col, al)); return l.length; }
    function btn(id, a, b, w, h, o = {}) {
      A.btns.push({ id, x: a, y: b, w, h, off: o.off }); const dn = press && press.id === id ? 2.5 * u : 0, r = o.r || Math.min(16 * u, h * .34), [f, d, c] = { wood: ['#fff0cd', '#d9b27a', C.ink], gold: ['#ffc42e', '#c98508', C.ink], dark: ['rgba(255,255,255,.18)', 'rgba(0,0,0,.14)', C.cream], on: ['#ff9f8a', '#c95f4b', C.ink], none: [null, null, C.cream] }[o.look || 'wood'];
      X.save(); if (o.off) X.globalAlpha *= .45; if (f) { Art.rr(X, a, b + 3.5 * u, w, h, r); X.fillStyle = d; X.fill(); Art.rr(X, a, b + dn, w, h, r); X.fillStyle = f; X.fill(); } const y = b + dn + h / 2;
      if (o.icon && o.label) { Art.icon(X, o.icon, a + w / 2, b + dn + h * .33, h * .38, c); word(o.label, a + w / 2, b + dn + h * .76, h * .25, c, 'center', w - 6 * u); } else if (o.icon) Art.icon(X, o.icon, a + w / 2, y, Math.min(w, h) * .5, c); else word(o.label, a + w / 2, y + h * .02, o.px || h * .44, c, 'center', w - 14 * u, o.num); X.restore();
    }
    function mouse(a, b, R, fur, mood, wink, sx = 1, sy = 1, tail = false) { const k = [fur, mood, wink ? 1 : 0, tail ? 1 : 0, Math.round(R * S)].join(); let c = cache.get(k); const z = Math.ceil(R * 2.9 * S); if (!c) { c = mkCanvas(z, z); const q = c.getContext('2d'); q.translate(z / 2, z / 2); q.scale(S, S); Art.mouse(q, R, fur, mood, wink, tail); cache.set(k, c); } X.save(); X.translate(a, b + R); X.scale(sx, sy); X.drawImage(c, -z / 2 / S, -R - z / 2 / S, z / S, z / S); X.restore(); }
    function back(i) {
      if (!wall || wall.i !== i) { const c = mkCanvas(Math.round(W * S), Math.round(H * S)), q = c.getContext('2d'), R = Rules.rng(77 + i); q.scale(S, S); const g = q.createLinearGradient(0, 0, 0, H); g.addColorStop(0, WALL[i][0]); g.addColorStop(1, WALL[i][1]); q.fillStyle = g; q.fillRect(0, 0, W, H);
        const z = 58 * u; q.strokeStyle = 'rgba(255,255,255,.055)'; q.lineWidth = 2 * u; for (let y = 0, r = 0; y < H; y += z * .62, r++) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); for (let x = r % 2 ? z / 2 : 0; x < W; x += z) { q.beginPath(); q.moveTo(x, y); q.lineTo(x, y + z * .62); q.stroke(); if (R() < .1) { q.fillStyle = 'rgba(255,255,255,.04)'; q.fillRect(x, y, z, z * .62); } } }
        const v = q.createRadialGradient(W / 2, H * .36, 0, W / 2, H * .36, Math.max(W, H) * .62); v.addColorStop(0, 'rgba(255,240,190,.26)'); v.addColorStop(1, 'rgba(255,240,190,0)'); q.fillStyle = v; q.fillRect(0, 0, W, H); wall = { i, c }; }
      X.drawImage(wall.c, 0, 0, W, H);
    }
    function burst(k) { const q = L.tri[k]; for (let i = 0; i < 9; i++) { const a = Math.random() * 6.28, v = (40 + Math.random() * 90) * u; bits.push({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * u, r: (2 + Math.random() * 3) * u, t: .7, c: i % 3 ? '#ffe07a' : '#fff' }); } }
    const crumb = (q, n) => { for (let i = 0; i < n; i++) bits.push({ x: q.x + (Math.random() - .5) * L.s * .5, y: q.y + (Math.random() - .5) * L.s * .3, vx: (Math.random() - .5) * 120 * u, vy: -Math.random() * 110 * u, r: (1.5 + Math.random() * 3.5) * u, t: .9, c: i % 2 ? '#ffc42e' : '#ffe79a' }); };
    const top = (title, right) => { btn('home', 10 * u, L.top, 44 * u, 40 * u, { icon: 'home', look: 'dark' }); btn('sound', W - 54 * u, L.top, 44 * u, 40 * u, { icon: sound.on ? 'sound' : 'mute', look: 'dark' }); { const wd = L.wide && right, m = wd ? L.mid : W / 2; word(title, m, L.top + 20 * u, 21 * u, C.cream, 'center', (wd ? L.bw : W) - (right && !wd ? 250 : 130) * u); }; if (right) word(right, W - 64 * u, L.top + 21 * u, 18 * u, C.cream, 'right', 60 * u, true); };

    function board() {
      const P = A.play, s = L.s, R = L.R, mix = /[+?]/.test(P.p.kind); const eat = P.won ? clamp((P.won - .9) / 1.3, 0, 1) : 0;
      X.fillStyle = 'rgba(0,0,0,.18)'; Art.rr(X, L.mid - (P.p.n / 2 + .12) * s, L.floor + 5 * u, (P.p.n + .24) * s, 12 * u, 6 * u); X.fill(); X.fillStyle = C.wood2; Art.rr(X, L.mid - (P.p.n / 2 + .12) * s, L.floor, (P.p.n + .24) * s, 12 * u, 5 * u); X.fill(); X.fillStyle = C.wood; Art.rr(X, L.mid - (P.p.n / 2 + .12) * s, L.floor - 1 * u, (P.p.n + .24) * s, 8 * u, 4 * u); X.fill();
      const ring = P.hint ? P.hint.tris : [];
      P.shape.tris.forEach((tr, k) => {
        const q = L.tri[k], st = state(k), kind = P.p.kind[k], z = P.pulse[k], e = clamp(eat * 1.9 - k / P.shape.tris.length * .9, 0, 1), inn = ease(P.in * 2.2 - k * .05); let sc = inn * (z >= 0 ? 1 + Math.sin(Math.min(1, z / .35) * Math.PI) * (st === 'bad' ? .05 : .12) : 1) * (1 - e); if (sc < .02) return;
        X.save(); X.translate(q.x + (st === 'bad' && z >= 0 && z < .4 ? Math.sin(z * 50) * 3 * u : 0), q.y); X.scale(sc, sc); Art.cheese(X, s, q.up, kind, st);
        if (ring.includes(k)) { Art.tri(X, s * .965, q.up, s * .07); X.lineWidth = s * .055; X.strokeStyle = '#ff5d4a'; X.globalAlpha = .65 + .35 * Math.sin(t * 6); X.stroke(); X.globalAlpha = 1; }
        const a = tr.at.map(i => P.v[i]).filter(x => x), dy = q.up ? s * (.6 - Art.RH * 2 / 3) : s * (.475 - Art.RH / 3), col = st === 'bad' ? '#8c1d10' : '#3c2413';
        if (kind === '?' && !P.won) word('?', 0, dy, s * .28, '#8a4a3c', 'center', 0, true);
        else { const part = a.length && st !== 'ok' && !P.won, txt = String(P.p.want[k]); word(txt, 0, dy - (part || mix ? s * .055 : 0), s * (txt.length > 2 ? .225 : .25), col, 'center', s * .42, true); if (mix && !part && kind !== '?') word(kind === '+' ? '+' : '×', 0, dy + s * .09, s * .14, kind === '+' ? '#2d628f' : '#9a6a12', 'center', 0, true);
          if (part) { const v = a.reduce((m, x) => kind === '+' ? m + x : m * x); word(v, 0, dy + s * .095, s * .14, st === 'bad' ? '#b3261a' : kind === '+' ? '#2d628f' : '#96640d', 'center', s * .4, true); } }
        X.restore();
      });
      P.shape.cells.forEach((c, i) => {
        const q = L.cell[i], g = locked(i), sel = P.sel === i, ks = P.shape.touch[i].filter(k => P.p.kind[k] !== '?'), inn = ease(P.in * 2.4 - (P.p.n - 1 - c.r) * .18); let mood = 'idle'; if (P.won || ks.length && ks.every(k => state(k) === 'ok')) mood = 'happy'; else if (P.v[i] && ks.some(k => state(k) === 'bad')) mood = 'sad';
        let y = q.y - (1 - inn) * 60 * u, x = q.x, sx = 1, sy = 1; X.save(); X.globalAlpha = inn;
        if (P.hop[i] >= 0) { const h = P.hop[i] / .34; y -= Math.sin(h * Math.PI) * R * .2; sy = 1 + Math.sin(h * Math.PI * 2) * .06; sx = 2 - sy; } if (P.shake[i] >= 0) x += Math.sin(P.shake[i] * 45) * 3 * u;
        if (P.won) { const h = P.won * 2.6 - (c.r * .35 + c.c * .22); if (h > 0) { y -= Math.abs(Math.sin(h * Math.PI)) * R * .34 * (P.won < 3 ? 1 : .35); } }
        if (sel && !P.won) { Art.dot(X, x, y, R * (1.17 + .03 * Math.sin(t * 5)), 'rgba(255,255,255,.35)'); Art.dot(X, x, y, R * 1.12, '#ff8a5c'); }
        if (P.bad && P.bad.includes(i) || P.hint && P.hint.cell === i) { X.beginPath(); X.arc(x, y, R * 1.2, 0, 6.3); X.lineWidth = R * .13; X.strokeStyle = '#ff3f2e'; X.globalAlpha = .6 + .4 * Math.sin(t * 6); X.stroke(); X.globalAlpha = 1; }
        mouse(x, y, R, g ? 'give' : 'you', mood, blink[0] === i && blink[1] < .12, sx, sy, c.c === c.r); const by = y + R * .32;
        if (P.v[i]) word(P.v[i], x, by, R * .98, g ? '#5f3a1d' : C.ink, 'center', 0, true);
        else if (P.note[i]) { const d = []; for (let n = 1; n < 10; n++) if (P.note[i] >> n & 1) d.push(n); const w = d.length > 4 ? 3 : d.length > 1 ? 2 : 1, rows = Math.ceil(d.length / w), fs = R * (w === 3 ? .36 : .46); d.forEach((n, j) => { const r = Math.floor(j / w), m = Math.min(w, d.length - r * w); word(n, x + (j % w - (m - 1) / 2) * fs * .98, by + (r - (rows - 1) / 2) * fs * .92, fs, '#4b76a8', 'center', 0, true); }); }
        else Art.dot(X, x, by, R * .09, '#d9c6a0');
        X.restore();
      });
    }
    function panel() {
      const P = A.play, K = L.key, g = 7 * u, q = L.pan; X.fillStyle = C.wood2; if (L.wide) { X.fillRect(q.x, 0, q.w, H); X.fillStyle = C.wood; X.fillRect(q.x + 7 * u, 0, q.w, H); } else { X.fillRect(0, q.y, W, q.h); X.fillStyle = C.wood; X.fillRect(0, q.y + 6 * u, W, q.h); }
      X.save(); X.beginPath(); X.rect(q.x, q.y + (L.wide ? 0 : 6 * u), q.w, q.h); X.clip(); X.strokeStyle = 'rgba(110,62,24,.17)'; X.lineWidth = 2 * u; for (let i = 0; i < 9; i++) { const y = q.y + q.h * (i + .6) / 9; X.beginPath(); X.moveTo(q.x, y); X.bezierCurveTo(q.x + q.w * .3, y - 9 * u, q.x + q.w * .6, y + 9 * u, q.x + q.w, y - 3 * u); X.stroke(); } X.restore();
      const w = (K.w - g * 4) / 5; for (let n = 1; n <= 10; n++) { const a = K.x + (n - 1) % 5 * (w + g), b = K.y + (n > 5 ? K.h + g * 1.15 : 0); if (n < 10) btn('k' + n, a, b, w, K.h, { label: n, num: true, px: K.h * .56, look: P.pen ? (P.sel >= 0 && P.note[P.sel] >> n & 1 ? 'on' : 'wood') : P.sel >= 0 && P.v[P.sel] === n ? 'on' : 'wood' }); else btn('del', a, b, w, K.h, { icon: 'del' }); }
      const tw = (K.w - g * 3) / 4;['undo', 'note', 'hint', 'retry'].forEach((id, i) => btn(id, K.x + i * (tw + g), L.tool.y, tw, L.tool.h, { icon: id, label: T[id], look: id === 'note' && P.pen ? 'on' : id === 'hint' ? 'gold' : 'wood', off: id === 'undo' && !P.undo.length }));
    }
    function tip() {
      const P = A.play; if (P.won) return; let s = '', hot = false, l2 = '';
      if (P.bad) { s = T.wrong(P.bad.length); hot = true; } else if (P.hint) { const h = P.hint; s = h.how === 1 ? T.h1(h.kind, h.want, h.o[0], h.o[1]) : h.how === 2 ? T.h2(h.tris.length) : T.h3; l2 = T.more; hot = true; } else if (toast) s = toast.s; else if (P.kind === 'L') s = T.tips[P.n] || ''; else if (P.kind === 'D' && !P.undo.length) s = T.dailySub;
      if (!s) return; const px = 16.5 * u, q = L.tip; let n = Math.min(2, wrap(s, px, q.w - 26 * u).length); font(px); const w = n > 1 || l2 ? q.w : Math.min(q.w, X.measureText(s).width + 32 * u), h = (n * 21 + (l2 ? 17 : 0) + 13) * u;
      X.fillStyle = hot ? '#fff3cf' : 'rgba(0,0,0,.22)'; Art.rr(X, q.x - w / 2, q.y - h / 2, w, h, 14 * u); X.fill(); para(s, q.x, q.y - (l2 ? 8 * u : 0), px, hot ? C.ink : C.cream, q.w - 22 * u, 2); if (l2) word(l2, q.x, q.y + h / 2 - 13 * u, 13 * u, '#b0532f', 'center', q.w - 20 * u);
    }
    const sheet = (w, h) => { X.fillStyle = 'rgba(20,16,24,.5)'; X.fillRect(0, 0, W, H); A.btns = []; const a = (W - w) / 2, b = (H - h) / 2; Art.rr(X, a, b + 6 * u, w, h, 24 * u); X.fillStyle = '#d9b27a'; X.fill(); Art.rr(X, a, b, w, h, 24 * u); X.fillStyle = '#fff6df'; X.fill(); return [a, b]; };
    function winBox() {
      const P = A.play, k = ease((P.won - 2.1) * 2.4); if (k <= 0) return; X.save(); X.globalAlpha = k; const w = Math.min(330 * u, W - 24 * u), lv = P.kind === 'L', h = (lv ? 292 : 252) * u, [a, b] = sheet(w, h); let y = b + 38 * u; word(lv && P.n === Levels.length ? T.allDone : T.win[P.line], W / 2, y, 27 * u, '#b0532f', 'center', w - 30 * u); y += 50 * u;
      if (lv) { for (let i = 0; i < 3; i++) { const on = i < P.stars, z = on ? ease((P.won - 2.5 - i * .22) * 4) : 1; Art.star(X, W / 2 + (i - 1) * 62 * u, y + (i === 1 ? -5 : 2) * u, 23 * u * (on ? .4 + .6 * z : 1), on && z > 0 ? C.gold : '#eadcbb', on && z > 0 ? '#c98508' : '#d8c59c'); } y += 50 * u; }
      word(clock(P.time) + ' · ' + (P.hints ? T.hints(P.hints) : T.noHint), W / 2, y, 18 * u, C.ink, 'center', w - 30 * u); y += 30 * u; const bw = w - 44 * u, hw = (bw - 10 * u) / 2;
      const main = lv ? (P.n < Levels.length ? ['next', T.next] : ['levels', T.pick]) : P.kind === 'D' ? ['share', T.share] : ['next', T.nextFree]; btn(main[0], a + 22 * u, y, bw, 50 * u, { label: main[1], look: 'gold' }); y += 62 * u;
      const two = P.kind === 'D' ? [['daily', T.back], ['home', T.home]] : [['again', T.again], ['home', T.home]]; two.forEach((q, i) => btn(q[0], a + 22 * u + i * (hw + 10 * u), y, hw, 42 * u, { label: q[1] })); if (toast) word(toast.s, W / 2, b + h + 26 * u, 16 * u, C.cream); X.restore();
    }
    function helpBox() {
      const w = Math.min(360 * u, W - 20 * u), h = Math.min(450 * u, H - 16 * u), [a, b] = sheet(w, h), k = h / (450 * u); word(T.how, W / 2, b + 30 * u * k, 24 * u * k, '#b0532f'); const s = 62 * u * k, cx = W / 2, cy = b + 112 * u * k, q = [[cx, cy - s * Art.RH * 2 / 3], [cx - s / 2, cy + s * Art.RH / 3], [cx + s / 2, cy + s * Art.RH / 3]];
      X.save(); X.translate(cx, cy); Art.cheese(X, s * 1.02, true, 'x', 'ok'); X.restore(); word('60', cx, cy - s * .1, s * .25, '#3c2413', 'center', 0, true); [3, 4, 5].forEach((n, i) => { mouse(q[i][0], q[i][1], s * .338, i ? 'you' : 'give', 'happy'); word(n, q[i][0], q[i][1] + s * .108, s * .33, C.ink, 'center', 0, true); }); word('3 × 4 × 5 = 60', cx, cy + s * .98, 19 * u * k, C.ink, 'center', 0, true);
      T.rule.forEach((r, i) => { const y = b + (222 + i * 41) * u * k; Art.dot(X, a + 28 * u, y, 11 * u * k, C.gold); word(i + 1, a + 28 * u, y + .5, 13 * u * k, C.ink, 'center', 0, true); para(r[0], a + 48 * u, y, 14.5 * u * k, C.ink, w - 66 * u, 2, 'left'); }); btn('ok', W / 2 - 75 * u, b + h - 56 * u * k, 150 * u, 42 * u * k, { label: T.ok, look: 'gold' });
    }
    function home() {
      back(0); btn('lang', 10 * u, L.top, 62 * u, 40 * u, { label: T.lang, look: 'dark', px: 17 * u }); btn('sound', W - 54 * u, L.top, 44 * u, 40 * u, { icon: sound.on ? 'sound' : 'mute', look: 'dark' }); btn('help', W - 106 * u, L.top, 44 * u, 40 * u, { icon: 'help', look: 'dark' });
      const wide = L.wide, cx = wide ? W * .27 : W / 2, ty = L.top + (wide ? 74 : 92) * u, free = H - L.top - pad[1]; X.save(); X.shadowColor = 'rgba(0,0,0,.25)'; X.shadowOffsetY = 4 * u * S; word(T.big[0], cx, ty, (zh() ? 62 : 54) * u, '#ffe08a', 'center', (wide ? W * .5 : W) - 30 * u); X.restore(); word(T.sub, cx, ty + 44 * u, 17 * u, C.cream, 'center', (wide ? W * .52 : W) - 28 * u);
      const bh = 52 * u, gap = 13 * u, c = A.save.cur, bw = Math.min(290 * u, W - 60 * u), bx = (wide ? W * .76 : W / 2) - bw / 2, tot = bh * 3 + gap * 2; let y = wide ? (H - tot) / 2 + 12 * u : H - pad[1] - tot - 30 * u;
      const s = Math.min(wide ? W * .135 : W * .25, ((wide ? H - pad[1] - 20 * u : y) - ty - 74 * u) / 3.1), R = s * .338, oy = ty + 66 * u + R * 1.2 + Math.max(0, ((wide ? H - 30 * u : y) - ty - 80 * u - s * 3.1) * .5), at = (r, k) => [cx + (k - r / 2) * s, oy + r * Art.RH * s];
      X.fillStyle = C.wood2; Art.rr(X, cx - 1.75 * s, oy + 2 * Art.RH * s + R * .96, 3.5 * s, 11 * u, 5 * u); X.fill(); X.fillStyle = C.wood; Art.rr(X, cx - 1.75 * s, oy + 2 * Art.RH * s + R * .94, 3.5 * s, 7 * u, 4 * u); X.fill();
      [[0, 0, 1, 12], [1, 0, 1, 90], [1, 1, 1, 126], [1, 0, 0, 13]].forEach(([r, k, up, n]) => { const [px, py] = at(r, k); X.save(); X.translate(up ? px : px + s / 2, py + s * Art.RH * (up ? 2 / 3 : 1 / 3)); Art.cheese(X, s, !!up, up ? 'x' : '+', 'ok'); word(n, 0, s * (up ? .57 - Art.RH * 2 / 3 : .47 - Art.RH / 3), s * .235, '#3c2413', 'center', 0, true); X.restore(); });
      [1, 2, 6, 5, 9, 7].forEach((_, i) => { const r = i ? i < 3 ? 1 : 2 : 0, k = i - r * (r + 1) / 2, [px, py] = at(r, k), h = (t * .8 + i * .37) % 4; mouse(px, py - (h < .5 ? Math.sin(h * 2 * Math.PI) * R * .2 : 0), R, i % 3 ? 'you' : 'give', 'happy', false, 1, 1, k === r); word([3, 2, 2, 5, 9, 14][i] > 9 ? 7 : [3, 2, 2, 5, 9, 7][i], px, py - (h < .5 ? Math.sin(h * 2 * Math.PI) * R * .2 : 0) + R * .32, R * .98, C.ink, 'center', 0, true); });
      const first = !Object.keys(A.save.stars).length && !c, lab = c ? c.key[0] === 'L' ? T.go(+c.key.slice(1)) : c.key[0] === 'D' ? T.goDaily : T.goFree(+c.key.slice(1)) : first ? T.start : T.go(A.save.last); btn('go', bx, y, bw, bh, { label: lab, look: 'gold' }); y += bh + gap; btn('daily', bx, y, bw, bh, { label: T.daily }); y += bh + gap; const hw = (bw - gap) / 2; btn('levels', bx, y, hw, bh, { label: T.pick }); btn('free', bx + hw + gap, y, hw, bh, { label: T.free });
      if (!A.save.day[ymd(today())]) Art.dot(X, bx + bw - 16 * u, y - bh - gap + 14 * u, 6 * u, '#ff6a55');
    }
    function levels() {
      back(chap); top(T.pick); const wide = L.wide, w = Math.min(W - 24 * u, wide ? 620 * u : 400 * u), a = (W - w) / 2, cy = L.top + 76 * u, cols = wide ? 6 : 3, rows = 12 / cols, g = 11 * u, cw = (w - g * (cols - 1)) / cols, ch = Math.min(wide ? 92 * u : 104 * u, (H - pad[1] - cy - 60 * u - g * rows) / rows);
      word(T.lands[chap], W / 2, cy, 26 * u, '#ffe08a', 'center', w - 110 * u); btn('prev', a, cy - 21 * u, 46 * u, 42 * u, { icon: 'left', look: 'dark', off: chap === 0 }); btn('nextc', a + w - 46 * u, cy - 21 * u, 46 * u, 42 * u, { icon: 'right', look: 'dark', off: chap === 4 });
      for (let i = 0; i < 12; i++) { const n = chap * 12 + i + 1, st = A.save.stars[n] || 0, x = a + i % cols * (cw + g), y = cy + 36 * u + Math.floor(i / cols) * (ch + g); btn('l' + n, x, y, cw, ch, { label: '', look: st ? 'gold' : 'wood' }); const dn = press && press.id === 'l' + n ? 2.5 * u : 0; word(n, x + cw / 2, y + ch * .4 + dn, Math.min(34 * u, ch * .42), C.ink, 'center', 0, true); for (let k = 0; k < 3; k++) Art.star(X, x + cw / 2 + (k - 1) * 20 * u, y + ch * .77 + dn, 6.5 * u, k < st ? '#fff6df' : st ? 'rgba(160,100,0,.35)' : '#e3cfa2', k < st ? '#b87705' : 'rgba(140,100,40,.25)'); }
      for (let i = 0; i < 5; i++) Art.dot(X, W / 2 + (i - 2) * 18 * u, cy + 36 * u + rows * (ch + g) + 12 * u, (i === chap ? 5 : 3.5) * u, i === chap ? '#ffe08a' : 'rgba(255,255,255,.4)');
    }
    function calendar() {
      back(1); top(T.daily); const d = today(), wide = L.wide, w = Math.min(W - 24 * u, wide ? 460 * u : 400 * u), a = (W - w) / 2, cy = L.top + (wide ? 62 : 84) * u, cw = w / 7, days = new Date(mon.y, mon.m, 0).getDate(), lead = new Date(mon.y, mon.m - 1, 1).getDay(), rows = Math.ceil((lead + days) / 7), ch = Math.min(cw, (H - pad[1] - cy - 106 * u) / 6), lastM = mon.y * 12 + mon.m >= d.y * 12 + d.m, n = streak();
      word(T.month(mon.y, mon.m), W / 2, cy, 24 * u, '#ffe08a', 'center', w - 110 * u); btn('prev', a, cy - 21 * u, 46 * u, 42 * u, { icon: 'left', look: 'dark', off: mon.y * 12 + mon.m <= FIRST.y * 12 + FIRST.m }); btn('nextc', a + w - 46 * u, cy - 21 * u, 46 * u, 42 * u, { icon: 'right', look: 'dark', off: lastM }); T.week.forEach((s, i) => word(s, a + cw * (i + .5), cy + 40 * u, 14 * u, 'rgba(255,255,255,.7)'));
      for (let i = 1; i <= days; i++) { const k = mon.y * 10000 + mon.m * 100 + i, p = lead + i - 1, x = a + cw * (p % 7 + .5), y = cy + 58 * u + ch * (Math.floor(p / 7) + .5), ok = k <= ymd(d), done = A.save.day[k], r = Math.min(cw, ch) * .43; if (!ok) { word(i, x, y, r * .8, 'rgba(255,255,255,.28)', 'center', 0, true); continue; } A.btns.push({ id: 'd' + k, x: x - cw / 2, y: y - ch / 2, w: cw, h: ch }); Art.rr(X, x - r, y - r + 2.5 * u, r * 2, r * 2, r * .5); X.fillStyle = done ? '#c98508' : '#d9b27a'; X.fill(); Art.rr(X, x - r, y - r, r * 2, r * 2, r * .5); X.fillStyle = done ? C.gold : '#fff0cd'; X.fill(); if (k === ymd(d)) { X.lineWidth = 3 * u; X.strokeStyle = '#ff6a55'; X.stroke(); } word(i, x, y, r * .95, C.ink, 'center', 0, true); }
      word(n ? T.streak(n) : T.dailySub, W / 2, cy + 58 * u + ch * rows + 24 * u, 17 * u, C.cream, 'center', w);
    }
    function draw() {
      X.setTransform(S, 0, 0, S, 0, 0); X.globalAlpha = 1; A.btns = [];
      if (A.scene === 'home') home(); else if (A.scene === 'levels') levels(); else if (A.scene === 'daily') calendar();
      else { const P = A.play; back(P.kind === 'L' ? Math.floor((P.n - 1) / 12) : P.kind === 'D' ? 1 : (P.n - 1) % 5); board(); panel(); top(name(P.kind, P.n), clock(P.time)); tip(); for (const b of bits) { X.globalAlpha = clamp(b.t * 2, 0, 1); Art.dot(X, b.x, b.y, b.r, b.c); } X.globalAlpha = 1; if (P.won) winBox(); }
      if (A.over === 'help') helpBox();
    }
    A.tick = dt => {
      t += dt; if (toast && (toast.t -= dt) <= 0) toast = null; blink[1] -= dt; if (blink[1] <= 0) blink = [Math.floor(Math.random() * 15), .1 + Math.random() * .1 + (Math.random() < .5 ? 2 : 0)];
      const P = A.play; if (P && A.scene === 'play') { if (!A.over && !P.won) P.time += dt; P.in = Math.min(2, P.in + dt); const adv = (a, m) => a.forEach((v, i) => { if (v >= 0) a[i] = v + dt > m ? -1 : v + dt; }); adv(P.hop, .34); adv(P.pulse, .45); adv(P.shake, .4); if (P.won) { const o = P.won; P.won += dt; for (let i = 0; i < 5; i++) { const q = 1 + i * .26; if (o < q && P.won >= q) { sound.play('bite'); const n = P.shape.tris.length; for (let k = Math.floor(n * i / 5); k < Math.ceil(n * (i + 1) / 5); k++) crumb(L.tri[k], 6); } } if (P.kind === 'L') for (let i = 0; i < P.stars; i++) { const q = 2.5 + i * .22; if (o < q && P.won >= q) sound.play('star', i); } } }
      bits = bits.filter(b => (b.t -= dt) > 0); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 420 * u * dt; } draw();
    };
    // —— 操作 ——
    const go = (scene) => { A.keep(); A.scene = scene; A.over = null; toast = null; bits = []; if (scene === 'levels') chap = Math.floor(((A.play && A.play.kind === 'L' ? A.play.n : A.save.last) - 1) / 12); if (scene === 'daily') { const d = A.play && A.play.kind === 'D' ? toD(A.play.n) : today(); mon = { y: d.y, m: d.m }; } wall = null; };
    function open(key) { const c = A.save.cur; begin(key, false); if (!A.save.help) { A.save.help = 1; A.over = 'help'; put(); } return c; }
    function act(id) {
      const P = A.play; if (/^k\d$/.test(id)) return enter(+id[1]); if (id === 'del') return enter(0); if (id === 'undo') return undo(); if (id === 'hint') return hint(); sound.play('tap');
      if (id === 'note') P.pen = !P.pen; else if (id === 'retry' || id === 'again') { const h = P.hints, tm = P.time, won = P.won, seen = P.seen; begin(P.key, true); if (!won) { A.play.hints = h; A.play.time = tm; A.play.seen = seen; A.keep(); } }
      else if (id === 'home') go('home'); else if (id === 'levels') go('levels'); else if (id === 'daily') go('daily'); else if (id === 'free') open('E' + A.save.free);
      else if (id === 'go') open(A.save.cur ? A.save.cur.key : 'L' + A.save.last); else if (id === 'next') begin(P.kind + (P.n + 1)); else if (id === 'share') send();
      else if (id === 'sound') { A.save.on = sound.on = !sound.on; put(); sound.play('tap'); } else if (id === 'lang') { A.save.lang = zh() ? 'en' : 'zh'; T = Text[A.save.lang]; put(); onLang(A.save.lang); }
      else if (id === 'help') A.over = 'help'; else if (id === 'ok') A.over = null;
      else if (id === 'prev' || id === 'nextc') { const d = id === 'prev' ? -1 : 1; if (A.scene === 'levels') { chap = clamp(chap + d, 0, 4); } else { const k = mon.y * 12 + mon.m - 1 + d; mon = { y: Math.floor(k / 12), m: k % 12 + 1 }; } }
      else if (id[0] === 'l') open('L' + id.slice(1)); else if (id[0] === 'd') open('D' + id.slice(1));
    }
    const hit = (x, y) => A.btns.slice().reverse().find(b => x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 3 && y <= b.y + b.h + 3);
    A.down = (x, y) => { const b = hit(x, y); if (b) { press = b.off ? null : { id: b.id, x, y }; return; } press = null; if (A.scene === 'play' && !A.over && A.play && !A.play.won) { let best = -1, bd = L.s * .5; L.cell.forEach((c, i) => { const d = Math.hypot(c.x - x, c.y - y); if (d < bd) { bd = d; best = i; } }); if (best >= 0) pick(best); } };
    A.up = () => { const p = press; press = null; if (p) act(p.id); };
    A.key = k => {
      if (A.over) { if (k === 'Enter' || k === ' ' || k === 'Escape') { act('ok'); return true; } return false; }
      if (A.scene !== 'play') { if (k === 'Escape' && A.scene !== 'home') { act('home'); return true; } if ((k === 'Enter' || k === ' ') && A.scene === 'home') { act('go'); return true; } if ((k === 'ArrowLeft' || k === 'ArrowRight') && A.scene !== 'home') { const b = A.btns.find(b => b.id === (k === 'ArrowLeft' ? 'prev' : 'nextc')); if (b && !b.off) act(b.id); return true; } return false; }
      const P = A.play; if (P.won) { if (P.won > 2.5 && (k === 'Enter' || k === ' ')) { act(P.kind === 'D' ? 'daily' : P.kind === 'L' && P.n === Levels.length ? 'levels' : 'next'); return true; } if (k === 'Escape') { act('home'); return true; } return false; }
      if (/^[1-9]$/.test(k)) enter(+k); else if (k === '0' || k === 'Backspace' || k === 'Delete') enter(0); else if (k === 'n' || k === 'N') act('note'); else if (k === 'h' || k === 'H') hint(); else if (k === 'z' || k === 'Z') undo(); else if (k === 'Escape') act('home');
      else if (/^Arrow/.test(k)) { const c = P.shape.cells[P.sel] || { r: 0, c: 0 }, n = P.p.n; let r = c.r, q = c.c; if (k === 'ArrowUp') { r--; q = Math.min(q, r); } else if (k === 'ArrowDown') r++; else if (k === 'ArrowLeft') q--; else q++; if (r >= 0 && r < n && q >= 0 && q <= r) { P.sel = P.shape.id(r, q); P.hint = P.bad = null; } } else return false; return true;
    };
    A.begin = begin; A.act = act; A.enter = enter; A.pick = pick; A.hintNow = hint; A.levels = Levels.length; return A;
  }
  G.App = { create };
})(typeof window === 'undefined' ? module.exports : window);
