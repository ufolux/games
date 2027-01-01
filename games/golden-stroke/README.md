# 一笔成金 / Golden Stroke

用一笔描过木刻图案的每条边，不能重复描线。可点击圆点或拖动手指经过相邻圆点；交叉但没有圆点的刻痕不相连。12 个原创欧拉路径图案。撤销、重来、提示、关卡选择及进度保存，支持中英切换。

Trace each engraved groove once, in one continuous path. Tap dots or drag between them. Crossings without a dot are not junctions. Twelve original Euler-trail patterns, with undo, restart, path-aware hints, level selection, and local progress. English and Chinese.

Static, dependency-free runtime. All art is original CSS/SVG. No external resources or audio.

Serve the repository over HTTP or serve the portfolio output from `sh scripts/build-site.sh`.

Browser regression: `node games/golden-stroke/tests/browser.cjs` (requires Playwright and Chromium).
