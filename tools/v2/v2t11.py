# Спорядження з описами наборів, підказки до схованок, сила ворогів під силу героя
from playwright.sync_api import sync_playwright
URL='file:///home/claude/bezodnia/app/src/main/assets/www/index.html'; O='/home/claude/shots/k_'; errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg=b.new_context(viewport={'width':360,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True, locale='uk-UA').new_page()
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto(URL); pg.wait_for_timeout(2500); pg.evaluate("document.getElementById('splash')?.remove(); Save.tutorial=true; Save.introV=3; Save.gearTip=true; G.noCine=G.noLotto=true; Save.hero='shade'; startRun(); G.god=true; loadFloor(14); G.fade=0;G.fadeDir=0;")
    pg.evaluate("()=>{const seen=new Set(); for(let i=0;i<6000;i++){const it=randomItem(20,6,2); if(it.set&&!P.gear['_'+it.slot]&&seen.size<3&&!seen.has(it.slot)&&it.slot!=='weapon'){P.gear[it.slot]=it;seen.add(it.slot);} } applyGear(P);}")
    def gear(n):
        pg.click('#btn-bag'); pg.wait_for_timeout(400); pg.evaluate("document.getElementById('scr-gear').scrollTop=9999"); pg.wait_for_timeout(300); pg.screenshot(path=O+n+'.png')
    gear('empty'); print('порожній аркуш видно:',pg.evaluate("getComputedStyle(document.getElementById('item-sheet')).visibility")); pg.click('#btn-gear-back')
    pg.evaluate("for(let i=0;i<16;i++) P.bag.push(randomItem(14,3,1))"); gear('full')
    pg.locator('.bagit').nth(14).click(); pg.wait_for_timeout(500); pg.screenshot(path=O+'sel.png')
    print('обраний над карткою:',pg.evaluate("document.querySelector('.bagit.sel').getBoundingClientRect().bottom <= document.getElementById('item-sheet').getBoundingClientRect().top+1"))
    pg.evaluate("UI.onBack()"); pg.wait_for_timeout(300); print('стан',pg.evaluate("[G.state,UI.current]")); pg.evaluate("UI.onBack()"); print('стан',pg.evaluate("[G.state,UI.current,document.getElementById('item-sheet').className]"))
    # підказки
    pg.evaluate("Save.settings.shake=false; G.snow=false; document.getElementById('banner').style.display='none'; P.projectiles=0;")
    fl=[84,83,82,81,54,53,52,51,44,43,42,41]
    for n,f in enumerate(fl):
        r=pg.evaluate(f"()=>{{for(let i=0;i<300;i++){{loadFloor({f}); if(M.secret) break;}} UI.clearToasts(); G.fade=0;G.fadeDir=0; E=[]; const s=M.secret; P.x=(s.ex-s.dx*3+.5)*TILE; P.y=(s.ey-s.dy*3+.5)*TILE; if(collides(P.x,P.y,12)){{P.x=(s.ex-s.dx+.5)*TILE;P.y=(s.ey-s.dy+.5)*TILE;}} cam.x=P.x;cam.y=P.y; return [M.biome.id,s.dx,s.dy,M.clues.map(c=>c.k),M.lights.filter(l=>l.k==='odd').length]}}"); print(f,r)
        pg.wait_for_timeout(500); pg.screenshot(path=f'{O}s{n}.png',clip={'x':20,'y':215,'width':320,'height':300})
    # сила
    print(pg.evaluate("""()=>{const out=[]; const set=(d,ap,pr,cr,ar,hp)=>{P=newPlayer('wanderer'); if(d){P.dmgMul=d/10; P.rateMul=ap*P.baseRate/WEAPONS[P.wtype].rate; P.projectiles=pr-WEAPONS[P.wtype].proj; P.crit=cr; P.armor=ar; P.maxHp=P.hp=hp;} };
      for(const [nm,a] of [['новачок',[0]],['твій герой',[52,4.3,5,.32,11,373]]]) for(const f of [1,5,10,15,20,50,100]){ set(...a); R.floor=f; const h=heroPower(), e=makeEnemy('skel',0,0,false); let boss=''; if(f%5===0){E=[]; M={rooms:[{x:5,y:5,w:12,h:12},{x:20,y:20,w:14,h:14}],start:{x:0,y:0},t:new Uint8Array(MW*MH).fill(1)}; (f%10?spawnMini:spawnBoss)(f); const b=E[0]; boss=[Math.round(b.hp),Math.round(b.dmg*Math.max(.3,1-P.armor*.06))];} out.push(nm+' п.'+f+': скелет '+Math.round(e.hp)+' хп, б\\'є '+Math.round(e.dmg*Math.max(.3,1-P.armor*.06))+' з '+Math.round(P.maxHp)+'; бос '+boss);} return out.join('\\n')}"""))
    print('ERR',errs)
