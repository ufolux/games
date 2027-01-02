const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const root=path.join(__dirname,'../game'),dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{runScripts:'outside-only',url:'https://example.test/petal-strings/?test=1'});
const w=dom.window,d=w.document; w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
const click=s=>d.querySelector(s).click(),wait=ms=>new Promise(r=>setTimeout(r,ms)); Object.defineProperty(w.navigator,'language',{value:'zh-CN'});w.eval(fs.readFileSync(path.join(root,'game.js'),'utf8'));
(async()=>{
 click('#lang');assert.equal(d.documentElement.lang,'en');
 click('[data-lane="0"]');click('[data-basket="0"]');assert.equal(w.__petal.state.basket.length,1);
 click('#undo');assert.equal(w.__petal.state.basket.length,0);
 click('#hint');assert.equal(d.querySelectorAll('.hint').length,1);click('#reset');
 for(let i=1;i<=30;i++){
  const {solution,total}=w.__petal.levelData(i);assert.equal(w.__petal.level,i);assert.ok(w.__petal.solve(w.__petal.state)?.length);
  for(const m of solution){click(`[data-lane="${m.lane}"]`);click(`[data-hook="${m.hook}"]`);}
  assert.equal(w.__petal.state.counts.reduce((a,b)=>a+b,0),total);await wait(230);assert.equal(d.querySelector('#dialog').open,true);
  if(i<30)click('#advance');
 }
 assert.equal(JSON.parse(w.localStorage.getItem('petal-strings-v1')).unlocked,30);
 console.log('Passed: 30 levels through DOM event bindings, solver route, language, basket, undo, hint, progress persistence.');
 dom.window.close();
})().catch(e=>{console.error(e);dom.window.close();process.exitCode=1});
