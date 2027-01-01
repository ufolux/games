// 关卡表。lanes 从左到右：foam 是泡沫硬度（没有就是通的，螃蟹也能走），baf 是挡板数，gate 是倍数。
(function (root) {
'use strict';
const o = (w, gate) => ({ w, gate });
const f = (w, gate, foam, baf, flip) => ({ w, gate, foam, baf, flip });
root.DuckLevels = [
  // 一、认识倍增门
  { tough: 1.3, crabAtk: 0.25, crabs: 1000, len: 11, gap: 9, crabSpeed: 1.1, lanes: [o(5, 10), f(5, 50, 0.75, 1)] },
  { tough: 1.5, crabAtk: 0.25, crabs: 1600, len: 12, gap: 8, crabSpeed: 1.2, lanes: [f(5, 50, 1, 1, 1), o(5, 10), f(5, 50, 1, 1)] },
  { tough: 1.8, crabAtk: 0.25, crabs: 3000, len: 12, gap: 7, crabSpeed: 1.25, lanes: [f(5, 50, 1, 2, 1), o(5, 15), f(5, 99, 1.5, 2)] },
  { tough: 2.2, crabAtk: 0.25, crabs: 5000, len: 13, gap: 6, crabSpeed: 1.3, lanes: [f(5, 99, 1.5, 2), o(5, 20), f(6, 199, 1.8, 3, 1)] },
  // 二、贪不贪 ×999
  { tough: 2.5, crabAtk: 0.25, crabs: 7000, len: 13, gap: 6, lanes: [f(5, 99, 1.7, 2), o(4.5, 20), f(6, 999, 2.2, 4, 1)] },
  { tough: 2.8, crabAtk: 0.25, crabs: 8000, len: 13, gap: 5, lanes: [o(4.5, 20), f(5, 99, 2, 3), f(6, 999, 2.5, 4)] },
  { tough: 3, crabAtk: 0.25, crabs: 9000, len: 14, gap: 5, lanes: [f(6, 499, 2.2, 3), f(5, 99, 2, 3, 1), o(4.5, 20)] },
  { tough: 3.2, crabAtk: 0.25, crabs: 10000, len: 14, gap: 4, lanes: [f(6, 999, 2.7, 5), o(5, 20), f(5, 99, 2.2, 3, 1)] },
  // 三、大螃蟹
  { tough: 2.8, crabAtk: 0.25, crabs: 8000, len: 13, gap: 5, lanes: [f(5, 99, 1.8, 2), o(5, 20), f(6, 499, 2.2, 3, 1)], boss: [{ at: .12, hp: 250 }] },
  { tough: 3, crabAtk: 0.25, crabs: 9000, len: 13, gap: 5, lanes: [f(5, 99, 2, 3, 1), f(6, 499, 2.4, 4), o(5, 20)], boss: [{ at: .1, hp: 300 }, { at: .4, hp: 400, x: 5 }] },
  { tough: 3.2, crabAtk: 0.25, crabs: 10000, len: 14, gap: 5, lanes: [o(5, 20), f(6, 999, 2.5, 4), f(5, 99, 2.1, 3)], boss: [{ at: .08, hp: 350 }, { at: .3, hp: 400, x: -6 }] },
  { tough: 3.4, crabAtk: 0.25, crabs: 11000, len: 14, gap: 4, lanes: [f(6, 999, 2.7, 5), o(5, 25), f(5, 99, 2.2, 3, 1)], boss: [{ at: .06, hp: 400, x: 4 }, { at: .25, hp: 600, x: -4 }] },
  // 四、涨潮
  { tough: 3, crabAtk: 0.25, crabs: 9000, len: 13, gap: 6, lanes: [f(5, 99, 2, 2), o(5, 20), f(6, 499, 2.2, 4, 1)], surge: { first: 9, every: 15, dur: 4 } },
  { tough: 3.1, crabAtk: 0.25, crabs: 10000, len: 14, gap: 5, lanes: [f(5, 99, 2.1, 3), f(6, 999, 2.5, 4, 1), o(5, 20)], surge: { first: 8, every: 14, dur: 4 } },
  { tough: 3.4, crabAtk: 0.25, crabs: 11000, len: 14, gap: 5, lanes: [f(6, 999, 2.7, 5), o(5, 25), f(5, 99, 2.2, 3, 1)], surge: { first: 8, every: 13, dur: 5 } },
  { tough: 3.5, crabAtk: 0.25, crabs: 12000, len: 14, gap: 5, lanes: [o(5, 25), f(5, 99, 2.2, 3), f(6, 999, 2.7, 5)], surge: { first: 7, every: 13, dur: 5 }, boss: [{ at: .15, hp: 500 }] },
  // 五、两边都要守
  { tough: 2.1, crabAtk: 0.25, crabs: 9000, len: 13, gap: 10, crabSpeed: 1.3, lanes: [o(4, 20), f(6, 199, 2, 2), o(4, 20)] },
  { tough: 2.7, crabAtk: 0.25, crabs: 11000, len: 14, gap: 9, crabSpeed: 1.3, lanes: [o(4, 25), f(5, 99, 2, 2), o(4, 25), f(5, 999, 2.7, 4, 1)] },
  { tough: 2.9, crabAtk: 0.25, crabs: 12000, len: 14, gap: 9, crabSpeed: 1.35, lanes: [f(5, 99, 2.1, 3), o(4, 25), f(5.5, 999, 2.7, 4), o(4, 25)], boss: [{ at: .12, hp: 400, x: -3 }] },
  { tough: 2.7, crabAtk: 0.25, crabs: 15000, len: 14, gap: 10, crabSpeed: 1.35, lanes: [o(4, 25), f(4.5, 99, 2.1, 3), f(5.5, 999, 2.8, 5, 1), o(4, 25)], surge: { first: 16, every: 15, dur: 4 }, boss: [{ at: .1, hp: 400, x: 7 }, { at: .35, hp: 700, x: -7 }] }
];
})(typeof globalThis !== 'undefined' ? globalThis : this);
