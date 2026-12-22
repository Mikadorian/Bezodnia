import json,numpy as np
from PIL import Image
from slicer import *
HT=150
HEROES=['wanderer','witch','warden','shade']
ROWIDX={'wanderer':0,'witch':1,'warden':2,'shade':3}
WALK={'wanderer':25,'witch':24,'warden':23,'shade':22}
COMBAT={'wanderer':21,'witch':20,'warden':19,'shade':18}
DASH={'wanderer':26,'witch':27,'warden':28,'shade':29}
OUTFIT={'wanderer':11,'witch':12,'warden':13,'shade':14}
cache={}
def grid(i,n):
    if (i,n) not in cache: cache[(i,n)]=sheet_grid(i,n)
    return cache[(i,n)]
def row_frames(i,n,row,cols=None,cw=None,evencols=False,notext=False):
    a,m,bs,cen=grid(i,n)
    if evencols:
        W=a.shape[1]; c0,c1=evencols; cen=list(np.linspace(c0,c1,n))
    y0,y1=bs[row]
    cw=cw or (cen[1]-cen[0])*0.98
    out=[]
    for k in (cols if cols is not None else range(n)):
        rgba,x0,yy0=frame(a,cen[k],y0,y1,cw)
        rgba=clean_small(rgba,60)
        if notext:
            rr=runs((rgba[...,3]>40).sum(1),0,6,1)
            big=max(rr,key=lambda r:r[1]-r[0]); rgba=rgba.copy(); rgba[:big[0],:,3]=0; rgba[big[1]:,:,3]=0
        bb=trim(rgba)
        out.append(dict(img=rgba,x0=x0,y0=yy0,cx=cen[k],bb=bb))
    return out
def finish(frames,scale,base=None):
    if base is None: base=max(f['y0']+f['bb'][3] for f in frames if f['bb'])
    res=[]
    for f in frames:
        bx0,by0,bx1,by1=f['bb']
        im=Image.fromarray(f['img'][by0:by1,bx0:bx1],'RGBA').convert('RGBa')
        w=max(1,round((bx1-bx0)*scale)); h=max(1,round((by1-by0)*scale))
        im=im.resize((w,h),Image.LANCZOS).convert('RGBA')
        ox=round((f['x0']+bx0-f['cx'])*scale); oy=round((f['y0']+by0-base)*scale)
        res.append(dict(im=im,ox=ox,oy=oy))
    return res
def hgt(frames): return np.median([f['bb'][3]-f['bb'][1] for f in frames if f['bb']])
def build(hero):
    r=ROWIDX[hero]; anims={}
    w=WALK[hero]
    fr=[row_frames(w,6,k) for k in range(4)]
    s=HT/hgt(fr[0])
    anims['walk_front']=finish(fr[0],s); anims['walk_back']=finish(fr[1],s)
    anims['walk_side']=finish(fr[2],s); anims['run_side']=finish(fr[3],s)
    c=COMBAT[hero]; cf=[row_frames(c,6,k) for k in range(4)]
    s2=HT/hgt([cf[0][0],cf[0][1],cf[1][0],cf[2][4],cf[2][5]])
    anims['combo']=finish(cf[0],s2); anims['attack']=finish(cf[1],s2)
    anims['hurt']=finish(cf[2],s2); anims['death']=finish(cf[3],s2)
    d=DASH[hero]; a,m,bs,_=grid(d,4)
    # dash: 4 evenly spaced figures
    y0,y1=bs[0]; cc=runs(m[y0:y1].sum(0),2,60,80)
    cen=[(x0+x1)/2 for x0,x1 in cc]
    if len(cen)!=4: cen=list(np.linspace(a.shape[1]*0.12,a.shape[1]*0.88,4))
    df=[]
    for cx in cen:
        rgba,x0,yy0=frame(a,cx,y0,y1,a.shape[1]/4.2); rgba=clean_small(rgba,60)
        df.append(dict(img=rgba,x0=x0,y0=yy0,cx=cx,bb=trim(rgba)))
    s3=HT/(df[-1]['bb'][3]-df[-1]['bb'][1])
    anims['dash']=finish(df,s3)
    sk=row_frames(17,6,r); s4=HT/hgt(sk)*0.95; anims['skill']=finish(sk,s4)
    it=row_frames(16,6,r); s5=HT/hgt([it[0],it[1],it[4],it[5]]); anims['act']=finish(it,s5)
    a10=load(10); band=(r*378+5,(r+1)*378-5)
    st=[]
    for k in range(6):
        rgba,x0,yy0=frame(a10,(k+0.5)*448,band[0],band[1],440,0); rgba=clean_small(rgba,60)
        st.append(dict(img=rgba,x0=x0,y0=yy0,cx=(k+0.5)*448,bb=trim(rgba)))
    s7=HT/hgt([st[3],st[4]])*1.0; anims['state']=finish(st,s7)
    o=OUTFIT[hero]; of=row_frames(o,5,0,notext=True)+row_frames(o,5,1,notext=True)
    s6=HT/hgt(of)*1.0; anims['outfit']=finish(of[:5],s6)+finish(of[5:],s6)
    return anims
def pack(anims,W=2048):
    x=y=rowh=0; meta={}; places=[]
    items=[(k,i,f) for k,v in anims.items() for i,f in enumerate(v)]
    for k,i,f in items:
        w,h=f['im'].size
        if x+w+2>W: x=0; y+=rowh+2; rowh=0
        places.append((k,i,f,x,y)); x+=w+2; rowh=max(rowh,h)
    H=y+rowh
    at=Image.new('RGBA',(W,H),(0,0,0,0))
    for k,i,f,px,py in places:
        at.paste(f['im'],(px,py))
        meta.setdefault(k,[]).append([px,py,f['im'].size[0],f['im'].size[1],f['ox'],f['oy']])
    return at,meta
if __name__=='__main__':
    import sys,os,colorsys
    out=sys.argv[1]; os.makedirs(out,exist_ok=True); allm={}
    for h in HEROES:
        an=build(h); at,meta=pack(an); at.save(f'{out}/hero_{h}.png'); allm[h]=meta
        print(h,at.size,{k:len(v) for k,v in meta.items()})
    json.dump(allm,open(f'{out}/heroes.json','w'))
