// THE FILM THAT OBEYS. One actor: the text cursor. scene 0: the cursor and the words. scene 1: a field of cursors.
const float FAR=70.;
const vec3 INK=vec3(.011,.011,.014);
// uF: colour of the set. uArr[60]: colour before. uE: where the cursor landed (x,z), how far the new colour has spread, 0. uArr[61]: soft light, light in the lamp, window light, tower
vec3 setc(vec2 q){float r=length(q-uE.xy);return r<uE.z?uF.rgb:uArr[60].rgb;}
vec3 bg(vec2 uv,vec3 rd){return mix(uArr[60].rgb,uF.rgb,smoothstep(9.,16.,uE.z))*(1.-.12*dot(uv,uv))*uArr[61].x;}
float mask(vec2 uv,vec4 w){return 1.;}
// uA: foot of the cursor, size. uB: squash, yaw, roll, matter (0 lacquer 1 glass 2 lamp)
const vec3 CS=vec3(.29,.50,.17);
vec3 toC(vec3 p){p-=uA.xyz;p.xy=rot(uB.z)*p.xy;p.xz=rot(uB.y)*p.xz;float s=uB.x;p/=uA.w*vec3(1./sqrt(s),s,1./sqrt(s));return p-vec3(0,CS.y,0);}
float cursor(vec3 p){return box(toC(p),CS,.07)*uA.w*min(uB.x,1.)*.86;}
// field: one cursor per cell. uC: x time of the wave, y how far they have come out, z where the dominoes are falling, w frozen
const vec2 CE=vec2(1.02,.86);
float lean(vec2 i){float k=clamp((i.y*CE.y-uC.z+.5*h1(i.x*3.))/3.8,0.,1.);return 1.16*k*k*(3.-2.*k);}
float hop(vec2 i){float r=length(i*CE);float b=uC.x*2.-r*.16;return (.75-.7*lean(i))*abs(sin(PI*b))*smoothstep(0.,1.,uC.y-r);}
float one(vec3 p,vec2 i){float r=length(i*CE);float up=smoothstep(0.,1.6,uC.y-r)*smoothstep(0.,1.,uB.w-i.y+1.);if(up<=0.)return 1e3;p-=vec3(i.x*CE.x,hop(i)-(1.-up)*1.1,i.y*CE.y);float a=lean(i);p.z+=CS.z*step(.001,a);p.yz=rot(a)*p.yz;p.z-=CS.z*step(.001,a);return box(p-vec3(0,CS.y,0),CS,.07);}
float field(vec3 p){if(p.y>1.9)return p.y-1.6;vec2 i=floor(p.xz/CE+.5);float d=1e3;for(int z=-1;z<=1;z++)d=min(d,one(p,i+vec2(0,z)));vec2 e=.5*CE-abs(p.xz-i*CE);return min(d,max(e.x,0.)+.10);}
#define GL (uB.w>.5&&uB.w<1.5)
float solid(vec3 p,out int m){m=1;float d=p.y,a;
 if(uScene==1){a=field(p)*.9;if(a<d){d=a;m=5;}if(uA.w>0.){a=cursor(p);if(a<d){d=a;m=3;}}if(uD.w>0.){a=type3l((p-vec3(uD.y,uD.z,uE.y)),int(uD.x),uD.w,.09*uD.w,.018,0,int(uArr[62].x));if(a<d){d=a;m=2;}}return d;}
 if(uScene==2){vec3 h=vec3(uC.x/sqrt(uC.w),uC.y*uC.w,uC.z);a=box(p-uA.xyz-vec3(0,h.y,0),h,.07);if(a<d){d=a;m=6;}if(uD.w>0.){a=type3l(p-vec3(uD.y,uD.z,0),int(uD.x),uD.w,.17*uD.w,.022,0,int(uArr[62].x));if(a<d){d=a;m=2;}}return d;}
 if(uB.w<.5||uB.w>1.5){a=cursor(p);if(a<d){d=a;m=uB.w>1.5?4:3;}}
 for(int k=0;k<2;k++){vec4 w=k==0?uC:uD;if(w.w>0.&&!(k==1&&GL)){a=type3l(p-vec3(w.y,w.z,0),int(w.x),w.w,.17*w.w,.022,k*28,int(uArr[62+k].x));if(a<d){d=a;m=2;}}}
 return d;}
float clear(vec3 p,out int m){m=1;if(uScene!=0||!GL)return 1e3;float d=cursor(p);if(uD.w>0.){float a=type3l(p-vec3(uD.y,uD.z,0),int(uD.x),uD.w,.17*uD.w,.03,28,int(uArr[63].x));if(a<d){d=a;m=2;}}return d;}
vec3 absorb(int m,vec3 p){if(m==2)return vec3(.9,.34,.06);return vec3(1.5,.55,.10)/uA.w;}
Mat material(int m,vec3 p,inout vec3 n){
 if(m==1){vec3 c=setc(p.xz);float r=length(p.xz-uE.xy);if(uScene==0&&(GL&&r<uE.z||uArr[61].w>.5&&r>uE.z))c=mix(c,INK*3.,step(abs(fract(p.x*.9)-.5),.17));return Mat(c,.75,0.,vec3(0));}   // stripes: glass only shows by what it bends
 if(m==2)return Mat(uArr[61].w>.5?vec3(.86,.83,.77):INK,.3,0.,vec3(0));
 if(m==4){float h=toC(p).y+.5;return Mat(hex(0xFF6A1A),.4,0.,mix(vec3(9.,2.2,.35),vec3(14.,7.,2.2),smoothstep(0.,1.,h))*uArr[61].y);}
 if(m==5){vec2 i=floor(p.xz/CE+.5);float k=h1(i.x*7.+i.y*13.+3.);vec3 c=k<.62?vec3(.84,.80,.72):k<.84?hex(0xFF5A1F):INK*1.5;return Mat(c,.28,0.,vec3(0));}
 if(m==6){vec3 h=vec3(uC.x/sqrt(uC.w),uC.y*uC.w,uC.z),q=p-uA.xyz-vec3(0,h.y,0);vec2 g=q.xy/(h.xy-.13);if(n.z>.6&&uB.w>0.&&max(abs(g.x),abs(g.y))<1.)return Mat(mix(hex(0x1F3DFF),vec3(0.),uB.w),.8,uB.w,1.02*uB.w*lin(texture(uTex0,vec2(g.x,-g.y)*.5+.5).rgb));return   // a black metal: the screen shines by itself and reflects nothing
   Mat(hex(0x1F3DFF),.16,0.,vec3(0));}
 vec3 q=toC(p);vec3 e=vec3(0);if(uArr[61].z>0.){vec2 g=vec2(abs(q.x)<CS.x-.02?q.x:q.z,q.y)*vec2(17.,21.);vec2 f=abs(fract(g)-.5);float o=step(max(f.x*1.25,f.y),.30)*step(.35,h1(dot(floor(g),vec2(3.1,17.7))));e=vec3(5.,2.9,1.1)*o*uArr[61].z*step(abs(n.y),.5);}
 return Mat(hex(0x1F3DFF),.16,0.,e);}
vec3 amb(vec3 d){return mix(uF.rgb*.45,vec3(.66,.69,.76),.5+.5*d.y)*uArr[61].x;}
vec3 env(vec3 d){vec3 Y=vec3(0,1,0);return amb(d)*.6+uArr[61].x*(vec3(3.6,3.5,3.3)*bx(d,vec3(-.5,1.,.5),vec3(0,0,1),vec2(.55,.2),.04)+vec3(2.4)*bx(d,vec3(1,.3,.5),Y,vec2(.10,.9),.04)+vec3(1.3)*bx(d,vec3(-1,.25,.35),Y,vec2(.3,.7),.12));}
float seen(vec3 p){return smoothstep(uE.w,uE.w*.45,length(p.xz-uTa.xz));}
