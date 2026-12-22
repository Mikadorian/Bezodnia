import sys; sys.path[:0]=['/home/claude/film']
from orch import *
D=99.0; N=int(D*SR)
mus,efx,sub=[np.load(f'/home/claude/film/{k}.npy')[:N] for k in('mus','efx','sub')]
AT={'1':3.0,'2a':9.9,'2b':15.3,'3a':20.6,'3b':26.2,'4':30.2,'5':37.8,'6a':45.3,'6b':49.4,'7a':52.95,'7b':54.95,'7c':56.85,'7d':59.15,'8a':61.15,'8b':63.7,'9':67.3,'10':81.7,'11':84.0,'12':89.2}
def shift(a,semi,sr):  # зсув висоти зі збереженням тривалості (WSOLA через ffmpeg rubberband/atempo)
    import subprocess
    sf.write('/tmp/a.wav',a,sr); r=2**(semi/12); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/a.wav','-af',f'aresample=44100,asetrate={int(44100*r)},aresample=44100,atempo={1/r}','/tmp/b.wav'],check=True); return sf.read('/tmp/b.wav',dtype='float32')[0]
def voice(l,k):
    a,sr=sf.read(f'/home/claude/film/vo/{l}_{k}.wav',dtype='float32'); lord=k=='12'
    a=shift(a,-1.6 if l=='uk' else -.8,sr) if not lord else shift(a,-4.2,sr)
    a=filt(a,75,'high'); low=filt(a,190,'low'); pres=filt(filt(a,2600,'high'),6500,'low'); a=a+low*.45+pres*.35
    e=np.sqrt(fftconvolve(a**2,np.ones(900)/900,'same').clip(0)+1e-9); a=a*(np.maximum(e,e.max()*.05)/e.max())**-.42; a=a/np.abs(a).max(); a=np.tanh(a*1.35)/np.tanh(1.35)
    r=np.sqrt((a[np.abs(a)>.03]**2).mean()); a=a*.20/r
    x=np.zeros((len(a)+int(3.2*SR),2),np.float32); x[:len(a)]=a[:,None]
    if lord:
        s2=shift(a,-7,SR)[:len(a)]; x[:len(s2)]+=s2[:,None]*.38; w=np.random.default_rng(1).standard_normal(len(a))*e/e.max()*.04; x[:len(a)]+=filt(w,1200,'high')[:,None].astype(np.float32); return x*1.25+verb(x,3.2,seed=5)*.5
    return x*.96+verb(x,2.0,pre=.035,seed=4,lp=4200)*.16
out={}; act=np.zeros(N,np.float32)
for l in('uk','en'):
    b=np.zeros((N,2),np.float32)
    for k,t in AT.items():
        v=voice(l,k); n=len(v)-int(3.2*SR); put(b,t,v); act[int((t-.12)*SR):int(t*SR)+n]=1; print(l,k,round(t,2),round(t+n/SR,2))
    out[l]=b
k=int(.35*SR); w=np.hanning(k); w/=w.sum(); act=fftconvolve(act,w,'same').clip(0,1)
g=1-.52*act; g2=1-.38*act
m=mus*g[:,None]+efx*g2[:,None]+sub*(1-.30*act)[:,None]
m=filt(m,28,'high')
def lim(x,c=.89):
    p=np.abs(x).max(1); n=int(.004*SR); from_=np.lib.stride_tricks.sliding_window_view(np.pad(p,(n,n)),2*n+1).max(1); gr=np.minimum(1,c/(from_+1e-9)); h=np.hanning(int(.05*SR)); h/=h.sum(); gr=np.minimum(gr,fftconvolve(np.pad(gr,(len(h),len(h)),mode='edge'),h,'same')[len(h):-len(h)]); return x*gr[:,None]
b=np.sort(np.abs(m).max(1)); m=m/b[int(len(b)*.985)]*.72
m=np.tanh(m*1.05)/1.02; f=np.ones(N); f[-int(1.1*SR):]=np.linspace(1,0,int(1.1*SR))**1.5; f[:2000]=np.linspace(0,1,2000); m=m*f[:,None]
bed=lim(m,.80); sf.write('/home/claude/film/bed.wav',bed,SR)
for l in out: sf.write(f'/home/claude/film/vo_{l}.wav',np.clip(out[l],-.98,.98),SR); sf.write(f'/home/claude/film/mix_{l}.wav',lim(bed+out[l],.94),SR)
