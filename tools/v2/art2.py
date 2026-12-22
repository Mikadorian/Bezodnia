import numpy as np
from PIL import Image
from scipy import ndimage
from slicer import *
OUT='/home/claude/v2out'
# portraits 38-41: shade, warden, witch, wanderer
for i,h in {38:'shade',39:'warden',40:'witch',41:'wanderer'}.items():
    a=load(i); rgba=clean_small(key(a),200); im=Image.fromarray(rgba,'RGBA')
    im=im.convert('RGBa').resize((256,256),Image.LANCZOS).convert('RGBA'); im.save(f'{OUT}/por_{h}.png')
# full bodies 37 (wanderer witch warden shade)
a=load(37);m=mask(a)
lab,n=ndimage.label(ndimage.binary_dilation(m,iterations=10))
ob=sorted([s for s in ndimage.find_objects(lab) if s[0].stop-s[0].start>500],key=lambda s:s[1].start)
for s,h in zip(ob,['wanderer','witch','warden','shade']):
    rgba=clean_small(key(a[s]),100); bb=trim(rgba); im=Image.fromarray(rgba[bb[1]:bb[3],bb[0]:bb[2]],'RGBA')
    sc=420/im.height; im=im.convert('RGBa').resize((round(im.width*sc),420),Image.LANCZOS).convert('RGBA'); im.save(f'{OUT}/full_{h}.png')
print(len(ob))
# menu bg
b=Image.open('/home/claude/v2src/31.jpg').convert('RGB'); b.crop((0,0,2688,1300)).resize((1600,774),Image.LANCZOS).save(f'{OUT}/menu_bg.jpg',quality=86)
# hero select bg: take dungeon from 30 but blur cards? use 34's tones; use 31 darker crop
c=Image.open('/home/claude/v2src/30.jpg').convert('RGB'); c.resize((1600,900),Image.LANCZOS).save(f'{OUT}/select_ref.jpg',quality=80)
