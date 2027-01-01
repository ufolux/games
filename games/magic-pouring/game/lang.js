// Every word the player sees, in each language. To add a language, add a block here.
(function (root) {
  const TEXT = {
    zh: {
      name: '中文', tag: 'zh-CN', join: '、',
      colours: { pink: '粉色', yellow: '黄色', blue: '蓝色', green: '绿色', orange: '橙色', violet: '紫色', cream: '白色', teal: '青色' },
      levels: '选关', settings: '设置', undo: '撤销', hint: '提示', again: '重来', close: '关闭', language: '语言',
      next: '下一关', replay: '再玩一次', stuckTitle: '倒不动了', stuckText: '没有能倒的瓶子了。退回几步，换个顺序试试。', stuckUndo: '退回一步', stuckAgain: '这关重来',
      levelsText: '试玩版里 40 关全部开放，玩完后还有无尽关。', endless: '无尽关', sound: '声音', signs: '给每种颜色加符号',
      how: '怎么玩', how1: '点一个瓶子，再点要倒进去的瓶子。', how2: '只能倒进空瓶，或者最上面颜色相同、还有空位的瓶子。', how3: '中间的长管只收一种颜色。把这种颜色全部灌进去就过关。',
      where: (n, tube, cap, moves) => `第 ${n} 关 · 长管 ${tube}/${cap} · ${moves} 步`,
      tubeLabel: (c, tube, cap) => `中间的长管，只收${c}，${tube}/${cap}`,
      bottleLabel: (i, list, done) => `第 ${i} 瓶，${list ? '从上到下：' + list : '空的'}${done ? '，已完成' : ''}`,
      pickMagic: c => `点一下最上面是${c}的瓶子`, pickLit: '点一下发亮的瓶子', thenTube: '再点中间的长管，把它灌进去', thenLit: '倒进发亮的瓶子，腾出下面的颜色',
      bottleFirst: c => `先点一个最上面是${c}的瓶子`, tubeOnly: c => `长管只收${c}`,
      noWay: '从这里已经灌不满长管了，先撤销几步', tooDeep: '这个局面太绕，没算出走法，撤销几步再试', waitPour: '等这瓶倒完再提示',
      hintTube: '倒进中间的长管', hintLit: '倒进发亮的瓶子',
      wonTitle: n => `第 ${n} 关过了`, wonText: n => `用了 ${n} 步，长管灌满了。`, wonBest: (n, best) => `这次 ${n} 步，最好成绩 ${best} 步。`,
    },
    en: {
      name: 'English', tag: 'en', join: ', ',
      colours: { pink: 'pink', yellow: 'yellow', blue: 'blue', green: 'green', orange: 'orange', violet: 'purple', cream: 'white', teal: 'teal' },
      levels: 'Levels', settings: 'Settings', undo: 'Undo', hint: 'Hint', again: 'Restart', close: 'Close', language: 'Language',
      next: 'Next level', replay: 'Play again', stuckTitle: 'No moves left', stuckText: 'There is nothing left to pour. Go back a few moves and try a different order.', stuckUndo: 'Undo one move', stuckAgain: 'Restart level',
      levelsText: 'All 40 levels are open in this trial version, with endless levels after them.', endless: 'Endless levels', sound: 'Sound', signs: 'Add a symbol to each colour',
      how: 'How to play', how1: 'Tap a bottle, then tap the bottle to pour into.', how2: 'You can pour into an empty bottle, or onto the same colour if there is room.', how3: 'The tall tube takes only one colour. Pour all of that colour into it to win.',
      where: (n, tube, cap, moves) => `Level ${n} · Tube ${tube}/${cap} · ${moves} ${moves === 1 ? 'move' : 'moves'}`,
      tubeLabel: (c, tube, cap) => `Tall tube in the middle, takes only ${c}, ${tube} of ${cap}`,
      bottleLabel: (i, list, done) => `Bottle ${i}, ${list ? 'top to bottom: ' + list : 'empty'}${done ? ', complete' : ''}`,
      pickMagic: c => `Tap a bottle with ${c} on top`, pickLit: 'Tap the glowing bottle', thenTube: 'Now tap the tall tube to fill it', thenLit: 'Pour into the glowing bottle to free the colour below',
      bottleFirst: c => `First tap a bottle with ${c} on top`, tubeOnly: c => `The tube takes only ${c}`,
      noWay: 'The tube can’t be filled from here. Undo a few moves.', tooDeep: 'I couldn’t find a way from here. Undo a few moves and try again.', waitPour: 'Wait for this bottle to finish pouring',
      hintTube: 'Pour into the tall tube', hintLit: 'Pour into the glowing bottle',
      wonTitle: n => `Level ${n} complete`, wonText: n => `The tube is full. You took ${n} moves.`, wonBest: (n, best) => `${n} moves this time. Your best is ${best}.`,
    },
  };
  const guess = () => /^zh\b/i.test(root.navigator?.language || '') ? 'zh' : 'en';
  root.LANG = { TEXT, guess };
})(globalThis);
