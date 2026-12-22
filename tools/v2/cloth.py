import json,numpy as np,colorsys
from PIL import Image
OUT='/home/claude/v2out'
meta=json.load(open(f'{OUT}/heroes.json'))
def hsv(a):
    r,g,b=[a[...,i]/255.0 for i in range(3)]
    mx=np.max(a[...,:3],-1)/255.0; mn=np.min(a[...,:3],-1)/255.0; d=mx-mn
    h=np.zeros_like(mx)
    m=d>1e-6
    rr=(mx==r)&m; gg=(mx==g)&m&~rr; bb=m&~rr&~gg
    h[rr]=((g-b)[rr]/d[rr])%6; h[gg]=(b-r)[gg]/d[gg]+2; h[bb]=(r-g)[bb]/d[bb]+4
    h=h*60; s=np.where(mx>0,d/np.maximum(mx,1e-6),0)
    return h,s,mx
tiers={}
for hero,an in meta.items():
    im=np.asarray(Image.open(f'{OUT}/hero_{hero}.png').convert('RGBA')).astype(float)
    mask=np.zeros(im.shape[:2],np.uint8)
    for name,frames in an.items():
        if name in ('outfit',): continue
        for (x,y,w,h,ox,oy) in frames:
            if w>h*1.25: continue
            sub=im[y:y+h,x:x+w]; al=sub[...,3]>100
            ys=np.where(al.any(1))[0]
            if len(ys)==0: continue
            top=ys[0]; hh=ys[-1]-top
            H,S,V=hsv(sub)
            skin=(H>=5)&(H<=40)&(S>=0.18)&(S<=0.62)&(V>=0.5)
            glow=(V>0.8)&(S>0.35)&((H>170)&(H<320))
            gloww=(V>0.9)&(S<0.25)
            rows=np.arange(h)[:,None]
            body=(rows>top+hh*0.30)&(rows<top+hh*0.93)
            m=al&body&~skin&~glow&~gloww
            mask[y:y+h,x:x+w]=np.where(m,255,0)
    Image.fromarray(mask,'L').save(f'{OUT}/cloth_{hero}.png')
    # tier colors from outfits 5..14
    cols=[]
    for (x,y,w,h,ox,oy) in an['outfit']:
        sub=im[y:y+h,x:x+w]; al=sub[...,3]>200
        H,S,V=hsv(sub)
        rows=np.arange(h)[:,None]
        body=(rows>h*0.32)&(rows<h*0.85)
        skin=(H>=5)&(H<=40)&(S>=0.18)&(S<=0.62)&(V>=0.5)
        sel=al&body&~skin
        px=sub[sel][:,:3]
        # dominant: median of most saturated half
        hh,ss,vv=H[sel],S[sel],V[sel]
        idx=np.argsort(ss)[len(ss)//3:]
        c=np.median(px[idx],0)
        cols.append('#%02x%02x%02x'%tuple(int(v) for v in c))
    tiers[hero]=cols
    print(hero,cols)
json.dump(tiers,open(f'{OUT}/tiers.json','w'))
