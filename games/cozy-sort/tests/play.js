// npm install --no-save jsdom; node games/cozy-sort/tests/play.js
const assert=require('node:assert/strict'), fs=require('fs'), path=require('path'), {JSDOM}=require('jsdom');
const root=path.join(__dirname,'../game'), html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const dom=new JSDOM(html,{runScripts:'outside-only',url:'https://example.test/games/cozy-sort/'});
const w=dom.window, d=w.document;
w.HTMLDialogElement.prototype.showModal=function(){this.open=true};
w.HTMLDialogElement.prototype.close=function(){this.open=false};
Object.defineProperty(w.navigator,'language',{value:'zh-CN'});w.eval(['art.js','game.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n'));
const get=()=>JSON.parse(w.localStorage.getItem('cozy-sort-v1')), click=id=>d.getElementById(id).click();
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  assert.equal(d.documentElement.lang,'zh-CN');click('lang');assert.equal(d.documentElement.lang,'en'); assert.equal(get().lang,'en');
  // Stash a future-order item, undo, then recover a full tray with undo.
  const first=get().state, future=first.items.filter(i=>i.g>0);
  const pick=i=>d.querySelector('[data-id="'+i.id+'"]').click();
  pick(future[0]);assert.equal(get().state.tray.length,1);click('undo');assert.equal(get().state.tray.length,0);assert.equal(get().state.undo,2);
  for(const i of future.slice(0,7))pick(i);assert.equal(get().state.ended,'loss');await wait(260);click('rescue');assert.equal(get().state.ended,null);assert.equal(get().state.tray.length,6);
  click('reset');click('yes');
  // Exercise hint and shuffle, ensure neither modifies counts.
  click('hint');assert.equal(get().state.hint,2);click('shuffle');assert.equal(get().state.shuffle,1);assert.equal(get().state.moves,0);
  click('reset');click('yes');
  for(let n=1;n<=30;n++){
    const initial=get().state;assert.equal(initial.n,n);
    // Store a later order object one turn early; it must auto-match on the next wave.
    pick(initial.items.find(i=>i.g===1));assert.equal(get().state.tray.length,1);
    while(!get().state.ended){
      const s=get().state, order=s.types.slice(s.orderIndex,s.orderIndex+3);
      const item=s.items.find(i=>!i.taken&&order.includes(i.type)&&(s.counts[i.type]||0)<s.count);
      assert.ok(item,'solvable level '+n);pick(item);
    }
    assert.equal(get().state.ended,'win');assert.equal(get().state.tray.length,0);assert.equal(get().state.items.filter(i=>!i.taken).length,0);
    assert.equal(get().stars[n],3);await wait(260);assert.equal(d.getElementById('modal').open,true);
    if(n<30)click('next');
  }
  assert.equal(get().unlocked,30);console.log('Passed: bilingual UI, undo, full-tray loss, recovery, hint, shuffle, 30 complete levels, auto-match and progression.');dom.window.close()
})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1});
