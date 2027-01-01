from pathlib import Path
import os
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox'])
    for width,height in [(390,844),(1280,900)]:
        context=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
        page=context.new_page();errors=[];page.on('pageerror',lambda ex:errors.append(str(ex)))
        page.goto(url);assert page.locator('.tile').count()==63
        assert page.locator('#board').bounding_box()['width']<width
        page.locator('#hint').click();assert page.locator('.hinted').count()>=2
        page.locator('.hinted').first.click();page.wait_for_timeout(100)
        assert page.locator('#score').inner_text()!='0'
        score=page.locator('#score').inner_text();page.reload();assert page.locator('#score').inner_text()==score
        page.locator('#undo').click();assert page.locator('#score').inner_text()=='0'
        page.locator('#shuffle').click();assert page.locator('#shuffle-count').inner_text()=='1'
        page.locator('#lang').click();assert page.locator('h1').inner_text()=='数字花园'
        page.locator('#endless').click();assert page.locator('#moves').inner_text()=='0'
        page.locator('#hint').click();page.locator('.hinted').first.click();page.wait_for_timeout(100);assert page.locator('#moves').inner_text()=='1'
        page.locator('#stages').click();assert page.locator('#score').inner_text()=='0'
        page.locator('#restart').click();page.locator('#modal-secondary').click()
        page.locator('#help').click();assert page.locator('dialog').is_visible();page.locator('#modal-primary').click()
        assert not errors,errors
        context.close()
    browser.close()
print('Chromium entry-point tests passed at phone and desktop sizes')
