import sys; sys.argv=['x']
src=open('/home/claude/film/upscale.py').read().split("C='/home/claude/cine/'")[0]; exec(src)
import json
O='/home/claude/film/tx/'; os.makedirs(O,exist_ok=True)
def wr(n,im):
    im=im[...,[2,1,0,3]].astype(np.uint8); open(O+n+'.bin','wb').write(np.array([im.shape[1],im.shape[0]],np.int32).tobytes()+im.tobytes()); print(n,im.shape)
for f in glob.glob('/home/claude/film/up/[bh]_*.png'):
    im=cv2.imread(f,-1); a=im[...,3].astype(np.float32); a=np.clip((a-60)/150,0,1)*255; im[...,3]=a; ys=np.where(a.max(1)>40)[0]; xs=np.where(a.max(0)>40)[0]; wr(os.path.basename(f)[:-4],im[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1])
# логотип
t=cv2.imread('/home/claude/film/up/title.png'); k=1/.45
P=np.array([(88,142),(110,208),(118,262),(62,328),(118,392),(110,450),(92,525),(310,508),(350,478),(560,470),(632,518),(678,530),(722,518),(800,470),(985,480),(975,505),(1265,525),(1240,400),(1296,330),(1238,265),(1270,142),(1060,157),(1030,190),(810,195),(712,145),(680,85),(645,145),(545,195),(355,190),(335,155)],np.float32)*k
h,w=t.shape[:2]; m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[P.astype(np.int32)],255)
gc=np.full((h,w),cv2.GC_BGD,np.uint8); big=cv2.dilate(m,np.ones((41,41),np.uint8)); small=cv2.erode(m,np.ones((31,31),np.uint8)); gc[big>0]=cv2.GC_PR_BGD; gc[m>0]=cv2.GC_PR_FGD; gc[small>0]=cv2.GC_FGD
s=.4; tt=cv2.resize(t,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); g2=cv2.resize(gc,(tt.shape[1],tt.shape[0]),interpolation=cv2.INTER_NEAREST); cv2.grabCut(tt,g2,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
gm=((g2==1)|(g2==3)).astype(np.uint8)*255; gm=cv2.morphologyEx(gm,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); gm=cv2.morphologyEx(gm,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); a=cv2.GaussianBlur(cv2.resize(gm,(w,h),interpolation=cv2.INTER_CUBIC),(0,0),1.6).astype(np.float32)/255
f=t.astype(np.float32)/255; b,g,r=f[...,0],f[...,1],f[...,2]; pur=np.clip((np.minimum(b,r*1.15)-g-.10)*3.2,0,1); near=np.clip(1.25-cv2.distanceTransform(255-m,cv2.DIST_L2,5)/190,0,1); a2=pur*near; a2[int(600*k):]=0
x0,x1,y0,y1=[int(q*k) for q in(436,920,538,584)]; box=np.zeros_like(a); box[y0:y1,x0:x1]=np.clip((b[y0:y1,x0:x1]-.42)*4,0,1); a=np.maximum(np.maximum(a,a2),box)
X0,X1,Y0,Y1=[int(q*k) for q in(40,1318,58,592)]; im=np.dstack([t,(a*255)])[Y0:Y1,X0:X1]; im=cv2.resize(im.astype(np.float32),None,fx=.62,fy=.62,interpolation=cv2.INTER_AREA); wr('logo',im); cv2.imwrite('/tmp/logo.png',(im[...,:3]*(im[...,3:]/255)+40*(1-im[...,3:]/255)).astype(np.uint8))
# ходьба
s=open('/home/claude/bezodnia/app/src/main/assets/www/js/artmeta.js').read(); M=json.loads(s[s.index('{'):s.rindex('}')+1])['heroes']
for hh in ['wanderer','witch','warden','shade']:
    A=cv2.imread(f'/home/claude/bezodnia/app/src/main/assets/www/v2/hero_{hh}.webp',-1)
    for an,p in(('walk_side','ws_'),('walk_back','wb_')):
        F=M[hh][an][:6]; cw=int(2*max(max(-x[4],x[4]+x[2]) for x in F))+6; ch=max(x[3] for x in F)+2; S=np.zeros((ch,cw*6,4),np.uint8)
        for i,x in enumerate(F):
            fx,fy,fw,fh,ox,oy=map(int,x); X=i*cw+cw//2+ox; S[ch-fh:ch,X:X+fw]=A[fy:fy+fh,fx:fx+fw]
        al=S[...,3]; hole=(al<200); rgb=cv2.inpaint(S[...,:3],hole.astype(np.uint8),3,cv2.INPAINT_TELEA); u=up(rgb); ua=up(cv2.merge([al]*3))[...,0]; o=np.dstack([u,np.clip((ua.astype(np.float32)-70)/130,0,1)*255]); o=cv2.resize(o,(cw*6*3,ch*3),interpolation=cv2.INTER_AREA); wr(p+hh,o)
