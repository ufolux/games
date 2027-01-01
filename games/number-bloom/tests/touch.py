"""Normal-motion touch feedback, cancellation, rapid play, small-screen layout."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
    for width,height in [(320,568),(360,640),(390,844),(430,932)]:
        context=browser.new_context(viewport={'width':width,'height':height},is_mobile=True,has_touch=True,device_scale_factor=2)
        page=context.new_page();errors=[];page.on('pageerror',lambda ex:errors.append(str(ex)))
        page.goto(url)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        assert page.locator('#board').bounding_box()['width']>width-40
        for selector in ['#help','#lang','#undo','#hint','#shuffle']:
            assert page.locator(selector).bounding_box()['height']>=44
        # Move to Endless, avoiding a terminal stage during rapid play.
        page.locator('#endless').tap()
        assert page.locator('#moves').inner_text()=='0'
        def group_tile():
            return page.evaluate('B.groups(state.cells).sort((a,b)=>a[0]-b[0])[0][0]')
        tile=page.locator(f'.tile[data-i="{group_tile()}"]');b=tile.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
        session=context.new_cdp_session(page)
        def touch(kind, points): session.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
        touch('touchStart',[{'x':x,'y':y}]);assert page.locator('.pressed').count()>=2
        touch('touchCancel',[]);assert page.locator('.pressed').count()==0
        assert page.locator('#moves').inner_text()=='0'
        touch('touchStart',[{'x':x,'y':y}]);touch('touchMove',[{'x':x+15,'y':y+15}]);touch('touchEnd',[])
        assert page.locator('#moves').inner_text()=='0'
        # Recalculate actual visible bounds after scrolling/motion.
        for n in range(1,5):
            tile=page.locator(f'.tile[data-i="{group_tile()}"]');tile.scroll_into_view_if_needed();b=tile.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
            page.touchscreen.tap(x,y)
            assert page.locator('#moves').inner_text()==str(n), (width,n,page.locator('#moves').inner_text())
        page.wait_for_timeout(350)
        assert page.locator('.merge-ghost').count()==0
        assert page.locator('.tile').count()==63
        score=page.locator('#score').inner_text();page.reload();assert page.locator('#score').inner_text()==score
        page.locator('#undo').tap();assert page.locator('#moves').inner_text()=='3'
        if width==390:page.screenshot(path='/tmp/number-polish-preview.png',full_page=True)
        assert not errors,errors
        print(f'{width}x{height}: touch press, cancel, rapid taps, persistence, undo passed; page height {page.evaluate("document.documentElement.scrollHeight")}')
        context.close()
    browser.close()
