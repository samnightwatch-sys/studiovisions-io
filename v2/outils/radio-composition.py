"""Radio Nightwatch Forces : morceaux originaux, synthétisés ici. Aucun échantillon, aucun droit à payer."""
import numpy as np,subprocess,sys
from scipy.signal import butter,sosfilt,fftconvolve,sosfiltfilt
SR=44100;rng=np.random.default_rng(7)
def hz(m):return 440*2**((m-69)/12)
def filt(x,f,t='low',o=2):return sosfilt(butter(o,np.clip(f,20,SR*.45),t,fs=SR,output='sos'),x)
def saw(f,n,ph=0):
    p=(np.arange(n)*f/SR+ph)%1;y=2*p-1;dt=f/SR            # polyBLEP
    a=p<dt;t=p[a]/dt;y[a]-=2*t-t*t-1;b=p>1-dt;t=(p[b]-1)/dt;y[b]-=t*t+2*t+1;return y
def env(n,a,d,s,r):
    a,d,r=[max(1,int(v*SR)) for v in(a,d,r)];e=np.full(n,s,float);k=min(a,n);e[:k]=np.linspace(0,1,k)
    if n>a:q=min(d,n-a);e[a:a+q]=s+(1-s)*np.exp(-np.linspace(0,5,q))
    k=min(r,n);e[-k:]*=np.linspace(1,0,k)**1.5;return e
def ir(sec,dec,lo=250,hi=6500):
    n=int(sec*SR);x=rng.standard_normal((2,n))*np.exp(-np.arange(n)/SR*dec);x=np.stack([filt(filt(c,hi),lo,'high') for c in x]);return x/np.sqrt((x**2).sum(1,keepdims=True))
class M:
    def __init__(s,bpm,bars):s.b=60/bpm;s.n=int(bars*4*s.b*SR);s.bus={};s.kick=np.ones(s.n)
    def put(s,bus,t,x,g=1,pan=0):
        B=s.bus.setdefault(bus,np.zeros((2,s.n)));i=int(t*s.b*SR);n=len(x);idx=(i+np.arange(n))%s.n   # ce qui dépasse revient au début : la boucle est sans couture
        B[0,idx]+=x*g*np.cos((pan+1)*np.pi/4);B[1,idx]+=x*g*np.sin((pan+1)*np.pi/4)
    def duck(s,ts,dep=.7,rel=.28):
        for t in ts:
            i=int(t*s.b*SR);n=int(rel*SR);idx=(i+np.arange(n))%s.n;s.kick[idx]=np.minimum(s.kick[idx],1-dep*(1-np.linspace(0,1,n)**1.6))
def loopconv(x,h):
    n=x.shape[1];return np.stack([np.real(np.fft.irfft(np.fft.rfft(np.concatenate([c,c]))*np.fft.rfft(k,2*n),2*n))[n:] for c,k in zip(x,h)])
def pad(f,sec,cut,det=.006,v=5,a=.6,r=1.2):
    n=int(sec*SR);y=sum(saw(f*(1+det*(k-(v-1)/2)/v*2),n,rng.random()) for k in range(v))/v;return filt(filt(y,cut),cut*1.4)*env(n,a,.5,.9,r)
def basse(f,sec,cut=500,q=2.5):
    n=int(sec*SR);y=saw(f,n)*.6+np.sign(np.sin(2*np.pi*f*np.arange(n)/SR))*.25;e=np.exp(-np.arange(n)/SR*6);y=filt(y,cut)*(1-e)+filt(y,cut*q)*e;return np.tanh(y*1.6)*env(n,.004,.2,.7,.03)+np.sin(2*np.pi*f/2*np.arange(n)/SR)*.25*env(n,.004,.2,.7,.03)
def kick(p=52,d=.42,cl=.25):
    n=int(d*SR);t=np.arange(n)/SR;f=p+130*np.exp(-t*38);y=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8.5);y[:300]+=rng.standard_normal(300)*np.linspace(cl,0,300);return np.tanh(y*1.5)
def snare(d=.22,tone=190,hp=1400):
    n=int(d*SR);t=np.arange(n)/SR;return filt(rng.standard_normal(n),hp,'high')*np.exp(-t*20)*.55+np.sin(2*np.pi*tone*t)*np.exp(-t*28)*.6
def hat(d=.05):n=int(d*SR);return filt(rng.standard_normal(n),7500,'high')*np.exp(-np.arange(n)/SR*(5/d))*.5
def cloche(f,sec=3,i=2.2,r=3.51):
    n=int(sec*SR);t=np.arange(n)/SR;return np.sin(2*np.pi*f*t+i*np.exp(-t*3)*np.sin(2*np.pi*f*r*t))*np.exp(-t*1.7)*env(n,.003,.1,1,.3)
def rhodes(f,sec):
    n=int(sec*SR);t=np.arange(n)/SR;return (np.sin(2*np.pi*f*t+.9*np.exp(-t*2.5)*np.sin(2*np.pi*f*t))+.18*np.exp(-t*9)*np.sin(2*np.pi*f*14*t))*np.exp(-t*.9)*env(n,.004,.1,1,.2)
def sortie(m,g,rev,nom,hp=28,lufs=-16,dl=None):
    W=np.zeros((2,m.n));D=np.zeros((2,m.n))
    for k,x in m.bus.items():
        gain,send,dk=g[k];y=x*gain*(m.kick if dk else 1);D+=y;W+=y*send
    if dl:
        t,fb,mx=dl;d=int(t*m.b*SR);E=sum(np.roll(np.stack([W[i%2] ,W[(i+1)%2]]),d*i,1)*fb**i for i in range(1,6));D+=E*mx;W+=E*.4
    y=D+loopconv(W,rev);y=np.stack([filt(np.concatenate([c,c]),hp,'high')[m.n:] for c in y]);y/=np.abs(y).max();y=np.tanh(y*1.7)/np.tanh(1.7)
    f='/home/claude/w/radio/'+nom
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',f'loudnorm=I={lufs}:TP=-1.5:LRA=11','-ar','44100','-c:a','libmp3lame','-b:a','128k',f+'.mp3'],input=y.T.astype('<f4').tobytes(),check=True);print(nom,round(m.n/SR,1),'s')
# 1. VEILLE DE NUIT : synthwave lente
def veille():
    m=M(86,32);CH=[(45,[57,60,64,71]),(41,[57,60,65,69]),(48,[55,60,64,67]),(43,[55,59,62,69])]
    for r in range(4):
        for i,(b,c) in enumerate(CH):
            for half in(0,1):
                t0=(r*8+i*2+half)*4
                if not half:
                    for q in c:m.put('pad',t0,pad(hz(q),8*m.b+.8,900+700*np.sin(r/3*np.pi/2)),.5,rng.uniform(-.7,.7))
                if r>0 or i>1:
                    for k in range(8):m.put('bass',t0+k*.5,basse(hz(b-12 if k%4!=3 else b),m.b*.42,420+130*r),.9)
                if r>0:
                    A=(c+[c[0]+12])*4
                    for k in range(16):
                        x=saw(hz(A[(k*3)%5]+12),int(.2*SR));m.put('arp',t0+k*.25,filt(x,1300+1700*(.5+.5*np.sin((t0+k*.25)/64*2*np.pi)))*env(len(x),.003,.12,.15,.05),.35,.6*np.sin(k))
                if r>=1:
                    ks=[0,2] if not half else [0,2,3.5];[m.put('kick',t0+k,kick(48),1) for k in ks];m.duck([t0+k for k in ks],.55)
                    for k in(1,3):m.put('snare',t0+k,snare(.3,175),.9)
                    for k in range(8):m.put('hat',t0+k*.5,hat(.045 if k%2 else .09),.5,.25)
        MEL=[(0,76,3),(3,74,1),(4,72,4),(8,69,3),(11,72,1),(12,74,4),(16,76,3),(19,79,1),(20,76,4),(24,74,6)]
        if r in(2,3):
            for t,n,d in MEL:
                L=int(d*m.b*SR);v=np.sin(2*np.pi*5*np.arange(L)/SR)*.004*np.minimum(1,np.arange(L)/SR);p=np.cumsum(hz(n)*(1+v))/SR;y=2*(p%1)-1;y=filt(y+.7*(2*((p*1.004)%1)-1),2600)*env(L,.03,.3,.75,.25);m.put('lead',r*32+t,y,.32)
    sortie(m,dict(pad=(.55,.5,1),bass=(.55,0,1),arp=(.55,.5,1),kick=(.8,0,0),snare=(.42,.6,0),hat=(.22,.1,0),lead=(.55,.6,1)),ir(2.6,2.3)*.6,'veille-de-nuit',dl=(.75,.45,.35))
# 2. CAP NORD : nappes, cloches, pas de batterie
def cap():
    m=M(60,24)
    CH=[[38,57,62,65,72],[34,53,58,65,69],[41,55,60,64,69],[36,55,60,67,71],[38,57,62,65,74],[34,58,62,65,77]]
    for i,c in enumerate(CH):
        for q in c:m.put('pad',i*16,pad(hz(q),19,520+240*np.sin(i*1.3),.009,7,4,6),.6 if q>45 else .9,rng.uniform(-.8,.8))
        for k in range(7):
            t=i*16+rng.integers(0,30)*.5;q=rng.choice(c[1:])+12*rng.integers(1,3);m.put('bell',t,cloche(hz(q),4.5,1.1),rng.uniform(.2,.6),rng.uniform(-.8,.8))
    n=m.n;w=filt(filt(rng.standard_normal(n+SR),900),200,'high');f=np.linspace(0,1,SR);w[:SR]=w[:SR]*f+w[n:]*(1-f);w=w[:n]*(.55+.45*np.sin(2*np.pi*np.arange(n)/n*5));m.bus['vent']=np.stack([w,np.roll(w,3000)])
    sortie(m,dict(pad=(.6,.8,0),bell=(.16,1.3,0),vent=(.10,.3,0)),ir(6,.85,180,5200)*.8,'cap-nord',lufs=-18,dl=(1.5,.5,.4))
# 3. GARAGE 2030 : techno sèche
def garage():
    m=M(124,48);R=[33,33,33,36,33,33,31,33]
    for b in range(48):
        s=b//8;on=s not in(3,) 
        if on:
            for k in range(4):m.put('kick',b*4+k,kick(47,.34,.5),1)
            m.duck([b*4+k for k in range(4)],.75,.24)
        if s>0:
            for k in range(4):m.put('hat',b*4+k+.5,hat(.11),.8,.1)
            for k in range(16):m.put('hat',b*4+k*.25,hat(.03),.18+.2*rng.random(),-.35)
        if s>1 and on:[m.put('clap',b*4+k,snare(.16,320,1900),.8) for k in(1,3)]
        for k in range(16):
            if (k*5+b)%16 in(0,3,6,8,11,14):
                L=int(m.b*.23*SR);cut=280+1900*(.5-.5*np.cos(2*np.pi*(b*16+k)/(16*16)));x=saw(hz(R[(b*3+k)%8]+(12 if k%7==0 else 0)),L);e=np.exp(-np.arange(L)/SR*16);y=filt(x,cut*.5)*(1-e)+filt(x,cut*1.6)*e;m.put('acid',b*4+k*.25,np.tanh(y*2.4)*env(L,.003,.1,.6,.02),.8)
        if b%4==0 and s>=2:
            for q in(57,60,64,67):x=pad(hz(q),.32,2300,.01,5,.004,.2);m.put('stab',b*4+(1.5 if b%8 else .75),x,.5,rng.uniform(-.5,.5))
        if b%8==0:
            L=int(16*m.b*SR);x=rng.standard_normal(L)*np.linspace(0,1,L)**3
            if b%16==8:m.put('riz',b*4+16,filt(x,2600,'high'),.10)
        if s>=3 and b%2==0:
            for q in(45,52,57):m.put('pad',b*4,pad(hz(q),8*m.b+.4,700,.01,5,.5,.6),.4,rng.uniform(-.6,.6))
    sortie(m,dict(kick=(1,0,0),hat=(.26,.08,0),clap=(.34,.35,0),acid=(.42,.18,1),stab=(.42,.9,1),riz=(.6,.4,0),**{'pad':(.42,.5,1)}),ir(1.9,3.2)*.5,'garage-2030',lufs=-15,dl=(.75,.5,.5))
# 4. SOUS-SOL : trip-hop, piano électrique, craquements
def soussol():
    m=M(76,24);CH=[(38,[53,57,60,64]),(43,[53,59,62,64]),(36,[52,55,59,62]),(33,[52,55,60,61])]
    for b in range(24):
        r,c=CH[b%4];s=b//4
        for q in c:m.put('ep',b*4+.02*rng.random(),rhodes(hz(q),4*m.b),.45,rng.uniform(-.4,.4));m.put('ep',b*4+2.67,rhodes(hz(q),1.4*m.b),.25,rng.uniform(-.4,.4))
        for t,n,d in((0,r,1.2),(1.67,r,.5),(2.5,r+7,.4),(3.33,r+10,.5)):
            L=int(d*m.b*SR);y=np.sin(2*np.pi*hz(n)*np.arange(L)/SR)+.25*np.sin(4*np.pi*hz(n)*np.arange(L)/SR);m.put('bass',b*4+t,np.tanh(y*1.3)*env(L,.008,.2,.8,.06),.9)
        if s>0:
            ks=(0,1.67,2.33) if b%2 else (0,2.67);[m.put('kick',b*4+k,kick(50,.36,.3),1) for k in ks];m.duck([b*4+k for k in ks],.4)
            for k in(1,3):m.put('snare',b*4+k+.03,filt(snare(.26,165,900),5200),1)
            for k in range(8):m.put('hat',b*4+k*.5+(.17 if k%2 else 0),filt(hat(.05),9000),.5,.3)
        if s in(2,3,5):
            for k in range(3):q=rng.choice([69,72,74,76,79,81]);m.put('bell',b*4+rng.integers(0,12)/3,cloche(hz(q),2,.8,2),.5,rng.uniform(-.7,.7))
    n=m.n;v=np.zeros(n);i=rng.integers(0,n,int(n/SR*9));v[i]=rng.uniform(-1,1,len(i));v=filt(v,3800)*6+filt(rng.standard_normal(n),5000)*.012;m.bus['vinyle']=np.stack([v,np.roll(v,400)])
    sortie(m,dict(ep=(.42,.4,1),bass=(.62,0,1),kick=(.85,0,0),snare=(.5,.3,0),hat=(.2,.05,0),bell=(.14,1.2,0),vinyle=(.35,0,0)),ir(2.2,2.6,300,4200)*.5,'sous-sol',dl=(1.5,.4,.3))
# LE SERMENT : trois couches de 16 s, même tempo, ouvertes une à une par les réponses
def serment():
    for nom in('drone','coeur','choeur'):
        m=M(60,4)
        if nom=='drone':
            for q in(26,38,45):m.put('a',0,np.tile(pad(hz(q),16.0,260+q*3,.012,7,.01,.01),1),.7,rng.uniform(-.5,.5))
            w=filt(filt(rng.standard_normal(m.n+SR),420),90,'high');f=np.linspace(0,1,SR);w[:SR]=w[:SR]*f+w[m.n:]*(1-f);m.bus['v']=np.stack([w[:m.n],np.roll(w[:m.n],2500)]);sortie(m,dict(a=(.7,.6,0),v=(.25,.3,0)),ir(4,1.2,60,2400)*.7,'serment-drone',lufs=-20)
        if nom=='coeur':
            for b in range(4):
                for t,g in((0,1),(.35,.55),(2,.9),(2.35,.5),(3.5,.35 if b<3 else .8)):
                    k=kick(38,.9,.12);k=k+np.pad(filt(rng.standard_normal(int(.25*SR)),420)*np.exp(-np.arange(int(.25*SR))/SR*18)*.5,(0,len(k)-int(.25*SR)));m.put('t',b*4+t,k,g,.15*(-1)**b)
            sortie(m,dict(t=(1,.5,0)),ir(3.2,1.7,50,2600)*.55,'serment-coeur',lufs=-18)
        if nom=='choeur':
            for i,c in enumerate(([50,57,62,65],[46,58,62,65],[53,57,60,69],[48,55,64,67])):
                for q in c:
                    L=int(5*SR);y=sum(saw(hz(q)*(1+.005*k),L,rng.random()) for k in(-2,-1,0,1,2))/5;o=sum(sosfilt(butter(2,[f*.88,f*1.12],'band',fs=SR,output='sos'),y)*a for f,a in((430,1),(820,.8),(2500,.35)));m.put('c',i*4,o*env(L,.7,.4,.9,1.1),1,rng.uniform(-.8,.8));m.put('s',i*4,pad(hz(q+12),5,1900,.008,5,.8,1.1),.3,rng.uniform(-.8,.8))
            sortie(m,dict(c=(1,.8,0),s=(.35,.7,0)),ir(4.5,1.1,120,5200)*.7,'serment-choeur',lufs=-18)
for f in (sys.argv[1:] or ['veille','cap','garage','soussol','serment']):globals()[f]()
