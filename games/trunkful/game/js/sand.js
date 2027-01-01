// 沙子：一格一粒。col 是颜色（0 是空），sh 是这一粒的明暗，跟着沙粒走
(function (G) {
  const W = 120, H = 72;
  function create(pic, seed) {
    const col = Uint8Array.from(pic.col), sh = Uint8Array.from(pic.sh); let s = (seed * 2654435761 >>> 0) || 1, live = true, left = 0; for (const c of col) if (c) left++;
    const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; };
    const S = { W, H, col, sh, rnd,
      get left() { return left; }, get live() { return live; }, wake() { live = true; },
      step() { // 从下往上扫一遍，悬空的往下掉，撑不住的往两边滑
        if (!live) return false; let moved = false, bits = rnd(), n = 0; const ltr = bits & 1;
        for (let y = H - 2; y >= 0; y--) { const o = y * W;
          for (let k = 0; k < W; k++) { const x = ltr ? k : W - 1 - k, i = o + x, c = col[i]; if (!c) continue; let j = i + W;
            if (col[j]) { if (++n > 30) { bits = rnd(); n = 0; } const a = bits >> n & 1 ? 1 : -1; let q = x + a; if (q >= 0 && q < W && !col[j + a] && !col[i + a]) j += a; else { q = x - a; if (q >= 0 && q < W && !col[j - a] && !col[i - a]) j -= a; else continue; } }
            col[j] = c; sh[j] = sh[i]; col[i] = 0; moved = true; } }
        live = moved; return moved;
      },
      suck(x, c, max) { // 鼻子在第 x 列，吸走底下几层里同色的沙
        let got = 0; for (let r = 0; r < 3; r++) for (let d = 0; d < 7; d++) { if (got >= max) { live = true; left -= got; return got; } const q = x + (d & 1 ? -(d + 1 >> 1) : d >> 1); if (q < 0 || q >= W) continue; const i = (H - 1 - r) * W + q; if (col[i] === c) { col[i] = 0; got++; } }
        if (got) { live = true; left -= got; } return got;
      },
      last(c, n) { // 只差几粒时，不管埋在哪都吸得到，从最低的拿起
        let got = 0; for (let i = W * H - 1; i >= 0 && got < n; i--) if (col[i] === c) { col[i] = 0; got++; } if (got) { live = true; left -= got; } return got;
      },
      reach(K) { // 每种颜色有多容易够到：越靠底分越高
        const a = new Float64Array(K + 1); for (let y = H - 1; y >= 0; y--) { const w = Math.exp(-(H - 1 - y) / 5); if (w < .002) break; for (let x = 0; x < W; x++) { const c = col[y * W + x]; if (c) a[c] += w; } } return a;
      },
      turn(want, n) { // 翻沙：把想要的颜色和底下的沙对调，want 是颜色清单
        const src = []; for (let y = H - 4; y >= 0; y--) for (let x = 0; x < W; x++) { const i = y * W + x; if (want.includes(col[i])) src.push(i); } let done = 0;
        const swap = (i, j) => { const c = col[i], m = sh[i]; col[i] = col[j]; sh[i] = sh[j]; col[j] = c; sh[j] = m; done++; };
        for (const c of want) { const k = src.findIndex(i => col[i] === c); if (k < 0) continue; const i = src[k]; for (let r = 0; r < 3; r++) { const j = (H - 1 - r) * W + i % W; if (col[j] && !want.includes(col[j])) { src.splice(k, 1); swap(i, j); break; } } } // 每种颜色至少保证有一粒到底
        for (let t = 0; t < n * 6 && src.length && done < n; t++) { const j = (H - 1 - rnd() % 3) * W + rnd() % W; if (!col[j] || want.includes(col[j])) continue; swap(src.splice(rnd() % Math.min(src.length, n * 2), 1)[0], j); }
        live = true; return done;
      } };
    return S;
  }
  G.Sand = { create, W, H };
})(typeof window === 'undefined' ? module.exports : window);
