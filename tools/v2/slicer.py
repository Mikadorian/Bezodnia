import numpy as np
from PIL import Image
def load(i):
    return np.asarray(Image.open(f'/home/claude/v2src/{i:02d}.jpg').convert('RGB')).astype(np.int16)
def key(a, thr=40):
    r,g,b=a[...,0],a[...,1],a[...,2]
    dom=g-np.maximum(r,b)
    alpha=np.clip((thr+40-dom)/40.0,0,1)  # dom>=thr+40 -> 0 ; dom<=thr -> 1
    out=a.copy()
    # despill
    m=np.maximum(r,b)
    out[...,1]=np.where(dom>0,np.minimum(g,m+ (dom*0.15).astype(np.int16)),g)
    rgba=np.dstack([np.clip(out,0,255),(alpha*255)]).astype(np.uint8)
    return rgba
def mask(a,thr=40):
    return (a[...,1]-np.maximum(a[...,0],a[...,2]))<thr
def runs(v,th,mingap=0,minlen=1):
    r=[];on=False
    for i,x in enumerate(v):
        if x>th and not on: s=i;on=True
        elif x<=th and on: on=False;r.append([s,i])
    if on:r.append([s,len(v)])
    m=[]
    for x in r:
        if m and x[0]-m[-1][1]<=mingap: m[-1][1]=x[1]
        else: m.append(x)
    return [x for x in m if x[1]-x[0]>=minlen]
def bands(msk,mingap=20,minlen=80):
    return runs(msk.sum(1),3,mingap,minlen)

def colcenters(m,band,n):
    y0,y1=band
    c=runs(m[y0:y1].sum(0),2,25,40)
    return [ (a+b)/2 for a,b in c ], c

def sheet_grid(i,ncols):
    a=load(i);m=mask(a);bs=bands(m)
    good=[]
    for b in bs:
        cc,_=colcenters(m,b,ncols)
        if len(cc)==ncols: good.append(cc)
    cen=np.median(np.array(good),0) if good else np.linspace(a.shape[1]/ncols/2,a.shape[1]-a.shape[1]/ncols/2,ncols)
    return a,m,bs,list(cen)

def frame(a,cx,y0,y1,cw,pad=10):
    x0=int(max(0,cx-cw/2)); x1=int(min(a.shape[1],cx+cw/2))
    y0=max(0,y0-pad); y1=min(a.shape[0],y1+pad)
    sub=a[y0:y1,x0:x1]
    rgba=key(sub)
    return rgba,x0,y0

def trim(rgba,th=40):
    al=rgba[...,3]>th
    ys=np.where(al.any(1))[0]; xs=np.where(al.any(0))[0]
    if len(ys)==0: return None
    return xs[0],ys[0],xs[-1]+1,ys[-1]+1

def clean_small(rgba,minarea=30):
    # drop tiny isolated alpha specks
    from scipy import ndimage
    al=rgba[...,3]>40
    lab,n=ndimage.label(al)
    if n==0: return rgba
    sizes=ndimage.sum(al,lab,range(1,n+1))
    keep=np.zeros(n+1,bool); keep[1:]=sizes>=minarea
    out=rgba.copy(); out[...,3]=np.where(keep[lab]|(rgba[...,3]<=40),rgba[...,3],0)
    return out

def unspill(rgba,k=.4):
    """Фіолетові/червоні напівпрозорі ефекти поверх зеленого: розділяємо колір і прозорість"""
    f=rgba.astype(np.float32); r,g,b,al=[f[...,i] for i in range(4)]
    m=np.maximum(r,b); dom=g-m; s=np.clip((dom+4)/22,0,1); s=s*s*(3-2*s)
    ex=np.maximum(0,dom)+k*m*s; a=np.clip(1-ex/255*1.25,.12,1)
    R=np.clip(r/a,0,255); B=np.clip(b/a,0,255); G=np.clip((g-ex)/a,0,255)
    return np.dstack([R,np.minimum(G,np.maximum(R,B)*(1-.25*s)),B,al*a]).astype(np.uint8)
