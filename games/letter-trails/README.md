# Letter Trails / 寻字小径

Find the hidden message by forming one non-repeating orthogonal route from S to E. Row and column numbers count the cells on the route, including endpoints. Diamond-marked cells are mandatory; crossed-out cells are player notes.

- 12 original English puzzles and 12 independent Chinese puzzles.
- Tap/click a neighboring cell to trace, or tap an earlier part of the trail to rewind. Switch to Cross out for notes; Undo reverses the last edit.
- Hint advances one correctly solved step and trims an incorrect suffix. Check verifies the route and reveals the message.
- Progress and current boards are stored locally under the game-specific key `letter-trails-v1`.
- Entirely static; open `game/index.html` in a browser.

## Tests

`node test.js` verifies uniqueness, route validity, clues, and message content for all 24 puzzles.

`npm install --no-save jsdom && node ui_test.js` runs gameplay through the actual DOM and every level.

`pip install playwright pillow && playwright install chromium && python browser_test.py` checks the actual entry point with Chromium and regenerates the square gameplay cover.
