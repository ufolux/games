# 星糖方阵 / Candy Stretch

Drag a numbered candy towards an opposite corner until the highlighted rectangle has exactly that many cells; clear all candies. The rectangle must remain on the board and cannot contain another candy. Tap the candy then the opposite corner, or use the keyboard (arrows and Enter) as an alternative. Undo and hints are available. Progress, language and optional vibration save locally. Works with reduced-motion preferences.

Forty seeded boards are generated in reverse removal order, so every level has at least one known solution. Removing an object cannot invalidate the existing solutions of remaining objects.

Run engine tests with `node games/candy-stretch/tests/engine.test.js`; optional real Chromium tests require Python Playwright and `CHROME` if using an external Chromium.
