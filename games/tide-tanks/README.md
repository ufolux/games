# 潮汐水族箱 / Tide Tanks

https://skyfly.xyz/games/tide-tanks/

30 original unique-solution aquarium logic puzzles on 5×5–7×7 grids. Each irregular connected compartment holds water under a horizontal surface. Tap a dry cell to fill up to its height; tap a wet cell to drain below that height. Drag vertically within a compartment to directly adjust its waterline, with live preview and cancellation. Match the water-cell totals for every row and column. Empty-cell marks, undo, three hints per stage, saved progress, bilingual UI and reduced-motion support are included.

- Logic: `node games/tide-tanks/tests/logic.js` independently counts solutions for all puzzles.
- Browser: `CHROME=/path/to/chromium python games/tide-tanks/tests/browser.py` uses Playwright with real touch taps and gesture cancellation, desktop mouse, small/large mobile and horizontal layouts.

No external assets or dependencies at runtime.
