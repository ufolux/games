# 数字花园 / Number Bloom

A bilingual number-merge puzzle with a 7 × 9 field, 18 challenge stages, and an unlimited endless mode. Tap a group of equal, edge-connected tiles to double the tapped tile; the others disappear and new tiles fall into the holes. Larger clusters give more score. Stage goals alternate between tile and score challenges. Hint, shuffle, and undo are limited, and both mode sessions, high scores, and language are stored locally.

点击至少两个边缘相邻的同值数字；点击的数字翻倍，其余消失，新数字从上方落下。18 个关卡交替考验数字与得分目标，另有无尽模式。语言、纪录和进行中的游戏保存在本机。

No runtime dependencies, no external assets. Serve the repo with a static web server and open `games/number-bloom/game/index.html`, or run `sh scripts/build-site.sh` from the repo root.

Tests:
- `node games/number-bloom/tests/engine.test.js` tests adjacency, merging, gravity, tools, goals, and sampled levels.
- `python games/number-bloom/tests/browser.py` tests interaction, persistence, bilingual switching and responsive layout in Chromium.

- `python games/number-bloom/tests/touch.py` checks four phone viewports, pointer-down group preview, cancelled gestures, rapid consecutive merges, and persistence with full animations.
