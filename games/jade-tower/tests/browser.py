"""Optional browser regression. pip install playwright; playwright install chromium; CHROME=/path/to/chrome python tests/browser.py"""
import math, os
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
    opts={'args':['--no-sandbox','--single-process']}
    if os.environ.get('CHROME'):opts['executable_path']=os.environ['CHROME']
    for size,level in [({'width':390,'height':844},1),({'width':1280,'height':900},24)]:
        b=p.chromium.launch(**opts)
        page=b.new_page(locale='zh-CN',viewport=size,reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.evaluate("(l)=>localStorage.setItem('jade-tower-v1',JSON.stringify({level:l,unlocked:l,lang:'en',muted:true}))",level)
        page.reload();page.wait_for_timeout(90)
        assert page.locator('html').get_attribute('lang')=='en'
        assert int(page.locator('#lv').inner_text())==level
        def state():return page.evaluate('jadeTower.state()')
        def tile(id):
            s=state()
            t=next(t for col in s['columns'] for t in col if t['id']==id)
            desired=-t['c']/len(s['columns'])*math.tau
            delta=(desired-s['rotation']+math.pi)%math.tau-math.pi
            if abs(delta)>.03:
                rect=page.locator('#tower').bounding_box()
                # Split long rotations into swipes wholly inside the canvas.
                length=delta/math.tau*rect['width']
                x=rect['x']+rect['width']/2-length/2;y=rect['y']+rect['height']*.50
                page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+length,y,steps=3);page.mouse.up()
            page.wait_for_timeout(45)
            f=next(f for f in state()['faces'] if f['id']==id)
            rect=page.locator('#tower').bounding_box()
            x=rect['x']+sum(v['x'] for v in f['p'])/4
            y=rect['y']+sum(v['y'] for v in f['p'])/4
            page.mouse.click(x,y)
        # A real click on an exposed face, followed by a drag and second click, for every pair.
        total=sum(len(c) for c in state()['columns'])
        for pair in range(total//2):
            page.locator('#hint').click(force=True)
            if not state()['hints']:
                page.locator('#shuffle').click(force=True);page.locator('#hint').click(force=True)
            ids=state()['hints']
            assert len(ids)==2
            tile(ids[0]);assert state()['selected']==ids[0],(level,pair,ids,state()['selected'])
            tile(ids[1]);assert state()['selected'] is None
            assert sum(len(c) for c in state()['columns'])==total-2*pair-2
        page.locator('#win').wait_for(state='visible');assert state()['won']
        assert not errors,errors
        if level==1:
            page.locator('#advance').click();assert state()['level']==2
            page.reload();assert state()['level']==2
        print('Cleared level',level,'using actual pointer input at',size,flush=True)
        b.close()
