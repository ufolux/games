from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from PIL import Image
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((Path(__file__).parent/'game/index.html').resolve().as_uri())
    page.locator('#en').click()
    page.locator('#hint').click()
    assert page.locator('#grid .selected').count()==2
    page.locator('#undo').click()
    assert page.locator('#grid .selected').count()==1
    page.locator('#cross').click()
    page.locator('#grid .cell:not(.given):not(.start):not(.end)').first.click()
    assert page.locator('.crossed').count()==1
    page.locator('#reset').click()
    assert page.locator('.crossed').count()==0
    page.locator('#check').click()
    assert page.locator('#status').get_attribute('class')=='status error'
    for lang in ['en','zh']:
        page.locator('#'+lang).click()
        for i in range(12):
            page.locator('#levels').select_option(str(i))
            page.locator('#reset').click()
            page.evaluate('''([lang,i])=>{for(const j of Trails.puzzles[lang][i].solution.slice(1))document.querySelector('[data-cell="'+j+'"]').click()}''',[lang,i])
            page.locator('#check').click()
            assert page.locator('#status').get_attribute('class')=='status win',(lang,i)
        page.reload()
        assert page.locator('#status').get_attribute('class')=='status win'
    page.locator('#en').click()
    page.locator('#levels').select_option('0')
    page.locator('#reset').click()
    for _ in range(5): page.locator('#hint').click()
    assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
    page.set_viewport_size({'width':480,'height':740})
    page.screenshot(path='/tmp/letter-trails-screen.png')
    # Actual game board and heading from real screenshot, square crop.
    im=Image.open('/tmp/letter-trails-screen.png')
    im.crop((0,175,480,655)).save(Path(__file__).parent/'cover.webp',quality=92)
    assert not errors,errors
    browser.close()
print('Browser: solved all 24 puzzles; undo, cross, reset, check, hints, persistence, mobile layout passed.')
