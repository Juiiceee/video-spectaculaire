// COMMON BASE, not edited per film. film.js provides FILM, U(t) and, if needed, dom(t), over(x,t), paint(t), setup().
const V=innerHeight>innerWidth,W=innerWidth,H=innerHeight;                          // V: vertical format
const $=x=>document.getElementById(x);
// ---------- motion ----------
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k,mv=(a,b,k)=>a.map((v,i)=>mx(v,b[i],k));
const out=(x,p=4)=>1-Math.pow(1-cl(x),p),inn=(x,p=3)=>Math.pow(cl(x),p),io=(x,p=3)=>(x=cl(x))<.5?.5*Math.pow(2*x,p):1-.5*Math.pow(2-2*x,p);
const spr=(t,f=9,d=6)=>t<0?0:1-Math.exp(-d*t)*Math.cos(f*t);                          // spring from 0 to 1, overshoots
const back=(x,s=1.7)=>(x=cl(x),x*x*((s+1)*x-s)),pop=(x,s=1.7)=>1-back(1-x,s);         // back: anticipation, pop: overshoot
const wob=(t,a=.2,f=22,d=9)=>t<0?0:a*Math.sin(f*t)*Math.exp(-d*t);                    // jelly after an impact
const fall=(t,h,g=30,r=.35)=>{let v=0,T=Math.sqrt(2*h/g);if(t<T)return h-.5*g*t*t;t-=T;v=g*T*r;for(let i=0;i<5;i++){const D=2*v/g;if(t<D)return v*t-.5*g*t*t;t-=D;v*=r}return 0}; // height of a bouncing drop
const keys=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const x=(t-k[i-1][0])/(k[i][0]-k[i-1][0]),e=(k[i][2]||io)(x),a=k[i-1][1],b=k[i][1];return Array.isArray(a)?mv(a,b,e):mx(a,b,e)}return k[k.length-1][1]}; // [time,value,easing into it]
const col=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)),mixc=(a,b,k)=>mv(col(a),col(b),k);   // "#rrggbb" to light, for uniforms
const shake=(t,a,d=7)=>t<0?[0,0]:[a*Math.exp(-d*t)*Math.sin(t*71),a*Math.exp(-d*t)*Math.cos(t*83)];
// text of index.html: every <i> inside #id rises out of its own mask at a, leaves at b
const lines=(id,t,a,b=99)=>{const o=$(id);o.style.display=t>=a&&t<b+.3?"block":"none";o.querySelectorAll("i>b").forEach((e,i)=>{const k=out((t-a-i*.08)/.5),q=inn((t-b)/.28);e.style.transform=`translateY(${(1-k)*110-q*115}%)`})};
// ---------- pictures for the 3D scene ----------
function up(i,cv){const g=window.g;g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,T[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
// solid type: type(slot, "words", {font,gap}) then type3(p,slot,...) in scene.glsl. Slots 0-15. gap (em) spreads letters so that each can move alone. Returns {w,h,x:[centre of each letter]} in em.
const TW=2048,TH=512,TY=[];
function type(l,s,{font="700 100px Film",gap=0,track=-.03,draw}={}){const key=s+font+gap+track+(draw||"");if(TY[l]&&TY[l].key===key)return TY[l];
 const c=new OffscreenCanvas(TW,TH),x=c.getContext("2d",{willReadFrequently:true});x.font=font;const M=x.measureText.bind(x),L=s.split("\n"),ls=(track+gap)*100;x.letterSpacing=ls+"px";
 const w=draw?draw.w:Math.max(...L.map(a=>M(a).width-ls))/100+.3,h=draw?draw.h:.92*L.length+.3,k=Math.min(TW/w,TH/h),pw=Math.floor(w*k),ph=Math.floor(h*k);
 x.setTransform(k/100,0,0,k/100,pw/2,ph/2);x.fillStyle="#fff";x.textBaseline="alphabetic";const at=[],ed=[];
 if(draw)draw.f(x);else L.forEach((a,j)=>{const lw=M(a).width-ls;x.fillText(a,-lw/2,(j-(L.length-1)/2)*92+36);let q=-lw/2;for(const ch of a){const cw=M(ch).width-ls;ed.push((q+cw+ls/2)/100);at.push([(q+cw/2)/100,-(j-(L.length-1)/2)*.92]);q+=cw+ls}});
 const im=x.getImageData(0,0,pw,ph).data,N=pw*ph,INF=1e9,edt=f=>{const n=Math.max(pw,ph),d=new Float64Array(n),v=new Int32Array(n),z=new Float64Array(n+1),q=new Float64Array(n);
  const one=(o,s,m)=>{for(let i=0;i<m;i++)q[i]=f[o+i*s];let k=0;v[0]=0;z[0]=-INF;z[1]=INF;for(let i=1;i<m;i++){let r;while((r=((q[i]+i*i)-(q[v[k]]+v[k]*v[k]))/(2*i-2*v[k]))<=z[k])k--;k++;v[k]=i;z[k]=r;z[k+1]=INF}k=0;for(let i=0;i<m;i++){while(z[k+1]<i)k++;f[o+i*s]=(i-v[k])**2+q[v[k]]}};
  for(let i=0;i<pw;i++)one(i,pw,ph);for(let j=0;j<ph;j++)one(j*pw,1,pw);return f};
 const a=new Float64Array(N),b=new Float64Array(N);for(let i=0;i<N;i++){const v=im[i*4+3]/255;a[i]=v>=1?0:v<=0?1e8:Math.max(0,.5-v)**2;b[i]=v<=0?0:v>=1?1e8:Math.max(0,v-.5)**2}edt(a);edt(b);
 const o=new Float32Array(TW*TH).fill(1);for(let j=0;j<ph;j++)for(let i=0;i<pw;i++){const n=j*pw+i;o[j*TW+i]=(Math.sqrt(a[n])-Math.sqrt(b[n]))/k}
 const g=window.g;g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D_ARRAY,TT);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,l,TW,TH,1,g.RED,g.FLOAT,o);
 return TY[l]={key,w:pw/k,h:ph/k,x:at.map(a=>a[0]),y:at.map(a=>a[1]),e:ed,u:[pw/k,ph/k,k/TW,k/TH]}}
// one row of uArr per letter for type3l. f(i,n) -> {y,turn,s}: lift in em, turn, size
const letters=(l,f)=>TY[l].e.map((e,i,a)=>{const v=f(i,a.length);return[e,v.y||0,v.turn||0,v.s??1]});
// after the first PROBE samples, each 8x8 tile is told how many samples it needs for its noise to drop below FILM.noise. Flat walls stop there, soft shadows and blur go on
const PROBE=12,BANDS=8,NEEDS=`#version 300 es
precision highp float;uniform sampler2D uV;uniform float uMax,uEps;out vec4 O;
void main(){ivec2 t=ivec2(gl_FragCoord.xy)*8,z=textureSize(uV,0);float w=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){float v=0.,m=0.,n=0.;for(int k=0;k<64;k++){ivec2 p=t+ivec2(i,j)*8+ivec2(k%8,k/8);if(p.x<0||p.y<0||p.x>=z.x||p.y>=z.y)continue;vec4 a=texelFetch(uV,p,0);if(a.a<1.)continue;a/=a.a;v+=max(a.x-a.y*a.y,0.);m+=a.y;n+=1.;}if(n>0.)w=max(w,v/n/(4.*max(m/n,.004)));}
 O=vec4(min(w/(uEps*uEps),uMax)/64.);}`;
const ZERO=new Float32Array(256);
const LOOK={exp:1,con:1,sat:1,film:0,bloom:.04,vig:.12,grain:.016,fringe:0,over:1,barrel:0,flash:0,tint:[1,1,1],lift:[0,0,0],flashc:[1,1,1],code:[0,60,0,0],codec:[.5,.5]};
async function init(q){const c=$("c");c.width=W*q;c.height=H*q;c.style.cssText="width:100%;height:100%";document.body.className=V?"v":"h";
 document.querySelectorAll("i").forEach(e=>e.innerHTML="<b>"+e.innerHTML+"</b>");await Promise.all([400,500,600,700,800,900].map(w=>document.fonts.load(w+" 40px Film")));await Promise.all([...document.fonts].map(f=>f.load()));await Promise.all([...document.images].map(i=>i.decode()));
 const g=window.g=c.getContext("webgl2",{preserveDrawingBuffer:true,antialias:false});if(!g||!g.getExtension("EXT_color_buffer_float")||!g.getExtension("EXT_float_blend"))throw Error("no float textures");g.getExtension("OES_texture_float_linear");
 const vs="#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}",txt=async f=>(await(await fetch(f)).text()).trim();
 const mk=src=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,src]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error("shader (scene.glsl line = this line - "+HEAD+"): "+g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p};
 const core=await txt("core.glsl"),sc=await txt("scene.glsl"),HEAD=core.split("//SCENE")[0].split("\n").length-1;
 window.P=mk(core.replace("//SCENE",()=>sc));window.Q=mk(await txt("post.frag"));window.NEED=mk(NEEDS);
 const tex=(f,w,h,l)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,l,f,w,h);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,l>1?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
 window.A={t:tex(g.RGBA32F,c.width,c.height,8),f:g.createFramebuffer()};g.bindFramebuffer(g.FRAMEBUFFER,A.f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,A.t,0);
 A.v=tex(g.RGBA32F,c.width,c.height,1);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT1,g.TEXTURE_2D,A.v,0);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);
 A.n=tex(g.R8,Math.ceil(c.width/8),Math.ceil(c.height/8),1);A.nf=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,A.nf);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,A.n,0);
 window.T=[0,1].map(()=>g.createTexture());window.OV=tex(g.RGBA8,c.width,c.height,1);const z=new OffscreenCanvas(4,4);z.getContext("2d");up(0,z);up(1,z);
 window.TT=g.createTexture();g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D_ARRAY,TT);g.texStorage3D(g.TEXTURE_2D_ARRAY,1,g.R16F,TW,TH,16);for(const[k,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D_ARRAY,k,v);
 // code: 128 characters in a grid, and scene.glsl as a table of characters
 const gl=new OffscreenCanvas(1024,1024),q2=gl.getContext("2d");q2.font="600 96px Film";q2.textAlign="center";q2.fillStyle="#fff";for(let i=33;i<127;i++)q2.fillText(String.fromCharCode(i),(i%16+.5)*64,((i/16|0)+.74)*128,62);
 const tx=sc.replace(/\/\/.*/g,"").replace(/\s+/g," ").replace(/[^ -~]/g,""),SW=256,SH=Math.max(1,Math.floor(tx.length/SW)),sd=new Uint8Array(SW*SH);for(let i=0;i<sd.length;i++)sd[i]=tx.charCodeAt(i);
 window.GL=g.createTexture();g.activeTexture(g.TEXTURE5);g.bindTexture(g.TEXTURE_2D,GL);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,gl);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
 window.SR=g.createTexture();g.activeTexture(g.TEXTURE6);g.bindTexture(g.TEXTURE_2D,SR);g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.texImage2D(g.TEXTURE_2D,0,g.R8,SW,SH,0,g.RED,g.UNSIGNED_BYTE,sd);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
 if(window.setup)await setup()}
const loc=p=>{const g=window.g;return new Proxy({},{get:(o,n)=>o[n]??=g.getUniformLocation(p,n)})};
// 2D drawing layer: over(x,t) is drawn at several instants and averaged, so it blurs like the rest
function overlay(t,sh){const g=window.g,c=$("c"),n=FILM.oversub||8,w=c.width,h=c.height,s=w/W;const o=window.OC??=new OffscreenCanvas(w,h),x=o.getContext("2d",{willReadFrequently:true});const draw=tt=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.setTransform(s,0,0,s,0,0);x.globalAlpha=1;return over(x,tt)};
 let d;const some=draw(clipT(t,t+sh*.5/n));if(some===false)d=new Uint8Array(w*h*4);else{const acc=new Uint16Array(w*h*4);for(let i=0;i<n;i++){if(i)draw(clipT(t,t+sh*(i+.5)/n));const q=x.getImageData(0,0,w,h).data;for(let j=0;j<acc.length;j+=4){const a=q[j+3];if(a){acc[j]+=q[j]*a/255;acc[j+1]+=q[j+1]*a/255;acc[j+2]+=q[j+2]*a/255;acc[j+3]+=a}}}d=new Uint8Array(acc.length);for(let j=0;j<acc.length;j++)d[j]=acc[j]/n+.5}
 g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,OV);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.texSubImage2D(g.TEXTURE_2D,0,0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,d);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false)}
// FILM.ramp=[[film second,story second],...]: speed ramps. U, over, paint and cuts are written in story seconds; dur is in film seconds
const story=t=>{const r=FILM.ramp;if(!r)return t;let i=1;while(i<r.length-1&&t>=r[i][0])i++;const[a,b]=r[i-1],[c,d]=r[i];return b+(t-a)*(d-b)/(c-a)};
const clipT=(t,tt)=>{t=story(t+1e-7);tt=story(tt+1e-7);for(const x of FILM.cuts||[])if(t<x-1e-6&&tt>=x)return x-1e-4;return tt};   // blur never crosses a cut
function probe(N){const g=window.g,c=$("c");g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);g.bindFramebuffer(g.FRAMEBUFFER,A.nf);g.viewport(0,0,Math.ceil(c.width/8),Math.ceil(c.height/8));g.useProgram(NEED);g.activeTexture(g.TEXTURE8);g.bindTexture(g.TEXTURE_2D,A.v);
 const u=n=>g.getUniformLocation(NEED,n);g.uniform1i(u("uV"),8);g.uniform1f(u("uMax"),N);g.uniform1f(u("uEps"),FILM.noise??.012);g.drawArrays(g.TRIANGLES,0,3);g.bindTexture(g.TEXTURE_2D,null);
 g.activeTexture(g.TEXTURE7);g.bindTexture(g.TEXTURE_2D,A.n);g.bindFramebuffer(g.FRAMEBUFFER,A.f);g.viewport(0,0,c.width,c.height);g.useProgram(P);g.enable(g.BLEND);g.enable(g.SCISSOR_TEST)}
function frame(t,N){const g=window.g,w=$("c").width,h=$("c").height,sh=FILM.shutter??1/60;if(window.paint)paint(story(t)+1e-5);                                 // a hair late, so that floor(t*60) on an embedded film never doubles one frame and skips the next
 if(window.over)overlay(t,sh);
 g.viewport(0,0,w,h);g.bindFramebuffer(g.FRAMEBUFFER,A.f);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
 const L=window.L??=loc(P),K=window.K??=loc(Q),px=new Float32Array(4),z=[0,0,0,0];
 g.useProgram(P);g.uniform1i(L.uTex0,1);g.uniform1i(L.uTex1,2);g.uniform1i(L.uType,3);g.uniform2f(L.uRes,w,h);g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D_ARRAY,TT);
 for(let i=0;i<16;i++)if(TY[i])g.uniform4fv(L["uTy["+i+"]"],TY[i].u);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);
 const need=N>=16&&N<=64&&FILM.noise!==0;g.uniform1i(L.uNeed,7);g.uniform1f(L.uGo,0);g.enable(g.SCISSOR_TEST);
 for(let i=0;i<N;i++){if(need&&i>=PROBE){if(i===PROBE)probe(N);g.uniform1f(L.uGo,i+.5)}const tt=clipT(t,t+sh*((i*.618034+.5/N)%1)),S=[U(tt)].flat();                      // motion blur: each sample is another instant. One shot, or several sharing the picture through `wipe`
  S.forEach((v,j)=>{g.uniform1f(L.uSeed,i+1+j*501+Math.round(t*60)*97);g.uniform1f(L.uI,i+Math.round(t*60)*7%64);g.uniform1i(L.uScene,v.s||0);g.uniform1f(L.uT,v.t??tt);for(const n of"ABCDEF")g.uniform4fv(L["u"+n],v[n]||z);
  g.uniform4fv(L["uArr[0]"],v.arr?v.arr.flat():ZERO);                                 // a shot without arr starts from zero, never from the previous shot
  g.uniform3fv(L.uRo,v.ro);g.uniform3fv(L.uTa,v.ta);g.uniform3fv(L.uUp,v.up||[0,1,0]);g.uniform2fv(L.uCam,v.cam);g.uniform2fv(L.uShift,v.shift||[0,0]);
  g.uniform4fv(L.uKey,v.key||[.4,1,.5,.06]);g.uniform3fv(L.uKeyC,v.keyc||[0,0,0]);g.uniform4fv(L.uWipe,v.wipe||z);g.uniform4fv(L.uWipe2,v.wipe2||z);for(let b=0;b<BANDS;b++){const y=Math.floor(h*b/BANDS);g.scissor(0,y,w,Math.floor(h*(b+1)/BANDS)-y);g.drawArrays(g.TRIANGLES,0,3);g.flush()}});   // short strokes: the computer stays usable during a render
  if(i%8===7)g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,px)}
 g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A.t);g.generateMipmap(g.TEXTURE_2D);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(Q);
 const k={...LOOK,...FILM.look,...[U(clipT(t,t+sh/2))].flat()[0].look};g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,OV);g.activeTexture(g.TEXTURE8);g.bindTexture(g.TEXTURE_2D,A.v);g.uniform1i(K.uV,8);g.uniform1f(K.uClean,N>=8&&N<=64?FILM.clean??1.4:0);g.uniform1i(K.uPrev,0);g.uniform1i(K.uOver,4);g.uniform1i(K.uGly,5);g.uniform1i(K.uSrc,6);g.uniform4fv(K.uCode,k.code);g.uniform4f(K.uCodeC,...k.codec,0,0);g.uniform2f(K.uRes,w,h);g.uniform1f(K.uT,t);
 g.uniform4f(K.uL0,k.exp,k.con,k.sat,k.film);g.uniform4f(K.uL1,k.bloom,k.vig,k.grain,k.fringe);g.uniform4f(K.uL2,window.over?k.over:0,k.barrel,k.flash,0);g.uniform3fv(K.uTint,k.tint);g.uniform3fv(K.uLift,k.lift);g.uniform3fv(K.uFlash,k.flashc);
 g.drawArrays(g.TRIANGLES,0,3);g.finish();if(window.dom)dom(t)}
