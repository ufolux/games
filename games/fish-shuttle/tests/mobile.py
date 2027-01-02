"""Real browser touch regression for compact viewports and gesture cancellation."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

GAME = (Path(__file__).resolve().parents[1] / 'game/index.html').as_uri()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/chromium'), args=['--no-sandbox'])
    for width, height in [(320, 568), (360, 640), (390, 844), (430, 932)]:
        page = browser.new_page(locale='zh-CN',viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(GAME)
        state = lambda: page.evaluate("JSON.parse(localStorage.getItem('fish-shuttle-v1')).state")
        assert page.evaluate('document.documentElement.scrollWidth') == width
        b = page.locator('.front').first
        r = b.bounding_box()
        assert r['height'] >= 44
        assert r['y'] + r['height'] <= height, (width, height, r)
        assert all(el['height'] >= 44 for el in page.locator('.actions button').evaluate_all('(els)=>els.map(e=>e.getBoundingClientRect().toJSON())'))
        cdp = page.context.new_cdp_session(page)
        x, y = round(r['x'] + r['width']/2), round(r['y'] + r['height']/2)
        def touch(kind, pts):
            cdp.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': [{'x': a, 'y': b, 'id': 1} for a, b in pts]})
        touch('touchStart', [(x,y)])
        assert b.evaluate('(e)=>e.classList.contains("pressed")')
        touch('touchMove', [(x+30,y+12)])
        touch('touchEnd', [])
        assert state()['turns'] == 0, 'drag must not dispatch'
        touch('touchStart', [(x,y)])
        touch('touchCancel', [])
        assert not b.evaluate('(e)=>e.classList.contains("pressed")')
        assert state()['turns'] == 0, 'cancel must not dispatch'
        page.locator('#hint').tap(); b = page.locator('.hinted')
        b.tap()
        assert state()['turns'] == 1
        assert page.locator('.flight-fish').count() > 0
        page.wait_for_timeout(500)
        assert page.locator('.flight-fish').count() == 0
        page.locator('#hint').tap(); page.locator('.hinted').tap(); page.locator('#undo').tap()
        assert state()['turns'] == 1
        assert page.locator('.flight-fish').count() == 0
        page.locator('#lang').tap(); assert page.locator('html').get_attribute('lang')=='en'
        page.locator('#levels').tap(); assert page.locator('#modal').is_visible(); page.locator('#close').tap()
        page.reload(); assert state()['turns']==1
        assert not errors, errors
        print('Passed layout/touch/cancel/flight/undo/language/reload', width, height)
        page.close()
    browser.close()
