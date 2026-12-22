import cv2,numpy as np
t=cv2.imread('/mnt/user-data/uploads/412441a0-image.png'); h,w=t.shape[:2]; o=t.copy(); rg=np.random.default_rng(4)
def P(l,ox,oy): return np.array([(x/2+ox,y/2+oy) for x,y in l],np.float32).round().astype(np.int32)
A=P([(150,92),(618,92),(600,140),(446,466),(404,480),(372,500),(352,520),(352,556),(376,572),(392,574),(340,676),(286,776),(214,838),(200,838),(200,612),(92,536),(96,436),(158,436),(222,410),(222,190)],90,150)
B=P([(742,352),(722,360),(697,412),(652,458),(630,516),(572,560),(572,582),(600,609),(838,609),(838,560),(770,520),(745,440)],1360,330)
m=np.zeros((h,w),np.uint8); cv2.fillPoly(m,[A,B],255)
# камінь: грані Вороного на піксельній сітці 3 px
g=3; H,W=h//g+1,w//g+1; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); n=1500; sx,sy=rg.random(n)*W,rg.random(n)*H; tone=rg.normal(0,1,n); best=np.full((H,W),1e9,np.float32); sec=best.copy(); idx=np.zeros((H,W),int)
wx=xx+np.sin(yy*.35)*1.2; wy=yy+np.cos(xx*.31)*1.2
for i in range(n):
    d=(wx-sx[i])**2+((wy-sy[i])*1.25)**2; c=d<best; sec=np.where(c,best,np.minimum(sec,d)); idx=np.where(c,i,idx); best=np.where(c,d,best)
v=1+tone[idx]*.10+rg.normal(0,.03,(H,W)); v=np.where(np.sqrt(sec)-np.sqrt(best)<.45,v*.90,v)
st=np.array([50,45,48],np.float32)*v[...,None]
for (x,y,a,L) in((205,215,1.1,16),(262,300,2.2,14),(236,398,.6,10),(258,250,.3,9)):
    x/=g;y/=g; p=[(x,y)]
    for _ in range(L//3): a+=rg.normal(0,.5); x+=np.cos(a)*3; y+=np.sin(a)*3; p.append((x,y))
    q=np.round(p).astype(np.int32); cv2.polylines(st,[q+[0,1]],False,(66,60,64),1); cv2.polylines(st,[q],False,(24,19,22),1)
st=cv2.resize(st,(W*g,H*g),interpolation=cv2.INTER_NEAREST)[:h,:w]
# затемнення біля рамки й літер, як в оригіналі
lum=o.max(2); br=((lum>84)&(m==0)).astype(np.uint8); br=cv2.morphologyEx(br,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); d=cv2.distanceTransform(1-br,cv2.DIST_L2,5); d=np.round(d/g)*g; k=np.interp(d,[0,7,9,17,26,34],[.12,.14,.34,.52,.74,1.0]); st=st*k[...,None]
a=cv2.GaussianBlur(m,(0,0),1.0).astype(np.float32)[...,None]/255; t=(o*(1-a)+st*a)
# бузкове сяйво полум'я зліва гасимо навколо
gl=np.zeros((h,w),np.float32); cv2.ellipse(gl,(int(205/2+90+20),int(520/2+150)),(118,72),0,0,360,1,-1); gl=cv2.GaussianBlur(gl,(0,0),12); pl=(o.max(2)<120)&(m==0); sat=(t.max(2)-t.min(2)); gr=t.mean(2,keepdims=True)*.8; t=np.where((pl&(sat>14))[...,None],t*(1-gl[...,None])+gr*gl[...,None],t)
t=np.clip(t,0,255).astype(np.uint8)
# новий контур ноги A там, де був стовпчик
cv2.polylines(t,[P([(400,580),(345,680),(290,782),(216,842)],90,150)],False,(10,5,8),4)
cv2.polylines(t,[P([(738,300),(728,356),(702,412),(655,460)],1360,330)],False,(12,6,10),4)
cv2.imwrite('/home/claude/film/abyss_clean.png',t); cv2.imwrite('/tmp/lc.png',t)
