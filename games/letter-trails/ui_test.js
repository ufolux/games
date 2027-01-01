// Install jsdom, then run node ui_test.js
const assert=require('node:assert/strict'),fs=require('node:fs'),{JSDOM}=require('jsdom');
const html=fs.readFileSync(__dirname+'/game/index.html','utf8');
const dom=new JSDOM(html,{url:'https://example.test/letter-trails/',runScripts:'outside-only'}),w=dom.window,d=w.document;
w.eval(fs.readFileSync(__dirname+'/game/puzzles.js','utf8'));
w.eval(html.match(/<script>\s*([\s\S]*?)<\/script>/)[1]);
const get=id=>d.getElementById(id),click=id=>get(id).click(),n=sel=>d.querySelectorAll(sel).length;
click('en');click('hint');assert.equal(n('.selected'),2);click('undo');assert.equal(n('.selected'),1);
click('cross');d.querySelector('.cell:not(.given):not(.start):not(.end)').click();assert.equal(n('.crossed'),1);
click('reset');assert.equal(n('.crossed'),0);click('check');assert(get('status').classList.contains('error'));
for(const lang of ['en','zh']){
  click(lang);
  for(let i=0;i<12;i++){
    get('levels').value=i;get('levels').dispatchEvent(new w.Event('change'));
    click('reset');for(const j of w.Trails.puzzles[lang][i].solution.slice(1))d.querySelector('[data-cell="'+j+'"]').click();
    click('check');assert(get('status').classList.contains('win'));assert.equal(get('letters').textContent,w.Trails.puzzles[lang][i].phrase)
  }
}
const saved=JSON.parse(w.localStorage.getItem('letter-trails-v1'));assert.equal(saved.solved.en.length,12);assert.equal(saved.solved.zh.length,12);assert.equal(saved.lang,'zh');assert.equal(saved.boards.zh11.won,true);
dom.window.close();console.log('UI: all 24 puzzles solved, bilingual switch, hints, undo, cross, reset, incorrect check and storage passed.');
