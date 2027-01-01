// Every word a player sees. {n} inside hint text is a reef patch, drawn as a coloured tag with its name.
var LANG = {
  zh: {
    title: '河豚占座', html: 'zh-CN',
    tag: '每行、每列、每种颜色各坐一只河豚，谁也别挨着谁。',
    look: '外观', looks: { reef: '礁石', jelly: '剥果冻' },
    names: {
      reef: ['粉珊瑚', '橙海葵', '黄海绵', '绿海草', '蓝贝壳', '紫海扇', '红海星', '白珍珠', '褐海带', '灰礁石'],
      jelly: ['草莓奶', '香橙', '芒果', '青苹果', '蓝汽水', '葡萄', '樱桃', '椰奶', '焦糖', '黑芝麻']
    },
    play: (n) => `玩第 ${n} 关`, level: (n) => `第 ${n} 关`, daily: '每日一局', dailyDone: '今日已完成', random: '随机一局', levels: '选关', settings: '设置', help: '玩法',
    pickSize: '要多大的一局？', again: '再来一次', next: '下一关', home: '回首页', more: '再来一局', keep: '接着玩', close: '知道了', done: '完成',
    undo: '撤销', hint: '提示', auto: '自动打叉', restart: '重来', apply: '照做', mine: '我自己来',
    language: '语言', sound: '声音', on: '开', off: '关', autoLong: '放好河豚后自动打叉',
    left: (n) => `还有 ${n} 只河豚没找到座位`,
    how: '点一下打叉，连点两下放河豚。按住划过去可以连着打叉，长按留个问号。',
    wrong: ['噗，这里坐不下！', '漏气了，不是这一格！', '跑掉了，再想想！'],
    right: ['坐好了！', '就是这里！', '好眼力！', '鼓起来了！'],
    winT: ['全都坐好了！', '漂亮！', '一只不差！'], winP: (t, k) => `用时 ${t}` + (k ? `，放错 ${k} 次` : '，一次都没放错'), last: '60 关全部通关！',
    loseT: '河豚都吓跑了', loseP: '三个气泡都破了。可以重来，也可以补满气泡接着玩。',
    making: '正在摆座位…',
    rules: [['每行每列一只', '一行里只能有一只，一列里也是。'], ['每种颜色一只', '同色的格子连成一块，每块只坐一只。'], ['谁也别挨着谁', '它们一鼓起来会扎到，斜着挨也不行。']],
    line: { row: '这一行', col: '这一列', rows: (k) => `这${k}行`, cols: (k) => `这${k}列` }, num: ['', '一', '两', '三'],
    h: {
      near: (b) => `{${b}}的河豚坐好了。同一行、同一列、同一块，还有紧挨着的格子，都不能再坐。`,
      onlyBed: (b) => `{${b}}只剩这一格，河豚就在这里。`, onlyLine: (l) => `${l}只剩这一格能坐，河豚就在这里。`,
      beds: (bs, l) => `${bs}剩下的格子都在${l}，${l}的别的格子就不能坐了。`,
      lines: (l, bs) => `${l}能坐的地方都在${bs}，${bs}的别的格子就不能坐了。`,
      blockBed: (b) => `要是坐在打叉的地方，{${b}}就一格都不剩了，所以不行。`, blockLine: (l) => `要是坐在打叉的地方，${l}就没处坐了，所以不行。`,
      fix: '这个叉打错了，先擦掉再往下想。', tell: '这一步不好推，直接告诉你：坐这里。', and: '和', tapX: '点一下打叉。', tapF: '连点两下放河豚。'
    },
    say: { cross: '叉', fish: '河豚', empty: '空', maybe: '问号', cell: (r, c, b, s) => `第${r}行第${c}列，${b}，${s}` }
  },
  en: {
    title: 'Puffer Patch', html: 'en',
    tag: 'One puffer in every row, column and colour. No two may touch.',
    look: 'Look', looks: { reef: 'Reef', jelly: 'Peel the jelly' },
    names: {
      reef: ['pink coral', 'orange anemone', 'yellow sponge', 'green seagrass', 'blue shells', 'purple fan', 'red starfish', 'white pearls', 'brown kelp', 'grey rocks'],
      jelly: ['strawberry milk', 'orange', 'mango', 'green apple', 'blue soda', 'grape', 'cherry', 'coconut', 'caramel', 'black sesame']
    },
    play: (n) => `Play level ${n}`, level: (n) => `Level ${n}`, daily: 'Daily board', dailyDone: 'Done for today', random: 'Random', levels: 'Levels', settings: 'Settings', help: 'How to play',
    pickSize: 'How big a board?', again: 'Try again', next: 'Next level', home: 'Home', more: 'Another one', keep: 'Keep going', close: 'Got it', done: 'Done',
    undo: 'Undo', hint: 'Hint', auto: 'Auto cross', restart: 'Restart', apply: 'Do it', mine: "I'll do it",
    language: 'Language', sound: 'Sound', on: 'On', off: 'Off', autoLong: 'Cross out for me after each puffer',
    left: (n) => (n === 1 ? '1 puffer still needs a seat' : `${n} puffers still need a seat`),
    how: 'Tap to cross out. Double-tap to seat a puffer. Drag to cross out many. Hold to leave a question mark.',
    wrong: ['Pfff! No room here.', 'All out of air. Not this one!', 'Off it goes. Think again!'],
    right: ['Snug!', "That's the spot!", 'Good eye!', 'All puffed up!'],
    winT: ['Everyone has a seat!', 'Beautiful!', 'Not one out of place!'], winP: (t, k) => `Time ${t}` + (k ? `, ${k} mistake${k > 1 ? 's' : ''}` : ', no mistakes'), last: 'All 60 levels done!',
    loseT: 'The puffers swam off', loseP: 'All three bubbles popped. Start over, or refill them and keep going.',
    making: 'Setting out the seats…',
    rules: [['One per row and column', 'Each row holds one puffer, and so does each column.'], ['One per colour', 'Each colour is one joined patch with one seat.'], ['No touching', 'They prickle when they puff up, so not even corner to corner.']],
    line: { row: 'this row', col: 'this column', rows: (k) => `these ${k} rows`, cols: (k) => `these ${k} columns` }, num: ['', 'one', 'two', 'three'],
    h: {
      near: (b) => `The puffer in {${b}} is settled. Its row, column and patch are taken, and so is every square that touches it.`,
      onlyBed: (b) => `{${b}} has one square left, so the puffer sits here.`, onlyLine: (l) => `Only one square is left in ${l}, so a puffer sits here.`,
      beds: (bs, l) => `What is left of ${bs} all lies in ${l}, so nothing else in ${l} can hold a puffer.`,
      lines: (l, bs) => `The open squares in ${l} all belong to ${bs}, so the rest of ${bs} is out.`,
      blockBed: (b) => `A puffer on a crossed square would leave {${b}} with nowhere to sit, so these are out.`, blockLine: (l) => `A puffer on a crossed square would leave ${l} with nowhere to sit, so these are out.`,
      fix: 'This cross is wrong. Clear it before you go on.', tell: "This one is hard to reason out, so here it is.", and: ' and ', tapX: 'Tap to cross them out.', tapF: 'Double-tap to seat it.'
    },
    say: { cross: 'crossed out', fish: 'puffer', empty: 'open', maybe: 'question mark', cell: (r, c, b, s) => `Row ${r}, column ${c}, ${b}, ${s}` }
  }
};
// Turns a step from Logic.next into words.
function explain(T, s) {
  const H = T.h, beds = (a) => a.map((b) => `{${b}}`).join(H.and);
  const line = (kind, k) => (k === 1 ? T.line[kind] : T.line[kind + 's'](T.num[k]));
  if (s.t === 'fix') return H.fix;
  if (s.t === 'tell') return H.tell;
  if (s.t === 'near') return H.near(s.beds[0]);
  if (s.t === 'only') return s.beds.length ? H.onlyBed(s.beds[0]) : H.onlyLine(line(s.unit.k, 1));
  if (s.t === 'block') return s.beds.length ? H.blockBed(s.beds[0]) : H.blockLine(line(s.unit.k, 1));
  if (s.t === 'beds') return H.beds(beds(s.beds), line(s.kind, s.k));
  return H.lines(line(s.kind, s.k), beds(s.beds));
}
if (typeof module !== 'undefined') module.exports = { LANG, explain };
