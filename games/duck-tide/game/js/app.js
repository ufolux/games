// 流程和界面：菜单、选关、战斗、结算。界面画在一张 2D 画布上，盖在 3D 画面上面。
(function (root) {
'use strict';
const INK = '#2b1747', ZF = '"ZCOOL KuaiLe","PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif', NF = '"Lilita One",' + ZF; let F = ZF;
function create(env) { // env: gl, hud(2D 上下文), mkCanvas, store, sound, buzz, calm
  const G = root.DuckGfx.create(env.gl, env.mkCanvas), LV = root.DuckLevels, snd = env.sound, g = env.hud;
  const save = Object.assign({ lang: env.lang, last: 0, stars: {}, mute: false }, env.store.get() || {}); if (!root.DuckText[save.lang]) save.lang = 'zh';
  if (!(save.last >= 0 && save.last < LV.length)) save.last = 0; snd.mute(save.mute); const keep = () => env.store.set(save);
  let T = root.DuckText[save.lang], S, lv = save.last, scene = 'menu', W = 1, H = 1, D = 1, K = 1, inset = [0, 0], btns = [], acc = 0, hold = 0, dirty = true, hudT = 0, banner = null, endT = 0, hurt = 0, keys = {}, drag = null, tip = null, frenzied = false, demoT = 0, clock = 0, down = null, moved = 0, shown = 0;
  const num = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

  function begin(i, demo) { lv = i; S = root.DuckSim.create(LV[i], demo ? 3 : 1 + ((Math.random() * 1e6) | 0)); G.load(S); G.fit(W, H, S); acc = 0; banner = null; frenzied = false; endT = 0; hurt = 0; shown = S.total; S.fire = true; S.boat.cd = demo ? 0.2 : 0.9; S.boat.tx = S.boat.x = demo ? 0 : mid(S.lanes.find(l => l.open)); tip = null; if (!demo) { save.last = i; keep(); const t = T.tips[i]; if (t) tip = { i: 0, t: 0, list: t }; } dirty = true; }
  const mid = l => (l.ox0 + l.ox1) / 2;
  function go(s) { scene = s; dirty = true; if (s === 'menu') begin(Math.min(3, LV.length - 1), true), lv = save.last; }
  function say(s, c, big) { banner = { s, c, t: 0, big }; }

  function autoplay() { if (S.t < demoT && S.t > 0.1) return; demoT = S.t + 0.7; let wf = 1e9, ws; for (const l of S.lanes) if (l.open) { const f = S.openFront(l); if (f < wf) { wf = f; ws = l; } } const fo = S.lanes.filter(l => l.foam).sort((a, b) => a.gate.mul - b.gate.mul)[0]; S.boat.tx = mid(wf < S.L * 0.85 || !fo ? ws : fo); }

  function events() {
    for (const e of S.ev) {
      G.event(e, S); if (scene !== 'play') continue; snd.play(e.k, e.n);
      if (e.k === 'open') { say(T.open + ' ×' + e.n, '#ff4f9a', e.n > 300); hold = Math.max(hold, 0.09); env.buzz(e.n > 300 ? [30, 30, 60] : 35); }
      else if (e.k === 'warn') say(T.warn, '#ff8a3d'); else if (e.k === 'surge') { say(T.surge, '#ff3b3b', true); env.buzz([40, 40, 40]); } else if (e.k === 'boss') { say(T.boss, '#c2185b', true); env.buzz(60); }
      else if (e.k === 'bossdie') { hold = 0.12; env.buzz(80); } else if (e.k === 'leak') { hurt = 1; env.buzz(20); }
      else if (e.k === 'win' || e.k === 'lose') { endT = 0.001; hold = 0.15; env.buzz(e.k === 'win' ? [40, 40, 90] : 120); if (e.k === 'win') { const st = S.base >= 20 ? 3 : S.base >= 10 ? 2 : 1; save.stars[lv] = Math.max(save.stars[lv] || 0, st); S.st = st; save.last = Math.min(LV.length - 1, lv + 1); keep(); } }
    }
    S.ev.length = 0;
    if (scene === 'play' && S.frenzy && !frenzied && S.crabs > 300) { frenzied = true; say(T.frenzy, '#ffb300', true); }
  }

  function tick(dt) {
    dt = Math.min(dt, 0.1); clock += dt; let run = scene === 'play' || scene === 'menu' || scene === 'levels' || scene === 'end';
    if (hold > 0) { hold -= dt; run = false; }
    if (run) {
      const sc = scene === 'end' ? 0.5 : endT > 0 ? 0.35 : 1; acc = Math.min(acc + dt * sc, root.DuckSim.DT * 3);
      if (scene === 'play') { const k = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); if (k) S.boat.tx = clampX(S.boat.tx + k * 15 * dt); }
      while (acc >= root.DuckSim.DT) { acc -= root.DuckSim.DT; if (scene === 'menu' || scene === 'levels') autoplay(); S.step(); events(); }
      if ((scene === 'menu' || scene === 'levels') && S.state !== 'play' && S.t > 3) { S.over = (S.over || 0) + dt; if (S.over > 2.5) { const k = lv; begin(3, true); lv = k; } }
    }
    hurt = Math.max(0, hurt - dt * 2); if (banner && (banner.t += dt) > 1.5) { banner = null; dirty = true; } if (tip && scene === 'play') { tip.t += dt; if (tip.t > 4) { tip.t = 0; if (++tip.i >= tip.list.length) tip = null; } }
    if (endT > 0 && scene === 'play') { endT += dt; if (endT > 1.5) { scene = 'end'; endT = 0.001; dirty = true; btns = []; } } else if (scene === 'end') { endT += dt; if (endT < 1) dirty = true; }
    shown += (S.left() - shown) * Math.min(1, dt * 10); if (shown < 0.6) shown = 0;
    snd.tide(scene === 'play' && !S.over ? 0.05 + 0.30 * Math.max(0, 1 - Math.max(0, S.front + 6) / 24) * Math.min(1, S.crabs / 600) : 0);
    G.frame(S, scene === 'pause' ? 1 : acc / root.DuckSim.DT, scene === 'pause' ? 0 : hold > 0 ? dt * 0.15 : endT > 0 && scene === 'play' ? dt * 0.5 : dt, { hurt, pan: scene === 'play' ? null : 0 });
    hudT -= dt; if (dirty || (scene === 'play' && (banner || tip || endT || hudT <= 0))) { hudT = 0.08; dirty = false; draw(); }
  }
  const clampX = x => Math.max(-7.3, Math.min(7.3, x));

  // ---------- 画界面 ----------
  const rr = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  function txt(s, x, y, size, o) { o = o || {}; g.font = `${size}px ${o.f || F}`; g.textAlign = o.al || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; if (o.max) { const m = g.measureText(s).width; if (m > o.max) { size *= o.max / m; g.font = `${size}px ${o.f || F}`; } } if (o.st) { g.strokeStyle = o.st; g.lineWidth = o.sw || size * 0.22; g.strokeText(s, x, y + (o.dy || 0)); g.strokeText(s, x, y); } g.fillStyle = o.c || '#fff'; g.fillText(s, x, y); }
  function button(id, x, y, w, h, label, col, o) { o = o || {}; const c = { y: ['#ffd83a', '#ffb300', '#c67600'], p: ['#ff74b0', '#ff3f93', '#b3125f'], w: ['#ffffff', '#efe9ff', '#a79bd8'], g: ['#5fe08c', '#22c466', '#0b7f3e'] }[col || 'y'], dn = down === id ? 3 : 0; rr(x, y + 5, w, h, h * 0.36); g.fillStyle = c[2]; g.fill(); rr(x, y + dn, w, h, h * 0.36); g.fillStyle = c[1]; g.fill(); rr(x + 4, y + 3 + dn, w - 8, h * 0.46, h * 0.28); g.fillStyle = c[0]; g.fill(); if (label) txt(label, x + w / 2, y + h / 2 + dn + 1, o.size || h * 0.46, { c: col === 'w' || !col || col === 'y' ? INK : '#fff', max: w - 22 }); if (o.icon) o.icon(x + w / 2, y + h / 2 + dn); btns.push({ id, x: x - 4, y: y - 4, w: w + 8, h: h + 12 }); }
  const icon = {
    pause: (x, y) => { g.fillStyle = INK; rr(x - 9, y - 10, 6, 20, 2); g.fill(); rr(x + 3, y - 10, 6, 20, 2); g.fill(); },
    sound: (x, y) => { g.fillStyle = INK; g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 11, y - 4); g.lineTo(x - 5, y - 4); g.lineTo(x + 1, y - 10); g.lineTo(x + 1, y + 10); g.lineTo(x - 5, y + 4); g.lineTo(x - 11, y + 4); g.fill(); g.beginPath(); if (save.mute) { g.moveTo(x + 6, y - 5); g.lineTo(x + 14, y + 5); g.moveTo(x + 14, y - 5); g.lineTo(x + 6, y + 5); } else { g.arc(x + 2, y, 7, -0.8, 0.8); g.moveTo(x + 11.5, y - 8.5); g.arc(x + 2, y, 12.5, -0.75, 0.75); } g.stroke(); },
    crab: (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#ff3b30'; g.strokeStyle = INK; g.lineWidth = 2; for (const d of [-1, 1]) { g.beginPath(); g.arc(d * 13, -7, 5.5, 0, 7); g.fill(); g.stroke(); } g.beginPath(); g.ellipse(0, 2, 13, 9, 0, 0, 7); g.fill(); g.stroke(); for (const d of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(d * 4.5, -5, 4, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(d * 4, -4.5, 1.8, 0, 7); g.fill(); } g.restore(); },
    duck: (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#ffd21f'; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(-2, 5, 12, 8, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(4, -5, 7.5, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.ellipse(12.5, -4, 4.5, 2.6, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(6, -7, 1.6, 0, 7); g.fill(); g.restore(); },
    star: (x, y, r, on) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.48 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = r * 0.3; g.strokeStyle = on ? '#b86a00' : '#8f84b5'; g.stroke(); g.fillStyle = on ? '#ffd02e' : '#cfc7ea'; g.fill(); }
  };
  function panel(x, y, w, h) { rr(x, y + 7, w, h, 26); g.fillStyle = '#5b46b8'; g.fill(); rr(x, y, w, h, 26); g.fillStyle = '#fff9ee'; g.fill(); rr(x + 6, y + 6, w - 12, h - 12, 21); g.strokeStyle = '#e6dcff'; g.lineWidth = 3; g.stroke(); }

  function draw() {
    F = save.lang === 'zh' ? ZF : NF;
    g.setTransform(D * K, 0, 0, D * K, 0, 0); const w = W / D / K, h = H / D / K, cx = w / 2, top = inset[0] / K, bot = h - inset[1] / K; g.clearRect(0, 0, w, h); btns = [];
    if (scene === 'play' || scene === 'pause' || (scene === 'end' && endT < 0)) {
      const bw = Math.min(210, w - 176), bx = cx - bw / 2, y = top + 14, f = Math.max(0, Math.min(1, shown / S.total));
      rr(bx, y, bw, 40, 20); g.fillStyle = 'rgba(43,23,71,.82)'; g.fill(); if (f > 0) { rr(bx + 5, y + 5, Math.max(30, (bw - 10) * f), 30, 15); g.fillStyle = '#ff4438'; g.fill(); rr(bx + 9, y + 8, Math.max(20, (bw - 18) * f), 9, 5); g.fillStyle = 'rgba(255,255,255,.3)'; g.fill(); }
      icon.crab(bx + 4, y + 20, 1.15); txt(num(shown), cx + 8, y + 21, 24, { f: NF, st: INK, sw: 5 });
      rr(14, y, 66, 40, 14); g.fillStyle = 'rgba(43,23,71,.82)'; g.fill(); txt(String(lv + 1), 47, y + 21, 24, { f: NF });
      button('pause', w - 60, y - 2, 46, 42, '', 'w', { icon: icon.pause });
      if (S.ducks > 30) { icon.duck(cx - 34, y + 60, 0.95); txt(num(S.ducks + S.gates.reduce((a, q) => a + q.queue, 0)), cx - 14, y + 61, 21, { f: NF, st: INK, sw: 5, al: 'left', c: '#ffe14a' }); }
      for (const q of S.gates) if (q.big && q.opened) { const p = G.project((q.x0 + q.x1) / 2, 0.8, q.z - 0.4), x = (p[0] * 0.5 + 0.5) * w, yy = (0.5 - p[1] * 0.5) * h + 8; rr(x - 26, yy, 52, 9, 5); g.fillStyle = INK; g.fill(); rr(x - 24, yy + 2, Math.max(3, 48 * q.left / q.hold), 5, 3); g.fillStyle = '#ffe14a'; g.fill(); }
      if (S.base < S.baseMax) { const p = G.project(0, 0, -10.4), yy = Math.min(bot - 26, (0.5 - p[1] * 0.5) * h + 6), ww = Math.min(240, w - 60); rr(cx - ww / 2, yy, ww, 16, 8); g.fillStyle = INK; g.fill(); if (S.base > 0) { rr(cx - ww / 2 + 3, yy + 3, Math.max(10, (ww - 6) * S.base / S.baseMax), 10, 5); g.fillStyle = S.base < 8 ? '#ff4438' : '#3ddc78'; g.fill(); } }
      if (tip) { const a = Math.min(1, tip.t * 5, (4 - tip.t) * 4), s = tip.list[tip.i], yy = bot - 34; g.globalAlpha = Math.max(0, a); g.font = '19px ' + F; const tw = Math.min(w - 28, g.measureText(s).width + 40); rr(cx - tw / 2, yy - 21, tw, 42, 21); g.fillStyle = 'rgba(43,23,71,.86)'; g.fill(); txt(s, cx, yy + 1, 19, { max: tw - 26 }); g.globalAlpha = 1; if (lv === 0 && tip.i === 0) hand(w, h); }
      if (banner) { const t = banner.t, k = Math.min(1, t * 7), z = k * (1 + 0.25 * Math.max(0, 1 - t * 5)), a = t > 1.1 ? (1.5 - t) / 0.4 : 1; g.save(); g.globalAlpha = Math.max(0, a); g.translate(cx, h * 0.33); g.scale(z, z); g.rotate(-0.04); txt(banner.s, 0, 0, banner.big ? 50 : 38, { st: INK, sw: 13, dy: 4, c: '#fff', max: w - 50 }); txt(banner.s, 0, 0, banner.big ? 50 : 38, { st: banner.c, sw: 5, max: w - 50 }); g.restore(); }
      if (hurt > 0) { const q = g.createLinearGradient(0, h, 0, h * 0.6); q.addColorStop(0, `rgba(255,30,50,${hurt * 0.45})`); q.addColorStop(1, 'rgba(255,30,50,0)'); g.fillStyle = q; g.fillRect(0, h * 0.6, w, h * 0.4); }
    }
    if (scene === 'menu') {
      const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(43,23,71,.62)'); q.addColorStop(.38, 'rgba(43,23,71,.12)'); q.addColorStop(.6, 'rgba(43,23,71,0)'); q.addColorStop(1, 'rgba(43,23,71,.55)'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const ty = top + Math.max(74, h * 0.135), zh = save.lang === 'zh', sz = Math.min(zh ? 82 : 60, (w - 40) / (zh ? 4.1 : 6.6)); g.save(); g.translate(cx, ty); g.rotate(-0.045); txt(T.title, 0, 0, sz, { f: zh ? F : NF, st: INK, sw: sz * 0.30, dy: sz * 0.09, c: '#ffd21f' }); txt(T.title, 0, 0, sz, { f: zh ? F : NF, st: '#fff', sw: sz * 0.10, c: '#ffc400' }); g.restore();
      if (h > 690) txt(T.sub, cx, ty + sz * 0.5 + 34, 19, { st: INK, sw: 5, max: w - 40 });
      const bw = Math.min(270, w - 70), by = bot - Math.max(196, h * 0.24); button('play', cx - bw / 2, by, bw, 68, `${T.play} · ${T.level(save.last + 1)}`, 'y', { size: 28 });
      button('levels', cx - bw / 2, by + 86, bw - 128, 50, T.levels, 'w', { size: 21 }); button('lang', cx + bw / 2 - 120, by + 86, 62, 50, save.lang === 'zh' ? 'EN' : '中文', 'w', { size: 19 }); button('mute', cx + bw / 2 - 50, by + 86, 50, 50, '', 'w', { icon: icon.sound });
    }
    if (scene === 'levels') {
      g.fillStyle = 'rgba(43,23,71,.55)'; g.fillRect(0, 0, w, h); const pw = Math.min(400, w - 24), n = 4, rows = Math.ceil(LV.length / n), ch = Math.min(96, (bot - top - 150) / rows), ph = rows * ch + 82, px = cx - pw / 2, py = top + Math.max(12, (bot - top - ph - 74) / 2); panel(px, py, pw, ph); txt(T.levels, cx, py + 36, 28, { c: INK });
      const cw = (pw - 36) / n; for (let i = 0; i < LV.length; i++) { const x = px + 18 + (i % n) * cw + 4, y = py + 62 + ((i / n) | 0) * ch, bh = ch - 32, st = save.stars[i] || 0; button('L' + i, x, y, cw - 8, bh, String(i + 1), i === save.last ? 'y' : st ? 'g' : 'w', { size: Math.min(28, bh * 0.62) }); for (let k = 0; k < 3; k++) icon.star(x + (cw - 8) / 2 + (k - 1) * 17, y + bh + 15, 6.5, k < st); }
      button('home', cx - 75, py + ph + 18, 150, 50, T.back, 'w', { size: 21 });
    }
    if (scene === 'pause') { g.fillStyle = 'rgba(43,23,71,.55)'; g.fillRect(0, 0, w, h); const pw = Math.min(310, w - 40), ph = 326, x = cx - pw / 2, y = (h - ph) / 2; panel(x, y, pw, ph); txt(T.paused, cx, y + 42, 32, { c: INK }); button('resume', x + 26, y + 76, pw - 52, 58, T.resume, 'y', { size: 25 }); button('retry', x + 26, y + 150, pw - 52, 52, T.retry, 'w', { size: 21 }); button('home', x + 26, y + 218, pw - 52 - 66, 52, T.home, 'w', { size: 21 }); button('mute', x + pw - 26 - 54, y + 218, 54, 52, '', 'w', { icon: icon.sound }); txt(T.level(lv + 1), cx, y + ph - 26, 17, { c: '#7a6aa8' }); }
    if (scene === 'end' && endT > 0) {
      const win = S.state === 'win', k = Math.min(1, endT * 4), e = 1 - Math.pow(1 - k, 3); g.fillStyle = `rgba(43,23,71,${0.5 * k})`; g.fillRect(0, 0, w, h); const pw = Math.min(330, w - 36), ph = win ? 358 : 332, x = cx - pw / 2, y = (h - ph) / 2 + (1 - e) * 60; g.globalAlpha = k; panel(x, y, pw, ph);
      txt(win ? (lv === LV.length - 1 ? T.allDone : T.win) : T.lose, cx, y + 20, 46, { st: INK, sw: 13, dy: 4, c: win ? '#ffd21f' : '#ff8fb8', max: pw + 10 });
      if (win) { for (let i = 0; i < 3; i++) { const q = Math.max(0, Math.min(1, (endT - 0.25 - i * 0.18) * 5)); icon.star(cx + (i - 1) * 74, y + 96 - (i === 1 ? 10 : 0), (i === 1 ? 33 : 27) * (i < S.st ? 0.4 + 0.6 * q + 0.25 * Math.sin(q * 3.14) : 1), i < S.st && q > 0); } txt(T.kill(num(S.total)), cx, y + 154, 21, { c: INK, max: pw - 30 }); txt(T.time(Math.round(S.t)), cx, y + 182, 17, { c: '#7a6aa8' }); }
      else { icon.crab(cx, y + 92, 3); txt(T.left(num(S.left())), cx, y + 146, 22, { c: INK, max: pw - 30 }); }
      const b0 = y + ph - 146; if (win && lv < LV.length - 1) { button('next', x + 26, b0, pw - 52, 58, T.next, 'y', { size: 25 }); button('retry', x + 26, b0 + 72, (pw - 62) / 2, 46, T.retry, 'w', { size: 18 }); button('home', x + 36 + (pw - 62) / 2, b0 + 72, (pw - 62) / 2, 46, T.home, 'w', { size: 18 }); } else { button('retry', x + 26, b0, pw - 52, 58, T.retry, 'y', { size: 25 }); button('home', x + 26, b0 + 72, pw - 52, 46, T.home, 'w', { size: 18 }); } g.globalAlpha = 1;
    }
  }
  function hand(w, h) { const p = G.project(0, 0, -9.7), x = w / 2 + Math.sin(clock * 2.6) * w * 0.2, y = (0.5 - p[1] * 0.5) * h; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.27, y); g.lineTo(w * 0.73, y); g.stroke(); g.beginPath(); g.arc(x, y, 15, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }

  function act(id) {
    snd.play('tap'); if (id === 'play') { scene = 'play'; begin(save.last); } else if (id === 'levels') scene = 'levels'; else if (id === 'lang') { save.lang = save.lang === 'zh' ? 'en' : 'zh'; T = root.DuckText[save.lang]; keep(); env.onLang && env.onLang(save.lang, T); } else if (id === 'mute') { save.mute = !save.mute; snd.mute(save.mute); keep(); }
    else if (id[0] === 'L') { scene = 'play'; begin(+id.slice(1)); } else if (id === 'home') go('menu'); else if (id === 'pause') pause(); else if (id === 'resume') scene = 'play'; else if (id === 'retry') { scene = 'play'; begin(lv); } else if (id === 'next') { scene = 'play'; begin(lv + 1); } dirty = true;
  }
  function pause() { if (scene === 'play' && !endT) { scene = 'pause'; drag = null; keys = {}; snd.tide(0); dirty = true; } }
  const hit = (x, y) => { x /= K; y /= K; for (let i = btns.length - 1; i >= 0; i--) { const b = btns[i]; if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id; } return null; };
  const unit = () => { const a = G.project(0, 0, -8)[0], b = G.project(1, 0, -8)[0]; return (b - a) * 0.5 * W / D; };
  function pointer(type, x, y, mouse, id) { // x、y 是 CSS 像素
    if (type === 'down') { snd.start(); const b = hit(x, y); if (b) { down = b; dirty = true; return; } if (scene === 'play') drag = { id, x, tx: S.boat.tx, mouse }; }
    if (type !== 'up' && scene === 'play' && mouse) { S.boat.tx = clampX((x - W / D / 2) / unit() + G.cam.x); return; }
    if (type === 'move' && drag && drag.id === id) { S.boat.tx = clampX(drag.tx + (x - drag.x) / unit() * 1.25); if (S.boat.tx === clampX(99) || S.boat.tx === clampX(-99)) { drag.x = x; drag.tx = S.boat.tx; } }
    if (type === 'up') { if (drag && drag.id === id) drag = null; if (down) { const b = hit(x, y), d = down; down = null; dirty = true; if (b === d) act(d); } }
  }
  function key(k, on) { if (k === 'ArrowLeft' || k === 'a') keys.l = on; else if (k === 'ArrowRight' || k === 'd') keys.r = on; else if (on && (k === 'Escape' || k === 'p')) { scene === 'pause' ? act('resume') : pause(); } else if (on && (k === 'Enter' || k === ' ')) { snd.start(); const m = { menu: 'play', pause: 'resume', end: S.state === 'win' && lv < LV.length - 1 ? 'next' : 'retry' }[scene]; if (m) act(m); } else return false; return true; }
  function resize(w, h, d, ins) { W = w; H = h; D = d; inset = ins || [0, 0]; K = Math.max(0.72, Math.min(1.35, Math.min(w / d / 390, h / d / 700))); if (S) G.fit(W, H, S); dirty = true; }
  return { tick, pointer, key, resize, pause, start() { go('menu'); }, fonts() { G.bakeFx(); G.load(S); dirty = true; }, get state() { return { scene, lv, S, btns, save, K }; }, act };
}
root.DuckApp = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
