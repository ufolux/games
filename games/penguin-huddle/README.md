# 企鹅抱团 / Penguin Huddle
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。

玩法：每格冰台站八只。点一格，最靠冰道的同色企鹅全滑出去，从下面的雪洞回到上面，一圈圈转；路过的冰台最外面是同色又有空位，就自己进去。冰道能挤几只写在牌子上。空冰台要点一下开门，接下一只路过的。八只同色就抱团。

- js/rules.js 规则、找路、出题；js/sim.js 冰道上怎么滑；js/levels.js 60 关（tools/make-levels.js 生成，用法写在文件开头）；js/art.js 画面；js/sound.js 声音；js/text.js 中英文；js/app.js 玩法和界面；js/main.js 接到网页。
- 改名：js/text.js 里两处 title 和 big，index.html 的 title、说明和 aria-label，还有 info.json。存档键 penguin-huddle-v1，改版别换。
- 测试：需要 npm 包 @napi-rs/canvas，字体可选（见根目录 README）。solve.js 1 60 在冰道上把每关走通；play.js 1 60 照游戏里的提示逐关点到过关；fuzz.js 1 乱点；free.js 无尽模式和堵住面板；page.js 网页接线和声音参数；look.js、look2.js 出截图。
