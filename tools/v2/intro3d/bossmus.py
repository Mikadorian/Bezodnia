# Музика, звуки й голоси до 10 відео появи босів (12 с). Запуск: bossmus.py [номери]
import sys,re,subprocess
src=open('/home/claude/film/score.py').read().split('# ---------------- 1. свічка')[0].replace('D=99.6','D=14.0'); exec(src)
md=open('/home/claude/film/mixdown.py').read(); exec(md[md.index('def shift'):md.index('def voice')]); exec(md[md.index('def lim'):md.index("b=np.sort")])
KEY=['weaver','rooteater','prism','siren','lich','ashsmith','eye','crimson','archon','lord']
#      корінь (бас), акорд темний, акорд відкритий, півтони голосу, відлуння
C=[(38,[50,57,62,65],[50,57,62,65,69],-2.0),(34,[46,53,58,61],[46,53,58,61,65],-6.5),(33,[45,52,57,60],[45,52,57,60,64],-2.5),(31,[43,50,55,58],[43,50,55,58,62],0.),(36,[48,55,60,63],[48,55,60,63,67],-3.5),
   (31,[43,50,55,58],[43,50,55,58,62],-4.5),(35,[47,54,59,62],[47,54,59,62,66],-3.0),(37,[49,56,61,64],[49,56,61,64,68],-3.5),(33,[45,52,57,60],[45,52,57,60,64],-5.0),(26,[50,57,62,65],[50,57,62,65,69],-5.0)]
LT=(1.2,2.9,4.4,5.3,7.4,9.05,10.6)
def nv(a,semi,sr,dark=0):
    a=shift(a,semi,sr); a=filt(a,70,'high'); lo=filt(a,190,'low'); pr=filt(filt(a,2600,'high'),6500,'low'); a=a+lo*(.45+dark)+pr*.35
    e=np.sqrt(fftconvolve(a**2,np.ones(900)/900,'same').clip(0)+1e-9); a=a*(np.maximum(e,e.max()*.05)/e.max())**-.42; a=a/np.abs(a).max(); a=np.tanh(a*1.35)/np.tanh(1.35)
    return a*.20/np.sqrt((a[np.abs(a)>.03]**2).mean()),e/e.max()
def lay(a,b,g,d=0):
    n=int(d*SR); m=min(len(a)-n,len(b)); a[n:n+m]+=b[:m]*g
def element(k):
    R=np.random.default_rng(10+k)
    if k==0:
        for i in range(26): SX('step_wood1' if 'step_wood1' in S else 'step_stone1',.6+i*.17+R.random()*.08,.10+.06*R.random(),R.random()*1.6-.8,7+R.random()*4)
        SX('web',1.2,.3,-.4,-3); SX('web',2.6,.3,.4,-5); SX('web',3.5,.45,0,-2); SX('die_bug',4.4,.4,0,-6)
    if k==1:
        for t,g in((.8,.35),(1.9,.45),(2.8,.5),(3.7,.5),(4.5,.55)): SX('quake',t,g,0,-4); SX('die_wood',t+.15,.35,R.random()-.5,-6)
    if k==2:
        for i in range(16): SX('crystal',.6+i*.29,.12+.02*(i%4),R.random()*1.6-.8,(i*5)%12-6)
        SX('nova',3.9,.35,0,-3); SX('die_crystal',5.3,.5,0,-4)
    if k==3:
        for t in(0,1.8,3.6,5.4,7.2,9.,10.8): SX('water',t,.16,R.random()-.5,-3)
        SX('wave',2.6,.45,-.3,-4); SX('wave',4.6,.5,.2,-5)
        for t,m,d in((.7,74,1.2),(1.8,77,.6),(2.4,76,.6),(3.0,69,1.6)): choir(t,d,[m],84); pl('vln',t,m,d,.3,.3,.8,.3)
    if k==4:
        for t in(.6,1.7,2.7,3.6,4.5): SX('souls',t,.28,R.random()*1.4-.7,-3)
        for i in range(12): SX('die_bone',1.5+i*.3,.09,R.random()*1.6-.8,R.random()*6-2)
        put(fx,.6,TB,.45); put(fx,2.6,TB,.4)
    if k==5:
        for t in(.75,1.65,2.55): anvil(t,.75); SX('metal_slam',t,.45); bdr(t,.8,2); boom(t,.35)
        SX('fire',0,.45); SX('fire',2.4,.4); SX('fire',5,.45)
        for i in range(4): SX('step_stone1',3.75+i*.42,.5,0,-9); boom(3.75+i*.42,.35)
    if k==6:
        SX('void',.4,.4,0,-4); SX('void',3.4,.5,0,-6)
        for i in range(14): SX('hurt_slime',1.0+i*.3,.10+.05*R.random(),R.random()*1.6-.8,-2-R.random()*7)
        for m in(83,84,89): pl('vlntr',.8,m,4.4,.35,.22,.4,1.2,(.4,.8,1.3))
    if k==7:
        for t in(.3,2.4,4.3): SX('blood',t,.35,R.random()-.5,-4)
        for t in(0,1.8,3.6,5.4,7.2,9.,10.8): SX('water',t,.09,R.random()-.5,-6)
        for t,m in((.6,61),(1.9,64),(3.1,63),(4.2,60)): choir(t,1.2,[m-12,m-5,m],86)
        put(fx,.5,TB,.4)
    if k==8:
        SX('quake',.4,.4,0,-5); SX('quake',2.4,.45,0,-4); SX('shield_break',2.2,.3,0,-3); SX('die_crystal',4.9,.4,0,-7)
    if k==9:
        SX('void',.2,.55,0,-7); SX('void',3.3,.6,0,-6)
        for i in range(9): put(sub,.5+i*.5,Y.thump(56,33,.4).astype(np.float32),.45); put(sub,.67+i*.5,Y.thump(50,31,.35).astype(np.float32),.3)
        choir(.5,3,[50,57,62],64); choir(3.4,1.9,[50,56,62],84)
    if k in(3,8,9):
        for t in LT: SX('thunder',t+.04,.42 if t!=5.3 else .7,R.random()-.5,-2); SX('zap',t,.18,R.random()-.5,-2)
TB=pitch(load(P+'TB_hit_C4_v4_rr1.wav'),-10)
from scipy.signal import fftconvolve
def make(k):
    for x in(st,br,pc,fx,sub,ch): x.fill(0)
    CH.clear(); r,c,o,sem=C[k]; key=KEY[k]; low=r if r>=31 else r+12; tm=low+(12 if low<33 else 0)
    # A: місце
    SX('wind',0,.30,0,-5); pl('cb',.05,low,3.6,.45,.85,.7,.6); pl('cbtr',.1,low,5.1,.5,.6,.3,.8,(.5,.8,1.3)); pl('vctr',1.0,low+12,4.2,.45,.5,.3,1,(.4,.8,1.4))
    choir(.3,3.0,c[1:3],54); pl('vlntr',1.8,c[2]+12,3.4,.4,.28,.3,1,(.4,.8,1.6)); pl('vlntr',1.8,c[2]+13,3.4,.4,.24,.3,1.2,(.3,.8,1.7)); element(k)
    # B: силует виходить
    boom(3.4,.95); braam(3.4,r,1.7,.62); rise(3.7,1.62,.42)
    for j in range(8): u=3.45+j*.23; pl('vcsp',u,low+12 if low<36 else low,.18,.4+.06*j,.5+.06*j); pl('cbsp',u,low,.18,.6,.6)
    timp(4.4,tm,.5); timp(4.9,tm,.65)
    # рик
    boom(5.35,1.3); braam(5.35,r,2.3,1.0); SX('roar_'+key,5.33,.95,0,-2); SX('roar_'+key,5.40,.45,.2,-7); choir(5.35,.95,[x+12 for x in c[:3]]+[c[0]+13],108); brass(5.35,.9,c,.97,.6,(1,.8,.5)); timp(5.35,tm,1); anvil(5.35,.35)
    for m in(c[2]+12,c[2]+13,c[3]+12): pl('vlntr',5.35,m,1.0,.95,.34,.3)
    # C: обличчя, бос говорить
    boom(6.2,.8); pl('cb',6.2,low,2.8,.4,.8,.3,.1); pl('vctr',6.2,low+12,2.8,.5,.5,.2,.3); pl('vlntr',6.4,c[1]+12,2.6,.35,.26,.2,.6,(.4,.8,1.5)); choir(6.3,2.6,c[:2],46); rise(7.9,1.1,.32)
    for i in range(3): put(sub,6.7+i*.75,Y.thump(56,33,.4).astype(np.float32),.4); put(sub,6.88+i*.75,Y.thump(50,31,.35).astype(np.float32),.26)
    # D: титул
    boom(9,1.3); anvil(9,.4); timp(9,tm,1); braam(9,r,2.3,.85); brass(9,2.0,o+[o[2]+12],.98,.58,(1,.75,.4)); pad(9,2.6,[low]+o,.85,.62,.02,(1,.75,.4)); choir(9,2.3,o,112); put(fx,9,TB,.42)
    for j in range(8): u=9+j*.1875; pl('vcsp',u,low+(12 if j in(3,6) else 0) if low>=36 else low+12,.16,.95 if j in(0,3,6) else .65,.95); pl('vlasp',u,o[2] if o[2]>=48 else o[2]+12,.16,.85,.55); pl('vlnsp',u,o[2+(j%2)]+12,.16,.85,.5)
    for j,g in((3,.6),(6,.75),(7,.5)): bdr(9+j*.1875,g,2); timp(9+j*.1875,tm,.5)
    boom(10.5,.9); timp(10.5,tm,.9); anvil(10.5,.25)
    pm=pretty_midi.PrettyMIDI(); a=pretty_midi.Instrument(52); b=pretty_midi.Instrument(53)
    for t,d,n,v in CH:
        for m in n: a.notes.append(pretty_midi.Note(v,m,t,t+d)); b.notes.append(pretty_midi.Note(int(v*.7),m,t+.01,t+d))
    a.control_changes.append(pretty_midi.ControlChange(10,40,0)); b.control_changes.append(pretty_midi.ControlChange(10,88,0)); pm.instruments=[a,b]; pm.write('/tmp/c.mid')
    subprocess.run(['fluidsynth','-ni','-g','.7','-r','44100','-R','0','-C','0','-F','/tmp/c.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2','/tmp/c.mid'],capture_output=True); q,_=sf.read('/tmp/c.wav',dtype='float32'); q=q[:N]; ch[:len(q)]=q; ch2=filt(ch,170,'high')
    rms=lambda x:np.sort(np.abs(x).max(1))[int(len(x)*.93)]+1e-6
    bus=st/rms(st)*.28+br/rms(br)*.33+ch2/rms(ch2)*.24; wet=verb(st/rms(st)*.34+br/rms(br)*.34+ch2/rms(ch2)*.40+pc*.20,2.5)
    M=bus+wet*.6+pc*.52; E=fx*.85+verb(fx,2.0,seed=2)*.32; SB=sub*.62
    # голоси
    vo=np.zeros((N,2),np.float32); act=np.zeros(N,np.float32); at=[]
    a,sr=sf.read(f'vo/bn_{key}.wav',dtype='float32'); a,_=nv(a,-.8,sr); t=max(.12,min(.45,5.22-len(a)/SR)); x=np.zeros((len(a)+2*SR,2),np.float32); x[:len(a)]=a[:,None]; put(vo,t,x*.98+verb(x,1.8,pre=.035,seed=4,lp=4200)*.16); act[int(max(0,t-.1)*SR):int(t*SR)+len(a)]=1; at.append((round(t,2),round(t+len(a)/SR,2)))
    a,sr=sf.read(f'vo/bq_{key}.wav',dtype='float32'); a,e=nv(a,sem,sr,.25 if sem<-3 else 0); L=len(a); x=np.zeros((L+3*SR,2),np.float32); x[:L]=a[:,None]
    w=np.random.default_rng(k).standard_normal(L)*e[:L]*.05; w=filt(w,1500,'high')[:,None].astype(np.float32)
    dn=shift(a,-7,SR); dn12=shift(a,-12,SR)
    if k in(1,4,5,8,9): lay(x,dn[:,None],.12 if k==5 else .36); lay(x,w,.3 if k==5 else .8)
    if k in(8,9): lay(x,dn12[:,None],.30)
    if k in(0,3): up=shift(a,7 if k==3 else -12,SR); lay(x,np.stack([up,np.roll(up,500)],1),.22 if k==3 else .18,.02); lay(x,w,1.5)
    if k==2:
        for i,s in enumerate((-5,3,7)): y=shift(a,s,SR)[:,None]*np.array([[1,.3],[.6,.6],[.3,1]][i],np.float32); lay(x,y,.26,.03+.04*i)
    if k in(6,7): lay(x,w,2.4); lay(x,dn[:,None],.30,.03)
    if k==9:
        for i in range(4): lay(x,filt(w,900,'high')*np.array([1,.3] if i%2 else [.3,1],np.float32),1.2,.09*i)
    t=6.62 if k==5 else 6.45; g=1.35 if k==5 else 1.18 if k in(1,8,9) else 1.1; y=x*g+verb(x,3.6 if k in(0,2,3,6) else 2.8,seed=5)*(.48 if k in(0,2,3,6) else .36); put(vo,t,y); act[int((t-.1)*SR):int(t*SR)+L]=1; at.append((t,round(t+L/SR,2)))
    n=int(.3*SR); h=np.hanning(n); h/=h.sum(); act=fftconvolve(act,h,'same').clip(0,1)
    m=M*(1-.55*act)[:,None]+E*(1-.42*act)[:,None]+SB*(1-.3*act)[:,None]; m=filt(m,28,'high'); s=np.sort(np.abs(m).max(1)); m=np.tanh(m/s[int(len(s)*.98)]*.78)/1.02
    f=np.ones(N); a0=int(11.1*SR); b0=int(12*SR); f[a0:b0]=np.linspace(1,0,b0-a0)**1.4; f[b0:]=0; f[:2500]=np.linspace(0,1,2500)
    mix=lim((lim(m,.78)+vo)*f[:,None],.94)[:int(12*SR)]; sf.write(f'bseg/{k}.wav',mix,SR); print(key,at,'rms',[round(float(np.sqrt((mix[int(i*SR):int((i+1)*SR)]**2).mean())),3) for i in range(12)],flush=True)
for k in map(int,sys.argv[1:] or range(10)): make(k)
