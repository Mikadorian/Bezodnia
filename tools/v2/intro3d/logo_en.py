import numpy as np,cv2,sys
from PIL import Image,ImageDraw,ImageFont
P=1400/525; W0,H0=525,225   # рідна піксельна сітка логотипа
src=cv2.imread('/home/claude/cine/title.jpg'); s=1510/1359; X0,Y0=int(50*s),int(60*s); L=src[Y0:Y0+600,X0:X0+1400].copy()
n=cv2.resize(L,(W0,H0),interpolation=cv2.INTER_AREA).astype(np.float32); n0=n.copy()
def poly(p): m=np.zeros((H0,W0),np.uint8); cv2.fillPoly(m,[np.round(np.array(p)/P).astype(np.int32)],1); return m
hl=[(700,166),(655,168),(602,200),(572,174),(340,174),(304,131),(88,131),(106,190),(104,238),(52,300),(104,362),(100,420),(84,468),(345,468),(372,434),(572,434),(602,412),(650,456),(700,436)]
IN=poly(hl+[(1400-x,y) for x,y in hl[::-1]])
# ушкоджений літерою Д низ рамки: віддзеркалюємо лівий бік
a,b=int(748/P),int(948/P); y0,y1=int(404/P),int(506/P); n[y0:y1,a:b]=n[y0:y1,W0-b:W0-a][:,::-1]
def nz(sc,seed):
    r=np.random.default_rng(seed); g=r.random((int(H0/sc)+3,int(W0/sc)+3)).astype(np.float32); return cv2.resize(g,(W0,H0),interpolation=cv2.INTER_NEAREST if sc<6 else cv2.INTER_LINEAR)
def blot(seed): # квантовані плями, як у піксель-арті
    v=nz(11,seed)*.5+nz(5,seed+1)*.32+nz(3,seed+2)*.18; return np.round(v*6)/6-.5
# плита
pl=np.array([43,35,37],np.float32)+blot(3)[...,None]*np.array([26,22,24]); d=cv2.distanceTransform(IN,cv2.DIST_L2,5); pl*=(.45+.55*np.clip(d/7,0,1))[...,None]
def crack(img,p,col,seed,len_=26,ang=0,w=1):
    r=np.random.default_rng(seed); x,y=p; pts=[p]
    for i in range(len_//4): ang+=r.normal(0,.55); x+=np.cos(ang)*4; y+=np.sin(ang)*4; pts.append((x,y))
    cv2.polylines(img,[np.round(pts).astype(np.int32)],False,col,w); return pts
for i,(x,y,an) in enumerate(((150,120,.5),(350,100,2.4),(232,150,-.6),(300,92,.4),(395,150,.8),(100,70,.2),(440,60,2.2),(180,85,1.2))): crack(pl,(x,y),(24,17,19),i,30,an); crack(pl,(x+1,y+1),(64,54,58),i,18,an)
for i,(x,y) in enumerate(((158,108),(372,118),(262,150))): crack(pl,(x,y),(190,50,170),40+i,12,i*1.9)
out=np.where(IN[...,None]>0,pl,n)
# літери
F='/tmp/fnt/cinzel.ttf'
def glyph(c,x0,y0,x1,y1,dil):
    f=ImageFont.truetype(F,900); bb=f.getbbox(c); im=Image.new('L',(bb[2]-bb[0]+8,bb[3]-bb[1]+8),0); ImageDraw.Draw(im).text((4-bb[0],4-bb[1]),c,font=f,fill=255); g=np.array(im); g=cv2.dilate(g,np.ones((int(dil*1.25)|1,dil),np.uint8))
    ys=np.where(g.max(1)>99)[0]; xs=np.where(g.max(0)>99)[0]; g=g[ys[0]:ys[-1]+1,xs[0]:xs[-1]+1]; w,h=round((x1-x0)/P),round((y1-y0)/P); g=cv2.resize(g,(w,h),interpolation=cv2.INTER_AREA); m=np.zeros((H0,W0),np.uint8); X,Y=round(x0/P),round(y0/P); m[Y:Y+h,X:X+w]=g>120; return m
GL=[('A',118,152,420,448,13),('B',432,206,606,402,15),('Y',606,206,806,402,13),('S',822,202,974,406,17),('S',1020,140,1264,452,17)]
def spur(m,x,y,l,side):  # гострий шип на середині стовбура
    x,y,l=x/P,y/P,l/P; cv2.fillPoly(m,[np.round([(x,y-l*.75),(x+side*l,y),(x,y+l*.75)]).astype(np.int32)],1)
yy,xx=np.mgrid[0:H0,0:W0].astype(np.float32)
letters=np.zeros((H0,W0),np.uint8)
for i,(c,x0,yt,x1,yb,dl) in enumerate(GL):
    m=glyph(c,x0,yt,x1,yb,dl); ym=(yt+yb)/2
    if c=='B': spur(m,x0+30,ym,36,-1); spur(m,x1-14,ym-4,-1,1)
    if c=='Y': spur(m,(x0+x1)/2-16,ym+44,30,-1); spur(m,(x0+x1)/2+16,ym+44,30,1)
    tri=lambda p: cv2.fillPoly(m,[np.round(np.array(p)/P).astype(np.int32)],1)
    if c=='A': tri([(236,190),(258,128),(284,190)]); tri([(112,448),(98,462),(190,448)]); tri([(424,448),(438,462),(340,448)])
    if c=='S':
        w,h=x1-x0,yb-yt
        tri([(x1-w*.16,yt+h*.02),(x1+w*.03,yt-h*.045),(x1-w*.03,yt+h*.33)]); tri([(x0+w*.14,yb-h*.02),(x0-w*.05,yb+h*.05),(x0+w*.03,yb-h*.34)])
    big=i in(0,4); E=6 if big else 5
    full=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*E-1,2*E-1))); full|=cv2.dilate(m,np.ones((2*E-3,2*E-3),np.uint8))
    olin=cv2.dilate(full,np.ones((5,5),np.uint8)); sh=cv2.GaussianBlur(olin.astype(np.float32),(0,0),3.2)*.85*(IN>0); out=out*(1-sh[...,None]); out=np.where(olin[...,None]>0,np.array([14,8,10]),out)
    t=np.clip((yy*P-yt)/(yb-yt),0,1)+blot(20+i*5)*.13
    # грань: сталь → лаванда → фіолет → рожевий
    K=[(0,(150,140,138)),(.22,(158,146,142)),(.40,(206,182,176)),(.505,(238,206,196)),(.53,(196,104,142)),(.66,(178,78,128)),(.82,(196,74,160)),(1,(236,104,214))]
    ks=[k for k,_ in K]; face=np.stack([np.interp(t,ks,[v[q] for _,v in K]) for q in range(3)],-1); tx=blot(60+i*7); face*=(1+tx*.52)[...,None]
    dx=cv2.distanceTransform(1-m,cv2.DIST_L2,5); gx=cv2.Sobel(cv2.GaussianBlur(dx,(0,0),1),cv2.CV_32F,1,0); gy=cv2.Sobel(cv2.GaussianBlur(dx,(0,0),1),cv2.CV_32F,0,1); gl=np.hypot(gx,gy)+1e-6; lit=np.clip((-gx-gy*1.3)/gl/1.5,-1,1)
    B=[(0,(104,88,90)),(.45,(122,86,92)),(.56,(120,50,78)),(1,(150,44,116))]; bk=[k for k,_ in B]; bev=np.stack([np.interp(t,bk,[v[q] for _,v in B]) for q in range(3)],-1); bev*=(np.where(lit>.25,1.75,np.where(lit>-.35,.98,.62)))[...,None]
    out=np.where((full>0)[...,None],bev,out); out=np.where((m>0)[...,None],face,out)
    edge=(m>0)&(cv2.erode(m,np.array([[0,1,0],[1,1,1],[0,1,0]],np.uint8))==0); hi=np.stack([np.interp(t,[0,.5,.56,1],v) for v in((232,255,250,255),(222,244,196,198),(216,238,226,255))],-1); br=np.where(lit>-.2,1,.80)[...,None]; out=np.where(edge[...,None],hi*br,out)
    # тріщини на металі
    ys,xs=np.where(cv2.erode(m,np.ones((3,3),np.uint8))>0); r=np.random.default_rng(90+i)
    for q in range(5 if big else 3):
        j=r.integers(len(ys)); tmp=np.zeros((H0,W0),np.uint8); crack(tmp,(int(xs[j]),int(ys[j])),1,200+i*9+q,22,r.random()*6.3); out=np.where(((tmp>0)&(m>0))[...,None],out*.40,out); t2=np.roll(tmp,1,0); out=np.where(((t2>0)&(tmp==0)&(m>0))[...,None],np.minimum(255,out*1.22),out)
    letters|=full
out=np.ascontiguousarray(out.astype(np.float32))
# руни на правій (товстій) нозі літери A
def rune(cx,cy,k):
    R=[[(-3,-3),(0,-5),(3,-3),(0,-1),(-3,-3)],[(-3,-4),(2,0),(-3,4)],[(3,-4),(-2,0),(3,4)],[(-3,4),(3,-4)],[(0,-4),(3,0),(0,4),(-3,0),(0,-4)]][k%5]
    cv2.polylines(out,[np.array([(round(cx+x),round(cy+y)) for x,y in R],np.int32)],False,(52,22,40) if cy*P>300 else (58,50,56),1)
for k in range(7): u=.10+.135*k; rune((262+u*112)/P,(196+u*236)/P,k)
# полум'я з оригіналу поверх літер
o=cv2.resize(L,(W0,H0),interpolation=cv2.INTER_AREA).astype(np.float32); hot=np.clip((np.minimum(o[...,0],o[...,2]*1.1)-o[...,1]-38)/45,0,1); box=np.zeros((H0,W0),np.float32)
for x0,y0,x1,y1 in((395,130,430,184),(1215,60,1250,156)): box[int(y0/P):int(y1/P),int(x0/P):int(x1/P)]=1
k=(hot*box)[...,None]; out=out*(1-k)+o*k
out=np.clip(out,0,255).astype(np.uint8); big=cv2.resize(out,(1400,600),interpolation=cv2.INTER_NEAREST); big=cv2.GaussianBlur(big,(0,0),.7)
ch=cv2.resize(((np.abs(out.astype(int)-n0.astype(int)).sum(2)>0)|(IN>0)|(cv2.dilate(letters,np.ones((9,9),np.uint8))>0)).astype(np.uint8),(1400,600),interpolation=cv2.INTER_NEAREST)[...,None]
src[Y0:Y0+600,X0:X0+1400]=np.where(ch>0,big,L); cv2.imwrite('/home/claude/cine/title_en.png',src); cv2.imwrite('/tmp/e.png',src[Y0:Y0+600,X0:X0+1400])

z=np.zeros(src.shape[:2],np.uint8); z[Y0:Y0+600,X0:X0+1400]=cv2.resize(cv2.dilate(letters,np.ones((5,5),np.uint8))*255,(1400,600),interpolation=cv2.INTER_NEAREST); cv2.imwrite('/home/claude/film/letters.png',z)
