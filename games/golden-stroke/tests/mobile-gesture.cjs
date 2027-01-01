const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:360,height:640},locale:'en-US',hasTouch:true,isMobile:true});
 const cdp=await page.context().newCDPSession(page);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(pathToFileURL(path.resolve(__dirname,'../game/index.html')).href);
 const input=async(type,point)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:point?[{x:point.x,y:point.y,id:0}]:[]});
 const point=async(n,dx=0,dy=0)=>{const box=await page.locator('[data-node="'+n+'"] .rim').boundingBox();assert(box);return {x:box.x+box.width/2+dx,y:box.y+box.height/2+dy}};
 const selectLevel=async(i)=>{await page.locator('#levels').tap();await page.locator('[data-i="'+i+'"]').tap()};
 for(const size of [{width:320,height:568},{width:360,height:640},{width:390,height:844},{width:844,height:390}]){
  await page.setViewportSize(size);
  for(const selector of ['#language','#prev','#next','#undo','#restart','#hint','.back']){
   const b=await page.locator(selector).boundingBox();assert(b.width>=44&&b.height>=44,selector+' has undersized target');
   assert(b.x>=0&&b.x+b.width<=size.width&&b.y>=0&&b.y+b.height<=size.height+1,selector+' is not comfortably visible at '+JSON.stringify(size));
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),size.width);
 }
 await page.setViewportSize({width:360,height:640});
 // A diagonal across the window grid is not a legal edge from its top-left dot.
 await selectLevel(7);
 await input('touchStart',await point(0));await input('touchMove',await point(8));await input('touchEnd');
 assert.deepEqual(await page.evaluate(()=>path),[0],'a crossing without an allowed direct edge must not jump');
 await page.locator('#restart').tap();
 // On level 8, swipe vertically along nodes 0,3,6 with entirely missing intermediate samples.
 await selectLevel(7);
 await input('touchStart',await point(0));await input('touchMove',await point(6));await input('touchEnd');
 assert.deepEqual(await page.evaluate(()=>path),[0,3,6]);
 // Near misses on touch should be accepted. The guide appears before the stroke finishes.
 await page.locator('#restart').tap();
 await input('touchStart',await point(0,18,-2));
 assert.equal(await page.locator('#guide').getAttribute('visibility'),'visible');
 await input('touchMove',await point(3,18,0));await input('touchCancel');
 assert.deepEqual(await page.evaluate(()=>path),[0,3]);
 assert.equal(await page.locator('#guide').getAttribute('visibility'),'hidden');
 // An interrupted finger does not leave the board trapped; taps continue normally.
 await page.touchscreen.tap(...Object.values(await point(6)));
 assert.deepEqual(await page.evaluate(()=>path),[0,3,6]);
 // A second drag may immediately resume after a cancel and win using sparse touch events.
 await selectLevel(0);
 const solution=await page.evaluate(()=>levels[0].solution);
 await input('touchStart',await point(solution[0]));
 for(const n of solution.slice(1))await input('touchMove',await point(n));
 await input('touchEnd');await page.locator('#win').waitFor({state:'visible'});
 assert.equal(errors.length,0,errors.join('\n'));
 console.log('Passed 4 phone viewport layouts, sparse fast-swipe interpolation, touch tolerance, cancellation and direct touch completion.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
