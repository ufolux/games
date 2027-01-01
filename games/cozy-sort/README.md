# 房间收纳 / Cozy Sort
A bilingual, original room-sorting puzzle with 30 seeded levels, six palettes and 20 vector-drawn objects.
点击订单指定物品；未指定的物品进入七格暂存盒。完成三个订单后，下组订单自动领取暂存中的对应物品。盒满失败。撤销、提示、重排各有次数限制。关卡进度、语言与当前房间保存在本机。
Tap requested objects to complete three orders. Other items enter a seven-slot holding tray; the next orders automatically collect matching held items. Filling the tray loses the level. Undo, hint and shuffle have limited uses. Progress, language and active room are saved locally.

Run from the repository root with `sh scripts/build-site.sh`, then serve `_site` with a static web server. No runtime dependencies. All art is original SVG/CSS.

Tests:
- `npm install --no-save jsdom && node games/cozy-sort/tests/play.js` checks all levels, language, holding-tray loss, undo, hint, shuffle and progression.
- `pip install playwright && playwright install chromium && python games/cozy-sort/tests/browser.py` checks exposed tap targets through all levels on phone- and desktop-sized viewports.
