from playwright.sync_api import sync_playwright
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required']); pg=b.new_context(viewport={'width':412,'height':915},has_touch=True,is_mobile=True).new_page(); pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('splash')?.remove(); Save.tutorial=true")
    st="(()=>{const v=document.getElementById('cine-v'),e=document.getElementById('cine-end');return [LANG,Cine.playing,+v.currentTime.toFixed(2),v.paused,e.className,e.paused,+e.currentTime.toFixed(2)]})()"
    for l in('en','uk'):
        pg.evaluate(f"setLang('{l}'); Intro.play(()=>window._done='{l}')"); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('cine-v').currentTime=89.5"); pg.wait_for_timeout(1200); print(pg.evaluate(st)); pg.wait_for_function("document.getElementById('cine-end').currentTime>3.6"); print(pg.evaluate(st)); pg.screenshot(path=f'/tmp/end_{l}.png')
        if l=='en': pg.evaluate("Cine.pause()"); pg.wait_for_timeout(400); print('пауза',pg.evaluate(st)); pg.evaluate("Cine.resume()"); pg.wait_for_timeout(500); print(pg.evaluate(st))
        pg.wait_for_function('!Cine.playing',timeout=20000); print('кінець',pg.evaluate('_done')); pg.wait_for_timeout(600)
    b.close()
print('ERR',errs)
from PIL import Image
m=Image.new('RGB',(824,915)); [m.paste(Image.open(f'/tmp/end_{l}.png').resize((412,915)),(412*i,0)) for i,l in enumerate(('en','uk'))]; m.save('/tmp/end.png')
