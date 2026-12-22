import json, numpy as np
from PIL import Image
from slicer import *
from heroes2 import finish, pack
SRC='/home/claude/v2src/banim/'
ROWS=['idle','move','attack1','attack2','hurt','special','death']
NF=[6,6,6,6,5,6,8]
def centers(m,y0,y1,n,W):
    c=runs(m[y0:y1].sum(0),2,30,40)
    c=[(a+b)/2 for a,b in c if b-a>40]
    while len(c)>n:  # merge closest
        d=[c[i+1]-c[i] for i in range(len(c)-1)]; i=int(np.argmin(d)); c[i:i+2]=[(c[i]+c[i+1])/2]
    return c if len(c)==n else None
def sheet(name, H):
    a=np.asarray(Image.open(SRC+name+'.jpg').convert('RGB')).astype(np.int16); m=mask(a)
    h,w=a.shape[:2]; rh=h/7
    rows=[(int(k*rh),int((k+1)*rh)) for k in range(7)]
    grid=centers(m,*rows[0],6,w) or centers(m,*rows[1],6,w)
    sp=grid[1]-grid[0]
    out={}; frames_all={}
    for r,(y0,y1) in enumerate(rows):
        n=NF[r]
        if r==6:
            cc=centers(m,y0,y1,8,w) or list(np.linspace(w*0.06,w*0.94,8)); cw=min(sp,(cc[1]-cc[0]))*1.05
        else:
            cc=grid[:n]; cw=sp*0.98
        fr=[]
        for cx in cc:
            rgba,x0,yy=frame(a,cx,y0,y1,cw,0); rgba=clean_small(rgba,int(120*(w/2688)**2))
            bb=trim(rgba)
            if bb: fr.append(dict(img=rgba,x0=x0,y0=yy,cx=cx,bb=bb))
        frames_all[ROWS[r]]=fr
    s=H/np.median([f['bb'][3]-f['bb'][1] for f in frames_all['idle']])
    for k,fr in frames_all.items():
        base=max(f['y0']+f['bb'][3] for f in fr) if k!='death' else max(f['y0']+f['bb'][3] for f in fr)
        out[k]=finish(fr,s,base)
    return out
meta_all={}
for boss,pre in [('weaver','w'),('rooteater','r')]:
    an={}
    for view in ['front','back','q','side']:
        for k,v in sheet(f'{pre}_{view}', 140 if boss=='weaver' else 160).items(): an[f'{view}.{k}']=v
    at,meta=pack(an,2048); print(boss, at.size)
    at.save(f'/home/claude/bezodnia/app/src/main/assets/www/v2/ba_{boss}.webp','WEBP',quality=90,method=6)
    meta_all[boss]=meta
    bg=Image.new('RGBA',at.size,(40,36,50,255)); bg.alpha_composite(at); bg.convert('RGB').resize((at.size[0]//3,at.size[1]//3)).save(f'/tmp/ba_{boss}.png')
json.dump(meta_all,open('/home/claude/v2out/banim.json','w'))
