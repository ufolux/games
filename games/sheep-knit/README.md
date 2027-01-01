# 羊毛出在羊身上 / Bare Sheep
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。
- 玩法：每只羊有颜色和针数，拖到画上同色的地方就往外织；只能从最下边或挨着织好的格子接着织；没用完的羊回羊圈占一格，用完就光溜溜跑掉。撤回、提示不限；挤满了可以加格（最多两格，加了就没有金边）。
- js/rules.js 规则和每一步；js/gen.js 出题、会算账的玩家（试难度和给提示）、照片变成图；js/levels.js 40 关（tools/pictures.js 画图，tools/make-levels.js 挑题，两分钟内跑完）；js/art.js 画面；js/sound.js 声音；js/text.js 中英文；js/app.js 玩法和界面；js/main.js 接到网页、选照片。
- 照片只在浏览器里缩成 36×36 的小图，不上传。
- 改名：js/text.js 里两处 title 和 big，index.html 的 <title>、说明和 aria-label，js/main.js 里加载字体的那句，info.json，还有根目录 README 的表格。网址 sheep-knit 和存档键 sheep-knit-v1 不用换。换了 levels.js，走到一半的那关会从头开始。
- 封面：node tools/make-cover.js cover.webp
- 测试：需要 npm 包 @napi-rs/canvas，字体可选（见根目录 README）。node tests/play.js 0 40 逐关拖到织完；more.js 点一下自动找、够不着、羊圈满、乱拖、照片；page.js 走网页接线；snd.js 声音参数；look.js、sizes.js、sheet.js 出截图；perf.js 每帧耗时。
