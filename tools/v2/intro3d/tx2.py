import sys; sys.argv=['x']
src=open('/home/claude/film/upscale.py').read().split("C='/home/claude/cine/'")[0]; exec(src)
import json
O='/home/claude/film/tx/'; os.makedirs(O,exist_ok=True)
def wr(n,im):
    im=im[...,[2,1,0,3]].astype(np.uint8); open(O+n+'.bin','wb').write(np.array([im.shape[1],im.shape[0]],np.int32).tobytes()+im.tobytes()); print(n,im.shape)
# ходьба
js_=open('/home/claude/bezodnia/app/src/main/assets/www/js/artmeta.js').read(); M=json.loads(js_[js_.index('{'):js_.rindex('}')+1])['heroes']
for hh in ['wanderer','witch','warden','shade']:
    A=cv2.imread(f'/home/claude/bezodnia/app/src/main/assets/www/v2/hero_{hh}.webp',-1)
    for an,p in(('walk_side','ws_'),('walk_back','wb_')):
        F=M[hh][an][:6]; cw=int(2*max(max(-x[4],x[4]+x[2]) for x in F))+6; ch=max(x[3] for x in F)+2; S=np.zeros((ch,cw*6,4),np.uint8)
        for i,x in enumerate(F):
            fx,fy,fw,fh,ox,oy=map(int,x); X=i*cw+cw//2+ox; S[ch-fh:ch,X:X+fw]=A[fy:fy+fh,fx:fx+fw]
        al=S[...,3]; hole=(al<200); rgb=cv2.inpaint(S[...,:3],hole.astype(np.uint8),3,cv2.INPAINT_TELEA); u=up(rgb); ua=up(cv2.merge([al]*3))[...,0]; o=np.dstack([u,np.clip((ua.astype(np.float32)-70)/130,0,1)*255]); o=cv2.resize(o,(cw*6*3,ch*3),interpolation=cv2.INTER_AREA); wr(p+hh,o)
