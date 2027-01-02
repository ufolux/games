const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{JSDOM}=require('jsdom');
const root=path.join(__dirname,'../game'),dom=new JSDOM(fs.readFileSync(path.join(root,'index.html'),'utf8'),{runScripts:'outside-only',url:'https://example.test/'});
const w=dom.window,d=w.document;w.HTMLDialogElement.prototype.showModal=function(){this.open=true};w.HTMLDialogElement.prototype.close=function(){this.open=false};
Object.defineProperty(w.navigator,'language',{value:'zh-CN'});w.eval(fs.readFileSync(path.join(root,'game.js'),'utf8'));
const get=()=>JSON.parse(w.localStorage.getItem('bus-boulevard-v1')),click=id=>d.getElementById(id).click(),car=id=>d.querySelector('[data-id="'+id+'"]').click();
const free=(c,s)=>{let [dx,dy]=[[1,0],[0,1],[-1,0],[0,-1]][c.dir];for(let x=c.x+dx,y=c.y+dy;x>=0&&y>=0&&x<s.size&&y<s.size;x+=dx,y+=dy)if(s.cars.some(a=>a.x===x&&a.y===y))return false;return true};
click('lang');assert.equal(d.documentElement.lang,'en');const first=get().state;
let blocked=first.cars.find(c=>!free(c,first));if(blocked){car(blocked.id);assert.deepEqual(get().state,first)}
click('hint');assert.equal(get().state.hint,2);car(0);assert.equal(get().state.departed,1);click('undo');assert.equal(get().state.departed,0);assert.equal(get().state.undo,2);click('reset');click('yes');
for(let n=1;n<=30;n++){const initial=get().state;assert.equal(initial.level,n);for(const c of initial.cars){assert.ok(free(c,get().state),'generator legal path');car(c.id)}assert.equal(get().state.ended,'win');assert.equal(get().state.departed,initial.total);assert.equal(get().state.queue.length,0);if(n<30)click('next')}
assert.equal(get().unlocked,30);console.log('30 solvable levels; clear-exit rules, boarding, hints, undo, bilingual and progression verified.');dom.window.close();
