// Plays the real page with taps: tutorial, tabs, sheets, language, launch, finish a station, next route, reload, reset.
import {openGame} from './shot.mjs';import assert from 'assert';
const out=process.argv[2],W=+process.argv[3]||390,H=+process.argv[4]||844,lang=process.argv[5]||'zh-CN';
const {p,errors,close}=await openGame({W,H,lang});const shot=n=>p.screenshot({path:`${out}/f-${W}-${n}.png`});
const ff=s=>p.evaluate(s=>{const{G}=__game();for(let i=0;i<s*20;i++){G.step(.05);if(i%40)G.events.length=0}},s);
await p.waitForTimeout(400);await p.click('#bStart');await p.waitForTimeout(300);
assert(await p.isVisible('#coach'));await p.click('[data-u=suit2]');assert.equal(await p.evaluate(()=>__game().G.have.size),1);assert.equal(await p.textContent('#gems'),'1');
await ff(60);await p.waitForTimeout(300);await p.click('.card >> nth=0',{force:true});await p.waitForTimeout(250);assert(await p.evaluate(()=>__game().G.up.walk)>=1);
await p.click('[data-tab="1"]');await p.waitForTimeout(100);await shot('rocket-tab');await p.click('[data-tab="1"]');assert(!await p.isVisible('#cards'));await p.click('[data-tab="2"]');assert(await p.isVisible('#cards'));
await p.click('#bTasks');await shot('tasks');const ok=await p.$('[data-a=claim]:not([disabled])');assert(ok);await ok.click();await p.click('[data-a=close]');
await p.click('[data-nav=crew]');await p.evaluate(()=>{__game().D.gems=20});await p.click('[data-a=close]');await p.click('[data-nav=crew]');await p.click('[data-crew=ticket]');assert.equal(await p.evaluate(()=>__game().G.crewK('ticket')),1);await shot('crew');await p.click('[data-a=close]');
// tap a busy desk
const tap=await p.evaluate(()=>{const{G,V}=__game();const d=G.st[0].desks.find(d=>d.p?.st==='serve')||G.st[0].desks[0];return[V.X(d.x),V.Y(d.y),d.t]});await p.mouse.click(tap[0],tap[1]);
// watch a launch
await p.evaluate(()=>{const{G}=__game();for(let i=0;i<9e3&&G.rocket.st!=='launch';i++){G.step(.05);if(G.rocket.st!=='launch')G.events.length=0}});await p.waitForTimeout(1000);await shot('launch');
await p.waitForTimeout(2200);await shot('paid');
// finish the station with taps on the marks
for(let i=0;i<14;i++){await p.evaluate(()=>{const{G,V,refresh}=__game();G.coins=1e7;V.scroll=i=>i;V.scroll=0;refresh()});const b=await p.$$('.mark');if(!b.length)break;await p.evaluate(()=>{document.querySelectorAll('.mark')[0].click()});}
assert(await p.evaluate(()=>__game().G.done()));await p.waitForTimeout(1700);await shot('done');
await p.click('.go');await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>__game().G.S.id),'moon');await p.click('[data-nav=routes]');await shot('routes');await p.click('[data-go="0"]');await p.waitForTimeout(200);assert.equal(await p.evaluate(()=>__game().G.have.size),12);
await p.click('#bSet');await p.click('#sheet [data-lang=en]');assert.equal(await p.textContent('#sheet h2'),'Settings');await shot('settings');await p.click('[data-a=close]');await p.waitForTimeout(200);await shot('english');
// come back an hour later
await p.evaluate(()=>{const{save}=__game();save()});await p.evaluate(()=>{const k='space-queue-v1',d=JSON.parse(localStorage[k]);d.st[0].at-=36e5;d.st[0].rate=5000;localStorage[k]=JSON.stringify(d);Storage.prototype.setItem=()=>{}});await p.reload();await p.waitForTimeout(500);assert(/150K/.test(await p.textContent('#gain')),await p.textContent('#gain'));await shot('back');
await p.click('#bStart');await p.click('#bSet');await p.click('[data-a=reset]');await p.click('[data-a=reset]');assert.equal(await p.evaluate(()=>__game().G.have.size),0);
assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);console.log('flow ok',W,H,errors);await close();
