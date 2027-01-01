// Screens, touch and play. Everything visible is drawn on one canvas.
{
  const cv = document.getElementById('c'), x = cv.getContext('2d'), sayEl = document.getElementById('say');
  const { TAU, INK, CREAM, CORAL, mix, dark, light, rr, dot, line, at, puffer, bubble, icon, star, looks } = Art;
  const KEY = 'puffer-patch', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const HEAD = '"Fredoka","ZCOOL KuaiLe","PingFang SC","Microsoft YaHei",sans-serif', BODY = '"Fredoka","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif';
  const sv = { lang: /^zh/i.test(navigator.language || '') ? 'zh' : 'en', look: 'reef', snd: true, auto: false, stars: {}, daily: {}, at: 0, cur: null, seen: false };
  let W = 0, H = 0, D = 1, now = performance.now(), T = LANG[sv.lang], K = looks[sv.look];
  let screen = 'home', sheet = null, ui = [], focus = -1, press = null, cur = null, step = null, stroke = null, cell = -1, lastTap = null, hold = 0;
  let fx = [], born = [], speech = '', mood = 'ok', moodTill = 0, gulp = 0, shake = -1e9, endAt = 0, wonAt = 0, B = { x: 0, y: 0, s: 40 }, back = {}, kicks = 0, lastDraw = 0, pending = null;

  // ---- keeping things between visits ----
  const save = () => { if (cur && !cur.won) sv.cur = { kind: cur.kind, id: cur.id, n: cur.n, m: cur.m.join(''), lives: cur.lives, slips: cur.slips, time: Math.round(cur.time) }; try { localStorage.setItem(KEY, JSON.stringify(sv)); } catch (e) {} };
  const load = (o) => { if (!o || typeof o !== 'object') return; for (const k in sv) if (k in o && (sv[k] === null || typeof o[k] === typeof sv[k])) sv[k] = o[k]; if (!LANG[sv.lang]) sv.lang = 'en'; if (!looks[sv.look]) sv.look = 'reef'; T = LANG[sv.lang]; K = looks[sv.look]; };
  const speak = (s) => { sayEl.textContent = s; };
  const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
  const names = () => T.names[sv.look];

  // ---- a board ----
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function build(kind, id, n) {
    let b;
    if (kind === 'level') { const [size, s, given] = LEVELS[id]; const reg = [...s].map((v) => parseInt(v, 36)); b = { n: size, reg, given, sol: Logic.solve(size, reg, 1)[0].map((c, r) => r * size + c) }; }
    else {
      const size = kind === 'daily' ? [8, 8, 9, 9, 9, 10, 10][new Date((id / 10000) | 0, (((id / 100) | 0) % 100) - 1, id % 100).getDay()] : n, mid = { 6: 16, 7: 22, 8: 32, 9: 42, 10: 48 }[size];
      for (let k = 0; !b; k++) b = Logic.board(size, id + k * 7919, mid - 8, mid + 12, 60);
      b = { n: size, reg: b.reg, sol: b.sol, given: -1 };
    }
    return { kind, id, ...b, m: Array(b.n * b.n).fill(0), lives: 3, slips: 0, time: 0, hist: [], won: false };
  }
  function start(kind, id, n, keep) {
    const c = build(kind, id, n);
    if (keep && typeof keep.m === 'string' && keep.m.length === c.m.length) { c.m = [...keep.m].map(Number); c.lives = keep.lives || 1; c.slips = keep.slips | 0; c.time = +keep.time || 0; c.m.forEach((v, i) => { if ((v === 2) !== (v === 2 && c.sol.includes(i))) c.m[i] = 0; }); }
    else if (c.given >= 0) c.m[c.given] = 2;
    cur = c; fx = []; born = c.m.map(() => -1e9); step = null; stroke = null; cell = -1; lastTap = null; sheet = null; screen = 'play'; endAt = wonAt = 0; back.board = null; mood = 'ok'; speech = '';
    if (kind === 'level') sv.at = id;
    guide(); save(); if (!sv.seen) { sheet = 'help'; }
    speak(title() + '. ' + (speech || T.tag));
  }
  const later = (f) => { speech = T.making; pending = { f, n: 2 }; }; // lets one frame show first
  const title = () => (cur.kind === 'level' ? T.level(cur.id + 1) : cur.kind === 'daily' ? T.daily : T.random);
  const open = () => cur.m.map((v) => v === 0 || v === 4), fish = () => cur.m.reduce((a, v, i) => (v === 2 && a.push(i), a), []);
  const tutor = () => cur.kind === 'level' && cur.id < 2 && !sv.stars[cur.id];

  function think() {
    const bad = cur.sol.filter((i) => cur.m[i] === 1);
    if (bad.length) return { t: 'fix', kill: [], wipe: bad, why: bad, beds: [] };
    const s = Logic.next(cur.n, cur.reg, open(), fish());
    if (s) return s;
    const i = cur.sol.find((j) => cur.m[j] !== 2); return { t: 'tell', put: i, kill: [], why: [i], beds: [] };
  }
  const stepText = (s, how) => explain(T, s) + (how ? (sv.lang === 'en' ? ' ' : '') + (s.put !== undefined ? T.h.tapF : s.kill.length ? T.h.tapX : '') : '');
  function guide() { if (cur && tutor() && !cur.won) { step = think(); step.guide = true; speech = stepText(step, true); } else if (step && step.guide) { step = null; speech = ''; } }
  function after() {
    if (step && !step.guide) { const done = step.put !== undefined ? cur.m[step.put] === 2 : step.wipe ? step.wipe.every((i) => cur.m[i] !== 1) : step.kill.every((i) => cur.m[i] === 1 || cur.m[i] === 3); if (done) { step = null; speech = ''; } }
    guide(); save();
  }

  // ---- moves ----
  const mid = (i) => [B.x + ((i % cur.n) + 0.5) * B.s, B.y + (((i / cur.n) | 0) + 0.5) * B.s];
  const mouth = () => [back.mx || 40, back.my || 90];
  function put(i, v, op, wait = 0) {
    const was = cur.m[i]; if (was === v || was === 2 || was === 3) return false;
    cur.m[i] = v; op.push([i, was, v]); born[i] = now + wait;
    if (v === 1 && sv.look === 'jelly' && !calm) fx.push({ k: 'peel', i, t: now + wait, d: 620, seed: Math.random() });
    return true;
  }
  const note = (op) => { if (op.length) { cur.hist.push(op); if (cur.hist.length > 300) cur.hist.shift(); } };
  const crossSound = () => Sound.play(sv.look === 'jelly' ? 'peel' : 'cross', kicks++);
  function tap(i) {
    const v = cur.m[i], twice = lastTap && lastTap.i === i && now - lastTap.t < 340;
    if (v === 2) { born[i] = now; Sound.play('tap'); return; }
    if (v === 3) return;
    if (twice) { const op = lastTap.op; op.forEach(([j, a]) => (cur.m[j] = a)); cur.hist.pop(); fx = fx.filter((f) => !(f.k === 'peel' && f.i === i)); lastTap = null; seat(i); return; }
    const op = []; put(i, v === 1 ? 0 : 1, op); note(op); lastTap = { i, t: now, op };
    v === 1 ? Sound.play('wipe') : crossSound(); buzz(8); after();
  }
  function seat(i) {
    if (cur.won || cur.m[i] === 2 || cur.m[i] === 3) return;
    const [X, Y] = mid(i);
    if (!cur.sol.includes(i)) {
      cur.m[i] = 3; born[i] = now + 500; cur.lives--; cur.slips++; shake = now; mood = 'oh'; moodTill = now + 1400; speech = T.wrong[(cur.slips - 1) % 3]; if (step && !step.guide) step = null;
      const a = Math.atan2(Y - H / 2, X - W / 2) + (Math.random() - 0.5); fx.push({ k: 'zip', i, X, Y, a, t: now, d: 1500 }); Sound.play('wrong'); buzz([30, 40, 60]); speak(speech);
      if (sv.look === 'jelly' && !calm) fx.push({ k: 'peel', i, t: now, d: 420, tool: true, seed: 0.4 });
      if (cur.lives <= 0) endAt = now + 1500;
      const g = speech; after(); if (!step) speech = g; return;
    }
    cur.m[i] = 2; born[i] = now; cur.hist = cur.hist.map((op) => op.filter(([j]) => j !== i)).filter((op) => op.length);
    const k = fish().length; Sound.play('fish', k - 1); buzz(25); mood = 'glad'; moodTill = now + 1100; fx.push({ k: 'pop', X, Y, t: now + 90, d: 800, c: K.col[cur.reg[i]] });
    if (sv.look === 'jelly' && !calm) fx.push({ k: 'peel', i, t: now, d: 560, tool: true, seed: 0.6 });
    if (sv.auto) { const op = []; let w = 120; cur.m.forEach((v, j) => { if ((v === 0 || v === 4) && Logic.hits(cur.n, cur.reg, i, j)) put(j, 1, op, (w += 22)); }); note(op); }
    if (k === cur.n) return win();
    const praise = T.right[(k + cur.id) % 4]; speech = praise; after(); if (!step) speech = praise; speak(speech);
  }
  function win() {
    const c = cur, s = Math.max(1, 3 - c.slips); c.won = true; c.stars = s; step = null; speech = ''; wonAt = now; endAt = now + 1500 + c.n * 85; mood = 'glad'; moodTill = now + 9e9;
    if (c.kind === 'level') { sv.stars[c.id] = Math.max(sv.stars[c.id] || 0, s); if (c.id + 1 < LEVELS.length) sv.at = c.id + 1; } else if (c.kind === 'daily') sv.daily = { [c.id]: s };
    sv.cur = null; save(); setTimeout(() => Sound.play('win', c.n), 350); buzz([20, 50, 20, 50, 60]); speak(T.winT[3 - s]);
  }
  function undo() { const op = cur.hist.pop(); if (!op || cur.won) return; op.forEach(([i, a, b]) => { if (cur.m[i] === b) { cur.m[i] = a; born[i] = now; } }); lastTap = null; Sound.play('wipe'); after(); }
  function hint() { if (cur.won) return; if (step && step.guide) return apply(); step = think(); speech = stepText(step); lastTap = null; Sound.play('hint'); speak(plain(speech)); }
  function apply() { const s = step; if (!s) return; step = null; speech = ''; if (s.put !== undefined) return seat(s.put); const op = []; let w = 0; if (s.wipe) s.wipe.forEach((i) => put(i, 0, op)); else s.kill.forEach((i) => { put(i, 1, op, w); w += 45; }); note(op); s.wipe ? Sound.play('wipe') : crossSound(); after(); }
  const plain = (s) => s.replace(/\{(\d)\}/g, (_, b) => names()[b]);

  // ---- text ----
  const font = (size, body) => `${body ? 500 : 600} ${size}px ${body ? BODY : HEAD}`;
  function text(s, X, Y, size, col = INK, al = 'center', max = 0, body) { x.font = font(size, body); if (max) { const w = x.measureText(s).width; if (w > max) x.font = font((size *= max / w), body); } x.textAlign = al; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(s, X, Y + size * 0.04); }
  function outlined(s, X, Y, size, col, edge, max) { x.font = font(size); const w = x.measureText(s).width; if (w > max) x.font = font((size *= max / w)); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * 0.24; x.strokeStyle = edge; x.strokeText(s, X, Y + size * 0.05); x.strokeText(s, X, Y); x.fillStyle = col; x.fillText(s, X, Y); }
  // Breaks words into lines; {n} becomes a coloured tag.
  function lay(s, size, max) {
    x.font = font(size, true); const bits = s.match(/\{\d\}|[A-Za-z0-9'’&×:-]+[.,!?;:]*|\s+|[^\s]/g) || [], rows = [[]]; let w = 0;
    for (const b of bits) {
      const tag = /^\{\d\}$/.test(b), t = tag ? names()[+b[1]] : b, bw = x.measureText(t).width + (tag ? size * 0.7 : 0), stick = /^[，。！？、；：,.!?)）]/.test(b);
      if (w + bw > max && !stick && rows[rows.length - 1].length) { rows.push([]); w = 0; if (/^\s+$/.test(b)) continue; }
      if (/^\s+$/.test(b) && !rows[rows.length - 1].length) continue;
      rows[rows.length - 1].push({ t, w: bw, tag: tag ? +b[1] : -1 }); w += bw;
    }
    return rows;
  }
  function para(s, X, Y, size, max, high, al = 'left', col = INK) { // fits s in max by high, centred on Y
    let rows; for (; size > 11; size -= 0.5) { rows = lay(s, size, max); if (rows.length * size * 1.36 <= high) break; }
    const lh = size * 1.36; x.font = font(size, true); x.textBaseline = 'middle';
    rows.forEach((r, i) => { const y = Y + (i - (rows.length - 1) / 2) * lh, w = r.reduce((a, b) => a + b.w, 0); let a = al === 'left' ? X : X - w / 2; for (const b of r) { if (b.tag >= 0) { const c = K.col[b.tag]; rr(x, a + size * 0.1, y - size * 0.62, b.w - size * 0.2, size * 1.24, size * 0.4); x.fillStyle = mix(c, '#ffffff', 0.12); x.fill(); x.lineWidth = 1.2; x.strokeStyle = dark(c, 0.3); x.stroke(); x.textAlign = 'center'; x.fillStyle = INK; x.fillText(b.t, a + b.w / 2, y + size * 0.04); } else { x.textAlign = 'left'; x.fillStyle = col; x.fillText(b.t, a, y + size * 0.04); } a += b.w; } });
    return rows.length * lh;
  }

  // ---- buttons ----
  function btn(id, X, Y, w, h, o, go) {
    const n = ui.length, down = press && press.id === id, r = Math.min(h / 2, o.r || 18), c = o.c || CREAM, k = down ? 3 : 0; ui.push({ id, X, Y, w, h, go, say: o.say || o.t || id });
    if (o.bare) { if (o.draw) o.draw(X + w / 2, Y + h / 2); }
    else {
      rr(x, X, Y + 4, w, h, r); x.fillStyle = o.on ? dark(c, 0.55) : mix(dark(c, 0.5), '#0a4058', 0.5); x.fill(); rr(x, X, Y + k, w, h, r); x.fillStyle = c; x.fill(); rr(x, X + 4, Y + 3 + k, w - 8, h * 0.4, Math.max(2, r - 4)); x.fillStyle = 'rgba(255,255,255,.28)'; x.fill();
      const ink = o.ink || INK, cy = Y + h / 2 + k;
      if (o.draw) o.draw(X + w / 2, cy);
      if (o.i && o.t && o.stack) { ic(o.i, X + w / 2, Y + h * 0.37 + k, 22, ink); text(o.t, X + w / 2, Y + h * 0.77 + k, o.size || 13, ink, 'center', w - 8); }
      else if (o.i && o.t) { x.font = font(o.size || 18); const tw = Math.min(x.measureText(o.t).width, w - 52), a = X + (w - tw - 30) / 2; ic(o.i, a + 11, cy, 22, ink); text(o.t, a + 30, cy, o.size || 18, ink, 'left', w - 52); }
      else if (o.i) ic(o.i, X + w / 2, cy, 24, ink); else if (o.t) text(o.t, X + w / 2, cy, o.size || 18, ink, 'center', w - 16);
    }
    if (focus === n) { rr(x, X - 4, Y - 4, w + 8, h + 12, r + 4); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 1.5; x.strokeStyle = INK; x.stroke(); }
  }
  const ic = (k, X, Y, s, c) => at(x, X, Y, () => { x.strokeStyle = c; icon[k](x); }, s / 24);

  // ---- screens ----
  const look2 = (k) => { sv.look = k; K = looks[k]; back = {}; save(); Sound.play('tap'); };
  const go = (f) => () => { Sound.play('tap'); f(); };
  const cw = () => Math.min(W - 28, 440);
  function home() {
    const w = cw(), X = (W - w) / 2, t = now / 1000, tiny = H < 520, small = H < 700, by = tiny ? 84 : Math.max(H * 0.5, H - (small ? 262 : 330)), ts = Math.min(64, W * 0.155, H * 0.1), ty = tiny ? 42 : Math.max(50, H * 0.1);
    const ready = sv.cur, cont = ready && ready.kind !== 'level' ? (ready.kind === 'daily' ? T.daily : T.random) : null;
    // the seats: three patches, one puffer each, none touching
    const s = Math.min(w / 5.1, (by - ty - ts * 0.7 - 20) / 3.1), gx = W / 2 - s * 2.5, gy = by - s * 3.05 - 10, reg = [0, 0, 4, 4, 2, 0, 5, 5, 4, 2, 3, 3, 5, 2, 2];
    if (!tiny) { x.save(); x.translate(gx, gy); rr(x, -9, -9, s * 5 + 18, s * 3 + 20, s * 0.3); x.fillStyle = K.rim; x.fill(); rr(x, -4, -4, s * 5 + 8, s * 3 + 9, s * 0.25); x.fillStyle = K.tray; x.fill();
    for (let i = 0; i < 15; i++) { const a = (i % 5) * s, b = ((i / 5) | 0) * s; if (sv.look === 'jelly') K.jelly(x, a + s * 0.03, b + s * 0.03, s * 0.94, s * 0.94, K.col[reg[i]]); else { rr(x, a + 2, b + 5, s - 4, s - 5, s * 0.2); x.fillStyle = dark(K.col[reg[i]], 0.45); x.fill(); rr(x, a + 2, b + 2, s - 4, s - 6, s * 0.2); x.fillStyle = K.col[reg[i]]; x.fill(); x.globalAlpha = 0.5; at(x, a + s / 2, b + s / 2, () => Art.motif[reg[i]](x, dark(K.col[reg[i]], 0.3), K.col[reg[i]]), s * 0.9); x.globalAlpha = 1; } }
    [[0, 1.02, 1], [3, 0.55, 0.62], [12, 1.5, 0.8]].forEach(([i, r, e], j) => { const a = ((i % 5) + 0.5) * s, b = (((i / 5) | 0) + 0.5) * s, q = 1 + (calm ? 0 : Math.sin(t * (1.6 + j * 0.3) + j * 2) * 0.07); puffer(x, a, b - s * (j === 2 ? 0.16 : 0.04), s * (j === 2 ? 0.74 : 0.5), { p: q, t: t + j, lid: blink(j), mood: j === 2 ? 'ok' : j ? 'glad' : 'ok', look: [Math.sin(t * 0.7 + j), 0.2] }); });
    x.restore(); }
    outlined(T.title, W / 2, ty, ts, '#fff', INK, w);
    const g = 10, h1 = tiny ? 52 : small ? 56 : 62, h2 = tiny ? 44 : small ? 48 : 54; let y = by + 8;
    btn('play', X, y, w, h1, { t: cont && !cont.done ? cont : T.play(sv.at + 1), c: '#ffd24a', size: 25, r: 26 }, go(() => { const c = sv.cur; if (c && (c.kind !== 'level' || c.id === sv.at)) resume(c); else start('level', sv.at); })); y += h1 + g + 3;
    const half = (w - g) / 2, d = sv.daily[today()];
    btn('daily', X, y, half, h2, { t: d ? T.dailyDone : T.daily, size: 18, i: d ? 'check' : undefined }, go(() => { const c = sv.cur; if (c && c.kind === 'daily' && c.id === today()) resume(c); else later(() => start('daily', today())); }));
    btn('random', X + half + g, y, half, h2, { t: T.random, size: 18 }, go(() => (sheet = 'size'))); y += h2 + g;
    const th = (w - g * 2) / 3; btn('levels', X, y, th, h2, { t: T.levels, size: 17 }, go(() => (screen = 'levels'))); btn('help', X + th + g, y, th, h2, { t: T.help, size: 17 }, go(() => (sheet = 'help'))); btn('set', X + (th + g) * 2, y, th, h2, { t: T.settings, size: 17 }, go(() => (sheet = 'set'))); y += h2 + g;
    ['reef', 'jelly'].forEach((k, i) => swatch(k, X + i * (half + g), y, half, small ? 46 : 54));
    if (pending) { rr(x, W / 2 - 110, by - 60, 220, 46, 23); x.fillStyle = INK; x.fill(); text(T.making, W / 2, by - 37, 17, '#fff'); }
  }
  function swatch(k, X, Y, w, h) {
    const on = sv.look === k, L = looks[k];
    btn('look-' + k, X, Y, w, h, { c: on ? '#ffffff' : mix(CREAM, '#8fb9b6', 0.35), say: T.look + ' ' + T.looks[k], on, draw: (a, b) => { const s = h * 0.3, n = w > 150 ? 3 : 2; for (let i = 0; i < n; i++) { const p = X + 12 + i * s * 1.12, q = b - s / 2; if (k === 'jelly') L.jelly(x, p, q, s, s, L.col[[0, 4, 2][i]], i !== 1); else { rr(x, p, q, s, s, s * 0.22); x.fillStyle = L.col[[0, 4, 2][i]]; x.fill(); } } text(T.looks[k], X + 12 + n * s * 1.12 + 6, b, 16, INK, 'left', w - 30 - n * s * 1.12 - (on ? 18 : 0)); if (on) ic('check', X + w - 18, b, 17, '#1f9a77'); } }, () => look2(k));
  }
  const resume = (c) => (c.kind === 'level' ? start('level', Math.min(c.id | 0, LEVELS.length - 1), 0, c) : later(() => start(c.kind, c.id, c.n, c)));
  function levels() {
    head(T.levels, () => (screen = 'home')); const w = Math.min(W - 24, 520), cols = 6, g = 7, rows = Math.ceil(LEVELS.length / cols), s = (w - g * (cols - 1)) / cols, h = Math.min(s, (H - 78) / rows - g), X = (W - w) / 2;
    LEVELS.forEach((l, i) => { const a = X + (i % cols) * (s + g), b = 66 + ((i / cols) | 0) * (h + g), k = sv.stars[i] || 0, here = i === sv.at; btn('lv' + i, a, b, s, h, { r: 14, c: here ? '#ffd24a' : k ? '#ffffff' : mix(CREAM, K.col[[0, 1, 2, 3, 4, 5, 6][l[0] - 4]], 0.35), say: T.level(i + 1), draw: (p, q) => { text(i + 1, p, q - (h > 40 ? 6 : 4), Math.min(21, h * 0.44)); const r = Math.min(4.6, h * 0.1); if (k) for (let j = 0; j < 3; j++) star(x, p + (j - 1) * r * 2.9, q + h * 0.27, r, j < k); else text(`${l[0]}×${l[0]}`, p, q + h * 0.27, Math.min(12, h * 0.26), mix(INK, '#ffffff', 0.25)); } }, go(() => { const c = sv.cur; if (c && c.kind === 'level' && c.id === i) resume(c); else start('level', i); })); });
  }
  function head(t, goBack, right, wide) {
    const w = wide || Math.min(W - 20, 560), X = wide ? 12 : (W - w) / 2; btn('back', X, 9, 46, 42, { i: 'back', say: T.home }, go(goBack)); if (right) right(X, w); else outlined(t, W / 2, 31, 27, '#fff', INK, w - 120); return [X, w];
  }
  const blink = (k = 0) => { const u = (now / 1000 + k * 1.7) % 4.3; return u < 0.16 ? Math.sin((u / 0.16) * Math.PI) : 0; };
  const ease = (u) => 1 - Math.pow(1 - u, 3), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 11));

  function play() {
    const n = cur.n, side = H < 520 && W > H * 1.2, cap = side ? 96 : clamp(H * 0.135, 74, 116), bar = 70, room = side ? H - 30 : H - 58 - cap - bar - 26, size = Math.floor(Math.min(side ? W * 0.55 : W - 26, room, 620)), slack = Math.max(0, room - size - 30), y0 = side ? 62 : 58 + slack * 0.28, lw = side ? W - size - 46 : 0;
    const [hx, hw] = head('', () => { save(); cur.won && (sv.cur = null); screen = 'home'; step = null; }, (X, w) => {
      text(title(), X + 56, 25, 21, INK, 'left', w - 206); text(`${n}×${n}`, X + 56, 44, 14, mix(INK, '#ffffff', 0.12), 'left', 0, true);
      for (let i = 0; i < 3; i++) { const a = X + w - 134 + i * 27, on = i < cur.lives; if (on) bubble(x, a, 30 + (calm ? 0 : Math.sin(now / 600 + i) * 1.5), 11.5); else { x.globalAlpha = 0.5; dot(x, a, 30, 9); x.setLineDash([3, 4]); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); x.setLineDash([]); x.globalAlpha = 1; } }
      btn('gear', X + w - 46, 9, 46, 42, { i: 'gear', say: T.settings }, go(() => (sheet = 'set')));
    }, lw);
    // the guide and what it says
    const mr = Math.min(34, cap * 0.33), mx = hx + mr + 4, my = y0 + cap / 2, bx = mx + mr + 20, bw = hx + hw - bx; back.mx = mx; back.my = my;
    rr(x, bx, y0 + 5, bw, cap - 8, 18); x.fillStyle = 'rgba(10,64,88,.35)'; x.fill(); rr(x, bx, y0 + 1, bw, cap - 8, 18); x.fillStyle = CREAM; x.fill(); x.beginPath(); x.moveTo(bx + 2, my - 9); x.lineTo(bx - 11, my); x.lineTo(bx + 2, my + 8); x.fill();
    const left = n - fish().length, say = speech || (cur.kind === 'level' && cur.id < 6 && left === n - (cur.given >= 0 ? 1 : 0) ? T.how : left ? T.left(left) : T.winT[3 - cur.stars]); para(say, bx + 14, y0 + (cap - 8) / 2 + 1, 17, bw - 34, cap - 18);
    const m = now < moodTill ? mood : 'ok', gu = clamp((now - gulp) / 300); puffer(x, mx, my, mr * 1.08, { p: 0.55 + (calm ? 0 : Math.sin(now / 700) * 0.06) + (m === 'glad' ? 0.45 : 0) + (gu < 1 ? Math.sin(gu * Math.PI) * 0.35 : 0), t: now / 1000, lid: m === 'ok' ? blink() : 0, mood: gu < 0.4 ? 'oh' : m, look: [step ? 0.9 : Math.sin(now / 1400), step ? 0.7 : 0.1] });
    // the board
    const sh = now - shake < 380 && !calm ? Math.sin((now - shake) / 18) * 5 * (1 - (now - shake) / 380) : 0, s = size / n; B = { x: Math.round(side ? W - size - 18 : (W - size) / 2), y: Math.round(side ? (H - size) / 2 : y0 + cap + 12), s };
    if (!back.board || back.key !== [sv.look, size, D].join()) { back.key = [sv.look, size, D].join(); const c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * D) + 8; const q = c.getContext('2d'); q.scale(D, D); K.beds(q, n, cur.reg, s); back.board = c; }
    x.save(); x.translate(B.x + sh, B.y); rr(x, -10, -6, size + 20, size + 22, 24); x.fillStyle = 'rgba(8,45,64,.28)'; x.fill(); rr(x, -10, -10, size + 20, size + 20, 24); x.fillStyle = K.rim; x.fill(); rr(x, -5, -5, size + 10, size + 10, 19); x.fillStyle = K.tray; x.fill(); x.drawImage(back.board, 0, 0, (Math.ceil(size * D) + 8) / D, (Math.ceil(size * D) + 8) / D);
    const peeling = new Set(fx.filter((f) => f.k === 'peel' && f.t > now).map((f) => f.i));
    cur.m.forEach((v, i) => {
      if (!v) return; const a = now - born[i], X = ((i % n) + 0.5) * s, Y = (((i / n) | 0) + 0.5) * s;
      if (v === 4) { const k = spring(a / 300); text('?', X, Y, s * 0.55 * Math.max(0.01, k), sv.look === 'jelly' ? '#fff' : INK); return; }
      if (a < 0 || peeling.has(i)) return; if (v === 2) K.crossed(x, n, cur.reg, i, s, 0.001); else K.crossed(x, n, cur.reg, i, s, calm ? 1 : clamp(spring(a / 260), 0.01, 1.3), v === 3);
      if (v === 2 && sv.look === 'reef') { const b = Art.shape(n, cur.reg, i, s); rr(x, b[0], b[1], b[2], b[3], b[4]); x.fillStyle = light(K.col[cur.reg[i]], 0.45); x.fill(); }
    });
    if (step) marks(n, s);
    fish().forEach((i, j) => {
      const a = now - born[i], X = ((i % n) + 0.5) * s, Y = (((i / n) | 0) + 0.5) * s, pop = calm ? 1 : spring(a / 620), u = wonAt ? clamp((now - wonAt - 350 - j * 85) / 700) : 0, hop = u > 0 && u < 1 && !calm ? Math.sin(u * Math.PI) : 0, br = calm ? 0 : Math.sin(now / 650 + i) * 0.035;
      puffer(x, X, Y - hop * s * 0.42, s * 0.455 * (0.55 + 0.45 * pop) * (1 + hop * 0.18), { p: 0.3 + 0.7 * pop + br + hop * 0.2, t: now / 1000 + i, lid: blink(i % 7), mood: (a < 1100 && a > 0 && born[i] > 0) || wonAt ? 'glad' : 'ok', look: [Math.sin(now / 1900 + i * 2), Math.cos(now / 2300 + i) * 0.5] });
    });
    if (focus < 0 && cell >= 0 && keyed) { const X = (cell % n) * s, Y = ((cell / n) | 0) * s; rr(x, X + 1, Y + 1, s - 2, s - 2, s * 0.22); x.lineWidth = 4; x.strokeStyle = '#fff'; x.stroke(); x.lineWidth = 2; x.strokeStyle = INK; x.stroke(); }
    x.restore();
    // buttons
    const ty = side ? y0 + cap + 10 : Math.min(H - bar - 8, B.y + size + 24 + slack * 0.45), g = 8, tw = side ? hw : Math.min(hw, size + 20), tx = side ? hx : (W - tw) / 2;
    if (step && !step.guide) { const a = (tw - g) * 0.42; btn('mine', tx, ty + 4, a, 54, { t: T.mine, size: 18 }, go(() => { step = null; speech = ''; })); btn('apply', tx + a + g, ty + 4, tw - a - g, 54, { t: T.apply, c: '#ffd24a', size: 22 }, go(apply)); }
    else { const q = side ? (tw - g) / 2 : (tw - g * 3) / 4; [['undo', T.undo, undo], ['hint', T.hint, hint], ['auto', T.auto, () => { sv.auto = !sv.auto; save(); Sound.play('tap'); }], ['restart', T.restart, () => { Sound.play('tap'); restart(); }]].forEach(([k, t, f], i) => btn(k, tx + (side ? i % 2 : i) * (q + g), ty + (side && i > 1 ? 72 : 0), q, 62, { i: k, t, stack: true, size: 14, c: k === 'hint' ? '#ffd24a' : k === 'auto' && sv.auto ? '#8fe3b6' : CREAM, say: t + (k === 'auto' ? ' ' + (sv.auto ? T.on : T.off) : '') }, f)); }
    effects(n, s);
    if (endAt && now > endAt) { endAt = 0; sheet = cur.won ? 'win' : 'lose'; if (!cur.won) Sound.play('lose'); }
  }
  const restart = () => { const c = cur; c.kind === 'level' ? start('level', c.id) : later(() => start(c.kind, c.id, c.n)); };

  // Dashed outline round the squares a step is about, and what to do with each.
  function marks(n, s) {
    const why = new Set(step.why), act = new Set([...step.kill, ...(step.wipe || []), ...(step.put !== undefined ? [step.put] : [])]), p = calm ? 0.8 : 0.65 + Math.sin(now / 220) * 0.25;
    for (let i = 0; i < n * n; i++) if (!why.has(i) && !act.has(i)) { x.fillStyle = 'rgba(8,40,58,.42)'; x.fillRect((i % n) * s, ((i / n) | 0) * s, s, s); }
    for (const i of step.kill) { const X = ((i % n) + 0.5) * s, Y = (((i / n) | 0) + 0.5) * s, a = s * 0.19; x.globalAlpha = p; for (const [w, c] of [[0.17, '#fff'], [0.09, '#e0392b']]) for (const d of [-1, 1]) line(x, [[X - a, Y - a * d], [X + a, Y + a * d]], s * w, c); x.globalAlpha = 1; }
    if (step.put !== undefined) { const i = step.put, X = ((i % n) + 0.5) * s, Y = (((i / n) | 0) + 0.5) * s; x.globalAlpha = p * 0.75; puffer(x, X, Y, s * 0.4, { p: 0.7 + p * 0.3 }); x.globalAlpha = 1; }
    x.beginPath(); for (const i of why) { const X = (i % n) * s, Y = ((i / n) | 0) * s; if (!why.has(i - n)) { x.moveTo(X, Y); x.lineTo(X + s, Y); } if (!why.has(i + n)) { x.moveTo(X, Y + s); x.lineTo(X + s, Y + s); } if (i % n === 0 || !why.has(i - 1)) { x.moveTo(X, Y); x.lineTo(X, Y + s); } if (i % n === n - 1 || !why.has(i + 1)) { x.moveTo(X + s, Y); x.lineTo(X + s, Y + s); } }
    x.lineCap = 'round'; x.lineWidth = 5; x.strokeStyle = INK; x.stroke(); x.setLineDash([7, 7]); x.lineDashOffset = calm ? 0 : -now / 40; x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.setLineDash([]);
  }

  function effects(n, s) {
    fx = fx.filter((f) => now < f.t + f.d);
    for (const f of fx) {
      const u = (now - f.t) / f.d; if (u < 0) { if (f.k === 'peel') { const b = K.box && K.box(n, cur.reg, f.i, s); if (b) K.jelly(x, B.x + b[0], B.y + b[1], b[2], b[3], K.col[cur.reg[f.i]]); } continue; }
      if (f.k === 'peel' && K.box) {
        const b = K.box(n, cur.reg, f.i, s), C = K.col[cur.reg[f.i]], cut = 0.45;
        if (u < cut) { const e = K.film(x, B.x + b[0], B.y + b[1], b[2], b[3], C, Math.pow(u / cut, 1.5)); if (f.tool) K.tweezers(x, e[0], e[1], s * 0.9); }
        else { const v = (u - cut) / (1 - cut), a = [B.x + b[0], B.y + b[1]], [c, d] = mouth(), e = ease(v), lift = Math.sin(v * Math.PI) * s * 0.9; K.scrap(x, a[0] + (c - a[0]) * e, a[1] + (d - a[1]) * e - lift, s * 0.36 * (1 - v * 0.65), C, v * 5 + f.seed * 6); if (v > 0.85 && !f.ate) { f.ate = true; if (now - gulp > 160) { gulp = now; if (fx.filter((q) => q.k === 'peel').length < 3) Sound.play('gulp'); } } }
      } else if (f.k === 'pop') {
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.3, r = s * (0.5 + ease(u) * (0.55 + (i % 3) * 0.22)); x.globalAlpha = 1 - u; if (i % 2) bubble(x, f.X + Math.cos(a) * r, f.Y + Math.sin(a) * r - u * s * 0.3, s * 0.07 * (1 + (i % 3) * 0.4), 1 - u); else { dot(x, f.X + Math.cos(a) * r, f.Y + Math.sin(a) * r, s * 0.055 * (1 - u * 0.5), i % 4 ? light(f.c, 0.5) : '#ffe27a'); } x.globalAlpha = 1; }
      } else if (f.k === 'zip') { // the puffer lets go of its air and shoots off
        const hold1 = 0.22, v = clamp((u - hold1) / (1 - hold1)), go1 = (q) => { const r = q * q * Math.max(W, H) * 0.9 + q * s, c = f.a + Math.sin(q * 15) * 0.55 * (1 - q * 0.4); return [f.X + Math.cos(c) * r, f.Y + Math.sin(c) * r]; };
        if (calm) { x.globalAlpha = 1 - u; puffer(x, f.X, f.Y, s * 0.45, { p: 1 - u, mood: 'oh' }); x.globalAlpha = 1; continue; }
        for (let i = 1; i < 9; i++) { const q = v - i * 0.045; if (q > 0) { const [a, b] = go1(q); bubble(x, a, b, s * (0.05 + 0.02 * (i % 3)), 0.9 - i * 0.1); } }
        const [a, b] = go1(v); puffer(x, a + (v ? 0 : Math.sin(now / 16) * 2), b, s * 0.5, { p: v ? 1.1 * (1 - v) : 0.5 + (u / hold1) * 0.75, mood: 'oh', turn: v * 16, t: now / 1000 });
      }
    }
  }

  // ---- sheets ----
  function card(h, t, closable) {
    x.fillStyle = 'rgba(8,40,58,.55)'; x.fillRect(0, 0, W, H); ui = []; const w = Math.min(W - 32, 400), X = (W - w) / 2, Y = Math.max(t ? 10 : 62, (H - h) / 2 + (t ? 0 : 12));
    rr(x, X, Y + 6, w, h, 28); x.fillStyle = 'rgba(8,40,58,.5)'; x.fill(); rr(x, X, Y, w, h, 28); x.fillStyle = CREAM; x.fill(); rr(x, X + 6, Y + 6, w - 12, h - 12, 23); x.lineWidth = 2; x.strokeStyle = mix(CREAM, '#e0b774', 0.6); x.stroke();
    if (t) text(t, W / 2, Y + 38, 27, INK, 'center', w - 110); if (closable) btn('close', X + w - 54, Y + 14, 40, 38, { i: 'x', c: mix(CREAM, '#e0b774', 0.35), say: T.close }, go(() => { sheet = null; sv.seen = true; save(); })); return [X, Y, w];
  }
  function seg(id, X, Y, w, opts, val, set) { const g = 6, q = (w - g * (opts.length - 1)) / opts.length; opts.forEach(([k, t], i) => btn(id + k, X + i * (q + g), Y, q, 44, { t, size: 17, c: k === val ? '#8fe3b6' : '#ffffff', on: k === val, say: t }, go(() => set(k)))); }
  const sheets = {
    set() {
      const [X, Y, w] = card(378, T.settings, true), a = X + 22, L = w - 44, half = L * 0.36; let y = Y + 70;
      const row = (t, f) => { text(t, a, y + 23, 17, INK, 'left', half - 8); f(a + half, L - half); y += 58; };
      row(T.language, (p, q) => seg('lang-', p, y, q, [['zh', '中文'], ['en', 'English']], sv.lang, (k) => { sv.lang = k; T = LANG[k]; relang(); }));
      row(T.look, (p, q) => seg('pick-', p, y, q, [['reef', T.looks.reef], ['jelly', T.looks.jelly]], sv.look, (k) => { look2(k); if (step) speech = stepText(step, step.guide); }));
      row(T.sound, (p, q) => seg('snd-', p, y, q, [[true, T.on], [false, T.off]], sv.snd, (k) => { sv.snd = k; Sound.set(k); save(); }));
      row(T.auto, (p, q) => seg('auto-', p, y, q, [[true, T.on], [false, T.off]], sv.auto, (k) => { sv.auto = k; save(); }));
      btn('rules', a, y + 4, L, 50, { t: T.help, size: 18, i: 'help', c: '#ffd24a' }, go(() => (sheet = 'help')));
    },
    help() {
      const tall = innerHeight > 660, rh = tall ? 92 : 78, hh = 62 + rh * 3 + 92 + 66, [X, Y, w] = card(hh, T.help, false), s = (rh - 14) / 3;
      const pics = [[[0, 1, 2, 3, 4, 5, 6, 7, 8], 4, [1, 3, 5, 7]], [[0, 0, 1, 0, 0, 1, 2, 2, 1], 3, [0, 1, 4]], [[0, 0, 0, 0, 0, 0, 0, 0, 0], 4, [0, 1, 2, 3, 5, 6, 7, 8]]], cs = [[4, 4, 4, 4, 4, 4, 4, 4, 4], [0, 0, 2, 0, 0, 2, 3, 3, 2], [5, 5, 5, 5, 5, 5, 5, 5, 5]];
      T.rules.forEach(([t, d], k) => {
        const y = Y + 62 + k * rh, a = X + 20; rr(x, a - 3, y - 3, s * 3 + 6, s * 3 + 6, 9); x.fillStyle = K.tray; x.fill();
        for (let i = 0; i < 9; i++) { const p = a + (i % 3) * s, q = y + ((i / 3) | 0) * s, c = K.col[cs[k][i]]; if (sv.look === 'jelly') K.jelly(x, p + 1, q + 1, s - 2, s - 2, c, !pics[k][2].includes(i)); else { rr(x, p + 1, q + 1, s - 2, s - 2, s * 0.2); x.fillStyle = pics[k][2].includes(i) ? mix(c, '#0b3c52', 0.66) : c; x.fill(); } if (pics[k][2].includes(i)) for (const e of [-1, 1]) line(x, [[p + s * 0.32, q + s * (0.5 - 0.18 * e)], [p + s * 0.68, q + s * (0.5 + 0.18 * e)]], s * 0.1, sv.look === 'jelly' ? dark(c, 0.3) : light(c, 0.5)); }
        const f = pics[k][1]; puffer(x, a + ((f % 3) + 0.5) * s, y + (((f / 3) | 0) + 0.5) * s, s * 0.47, { mood: 'glad' });
        const tx = a + s * 3 + 16, tw = X + w - 18 - tx; text(t, tx, y + 15, 18, INK, 'left', tw); para(d, tx, y + 15 + (rh - 14) * 0.48, 15, tw, rh - 42, 'left', mix(INK, '#ffffff', 0.15));
      });
      para(T.how, W / 2, Y + 62 + rh * 3 + 40, 15, w - 44, 76, 'center'); btn('ok', X + 22, Y + hh - 68, w - 44, 50, { t: T.close, c: '#ffd24a', size: 20 }, go(() => { sheet = null; sv.seen = true; save(); }));
    },
    size() { const [X, Y, w] = card(196, T.pickSize, true), q = (w - 44 - 4 * 8) / 5; [6, 7, 8, 9, 10].forEach((n, i) => btn('n' + n, X + 22 + i * (q + 8), Y + 76, q, 76, { r: 16, c: K.col[[3, 4, 2, 1, 0][i]], say: n + '×' + n, draw: (a, b) => { text(n, a, b - 8, 28); text(`×${n}`, a, b + 18, 15); } }, go(() => { sheet = null; later(() => start('random', (Math.random() * 1e9) | 0, n)); }))); },
    win() {
      const lv = cur.kind === 'level', last = lv && cur.id === LEVELS.length - 1, [X, Y, w] = card(348, '', false), a = now - back.win; if (!back.win) back.win = now;
      puffer(x, W / 2, Y + 6, 50, { p: 1.05 + (calm ? 0 : Math.sin(now / 300) * 0.06), mood: 'glad', t: now / 1000 });
      text(last && Object.keys(sv.stars).length === LEVELS.length ? T.last : T.winT[3 - cur.stars], W / 2, Y + 88, 28, INK, 'center', w - 40);
      for (let j = 0; j < 3; j++) star(x, W / 2 + (j - 1) * 66, Y + 142 - (j === 1 ? 8 : 0), 22 * (calm ? 1 : clamp(spring((a - j * 170) / 500), 0.01, 1.3)), j < cur.stars);
      const t = Math.round(cur.time / 1000); para(T.winP(`${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`, cur.slips), W / 2, Y + 192, 16, w - 44, 44, 'center');
      const go1 = lv && !last ? [T.next, () => start('level', cur.id + 1)] : cur.kind === 'random' ? [T.more, () => { sheet = null; later(() => start('random', (Math.random() * 1e9) | 0, cur.n)); }] : [T.levels, () => { sheet = null; screen = 'levels'; }];
      btn('next', X + 22, Y + 222, w - 44, 54, { t: go1[0], c: '#ffd24a', size: 23 }, go(go1[1])); const h = (w - 52) / 2; btn('again', X + 22, Y + 286, h, 44, { t: T.again, size: 17, c: '#ffffff' }, go(() => { sheet = null; restart(); })); btn('home', X + 30 + h, Y + 286, h, 44, { t: T.home, size: 17, c: '#ffffff' }, go(() => { sheet = null; screen = 'home'; }));
    },
    lose() {
      const [X, Y, w] = card(280, '', false); puffer(x, W / 2, Y + 8, 46, { p: 0.1, mood: 'sad', t: now / 1000, look: [0, 1] }); text(T.loseT, W / 2, Y + 84, 27, INK, 'center', w - 40); para(T.loseP, W / 2, Y + 128, 16, w - 48, 52, 'center');
      btn('again', X + 22, Y + 164, w - 44, 50, { t: T.again, c: '#ffd24a', size: 21 }, go(() => { sheet = null; restart(); })); btn('keep', X + 22, Y + 224, w - 44, 42, { t: T.keep, size: 17, c: '#ffffff' }, go(() => { sheet = null; cur.lives = 3; cur.refill = true; speech = ''; guide(); save(); }));
    }
  };
  function relang() { document.documentElement.lang = T.html; document.title = T.title; speech = step ? stepText(step, step.guide) : ''; save(); }

  // ---- frames ----
  function size() { W = innerWidth; H = innerHeight; D = Math.min(devicePixelRatio || 1, 2.5); cv.width = Math.round(W * D); cv.height = Math.round(H * D); back = {}; lastDraw = 0; }
  function scene() {
    const k = (screen === 'play' ? 'p' : 'h') + sv.look; if (back.sk !== k) { const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'); q.scale(D, D); K.back(q, W, H, screen !== 'play'); back.scene = c; back.sk = k; } x.drawImage(back.scene, 0, 0, W, H);
    if (!calm && sv.look === 'reef') for (let i = 0; i < 9; i++) { const u = (now / (9000 + i * 1300) + i * 0.37) % 1; bubble(x, ((i * 0.381 + 0.07) % 1) * W + Math.sin(now / 900 + i) * 8, H * (1.05 - u * 1.15), 3 + (i % 4) * 2, 0.5); }
  }
  function draw() { x.setTransform(D, 0, 0, D, 0, 0); ui = []; scene(); if (screen === 'home') home(); else if (screen === 'levels') levels(); else play(); if (!sheet) { back.win = 0; return; }
    const need = { set: 378, help: innerHeight > 660 ? 496 : 454, size: 196, win: 410, lose: 330 }[sheet] + 20, k = Math.min(1, H / need), w = W, h = H; // a short window gets a smaller card
    x.scale(k, k); W = w / k; H = h / k; sheets[sheet](); W = w; H = h; ui.forEach((b) => { b.X *= k; b.Y *= k; b.w *= k; b.h *= k; }); }
  function frame(t) {
    requestAnimationFrame(frame); const dt = Math.min(200, t - now); now = t; if (document.hidden) return;
    if (pending && --pending.n < 0) { const f = pending.f; pending = null; f(); }
    if (screen === 'play' && !sheet && !cur.won) cur.time += dt;
    const live = fx.length || press || stroke || now - shake < 400 || wonAt || endAt || pending || (cur && screen === 'play' && born.some((b) => now - b < 700)) || sheet === 'win' || step;
    if (!live && t - lastDraw < (calm ? 120 : 31)) return; lastDraw = t; draw();
  }

  // ---- touch, mouse, keys ----
  let keyed = false;
  const hit = (X, Y) => { for (let i = ui.length - 1; i >= 0; i--) { const b = ui[i]; if (X >= b.X - 3 && X <= b.X + b.w + 3 && Y >= b.Y - 3 && Y <= b.Y + b.h + 7) return b; } };
  const where = (X, Y) => { if (screen !== 'play' || sheet || !cur) return -1; const c = Math.floor((X - B.x) / B.s), r = Math.floor((Y - B.y) / B.s); return c >= 0 && r >= 0 && c < cur.n && r < cur.n ? r * cur.n + c : -1; };
  const sweep = (i) => { const v = stroke.erase ? 0 : 1, was = cur.m[i]; if (stroke.erase ? was === 1 : was === 0) { put(i, v, stroke.op); stroke.erase ? Sound.play('wipe') : crossSound(); buzz(5); } };
  cv.addEventListener('pointerdown', (e) => {
    if (e.button) return; e.preventDefault(); now = Math.max(now, performance.now()); Sound.wake(); keyed = false; focus = -1; const X = e.clientX, Y = e.clientY, b = hit(X, Y); if (pending || (cur && cur.won && !sheet && screen === 'play' && !b)) return;
    if (b) { press = { id: b.id, p: e.pointerId }; return; }
    const i = where(X, Y); if (i < 0 || endAt || stroke) return; try { cv.setPointerCapture(e.pointerId); } catch (q) {}
    stroke = { from: i, last: i, p: e.pointerId, moved: false, erase: cur.m[i] === 1, op: [] }; clearTimeout(hold);
    hold = setTimeout(() => { if (stroke && !stroke.moved && cur.m[i] < 2 | cur.m[i] === 4) { const op = []; put(i, cur.m[i] === 4 ? 0 : 4, op); note(op); stroke = null; lastTap = null; Sound.play('maybe'); buzz(15); after(); } }, 430);
  });
  cv.addEventListener('pointermove', (e) => {
    if (press && press.p === e.pointerId) { const b = hit(e.clientX, e.clientY); if (!b || b.id !== press.id) press = null; return; }
    if (!stroke || stroke.p !== e.pointerId) return; const i = where(e.clientX, e.clientY); if (i < 0 || i === stroke.last) return;
    if (!stroke.moved) { stroke.moved = true; clearTimeout(hold); lastTap = null; sweep(stroke.from); }
    const n = cur.n, a = stroke.last, r0 = (a / n) | 0, c0 = a % n, r1 = (i / n) | 0, c1 = i % n, k = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)); for (let q = 1; q <= k; q++) sweep(Math.round(r0 + ((r1 - r0) * q) / k) * n + Math.round(c0 + ((c1 - c0) * q) / k)); stroke.last = i;
  });
  const up = (e, cancel) => {
    clearTimeout(hold); now = Math.max(now, performance.now());
    if (press && press.p === e.pointerId) { const b = !cancel && hit(e.clientX, e.clientY), id = press.id; press = null; if (b && b.id === id) b.go(); return; }
    if (!stroke || stroke.p !== e.pointerId) return; const s = stroke; stroke = null; if (s.moved) { note(s.op); after(); } else if (!cancel) tap(s.from);
  };
  cv.addEventListener('pointerup', (e) => up(e)); cv.addEventListener('pointercancel', (e) => up(e, true)); cv.addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    const k = e.key; now = Math.max(now, performance.now());
    if (k === 'Tab') { focus += e.shiftKey ? -1 : 1; keyed = true; if (focus < 0 || focus >= ui.length) { focus = -1; return; } e.preventDefault(); speak(ui[focus].say); return; }
    if (k === 'Escape') { if (sheet && !['win', 'lose'].includes(sheet)) { sheet = null; sv.seen = true; } else if (!sheet && screen !== 'home') { save(); screen = 'home'; step = null; } return; }
    if (focus >= 0 && (k === 'Enter' || k === ' ')) { e.preventDefault(); Sound.wake(); const b = ui[focus]; if (b) b.go(); if (sheet || screen !== 'play') focus = 0; return; }
    if (screen !== 'play' || sheet || !cur || cur.won || endAt) return; const n = cur.n, mv = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[k];
    if (mv) { e.preventDefault(); keyed = true; focus = -1; if (cell < 0) cell = 0; else if (!((mv === -1 && cell % n === 0) || (mv === 1 && cell % n === n - 1)) && cell + mv >= 0 && cell + mv < n * n) cell += mv; speak(T.say.cell(((cell / n) | 0) + 1, (cell % n) + 1, names()[cur.reg[cell]], [T.say.empty, T.say.cross, T.say.fish, T.say.cross, T.say.maybe][cur.m[cell]])); return; }
    if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
    if (cell >= 0 && k === ' ') { e.preventDefault(); lastTap = null; tap(cell); lastTap = null; } else if (cell >= 0 && k === 'Enter') { e.preventDefault(); lastTap = null; seat(cell); } else if (k === 'h') hint(); else if (k === 'u') undo();
  });
  addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (document.hidden) save(); else now = performance.now(); });

  function boot(hot) {
    try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
    if (hot && hot.sv) load(hot.sv); Sound.set(sv.snd); sv.at = clamp(sv.at | 0, 0, LEVELS.length - 1); document.documentElement.lang = T.html; document.title = T.title; size();
    if (hot && hot.play && sv.cur) try { resume(sv.cur); } catch (e) { screen = 'home'; }
    requestAnimationFrame(frame);
    if (document.fonts && document.fonts.load) { const all = [...new Set(JSON.stringify([LANG.zh.title, LANG.zh.looks, LANG.zh.play(1), LANG.zh.levels]))].join(''); Promise.all([document.fonts.load('600 20px "Fredoka"', 'Puffer 123'), document.fonts.load('600 20px "ZCOOL KuaiLe"', all)]).then(() => { back = {}; }).catch(() => {}); }
  }
  const hot = self.claude && self.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => { save(); return { sv, play: screen === 'play' && !!sv.cur }; });
  if (hot && hot.ready) hot.ready(boot); else boot(hot ? hot.data : null);
}
