// COMMON BASE, do not edit per film. film.js provides FILM, U(t), dom(t) and, if needed, paint(t).
const V=innerHeight>innerWidth;                                                    // vertical format
const $=x=>document.getElementById(x);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mx=(a,b,k)=>a+(b-a)*k,mv=(a,b,k)=>a.map((v,i)=>mx(v,b[i],k));
const out=x=>1-Math.pow(1-cl(x),4),inn=x=>Math.pow(cl(x),3),spr=(t,f=9,d=6)=>t<0?0:1-Math.exp(-d*t)*Math.cos(f*t);   // spr: spring from 0 to 1
// text: every <i> inside #id rises out of its own mask at a, leaves at b
const lines=(id,t,a,b=99)=>{const o=$(id);o.style.display=t>=a&&t<b+.3?"block":"none";o.querySelectorAll("i>b").forEach((e,i)=>{const k=out((t-a-i*.08)/.5),q=inn((t-b)/.28);e.style.transform=`translateY(${(1-k)*110-q*115}%)`})};
// paint a canvas into uTex0 or uTex1 (screens, labels, numbers that live inside the 3D scene)
function up(i,cv){const g=window.g;g.activeTexture(g.TEXTURE1+i);g.bindTexture(g.TEXTURE_2D,T[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,cv);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}
async function init(q){const c=$("c");c.width=innerWidth*q;c.height=innerHeight*q;c.style.cssText="width:100%;height:100%";document.body.className=V?"v":"h";
 document.querySelectorAll("i").forEach(e=>e.innerHTML="<b>"+e.innerHTML+"</b>");await Promise.all([400,500,600,700].map(w=>document.fonts.load(w+" 40px Film")));await Promise.all([...document.images].map(i=>i.decode()));
 const g=window.g=c.getContext("webgl2",{preserveDrawingBuffer:true,antialias:false});if(!g||!g.getExtension("EXT_color_buffer_float"))throw Error("no float textures");g.getExtension("OES_texture_float_linear");
 const vs="#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3:-1,gl_VertexID==2?3:-1);gl_Position=vec4(p,0,1);}",txt=async f=>(await(await fetch(f)).text()).trim();
 const mk=src=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,src]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error("shader (scene.glsl line = this line - "+HEAD+"): "+g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p};
 const core=await txt("core.glsl"),sc=await txt("scene.glsl"),HEAD=core.split("//SCENE")[0].split("\n").length-1;
 window.P=mk(core.replace("//SCENE",()=>sc));window.Q=mk(await txt("post.frag"));
 window.A=[0,1].map(()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,8,g.RGBA32F,c.width,c.height);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,t,0);return{t,f}});
 window.T=[0,1].map(()=>g.createTexture());const z=new OffscreenCanvas(4,4);z.getContext("2d");up(0,z);up(1,z)}
function frame(t,N){const g=window.g,W=$("c").width,H=$("c").height,sh=FILM.shutter??1/60;if(window.paint)paint(t);
 g.viewport(0,0,W,H);for(const a of A){g.bindFramebuffer(g.FRAMEBUFFER,a.f);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}
 const L=window.L??=new Proxy({},{get:(o,n)=>o[n]??=g.getUniformLocation(P,n)}),cut=(FILM.cuts||[]).find(x=>t<x&&t+sh>=x);let k=0;const px=new Float32Array(4),z=[0,0,0,0];
 g.useProgram(P);g.uniform1i(L.uPrev,0);g.uniform1i(L.uTex0,1);g.uniform1i(L.uTex1,2);g.uniform2f(L.uRes,W,H);
 for(let i=0;i<N;i++){let tt=t+sh*((i+.5)/N);if(cut)tt=Math.min(tt,cut-1e-4);const v=U(tt);                                       // motion blur: each sample is another instant, never across a cut
  g.bindFramebuffer(g.FRAMEBUFFER,A[1-k].f);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A[k].t);
  g.uniform1f(L.uSeed,i+1+Math.round(t*60)*97);g.uniform1i(L.uScene,v.s||0);g.uniform1f(L.uT,v.t??tt);for(const n of"ABCD")g.uniform4fv(L["u"+n],v[n]||z);
  g.uniform3fv(L.uRo,v.ro);g.uniform3fv(L.uTa,v.ta);g.uniform3fv(L.uUp,v.up||[0,1,0]);g.uniform2fv(L.uCam,v.cam);
  g.drawArrays(g.TRIANGLES,0,3);k=1-k;if(i%8===7)g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,px)}
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,A[k].t);g.generateMipmap(g.TEXTURE_2D);g.bindFramebuffer(g.FRAMEBUFFER,null);g.useProgram(Q);g.uniform1i(g.getUniformLocation(Q,"uPrev"),0);g.uniform2f(g.getUniformLocation(Q,"uRes"),W,H);g.drawArrays(g.TRIANGLES,0,3);g.finish();dom(t)}
