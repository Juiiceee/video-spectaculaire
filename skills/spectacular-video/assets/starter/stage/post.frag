#version 300 es
precision highp float;uniform sampler2D uPrev,uOver;uniform vec2 uRes;uniform float uT;
uniform vec4 uL0,uL1,uL2;uniform vec3 uTint,uLift,uFlash;out vec4 O; // set by `look` in film.js. uL0: exposure, contrast, saturation, film curve | uL1: bloom, vignette, grain, fringe | uL2: overlay amount, barrel, flash, 0
vec3 S(vec2 u,float l){vec4 a=textureLod(uPrev,u,l);return a.rgb/max(a.a,1e-4);}
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 u=gl_FragCoord.xy/uRes,k=u-.5;u=.5+k*(1.+uL2.y*dot(k,k));vec2 e=k*uL1.w;
 vec3 c=uL1.w>0.?vec3(S(u+e,0.).r,S(u,0.).g,S(u-e,0.).b):S(u,0.);vec3 b=vec3(0);float w=0.;
 if(uL1.x>0.){for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.),a=f*2.39996;vec2 o=vec2(cos(a),sin(a))*r*vec2(uRes.y/uRes.x,1.)*.09;float q=exp(-r*r*3.);b+=q*S(u+o,4.);w+=q;}c=mix(c,b/w,uL1.x);}
 c=mix(c,uFlash,uL2.z);
 c*=uL0.x*(1.-uL1.y*dot(k,k)*2.);
 vec3 film=(c*1.05*(2.51*c*1.05+.03))/(c*1.05*(2.43*c*1.05+.59)+.14),soft=mix(c,1.-.22*exp(-(c-.78)/.22),step(.78,c)); // soft keeps bright colours true
 c=mix(soft,film,uL0.w);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uL0.z);c=(c-.5)*uL0.y+.5;c=c*uTint+uLift*(1.-c);
 vec4 o=texture(uOver,vec2(u.x,u.y));c=c*(1.-o.a*uL2.x)+o.rgb*uL2.x;
 vec2 s=gl_FragCoord.xy+floor(uT*24.)*vec2(37.,17.);c+=(h(s)+h(s+171.3)-1.)*uL1.z;O=vec4(clamp(c,0.,1.),1);}
