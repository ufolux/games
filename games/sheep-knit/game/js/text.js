// 所有文字。改名只改两处 title、big 和 index.html
(function (G) {
  G.Text = {
    zh: { title: '羊毛出在羊身上', big: ['羊毛出在', '羊身上'], sub: '牵羊来织画，织着织着羊就光了', start: '开始织', go: n => '接着织第 ' + n + ' 张', goPhoto: '接着织照片', pick: '画册', photo: '织我的照片', photoBusy: '正在把照片变成毛线', photoBad: '这张照片打不开，换一张试试', photoName: '我的照片', photoNote: '照片只留在这台设备上', level: n => '第 ' + n + ' 张', lang: 'EN', loading: '正在叫羊起床',
      lands: ['牧场', '好吃的', '小动物', '出远门', '晚安故事'],
      tips: { 1: '把羊拖到画上同色的地方，它就开始织', 2: '描了边的格子才够得着，要挨着织好的地方', 3: '毛没用完的羊，会去羊圈里等着', 4: '点一下羊，它会自己找地方织', 7: '羊圈满了，就只能织用得完的羊', 17: '打着瞌睡的羊，排到最前面才知道颜色' },
      pen4: '这次羊圈只有四格', none: '还挨不到这个颜色', full: n => '羊圈满了，剩 ' + n + ' 针没处放', full0: '羊圈满了', rest: n => '剩 ' + n, all: '刚好用完', penOk: '先进羊圈等着', sure: '再点一次，从头织', noUndo: '还没开始织呢', wait: '先往羊圈牵一只',
      stuck: '羊圈挤满了', stuckSub: '手边的羊都没地方织了', more: '加一格羊圈', back: '退回一步', retry: '从头织', win: ['织好啦', '一针不差', '真暖和', '好手艺', '收工'], gold: '没有加羊圈，金边归你', plain: '加了羊圈也算织成', next: '下一张', replay: '再织一次', home: '回首页', allDone: '四十张全织完了', left: n => '还有 ' + n + ' 针', doneN: (a, b) => a + ' / ' + b },
    en: { title: 'Bare Sheep', big: ['Bare', 'Sheep'], sub: 'Knit the picture until the sheep run bare', start: 'Start knitting', go: n => 'Continue picture ' + n, goPhoto: 'Continue my photo', pick: 'Album', photo: 'Knit my photo', photoBusy: 'Turning your photo into yarn', photoBad: 'That photo would not open. Try another', photoName: 'My photo', photoNote: 'Photos stay on this device', level: n => 'Picture ' + n, lang: '中文', loading: 'Waking the sheep',
      lands: ['Farm', 'Yummy', 'Animals', 'Far away', 'Good night'],
      tips: { 1: 'Drag a sheep onto its own color to knit', 2: 'Outlined squares touch finished knitting', 3: 'Sheep with wool left wait in the pen', 4: 'Or tap a sheep and it finds its own spot', 7: 'When the pen is full, use up every sheep', 17: 'Sleepy sheep show their color at the front' },
      pen4: 'Only four stalls this time', none: 'Can’t reach this color yet', full: n => 'Pen is full, no room for ' + n + ' left', full0: 'The pen is full', rest: n => n + ' left', all: 'Uses it all up', penOk: 'Wait in the pen', sure: 'Tap again to start over', noUndo: 'Nothing to undo yet', wait: 'Send one to the pen first',
      stuck: 'The pen is packed', stuckSub: 'No sheep here has a place to knit', more: 'Add a stall', back: 'Undo one step', retry: 'Start over', win: ['All knitted!', 'Stitch perfect', 'So cozy', 'Nice knitting', 'All wrapped up'], gold: 'No extra stall: gold trim earned', plain: 'Finished with a little extra room', next: 'Next picture', replay: 'Knit it again', home: 'Home', allDone: 'All forty pictures are done', left: n => n + ' stitches left', doneN: (a, b) => a + ' / ' + b },
  };
})(typeof window === 'undefined' ? module.exports : window);
