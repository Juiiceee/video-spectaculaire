#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uSeed; uniform int uScene; uniform float uT; uniform vec4 uA,uB; uniform vec3 uRo,uTa; uniform vec2 uCam;
uniform sampler2D uPrev,uUI,uYear; out vec4 O;
#define PI 3.14159265
uint rs; float R(){rs=rs*747796405u+2891336453u;uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u;return float((w>>22u)^w)/4294967296.;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float drop(vec3 p,vec3 c,float r){p-=c;p.y/=uB.w;p.xz*=1.+.35*smoothstep(-.2*r,1.6*r,p.y);return (length(p)-r)*.8;}
float cone(vec3 p,float h,float a,float b){float y=clamp(p.y/h,0.,1.);return (length(p-vec3(0,y*h,0))-mix(a,b,pow(y,.6)))*.85;}

// ---- rack: 6x4, same layout as the demo cellar. 0 empty 1 red 2 sweet 3 fortified
int cell(ivec2 c){int i=c.y*6+c.x;
 if(i<6)return 1; if(i<9)return 2; if(i<11)return 1; if(i==11||i==12)return 0; if(i==13)return 2; if(i<18)return 1; if(i<20)return 1; if(i==20)return 3; return 0;}
int ord(ivec2 c){int i=c.y*6+c.x;return i<12?i:i<18?i-2:i-2;}
ivec2 inv(int k){int i=k<11?k:k+2;return ivec2(i%6,i/6);}
float fillOf(ivec2 c){return cell(c)==0?0.:smoothstep(-.35,1.,(uT-float(ord(c)))*1.2);}
vec3 wine(int k){return k==1?vec3(2.2,19.,14.):k==2?vec3(.7,5.2,19.):vec3(2.6,8.,15.);}
ivec2 cid(vec3 p){return ivec2(clamp(floor(p.xz+vec2(3.,2.)),vec2(0),vec2(5,3)));}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}

float H(float x){float u=(x+3.2)/6.4*30.; // the app's real curve, 2026..2056
 float h=mix(.76,1.,smoothstep(0.,1.2,u));h=mix(h,.62,smoothstep(9.,11.,u));h=mix(h,.31,smoothstep(19.,20.3,u));h=mix(h,.12,smoothstep(28.4,30.,u));
 float w=uA.y*(sin(x*1.9+uT*7.)+.5*sin(x*4.3-uT*11.))+.010*sin(x*3.1+uT*2.);
 return h*1.95+w+uA.x;}

float liq(vec3 p){
 if(uScene==0){float r=length(p.xz),t=uA.x;float d=p.y*.72;
  if(t>0.){float fr=smoothstep(.0,.5,.25+2.1*t-r);
   float h=.10*cos(r*7.2-t*9.)*exp(-r*.42)*smoothstep(.1,.8,r)*fr*exp(-t*.35)-(.42*exp(-t*3.)+.14*smoothstep(.2,.6,t))*exp(-pow((r-.55*smoothstep(.2,.7,t))*3.,2.));
   d=(p.y-h)*.66;
   float ch=.62*sin(PI*clamp(t/.55,0.,1.));if(ch>.02){float a=atan(p.z,p.x),R1=.24+.75*t+.16*max(p.y,0.);d=smin(d,max(abs(r-R1)-.022,p.y-ch*(1.+.18*cos(a*11.)))*.6,.10);
    float b=floor(a*11./(2.*PI)+.5)*2.*PI/11.,R2=.24+.75*t+.19*ch;d=smin(d,length(p-vec3(cos(b)*R2,ch*1.17,sin(b)*R2))-.038,.06);}
   if(uA.z>.02){vec3 q=p;q.x+=.03*sin(p.y*3.);float g=clamp(uA.z/.7,0.,1.);d=smin(d,cone(q+vec3(0,.35,0),uA.z+.35,.27*g,.07*g),.36);d=smin(d,length(q-vec3(0,uA.z+.05,0))-.13*g,.16);}
   float bd=r-(.35+1.25*t);if(bd>.25)d=min(d,bd);else for(int i=0;i<10;i++){float f=float(i),a=f*2.4+.5,v=.5+.7*h1(f+3.),y=.2+(1.7+1.3*h1(f+9.))*t-1.7*t*t;if(y>-.1)d=min(d,length(p-vec3(cos(a)*(.25+v*t),y,sin(a)*(.25+v*t)))-(.016+.028*h1(f+20.)));}}
  if(uA.w>0.)d=min(d,drop(p,vec3(0,uA.y,0),uA.w));
  return d;}
 if(uScene==1){float d=1e3;
  if(p.y<.6){ivec2 c=cid(p);float f=fillOf(c);
   vec3 q=p-vec3(float(c.x)-2.5,0,float(c.y)-1.5);
   if(f>0.)d=ell(q-vec3(0,.02,0),vec3(.40*sqrt(f),.15*f+.03,.40*sqrt(f)));
   else d=max(.12,length(q)-.45);
   d=min(d,.62-min(abs(q.x),.5)); }
  float fk=floor(uT);
  for(int i=0;i<4;i++){float k=fk+1.+float(i);if(k>18.||k<0.)continue;ivec2 c=inv(int(k));float e=k-uT;
   d=min(d,drop(p,vec3(float(c.x)-2.5,.12+e*.55+e*e*.16,float(c.y)-1.5),.15));}
  float f=uT-fk;float ht=.34*sin(PI*clamp(f*1.35,0.,1.));
  if(fk>=0.&&fk<19.&&ht>.02){ivec2 c=inv(int(fk));vec3 q=p-vec3(float(c.x)-2.5,0,float(c.y)-1.5);
   float a=atan(q.z,q.x),l=length(q.xz),r0=.16+.12*f;
   float cr=max(abs(l-r0-.30*max(q.y,0.))-.018,max(q.y-ht*(1.+.2*cos(a*9.)),-q.y));d=smin(d,cr*.6,.05);
   float b=floor(a*9./(2.*PI)+.5)*2.*PI/9.,R2=r0+.36*ht;d=smin(d,length(q-vec3(cos(b)*R2,ht*1.2,sin(b)*R2))-.028,.045);}
  return d;}
 if(uScene==2){float h=H(p.x);
  float d2=smax((p.y-h)*.45,max(abs(p.x)-uB.x,-p.y-7.),.12);
  float d=smax(d2,abs(p.z)-.24,.16);
  if(uB.y>0.)d=smin(d,drop(p,vec3(-1.80,uB.z,0),uB.y),.30);
  return d;}
 float dd=1e3;if(uB.x>0.)dd=drop(p,vec3(1.55*uB.y/7.6,uB.y,0),uB.x);if(uA.x<.02)return dd;
 vec2 q=vec2(p.x,-p.z);float a=atan(q.y,q.x);
 float d2=length(q)-uA.x;if(uA.y>.01)d2=smax(d2,uA.y-length(q-uA.zw),.03);
 float h=.17+.025*sin(a*3.+length(q)*9.-uT*5.);
 float d=smax(d2,abs(p.y)-h,.20)*.8;
 return min(d,dd);}
float glass(vec3 p){if(uScene!=3)return 1e3;return length(vec2(length(p.xz)-1.085,p.y-.14))-.024;}
float slab(vec3 p){if(uScene!=1)return 1e3;
 vec3 q=p-vec3(0,-.2,-.43);vec2 e=abs(q.xz)-vec2(3.6,2.67)+.42;float d2=length(max(e,0.))+min(max(e.x,e.y),0.)-.42;
 float d=smax(d2,abs(q.y)-.2,.05);
 if(p.y<.5){ivec2 c=cid(p);vec3 w=p-vec3(float(c.x)-2.5,1.52,float(c.y)-1.5);d=smax(d,1.575-length(w),.02);}
 return d*.9;}
// the app's cursor: pink dot on a dark disc, white ring, thin line down to the axis
float ball(vec3 p){if(uScene!=2||uA.w<.05)return 1e3;p-=vec3(uA.z,H(uA.z)-.03,.34);return max(length(p.xy)-.165*uA.w,abs(p.z)-.012);}
float ringb(vec3 p){if(uScene!=2||uA.w<.05)return 1e3;p-=vec3(uA.z,H(uA.z)-.03,.35);
 float l=length(vec2(max(abs(p.x)-.004,0.),p.z+.02))-.004;l=max(l,p.y+.15);return min(length(vec2(length(p.xy)-.168*uA.w,p.z))-.017*uA.w,l);}
float solid(vec3 p,out int m){float d=slab(p);m=2;float b=ball(p);if(b<d){d=b;m=3;}b=ringb(p);if(b<d){d=b;m=4;}return d;}
float outM(vec3 p,out int m){int k;float s=solid(p,k),l=liq(p),g=glass(p);m=1;float d=l;if(g<d){d=g;m=5;}if(s<d){d=s;m=k;}return d;}
vec3 nL(vec3 p,int m){vec2 e=vec2(.0012,-.0012);int z;
#define F(q) (m==1?liq(q):m==5?glass(q):solid(q,z))
 return normalize(e.xyy*F(p+e.xyy)+e.yyx*F(p+e.yyx)+e.yxy*F(p+e.yxy)+e.xxx*F(p+e.xxx));}

float bx(vec3 d,vec3 c,vec3 up,vec2 s,float soft){c=normalize(c);vec3 r=normalize(cross(up,c)),u=cross(c,r);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,r),dot(d,u))/z)-s;return smoothstep(soft,-soft,max(q.x,q.y));}
bool viaG=false;
vec3 env(vec3 d){vec3 c=vec3(.006,.005,.006);vec3 Y=vec3(0,1,0),W=vec3(1.,.93,.86),K=vec3(1.,.55,.42);
 if(uScene==0){c+=W*3.6*bx(d,vec3(-.10,.62,-1),Y,vec2(.62,.055),.035);c+=vec3(1.,.8,.72)*(viaG?2.4*bx(d,vec3(.1,-.34,-1),Y,vec2(.5,.27),.20):2.1*bx(d,vec3(.1,-.12,-1),Y,vec2(.62,.42),.42));c+=K*3.*bx(d,vec3(1,.35,-.45),Y,vec2(.10,.7),.06);c+=W*2.6*bx(d,vec3(-1,.6,.35),Y,vec2(.10,.8),.05);}
 else if(uScene==1){c+=W*4.2*bx(d,vec3(-.35,1.,-.75),vec3(0,0,1),vec2(.55,.16),.05);c+=W*2.2*bx(d,vec3(1,.7,.1),Y,vec2(.12,.7),.05);c+=K*1.2*bx(d,vec3(-1,.35,.1),Y,vec2(.5,.12),.08);c+=W*2.4*bx(d,vec3(.15,.12,-1),Y,vec2(1.1,.16),.12);c+=.10*max(d.y,0.);}
 else if(uScene==2){float g=smoothstep(-.30,.16,d.y);c+=vec3(1.,.86,.80)*(.05+2.5*g*g)*bx(d,vec3(0,0,-1),Y,vec2(1.4,.8),.5);c+=W*5.*bx(d,vec3(-.6,1,.75),vec3(0,0,1),vec2(.8,.09),.04);c+=W*2.5*bx(d,vec3(1,.25,.5),Y,vec2(.06,.9),.04);}
 else{c+=W*11.*bx(d,vec3(-.75,1,-.75),vec3(0,0,1),vec2(.42,.13),.05);c+=W*5.*bx(d,vec3(-.2,1,.9),vec3(0,0,1),vec2(.5,.03),.02);c+=K*2.*bx(d,vec3(.9,.8,.5),vec3(0,0,1),vec2(.12,.5),.06);c+=.08*max(d.y,0.);c+=vec3(1.,.80,.70)*(viaG?.10:2.2)*smoothstep(-.5,-.95,d.y);}
 return c;}

vec3 sig(vec3 p){
 if(uScene==1){ivec2 c=cid(p);int k=cell(c);return wine(k==0?1:k);}
 if(uScene==2)return vec3(1.1,12.,9.);
 if(uScene==3){float g=clamp((p.x+p.z)/2.828*1.25+.56,0.,1.);vec3 a=vec3(.92,.50,.15),b=vec3(.66,.070,.125),e=vec3(.125,.006,.016);vec3 T=g<.45?mix(a,b,g/.45):mix(b,e,(g-.45)/.55);return T;}
 return vec3(1.5,15.,11.);}

float march(vec3 ro,vec3 rd,bool ins,int im,out int m){float t=.002;m=0;
 for(int i=0;i<150;i++){vec3 p=ro+rd*t;float d;int k=im;if(uScene==0&&ins&&p.y<-.30){m=9;return t;}
  if(ins)d=-(im==5?glass(p):liq(p));else d=outM(p,k);
  if(d<.0006*(1.+t*.25)){m=k;return t;}
  if((rd.y>0.&&p.y>4.6)||(uScene==1&&rd.y<0.&&p.y<-.7))break;t+=max(d,.0008)*.9;if(t>(uScene==0?13.:24.))break;}
 return -1.;}
vec3 hemi(vec3 n){float a=R()*2.*PI,z=R()*2.-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}

vec3 trace(vec3 ro,vec3 rd){vec3 th=vec3(1),c=vec3(0);bool ins=false;viaG=false;int im=1;
 for(int b=0;b<9;b++){int m;float t=march(ro,rd,ins,im,m);
  if(t<0.){ if(ins){break;} if(b>0)c+=th*env(rd); else c+=vec3(.0032,.0030,.0033); break;}
  vec3 p=ro+rd*t;if(b==0){float f=uScene==0&&p.y<.14?exp(-max(length(p.xz)-1.3,0.)*.85)*uB.x:uScene==0&&p.y<.75?uB.x:uScene==1&&m==2?uB.x:1.;c+=vec3(.0032,.0030,.0033)*(1.-f);th*=f;}
  if(m==9){float r=length(p.xz-vec2(0,-.2));c+=th*0.+(b<3?1.:.6)*vec3(.34,.0045,.016)*(exp(-r*r*.55)+.10*exp(-r*.5));break;}
  if(m==5||(b==0&&uScene==0&&p.y<.14))viaG=true;
  if(m==1||m==5){
   if(ins&&m==1){vec3 s=sig(p-rd*t*.5);if(uScene==3&&p.y<.4){th*=mix(vec3(1),s,clamp(t*9.,0.,1.));}else if(uScene==3){th*=exp(-vec3(1.5,15.,11.)*t);}else{c+=th*(1.-exp(-t*2.))*exp(-s*.25)*.012;th*=exp(-s*t);}
    if((uScene==1&&p.y<.035)||(uScene==3&&p.y<-.02&&nL(p,1).y<-.3)){if(uScene==1){ivec2 cc=cid(p);vec2 q=p.xz-vec2(float(cc.x)-2.5,float(cc.y)-1.5);float g=exp(-dot(q-vec2(.10,.15),q-vec2(.10,.15))*16.);c+=th*(.10+1.9*g);}
     else if(uA.x>.02){float g=.30+.50*smoothstep(.02,.34,t);c+=th*g;}break;}}
   vec3 n=nL(p,m);
   if(b==0&&uScene==1&&m==1&&p.y<.3){ivec2 cc=cid(p);if(fillOf(cc)>.97){vec2 q=p.xz-rd.xz/rd.y*(p.y-.03)-vec2(float(cc.x)-2.5,float(cc.y)-1.5);float a=texture(uYear,(vec2(cc)+q+.5)/vec2(6.,4.)).a;if(R()<a){c+=th*(cell(cc)==2?vec3(.02,.012,.008):vec3(.92,.88,.86));break;}}}
   float e=ins?1.35:1./1.35;if(ins)n=-n;float co=clamp(-dot(rd,n),0.,1.);
   float k=1.-e*e*(1.-co*co);float Fr=1.;if(k>0.){float ct=sqrt(k);float a=(e*co-ct)/(e*co+ct),d=(co-e*ct)/(co+e*ct);Fr=.5*(a*a+d*d);}
   float pr=b==0?clamp(Fr,.3,.9):Fr;if(Fr>.999)pr=1.;if(R()<pr){th*=Fr/pr;rd=reflect(rd,n);ro=p+n*.003;}else{th*=(1.-Fr)/(1.-pr);rd=refract(rd,n,e);ro=p-n*.003;ins=!ins;im=m;}
  } else if(m==4){c+=th*(p.y<H(uA.z)-.22?.55:1.0);break;}
  else if(m==3){float l=length(p.xy-vec2(uA.z,H(uA.z)-.03))/uA.w;c+=th*mix(lin(vec3(1.,.373,.486))*1.25,vec3(.004),smoothstep(.108,.114,l));break;}
  else {vec3 n=nL(p,m);vec3 al=vec3(.010,.010,.012);float ro2=.08;if(m==2&&p.y<.55&&p.y>-.2){ivec2 cc=cid(p);if(length(p.xz-vec2(float(cc.x)-2.5,float(cc.y)-1.5))<.40){al=vec3(.017,.017,.020);ro2=.45;}}
   if(m==2&&n.y>.3&&p.y>-.25){vec4 u=texture(uUI,vec2((p.x+3.6)/7.2,(p.z+3.1)/5.34));al=mix(al,lin(u.rgb),u.a);c+=th*lin(u.rgb)*u.a*.55;}
   vec3 hd=hemi(n);int mm;if(march(p+n*.004,hd,false,1,mm)<0.)c+=th*al*env(hd)*1.6;
   float Fr=.04+.96*pow(1.-clamp(-dot(rd,n),0.,1.),5.);th*=Fr*(m==2?.45:1.);rd=normalize(reflect(rd,n)+ro2*(hemi(n)-n));ro=p+n*.004;}
  if(max(th.r,max(th.g,th.b))<.004)break;}
 return min(c,vec3(9.));}

void main(){rs=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uSeed)*26699u|1u;for(int i=0;i<3;i++)R();
 vec2 uv=(gl_FragCoord.xy+vec2(R(),R())-.5-uRes*.5)/uRes.y;
 vec3 ro=uRo,ta=uTa;float fl=uCam.x,ap=uCam.y;
 vec3 w=normalize(ta-ro),u=normalize(cross(w,uScene==3?vec3(0,0,-1):vec3(0,1,0))),v=cross(u,w);
 vec3 rd=normalize(uv.x*u+uv.y*v+fl*w);float fd=length(ta-ro)/dot(rd,w);
 vec3 f=ro+rd*fd;float a=R()*2.*PI,q=sqrt(R())*ap;ro+=(u*cos(a)+v*sin(a))*q;rd=normalize(f-ro);
 O=vec4(trace(ro,rd),1.)+texelFetch(uPrev,ivec2(gl_FragCoord.xy),0);}
