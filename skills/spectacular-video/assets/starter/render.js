// node render.js stills 0.8,2,3.5 [samples]   -> check/0.80.png            full size stills
// node render.js strip 7.6 8.3 [step]       -> check/strip-7.60.png      every frame of a passage side by side (step 2 = every other one)
// node render.js draft [from to]              -> draft/00000.jpg       half size, 30 fps
// node render.js fast [from to]               -> fast/00000.jpg            full size, 30 fps, fewer samples: the express version
// node render.js final [from to]              -> final/00000.jpg           full size, 60 fps
// add "v" for the vertical format, "fresh" to throw away the frames of an older version of the film. from/to in seconds.
const {chromium}=require("playwright-core"),http=require("http"),fs=require("fs"),os=require("os"),path=require("path"),crypto=require("crypto");
const D=path.join(__dirname,"stage"),TY={html:"text/html",js:"text/javascript",svg:"image/svg+xml",png:"image/png",jpg:"image/jpeg",woff2:"font/woff2"};
const arg=process.argv.slice(2),flag=x=>{const i=arg.indexOf(x);if(i<0)return false;arg.splice(i,1);return true},V=flag("v"),NEW=flag("fresh"),[mode,a1,a2,a3]=arg;
const M={stills:[1,+a2||32],strip:[.25,24,60],draft:[.5,10,30],final:[1,32,60],fast:[1,10,30]}[mode];if(!M){console.log("mode: stills | strip | draft | fast | final");process.exit(1)}
const [scale,N,fps]=M,dir=path.join(__dirname,(mode==="stills"||mode==="strip"?"check":mode)+(V?"-v":""));
const srv=http.createServer((q,r)=>{const f=q.url==="/"?"index.html":path.basename(q.url);try{const b=fs.readFileSync(path.join(D,f));r.writeHead(200,{"content-type":TY[f.split(".").pop()]||"text/plain"});r.end(b)}catch{r.writeHead(f==="favicon.ico"?204:404);r.end()}});
const cache=path.join(os.homedir(),"Library/Caches/ms-playwright"),find=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory()){if(/Framework/.test(e.name))continue;const r=find(p);if(r)return r}else if(/MacOS$/.test(d))return p}};
const builds=fs.existsSync(cache)?fs.readdirSync(cache).filter(x=>/^chromium-\d+$/.test(x)).sort((a,b)=>b.split("-")[1]-a.split("-")[1]):[];
if(!builds.length){console.log("no Chromium: npx playwright-core install chromium");process.exit(1)}
(async()=>{await new Promise(r=>srv.listen(0,"127.0.0.1",r));const b=await chromium.launch({executablePath:find(path.join(cache,builds[0])),args:["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]});
 let bad=0;const p=await b.newPage({viewport:V?{width:1080,height:1920}:{width:1920,height:1080},deviceScaleFactor:scale});p.on("pageerror",e=>{bad=1;console.log("PAGEERROR",e.message)});p.on("console",m=>console.log(m.text()));
 await p.goto("http://127.0.0.1:"+srv.address().port);await p.evaluate(q=>init(q),scale);const dur=await p.evaluate(()=>FILM.dur),t0=Date.now();if(mode==="stills")fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});let n=0;
 const shot=async(t,f,o)=>{await p.evaluate(([t,n])=>frame(t,n),[t,N]);await p.screenshot({path:f+".part",...o});fs.renameSync(f+".part",f);n++};   // a stopped render never leaves half a file
 if(mode==="strip"){const step=+a3||1,tmp=fs.mkdtempSync(path.join(os.tmpdir(),"strip-"));let k=0;for(let i=Math.round(a1*fps);i<=Math.round(a2*fps);i+=step)await shot(i/fps,`${tmp}/${String(k++).padStart(4,"0")}.png`,{type:"png"});
  const o=`${dir}/strip-${(+a1).toFixed(2)}.png`,c=V?10:5;require("child_process").execFileSync("ffmpeg",["-v","error","-y","-i",tmp+"/%04d.png","-vf",`tile=${c}x${Math.ceil(k/c)}:padding=4`,"-frames:v","1",o]);fs.rmSync(tmp,{recursive:true});console.log(o)}
 else if(mode==="stills")for(const t of a1.split(","))await shot(+t,`${dir}/${(+t).toFixed(2).padStart(5,"0")}.png`,{type:"png"});
 else{const h=crypto.createHash("md5");for(const f of fs.readdirSync(D).sort())if(f[0]!==".")h.update(f).update(fs.readFileSync(path.join(D,f)));const sig=h.digest("hex"),lf=dir+"/versions.txt",of={};   // versions.txt: which version of the film each frame shows
  if(fs.existsSync(lf))for(const l of fs.readFileSync(lf,"utf8").split("\n")){const[k,v]=l.split(" ");if(v)of[k]=v}
  const have=fs.readdirSync(dir).filter(x=>/^\d{5}\.jpg/.test(x));
  if(NEW&&a1===undefined){for(const f of have)fs.unlinkSync(path.join(dir,f));fs.rmSync(lf,{force:true})}
  else if(a1===undefined){const old=have.filter(f=>of[f.slice(0,5)]!==sig).length;if(old){console.log(`${old} of these ${have.length} frames show an older version of the film: add "fresh" to redo them all, or give from/to to redo one passage`);await b.close();process.exit(1)}}
  const from=a1===undefined?0:Math.round(a1*fps),to=Math.min(Math.round(dur*fps),a2===undefined?1e9:Math.round(a2*fps));
  for(let i=from;i<to;i++){const k=String(i).padStart(5,"0"),f=`${dir}/${k}.jpg`;if(fs.existsSync(f)&&of[k]===sig&&!NEW)continue;await shot(i/fps,f,{type:"jpeg",quality:95});fs.appendFileSync(lf,k+" "+sig+"\n")}}
 const s=(Date.now()-t0)/1000;console.log(`${n} images, ${s.toFixed(1)} s, ${(s/Math.max(1,n)).toFixed(2)} s/image -> ${dir}`);await b.close();srv.close();process.exit(bad)})().catch(e=>{console.log("ERR",e.message);process.exit(1)});
