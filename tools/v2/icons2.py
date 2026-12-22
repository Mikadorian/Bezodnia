import json,os,numpy as np
from PIL import Image
from slicer import *
OUT='/home/claude/v2out'
HER={6:'shade',7:'warden',8:'witch',9:'wanderer'}
SETS={2:'shade',3:'warden',4:'witch',5:'wanderer'}
def save_icon(a,box,sz):
    x0,y0,x1,y1=box
    rgba=key(a[y0:y1,x0:x1])
    im=Image.fromarray(rgba,'RGBA').convert('RGBa').resize((sz,sz),Image.LANCZOS).convert('RGBA')
    return im
def colruns(m,y0,y1,minw):
    c=runs(m[y0:y1].sum(0),2,3,20); return [x for x in c if x[1]-x[0]>=minw]
atl={}
for i,h in HER.items():
    a=load(i);m=mask(a)
    b=runs(m[:, int(a.shape[1]*0.25):].sum(1),5,3,20)[-10:]
    cols=None
    for y0,y1 in b:
        c=colruns(m,y0,y1,90)
        if len(c)==6: cols=c;break
    sheet=Image.new('RGBA',(6*64,10*64))
    for r,(y0,y1) in enumerate(b):
        for k,(x0,x1) in enumerate(cols):
            sheet.paste(save_icon(a,(x0,y0,x1,y1),64),(k*64,r*64))
    sheet.save(f'{OUT}/eq_{h}.png'); print(h,'tiers ok',cols)
for i,h in SETS.items():
    a=load(i);m=mask(a)
    W=a.shape[1]
    bs=[x for x in runs(m[:,280:].sum(1),3,3,20) if x[1]-x[0]>200][:3]
    sheet=Image.new('RGBA',(6*96,3*96))
    for r,(y0,y1) in enumerate(bs):
        c=colruns(m[:,0:],y0+20,y1-20,200)
        c=[x for x in c if x[0]>250][:6]
        print(h,r,len(c),y0,y1)
        for k,(x0,x1) in enumerate(c):
            # square box
            cx=(x0+x1)//2; cy=(y0+y1)//2; s=min(x1-x0,y1-y0)//2
            sheet.paste(save_icon(a,(cx-s,cy-s,cx+s,cy+s),96),(k*96,r*96))
    sheet.save(f'{OUT}/set_{h}.png')
