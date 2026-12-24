import re,sys
from playwright.sync_api import sync_playwright
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; OUT='/home/claude/shots/'
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_context(viewport={'width':412,'height':860}, device_scale_factor=1, has_touch=True, is_mobile=True, locale='uk-UA').new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(1500); pg.evaluate("document.getElementById('splash')?.remove()")
    pg.evaluate("Sound.init(); Sound.resume()"); pg.wait_for_function("Sound.samples>=119",timeout=20000); print('samples',pg.evaluate("Sound.samples"))
    # усі імена звуків із таблиць мають семпл
    print('missing', pg.evaluate("""(()=>{const o=new Set();const ck=n=>{if(n&&!Sound.has(n))o.add(n)};
      for(const k in MOB_SND){const m=MOB_SND[k];ck('hurt_'+m[0]);ck('die_'+m[0]);ck(m[1]);ck(m[2])} for(const k in BOSS_SND){const m=BOSS_SND[k];ck('hurt_'+m[0]);ck('die_'+m[0]);m.slice(1).forEach(ck)}
      for(const k in BIOME_SND){ck(BIOME_SND[k][0]);ck('step_'+BIOME_SND[k][1])} for(const k in WORLD_SND)WORLD_SND[k].forEach(ck); for(const k in ENEMIES)if(!MOB_SND[k])o.add('mob:'+k); return [...o]})()"""))
    src=''.join(open('/home/claude/bezodnia/app/src/main/assets/www/js/'+f).read() for f in('game.js','ui.js')); names=sorted(set(re.findall(r"Sound\.(?:play|at)\('([a-z_0-9A-Z]+)'",src))); print('missing2',[n for n in names if not pg.evaluate(f"Sound.has('{n}')") and not n.endswith('_')])
    # вступ
    pg.evaluate("Save.tutorial=true; persist(); document.getElementById('btn-play').click()"); pg.wait_for_timeout(2600); pg.screenshot(path=OUT+'g_intro.png'); print('intro', pg.evaluate("[Cine.playing, document.getElementById('cine-v').currentTime, document.getElementById('cine-v').muted]"))
    pg.evaluate("window.onAndroidPause()"); pg.wait_for_timeout(300); print('paused', pg.evaluate("document.getElementById('cine-v').paused")); pg.evaluate("window.onAndroidResume()")
    pg.evaluate("document.getElementById('btn-skip').click()"); pg.wait_for_timeout(900); print('after skip', pg.evaluate("[G.state,R.floor,Cine.playing]"))
    pg.evaluate("G.god=true"); sizes={}
    for f in range(10,101,10):
        pg.evaluate(f"G.noLotto=true; loadFloor({f})"); st=pg.evaluate("[G.state,Cine.playing]")
        if f in(10,50,100):
            pg.wait_for_function("document.getElementById('cine-v').currentTime>9.7",timeout=25000); pg.screenshot(path=OUT+f'g_c{f}.png')
            pg.wait_for_function("!Cine.playing",timeout=9000)
        else:
            pg.wait_for_function("document.getElementById('cine-v').currentTime>0.2",timeout=8000); pg.evaluate("UI.onBack()")
        print(f,st,'->',pg.evaluate("[G.state,E[0].aggro,!!ART.img['ba_'+BOSS_ORDER[E[0].bi]],Object.keys(ART.img).filter(k=>k.startsWith('ba_')).join()]"))
        if f in(10,30,40,60,100):
            pg.evaluate("P.x=E[0].x-20;P.y=E[0].y+150; E[0].anim=null"); pg.wait_for_timeout(2200); pg.screenshot(path=OUT+f'g_b{f}.png')
    for f in(5,15,35):
        pg.evaluate(f"loadFloor({f})"); pg.wait_for_function('!Object.keys(ART.wait||{}).length'); pg.evaluate("{const b=E.find(e=>e.boss); P.x=b.x; P.y=b.y+120; E.push(makeEnemy('skel',b.x+110,b.y+90,false),makeEnemy('golem',b.x-110,b.y+90,true)); cam.x=P.x;cam.y=P.y}"); pg.wait_for_timeout(500); pg.screenshot(path=OUT+f'g_m{f}.png')
    pg.evaluate("UI.backToMenu(); Save.lore=22; Save.stats.bestFloor=56; UI.show('chronicle')"); pg.wait_for_timeout(300); pg.screenshot(path=OUT+'g_h0.png')
    for i in(1,3):
        pg.evaluate(f"document.querySelectorAll('#chron-tabs .tab')[{i}].click(); document.querySelectorAll('#scroll-list details').forEach((d,i)=>{{if(i<2)d.open=true}})"); pg.wait_for_timeout(300); pg.screenshot(path=OUT+f'g_h{i}.png')
    b.close()
print('ERR',errs[:8])
from PIL import Image
fs=['intro','c10','c50','c100','b10','b30','b40','b60','b100','m5','m15','m35','h0','h1','h3']
ims=[Image.open(OUT+f'g_{f}.png').resize((309,645)) for f in fs]; m=Image.new('RGB',(309*8,645*2)); [m.paste(x,((i%8)*309,(i//8)*645)) for i,x in enumerate(ims)]; m.save(OUT+'g.png')
