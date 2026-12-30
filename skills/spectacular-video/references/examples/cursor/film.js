const FILM={dur:21.25,ramp:[[0,0],[4.65,4.65],[5,5.5],[21.25,21.75]],cuts:[7.0,8.0,9.5,12.0,15,17.5,19.5],look:{bloom:.05,vig:.12}};
const F8={font:"800 100px Film"};
const TXT=["make me a video","glass","darker","bigger","more","faster","stop.","Spectacular video","your turn","now film my app","how?"];
const FA=8.0,HW=9.95,CD=10.25,AP=12,LD=13.5,EN=17.5,BY=19.5,LIL="#D6C9FF";let CLIP={},shown="";
// the screen plays two seconds of each film really made with these tools: file prefix, start, images, name tag
const SEG=[["w",LD-.5,120,"Made for Kve, a wine cellar app"],["f",LD+1.5,120,"Made for Facio, an invoicing app"]];
async function setup(){TXT.forEach((s,i)=>type(i,s,i===8?{...F8,gap:.045}:F8));for(const[k,,n]of SEG)CLIP[k]=await Promise.all([...Array(n).keys()].map(async i=>createImageBitmap(await(await fetch(`clip-${k}${String(i+1).padStart(3,"0")}.jpg`)).blob())))}
// their images are not included: clip-w001.jpg, clip-f001.jpg…, extracted with ffmpeg
function paint(t){if(t<LD-.6||t>EN)return;const[k,at,n]=SEG.findLast(g=>t>=g[1])||SEG[0],i=Math.min(n-1,Math.max(0,Math.floor((t-at)*60)));if(k+i===shown)return;shown=k+i;const c=new OffscreenCanvas(1280,720);b=CLIP[k][i],p=i/60,q=ss(.78,1.1,p),r=ss(1.25,1.7,p),z=k==="f"?[mx(mx(.238,.05,q),0,r),mx(mx(0,.1,q),.2,r),mx(mx(.72,.9,q),.8,r)]:[0,0,1];   // the second film is framed tighter: one object at a time
 c.getContext("2d").drawImage(b,z[0]*b.width,z[1]*b.height,z[2]*b.width,z[2]*b.height,0,0,1280,720);up(0,c)}
const EM=1.5,BASE=.58*EM,END=(i,em=EM)=>(TY[i].e.at(-1)+.42)*em;
const X=[0,12.2,20.6,30.6];                                                // centre of each word along the line: one single tracking shot
const IV="#EFE9DD",FOG="#C7D2D8",NIGHT="#3A2C26",OR="#FF5A1F",CO="#1F3DFF";
// where and when the cursor lands
const LAND=[{t:2.5,x:()=>X[1]+2.55,z:.4,c:FOG},{t:4.0,x:()=>X[2]+END(2),z:.1,c:NIGHT},{t:5.5,x:()=>X[3]+END(3)+2.3,z:0,c:OR}];
const typeT=i=>.12+i*.098;                                                // when each letter of the first line is typed
function hero(t){                                                         // foot position, squash, roll
 const n=TXT[0].length,home=X[0]+END(0);
 if(t<2.0){let k=0;while(k<n&&typeT(k)<=t)k++;const e=i=>i<0?X[0]-TY[0].w/2*EM+.15:(TY[0].e[Math.min(i,n-1)]+.42)*EM+X[0],a=e(k-2),b=e(k-1),u=(t-typeT(k-1))/.085;
  const x=k<1?e(-1):mx(a,b,out(u,3)),h=k>0&&k<=n?.16*Math.sin(Math.PI*cl(u)):0,an=ss(1.62,1.98,t);return{p:[x,h,0],sq:1-.42*an+(k>0?.10*Math.sin(Math.PI*cl(u)):0),r:0,yaw:0}}
 let i=0;while(i<LAND.length&&t>=LAND[i].t)i++;
 const from=i===0?{x:home,z:0,t:1.98}:{x:LAND[i-1].x(),z:LAND[i-1].z,t:i<LAND.length?LAND[i].t-.62:99};
 if(i===LAND.length||t<from.t){const L=LAND[i-1],u=t-L.t,an=i<LAND.length?ss(from.t-.26,from.t,t):0;return{p:[L.x(),0,L.z],sq:1-.36*Math.exp(-u*9)*Math.cos(u*24)-.34*an,r:0,yaw:0}}
 const L=LAND[i],k=cl((t-from.t)/(L.t-from.t)),H=[1.55,1.7,2.0][i],w=-Math.PI*io(k,1.5)*(i?1:0)+(.5-Math.abs(k-.5))*(i===0?-.7:0);return{p:[mx(from.x,L.x(),k)+.76*Math.sin(w),4*H*k*(1-k)+.76*(1-Math.cos(w)),mx(from.z,L.z,k)],sq:1+.28*Math.abs(1-2*k)*ss(0,.14,k)-.34*(1-ss(0,.1,k)),r:w,yaw:0}}
function U(t){
 if(t<7){
  const c=hero(t);let i=0;while(i<LAND.length&&t>=LAND[i].t)i++;const L=i?LAND[i-1]:null,u=L?t-L.t:0,mat=i===1?1:i===2?2:0;
  const big=t>5.5?1+4.6*spr(u-.10,7,5):1,press=t>6.55?1-.955*inn((t-6.55)/.42,2.2)+.10*Math.sin(Math.PI*cl((t-6.4)/.2)):1,size=EM*1.02*big;
  // letters: the first line is typed, the others spring out of the floor from the impact outwards; everything jumps when it lands
  const w0=letters(0,k=>{const v=t-typeT(k);return{y:-.0+wob(v,.16,26,10)+Math.max(0,wob(t-2.0-Math.abs(k-15)*.03,.25,16,6)),s:v<0?0:pop(v/.13)}});
  const row=(j,at,x0)=>letters(j,k=>{const v=t-at-.03-Math.abs(TY[j].x[k]*EM+X[j]-x0)*.045;return{y:-1.25*(1-spr(v,13,8)),turn:.5*(1-spr(v,9,6)),s:v<0?0:1}});
  const j=Math.max(1,i),A0=i<2?[0,X[0],BASE,EM]:[i-1,X[i-1],BASE,EM],r0=i<2?w0:row(i-1,LAND[i-2].t,LAND[i-2].x()),r1=i?row(i,L.t,L.x()):null;
  const arr=Array.from({length:64},()=>[0,0,0,0]);r0.forEach((v,k)=>arr[k]=v);if(r1)r1.forEach((v,k)=>arr[28+k]=v);
  const cols=[IV,...LAND.map(l=>l.c)];arr[60]=[...col(cols[Math.max(0,i-1)]),0];
  const dark=i===2?ss(0,.16,u):i===3?1-ss(0,.12,u):0;arr[61]=[mx(1,.035,dark),i===2?.4+.6*spr(u,20,6)+.05*Math.sin(t*31)-.62*ss(4.9,4.96,t):0,i===3?ss(.45,.8,u):0,i===2?1:0];arr[62]=[TXT[i<2?0:i-1].length,0,0,0];arr[63]=[i?TXT[i].length:1,0,0,0];
  // one camera, always moving with the cursor
  const cx=c.p[0],f1=ss(1.95,2.6,t),f2=ss(3.35,4.1,t),f3=ss(4.8,5.6,t),up=io((t-5.55)/1.0,2.4);
  let ro=[mx(-6.2,cx-1.2,out(t/1.7,2))+.0,mx(.7,1.35,out(t/1.6,2)),mx(4.4,10.6,out(t/1.7,2))],ta=[mx(-5.2,cx*.55-.0,out(t/1.7,2)),.8,0];const wide=io((t-.25)/.95,2);ro=mv(ro,[.3,1.5,19.5],wide);ta=mv(ta,[.75,1.0,0],wide);
  ro=mv(ro,[X[1]+2.6-1.0*u,1.0,8.6-.5*u],f1);ta=mv(ta,[X[1]-.1,.95+.42*c.p[1],0],f1);
  ro=mv(ro,[X[2]-1.6+1.2*Math.max(0,t-4),.75,9.0],f2);ta=mv(ta,[X[2]+.45,.95+.42*c.p[1],0],f2);
  const x3=LAND[2].x();ro=mv(ro,[x3-2.6,.9,10.6],f3);ta=mv(ta,[x3-1.6,1.0+.42*c.p[1],0],f3);ro=mv(ro,[x3-6.5,.6,29],up);ta=mv(ta,[x3-2.2,4.05,0],up);const pr=ss(6.5,7,t);ro=mv(ro,[x3-3,4.2,14],pr);ta=mv(ta,[x3-1.0,1.2,0],pr);
  const late=Math.max(0,c.p[0]-ta[0]-2.7)*(t<5.5?ss(2.0,2.35,t):0);ro[0]+=late;ta[0]+=late;
  const [sx,sy]=L?shake(u,[.05,.07,.24][i-1],8):[0,0];ro=[ro[0]+sx,ro[1]+sy,ro[2]];
  const lamp=i===2;
  return{s:0,arr,A:[...c.p,size],B:[c.sq*press,c.yaw,c.r,mat],C:t>5.85?[0,0,0,0]:A0,D:r1?[i,X[i],BASE,EM]:[0,0,0,0],E:[L?c.p[0]:0,L?L.z:0,L?60*inn(u/.55,1.7)+.3:0,26],F:[...col(cols[i]),0],ro,ta,cam:[2,.05],
   key:lamp?[c.p[0],c.p[1]+.75,c.p[2]+.1,-.32]:[-.7,1.1,.85,.05],keyc:lamp?[26,11,3.4].map(v=>v*(.4+.6*spr(u,20,6))):[1.5,1.42,1.32]}}
 if(t<AP){                                                                // scene 1: a crowd of cursors. the hero runs, the crowd falls behind it
  const T0=9.5,st=Math.min(t,T0),fr=t>=T0,run=t<FA+.1?0:inn((st-FA-.1)/1.4,1.8),hz=t<FA+.1?2.6:2.6-38*run-4.2*ss(FA+.2,FA+1,st),front=hz+.1+9*(1-ss(FA+.1,FA+.7,st)),b=(st-7)*2,hx=mx(END(4,1.6)-1.1,0,ss(FA+.12,FA+.8,st));
  const arr=Array.from({length:64},()=>[0,0,0,0]);arr[60]=[...col(OR),0];arr[61]=[1,0,0,0];
  const j=t<FA?4:t<T0?5:t<HW?6:10,at=j===4?7.02:j===5?FA+.05:j===6?T0:HW,v=t-at,lag=j===5?ss(FA+.3,FA+1.1,t):0;
  letters(j,k=>({y:j>5?0:-1.4*(1-spr(v-k*.03,13,8))-(j===4?1.9*back((t-FA+.26-k*.02)/.2):0),turn:j>5?0:.5*(1-spr(v-k*.03,9,6))+.25*lag*Math.sin(t*22+k),s:j>5?pop((v-k*(j===6?.02:.075))/.12):v-k*.03<0?0:1})).forEach((q,k)=>arr[k]=q);arr[62]=[TXT[j].length,0,0,0];
  const beat=b%1,ph=(q=>q<.5?q*4:2+(q-.5)*8)(Math.max(0,st-FA-.125)),lp=cl((t-FA+.28)/.38),hop=t<FA+.1?2.3*Math.sin(Math.PI*lp*.86):mx(.98,.98,0)+.95*Math.abs(Math.sin(Math.PI*ph)),push=t<FA+.1?0:1;
  const f=ss(FA+.05,FA+.8,st),pull=io((t-CD)/1.5,2.2);
  let ro=mv([.6-.5*(t-7),7.5-2.4*out((t-7)/1.2),12.5-1.2*out((t-7)/1.4)],[.55,2.15,hz+8.2-1.0*Math.min(1,run)],f),ta=mv([0,.4,-1.5],[-1.1,2.25,hz-1.8],f);
  if(fr){const o=io((t-HW)/.9,1.6);ro=mv(ro,[2.6,1.75,hz+7.0],o);ta=mv(ta,[-1.0,2.2,hz-1.2],o);ro=mv(ro,[4,9.5,hz+15],pull);ta=mv(ta,[0,0,hz-2],pull);const dv=inn((t-AP+.36)/.36,2.2),cy=hop+.86,cx=hx-.17;ro=mv(ro,[cx,cy,hz+.72],dv);ta=mv(ta,[cx,cy,hz],io((t-AP+.42)/.3,2))}   // it dives into the cursor and comes out on a blank page
  const [sx,sy]=t<7.6?shake(t-7,.12,8):fr?t<T0+.22?shake(t-T0,.10,16):[0,0]:[run*.05*Math.sin(t*50)*f,run*.05*Math.cos(t*43)*f];ro=[ro[0]+sx,ro[1]+sy,ro[2]];
  const w=j===4?[4,-1.1,.58*1.6,1.6]:j===5?[5,-2.45,2.5,1.25]:[j,j===6?-2.75:-2.6,2.72,1.65],show=t<CD+.45?1:0,wz=j===4?2.6:j===5?hz-1.3:hz-.6;
  return{s:1,arr,A:[hx,hop,hz,t<7.15?.01:1.12*pop((t-7.15)/.3)],B:[1-.34*ss(FA-.46,FA-.3,t)*(1-ss(FA-.3,FA-.2,t))+.22*Math.sin(Math.PI*2*ph)*push,0,-.32*push*Math.cos(Math.PI*ph),t<FA+.4?1+26*io((t-FA+.12)/.42,1.6):99],C:[b,3+31*out((t-7)/1.4,1.6)+120*ss(FA-.3,FA+.7,t),front,0],D:show?w:[0,0,0,0],E:[0,wz,t>7.6?999:60*inn((t-7)/.42,1.6)+2.2,30],F:[...col("#86CDB2"),0],ro,ta,cam:[mx(2,1.55,run),.045],key:[-.75,1.05,.7,.04],keyc:[1.65,1.55,1.42],
   look:{fringe:.006*run*(fr?0:1),code:[inn((t-CD)/.7,1.5),mx(46,64,ss(CD,AP,t)),Math.floor((t-CD)*9),ss(CD+.35,CD+.6,t)*(1-ss(AP-.12,AP,t))],codec:[.42,.56],flash:0}}}
 if(t<EN){                                                                  // scene 2: "now film my app". the cursor jumps and lands as a screen that plays a real film
  const u=t-AP,n=TXT[9].length,wd=TY[9].w/2*EM,tk=k=>.08+k*.052,at=k=>k<0?-wd+.15:(TY[9].e[Math.min(k,n-1)]+.42)*EM;let k=0;while(k<n&&tk(k)<=u)k++;
  const J0=LD-.5,q=cl((t-J0)/.5),v=t-LD,X0=EN-.36,z=cl((t-X0)/.36),e7=END(7,1.06)-.45,ty=k<1?at(-1):mx(at(k-2),at(k-1),out((u-tk(k-1))/.06,3)),m=io((q-.15)/.75,2)*(1-io(z/.85,2));
  const x=t<J0?ty:t<X0?mx(at(n-1),0,q):mx(0,e7,z),y=t<J0?0:t<X0?4*1.7*q*(1-q):4*1.1*z*(1-z),an=ss(J0-.24,J0,t)*(q<=0)+.5*ss(X0-.16,X0,t)*(1-ss(0,.35,z)),sq=1-.36*an-(v>0&&z<=0?.13*Math.exp(-v*8)*Math.cos(v*22):0)+.2*Math.sin(Math.PI*q);
  const arr=Array.from({length:64},()=>[0,0,0,0]);arr[60]=[...col(IV),0];arr[61]=[1,0,0,0];letters(9,i=>({y:Math.max(0,wob(t-J0-(n-i)*.02,.2,24,8))-1.7*inn((t-J0-.14-(n-1-i)*.018)/.2),turn:0,s:u<tk(i)?0:pop((u-tk(i))/.12)})).forEach((r,i)=>arr[i]=r);arr[62]=[n,0,0,0];
  const a=out(u/.85,2),ax=io(u/.95,1.8),b=ss(J0,LD+.1,t),c=ss(X0,EN,t),[sx,sy]=v>0?shake(v,.10,9):[0,0];let ro=mv([0,.55,.85],[0,1.5,17.6],a),ta=mv([0,.55,0],[0,.95,0],a);ro[0]=mx(ty,.75,ax);ta[0]=mx(ty,.45,ax);
  ro=mv(ro,[1.5-1.1*Math.max(0,v),2.15,17.2-.5*Math.max(0,v)],b);ta=mv(ta,[0,1.95,0],b);const e=io((t-LD-.05)/.5,2.4),kick=Math.max(...[1.5].map(q=>t>LD+q?.55*Math.exp(-(t-LD-q)*9):0));ro=mv(ro,[0,2.42,9.12-.05*Math.max(0,v)-kick],e);ta=mv(ta,[0,2.42,0],e);ro=mv(ro,[-1.4,1.5,14.4],c);ta=mv(ta,[0,.15,0],c);
  return{s:2,arr,A:[x,y,0,1],B:[0,0,0,ss(.55,.95,m)],C:[mx(.29*1.02,4.25,m),mx(.5*1.02,2.42,m),mx(.17*1.02,.15,m),sq],D:t<LD?[9,0,BASE,EM]:[0,0,0,0],E:[0,0,v>0?60*inn(v/.5,1.7)+.3:0,30],F:[...col(LIL),0],ro:[ro[0]+sx,ro[1]+sy,ro[2]],ta:[ta[0]+sx,ta[1]+sy,0],cam:[2,.03],key:[-.7,1.1,.85,.05],keyc:[1.5,1.42,1.32],
   look:{code:[1-out(u/.36,1.5),mx(64,40,ss(0,.6,u)),Math.floor(t*9),0],codec:[.5,.52]}}}
 // the name, then an empty line
 const u=t-EN,bye=t-BY,j=bye<0?7:8,arr=Array.from({length:64},()=>[0,0,0,0]);arr[60]=[...col(LIL),0];arr[61]=[1,0,0,0];
 letters(j,k=>{const v=j===7?u-.03-(TXT[7].length-1-k)*.026:bye-.62-k*.06;return{y:-1.4*(1-spr(v,13,8)),turn:.5*(1-spr(v,9,6)),s:v<0?0:1}}).forEach((q,k)=>arr[k]=j===7&&bye>-.35?[q[0],-1.8*back((bye+.35-k*.006)/.25),q[2],q[3]]:q);arr[62]=[TXT[j].length,0,0,0];
 const e7=END(7,1.06)-.45,n8=TXT[8].length,wd=TY[8].w/2*EM,typed=cl((bye-.56)/.06/n8),x8=mx(-wd+.2,END(8),typed)-.35,hopk=cl((bye+.05)/.5),x=bye<-.05?e7:bye<.5?mx(e7,-wd+.2,hopk):x8,y=bye>-.05&&bye<.45?4*1.5*hopk*(1-hopk):0;
 const blink=bye>1.45?(Math.floor((bye-1.45)/.32)%2?.001:1):1,an=ss(-.30,-.05,bye)*(bye<-.05?1:0),land=j===7?u:bye-.45;
 return{s:0,arr,A:[x,y,0,mx(1.06,1.5,ss(-.1,.4,bye))*1.02*blink],B:[(1-.36*an-.3*(land>0?Math.exp(-land*9)*Math.cos(land*24):0)+(u>1.2&&bye<-.4?.22*wob((u*2)%2*.5,1,24,7):0)),0,bye>-.05&&bye<.45?2*Math.PI*io(hopk,1.6):0,0],C:[j,j===7?-.45:-.35,j===7?.58*1.06:BASE,j===7?1.06:EM],D:[0,0,0,0],E:[j===7?e7:0,0,j===7?60*inn(u/.5,1.7)+.3:60,30],F:[...col(IV),0],
  ro:j===7?[mx(-1.4,.8,out(u/3.2,1.5)),1.5,14.4-.3*u]:[mx(.8,-.2,out(bye/.9)),1.2,mx(13.4,11.5,out(bye/.9))],ta:j===7?[0,.15,0]:[0,mx(1.0,.9,out(bye/.6)),0],cam:[2,.03],key:[-.7,1.1,.85,.05],keyc:[1.6,1.5,1.4]}
}
const say=(x,s,X,Y,t,a,b,{size=44,w=600,c="#1a1a1e",al="left"}={})=>{if(t<a||t>b+.2)return;const k=out((t-a)/.35),q=inn((t-b)/.2);x.save();x.beginPath();x.rect(-50,Y-size*1.02,W+100,size*1.34);x.clip();x.font=`${w} ${size}px Film`;x.letterSpacing=-size*.035+"px";x.textAlign=al;x.fillStyle=c;x.fillText(s,X,Y+(1-k)*size*1.4-q*size*1.4);x.restore()};
// name tag, like the cursor of somebody else in a shared document. it opens until it is the whole picture, then closes on the next film's tag
const tagw=(x,s)=>{x.font="700 56px Film";x.letterSpacing="-1.7px";return x.measureText(s).width+72};
const box=(x,l,y,w,h,r)=>{x.fillStyle=CO;x.beginPath();x.roundRect(l,y,w,h,[r,r*.15,r,r]);x.fill()};
function tags(x,t){const i=SEG.findLastIndex(g=>t>=g[1]);if(t<LD+.08||t>=EN)return;const[,a,,s]=SEG[i],w=tagw(x,s),y=56,n=SEG[i+1],o=n?inn((t-n[1]+.20)/.18,2.6):0,c=i?1-out((t-a-.02)/.26,3):0,f=Math.max(o,c),k=i?1:spr(t-LD-.08,16,9),q=n?0:inn((t-EN+.56)/.12);
 const m=(p,v)=>p+(v-p)*f;x.save();if(f===0){x.translate(W-50,y);x.scale(k*(1-q)+.001,k*(1-q)+.001);x.translate(50-W,-y)}
 box(x,m(W-50-w,-20),m(y,-20),m(w,W+40),m(104,H+40),26*(1-f)+.01);x.globalAlpha=cl(1-f*5);x.fillStyle="#fff";x.textAlign="left";x.fillText(s,W-50-w+36,y+71);x.restore()}
function over(x,t){const S=(...a)=>say(x,...a),C={al:"center",c:"#fff"};
 S("Every frame is code.",W/2,H/2+40,t,CD+.42,AP-.34,{...C,size:150,w:800});
 S("Not one generated image.",W/2,H/2+150,t,CD+.55,AP-.34,{...C,size:64});
 tags(x,t);
 S("A Claude Code skill that films your project.",W/2,H-218,t,EN+.42,99,{al:"center",size:72});
 S("github.com/Juiiceee/video-spectaculaire",W/2,H-125,t,EN+.7,99,{al:"center",size:54});
 return t>CD+.3}
