// 所有文字。改名只改两处 title、big 和 index.html
(function (G) {
  G.Text = {
    zh: { title: '上错船了', big: ['上错', '船了'], sub: '每条船只坐一种小动物', lang: 'EN', loading: '正在叫大家排队上船',
      start: '开船', go: n => '继续第 ' + n + ' 关', pick: '选关', race: '赛龙舟', duo: '两人同屏', challenge: '接受战书',
      raceSub: '比谁先坐好', duoSub: '手机放中间，一人一头', chalSub: n => '对手用了 ' + n + ' 秒',
      level: n => '第 ' + n + ' 关', swaps: '换了', par: '最少', left: '还差', time: '用时', boats: n => n + ' 条船',
      lands: ['荷塘', '枫林渡', '灯会夜', '椰子湾', '冰河口'],
      tips: { 1: '点两只小动物，它们就互换座位', 2: '同一种坐满一条船，就能出发', 3: '换得越少，星星越多', 5: '比赛啦！赶在对手前面把船坐好', 11: '船有大有小，一家几口就坐几座的船', 21: '带铁锚的晕船，抱紧了不肯动', 31: '船尾挂了旗，就只让旗上的那种坐', 41: '大赛开始，前面学的全用上' },
      stuck: '它晕船，抱紧了不肯动', flag: '这条船只坐旗上的那种', away: '还有家人没上这条船', double: '一换两船！', triple: '一换三船！',
      win: ['全都坐对啦', '开船喽', '一家不落', '坐得真齐', '顺风顺水'], winSub: (a, b) => '换了 ' + a + ' 次，最少要 ' + b + ' 次', best: '换得不能再少了', hinted: '用过提示，最多两颗星',
      next: '下一关', again: '再来一次', home: '回首页', retry: '再比一场', allDone: '五十关全开走了',
      first: '你们最先坐好！', lost: n => n + '先到了', place: n => '第 ' + n + ' 名', sec: n => n + ' 秒', record: '新纪录', bestTime: n => '最快 ' + n + ' 秒',
      rivals: ['大鹅队', '浣熊队', '河马队', '好友'], pace: ['慢慢划', '使劲划', '拼命划'], ready: '预备', goNow: '划！', send: '给朋友下战书', copied: '链接复制好了，发给朋友吧', noCopy: '没能复制链接', same: '同一局，看谁更快',
      duoWin: '赢啦！', duoLose: '差一点', quit: '不玩了', hint: '提示', undo: '撤回', reset: '重来', chalWin: '你赢了这封战书！', chalLose: '朋友还是更快' },
    en: { title: 'Wrong Boat', big: ['Wrong', 'Boat'], sub: 'One kind of animal in every boat', lang: '中文', loading: 'Everyone is lining up',
      start: 'Set sail', go: n => 'Continue level ' + n, pick: 'Levels', race: 'Boat race', duo: 'Two players', challenge: 'Take the challenge',
      raceSub: 'Seat your crews first', duoSub: 'One phone, one each end', chalSub: n => 'Time to beat: ' + n + ' s',
      level: n => 'Level ' + n, swaps: 'Swaps', par: 'Fewest', left: 'To go', time: 'Time', boats: n => n + ' boats',
      lands: ['Lotus Pond', 'Maple Ferry', 'Lantern Night', 'Palm Bay', 'Ice River'],
      tips: { 1: 'Tap two animals and they trade seats', 2: 'Fill a boat with one kind to send it off', 3: 'Fewer swaps, more stars', 5: 'Race time! Beat the other team', 11: 'A family of three needs a three-seat boat', 21: 'The one with an anchor is seasick and stays', 31: 'A boat with a flag takes only that animal', 41: 'The big race: everything at once' },
      stuck: 'Seasick, and holding on tight', flag: 'This boat takes only the animal on its flag', away: 'Part of the family is in another boat', double: 'Two boats, one swap!', triple: 'Three boats, one swap!',
      win: ['All aboard!', 'Off they go!', 'Right boats at last', 'Everyone fits', 'Smooth sailing'], winSub: (a, b) => a + ' swaps, fewest possible is ' + b, best: 'It can\'t be done in fewer', hinted: 'With a hint, two stars at most',
      next: 'Next level', again: 'Play again', home: 'Home', retry: 'Race again', allDone: 'All fifty are on their way',
      first: 'Your crew is first!', lost: n => n + ' got there first', place: n => ['1st', '2nd', '3rd', '4th'][n - 1] + ' place', sec: n => n + ' s', record: 'New record', bestTime: n => 'Best ' + n + ' s',
      rivals: ['Team Goose', 'Team Raccoon', 'Team Hippo', 'Your friend'], pace: ['Easy', 'Fast', 'Furious'], ready: 'Ready', goNow: 'Row!', send: 'Challenge a friend', copied: 'Link copied, now send it', noCopy: 'Could not copy the link', same: 'Same boats, who is faster?',
      duoWin: 'You win!', duoLose: 'So close', quit: 'Leave', hint: 'Hint', undo: 'Undo', reset: 'Restart', chalWin: 'You beat the challenge!', chalLose: 'Your friend was faster' },
  };
})(typeof window === 'undefined' ? module.exports : window);
