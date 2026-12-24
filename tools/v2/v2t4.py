from playwright.sync_api import sync_playwright
import time
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; OUT='/home/claude/shots/'
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':412,'height':760}, device_scale_factor=1, has_touch=True, is_mobile=True, locale='uk-UA').new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('splash') && document.getElementById('splash').remove()")
    for hero in ['wanderer','witch','warden','shade']:
        pg.evaluate(f"Save.prologue=true; Save.introV=3; Save.tutorial=true; Save.heroes.{hero}=true; Save.hero='{hero}'; G.noCine=true; G.noLotto=true; startRun(); G.god=true; G.noCine=true;")
        for f in [1,9,10,35,58,91,100]:
            pg.evaluate(f"loadFloor({f}); G.fadeDir=0; G.fade=0;")
            if f%10==0: pg.evaluate("const bb=E.find(e=>e.boss); P.x=bb.x; P.y=bb.y+150;")
            t=time.time(); pg.evaluate("__bz.sim(4,1/60,true)"); dt=time.time()-t
            if f%10==0: pg.evaluate("const bb=E.find(e=>e.boss); if(bb) bb.hp=1; __bz.sim(1.5,1/60,true)")
            st=pg.evaluate("[G.state, R.floor, E.filter(e=>!e.dead).length, R.kills, P.bag.length]")
            if st[0]=='victory': pg.evaluate("document.getElementById('btn-deeper').click()")
            if st[0]=='choice': pg.evaluate("document.querySelector('#choice-cards .pcard').click()")
            print(hero,f,st,'%.2fs'%dt)
        pg.evaluate("for(let i=0;i<10;i++) P.bag.push(randomItem(50,2)); UI.pause(); UI.show('gear')"); pg.wait_for_timeout(200)
        pg.evaluate("document.querySelector('#bag-grid .bagit').click(); document.querySelector('#item-sheet .btn.primary').click()")
        pg.evaluate("UI.show('pause'); document.getElementById('btn-resume').click()")
        pg.evaluate("__bz.sim(1,1/60,true)"); pg.screenshot(path=OUT+f'd_{hero}.png')
        pg.evaluate("G.god=false; P.hp=1; hurtPlayerFn(999,null); __bz.sim(3,1/60,false)"); print('dead state', pg.evaluate("G.state"))
        pg.evaluate("UI.backToMenu && UI.backToMenu()")
    b.close()
print('ERR', errs[:10])
