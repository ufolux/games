# 彩珠转盘 / Bead Carousel

选择珠盒最上方的彩珠，将它们投入转盘。匹配的颜色自动清除内圈弧格，露出下一层。其他颜色暂存在有限缓冲区，等待所需颜色露出。每盒包含三颗同色珠，容量以盒为单位。

30 个确定性、验证可解的关卡，中英文、触控与键盘、撤销、提示和本地存档。动效不阻塞后续输入；支持减少动画设置。所有画面原创 SVG/CSS，无外部资源。

- 逻辑：`node games/bead-carousel/tests/engine.test.js`
- 浏览器：`CHROME=/path/to/chromium python games/bead-carousel/tests/browser.py`
