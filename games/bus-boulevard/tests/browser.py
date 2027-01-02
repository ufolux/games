from pathlib import Path
import os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
 opts={'args':['--no-sandbox']}
 if os.getenv('CHROME'):opts['executable_path']=os.environ['CHROME']
 browser=p.chromium.launch(**opts)
 for size in [{'width':390,'height':844},{'width':1280,'height':900}]:
  page=browser.new_page(locale='zh-CN',viewport=size,has_touch=size['width']<500,is_mobile=size['width']<500)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  if os.getenv('COVER') and size['width']==390:
   page.locator('.parkinglot').screenshot(path=os.environ['COVER'])
   page.screenshot(path='/tmp/bus-mobile.png')
  page.locator('#lang').click();assert page.locator('html').get_attribute('lang')=='en'
  for level in range(1,31):
   state=page.evaluate("JSON.parse(localStorage.getItem('bus-boulevard-v1')).state")
   for car in state['cars']:
    loc=page.locator('[data-id="'+str(car['id'])+'"]')
    if size['width']<500:loc.tap()
    else:loc.click()
   final=page.evaluate("JSON.parse(localStorage.getItem('bus-boulevard-v1')).state")
   assert final['ended']=='win' and final['level']==level
   if level<30:page.locator('#next').click()
  assert not errors,errors
  print('All 30 levels passed on',size,flush=True);page.close()
 browser.close()
