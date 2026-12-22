import sys; sys.path[:0]=['/home/claude/film','/home/claude/tools']
from orch import *
import synth as Y, make_sfx as X, pretty_midi, subprocess
OFF['harp']=-12
S={k:np.stack([v,v],1).astype(np.float32) for k,v in X.S.items()}
D=99.6; N=int(D*SR); st=np.zeros((N,2),np.float32); br=st.copy(); pc=st.copy(); fx=st.copy(); sub=st.copy(); ch=st.copy()
P=V+'Percussion/'
bd=[load(P+f'BDrumNewhit_v{v}_rr{r}_Sum.wav') for v in(5,6,7) for r in(1,2)]
def bdr(t,g=1,i=4): put(pc,t,bd[(i+int(t*7))%2+(i//2)*2],g)
TM={1:0,2:0,3:0,4:0,5:0}
for k in TM: TM[k]=69+12*np.log2(f0(load(P+f'Timpani/Timpani{k}_Hit_v{4 if k>1 else 3}_rr1_Sum.wav'),50,260)/440)
print('timp',{k:round(float(v),1) for k,v in TM.items()})
def pitch(a,s): r=2**(s/12); n=int(len(a)/r)-2; t=np.arange(n)*r; j=t.astype(int); f=(t-j)[:,None].astype(np.float32); return a[j]*(1-f)+a[j+1]*f
def timp(t,m,g=.8,roll=0,d=2):
    k=min(TM,key=lambda q:abs(TM[q]-m)); f=P+(f'Timpani/Rolls/Timpani{k}_Roll_v{4 if k==5 else 5}_rr1_Sum.wav' if roll else f'Timpani/Timpani{k}_Hit_v{4 if k>1 else 3}_rr{1+int(t*10)%2}_Sum.wav'); a=pitch(load(f),m-TM[k]); 
    if roll: a=a[:int((d+.4)*SR)].copy(); e=np.linspace(.12,1,int(d*SR))**1.6; a[:len(e)]*=e[:,None][:len(a)]; a[len(e):]*=np.linspace(1,0,max(0,len(a)-len(e)))[:,None]
    put(pc,t,a,g,-.15)
def anvil(t,g=.4,v=3): put(pc,t,load(P+f'Anvil_Hit1_v{v}_Sum.wav'),g,.2)
PAN={'vln':-.35,'vlntr':-.35,'vlnsp':-.35,'vla':.1,'vlasp':.12,'vlatr':.1,'vc':.3,'vctr':.3,'vcsp':.3,'cb':.4,'cbsp':.35,'cbtr':.4,'hn':-.2,'hnst':-.2,'tbn':.2,'tbnst':.2,'tuba':.25,'tubast':.25,'tpt':.1,'harp':-.4}
def pl(i,t,m,d,v=.7,g=1,rel=.4,att=0,sw=None):
    B=br if i in('hn','hnst','tbn','tbnst','tuba','tubast','tpt') else st; x=note(i,m,d,v,rel,att)
    if sw: x=x*np.interp(np.arange(len(x))/SR,[0,d*.5,d,d+rel],[sw[0],sw[1],sw[2],sw[2]])[:,None].astype(np.float32)
    put(B,t,x,g*.5,PAN[i])
def pad(t,d,notes,v=.5,g=1,att=.8,sw=None):
    for n in notes:
        i='cb' if n<41 else 'vc' if n<55 else 'vla' if n<65 else 'vln'; pl(i,t,n,d,v,g,1.0,att,sw)
        if i=='cb': pl('vc',t,n+12,d,v,g*.6,1.0,att,sw)
def brass(t,d,notes,v=.9,g=1,sw=None,att=0):
    for n in notes: pl('tuba' if n<40 else 'tbn' if n<56 else 'hn' if n<68 else 'tpt',t,n,d,v,g,.5,att,sw)
CH=[] # хор: (t,d,ноти,сила)
def choir(t,d,notes,v=80): CH.append((t,d,notes,v))
def braam(t,m,d=2.2,g=1):
    for n,q in((m,1),(m+12,.9),(m+7,.6),(m+24,.5)): brass(t,d,[n],.99,g*q,sw=(1,.75,.25))
    n=int(d*1.4*SR); tt=np.arange(n)/SR; f=440*2**((m-69)/12); s=np.tanh(2.5*(np.sin(2*np.pi*f*tt)+.5*np.sin(4*np.pi*f*tt+.3)))*np.exp(-tt*1.5/d*1.6)*np.minimum(1,tt/.01); put(sub,t,s.astype(np.float32),.42*g)
def boom(t,g=1): x=Y.thump(78,24,1.9); put(sub,t,x.astype(np.float32),.8*g); bdr(t,g*.9)
def rise(t,d,g=.4):
    n=int(d*SR); k=np.linspace(0,1,n); x=np.stack([Y.fn(d+.01,[300,1200,7000],bw=.7)[:n],Y.fn(d+.01,[320,1300,7200],bw=.7)[:n]],1)*(k**2.4)[:,None]; put(fx,t,x.astype(np.float32),g); timp(t,38,.5*min(1,g*2),1,d)
def SX(n,t,g=1,pan=0,s=0): put(fx,t,pitch(S[n],s) if s else S[n],g,pan)
rg=np.random.default_rng(3)
# ---------------- 1. свічка
SX('wind',.0,.10,0,-7); SX('fire',.7,.35,0,3); SX('spell',.72,.12)
pl('cb',.8,38,8.2,.3,.55,1.2,2.5); pl('cb',.8,26+12,8,.2,.3,1.2,3)
for t,m,d in((1.6,69,2.4),(3.9,74,2.2),(6.0,77,2.6)): pl('vlntr' if 0 else 'vln',t,m,d,.2,.34,1.4,1.2)
for i,m in enumerate((50,57,62,65,69,74,77,81,86,89,93)): pl('harp',4.1+i*.30,m,3,.5,.55+.03*i)
for i in range(22): SX('burn',4.1+i*.17+rg.random()*.1,.05+.03*rg.random(),rg.random()*1.4-.7,rg.random()*5)
choir(4.6,4.3,[50,57,62,65],52); pad(5.0,3.6,[50,57,65],.4,.5,1.6)
# ---------------- 2. монастир
for t in(8.5,12.5,15.5): SX('wind',t,.20,rg.random()-.5,-3)
for t,d,c in((8.7,3.0,[38,50,57,65,69]),(11.6,3.0,[34,46,58,62,65]),(14.5,2.4,[43,50,58,62,67]),(16.8,2.8,[45,52,57,61,67])): pad(t,d,c,.45,.62,.9); choir(t,d+.3,[x for x in c if x>48][:4],50)
for t,m,d in((9.2,62,1.5),(10.6,69,2.0),(12.5,67,.75),(13.2,65,.75),(13.9,62,1.6),(15.4,65,.9),(16.2,64,.8),(17.0,61,1.6)): pl('hn',t,m,d,.42,.85,.6,.08)
tb=pitch(load(P+'TB_hit_C4_v4_rr1.wav'),-10)
put(fx,10.2,tb,.10,.3); put(fx,13.8,tb,.10,.3)
SX('quake',15.3,.35,0,-4); SX('void',15.6,.35); SX('quake',17.2,.45,0,-5); rise(16.9,2.6,.42)
# ---------------- 3. шахта
boom(19.5,1); SX('void',19.5,.5,0,-5); SX('wind',19.5,.35,-.4,2); SX('wind',22.0,.35,.4,4); SX('wind',24.2,.2,0,0)
pl('cbtr',19.5,38,5,.6,.7,.8); pl('vctr',19.5,50,4.9,.5,.6,.8); 
for k,(a,b) in enumerate(((74,.0),(73,1.2),(71,2.4),(70,3.6))): pl('vlntr',19.6+b,a,1.4,.45,.45,.5,.2); pl('vlatr',19.6+b,a-11,1.4,.45,.4,.5,.2)
for i in range(9): t=19.9+i*.5; put(sub,t,Y.thump(62,36,.35).astype(np.float32),.30); put(sub,t+.17,Y.thump(55,34,.3).astype(np.float32),.2)
rise(22.6,1.9,.30)
SX('hurt_slime',24.95,.35,0,-9)
braam(25.25,26,3.0,1.0); boom(25.25,1.1); SX('roar_eye',25.35,.38,0,-6)
for m in (74,75,80,81): pl('vlntr',25.25,m,3.4,.95,.32,.4,0,(.5,.8,1))
choir(25.3,3.5,[61,62,68,69],70); rise(27.4,1.6,.42); SX('hurt_slime',27.15,.3,0,-10)
# ---------------- 4. сім печатей
boom(29.0,1); SX('fire',29,.5); SX('fire',31.5,.35,.2,-3); SX('fire',34,.3,-.2,-2)
sc=[38,41,45,50,53,57,62]
for i in range(7):
    t=29.25+i*.36; anvil(t,.34,1+(i>2)+(i>5)); bdr(t,.55+.06*i,2 if i<5 else 4); timp(t,38 if i%2==0 else 45,.55+.05*i); brass(t,31.95-t+.9,[sc[i]],.65+.045*i,.8,sw=(1,.7,.9)); SX('shrine',t,.16,(i%3-1)*.4,i)
    pl('vlnsp',t,sc[i]+24,.3,.9,.7); pl('vcsp',t,sc[i]+0 if sc[i]>=36 else 38,.3,.9,.8)
choir(30.3,4.4,[62,65,69,74],82); pad(32.0,2.6,[34,46,58,62,65,70],.7,.7,.2); brass(32.1,2.5,[46,53,58,62],.7,.55,(.8,.7,.9)); rise(33.4,1.2,.3)
braam(34.6,25,2.4,.95); boom(34.6,1); SX('thunder',34.6,.6); SX('die_crystal',34.6,.5); SX('shield_break',34.65,.35)
for t in(35.1,35.5,36.0,36.4): SX('zap',t,.22,rg.random()-.5,-3); SX('quake',t,.28,0,-3)
for m in(73,74,79): pl('vlntr',34.6,m,2.2,.8,.3,.5)
# ---------------- 5. сходи
pl('cb',37.1,38,7.2,.3,.5,1,.8)
for t,m,d in((37.2,62,1.3),(38.4,65,.7),(39.0,64,.7),(39.6,69,1.9),(41.4,67,.7),(42.0,65,.7),(42.6,61,1.7)): pl('vc',t,m,d,.55,1.15,.5,.12)
for i in range(18): c=[50,57,62,65] if i<8 else [46,53,58,62] if i<12 else [45,52,57,61]; pl('harp',37.2+i*.40,c[i%4]+12*(i%8>3),1.6,.5,.50)
for i in range(26):
    if i<19: SX('step_stone1' if i%2 else 'step_stone2',37.2+i*.27,.16+.05*rg.random(),rg.random()*.8-.4,-2)
for i in range(4): SX('burn',41.5+i*.62,.25,.3-.2*i,-4); SX('souls',41.7+i*.62,.16,.3-.2*i,2)
choir(39.8,4.6,[57,62,65],40)
# ---------------- 6. свічки гаснуть
pad(44.6,3.4,[38,50,57,62,65],.4,.55,1); pad(47.8,3.6,[37,49,57,61,64],.35,.5,.8); choir(44.8,3.2,[57,62,65,69],52); choir(47.8,2.4,[57,61,64],42); choir(49.9,1.7,[69],36)
for i,m in enumerate((93,89,86,81,77,74,69,65,62,57,53,50,45)): pl('harp',46.5+i*.37,m,2.6,.5,.62-.012*i)
for i in range(60): t=46.6+i*.07; SX('dash' if i%6==0 else 'step_grass1',t,.05,rg.random()*1.4-.7,3)
SX('wind',46.2,.25,0,-2); SX('wind',48.5,.22,.2,-4); SX('dash',51.35,.25,0,-4); SX('souls',51.4,.2)
# ---------------- 7. боси
bs=[(52.5,53.25,'roar_weaver',38,('die_bug','web')),(54.5,55.25,'roar_prism',34,('die_crystal','crystal')),(56.5,57.25,'roar_siren',31,('wave','water')),(58.7,59.45,'roar_lich',33,('souls','die_bone'))]
for i,(a,b,r,m,s) in enumerate(bs):
    put(sub,a,Y.thump(60,30,.8).astype(np.float32),.6); SX(s[0],a+.12,.38,-.2,-3); SX(s[1],a+.45,.32,.25,-2); braam(b,m,1.9,.75+.06*i); boom(b,.85+.05*i); SX(r,b+.03,.50,0,-3); pl('vlntr',b,[77,77,79,76][i],1.2,.8,.4,.4); pl('vlntr',b,[74,70,74,73][i],1.2,.8,.4,.4); timp(b,38+[0,8,5,7][i]-(12 if i in() else 0),.8)
t=52.5
while t<61-.01:
    k=int(round((t-52.5)/.25)); c=[38,34+12,43,45][0 if t<54.5 else 1 if t<56.5 else 2 if t<58.7 else 3]; v=.35+.5*(t-52.5)/8.5; pl('vcsp',t,c+(12 if k%4==2 else 0),.2,v,.85*v+.2); pl('cbsp',t,c-(0 if c<41 else 12),.2,v,.7*v+.15) if k%2==0 else None; t+=.25
choir(53.3,7.6,[50,57,62],56)
rise(60.0,1.0,.35)
bt=[('roar_rooteater','die_wood',38),('roar_ashsmith','metal_slam',34),('roar_eye','void',39),('roar_crimson','swing',43),('roar_archon','thunder',45)]
cd=[[50,57,62,65,69],[46,53,58,65,70],[51,55,58,63,70],[43+12,58,62,67,70],[45+12,61,64,67,73]]
for i,(r,s,m) in enumerate(bt):
    t=61+i; boom(t,1); timp(t,m if m<48 else m-12,.95); brass(t,.62,[m-12 if m>38 else m]+cd[i],.99,.62,(1,.8,.5)); SX(r,t+.02,.42,0,-2); SX(s,t+.02,.42,.2); anvil(t,.3)
    for j in range(8): u=t+j*.125; pl('vcsp',u,m,.12,.9 if j%2==0 else .6,.9); pl('vlasp',u,cd[i][1]+(12 if j%4==3 else 0),.12,.85,.6); pl('vlnsp',u,cd[i][3]+(12 if j%4==3 else 0),.12,.85,.6); 
    for j in(3,6): bdr(t+j*.125,.45,2)
    timp(t+.75,m if m<48 else m-12,.5); timp(t+.875,m if m<48 else m-12,.6)
    choir(t,.95,cd[i][1:4],92)
# ---------------- 8. дзвін
boom(66.0,.7); SX('wind',66,.28,0,-4); SX('wind',69,.25,.3,-5); SX('wind',72,.25,-.3,-4)
for i in range(7):
    t=66.4+i*1.2; put(fx,t,tb,.62+.03*i); put(fx,t,pitch(tb,-12),.40); put(fx,t,np.stack([Y.bell(110,4.5)]*2,1).astype(np.float32),.16); put(sub,t,Y.thump(70,40,1.1).astype(np.float32),.45+.05*i)
pl('cb',66.4,38,8,.4,.5,.6,1.2); pad(69.8,4.6,[50,57,62],.45,.55,1.8,(.5,.9,1.2)); pad(72.2,2.3,[61,64,69,73],.6,.5,1.0,(.3,.8,1.3)); choir(70.2,2.2,[57,62,65],50); choir(72.3,2.4,[57,61,64,69],72); rise(72.9,1.75,.42)
# ---------------- 9. герої: тема
CDS=[[38,50,57,62,65],[34,46,53,58,62],[41,53,57,60,65],[36,48,55,60,64]]
mel=[(0,74,.75),(.75,69,.375),(1.125,74,.375),(1.5,77,.75),(2.25,76,.375),(2.625,74,.375),(3,72,.75),(3.75,69,.375),(4.125,72,.375),(4.5,76,1.1),(5.625,73,.375)]
for i,c in enumerate(CDS):
    t=75+i*1.5; boom(t,1.05); anvil(t,.32); brass(t,1.35,c,.9,.50,(1,.75,.7)); choir(t,1.5,c[2:]+[c[2]+12],98); SX(['cast_staff1','cast_orb','cast_bow','cast_sickle1'][i],t+.05,.6,0,-1); SX('fire',t,.35,0,2)
    for j in range(8):
        u=t+j*.1875; r=c[0] if c[0]>=36 else c[0]+12; pl('vcsp',u,r+(12 if j in(3,6) else 0),.17,.95 if j in(0,3,6) else .65,1.0); pl('cbsp',u,r,.17,.9,.7) if j in(0,3,6) else None; pl('vlasp',u,c[2]+(5 if j%2 else 0)*0,.17,.85,.62); pl('vlnsp',u,c[3]+(c[4]-c[3])*(j%2)+12,.17,.85,.55)
    for j,g in((3,.6),(6,.75),(7,.5)): bdr(t+j*.1875,g,2); timp(t+j*.1875,45 if j!=7 else 38,.5)
for o,m,d in mel: pl('hn',75+o,m-12,d,.98,1.05,.2); pl('tpt',75+o,m,d,.9,.62,.2); pl('vln',75+o,m,d,.95,.8,.2); pl('vla',75+o,m-12,d,.95,.5,.2)
rise(80.2,.8,.3)
# ---------------- 10. край прірви
boom(81,1); brass(81,1.9,[38,50,57,62],.7,.45,(1,.5,.2)); pad(81,2.6,[38,50,57,65,69],.6,.6,.05,(1,.6,.5)); pl('hn',81.05,74-12,2.0,.6,.7)
SX('wind',81.2,.3,0,-3); braam(83.15,26,2.0,.5); SX('void',83.15,.45,0,-5); pl('vctr',83.1,50,2.2,.6,.6,.3,.4); pl('cbtr',83.1,38,2.2,.7,.7,.3,.4); pl('vlntr',83.6,69,1.7,.6,.35,.3,.5); pl('vlntr',83.6,70,1.7,.6,.35,.3,.5); rise(84.0,1.25,.35)
braam(85.25,26,2.7,1.05); boom(85.25,1.15); SX('thunder',85.25,.9,0,-3); SX('thunder',86.5,.55,.3,-1); SX('thunder',87.35,.55,-.3,-2); choir(85.3,2.7,[62,65,69,74],108); brass(85.25,2.5,[50,57,62,65,69],.95,.5,(1,.8,.9))
for j in range(14): u=85.25+j*.1875; pl('vcsp',u,38+(12 if j%3==2 else 0),.17,.9,.9); pl('vlasp',u,62,.17,.85,.5); pl('vlnsp',u,74 if j%2 else 77,.17,.85,.5)
for j in(3,6,8,11,13): bdr(85.25+j*.1875,.6,2); timp(85.25+j*.1875,38,.55)
# ---------------- 11. Владика
boom(88,1); braam(88,24,2.0,.7); SX('roar_lord',88.05,.45,0,-5); pl('cbtr',88,36,3.1,.5,.55,.15); 
for i in range(5): put(sub,88.5+i*.55,Y.thump(58,34,.4).astype(np.float32),.40); put(sub,88.67+i*.55,Y.thump(52,32,.35).astype(np.float32),.26)
for m in(73,74): pl('vlntr',89.2,m,1.9,.6,.32,.1,.8,(.4,.8,1.4))
rise(90.0,1.3,.32)
# ---------------- 12. назва
boom(91.5,1.35); anvil(91.5,.45); SX('thunder',91.5,.5,0,-2); SX('nova',91.5,.4,0,-4); put(fx,91.5,tb,.55); put(fx,91.5,pitch(tb,-12),.4)
brass(91.5,3.6,[26+12,45,50,57,62,65,69,74],.99,.50,(1,.7,.35)); pad(91.5,5.4,[38,50,57,62,65,69,74],.85,.62,.02,(1,.7,.35)); choir(91.5,4.6,[50,57,62,65,69,74],112); timp(91.5,38,1); timp(92.25,38,.55); timp(92.6,38,.7); bdr(92.6,.6,2)
SX('crystal',92.55,.22,.1,-2); put(fx,93.15,load(P+'BellTree_Stroke2_v1_Sum.wav'),.16,.2)
SX('burn',93.4,.3); SX('fire',93.4,.22,0,3)
for t,m in((94.0,74),(94.5,69),(95.0,77),(95.5,76),(96.0,74),(96.1,62),(96.2,50)): pl('harp',t,m,3.4,.5,.8)
pl('vln',94.6,81,4,.2,.32,1,1.5); pl('vc',94.6,50,4,.3,.55,1,1.2); choir(95.2,3.6,[62,69,74],44)
# ================= хор через FluidSynth
pm=pretty_midi.PrettyMIDI(); a=pretty_midi.Instrument(52); b=pretty_midi.Instrument(53)
for t,d,n,v in CH:
    for m in n: a.notes.append(pretty_midi.Note(v,m,t,t+d)); b.notes.append(pretty_midi.Note(int(v*.7),m,t+.01,t+d))
a.control_changes.append(pretty_midi.ControlChange(10,40,0)); b.control_changes.append(pretty_midi.ControlChange(10,88,0)); pm.instruments=[a,b]; pm.write('/tmp/c.mid')
subprocess.run(['fluidsynth','-ni','-g','.7','-r','44100','-R','0','-C','0','-F','/tmp/c.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2','/tmp/c.mid'],capture_output=True); c,_=sf.read('/tmp/c.wav',dtype='float32'); c=c[:N]; ch[:len(c)]=c; ch=filt(ch,170,'high'); print('choir',np.abs(ch).max(),'st',np.abs(st).max(),'br',np.abs(br).max(),'pc',np.abs(pc).max(),'fx',np.abs(fx).max(),'sub',np.abs(sub).max())
def rms(x): e=np.sort(np.abs(x).max(1)); return e[int(len(e)*.95)]
bus=st/rms(st)*.30+br/rms(br)*.34+ch/rms(ch)*.24
wet=verb(st/rms(st)*.34+br/rms(br)*.34+ch/rms(ch)*.40+pc*.20,2.7)
mus=bus+wet*.62+pc*.52
efx=fx*.80+verb(fx,2.2,seed=2)*.34
np.save('/home/claude/film/mus.npy',mus.astype(np.float32)); np.save('/home/claude/film/efx.npy',efx.astype(np.float32)); np.save('/home/claude/film/sub.npy',(sub*.62).astype(np.float32)); print('ok')
