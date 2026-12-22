import numpy as np
from PIL import Image
from slicer import *
from scipy import ndimage
OUT='/home/claude/v2out'
a=load(33)
R=[[85, 301], [311, 526], [536, 751], [761, 976], [986, 1201], [1211, 1427]]
C=[[7, 221], [231, 444], [454, 668], [678, 892], [901, 1116], [1125, 1339], [1349, 1563], [1573, 1787]]
T=64
sheet=Image.new('RGB',(8*T,6*T))
for r,(y0,y1) in enumerate(R):
    for c,(x0,x1) in enumerate(C):
        crop=a[y0+4:y1-4,x0+4:x1-4].astype(np.uint8)
        im=Image.fromarray(crop,'RGB').resize((T,T),Image.LANCZOS)
        sheet.paste(im,(c*T,r*T))
sheet.save(f'{OUT}/tiles.png')
# props: right side x>1720, connected components
sub=a[:, 1725:]; m=mask(sub,40)
m=ndimage.binary_dilation(m,iterations=6)
lab,n=ndimage.label(m)
objs=ndimage.find_objects(lab)
props=[]
for k,sl in enumerate(objs):
    h=sl[0].stop-sl[0].start; w=sl[1].stop-sl[1].start
    if h<40 or w<30: continue
    props.append((sl[0].start,sl[1].start,sl[0].stop,sl[1].stop))
props.sort()
print(len(props))
for p in props: print(p)
from heroes2 import pack
an={}
for k,(y0,x0,y1,x1) in enumerate(props[1:]):
    rgba=key(a[y0:y1,1725+x0:1725+x1]); rgba=clean_small(rgba,40)
    bb=trim(rgba)
    im=Image.fromarray(rgba[bb[1]:bb[3],bb[0]:bb[2]],'RGBA')
    im=im.convert('RGBa').resize((max(1,im.width//2),max(1,im.height//2)),Image.LANCZOS).convert('RGBA')
    an[f'p{k}']=[dict(im=im,ox=-im.width//2,oy=-im.height)]
# props sheet 36 (6 objects)
b=load(36);m=mask(b);lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=8))
ob=[s for s in ndimage.find_objects(lab) if (s[0].stop-s[0].start)>80]
ob.sort(key=lambda s:s[1].start)
for k,s in enumerate(ob):
    rgba=clean_small(key(b[s]),40); bb=trim(rgba); im=Image.fromarray(rgba[bb[1]:bb[3],bb[0]:bb[2]],'RGBA')
    im=im.convert('RGBa').resize((im.width*2//5,im.height*2//5),Image.LANCZOS).convert('RGBA')
    an[f'q{k}']=[dict(im=im,ox=-im.width//2,oy=-im.height)]
# effects sheet 35: 3 rows x 5 cols
e=load(35);m=mask(e,30)
rows=bands(m,30,80); print('fx rows',rows)
for r,(y0,y1) in enumerate(rows[:3]):
    for c in range(5):
        cx=[290,795,1265,1775,2275][c]
        x0=int(cx-260); sub=e[max(0,y0-30):y1+30,x0:x0+520]
        bgc=np.array([44,178,44]); dist=np.sqrt(((sub-bgc)**2).sum(-1))
        al=np.clip((dist-25)/45,0,1)
        # unmix bg from color
        col=np.clip((sub-bgc*(1-al[...,None]))/np.maximum(al[...,None],0.05),0,255)
        rgba=np.dstack([col,al*255]).astype(np.uint8) if c==3 else key(sub)
        rgba=clean_small(rgba,30); bb=trim(rgba)
        im=Image.fromarray(rgba[bb[1]:bb[3],bb[0]:bb[2]],'RGBA')
        im=im.convert('RGBa').resize((max(1,im.width//3),max(1,im.height//3)),Image.LANCZOS).convert('RGBA')
        an[f'fx{c}_{r}']=[dict(im=im,ox=-im.width//2,oy=-im.height//2)]
at,meta=pack(an,1024); at.save(f'{OUT}/props.png')
import json; json.dump(meta,open(f'{OUT}/props.json','w')); print(at.size)
