# 鱼鱼环游 / Fish Shuttle
Tap the front fish school at a dock to release it. Fish automatically board matching shuttles; full boats depart and are replaced by the next in the fleet. Unmatched fish circulate in a limited-capacity lagoon. Dispatch order matters: overflow loses the level. Thirty deterministic, solvable levels, with bilingual controls, symbols for color-independent matching, undo, hints, keyboard shortcuts (1–4, H, U), and local progress.

点击最前方的鱼群，让它们自动登上同色小船。船满员后离港，下一班接替；不能登船的小鱼会留在有限容量的环游水道里。合理安排发船顺序，避免堵塞。共30关，支持中英文、颜色对应符号、撤销、提示、键盘快捷键，以及本地进度保存。

Original SVG artwork; no external assets or runtime dependencies. Open `game/index.html` directly or serve the built static site. Tests: `node games/fish-shuttle/tests/logic.js` and `node games/fish-shuttle/tests/browser.js` (Playwright and Chromium required).

Mobile polish: larger touch targets, stable dock layout, drag/cancel-safe taps, optional native haptics, animated departure feedback, and continuous swimming. Compact viewports preserve game access while reduced-motion settings suppress decorative animation. Run `CHROME=/path/to/chromium python games/fish-shuttle/tests/mobile.py` with Playwright installed for mobile touch regression.
