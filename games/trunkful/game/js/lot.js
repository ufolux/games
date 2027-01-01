// 空地：小象占一块长方形，朝一个方向；前面一路没别人就能走出去
(function (G) {
  const SIZE = [{ w: 2, l: 3, cap: 1 }, { w: 3, l: 4, cap: 2 }, { w: 4, l: 5, cap: 3.5 }], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // 0 上 1 右 2 下 3 左
  const box = (k, d) => d % 2 ? [SIZE[k].l, SIZE[k].w] : [SIZE[k].w, SIZE[k].l];
  // 关卡写法：每只五个字：x y 大小 方向 颜色，都是 36 进制一位
  const decode = s => { const a = []; for (let i = 0; i < s.length; i += 5) { const [x, y, k, d, c] = [...s.slice(i, i + 5)].map(q => parseInt(q, 36)), [w, h] = box(k, d); a.push({ id: a.length, x, y, k, d, c, w, h, gone: false }); } const x0 = Math.min(...a.map(e => e.x)), y0 = Math.min(...a.map(e => e.y)); a.forEach(e => { e.x -= x0; e.y -= y0; }); return { w: Math.max(...a.map(e => e.x + e.w)), h: Math.max(...a.map(e => e.y + e.h)), all: a }; };
  const encode = a => a.map(e => [e.x, e.y, e.k, e.d, e.c].map(v => v.toString(36)).join('')).join('');
  function block(L, e) { // 前面最近的一只和空几格；没挡返回 null
    let best = null; for (const o of L.all) { if (o === e || o.gone) continue; let g; if (e.d % 2) { if (o.y >= e.y + e.h || o.y + o.h <= e.y) continue; g = e.d === 1 ? o.x - e.x - e.w : e.x - o.x - o.w; } else { if (o.x >= e.x + e.w || o.x + o.w <= e.x) continue; g = e.d === 2 ? o.y - e.y - e.h : e.y - o.y - o.h; } if (g >= 0 && (!best || g < best.gap)) best = { by: o, gap: g }; } return best;
  }
  G.Lot = { SIZE, DX, DY, box, decode, encode, block, free: L => L.all.filter(e => !e.gone && !block(L, e)) };
})(typeof window === 'undefined' ? module.exports : window);
