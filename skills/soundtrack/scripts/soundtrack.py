"""Soundtrack engine: recorded Apple Loops + tuned sound effects, on the picture's beat grid.
CLI:  python3 soundtrack.py [bpm] [word]    lists loop families with their real tempo and key; loops within 15% of bpm are listed, they can be stretched"""
import glob,os,re,struct,subprocess,sys
import numpy as np
SR=48000;LOOPS="/Library/Audio/Apple Loops/Apple/";rng=np.random.default_rng(7)

# ---------- catalogue ----------
def info(f):
    b=open(f,"rb").read();sr=struct.unpack(">d",b[20:28])[0];p=b.find(b"pakt");i=b.find(b"beat count\0");n=re.match(rb"\d+",b[i+11:i+16]) if i>0 else None
    if p<0 or not n:return None
    n=int(n.group());sec=struct.unpack(">q",b[p+20:p+28])[0]/sr
    def tag(k):
        i=b.find(k+b"\0");return b[i+len(k)+1:i+len(k)+9].split(b"\0")[0].decode("latin1") if i>0 else ""
    kt=tag(b"key type");return dict(name=os.path.basename(f)[:-4],beats=n,bpm=round(n*60/sec,1) if sec>0 else 0,key=tag(b"key signature")+({"minor":"m"}.get(kt,"")))
def catalogue(bpm=None,*words):
    fam={}
    for f in sorted(glob.glob(LOOPS+"**/*.caf",recursive=True)):
        d=info(f)
        if d and (bpm is None or abs(d["bpm"]/bpm-1)<.15) and (not words or any(w.lower() in f.lower() for w in words)):fam.setdefault((os.path.basename(os.path.dirname(f))," ".join(d["name"].split()[:2]),d["bpm"]),[]).append(f"{d['name']} [{d['beats']}t {d['key'] or '-'}]")
    if not words:                                          # too long to read: first the families, then ask for a few of them by name
        G={}
        for (g,n,t),v in fam.items():G.setdefault(g,set()).add(n)
        for g,v in G.items():print(f"{g}: "+", ".join(sorted(v)))
        return
    for (g,n,t),v in fam.items():print(f"{t:g} | {g} | "+", ".join(v))

# ---------- tools ----------
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda n:440*2**((n-69)/12)
db=lambda x:10**(x/20)
def ff(args,data=None):
    r=subprocess.run(["ffmpeg","-hide_banner",*args],input=data,capture_output=True);assert r.returncode==0,r.stderr.decode()[-600:];return r
def raw(x):return ["-f","f32le","-ar",str(SR),"-ac","2","-i","-"],x.astype("<f4").tobytes()
def lufs(x):
    a,d=raw(x);return float(ff([*a,"-af","ebur128","-f","null","-"],d).stderr.decode().split("I:")[-1].split()[0])
def filt(x,lo=0,hi=0):
    X=np.fft.rfft(x,axis=0);f=np.fft.rfftfreq(len(x),1/SR)[:,None]
    if hi:X/=1+(f/hi)**4
    if lo:X*=1-1/(1+(f/lo)**4)
    return np.fft.irfft(X,len(x),axis=0)
def verb(x,t,seed=3):
    n=int(t*SR*1.6);r=np.random.default_rng(seed).normal(size=(n,2))*np.exp(-np.arange(n)/SR*6.9/t)[:,None];r=filt(r,250,5200);r/=np.sqrt((r**2).sum(0))
    m=len(x)+n;return np.fft.irfft(np.fft.rfft(x,m,axis=0)*np.fft.rfft(r,m,axis=0),m,axis=0)[:len(x)]

def loops(name):
    fs=glob.glob(LOOPS+"**/"+glob.escape(name)+".caf",recursive=True);assert fs,"loop not found: "+name;return fs[0]
def load(path,st=0):
    """any audio file as (samples,2). st: semitones (changes speed too: warp() puts the time back)"""
    x=np.frombuffer(ff(["-v","error","-i",path,"-ac","2","-ar",str(SR),"-f","f32le","-"]).stdout,"<f4").reshape(-1,2).astype(float)
    if st:n=int(len(x)/2**(st/12));i=np.arange(n)*2**(st/12);x=np.stack([np.interp(i,np.arange(len(x)),x[:,c]) for c in(0,1)],1)
    return x
def warp(x,pos,n=2048):
    """time stretch (WSOLA): output sample i sounds like x around pos[i]; pitch is kept, tempo may change all the time. x loops."""
    h=n//2;L=len(x);m=x.mean(1);w=np.hanning(n+1)[:n,None];N=len(pos);o=np.zeros((N+2*n,2));q=4;R=n//4;cont=None
    for k in range(0,N,h):
        p=int(pos[k])
        if cont is not None:
            a=m[np.arange(cont,cont+h,q)%L];b=m[np.arange(p-R,p+R+h,q)%L];c=np.correlate(b,a,"valid");e=np.sqrt(np.convolve(b*b,np.ones(len(a)),"valid"))+1e-6;p=p-R+int(np.argmax(c/e))*q
        o[k:k+n]+=x[np.arange(p,p+n)%L]*w;cont=p+h
    return o[:N]

# ---------- tuned sounds (peak about 1); n is a MIDI note, so they sit in the key ----------
def plink(n,d=.5):t=T(d);f=hz(n);return np.sin(2*np.pi*np.cumsum(f*(1+.10*(1-np.exp(-t*38))))/SR)*np.exp(-t*13)*np.minimum(1,t*900)+.25*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*30)*np.minimum(1,t*900)
def boom(n,d=1.4):t=T(d);return np.sin(2*np.pi*np.cumsum(hz(n)*(1+2.2*np.exp(-t*22)))/SR)*np.exp(-t*3.4)*np.minimum(1,t*500)
def glass(n,d=2.6):t=T(d);return sum(a*np.sin(2*np.pi*hz(n)*r*t+r)*np.exp(-t*k) for r,a,k in[(1,1,1.7),(2,.35,2.6),(2.76,.3,3.4),(5.4,.14,6)])*np.minimum(1,t*700)
def noise(d,lo,hi,decay):t=T(d);x=filt(rng.normal(size=(len(t),2)),lo,hi);return x/np.abs(x).max()*(np.exp(-t*decay)*np.minimum(1,t*600))[:,None]
def sweep(d,up=True):
    t=T(d);u=np.linspace(0,1,len(t));x=0
    for i in range(8):c=(i+.5)/8;x=x+filt(rng.normal(size=(len(t),2)),180*2**(i*.7),180*2**(i*.7+1))*np.exp(-((u-(c if up else 1-c))*6.4)**2)[:,None]
    return x/np.abs(x).max()*np.sin(np.pi*u)[:,None]
# ---------- sounds born from a material. Every call differs a little, so a repeated gesture never sounds copied ----------
st2=lambda x:x if x.ndim==2 else x[:,None]*np.ones(2)
nrm=lambda x:x/(np.abs(x).max()+1e-9)
def lay(*L):
    """layers: (sound, delay s, gain dB)"""
    n=max(int(t*SR)+len(x) for x,t,_ in L);o=np.zeros((n,2))
    for x,t,g in L:i=int(t*SR);o[i:i+len(x)]+=st2(x)*db(g)
    return nrm(o)
def modal(f,partials,d):t=T(d);return sum(a*np.sin(2*np.pi*f*r*rng.uniform(.985,1.015)*t+rng.uniform(0,1))*np.exp(-t*k) for r,a,k in partials)*np.minimum(1,t*1500)
#            base Hz, partials (ratio, level, decay), contact noise (low, high, decay), body thump dB
MATTER={"wood":(210,[(1,1,34),(2.57,.6,48),(4.9,.35,70),(7.1,.15,90)],(900,5200,190),-9),"fruit":(118,[(1,1,30),(1.9,.45,44),(3.1,.18,70)],(250,1900,130),-3),"stone":(520,[(1,1,60),(2.3,.8,80),(4.1,.5,95),(6.8,.3,130)],(1800,9000,260),-12),
"glass":(1450,[(1,1,7),(2.31,.6,10),(3.9,.4,15),(5.8,.25,22)],(4000,14000,400),-30),"metal":(640,[(1,1,5),(1.51,.7,6),(2.76,.6,8),(4.07,.4,11),(5.4,.3,14),(8.9,.2,20)],(2500,12000,240),-18),"plastic":(760,[(1,1,75),(1.83,.7,95),(3.4,.4,130)],(1500,8000,320),-16),
"paper":(300,[(1,.15,60)],(1200,11000,42),-30),"clay":(330,[(1,1,24),(2.12,.5,34),(3.3,.35,50)],(700,4200,170),-8),"type":(88,[(1,1,20),(2.2,.6,32),(4.3,.4,52),(6.7,.22,70)],(500,5200,110),-2)}
def hit(mat="wood",size=1,force=1):
    """something of this matter is struck. size: 1 = palm of the hand, bigger = lower and longer; force: 0-1, softer = duller"""
    f,P,(lo,hi,dc),th=MATTER[mat];z=size**.6;j=rng.uniform(.96,1.04)
    return lay((modal(f*j/z,[(r,a*rng.uniform(.75,1.2)*(force if r>2 else 1),k/z) for r,a,k in P],.9*z+.2),0,0),(noise(.12*z,lo,hi*(.4+.6*force),dc/z),0,-8+4*force),(boom(31+rng.uniform(-.6,.6)-4*np.log2(z),.5*z),0,th+6*(force-1)))
def roll(d,mat="wood",speed=None):
    """rolls for d seconds; speed: [(0-1, 0-1)] how fast along the way"""
    t=T(d);u=t/d;v=np.interp(u,*zip(*(speed or[(0,.3),(1,1)])));ph=np.cumsum(3+13*v)/SR;f=MATTER[mat][0]
    x=filt(rng.normal(size=(len(t),2)),f*.5,f*7);return nrm(x*(v*(.35+.65*np.abs(np.sin(np.pi*ph))**3)*np.minimum(1,t*40)*np.minimum(1,(d-t)*60))[:,None])
def whoosh(d,peak=.6,lo=250,hi=3800,turn=0):
    """air moved by a gesture: loudest at peak (0-1). turn: -1 to 1, travels right to left or left to right"""
    t=T(d);u=t/d;e=np.where(u<peak,(u/peak)**2.4,((1-u)/(1-peak))**1.6);c=lo*(hi/lo)**e;x=np.zeros((len(t),2));bands=np.geomspace(lo,hi,7)
    for b in bands:x+=filt(rng.normal(size=(len(t),2)),b*.7,b*1.4)*np.exp(-(np.log2(c/b)*1.1)**2)[:,None]
    p=turn*(u*2-1);return nrm(x*e[:,None]*np.stack([np.sqrt((1-p)/2),np.sqrt((1+p)/2)],1))
def squish(d=.5):
    t=T(d);x=filt(rng.normal(size=(len(t),2)),180,2600);g=np.interp(t,np.linspace(0,d,int(d*46)),rng.random(int(d*46))**2.2);f=95*(1-.45*t/d);return nrm(x*(g*np.exp(-t*4.5/d*.6))[:,None]*3+st2(np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7))*.5)
def cork(n=60):t=T(.22);f=hz(n)*(.62+.9*np.minimum(1,t*28));return lay((np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*30)*np.minimum(1,t*900),.0,0),(noise(.05,900,7000,190),0,-9),(noise(.35,600,5200,16),.015,-25))
def slide(d,n0,n1):t=T(d);return np.sin(2*np.pi*np.cumsum(hz(np.linspace(n0,n1,len(t))))/SR)*np.sin(np.pi*np.minimum(1,t/d))**.5
def riser(d,n=48):
    t=T(d);u=t/d;x=sum(np.sin(2*np.pi*np.cumsum(hz(n+k+12*u**1.6)*(1+.004*np.sin(2*np.pi*5*t+k)))/SR+k) for k in(0,7,12.08,19));return nrm(nrm(st2(x))*.55+nrm(filt(rng.normal(size=(len(t),2)),900,9000))*.5)*(u**2.6)[:,None]
def key(force=1):return lay((hit("plastic",.8,force),0,0),(noise(.03,2500,9000,300),.0,-10),(hit("plastic",.6,.4),.045+rng.uniform(0,.02),-13))
def tick(n=84):return lay((plink(n,.08),0,-3),(noise(.012,3000,12000,500),0,-6))
def room(d,lo=80,hi=900):x=filt(rng.normal(size=(int(d*SR),2)),lo,hi);n=min(len(x)//3,SR//2);x[:n]*=np.linspace(0,1,n)[:,None];x[-n:]*=np.linspace(1,0,n)[:,None];return nrm(x)
def cuts(name,st=0):
    """splits a recorded loop into its single strokes: a real conga, clap or brass stab to place where you want. Returns a list, loudest first."""
    x=load(loops(name),st);h=SR//200;e=np.sqrt((x[:len(x)//h*h]**2).mean(1).reshape(-1,h).mean(1));d=np.maximum(0,np.diff(np.log(e+1e-3),prepend=-7));on=[i for i in range(1,len(d)-1) if d[i]>.55 and d[i]==d[max(0,i-8):i+9].max()];on.append(len(e));O=[]
    for a,b in zip(on,on[1:]):y=x[max(0,a*h-60):b*h].copy();q=min(len(y),400);y[-q:]*=np.linspace(1,0,q)[:,None];O.append(y)
    return [nrm(y) for y in sorted(O,key=lambda y:-np.abs(y).max()) if len(y)>1500]
def tail(d,x):n=int(d*SR);y=x[:n].copy();q=min(len(y),n)//3;y[-q:]*=np.linspace(1,0,q)[:,None]**1.5;return y

PC={"C":0,"C#":1,"Db":1,"D":2,"Eb":3,"D#":3,"E":4,"F":5,"F#":6,"Gb":6,"G":7,"Ab":8,"G#":8,"A":9,"Bb":10,"B":11,"Bc":11}
def scale_of(k,st=0):
    if not k:return None
    minor=k.endswith("m");r=PC.get(k.rstrip("m"));return None if r is None else frozenset((r+st+i)%12 for i in((0,2,3,5,7,8,10) if minor else(0,2,4,5,7,9,11)))
class Mix:
    def __init__(s,dur,bpm,hits=(),silences=(),energy=None,ramp=None):
        """bpm: a number, or [(second, bpm)] for a tempo that moves. hits: seconds where the picture strikes.
        silences: (from,to) quiet on purpose. energy: [(second, 1-5)], the score written before any sound: it drives the level of the music and is checked at the end.
        ramp: the film's FILM.ramp, [(film second, story second)]. Every other time you give is then in story seconds, like in film.js; only dur is in film seconds."""
        s.r=(lambda t:float(np.interp(t,[b for _,b in ramp],[a for a,_ in ramp]))) if ramp else float
        R=lambda pts:[(s.r(t),v) for t,v in pts];energy=energy and R(energy);hits=map(s.r,hits);silences=[(s.r(a),s.r(b)) for a,b in silences];bpm=R(bpm) if isinstance(bpm,(list,tuple)) else bpm
        s.dur,s.hits,s.silences,s.energy=dur,list(hits),list(silences),energy;s.N=int(dur*SR);s.time=np.arange(s.N)/SR;s.parts=[];s.f=np.zeros((s.N,2));s.holes=[];s.keys=[];s.used=[]
        s.bpm=np.interp(s.time,*zip(*bpm)) if isinstance(bpm,(list,tuple)) else np.full(s.N,float(bpm));s.beats=np.concatenate([[0],np.cumsum(s.bpm/60/SR)])[:-1]
    def at(s,beat):"second at which this beat falls";return float(np.interp(beat,s.beats,s.time))
    def curve(s,pts):return np.interp(s.time,*zip(*pts))
    def stop(s,a,b):"the music is cut at a and comes back at b; its room keeps ringing";a,b=s.r(a),s.r(b);s.holes.append((a,b));s.silences.append((a,b))
    def part(s,name,level,play,role="chords",pan=0,cut=None,gain=None,room=None,fade=(.01,.35),key=0,start=0):
        """level: LUFS. play: [(from,to)]. role: drums|bass|chords. cut: [(t,Hz)] low-pass automation. gain: [(t,dB)].
        key: semitones up or down. start: the second where the loop's first beat lands (put it on a hit). Any tempo: the loop is stretched to follow the film."""
        play=[(s.r(a),s.r(b)) for a,b in play];start=s.r(start);cut=cut and [(s.r(t),v) for t,v in cut];gain=gain and [(s.r(t),v) for t,v in gain]
        f=loops(name);d=info(f);x=load(f,key);L=len(x);n=d["beats"];b0=np.interp(start,s.time,s.beats);ratio=(L*2**(key/12)/SR*np.median(s.bpm)/60)/n
        k=min((.5,1,2),key=lambda k:abs(np.log(ratio/k)));n*=k;ratio/=k      # a 65 BPM loop also fits 130: count it in double or half time
        if abs(ratio-1)>.2:print(f"{name}: recorded at {d['bpm']} BPM, stretched by {abs(1/ratio-1)*100:.0f}%: listen for artefacts")
        if d["key"]:s.keys.append((name,d["key"],key))
        s.used.append(name);x=x*db(level-lufs(np.tile(x,(max(1,int(np.ceil(4*SR/L))),1))))
        if role=="chords":x=filt(x,140)                       # leave the low end to bass and kick
        pos=(s.beats-b0)/n*L
        y=x[np.floor(pos).astype(int)%L] if abs(ratio-1)<2e-3 and np.ptp(s.bpm)<1e-6 and not key else warp(x,pos,512 if role=="drums" else 2048)
        e=np.zeros(s.N)
        for a,b in play:e=np.maximum(e,np.clip((s.time-a)/fade[0]+1e-9,0,1)*np.clip((b-s.time)/fade[1],0,1))
        for a,b in s.holes:e*=1-np.clip((s.time-a)/.012,0,1)*np.clip((b-s.time)/.004,0,1)
        if cut:
            c=np.interp(s.time,[t for t,_ in cut],np.log2([h for _,h in cut]));c=np.clip(c,8,14);z=np.zeros_like(y)
            for b in np.arange(8,14.01,.5):
                w=np.clip(1-np.abs(c-b)/.5,0,1)
                if w.any():z+=(y if b==14 else filt(y,0,2**b))*w[:,None]
            y=z
        if gain:e=e*db(s.curve(gain))
        if s.energy:e=e*db(np.interp(s.curve(s.energy),[1,2,3,4,5],[-13,-9,-5.5,-2.5,0]))
        y=y*e[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
        s.parts.append((role,y,{"drums":.10,"bass":.04,"chords":.28}[role] if room is None else room))
    def fx(s,x,t,level,pan=0):
        """level: peak dB."""
        i=int(round(s.r(t)*SR));x=st2(x);k=max(0,-i);x=x[k:];i=max(0,i);x=x[:max(0,s.N-i)]*db(level)*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414;s.f[i:i+len(x)]+=x
    def write(s,path,target=-14.5,end_fade=.7):
        drums=sum((y for r,y,_ in s.parts if r=="drums"),np.zeros((s.N,2)));k=np.abs(filt(drums,0,110)).max(1)
        if k.max()>0:                                          # the kick pushes bass and chords down a little: they breathe together
            w=int(.012*SR);k=np.convolve(k,np.ones(w)/w,"same");k=k/k.max();r=np.exp(-1/(.09*SR));B=48;kk=k[::B];o=np.zeros_like(kk);v=0;rr=r**B
            for i,a in enumerate(kk):v=max(a,v*rr);o[i]=v
            side=db(-3.5*np.interp(np.arange(s.N),np.arange(len(o))*B,o))
        else:side=np.ones(s.N)
        z=np.zeros((s.N,2));mus=sum((y*(side[:,None] if r!="drums" else 1) for r,y,_ in s.parts),z);wet=sum((y*g for r,y,g in s.parts),z)
        mus=mus+verb(wet,1.1)
        for t in s.hits:                                       # room for each impact
            i=int(t*SR);e=np.exp(-T(.35)*11)[:max(0,s.N-i)];mus[i:i+len(e)]*=(1-.35*e)[:,None]
        m=filt(mus+s.f+verb(s.f,1.4,5)*.22,28);q=int(end_fade*SR);m[-q:]*=np.linspace(1,0,q)[:,None]**1.5
        m=m*db(-14.5-lufs(m));a,d=raw(m)
        r=ff(["-v","error",*a,"-af","acompressor=threshold=-12dB:ratio=1.5:attack=25:release=180","-f","f32le","-"],d);m=np.frombuffer(r.stdout,"<f4").reshape(-1,2)
        for _ in range(3):                                     # the limiter eats some level: aim again
            a,d=raw(m*db(target-lufs(m)));m=np.frombuffer(ff(["-v","error",*a,"-af",f"aresample={SR*4},alimiter=limit=0.75:level=0:attack=3:release=80,aresample={SR}","-f","f32le","-"],d).stdout,"<f4").reshape(-1,2)
        a,d=raw(m);ff(["-v","error","-y",*a,"-t",str(s.dur),"-c:a","aac","-b:a","256k",path],d)
        open(os.path.splitext(path)[0]+".sources.txt","w").write("\n".join(["Apple Loops (GarageBand / Logic Pro content, https://support.apple.com/en-us/102034):",*sorted(set(s.used)),"Everything else: synthesised by soundtrack.py"])+"\n")
        return s.check(path)
    def check(s,path):
        x=np.frombuffer(ff(["-v","error","-i",path,"-ac","2","-ar",str(SR),"-f","f32le","-"]).stdout,"<f4").reshape(-1,2)
        w=SR//2;L=np.array([20*np.log10(np.sqrt((x[i:i+w]**2).mean())+1e-6) for i in range(0,s.N-w+1,w//2)]);t=np.arange(len(L))*.25;bad=[]
        quiet=lambda u:any(a-.5<=u<=b+.01 for a,b in s.silences) or u>s.dur-2
        want=lambda u:np.interp(u,*zip(*s.energy)) if s.energy else 3
        for i in range(2,len(L)):
            if L[i]-min(L[i-2],np.median(L[max(0,i-8):i+9]))<-6 and not quiet(t[i]) and want(t[i]+.25)>=want(t[i]-.5)-.7:bad.append(f"hole at {t[i]:.2f}s ({L[i]-L[i-2]:.0f} dB)")
        A=x-0;I=lufs(x);pk=max(float(v) for v in re.findall(r"Peak:\s+(-?[\d.]+)",ff(["-i",path,"-af","ebur128=peak=true:framelog=quiet","-f","null","-"]).stderr.decode()));p=lambda lo,hi:10*np.log10(((filt(x,lo,hi) if hi else filt(x,lo))**2).mean()/(x**2).mean()+1e-9);sp=(p(0,150),p(150,2500),p(2500,0))
        if pk>-.8:bad.append(f"peak {pk:.1f} dB")
        if abs(I+14.5)>1.5:bad.append(f"loudness {I}")
        if sp[0]>-1.2:bad.append(f"too much low end ({sp[0]:.1f} dB of the total)")
        if sp[2]<-24:bad.append("dull: almost nothing above 2.5 kHz")
        live=L[t<s.dur-1];con=np.percentile(live,92)-np.percentile(live,15)
        if con<7:bad.append(f"flat: peak and calm passages are only {con:.1f} dB apart")
        if s.energy:
            E=np.array([want(u+.25) for u in t[t<s.dur-1]]);cc=np.corrcoef(E,np.clip(live,-45,0))[0,1] if np.ptp(E)>0 else 1
            if cc<.6:bad.append(f"does not follow the energy score (correlation {cc:.2f})")
        h=SR//400;m=np.abs(filt(x,60)).max(1);env=m[:len(m)//h*h].reshape(-1,h).max(1);off=[]                       # is there an attack where the picture strikes?
        for u in s.hits:
            c=int(u*400);r=range(max(4,c-40),min(len(env)-8,c+40));g=[env[i:i+6].max()/(env[max(0,i-14):i-1].max()+1e-4) for i in r];near=[(v,i) for v,i in zip(g,r) if abs(i-c)<=8];v,i=max(near) if near else(0,c)
            if v<1.25:bad.append(f"no attack heard at {u:.2f}s")
            else:
                j=i+int(np.argmax(np.diff(env[i-2:i+8])))-1;off.append(abs(j-c)*2.5)
        fam=lambda n:" ".join(n.split()[:2]);ks={}
        for n,k,q in s.keys:ks.setdefault(fam(n),set()).add((k,q))
        ref=None
        for f,v in ks.items():
            S=[scale_of(k,q) for k,q in v];S=[a for a in S if a]
            if ref and S and max(len(a&b) for a in S for b in ref[1])<6:bad.append(f"{f} and {ref[0]} are in different keys")
            ref=ref or((f,S) if S else None)
        print(f"{os.path.basename(path)}: {I} LUFS, peak {pk:.1f} dB, contrast {con:.1f} dB, low/mid/high {sp[0]:.0f}/{sp[1]:.0f}/{sp[2]:.0f} dB, {len(off)}/{len(s.hits)} hits heard, worst {max(off) if off else 0:.0f} ms off | "+("OK" if not bad else "FIX: "+"; ".join(bad)))
        print("  loudness each second: "+" ".join(f"{L[(t>=u)&(t<u+1)].max():.0f}" for u in range(int(s.dur)) if ((t>=u)&(t<u+1)).any()));return bad
if __name__=="__main__":catalogue(float(sys.argv[1]) if len(sys.argv)>1 else None,*sys.argv[2:])
