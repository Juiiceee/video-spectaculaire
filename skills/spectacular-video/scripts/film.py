"""python3 film.py new <folder>                    copy the starting kit and install it
python3 film.py sheet <folder> draft|final [v]      contact sheet, 2 images per second -> sheet.png
python3 film.py choose <folder> [v]                 draft frames + every sounds/*.m4a -> choose.html
python3 film.py build <folder> <sound.m4a> [v]      final frames + sound -> film.mp4, then checks it"""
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
    src=d/("draft"+v);frames(src,30);tracks=sorted((d/"sounds").glob("*.m4a"));L=[]
    if not tracks:sys.exit("sounds/ is empty")
    (d/"versions").mkdir(exist_ok=True);pic=d/f"versions/image{v}.mp4";ff("-v","error","-framerate",30,"-i",src/"%05d.jpg","-vf",COL,"-crf",20,*TAG,pic)
    for s in tracks:o=d/f"versions/{s.stem}{v}.mp4";ff("-v","error","-i",pic,"-i",s,"-map","0:v","-map","1:a","-c","copy","-shortest",o);L.append([f"versions/{o.name}",s.stem.replace("-",". ",1).capitalize()])
    pic.unlink();(d/"choose.html").write_text((KIT/"choose.html").read_text().replace("/*LIST*/[]",json.dumps(L)));print(d/"choose.html")
def build(d,snd,v):
    src=d/("final"+v);n,dur=frames(src,60);o=d/f"film{v}.mp4"
    ff("-v","error","-framerate",60,"-i",src/"%05d.jpg","-i",snd,"-map","0:v","-map","1:a","-t",dur,"-vf",COL,"-c:v","libx264","-preset","medium","-crf",15,"-maxrate","40M","-bufsize","80M",*TAG,"-c:a","copy",o)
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
    i=n//2;x,y=mean(src/f"{i:05d}.jpg"),mean(o,"-ss",f"{(i-.5)/60:.4f}")
    if max(abs(a-b) for a,b in zip(x,y))>3:bad.append(f"colours moved {x} -> {y}")
    print(f"{o}\n{n} images, {dur} s, {o.stat().st_size/1e6:.0f} MB, {I} LUFS, peak {pk} dB, colour {x} -> {y} | "+("OK" if not bad else "FIX: "+"; ".join(bad)));sheet(src,60)
a=sys.argv[1:];v="-v" if a and a[-1]=="v" else "";a=a[:-1] if v else a
if len(a)<2 or a[0] not in("new","sheet","choose","build"):sys.exit(__doc__)
d=Path(a[1]).resolve()
if a[0]=="new":
    if d.exists():sys.exit(f"{d} already exists")
    shutil.copytree(KIT,d,ignore=shutil.ignore_patterns("choose.html"));run("npm","install","--silent","--prefix",d);print(d)
elif a[0]=="sheet":sheet(d/(a[2]+v),30 if a[2]=="draft" else 60)
elif a[0]=="choose":choose(d,v)
else:build(d,Path(a[2]).resolve(),v)
