"""Синтез звукових ефектів «Безодні» (numpy): без чужих семплів."""
import numpy as np
from scipy.signal import stft,istft,fftconvolve,lfilter,butter
SR=44100
rng=np.random.default_rng(7)
def N(d): return int(d*SR)
def T(d): return np.arange(N(d))/SR
def lin(a,b,d): return np.linspace(a,b,N(d))
def ex(a,b,d): return a*(b/a)**np.linspace(0,1,N(d))
def curve(pts,d):
    x=np.linspace(0,1,N(d)); return np.interp(x,[p[0] for p in pts],[p[1] for p in pts])
def env(d,a=.005,r=None,p=2.0):
    n=N(d); e=np.ones(n); A=max(1,min(n,N(a))); e[:A]=np.linspace(0,1,A)
    k=np.linspace(0,1,n-A) if n>A else np.zeros(0); e[A:]=(1-k)**p; return e
def osc(f,d=None,kind='sine',ph=0):
    if np.isscalar(f): f=np.full(N(d),float(f))
    p=2*np.pi*np.cumsum(f)/SR+ph
    if kind=='sine': return np.sin(p)
    if kind=='tri': return 2/np.pi*np.arcsin(np.sin(p))
    if kind=='saw': return sum(np.sin(p*k)/k for k in range(1,14))*.6
    if kind=='sq': return sum(np.sin(p*k)/k for k in range(1,15,2))*.8
def fn(d,f0,f1=None,bw=.5,tilt=0,seed=None):
    """шум зі смугою, що рухається: f0/f1 — число або масив контрольних точок"""
    r=rng if seed is None else np.random.default_rng(seed)
    x=r.standard_normal(N(d)+2048); f,t,Z=stft(x,SR,nperseg=1024,noverlap=768)
    c=np.array(f0,float) if not np.isscalar(f0) else np.array([f0,f0 if f1 is None else f1],float)
    fc=np.exp(np.interp(np.linspace(0,1,len(t)),np.linspace(0,1,len(c)),np.log(c)))
    lf=np.log2(np.maximum(f,20))[:,None]; W=np.exp(-.5*((lf-np.log2(fc)[None])/bw)**2)
    _,y=istft(Z*W,SR,nperseg=1024,noverlap=768); y=y[:N(d)]; return y/(np.abs(y).max()+1e-9)
def lp(x,f,o=2): b,a=butter(o,f/(SR/2)); return lfilter(b,a,x)
def hp(x,f,o=2): b,a=butter(o,f/(SR/2),'high'); return lfilter(b,a,x)
def bp(x,a0,b0,o=2): b,a=butter(o,[a0/(SR/2),b0/(SR/2)],'band'); return lfilter(b,a,x)
def mix(*xs):
    """елементи: масив або (зсув_с, масив, гучність)"""
    it=[(x if isinstance(x,tuple) else (0,x,1)) for x in xs]; n=max(N(o)+len(a) for o,a,_ in it); y=np.zeros(n)
    for o,a,g in it: y[N(o):N(o)+len(a)]+=a*g
    return y
def rev(x,t=.8,w=.25,dark=3500):
    n=N(t); ir=np.random.default_rng(3).standard_normal(n)*np.exp(-6*np.arange(n)/n); ir=lp(ir,dark); ir/=np.sqrt((ir**2).sum())
    y=fftconvolve(x,ir); y[:len(x)]=y[:len(x)]*w+x; y[len(x):]*=w; return y
def dist(x,g=3): return np.tanh(x*g)/np.tanh(g)
def norm(x,p=.9): return x/(np.abs(x).max()+1e-9)*p
def fade(x,a=.003,r=.02):
    x=x.copy(); A,R=N(a),N(r); x[:A]*=np.linspace(0,1,A); x[-R:]*=np.linspace(1,0,R); return x
# ---- цеглинки ----
def whoosh(d=.25,lo=400,hi=2600,bw=.55): return fn(d,[lo,hi,lo*.8],bw=bw)*np.sin(np.linspace(0,np.pi,N(d)))**1.6
def thump(f=120,f2=38,d=.3): return osc(ex(f,f2,d))*env(d,.002,p=2.5)
def crack(d=.08,f=2500): return fn(d,f,f*.5,bw=1.1)*env(d,.001,p=4)
def debris(d,n,f=1800,bw=.5,sd=1):
    r=np.random.default_rng(sd); y=np.zeros(N(d)+N(.12))
    for _ in range(n):
        o=int(r.random()**1.6*N(d)); q=crack(.03+r.random()*.06,f*(.5+r.random()*1.3)); y[o:o+len(q)]+=q*(1-o/N(d))*(.3+.7*r.random())
    return y
def bubbles(d,n,sd=1,lo=300,hi=1100):
    r=np.random.default_rng(sd); y=np.zeros(N(d)+N(.15))
    for _ in range(n):
        o=int(r.random()*N(d)); f=lo+(hi-lo)*r.random(); q=osc(ex(f,f*1.8,.05+.05*r.random())); q=q*env(len(q)/SR+1e-6,.004)[:len(q)]; y[o:o+len(q)]+=q*(.2+.8*r.random())
    return y
def growl(d,f0,f1,rough=28,form=(420,900),br=.35,sd=2):
    t=T(d); r=np.random.default_rng(sd); j=lp(r.standard_normal(N(d)),18); j/=np.abs(j).max()
    f=curve([(0,f0*.8),(.18,f0*1.25),(.5,f0),(1,f1)],d)*(1+.09*j)
    x=osc(f,kind='saw')+.6*osc(f*.5,kind='sq'); am=.55+.45*osc(rough*(1+.3*j)); x=dist(x*am,2.5)
    x=bp(x,form[0]*.55,form[0]*1.6)+.7*bp(x,form[1]*.7,form[1]*1.5)+.35*lp(x,260)
    return norm(norm(x)+br*fn(d,form[1]*1.3,form[0],bw=.9,seed=sd)*am)*curve([(0,0),(.07,1),(.6,.85),(1,0)],d)
def fire(d,sd=3):
    r=np.random.default_rng(sd); b=fn(d,[300,700,450],bw=1.0,seed=sd)*(.6+.4*norm(lp(r.standard_normal(N(d)),9))); return norm(b+.8*debris(d,int(d*26),3200,sd=sd)[:N(d)])
def water(d,sd=4): return norm(fn(d,[500,1500,700],bw=1.0,seed=sd)*.7+bubbles(d,int(d*34),sd)[:N(d)]*.7)
def wind(d,sd=5,lo=250,hi=900): return norm(fn(d,[lo,hi,lo*1.4,hi*.8,lo],bw=.35,seed=sd)+.5*fn(d,[hi,lo*2,hi*1.3],bw=.2,seed=sd+1))
def zap(d=.4,sd=6):
    r=np.random.default_rng(sd); g=(r.random(N(d)//260+2)>.45).astype(float).repeat(260)[:N(d)]
    return norm(hp(dist(osc(60+40*g,kind='saw')*g+fn(d,5000,2500,bw=1,seed=sd)*g,4),700))*env(d,.001,p=1.6)
def shimmer(fs,d=.6,det=1.004,p=2.2): return norm(sum((osc(f,d)+.6*osc(f*det,d)+.25*osc(f*2.01,d))*env(d,.004,p=p+i*.15) for i,f in enumerate(fs)))
def bell(f=196,d=4): return norm(sum(osc(f*m,d)*np.exp(-np.arange(N(d))/SR*k)*g for m,g,k in[(1,1,.9),(2,.6,1.3),(2.4,.45,1.6),(3,.3,2),(4.1,.22,2.6),(5.4,.15,3.4)])+.3*np.pad(crack(.1,2500),(0,N(d)-N(.1))))
def boom(d=1.2): return norm(mix(thump(95,26,d),(0,fn(d,[900,300,90],bw=1.2)*env(d,.002,p=3),.8),(.02,debris(d*.8,30,900),.35)))
