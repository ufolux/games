"""Real Chromium touch/mouse gestures plus small-screen layout checks."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

URL=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()+'?test=1'

def point(page, selector):
    b=page.locator(selector).bounding_box()
    return b['x']+b['width']/2,b['y']+b['height']/2

def drag_touch(session,page,src,dst,cancel=False):
    x,y=point(page,src)
    tx,ty=point(page,dst)
    def touch(event,a=None,b=None):
        session.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[{'x':a,'y':b}] if a is not None else []})
    touch('touchStart',x,y)
    for i in range(1,11):
        touch('touchMove',x+(tx-x)*i/10,y+(ty-y)*i/10)
    assert page.locator('.drag-flower').count()==1
    touch('touchCancel' if cancel else 'touchEnd')
    assert page.locator('.drag-flower').count()==0

def state(page):
    return page.evaluate('window.__petal.state')

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(locale='zh-CN',viewport={'width':360,'height':640},device_scale_factor=2,has_touch=True,is_mobile=True)
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.goto(URL)
    session=page.context.new_cdp_session(page)
    m=page.evaluate('window.__petal.levelData(1).solution[0]')
    src=f'[data-lane="{m["lane"]}"]'
    dst=f'[data-hook="{m["hook"]}"]'
    other=f'[data-hook="{1-m["hook"]}"]'
    assert page.locator('#lanes').bounding_box()['y']+page.locator('#lanes').bounding_box()['height']<=640
    before=state(page)
    drag_touch(session,page,src,dst,cancel=True)
    assert state(page)==before
    drag_touch(session,page,src,other)
    assert state(page)==before
    drag_touch(session,page,src,dst)
    assert state(page)['counts'][m['hook']]==1
    assert state(page)['pos'][m['lane']]==1
    page.locator('#undo').tap()
    assert state(page)==before
    drag_touch(session,page,src,'#basket')
    assert len(state(page)['basket'])==1
    drag_touch(session,page,'[data-basket="0"]',dst)
    assert state(page)['basket']==[] and state(page)['counts'][m['hook']]==1
    page.locator('#reset').tap()
    for move in page.evaluate('window.__petal.levelData(1).solution'):
        page.locator(f'[data-lane="{move["lane"]}"]').tap()
        page.locator(f'[data-hook="{move["hook"]}"]').tap()
    page.locator('#dialog').wait_for()
    page.locator('#advance').tap()
    assert page.evaluate('window.__petal.level')==2
    page.locator('#lang').tap()
    assert page.locator('h1').inner_text()=='Petal Strings'
    assert page.evaluate('document.body.scrollWidth===innerWidth')
    assert not errors, errors
    desktop=browser.new_page(locale='zh-CN',viewport={'width':1280,'height':820})
    desktop.goto(URL)
    x,y=point(desktop,src);tx,ty=point(desktop,dst)
    desktop.mouse.move(x,y);desktop.mouse.down();desktop.mouse.move(tx,ty,steps=10);desktop.mouse.up()
    assert state(desktop)['counts'][m['hook']]==1
    desktop.locator('#undo').click();assert state(desktop)==before
    browser.close()
    print('Passed touch drag, cancellation, invalid drop, basket transfers, complete tap level, undo, small mobile layout, bilingual UI and desktop drag.')
