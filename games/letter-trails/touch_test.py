"""Regression for real Chromium touch strokes, taps and pointer cancellation."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

url = (Path(__file__).parent/'game/index.html').resolve().as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'), args=['--no-sandbox'])
    for width,height in [(360,640),(390,844),(430,932)]:
        page=browser.new_page(viewport={'width':width,'height':height}, is_mobile=True, has_touch=True,device_scale_factor=2)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url)
        page.locator('#en').tap()
        cdp=page.context.new_cdp_session(page)
        def center(i):
            box=page.locator(f'[data-cell="{i}"]').bounding_box()
            return {'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}
        def touch(kind,i=None):
            cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if i is None else [center(i)]})
        def selected():
            return page.evaluate('path.slice()')
        for lang in ['en','zh']:
            page.locator('#'+lang).tap()
            for level in [0,5,11]:
                page.locator('#levels').select_option(str(level))
                page.locator('#reset').tap()
                expected=page.evaluate('p.solution.slice()')
                assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
                assert page.locator('#check').bounding_box()['y'] < height
                # Full gesture following a zigzag, including fast consecutive input.
                touch('touchStart',expected[0])
                for i in expected[1:]:
                    touch('touchMove',i)
                touch('touchEnd')
                assert selected()==expected,(width,lang,level,selected(),expected)
                page.locator('#check').tap()
                assert page.locator('#status').get_attribute('class')=='status win'
                # Persist wins on reload, then undo in a fresh attempt.
                page.reload()
                assert page.locator('#status').get_attribute('class')=='status win'
                page.locator('#reset').tap()
                touch('touchStart',expected[0]);touch('touchMove',expected[1]);touch('touchCancel')
                assert selected()==expected[:1]
                page.locator(f'[data-cell="{expected[1]}"]').tap()
                assert selected()==expected[:2]
                touch('touchStart',expected[1]);touch('touchMove',expected[0]);touch('touchEnd')
                assert selected()==expected[:1]
                page.locator('#undo').tap()
                assert selected()==expected[:2]
                page.locator('#reset').tap()
                # Cross-out touches toggle just once, drag should not mark.
                i=page.evaluate('p.cells.findIndex((_,i)=>!p.solution.includes(i)&&!p.given.includes(i))')
                page.locator('#cross').tap()
                page.locator(f'[data-cell="{i}"]').tap()
                assert page.locator('.crossed').count()==1
                page.locator(f'[data-cell="{i}"]').tap()
                assert page.locator('.crossed').count()==0
        assert not errors,errors
        page.close()
    # Mouse drag, no synthetic .click() shortcuts.
    page=browser.new_page(viewport={'width':1200,'height':800})
    page.goto(url)
    page.locator('#en').click()
    expected=page.evaluate('p.solution.slice()')
    for index,i in enumerate(expected):
        point=center(i)
        page.mouse.move(point['x'],point['y'],steps=3)
        if index==0:page.mouse.down()
    page.mouse.up()
    assert selected()==expected
    page.locator('#check').click()
    assert page.locator('#status').get_attribute('class')=='status win'
    browser.close()
print('Real touch strokes, taps, cancellation, undo, mobile sizing and mouse passed.')
