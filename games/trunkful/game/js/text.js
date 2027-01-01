// 所有文字。改名只改两处 title、big 和 index.html
(function (G) {
  G.Text = {
    zh: { title: '小象搬沙', big: '小象搬沙', sub: '把沙画一鼻子一鼻子搬回家', start: '开始搬沙', go: n => '继续第 ' + n + ' 关', pick: '画廊', level: n => '第 ' + n + ' 关', left: n => '还有 ' + n + ' 只', lang: 'EN', loading: '正在叫醒小象', turn: '翻沙', more: '多一只',
      tips: { 1: '点一只小象，前面没挡着就能上路', 2: '小象只吸自己颜色的沙，沙要落到最底下才够得着', 3: '牌子上是路上还能站几只，别让够不着沙的小象占满', 4: '够不着的时候点「翻沙」，把要的颜色翻到底下', 10: '路变窄了，从这关起路上最多五只', 20: '这关路上最多四只，想好再放' },
      full: '路上站满了，等一只吸饱了再放', none: '先让小象上路，再翻沙', used: '用完了',
      win: ['搬完啦', '一粒不剩', '鼻子真灵', '满载而归', '这幅归你了'], got: (n, s) => '《' + s + '》挂进画廊了', next: '下一关', home: '回首页', lose: '路堵住了', loseSub: '路上的小象都够不着自己的颜色', loseTurn: '翻翻沙', loseMore: '再让一只上路', retry: '从头再来', allDone: '三十幅全搬回家了' },
    en: { title: 'Trunkful', big: 'Trunkful', sub: 'Carry the sand painting home, one trunkful at a time', start: 'Start', go: n => 'Continue level ' + n, pick: 'Gallery', level: n => 'Level ' + n, left: n => n + (n === 1 ? ' elephant left' : ' elephants left'), lang: '中文', loading: 'Waking the elephants', turn: 'Stir', more: 'One more',
      tips: { 1: 'Tap an elephant. If nobody is in front, off it goes', 2: 'Elephants only take their own color, and only from the very bottom', 3: 'The sign shows how many can be on the path. Do not let it fill up', 4: 'Out of reach? Tap Stir to bring the right colors down', 10: 'The path is narrower: five at most from here', 20: 'Only four on the path this time' },
      full: 'The path is full. Wait for one to fill up', none: 'Send an elephant out first', used: 'All used',
      win: ['All carried off!', 'Not a grain left', 'What a nose!', 'Trunks full!', 'This one is yours'], got: (n, s) => '“' + s + '” is in your gallery', next: 'Next level', home: 'Home', lose: 'The path is stuck', loseSub: 'Nobody out there can reach their color', loseTurn: 'Stir the sand', loseMore: 'Let one more in', retry: 'Start over', allDone: 'All thirty paintings are home' },
  };
})(typeof window === 'undefined' ? module.exports : window);
