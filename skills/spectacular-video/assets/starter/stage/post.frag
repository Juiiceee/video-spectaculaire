#version 300 es
precision highp float;uniform sampler2D uPrev;uniform vec2 uRes;out vec4 O;
vec3 S(vec2 u,float l){vec4 a=textureLod(uPrev,u,l);return a.rgb/max(a.a,1.);}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 u=gl_FragCoord.xy/uRes;vec3 c=S(u,0.);vec3 b=vec3(0);float w=0.;
 for(int i=0;i<40;i++){float f=float(i),r=sqrt((f+.5)/40.),a=f*2.39996;vec2 o=vec2(cos(a),sin(a))*r*vec2(uRes.y/uRes.x,1.)*.09;float k=exp(-r*r*3.);b+=k*S(u+o,4.);w+=k;}
 c=mix(c,b/w,.07);
 c*=1.05;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
 float g=h(gl_FragCoord.xy)+h(gl_FragCoord.xy+17.3)-1.;c+=g*.012;O=vec4(c,1);}
