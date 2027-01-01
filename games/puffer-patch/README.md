# 河豚占座 / Puffer Patch
网页小游戏，不用编译：打开 game/index.html 就能玩。
- logic.js 规则、推理提示、出题；levels.js 60 关（tools/make-levels.js 生成）；lang.js 中英文；art.js 画面（两套外观 reef 礁石、jelly 剥果冻）；sound.js 声音；game.js 操作和界面。
- 改名：lang.js 里两处 title，index.html 的 <title>、说明和 canvas 的 aria-label。
- 测试：NODE_PATH=<装有 @napi-rs/canvas 的 node_modules> node tests/levels-test.js 0 20；node tests/play-test.js
