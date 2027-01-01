# 花串物语 / Petal Strings

A bilingual, original garland-making puzzle. Choose the top flower from a feed column, then tap the matching hanging garland. Four flowers finish a garland and reveal its next color order. A limited holding basket lets you park blossoms temporarily. Thirty deterministic levels grow from two feed columns and two hooks to four feed columns and three hooks, with up to six flower colors and a smaller basket.

点击每列最上方的花朵，再点击对应颜色的悬挂花串。每四朵完成一串并揭开下一串的颜色。备用花篮可以暂放花朵，后续再取出。30个确定性关卡、逐步增加花色和花串，减少花篮空位。提示会搜索完成路线，撤销可以回到上一步。语言、关卡及当前进度保存在本地。

All art is original inline SVG and CSS. No network assets or runtime dependencies.

Run the game directly by serving `game/` with a static server. Run `python tests/browser.py` with Python Playwright and Chromium installed to test the actual game entry point.

Run `npm install --no-save jsdom && node tests/play.js` to check all 30 deterministic solutions, hint search, UI events, undo and local persistence without a browser.

Mobile controls: tap a flower and its destination, or drag a blossom directly to a matching garland or the holding basket. Valid targets highlight before release; a canceled gesture makes no move. Phone layouts keep the workbench and hanging strings together, and reduced-motion settings disable decorative motion.

Run `python tests/touch.py` to exercise real touchscreen and mouse drag gestures, cancellation, invalid destinations, tap play, undo and compact mobile layout (set `CHROMIUM` to a custom browser path if needed).
