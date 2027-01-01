# 小獭修理铺 / Otter Fix
3D 修理铺小游戏，手机网页。game/ 要通过网页服务器或发布页打开。
- js/devices.js 六件物品的模型和拆装步骤；js/geo.js 造型工具；js/mat.js 泥、锈、灰和上色、贴纸的画法；js/stage.js 工作台和灯光；js/game.js 流程和界面；js/puzzles.js 三种电路谜题；js/art.js 动物、图标、贴纸；js/text.js 中英文；js/sound.js 合成声音；js/main.js 接到网页
- lib/ 是 three.js 0.162（MIT）。game/package.json 让 Node 把这些文件当模块读，测试要用
- tests/：play.mjs 用触摸把一件物品从头修到交货；more.mjs 中途退出、转屏、返回；gl2.mjs 用 WebGL2 画；page.mjs 检查 main.js。需要 xvfb、npm 的 gl 和 @napi-rs/canvas
- 存档键 otter-fix-v1，改版别换
