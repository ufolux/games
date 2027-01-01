# 上错船了 / Wrong Boat

小动物坐错了龙舟。点两只（或者把一只拖到另一只上），它们就互换座位；同一种坐满一条船，这条船就好了。

- 50 关，五处风景。船有大有小；带铁锚的晕船不肯动；船尾挂旗的船只让旗上的那种坐。每逢 5 的关是比赛，对手先坐好就输。
- 星星按换的次数算，屏幕上的「最少」是算出来的真正最少次数。用过提示最多两颗星。
- 赛龙舟：十条船、四十只，和三队对手比快。比完能「下战书」，链接里只有这一局的编号和每条船坐好的时间，朋友打开就是同一局。
- 两人同屏：手机放中间，一人一头，同一局比快；宽屏时左右分开。
- 输掉的比赛关再来时，对手每次慢 12%，最多慢 48%。

存档键 `wrong-boat-v1`，改版时别换。改名改 `js/text.js` 的两处 `title`、`big`，和 `index.html`。

## 测试

```sh
PAINT=0 node tests/play.js      # 五十关用点和拖走到过关，并核对最少次数
PAINT=0 node tests/modes.js     # 比赛、战书、两人同屏、坏链接、坏存档、乱点、键盘
node tests/page.js              # 假网页里跑 main.js
node tests/snd.js               # 每种声音的参数
FONTS=字体文件夹 OUT=截图文件夹 node tests/look.js
node tools/make-levels.js > game/js/levels.js   # 重新出题
```
