import cv2,numpy as np
from PIL import Image,ImageDraw
V='/home/claude/bezodnia/app/src/main/assets/www/v2/'
s4=cv2.imread('s4.png',-1); s2=cv2.imread('s2.png')
OX,OY=2220,0
def sv(n,im,q=88,**k):
    a=cv2.cvtColor(im,cv2.COLOR_BGRA2RGBA if im.shape[2]==4 else cv2.COLOR_BGR2RGB); Image.fromarray(a).save(V+n+'.webp',quality=q,method=6,**k); print(n,im.shape)
def cut(x0,y0,x1,y1,yo=0): return s4[y0+yo:y1+yo,x0+OX:x1+OX].copy()
def big(im,mn=60):   # лише найбільша зв'язана частина
    n,l,st,_=cv2.connectedComponentsWithStats((im[...,3]>mn).astype(np.uint8)); k=1+np.argmax(st[1:,4]); m=cv2.dilate((l==k).astype(np.uint8),np.ones((7,7))); im=im.copy(); im[...,3]=im[...,3]*m; return im
def trim(im,t=20):
    ys,xs=np.where(im[...,3]>t); return im[ys.min():ys.max()+1,xs.min():xs.max()+1]
# логотипи
sv('logo_uk',trim(cut(10,30,1090,470)),90)
L=cv2.imread('/home/claude/film/abyss_logo_transparent.png',-1); L=trim(L,30); sv('logo_en',cv2.resize(L,(1080,int(1080*L.shape[0]/L.shape[1])),interpolation=cv2.INTER_AREA),90)
# кнопки: ліва капа + 8 px середини + права капа
def btn(n,x0,y0,x1,y1,lx,cx,rx,red=False):
    b=big(cut(x0,y0,x1,y1)); ys,xs=np.where(b[...,3]>60); a,bb,c,d=ys.min(),ys.max()+1,xs.min(),xs.max()+1
    mid=np.repeat(np.median(b[:,cx-x0:cx-x0+12],1,keepdims=True),8,1).astype(np.uint8)
    o=np.concatenate([b[:,c:lx-x0],mid,b[:,rx-x0:d]],1)[a:bb]
    if red:
        h=cv2.cvtColor(o[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); dark=np.clip((95-h[...,2])/40,0,1); H,W=dark.shape; yy=np.abs(np.arange(H)/H-.5)*2
        rc=np.stack([np.full_like(dark,34),np.full_like(dark,10),92-34*np.repeat(yy[:,None],W,1)],-1); f=o[...,:3].astype(np.float32); inner=cv2.erode((o[...,3]>200).astype(np.uint8),np.ones((13,13))); k=(cv2.GaussianBlur(dark*inner,(0,0),1.2)*.88)[...,None]
        f=f*(1-k)+rc*k; g=(1-k)*.35; tint=f*np.array([.72,.8,1.25]); f=f*(1-g)+tint*g; o=np.dstack([f.clip(0,255).astype(np.uint8),o[...,3]])
    sv(n,o); print(n,'L',lx-x0-c,'R',d-(rx-x0),'H',bb-a)
btn('btn_play',0,596,566,764,128,430,440); btn('btn_dark',10,770,556,904,104,462,472); btn('btn_red',10,770,556,904,104,462,472,True)
# квадратні іконки
def sq(x,y,w=118): return trim(big(cut(x,y,x+w,y+w)),60)
I=dict(gear=(638,606),crown=(795,606),cup=(945,606),q=(640,750),snd=(796,750),mus=(945,750),uk=(950,892))
for k,(x,y) in I.items():
    im=sq(x,y,118 if k!='uk' else 112); I[k]=cv2.resize(im,(112,112),interpolation=cv2.INTER_AREA)
fr=I['q'].copy(); fr[24:-24,30:-30,:3]=np.median(fr[20:24,40:72,:3].reshape(-1,3),0); fr[20:-20,26:-26,:3]=cv2.GaussianBlur(fr[...,:3],(0,0),3)[20:-20,26:-26]
en=I['uk'].copy(); hs=cv2.cvtColor(en[...,:3],cv2.COLOR_BGR2HSV); m=((hs[...,1]>170)&(hs[...,2]>90)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9))); n,l,st,_=cv2.connectedComponentsWithStats(m); m=(l==1+np.argmax(st[1:,4]))
ys,xs=np.where(m); y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; F=Image.new('RGB',(600,600),(20,40,110)); d=ImageDraw.Draw(F)
for w,c in((130,(240,240,245)),(48,(200,28,48))): d.line((0,0,600,600),fill=c,width=w); d.line((600,0,0,600),fill=c,width=w)
for w,c in((190,(240,240,245)),(112,(200,28,48))): d.rectangle((0,300-w//2,600,300+w//2),fill=c); d.rectangle((300-w//2,0,300+w//2,600),fill=c)
F=cv2.cvtColor(np.array(F.resize((x1-x0,y1-y0),Image.LANCZOS)),cv2.COLOR_RGB2BGR); full=np.zeros_like(en[...,:3]); full[y0:y1,x0:x1]=F; k=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8)[...,None]; en[...,:3]=(en[...,:3]*(1-k)+full*k).astype(np.uint8)
star=big(cut(828,447+1040,938,557+1040)); st2=star[12:-12,14:-14]; hv=cv2.cvtColor(st2[...,:3],cv2.COLOR_BGR2HSV); al=((hv[...,2]>150)&(hv[...,1]>60)&(np.hypot(*(np.mgrid[0:86,0:82]-np.array([43,41])[:,None,None]))<33)).astype(np.float32); al=cv2.GaussianBlur(cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((5,5))),(0,0),1)
star_i=fr.copy(); yy,xx=13,15; al=al[...,None]; star_i[yy:yy+86,xx:xx+82,:3]=(star_i[yy:yy+86,xx:xx+82,:3]*(1-al)+st2[...,:3]*al).astype(np.uint8)
row=[I['uk'],en,I['mus'],I['snd'],I['crown'],star_i,fr,I['gear'],I['cup'],I['q']]; sv('mico',np.concatenate(row,1),92)
# піктограми для кнопок (маска яскравості з макета)
def gl(x0,y0,x1,y1,bg=95):
    q=s2[y0*2:y1*2,x0*2:x1*2]; v=q.max(2).astype(np.float32); a=np.clip((v-bg)/90,0,1); a[a<.15]=0; sz=max(q.shape[:2]); o=np.zeros((sz,sz,4),np.uint8); yy=(sz-q.shape[0])//2; xx=(sz-q.shape[1])//2; o[yy:yy+q.shape[0],xx:xx+q.shape[1]]=np.dstack([np.maximum(q,190),(a*255).astype(np.uint8)]); return cv2.resize(o,(80,80),interpolation=cv2.INTER_AREA)
tri=np.zeros((80,80,4),np.uint8); tri[...,:3]=(255,236,250); t4=np.zeros((320,320),np.uint8); cv2.fillPoly(t4,[np.array([(70,30),(280,160),(70,290)],np.int32)],255); tri[...,3]=cv2.resize(t4,(80,80),interpolation=cv2.INTER_AREA)
sv('mgl',np.concatenate([tri,gl(713,495,755,537),gl(713,581,757,625),gl(712,658,758,697),gl(721,736,765,780,150)],1),92)
# табличка вітання
p=big(cut(560,285+1040,1092,430+1040)); x0,x1,y0,y1=140,505,18,118; col=np.median(p[22:34,150:480,:3].reshape(-1,3),0); keep=p.copy(); reg=slice(28,112),slice(142,500); lum=p[reg][...,:3].max(2); mm=cv2.dilate((lum>58).astype(np.uint8),np.ones((9,9))); sub=p[reg][...,:3].copy(); sub[mm>0]=col; p[reg[0],reg[1],:3]=sub; p[36:104,150:470,:3]=cv2.GaussianBlur(p[...,:3],(0,0),5)[36:104,150:470]
p=trim(p); mid=np.repeat(np.median(p[:,200:300],1,keepdims=True),8,1).astype(np.uint8); o=np.concatenate([p[:,:142],mid,p[:,-52:]],1); sv('plate',o); print('plate',o.shape)
sv('panel',trim(big(cut(20,290+1040,532,556+1040))))
# тло: замок, місяць, водоспади + небо вгору
g=s2[:1530,2090:3344].copy(); H,W=g.shape[:2]
mk=np.zeros((H,W),np.uint8); mk[46:192,630:1254]=0
for i in range(4): cx=709+int(i*148.5); cv2.rectangle(mk,(cx-74,48),(cx+74,188),255,-1)
sm=cv2.inpaint(cv2.resize(g,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),cv2.resize(mk,None,fx=.25,fy=.25,interpolation=cv2.INTER_NEAREST),9,cv2.INPAINT_TELEA)
fill=cv2.GaussianBlur(cv2.resize(sm,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),4)
M=cv2.GaussianBlur(cv2.dilate(mk,np.ones((9,9))).astype(np.float32)/255,(0,0),4)[...,None]; g=g*(1-M)+fill*M
# ліворуч був логотип і кнопки: ставимо туди справжні хмари з аркуша 4461, підігнані за кольором
sky=s4[1206:1420,24:474,:3].astype(np.float32); sky=cv2.resize(sky,(620,960),interpolation=cv2.INTER_CUBIC); ref=np.stack([np.interp(np.arange(960),[0,420,600,760,960],[np.median(g[max(0,int(q)-25):int(q)+25,int(u):int(u)+50,c]) for q,u in((20,480),(420,1050),(600,1130),(760,290),(960,60))]) for c in range(3)],1)
rm=cv2.GaussianBlur(sky,(0,0),60); sky=sky-rm+ref[:,None]; msk=np.zeros((H,W),np.float32); cv2.fillPoly(msk,[np.array([(0,0),(466,0),(466,110),(440,240),(440,330),(455,365),(420,430),(400,640),(215,650),(140,720),(110,850),(70,950),(0,960)],np.int32)],1); msk=cv2.GaussianBlur(msk,(0,0),13)[...,None]; pad=np.zeros((H,W,3),np.float32); pad[:960,:620]=sky; g=g*(1-msk)+pad*msk
e0=np.zeros((H,W),np.float32); e0[950:,:44]=1; e0=cv2.GaussianBlur(e0,(0,0),10)[...,None]; g=g*(1-e0)+g[:,np.abs(np.arange(W)-60)+60 if False else np.where(np.arange(W)<60,120-np.arange(W),np.arange(W))]*e0
np.random.seed(3); w=1080; h=int(H*w/W); g=cv2.resize(g.clip(0,255).astype(np.uint8),(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)
top=420; C=np.zeros((2340,1080,3),np.float32); row=cv2.GaussianBlur(g[:60],(0,0),40).mean((0,1)); dark=np.array([58,20,16.])
for y in range(top+200): C[y]=dark*(1-y/(top+200))+row*(y/(top+200))
a=np.clip(np.arange(h)/260,0,1); a=(a*a*(3-2*a))[:,None,None]; C[top:top+h]=C[top:top+h]*(1-a)+g*a
e=top+h; tail=C[e-1].mean(0)
hz=np.array([92,36,52.]); 
for y in range(e-420,2340):
    k=np.clip((y-(e-420))/420,0,1); k=k*k*(3-2*k); b=hz*(1-np.clip((y-e+200)/700,0,1))+np.array([24,8,12.])*np.clip((y-e+200)/700,0,1); C[y]=C[y]*(1-k)+b*k
st=np.zeros((2340,1080),np.float32)
for _ in range(170): x,y=np.random.randint(0,1080),int(np.random.rand()**1.4*700); st[y,x]=np.random.uniform(.4,1)
st=cv2.GaussianBlur(st,(0,0),1.3)*7; C+=(st*np.clip(1.2-np.arange(2340)/650,0,1)[:,None])[...,None]*np.array([255,215,225.])*.8
sv('menu_far',C.clip(0,255).astype(np.uint8),84); cv2.imwrite('far.png',C.clip(0,255).astype(np.uint8))
# герої на переднім плані
f=s2[440:1650,0:1256].copy(); H,W=f.shape[:2]; gc=np.full((H,W),cv2.GC_PR_BGD,np.uint8)
P=[(150,180),(250,140),(250,330),(300,260),(360,180),(400,90),(560,60),(640,130),(690,220),(720,0),(870,0),(870,160),(740,250),(720,340),(790,330),(800,280),(900,270),(940,190),(1000,180),(1090,330),(1190,370),(1100,420),(1095,480),(1080,560),(1070,640),(1050,720),(1110,800),(1130,700),(1250,700),(1250,830),(1130,860),(1130,1000),(1256,1110),(1256,1210),(0,1210),(0,740),(100,620),(230,790),(200,730),(250,650),(210,560),(210,480)]
pm=np.zeros((H,W),np.uint8); cv2.fillPoly(pm,[np.array(P,np.int32)],1); gc[pm>0]=cv2.GC_PR_FGD; gc[cv2.dilate(pm,np.ones((61,61)))==0]=cv2.GC_BGD
body=[[(310,300),(430,300),(500,480),(520,720),(300,700),(330,480)],[(480,100),(600,100),(630,330),(620,560),(560,480),(480,330)],[(780,420),(860,300),(920,420),(880,560),(780,600)],[(900,620),(1050,640),(1040,900),(900,900)],[(0,1010),(1200,1160),(1200,1210),(0,1210)]]
for b in body: cv2.fillPoly(gc,[np.array(b,np.int32)],cv2.GC_FGD)
sc=.5; ff=cv2.resize(f,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); gg=cv2.resize(gc,(ff.shape[1],ff.shape[0]),interpolation=cv2.INTER_NEAREST); cv2.grabCut(ff,gg,None,np.zeros((1,65)),np.zeros((1,65)),7,cv2.GC_INIT_WITH_MASK)
a=((gg==1)|(gg==3)).astype(np.uint8); a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5))); n,l,stt,_=cv2.connectedComponentsWithStats(a)
for i in range(1,n):
    if stt[i,4]<500: a[l==i]=0
a=cv2.GaussianBlur(cv2.resize(a*255,(W,H),interpolation=cv2.INTER_CUBIC),(0,0),1.6).astype(np.float32)/255
y=np.arange(H); low=np.clip((y-640)/330,0,1); low=(low*low*(3-2*low))[:,None]; lum=f.max(2).astype(np.float32)/255; hsv=cv2.cvtColor(f,cv2.COLOR_BGR2HSV); glow=np.clip((lum-.62)*3.2,0,1); gz=np.zeros((H,W),np.float32); cv2.circle(gz,(762,85),175,1,-1); cv2.ellipse(gz,(195,230),(110,150),0,0,360,1,-1); gz=cv2.GaussianBlur(gz,(0,0),22)
halo=np.clip((hsv[...,1]/255.*lum-.42)*2.4,0,1)*gz
A=np.maximum(np.maximum(a,low),np.maximum(glow*gz,halo)); A[:200,900:]*=0; 
ed=np.clip((W-np.arange(W))/60,0,1); A*=(ed**.7)[None,:] if False else 1
F=f.astype(np.float32); d=np.clip((y-1010)/170,0,1)[:,None,None]; F=F*(1-d)+np.array([20,7,10.])*d
o=np.dstack([F.clip(0,255),A*255]).astype(np.uint8); o=cv2.resize(o,(1080,int(H*1080/W)),interpolation=cv2.INTER_AREA); sv('menu_heroes',o,86); cv2.imwrite('her.png',o); print(o.shape)
