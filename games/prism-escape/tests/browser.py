from pathlib import Path
from playwright.sync_api import sync_playwright
import os
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as playwright:
 browser=playwright.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 for w,h in [(320,568),(390,844),(430,932),(844,390),(1280,900)]:
  mobile=w<1000
  page=browser.new_page(locale='zh-CN',viewport={'width':w,'height':h},has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  assert page.evaluate('document.body.scrollWidth<=innerWidth')
  assert page.locator('#undo').bounding_box()['height']>=44
  if w==390:
   page.locator('.board-frame').screenshot(path='/tmp/prism-board.png')
   page.screenshot(path='/tmp/prism-screen.png')
  page.locator('#lang').click();assert page.locator('html').get_attribute('lang')=='en'
  state=lambda:page.evaluate("JSON.parse(localStorage.getItem('prism-escape-v1')).state")
  choice=lambda:page.evaluate("""()=>{let s=JSON.parse(localStorage.getItem('prism-escape-v1')).state,p=s.pieces.at(-1);return {p,d:Prism.canExit(s,p,-1)?-1:1}}""")
  tap=lambda loc:loc.tap() if mobile else loc.click()
  # Real touch drag/cancel (or mouse) and rapid tap.
  ch=choice();p=ch['p'];d=ch['d'];target=page.locator('[data-id="'+str(p['id'])+'"]');r=target.bounding_box();x,y=r['x']+r['width']/2,r['y']+r['height']/2
  board=page.locator('#board').bounding_box();cell=board['width']/state()['w'] if p['axis']=='h' else board['height']/state()['h']
  dx,dy=(d*cell*.7,0) if p['axis']=='h' else (0,d*cell*.7)
  if mobile:
   cdp=page.context.new_cdp_session(page)
   def touch(kind,x,y):
    cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind in ('touchEnd','touchCancel') else [{'x':x,'y':y}]})
   touch('touchStart',x,y);touch('touchMove',x+dx,y+dy);touch('touchCancel',x+dx,y+dy);assert state()['moves']==0, (w,h,state()['moves'],page.locator('#undo').is_enabled())
   # Drag completely beyond matching edge, then undo.
   touch('touchStart',x,y)
   ex=board['x']-10 if d<0 else board['x']+board['width']+10
   ey=board['y']-10 if d<0 else board['y']+board['height']+10
   touch('touchMove',ex if p['axis']=='h' else x,ey if p['axis']=='v' else y);touch('touchEnd',0,0)
   assert state()['moves']==1, (w,h,state()['moves'])
  else:
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy);page.mouse.up()
   if state()['moves']==0:tap(target)
  page.wait_for_timeout(300);page.locator('#undo').click();assert state()['moves']==0
  # Clear the entire level through actual touch/mouse without waiting on animations.
  while state()['pieces']:
   ch=choice();p=ch['p'];tap(page.locator('[data-id="'+str(p['id'])+'"]'))
  page.locator('#next').wait_for()
  tap(page.locator('#next'));assert state()['level']==2
  page.reload();assert state()['level']==2
  assert not errors,errors
  print('Passed',w,h,flush=True)
  page.close()
 browser.close()
