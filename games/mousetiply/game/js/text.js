// 所有文字。改名只改两处 title、big 和 index.html
(function (G) {
  const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  G.Text = {
    zh: { title: '数一鼠二', big: ['数一鼠二'], sub: '三只老鼠乘一乘，正好是奶酪上的数', start: '开始玩', go: n => '继续第 ' + n + ' 关', goDaily: '接着做每日一题', goFree: n => '接着做无尽 ' + n, pick: '选关', daily: '每日一题', free: '无尽', lang: 'EN', loading: '小老鼠正在爬上去', how: '玩法',
      level: n => '第 ' + n + ' 关', freeN: n => '无尽 ' + n, date: (y, m, d) => m + ' 月 ' + d + ' 日', month: (y, m) => y + ' 年 ' + m + ' 月', week: ['日', '一', '二', '三', '四', '五', '六'], streak: n => '连着做了 ' + n + ' 天', dailySub: '每天一题，大家都一样',
      lands: ['小厨房', '地窖', '蓝纹铺子', '蒙布集市', '奶酪山'], undo: '撤回', note: '笔记', hint: '提示', retry: '重来',
      rule: [['每只老鼠肚皮上填 1 到 9，可以重复。'], ['三只老鼠围住一块奶酪，三个数相乘等于奶酪上的数。'], ['蓝奶酪是三个数相加。蒙着布的看不见数，靠旁边推。'], ['每题只有一个答案，不用猜。棕色老鼠的数是给你的。']], ok: '知道了',
      tips: { 1: '三只老鼠的数乘起来是 24，白老鼠该填几？', 2: '每块奶酪都要乘对，对了会变金黄色', 4: '小字是已经填的数乘到了多少', 6: '拿不准的先开「笔记」记在肚皮上', 13: '老鼠多了，先找只差一只的奶酪', 20: '七和五最好找：看哪块奶酪除得尽', 25: '蓝奶酪是相加，黄奶酪还是相乘', 37: '蒙着布的奶酪看不见数，靠旁边的推', 49: '五层老鼠，慢慢来' },
      given: '棕色老鼠的数是给好的', choose: '先点一只白老鼠', wrong: n => n > 1 ? '圈出来的这几只填错了' : '圈出来的这只填错了',
      h1: (k, w, a, b) => '看圈出来的奶酪：' + w + '，另外两只是 ' + a + ' 和 ' + b, h2: n => n > 1 ? '圈出来的 ' + n + ' 块奶酪一起看，这只只有一个数合适' : '三个 1 到 9 的数' + '，要凑成这块奶酪，这只只有一种填法', h3: '把旁边的奶酪一层层排除，这只只剩一个数', more: '再点提示就填上',
      f1: (k, w, a, b, v) => k === '+' ? w + ' − ' + a + ' − ' + b + ' = ' + v : w + ' ÷ ' + a + ' ÷ ' + b + ' = ' + v, f2: v => '这只是 ' + v, nothing: '还没有能撤回的',
      win: ['奶酪到手', '一只也没算错', '叠得真稳', '吃饱啦', '数一数二的聪明'], noHint: '没用提示', hints: n => '用了 ' + n + ' 次提示', next: '下一关', nextFree: '再来一题', again: '再做一遍', home: '回首页', share: '分享成绩', copied: '成绩复制好了', back: '看日历', allDone: '六十关全做完了' },
    en: { title: 'Mousetiply', big: ['Mousetiply'], sub: 'Multiply three mice to match the cheese', start: 'Play', go: n => 'Continue level ' + n, goDaily: 'Continue the daily', goFree: n => 'Continue endless ' + n, pick: 'Levels', daily: 'Daily', free: 'Endless', lang: '中文', loading: 'Mice are climbing up', how: 'How to play',
      level: n => 'Level ' + n, freeN: n => 'Endless ' + n, date: (y, m, d) => M[m - 1] + ' ' + d, month: (y, m) => M[m - 1] + ' ' + y, week: ['S', 'M', 'T', 'W', 'T', 'F', 'S'], streak: n => n + (n === 1 ? ' day' : ' days') + ' in a row', dailySub: 'One puzzle a day, the same for everyone',
      lands: ['Little kitchen', 'The cellar', 'Blue cheese shop', 'Covered market', 'Cheese mountain'], undo: 'Undo', note: 'Notes', hint: 'Hint', retry: 'Restart',
      rule: [['Give every mouse a number from 1 to 9. Repeats are fine.'], ['Three mice around a cheese multiply to the number on it.'], ['Blue cheese adds instead. Covered cheese hides its number.'], ['Each puzzle has one answer and needs no guessing. Brown mice are given.']], ok: 'Got it',
      tips: { 1: 'Three mice multiply to 24. What is the white one?', 2: 'Get every cheese right and it turns golden', 4: 'The small number shows your product so far', 6: 'Not sure yet? Turn on Notes and jot numbers down', 13: 'More mice now. Look for a cheese missing just one', 20: 'Sevens and fives are easy to spot: see which cheese divides', 25: 'Blue cheese adds, yellow cheese still multiplies', 37: 'Covered cheese hides its number. Use the ones around it', 49: 'Five rows of mice. Take your time' },
      given: 'Brown mice already have their number', choose: 'Tap a white mouse first', wrong: n => n > 1 ? 'The circled mice are wrong' : 'The circled mouse is wrong',
      h1: (k, w, a, b) => 'Look at the circled cheese: ' + w + ', with ' + a + ' and ' + b + ' in place', h2: n => n > 1 ? 'Only one number suits all ' + n + ' circled cheeses' : 'Only one number from 1 to 9 can make this cheese work', h3: 'Rule numbers out around here and only one is left', more: 'Tap Hint again to fill it in',
      f1: (k, w, a, b, v) => k === '+' ? w + ' − ' + a + ' − ' + b + ' = ' + v : w + ' ÷ ' + a + ' ÷ ' + b + ' = ' + v, f2: v => 'This one is ' + v, nothing: 'Nothing to undo yet',
      win: ['Cheese secured', 'Every mouse counted', 'What a steady stack', 'Dinner is served', 'Sharp as cheddar'], noHint: 'No hints used', hints: n => n + (n === 1 ? ' hint' : ' hints') + ' used', next: 'Next level', nextFree: 'One more', again: 'Play again', home: 'Home', share: 'Share result', copied: 'Result copied', back: 'Calendar', allDone: 'All sixty levels done' },
  };
})(typeof window === 'undefined' ? module.exports : window);
