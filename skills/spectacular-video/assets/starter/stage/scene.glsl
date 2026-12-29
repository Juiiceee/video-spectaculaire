// THE FILM'S SHAPES. This placeholder only proves the engine runs: replace all of it.
const float FAR=24.;
vec3 bg(vec2 uv,vec3 rd){return hex(0xF2C230);}                     // what the camera sees behind everything
float mask(vec2 uv,vec4 w){return 1.;}                              // custom wipe, see `wipe` in film.js
float solid(vec3 p,out int m){m=1;float d=p.y;                      // opaque things. m = material number
 float a=type3(p-vec3(0,.62,-.4),0,1.25,.16,.03);if(a<d){d=a;m=2;}
 a=length(p-vec3(1.7,.42,1.1))-.42;if(a<d){d=a;m=3;}return d;}
float clear(vec3 p,out int m){m=1;return box(p-vec3(-1.6,.5,1.),vec3(.42,.5,.16),.06);}   // glass and liquids, 1e3 when there are none
vec3 absorb(int m,vec3 p){return vec3(.25,1.6,1.2);}                // colour swallowed per unit of thickness
Mat material(int m,vec3 p,inout vec3 n){                            // colour, roughness, metal, emitted light
 if(m==2)return Mat(hex(0x1B1B1F),.35,0.,vec3(0));if(m==3)return Mat(vec3(.92,.90,.88),.1,1.,vec3(0));return Mat(hex(0xF2C230),.7,0.,vec3(0));}
vec3 amb(vec3 d){return mix(hex(0xF2C230)*.35,vec3(.75,.8,.9),.5+.5*d.y);}   // soft light from everywhere (keep it smooth: this is what avoids grain)
vec3 env(vec3 d){return amb(d)*.5+vec3(3.)*bx(d,vec3(-.4,1.,.7),vec3(0,0,1),vec2(.6,.2),.05)+vec3(1.6)*bx(d,vec3(1,.4,.5),vec3(0,1,0),vec2(.15,.8),.05);} // what reflections and glass see
float seen(vec3 p){return smoothstep(9.,4.,length(p.xz));}          // 0 melts into bg: hides the horizon
