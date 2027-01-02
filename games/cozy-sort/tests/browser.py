"""Optional real-browser test: pip install playwright; playwright install chromium."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
url = (Path(__file__).resolve().parents[1] / 'game/index.html').as_uri()
with sync_playwright() as p:
    opts = {'args': ['--no-sandbox']}
    if os.environ.get('CHROME'): opts['executable_path'] = os.environ['CHROME']
    browser = p.chromium.launch(**opts)
    for viewport in [{'width': 390, 'height': 844}, {'width': 1280,'height': 900}]:
        page = browser.new_page(locale='zh-CN',viewport=viewport, has_touch=viewport['width']<500, is_mobile=viewport['width']<500)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        page.locator('#lang').click()
        assert page.locator('html').get_attribute('lang') == 'en'
        for level in range(1,31):
            # Check true hit tests; choose an exposed requested item only.
            for i in range(100):
                state = page.evaluate("JSON.parse(localStorage.getItem('cozy-sort-v1')).state")
                if state['ended']:
                    assert state['ended'] == 'win', (level, state['ended'])
                    break
                point = page.evaluate("""() => {
                  const s=JSON.parse(localStorage.getItem('cozy-sort-v1')).state;
                  const orders=s.types.slice(s.orderIndex,s.orderIndex+3);
                  for (const el of document.querySelectorAll('.item:not(.removing)')){
                    if (!orders.includes(el.dataset.type)) continue;
                    const r=el.getBoundingClientRect();
                    for (const dx of [.5,.3,.7,.15,.85]) for (const dy of [.5,.3,.7,.15,.85]) {
                      const x=r.left+r.width*dx,y=r.top+r.height*dy;
                      if(document.elementFromPoint(x,y)?.closest('.item')===el)return {x,y};
                    }
                  }
                  return null;
                }""")
                assert point, ('no exposed requested item', viewport, level)
                if viewport['width'] < 500: page.touchscreen.tap(point['x'],point['y'])
                else: page.mouse.click(point['x'],point['y'])
            else: raise AssertionError('level did not end')
            page.locator('#modal').wait_for(state='visible')
            if level < 30: page.locator('#next').click()
        assert not errors, errors
        print('All 30 levels completed by visible hit testing at', viewport)
        page.close()
    browser.close()
