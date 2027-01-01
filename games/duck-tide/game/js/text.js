// 所有文字，中文和英文各一份
(function (root) {
'use strict';
root.DuckText = {
  zh: {
    title: '百万鸭军', sub: '挖开泡沫，把螃蟹潮冲回去', play: '开始', levels: '选关', level: n => `第 ${n} 关`, back: '返回', lang: 'English',
    win: '守住啦！', lose: '螃蟹上岸了', next: '下一关', retry: '再来一次', home: '主页', resume: '继续', paused: '暂停', time: s => `用时 ${s} 秒`, left: n => `还剩 ${n} 只螃蟹`, kill: n => `冲走 ${n} 只螃蟹`,
    warn: '要涨潮了', surge: '涨潮！', boss: '大螃蟹来了', open: '开门啦！', frenzy: '鸭军反攻！', allDone: '全部通关！',
    tips: { 0: ['左右拖动，小黄鸭会自己发射', '穿过绿门，一只变十只', '对准泡沫，挖通就能过粉门'], 1: ['粉门开一会儿，泡沫就会涨回来'], 3: ['中路别空太久，螃蟹会冲下来'], 4: ['×999 很远，先把中路填满再去'], 8: ['大螃蟹要很多鸭子一起啄'], 12: ['涨潮时螃蟹会变快，提前补中路'], 16: ['两条路都会来螃蟹，来回补'] },
    loading: '正在放水…', noGl: '这台设备的浏览器打不开 3D 画面，换个浏览器试试。', chapters: ['认识倍增门', '贪不贪 ×999', '大螃蟹', '涨潮', '两边都要守']
  },
  en: {
    title: 'Duck Tide', sub: 'Dig through the foam, push back the crab tide', play: 'Play', levels: 'Levels', level: n => `Level ${n}`, back: 'Back', lang: '中文',
    win: 'Tide turned!', lose: 'The crabs got in', next: 'Next level', retry: 'Try again', home: 'Home', resume: 'Resume', paused: 'Paused', time: s => `Time ${s} s`, left: n => `${n} crabs left`, kill: n => `${n} crabs washed away`,
    warn: 'Tide is rising', surge: 'High tide!', boss: 'Giant crab!', open: 'Gate open!', frenzy: 'Ducks strike back!', allDone: 'All levels cleared!',
    tips: { 0: ['Drag left and right. Ducks fire by themselves', 'Through the green gate, one duck becomes ten', 'Aim at the foam and dig to the pink gate'], 1: ['Foam grows back a moment after a pink gate opens'], 3: ['Don\'t leave the middle empty for long'], 4: ['×999 is far. Fill the middle first'], 8: ['A giant crab takes a lot of pecking'], 12: ['Crabs speed up at high tide. Fill the middle early'], 16: ['Crabs come down both lanes. Keep switching'] },
    loading: 'Filling the tub…', noGl: 'This browser can\'t show 3D graphics. Please try another one.', chapters: ['Meet the gates', 'Greedy for ×999', 'Giant crabs', 'High tide', 'Two fronts']
  }
};
})(typeof globalThis !== 'undefined' ? globalThis : this);
