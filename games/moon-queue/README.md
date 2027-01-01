# 排队上月球 / Moon Queue
手机网页小游戏，直接打开 game/index.html 就能玩，没有打包步骤。
- game/sim.js：规则、三张地图、价格（不碰画面，可在 Node 里跑）
- game/draw.js：画面；game/ui.js：按钮和存档；game/lang.js：中英文字；game/sound.js：音效
- tests/balance.js：机器人试玩，看每站多久建完；tests/marginal.js 0~4：每次购买带来多少收入
- tests/flow.mjs 输出目录 宽 高 语言：在 Chromium 里从头点到尾（需要 playwright-core 和 环境变量 CHROMIUM 指向的 Chromium）
