import json,numpy as np
from PIL import Image
from slicer import *
from heroes2 import finish,pack
OUT='/home/claude/v2out'
MOBS=['spider','skel','slime','wraith','cultist']
H={'spider':70,'skel':110,'slime':66,'wraith':110,'cultist':110}
def cut(a,cx,y0,y1,cw,pad=40):
    rgba,x0,yy0=frame(a,cx,y0,y1,cw,pad); rgba=clean_small(rgba,80)
    return dict(img=rgba,x0=x0,y0=yy0,cx=cx,bb=trim(rgba))
a52=load(52);m52=mask(a52);b52=bands(m52,10,60)
c52=[133+202.6*k for k in range(13)]
a46=load(46);m46=mask(a46);b46=bands(m46,10,60)
c46=[108+224.4*k for k in range(12)]
anims_all={}
meta={}
allan={}
for r,mob in enumerate(MOBS):
    y0,y1=b52[r]
    fr=[cut(a52,cx,y0,y1,200) for cx in c52]
    idle=fr[0:4]; s=H[mob]/np.median([f['bb'][3]-f['bb'][1] for f in idle])
    base=max(f['y0']+f['bb'][3] for f in idle)
    an={'idle':finish(idle,s,base),'attack':finish(fr[4:8],s,base),'hurt':finish(fr[8:10],s,base),'death':finish(fr[10:13],s,base)}
    y0,y1=b46[r]
    wf=[cut(a46,cx,y0,y1,222) for cx in c46]
    s2=H[mob]/np.median([f['bb'][3]-f['bb'][1] for f in wf[6:12]])
    b2=max(f['y0']+f['bb'][3] for f in wf)
    an['walk']=finish(wf[6:12],s2,b2); an['walkf']=finish(wf[0:3],s2,b2); an['walkb']=finish(wf[3:6],s2,b2)
    for k,v in an.items(): allan[mob+'.'+k]=v
# variants
VAR={47:'spider',48:'knight',49:'slime',50:'wraith',51:'cultist'}
VH={'spider':80,'knight':120,'slime':76,'wraith':120,'cultist':118}
for i,kind in VAR.items():
    a=load(i);m=mask(a);bs=[b for b in bands(m,30,100)]
    for r,(y0,y1) in enumerate(bs[:2]):
        cc=runs(m[y0:y1].sum(0),2,40,80)
        cc=[c for c in cc if c[1]-c[0]>100]
        cen=[(x+y)/2 for x,y in cc]
        if len(cen)!=5: cen=[a.shape[1]*(0.11+0.195*k) for k in range(5)]
        for k,cx in enumerate(cen):
            f=cut(a,cx,y0,y1,a.shape[1]/5.2,30)
            s=VH[kind]/(f['bb'][3]-f['bb'][1])
            allan[f'v.{kind}{r*5+k}']=finish([f],s)
    print(i,len(bs))
at,meta=pack(allan,2048)
at.save(f'{OUT}/mobs.png'); json.dump(meta,open(f'{OUT}/mobs.json','w')); print(at.size,len(meta))
