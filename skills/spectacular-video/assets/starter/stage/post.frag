#version 300 es
precision highp float;uniform sampler2D uPrev,uOver;uniform vec2 uRes;uniform float uT;
uniform vec4 uL0,uL1,uL2;uniform vec3 uTint,uLift,uFlash;uniform vec4 uCode,uCodeC;uniform sampler2D uGly;uniform sampler2D uSrc;out vec4 O; // set by `look` in film.js. uL0: exposure, contrast, saturation, film curve | uL1: bloom, vignette, grain, fringe | uL2: overlay amount, barrel, flash, 0
vec3 S(vec2 u,float l){vec4 a=textureLod(uPrev,u,l);return a.rgb/max(a.a,1e-4);}
// grain cleaner: averages the neighbours whose surroundings look the same, given how noisy this spot is. An edge or a letter differs by far more than the noise, so it stays
uniform sampler2D uV;uniform float uClean;
vec3 C(vec2 u){if(uClean<=0.)return S(u,0.);vec2 e=1./uRes;float v=0.,n=0.;for(int j=-2;j<3;j++)for(int i=-2;i<3;i++){vec4 a=textureLod(uV,u+vec2(i,j)*e,0.);if(a.a<1.)continue;v+=max(a.x/a.a-a.y*a.y/(a.a*a.a),0.)/a.a;n+=1.;}v=v/max(n,1.)+1e-7;
 vec3 q[9];for(int k=0;k<9;k++)q[k]=S(u+vec2(k%3-1,k/3-1)*e,0.);vec3 c=vec3(0);float w=0.;
 for(int j=-3;j<4;j++)for(int i=-3;i<4;i++){vec2 o=u+vec2(i,j)*e;float d=0.;vec3 m=vec3(0);for(int k=0;k<9;k++){vec3 s=S(o+vec2(k%3-1,k/3-1)*e,0.);if(k==4)m=s;s-=q[k];d+=dot(s,s);}
  float g=exp(-max(d/27.-2.*v,0.)/(uClean*uClean*2.*v));c+=g*m;w+=g;}return c/w;}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// the picture rewritten with the characters of its own scene.glsl. uCode: reach (0 none, 1 all, a wave from uCodeC.xy), rows, first line, dimmed under a title
vec3 code(vec2 u,vec3 c){vec2 g=vec2(floor(uRes.x/uRes.y*uCode.y/.6),uCode.y),i=floor(u*g),f=fract(u*g),m=(i+.5)/g;float a=uRes.x/uRes.y,D=length((m-uCodeC.xy)*vec2(a,1.)),r=uCode.x*2.2,k=step(D+.10*h(i),r);if(k<.5)return c;
 vec3 q=S(m,max(0.,log2(uRes.y/uCode.y)-1.))*uL0.x;ivec2 z=textureSize(uSrc,0);float n=texelFetch(uSrc,ivec2(int(i.x)%z.x,(int(uCode.y-1.-i.y)+int(uCode.z))%z.y),0).r*255.;
 vec2 b=vec2(mod(n,16.),floor(n/16.));float s=textureGrad(uGly,(b+vec2(f.x,1.-f.y))/vec2(16.,8.),vec2(g.x/16./uRes.x,0),vec2(0,g.y/8./uRes.y)).a,l=max(q.r,max(q.g,q.b)),edge=smoothstep(.16,0.,r-D);
 return (mix(q*.16,q*(1.5/(.35+l))+edge*2.,s)+edge*q*.6)*mix(1.,.30,uCode.w);}
void main(){vec2 u=gl_FragCoord.xy/uRes,k=u-.5;u=.5+k*(1.+uL2.y*dot(k,k));vec2 e=k*uL1.w;
 vec3 c=uL1.w>0.?vec3(S(u+e,0.).r,S(u,0.).g,S(u-e,0.).b):C(u);vec3 b=vec3(0);float w=0.;
 if(uL1.x>0.){for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.),a=f*2.39996;vec2 o=vec2(cos(a),sin(a))*r*vec2(uRes.y/uRes.x,1.)*.09;float q=exp(-r*r*3.);b+=q*S(u+o,4.);w+=q;}c=mix(c,b/w,uL1.x);}
 if(uCode.x>0.)c=code(u,c);
 c=mix(c,uFlash,uL2.z);
 c*=uL0.x*(1.-uL1.y*dot(k,k)*2.);
 vec3 film=(c*1.05*(2.51*c*1.05+.03))/(c*1.05*(2.43*c*1.05+.59)+.14),soft=mix(c,1.-.22*exp(-(c-.78)/.22),step(.78,c)); // soft keeps bright colours true
 c=mix(soft,film,uL0.w);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uL0.z);c=(c-.5)*uL0.y+.5;c=c*uTint+uLift*(1.-c);
 vec4 o=texture(uOver,vec2(u.x,u.y));c=c*(1.-o.a*uL2.x)+o.rgb*uL2.x;
 vec2 s=gl_FragCoord.xy+floor(uT*24.)*vec2(37.,17.);c+=(h(s)+h(s+171.3)-1.)*uL1.z;O=vec4(clamp(c,0.,1.),1);}
