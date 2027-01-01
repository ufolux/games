# Magic Pouring
A pouring puzzle: dig out the magic colour and fill the tall tube. Plain HTML, CSS and JavaScript, no build step.

- `game/index.html`, `style.css`: page, buttons, dialogs
- `game/lang.js`: every word on screen, in Chinese and English
- `game/logic.js`: rules, solver, board maker (no drawing; also runs in Node)
- `game/levels.js`: 40 boards, made by `node tools/make-levels.js`, each solved by the solver
- `game/glass.js`, `scene.js`: bottle shape, liquid and drawing
- `game/sound.js`: all sounds, made in code
- `game/game.js`: turns, animation, saving
- `tests/`: plays every level through the page's buttons in jsdom (`npm i jsdom @napi-rs/canvas`, then `node play.js 1 40`)

Open `game/index.html` through any web server to play.
