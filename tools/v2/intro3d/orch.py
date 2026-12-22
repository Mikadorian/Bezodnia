import numpy as np,soundfile as sf,glob,re,os,functools
from scipy.signal import fftconvolve,resample_poly,butter,sosfilt
SR=44100; V='/home/claude/film/dl/vsco/'
PC={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(n,o): return 12*(int(o)+2)+PC[n[0]]+(1 if '#' in n else 0)
INS={'vln':'Strings/Violin Section/susVib','vlntr':'Strings/Violin Section/Trem','vlnsp':'Strings/Violin Section/Spic','vla':'Strings/Viola Section/susvib','vlasp':'Strings/Viola Section/spic','vlatr':'Strings/Viola Section/trem','vc':'Strings/Cello Section/susvib','vctr':'Strings/Cello Section/trem','vcsp':'Strings/Cello Section/spic','cb':'Strings/Solo Contrabass/SusVib','cbsp':'Strings/Solo Contrabass/Spic','cbtr':'Strings/Solo Contrabass/Trem','hn':'Brass/F Horn/sus','hnst':'Brass/F Horn/stac','tbn':'Brass/Tenor Trombone/sus','tbnst':'Brass/Tenor Trombone/stac','tuba':'Brass/Tuba/sus','tubast':'Brass/Tuba/stac','tpt':'Brass/Trumpet/sus','harp':'Strings/Harp'}
@functools.lru_cache(None)
def bank(i):
    B={}
    for f in sorted(glob.glob(V+INS[i]+'/*.wav')):
        b=os.path.basename(f)
        m=re.search(r'_([A-G]#?)(-?\d)_(?:v(\d))?',b)
        if not m: continue
        B.setdefault(midi(m[1],m[2]),{}).setdefault(int(m[3] or 1),[]).append(f)
    return B
@functools.lru_cache(400)
def load(f):
    a,sr=sf.read(f,dtype='float32',always_2d=True)
    if a.shape[1]==1: a=np.repeat(a,2,1)
    if sr!=SR: a=resample_poly(a,SR,sr)
    e=np.abs(a).max(1); i=np.argmax(e>e.max()*.04); a=a[max(0,i-90):i+SR*16]
    return a/(e.max()+1e-9)
def f0(a,lo,hi):
    x=a[int(.25*SR):int(.25*SR)+32768].mean(1); x=x*np.hanning(len(x)); c=np.fft.irfft(np.abs(np.fft.rfft(x,131072))**2)[:4000]; l0,l1=int(SR/hi),int(SR/lo); k=l0+np.argmax(c[l0:l1]); return SR/k
OFF={}
RR={}
def note(i,m,d,vel=.8,rel=.35,att=0):
    """нота інструмента: найближчий семпл + зсув висоти"""
    B=bank(i); k=min(B,key=lambda q:abs(q+OFF.get(i,0)-m)); L=B[k]; ls=sorted(L); l=ls[min(len(ls)-1,int(vel*len(ls)))]; fs=L[l]; RR[(i,k)]=RR.get((i,k),-1)+1; a=load(fs[RR[(i,k)]%len(fs)])
    r=2**((m-k-OFF.get(i,0))/12); n=min(int((d+rel)*SR),int(len(a)/r)-2); t=np.arange(n)*r; j=t.astype(int); f=(t-j)[:,None].astype(np.float32); y=a[j]*(1-f)+a[j+1]*f
    e=np.ones(n,np.float32); R=int(rel*SR); q=min(n,int(d*SR)); e[q:]=np.linspace(1,0,n-q)**1.6 if n>q else e[q:]
    if att: A=min(n,int(att*SR)); e[:A]*=np.linspace(0,1,A)**1.5
    return y*e[:,None]*(.25+.75*vel)
def put(bus,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    if i>=len(bus): return
    if x.ndim==1: x=np.stack([x,x],1)
    x=x[:len(bus)-i]; bus[i:i+len(x),0]+=x[:,0]*g*min(1,1-pan); bus[i:i+len(x),1]+=x[:,1]*g*min(1,1+pan)
def ir(d,pre=.02,lp=5200,seed=1):
    r=np.random.default_rng(seed); n=int(d*SR); t=np.arange(n)/SR; x=r.standard_normal((n,2))*np.exp(-6.9*t/d)[:,None]; s=butter(1,lp,'low',fs=SR,output='sos'); x=sosfilt(s,x,axis=0); s=butter(1,160,'high',fs=SR,output='sos'); x=sosfilt(s,x,axis=0); x[:int(.03*SR)]*=np.linspace(0,1,int(.03*SR))[:,None]; x=np.vstack([np.zeros((int(pre*SR),2)),x]); return x/np.sqrt((x**2).sum(0))
def verb(x,d,**k): h=ir(d,**k); return np.stack([fftconvolve(x[:,c],h[:,c])[:len(x)] for c in(0,1)],1)
def filt(x,f,t='low',o=2): return sosfilt(butter(o,f,t,fs=SR,output='sos'),x,axis=0)
if __name__=='__main__':
    for i in INS:
        B=bank(i); ks=sorted(B); r=[]
        for k in ks[len(ks)//4::max(1,len(ks)//4)][:3]:
            f=440*2**((k-69)/12); a=load(B[k][max(B[k])][0]); g=f0(a,f/2.6,f*2.6); r.append(round(12*np.log2(g/f),1))
        print(i,len(ks),ks[0],ks[-1],'layers',sorted({l for k in B for l in B[k]}),'зсув',r)
    for f in sorted(glob.glob(V+'Percussion/TB_*')): a=load(f); print(os.path.basename(f),round(f0(a,100,1300),1))
