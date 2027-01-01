// 所有文字。改名只改两处 title 和 index.html
(function (G) {
  G.Text = {
    zh: { title: '长狗出门', big: ['长狗', '出门'], sub: '把每一只长长狗都放出门', start: '开门放狗', go: n => '继续第 ' + n + ' 关', pick: '选关', free: '随便遛遛', level: n => '第 ' + n + ' 关', freeN: n => '随便遛遛 ' + n, left: n => '还有 ' + n + ' 只', lang: 'EN', loading: '正在叫醒狗狗',
      lands: ['前院', '薰衣草田', '海滩', '雪地', '晚霞坡'],
      tips: { 1: '点一下小狗，它就朝着头的方向跑出去', 2: '前面有狗挡着就会撞头，丢一根骨头', 3: '按住不放，能看清它要跑的路', 12: '两根手指能放大和挪动，看得更清楚', 13: '树不会走，正对着树的狗要等路空出来吗？不，换个头看看', 25: '睡帽上的数字归零，它才会醒' },
      tree: '树是搬不走的，别让狗对着树跑', nap: n => '它还在睡，再走 ' + n + ' 只就醒', again: '这只红着脸，前面还没让开', none: '', bonus: '放走一群，捡回一根骨头',
      win: ['全都出门啦', '一只不剩', '院子空了', '跑得真欢', '一路顺风'], perfect: '一次都没撞', bumped: n => '撞了 ' + n + ' 次头', next: '下一关', replay: '再来一遍', home: '回首页', lose: '骨头用完了', loseSub: n => '还有 ' + n + ' 只等着出门', more: '再给三根骨头', retry: '从头再来', woof: ['汪', '汪汪', '走啦', '嗷'], allDone: '六十关全放完了' },
    en: { title: 'Long Dogs Out', big: ['Long Dogs', 'Out'], sub: 'Let every long dog out of the yard', start: 'Open the gate', go: n => 'Continue level ' + n, pick: 'Levels', free: 'Endless walk', level: n => 'Level ' + n, freeN: n => 'Endless walk ' + n, left: n => n + (n === 1 ? ' dog left' : ' dogs left'), lang: '中文', loading: 'Waking the dogs',
      lands: ['Front yard', 'Lavender', 'Beach', 'Snow', 'Sunset hill'],
      tips: { 1: 'Tap a dog and off it runs, nose first', 2: 'If a dog is in the way, it costs a bone', 3: 'Press and hold to see its path', 12: 'Pinch to zoom and move around', 25: 'Nightcaps wake when it hits zero' },
      tree: 'Trees never move', nap: n => 'Still asleep: ' + n + ' more must leave first', again: 'Still blocked, so it stays put', none: '', bonus: 'Good run! You found a bone',
      win: ['Off they go!', 'Yard is empty', 'Everyone is out', 'Happy tails', 'So long!'], perfect: 'Not a single bump', bumped: n => n + (n === 1 ? ' bump' : ' bumps'), next: 'Next level', replay: 'Play again', home: 'Home', lose: 'Out of bones', loseSub: n => n + (n === 1 ? ' dog is' : ' dogs are') + ' still waiting', more: 'Three more bones', retry: 'Start over', woof: ['Woof', 'Arf', 'Bye!', 'Yip'], allDone: 'All sixty yards are empty' },
  };
  G.Text.zh.tips[13] = '树不会走，也会挡路'; G.Text.en.tips[13] = 'Trees block the way and never move';
})(typeof window === 'undefined' ? module.exports : window);
