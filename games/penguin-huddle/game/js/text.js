// 所有文字。改名只改两处 title、big 和 index.html
(function (G) {
  G.Text = {
    zh: { title: '企鹅抱团', big: ['企鹅', '抱团'], sub: '同色的小企鹅，想挤在一起取暖', start: '开始滑', go: n => '继续第 ' + n + ' 关', goFree: '接着滑不停', pick: '选关', free: '滑不停', level: n => '第 ' + n + ' 关', freeN: n => '滑不停 ' + n, lang: 'EN', loading: '小企鹅正在排队',
      lands: ['晨雪', '薄荷湾', '晚霞坡', '极光夜', '星星湖'], open: '开门', come: '请进', undo: '撤回', hint: '提示', more: '加长', retry: '重来',
      tips: { 1: '点一格冰台，靠冰道的同色企鹅就滑出去', '1b': '它们绕着圈，看到同色又有空位就自己进去', 2: '冰道挤不下时，点空冰台开门接它们', 3: '冰道能挤几只，看上面的牌子', 13: '盖着雪的企鹅，轮到它靠边才看得清颜色', 25: '冻住的冰台，等别处抱团几次才会化开' },
      full: '冰道太挤了，先让几只进来', ice: n => '再抱团 ' + n + ' 次就化开', hintGo: '放这一格', hintDoor: '等这种颜色滑到门口再开门', noway: '这样不好走了，先撤回几步试试', moreOk: '冰道多挤四只', moreNo: '这一关已经加长过了', nothing: '还没有能撤回的',
      huddle: ['抱团啦', '好暖和', '挤一挤', '真舒服', '暖烘烘'], combo: n => '连着 ' + n + ' 团', win: ['全都抱上啦', '一只也不冷', '暖暖的一夜', '挤成一团', '滑得真漂亮'], steps: (n, m) => '点了 ' + n + ' 次，三颗星要 ' + m + ' 次以内', next: '下一关', again: '再滑一遍', home: '回首页', stuck: '冰道堵住了', stuckSub: '退一步，或者把冰道加长四只', allDone: '六十关全都抱上了' },
    en: { title: 'Penguin Huddle', big: ['Penguin', 'Huddle'], sub: 'Same colours want to keep each other warm', start: 'Start sliding', go: n => 'Continue level ' + n, goFree: 'Continue endless', pick: 'Levels', free: 'Endless', level: n => 'Level ' + n, freeN: n => 'Endless ' + n, lang: '中文', loading: 'Penguins are lining up',
      lands: ['Morning snow', 'Mint bay', 'Sunset slope', 'Aurora night', 'Star lake'], open: 'Open', come: 'Come in', undo: 'Undo', hint: 'Hint', more: 'Longer', retry: 'Restart',
      tips: { 1: 'Tap a shelf: the colour by the lane slides out', '1b': 'They circle until they spot their colour and a free place', 2: 'Lane too full? Tap the empty shelf to let them in', 3: 'The sign on top shows how many fit in the lane', 13: 'Snowy ones show their colour once they reach the edge', 25: 'Frozen shelves thaw after a few huddles elsewhere' },
      full: 'The lane is too crowded', ice: n => 'Thaws after ' + n + ' more huddle' + (n === 1 ? '' : 's'), hintGo: 'Release this one', hintDoor: 'Open when this colour is next at the door', noway: 'This gets tricky. Try undoing a few steps', moreOk: 'Room for four more', moreNo: 'Already longer on this level', nothing: 'Nothing to undo yet',
      huddle: ['Huddle!', 'So warm', 'Snug!', 'Cosy', 'Toasty'], combo: n => n + ' in a row', win: ['All snuggled up', 'Nobody is cold', 'What a warm night', 'One big huddle', 'Smooth sliding'], steps: (n, m) => n + ' taps (' + m + ' or fewer for 3 stars)', next: 'Next level', again: 'Play again', home: 'Home', stuck: 'The lane is jammed', stuckSub: 'Step back, or make room for four more', allDone: 'All sixty levels are warm' },
  };
})(typeof window === 'undefined' ? module.exports : window);
