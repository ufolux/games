// 界面文字，中英文
export const NAME = { zh: '小獭修理铺', en: 'Otter Fix' };
const T = {
  zh: {
    start: '开工', again: '再修一次', resume: '接着修', fixed: '已修好', look: '拖一拖，转着看',
    tear: '拆开看看', hub: '逐个修好', build: '装回去', paint: '刷上新颜色', stick: '贴几张贴纸', done: '修好啦！',
    tScrew: '点螺丝，把它拧下来', tPart: p => `点一下${p}，取出来`, tHub: n => `点零件开始修，还剩 ${n} 件`, tHubEnd: '全都修好了',
    bPart: p => `把${p}装回去`, bScrew: '点螺丝，把它拧紧', bWrong: p => `先装${p}`, goBuild: '开始组装',
    sponge: '按住海绵，把泥擦掉', wipe: '按住海绵，把灰擦掉', wash: '按住气吹，把泥吹走', drill: '按住电动刷，把锈刷掉', blower: '按住气吹，把灰吹走', spotless: '一尘不染！', shiny: '锃亮！', airy: '干干净净！',
    solder: '焊接电路', solderT: '从任意一点出发，一笔走完所有线路', solder2: '标 ×2 的线要走两遍', stuck: '走进死路了，点撤销退几步',
    wires: '理顺电线', wiresT: n => `拖动插头互换，让灯全变绿　${n}`, pipes: '接通线路', pipesT: n => `点方块转一转，让灯都亮　${n}`, solved: '通电了！',
    hint: '提示', undo: '撤销', reset: '重来',
    paintT: '刷满整个外壳，正面和背面都要', paintMore: '刷好了，可以再换颜色画几笔', fill: '整罐倒上', next: '完成', flip: '翻面', want: '客人想要',
    stickT: '把贴纸拖到上面', stickSel: '拖动可以挪位置', size: '大小', give: '交给客人', before: '修之前', after: '修好后', home: '回到店里', nextJob: '下一件',
    newStick: '送你一张新贴纸', sound: '声音', back: '返回', praise: ['漂亮！', '修得真好！', '闪闪发光！'], load: '正在摆好工作台', lost: '画面中断了，正在恢复',
    parts: { front: '前壳', back: '后盖', screen: '屏幕', keys: '按键', board: '电路板', lens: '镜头', flash: '闪光灯', roller: '出片滚轴', grill: '喇叭网', knobs: '旋钮', antenna: '天线', shell: '外壳', dial: '表盘', bells: '铃铛', bezel: '金属圈', gears: '机芯', body: '机身', head: '脑袋', arms: '手臂', door: '胸前盖板', core: '心脏电池', tracks: '履带', lid: '盖子', budL: '左耳机', budR: '右耳机', plate: '内托' },
    jobs: {
      console: { n: '掌机', who: '兔子阿团', q: '在旧纸箱底翻到的，小时候天天玩它。想要草莓粉色的！', ok: '开机了！还是那张笑脸。这个粉色，我太喜欢了！', alt: '开机了！还是那张笑脸。这颜色比我想的还好看！' },
      camera: { n: '拍立得', who: '狐狸小满', q: '掉进河边泥里好几年了。还能拍照吗？配薄荷绿应该很清爽。', ok: '咔嚓！第一张就拍你。薄荷绿真清爽！', alt: '咔嚓！第一张就拍你。你挑的颜色真有眼光！' },
      radio: { n: '收音机', who: '熊爷爷', q: '它陪我听了三十年的晚间故事。刷成番茄红，老伴一定认得。', ok: '听，声音出来了……就是这个番茄红，一点没变。', alt: '听，声音出来了……换身新衣服，它也精神了。' },
      clock: { n: '闹钟', who: '企鹅波波', q: '没有它我天天迟到。要亮亮的柠檬黄，一睁眼就看得见！', ok: '叮铃铃！柠檬黄好醒目，明天一定不迟到！', alt: '叮铃铃！这下一睁眼就看得见，明天一定不迟到！' },
      robot: { n: '小机器人', who: '青蛙呱呱', q: '雨天忘在院子里，它就不动了。请救救它！它最喜欢天蓝色。', ok: '它眨眼睛了！天蓝色是它的最爱，谢谢你！', alt: '它眨眼睛了！它好像很喜欢这身新颜色，谢谢你！' },
      buds: { n: '耳机盒', who: '猫咪墨墨', q: '埋在花盆里的，别问我为什么。修成薰衣草紫，我就不生气了。', ok: '喵，薰衣草紫……好吧，我原谅花盆了。', alt: '喵，这颜色……还挺配我的。我原谅花盆了。' },
    },
  },
  en: {
    start: 'Start repair', again: 'Repair again', resume: 'Keep going', fixed: 'Repaired', look: 'Drag to look around',
    tear: 'Take it apart', hub: 'Fix each part', build: 'Put it back', paint: 'Fresh paint', stick: 'Add stickers', done: 'All fixed!',
    tScrew: 'Tap a screw to take it out', tPart: p => `Tap the ${p} to lift it out`, tHub: n => `Tap a part to fix it. ${n} to go`, tHubEnd: 'Every part is fixed',
    bPart: p => `Put the ${p} back`, bScrew: 'Tap a screw to tighten it', bWrong: p => `The ${p} goes first`, goBuild: 'Put it together',
    sponge: 'Hold the sponge and scrub off the mud', wipe: 'Hold the sponge and wipe off the dust', wash: 'Hold the blower and blast the mud away', drill: 'Hold the brush and grind off the rust', blower: 'Hold the blower and puff the dust away', spotless: 'Spotless!', shiny: 'So shiny!', airy: 'Squeaky clean!',
    solder: 'Solder the circuit', solderT: 'Start anywhere. Trace every line in one go', solder2: 'Lines marked ×2 need two passes', stuck: 'Dead end. Undo a few steps',
    wires: 'Sort the wires', wiresT: n => `Drag plugs to swap until all lights are green  ${n}`, pipes: 'Connect the circuit', pipesT: n => `Tap tiles to turn them and light every bulb  ${n}`, solved: 'Power’s on!',
    hint: 'Hint', undo: 'Undo', reset: 'Restart',
    paintT: 'Cover the whole case, front and back', paintMore: 'All covered. Add more colours if you like', fill: 'Pour it on', next: 'Done', flip: 'Flip', want: 'They asked for',
    stickT: 'Drag stickers onto it', stickSel: 'Drag a sticker to move it', size: 'Size', give: 'Hand it over', before: 'Before', after: 'After', home: 'Back to shop', nextJob: 'Next job',
    newStick: 'You got a new sticker', sound: 'Sound', back: 'Back', praise: ['Lovely!', 'Great work!', 'It sparkles!'], load: 'Setting up the workbench', lost: 'Picture lost, restoring',
    parts: { front: 'front shell', back: 'back cover', screen: 'screen', keys: 'buttons', board: 'circuit board', lens: 'lens', flash: 'flash', roller: 'film roller', grill: 'speaker grille', knobs: 'knobs', antenna: 'antenna', shell: 'case', dial: 'dial', bells: 'bells', bezel: 'metal rim', gears: 'clockwork', body: 'body', head: 'head', arms: 'arms', door: 'chest panel', core: 'heart battery', tracks: 'treads', lid: 'lid', budL: 'left earbud', budR: 'right earbud', plate: 'inner tray' },
    jobs: {
      console: { n: 'Handheld console', who: 'Dumpling the rabbit', q: 'I found it at the bottom of an old box. I played it every day! Strawberry pink, please.', ok: 'It turns on! Same old smile. And this pink is perfect!', alt: 'It turns on! Same old smile. This colour is even better than I pictured!' },
      camera: { n: 'Instant camera', who: 'Maple the fox', q: 'It sat in river mud for years. Can it still take photos? Mint green would be so fresh.', ok: 'Click! The first photo is of you. Mint was the right call!', alt: 'Click! The first photo is of you. You have a good eye for colour!' },
      radio: { n: 'Radio', who: 'Grandpa Bear', q: 'Thirty years of bedtime stories came out of it. Tomato red, so my wife knows it right away.', ok: 'Listen, it works… Tomato red, just as it was.', alt: 'Listen, it works… and it looks lively in its new coat.' },
      clock: { n: 'Alarm clock', who: 'Bobo the penguin', q: 'Without it I’m late every day. Bright lemon yellow, so I see it when I wake up!', ok: 'Ring ring! So bright! I won’t be late tomorrow!', alt: 'Ring ring! I’ll see it the moment I wake. No more being late!' },
      robot: { n: 'Little robot', who: 'Ribbit the frog', q: 'I left it out in the rain and it stopped moving. Please save it! It loves sky blue.', ok: 'It blinked! Sky blue is its favourite. Thank you!', alt: 'It blinked! I think it likes its new colour. Thank you!' },
      buds: { n: 'Earbud case', who: 'Inky the cat', q: 'It was buried in a flowerpot. Don’t ask. Make it lavender and I’ll stop sulking.', ok: 'Meow. Lavender… fine, I forgive the flowerpot.', alt: 'Meow. This colour… suits me, actually. I forgive the flowerpot.' },
    },
  },
};
export const text = lang => T[lang] || T.zh;
export const WHO = { console: 'rabbit', camera: 'fox', radio: 'bear', clock: 'penguin', robot: 'frog', buds: 'cat' };
