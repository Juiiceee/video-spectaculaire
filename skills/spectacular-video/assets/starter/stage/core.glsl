#version 300 es
precision highp float;
// COMMON BASE, do not edit per film. scene.glsl is pasted at the marker below and provides the shapes, materials and lights.
uniform vec2 uRes; uniform float uSeed,uT; uniform int uScene; uniform vec4 uA,uB,uC,uD; uniform vec3 uRo,uTa,uUp; uniform vec2 uCam;
uniform sampler2D uPrev,uTex0,uTex1; out vec4 O;
#define PI 3.14159265
uint rs; float R(){rs=rs*747796405u+2891336453u;uint w=((rs>>((rs>>28u)+4u))^rs)*277803737u;return float((w>>22u)^w)/4294967296.;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 q=vec2(length(p.xz)-r,abs(p.y)-h)+e;return length(max(q,0.))+min(max(q.x,q.y),0.)-e;}
// softbox seen in direction d: centre c, up, half size s, edge softness
float bx(vec3 d,vec3 c,vec3 up,vec2 s,float soft){c=normalize(c);vec3 r=normalize(cross(up,c)),u=cross(c,r);float z=dot(d,c);if(z<=0.)return 0.;vec2 q=abs(vec2(dot(d,r),dot(d,u))/z)-s;return smoothstep(soft,-soft,max(q.x,q.y));}
struct Mat{vec3 col;float rough;float metal;vec3 emit;};
//SCENE
float both(vec3 p,bool ins,out int m,out bool s){int a,b;float d=solid(p,a),c=clear(p,b);if(ins)c=-c;s=d<c;m=s?a:b;return s?d:c;}
vec3 nor(vec3 p,bool s){vec2 e=vec2(.0012,-.0012);int z;
#define F(q) (s?solid(q,z):clear(q,z))
 return normalize(e.xyy*F(p+e.xyy)+e.yyx*F(p+e.yyx)+e.yxy*F(p+e.yxy)+e.xxx*F(p+e.xxx));}
float march(vec3 ro,vec3 rd,bool ins,out int m,out bool s){float t=.002;for(int i=0;i<150;i++){float d=both(ro+rd*t,ins,m,s);if(d<.0006*(1.+t*.25))return t;t+=max(d,.0008)*.9;if(t>FAR)break;}return -1.;}
vec3 hemi(vec3 n){float a=R()*2.*PI,z=R()*2.-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
vec3 trace(vec3 ro,vec3 rd){vec3 th=vec3(1),c=vec3(0);bool ins=false;int im=0;
 for(int b=0;b<9;b++){int m;bool s;float t=march(ro,rd,ins,m,s);
  if(t<0.){if(!ins)c+=th*(b==0?BG:min(env(rd),vec3(12)));break;}
  vec3 p=ro+rd*t;if(ins)th*=exp(-absorb(im,ro+rd*t*.5)*t);
  if(b==0){float f=clamp(seen(p),0.,1.);c+=BG*(1.-f);th*=f;}
  vec3 n=nor(p,s);
  if(!s){if(ins)n=-n;float e=ins?1.4:1./1.4,co=clamp(-dot(rd,n),0.,1.),k=1.-e*e*(1.-co*co),Fr=1.;
   if(k>0.){float ct=sqrt(k),a=(e*co-ct)/(e*co+ct),d=(co-e*ct)/(co+e*ct);Fr=.5*(a*a+d*d);}
   float pr=Fr>.999?1.:b==0?clamp(Fr,.3,.9):Fr;
   if(R()<pr){th*=Fr/pr;rd=reflect(rd,n);ro=p+n*.003;}else{th*=(1.-Fr)/(1.-pr);rd=refract(rd,n,e);ro=p-n*.003;ins=!ins;im=m;}
  }else{Mat k=material(m,p,n);c+=th*k.emit;
   vec3 F0=mix(vec3(.04),k.col,k.metal),Fr=F0+(1.-F0)*pow(1.-clamp(-dot(rd,n),0.,1.),5.)*(1.-k.rough);
   float ps=k.metal>.99?1.:clamp(max(Fr.r,max(Fr.g,Fr.b)),.25,.9);
   if(R()<ps){th*=Fr/ps;rd=normalize(reflect(rd,n)+k.rough*k.rough*(hemi(n)-n));if(dot(rd,n)<=0.)break;}else{th*=k.col*(1.-k.metal)/(1.-ps);rd=hemi(n);}
   ro=p+n*.004;}
  if(max(th.r,max(th.g,th.b))<.004)break;}
 return min(c,vec3(9.));}
void main(){rs=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uSeed)*26699u|1u;for(int i=0;i<3;i++)R();
 vec2 uv=(gl_FragCoord.xy+vec2(R(),R())-.5-uRes*.5)/uRes.y;
 vec3 w=normalize(uTa-uRo),u=normalize(cross(w,uUp)),v=cross(u,w),rd=normalize(uv.x*u+uv.y*v+uCam.x*w),ro=uRo;
 vec3 f=ro+rd*length(uTa-ro)/dot(rd,w);float a=R()*2.*PI,q=sqrt(R())*uCam.y;ro+=(u*cos(a)+v*sin(a))*q;rd=normalize(f-ro);
 O=vec4(trace(ro,rd),1.)+texelFetch(uPrev,ivec2(gl_FragCoord.xy),0);}
