const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),L=require('../game/logic');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
for(const viewport of [{width:390,height:844},{width:1280,height:900}]){
 const page=await browser.newPage({locale:'zh-CN',viewport,hasTouch:viewport.width<500});const errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.goto('file://'+path.resolve(__dirname,'../game/index.html'));await page.locator('#lang').click();assert.equal(await page.locator('html').getAttribute('lang'),'en');
 await page.locator('#hint').click();assert.equal(await page.locator('.hinted').count(),1);
 await page.locator('.hinted').click();await page.locator('#undo').click();
 const get=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('fish-shuttle-v1')).state);
 assert.equal((await get()).turns,0);
 for(let level=1;level<=30;level++){const s=await get();assert.equal(s.level,level);const solution=L.solve(s);assert(solution);for(const c of solution){const b=page.locator('[data-col="'+c+'"]');if(viewport.width<500)await b.tap();else await b.click()}
 assert.equal((await get()).status,'win');assert(await page.locator('#modal').isVisible());if(level<30)await page.locator('#primary').click()}
 await page.reload();assert.equal((await get()).status,'win');assert.equal(await page.locator('html').getAttribute('lang'),'en');
 assert.equal(errs.length,0,errs.join('\n'));console.log('30 levels via real controls at',viewport);await page.close();
}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
