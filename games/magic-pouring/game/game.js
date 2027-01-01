// Turns, animation, buttons and saving.
{
  const { MAGIC, TUBE } = MP, G = GLASS, $ = id => document.getElementById(id);
  const canvas = $('board'), g = canvas.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NAMES = Object.keys(SCENE.COLOURS);
  const KEY = 'magic-pouring';

  const save = { level: 1, best: {}, sound: true, signs: false, lang: '' };
  try { Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch {}
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {} };

  let level, state, past = [], place, back, dpr = 1;
  let still = null, stillKey = ''; // resting bottles, painted once
  let looks = [], tube;      // what is on screen; lags behind `state` while liquid moves
  let jobs = [], bits = [];  // pours under way; sparks
  let picked = -1, aim = null, cheer = 0, ended = false, tipTimer, frame = 0, last = 0;

  // ---- language ----
  let T;
  function speak(code) { // puts every fixed word on the page into this language
    T = LANG.TEXT[code] || LANG.TEXT.en;
    document.documentElement.lang = T.tag;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = T[e.dataset.t]; });
    document.querySelectorAll('[data-label]').forEach(e => { e.setAttribute('aria-label', T[e.dataset.label]); });
    $('langs').innerHTML = Object.entries(LANG.TEXT).map(([k, t]) => `<button data-lang="${k}" lang="${t.tag}" aria-pressed="${t === T}">${t.name}</button>`).join('');
  }

  // ---- levels ----
  function loadLevel(n) {
    if (n <= LEVELS.length) {
      const [side, rows, head, cap, text] = LEVELS[n - 1];
      return { n, side, rows, start: { bottles: text.split(' '), tube: head, cap } };
    }
    const rnd = MP.randomFrom(n * 7919), kinds = [[2, 4, 7, 3], [3, 3, 7, 3], [3, 4, 7, 4], [2, 3, 7, 2], [3, 4, 7, 3]];
    const [side, rows, colours, magicBottles] = kinds[n % kinds.length];
    let start;
    for (let t = 0; t < 60; t++) {
      const s = MP.deal({ side, rows, colours, magicBottles }, rnd);
      if (MP.solve(s, 5000).status !== 'solved') continue;
      start = s;
      if (MP.luck(s, 20, rnd) <= 0.3) break;
    }
    return { n, side, rows, start };
  }
  // The magic colour changes every five levels, so the tube does not always look the same.
  const colour = c => NAMES[(c.charCodeAt(0) - 65 + Math.floor((level.n - 1) / 5) * 3) % NAMES.length];
  const say = c => T.colours[colour(c)];

  function open(n, kept) {
    level = loadLevel(n);
    state = kept?.state || level.start;
    past = kept?.past || [];
    save.level = n; store();
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    ended = false; cheer = 0; bits = [];
    layout(); reset(); teach();
  }

  function reset() { // show `state` at once
    jobs = []; picked = -1; aim = null; stillKey = '';
    looks = state.bottles.map((b, i) => ({ layers: toLayers(b), x: place.spots[i].x, y: place.spots[i].y, tilt: 0, lean: 0, push: 0, lift: 0, cork: MP.isSealed(b) ? 1 : 0, busy: 0 }));
    tube = { layers: [[colour(MAGIC), state.tube]], lean: 0, push: 0 };
    refresh();
  }
  function toLayers(b) {
    const out = [];
    for (const c of b) { const t = out[out.length - 1]; if (t && t[0] === colour(c)) t[1]++; else out.push([colour(c), 1]); }
    return out;
  }

  // ---- screen ----
  function layout() {
    const W = innerWidth, H = innerHeight;
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    canvas.width = W * dpr; canvas.height = H * dpr;
    const inset = s => parseFloat(getComputedStyle(document.querySelector(s))[s === 'header' ? 'paddingTop' : 'paddingBottom']) || 0;
    place = SCENE.place(level, W, H, 62 + inset('header'), 62 + inset('footer') + Math.max(0, Math.min(44, H - 700))); // on taller screens, room for the tip
    place.tube.unit = 2 * (0.46 - G.WALL) * (place.tubeH - 0.72 - G.WALL) / state.cap;
    back = SCENE.backdrop(place, SCENE.COLOURS[colour(MAGIC)][0], dpr);
    const { w } = place, box = $('spots');
    const all = [...place.spots.map((s, i) => [s.x, s.y, G.HEIGHT, i]), [place.tube.x, place.tube.y, place.tubeH, TUBE]];
    if (box.children.length !== all.length) box.innerHTML = all.map(a => `<button data-i="${a[3]}"></button>`).join('');
    all.forEach(([x, y, h], k) => { box.children[k].style.cssText = `left:${x - w * 0.58}px;top:${y - (h + 0.2) * w}px;width:${w * 1.16}px;height:${(h + 0.4) * w}px`; });
  }

  function refresh() { // words and buttons
    $('where').textContent = T.where(level.n, state.tube, state.cap, past.length);
    $('undo').disabled = !past.length || ended;
    $('hint').disabled = $('again').disabled = ended;
    [...$('spots').children].forEach((b, k) => {
      const s = state.bottles[k];
      const text = s === undefined ? T.tubeLabel(say(MAGIC), state.tube, state.cap)
        : T.bottleLabel(k + 1, [...s].reverse().map(say).join(T.join), MP.isSealed(s));
      b.setAttribute('aria-label', text);
      b.setAttribute('aria-pressed', k === picked);
    });
    wake();
  }
  function tip(text, ms = 2600) { clearTimeout(tipTimer); $('tip').textContent = text; if (text && ms) tipTimer = setTimeout(() => { $('tip').textContent = ''; }, ms); }

  function teach() { // the first level points at each move
    tip('');
    if (level.n !== 1 || ended) return;
    const r = MP.solve(state), m = r.path[0];
    if (!m) return;
    aim = picked === m[0] ? { to: m[1] } : { from: m[0] };
    if (picked !== m[0]) tip(m[1] === TUBE ? T.pickMagic(say(MAGIC)) : T.pickLit, 0);
    else tip(m[1] === TUBE ? T.thenTube : T.thenLit, 0);
    wake();
  }

  // ---- turns ----
  function tap(i) {
    if (ended) return;
    SOUND.wake();
    if (picked < 0) { if (i !== TUBE) pick(i); else { tip(T.bottleFirst(say(MAGIC))); nudge(i); } return; }
    if (i === picked) { SOUND.set(); picked = -1; aim = null; refresh(); teach(); return; }
    if (MP.amount(state, picked, i)) return go(picked, i);
    if (i === TUBE) { tip(T.tubeOnly(say(MAGIC))); nudge(i); return; }
    pick(i) || nudge(i);
  }
  function pick(i) {
    const b = state.bottles[i];
    if (!b || MP.isSealed(b) || looks[i].busy) { if (!looks[i].busy) nudge(i); return false; }
    picked = i; aim = null; SOUND.lift(); looks[i].push += 0.9;
    refresh(); teach();
    return true;
  }
  function nudge(i) { SOUND.no(); (i === TUBE ? tube : looks[i]).push += 1.4; wake(); }

  function go(from, to) {
    const n = MP.amount(state, from, to), name = colour(MP.top(state.bottles[from]));
    past.push(state); state = MP.pour(state, from, to);
    const goal = to === TUBE ? place.tube : place.spots[to];
    const tiltRoom = 2.7 * place.w;
    let dir = place.spots[from].x < goal.x ? 1 : -1;
    if (place.spots[from].x === goal.x) dir = goal.x < place.cx ? -1 : 1;
    if (dir > 0 && goal.x < tiltRoom * 0.9) dir = -1;
    if (dir < 0 && place.W - goal.x < tiltRoom * 0.9) dir = 1;
    const wait = jobs.filter(j => j.to === to).pop();
    const L = looks[from]; L.busy++; if (to !== TUBE) looks[to].busy++;
    jobs.push({ from, to, n, name, dir, wait, t: 0, phase: 'go', done: 0, x0: L.x, y0: L.y - L.lift * place.w, full: total(L.layers),
      seal: to !== TUBE && MP.isSealed(state.bottles[to]), won: MP.isWon(state) });
    L.lift = 0; picked = -1; aim = null;
    if (MP.isWon(state)) ended = true;
    refresh(); teach();
  }
  const total = layers => layers.reduce((a, l) => a + l[1], 0);

  function undo() {
    if (!past.length || ended) return;
    state = past.pop(); reset(); looks.forEach(l => { l.push = (Math.random() - 0.5) * 1.6; });
    SOUND.set(); teach();
  }
  function restart() { SOUND.set(); open(level.n); }

  function hint() {
    if (ended) return;
    const r = MP.solve(state, 12000);
    if (r.status !== 'solved') { tip(r.status === 'none' ? T.noWay : T.tooDeep, 4000); return; }
    const [from, to] = r.path[0];
    if (looks[from].busy) { tip(T.waitPour); return; }
    picked = from; aim = { to }; SOUND.wake(); SOUND.lift();
    tip(to === TUBE ? T.hintTube : T.hintLit);
    refresh();
  }

  function settle() { // nothing is moving any more
    if (ended || jobs.length) return;
    if (!MP.moves(state).length) $('stuck').showModal();
  }

  function finish() {
    const n = past.length, best = save.best[level.n];
    save.best[level.n] = best ? Math.min(best, n) : n; store();
    SOUND.win(); try { navigator.vibrate?.([20, 40, 30]); } catch {}
    cheer = 0.001;
    if (!calm.matches) for (let i = 0; i < 90; i++) spark(place.tube.x, place.tube.y - place.tubeH * place.w, i % 3 ? colour(MAGIC) : 'cream', 1);
    const at = level.n;
    setTimeout(() => {
      if (level.n !== at || !ended) return;
      $('wonTitle').textContent = T.wonTitle(at);
      $('wonText').textContent = best && best < n ? T.wonBest(n, best) : T.wonText(n);
      $('won').showModal();
    }, calm.matches ? 300 : 1500);
  }

  // ---- animation ----
  function spark(x, y, name, power) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * (power > 0.8 ? 1.5 : 5), v = (0.35 + Math.random()) * power * Math.min(560, place.H * 0.62);
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2 + Math.random() * 5, life: 0, span: 0.8 + Math.random() * 1.1, turn: Math.random() * 6, name });
  }
  const ease = t => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

  function mouth(job) { // where the pouring lip must be
    const T = job.to === TUBE ? place.tube : place.spots[job.to], h = job.to === TUBE ? place.tubeH : G.HEIGHT;
    return [T.x - job.dir * 0.07 * place.w, T.y - (h + 0.24) * place.w];
  }
  function hold(job, units) { // tilt and base position that put the lip there
    const tilt = G.pourTilt(units) * job.dir, [mx, my] = mouth(job);
    const [lx, ly] = G.turn([[G.LIP * job.dir, G.HEIGHT]], tilt)[0];
    return [mx - lx * place.w, my + ly * place.w, tilt];
  }
  function add(layers, name, n) { const t = layers[layers.length - 1]; if (t && t[0] === name) t[1] += n; else layers.push([name, n]); }

  function run(job, dt) {
    const L = looks[job.from], s = place.spots[job.from], w = place.w;
    if (job.phase === 'go') {
      const [x, y, tilt] = hold(job, job.full), far = Math.hypot(x - job.x0, y - job.y0);
      // wait for an earlier pour into the same bottle, and for that bottle to be back on its shelf
      const ready = (!job.wait || !jobs.includes(job.wait) || job.wait.phase === 'back')
        && !jobs.slice(0, jobs.indexOf(job)).some(j => j.from === job.to);
      job.t = Math.min(ready ? 1 : 0.72, job.t + dt / (0.24 + far / 2600));
      const e = ease(job.t);
      L.x = job.x0 + (x - job.x0) * e; L.y = job.y0 + (y - job.y0) * e - Math.sin(e * Math.PI) * 0.3 * w;
      L.tilt = tilt * ease(Math.max(0, (job.t - 0.25) / 0.75)); L.lean = -job.dir * Math.sin(job.t * Math.PI) * 0.12;
      if (job.t >= 1) {
        job.phase = 'pour'; job.t = 0; job.time = 0.14 + 0.17 * job.n;
        const T = job.to === TUBE ? state.tube / state.cap : (total(looks[job.to].layers) + job.n) / 4;
        SOUND.pour(job.time, Math.max(0, T - 0.25), T);
      }
    } else if (job.phase === 'pour') {
      job.t += dt;
      const goal = job.to === TUBE ? tube : looks[job.to];
      const out = Math.min(1, job.t / job.time) * job.n, got = Math.min(1, Math.max(0, (job.t - 0.09) / job.time)) * job.n;
      const top = L.layers[L.layers.length - 1];
      if (out > (job.out || 0)) { // the last drops are still falling after the bottle has run dry
        top[1] -= out - (job.out || 0); job.out = out;
        if (top[1] < 1e-6) L.layers.pop();
      }
      if (got > job.done) add(goal.layers, job.name, got - job.done); job.done = got;
      goal.push += Math.sin(job.t * 40) * dt * 9;
      [L.x, L.y, L.tilt] = hold(job, job.full - out); L.lean = 0;
      if (got >= job.n) {
        job.phase = 'back'; job.t = 0; job.from3 = [L.x, L.y, L.tilt];
        L.layers.forEach(l => { l[1] = Math.round(l[1]); }); goal.layers.forEach(l => { l[1] = Math.round(l[1]); });
        if (job.to !== TUBE) goal.busy--;
        if (job.seal) { goal.sealing = 0.001; SOUND.cork(); if (!calm.matches) for (let i = 0; i < 16; i++) spark(place.spots[job.to].x, place.spots[job.to].y - G.HEIGHT * w, i % 2 ? job.name : 'cream', 0.4); }
        if (job.won) finish();
      }
    } else {
      job.t = Math.min(1, job.t + dt / 0.27);
      const e = ease(job.t), [x, y, tilt] = job.from3;
      L.x = x + (s.x - x) * e; L.y = y + (s.y - y) * e - Math.sin(e * Math.PI) * 0.12 * w; L.tilt = tilt * (1 - e);
      if (job.t >= 1) { L.tilt = 0; L.push += job.dir * 2.2; L.busy--; job.over = true; }
    }
  }

  function step(dt) {
    let moving = false;
    const pace = calm.matches ? 3 : 1;
    for (const job of jobs.slice()) run(job, dt * pace);
    if (jobs.length) { moving = true; jobs = jobs.filter(j => !j.over); if (!jobs.length) settle(); }
    looks.forEach((l, i) => {
      const want = i === picked ? 0.3 : 0;
      if (Math.abs(want - l.lift) > 0.002) { l.lift += (want - l.lift) * Math.min(1, dt * 18); moving = true; } else l.lift = want;
      if (l.sealing) { l.cork = Math.min(1, l.cork + dt * 4.5); if (l.cork >= 1) l.sealing = 0; moving = true; }
    });
    for (const l of [...looks, tube]) if (l.push || l.lean) { // the surface rocks and calms down
      l.push += (-l.lean * 190 - l.push * 5.5) * dt; l.lean += l.push * dt;
      if (Math.abs(l.push) < 0.02 && Math.abs(l.lean) < 0.002) l.push = l.lean = 0; else moving = true;
      l.lean = Math.max(-0.22, Math.min(0.22, l.lean));
    }
    for (const b of bits) { b.life += dt; b.vy += 620 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.turn += dt * 4; }
    bits = bits.filter(b => b.life < b.span);
    if (cheer) cheer = Math.min(1, cheer + dt * 1.6);
    return moving || bits.length > 0 || (cheer > 0 && cheer < 1) || (aim && !calm.matches);
  }

  function draw(now) {
    const { w } = place;
    const beat = calm.matches ? 1 : 0.55 + Math.sin(now / 170) * 0.4;
    const lit = i => aim && (aim.to === i || aim.from === i) ? beat : 0;
    const one = (c, i) => { const l = looks[i]; SCENE.bottle(c, w, l.x, l.y - l.lift * w, l.layers, { tilt: l.tilt, lean: l.lean, signs: save.signs, cork: l.cork, glow: lit(i) }); };
    const pipe = c => {
      SCENE.bottle(c, w, place.tube.x, place.tube.y, tube.layers, { shape: place.tube, unit: place.tube.unit, lean: tube.lean, signs: save.signs, glow: Math.max(lit(TUBE), cheer) });
      SCENE.mark(c, w, place.tube.x, place.tube.y - (place.tubeH - 0.72) * w);
    };
    // Only what moves is painted in every frame. The rest is kept as one picture.
    const flying = new Set(jobs.map(j => j.from)), busy = new Set(flying);
    looks.forEach((l, i) => { if (l.busy || l.push || l.lean || l.lift || l.sealing || i === picked || lit(i)) busy.add(i); });
    if (tube.push || tube.lean || cheer || lit(TUBE) || jobs.some(j => j.to === TUBE)) busy.add(TUBE);
    const k = [...busy].sort().join();
    if (!stillKey || k + '|' !== stillKey) {
      still ||= document.createElement('canvas');
      still.width = canvas.width; still.height = canvas.height;
      const c = still.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(back, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!busy.has(TUBE)) pipe(c);
      looks.forEach((_, i) => { if (!busy.has(i)) one(c, i); });
      stillKey = k + '|';
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(still, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (busy.has(TUBE)) pipe(g);
    for (const i of busy) if (i !== TUBE && !flying.has(i)) one(g, i);
    for (const j of jobs) if (j.phase === 'pour') {
      const [mx, my] = mouth(j), T = j.to === TUBE ? place.tube : place.spots[j.to];
      const shape = j.to === TUBE ? place.tube : G, unit = j.to === TUBE ? place.tube.unit : G.unitArea;
      const lev = G.levelFor(shape.inner, Math.max(0.02, total((j.to === TUBE ? tube : looks[j.to]).layers) * unit));
      SCENE.stream(g, w, j.name, mx, my, T.x, T.y - lev * w, Math.max(0, (j.t - j.time) / 0.09), Math.min(1, j.t / 0.09));
    }
    for (const j of jobs) one(g, j.from);
    for (const b of bits) { g.globalAlpha = Math.min(1, (b.span - b.life) * 3); g.fillStyle = SCENE.COLOURS[b.name][1]; SCENE.star(g, b.x, b.y, b.r, b.turn); }
    g.globalAlpha = 1;
  }

  function tick(now) {
    const dt = Math.min(0.034, (now - last) / 1000 || 0.016); last = now;
    const more = step(dt); draw(now);
    frame = more ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }

  // ---- buttons ----
  $('spots').addEventListener('click', e => { const b = e.target.closest('button'); if (b) tap(+b.dataset.i); });
  $('undo').onclick = undo; $('again').onclick = restart; $('hint').onclick = hint;
  $('next').onclick = () => open(level.n + 1);
  $('replay').onclick = $('stuckAgain').onclick = restart;
  $('stuckUndo').onclick = () => { $('stuck').close(); undo(); };
  $('won').addEventListener('cancel', e => e.preventDefault());
  $('openLevels').onclick = () => {
    $('grid').innerHTML = LEVELS.map((_, i) => `<button data-n="${i + 1}" class="${save.best[i + 1] ? 'done' : ''}" ${i + 1 === level.n ? 'aria-current="true"' : ''}>${i + 1}</button>`).join('')
      + `<button class="wide" data-n="${Math.max(LEVELS.length + 1, level.n)}">${T.endless}</button>`;
    $('levels').showModal();
  };
  $('grid').onclick = e => { const b = e.target.closest('button'); if (b) open(+b.dataset.n); };
  $('openSettings').onclick = () => $('settings').showModal();
  document.querySelectorAll('[data-close]').forEach(b => { b.onclick = () => b.closest('dialog').close(); });
  $('sound').checked = SOUND.on = save.sound; $('signs').checked = save.signs;
  $('sound').onchange = e => { SOUND.on = save.sound = e.target.checked; store(); SOUND.lift(); };
  $('signs').onchange = e => { save.signs = e.target.checked; store(); stillKey = ''; wake(); };
  addEventListener('keydown', e => { if (!document.querySelector('dialog[open]')) { if (e.key === 'z' || e.key === 'u') undo(); if (e.key === 'h') hint(); } });
  $('langs').onclick = e => { const b = e.target.closest('button'); if (!b) return; save.lang = b.dataset.lang; store(); speak(save.lang); tip(''); refresh(); teach(); $('langs').querySelector('[aria-pressed=true]').focus(); };
  let sized;
  const resized = () => {
    clearTimeout(sized);
    sized = setTimeout(() => {
      if (innerWidth === place.W && innerHeight === place.H) return;
      if (ended && jobs.length) return resized(); // let the last pour land first
      layout(); reset(); teach();
    }, 80);
  };
  addEventListener('resize', resized);

  speak(LANG.TEXT[save.lang] ? save.lang : LANG.guess());
  // Keep the game in place when a new version reloads the page.
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ended ? { n: level.n + 1 } : { n: level.n, state, past });
  const begin = kept => open(kept?.n || save.level, kept?.state ? kept : null);
  hot?.ready ? hot.ready(begin) : begin(hot?.data);
  window.GAME = { get state() { return state; }, get level() { return level.n; }, get busy() { return jobs.length; }, get shown() { return { bottles: looks.map(l => l.layers), tube: tube.layers }; } };
}
