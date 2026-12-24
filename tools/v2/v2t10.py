# Меню, лотерея, хроніка й спорядження в грі, таймер, підказки до схованки
from playwright.sync_api import sync_playwright
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; O='/home/claude/shots/m_'; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':412,'height':892}, device_scale_factor=1.5, has_touch=True, is_mobile=True, locale='uk-UA').new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_timeout(2500); pg.evaluate("document.getElementById('splash')?.remove(); Save.tutorial=true; Save.introV=3")
    pg.wait_for_timeout(400); pg.screenshot(path=O+'uk.png')
    pg.click('#mb-lang'); pg.click('#mb-music'); pg.evaluate("Save.stats.bestFloor=37; Save.souls=248; UI.show('menu')"); pg.wait_for_timeout(300); pg.screenshot(path=O+'en.png'); print('lang',pg.evaluate("[LANG,Save.settings.music]")); pg.click('#mb-music'); print('music',pg.evaluate("Save.settings.music")); pg.click('#mb-lang')
    pg.click('button.mb[data-go=settings]'); pg.wait_for_timeout(300); pg.screenshot(path=O+'set.png'); pg.click('#btn-set-back')
    pg.click('#btn-play'); pg.wait_for_timeout(500); print('state',pg.evaluate("[G.state,R.floor,E.length]"))
    pg.evaluate("G.god=true; Save.bestT={1:95,2:80}")
    pg.click('#btn-bag'); print('gear',pg.evaluate("[G.state,UI.current]")); pg.click('#btn-gear-back'); print('після спорядження',pg.evaluate("[G.state,UI.current]"))
    pg.click('#btn-bag'); print('back1',pg.evaluate("[UI.onBack(),G.state,UI.current]"))
    pg.click('#btn-lore'); pg.wait_for_timeout(300); print('chron',pg.evaluate("[G.state,UI.current]")); pg.screenshot(path=O+'chr.png'); pg.click('#btn-chron-back'); print('після хроніки',pg.evaluate("[G.state,UI.current]"))
    pg.click('#btn-pause'); pg.wait_for_timeout(300); pg.screenshot(path=O+'pause.png'); pg.click('#btn-p-chron'); pg.click('#btn-chron-back'); print('з паузи',pg.evaluate("[G.state,UI.current]")); pg.click('#btn-resume')
    # схованка
    print('схованка',pg.evaluate("()=>{for(let i=0;i<200;i++){loadFloor(4+i%5); if(M.secret&&M.t[(M.secret.ey+1)*MW+M.secret.ex]===1) break;} G.fade=0;G.fadeDir=0; const s=M.secret; P.x=(s.ex+.5)*TILE; P.y=(s.ey+3.6)*TILE; for(let k=0;k<60&&collides(P.x,P.y,12);k++)P.y-=6; E=E.filter(e=>Math.hypot(e.x-P.x,e.y-P.y)>300); return [R.floor,E.length]}"))
    pg.wait_for_timeout(1600); pg.screenshot(path=O+'sec.png')
    # лотерея
    pg.evaluate("UI.clearToasts(); R.coins=900; Cine.stop(true); loadFloor(10)"); pg.wait_for_timeout(400); print('lotto',pg.evaluate("[G.state,UI.current]")); pg.screenshot(path=O+'lot0.png')
    n0=pg.evaluate("Object.values(P.perks).reduce((a,b)=>a+b,0)"); pg.click('#btn-spin'); pg.wait_for_timeout(1300); pg.screenshot(path=O+'lot1.png'); pg.wait_for_timeout(3900); pg.screenshot(path=O+'lot2.png')
    pg.click('#btn-spin'); pg.wait_for_timeout(4800); print('навички',n0,pg.evaluate("[Object.values(P.perks).reduce((a,b)=>a+b,0),R.coins,R.lotto]")); pg.screenshot(path=O+'lot3.png')
    pg.click('#btn-fight'); pg.wait_for_timeout(700); print('бій',pg.evaluate("[G.state,Cine.playing]")); pg.evaluate("Cine.stop(true)"); pg.wait_for_timeout(300); print(pg.evaluate("[G.state,UI.current]"))
    pg.evaluate("UI.backToMenu(); continueRun()"); pg.wait_for_timeout(300); print('повтор без лотереї',pg.evaluate("[G.state,UI.current,Cine.playing]")); pg.evaluate("Cine.stop(true)")
    pg.evaluate("UI.backToMenu()"); pg.wait_for_timeout(400); pg.screenshot(path=O+'cont.png')
    # перехід на наступний поверх і рекорд часу
    pg.evaluate("continueRun(); Cine.stop(true); G.noLotto=true; loadFloor(2); R.ft=70; descend()"); pg.wait_for_timeout(2600); print('поверх',pg.evaluate("[R.floor,Save.bestT[2],document.querySelector('#toasts').textContent,document.querySelector('#timer').textContent]")); pg.screenshot(path=O+'hud.png')
    for w,h in((360,640),(412,732),(360,800),(393,873),(768,1024),(480,1070)):
        pg.set_viewport_size({'width':w,'height':h}); pg.evaluate("UI.backToMenu()"); pg.wait_for_timeout(250); pg.screenshot(path=f'{O}v{w}x{h}.png')
        print(w,h,pg.evaluate("()=>{const r=q=>document.querySelector(q).getBoundingClientRect(); return {exit:Math.round(r('#btn-exit').bottom),foot:Math.round(r('.m-foot').top),end:Math.round(r('.m-foot').bottom)}}"))
    print('ERR',errs)
