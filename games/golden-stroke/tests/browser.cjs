const { chromium }=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'en-US',hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(path.resolve(__dirname,'../game/index.html')).href);
 const all=await page.evaluate(()=>levels.map(l=>l.solution));
 const hit=async(n)=>{const r=await page.locator('[data-node="'+n+'"] .rim').boundingBox();assert(r,'visible dot');await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)};
 await hit(7); await hit(4); await hit(1); await hit(2); await hit(3); await hit(4);
 assert.match(await page.locator('#statusText').textContent(),/No unused groove/);
 await page.locator('#undo').click();await page.locator('#restart').click();
 await page.locator('#hint').click();assert.equal(await page.locator('.node.hint').getAttribute('data-node'),'4');
 await hit(4);await hit(1);await page.reload();assert.equal(await page.locator('#count').textContent(),'1 / 8');
 await page.locator('#restart').click();
 for(let i=0;i<all.length;i++){
  for(const n of all[i])await hit(n);
  await page.locator('#win').waitFor({state:'visible'});assert.match(await page.locator('#statusText').textContent(),/Every groove/);
  await page.locator('#advance').click();
 }
 await page.locator('#close').click();
 assert.match(await page.locator('#finished').textContent(),/12 \/ 12/);
 await page.locator('#language').click();assert.equal(await page.locator('#title').textContent(),'一笔成金');await page.reload();assert.equal(await page.locator('#title').textContent(),'一笔成金');
 await page.locator('#levels').click();await page.locator('[data-i="0"]').click();await page.locator('#language').click();
 // Desktop pointer drag across the actual nodes on a resized viewport.
 await page.setViewportSize({width:1000,height:850});
 const centers=await page.evaluate(()=>levels[0].solution.map(i=>{const r=document.querySelector('[data-node="'+i+'"] .rim').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));
 await page.mouse.move(...centers[0]);await page.mouse.down();
 // Drag on the outline, with enough samples to catch each endpoint.
 for(const center of centers.slice(1))await page.mouse.move(...center,{steps:12});
 await page.mouse.up();await page.locator('#win').waitFor({state:'visible'});
 assert.equal(errors.length,0,errors.join('\n'));console.log('Passed all 12 levels via real touch taps, stuck/undo/hint/restart, save/reload, language, and desktop drag.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
