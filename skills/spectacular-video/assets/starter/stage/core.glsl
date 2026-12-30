#version 300 es
precision highp float; precision highp sampler2DArray;
// COMMON BASE, not edited per film. scene.glsl is pasted at the marker and provides shapes, materials and lights.
uniform vec2 uRes; uniform float uSeed,uT,uI,uShut; uniform int uScene; uniform vec4 uA,uB,uC,uD,uE,uF,uKey,uWipe,uWipe2; uniform vec3 uRo,uTa,uUp,uKeyC; uniform vec2 uCam,uShift;
uniform vec4 uArr[64];
uniform sampler2D uTex0,uTex1; uniform sampler2DArray uType; uniform vec4 uTy[16]; uniform sampler2D uNeed; uniform float uGo; layout(location=0) out vec4 O; layout(location=1) out vec4 O2;
#define PI 3.14159265
uint rs; vec2 px; float R(){rs=rs*747796405u+2891336453u;uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u;return float((w>>22u)^w)/4294967296.;}
float hs(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// evenly spread pair for sample uI (less grain than pure chance)
vec2 Q(float d){return fract(vec2(hs(px+d*17.),hs(px.yx+d*31.+5.))+uI*(d<.5?vec2(.7548777,.5698403):d<1.5?vec2(.8191725,.6710436):vec2(.8566749,.7338919)));}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h3(vec3 p){p=fract(p*vec3(.3183099,.3678794,.2360680)+vec3(.1,.37,.71));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}   // one factor per axis, or every texture is its own mirror image
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .5*noise(p)+.25*noise(p*2.03+7.)+.125*noise(p*4.1+3.)+.0625*noise(p*8.3);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 hex(int c){return lin(vec3((c>>16)&255,(c>>8)&255,c&255)/255.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 q=vec2(length(p.xz)-r,abs(p.y)-h)+e;return length(max(q,0.))+min(max(q.x,q.y),0.)-e;}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,e=b-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.))-r;}
// solid type. l: slot filled by type(l,...) in film.js, h: size of one em, z: half thickness, e: bevel. Centred on its own box, faces +z.
float type2(vec2 p,int l,float h){vec4 t=uTy[l];vec2 q=p/h,b=t.xy*.5-.02,c=clamp(q,-b,b);float d=texture(uType,vec3((c.x+t.x*.5)*t.z,(t.y*.5-c.y)*t.w,float(l))).r;return (d+length(q-c))*h;}
float type3(vec3 p,int l,float h,float z,float e){vec4 t=uTy[l];vec3 o=abs(p)-vec3(t.xy*.5*h,z);float far=length(max(o,0.));if(far>.25*h)return far+.02*h;vec2 w=vec2(type2(p.xy,l,h),abs(p.z)-z)+e;return min(max(w.x,w.y),0.)+length(max(w,0.))-e;}
// the same with letters that move alone: letters(...) in film.js fills uArr[k..k+n-1] with (right edge, lift, turn, scale) of each letter, in em
float type3l(vec3 p,int l,float h,float z,float e,int k,int n){vec4 t=uTy[l];vec3 o=abs(p)-vec3(t.x*.5*h,(t.y*.5+1.3)*h,z+.2*h);float far=length(max(o,0.));if(far>.25*h)return far+.02*h;
 float x=p.x/h,a=-t.x*.5;int i=0;for(;i<n-1;i++){if(x<uArr[k+i].x)break;a=uArr[k+i].x;}vec4 w=uArr[k+i];float b=i==n-1?t.x*.5:w.x,c=(a+b)*.5,s=max(w.w,.001);vec3 q=vec3(p.x-c*h,p.y-w.y*h,p.z);q.xz=rot(w.z)*q.xz;float in2=min(x-a,b-x)*h;
 float d=w.w<.02?1e3:type3(vec3(q.x/s+c*h,q.y/s,q.z/s),l,h,z,e)*s;return min(max(d,-in2-.03*h),max(in2,0.)+.03*h);}
// softbox seen in direction d: centre c, up, half size s, edge softness
float bx(vec3 d,vec3 c,vec3 up,vec2 s,float soft){c=normalize(c);vec3 r=normalize(cross(up,c)),u=cross(c,r);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,r),dot(d,u))/z)-s;return smoothstep(soft,-soft,max(q.x,q.y));}
struct Mat{vec3 col;float rough;float metal;vec3 emit;};
//SCENE
float both(vec3 p,bool ins,out int m,out bool s){int a,b;float d=solid(p,a),c=clear(p,b);if(ins)c=-c;s=d<c;m=s?a:b;return s?d:c;}
vec3 nor(vec3 p,bool s){vec2 e=vec2(.0012,-.0012);int z;
#define F(q) (s?solid(q,z):clear(q,z))
 return normalize(e.xyy*F(p+e.xyy)+e.yyx*F(p+e.yyx)+e.yxy*F(p+e.yxy)+e.xxx*F(p+e.xxx));}
float march(vec3 ro,vec3 rd,bool ins,out int m,out bool s){float t=.002,d=1.;for(int i=0;i<160;i++){d=both(ro+rd*t,ins,m,s);if(d<.0006*(1.+t*.25))return t;t+=max(d,.0008)*.9;if(t>FAR)break;}int q;bool z;return t<FAR&&d<.001*t&&both(ro+rd*t*1.01,ins,q,z)<d*.95?t:-1.;}   // out of steps while skimming a surface: that is a hit, otherwise the horizon looks torn
vec3 ball(vec2 u){float z=u.x*2.-1.,a=u.y*2.*PI;return vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z);}
vec3 hemi(vec3 n,vec2 u){return normalize(n+ball(u)*.999);}
vec3 trace(vec3 ro,vec3 rd,vec2 uv){vec3 th=vec3(1),c=vec3(0);bool ins=false,soft=false;int im=0,df=0;
 for(int b=0;b<9;b++){int m;bool s;float t=march(ro,rd,ins,m,s);
  if(t<0.){if(!ins)c+=th*(b==0?bg(uv,rd):soft?amb(rd):min(env(rd),vec3(12)));break;}
  vec3 p=ro+rd*t;if(ins)th*=exp(-absorb(im,ro+rd*t*.5)*t);
  if(b==0){float f=clamp(seen(p),0.,1.);c+=bg(uv,rd)*(1.-f);th*=f;}
  vec3 n=nor(p,s);
  if(!s){if(ins)n=-n;float e=ins?1.4:1./1.4,co=clamp(-dot(rd,n),0.,1.),k=1.-e*e*(1.-co*co),Fr=1.;
   if(k>0.){float ct=sqrt(k),a=(e*co-ct)/(e*co+ct),d=(co-e*ct)/(co+e*ct);Fr=.5*(a*a+d*d);}
   float pr=Fr>.999?1.:b==0?clamp(Fr,.3,.9):Fr;
   if(R()<pr){th*=Fr/pr;rd=reflect(rd,n);ro=p+n*.003;}else{th*=(1.-Fr)/(1.-pr);rd=refract(rd,n,e);ro=p-n*.003;ins=!ins;im=m;}
   soft=false;
  }else{Mat k=material(m,p,n);if(!(uKey.w<0.&&soft))c+=th*k.emit;   // a lamp already lights things directly
   vec3 F0=mix(vec3(.04),k.col,k.metal),Fr=F0+(1.-F0)*pow(1.-clamp(-dot(rd,n),0.,1.),5.)*(1.-k.rough);
   if(k.metal<.99&&uKeyC.r+uKeyC.g+uKeyC.b>0.){                                                     // the sun, aimed at directly: clean shadows
    bool lamp=uKey.w<0.;vec3 to=lamp?uKey.xyz-p:normalize(uKey.xyz),l=normalize(to+abs(uKey.w)*ball(b==0?Q(0.):vec2(R(),R())));float nl=dot(n,l),dl=lamp?length(to):1e9;   // size below 0: a lamp standing at uKey.xyz, light falls with distance
    if(nl>0.){int q;bool z;float h=march(p+n*.004,l,false,q,z);vec3 v=vec3(1);if(h>=0.&&h<dl+uKey.w*2.4)v=z?vec3(0):.7*exp(-absorb(q,p+l*h)*.35);c+=th*k.col*(1.-k.metal)*(1.-Fr)*uKeyC*nl*v/(lamp?dl*dl+.05:1.);}}
   float ps=k.metal>.99?1.:df>0&&k.metal<.01?0.:clamp(max(Fr.r,max(Fr.g,Fr.b)),.12,.9);
   if(R()<ps){th*=Fr/ps;rd=normalize(reflect(rd,n)+k.rough*k.rough*(hemi(n,vec2(R(),R()))-n));if(dot(rd,n)<=0.)break;soft=k.rough>.55;}
   else{if(df++>1)break;th*=k.col*(1.-k.metal)*(1.-Fr)/(1.-ps);rd=hemi(n,b==0?Q(1.):vec2(R(),R()));soft=true;}
   ro=p+n*.004;}
  if(max(th.r,max(th.g,th.b))<.004)break;}
 return min(c,vec3(9.));}
// which part of the picture this shot owns. kind 1: disc (x,y,radius) 2: half plane (angle,offset) 3: slats (angle,progress,count) 4: the film's own mask()
float own(vec2 uv,vec4 w){if(w.x<.5)return 1.;if(w.x<1.5)return step(length(uv-w.yz),w.w);if(w.x<2.5)return step(uv.x*cos(w.y)+uv.y*sin(w.y),w.z);if(w.x<3.5)return step(fract((uv.x*cos(w.y)+uv.y*sin(w.y))*w.w),w.z);return mask(uv,w);}
void main(){px=gl_FragCoord.xy;if(uGo>0.&&texelFetch(uNeed,ivec2(px)/8,0).r*64.<uGo)discard;rs=uint(px.x)*1973u+uint(px.y)*9277u+uint(uSeed)*26699u|1u;for(int i=0;i<3;i++)R();
 vec2 uv=(px+vec2(R(),R())-.5-uRes*.5)/uRes.y;if(R()>=own(uv,uWipe)||R()>=own(uv,uWipe2))discard;
 vec2 g=uv-uShift;vec3 w=normalize(uTa-uRo),u=normalize(cross(w,uUp)),v=cross(u,w),rd=normalize(g.x*u+g.y*v+uCam.x*w),ro=uRo;
 vec3 f=ro+rd*length(uTa-ro)/dot(rd,w);vec2 l=Q(2.);float a=l.x*2.*PI,q=sqrt(l.y)*uCam.y;ro+=(u*cos(a)+v*sin(a))*q;rd=normalize(f-ro);
 vec3 c=trace(ro,rd,uv);float y=dot(min(c,vec3(2.)),vec3(.3333));O=vec4(c,1.);O2=vec4(y*y,y,0.,1.);}
