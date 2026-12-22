from playwright.sync_api import sync_playwright
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; OUT='/home/claude/shots/'; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_context(viewport={'width':412,'height':860},device_scale_factor=1,has_touch=True,is_mobile=True,locale='uk-UA').new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('splash')?.remove(); Save.tutorial=true")
    st="(()=>{const v=document.getElementById('cine-v');return [Cine.playing,+v.currentTime.toFixed(2),document.getElementById('cine-sub').textContent,v.videoWidth,v.muted]})()"
    pg.evaluate("document.getElementById('btn-play').click()"); pg.wait_for_timeout(5000); print(pg.evaluate(st)); pg.screenshot(path=OUT+'i0.png')
    pg.evaluate("window.onAndroidPause()"); pg.wait_for_timeout(500); print('пауза',pg.evaluate("[document.getElementById('cine-v').paused]")); pg.evaluate("window.onAndroidResume()"); pg.wait_for_timeout(1500); print(pg.evaluate(st))
    for i,t in enumerate((37.9,55.0,82.0,90.0)): pg.evaluate(f"document.getElementById('cine-v').currentTime={t}"); pg.wait_for_timeout(1500); print(pg.evaluate(st)); pg.screenshot(path=OUT+f'i{i+1}.png')
    pg.wait_for_function('!Cine.playing',timeout=20000); pg.wait_for_timeout(600); print('кінець',pg.evaluate("[G.state,R.floor]"))
    pg.evaluate("UI.backToMenu(); setLang('en'); Save.introV=0; Save.run=null; document.getElementById('btn-play').click()"); pg.wait_for_timeout(4500); print(pg.evaluate(st)); pg.evaluate("document.getElementById('btn-skip').click()"); pg.wait_for_timeout(700); print('пропуск',pg.evaluate("[G.state,Cine.playing]")); b.close()
print('ERR',errs)
from PIL import Image
m=Image.new('RGB',(412*5,860)); [m.paste(Image.open(OUT+f'i{i}.png'),(412*i,0)) for i in range(5)]; m.save(OUT+'i.png')
