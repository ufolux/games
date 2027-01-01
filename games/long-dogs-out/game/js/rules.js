// 规则：狗怎么排、前面有没有挡、走掉以后变成什么样。浏览器和 node 都能用
(function (G) {
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], UP = 'URDL', LO = 'urdl'; // 上 右 下 左
  // 关卡文字：小写字母 = 身体，指向前一节；大写 = 头，朝向就是跑的方向；'T' 树；'.' 空草地；'-' 草地外面
  function decode(L) {
    const { w, h } = L, n = w * h, s = L.g, next = new Int32Array(n).fill(-1), back = new Int32Array(n).fill(-1), own = new Int16Array(n).fill(-1), dogs = [];
    for (let i = 0; i < n; i++) { const k = LO.indexOf(s[i]); if (k >= 0) { next[i] = i + DX[k] + DY[k] * w; back[next[i]] = i; } }
    for (let i = 0; i < n; i++) { const d = UP.indexOf(s[i]); if (d < 0) continue; const cells = []; for (let c = i; c >= 0; c = back[c]) cells.push(c); cells.reverse(); const id = dogs.length; cells.forEach(c => own[c] = id); dogs.push({ id, d, cells, wake: 0, gone: false }); }
    (L.z || []).forEach(([c, k]) => dogs[own[c]].wake = k);
    return { w, h, own, dogs, trees: [...s].map((c, i) => c === 'T' ? i : -1).filter(i => i >= 0), lawn: [...s].map(c => c !== '-'), tree: [...s].map(c => c === 'T'), left: dogs.length, out: 0 };
  }
  // 头前面第一个挡路的格子：{gap 前面空几格, c 格子, by 狗的编号或 -1 表示树}；没挡返回 null
  function block(B, dog) {
    const c = dog.cells[dog.cells.length - 1]; let x = c % B.w, y = c / B.w | 0, gap = 0;
    for (;;) { x += DX[dog.d]; y += DY[dog.d]; if (x < 0 || y < 0 || x >= B.w || y >= B.h) return null; const k = y * B.w + x; if (B.own[k] >= 0) return { gap, c: k, by: B.own[k] }; if (B.tree[k]) return { gap, c: k, by: -1 }; gap++; }
  }
  const asleep = (B, d) => d.wake > B.out;
  const free = (B, d) => !d.gone && !asleep(B, d) && !block(B, d);
  function leave(B, d) { d.gone = true; B.left--; B.out++; for (const c of d.cells) B.own[c] = -1; }
  const movable = B => B.dogs.filter(d => free(B, d));
  // 从头走到底：能不能清空，平均每一步要在几只里找一只能走的
  function solve(L, rnd = Math.random) { const B = decode(L); let hard = 0, n = 0, min = 1e9; while (B.left) { const m = movable(B); if (!m.length) return { ok: false, left: B.left }; hard += B.left / m.length; n++; if (B.left > 6) min = Math.min(min, m.length); leave(B, m[rnd() * m.length | 0]); } return { ok: true, hard: hard / n, n, min, first: movable(decode(L)).length }; }
  G.Rules = { DX, DY, UP, LO, decode, block, asleep, free, leave, movable, solve };
})(typeof window === 'undefined' ? module.exports : window);
