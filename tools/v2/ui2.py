import numpy as np,json
from PIL import Image
from scipy import ndimage
from slicer import *
OUT='/home/claude/v2out'
a=load(32);m=mask(a)
lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=4))
objs=[s for s in ndimage.find_objects(lab) if (s[0].stop-s[0].start)>40 and (s[1].stop-s[1].start)>30]
objs.sort(key=lambda s:(s[0].start//60,s[1].start))
out={}
sh=Image.new('RGBA',(2048,1024)); x=y=rh=0
for k,s in enumerate(objs):
    rgba=clean_small(key(a[s]),30); bb=trim(rgba)
    if not bb: continue
    im=Image.fromarray(rgba[bb[1]:bb[3],bb[0]:bb[2]],'RGBA')
    if x+im.width>2048: x=0;y+=rh+2;rh=0
    sh.paste(im,(x,y)); out[f'u{k}']=[x,y,im.width,im.height,s[1].start,s[0].start]; x+=im.width+2; rh=max(rh,im.height)
sh=sh.crop((0,0,2048,y+rh)); sh.save(f'{OUT}/ui_raw.png'); json.dump(out,open(f'{OUT}/ui_raw.json','w'))
print(len(out)); 
for k,v in out.items(): print(k,v)

from heroes2 import pack
sel={}
names={4:'sk_w0',5:'sk_w1',12:'sk_w2',13:'sk_w3',6:'sk_d0',7:'sk_d1',14:'sk_d2',15:'sk_d3',8:'sk_s0',9:'sk_s1',16:'sk_s2',17:'sk_s3',10:'sk_t0',11:'sk_t1',18:'sk_t2',19:'sk_t3',
 29:'heart',42:'mana',31:'star',32:'pot_red',33:'pot_blue',34:'pot_purple',35:'key',36:'bag',37:'crystal',38:'scroll',39:'book',40:'i_staff',41:'i_bow',44:'i_sickle',
 48:'mmframe',49:'slot_skull',64:'slot_warn',50:'slot',57:'frame_gold',55:'slot_lock'}
sizes={'mmframe':200,'frame_gold':160,'slot':72,'slot_skull':72,'slot_warn':72,'slot_lock':72}
raw=Image.open(f'{OUT}/ui_raw.png')
for k,s in enumerate(objs):
    if k not in names: continue
    nm=names[k]
    if nm.startswith('sk_'):
        sub=a[s][10:-10,10:-10].astype(np.uint8); im=Image.fromarray(sub,'RGB').convert('RGBA')
    else:
        rgba=clean_small(key(a[s]),30); bb=trim(rgba)
        im=Image.fromarray(rgba[bb[1]:bb[3],bb[0]:bb[2]],'RGBA')
    tgt=sizes.get(nm, 96 if nm.startswith('sk_') else 64)
    sc=tgt/max(im.size)
    im=im.convert('RGBa').resize((max(1,round(im.width*sc)),max(1,round(im.height*sc))),Image.LANCZOS).convert('RGBA')
    sel[nm]=[dict(im=im,ox=0,oy=0)]
at,meta=pack(sel,1024); at.save(f'{OUT}/ui.png'); json.dump({k:v[0][:4] for k,v in meta.items()},open(f'{OUT}/ui.json','w'))
print(at.size)
