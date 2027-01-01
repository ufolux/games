# Jade Tower · 玉环叠塔

A relaxing, original cylindrical match-two puzzle. Match identical topmost tiles in separate columns. Drag the tower or use arrow keys / rotate buttons to find a twin. Matching tiles shatter; uncover the tower layer by layer. A hint marks a legal pair, and Shuffle rearranges remaining symbols into a solvable state if necessary. Moves that would strand a lone column are protected against. There are 24 progressively larger levels.

拖动旋转金色环形塔，配对两列顶部图案相同的玉牌。成功配对时玉牌会碎裂并露出下层，直到清空整个塔。提示会找出可以配对的牌，重排可恢复可解状态；游戏会防止只留下孤立的一列。共 24 关。

- Open `game/index.html` directly or host the game directory on any static web server.
- No network dependencies, artwork is painted with Canvas and CSS. Optional synthesized click chimes; no music.
- Progress, language and sound preferences use the unique `jade-tower-v1` local storage key. The timer is informational rather than a deadline.
- Model tests: `node tests/model.test.js`
- Browser tests (Chromium + Python Playwright): `python tests/browser.py`
- Mobile touch tests (flick inertia, cancellation, small screens, matching): `python tests/mobile.py`
