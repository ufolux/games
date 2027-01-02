# 彩砖出逃 / Prism Escape

40 道可重复挑战的滑块谜题。沿积木的轴线拖动，将它送入对应颜色与图形的边缘出口。也可以先挪开挡路的积木，或轻点有畅通出口的积木直接出逃。支持触控、鼠标和键盘方向键、撤销、提示、中英文及本地存档。

40 replayable slide puzzles. Drag a prism on its marked axis and out of a matching gate, slide it aside to clear a path, or tap to dispatch directly if its route is clear. Original vector/CSS art, responsive layouts, gentle feedback, progress and undo saved locally.

Levels are built backwards by inserting bars through their own gates. Reversing this insertion sequence always solves the generated puzzle.

Run `node games/prism-escape/tests/engine.js` for all 40 levels and `CHROME=/tmp/chromium python games/prism-escape/tests/browser.py` with Python Playwright installed for actual touch/mouse regression.
