# 百万鸭军 / Duck Tide
手机网页小游戏。打开 game/index.html 就能玩（要通过网页服务器或发布页打开）。
- game/js/levels.js 关卡表；js/sim.js 战斗规则；js/gfx.js 画面（WebGL1，图集在启动时现场画）；js/app.js 界面和流程；js/text.js 中英文；js/sound.js 声音；js/main.js 接到网页
- tests/ 是测试脚本：bot.js、tune.js 用机器人打关卡；app.js 走真的按键流程并截图；page.js 检查 main.js。需要 npm 包 gl 和 @napi-rs/canvas
