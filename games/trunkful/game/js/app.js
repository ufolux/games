// 玩法和界面。只往一块画布上画；触摸、存档、声音由 main.js 接进来
(function (G) {
  const need = (k, f) => G[k] || require('./' + f + '.js')[k], Sand = need('Sand', 'sand'), Pics = need('Pics', 'pics'), Lot = need('Lot', 'lot'), Play = need('Play', 'play'), Art = need('Art', 'art'), Text = need('Text', 'text'), Levels = need('Levels', 'levels');
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), FONT = '"Lilita One","ZCOOL KuaiLe","PingFang SC","Noto Sans SC",sans-serif', { DX, DY } = Lot, SW = Sand.W, SH = Sand.H, INK = '#4a2a12';
  const LAND = [ // 每六关换一片地
    { bg: '#f3dca4', lot: '#f9eac3', dot: '#e3c684', bush: '#a7bf57', bush2: '#86a33e', road: '#cfa266', edge: '#a9783e' }, { bg: '#b9db8d', lot: '#d6edb2', dot: '#9cc76c', bush: '#5fa353', bush2: '#45853d', road: '#d2b07a', edge: '#9a7642' }, { bg: '#a9dfe0', lot: '#f7ebc9', dot: '#e6d09b', bush: '#58b7a5', bush2: '#3d9787', road: '#dcc08a', edge: '#b08d4f' },
    { bg: '#f2b99a', lot: '#fbdcc2', dot: '#eabb98', bush: '#c9745c', bush2: '#a9573f', road: '#c48a62', edge: '#95603c' }, { bg: '#a9b2e0', lot: '#d5daf3', dot: '#b3bbe4', bush: '#6f7cc0', bush2: '#55619f', road: '#a79ac0', edge: '#776a95' }];
  function create({ ctx, mkCanvas, store, sound, buzz, lang, onLang }) {
    const save = Object.assign({ lang, sound: true, stars: {}, cur: 0 }, store.get() || {}); sound.on = save.sound;
    const S = { save, screen: 'home', over: null }, x = ctx; let W = 0, H = 0, D = 1, top = 0, bot = 0, t = 0, acc = 0, P = null, V = null, btns = [], hot = null, tip = null, parts = [], page = 0, bg = null, fg = null, grain = null, gimg = null, gbuf = null, sprites = {}, thumbs = {}, signShake = 0, frameShake = 0, demo = null, demoW = 0, demoI = 0, ptr = null;
    const T = () => Text[save.lang], put = () => store.set(save), say = (s, d = 3) => { tip = { s, t: d }; };

    // ---------- 开一关 ----------
    function view(model, i, mode) { return { m: model, i, mode, pic: Pics.get(i), lut: Art.lut(Pics.get(i).pal), land: LAND[Math.min(4, i / 6 | 0)], turns: 2, more: 1, used: 0, phase: 'play', walk: 0, card: 0, fly: {}, combo: 0, last: -9 }; }
    function open(i) { const L = Levels[i]; P = view(Play.create(L, Pics.get(i), i * 7 + 3), i, 'lv'); S.screen = 'play'; S.over = null; parts = []; tip = null; save.cur = i; put(); sprites = {}; layout(); const s = T().tips[i + 1]; if (s) say(s, 9); P.finger = i === 0; }
    function goHome() { S.screen = 'home'; S.over = null; P = null; parts = []; tip = null; demo = null; sprites = {}; nextDemo(); }
    function nextDemo() { demoI = demo ? (demoI + 1) % 12 : clamp(save.cur, 0, 11); demo = view(Play.create(Levels[demoI], Pics.get(demoI), 5), demoI, 'demo'); demo.land = LAND[0]; layout(); }
    const cur = () => P || (S.screen === 'home' ? demo : null);

    // ---------- 画面位置 ----------
    function layout() {
      const Q = cur(); if (!Q) return; const home = Q.mode === 'demo', L = Q.m.lot, wide = W > H * 1.15, a = { wide }; // 竖屏上下排，横屏左右排
      if (wide) { const r = Math.min(W - 16, H * 2.1), x0 = (W - r) / 2; a.w = r * .53; a.x = x0; a.lx = x0 + r * .55; a.lw = r * .45; a.c = Math.min((a.w - 34) / SW, (H - top - bot - 66 - 24) / (SH + 20)); } else { a.w = Math.min(W, H * .72, 640); a.x = (W - a.w) / 2; a.lx = a.x; a.lw = a.w; }
      const sw = Math.min((a.lw - 14) / (L.w + .6), 44); if (!wide) a.c = Math.min((a.w - 34) / SW, home ? H * .25 / SH : clamp((H - top - bot - 223 - (L.h + .3) * sw) / SH, H * .215 / SH, H * .31 / SH));
      const c = a.c, roadH = Math.max(50, c * 18), cx = a.cx = a.x + a.w / 2, y = wide ? Math.max(top + 64, top + (H - top - bot + 40 - c * SH - roadH) / 2) : top + (home ? clamp(H * .155, 84, 150) : 66); Object.assign(a, { sx: cx - c * SW / 2, sy: y, sw: c * SW, sh: c * SH, ry: y + c * SH + 9, roadH, rw: Math.min(a.w, c * 150) });
      a.foot = a.ry + roadH - 11; a.ly = wide ? top + 24 : a.ry + roadH + 22; a.lh = H - bot - 76 - a.ly; a.lcx = a.lx + a.lw / 2; a.s = Math.min(sw, a.lh / (L.h + .3)); a.ox = a.lcx - L.w * a.s / 2; a.oy = a.ly + (a.lh - L.h * a.s) / 2; if (V && V.s !== a.s) sprites = {}; V = a; bg = null;
    }
    const px = u => V.cx + (u - 60) * V.c;
    const c0 = a => a.c * 6.5;
    function paintBg(Q) { // 地面、路、画框只画一次
      const k = mkCanvas(Math.round(W * D), Math.round(H * D)), g = k.getContext('2d'), L = Q.land, a = V; g.setTransform(D, 0, 0, D, 0, 0); let s = 91 + Q.i * 17; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      g.fillStyle = L.bg; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { const p = r() * W, q = r() * H, z = 1.5 + r() * 3; Art.oval(g, p, q, z * 1.6, z, 0, i % 3 ? L.dot : L.lot); }
      if (Q.mode !== 'demo') { g.fillStyle = L.edge; g.globalAlpha = .25; Art.rr(g, a.lx + 4, a.ly - 5, a.lw - 8, a.lh + 16, 30); g.fill(); g.globalAlpha = 1; g.fillStyle = L.lot; Art.rr(g, a.lx + 4, a.ly - 10, a.lw - 8, a.lh + 16, 30); g.fill(); for (let i = 0; i < 60; i++) Art.oval(g, a.lx + 20 + r() * (a.lw - 40), a.ly + r() * (a.lh - 10), 1.2 + r() * 2.6, 1 + r() * 1.6, 0, L.dot); }
      const bush = (p, q, z, h = g) => { for (const [i, j, m, c] of [[-.7, .1, .62, L.bush2], [.7, .12, .6, L.bush2], [0, -.2, .85, L.bush], [-.3, -.35, .3, Art.mix(L.bush, '#ffffff', .25)]]) Art.oval(h, p + i * z, q + j * z, z * m, z * m * .86, 0, c); };
      if (Q.mode === 'demo') for (let i = 0; i < 9; i++) bush(r() * W, H - 6 - r() * 20, 20 + r() * 22);
      g.fillStyle = L.edge; g.fillRect(a.x, a.ry, a.w, a.roadH + 5); g.fillStyle = L.road; g.fillRect(a.x, a.ry, a.w, a.roadH); g.fillStyle = Art.mix(L.road, '#ffffff', .22); g.fillRect(a.x, a.ry + a.roadH * .3, a.w, a.roadH * .46); for (let i = 0; i < 26; i++) Art.oval(g, a.x + r() * a.w, a.ry + 6 + r() * (a.roadH - 10), 1.5 + r() * 3.5, 1 + r() * 1.5, 0, i % 2 ? L.edge : Art.mix(L.road, '#ffffff', .5));
      const m = 9; g.fillStyle = 'rgba(70,35,0,.28)'; Art.rr(g, a.sx - m, a.sy - m + 5, a.sw + m * 2, a.sh + m * 2, 15); g.fill(); g.fillStyle = '#7d4a20'; Art.rr(g, a.sx - m, a.sy - m, a.sw + m * 2, a.sh + m * 2, 15); g.fill(); g.fillStyle = '#c98446'; Art.rr(g, a.sx - m + 1.5, a.sy - m + 1, a.sw + m * 2 - 3, a.sh + m * 2 - 4.5, 14); g.fill(); g.fillStyle = '#e3a767'; Art.rr(g, a.sx - m + 3, a.sy - m + 2, a.sw + m * 2 - 6, 3, 2); g.fill();
      g.fillStyle = '#5d6b80'; Art.rr(g, a.sx - 2, a.sy - 2, a.sw + 4, a.sh + 4, 6); g.fill(); const q = g.createLinearGradient(0, a.sy, 0, a.sy + a.sh); q.addColorStop(0, '#c3d3df'); q.addColorStop(1, '#dfe8ee'); g.fillStyle = q; g.fillRect(a.sx, a.sy, a.sw, a.sh); g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 7; g.beginPath(); g.moveTo(a.sx + a.sw * .12, a.sy + a.sh * .5); g.lineTo(a.sx + a.sw * .3, a.sy + a.sh * .1); g.moveTo(a.sx + a.sw * .2, a.sy + a.sh * .55); g.lineTo(a.sx + a.sw * .3, a.sy + a.sh * .32); g.stroke();
      bg = k; const f = mkCanvas(Math.round(W * D), Math.ceil((a.roadH + 40) * D)), o = f.getContext('2d'); o.setTransform(D, 0, 0, D, 0, -(a.ry - 26) * D); if (a.w - a.rw > 6 || W - a.w > 6) for (const q of [-1, 1]) { const e = a.cx + q * a.rw / 2, z = Math.max(13, c0(a)); for (let i = 3; i >= 0; i--) bush(e + q * (z * .15 + (i % 2) * z * .5), a.ry + a.roadH * (.06 + (3 - i) * .32), z, o); for (let p = z * 1.3; p < (W > a.w + 6 && !a.wide ? (a.w - a.rw) / 2 + 8 : (a.w - a.rw) / 2 + 6); p += z * 1.15) for (let i = 0; i < 3; i++) bush(e + q * p, a.ry + a.roadH * (.12 + i * .36), z * .95, o); } fg = f;
    }
    function sprite(e, c) { const k = e.k + c + e.d; if (sprites[k]) return sprites[k]; const s = V.s * D, z = Lot.SIZE[e.k], p = Math.ceil(s * .35), o = mkCanvas(Math.ceil(e.w * s + p * 2), Math.ceil(e.h * s + p * 2)), g = o.getContext('2d'); g.translate(o.width / 2, o.height / 2); g.rotate(e.d * Math.PI / 2); Art.above(g, z.w * s, z.l * s, c, {}); return sprites[k] = o; }

    // ---------- 点一只小象 ----------
    function pick(a, b) { let best = null, v = 14; for (const e of P.m.lot.all) { if (e.gone) continue; const l = V.ox + e.x * V.s, u = V.oy + e.y * V.s, dx = Math.max(l - a, 0, a - l - e.w * V.s), dy = Math.max(u - b, 0, b - u - e.h * V.s), q = Math.hypot(dx, dy); if (q < v) { v = q; best = e; } } return best; }
    function act(e) {
      if (P.phase !== 'play' || e.gone || P.fly[e.id]) return; const r = P.m.go(e);
      if (r === 'full') { signShake = .5; say(T().full, 2.5); sound.play('no'); buzz(20); return; }
      if (r === 'ok') { if (tip && P.i !== 1) tip = null; P.finger = false; P.combo = t - P.last < 2 ? P.combo + 1 : 0; P.last = t; e.path = route(e); sound.play('go', Math.min(6, P.combo)); buzz(8); return; }
      P.fly[e.id] = { e, t: 0, gap: r.gap * V.s, by: r.by, hit: false };
    }
    function route(e) { // 走出空地，沿着边绕到路的左头
      const s = V.s, cx = V.ox + (e.x + e.w / 2) * s, cy = V.oy + (e.y + e.h / 2) * s, z = Lot.SIZE[e.k].w * s / 2, L = V.ox - z * .6, R = V.ox + P.m.lot.w * s + z * .6, U = V.ly - 4, B = V.oy + P.m.lot.h * s + z * .7, out = V.lx - 60, p = [[cx, cy]];
      if (e.d === 0) p.push([cx, U]); else if (e.d === 3) p.push([L, cy], [L, U]); else if (e.d === 1) p.push([R, cy], [R, U]); else { p.push([cx, B]); const q = cx < V.lcx ? L : R; p.push([q, B], [q, U]); } p.push([out, U]);
      let n = 0; const d = [0]; for (let i = 1; i < p.length; i++) d.push(n += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const at = v => { let i = 1; while (i < p.length - 1 && d[i] < v) i++; const k = clamp((v - d[i - 1]) / (d[i] - d[i - 1] || 1), 0, 1); return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; };
      return k => { const v = k * n, r = z * .9, a = at(Math.max(0, v - r)), b = at(Math.min(n, v + r)); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2]; };
    }

    // ---------- 帮忙和按键 ----------
    const starsOf = () => P.used === 0 ? 3 : P.used === 1 ? 2 : 1;
    function stir(free) { if (!P.m.riders.some(r => !r.full)) { say(T().none); sound.play('no'); return; } if (!free && P.turns <= 0) { say(T().used, 2); sound.play('no'); return; } if (P.turns > 0) P.turns--; P.used++; P.m.turn(); frameShake = .7; sound.play('turn'); buzz([20, 40, 20, 40, 20]); P.phase = 'play'; S.over = null; }
    function addOne() { if (P.more <= 0) { say(T().used, 2); sound.play('no'); return; } P.more--; P.used++; P.m.more(); signShake = .4; sound.play('full', 0); P.phase = 'play'; S.over = null; }
    function press(id) {
      sound.wake(); if (id !== 'turn' && id !== 'more') sound.play('tap');
      if (id === 'sound') { save.sound = sound.on = !save.sound; put(); } else if (id === 'lang') { save.lang = save.lang === 'zh' ? 'en' : 'zh'; put(); onLang(save.lang); }
      else if (id === 'start') open(save.cur); else if (id === 'pick') { S.screen = 'pick'; page = save.cur / 15 | 0; } else if (id === 'home') goHome(); else if (id === 'levels') { page = P ? P.i / 15 | 0 : page; P = null; S.over = null; tip = null; S.screen = 'pick'; }
      else if (id === 'prev' || id === 'nextp') page = 1 - page; else if (id.startsWith('lv')) open(+id.slice(2)); else if (id === 'again') open(P.i); else if (id === 'next') { if (P.i + 1 < Levels.length) open(P.i + 1); else goHome(); }
      else if (id === 'turn') stir(S.over === 'lose'); else if (id === 'more') addOne();
    }
    const hit = (a, b) => { for (let i = btns.length - 1; i >= 0; i--) { const k = btns[i]; if (a >= k.x - 4 && a <= k.x + k.w + 4 && b >= k.y - 4 && b <= k.y + k.h + 4) return k.id; } return null; };
    function down(id, a, b) { sound.wake(); if (ptr && ptr.id !== id && !P) return; ptr = { id, a, b }; hot = hit(a, b); if (!hot && P && !S.over && a > V.lx && a < V.lx + V.lw && b > V.ly - 12 && b < V.ly + V.lh + 12) { const e = pick(a, b); if (e) act(e); } }
    function up(id, a, b) { if (!ptr || ptr.id !== id) return; const p = ptr, h = hot; ptr = null; hot = null; if (h) { if (hit(a, b) === h) press(h); } else if (S.screen === 'pick' && Math.abs(a - p.a) > 50) press('nextp'); }
    const cancel = () => { ptr = null; hot = null; };
    function key(k) { k = k.toLowerCase(); const m = { r: 'again', t: 'turn', escape: S.screen === 'play' ? 'levels' : 'home', enter: S.over === 'win' ? 'next' : S.over === 'lose' ? 'turn' : S.screen === 'home' ? 'start' : '' }[k]; if (m && btns.some(b => b.id === m)) { press(m); return true; } return false; }

    // ---------- 往前走一帧 ----------
    function tick(dt) { t += dt; step(dt); draw(); }
    function step(dt) {
      if (tip && (tip.t -= dt) <= 0) tip = null; signShake = Math.max(0, signShake - dt); frameShake = Math.max(0, frameShake - dt);
      for (const p of parts) { p.t += dt; if (p.t > 0) { if (p.k === 'g') continue; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gy || 0) * dt; } } parts = parts.filter(p => p.t < p.l);
      const Q = cur(); if (!Q) return; if (S.over) Q.card += dt;
      acc = Math.min(acc + dt, .1); while (acc >= 1 / 60) { acc -= 1 / 60; if (S.over === 'lose') continue; Q.m.step(); Q.walk += .17; sips(Q); if (Q.mode === 'demo' && --demoW < 0) { demoW = 14; const e = Play.bot(Q.m, 1, Math.random); if (e) Q.m.go(e); } }
      for (const v of Q.m.ev.splice(0)) event(Q, v); if (Q.mode === 'demo') { if (Q.m.over) { if ((Q.done = (Q.done || 0) + dt) > 1.2) nextDemo(); } return; }
      for (const f of Object.values(P.fly)) { f.t += dt; const T1 = .09 + Math.sqrt(f.gap) * .012; f.T1 = T1; if (!f.hit && f.t >= T1) { f.hit = true; f.by.hit = t; f.by.hd = f.e.d; sound.play('bump'); buzz(18); const q = mid(f.e, f.gap + Lot.SIZE[f.e.k].l * V.s / 2); for (let i = 0; i < 5; i++) { const a = Math.random() * TAU; parts.push({ k: 'star', x: q[0], y: q[1], vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, t: 0, l: .45, r: 4 + Math.random() * 3 }); } } if (f.t > T1 * 2 + .16) delete P.fly[f.e.id]; }
      for (const r of P.m.riders) if (r.st === 'lane' && r.t % 7 === 1 && r.dust !== r.t) { r.dust = r.t; const q = r.e.path(ease(r.t / P.m.LANE)); parts.push({ k: 'puff', x: q[0], y: q[1], vx: 0, vy: -8, t: 0, l: .45, r: 4 + Math.random() * 4 }); }
      if (P.phase === 'won' && !S.over && t - P.wonAt > 1.9) { S.over = 'win'; P.card = 0; } else if (P.phase === 'stuck' && !S.over && t - P.wonAt > .5) { S.over = 'lose'; P.card = 0; }
    }
    const ease = k => k * k * .35 + k * .65, mid = (e, f = 0) => [V.ox + (e.x + e.w / 2) * V.s + DX[e.d] * f, V.oy + (e.y + e.h / 2) * V.s + DY[e.d] * f];
    function sips(Q) { let any = null; for (const r of Q.m.riders) if (r.sip) { any = r; if (parts.length < 170) for (let i = 0; i < 2; i++) { const u = r.u + 8 + (Math.random() - .5) * 7; parts.push({ k: 'g', c: Q.pic.pal[r.c - 1], x: px(clamp(u, 0, 119)), y: V.sy + V.sh - Math.random() * V.c * 3, r, t: 0, l: .16 + Math.random() * .1 }); } } if (any && Q.mode !== 'demo' && Q.m.t % 6 === 0) sound.play('sip', any.got / any.cap); }
    function event(Q, v) {
      if (v.k === 'full') { const r = v.r, h = tall(r); for (let i = 0; i < 7; i++) parts.push({ k: 'spark', c: Q.pic.pal[r.c - 1], x: px(r.u) + (Math.random() - .5) * h, y: V.foot - h * .7, vx: V.c * Play.V * 60 + (Math.random() - .5) * 120, vy: -60 - Math.random() * 110, gy: 420, t: 0, l: .6, r: 3 + Math.random() * 2 }); if (Q.mode !== 'demo') { sound.play('full', r.e.k); buzz(12); } }
      if (Q.mode === 'demo') return; if (v.k === 'win') { P.phase = 'won'; P.wonAt = t; P.stars = starsOf(); tip = null; save.stars[P.i] = Math.max(save.stars[P.i] || 0, P.stars); save.cur = Math.min(Levels.length - 1, P.i + 1); put(); thumbs = {}; P.word = Math.random() * T().win.length | 0; sound.play('win'); buzz([20, 50, 20]); } if (v.k === 'stuck') { P.phase = 'stuck'; P.wonAt = t; tip = null; sound.play('lose'); }
    }

    // ---------- 画 ----------
    function txt(s, a, b, z, c, o = {}) { x.font = `${z}px ${FONT}`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; if (o.max) { const w = x.measureText(s).width; if (w > o.max) x.font = `${z = z * o.max / w}px ${FONT}`; } if (o.line) { x.lineJoin = 'round'; x.strokeStyle = o.line; x.lineWidth = o.lw || z * .24; x.strokeText(s, a, b); } x.fillStyle = c; x.fillText(s, a, b); }
    function wrap(s, z, w) { x.font = `${z}px ${FONT}`; if (x.measureText(s).width <= w) return [s]; const u = /[一-鿿]/.test(s) ? [...s] : s.split(/(?<= )/), r = ['']; for (const q of u) { if (x.measureText(r[r.length - 1] + q).width > w && !/^[，。？！」]/.test(q)) r.push(''); r[r.length - 1] += q; } return r; }
    function button(id, a, b, w, h, o = {}) {
      btns.push({ id, x: a, y: b, w, h }); const on = hot === id, f = o.fill || '#fff8ea', d = o.dark || '#d9bd8b', dy = on ? 3 : 0; x.globalAlpha = o.off ? .5 : 1; x.fillStyle = d; Art.rr(x, a, b + 4, w, h, o.r || h * .42); x.fill(); x.fillStyle = f; Art.rr(x, a, b + dy, w, h, o.r || h * .42); x.fill(); const c = o.ink || INK, m = b + h / 2 + dy;
      if (o.icon && o.label) { const z = o.size || 19; x.font = `${z}px ${FONT}`; const tw = Math.min(x.measureText(o.label).width, w - h - 8), l = a + (w - tw - z * 1.5) / 2; Art.icon(x, o.icon, l + z * .55, m, z * .52, c); txt(o.label, l + z * 1.5, m + 1, z, c, { al: 'left', max: w - h - 8 }); } else if (o.icon) Art.icon(x, o.icon, a + w / 2, m, h * .25, c); else txt(o.label, a + w / 2, m + 1, o.size || 22, c, { max: w - 20 });
      if (o.badge !== undefined) { Art.oval(x, a + w - 7, b + 3 + dy, 11.5, 11.5, 0, INK); txt(String(o.badge), a + w - 7, b + 4 + dy, 15, '#fff'); } x.globalAlpha = 1;
    }
    function blit(col, sh, lut, f) { if (!grain) { grain = mkCanvas(SW, SH); gimg = grain.getContext('2d').createImageData(SW, SH); gbuf = new Uint32Array(gimg.data.buffer); } for (let i = 0; i < gbuf.length; i++) { const c = col[i]; gbuf[i] = c && (!f || f(i)) ? lut[c][sh[i]] : 0; } grain.getContext('2d').putImageData(gimg, 0, 0); return grain; }
    const tall = r => [33, 40, 47][r.e.k] * clamp(V.c / 3, .75, 1.6);
    function scene(Q) {
      if (!bg) paintBg(Q); x.drawImage(bg, 0, 0, W, H); const sk = frameShake > 0 ? Math.sin(frameShake * 46) * 4 * frameShake : 0, won = Q.phase === 'won'; x.imageSmoothingEnabled = false;
      if (won) { const k = clamp((t - Q.wonAt - .35) / 1.3, 0, 1) * (SH + 26); x.drawImage(blit(Q.pic.col, Q.pic.sh, Q.lut, i => SH - (i / SW | 0) + (i % SW * 7919 % 13) + Math.sin(i % SW / 9) * 5 < k), V.sx, V.sy, V.sw, V.sh); } else x.drawImage(blit(Q.m.sand.col, Q.m.sand.sh, Q.lut), V.sx + sk, V.sy, V.sw, V.sh); x.imageSmoothingEnabled = true;
      x.save(); x.beginPath(); x.rect(V.cx - V.rw / 2, 0, V.rw, H); x.clip(); const list = Q.m.riders.filter(r => r.st === 'road').sort((a, b) => a.u - b.u);
      for (const r of list) { const h = tall(r), a = px(r.u), c = Q.pic.pal[r.c - 1], near = r.u + 8 > -3 && r.u + 8 < SW + 2; r.lift = clamp((r.lift || 0) + (!r.full && near ? .12 : -.12), 0, 1); const y = V.sy + V.sh + 3 - V.foot; x.save(); x.translate(a, V.foot); Art.side(x, h, c, { fill: r.got / r.cap, walk: Q.walk + r.e.id, full: r.full, trunk: r.lift > .05 ? [8 * V.c, y * r.lift + (1 - r.lift) * -h * .2] : null }); x.restore();
        if (r.full) { Art.oval(x, a - h * .14, V.foot - h * .47, h * .2, h * .2, 0, '#fff'); x.strokeStyle = '#2f9e44'; x.lineWidth = h * .075; x.lineCap = 'round'; x.beginPath(); x.moveTo(a - h * .24, V.foot - h * .46); x.lineTo(a - h * .16, V.foot - h * .38); x.lineTo(a - h * .03, V.foot - h * .56); x.stroke(); } else txt(Math.floor(r.got / r.cap * 100) + '%', a - h * .12, V.foot + 3, clamp(h * .3, 10, 18), '#fff', { line: '#3b200c', lw: 3.4 }); }
      for (const p of parts) if (p.k === 'g') { const k = p.t / p.l, a = px(p.r.u + 8), b = V.sy + V.sh + 5, z = Math.max(2.4, V.c * 1.05); x.fillStyle = Pics.SAND[p.c][0]; x.fillRect(p.x + (a - p.x) * k - z / 2, p.y + (b - p.y) * k + Math.sin(k * 3) * 3 - z / 2, z, z); }
      x.restore(); x.drawImage(fg, 0, V.ry - 26, W, fg.height / D);
    }
    function part(p) { const k = p.t / p.l; if (k < 0 || p.k === 'g') return; x.globalAlpha = clamp((1 - k) * 2, 0, 1); if (p.k === 'puff') Art.oval(x, p.x, p.y, p.r * (1 + k), p.r * (1 + k), 0, 'rgba(255,255,255,.7)'); else if (p.k === 'star') Art.star(x, p.x, p.y, p.r, '#ffe05a', '#7a3a00', 2); else { x.fillStyle = Pics.SAND[p.c][0]; x.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); } x.globalAlpha = 1; }
    function lot() {
      const Q = P, pad = Math.ceil(V.s * D * .35) / D; x.save(); x.beginPath(); x.rect(V.lx, V.wide ? 0 : V.ry + V.roadH, V.lw, H); x.clip();
      for (const e of Q.m.lot.all) { if (e.gone) continue; let a = V.ox + e.x * V.s - pad, b = V.oy + e.y * V.s - pad; const f = Q.fly[e.id], h = e.hit !== undefined ? t - e.hit : 9; if (f) { const k = f.t < f.T1 ? f.t / f.T1 : Math.max(0, 1 - (f.t - f.T1 - .05) / (f.T1 + .1)), g = (f.gap + 3) * k * (f.t < f.T1 ? k : 1); a += DX[e.d] * g; b += DY[e.d] * g; } else if (h < .3) { const g = Math.sin(h * 32) * 4 * (1 - h / .3); a += DX[e.hd] * g; b += DY[e.hd] * g; } const c = sprite(e, Q.pic.pal[e.c - 1]); x.drawImage(c, a, b, c.width / D, c.height / D); }
      for (const r of Q.m.riders) if (r.st === 'lane') { const q = r.e.path(ease(r.t / Q.m.LANE)), z = Lot.SIZE[r.e.k]; x.save(); x.translate(q[0], q[1]); x.rotate(q[2]); Art.above(x, z.w * V.s, z.l * V.s, Q.pic.pal[r.c - 1], { walk: r.t * .55, arrow: false }); x.restore(); } x.restore();
      if (Q.finger) { const e = Lot.free(Q.m.lot).sort((p, q) => p.y - q.y)[0]; if (e) { const q = mid(e), k = Math.abs(Math.sin(t * 3.2)) * 9; x.save(); x.translate(q[0] + 8 + k * .5, q[1] + 12 + k); x.rotate(-.35); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 2.4; x.lineJoin = 'round'; Art.rr(x, -9, 18, 30, 26, 10); x.fill(); x.stroke(); Art.rr(x, -7, -4, 13, 34, 6.5); x.fill(); x.stroke(); x.fillRect(-5.6, 20, 10.4, 12); x.restore(); } }
    }
    function sign(Q) { // 路边的牌子：几个脚印几个位置
      const n = Q.m.cap, b = Q.m.busy, z = 19, w = n * z + 20, a = V.cx - w / 2 + (signShake > 0 ? Math.sin(signShake * 50) * 5 : 0), y = V.ry + V.roadH - 3; x.fillStyle = '#7d4a20'; Art.rr(x, a, y, w, 25, 9); x.fill(); x.fillStyle = b >= n ? '#d9534a' : '#b97a42'; Art.rr(x, a + 2, y + 1.5, w - 4, 20, 8); x.fill();
      for (let i = 0; i < n; i++) { const p = a + 10 + z * (i + .5), q = y + 11.5, on = i < b; x.fillStyle = on ? '#fff3d6' : 'rgba(70,30,0,.35)'; Art.oval(x, p, q + 1.5, 6, 5, 0, x.fillStyle); for (const k of [-1, 0, 1]) Art.oval(x, p + k * 4.2, q - 4.6 + Math.abs(k) * 1.3, 1.8, 1.8, 0, x.fillStyle); }
    }
    function hud() {
      button('levels', V.x + 12, top + 9, 46, 42, { icon: 'back' }); button('sound', V.x + V.w - 58, top + 9, 46, 42, { icon: save.sound ? 'sound' : 'mute' }); txt(T().level(P.i + 1), V.cx, top + 20, 24, '#fff', { line: INK, max: V.w - 130 }); txt(P.phase === 'won' ? Pics.name(P.i, save.lang) : T().left(P.m.left), V.cx, top + 43, 15, INK, { max: V.w - 130 }); sign(P);
      if (P.phase === 'play') { const w = Math.min(130, (V.lw - 100) / 2), b = H - bot - 60; button('again', V.lx + 14, b, 50, 46, { icon: 'again' }); button('turn', V.lcx + 32 - w - 5, b, w, 46, { icon: 'turn', label: T().turn, fill: '#ffd75a', dark: '#c98a10', badge: P.turns, off: !P.turns }); button('more', V.lcx + 32 + 5, b, w, 46, { icon: 'plus', label: T().more, fill: '#9fe0a8', dark: '#4c9a5b', badge: P.more, off: !P.more }); }
      if (tip && !S.over) { const r = wrap(tip.s, 17, Math.min(V.lw - 60, 420)); let w = 0; r.forEach(s => w = Math.max(w, x.measureText(s).width)); const h = r.length * 23 + 14, b = H - bot - 72 - h; x.globalAlpha = clamp(tip.t * 3, 0, 1); x.fillStyle = 'rgba(50,25,8,.9)'; Art.rr(x, V.lcx - w / 2 - 18, b, w + 36, h, 16); x.fill(); r.forEach((s, i) => txt(s, V.lcx, b + 19 + i * 23, 17, '#fff')); x.globalAlpha = 1; }
    }
    function card() {
      const win = S.over === 'win', e = 1 - Math.pow(1 - clamp(P.card / .35, 0, 1), 3), w = Math.min(V.lw - 24, 400), h = win ? 232 : 262, a = V.lcx - w / 2, b = (V.wide ? Math.max(top + 52, (H - h) / 2 + 20) : Math.min(H - bot - 14 - h, V.ly + 40)) + (1 - e) * (h + 120); if (!win) { x.fillStyle = `rgba(40,18,6,${.35 * e})`; x.fillRect(0, 0, W, H); } btns = btns.filter(k => k.id === 'sound' || k.id === 'levels');
      x.fillStyle = 'rgba(70,30,0,.25)'; Art.rr(x, a, b + 6, w, h, 28); x.fill(); x.fillStyle = '#fffaf0'; Art.rr(x, a, b, w, h, 28); x.fill(); const last = P.i + 1 === Levels.length, c = P.pic.pal; x.save(); x.translate(V.lcx - 4, b + 12 - Math.abs(Math.sin(t * 5)) * (win ? 7 : 0)); Art.side(x, 62, c[P.i % c.length], { fill: win ? 1 : .2, walk: win ? t * 8 : 0, full: win }); x.restore();
      if (win) { txt(last ? T().allDone : T().win[P.word], V.lcx, b + 46, 29, INK, { max: w - 40 }); for (let i = 0; i < 3; i++) { const k = clamp((P.card - .2 - i * .16) / .22, 0, 1), s = i < P.stars ? k * (1 + .5 * (1 - k)) : 1; if (s > 0) Art.star(x, V.lcx + (i - 1) * 50, b + 90 - (i === 1 ? 5 : 0), 19 * s, i < P.stars ? '#ffc928' : '#eadfce', i < P.stars ? INK : null, 4); } txt(T().got(P.i, Pics.name(P.i, save.lang)), V.lcx, b + 130, 17, '#8a6a4a', { max: w - 36 }); button('next', a + 76, b + h - 76, w - 92, 56, { label: last ? T().home : T().next, fill: '#f0822e', dark: '#ad5210', ink: '#fff', size: 25 }); button('again', a + 16, b + h - 76, 50, 56, { icon: 'again', fill: '#f4e4cc', dark: '#d8c2a0', r: 18 }); }
      else { txt(T().lose, V.lcx, b + 46, 29, INK, { max: w - 40 }); txt(T().loseSub, V.lcx, b + 78, 17, '#8a6a4a', { max: w - 36 }); button('turn', a + 18, b + 102, w - 36, 54, { icon: 'turn', label: T().loseTurn, fill: '#ffd75a', dark: '#c98a10', size: 23 }); const q = P.more > 0; if (q) button('more', a + 18, b + 172, (w - 46) * .55, 52, { label: T().loseMore, fill: '#9fe0a8', dark: '#4c9a5b', size: 19 }); button('again', q ? a + 28 + (w - 46) * .55 : a + 18, b + 172, q ? (w - 46) * .45 : w - 36, 52, { label: T().retry, fill: '#f4e4cc', dark: '#d8c2a0', size: 19 }); }
    }
    function home() {
      const Q = demo; scene(Q); parts.forEach(part); const wd = V.wide, w = wd ? V.lw : V.w, m = wd ? V.lcx : W / 2, zh = save.lang === 'zh'; button('sound', wd ? V.lx + w - 58 : V.x + w - 58, top + 9, 46, 40, { icon: save.sound ? 'sound' : 'mute' }); button('lang', wd ? V.lx + 12 : V.x + 12, top + 9, 62, 40, { label: T().lang, size: 17 });
      const head = wd ? H * .3 : V.sy - 9 - top; txt(T().big, m, wd ? top + Math.max(80, H * .24) : top + (head > 105 ? head * .56 : head * .5), zh ? 54 : 58, '#fff', { line: INK, lw: 11, max: head > 105 || wd ? w - 40 : w - 156 });
      const y = wd ? top + Math.max(108, H * .31) : V.ry + V.roadH + 6, r = wrap(T().sub, 18, w - 50), room = H - bot - y, tight = room < 250; r.forEach((s, i) => txt(s, m, y + (tight ? 18 : 26) + i * 22, 18, INK)); const by = y + (tight ? 26 : 40) + r.length * 22, bw = Math.min(w - 60, 300), bh = tight ? 52 : 62, big = Math.min(135, (H - bot - by - bh - 72) / 1.38);
      button('start', m - bw / 2, by, bw, bh, { label: save.cur || save.stars[0] ? T().go(save.cur + 1) : T().start, fill: '#f0822e', dark: '#ad5210', ink: '#fff', size: tight ? 24 : 27 }); button('pick', m - bw / 2, by + bh + (tight ? 10 : 16), bw, tight ? 42 : 50, { label: T().pick + '  ' + Object.keys(save.stars).length + ' / 30', size: 20 });
      if (big > 50) { const k = Math.sin(t * 1.6); ['k', 't', 'y'].forEach((c, i) => { x.save(); x.translate(m + [-.36, 0, .33][i] * Math.min(w, 440), H - bot - 14); const s = big * [.62, .95, .5][i]; Art.side(x, s, c, { fill: .5 + .5 * Math.sin(t * .8 + i * 2), walk: 0, trunk: [s * (.62 + k * .03), -s * (1.02 + Math.sin(t * 2 + i) * .06)] }); x.restore(); }); }
    }
    function thumb(i, done) { const k = i + (done ? 'c' : 'g'); if (thumbs[k]) return thumbs[k]; const p = Pics.get(i), l = Art.lut(p.pal).map(a => a && (done ? a : a.map(v => { const q = ((v & 255) * .3 + (v >> 8 & 255) * .59 + (v >> 16 & 255) * .11) * .45 + 118; return (255 << 24 | q * .74 << 16 | q * .9 << 8 | Math.min(255, q * 1.04)) >>> 0; }))), c = mkCanvas(SW, SH), g = c.getContext('2d'), d = g.createImageData(SW, SH), b = new Uint32Array(d.data.buffer); for (let j = 0; j < b.length; j++) b[j] = l[p.col[j]][p.sh[j]]; g.putImageData(d, 0, 0); return thumbs[k] = c; }
    function gallery() {
      const L = LAND[0], wd = W > H * 1.15, C = wd ? 5 : 3, R = 15 / C; x.fillStyle = L.bg; x.fillRect(0, 0, W, H); const w = wd ? Math.min(W, H * 2.1) : Math.min(W, H * .72, 640), x0 = (W - w) / 2 + 14, cw = w - 28, g = 12, y0 = top + 76, av = H - bot - y0 - 64, tw = Math.min((cw - g * (C - 1)) / C, (av / R - 30) * 1.667), ph = tw * .6, rh = Math.min(ph + 62, av / R), lx = W / 2 - (tw * C + g * (C - 1)) / 2;
      button('home', x0 - 2, top + 9, 46, 42, { icon: 'back' }); txt(T().pick, W / 2, top + 31, 30, '#fff', { line: INK }); txt('★ ' + Object.values(save.stars).reduce((a, b) => a + b, 0) + '/90', x0 + cw, top + 32, 18, INK, { al: 'right' });
      for (let n = 0; n < 15; n++) { const i = page * 15 + n, a = lx + (n % C) * (tw + g), b = y0 + (n / C | 0) * rh, done = save.stars[i] || 0, id = 'lv' + i, o = hot === id ? 2 : 0; btns.push({ id, x: a, y: b, w: tw, h: ph + 20 }); x.fillStyle = '#7d4a20'; Art.rr(x, a - 4, b - 4 + o + 3, tw + 8, ph + 8, 9); x.fill(); x.fillStyle = i === save.cur ? '#f0822e' : '#c98446'; Art.rr(x, a - 4, b - 4 + o, tw + 8, ph + 8, 9); x.fill(); x.imageSmoothingEnabled = tw * D < 240; x.drawImage(thumb(i, done), a, b + o, tw, ph); x.imageSmoothingEnabled = true; if (!done) txt(String(i + 1), a + tw / 2, b + ph / 2 + o, ph * .5, '#fff', { line: '#8a6230' }); else for (let s = 0; s < 3; s++) Art.star(x, a + tw / 2 + (s - 1) * 16, b + ph + 13 + o, 7, s < done ? '#ffc928' : 'rgba(120,80,30,.25)', s < done ? INK : null, 2.4); }
      button('prev', W / 2 - 110, H - bot - 58, 54, 44, { icon: 'back' }); button('nextp', W / 2 + 56, H - bot - 58, 54, 44, { icon: 'next' }); txt((page + 1) + ' / 2', W / 2, H - bot - 35, 20, INK);
    }
    function draw() {
      if (!W) return; x.setTransform(D, 0, 0, D, 0, 0); btns = [];
      if (S.screen === 'home') { if (!demo) nextDemo(); home(); } else if (S.screen === 'pick') gallery(); else { scene(P); lot(); parts.forEach(part); hud(); if (S.over) card(); }
    }
    function resize(w, h, d, pad) { W = w; H = h; D = d; top = pad[0]; bot = pad[1]; sprites = {}; bg = null; if (S.screen === 'home' && !demo) nextDemo(); layout(); if (P) for (const r of P.m.riders) if (r.st === 'lane') r.e.path = route(r.e); }
    return { state: S, resize, tick, down, up, cancel, key, open, mid, get btns() { return btns; }, get play() { return P; }, get view() { return V; }, get tip() { return tip; } };
  }
  G.App = { create };
})(typeof window === 'undefined' ? module.exports : window);
