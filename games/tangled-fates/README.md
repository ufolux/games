# 牵红线 / Tangled Fates
手机网页小游戏，不用编译：通过网页服务器打开 game/index.html 就能玩。
- game/js/sim.js 绳子的物理；js/model.js 抽象规则（缠绕数、求解、提示）；js/rope.js 立体绳画面（WebGL1）；js/art.js 背景、木圈、小动物；js/app.js 玩法和界面；js/levels.js 40 关（tools/make-levels.js 出题，tools/pack.js 合并）；js/text.js 中英文；js/sound.js 声音；js/main.js 接到网页。
- 改名：js/text.js 里两处 title，index.html 的 <title>、说明和 aria-label。
- 测试：需要 npm 包 gl 和 @napi-rs/canvas，用 xvfb-run -a node tests/all.js 0 1 sol（按解法走一遍）或 hint（乱走后用提示打通）；tools/fuzz.js 检查绳子会不会互相穿过去。
