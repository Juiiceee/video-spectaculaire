"""Soundtrack engine: recorded Apple Loops + tuned sound effects, on the picture's beat grid.
CLI:  python3 soundtrack.py [bpm] [word]    lists loop families with their real tempo and key"""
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
def catalogue(bpm=None,word=""):
    fam={}
    for f in sorted(glob.glob(LOOPS+"**/*.caf",recursive=True)):
        d=info(f)
        if d and (bpm is None or abs(d["bpm"]-bpm)<.6) and word.lower() in (f.lower()):fam.setdefault((os.path.basename(os.path.dirname(f))," ".join(d["name"].split()[:2]),d["bpm"]),[]).append(f"{d['name']} [{d['beats']}t {d['key'] or '-'}]")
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

# ---------- sound effects (mono or stereo, peak about 1); n is a MIDI note, so they sit in the key ----------
def plink(n,d=.5):t=T(d);f=hz(n);return np.sin(2*np.pi*np.cumsum(f*(1+.10*(1-np.exp(-t*38))))/SR)*np.exp(-t*13)*np.minimum(1,t*900)+.25*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*30)*np.minimum(1,t*900)
def boom(n,d=1.4):t=T(d);return np.sin(2*np.pi*np.cumsum(hz(n)*(1+2.2*np.exp(-t*22)))/SR)*np.exp(-t*3.4)*np.minimum(1,t*500)
def glass(n,d=2.6):t=T(d);return sum(a*np.sin(2*np.pi*hz(n)*r*t+r)*np.exp(-t*k) for r,a,k in[(1,1,1.7),(2,.35,2.6),(2.76,.3,3.4),(5.4,.14,6)])*np.minimum(1,t*700)
def noise(d,lo,hi,decay):t=T(d);x=filt(rng.normal(size=(len(t),2)),lo,hi);return x/np.abs(x).max()*(np.exp(-t*decay)*np.minimum(1,t*120))[:,None]
def sweep(d,up=True):
    t=T(d);u=np.linspace(0,1,len(t));x=0
    for i in range(8):c=(i+.5)/8;x=x+filt(rng.normal(size=(len(t),2)),180*2**(i*.7),180*2**(i*.7+1))*np.exp(-((u-(c if up else 1-c))*6.4)**2)[:,None]
    return x/np.abs(x).max()*np.sin(np.pi*u)[:,None]

class Mix:
    def __init__(s,dur,bpm,hits=(),silences=()):
        """hits: seconds where the picture strikes. silences: (from,to) ranges that are quiet on purpose."""
        s.dur,s.bpm,s.hits,s.silences=dur,bpm,list(hits),list(silences);s.N=int(dur*SR);s.time=np.arange(s.N)/SR;s.parts=[];s.f=np.zeros((s.N,2));s.last=None
    def curve(s,pts):return np.interp(s.time,*zip(*pts))
    def part(s,name,level,play,role="chords",pan=0,cut=None,gain=None,room=None,fade=(.01,.35)):
        """level: LUFS. play: [(from,to)]. role: drums|bass|chords. cut: [(t,Hz)] low-pass automation. gain: [(t,dB)]."""
        fs=glob.glob(LOOPS+"**/"+glob.escape(name)+".caf",recursive=True);assert fs,"loop not found: "+name
        x=np.frombuffer(ff(["-v","error","-i",fs[0],"-ac","2","-ar",str(SR),"-f","f32le","-"]).stdout,"<f4").reshape(-1,2).astype(float)
        n=len(x)/SR*s.bpm/60;assert abs(n-round(n))<.03,f"{name}: {n:.2f} beats at {s.bpm} BPM, it would drift";x=x[:int(round(n)*60/s.bpm*SR)]
        x=x*db(level-lufs(np.tile(x,(max(1,int(np.ceil(4*SR/len(x)))),1))))
        if role=="chords":x=filt(x,140)                       # leave the low end to bass and kick
        y=np.take(x,range(s.N),axis=0,mode="wrap")             # one single run from t=0: every section stays in phase
        e=np.zeros(s.N)
        for a,b in play:e=np.maximum(e,np.clip((s.time-a)/fade[0]+1e-9,0,1)*np.clip((b-s.time)/fade[1],0,1))
        if cut:
            c=np.interp(s.time,[t for t,_ in cut],np.log2([h for _,h in cut]));c=np.clip(c,8,14);z=np.zeros_like(y)
            for b in np.arange(8,14.01,.5):
                w=np.clip(1-np.abs(c-b)/.5,0,1)
                if w.any():z+=(y if b==14 else filt(y,0,2**b))*w[:,None]
            y=z
        if gain:e=e*db(s.curve(gain))
        y=y*e[:,None]*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414
        s.parts.append((role,y,{"drums":.10,"bass":.04,"chords":.28}[role] if room is None else room))
    def fx(s,x,t,level,pan=0):
        """level: peak dB."""
        i=int(round(t*SR));x=x if x.ndim==2 else x[:,None]*np.ones(2);x=x[:max(0,s.N-i)]*db(level)*np.array([np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4)])*1.414;s.f[i:i+len(x)]+=x
    def write(s,path,target=-14.5,end_fade=.7):
        drums=sum((y for r,y,_ in s.parts if r=="drums"),np.zeros((s.N,2)));k=np.abs(filt(drums,0,110)).max(1)
        if k.max()>0:                                          # the kick pushes bass and chords down a little: they breathe together
            w=int(.012*SR);k=np.convolve(k,np.ones(w)/w,"same");k=k/k.max();r=np.exp(-1/(.09*SR));B=48;kk=k[::B];o=np.zeros_like(kk);v=0;rr=r**B
            for i,a in enumerate(kk):v=max(a,v*rr);o[i]=v
            side=db(-3.5*np.interp(np.arange(s.N),np.arange(len(o))*B,o))
        else:side=np.ones(s.N)
        mus=sum(y*(side[:,None] if r!="drums" else 1) for r,y,_ in s.parts);wet=sum(y*g for r,y,g in s.parts)
        mus=mus+verb(wet,1.1)
        for t in s.hits:                                       # room for each impact
            i=int(t*SR);e=np.exp(-T(.35)*11)[:max(0,s.N-i)];mus[i:i+len(e)]*=(1-.35*e)[:,None]
        m=filt(mus+s.f+verb(s.f,1.8,5)*.45,28);q=int(end_fade*SR);m[-q:]*=np.linspace(1,0,q)[:,None]**1.5
        m*=db(-14.5-lufs(m));a,d=raw(m)
        r=ff(["-v","error",*a,"-af","acompressor=threshold=-16dB:ratio=1.8:attack=25:release=180","-f","f32le","-"],d);m=np.frombuffer(r.stdout,"<f4").reshape(-1,2)
        a,d=raw(m*db(target-lufs(m)));ff(["-v","error","-y",*a,"-af","alimiter=limit=0.79:level=0:attack=3:release=80","-c:a","aac","-b:a","256k",path],d);return s.check(path)
    def check(s,path):
        x=np.frombuffer(ff(["-v","error","-i",path,"-ac","2","-ar",str(SR),"-f","f32le","-"]).stdout,"<f4").reshape(-1,2)
        w=SR//2;L=np.array([20*np.log10(np.sqrt((x[i:i+w]**2).mean())+1e-6) for i in range(0,s.N-w+1,w//2)]);t=np.arange(len(L))*.25;bad=[]
        quiet=lambda u:any(a-.5<=u<=b+.01 for a,b in s.silences) or u>s.dur-2
        for i in range(2,len(L)):
            if L[i]-L[i-2]<-6 and not quiet(t[i]):bad.append(f"hole at {t[i]:.2f}s ({L[i]-L[i-2]:.0f} dB)")
        I=lufs(x);pk=20*np.log10(np.abs(x).max());low=10*np.log10((filt(x,0,120)**2).mean()/(x**2).mean())
        if pk>-.8:bad.append(f"peak {pk:.1f} dB")
        if abs(I+14.5)>1.5:bad.append(f"loudness {I}")
        if low>-1.5:bad.append(f"too much low end ({low:.1f} dB of the total)")
        print(f"{os.path.basename(path)}: {I} LUFS, peak {pk:.1f} dB, lows {low:.1f} dB | "+("OK" if not bad else "FIX: "+"; ".join(bad)));return bad
if __name__=="__main__":catalogue(float(sys.argv[1]) if len(sys.argv)>1 else None,sys.argv[2] if len(sys.argv)>2 else "")
