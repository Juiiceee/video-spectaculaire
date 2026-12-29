const float FAR=90.;
// uF.rgb: colour of the set. uE.w: how far the ground melts into it
vec3 bg(vec2 uv,vec3 rd){return uF.rgb*(1.-.10*dot(uv,uv));}
float mask(vec2 uv,vec4 w){return 1.;}
// ---------- avocado: long axis y, centre of the pit near y=-.14 ----------
float prof(vec2 q){return smin(length(q-vec2(0,-.12))-.50,length(q-vec2(0,.50))-.20,.60);}
float body(vec3 p){return prof(vec2(length(p.xz),p.y));}
const vec3 PIT=vec3(0,-.16,0);
float half_(vec3 p,bool pit,out int m){m=10;float b=body(p);if(b>.3)return b;
 float d=smax(b-.012*(uB.y<1.?noise(p*17.)+.5*noise(p*31.)-.7:.6*noise(p*9.)),p.z,.015);d=max(d,-(length(p-PIT)-.215));
 if(pit){float s=length((p-PIT-vec3(0,0,uB.w))*vec3(1,.93,1))-.205;if(s<d){d=s;m=11;}}return d;}
// uA: position, roll. uB: yaw, ripeness (0 green, 1 ripe, 2 rotten), opening, pit coming out. uE: tilt, slump, scale
vec3 toA(vec3 p){p-=uA.xyz;p.y/=1.-.42*uE.y;p.xz*=1.-.22*uE.y;p.xy=rot(-uA.w)*p.xy;p.yz=rot(uE.x)*p.yz;p.xz=rot(uB.x)*p.xz;return p/uE.z;}
float avo(vec3 p,out int m){p=toA(p);float o=uB.z;m=10;if(length(p)>1.9)return (length(p)-1.7)*uE.z;
 vec3 a=p+vec3(.60*o,0,0),b=p-vec3(.60*o+uE.w,0,0);b.xz=rot(PI*(1.-o))*b.xz;int q;float d=half_(a,true,m),e=half_(b,false,q);if(e<d){d=e;m=q;}return d*.8*uE.z*(1.-.35*uE.y);}
vec3 avoCol(vec3 w,int m,out float rough){vec3 p=toA(w);float o=uB.z,r=uB.y;vec3 a=p+vec3(.60*o,0,0),b=p-vec3(.60*o+uE.w,0,0);b.xz=rot(PI*(1.-o))*b.xz;vec3 q=a;if(o>.01){if(p.x>0.)q=b;}else if(p.z>0.)q=b;
 if(m==11){rough=.28;return mix(hex(0x8A4B22),hex(0x5E2F16),fbm(q*vec3(4,9,4)));}
 float d=body(q),sp=smoothstep(.70,.80,noise(q*46.));
 if(q.z>-.008&&o>.01||length(q-PIT)<.222){rough=.5;float k=clamp(-d/.34,0.,1.);vec3 c=mix(hex(0x7FA52B),hex(0xC9D24A),smoothstep(.03,.22,k));c=mix(c,hex(0xF6E58D),smoothstep(.18,.75,k));c=mix(hex(0x2E3A1C),c,smoothstep(.0,.05,k));
  float bad=smoothstep(.25,.62,fbm(q*5.+3.)+.1)*(max(r-1.,0.));return mix(c,hex(0x4A3015),bad*.92);}
 rough=.42;vec3 g=mix(mix(hex(0x4F8A2A),hex(0x7DAE3A),smoothstep(.3,.65,fbm(q*3.+2.))),hex(0xC4D96A),sp*.8),k=mix(hex(0x2F2A2C),hex(0x5B5A40),sp*.5);return mix(g,k,clamp(r,0.,1.));}

// ---------- the wall of bottles, which is the phone's screen all along. 1 unit = one slot. rows go down ----------
const vec2 PH=vec2(3.62,7.55);                                     // half size of the phone
const float RY=.35;                                                // height of the rack's centre on the screen
vec2 cellp(int i){return vec2(float(i%6)-2.5,1.5-float(i/6)+RY);}
int kind(int i){return i<6?1:i<9?2:i<11?1:i<13?0:i==13?2:i<20?1:i==20?3:0;}
vec3 kcol(int k){return k==1?hex(0xB01E42):k==2?hex(0xE6A32A):hex(0x83401F);}
vec3 stat(float s){vec3 a=hex(0x4C78E8),b=hex(0x18A558),c=hex(0xFFB700),d=hex(0xF4631E),e=hex(0xC2447A);return s<1.?mix(a,b,s):s<2.?mix(b,c,s-1.):s<3.?mix(c,d,s-2.):mix(d,e,s-3.);}
int cid(vec2 q){ivec2 c=ivec2(clamp(floor(vec2(q.x+3.,2.-(q.y-RY))),vec2(0),vec2(5,3)));return c.y*6+c.x;}
// uArr[i]: x pops out by, y status, z ring size (0 hidden), w swell. uC.x: depth left in the wall (1 deep, 0 flat screen)
float wall(vec3 p,out int m){vec2 e=abs(p.xy)-PH+.62;vec2 f=vec2(length(max(e,0.))+min(max(e.x,e.y),0.)-.80,abs(p.z+.32)-.32)+.10;float ph=min(max(f.x,f.y),0.)+length(max(f,0.))-.10;m=21;
 float in2=length(max(e,0.))+min(max(e.x,e.y),0.)-.62;float d=ph;if(in2<.0&&p.z>-.10)m=20;
 if(abs(p.x)<3.3&&abs(p.y-RY)<2.3&&p.z<4.4){int i=cid(p.xy);vec2 c=cellp(i);vec3 q=p-vec3(c,0);float l=length(q.xy);float dep=.24*uC.x*(uArr[i].z<-.5?1.-uArr[i].w:1.);
  float hole=smax(l-.405,-(p.z+dep),.03);if(dep>.004)d=smax(d,-hole,.045*uC.x+.001);if(l<.405&&p.z<.02&&dep>.004)m=22;
  vec4 a=uArr[i];if(kind(i)>0&&a.z>-.5){float pop=a.x,r=.315*(1.+a.w);
   float b=cyl((q-vec3(0,0,pop-.5+.03*uC.x)).xzy,r,.5,.07*uC.x+.006);b=max(b,-(p.z+dep+.3));if(b<d){d=b;m=30;}
   if(a.z>.01){float R=.372*a.z,t=length(vec2(l-R,q.z-.012-.02*uC.x))-mix(.016,.034,uC.x);if(t<d){d=t;m=31;}}}
  d=min(d,max(.10,.5-max(abs(q.x),abs(q.y))+.02)); }else d=min(d,max(.10,length(max(abs(vec3(p.x,p.y-RY,p.z))-vec3(3.3,2.3,4.4),0.))+.05));
 return d;}
// ---------- wine bottle, standing, base at y=0, 3.2 high, r .44 ----------
float bottle(vec3 p,out int m){m=40;float r=length(p.xz);if(r>1.2||p.y>3.8||p.y<-.6)return max(r-.6,max(p.y-3.4,-p.y));
 float w=mix(.44,.145,smoothstep(1.85,2.38,p.y));float d=max((r-w)*.72,max(p.y-3.2,-p.y));d=smax(d,-(length(p-vec3(0,-.22,0))-.36),.05);
 float c=max(abs(r-.158)-.012,abs(p.y-2.86)-.36);c=min(c,cyl(p-vec3(0,3.215,0),.168,.014,.01));if(c<d){d=c;m=41;}
 float l=max(abs(r-.446)-.006,abs(p.y-.98)-.50);if(l<d&&abs(atan(p.x,p.z))<1.75){d=l;m=42;}return d;}
vec3 toB(vec3 p){p-=uB.xyz;p.yz=rot(-uD.x)*p.yz;p.xz=rot(uD.y)*p.xz;return p;}    // uB: bottle base, w visible. uD.x: lying (pi/2 = neck to camera) .y yaw
vec3 toP(vec3 p){p-=vec3(uC.y,uC.z,0);p.yz=rot(uC.w)*p.yz;p.xz=rot(uE.x)*p.xz;return p/uE.z;}  // phone pose

// ---------- logo: 2D outline between the avocado and the disc. uA.x morph, uA.y pit out, uA.z turn ----------
float logo(vec3 p,out int m){m=50;p.xy=rot(uA.z)*p.xy;float k=uA.x;vec2 q=p.xy;float av=prof(q)*1.;float di=length(q)-1.;float o=mix(av,di,k);
 vec2 hc=mix(PIT.xy,vec2(-.212,.212),k);float hr=mix(.215,.64,k);float th=mix(.32,.20,k);
 float d2=max(o,-(length(q-hc)-hr));vec2 w=vec2(d2,abs(p.z)-th)+.09;float d=min(max(w.x,w.y),0.)+length(max(w,0.))-.09;
 if(k<.5){float bowl=length(p-vec3(hc,th))-hr;d=smax(o,abs(p.z)-th,.09);d=smax(d,-bowl,.02);}
 if(uA.y<8.){float s=length(p-vec3(PIT.xy+vec2(.55,-.42)*max(uA.y-.25,0.),th+uA.y))-.205;if(s<d){d=s;m=11;}}return d*.8;}

float solid(vec3 p,out int m){float d,a;int k;m=1;
 if(uScene==0){d=p.y;if(uC.z>0.){{vec3 q=p-vec3(uC.y,uD.x,uD.y);if(uC.w>.5)q=vec3(q.x,-q.z,q.y);q.y+=uD.w*min(q.x*q.x,2.6)*.10+uD.w*.07*sin(q.x*3.);a=type3(q,int(uC.x),uC.z,min(.13,.13*uC.z),min(.03,.05*uC.z))*(1.-.3*uD.w);}if(a<d){d=a;m=2;}}a=avo(p,k);if(a<d){d=a;m=k;}if(uArr[0].w>0.){a=(length((p-uArr[0].xyz))-uArr[0].w)*.95;if(a<d){d=a;m=12;}}return d;}
 if(uScene==1){d=uE.w>0.?p.y+uE.w:1e3;a=wall(toP(p),k)*uE.z;if(a<d){d=a;m=k;}
  if(uD.z<-.5){a=type3(p-uB.xyz,int(uD.y),uB.w,.13*uB.w,.03*uB.w);if(a<d){d=a;m=2;}}
  else if(uB.w>0.){a=bottle(toB(p)/uB.w,k)*uB.w;if(uD.z>0.)a=max(a,-toP(p).z*uE.z);if(a<d){d=a;m=k;}}
  if(uA.w>0.){a=type3(p-uA.xyz,int(uD.w),uA.w,.16,.035);if(a<d){d=a;m=2;}}return d;}
 if(uScene==4){d=p.z+.9;a=logo(p-vec3(uB.xy,0),k);if(a<d){d=a;m=k;}if(uC.z>0.){a=type3(p-vec3(uC.xy,-.45),int(uC.w),uC.z,.12,.03);if(a<d){d=a;m=2;}}
  return d;}
 return 1e3;}
float clear(vec3 p,out int m){m=1;return 1e3;}
vec3 absorb(int m,vec3 p){return vec3(1);}
Mat material(int m,vec3 p,inout vec3 n){float ro;
 if(m==1)return Mat(uF.rgb,.8,0.,vec3(0));
 if(m==2)return Mat(uScene==0&&uD.z>.5?hex(0xFFF7EA):hex(0x241618),.35,0.,vec3(0));
 if(m==10||m==11){vec3 c=uScene==4?hex(0x7A3E1B):avoCol(p,m,ro);if(uScene==4)ro=.28;if(m==10){vec3 q=p*30.;n=normalize(n+.10*(vec3(noise(q),noise(q+9.),noise(q+19.))-.5)*(ro<.45?1.:.2));}return Mat(c,ro,0.,vec3(0));}
 if(m==12){vec3 q=(p-uArr[0].xyz)/uArr[0].w;q.yz=rot(uArr[1].x)*q.yz;return Mat(mix(hex(0x83401F),hex(0x5E2F16),smoothstep(.35,.7,fbm(q*vec3(3,7,3)))*uArr[1].y),.3,0.,vec3(0));}
 if(m==20){vec3 q=toP(p);vec4 u=texture(uTex0,vec2((q.x+PH.x)/(2.*PH.x),(PH.y-q.y)/(2.*PH.y)));vec3 c=lin(u.rgb);if(uD.z<-.5)c=mix(c,stat(2.),smoothstep(.04,-.04,length(q.xy-cellp(1))-uD.x));return Mat(c,.6,0.,c*uE.y);}
 if(m==21)return Mat(vec3(.02,.02,.022),.2,0.,vec3(0));
 if(m==22)return Mat(uD.z<-.5&&length(p.xy-cellp(1))<uD.x?vec3(.75,.38,.01):hex(0xDCD8D2),.7,0.,vec3(0));
 if(m==30){vec3 q=toP(p);int i=cid(q.xy);vec3 c=kcol(kind(i));vec2 l=(q.xy-cellp(i))/(1.+uArr[i].w);vec2 g=vec2(i%6,i/6)+vec2(l.x,-l.y)/.78+.5;float a=texture(uTex1,vec2(g.x/6.,g.y/8.)).a*step(length(l),.3)*step(.5,abs(n.z)+0.);c=mix(c,kind(i)==2?hex(0x2A1808):vec3(.95),a);return Mat(c,.28,0.,c*uE.y);}
 if(m==31){vec3 q=toP(p);vec3 c=stat(uArr[cid(q.xy)].y);return Mat(c,.35,0.,c*max(uE.y,.25));}
 if(m==40)return Mat(hex(0x10180F),.06,0.,vec3(0));if(m==41)return Mat(hex(0xB01E42),.3,0.,vec3(0));
 if(m==42){vec3 q=toB(p)/uB.w;float a=atan(q.x,q.z);vec4 u=texture(uTex1,vec2(a/3.5+.5,.5+(1.48-q.y)/1.0*.5));return Mat(lin(u.rgb),.6,0.,vec3(0));}
 if(m==50){vec3 q=p-vec3(uB.xy,0);q.xy=rot(uA.z)*q.xy;float k=uA.x,g=clamp((q.x-q.y)/3.0+.52,0.,1.);vec3 L=g<.45?mix(hex(0xF6C77D),hex(0xD9566E),g/.45):mix(hex(0xD9566E),hex(0x6E1A2B),(g-.45)/.55);
  float d=clamp(-prof(q.xy)/.34,0.,1.);vec3 c=mix(hex(0x7FA52B),hex(0xC9D24A),smoothstep(.03,.22,d));c=mix(c,hex(0xF6E58D),smoothstep(.18,.75,d));if(n.z<.5)c=mix(c,hex(0x2F3A1C),.8*step(-.03,prof(q.xy)));return Mat(mix(c,L,smoothstep(.2,.9,k)),mix(.5,.16,k),0.,vec3(0));}
 return Mat(vec3(.5),.8,0.,vec3(0));}
vec3 amb(vec3 d){return mix(uF.rgb*.42,vec3(.62,.66,.74)*uE.w*0.+vec3(.60,.63,.70),.5+.5*d.y);}
vec3 env(vec3 d){vec3 Y=vec3(0,1,0);vec3 c=amb(d)*.45;c+=vec3(3.4,3.2,3.)*bx(d,vec3(-.6,1.,.6),vec3(0,0,1),vec2(.5,.22),.05)+vec3(1.8)*bx(d,vec3(1,.35,.45),Y,vec2(.12,.8),.05)+vec3(1.1)*bx(d,vec3(-1,.2,.2),Y,vec2(.25,.7),.15);return c;}
float seen(vec3 p){if(uScene==0||uScene==1&&uE.w>0.)return uScene==0?smoothstep(16.,7.,length(p.xz)):smoothstep(80.,45.,length(p.xz));return 1.;}
