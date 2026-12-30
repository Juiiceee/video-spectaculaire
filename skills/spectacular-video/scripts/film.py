"""python3 film.py new <folder>                    copy the starting kit and install it
python3 film.py sheet <folder> draft|fast|final [v]      contact sheet, 2 images per second -> sheet.png
python3 film.py choose <folder> [v]                 newest picture (draft or film.mp4) + every sounds/*.m4a -> choose.html
python3 film.py strip <video> <from> <to> [fps]        every frame of a passage side by side -> strip-….png next to the video
python3 film.py curve <video>                          motion, light, colour and loudness second by second, dead passages -> curve.png
python3 film.py compare <video A> <video B>            the two films one above the other, 3 images per second -> compare.png
python3 film.py review <folder> <video> [video B]     what a fresh critic needs: timed pages of images, big frames, sound curve
(<video> can also be a film folder: its draft is then assembled into draft.mp4, with the first track of sounds/ if there is one)
python3 film.py build <folder> <sound.m4a> [fast] [v]      final frames + sound -> film.mp4, then checks it. fast: the express frames -> film-fast.mp4
python3 film.py tidy <folder>                        once the user has approved the film: keeps the film and source/ (what is needed to change it), deletes what can be made again"""
import json,os,re,shutil,subprocess,sys
from pathlib import Path
KIT=Path(__file__).resolve().parents[1]/"assets/starter"
def run(*a):
    r=subprocess.run([str(x) for x in a],capture_output=True,text=True)
    if r.returncode:sys.exit(f"{a[0]}: {r.stderr[-800:]}")
    return r.stdout+r.stderr
ff=lambda *a:run("ffmpeg","-hide_banner","-nostats","-y",*a)
# frames are full-range JPEG (bt601); say so, or blacks turn green
COL="scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p"
TAG=["-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-color_range","tv","-movflags","+faststart"]
def frames(d,fps):
    n=[int(f.stem) for f in d.glob("[0-9]*.jpg")];n.sort()
    if not n or n!=list(range(len(n))):sys.exit(f"{d}: missing frames ({len(n)} found)")
    dur=float(re.search(r"dur:\s*([\d.]+)",(d.parent/"stage/film.js").read_text())[1])
    if abs(len(n)-dur*fps)>1:sys.exit(f"{d}: {len(n)} frames, the film needs {dur*fps:.0f}")
    return len(n),dur
def sheet(d,fps):
    n,dur=frames(d,fps);k=int(dur*2);c=4 if d.name.endswith("-v") else 5
    o=d.parent/"sheet.png";ff("-v","error","-framerate",fps,"-i",d/"%05d.jpg","-vf",f"fps=2,scale=400:-2,tile={c}x{-(-k//c)}:padding=4","-frames:v",1,o);print(o)
def choose(d,v):
    src=d/("draft"+v);film=d/f"film{v}.mp4";tracks=sorted((d/"sounds").glob("*.m4a"));L=[]
    if not tracks:sys.exit("sounds/ is empty")
    (d/"versions").mkdir(exist_ok=True);pic=d/f"versions/image{v}.mp4";
    if film.exists() and not (src.exists() and src.stat().st_mtime>film.stat().st_mtime):ff("-v","error","-i",film,"-map","0:v","-vf","scale=1280:-2","-crf",19,*TAG,pic)      # the finished film, unless a draft is newer
    else:frames(src,30);ff("-v","error","-framerate",30,"-i",src/"%05d.jpg","-vf",COL,"-crf",20,*TAG,pic)
    for s in tracks:o=d/f"versions/{s.stem}{v}.mp4";ff("-v","error","-i",pic,"-i",s,"-map","0:v","-map","1:a","-c","copy","-shortest",o);L.append([f"versions/{o.name}",s.stem.replace("-",". ",1).capitalize()])
    pic.unlink();(d/"choose.html").write_text((KIT/"choose.html").read_text().replace("/*LIST*/[]",json.dumps(L)));print(d/"choose.html")
def video(p):
    p=Path(p).resolve()
    if not p.is_dir():return p
    o=p/"draft.mp4";s=sorted((p/"sounds").glob("*.m4a"))[:1];frames(p/"draft",30);ff("-v","error","-framerate",30,"-i",p/"draft/%05d.jpg",*(["-i",s[0],"-c:a","copy"] if s else []),"-vf",COL,"-crf",18,*TAG,o);return o
def build(d,snd,v,fast=False):
    fps=30 if fast else 60;src=d/(("fast" if fast else "final")+v);n,dur=frames(src,fps);o=d/f"film{'-fast' if fast else ''}{v}.mp4"
    ff("-v","error","-framerate",fps,"-i",src/"%05d.jpg","-i",snd,"-map","0:v","-map","1:a","-t",dur,"-vf",COL,"-c:v","libx264","-preset","medium","-crf",21 if fast else 15,"-maxrate","40M","-bufsize","80M",*TAG,"-c:a","copy",o)
    bad=[];p=json.loads(run("ffprobe","-v","error","-count_packets","-show_entries","stream=codec_type,nb_read_packets,duration","-of","json",o))["streams"]
    vi,au=[next(x for x in p if x["codec_type"]==t) for t in("video","audio")]
    if int(vi["nb_read_packets"])!=n:bad.append("frame count")
    if abs(float(au["duration"])-dur)>.1:bad.append(f"sound lasts {au['duration']} s, picture {dur} s")
    L=ff("-i",o,"-vf","blackdetect=d=0.2:pix_th=0.03,freezedetect=n=0.0001:d=0.4","-af","ebur128=peak=true:framelog=quiet","-f","null","-")
    bad+=["black from "+x+" s" for x in re.findall(r"black_start:([\d.]+)",L)]+["frozen from "+x+" s" for x in re.findall(r"freeze_start: ([\d.]+)",L)]
    I=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",L)[-1]);pk=float(re.findall(r"Peak:\s+(-?[\d.]+)",L)[-1])
    if abs(I+14.5)>1.5:bad.append("loudness")
    if pk>-.8:bad.append("sound peak")
    mean=lambda f,*a:[int(b) for b in subprocess.run(["ffmpeg","-v","error",*a,"-i",str(f),"-frames:v","1","-vf",("" if a else "scale=in_range=pc,")+"format=rgb24,scale=1:1:flags=area","-f","rawvideo","-"],capture_output=True).stdout]
    i=n//2;x,y=mean(src/f"{i:05d}.jpg"),mean(o,"-ss",f"{(i-.5)/fps:.4f}")
    if max(abs(a-b) for a,b in zip(x,y))>3:bad.append(f"colours moved {x} -> {y}")
    print(f"{o}\n{n} images, {dur} s, {o.stat().st_size/1e6:.0f} MB, {I} LUFS, peak {pk} dB, colour {x} -> {y} | "+("OK" if not bad else "FIX: "+"; ".join(bad)));sheet(src,fps)
def raw(f,w,h,fps,fmt="rgb24"):
    import numpy as np
    q=run("ffprobe","-v","error","-select_streams","v","-show_entries","stream=r_frame_rate","-of","csv=p=0",f).strip().strip(",").split("/");k=max(1,round(int(q[0])/int(q[1])/fps))   # one image in k: the time shown is the true one
    b=subprocess.run(["ffmpeg","-v","error","-i",str(f),"-vf",f"select=not(mod(n\\,{k})),scale={w}:{h}:flags=area,format={fmt}","-fps_mode","passthrough","-f","rawvideo","-"],capture_output=True).stdout
    return np.frombuffer(b,np.uint8).reshape(-1,h,w,3).astype(int)
def strip(f,a,b,fps=60):
    n=int(round((float(b)-float(a))*float(fps)))+1;o=f.with_name(f"strip-{f.stem}-{float(a):.2f}-{float(b):.2f}.png");ff("-v","error","-ss",a,"-i",f,"-vf",f"fps={fps},scale=480:-2,tile=5x{-(-n//5)}:padding=4","-frames:v",1,o);print(o)
def compare(a,b):
    P=[]
    for f in(a,b):
        d=float(run("ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f));P.append(f"fps=3,scale=320:180:force_original_aspect_ratio=decrease,pad=320:180,tile=8x{-(-int(d*3)//8)}:padding=3")
    o=a.with_name("compare.png");ff("-v","error","-i",a,"-i",b,"-filter_complex",f"[0]{P[0]}[x];[1]{P[1]}[y];[x][y]vstack=2" if P[0]==P[1] else f"[0]{P[0]}[x];[1]{P[1]},pad=iw:ih+30:0:30:red[y];[x][y]vstack=2","-frames:v",1,o);print(o,"(A above, B below)")
def curve(f):
    import colorsys,numpy as np
    from PIL import Image,ImageDraw
    F=30;x=raw(f,192,108,F);d=(np.abs(np.diff(x,axis=0)).max(3)>6).mean((1,2))*100;lum=(x@[.2126,.7152,.0722]).mean((1,2));n=len(x)
    cut=[i for i in range(len(d)) if d[i]>55 and d[i]>4*max(np.median(d[max(0,i-6):i+7]),1)]                      # one frame far above its neighbours
    L=ff("-i",f,"-af","ebur128","-f","null","-") if "Audio:" in subprocess.run(["ffmpeg","-i",str(f)],capture_output=True,text=True).stderr else "";M=np.array([[float(a),float(b)] for a,b in re.findall(r"t: *([\d.]+) .*?M: *(-?[\d.]+)",L)]) if L else np.zeros((0,2))
    print("  s  motion%  peak%  light  loudness  main colour");bad=[];S=int(np.ceil(n/F));loud=[]
    for s in range(S):
        a=d[s*F:s*F+F];y=x[s*F:s*F+F].reshape(-1,3);h=np.bincount((y//32)@[64,8,1],minlength=512).argmax();c=y[(y//32)@[64,8,1]==h].mean(0).astype(int);m=M[(M[:,0]>=s)&(M[:,0]<s+1),1];m=m.max() if len(m) else -99;loud.append(m)
        print(f"{s:3d} {a.mean():7.1f} {a.max() if len(a) else 0:7.1f} {lum[s*F:s*F+F].mean():6.0f} {m:8.1f}   #{c[0]:02x}{c[1]:02x}{c[2]:02x}")
    r=np.convolve(d,np.ones(F)/F,"valid");i=0
    while i<len(r):
        if r[i]<1.5:
            j=i
            while j<len(r) and r[j]<1.5:j+=1
            if j/F<n/F-2.2:bad.append(f"almost nothing moves from {i/F:.1f} to {(j+F)/F:.1f} s")
            i=j
        i+=1
    m=np.array([v for v in loud if v>-60])
    if len(m)>5 and np.percentile(m,90)-np.percentile(m,20)<3:bad.append(f"flat sound: loud and quiet seconds are only {np.percentile(m,90)-np.percentile(m,20):.1f} dB apart")
    if len(loud) and loud[0]<-50 and len(M):bad.append("the first second is silent")
    if lum.max()-lum.min()<40:bad.append("the light never changes")
    print("hard cuts:",", ".join(f"{(i+1)/F:.2f}" for i in cut) or "none","| LOOK AT: "+"; ".join(bad) if bad else "| nothing flagged (this says it moves, not that it is good)")
    k=max(60,1500//S);W=S*k;I=Image.new("RGB",(W,420),(16,16,18));D=ImageDraw.Draw(I);X=lambda t:t/F*k
    for s in range(S):D.line([(s*k,0),(s*k,420)],fill=(48,48,52));D.text((s*k+4,404),str(s),fill=(170,170,170));I.paste(Image.fromarray(x[min(n-1,s*F+F//2)].astype(np.uint8)).resize((k,k*108//192)),(s*k,0))
    D.line([(X(i),390-min(60,v)*4) for i,v in enumerate(d)],fill=(255,150,60),width=2);D.line([(X(i),390-v) for i,v in enumerate(lum)],fill=(120,200,255),width=2)
    if len(M):D.line([(t*k,390-max(0,(v+45))*6) for t,v in M],fill=(120,255,140),width=2)
    D.text((6,150),"orange motion  blue light  green loudness",fill=(220,220,220));o=f.with_name(f"curve-{f.stem}.png");I.save(o);print(o)
def review(d,vs):
    import numpy as np
    from PIL import Image,ImageDraw,ImageFont
    d.mkdir(parents=True,exist_ok=True);fnt=ImageFont.load_default(size=20)
    for k,f in enumerate(vs):
        n="AB"[k] if len(vs)>1 else "film";dur=float(run("ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",f));w,h=[int(x) for x in run("ffprobe","-v","error","-select_streams","v","-show_entries","stream=width,height","-of","csv=p=0",f).strip().strip(",").split(",")[:2]]
        W=480 if w>h else 300;H=W*h//w//2*2;c=5 if w>h else 8;R=6 if w>h else 3;F=6;x=raw(f,W,H,F).astype(np.uint8)          # 6 images per second: enough to follow every gesture
        for q in range(0,len(x),c*R):
            I=Image.new("RGB",(c*(W+6),R*(H+30)),"white");D=ImageDraw.Draw(I)
            for i,y in enumerate(x[q:q+c*R]):I.paste(Image.fromarray(y),(i%c*(W+6),i//c*(H+30)+26));D.text((i%c*(W+6)+4,i//c*(H+30)+1),f"{(q+i)/F:.2f} s",fill="black",font=fnt)
            I.save(d/f"{n}-{q//(c*R)+1:02d}.png")
        for i in range(6):ff("-v","error","-ss",f"{dur*(i+.6)/6.2:.2f}","-i",f,"-frames:v",1,"-vf","scale=1280:-2",d/f"{n}-big-{dur*(i+.6)/6.2:05.2f}s.png")
        L=ff("-i",f,"-af","ebur128","-f","null","-");M=[(float(a),float(b)) for a,b in re.findall(r"t: *([\d.]+) .*?M: *(-?[\d.]+)",L)]
        (d/f"{n}-sound.txt").write_text("loudness every half second (LUFS): "+" ".join(f"{t:.1f}s:{m:.0f}" for t,m in M[4::5]))
    print(d)
def tidy(d):
    out,src=(d.parent,d) if d.name=="source" else (d,d/"source")
    if not (d/"stage/film.js").exists():sys.exit(f"{d} is not a film folder")
    films=[f for f in d.glob("film*.mp4") if f.stem in("film","film-v","film-fast","film-fast-v")]
    if not films:sys.exit("no finished film here: nothing deleted")
    for f in films:run("ffprobe","-v","error","-show_entries","stream=codec_type",f)      # a broken film stops everything
    size=lambda:sum(f.stat().st_size for f in out.rglob("*") if f.is_file() and not f.is_symlink())/1e6
    a=size()
    for n in["final","fast","draft"]:
        for k in(n,n+"-v"):shutil.rmtree(d/k,ignore_errors=True)
    for n in("check","versions","node_modules"):shutil.rmtree(d/n,ignore_errors=True)
    for p in("draft.mp4","choose.html","compare.html","sheet.png","compare.png","strip-*.png","curve-*.png","*.log",".DS_Store"):
        for f in d.glob(p):f.unlink()
    src.mkdir(exist_ok=True)
    if d!=src:
        for f in list(d.iterdir()):
            if f!=src and f not in films:shutil.move(f,src/f.name)
    else:
        for f in films:f.replace(out/f.name)
    print(f"{out}: {a:.0f} MB -> {size():.0f} MB\n"+"\n".join(sorted(f.name+("/" if f.is_dir() else "") for f in out.iterdir())))
a=sys.argv[1:];v="-v" if a and a[-1]=="v" else "";a=a[:-1] if v else a
if len(a)<2 or a[0] not in("new","sheet","strip","curve","compare","review","choose","build","tidy"):sys.exit(__doc__)
d=Path(a[1]).resolve()
if a[0]=="new":
    if d.exists():sys.exit(f"{d} already exists")
    shutil.copytree(KIT,d,ignore=shutil.ignore_patterns("choose.html"));m=d/"music.py";m.write_text(m.read_text().replace("@SKILLS@",str(Path(__file__).resolve().parents[2]).replace(str(Path.home()),"~",1)));run("npm","install","--silent","--prefix",d);print(d)
elif a[0]=="strip":strip(video(d),*a[2:])
elif a[0]=="curve":curve(video(d))
elif a[0]=="compare":compare(video(d),video(a[2]))
elif a[0]=="review":review(d,[video(x) for x in a[2:4]])
elif a[0]=="sheet":sheet(d/(a[2]+v),60 if a[2]=="final" else 30)
elif a[0]=="choose":choose(d,v)
elif a[0]=="tidy":tidy(d)
else:build(d,Path(a[2]).resolve(),v,a[3:]==["fast"])
