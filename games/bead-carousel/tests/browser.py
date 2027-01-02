import json, os, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=(root/'game/index.html').as_uri()
def route(state):
 return json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require(process.argv[1]).solve(JSON.parse(process.argv[2]))))",str(root/'game/engine.js'),json.dumps(state)],text=True))
with sync_playwright() as p:
 config={'args':['--no-sandbox']}
 if os.getenv('CHROME'):config['executable_path']=os.environ['CHROME']
 browser=p.chromium.launch(**config)
 for w,h in [(320,568),(360,640),(390,844),(430,932),(844,390),(1280,900)]:
  touch=w<900
  page=browser.new_page(locale='zh-CN',viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,reduced_motion='reduce')
  errors=[];page.on('pageerror',lambda error: errors.append(str(error)))
  page.goto(url)
  state=lambda:page.evaluate("JSON.parse(localStorage.getItem('bead-carousel-v1'))")
  action=lambda locator: locator.tap() if touch else locator.click()
  assert page.evaluate('document.body.scrollWidth <= innerWidth')
  action(page.locator('#lang'));assert page.locator('html').get_attribute('lang')=='en'
  assert page.locator('.block.ready').first.bounding_box()['height']>=44
  if w==390 and os.getenv('COVER'):
   page.locator('#lang').tap();page.locator('.machine').screenshot(path=os.environ['COVER']);page.screenshot(path='/tmp/bead-carousel-mobile.png');page.locator('#lang').tap()
  action(page.locator('#hint'));assert page.locator('.hinted').count()==1
  initial=state()['state'];moves=route(initial)
  action(page.locator('[data-lane="'+str(moves[0])+'"]'));assert state()['state']!=initial
  page.reload();assert state()['state']!=initial
  action(page.locator('#undo'));assert state()['state']==initial
  if w==390:
   page.evaluate("let s=JSON.parse(localStorage.getItem('bead-carousel-v1'));s.unlocked=30;localStorage.setItem('bead-carousel-v1',JSON.stringify(s))")
   page.reload()
   levels=[1,7,15,23,30]
  else:levels=[1]
  for n in levels:
   if page.locator('#modal').is_visible():action(page.locator('#next'))
   if state()['level']!=n:
    action(page.locator('#levels'));action(page.locator('[data-level="'+str(n)+'"]'))
   for i in route(state()['state']):action(page.locator('[data-lane="'+str(i)+'"]'))
   page.locator('#modal').wait_for(state='visible')
   assert state()['ended'] and not any(state()['state']['targets'])
  assert not errors,errors
  print('Passed',w,h, flush=True)
  page.close()
 browser.close()
