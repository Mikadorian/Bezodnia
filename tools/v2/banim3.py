import json,sys,numpy as np,cv2
from PIL import Image
from slicer import key,clean_small,trim,unspill
from heroes2 import finish,pack
B='/home/claude/v2src/bs/'
VIEWS={ # вид -> (аркуш, дзеркало)
 'prism':dict(front=2,back=1,left=3,side=0),'siren':dict(front=0,back=2,left=3,side=4),'lich':dict(front=0,left=1,back=2,side=3),
 'ashsmith':dict(front=0,back=1,side=3),'eye':dict(front=0,back=1,left=2,side=3),'crimson':dict(front=0,back=1,left=2,side=3),
 'archon':dict(front=0,back=1,left=2,side=3),'lord':dict(front=0,back=1,left=2,side=3),
 'm_brood':dict(side=0,left=1,back=2,front=3),'m_blight':dict(front=0,back=1,left=2,side=3),
 'm_drowned':dict(front=0,back=1,left=2,side=3),'m_shard':dict(back=0,front=1,left=2,side=3)}
ROWS=['idle','move','attack1','attack2','special','hurt','rage','death']
def segs(m,minw=60):
    p=m.sum(0)>1; xs=np.where(p)[0]
    if not len(xs): return []
    out=[[xs[0],xs[0]]]
    for x in xs[1:]:
        if x-out[-1][1]>7: out.append([x,x])
        else: out[-1][1]=x
    mass=lambda s:m[:,s[0]:s[1]+1].sum()
    out=[s for s in out if mass(s)>40]
    while len(out)>1:
        ms=[mass(s) for s in out]; ref=np.sort(ms)[-min(5,len(ms)):].mean()
        i=int(np.argmin(ms))
        if ms[i]>ref*0.13: break
        gl=out[i][0]-out[i-1][1] if i else 1e9; gr=out[i+1][0]-out[i][1] if i<len(out)-1 else 1e9
        if min(gl,gr)>70: out.pop(i); continue
        j=i-1 if gl<gr else i
        out[j]=[out[j][0],out[j+1][1]]; out.pop(j+1)
    return out
def split(m,S):
    if len(S)<4: return S
    med=np.median([b-a for a,b in S]); out=[]
    for a,b in S:
        n=int(round((b-a)/med)) if (b-a)>med*2.1 else 1
        if n<2: out.append([a,b]); continue
        p=np.convolve(m.sum(0),np.ones(5),'same'); cut=[a]
        for k in range(1,n):
            c=int(a+(b-a)*k/n); w=int(med*0.3); cut.append(c-w+int(np.argmin(p[c-w:c+w])))
        cut.append(b); out+=[[cut[k],cut[k+1]-1] for k in range(n)]
    return out
def sheet(b,i):
    a=np.asarray(Image.open(f'{B}{b}_{i}.jpg').convert('RGB')).astype(np.int16); H,W=a.shape[:2]
    mm=(a[...,1]-np.maximum(a[...,0],a[...,2]))<45
    # підписи: чисто чорні компоненти
    n,lab,st,_=cv2.connectedComponentsWithStats(mm.astype(np.uint8),connectivity=8)
    dark=(np.maximum(a[...,0],a[...,2])<30)&(a.max(2)<75)
    dc=np.bincount(lab.ravel(),weights=(dark&mm).ravel(),minlength=n); tot=st[:,4]
    bad=(dc/np.maximum(tot,1)>0.8)&(tot<6000)&(st[:,3]<60)
    # тонкі горизонтальні лінії
    bad|=(st[:,2]>300)&(st[:,3]<9); bad[0]=False
    bm=bad[lab]
    bm=cv2.dilate(bm.astype(np.uint8),np.ones((7,7)))>0
    lines=np.zeros(H,bool)
    for k in range(1,8):
        c=int(k*H/8); lines[c-12:c+12]=mm[c-12:c+12].mean(1)>0.3
    lm=np.zeros_like(mm); lm[lines]=True; lm=cv2.dilate(lm.astype(np.uint8),np.ones((3,1)))>0
    a[bm|lm]=(0,255,0); mm&=~(bm|lm)
    rows={}
    for r,nm in enumerate(ROWS):
        y0,y1=int(r*H/8)+3,int((r+1)*H/8)-3
        S=split(mm[y0:y1],segs(mm[y0:y1]))
        rows[nm]=[(s[0],s[1],y0,y1) for s in S]
    return a,mm,rows
def body_align(a,rows):
    """центр тіла: шаблон з першого кадру idle, далі попередній кадр ряду"""
    g=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_RGB2BGR); sc=0.25
    gs=cv2.resize(g,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA)
    x0,x1,y0,y1=rows['idle'][0]; sub=(a[y0:y1,x0:x1+1,1]-np.maximum(a[y0:y1,x0:x1+1,0],a[y0:y1,x0:x1+1,2]))<45
    ys,xs=np.where(sub); h=ys.max()-ys.min(); 
    # центр за нижньою частиною мас
    cx=x0+np.median(xs); top=y0+ys.min(); hw=max(40,int(0.24*(x1-x0)))
    T=gs[int((top+h*0.08)*sc):int((top+h*0.72)*sc),int((cx-hw)*sc):int((cx+hw)*sc)]
    res={}
    for nm,fs in rows.items():
        res[nm]=[]; prev=T; tw=T.shape[1]
        for (x0,x1,y0,y1) in fs:
            pad=int(20); X0=max(0,x0-pad);X1=min(a.shape[1],x1+pad)
            reg=gs[int(y0*sc):int(y1*sc),int(X0*sc):int(X1*sc)]
            best=(-1,None)
            for tpl,pen in ((T,0),(prev,0.04)):
                if reg.shape[1]<=tpl.shape[1] or reg.shape[0]<=tpl.shape[0]: continue
                r=cv2.matchTemplate(reg,tpl,cv2.TM_CCOEFF_NORMED); _,v,_,p=cv2.minMaxLoc(r)
                if v-pen>best[0]: best=(v-pen,p,tpl)
            if best[0]>0.45:
                c=X0+(best[1][0]+tw/2)/sc
                yy=int(y0*sc)+best[1][1]; xx=int(X0*sc)+best[1][0]; prev=gs[yy:yy+T.shape[0],xx:xx+tw]
            else: c=None
            res[nm].append((c,best[0]))
    return res

# кадри без тіла боса (лише ефект): (бос, вид, ряд) -> індекси
FXF={('prism','front','special'):[-3,-2,-1],('prism','back','special'):[-3,-2,-1],('prism','side','special'):[-2,-1],
 ('siren','front','special'):[-1],('siren','back','special'):[-1],('siren','side','special'):[-1],
 ('ashsmith','back','attack2'):[-1],('ashsmith','back','special'):[-2,-1],('ashsmith','side','special'):[-3,-2],
 ('crimson','back','attack2'):[-3,-2,-1],('crimson','back','special'):[-3,-2,-1],('crimson','side','attack2'):[-3,-2],('crimson','side','special'):[-4,-3,-2,-1],
 ('archon','back','attack2'):[-3,-2,-1],('archon','side','attack2'):[-1],('archon','back','special'):[-3,-2,-1],('archon','side','special'):[-5,-4,-3,-2,-1],
 ('lord','back','attack1'):[-1],('lord','back','attack2'):[-2,-1],('lord','side','attack2'):[-1],('lord','back','special'):[-2,-1],('lord','side','special'):[-3,-2,-1],
 ('m_brood','back','special'):[-2,-1],('m_blight','back','attack2'):[-1],('m_blight','back','special'):[-4,-3,-2,-1],('m_blight','side','special'):[-2,-1],
 ('m_drowned','front','special'):[-5,-4,-3,-2,-1],('m_drowned','back','special'):[-3,-2,-1],('m_drowned','side','special'):[-3,-2,-1],
 ('m_shard','back','special'):[-5,-4,-3,-2,-1],('m_shard','side','special'):[-2,-1]}
DROP={('eye','back','special'):{4,6},('prism','back','attack2'):{4,5}}
FXV={'prism':'side','siren':'side','ashsmith':'side','crimson':'side','archon':'side','lord':'side','m_brood':'back','m_blight':'back','m_drowned':'side','m_shard':'side'}
PURP={'prism','lord','eye','archon','crimson','m_brood','m_blight','m_shard'}
def cut(a,f,b=''):
    x0,x1,y0,y1=f; x0=max(0,x0-2); x1=min(a.shape[1],x1+3)
    im=key(a[y0:y1,x0:x1]); im=unspill(im) if b in PURP else im; im=clean_small(im,25); return im,x0,y0,trim(im)
def build(b):
    an={}; info={}
    for v in ('front','back','side'):
        a,mm,rows=sheet(b,VIEWS[b][v]); al=body_align(a,rows)
        ic=[c for c,_ in al['idle']]; fit=np.polyfit(range(len(ic)),ic,1)
        for nm in ROWS:
            fs=rows[nm]; fx={i%len(fs) for i in FXF.get((b,v,nm),[])}
            good=[(k,c) for k,(c,q) in enumerate(al[nm]) if c and q>0.6 and k not in fx]
            rf=np.polyfit([k for k,_ in good],[c for _,c in good],1) if len(good)>1 and good[-1][0]-good[0][0]>1 else None
            fr=[];ex=[]
            for k,f in enumerate(fs):
                im,X,Y,bb=cut(a,f,b)
                if not bb: continue
                if k in DROP.get((b,v,nm),()): continue
                c,q=al[nm][k]
                if k in fx: ex.append(dict(img=im,x0=X,y0=Y,cx=(X+bb[0]+X+bb[2])/2,bb=bb)); continue
                if not(c and q>0.5):
                    c=None
                    for F in (rf,fit if len(fs)<=len(ic)+1 else None):
                        if F is not None:
                            p=np.polyval(F,k)
                            if f[0]+15<p<f[1]-15: c=p;break
                    if c is None: c=(f[0]+f[1])/2
                fr.append(dict(img=im,x0=X,y0=Y,cx=c,bb=bb))
            base=np.median([q['y0']+q['bb'][3] for q in fr]); 
            if nm=='death': base=max(q['y0']+q['bb'][3] for q in fr)
            an[f'{v}.{nm}']=finish(fr,1.0,base)
            if nm=='special' and FXV.get(b)==v and ex: an['fx']=finish(ex,1.0,max(q['y0']+q['bb'][3] for q in ex))
    return an
if __name__=='__main__':
    only=sys.argv[1:]; mp='/home/claude/v2out/banim.json'; M=json.load(open(mp))
    for b in VIEWS:
        if only and b not in only: continue
        an=build(b); at,meta=pack(an,2048); M[b]=meta
        at.save(f'/home/claude/bezodnia/app/src/main/assets/www/v2/ba_{b}.webp','WEBP',quality=84,method=5)
        print(b,at.size,{k:len(v) for k,v in meta.items()})
        # перевірочний лист: кадри, вирівняні за якорем
        rows=list(meta.items()); S=Image.new('RGBA',(11*150,len(rows)*118),(40,36,50,255))
        for r,(k,fr) in enumerate(rows):
            for c,(x,y,w,h,ox,oy) in enumerate(fr[:11]):
                f=at.crop((x,y,x+w,y+h)).resize((max(1,w*6//10),max(1,h*6//10)))
                S.alpha_composite(f,(max(0,int(c*150+75+ox*.6)),max(0,int(r*118+112+oy*.6))))
                S.paste((255,220,0,255),(c*150+74,r*118+113,c*150+76,r*118+118))
        S.convert('RGB').save(f'/tmp/chk_{b}.png')
    json.dump(M,open(mp,'w'))
