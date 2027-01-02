from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
 for w,h in [(320,568),(390,844),(430,932),(844,390),(1280,900)]:
  pg=b.new_page(locale='zh-CN',viewport={'width':w,'height':h},has_touch=w<900,is_mobile=w<900);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.goto(url)
  assert pg.evaluate('document.body.scrollWidth<=innerWidth')
  state=lambda:pg.evaluate("JSON.parse(localStorage.getItem('tide-tanks-v1')).state")
  def tap(k):
   el=pg.locator(f'[data-cell="{k}"]')
   if w<900:el.tap()
   else:el.click()
  pg.locator('#lang').click();assert pg.locator('html').get_attribute('lang')=='en'
  levels=pg.evaluate('LEVELS')
  if w==390:
   pg.locator('#mark').tap();tap(0);assert 0 in state()['marks'];pg.locator('#undo').tap();assert not state()['marks'];pg.locator('#fill').tap()
   # actual drag from one level to another, cancel shouldn't persist
   c=pg.context.new_cdp_session(pg)
   g=levels[0]['g'][0];r=pg.locator('[data-cell="0"]').bounding_box()
   x,y=r['x']+r['width']/2,r['y']+r['height']/2
   before=state()
   c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(x=x,y=y)]})
   c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[dict(x=x,y=y+r['height'])]})
   c.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]});assert state()==before
   c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[dict(x=x,y=y)]})
   c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[dict(x=x,y=y-15)]})
   c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   assert state()['h'][g]==0
   pg.locator('#undo').tap();assert state()==before
  for i,level in enumerate(levels[:30 if w==390 else 2]):
   for g,height in enumerate(level['h']):
    if state()['h'][g]==height:continue
    k=next(k for k,j in enumerate(level['g']) if g==j and k//level['n']==height)
    tap(k);assert state()['h'][g]==height
   assert state()['ended']
   if w==390 and i==0:
    pg.wait_for_timeout(250);pg.locator('#next').tap()
    # cover from actual game, partial filled
    for g,height in enumerate(levels[1]['h'][:4]):
     if state()['h'][g]==height:continue
     k=next(k for k,j in enumerate(levels[1]['g']) if g==j and k//levels[1]['n']==height);tap(k)
    pg.locator('.board-card').screenshot(path='/tmp/tide-cover.png')
    continue
   if i<29:
    pg.locator('#next').click()
  assert not errors,errors
  pg.close();print('Passed',w,h,flush=True)
 b.close()
