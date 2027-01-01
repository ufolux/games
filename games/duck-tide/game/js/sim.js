// 战斗规则：不碰画面和声音，只算位置、人数和输赢。画面从 S 里读数据，从 S.ev 里取事件。
// 坐标：x 向右，z 向屏幕上方。炮船在 z = BOAT_Z，泡沫通道在 0..L，螃蟹从 TOP 往下来。
(function (root) {
'use strict';
const HALF = 8, WIDE = 14, BOAT_Z = -8, MAXN = 11000, MAX_DUCK = 4700, MAX_GOLD = 3600, MAX_CRAB = 5600;
const DUCK = 0, CRAB = 1;
const GC = 0.5, GX0 = -15, GZ0 = -11, GW = 60, GH = 124;      // 找邻居用的格子
const NC = 0.25, NX0 = -14.5, NZ0 = -2, NW = 116;              // 走路用的格子
const FC = 0.25, FX0 = -8, FZ0 = -1.5, FW = 64;                // 泡沫用的格子
const DT = 1 / 30;

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function create(level, seed) {
  const R = rng((seed || 7) * 2654435761 + 11);
  const L = level.len || 13, TOP = L + 25;
  const S = {
    level, L, TOP, HALF, WIDE, BOAT_Z, n: 0, t: 0, tick: 0, ev: [], state: 'play',
    x: new Float32Array(MAXN), z: new Float32Array(MAXN), px: new Float32Array(MAXN), pz: new Float32Array(MAXN),
    vx: new Float32Array(MAXN), vz: new Float32Array(MAXN), cool: new Float32Array(MAXN), age: new Float32Array(MAXN),
    team: new Uint8Array(MAXN), hp: new Uint8Array(MAXN), lane: new Int8Array(MAXN), gold: new Uint8Array(MAXN), ph: new Float32Array(MAXN),
    ducks: 0, crabs: 0, reserve: 0, total: 0, killed: 0, lost: 0, base: 20, baseMax: 20,
    boat: { x: 0, tx: 0, cd: 0.3, kick: 0 }, fire: true, lanes: [], walls: [], gates: [], bosses: [],
    surge: 0, surgeNext: level.surge ? level.surge.first : 1e9, front: TOP
  };

  // ---------- 场地 ----------
  const T = 0.5;
  const specs = level.lanes, free = HALF * 2 - T * (specs.length - 1), sum = specs.reduce((a, l) => a + l.w, 0);
  let cx = -HALF;
  specs.forEach((l, i) => {
    const w = l.w / sum * free, x0 = cx, x1 = cx + w;
    const lane = { i, x0, x1, w, foam: l.foam || 0, open: !l.foam, ox0: x0, ox1: x1 };
    if (l.foam) {
      const n = l.baf == null ? 1 : l.baf;
      let side = l.flip ? 1 : 0;
      const gap = Math.max(1.5, w * 0.36);
      for (let k = 0; k < n; k++) {
        const z = k * (L - 2.2) / Math.max(1, n) + (k ? 0.2 : 0);
        const wall = side ? { x0: x0 + gap, x1, z0: z, z1: z + T } : { x0, x1: x1 - gap, z0: z, z1: z + T };
        S.walls.push({ ...wall, h: 0.95, kind: 1 });
        if (!k) { lane.ox0 = side ? x0 : x1 - gap; lane.ox1 = side ? x0 + gap : x1; }
        side ^= 1;
      }
    }
    lane.gate = { lane: i, x0, x1, z: l.foam ? L - 0.55 : (l.gz || 1.2), mul: l.gate, big: !!l.foam, queue: 0, flash: 0, count: 0, opened: !l.foam };
    S.gates.push(lane.gate); S.lanes.push(lane);
    cx = x1;
    if (i < specs.length - 1) { S.walls.push({ x0: cx, x1: cx + T, z0: -1, z1: L, h: 1.25, kind: 0 }); cx += T; }
  });
  const halfAt = z => z < L ? HALF : z < L + 5 ? HALF + (WIDE - HALF) * (z - L) / 5 : WIDE;

  // ---------- 走路方向：每格记住往哪走离目标最近 ----------
  const NH = Math.ceil((TOP + 4 - NZ0) / NC), block = new Uint8Array(NW * NH);
  for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) {
    const x = NX0 + (i + 0.5) * NC, z = NZ0 + (j + 0.5) * NC;
    let b = Math.abs(x) > halfAt(z) - 0.05 ? 1 : 0;
    for (const w of S.walls) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) b = 1;
    block[j * NW + i] = b;
  }
  const near = new Uint8Array(NW * NH);
  for (let j = 1; j < NH - 1; j++) for (let i = 1; i < NW - 1; i++) { let b = 0; for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) b |= block[(j + a) * NW + i + c]; near[j * NW + i] = b; }
  function field(isGoal, closed) {
    const D = new Float64Array(NW * NH).fill(1e9), heap = [], N8 = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    const push = (d, c) => { let i = heap.length; heap.push([d, c]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; const t = heap[p]; heap[p] = heap[i]; heap[i] = t; i = p; } };
    const pop = () => { const r = heap[0], e = heap.pop(); if (heap.length) { heap[0] = e; let i = 0; for (;;) { let m = i, a = 2 * i + 1; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; a++; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (m === i) break; const t = heap[m]; heap[m] = heap[i]; heap[i] = t; i = m; } } return r; };
    for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) { const c = j * NW + i; if (!block[c] && !closed(i, j) && isGoal(i, j)) { D[c] = 0; push(0, c); } }
    while (heap.length) {
      const [d, c] = pop(); if (d > D[c]) continue; const i = c % NW, j = (c / NW) | 0;
      for (const [a, b, w] of N8) {
        const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= NW || y >= NH) continue; const q = y * NW + x;
        if (block[q] || closed(x, y) || (a && b && (block[j * NW + x] || block[y * NW + i]))) continue;
        const nd = d + w * (near[q] ? 1.8 : 1); if (nd < D[q]) { D[q] = nd; push(nd, q); }
      }
    }
    const fx = new Float32Array(NW * NH), fz = new Float32Array(NW * NH);
    for (let j = 0; j < NH; j++) for (let i = 0; i < NW; i++) {
      const c = j * NW + i; if (D[c] > 1e8) continue; let sx = 0, sz = 0;
      for (const [a, b, w] of N8) { const x = i + a, y = j + b; if (x < 0 || y < 0 || x >= NW || y >= NH) continue; const q = y * NW + x; if (D[q] > 1e8) continue; const g = Math.max(0, D[c] - D[q]) / w; sx += a / w * g * g; sz += b / w * g * g; }
      const m = Math.hypot(sx, sz); if (m > 1e-6) { fx[c] = sx / m; fz[c] = sz / m; }
    }
    return { fx, fz };
  }
  const zOf = j => NZ0 + (j + 0.5) * NC, xOf = i => NX0 + (i + 0.5) * NC;
  const up = field((i, j) => zOf(j) > L + 0.3, () => false);
  const shut = (i, j) => { const z = zOf(j), x = xOf(i); if (z < -1 || z > L + 0.1) return false; for (const l of S.lanes) if (x > l.x0 - 0.01 && x < l.x1 + 0.01) return !l.open; return false; };
  const down = field((i, j) => zOf(j) < -1.2, shut);
  const nav = (x, z) => { const i = ((x - NX0) / NC) | 0, j = ((z - NZ0) / NC) | 0; return i < 0 || i >= NW || j < 0 || j >= NH ? -1 : j * NW + i; };
  const solid = (x, z, t) => {
    if (z < NZ0) return Math.abs(x) > HALF - 0.15;
    const c = nav(x, z); if (c < 0) return true; if (block[c]) return true;
    return t === CRAB && z < L + 0.1 && z > -1 && down.fx[c] === 0 && down.fz[c] === 0;
  };

  // ---------- 泡沫 ----------
  const FH = Math.ceil((L + 1 - FZ0) / FC), foam = new Float32Array(FW * FH);
  S.foam = foam; S.foamW = FW; S.foamH = FH; S.foamC = FC; S.foamX0 = FX0; S.foamZ0 = FZ0; S.foamDirty = true;
  for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) {
    const x = FX0 + (i + 0.5) * FC, z = FZ0 + (j + 0.5) * FC;
    for (const l of S.lanes) if (l.foam && x > l.x0 && x < l.x1 && z > 0.05 && z < l.gate.z - 0.3) {
      let b = 0; for (const w of S.walls) if (x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1) b = 1;
      foam[j * FW + i] = b ? 0 : 1;
    }
  }
  const foam0 = foam.slice();
  // 门开一阵子以后，泡沫重新涨满，把通道里的鸭子一起推出门
  function regrow(l) {
    const g = l.gate; l.grow = 1; g.opened = false; g.left = 0;
    for (let i = S.n - 1; i >= 0; i--) if (!S.team[i] && S.lane[i] === l.i && S.z[i] > 0 && S.z[i] < g.z && S.x[i] > l.x0 && S.x[i] < l.x1) { g.queue += g.mul; g.count++; g.flash = 1; kill(i); }
    ev('grow', (l.x0 + l.x1) / 2, g.z * 0.5, 0);
  }
  const foamAt = (x, z) => { const i = ((x - FX0) / FC) | 0, j = ((z - FZ0) / FC) | 0; return x < FX0 || z < FZ0 || i >= FW || j >= FH ? 0 : foam[j * FW + i]; };
  S.foamAt = foamAt;

  // ---------- 增减单位 ----------
  const tough = level.tough || 1; // 每只螃蟹平均要挨几下
  function add(team, x, z, lane, gold) {
    if (S.n >= MAXN) return -1; const i = S.n++;
    S.x[i] = S.px[i] = x; S.z[i] = S.pz[i] = z; S.vx[i] = S.vz[i] = 0; S.team[i] = team; S.hp[i] = team ? (tough | 0) + (R() < tough % 1 ? 1 : 0) : gold ? 2 : 1;
    S.cool[i] = R() * 0.2; S.age[i] = 0; S.lane[i] = lane; S.gold[i] = gold ? 1 : 0; S.ph[i] = R();
    if (team) S.crabs++; else S.ducks++; return i;
  }
  const A = [S.x, S.z, S.px, S.pz, S.vx, S.vz, S.cool, S.age, S.team, S.hp, S.lane, S.gold, S.ph];
  function kill(i) { if (S.team[i]) S.crabs--; else S.ducks--; const e = --S.n; if (i !== e) for (const a of A) a[i] = a[e]; }
  const ev = (k, x, z, n) => { if (S.ev.length < 400) S.ev.push({ k, x, z, n }); };

  // 开局先铺好一片螃蟹
  S.total = S.reserve = level.crabs;
  const SP = 0.43; let zz = L + (level.gap == null ? 5 : level.gap), row = 0;
  for (; zz < TOP && S.reserve > 0 && S.crabs < MAX_CRAB - 300; zz += SP * 0.87, row++) {
    const h = halfAt(zz) - 0.35, bend = 3.2;
    for (let x = -h + (row & 1 ? SP / 2 : 0); x < h && S.reserve > 0; x += SP) {
      const z = zz + bend * (x / WIDE) * (x / WIDE);
      if (z < TOP) { add(CRAB, x + (R() - 0.5) * 0.06, z + (R() - 0.5) * 0.06, -1, 0); S.reserve--; }
    }
  }
  for (const i of Array(S.n).keys()) S.age[i] = 1;
  const bossPlan = (level.boss || []).map(b => ({ ...b }));
  bossPlan.forEach(b => S.total += 0 * b.hp);

  // ---------- 一步 ----------
  const head = new Int32Array(GW * GH), next = new Int32Array(MAXN), cntD = new Uint8Array(GW * GH), cntC = new Uint8Array(GW * GH);
  const cell = (x, z) => { let i = ((x - GX0) / GC) | 0, j = ((z - GZ0) / GC) | 0; if (i < 1) i = 1; if (i > GW - 2) i = GW - 2; if (j < 1) j = 1; if (j > GH - 2) j = GH - 2; return j * GW + i; };
  const dead = new Uint8Array(MAXN);
  // 鸭子追螃蟹用的粗格子：每格记住离最近的螃蟹有几步、往哪走
  const HW = 29, HH = Math.ceil(TOP + 2), hunt = new Int16Array(HW * HH), hq = new Int32Array(HW * HH), hx = new Int8Array(HW * HH), hz = new Int8Array(HW * HH), hb = new Uint8Array(HW * HH);
  for (let j = 0; j < HH; j++) for (let i = 0; i < HW; i++) hb[j * HW + i] = solid(i - 14, j + 0.5, CRAB) ? 1 : 0;
  function makeHunt() {
    hunt.fill(-1); let a = 0, e = 0;
    for (let i = 0; i < S.n; i++) if (S.team[i] && S.z[i] > 0) { const c = Math.min(HH - 1, S.z[i] | 0) * HW + Math.max(0, Math.min(HW - 1, Math.round(S.x[i]) + 14)); if (hunt[c] < 0) { hunt[c] = 0; hx[c] = hz[c] = 0; hq[e++] = c; } }
    for (const B of S.bosses) if (B.z > 0) { const c = Math.min(HH - 1, B.z | 0) * HW + Math.max(0, Math.min(HW - 1, Math.round(B.x) + 14)); if (hunt[c] < 0) { hunt[c] = 0; hx[c] = hz[c] = 0; hq[e++] = c; } }
    S.hunting = e > 0;
    while (a < e) { const c = hq[a++], i = c % HW, j = (c / HW) | 0; for (let k = 0; k < 4; k++) { const u = i + (k === 0 ? 1 : k === 1 ? -1 : 0), v = j + (k === 2 ? 1 : k === 3 ? -1 : 0); if (u < 0 || v < 0 || u >= HW || v >= HH) continue; const q = v * HW + u; if (hunt[q] >= 0 || hb[q]) continue; hunt[q] = hunt[c] + 1; hx[q] = i - u; hz[q] = j - v; hq[e++] = q; } }
  }
  const DS = level.duckSpeed || 4.6, CS = level.crabSpeed || 1.4, CA = level.crabAtk || 0.42, DA = 0.34;

  // 场上鸭子有上限。粉门只能用到 MAX_GOLD，剩下的名额留给绿门和炮船，免得中路补不上
  function emit(g) {
    if (g.queue <= 0) return; const l = S.lanes[g.lane], most = g.big ? MAX_GOLD : MAX_DUCK - 100; let tries = Math.min(g.queue, g.big ? 60 : 24);
    const depth = g.big ? Math.min(5.5, 1.5 + g.queue / 160) : 1.5;
    while (tries-- > 0 && g.queue > 0 && S.ducks < most) {
      const z = g.z + 0.25 + R() * depth, spread = g.big ? Math.max(0, z - L) * 1.0 : 0;
      const x = l.x0 + 0.25 + R() * (l.w - 0.5) + (R() - 0.5) * 2 * spread; if (Math.abs(x) > halfAt(z) - 0.3) continue;
      const c = cell(x, z); if (cntD[c] + cntC[c] > (g.big ? 4 : 3) || solid(x, z, DUCK)) continue;
      const i = add(DUCK, x, z, g.lane, g.big); if (i < 0) break; cntD[c]++; S.vz[i] = g.big ? DS * 1.5 : DS; g.queue--;
    }
    if (S.ducks >= most && g.queue > 6000) g.queue = 6000;
  }

  S.step = function () {
    if (S.state !== 'play') { S.tick++; }
    S.t += DT; S.tick++; const over = S.state !== 'play';
    const { x, z, px, pz, vx, vz, cool, age, team, hp, lane } = S, b = S.boat;

    // 涨潮
    if (level.surge && !over) {
      if (S.t > S.surgeNext - 2 && !S.warned) { S.warned = true; ev('warn', 0, 0, 0); }
      if (S.t > S.surgeNext) { S.surge = level.surge.dur; S.surgeNext = S.t + level.surge.every; S.warned = false; ev('surge', 0, 0, 0); }
      S.surge = Math.max(0, S.surge - DT);
    }
    const rush = S.surge > 0 ? 1.55 : 1;

    // 炮船
    const d = b.tx - b.x; b.x += Math.max(-26 * DT, Math.min(26 * DT, d)); b.kick = Math.max(0, b.kick - DT * 6); b.cd -= DT;
    if (!over && S.fire && b.cd <= 0) {
      b.cd = level.rate || 0.36; b.kick = 1;
      let li = 0; for (const l of S.lanes) if (b.x > l.x0 - 0.25) li = l.i;
      for (let k = -1; k < 2; k++) if (S.ducks < MAX_DUCK) { const i = add(DUCK, Math.max(-7.6, Math.min(7.6, b.x + k * 0.46)), BOAT_Z + 1.5 + (k ? 0 : 0.2), li, 0); if (i >= 0) vz[i] = DS * 1.6; }
      ev('shot', b.x, BOAT_Z + 1.6, 0);
    }

    // 螃蟹补上来
    if (S.reserve > 0 && !over) {
      let tries = 140; while (tries-- && S.reserve > 0 && S.crabs < MAX_CRAB) {
        const sx = (R() * 2 - 1) * (WIDE - 0.4), sz = TOP - R() * 1.6, c = cell(sx, sz);
        if (cntC[c] + cntD[c] > 1) continue; cntC[c]++; const i = add(CRAB, sx, sz, -1, 0); if (i >= 0) { vz[i] = -CS; S.reserve--; }
      }
    }
    while (bossPlan.length && !over && S.killed >= bossPlan[0].at * level.crabs) {
      const p = bossPlan.shift(), B = { x: p.x || 0, z: Math.min(TOP - 3, L + 15), hp: p.hp, max: p.hp, cool: 0, r: 1.25, hit: 0, ph: R(), age: 0 };
      B.px = B.x; B.pz = B.z; S.bosses.push(B); ev('boss', B.x, B.z, p.hp);
    }

    // 分格
    head.fill(-1); cntD.fill(0); cntC.fill(0);
    for (let i = 0; i < S.n; i++) { const c = cell(x[i], z[i]); next[i] = head[c]; head[c] = i; if (team[i]) cntC[c]++; else cntD[c]++; }

    if (S.tick % 8 === 1) makeHunt();
    S.frenzy = S.ducks > 800 && S.ducks > S.crabs * 1.3;
    let front = TOP; const n = S.n; dead.fill(0, 0, n);
    for (let i = 0; i < n; i++) {
      if (dead[i]) continue;
      const t = team[i], X = x[i], Z = z[i], c = cell(X, Z); px[i] = X; pz[i] = Z; age[i] += DT; cool[i] -= DT;
      if (t && Z < front) front = Z;
      // 附近有没有敌人
      const E = t ? cntD : cntC; let foe = E[c] + E[c - 1] + E[c + 1] + E[c - GW] + E[c + GW] + E[c - GW - 1] + E[c - GW + 1] + E[c + GW - 1] + E[c + GW + 1];
      // 想往哪走
      let dx = 0, dz = t ? -1 : 1, sp = t ? CS * rush : DS;
      const k = nav(X, Z);
      if (t) {
        if (Z < -1) { dx = (b.x - X) * 0.25; if (dx > 0.8) dx = 0.8; if (dx < -0.8) dx = -0.8; sp *= 1.5; }
        else if (k >= 0 && (down.fx[k] || down.fz[k])) {
          dx = down.fx[k]; dz = down.fz[k];
          if (Z > L + 6) { dx *= 0.5; dz = -1; }
        }
      } else if (Z < -1) {
        const l = S.lanes[lane[i]]; if (Z > -4.5) { const a = l.ox0 + 0.35, e = l.ox1 - 0.35; if (X < a) dx = Math.min(1.2, (a - X) * 1.6); else if (X > e) dx = Math.max(-1.2, (e - X) * 1.6); }
      } else if (lane[i] !== -2 && Z < L + 1 && k >= 0 && Z < L + 0.3 && (up.fx[k] || up.fz[k])) { dx = up.fx[k]; dz = up.fz[k]; }
      else if (S.hunting && Z > 0 && age[i] > 0.5) {
        lane[i] = -2; const c2 = Math.min(HH - 1, Z | 0) * HW + Math.max(0, Math.min(HW - 1, Math.round(X) + 14)), d2 = hunt[c2];
        if (d2 > 3) { dx = hx[c2] + (S.ph[i] - 0.5) * 0.8; dz = hz[c2] || (Z < L + 1 ? 0.3 : 0); } else if (d2 > 0) { dx = hx[c2] + (S.ph[i] - 0.5) * 0.3; dz = hz[c2]; } else { dx = (S.ph[i] - 0.5) * 0.5; dz = foe ? (vz[i] < -0.5 ? -1 : 1) : 1; if (d2 < 0) dz = Z < L + 1 ? 1 : dz; }
      }
      else if (Z > TOP - 5) { dz = 0; sp *= 0.4; dx = S.ph[i] - 0.5; }
      else { dx = (S.ph[i] - 0.5) * 0.5 + X * 0.012; if (age[i] < 1.2 && S.gold[i]) sp *= 1.5; }
      const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m;
      if (foe) sp *= t ? 0.45 : 0.55;
      // 前面太挤就慢下来
      const ac = cell(X + dx * 0.55, Z + dz * 0.55), dens = cntD[ac] + cntC[ac]; if (ac !== c && dens > 2) sp *= dens > 3 ? 0.12 : 0.5;
      // 泡沫挡路就挖
      if (!t && Z > -1 && Z < L) {
        const ax = X + dx * 0.32, az = Z + dz * 0.32, f = foamAt(ax, az);
        if (f > 0.3) {
          sp *= 0.06; const H = S.lanes[lane[i]] ? S.lanes[lane[i]].foam : 1, rate = DT / Math.max(0.2, H);
          const ci = ((ax - FX0) / FC) | 0, cj = ((az - FZ0) / FC) | 0;
          for (let a = -2; a < 3; a++) for (let e = -2; e < 3; e++) { const q = a * a + e * e; if (q > 5) continue; const fi = ci + e, fj = cj + a; if (fi < 0 || fj < 0 || fi >= FW || fj >= FH) continue; const o = fj * FW + fi; if (foam[o] > 0) { foam[o] = Math.max(0, foam[o] - rate * (q ? 0.55 : 1)); } }
          S.foamDirty = true; if (R() < 0.05) ev('dig', ax, az, 0);
        } else if (f > 0.02) { const o = (((az - FZ0) / FC) | 0) * FW + (((ax - FX0) / FC) | 0); foam[o] = Math.max(0, foam[o] - DT * 2); S.foamDirty = true; }
      }
      const ease = 0.3; vx[i] += (dx * sp - vx[i]) * ease; vz[i] += (dz * sp - vz[i]) * ease;
      // 互相挤开，顺便找最近的敌人
      let sx = 0, sz = 0, best = -1, bd = 0.42; const own = t ? 0.43 : 0.38, scan = foe || (i + S.tick) % 3 === 0;
      if (scan) for (let a = -GW; a <= GW; a += GW) for (let e = -1; e < 2; e++) for (let j = head[c + a + e]; j >= 0; j = next[j]) {
        if (j === i) continue; const ex = X - x[j], ez = Z - z[j], q = ex * ex + ez * ez;
        if (team[j] === t) { if (q < own * own) { const r = Math.sqrt(q) || 0.01, p = (own - r) / r * 0.24; sx += ex * p; sz += ez * p; if (r < 0.02) { sx += (R() - 0.5) * 0.1; sz += (R() - 0.5) * 0.1; } } }
        else { if (!dead[j] && q < bd) { bd = q; best = j; } if (q < 0.17) { const r = Math.sqrt(q) || 0.01, p = (0.41 - r) / r * 0.3; sx += ex * p; sz += ez * p; } }
      }
      if (!foe) { sx *= 2; sz *= 2; }
      const lim = 0.13; sx = Math.max(-lim, Math.min(lim, sx)); sz = Math.max(-lim, Math.min(lim, sz));
      let nx = X + vx[i] * DT + sx, nz = Z + vz[i] * DT + sz;
      if (solid(nx, Z, t)) { nx = X; vx[i] *= 0.3; } if (solid(nx, nz, t)) { nz = Z; vz[i] *= 0.3; }
      if (!t && nz > TOP) nz = TOP;
      x[i] = nx; z[i] = nz;
      // 过门
      if (!t && Z < L) for (const g of S.gates) if (Z < g.z && nz >= g.z && nx > g.x0 - 0.2 && nx < g.x1 + 0.2 && !over) {
        g.queue += g.mul - 1; g.count++; g.flash = 1; if (!g.opened) { g.opened = true; g.left = g.hold = level.hold || 3.5; ev('open', (g.x0 + g.x1) / 2, g.z, g.mul); } ev('gate', nx, g.z, g.mul);
        if (g.big) { S.gold[i] = 1; hp[i] = 2; vz[i] = DS * 1.5; }
      }
      // 打架
      if (best >= 0 && cool[i] <= 0) { cool[i] = (t ? CA / (S.surge > 0 ? 1.25 : 1) : S.frenzy ? DA * 0.5 : DA) * (0.8 + 0.4 * R()); if (--hp[best] <= 0) { dead[best] = 1; ev(t ? 'duck' : 'crab', x[best], z[best], 0); if (t) S.lost++; else S.killed++; } }
      for (const B of S.bosses) { const ex = X - B.x, ez = Z - B.z, q = ex * ex + ez * ez, rr = B.r + 0.15; if (q < rr * rr) { const r = Math.sqrt(q) || 0.01; x[i] += ex / r * (rr - r) * 0.4; z[i] += ez / r * (rr - r) * 0.4; if (solid(x[i], z[i], t)) { x[i] = nx; z[i] = nz; } } if (!t && q < (rr + 0.3) * (rr + 0.3) && cool[i] <= 0) { cool[i] = DA; B.hp--; B.hit = 1; if (R() < 0.15) ev('bosshit', X, Z, 0); } }
      // 螃蟹冲到炮船
      if (t && nz < BOAT_Z + 0.9 && !dead[i]) { dead[i] = 1; S.killed++; if (!over) { S.base--; ev('leak', nx, nz, 0); } }
    }
    // 大螃蟹
    for (const B of S.bosses) {
      B.px = B.x; B.pz = B.z; B.age += DT; B.hit = Math.max(0, B.hit - DT * 5); B.cool -= DT; const k = nav(B.x, B.z); let dx = 0, dz = -1;
      if (B.z < -1) { dx = Math.max(-0.7, Math.min(0.7, (b.x - B.x) * 0.3)); } else if (k >= 0 && B.z < L + 7 && (down.fx[k] || down.fz[k])) { dx = down.fx[k]; dz = down.fz[k]; }
      let crowd = 0; const c = cell(B.x, B.z); for (let a = -3; a < 4; a++) for (let e = -3; e < 4; e++) { const q = c + a * GW + e; if (q >= 0 && q < cntD.length) crowd += cntD[q]; }
      const sp = CS * 0.62 * rush * (crowd > 6 ? 0.45 : 1); let nx = B.x + dx * sp * DT, nz = B.z + dz * sp * DT;
      const w = B.z < L + 1 && B.z > -1.5 ? 0.9 : 0.6; if (solid(nx - w, B.z, CRAB) || solid(nx + w, B.z, CRAB)) { nx = B.x + (solid(B.x - w, B.z, CRAB) ? 0.02 : solid(B.x + w, B.z, CRAB) ? -0.02 : 0); }
      B.x = nx; B.z = nz; if (B.z < front) front = B.z;
      if (B.cool <= 0 && crowd) { B.cool = 0.5; let left = 7; for (let i = 0; i < n && left; i++) if (!team[i] && !dead[i]) { const ex = x[i] - B.x, ez = z[i] - B.z; if (ex * ex + ez * ez < (B.r + 0.75) * (B.r + 0.75)) { dead[i] = 1; S.lost++; left--; ev('duck', x[i], z[i], 0); } } if (left < 7) ev('smash', B.x, B.z, 0); }
      if (B.z < BOAT_Z + 1.4 && !over) { S.base = 0; B.hp = 0; ev('leak', B.x, B.z, 0); }
      if (B.hp <= 0) ev('bossdie', B.x, B.z, B.max);
    }
    S.bosses = S.bosses.filter(B => B.hp > 0);
    for (let i = n - 1; i >= 0; i--) if (dead[i]) kill(i);
    for (const l of S.lanes) if (l.foam) {
      if (l.gate.opened && level.hold !== 0) { l.gate.left -= DT; if (l.gate.left <= 0 && !over) regrow(l); }
      if (l.grow > 0) { l.grow -= DT / 1.1; for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const x = FX0 + (i + 0.5) * FC; if (x > l.x0 && x < l.x1) { const o = j * FW + i; if (foam[o] < foam0[o]) foam[o] = Math.min(foam0[o], foam[o] + DT / 1.0); } } S.foamDirty = true; }
    }
    for (const g of S.gates) { emit(g); g.flash = Math.max(0, g.flash - DT * 4); }
    S.front = front;
    if (!over) {
      if (S.base <= 0) { S.base = 0; S.state = 'lose'; ev('lose', 0, 0, 0); }
      else if (!S.reserve && !S.crabs && !S.bosses.length && !bossPlan.length) { S.state = 'win'; ev('win', 0, 0, 0); }
    }
  };
  S.left = () => S.reserve + S.crabs;
  S.openFront = l => { // 这条通道里（含门口上方一点）螃蟹走到哪了
    let f = TOP; for (let i = 0; i < S.n; i++) if (S.team[i] && S.x[i] > l.x0 - 0.5 && S.x[i] < l.x1 + 0.5 && S.z[i] < f) f = S.z[i];
    for (const B of S.bosses) if (B.x > l.x0 - 0.5 && B.x < l.x1 + 0.5 && B.z < f) f = B.z; return f;
  };
  S.DT = DT; return S;
}
root.DuckSim = { create, rng, DUCK, CRAB, DT, HALF, WIDE, BOAT_Z };
})(typeof globalThis !== 'undefined' ? globalThis : this);
