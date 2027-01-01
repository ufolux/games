// 界面和玩法流程。外面只给画布、存档、声音和分享，方便在 node 里测试
(function (G) {
  const { Rules: R, Art: A, Text, Levels } = G, TAU = Math.PI * 2, INK = '#4a2a1c', CREAM = '#fff8e6';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = p => 1 - Math.pow(1 - p, 3), back = p => { const q = p - 1; return 1 + 2.3 * q * q * q + 1.3 * q * q; };
  const PACE = [4.2, 3, 2.1], LV_PACE = [5, 4.5, 4.2, 3.9, 3.8, 3.5, 3.4, 3.1, 3, 2.7];
  const isRace = i => i % 5 === 4, isBig = i => i % 10 === 9;
  const limits = (par, race) => race ? [Math.ceil(par * 1.3), Math.ceil(par * 1.8)] : [par + (par >> 3), Math.ceil(par * 1.4) + 1];
  const starsFor = (n, par, race) => { const [a, b] = limits(par, race); return n <= a ? 3 : n <= b ? 2 : 1; };
  const secs = t => (Math.floor(t * 10 + 1e-6) / 10).toFixed(1);

  // 战书：#c=种子-十条船各自坐好的时间。只认这一种写法
  function readChallenge(hash) {
    const m = /^#c=([0-9a-z]{1,6})-((?:[0-9a-z]{1,4}\.){9}[0-9a-z]{1,4})$/.exec(hash || ''); if (!m) return null;
    const times = m[2].split('.').map(s => parseInt(s, 36) / 10), seed = parseInt(m[1], 36);
    if (!seed || times.some((t, i) => !(t > 0) || t > 3600 || (i && t < times[i - 1]))) return null; return { seed, times };
  }
  const writeChallenge = (seed, times) => '#c=' + seed.toString(36) + '-' + times.map(t => Math.max(1, Math.floor(t * 10 + 1e-6)).toString(36)).join('.');

  function create({ ctx: x, mkCanvas, store, sound, buzz, lang, onLang, share, random = Math.random }) {
    const st = Object.assign({ lang, sound: true, stars: {}, last: 0, best: {} }, store.get() || {});
    if (!Text[st.lang]) st.lang = lang; if (!st.stars || typeof st.stars !== 'object') st.stars = {}; if (!st.best || typeof st.best !== 'object') st.best = {}; st.last = clamp(st.last | 0, 0, Levels.length - 1);
    sound.on = st.sound !== false;
    let T = Text[st.lang], W = 390, H = 844, D = 1, pad = [0, 0], t = 0, btns = [], pressed = null, toast = null, bg = null, bgKey = '', sprites = new Map(), cheer = [];
    const S = { screen: 'home', over: null, save: st, page: 0, chal: null, duo: [0, 0] }; let P = null;
    const save = () => store.set({ lang: st.lang, sound: sound.on, stars: st.stars, last: st.last, best: st.best });
    const say = (s, d = 2.2) => { toast = { s, t: 0, d }; };

    // ---------- 画字、按钮、缓存 ----------
    const font = s => `400 ${s}px "Lilita One","ZCOOL KuaiLe","PingFang SC","Noto Sans SC",sans-serif`;
    function txt(s, a, b, size, o = {}) {
      x.font = font(size); let w = x.measureText(s).width; if (o.max && w > o.max) { size *= o.max / w; x.font = font(size); w = o.max; }
      x.textAlign = o.align || 'center'; x.textBaseline = 'middle'; if (o.line) { x.lineJoin = 'round'; x.strokeStyle = o.line; x.lineWidth = o.lw || size * .22; x.strokeText(s, a, b); } x.fillStyle = o.c || INK; x.fillText(s, a, b); return w;
    }
    function icon(n, a, b, r, c) {
      x.save(); x.translate(a, b); x.strokeStyle = x.fillStyle = c; x.lineWidth = r * .26; x.lineCap = x.lineJoin = 'round'; x.beginPath();
      if (n === 'back') { x.moveTo(r * .25, -r * .5); x.lineTo(-r * .3, 0); x.lineTo(r * .25, r * .5); x.stroke(); } else if (n === 'next') { x.moveTo(-r * .25, -r * .5); x.lineTo(r * .3, 0); x.lineTo(-r * .25, r * .5); x.stroke(); }
      else if (n === 'undo') { x.arc(0, r * .1, r * .48, -Math.PI * .8, Math.PI * .6); x.stroke(); x.beginPath(); x.moveTo(-r * .72, -r * .5); x.lineTo(-r * .5, r * .06); x.lineTo(-r * .02, -r * .28); x.closePath(); x.fill(); }
      else if (n === 'reset') { x.arc(0, 0, r * .5, -Math.PI * .25, Math.PI * 1.3); x.stroke(); x.beginPath(); x.moveTo(r * .1, -r * .62); x.lineTo(r * .68, -r * .5); x.lineTo(r * .34, -r * .02); x.closePath(); x.fill(); }
      else if (n === 'bulb') { x.arc(0, -r * .16, r * .42, 0, TAU); x.fill(); x.fillRect(-r * .2, r * .2, r * .4, r * .2); x.beginPath(); x.moveTo(-r * .14, r * .58); x.lineTo(r * .14, r * .58); x.stroke(); }
      else if (n === 'sound' || n === 'mute') { x.moveTo(-r * .6, -r * .2); x.lineTo(-r * .3, -r * .2); x.lineTo(r * .05, -r * .5); x.lineTo(r * .05, r * .5); x.lineTo(-r * .3, r * .2); x.lineTo(-r * .6, r * .2); x.closePath(); x.fill(); x.beginPath(); x.lineWidth = r * .17; if (n === 'sound') { x.arc(r * .12, 0, r * .3, -.8, .8); x.moveTo(r * .12 + Math.cos(-.8) * r * .55, Math.sin(-.8) * r * .55); x.arc(r * .12, 0, r * .55, -.8, .8); } else { x.moveTo(r * .26, -r * .22); x.lineTo(r * .66, r * .22); x.moveTo(r * .66, -r * .22); x.lineTo(r * .26, r * .22); } x.stroke(); }
      else if (n === 'flag') { x.lineWidth = r * .18; x.moveTo(-r * .4, r * .6); x.lineTo(-r * .4, -r * .6); x.stroke(); x.beginPath(); x.moveTo(-r * .32, -r * .6); x.lineTo(r * .6, -r * .28); x.lineTo(-r * .32, r * .06); x.closePath(); x.fill(); }
      x.restore();
    }
    function star(a, b, r, on, rot = 0) { x.save(); x.translate(a, b); x.rotate(rot); x.beginPath(); for (let i = 0; i < 10; i++) { const q = -Math.PI / 2 + i * Math.PI / 5, s = i % 2 ? r * .5 : r; x.lineTo(Math.cos(q) * s, Math.sin(q) * s); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * .3; x.strokeStyle = on ? '#a8600c' : 'rgba(74,42,28,.35)'; x.stroke(); x.fillStyle = on ? '#ffd23c' : '#e6d7bc'; x.fill(); x.restore(); }
    function btn(id, a, b, w, h, label, o = {}) { // a,b 是左上角
      const c = o.c || '#ff9d3c', on = pressed && pressed.id === id, r = o.r || h * .42, d = Math.min(6, h * .11), y = b + (on ? d * .7 : 0); btns.push({ id, x: a, y: b, w, h: h + d });
      A.rr(x, a, b + d, w, h, r); x.fillStyle = A.mix(c, '#3a1a10', .5); x.fill(); A.rr(x, a, y, w, h, r); x.fillStyle = c; x.fill(); x.save(); x.clip(); x.fillStyle = 'rgba(255,255,255,.26)'; x.fillRect(a, y, w, h * .46); x.restore(); A.rr(x, a, y, w, h, r); x.lineWidth = Math.min(3, h * .06); x.strokeStyle = A.mix(c, '#3a1a10', .62); x.stroke();
      const ic = o.icon, ink = o.ink || '#fff', fsz = o.size || h * .46, m = a + w / 2, v = y + h / 2; if (ic && !label) icon(ic, m, v, h * .36, ink);
      else if (label) { const line = o.ink ? null : A.mix(c, '#3a1a10', .62); if (o.sub) { txt(label, m, v - h * .13, fsz, { c: ink, line, max: w - h * .5 }); txt(o.sub, m, v + h * .27, h * .225, { c: ink, max: w - h * .3 }); } else { if (ic) icon(ic, a + h * .5, v, h * .3, ink); txt(label, ic ? m + h * .2 : m, v, fsz, { c: ink, line, max: w - h * (ic ? 1.1 : .5) }); } }
    }
    function sprite(key, w, h, f) { let c = sprites.get(key); if (!c) { if (sprites.size > 320) sprites.clear(); c = mkCanvas(Math.max(1, Math.ceil(w * D)), Math.max(1, Math.ceil(h * D))); const y = c.getContext('2d'); y.scale(D, D); f(y); c.lw = w; c.lh = h; sprites.set(key, c); } return c; }
    function beast(k, a, b, r, mood = 0, sc = 1, rot = 0) { const q = Math.round(r * 2) / 2, c = sprite(`c${k}|${mood}|${q}`, q * 3.6, q * 3.5, y => { y.translate(q * 1.8, q * 1.65); A.critter(y, k, q, mood); }); x.save(); x.translate(a, b); if (rot) x.rotate(rot); if (sc !== 1) x.scale(sc, sc); x.drawImage(c, -q * 1.8, -q * 1.65, c.lw, c.lh); x.restore(); }
    function boat(L, h, k, part, a, b) { const q = Math.round(L), e = Math.round(h * 2) / 2, c = sprite(`b${part}|${q}|${e}|${k}`, q + e * 1.5, e * 1.25, y => { y.translate(e * .6, e * .8); A.hull(y, q, e, k < 0 ? null : A.KIND[k], part === 0); }); x.drawImage(c, a - e * .6, b - e * .8, c.lw, c.lh); }
    function scene(i, top) { const key = [i, Math.round(top), W, H, D].join(); if (key !== bgKey) { bg = mkCanvas(Math.round(W * D), Math.round(H * D)); const y = bg.getContext('2d'); y.scale(D, D); A.scenery(y, W, H, top, i); bgKey = key; } x.drawImage(bg, 0, 0, W, H); ripples(i, top); }
    function ripples(i, top) { x.strokeStyle = A.LAND[i].foam; x.lineCap = 'round'; x.lineWidth = 2.2; for (let j = 0; j < 12; j++) { const p = (t * .05 + j * .137) % 1, a = ((j * 211.7 + t * 7) % (W + 80)) - 40, b = top + 8 + ((j * 97.3) % 1000) / 1000 * (H - top), s = 9 + j % 4 * 5; x.globalAlpha = .32 * Math.sin(p * Math.PI); x.beginPath(); x.moveTo(a - s, b); x.quadraticCurveTo(a - s / 2, b - 4, a, b); x.quadraticCurveTo(a + s / 2, b + 4, a + s, b); x.stroke(); } x.globalAlpha = 1; }

    // ---------- 一块棋盘 ----------
    function side(B) { return { B, home: B.cells.slice(), sel: -1, drag: null, who: B.cells.map((k, i) => ({ k, i, from: null, t: 1, shake: 0 })), swaps: 0, hist: [], ev: [], ready: B.rows.map(() => -1), leave: -1, fx: [], hint: null, hinted: false, times: [], rot: false, cur: -1, area: { x: 0, y: 0, w: 1, h: 1 } }; }
    function fit(s, a, b, w, h, rot) {
      const B = s.B, n = B.rows.length, m = Math.max(...B.rows.map(r => r.len)), rh = Math.min(h / n, 96, w * .25), sp = Math.min(rh * 1.14, (w - 10 - rh * 1.3) / m); s.area = { x: a, y: b, w, h }; s.rot = rot; s.rh = rh; s.sp = sp; s.r = Math.min(rh * .34, sp * .44); s.top = Math.max(0, (h - rh * n) / 2);
      s.row = B.rows.map((r, i) => { const L = sp * r.len + rh * .14; return { L, x: (w - L - rh * 1.14) / 2 + rh * .5, y: s.top + i * rh + rh * .62 }; });
    }
    const bob = r => Math.sin(t * 1.7 + r * 1.3) * 1.6;
    function seat(s, i) { const r = s.B.rowOf[i], q = s.row[r]; return { x: q.x + s.rh * .07 + s.sp * (i - s.B.rows[r].start + .5) + off(s, r), y: q.y - s.r * .6 + bob(r) }; }
    function off(s, r) { if (s.leave < 0) return 0; const p = t - s.leave - r * .07; return p <= 0 ? 0 : p * p * 620 + p * 40; }
    function local(s, a, b) { a -= s.area.x; b -= s.area.y; return s.rot ? [s.area.w - a, s.area.h - b] : [a, b]; }
    function pick(s, a, b) { const r = Math.floor((b - s.top) / s.rh); if (r < 0 || r >= s.B.rows.length) return -1; const q = s.row[r], j = Math.floor((a - q.x - s.rh * .07) / s.sp); const J = j === -1 && a > q.x - s.rh * .3 ? 0 : j === s.B.rows[r].len && a < q.x + q.L + s.rh * .3 ? j - 1 : j; return J < 0 || J >= s.B.rows[r].len ? -1 : s.B.rows[r].start + J; }
    const live = () => P && P.phase === 'go' && !S.over;

    function touch(s, i) { // 点了第 i 个座位
      const B = s.B, e = s.who[i]; s.hint = null;
      if (!R.movable(B, i)) { if (B.stuck[i] && !R.done(B, B.rowOf[i])) { e.shake = .4; sound.play('no'); buzz(15); say(T.stuck); } return; }
      if (s.sel < 0) { s.sel = i; sound.play('pick', i % 5); buzz(6); return; }
      if (s.sel === i) return;
      if (B.cells[i] === B.cells[s.sel] || B.rowOf[i] === B.rowOf[s.sel]) { s.sel = i; sound.play('pick', i % 5); return; } // 换了也白换，当作改选
      trade(s, s.sel, i); s.sel = -1;
    }
    function fly(s, i, high, at) { const e = s.who[i]; e.i = i; e.t = 0; e.high = high; e.from = at; }
    function trade(s, i, j, silent) {
      const B = s.B, was = B.rows.map((_, r) => R.done(B, r)), at = [spot(s, s.who[i]), spot(s, s.who[j])];
      R.swap(B, i, j); const e = s.who[i]; s.who[i] = s.who[j]; s.who[j] = e; fly(s, j, 1, at[0]); fly(s, i, .45, at[1]);
      if (silent) return; s.hist.push([i, j]); s.swaps++; sound.play('swap'); buzz(8);
      const fresh = B.rows.map((_, r) => r).filter(r => !was[r] && R.done(B, r)); fresh.forEach(() => s.times.push(P.t));
      if (fresh.length) s.ev.push({ t: t + .3, f() { fresh.forEach(r => { if (!R.done(B, r)) return; s.ready[r] = t; burst(s, r); }); sound.play(fresh.length > 1 ? 'double' : 'row', R.doneCount(B)); buzz(fresh.length > 1 ? [20, 40, 20] : 20); if (fresh.length > 1) shout(s, fresh.length > 2 ? T.triple : T.double); } });
      else for (const r of [B.rowOf[i], B.rowOf[j]]) { const q = B.rows[r], k = B.cells[q.start]; if (B.cells.slice(q.start, q.start + q.len).every(c => c === k)) { say(q.flag >= 0 && q.flag !== k ? T.flag : T.away); break; } }
      if (R.won(B)) finish(s);
    }
    const shout = (s, m) => { s.shout = { m, t: 0 }; };
    function burst(s, r) { const q = s.row[r], k = s.B.cells[s.B.rows[r].start]; for (let i = 0; i < 16; i++) s.fx.push({ x: q.x + random() * q.L, y: q.y - s.rh * .2, vx: (random() - .5) * 160, vy: -90 - random() * 150, t: 0, d: .8 + random() * .4, c: [A.KIND[k].c, '#fff3b0', '#ffffff', A.KIND[k].l][i % 4], s: 3 + random() * 4 }); }
    function spot(s, e) { // 这只现在画在哪里
      const to = seat(s, e.i); if (s.drag && s.drag.moved && s.who[s.drag.i] === e) return { x: s.drag.x, y: s.drag.y };
      if (e.t >= 1 || !e.from) return to; const p = ease(e.t); return { x: e.from.x + (to.x - e.from.x) * p, y: e.from.y + (to.y - e.from.y) * p - Math.sin(p * Math.PI) * s.rh * .9 * e.high };
    }
    function drawSide(s, dt) {
      const B = s.B; x.save(); x.translate(s.area.x, s.area.y); if (s.rot) { x.translate(s.area.w, s.area.h); x.rotate(Math.PI); }
      s.ev = s.ev.filter(e => { if (t >= e.t) { e.f(); return false; } return true; });
      const flying = []; s.who.forEach(e => { if (e.t < 1) { e.t = Math.min(1, e.t + dt / .32); if (e.t < 1) flying.push(e); } if (e.shake > 0) e.shake -= dt; }); const held = s.drag && s.drag.moved ? s.who[s.drag.i] : null;
      B.rows.forEach((q, r) => {
        const g = s.row[r], o = off(s, r), y = g.y + bob(r), a = g.x + o, ok = s.ready[r] >= 0, k = ok ? B.cells[q.start] : -1, age = ok ? t - s.ready[r] : 0; if (a - s.rh > s.area.w + W) return;
        x.globalAlpha = .2; x.fillStyle = '#06283c'; A.ell(x, a + g.L / 2, g.y + s.rh * .32, g.L / 2 + s.rh * .12, s.rh * .07); x.fill(); x.globalAlpha = 1;
        if (o > 0) { x.strokeStyle = '#fff'; x.globalAlpha = .7; x.lineWidth = 3; for (let j = 0; j < 3; j++) { x.beginPath(); x.moveTo(a - s.rh * (.4 + j * .1), g.y + s.rh * (.1 + j * .1)); x.lineTo(a - s.rh * (.9 + j * .35), g.y + s.rh * (.1 + j * .1)); x.stroke(); } x.globalAlpha = 1; }
        boat(g.L, s.rh, k, 0, a, y);
        for (let j = 0; j < q.len; j++) { const e = s.who[q.start + j]; if (e.t < 1 || e === held) continue; const c = seat(s, e.i), sel = s.sel === e.i, tip = s.hint && s.hint.includes(e.i);
          if (s.cur === e.i) { x.strokeStyle = '#fff'; x.lineWidth = 3; A.ell(x, c.x, c.y, s.r * 1.25, s.r * 1.25); x.stroke(); }
          if (sel || tip) { const u = sel ? s.r * .42 : 0, z = 1 + Math.sin(t * 9) * .05; x.fillStyle = sel ? 'rgba(255,246,170,.9)' : 'rgba(255,255,255,.75)'; A.ell(x, c.x, c.y - u, s.r * 1.32 * z, s.r * 1.32 * z); x.fill(); x.strokeStyle = sel ? '#ffb01f' : '#fff'; x.lineWidth = 3; x.stroke(); c.y -= u; }
          beast(e.k, c.x + (e.shake > 0 ? Math.sin(e.shake * 50) * 4 : 0), c.y - (ok ? Math.abs(Math.sin(t * 5 + j * .5)) * s.r * .12 : 0), s.r, ok ? 1 : e.shake > 0 ? 3 : sel ? 2 : 0, sel ? 1.08 : 1); }
        boat(g.L, s.rh, k, 1, a, y);
        for (let j = 0; j < q.len; j++) { const c = a + s.rh * .07 + s.sp * (j + .5); if (B.stuck[q.start + j]) { x.save(); x.translate(c, y + s.rh * .18); A.anchor(x, s.rh * .15); x.restore(); } if (ok) { x.save(); x.translate(c + s.sp * .28, y + s.rh * .08); A.paddle(x, s.rh, Math.sin(t * (s.leave > 0 ? 13 : 4)) * .5 + .1, A.KIND[k].l); x.restore(); } }
        if (q.flag >= 0 || ok) { const f = q.flag >= 0 ? q.flag : k, z = s.rh, p = ok && q.flag < 0 ? back(clamp(age / .35, 0, 1)) : 1, mx = a + z * .06, w = Math.sin(t * 4 + r) * z * .03, t0 = y - z * .74 * p, t1 = y - z * .2 * p; x.strokeStyle = INK; x.lineWidth = z * .05; x.lineCap = 'round'; x.beginPath(); x.moveTo(mx, y + z * .04); x.lineTo(mx, t0); x.stroke(); x.beginPath(); x.moveTo(mx, t0); x.quadraticCurveTo(mx - z * .28, t0 - z * .05 + w, mx - z * .54, t0 + z * .02 + w); x.lineTo(mx - z * .54, t1 + w); x.quadraticCurveTo(mx - z * .28, t1 - z * .05 + w, mx, t1); x.closePath(); x.fillStyle = A.mix(A.KIND[f].l, '#ffffff', .45); x.fill(); x.lineWidth = z * .035; x.stroke(); x.save(); x.beginPath(); x.rect(mx - z * .54, t0 - z * .2, z * .54, t1 - t0 + z * .19 + w); x.clip(); beast(f, mx - z * .27, y - z * .43 * p + w * .6, z * .175, 0); x.restore(); }
      });
      flying.sort((a, b) => a.high - b.high).forEach(e => { const c = spot(s, e), p = Math.sin(ease(e.t) * Math.PI); beast(e.k, c.x, c.y, s.r, 2, 1 + .16 * p, Math.sin(e.t * Math.PI * 2) * .12); });
      if (held) { const n = s.drag.over; if (n >= 0) { const c = seat(s, n); x.strokeStyle = '#ffdf5a'; x.lineWidth = 4; A.ell(x, c.x, c.y, s.r * 1.3, s.r * 1.3); x.stroke(); } beast(held.k, s.drag.x, s.drag.y, s.r, 2, 1.2); }
      if (s.hint && !flying.length) { const a = seat(s, s.hint[0]), b = seat(s, s.hint[1]), p = (t * .8) % 1, q = s.sel < 0 ? 0 : 1, c = [a, b][q]; hand(c.x + s.r * .3, c.y + s.r * .3 + Math.sin(p * TAU) * 5, s.r); }
      s.fx = s.fx.filter(f => { f.t += dt; if (f.t > f.d) return false; f.vy += 420 * dt; f.x += f.vx * dt; f.y += f.vy * dt; x.globalAlpha = 1 - f.t / f.d; x.fillStyle = f.c; x.save(); x.translate(f.x, f.y); x.rotate(f.t * 8 + f.s); x.fillRect(-f.s / 2, -f.s / 2, f.s, f.s * .7); x.restore(); return true; }); x.globalAlpha = 1;
      if (s.shout) { s.shout.t += dt; const p = s.shout.t; if (p > 1.3) s.shout = null; else { x.save(); x.globalAlpha = p > 1 ? (1.3 - p) / .3 : 1; x.translate(s.area.w / 2, s.area.h / 2 - p * 16); const z = back(clamp(p / .25, 0, 1)); x.scale(z, z); txt(s.shout.m, 0, 0, Math.min(46, s.area.w * .12), { c: '#ffe04a', line: '#a23a1a', max: s.area.w * .9 }); x.restore(); } }
      x.restore();
    }
    function hand(a, b, r) { x.save(); x.translate(a, b); x.rotate(-.35); x.fillStyle = '#fff'; x.strokeStyle = INK; x.lineWidth = 2.5; x.lineJoin = 'round'; const z = Math.max(.7, r / 24); x.scale(z, z); x.beginPath(); x.moveTo(-5, 0); x.quadraticCurveTo(0, -7, 5, 0); x.lineTo(5, 14); x.quadraticCurveTo(20, 13, 20, 22); x.quadraticCurveTo(20, 40, 8, 40); x.lineTo(-4, 40); x.quadraticCurveTo(-12, 34, -17, 24); x.quadraticCurveTo(-14, 18, -5, 24); x.closePath(); x.fill(); x.stroke(); x.restore(); }

    // ---------- 开局和结束 ----------
    function rivals(B, paces, seed, ease0 = 1) {
      const f = R.rng(seed + 31), seq = R.plan(B); return paces.map((p, q) => { const C = R.clone(B), times = []; let T0 = 1.2; seq.forEach(([i, j]) => { const a = R.doneCount(C); R.swap(C, i, j); T0 += p * ease0 * (.65 + f() * .7); for (let z = R.doneCount(C) - a; z > 0; z--) times.push(T0); }); return { who: q, times, n: 0 }; });
    }
    function begin(mode, o) { P = Object.assign({ mode, t: 0, phase: 'go', rivals: [], par: 0, land: 0, sides: [], count: 0, place: 1 }, o); S.screen = 'play'; S.over = null; toast = null; cheer = []; if (mode !== 'lv' || isRace(P.i)) { P.phase = 'count'; P.count = 3; sound.play('count'); } layout(); }
    const lost = {};
    function openLevel(i) {
      i = clamp(i, 0, Levels.length - 1); st.last = i; save(); const B = R.unpack(Levels[i]), rc = isRace(i), base = LV_PACE[i / 5 | 0];
      begin('lv', { i, par: B.par, land: i / 10 | 0, race: rc, sides: [side(B)], rivals: rc ? rivals(B, isBig(i) ? [base * 1.25, base, base * 1.12] : [base], i + 7, 1 + .12 * Math.min(4, lost[i] || 0)) : [] });
      if (i === 0) P.sides[0].hint = R.hint(B);
    }
    const newSeed = () => 1 + Math.floor(random() * 2e9);
    function openRace(p) { const seed = newSeed(), B = R.raceBoard(seed); begin('race', { pace: p, seed, land: [0, 1, 3][p], race: true, sides: [side(B)], rivals: rivals(B, [PACE[p], PACE[p] * 1.18, PACE[p] * 1.4], seed % 1e6) }); }
    function openChal(c) { begin('chal', { seed: c.seed, land: 2, race: true, sides: [side(R.raceBoard(c.seed))], rivals: [{ who: 3, times: c.times.slice(), n: 0 }] }); }
    function openDuo() { const seed = newSeed(); begin('duo', { land: 1, race: true, sides: [side(R.raceBoard(seed, 6)), side(R.raceBoard(seed, 6))] }); }
    function finish(s) {
      if (P.phase !== 'go') return; P.phase = 'end'; s.sel = -1; s.drag = null; s.leave = t + .75; const ahead = P.rivals.filter(r => r.times[r.times.length - 1] <= P.t).length; P.place = ahead + 1; P.final = P.t; s.ev.push({ t: t + .7, f() { sound.play('win'); } });
      const o = { win: true, t: -1.9, side: P.sides.indexOf(s) };
      if (P.mode === 'lv') { o.stars = starsFor(s.swaps, P.par, P.race); if (s.hinted) o.stars = Math.min(2, o.stars); o.old = st.stars[P.i] || 0; if (o.stars > o.old) st.stars[P.i] = o.stars; st.last = Math.min(Levels.length - 1, P.i + 1); o.word = P.race ? T.first : T.win[(P.i * 7 + s.swaps) % T.win.length]; save(); }
      else if (P.mode === 'race') { const b = st.best[P.pace], v = Math.floor(P.t * 10 + 1e-6) / 10; o.record = !(b <= v); if (o.record) { st.best[P.pace] = v; save(); } o.win = P.place === 1; }
      else if (P.mode === 'chal') o.win = P.place === 1; else { S.duo[o.side]++; }
      S.over = o;
    }
    function lose(r) { P.phase = 'end'; lost[P.i] = (lost[P.i] || 0) + 1; P.sides[0].sel = -1; P.sides[0].drag = null; S.over = { win: false, t: -.6, who: r.who }; sound.play('lose'); }
    function undo() { const s = P.sides[0], h = s.hist.pop(); if (!h) return; trade(s, h[0], h[1], true); s.swaps--; s.sel = -1; s.hint = null; const d = R.doneCount(s.B); s.times.length = d; s.ready = s.ready.map((v, r) => R.done(s.B, r) ? v : -1); sound.play('undo'); }
    function giveHint() { const s = P.sides[0], h = R.hint(s.B); if (!h) return; s.sel = -1; s.hint = h; s.hinted = true; sound.play('hint'); say(T.hinted, 1.8); }

    // ---------- 排版和各个界面 ----------
    let hud = 0;
    function layout() {
      if (!P) return; const top = pad[0], bot = pad[1];
      if (P.mode === 'duo') { const m = 52; if (W > H * 1.1) { const g = 8; hud = top + m; fit(P.sides[0], 0, hud + 6, W / 2 - g, H - hud - bot - 10, false); fit(P.sides[1], W / 2 + g, hud + 6, W / 2 - g, H - hud - bot - 10, false); } else { const h = (H - m - top - bot) / 2 - 8; hud = H * .5; fit(P.sides[1], 0, top + 4, W, h, true); fit(P.sides[0], 0, H - bot - h - 4, W, h, false); } return; }
      hud = top + 50 + 32 + (P.rivals.length ? 6 + (P.rivals.length + 1) * (P.rivals.length > 1 ? 18 : 23) : T.tips[P.i + 1] ? 30 : 8); const foot = P.race ? 12 : 74, w = Math.min(W, 720); fit(P.sides[0], (W - w) / 2, hud, w, H - hud - foot - bot, false);
    }
    const corner = (left) => { btn('back', 10, pad[0] + 7, 42, 38, '', { icon: 'back', c: '#fff1cf', ink: INK, r: 14 }); if (left) return; btn('sound', W - 52, pad[0] + 7, 42, 38, '', { icon: sound.on ? 'sound' : 'mute', c: '#fff1cf', ink: INK, r: 14 }); };
    function chip(s, a, b, c = 'rgba(40,20,12,.5)', ink = '#fff', size = 15) { x.font = font(size); const w = x.measureText(s).width + 20; A.rr(x, a - w / 2, b - 13, w, 26, 13); x.fillStyle = c; x.fill(); txt(s, a, b + 1, size, { c: ink }); return w; }
    function drawPlay(dt) {
      const duo = P.mode === 'duo', wide = duo && W > H * 1.1; scene(P.land, duo ? (wide ? hud - 8 : pad[0] + 2) : hud - 12);
      if (!S.over && P.phase === 'count') { const a = Math.ceil(P.count); P.count -= dt * 1.5; const b = Math.ceil(P.count); if (P.count <= 0) { P.phase = 'go'; P.goT = 0; sound.play('go'); } else if (b < a) sound.play('count'); }
      if (P.phase === 'go') { P.t += dt; if (P.goT !== undefined) P.goT += dt; for (const r of P.rivals) { const n = r.times.filter(v => v <= P.t).length; if (n > r.n) { r.n = n; if (n < r.times.length) sound.play('rival'); } if (P.mode === 'lv' && n === r.times.length) { lose(r); break; } } }
      P.sides.forEach(s => drawSide(s, dt));
      if (duo) duoBar(wide); else {
        const s = P.sides[0], y = pad[0]; corner(); txt(P.mode === 'lv' ? T.level(P.i + 1) : P.mode === 'race' ? T.race : T.challenge, W / 2, y + 27, 25, { c: '#fff', line: INK, max: W - 130 });
        const cy = y + 63; if (P.race) { const d = R.doneCount(s.B), n = s.B.rows.length; chip(`${T.time} ${secs(P.final === undefined ? P.t : P.final)}`, W / 2 - 62, cy); chip(`${T.swaps} ${s.swaps}`, W / 2 + 62, cy); track(s, d, n); }
        else { const w1 = 176; A.rr(x, W / 2 - w1 / 2 - 44, cy - 14, w1 + 88, 28, 14); x.fillStyle = 'rgba(40,20,12,.5)'; x.fill(); txt(`${T.swaps} ${s.swaps}`, W / 2 - 84, cy + 1, 16, { c: '#fff', max: 86 }); txt(`${T.par} ${P.par}`, W / 2 + 4, cy + 1, 16, { c: '#ffe9ae', max: 84 }); const live = s.hinted ? Math.min(2, starsFor(s.swaps, P.par)) : starsFor(s.swaps, P.par); for (let i = 0; i < 3; i++) star(W / 2 + 72 + i * 21, cy, 8, i < live);
          const tip = T.tips[P.i + 1]; if (tip) { x.font = font(16); chip(tip, W / 2, y + 96, 'rgba(255,248,230,.95)', INK, Math.min(16, 16 * (W - 40) / x.measureText(tip).width)); } }
        if (!P.race && !S.over) { const w = Math.min(112, (W - 48) / 3), y0 = H - pad[1] - 62, a = W / 2 - w * 1.5 - 10; btn('undo', a, y0, w, 46, T.undo, { icon: 'undo', c: '#4fb3e8', size: 19 }); btn('hint', a + w + 10, y0, w, 46, T.hint, { icon: 'bulb', c: '#ffae2b', size: 19 }); btn('reset', a + w * 2 + 20, y0, w, 46, T.reset, { icon: 'reset', c: '#f2745c', size: 19 }); }
      }
      if (P.phase === 'count' || (P.goT !== undefined && P.goT < .6 && P.phase === 'go')) { const go = P.phase === 'go', p = go ? P.goT / .6 : 1 - P.count % 1; for (const s of P.sides) { x.save(); x.translate(s.area.x + s.area.w / 2, s.area.y + s.area.h / 2); if (s.rot) x.rotate(Math.PI); x.globalAlpha = go ? 1 - p : 1; const z = 1.5 - .5 * ease(clamp(p * 2, 0, 1)); x.scale(z, z); txt(go ? T.goNow : String(Math.max(1, Math.ceil(P.count))), 0, 0, 92, { c: '#ffe04a', line: '#a23a1a', lw: 16 }); x.restore(); } }
      if (S.over) { S.over.t += dt; if (S.over.t > 0) over(dt); }
    }
    function track(s, d, n) { // 河道：每队一条，越靠右越快坐完
      const many = P.rivals.length > 1, lh = many ? 18 : 23, y0 = pad[0] + 84, a = Math.max(16, W / 2 - 300), w = W - a * 2, all = [{ me: true, n: d }].concat(P.rivals); A.rr(x, a - 4, y0 - 2, w + 8, lh * all.length + 4, 11); x.fillStyle = 'rgba(8,48,72,.42)'; x.fill();
      all.forEach((q, i) => { const y = y0 + lh * (i + .5), L = w - 66; q.px = q.px === undefined ? 0 : q.px; const tg = q.n / n; if (q.me) { P.px = (P.px || 0) + (tg - (P.px || 0)) * .15; } else q.px += (tg - q.px) * .15; const p = q.me ? P.px : q.px; x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 3; x.lineCap = 'round'; x.beginPath(); x.moveTo(a + 14, y); x.lineTo(a + 14 + L, y); x.stroke(); x.strokeStyle = q.me ? '#ffd94a' : 'rgba(255,255,255,.75)'; x.beginPath(); x.moveTo(a + 14, y); x.lineTo(a + 14 + L * p, y); x.stroke(); const c = a + 14 + L * p, r = lh * .46; if (q.me) { A.ell(x, c, y, r * 1.1, r * 1.1); x.fillStyle = '#ffd94a'; x.fill(); x.strokeStyle = '#8a4a10'; x.lineWidth = 2; x.stroke(); txt(st.lang === 'zh' ? '我' : 'Me', c, y + .5, r * (st.lang === 'zh' ? 1.4 : 1.05), { c: INK }); } else if (q.who < 3) beast(10 + q.who, c, y, r * .95, q.n === n ? 1 : 0); else { A.ell(x, c, y, r, r); x.fillStyle = '#ff7f6a'; x.fill(); star(c, y, r * .5, true); } txt(q.n + '/' + n, a + w - 2, y + 1, 12, { c: '#fff', align: 'right' }); });
    }
    function duoBar(wide) {
      const y = wide ? pad[0] + 26 : pad[0] + (H - pad[0] - pad[1]) / 2; x.fillStyle = 'rgba(60,28,14,.82)'; if (wide) { A.rr(x, W / 2 - 150, y - 21, 300, 42, 21); x.fill(); } else { x.fillRect(0, y - 23, W, 46); x.fillStyle = '#f0b95a'; x.fillRect(0, y - 25, W, 3); x.fillRect(0, y + 22, W, 3); }
      if (!S.over) btn('back', W / 2 - 44, y - 17, 88, 30, T.quit, { c: '#f2745c', size: 15 }); const n = P.sides[0].B.rows.length; P.sides.forEach((s, i) => { const d = R.doneCount(s.B) + '/' + n, a = wide ? (i ? 1 : -1) * 100 : (i ? 1 : -1) * W * .32; x.save(); x.translate(W / 2 + (wide ? a : -a * (i ? 1 : 1)), y); if (s.rot) x.rotate(Math.PI); txt(d, 0, 1, 21, { c: '#ffe04a' }); x.restore(); });
    }
    function card(w, h, y) { x.fillStyle = 'rgba(20,14,30,.5)'; x.fillRect(0, 0, W, H); btns = []; const p = back(clamp(S.over.t / .3, .01, 1)); x.translate(W / 2, y + h / 2); x.scale(p, p); x.translate(-W / 2, -y - h / 2); A.rr(x, W / 2 - w / 2, y + 6, w, h, 28); x.fillStyle = '#8c4f24'; x.fill(); A.rr(x, W / 2 - w / 2, y, w, h, 28); x.fillStyle = CREAM; x.fill(); x.lineWidth = 5; x.strokeStyle = '#d98b3a'; x.stroke(); }
    function head(s, y, c = '#e8452f', max = 300) { txt(s, W / 2, y, 36, { c: '#fff', line: c, max }); }
    function over(dt) {
      const o = S.over, w = Math.min(350, W - 24), a = W / 2 - w / 2 + 22, bw = w - 44; x.save();
      if (P.mode === 'duo') { x.fillStyle = 'rgba(20,14,30,.45)'; x.fillRect(0, 0, W, H); btns = []; P.sides.forEach((s, i) => { x.save(); x.translate(s.area.x + s.area.w / 2, s.area.y + s.area.h / 2); if (s.rot) x.rotate(Math.PI); const z = back(clamp(o.t / .3, .01, 1)); x.scale(z, z); txt(i === o.side ? T.duoWin : T.duoLose, 0, -18, 50, { c: i === o.side ? '#ffe04a' : '#fff', line: i === o.side ? '#a23a1a' : '#4a5a7c', max: s.area.w * .8 }); txt(S.duo[i] + ' : ' + S.duo[1 - i], 0, 34, 30, { c: '#fff', line: INK }); x.restore(); }); const y = W > H * 1.1 ? H / 2 + 70 : pad[0] + (H - pad[0] - pad[1]) / 2 - 24; btn('home', W / 2 - 148, y, 140, 46, T.home, { c: '#4fb3e8', size: 20 }); btn('again', W / 2 + 8, y, 140, 46, T.retry, { c: '#ff8a3c', size: 20 }); x.restore(); return; }
      const s = P.sides[0];
      if (P.mode === 'lv' && o.win) { const h = 330, y = Math.max(pad[0] + 20, H / 2 - h / 2), k = s.B.cells; card(w, h, y); head(o.word, y + 44, '#e8452f', bw); for (let i = 0; i < 3; i++) { const p = clamp((o.t - .25 - i * .22) / .25, 0, 1); star(W / 2 + (i - 1) * 74, y + 112 - (i === 1 ? 10 : 0), (i === 1 ? 34 : 29) * (i < o.stars && p < 1 ? 1 + (1 - p) * .6 : 1), i < o.stars && p > 0, (i - 1) * .2); if (i < o.stars && p > 0 && !(o.rung > i)) { o.rung = i + 1; sound.play('pick', i * 3 + 4); } } txt(T.winSub(s.swaps, P.par), W / 2, y + 170, 18, { max: bw }); txt(s.hinted ? T.hinted : P.race ? T.sec(secs(P.final)) : s.swaps <= P.par ? T.best : '', W / 2, y + 196, 16, { c: '#b0672a', max: bw }); btn('next', a, y + 218, bw, 50, P.i + 1 < Levels.length ? T.next : T.allDone, { c: '#ff8a3c', size: 25 }); btn('home', a, y + 280, bw / 2 - 5, 34, T.home, { c: '#4fb3e8', size: 17 }); btn('again', W / 2 + 5, y + 280, bw / 2 - 5, 34, T.again, { c: '#5bbf6a', size: 17 }); }
      else if (P.mode === 'lv') { const h = 290, y = Math.max(pad[0] + 20, H / 2 - h / 2); card(w, h, y); beast(10 + o.who, W / 2, y + 62, 34, 1); head(T.lost(T.rivals[o.who]), y + 138, '#4a6a9c', bw); const left = s.B.rows.length - R.doneCount(s.B); txt(`${T.left} ${T.boats(left)}`, W / 2, y + 174, 18); btn('again', a, y + 196, bw, 46, T.retry, { c: '#ff8a3c', size: 23 }); btn('home', a, y + 250, bw, 30, T.home, { c: '#4fb3e8', size: 16 }); }
      else { const h = 372, y = Math.max(pad[0] + 14, H / 2 - h / 2), v = secs(P.final); card(w, h, y); head(P.mode === 'chal' ? (o.win ? T.chalWin : T.chalLose) : o.win ? T.first : T.place(P.place), y + 42, o.win ? '#e8452f' : '#4a6a9c', bw); txt(T.sec(v), W / 2, y + 98, 48, { c: '#e0701c' }); txt(P.mode === 'chal' ? T.chalSub(secs(P.rivals[0].times[9])) : o.record ? T.record : T.bestTime(Number(st.best[P.pace]).toFixed(1)), W / 2, y + 136, 18, { c: '#b0672a', max: bw }); txt(`${T.swaps} ${s.swaps}`, W / 2, y + 162, 17); btn('send', a, y + 184, bw, 56, T.send, { c: '#e85a8a', size: 21, sub: T.same }); btn('again', a, y + 256, bw, 46, T.retry, { c: '#ff8a3c', size: 23 }); btn('home', a, y + 318, bw, 34, T.home, { c: '#4fb3e8', size: 17 }); }
      x.restore();
    }
    const fleet = [[0, 3, 1], [7, 2, 5], [8, 9, 4], [6, 1, 3]].map((c, i) => ({ c, k: [0, 7, 9, 2][i], lane: [0, 1, 2, 1][i], off: [.1, .36, .68, .86][i] }));
    function drawHome() {
      const top = pad[0], sea = Math.min(H * .36, 300) + top; scene(0, sea); const cx = W / 2, big = Math.min(W * .25, H * .135, 120), zh = st.lang === 'zh';
      const lw = Math.min(W - 40, zh ? big * 4.3 : big * 4.6); txt(zh ? T.big.join('') : T.title, cx, top + sea * .36, zh ? big : big * .86, { c: '#fff', line: '#c8402a', max: lw, lw: big * .26 }); txt(T.sub, cx, top + sea * .36 + big * .82, 20, { c: INK, line: 'rgba(255,255,255,.85)', lw: 6, max: W - 40 });
      const bh = Math.min(84, H * .1, W * .2), L = bh * 3.3; [...fleet].sort((a, b) => a.lane - b.lane).forEach((f, i) => { const span = Math.max(W + L + bh * 2, L * 2.9), a = ((t * [30, 24, 36][f.lane] + f.off * span) % span) - L - bh, y = sea + bh * (.5 + f.lane * .9) + Math.sin(t * 2 + i) * 2; boat(L, bh, f.k, 0, a, y); f.c.forEach((k, j) => beast(k, a + bh * .6 + j * bh * 1.05, y - bh * .2, bh * .33, 1)); boat(L, bh, f.k, 1, a, y); f.c.forEach((k, j) => { x.save(); x.translate(a + bh * .85 + j * bh * 1.05, y + bh * .08); A.paddle(x, bh, Math.sin(t * 6 + i) * .5, '#fff3cf'); x.restore(); }); });
      const w = Math.min(330, W - 48), a = cx - w / 2, c = S.chal, need = (c ? 66 : 0) + 68 + 72 + 50; let y = Math.max(sea + bh * 2.75, Math.min(H - pad[1] - need - 20, sea + bh * 3.2)); const k = Math.min(1, (H - pad[1] - y - 8) / need), q = v => v * k;
      if (c) { btn('chal', a, y, w, q(56), T.challenge, { c: '#e85a8a', size: q(22), sub: T.chalSub(secs(c.times[9])) }); y += q(66); }
      const fresh = !st.last && !st.stars[0]; btn('start', a, y, w, q(54), fresh ? T.start : T.go(st.last + 1), { c: '#ff8a3c', size: q(27) }); y += q(68);
      btn('race', a, y, w / 2 - 5, q(60), T.race, { c: '#f2604a', size: q(20), sub: T.raceSub }); btn('duo', cx + 5, y, w / 2 - 5, q(60), T.duo, { c: '#8a6ae0', size: q(20), sub: T.duoSub }); y += q(72);
      btn('levels', a, y, w / 2 - 5, q(40), T.pick, { c: '#5bbf6a', size: q(20) }); btn('lang', cx + 5, y, w / 4 - 7, q(40), T.lang, { c: '#fff1cf', ink: INK, size: q(16) }); btn('sound', cx + w / 4 + 3, y, w / 4 - 3, q(40), '', { icon: sound.on ? 'sound' : 'mute', c: '#fff1cf', ink: INK });
      if (S.over) { const h = 276, b = Math.max(top + 20, H / 2 - h / 2); S.over.t += .016; x.save(); card(w, h, b); head(T.race, b + 42, '#e8452f', w - 40); T.pace.forEach((p, i) => btn('pace' + i, a + 20, b + 76 + i * 52, w - 40, 40, p + (st.best[i] ? '  ' + T.bestTime(Number(st.best[i]).toFixed(1)) : ''), { c: ['#5bbf6a', '#ff9d3c', '#f2604a'][i], size: 19 })); btn('close', a + 20, b + 234, w - 40, 28, T.home, { c: '#4fb3e8', size: 15 }); x.restore(); }
    }
    function drawLevels() {
      scene(S.page, pad[0] + 110); corner(); txt(T.pick, W / 2, pad[0] + 27, 26, { c: '#fff', line: INK }); txt(T.lands[S.page], W / 2, pad[0] + 78, 32, { c: '#fff', line: '#c8402a', max: W - 150 });
      if (S.page) btn('prev', 14, pad[0] + 58, 48, 40, '', { icon: 'back', c: '#ff9d3c' }); if (S.page < 4) btn('nextp', W - 62, pad[0] + 58, 48, 40, '', { icon: 'next', c: '#ff9d3c' });
      const w = Math.min(W - 28, 520), g = 10, cw = (w - g) / 2, y0 = pad[0] + 126, rh = Math.min(92, (H - y0 - pad[1] - 46) / 5), a = W / 2 - w / 2;
      for (let j = 0; j < 10; j++) { const i = S.page * 10 + j, c = j % 2, r = j >> 1, bx = a + c * (cw + g), by = y0 + r * rh, h = rh - 12, n = st.stars[i] || 0; btn('lv' + i, bx, by, cw, h, '', { c: isRace(i) ? '#ffc15a' : '#fff1cf', r: 20 }); const v = by + h / 2; txt(String(i + 1), bx + cw * .22, v + 1, Math.min(34, h * .55), { c: INK }); for (let z = 0; z < 3; z++) star(bx + cw * .5 + z * 24, v - (isRace(i) ? h * .14 : 0), 9.5, z < n); if (isRace(i)) { txt(T.race, bx + cw * .5 + 24, v + h * .24, 13, { c: '#a8441c', max: cw * .5 }); } }
      for (let i = 0; i < 5; i++) { A.ell(x, W / 2 + (i - 2) * 20, H - pad[1] - 22, i === S.page ? 6 : 4, i === S.page ? 6 : 4); x.fillStyle = i === S.page ? '#fff' : 'rgba(255,255,255,.55)'; x.fill(); }
    }

    // ---------- 操作 ----------
    function go(s) { S.screen = s; S.over = null; toast = null; if (s !== 'play') P = null; pressed = null; }
    function act(id) { // 先清掉旧按钮，免得换了界面还点得到上一屏的
      sound.play('tap'); btns = []; pressed = null;
      if (id === 'start') openLevel(st.last); else if (id === 'levels') { S.page = st.last / 10 | 0; go('levels'); } else if (id === 'race') S.over = { t: 0, pace: true }; else if (id === 'close') S.over = null; else if (id.startsWith('pace')) openRace(+id[4]); else if (id === 'duo') { S.duo = [0, 0]; openDuo(); } else if (id === 'chal') openChal(S.chal);
      else if (id === 'lang') { st.lang = st.lang === 'zh' ? 'en' : 'zh'; T = Text[st.lang]; onLang(st.lang); save(); layout(); } else if (id === 'sound') { sound.on = !sound.on; save(); if (sound.on) { sound.wake(); sound.play('pick', 3); } }
      else if (id === 'back') { if (S.screen === 'play' && P.mode === 'lv') { S.page = P.i / 10 | 0; go('levels'); } else go('home'); } else if (id === 'home') go('home'); else if (id === 'prev') S.page = Math.max(0, S.page - 1); else if (id === 'nextp') S.page = Math.min(4, S.page + 1);
      else if (id.startsWith('lv')) openLevel(+id.slice(2)); else if (id === 'next') { if (P.i + 1 < Levels.length) openLevel(P.i + 1); else go('home'); }
      else if (id === 'again') { const p = P; if (p.mode === 'lv') openLevel(p.i); else if (p.mode === 'race') openRace(p.pace); else if (p.mode === 'duo') openDuo(); else openChal(S.chal); } else if (id === 'reset') openLevel(P.i);
      else if (id === 'undo') undo(); else if (id === 'hint') giveHint(); else if (id === 'send') share(writeChallenge(P.seed, P.sides[0].times), T.title, r => r && say(r === 'copied' ? T.copied : T.noCopy, 2.6));
    }
    const ptr = new Map();
    const app = {
      state: S, get play() { return P; }, get btns() { return btns; }, seat: (k, i) => { const s = P.sides[k], c = seat(s, i); return s.rot ? [s.area.x + s.area.w - c.x, s.area.y + s.area.h - c.y] : [s.area.x + c.x, s.area.y + c.y]; },
      setChallenge(c) { S.chal = c; },
      resize(w, h, d, p) { W = w; H = h; D = d; pad = p || [0, 0]; sprites.clear(); bgKey = ''; if (P) P.sides.forEach(s => { s.drag = null; s.who.forEach(e => { e.t = 1; }); }); layout(); },
      tick(dt) { t += dt; btns = []; x.setTransform(D, 0, 0, D, 0, 0); if (S.screen === 'home') drawHome(); else if (S.screen === 'levels') drawLevels(); else drawPlay(dt); if (toast) { toast.t += dt; if (toast.t > toast.d) toast = null; else { x.globalAlpha = clamp(Math.min(toast.t / .15, (toast.d - toast.t) / .25), 0, 1); x.font = font(17); const size = Math.min(17, 17 * (W - 50) / x.measureText(toast.s).width); chip(toast.s, W / 2, H - pad[1] - (P && !P.race ? 86 : 30), 'rgba(40,20,12,.9)', '#fff', size); x.globalAlpha = 1; } } },
      down(id, a, b) {
        sound.wake(); for (let i = btns.length - 1; i >= 0; i--) { const q = btns[i]; if (a >= q.x - 4 && a <= q.x + q.w + 4 && b >= q.y - 4 && b <= q.y + q.h + 4) { pressed = { id: q.id, p: id, q }; ptr.set(id, { btn: true }); return; } }
        if (S.screen === 'levels') { ptr.set(id, { swipe: a }); return; } if (!live()) return;
        P.sides.forEach((s, k) => { const [u, v] = local(s, a, b); if (u < 0 || v < 0 || u > s.area.w || v > s.area.h) return; const i = pick(s, u, v); if (i < 0) { s.sel = -1; return; } const same = s.sel === i; touch(s, i); const o = { k, i, same, u, v }; ptr.set(id, o); if (s.sel === i && !s.drag) s.drag = { i, p: id, x: u, y: v, moved: false, over: -1, ox: u, oy: v }; });
      },
      move(id, a, b) { const o = ptr.get(id); if (!o || o.k === undefined || !live()) return; const s = P.sides[o.k]; if (!s.drag || s.drag.p !== id) return; const [u, v] = local(s, a, b), d = s.drag; if (!d.moved && Math.hypot(u - d.ox, v - d.oy) > 12) { d.moved = true; s.hint = null; } d.x = u; d.y = v - s.r * .5; const i = pick(s, u, v); d.over = i >= 0 && i !== d.i && R.movable(s.B, i) ? i : -1; },
      up(id, a, b) {
        const o = ptr.get(id); ptr.delete(id); if (pressed && pressed.p === id) { const q = pressed.q, k = pressed.id; pressed = null; if (a >= q.x - 14 && a <= q.x + q.w + 14 && b >= q.y - 14 && b <= q.y + q.h + 14) act(k); return; }
        if (!o) return; if (o.swipe !== undefined) { const d = a - o.swipe; if (Math.abs(d) > 50) act(d > 0 ? 'prev' : 'nextp'); return; } if (!P || !P.sides[o.k]) return; const s = P.sides[o.k], d = s.drag; if (!d || d.p !== id) return;
        if (d.moved) { const j = d.over, e = s.who[d.i], at = { x: d.x, y: d.y }; if (live() && j >= 0 && s.B.cells[j] !== s.B.cells[d.i] && s.B.rowOf[j] !== s.B.rowOf[d.i]) { trade(s, d.i, j); } else { s.drag = null; fly(s, d.i, 0, at); } s.sel = -1; } else if (o.same) s.sel = -1; s.drag = null;
      },
      cancel() { ptr.clear(); pressed = null; if (P) P.sides.forEach(s => { s.drag = null; }); },
      key(k) {
        const q = k.length === 1 ? k.toLowerCase() : k, has = i => btns.some(b => b.id === i);
        if (q === 'Escape') { if (S.over && S.screen === 'home') act('close'); else if (S.screen !== 'home') act(has('home') ? 'home' : 'back'); else return false; return true; }
        if (q === 'Enter') { const i = ['next', 'again', 'pace0', 'start'].find(has); if (i) { act(i); return true; } }
        if (q === 'h' && has('hint')) { act('hint'); return true; } if ((q === 'u' || q === 'z') && has('undo')) { act('undo'); return true; } if (q === 'r' && has('reset')) { act('reset'); return true; }
        if (S.screen === 'levels' && (q === 'ArrowLeft' || q === 'ArrowRight')) { act(q === 'ArrowLeft' ? 'prev' : 'nextp'); return true; }
        if (live()) { const s = P.sides[0], B = s.B; if (q.startsWith('Arrow')) { if (s.cur < 0) { s.cur = 0; return true; } const r = B.rowOf[s.cur], c = s.cur - B.rows[r].start, n = B.rows.length; if (q === 'ArrowLeft') s.cur = B.rows[r].start + (c + B.rows[r].len - 1) % B.rows[r].len; else if (q === 'ArrowRight') s.cur = B.rows[r].start + (c + 1) % B.rows[r].len; else { const e = (r + (q === 'ArrowUp' ? n - 1 : 1)) % n; s.cur = B.rows[e].start + Math.min(c, B.rows[e].len - 1); } return true; } if (q === ' ' && s.cur >= 0) { if (s.sel === s.cur) s.sel = -1; else touch(s, s.cur); return true; } }
        return false;
      },
      open: { level: openLevel, race: openRace, duo: openDuo, chal: openChal },
    };
    return app;
  }
  G.App = { create, readChallenge, writeChallenge, starsFor, isRace };
})(typeof window === 'undefined' ? module.exports : window);
