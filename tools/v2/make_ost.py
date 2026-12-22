"""Звук до відео: музика + ефекти, все синтезовано"""
from synth import *
import make_sfx as X, subprocess, wave, os, sys
S=X.S; O='/home/claude/cine/'
def place(y,t,x,g=1):
    i=N(t); 
    if i>=len(y): return
    x=x[:len(y)-i]; y[i:i+len(x)]+=x*g
def pad(fs,d,g=1,cut=900,a=1.2):
    x=sum(osc(f*(1+.0015*osc(.3+i*.11,d)),kind='saw')+osc(np.full(N(d),f*1.006),kind='saw') for i,f in enumerate(np.full(N(d),float(q)) for q in fs)); x=lp(lp(x,cut),cut); e=np.ones(N(d)); A=N(min(a,d/2)); e[:A]=np.linspace(0,1,A); e[-A:]*=np.linspace(1,0,A); return norm(x)*e*g
def riser(d): return norm(fn(d,[200,900,5000],bw=.6)*lin(0,1,d)**2+.5*osc(ex(55,220,d),kind='saw')*lin(0,1,d)**2)
def braam(f=55,d=2.2): 
    t=T(d); x=sum(osc(f*m*(1+.002*k),d,'saw') for k,m in enumerate((1,1.003,1.5,2,2.005,3))); x=dist(x*np.exp(-t*1.1),2); return norm(lp(x,1800)+mix(thump(70,28,.9),(0,np.zeros(N(d)-N(.9)) if d>.9 else np.zeros(1),0))[:N(d)]*1.0 if False else lp(x,1800))*env(d,.012,p=1.3)
def pulse(d,bpm,f=55,g=1):
    y=np.zeros(N(d)); st=60/bpm/2; i=0
    while i*st<d-.3: place(y,i*st,thump(110 if i%4==0 else 80,38,.22),1 if i%4==0 else .5); place(y,i*st,osc(f*(1.5 if i%8==6 else 1),.16,'saw')*env(.16,.004)*.25); i+=1
    return lp(y,1600)*g
def choir(fs,d,g=1):
    x=sum(osc(np.full(N(d),float(f))*(1+.006*osc(4.6+i*.35,d)),kind='saw') for i,f in enumerate(fs)); x=bp(x,420,900)+.6*bp(x,900,1500); e=np.sin(np.linspace(0,np.pi,N(d)))**.6; return norm(x)*e*g
def master(y):
    y=rev(y,1.3,.16)[:len(y)]; y=y/(np.sqrt((y**2).mean())+1e-9)*.13; y=np.tanh(y*1.1); y[:N(.05)]*=np.linspace(0,1,N(.05)); y[-N(.5):]*=np.linspace(1,0,N(.5)); return norm(y,.92)
def save(n,y):
    p=O+f'{n}.wav'
    with wave.open(p,'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y*32767).astype('<i2').tobytes())
R={'weaver':55,'rooteater':49,'prism':58.27,'siren':61.74,'lich':51.91,'ashsmith':43.65,'eye':46.25,'crimson':55,'archon':48.99,'lord':41.2}
AMB={'weaver':'amb_cave','rooteater':'amb_forest','prism':'amb_crystal','siren':'amb_water','lich':'amb_void','ashsmith':'amb_fire','eye':'amb_void','crimson':'amb_cave','archon':'amb_crystal','lord':'amb_void'}
CUE={ # (час, звук, гучність)
 'weaver':[(.6,'hurt_bug',.8),(1.1,'die_bug',.5),(1.6,'web',.8),(2.0,'web',.7),(2.3,'windup',.5),(3.0,'die_bug',.7),(3.6,'quake',.8)],
 'rooteater':[(.7,'roots',.8),(1.2,'roots',.8),(1.7,'roots',.9),(2.1,'quake',.7),(2.7,'die_wood',.9),(3.3,'roots',1),(3.8,'hurt_wood',.8)],
 'prism':[(.6,'crystal',.5),(1.2,'hurt_crystal',.8),(1.7,'crystal',.6),(2.2,'die_crystal',.6),(2.8,'crystal',.8),(3.5,'nova',.9),(3.55,'die_crystal',.9)],
 'siren':[(.3,'wave',.8),(1.3,'water',.7),(1.9,'wave',1),(2.6,'water',.8),(3.3,'wave',.8)],
 'lich':[(.4,'souls',.9),(1.2,'souls',.9),(1.6,'spell',.7),(2.1,'die_bone',.8),(2.7,'hurt_bone',.9),(3.1,'die_bone',.7),(3.6,'teleport',.7)],
 'ashsmith':[(.7,'metal_slam',1),(.72,'fire',.7),(1.5,'metal_slam',1),(1.52,'fire',.7),(2.3,'metal_slam',1),(2.32,'fire',.9),(3.2,'burn',.8)],
 'eye':[(.5,'hurt_slime',.6),(.9,'hurt_slime',.6),(1.3,'hurt_slime',.6),(1.8,'bolt_void',.8),(2.3,'hurt_slime',.6),(2.9,'void',.9),(3.2,'die_slime',.7)],
 'crimson':[(.4,'blood',.8),(1.0,'blood',.7),(1.7,'spell',.6),(2.2,'blood',.9),(2.9,'windup',.6),(3.4,'swing',.8)],
 'archon':[(.4,'zap',.6),(.7,'teleport',.6),(1.1,'zap',.7),(1.5,'thunder',.6),(2.1,'quake',.9),(2.8,'zap',.8),(3.2,'die_stone',.7),(3.6,'thunder',.7)],
 'lord':[(.4,'void',.7),(1.2,'void',.9),(1.8,'thunder',.6),(2.4,'void',1),(3.0,'quake',.9),(3.6,'thunder',.9)]}
def boss(k):
    d=8.6; y=np.zeros(N(d)+N(.1)); f=R[k]
    place(y,0,S[AMB[k]][:N(4.6)]*np.linspace(.6,1,N(4.6)),.8); place(y,0,pad([f,f*1.5,f*2],4.6,.55,500,1.5)); place(y,2.6,riser(1.9),.5)
    for t in (.5,1.5,2.4,3.1,3.6,4.0): place(y,t,S['heart'],.6)
    for t,n,g in CUE[k]: place(y,t,S[n],g*.8)
    place(y,4.5,braam(f,2.0),.9); place(y,4.5,S['boom'],.8); place(y,4.62,S['roar_'+k],1.35)
    place(y,6.35,braam(f*1.189,2.2),1.0); place(y,6.35,S['boom'],.9); place(y,6.35,choir([f*4,f*4.757,f*6],2.2),.55); place(y,6.4,pulse(2.1,150,f),.6)
    save(k,master(y[:N(d)]))
def intro():
    d=72; y=np.zeros(N(d)+N(5)); A=55
    ch=[(0,9,[110,164.8,220,261.6]),(8.5,9.5,[87.3,130.8,174.6,220]),(17.5,11,[98,146.8,196,246.9]),(28,10.5,[82.4,123.5,164.8,196])]
    for t,l,c in ch: place(y,t,pad(c,l,.5,750,2.5)); place(y,t,pad([c[0]/2],l,.35,300,2))
    r=np.random.default_rng(5)
    mel=[(1,440,1.6),(2.6,523,1.2),(3.8,494,1.2),(5,440,2),(7,392,2),(9.8,349,1.6),(11.4,440,1.6),(13,415,2.4),(18.8,392,1.4),(20.4,494,1.4),(22,587,2),(24.2,523,1.6),(26,466,2),(29,330,1.8),(31,392,1.6),(32.8,370,1.6),(34.6,330,2.6)]
    for t,f,l in mel: place(y,t,shimmer([f],l+1.2,1.003,1.4)*.8,.32); place(y,t,choir([f/2,f/2*1.5],l+.6),.16)
    place(y,0,S['wind'],.0); place(y,0,norm(wind(9.5,sd=88)),.28); place(y,.3,S['bell'],.0)
    place(y,9.5,norm(fn(8,[90,140,70],bw=.5)),.35)
    for t in (9.2,10.6,12.1,13.4,14.8): place(y,t,S['quake'],.4)
    for t in (10,11.7,13,14.2): place(y,t,S['zap'],.18)
    for i in range(7): place(y,18.7+i*.5,S['metal_slam'],.32); place(y,18.7+i*.5,S['shrine'],.18)
    place(y,21.6,norm(fire(6.5,sd=90))*curve([(0,0),(.1,1),(.4,1),(1,.1)],6.5),.4)
    for t in (24.6,25.9,27): place(y,t,S['zap'],.22); place(y,t,S['quake'],.3)
    for i in range(20): place(y,28.9+i*.46,S['step_stone1' if i%2 else 'step_stone2'],.45)
    for t in (31,33,35,36.5): place(y,t,S['souls'],.35)
    # монтаж босів
    L=1.12; bs=['weaver','rooteater','prism','siren','lich','ashsmith','eye','crimson','archon','lord']
    place(y,36.8,riser(1.7),.45); place(y,38.5,pulse(12,214/1.6,55),1.0)
    for i,b in enumerate(bs):
        t=38.5+i*L; place(y,t,S['boom'],.6); place(y,t,braam([55,58.3,55,65.4,61.7,55,58.3,69.3,65.4,41.2][i],1.6),.5); q=S['roar_'+b]; q=q[:N(1.5)] if i<9 else q; q=q.copy(); q[-N(.2):]*=np.linspace(1,0,N(.2)); place(y,t+.03,q,.85)
        for m in (.28,.56,.84): place(y,t+m,thump(130,45,.2),.45)
    place(y,50.3,norm(wind(9.8,sd=89)),.22); place(y,50.5,pad([55,82.4,110],9.6,.35,420,2))
    for t in (51.6,52.7,53.8,54.9,56,57.1,58.2): place(y,t,bell(147,4.2),.95)
    place(y,58.4,riser(1.6),.5)
    for i,(c,h) in enumerate((([110,164.8,220,277.2],554),([98,146.8,196,246.9],587),([130.8,196,261.6,329.6],659),([146.8,220,293.7,370],740))):
        t=60+i*1.4; place(y,t,pad(c,1.6,.7,1500,.08)); place(y,t,S['boom'],.5); place(y,t,choir([c[2],c[3],c[2]*2],1.6),.6); place(y,t,shimmer([h],1.4),.35); 
        for m in (0,.35,.7,1.05): place(y,t+m,thump(110,42,.2),.6)
    for t,n in ((60.1,'cast_staff1'),(61.5,'cast_orb'),(62.9,'cast_bow'),(64.3,'cast_sickle1')): place(y,t,S[n],.6)
    place(y,65.6,S['boom'],.9); place(y,65.6,braam(55,3.2),.7); place(y,65.6,pad([110,164.8,220,277.2,329.6],6.2,.9,1700,.1)); place(y,65.6,choir([220,277.2,329.6,440],5.8),.8); place(y,67.6,bell(196,4),.5)
    save('intro',master(y[:N(d)]))
if __name__=='__main__':
    for k in (sys.argv[1:] or [*R,'intro']): intro() if k=='intro' else boss(k)
