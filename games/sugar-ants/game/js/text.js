// 所有文字。改名只改两处 title、big 和 index.html
(function (G) {
  G.Text = {
    zh: { title: '蚂蚁搬糖', big: ['蚂蚁', '搬糖'], sub: '要下雨了，快把方糖画搬回家', start: '开始搬糖', go: n => '继续第 ' + n + ' 关', pick: '糖画册', level: n => '第 ' + n + ' 关', lang: 'EN', loading: '蚂蚁正在排队',
      lands: ['草地野餐', '花园下午茶', '秋天树下', '萤火虫之夜'],
      tips: { 1: '点最前面的小车，蚂蚁就去搬同色的方糖', 2: '只搬得到露在外面的糖，够不着就坐着等', 3: '搬得多会攒下雨滴，点它能化掉几块糖', 4: '位子只有五个，坐满又搬不动就输了', 5: '四颗雨滴连着点，会落下一颗大水珠', 6: '绳子拴着的一起出发，也一起收工', 11: '叶子盖着的，排到最前面才知道是谁' },
      wait: '它还没排到最前面', tied: '绳子那头还没排到最前面', full: '位子不够坐', useDrop: '搬不动了，点一颗雨滴试试', bigTap: '点破大水珠', combo: n => '连击 ×' + n, splash: '哗啦', hintDrop: '没有好走的车了，用雨滴吧',
      win: ['搬空啦', '一块不剩', '甜甜收工', '赶在下雨前'], clean: '没加位子，满分收工', helped: n => '加了 ' + n + ' 个位子', next: '下一幅', replay: '再搬一次', home: '回首页', lose: '位子坐满了', loseSub: n => '盘子里还剩 ' + n + ' 块糖', more: '加一个位子', retry: '从头再来', allDone: '四十幅都搬完了', found: n => '搬完 ' + n + ' / 40 幅' },
    en: { title: 'Sugar Ants', big: ['Sugar', 'Ants'], sub: 'Rain is coming. Carry the sugar home!', start: 'Start carrying', go: n => 'Continue level ' + n, pick: 'Sugar album', level: n => 'Level ' + n, lang: '中文', loading: 'The ants are lining up',
      lands: ['Meadow picnic', 'Garden tea', 'Autumn tree', 'Firefly night'],
      tips: { 1: 'Tap a front cart. Ants fetch that colour', 2: 'Ants only reach sugar on the open edge', 3: 'Raindrops build up. Tap one to melt sugar', 4: 'Five seats only. Full and stuck means over', 5: 'Pop four drops in a row for a giant one', 6: 'Roped carts leave and finish together', 11: 'Leaf covers come off at the front' },
      wait: 'Not at the front yet', tied: 'Its roped partner is not at the front', full: 'Not enough seats', useDrop: 'Stuck? Tap a raindrop', bigTap: 'Pop the giant drop', combo: n => 'Combo ×' + n, splash: 'Splash!', hintDrop: 'No good cart. Use a raindrop',
      win: ['All carried!', 'Not a grain left', 'Sweet work', 'Beat the rain'], clean: 'No extra seats needed', helped: n => n + (n === 1 ? ' extra seat' : ' extra seats'), next: 'Next picture', replay: 'Play again', home: 'Home', lose: 'Every seat is taken', loseSub: n => n + (n === 1 ? ' cube is' : ' cubes are') + ' still on the tray', more: 'Add a seat', retry: 'Start over', allDone: 'All forty pictures are done', found: n => n + ' / 40 carried' },
  };
})(typeof window === 'undefined' ? module.exports : window);
