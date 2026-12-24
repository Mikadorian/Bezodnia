from playwright.sync_api import sync_playwright
from PIL import Image
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; OUT='/home/claude/shots/'
errs=[]; shots=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':412,'height':760}, device_scale_factor=1, has_touch=True, is_mobile=True, locale='uk-UA').new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_timeout(2500)
    pg.evaluate("document.getElementById('splash') && document.getElementById('splash').remove()")
    pg.evaluate("Save.prologue=true; Save.introV=3; Save.tutorial=true; G.noCine=true; G.noLotto=true; startRun(); G.god=true; G.noCine=true; G.snow=false;")
    for f in list(range(5,101,5)):
        pg.evaluate(f"loadFloor({f}); G.fadeDir=0; G.fade=0; const bb=E.find(e=>e.boss); window._bb=bb; P.x=bb.x; P.y=bb.y+130; for(const e of E) if(!e.boss) e.dead=true;")
        pg.wait_for_function('!Object.keys(ART.wait||{}).length',timeout=15000); pg.evaluate("__bz.sim(2.5,1/60,false)"); pg.evaluate("UI.clearToasts(); document.getElementById('banner').className=''")
        info=pg.evaluate("[M.biome.id, L(_bb.name), M.stairsOpen, Math.round(_bb.hp), _bb.aggro]")
        fn=OUT+f'e_{f}.png'; pg.screenshot(path=fn, clip={'x':56,'y':180,'width':300,'height':380}); shots.append(fn)
        pg.evaluate("_bb.hp=1; damageEnemy(_bb,5,false); __bz.sim(0.5,1/60,false)")
        print(f, info, 'after', pg.evaluate("[M.stairsOpen, G.state]"))
        if pg.evaluate("G.state")=='choice': pg.evaluate("document.querySelector('#choice-cards .pcard').click()")
    b.close()
ims=[Image.open(s) for s in shots]; w,h=ims[0].size; cols=10
m=Image.new('RGB',(w*cols,h*2))
for i,im in enumerate(ims): m.paste(im,((i%cols)*w,(i//cols)*h))
m.resize((m.width//2,m.height//2)).save(OUT+'bosses.png')
print('ERR', errs[:10])
