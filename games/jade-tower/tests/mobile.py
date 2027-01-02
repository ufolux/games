"""Real touch-screen input (including inertial swipes), using Chromium CDP."""
import math, os
from pathlib import Path
from playwright.sync_api import sync_playwright

url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
    opts={'args':['--no-sandbox','--single-process']}
    if os.environ.get('CHROME'):opts['executable_path']=os.environ['CHROME']
    for width,height in [(320,568),(390,844),(412,915)]:
        b=p.chromium.launch(**opts)
        page=b.new_page(locale='zh-CN',viewport={'width':width,'height':height},has_touch=True,is_mobile=True,device_scale_factor=2)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.evaluate("localStorage.setItem('jade-tower-v1',JSON.stringify({level:1,unlocked:1,lang:'en',muted:true}))")
        page.reload();page.wait_for_timeout(150)
        assert page.evaluate('document.documentElement.scrollWidth')<=width
        assert page.locator('#restart').bounding_box()['y']+page.locator('#restart').bounding_box()['height']<=height
        state=lambda:page.evaluate('jadeTower.state()')
        stage=page.locator('#tower').bounding_box()
        cdp=page.context.new_cdp_session(page)
        def touch(kind,x=None,y=None):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if x is None else [{'x':x,'y':y}]})
        def swipe(dx):
            x=stage['x']+stage['width']/2-dx/2;y=stage['y']+stage['height']/2
            touch('touchStart',x,y)
            for i in range(1,5):touch('touchMove',x+dx*i/4,y)
            touch('touchEnd')
        # Rotation continues after a flick; inertia stops when finger touches down.
        swipe(stage['width']*.22)
        a=state()['rotation'];page.wait_for_timeout(170);b1=state()['rotation'];assert abs(b1-a)>.008
        touch('touchStart',stage['x']+15,stage['y']+15)
        a=state()['rotation'];page.wait_for_timeout(180);assert abs(state()['rotation']-a)<.01
        touch('touchCancel')
        assert state()['selected'] is None
        # Reduced motion makes precise gameplay checks deterministic and proves touch taps work.
        page.emulate_media(reduced_motion='reduce');page.reload();page.wait_for_timeout(90)
        def tap_tile(id):
            s=state();tile=next(t for col in s['columns'] for t in col if t['id']==id)
            desired=-tile['c']/len(s['columns'])*math.tau
            delta=(desired-s['rotation']+math.pi)%math.tau-math.pi
            if abs(delta)>.035:swipe(delta/math.tau*stage['width']);page.wait_for_timeout(60)
            f=next(f for f in state()['faces'] if f['id']==id)
            page.touchscreen.tap(stage['x']+sum(v['x'] for v in f['p'])/4,stage['y']+sum(v['y'] for v in f['p'])/4)
            page.wait_for_timeout(20)
        for pair in range(2):
            page.locator('#hint').tap();page.wait_for_timeout(40)
            ids=state()['hints'];assert len(ids)==2
            tap_tile(ids[0]);assert state()['selected']==ids[0]
            tap_tile(ids[1]);assert state()['selected'] is None
        assert page.locator('#remaining').inner_text()=='4/40'
        assert not errors,errors
        print('Touch layout, cancel, flick, and matching passed:',width,height,flush=True)
        page.close()
        b.close()
