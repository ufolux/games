# 小象搬沙 / Trunkful
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。
- js/sand.js 沙子怎么掉、怎么被吸走；js/pics.js 三十幅沙画（全用代码画）；js/lot.js 空地和关卡写法；js/play.js 一局的规则和会玩的机器人；js/levels.js 30 关（tools/make-levels.js 生成，`node make-levels.js 5,12` 只重出第 5、12 关）；js/art.js 小象和图标；js/sound.js 声音；js/text.js 中英文；js/app.js 界面；js/main.js 接到网页。
- 改沙画或小象的装沙量会动到关卡难度，改完要重出那一关，再跑测试。
- 改名：js/text.js 里两处 title 和 big，index.html 的 <title>、说明和 aria-label。存档键 trunkful-v1，改版别换。
- 测试：需要 npm 包 @napi-rs/canvas，字体可选（见根目录 README）。play.js 0 30 像人一样逐关点到底；stress.js 0 30 乱点找死局；more.js 过关、堵住、各种屏幕；page.js 网页接线；snd.js 声音参数；pics.js、look.js、cover.js 出图。
