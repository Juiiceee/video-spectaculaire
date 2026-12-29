// THE FILM'S SHAPES. This placeholder only proves the engine runs: replace all of it.
const vec3 BG=vec3(.0032,.0030,.0033); const float FAR=24.;
// opaque things. m = material number
float solid(vec3 p,out int m){m=1;float d=p.y;
 vec3 q=p-vec3(1.25,.55,-.3);float b=length(q)-.55;if(b<d){d=b;m=2;}
 return d;}
// glass and liquids. return 1e3 when there are none
float clear(vec3 p,out int m){m=1;vec3 q=p-vec3(-.5,uA.y+.72,0);q.xz=rot(uA.x)*q.xz;return box(q,vec3(.7,.7,.16),.08);}
// colour swallowed per unit of thickness inside a clear thing: high = darker, more saturated
vec3 absorb(int m,vec3 p){return vec3(2.6,.55,.25);}
Mat material(int m,vec3 p,vec3 n){
 if(m==2)return Mat(vec3(.92,.90,.88),.12,1.,vec3(0));
 return Mat(vec3(.012),.35,0.,vec3(.1,.55,1.)*exp(-pow((p.x-uA.z)*14.,2.))*smoothstep(1.8,0.,abs(p.z)));}
// what reflections and glass see around them: big softboxes on black
vec3 env(vec3 d){vec3 Y=vec3(0,1,0);return vec3(.006)+vec3(1.,.95,.9)*4.*bx(d,vec3(-.4,1.,-.7),vec3(0,0,1),vec2(.6,.16),.05)+vec3(.6,.8,1.)*2.4*bx(d,vec3(0,.25,-1),Y,vec2(.9,.3),.2)+vec3(1.,.9,.8)*3.*bx(d,vec3(1,.5,.3),Y,vec2(.1,.8),.05);}
// 1 = visible, 0 = melted into the black background (hides the horizon)
float seen(vec3 p){return exp(-max(length(p.xz)-2.,0.)*.7);}
