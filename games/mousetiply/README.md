# 数一鼠二 / Mousetiply
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。

玩法：小老鼠叠成三角，每只肚皮上填 1 到 9，可以重复。三只老鼠围住一块奶酪，黄奶酪上的数是三个数相乘，蓝奶酪是相加，蒙着布的看不见数。棕色老鼠的数是给好的。每题只有一个答案，不用猜。

- js/rules.js 规则、推理、提示和出题；js/levels.js 60 关（tools/make-levels.js 生成，用法写在文件开头）；js/art.js 画面；js/sound.js 声音；js/text.js 中英文；js/app.js 玩法和界面；js/main.js 接到网页。
- 每日一题按日期现场算出来，不用服务器。改了 rules.js 里的 make、daily 或 rng，以前的每日题也会跟着变。
- 改名：js/text.js 里两处 title 和 big，index.html 的 title、说明和 aria-label，还有 info.json。存档键 mousetiply-v1，改版别换。
- 测试：需要 npm 包 @napi-rs/canvas，字体可选（见根目录 README）。solve.js 硬算每题是不是只有一个答案；play.js 像人一样逐关点到过关，再用提示做一遍；fuzz.js 1 乱点；page.js 网页接线和声音参数；look.js 出截图；cover.js 出封面。
