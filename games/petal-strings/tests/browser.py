from pathlib import Path
import os, tempfile, subprocess, time
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
    page=browser.new_page(locale='zh-CN',viewport={'width':390,'height':844},device_scale_factor=1)
    page.on('pageerror',lambda e: print('PAGE ERROR:',e))
    url=(base/'game/index.html').as_uri()+'?test=1'
    page.goto(url)
    page.locator('#lang').click()
    assert page.locator('h1').inner_text()=='Petal Strings'
    page.locator('[data-lane="0"]').click()
    page.locator('[data-basket="0"]').click()
    assert page.evaluate('window.__petal.state.basket.length')==1
    page.reload()
    assert page.evaluate('window.__petal.state.basket.length')==1
    page.locator('#undo').click()
    assert page.evaluate('window.__petal.state.basket.length')==0
    page.locator('#hint').click()
    assert page.locator('.hint').count()==1
    page.locator('#reset').click()
    for level in range(1,31):
        assert page.evaluate('window.__petal.level')==level
        solution=page.evaluate(f'window.__petal.levelData({level}).solution')
        for m in solution:
            page.locator(f'[data-lane="{m["lane"]}"]').click()
            page.locator(f'[data-hook="{m["hook"]}"]').click()
        page.locator('#dialog').wait_for(state='visible')
        assert page.evaluate('window.__petal.state.counts.reduce((a,b)=>a+b,0)')==len(solution)
        if level<30: page.locator('#advance').click()
    page.locator('#replay').click()
    page.locator('#levels').click()
    assert page.locator('[data-level]:enabled').count()==30
    page.locator('[data-level="1"]').click()
    page.set_viewport_size({'width':1280,'height':850})
    page.locator('#hint').click()
    assert page.locator('.hint').count()==1
    assert page.locator('body').evaluate('(e)=>e.scrollWidth===innerWidth')
    print('Passed: all 30 levels via real click controls, basket, undo, reload, hint, both locales, desktop viewport')
    browser.close()
