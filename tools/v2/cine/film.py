import sys,base64,subprocess,time,http.server,threading,functools,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='/home/claude/cine')); threading.Thread(target=srv.serve_forever,daemon=True).start()
mode=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); pg=b.new_page(viewport={'width':720,'height':1280})
    pg.on('pageerror',lambda e:print('ERR',e)); pg.on('console',lambda m:print('C',m.text) if m.type=='error' else None)
    pg.goto(f'http://127.0.0.1:{srv.server_port}/page.html'); pg.wait_for_function('window.READY',timeout=60000)
    if mode=='still':  # still fn key t1,t2.. out
        from PIL import Image; import io
        ims=[]
        for spec in sys.argv[3:]:
            k,ts=spec.split(':')
            for t in ts.split(','):
                d=pg.evaluate(f"grab({'`boss`' if k!='intro' else '`intro`'},'{k}',{round(float(t)*30)},1)")[0]; ims.append(Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB').resize((288,512)))
        cols=min(7,len(ims)); m=Image.new('RGB',(288*cols,512*((len(ims)+cols-1)//cols)))
        for i,x in enumerate(ims): m.paste(x,((i%cols)*288,(i//cols)*512))
        m.save(sys.argv[2])
    else:
        for spec in sys.argv[2:]:
            k,dur=spec.split(':'); n=round(float(dur)*30); t0=time.time(); tmp=f'out/{k}.tmp.mp4'
            ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-','-c:v','libx264','-profile:v','main','-crf','24','-preset','veryfast','-pix_fmt','yuv420p','-g','60','-r','30',tmp],stdin=subprocess.PIPE)
            for i in range(0,n,15):
                for d in pg.evaluate(f"grab({'`boss`' if k!='intro' else '`intro`'},'{k}',{i},{min(15,n-i)})"): ff.stdin.write(base64.b64decode(d))
            ff.stdin.close(); assert ff.wait()==0; os.replace(tmp,f'out/{k}.mp4'); print(k,n,'%.0fs'%(time.time()-t0),os.path.getsize(f'out/{k}.mp4')//1024,'KB',flush=True)
    b.close()
