const FILM={dur:20,ramp:[[0,0],[6.35,6.35],[7.05,6.7],[9.45,9.1],[10.31,9.42],[11.55,10.66],[11.89,11.35],[12.44,11.9],[12.95,12.2],[17.2,16.45],[17.95,17.45],[20,19.5]],cuts:[1.25,1.75,2.5,4.25,5.75,14.5,17.75],look:{bloom:.03,vig:.10}};
const YR=["14","11","11","11","11","11","85","85","85","14","14",0,0,"98","15","15","15","15","08","08","05",0,0,0];
function ui(n=19,leg=1,hdr=1){const k=100,w=724,h=1510,c=new OffscreenCanvas(w*2,h*2),x=c.getContext("2d");x.scale(2,2);x.fillStyle="#fff";x.fillRect(0,0,w,h);
 const cx=v=>(v+3.62)*k,cy=v=>(7.55-v)*k;x.fillStyle="#111112";x.font="600 84px Film";x.letterSpacing="-4px";x.fillText("The cellar",44,170);x.letterSpacing="0px";x.font="400 32px Film";x.fillStyle="#666668";x.fillText(n+" bottles · 24 slots",46,224);
 let q=44;x.font="500 28px Film";for(const[a,on]of[["All",1],["Ready"],["Drink soon"],["Wait"],["Red"]]){const z=x.measureText(a).width+48;x.fillStyle=on?"#111112":"#f1f1ef";x.beginPath();x.roundRect(q,262,z,64,32);x.fill();x.fillStyle=on?"#fff":"#444446";x.fillText(a,q+24,304);q+=z+14}
 x.fillStyle="#f3f2f0";x.beginPath();x.roundRect(14,368,w-28,625,44);x.fill();if(hdr>0){x.globalAlpha=hdr;x.fillStyle="#111112";x.font="600 40px Film";x.fillText("Rack",50,440);x.font="400 28px Film";x.fillStyle="#666668";x.textAlign="right";x.fillText(n+"/24",w-50,438);x.textAlign="center";x.font="500 22px Film";
 for(let i=0;i<6;i++)x.fillText(i+1,cx(i-2.5),500);for(let i=0;i<4;i++)x.fillText("ABCD"[i],26,cy(1.85-i)+8);}x.globalAlpha=1;YR.forEach((y,i)=>{if(y)return;x.fillStyle="#e3e1dd";x.beginPath();x.arc(cx(i%6-2.5),cy(1.85-(i/6|0)),34,0,7);x.fill()});
 if(leg){q=30;x.font="500 24px Film";x.textAlign="left";for(const[a,b]of[["Wait","#4c78e8"],["Ready","#18a558"],["Peak","#e5a400"],["Drink soon","#f4631e"],["Past","#c2447a"]]){x.strokeStyle=b;x.lineWidth=5;x.beginPath();x.arc(q+10,1050,9,0,7);x.stroke();x.fillStyle="#666668";x.fillText(a,q+30,1058);q+=x.measureText(a).width+56}}
 x.fillStyle="#f3f2f0";x.beginPath();x.roundRect(22,1330,w-44,150,75);x.fill();x.fillStyle="#b0163a";x.beginPath();x.arc(w/2,1405,48,0,7);x.fill();x.fillStyle="#fff";x.fillRect(w/2-20,1402,40,6);x.fillRect(w/2-3,1385,6,40);x.font="500 24px Film";x.textAlign="center";[["Home",110],["Cellar",230],["Wines",w-230],["Journal",w-110]].forEach(([a,p])=>{x.fillStyle=a==="Cellar"?"#111112":"#666668";x.fillText(a,p,1414)});return c}
function atlas(){const c=new OffscreenCanvas(1500,2000),x=c.getContext("2d");x.textAlign="center";x.textBaseline="middle";x.fillStyle="#fff";x.font="600 104px Film";YR.forEach((y,i)=>y&&x.fillText("’"+y,(i%6+.5)*250,((i/6|0)+.5)*250+6));
 x.fillStyle="#f4ecd8";x.fillRect(0,1000,1500,1000);x.strokeStyle="#9a7a34";x.lineWidth=8;x.strokeRect(330,1060,840,880);x.lineWidth=2;x.strokeRect(348,1078,804,844);x.fillStyle="#3a1518";x.font="italic 500 62px Georgia";x.fillText("Clos",750,1240);x.font="700 128px Georgia";x.fillText("Perrelune",750,1360);x.fillStyle="#9a7a34";x.fillRect(600,1460,300,4);x.fillStyle="#3a1518";x.font="500 60px Georgia";x.fillText("P A U I L L A C",750,1560);x.font="700 150px Georgia";x.fillText("2011",750,1740);return c}
function setup(){up(0,ui());up(1,atlas());type(0,"Not yet.",{font:"800 100px Film"});type(8,"Kve knows\nwhen.",{font:"800 100px Film"});type(9,"Avocados?\nYou’re on your own.",{font:"800 100px Film"});type(1,"N   w.",{font:"800 100px Film"});type(2,"Too late.",{font:"800 100px Film"});type(4,"Kve",{font:"700 100px Film"});type(10,"Not yet.",F8);type(11,"Now.",F8);type(5,"Wine does it too.",{font:"800 100px Film"});type(6,"Tonight?",{font:"800 100px Film"});type(7,"This one.",{font:"800 100px Film"});for(let y=2010;y<=2026;y++)YT[y]=1}
const YT={},F8={font:"800 100px Film"};

const SUN=[-.7,1.2,.9,.05],K=[1.75,1.62,1.45],INK="#241618";
// ---------- the cellar through the years: vintage in, ready, peak ----------
const LIFE=YR.map(y=>({"14":[2016,2021,2099],"11":[2013,2023,2024],"85":[2000,2001,2099],"98":[2002,2010.5,2099],"15":[2017,2099,2099],"08":[2011,2016,2099],"05":[2000,2012,2099]})[y]);
const yearAt=t=>2010+16*io((t-7.1)/2.35,1.7),tOf=y=>{let a=7.1,b=9.45;for(let i=0;i<24;i++){const m=(a+b)/2;yearAt(m)<y?a=m:b=m}return(a+b)/2};
const EV=LIFE.map((l,i)=>i>1&&i<6?[9.26+i*.05,-9,-9]:l&&l.map((y,k)=>y<2010?-9:y>2026?99:tOf(y+(i*7%5)*.13)));
const bottles=(t,flat)=>LIFE.map((l,i)=>{if(!l)return[0,0,-1,0];const[a,b,c]=EV[i],ins=cl((t-a)/.3),st=ss(b,b+.12,t)+ss(c,c+.12,t),rest=mx(mx(.04,.22,ss(b,b+.1,t)),.5,ss(c,c+.1,t));
 return[mx(3.2*(1-out(ins,3))+rest+.55*Math.max(0,wob(t-b,1,9,6))+.8*Math.max(0,wob(t-c,1,9,5))+wob(t-a-.2,.12,26,9),.03,flat),st,t<a?-1:t<a+.1?0:pop((t-a-.1)/.25),0]});
let shownYear=0,shownN=190;
function paint(t){const y=Math.floor(yearAt(t)+1e-6);if(t>5.7&&t<11&&y!==shownYear){shownYear=y;type(3,String(y),{font:"800 100px Film"})}if(t>5.7&&t<14.5){const n=EV.filter(e=>e&&t>e[0]+.15).length,g=t>10.0?1:0,h=Math.round(8*(1-ss(7.2,7.42,t)+ss(9.45,9.7,t)))/8,id=n*100+g*10+h;if(id!==shownN){shownN=id;up(0,ui(n,g===1,h))}}}
// ---------- shots ----------
const avo=(c,A,B,E,C,D,ro,ta,z,o={})=>({s:0,A,B,E:[E[0]||0,E[1]||0,E[2]||1,E[3]||0],C,D,F:[...(Array.isArray(c)?c:col(c)),0],ro,ta,cam:[z,.03],key:SUN,keyc:K,...o});
function U(t){
 if(t<1.25){const h=fall(t+.12,2.6,26,.22),hit=t-.327,s=wob(hit,.10,34,10),[a,b]=shake(hit,.035,9);       // 1. drops like a stone, the words jump out of the floor
  return avo("#ff9fb2",[2.0,.62+h,.1,-.10*Math.exp(-Math.max(0,hit)*4)*Math.cos(Math.max(0,hit)*13)*(hit>0)+.02],[.5+.25*out(hit/1),0,0,0],[0,Math.max(0,s),1],[0,-.72,1.12,0],[-1.2+1.72*spr(hit-.02,11,8),-.5,0,0],[-.25+.25*t+a,1.05+b,7.2-.35*t],[-.05+a,.82+b,0],2)}
 if(t<1.75){const u=t-1.25,x=mx(-3.6,1.5,out(u/.6,1.7));                                                       // 2. from above: it rolls past, still hard
  return avo("#ffc93c",[x,.5,1.05,1.571],[x*2.1,.12,0,0],[0,0,1],[0,-.05,1.15,1],[.1+.10*Math.max(0,wob(u-.16,1,20,8)),-.75,0,0],[.15*u,6.4,.9],[.15*u,0,.05],2,{up:[.06*u,0,-1]})}
 if(t<2.5){const u=t-1.75;return avo("#b9a4f4",[1.47+.03*Math.sin(u*70)*Math.exp(-u*7),.62,1.6,.05*Math.sin(u*60)*Math.exp(-u*8)],[.9,.4,0,0],[0,Math.max(0,wob(u,.12,40,9)),1],[0,-1.02,.92,0],[.5,-1.4,0,0],[1.25-.2*u,.36,5.3-.8*u],[.15,.80,0],1.9)}  // 3. low, close, poked
 if(t<4.25){const u=t-2.5,o=io((u-.10)/.55,2.6),z=out(u/1.75,2);                                                 // 4. opens like a book. time stops
  const ax=-1.02,em=1.86,sp=spr(u-.50,8,5.5);
  return avo(mixc("#7a2f2a","#ff7a59",ss(.05,.6,u)),[mx(0,-.36,o)+.68*o,.66,.25,0],[.9*(1-o)*(1-u*.2),1,o,.05*Math.max(0,wob(u-.6,1,18,7))],[0,wob(u-.55,.03,16,5),1.04,9*inn((u-.52)/.5,2)],[1,.04,em,0],[-1.0+1.67*sp,.18,1,0],[mx(-1.5,.35,z),mx(.8,1.0,z),mx(4.6,5.9,z)],[mx(0,.05,o),mx(.66,.80,z),0],2,{key:[mx(-1.6,-.6,z),1.0,mx(.5,1.1,z),.05],keyc:K.map(v=>v*mx(.35,1.0,ss(.1,.6,u))),look:{sat:1.06}})}
 if(t<5.75){const u=t-4.25,sl=spr(u-.05,8,4.5),pit=inn((u-.58)/.82,1.9),g=1-ss(0,.25,u)*.0;                    // 5. everything sags; the stone drops out and rolls at us
  const px=mx(-1.58,-.30,out(cl((u-.5)/.95),1.4)),pz=.62+4.34*pit,py=.205+Math.max(0,.30*(1-Math.pow(cl((u-.42)/.16),2)));
  return avo("#a7b3ae",[-.98,.62-.19*sl,.35,.10*sl],[0,1.35+.65*ss(0,.3,u),1,u<.42?.02:-9],[0,.75*sl,1,-60],[2,.98,.86,0],[.33-.03*sl,-.6,0,.55*sl],[mx(.1,-.3,pit),mx(1.0,.23,pit),mx(6.8,5.35,pit)],[mx(0,-.3,pit),mx(.78,.205,pit),0],2,{arr:[[px,py,pz,u<.42?0:.205],[pit*9+u,1-ss(.8,1.4,u),0,0]],keyc:K.map(v=>v*.66),look:{sat:mx(.8,1,pit),exp:.96}})}
 if(t<14.5){                                                                                            // 6-9. the wall of bottles, which was a phone all along
  const flat=io((t-9.76)/.6,2.4),arr=bottles(t,flat),y=yearAt(t),run=ss(7.1,7.4,t)*(1-ss(9.2,9.5,t)),day=(y*.5)%1*Math.PI,Y="#ffc93c";
  const key=mv([-1.0,.85,1.0,.05],[Math.cos(day)*1.5,.35+.55*Math.sin(day),.75,.05],run),kc=K.map((v,i)=>v*mx(1,.45+.65*Math.sin(day),run)*[1,mx(1,.93,run),mx(1,.82,run)][i]);
  const w=t<7.1?[.05,-2.40,.5,.72,5]:t<9.98?[.1,3.22,.35,.95,3]:t<11.66?[12.2,3.0,-1.4,2.1,8]:t<12.55?[7.55,1.1,-.6,1.36,6]:[13.3,-.2,1.2,1.75,7];
  let A=[w[0],w[1],w[2],w[3]];const slot=w[4];
  if(slot===5){A[2]=mx(5.5,.5,out((t-5.90)/.34));A[1]-=3.2*inn((t-6.86)/.24)}if(slot===3){A[1]+=.0;A[3]*=mx(.0,1,pop((t-7.1)/.22))+.10*Math.max(0,1-(y%1)*3)*run;if(t>9.55)A[1]+=9*inn((t-9.55)/.25)}
  if(slot===8){A[0]=mx(34,12.2,spr(t-10.16,7,6));if(t>11.42)A[1]+=16*inn((t-11.42)/.22)}if(slot===6)A[1]=mx(-9,1.1,spr(t-11.7,9,7))-20*inn((t-12.2)/.3);if(slot===7)A[1]=mx(14,-.2,out((t-13.05)/.25,2))+wob(t-13.25,.3,24,8)
  // the bottle: comes out of slot A2, grows, turns upright, lands
  const u=t-12.29,e=out(u/.42,2.2),q=io((u-.34)/.62,2.2),sc=mx(.70,3.15,io((u-.05)/.85,2)),th=-Math.PI/2*(1-q),c0=[-1.5,1.85,-1.6*sc+3.3*sc*e],c1=[7.4,-7.65+1.6*sc,3.2];let c=mv(c0,c1,q);c[1]+=3.6*Math.sin(Math.PI*q);
  const pick=io((t-11.7)/.4,2.4);if(pick>0)arr.forEach((a,i)=>{if(a[2]<0)return;const k=cl(pick*1.5-(i%6+(i/6|0))*.06);if(i>0&&i<6){a[0]+=.35*k+.5*Math.max(0,wob(t-11.8-i*.05,1,14,6));a[3]=.16*k}else{a[3]=-.66*k;a[2]*=1-k}});
  if(t>10.2&&t<11.6)arr.forEach((a,i)=>{if(a[2]>0){const w=Math.max(0,wob(t-10.28-(i%6+(i/6|0))*.055,1,13,4.5));a[0]+=.75*w;a[3]=.10*w}});   // the rack answers, slot after slot
  const nA=tOf(2013)+.16,nN=tOf(2024)+.02,wd=t>nA&&t<9.62?(t<nN?10:11):0;
  const land=t-13.25;const up3=[0,Math.cos(th),-Math.sin(th)],base=u<0?[0,-60,0]:c.map((v,i)=>v-up3[i]*1.6*sc),[sx,sy]=shake(land,.22,8);
  if(u>0)arr[1][3]=-.0;if(u>-.25&&u<.2)arr[1][3]=.35*Math.max(0,Math.sin((u+.25)/.45*Math.PI));
  const back1=io((t-5.75)/.72,2.4),dolly=ss(6.4,9.6,t),far=io((t-9.42)/1.1,2.8),p5=cellp(20);
  let ro=mv([p5[0]+.0,p5[1],.46],[-.5,-1.3,9.6],back1),ta=mv([p5[0],p5[1],0],[0,-.72,0],back1);
  ro=mv(ro,[mx(-3.6,3.4,dolly),mx(-.6,2.0,dolly),12.6],ss(6.8,7.5,t));ta=mv(ta,[mx(-.2,.1,dolly),.62,0],ss(6.8,7.5,t));const one=ss(7.35,8.0,t)*(1-io((t-9.42)/.95,2.6));ro=mv(ro,[mx(-1.5,.5,ss(7.4,9.4,t)),2.2,mx(6.2,5.6,ss(7.4,9.4,t))],one);ta=mv(ta,[-.10,2.50,0],one);
  ro=mv(ro,[5.6-2.2*ss(10.6,14,t),2.6,30.5-1.5*ss(10.9,13.9,t)],far);ta=mv(ta,[6.0,1.55,0],far);
  const near=io((t-11.45)/.62,2.6)*(1-io((t-12.37)/.8,2.2));const hero=io((t-12.77)/.72,2.4);ro=mv(ro,[7.4+.9*ss(13.2,14.2,t),-.2,27.5],hero);ta=mv(ta,[9.6,-2.62,2.4],hero);ro=mv(ro,[1.4,2.4,16.5],near);ta=mv(ta,[3.5,.95,0],near);
  let top=io((t-13.97)/.52,2.6);ro=mv(ro,[7.4,12.6-9.15*inn((t-14.24)/.26,2),3.22],top);   // it dives onto the capsule until red is all there is
 ta=mv(ta,[7.4,2.4,3.2],top);
  const shut=ss(7.45,7.9,t)*(1-ss(9.16,9.34,t)),wash=wd===11?.36+6*io((t-nN)/.34,2)*(1-inn((t-9.40)/.2,1.6)):0;for(let i=2;i<6;i++)if(arr[i][2]<0)arr[i][3]=shut;
  return{s:1,arr,A,B:wd?[wd===10?.50:.46,1.80+(1-spr(t-(wd===10?nA:nN),11,7))*-1.6+2.5*inn((t-9.42)/.2),.62,wd===10?.74:1.28]:[...base,u<0?0:sc],C:[1-flat,0,0,0],D:wd?[wash,wd,-1,slot]:[th,.35*(1-q)+.0,u>=0&&u<.5?1:0,slot],E:[mx(0,.14,far),mx(.02,.06,flat),1,far>.001||t>9.5?7.65:0],F:[...mixc(Y,Y,0),0],ro:[ro[0]+sx,ro[1]+sy,ro[2]],ta:[ta[0]+sx,ta[1]+sy,ta[2]],up:top>.6?[0,1-top,-top-.01]:[0,1,0],cam:[mx(1.9,2.15,far),mx(.045,.06,far)],key:mv(key,[-1.0,1.2,.9,.05],far),keyc:kc.map(v=>v*mx(1,.86,far))}}
 if(t>=17.75){const u=t-17.75,sl=spr(u-.75,8,4.5);return avo("#ff9fb2",[1.6,.62-.19*sl,.4,.14*sl],[.75,mx(1,2,ss(.6,1,u)),0,0],[0,Math.max(0,.75*sl)+wob(u,.05,30,9),1],[9,-.98,.36,0],[mx(-.6,.37,spr(u-.05,9,7)),-.5,0,.0],[0,1.0,6.2-.25*u],[0,.98,0],2,{keyc:K.map(v=>v*mx(1,.7,ss(.6,.9,u))),look:{sat:mx(1,.55,ss(.6,.95,u))}})}
 const u=t-14.5,m=io((u-.36)/.62,2.4),pit=u<.26?0:u>.83?9:5.6*Math.pow((u-.26)/.42,1.5),sl=io((u-.75)/.5,2.4),v=(u-.34);                                       // 10. seen from above the bottle is a ring: the capsule pops, the logo stays
 return{s:4,A:[cl(m+wob(u-.78,.10,16,7),0,1.06),pit,(1-m)*-.05+2*Math.PI*0,0],B:[-1.62*sl,.10*sl,0,0],C:[1.15,.12-3.4*(1-spr(u-1.0,8,6.5)),1.75,4],E:[0,0,1,0],D:[0,0,0,0],F:[...mixc("#ffbd36","#ffe9d6",ss(.3,.75,u)),0],ro:[mx(-.9,1.1,ss(.9,3.4,u))*sl,-.15*sl,mx(mx(1.38,5.55,out(u/.36,2.2)),8.1,io((u-.24)/.81,2.2))],ta:[0,mx(0,-.52,sl),0],cam:[2.2,.02],key:[mx(-.7,-1.5+.62*u,sl),mx(-.6,1,io((u-.1)/.8,2)),1.5,.05],keyc:K.map(v=>v*mx(1,.72,m))}
}
const cellp=i=>[i%6-2.5,1.85-(i/6|0)];
// ---------- 2D layer: small type, sharp, blurred with its own motion ----------
const say=(x,s,X,Y,t,a,b,{size=44,w=600,c=INK,al="left"}={})=>{if(t<a||t>b+.2)return;const k=out((t-a)/.35),q=inn((t-b)/.2);x.save();x.beginPath();x.rect(-50,Y-size*1.02,W+100,size*1.34);x.clip();x.font=`${w} ${size}px Film`;x.letterSpacing=-size*.03+"px";x.textAlign=al;x.fillStyle=c;x.fillText(s,X,Y+(1-k)*size*1.4-q*size*1.4);x.restore()};
function over(x,t){let n=0;const S=(...a)=>say(x,...a);
 S("Monday",100,H-84,t,.12,1.03);S("Tuesday",100,H-84,t,1.27,1.6);S("Wednesday",100,H-84,t,1.78,2.29);S("Thursday, 7:42 pm",100,H-84,t,3.0,4.03,{c:"#fff7ea"});S("Thursday, 7:51 pm",100,H-84,t,4.27,5.2);
 S("Your whole wine cellar, bottle by bottle.",1290,730,t,10.42,11.4,{size:46,al:"center"});
 S("At its peak, in slot A2.",968,520,t,13.24,13.98,{size:54});
 S("Know what to open tonight.",W*.5,H-232,t,15.8,17.55,{size:76,al:"center"});S("Free, open source, on your own server.",W*.5,H-142,t,16.0,17.55,{size:46,al:"center"});S("github.com/Juiiceee/kve",W*.5,H-72,t,16.1,17.55,{size:46,al:"center"});
 return true}
