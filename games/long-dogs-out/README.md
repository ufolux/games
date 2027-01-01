# 长狗出门 / Long Dogs Out
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。
- js/rules.js 规则和关卡写法；js/gen.js 出题（从外往里排，保证能清空）；js/shapes.js 草地形状；js/levels.js 60 关（tools/make-levels.js 生成，每次挑的题会略有不同）；js/art.js 画面；js/sound.js 声音；js/text.js 中英文；js/app.js 玩法和界面；js/main.js 接到网页。
- 改名：js/text.js 里两处 title 和 big，index.html 的 <title>、说明和 aria-label。存档键 long-dogs-v1，改版别换；换了 levels.js 会让走到一半的关对不上。
- 测试：需要 npm 包 @napi-rs/canvas ，字体可选（见根目录 README）。node play.js 0 60 逐关走到底；page.js 走网页接线；more.js 随机院子、双指、没骨头；snd.js 声音参数。
