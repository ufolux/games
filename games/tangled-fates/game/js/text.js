// 中英文文字。改名只改这里的 title 和 index.html 的标题、说明
(function (G) {
  G.Text = {
    zh: {
      title: '牵红线', sub: '线缠成一团了，帮每一对团圆', play: '开始', go: '继续第 {0} 关', levels: '选关', lang: 'English', level: '第 {0} 关', moves: '剩余步数',
      undo: '撤回', hint: '提示', again: '重来', next: '下一关', retry: '再来一次', more: '再给 5 步', home: '主页', win: ['良缘已成', '月老乐开了花', '一根都没落下'], winSub: '用了 {0} 步', lose: '线还没理完', loseSub: '还差 {0} 对就团圆了',
      allDone: '40 关全部团圆', asleep: '嘘，它睡着了，挪不动', capped: '再解开 {0} 根线，这个孔才打开', full: '拖到空着的孔里', thinking: '月老在想', back: '这里绕成死扣了，点撤回退一步', hintGo: '把它挪到亮起来的孔',
      tips: { 1: '按住一只小动物，拖到空孔里，让两根线分开', 2: '提起来的那头总是从上面过，先挪压在上面的线', 3: '两根线勾在一起，就顺着原路绕回去', 11: '打呼噜的小动物挪不动，换一头试试', 18: '盖着盖子的孔，解开几根线就会打开' },
      noGl: '这个浏览器画不出线绳，换个浏览器试试', loading: '正在理线',
    },
    en: {
      title: 'Tangled Fates', sub: 'Untangle the threads, reunite every pair', play: 'Play', go: 'Continue level {0}', levels: 'Levels', lang: '中文', level: 'Level {0}', moves: 'moves left',
      undo: 'Undo', hint: 'Hint', again: 'Restart', next: 'Next level', retry: 'Try again', more: '5 more moves', home: 'Home', win: ['A perfect match', 'The Matchmaker is beaming', 'Not a knot left'], winSub: 'Solved in {0} moves', lose: 'Still in knots', loseSub: 'Pairs left to reunite: {0}',
      allDone: 'All 40 levels reunited', asleep: 'Shh, this one is asleep and won’t move', capped: 'Free {0} more to open this hole', full: 'Drag it to an empty hole', thinking: 'The Matchmaker is thinking', back: 'This became a real knot. Tap Undo to step back', hintGo: 'Move this one to the glowing hole',
      tips: { 1: 'Hold an animal and drag it to an empty hole to part the threads', 2: 'A lifted end always passes over. Move the thread on top first', 3: 'When two threads are hooked, go back the way they came', 11: 'A snoring animal can’t be moved. Try its partner', 18: 'A covered hole opens once you free enough threads' },
      noGl: 'This browser can’t draw the threads. Please try another one', loading: 'Combing the threads',
    },
  };
})(typeof window === 'undefined' ? module.exports : window);
