import os, json, math
from pathlib import Path
from playwright.sync_api import sync_playwright
url=(Path(__file__).resolve().parents[1]/'game/index.html').as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox'])
    for w,h in [(320,568),(390,844),(430,932),(844,390),(1280,900)]:
        page=browser.new_page(locale='zh-CN',viewport={'width':w,'height':h},has_touch=w!=1280,is_mobile=w!=1280,reduced_motion='reduce')
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto(url);page.wait_for_timeout(100)
        assert page.evaluate('document.body.scrollWidth<=innerWidth'),(w,h)
        print('layout',w,h,page.locator('#board').bounding_box(),page.locator('.tools').bounding_box(),flush=True)
        if w==390:page.screenshot(path='/tmp/candy-stretch-phone.png')
        if w!=1280:cdp=page.context.new_cdp_session(page)
        def drag(a,b,cancel=False):
            if w==1280:
                page.mouse.move(*a);page.mouse.down();page.mouse.move(*b,steps=3);page.mouse.up()
            else:
                for typ,pts in [('touchStart',[a]),('touchMove',[b]),('touchCancel' if cancel else 'touchEnd',[])]:
                    cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[{'x':v[0],'y':v[1]} for v in pts]})
        def state():return page.evaluate("JSON.parse(localStorage.getItem('candy-stretch-v1'))")
        def coords(tile,end):
            box=page.locator('#board').bounding_box()
            size=page.evaluate("({cols:parseInt(document.querySelector('#board').style.getPropertyValue('--cols')),rows:parseInt(document.querySelector('#board').style.getPropertyValue('--rows'))})")
            return tuple((box['x']+(v['x']+.5)*box['width']/size['cols'],box['y']+(v['y']+.5)*box['height']/size['rows']) for v in [tile,end])
        for level in [1,11,28,40]:
            page.evaluate("""n=>localStorage.setItem('candy-stretch-v1',JSON.stringify({unlocked:40,level:n,lang:'en'}))""",level);page.reload();page.wait_for_timeout(100)
            initial=state()['tiles']
            for i in range(len(initial)):
                st=state()
                step=page.evaluate("""st=>Prism.hint(Prism.create(st.level),st.tiles)""",st)
                assert step,(level,i)
                tile=next(x for x in st['tiles'] if x['id']==step['id'])
                a,b=coords(tile,step)
                if i==0 and w!=1280:
                    drag(a,b,True);assert len(state()['tiles'])==len(initial)
                if i==1 and w!=1280:
                    page.touchscreen.tap(*a);page.touchscreen.tap(*b)
                else:drag(a,b)
                assert len(state()['tiles'])==len(initial)-i-1,(w,h,level,i,a,b,state()['tiles'],page.locator('#feedback').inner_text())
                if i==0:
                    page.locator('#undo').click();assert len(state()['tiles'])==len(initial)
                    drag(a,b);assert len(state()['tiles'])==len(initial)-1
            page.locator('#modal').wait_for(state='visible')
            assert state()['completed']
        assert not errors,errors
        page.close();print('Real gestures complete',w,h,flush=True)
    browser.close()
