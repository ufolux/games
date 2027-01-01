# 蚂蚁搬糖 / Sugar Ants
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。点最前面的小车，蚂蚁去搬同色、露在外面的方糖；五个位子，坐满又搬不动就输。
- js/rules.js 规则（外圈通路、拿糖、队伍、位子、提示用的 plan）；js/levels.js 40 关（tools/make-levels.js 生成，画在 tools/pics.js）；js/art.js 画面；js/sound.js 声音；js/text.js 中英文；js/app.js 玩法和界面；js/main.js 接到网页。
- 规则细节：绳子拴着的小车要都排到最前面才能一起走，都搬完才一起离开。第三关起有雨滴，搬满一定数量长一颗；雨滴化掉的糖从同色小车的数字上扣，所以总数永远对得上。四颗连着点会来一颗大水珠。
- 改名：js/text.js 里两处 title 和 big，index.html 的 <title>、说明和 aria-label。存档键 sugar-ants-v1，改版别换。
- 测试：需要 npm 包 @napi-rs/canvas 和两个字体文件（FONTS 环境变量，见根目录 README）。node tests/play.js 1 40 plan 稳着走到底；rush 手快；casual 乱点加雨滴和加位子，最后几关偶尔会输；more.js 屏幕大小、转屏、雨滴、输了加位子；page.js 走网页接线。
- 重新出题后要跑 play.js 的 plan 和 rush：真玩时几队蚂蚁同时搬，和出题时算的先后略有不同。
