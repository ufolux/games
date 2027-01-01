// 画面：WebGL1。小单位（鸭子、螃蟹）先用光线步进画成一张图集，再一次性贴上去，几千只也跑得动。
(function (root) {
'use strict';
const PITCH = 0.95, SP = Math.sin(PITCH), CP = Math.cos(PITCH), LD = norm([-0.5, 0.85, -0.3]);
function norm(a) { const m = Math.hypot(...a); return a.map(v => v / m); }
const C = Math.cos, lerp = (a, b, t) => a + (b - a) * t;

const COMMON = `
precision highp float;
uniform float uT; uniform vec3 uHaze; uniform float uTop;
const vec3 LD = vec3(${LD.map(v => v.toFixed(4)).join(',')});
float hazeAt(float z){ return smoothstep(uTop-9.0,uTop+1.0,z)*0.92; }
`;
const SPRITE_FS = `
precision highp float;
varying vec2 q; uniform float uKind,uDir,uFrame,uPx;
const vec3 LD = vec3(${LD.map(v => v.toFixed(4)).join(',')});
float ell(vec3 p,vec3 r){ float k=length(p/r); return (k-1.0)*min(r.x,min(r.y,r.z)); }
float cap(vec3 p,vec3 a,vec3 b,float r){ vec3 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0); return length(pa-ba*h)-r; }
float smin(float a,float b,float k){ float h=clamp(0.5+0.5*(b-a)/k,0.0,1.0); return mix(b,a,h)-k*h*(1.0-h); }
mat2 rot(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }
vec2 mn(vec2 a,vec2 b){ return a.x<b.x?a:b; }
vec2 duck(vec3 p){
  float w=sin(uFrame*1.5708);
  p.xy=rot(w*0.16)*p.xy; p.y-=0.03+abs(w)*0.05;
  vec3 m=vec3(abs(p.x),p.y,p.z);
  float b=ell(p-vec3(0,0.30,-0.06),vec3(0.36,0.29,0.44));
  b=smin(b,ell(p-vec3(0,0.50,-0.47),vec3(0.13,0.16,0.15)),0.16);
  b=smin(b,length(p-vec3(0,0.74,0.16))-0.27,0.09);
  float wing=ell(m-vec3(0.34,0.34,-0.10),vec3(0.10,0.17,0.28));
  vec2 r=vec2(min(b,wing),wing<b+0.01?2.0:1.0);
  float bk=min(ell(p-vec3(0,0.71,0.46),vec3(0.14,0.045,0.15)),ell(p-vec3(0,0.66,0.43),vec3(0.11,0.04,0.11)));
  r=mn(r,vec2(bk,3.0));
  r=mn(r,vec2(length(m-vec3(0.155,0.82,0.345))-0.055,4.0));
  if(uKind>0.5){
    float c=max(length(p-vec3(0,0.77,0.13))-0.305,-(p.y-0.80+(p.z-0.13)*0.25));
    r=mn(r,vec2(c,5.0)); r=mn(r,vec2(length(p-vec3(0,1.09,0.10))-0.075,6.0));
  }
  return r;
}
vec2 crab(vec3 p,float boss){
  float f=uFrame*1.5708; p.y-=0.05+abs(sin(f))*0.03; p.xy=rot(sin(f)*0.06)*p.xy;
  vec3 m=vec3(abs(p.x),p.y,p.z); float sg=sign(p.x);
  float b=ell(p-vec3(0,0.33,0),vec3(0.47,0.27,0.36));
  vec2 r=vec2(b,10.0);
  float l=1e9;
  for(int i=0;i<3;i++){ float fi=float(i); float a=sin(f+fi*2.1+sg*1.5)*0.07; float z=-0.24+fi*0.19;
    l=min(l,cap(m,vec3(0.36,0.27,z),vec3(0.62,0.34+a,z*1.25),0.055)); l=min(l,cap(m,vec3(0.62,0.34+a,z*1.25),vec3(0.72,0.03+max(a,0.0),z*1.35),0.042)); }
  r=mn(r,vec2(l,11.0));
  float up=0.06*sin(f+sg);
  vec3 cp=m-vec3(0.50,0.60+up,0.34);
  float arm=cap(m,vec3(0.34,0.36,0.22),vec3(0.50,0.50+up,0.32),0.07);
  float R=0.20+boss*0.07; float cl=ell(cp,vec3(R*0.85,R*1.05,R*0.75));
  vec3 cw=cp-vec3(-0.05,0.17,0.02); cw.xy=rot(-0.45)*cw.xy; cl=max(cl,-max(abs(cw.x)-0.05,-(cw.y+0.13)));
  r=mn(r,vec2(min(cl,arm),12.0));
  r=mn(r,vec2(cap(m,vec3(0.14,0.5,0.20),vec3(0.155,0.68,0.24),0.04),11.0));
  r=mn(r,vec2(length(m-vec3(0.16,0.74,0.25))-0.105,7.0));
  r=mn(r,vec2(length(m-vec3(0.145,0.755,0.335))-0.05,4.0));
  if(boss>0.5){
    vec3 c=p-vec3(0,0.66,-0.05); float a=atan(c.x,c.z); float h=0.10+0.09*abs(sin(a*2.5)); float rr=length(c.xz);
    r=mn(r,vec2(max(abs(rr-0.24-c.y*0.15)-0.03,max(-c.y-0.06,c.y-h)),8.0));
    vec3 br=m-vec3(0.17,0.87,0.28); br.xy=rot(-0.4)*br.xy; r=mn(r,vec2(ell(br,vec3(0.14,0.035,0.05)),4.0));
  }
  return r;
}
vec2 boat(vec3 p){
  float a=atan(p.x,p.z); vec2 t=vec2(length(p.xz)-0.66,p.y-0.20);
  vec2 r=vec2(length(t)-0.215,20.0+step(0.0,sin(a*4.0+0.785)));
  r=mn(r,vec2(ell(p-vec3(0,0.16,0),vec3(0.60,0.2,0.60)),22.0));
  vec3 c=(p-vec3(0,0.42,-0.10))/1.25; c.yz=rot(-0.60)*c.yz; // 炮口朝前上
  float k=uFrame*0.10; c.z+=k;
  float len=abs(c.z-0.26)-0.52; float rad=0.31+0.05*smoothstep(0.3,0.75,c.z)+0.03*cos(c.z*6.0);
  float tube=max(length(c.xy)-rad,len); tube=max(tube,-max(length(c.xy)-rad+0.09,-(c.z-0.35)));
  r=mn(r,vec2(tube-0.02,23.0));
  r=mn(r,vec2(max(length(c.xy)-rad-0.05,abs(c.z-0.70)-0.075)-0.02>-1.0?max(max(length(c.xy)-rad-0.05,-(length(c.xy)-rad+0.08)),abs(c.z-0.70)-0.07)-0.015:1.0,24.0));
  r=mn(r,vec2(length(c-vec3(0,0,-0.33))-0.13,24.0));
  vec3 m=vec3(abs(p.x),p.y,p.z); r=mn(r,vec2(ell(m-vec3(0.36,0.42,-0.05),vec3(0.07,0.22,0.22)),25.0));
  return r;
}
vec2 map(vec3 p){
  float a=uDir*0.785398; p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz; p.x=p.x;
  if(uKind<1.5) return duck(p);
  if(uKind<2.5) return crab(p,0.0);
  if(uKind<3.5) return crab(p,1.0);
  return boat(p);
}
vec3 nrm(vec3 p){ vec2 e=vec2(0.004,0); float d=map(p).x; return normalize(vec3(map(p+e.xyy).x-d,map(p+e.yxy).x-d,map(p+e.yyx).x-d)); }
vec3 col(float m,vec3 p){
  if(m<1.5) return vec3(1.0,0.80,0.07); if(m<2.5) return vec3(1.0,0.70,0.03); if(m<3.5) return vec3(1.0,0.40,0.05); if(m<4.5) return vec3(0.07,0.05,0.09);
  if(m<5.5) return vec3(1.0,0.20,0.52); if(m<6.5) return vec3(1.0,0.95,0.97); if(m<7.5) return vec3(1.0); if(m<8.5) return vec3(1.0,0.78,0.15);
  if(m<10.5) return uKind>2.5?vec3(0.66,0.05,0.30):vec3(0.93,0.10,0.10); if(m<11.5) return uKind>2.5?vec3(0.5,0.03,0.24):vec3(0.78,0.06,0.09); if(m<12.5) return uKind>2.5?vec3(0.82,0.08,0.36):vec3(1.0,0.22,0.13);
  if(m<20.5) return vec3(1.0,0.98,0.96); if(m<21.5) return vec3(1.0,0.24,0.44); if(m<22.5) return vec3(0.24,0.20,0.62); if(m<23.5) return vec3(0.30,0.56,1.0); if(m<24.5) return vec3(1.0,0.82,0.22); return vec3(0.38,0.30,0.85);
}
void main(){
  float sp=${SP.toFixed(5)},cp=${CP.toFixed(5)};
  float ext=uKind>3.5?1.25:1.15; vec2 s=q*ext; vec3 up=vec3(0,cp,sp),fw=vec3(0,-sp,cp);
  vec3 o=vec3(s.x,0,0)+up*s.y+vec3(0,0.42,0)-fw*3.0; float t=1.6,md=1e9; vec2 h=vec2(1.0); bool hit=false;
  for(int i=0;i<70;i++){ vec3 p=o+fw*t; h=map(p); if(h.x<0.003){hit=true;break;} md=min(md,h.x); t+=h.x*0.8; if(t>5.0||p.y<-0.02) break; }
  vec4 c=vec4(0);
  float tg=-o.y/fw.y; vec3 g=o+fw*tg; float sh=1.0,st=0.03; for(int i=0;i<18;i++){ float d=map(g+LD*st).x; sh=min(sh,7.0*d/st); st+=clamp(d,0.03,0.2); if(st>1.8) break; }
  float ao=1.0-clamp(map(g+vec3(0,0.06,0)).x/0.16,0.0,1.0);
  float sa=max((1.0-clamp(sh,0.0,1.0))*0.42,ao*0.30)*smoothstep(1.0,0.86,max(abs(q.x),abs(q.y)));
  c=vec4(vec3(0.0,0.10,0.22)*sa,sa);
  if(hit){
    vec3 p=o+fw*t,n=nrm(p),b=col(h.y,p); float df=dot(n,LD);
    float ss=1.0,s2=0.05; for(int i=0;i<12;i++){ float d=map(p+n*0.02+LD*s2).x; ss=min(ss,9.0*d/s2); s2+=clamp(d,0.03,0.15); if(s2>1.2) break; } ss=clamp(ss,0.0,1.0);
    float lit=clamp(df,0.0,1.0)*mix(0.35,1.0,ss); float occ=clamp(0.55+0.45*map(p+n*0.14).x/0.14,0.0,1.0);
    vec3 a=b*(vec3(0.60,0.60,0.70)*(0.65+0.35*n.y)*occ+vec3(1.0,0.95,0.84)*lit*0.78);
    a+=b*b*0.14*clamp(-df,0.0,1.0);
    float sc=pow(clamp(dot(reflect(fw,n),LD),0.0,1.0),h.y>3.5&&h.y<4.5?30.0:22.0); a+=sc*0.45*ss;
    a+=pow(1.0-clamp(dot(n,-fw),0.0,1.0),3.0)*0.20*vec3(0.7,0.95,1.0);
    c=vec4(pow(clamp(a,0.0,1.0),vec3(0.92)),1.0);
  } else { float e=1.0-clamp(md/(uPx*ext*1.1),0.0,1.0); if(e>0.0){ vec3 b=uKind<1.5?vec3(0.80,0.55,0.05):uKind<3.5?vec3(0.55,0.05,0.10):vec3(0.3,0.25,0.5); c=mix(c,vec4(b,1.0),e*0.8); } }
  gl_FragColor=c;
}`;
const TEX_FS = `
precision highp float; varying vec2 q; uniform float uKind;
vec2 hash(vec2 p){ p=mod(p,8.0+uKind*4.0); return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453); }
void main(){
  vec2 u=(q*0.5+0.5)*(8.0+uKind*4.0),i=floor(u),f=fract(u); float d1=9.0,d2=9.0; vec2 v1;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=hash(i+g); vec2 r=g+o-f; float d=dot(r,r); if(d<d1){d2=d1;d1=d;v1=r;}else if(d<d2)d2=d; }
  d1=sqrt(d1); d2=sqrt(d2); float e=d2-d1;
  if(uKind<0.5) gl_FragColor=vec4(pow(1.0-clamp(e*1.5,0.0,1.0),3.0),d1,e,1.0);
  else { // 一堆互相挤着的圆泡泡
    float bh=-1.0; vec4 c=vec4(0.5,0.5,0.0,0.0);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)),o=hash(i+g); vec2 r=f-(g+o*0.8+0.1); float R=0.50+0.34*fract(o.x*7.3+o.y*3.1),q=R*R-dot(r,r); if(q>0.0){ float h=sqrt(q)+o.y*0.12; if(h>bh){ bh=h; float e=length(r)/R; c=vec4(r/R*0.5+0.5,1.0-e*e,1.0); } } }
    gl_FragColor=c; }
}`;

const SCENE_VS = COMMON + `attribute vec3 aP; attribute vec3 aN; attribute vec3 aU; uniform mat4 uVP; varying vec3 vP,vN,vU; void main(){ vP=aP; vN=aN; vU=aU; gl_Position=uVP*vec4(aP,1.0); }`;
const WATER_FS = COMMON + `varying vec3 vP; uniform sampler2D uC; uniform float uSurge,uBoat; 
void main(){
  vec2 p=vP.xz; float t=uT;
  vec2 w=vec2(sin(p.y*0.9+t*1.1)+sin(p.x*1.3-t*0.8),cos(p.x*1.1+t)+sin(p.y*1.5+t*0.7))*0.05;
  vec2 tl=abs(fract((p+w*1.3)/1.6)-0.5); float gr=smoothstep(0.455,0.49,max(tl.x,tl.y));
  vec3 deep=mix(vec3(0.10,0.66,0.78),vec3(0.05,0.50,0.70),smoothstep(-4.0,30.0,p.y));
  vec3 c=mix(deep,deep*0.80+vec3(0.0,0.02,0.05),gr*0.55);
  float a=texture2D(uC,p*0.085+w*0.3+vec2(t*0.010,t*0.014)).r,b=texture2D(uC,p*0.072+vec2(0.37)-w*0.3-vec2(t*0.012,-t*0.008)).r;
  float k=min(a,b); c+=vec3(0.45,0.80,0.80)*k*0.55;
  if(uSurge>0.0){ float s=sin(p.y*1.1+t*9.0+sin(p.x*0.8+t)*1.2); c=mix(c,vec3(0.95,0.72,0.78),smoothstep(0.72,1.0,s)*0.5*uSurge); }
  float bt=length(p-vec2(uBoat,-8.0)); c+=0.12*smoothstep(0.12,0.0,abs(fract(bt*0.55-t*0.9)-0.5)*0.9)*smoothstep(3.6,1.2,bt);
  gl_FragColor=vec4(mix(c,uHaze,hazeAt(p.y)),1.0);
}`;
const WALL_FS = COMMON + `varying vec3 vP,vN,vU;
void main(){
  vec3 n=normalize(vN); vec3 c; float row=floor(vU.y/0.45); vec2 b=vec2(vU.x/0.95+mod(row,2.0)*0.5,vU.y/0.45);
  vec2 f=fract(b); float id=fract(sin(dot(floor(b),vec2(12.9,78.2)))*437.5);
  if(vU.z<0.5){ // 砖墙
    float e=min(min(f.x,1.0-f.x)*0.95,min(f.y,1.0-f.y)*0.45); vec3 base=mix(vec3(0.43,0.34,0.86),vec3(0.52,0.42,0.95),id);
    if(n.y>0.5) base=mix(vec3(0.68,0.60,1.0),vec3(0.75,0.68,1.0),id);
    c=base*(0.52+0.62*clamp(dot(n,LD),0.0,1.0)); float g=smoothstep(0.0,0.05,e); c*=mix(0.62,1.0,g); c+=vec3(0.16)*smoothstep(0.10,0.05,e)*g*step(0.5,f.y+f.x*0.2);
  } else if(vU.z<1.5){ // 浴缸外面的瓷砖
    vec2 t=fract(vP.xz/2.4); float e=min(min(t.x,1.0-t.x),min(t.y,1.0-t.y)); float ck=mod(floor(vP.x/2.4)+floor(vP.z/2.4),2.0);
    c=mix(vec3(1.0,0.86,0.80),vec3(1.0,0.79,0.76),ck); c*=mix(0.86,1.0,smoothstep(0.015,0.035,e)); c+=0.10*smoothstep(0.07,0.04,e)*smoothstep(0.03,0.05,e);
    c+=0.05*sin((vP.x+vP.z*0.6)*0.25);
  } else { // 白瓷
    c=vec3(0.98,0.97,1.0)*(0.62+0.42*clamp(dot(n,LD),0.0,1.0)); c+=0.10*pow(clamp(n.y,0.0,1.0),8.0);
  }
  gl_FragColor=vec4(mix(c,uHaze,hazeAt(vP.z)),1.0);
}`;
const SHADOW_VS = COMMON + `attribute vec3 aP; uniform mat4 uVP; varying float vZ; void main(){ vec3 p=aP-LD*(aP.y/LD.y); p.y=0.02; vZ=p.z; gl_Position=uVP*vec4(p,1.0); }`;
const SHADOW_FS = COMMON + `varying float vZ; void main(){ gl_FragColor=vec4(0.0,0.10,0.26,1.0)*0.34*(1.0-hazeAt(vZ)); }`;
const FOAM_VS = COMMON + `attribute vec3 aP; attribute vec3 aN; uniform mat4 uVP; varying vec3 vP,vN; varying float vH; void main(){ vP=aP; vN=aN; vH=aP.y; gl_Position=uVP*vec4(aP,1.0); }`;
const FOAM_FS = COMMON + `varying vec3 vP,vN; varying float vH; uniform sampler2D uB;
void main(){
  if(vH<0.05) discard;
  vec2 u=vec2(vP.x,vP.z-vP.y*0.5); vec4 a=texture2D(uB,u*0.17),b=texture2D(uB,u*0.39+0.3);
  vec3 n=normalize(vN*1.25+vec3((a.x-0.5)*1.5+(b.x-0.5)*0.8,0.0,(a.y-0.5)*1.5+(b.y-0.5)*0.8));
  float d=dot(n,LD); vec3 c=mix(vec3(0.66,0.78,0.98),vec3(1.0),smoothstep(-0.10,0.80,d));
  c*=mix(0.90,1.0,smoothstep(0.0,0.35,a.z))*mix(0.95,1.0,smoothstep(0.0,0.4,b.z));
  float rim=smoothstep(0.45,0.10,a.z)*a.w; c+=vec3(0.06,-0.02,0.05)*rim*(a.x-0.3)+vec3(-0.06,0.01,0.03)*(b.y-0.5);
  vec3 h=normalize(LD+vec3(0.0,${SP.toFixed(3)},-${CP.toFixed(3)})); c+=pow(clamp(dot(n,h),0.0,1.0),60.0)*0.5;
  c=mix(vec3(0.55,0.82,0.95),c,smoothstep(0.03,0.30,vH));
  gl_FragColor=vec4(c,1.0);
}`;
const UNIT_VS = `precision highp float; attribute vec2 aQ; attribute vec4 a0; attribute vec4 a1; attribute vec2 a2; uniform mat4 uVP; uniform float uTop; varying vec2 vT; varying vec3 vA;
void main(){ float s=a0.w; vec2 o=aQ*s*a2.y; vec3 p=a0.xyz+vec3(o.x*a2.y,0.0,0.0)+vec3(0,${CP.toFixed(5)},${SP.toFixed(5)})*o.y*(2.0-a2.y)+vec3(0,0.42*s/1.15,0);
  p.x=a0.x+aQ.x*s*a2.y; vec4 b=uVP*vec4(a0.x,a0.y*0.3+0.25,a0.z-0.05,1.0); vec4 c=uVP*vec4(p,1.0); c.z=b.z/b.w*c.w; gl_Position=c;
  vT=a1.xy+(aQ*0.5+0.5)*a1.zw; vA=vec3(a2.x,smoothstep(uTop-9.0,uTop+1.0,a0.z)*0.92,0.0); }`;
const UNIT_FS = `precision highp float; varying vec2 vT; varying vec3 vA; uniform sampler2D uA; uniform vec3 uHaze;
void main(){ vec4 c=texture2D(uA,vT); float w=clamp(vA.x,0.0,1.0),al=vA.x<0.0?1.0+vA.x:1.0; if(vA.x>1.0){ al=2.0-vA.x; w=1.0; c.rgb*=step(0.55,c.a); c.a*=step(0.55,c.a);} if(c.a<0.02) discard; c.rgb=mix(c.rgb,vec3(c.a),w*0.85*step(0.5,c.a)); c.rgb=mix(c.rgb,uHaze*c.a,vA.y); gl_FragColor=c*al; }`;
const GATE_VS = `precision highp float; attribute vec2 aQ; uniform mat4 uVP; uniform vec4 uG; uniform vec2 uH; varying vec2 vT; void main(){ vT=vec2(aQ.x*0.5+0.5,0.5-aQ.y*0.5); gl_Position=uVP*vec4(mix(uG.x,uG.y,aQ.x*0.5+0.5),uH.x+uH.y*(aQ.y*0.5+0.5)*0.80,uG.z+uH.y*(aQ.y*0.5+0.5)*0.60,1.0); }`;
const GATE_FS = `precision highp float; varying vec2 vT; uniform sampler2D uA; uniform vec4 uF; void main(){ vec4 c=texture2D(uA,vT); c.rgb=mix(c.rgb,vec3(c.a),uF.x*0.30); float s=smoothstep(0.06,0.0,abs(fract(vT.x*0.5+vT.y*0.12-uF.y*0.22)-0.5)); c.rgb+=s*0.20*c.a; if(c.a<0.05) discard; gl_FragColor=c*uF.z; }`;
const FX_VS = `precision highp float; attribute vec2 aQ; attribute vec4 a0; attribute vec4 a1; attribute vec4 a2; uniform mat4 uVP; varying vec2 vT; varying vec4 vC;
void main(){ float c=cos(a1.z),s=sin(a1.z); vec2 o=mat2(c,s,-s,c)*aQ*a0.w; vec3 p=a0.xyz+vec3(o.x,0,0)+vec3(0,${CP.toFixed(5)},${SP.toFixed(5)})*o.y; gl_Position=uVP*vec4(p,1.0); vT=a1.xy+vec2(aQ.x*0.5+0.5,0.5-aQ.y*0.5)*0.125; vC=vec4(a2.rgb,a1.w); }`;
const FX_FS = `precision highp float; varying vec2 vT; varying vec4 vC; uniform sampler2D uA; void main(){ vec4 c=texture2D(uA,vT); gl_FragColor=vec4(c.rgb*vC.rgb,c.a)*vC.a; }`;
const QUAD_VS = `attribute vec2 aQ; varying vec2 q; void main(){ q=aQ; gl_Position=vec4(aQ,0.0,1.0); }`;

function create(gl, mkCanvas, font) {
  const ext = gl.getExtension('ANGLE_instanced_arrays'); if (!ext) throw new Error('no instancing');
  const F = '"ZCOOL KuaiLe",' + (font || '"PingFang SC","Noto Sans SC",sans-serif');
  const NF = '"Lilita One",' + F;
  function prog(vs, fs, attrs) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
    attrs.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); } return { p, u };
  }
  const buf = (d, dyn) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; };
  const quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));
  let on = 0;
  function attr(b, list, stride, div) { gl.bindBuffer(gl.ARRAY_BUFFER, b); let o = 0; for (const [i, n] of list) { gl.enableVertexAttribArray(i); on |= 1 << i; gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, o * 4); ext.vertexAttribDivisorANGLE(i, div || 0); o += n; } }
  const off = () => { for (let i = 0; i < 8; i++) if (on >> i & 1) { gl.disableVertexAttribArray(i); ext.vertexAttribDivisorANGLE(i, 0); } on = 0; };

  const P = {
    water: prog(SCENE_VS, WATER_FS, ['aP', 'aN', 'aU']), wall: prog(SCENE_VS, WALL_FS, ['aP', 'aN', 'aU']), shadow: prog(SHADOW_VS, SHADOW_FS, ['aP']),
    foam: prog(FOAM_VS, FOAM_FS, ['aP', 'aN']), unit: prog(UNIT_VS, UNIT_FS, ['aQ', 'a0', 'a1', 'a2']), gate: prog(GATE_VS, GATE_FS, ['aQ']), fx: prog(FX_VS, FX_FS, ['aQ', 'a0', 'a1', 'a2'])
  };

  // ---------- 贴图 ----------
  function target(w, h, mip, repeat) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, done() { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); if (mip) { gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } } };
  }
  function canvasTex(c) {
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height).data, o = new Uint8Array(d.length); for (let i = 0; i < d.length; i += 4) { const a = d[i + 3] / 255; o[i] = d[i] * a; o[i + 1] = d[i + 1] * a; o[i + 2] = d[i + 2] * a; o[i + 3] = d[i + 3]; }
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, c.width, c.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
  let texC, texB, texA;
  function bake() {
    const s = prog(QUAD_VS, TEX_FS, ['aQ']); gl.useProgram(s.p); attr(quad, [[0, 2]], 2);
    const a = target(512, 512, true, true); gl.viewport(0, 0, 512, 512); gl.uniform1f(s.u.uKind, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); a.done(); texC = a.t;
    const b = target(512, 512, true, true); gl.viewport(0, 0, 512, 512); gl.uniform1f(s.u.uKind, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); b.done(); texB = b.t;
    gl.deleteProgram(s.p);
    const m = prog(QUAD_VS, SPRITE_FS, ['aQ']); gl.useProgram(m.p); const t = target(2048, 1024, true); gl.viewport(0, 0, 2048, 1024); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const one = (k, d, f, x, y, w) => { gl.viewport(x, y, w, w); gl.uniform1f(m.u.uKind, k); gl.uniform1f(m.u.uDir, d); gl.uniform1f(m.u.uFrame, f); gl.uniform1f(m.u.uPx, 2 / w); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
    for (let k = 0; k < 3; k++) for (let f = 0; f < 4; f++) for (let d = 0; d < 8; d++) { const i = f * 8 + d; one(k, d, f, (i % 16) * 128, (k * 2 + (i >> 4)) * 128, 128); }
    for (let f = 0; f < 4; f++) one(3, 4, f, f * 256, 768, 256);
    one(4, 0, 0, 1024, 768, 256); one(4, 0, 1, 1280, 768, 256);
    t.done(); texA = t.t; gl.deleteProgram(m.p); off();
  }
  bake();

  const fxc = mkCanvas(512, 512);
  function bakeFx() {
    const g = fxc.getContext('2d'); g.clearRect(0, 0, 512, 512); const at = (i, f) => { g.save(); g.translate((i % 8) * 64 + 32, (i >> 3) * 64 + 32); f(); g.restore(); };
    at(0, () => { const r = g.createRadialGradient(0, 0, 0, 0, 0, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(-32, -32, 64, 64); });
    at(1, () => { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 25, 0, 7); g.stroke(); });
    at(2, () => { const r = g.createRadialGradient(-7, -8, 2, 0, 0, 26); r.addColorStop(0, 'rgba(255,255,255,.95)'); r.addColorStop(.35, 'rgba(255,255,255,.35)'); r.addColorStop(.8, 'rgba(220,240,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,.95)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); });
    at(3, () => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -26); g.quadraticCurveTo(17, -4, 0, 26); g.quadraticCurveTo(-17, -4, 0, -26); g.fill(); g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 24); g.stroke(); });
    at(4, () => { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i & 1 ? 9 : 28, a = i * Math.PI / 8; g.lineTo(C(a) * r, Math.sin(a) * r); } g.fill(); });
    at(5, () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(0, 0, 11, 20, 0, 0, 7); g.fill(); });
    at(6, () => { g.fillStyle = '#fff'; g.fillRect(-14, -9, 28, 18); });
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    '0123456789+×'.split('').forEach((c, i) => at(16 + i, () => { g.font = '52px ' + NF; g.lineWidth = 11; g.strokeStyle = '#3a1550'; g.strokeText(c, 0, 3); g.fillStyle = '#fff'; g.fillText(c, 0, 3); }));
    if (texF) gl.deleteTexture(texF); texF = canvasTex(fxc);
  }
  let texF = null; bakeFx();

  // ---------- 场景几何 ----------
  let M = null;
  function tri(out, a, b, c, d, n, u, k) { const v = [a, b, c, a, c, d], t = [u[0], u[1], u[2], u[0], u[2], u[3]]; for (let i = 0; i < 6; i++) out.push(...v[i], ...n, ...t[i], k); }
  function slab(out, ax, az, bx, bz, th, h, k, y0) { // 一段有厚度的墙
    y0 = y0 || 0; const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, nx = -uz * th / 2, nz = ux * th / 2;
    const p = [[ax + nx, az + nz], [bx + nx, bz + nz], [bx - nx, bz - nz], [ax - nx, az - nz]], V = (i, y) => [p[i][0], y, p[i][1]], T = y0 + h;
    tri(out, V(0, T), V(1, T), V(2, T), V(3, T), [0, 1, 0], [[0, 0], [len, 0], [len, th], [0, th]], k);
    const L2 = [len, th, len, th]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, ex = p[j][0] - p[i][0], ez = p[j][1] - p[i][1], m = Math.hypot(ex, ez); let n = [-ez / m, 0, ex / m]; const mx = (p[i][0] + p[j][0]) / 2 - (ax + bx) / 2, mz = (p[i][1] + p[j][1]) / 2 - (az + bz) / 2; if (n[0] * mx + n[2] * mz < 0) n = n.map(v => -v); tri(out, V(i, y0), V(j, y0), V(j, T), V(i, T), n, [[0, y0], [L2[i], y0], [L2[i], T], [0, T]], k); }
  }
  function load(S, labels) {
    if (M) { [M.wb, M.db, M.fb, M.ib, M.gb].forEach(b => gl.deleteBuffer(b)); M.gates.forEach(g => gl.deleteTexture(g.t)); }
    const L = S.L, H = S.HALF, W = S.WIDE, top = S.TOP + 14, w = [], d = [];
    for (const a of S.walls) { const hx = a.x1 - a.x0, hz = a.z1 - a.z0; if (hx > hz) slab(w, a.x0, (a.z0 + a.z1) / 2, a.x1, (a.z0 + a.z1) / 2, hz, a.h, 0); else slab(w, (a.x0 + a.x1) / 2, a.z0, (a.x0 + a.x1) / 2, a.z1, hx, a.h, 0); }
    const post = (x, z, h, s) => { slab(w, x - s / 2, z, x + s / 2, z, s, h, 0); slab(w, x - s / 2 - 0.06, z, x + s / 2 + 0.06, z, s + 0.12, 0.16, 2, h); };
    for (const a of S.walls) { const hx = a.x1 - a.x0; if (a.kind === 0) { post((a.x0 + a.x1) / 2, a.z0 + 0.1, 1.5, 0.72); post((a.x0 + a.x1) / 2, a.z1 - 0.1, 1.5, 0.72); } else { const e = Math.abs(a.x0 + H) < 0.05 || S.lanes.some(l => Math.abs(l.x0 - a.x0) < 0.02) ? a.x1 - 0.3 : a.x0 + 0.3; post(e, (a.z0 + a.z1) / 2, 1.12, 0.62); } }
    for (const s of [-1, 1]) {
      const e = [[H + 0.25, -15], [H + 0.25, L], [W + 0.25, L + 5], [W + 0.25, top]];
      for (let i = 0; i < 3; i++) slab(w, s * e[i][0], e[i][1], s * e[i + 1][0], e[i + 1][1], 0.5, 1.3, 0);
      for (let z = -9; z < L - 1; z += 3.4) post(s * (H + 0.25), z, 1.55, 0.7); post(s * (H + 0.3), L, 1.7, 0.95); post(s * (W + 0.25), L + 5, 1.6, 0.8);
      const y = 1.28, O = s * 70; const q = (a, b) => tri(d, [s * a[0], y, a[1]], [s * b[0], y, b[1]], [O, y, b[1]], [O, y, a[1]], [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], 1);
      for (let i = 0; i < 3; i++) q([e[i][0] + 0.2, e[i][1]], [e[i + 1][0] + 0.2, e[i + 1][1]]);
    }
    slab(d, -H - 1, -11, H + 1, -11, 0.9, 1.35, 2); tri(d, [-70, 1.28, -50], [70, 1.28, -50], [70, 1.28, -11.3], [-70, 1.28, -11.3], [0, 1, 0], [[0, 0], [0, 0], [0, 0], [0, 0]], 1);
    const gs = S.gates.map((g, i) => {
      const c = mkCanvas(512, 256), x = c.getContext('2d'), W2 = g.x1 - g.x0, pw = 512, a = g.big ? ['#ff8ec4', '#ff3f93', '#c4146a'] : ['#8ff7a5', '#22cf68', '#0a8a45'];
      const r = (x0, y0, w0, h0, q) => { x.beginPath(); x.moveTo(x0 + q, y0); x.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, q); x.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, q); x.arcTo(x0, y0 + h0, x0, y0, q); x.arcTo(x0, y0, x0 + w0, y0, q); x.closePath(); };
      x.scale(1, 1.6); // 按 512x160 画，拉到 512x256：WebGL1 的多级缩图只认 2 的幂，否则手机上整块变黑
      r(3, 3, pw - 6, 154, 30); x.fillStyle = a[2]; x.fill(); r(10, 8, pw - 20, 138, 24); const gr = x.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, a[0]); gr.addColorStop(.5, a[1]); gr.addColorStop(1, a[1]); x.fillStyle = gr; x.fill(); r(20, 14, pw - 40, 42, 18); x.fillStyle = 'rgba(255,255,255,.28)'; x.fill();
      const sx = (512 / 160) / (W2 / 1.85); x.translate(256, 82); x.scale(Math.min(1.3, sx), 1); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = '118px ' + NF; x.lineWidth = 22; x.strokeStyle = a[2]; x.strokeText('×' + g.mul, 0, 4); x.fillStyle = '#fff'; x.fillText('×' + g.mul, 0, 4);
      post(g.x0 - 0.02, g.z, g.big ? 2.3 : 1.75, 0.34); post(g.x1 + 0.02, g.z, g.big ? 2.3 : 1.75, 0.34);
      return { t: canvasTex(c), g, bump: 0 };
    });
    const nx = S.foamW + 1, nz = S.foamH + 1, idx = []; for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i; idx.push(a, a + 1, a + nx, a + 1, a + nx + 1, a + nx); }
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const lump = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) lump[j * nx + i] = Math.sin(i * 0.9 + Math.sin(j * 0.7) * 1.3) * Math.cos(j * 0.8 + i * 0.13) * 0.09 + (Math.abs(Math.sin(i * 12.9 + j * 78.2) * 437.5) % 1) * 0.05;
    M = { wb: buf(new Float32Array(w)), wn: w.length / 9, db: buf(new Float32Array(d)), dn: d.length / 9, gb: buf(new Float32Array([[-16, -16], [16, -16], [16, top], [-16, -16], [16, top], [-16, top]].flatMap(p => [p[0], 0, p[1], 0, 1, 0, 0, 0, 0]))), gates: gs, fb: buf(new Float32Array(nx * nz * 6), true), fv: new Float32Array(nx * nz * 6), fh: new Float32Array(nx * nz), ib, fi: idx.length, nx, nz, lump, mask: null };
    M.mask = new Uint8Array(S.foamW * S.foamH); for (let i = 0; i < M.mask.length; i++) M.mask[i] = S.foam[i] > 0 ? 1 : 0;
    S.foamDirty = true; parts.length = 0; ghosts.length = 0; shake = 0;
  }
  function foamMesh(S) {
    const { nx, nz, fh, fv, mask, lump } = M, FW = S.foamW, FH = S.foamH, f = S.foam;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0, n = 0; for (let a = -1; a < 1; a++) for (let b = -1; b < 1; b++) { const x = i + b, y = j + a; if (x < 0 || y < 0 || x >= FW || y >= FH) continue; const o = y * FW + x; if (mask[o]) { s += f[o]; n++; } } const o = j * nx + i, v = n ? s / n : 0; fh[o] = v > 0.02 ? Math.pow(v, 0.7) * (0.98 + lump[o] * 1.6) * (n < 4 ? 0.92 : 1) : 0; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const o = j * nx + i, q = o * 6, l = fh[i ? o - 1 : o], r = fh[i < nx - 1 ? o + 1 : o], d = fh[j ? o - nx : o], u = fh[j < nz - 1 ? o + nx : o]; fv[q] = S.foamX0 + i * S.foamC; fv[q + 1] = fh[o]; fv[q + 2] = S.foamZ0 + j * S.foamC; const X = (l - r) * 1.4, Z = (d - u) * 1.4, m = Math.hypot(X, 1, Z); fv[q + 3] = X / m; fv[q + 4] = 1 / m; fv[q + 5] = Z / m; }
    gl.bindBuffer(gl.ARRAY_BUFFER, M.fb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fv); S.foamDirty = false;
  }

  // ---------- 镜头 ----------
  const cam = { x: 0, vp: new Float32Array(16), d: 40, tz: 8, zoom: 0 }; let shake = 0, VW = 1, VH = 1;
  const FY = Math.tan(0.42);
  function project(x, y, z) { const m = cam.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w]; }
  function setCam(x, tz, d) {
    const ex = x, ey = SP * d, ez = tz - CP * d, n = 1, f = 200, a = VW / VH; // 看向 (x,0,tz)
    const R = [1, 0, 0], U = [0, CP, SP], B = [0, SP, -CP]; const t = (v) => -(v[0] * ex + v[1] * ey + v[2] * ez);
    const V = [R[0], U[0], B[0], 0, R[1], U[1], B[1], 0, R[2], U[2], B[2], 0, t(R), t(U), t(B), 1], px = 1 / (FY * a), py = 1 / FY, c = (f + n) / (n - f), e = 2 * f * n / (n - f), o = cam.vp;
    for (let i = 0; i < 4; i++) { const k = i * 4; o[k] = V[k] * px; o[k + 1] = V[k + 1] * py; o[k + 2] = V[k + 2] * c + V[k + 3] * e; o[k + 3] = -V[k + 2]; }
  }
  function fit(w, h, S) {
    VW = w; VH = h; const a = w / h, L = S ? S.L : 13;
    let d = Math.max(9.35 / (FY * a), 24), tz = 8; // 宽度刚好放下通道；屏幕很宽时改按高度
    for (let k = 0; k < 2; k++) { let lo = -10, hi = 40; for (let i = 0; i < 30; i++) { tz = (lo + hi) / 2; setCam(0, tz, d); if (project(0, 0, -8)[1] > -0.66) lo = tz; else hi = tz; } setCam(0, tz, d); const y = project(0, 0, L + 9)[1]; if (y > 0.82 && k === 0) { let l2 = d, h2 = 90; for (let i = 0; i < 24; i++) { const m = (l2 + h2) / 2; let lo = -10, hi = 40, t2; for (let j = 0; j < 24; j++) { t2 = (lo + hi) / 2; setCam(0, t2, m); if (project(0, 0, -8)[1] > -0.66) lo = t2; else hi = t2; } if (project(0, 0, L + 9)[1] > 0.82) l2 = m; else h2 = m; } d = h2; } else break; }
    cam.d = d; cam.tz = tz;
  }

  // ---------- 碎片 ----------
  const parts = [], ghosts = [], MAXP = 900; let R = 1;
  const rnd = () => { R = (R * 16807) % 2147483647; return R / 2147483647; };
  function part(o) { if (parts.length < MAXP) parts.push(Object.assign({ x: 0, y: 0.3, z: 0, vx: 0, vy: 0, vz: 0, g: 0, s: 0.3, gs: 0, r: 0, vr: 0, t: 0, life: 0.6, k: 0, c: [1, 1, 1], a: 1 }, o)); }
  function burst(n, x, y, z, v, o) { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, u = v * (0.4 + rnd() * 0.8); part({ x, y, z, vx: C(a) * u, vz: Math.sin(a) * u, vy: v * (0.5 + rnd()), g: 14, r: rnd() * 6, vr: (rnd() - 0.5) * 10, ...o, life: (o.life || 0.6) * (0.7 + rnd() * 0.6), s: (o.s || 0.2) * (0.7 + rnd() * 0.7) }); } }
  function text(str, x, z, size, c, life) { const n = str.length; [...str].forEach((ch, i) => { const k = '0123456789+×'.indexOf(ch); if (k >= 0) part({ k: 16 + k, x: x + (i - (n - 1) / 2) * size * 1.02, y: 1.6, z, vy: 2.2, s: size, c, life: life || 0.9, txt: 1 }); }); }
  const YEL = [1, .84, .12], PINK = [1, .35, .65], RED = [1, .25, .2];
  function event(e, S) {
    const { k, x, z } = e;
    if (k === 'crab' || k === 'duck') { if (ghosts.length < 420) ghosts.push({ x, z, y: 0, vx: (rnd() - 0.5) * 2.2, vz: k === 'crab' ? 1.5 + rnd() * 2.5 : -1 - rnd() * 1.5, vy: 4 + rnd() * 3.5, t: 0, d: k === 'duck', r: rnd() }); if (rnd() < 0.3) part({ k: 3, x, z, y: 0.5, vx: (rnd() - 0.5) * 2, vy: 2.5, g: 4, s: 0.16, r: rnd() * 6, vr: 4, c: k === 'duck' ? YEL : RED, life: 0.8 }); if (rnd() < 0.16) part({ k: 4, x, z, y: 0.6, s: 0.25, gs: 1.8, c: [1, 1, .8], life: 0.16, r: rnd() }); }
    else if (k === 'shot') burst(5, x, 1.0, z, 2.2, { k: 2, s: 0.16, g: 2, life: 0.5 });
    else if (k === 'dig') burst(3, x, 0.7, z, 2.4, { k: rnd() < .5 ? 2 : 0, s: 0.2, g: 7, life: 0.6 });
    else if (k === 'gate') { if (rnd() < 0.5) part({ k: 1, x, z, y: 0.7, s: 0.4, gs: 4, c: e.n > 40 ? PINK : [.6, 1, .7], life: 0.3, a: 0.8 }); if (!S.txtT || S.t - S.txtT > 0.34) { S.txtT = S.t; text('+' + (e.n - 1) * 3, x, z + 0.8, e.n > 40 ? 0.62 : 0.42, e.n > 40 ? [1, .8, .92] : [.9, 1, .9]); } }
    else if (k === 'open') { shake = Math.max(shake, 0.75); text('×' + e.n, x, z + 1.5, 1.25, [1, .9, .3], 1.5); burst(50, x, 0.8, z, 7, { k: 2, s: 0.3, g: 12, life: 0.9 }); burst(26, x, 0.8, z, 8, { k: 6, s: 0.16, c: PINK, life: 1.1 }); burst(20, x, 0.8, z, 8, { k: 6, s: 0.16, c: YEL, life: 1.1 }); part({ k: 1, x, z, y: 0.5, s: 1, gs: 16, life: 0.5, a: .9 }); }
    else if (k === 'grow') { for (let i = 0; i < 40; i++) part({ k: 2, x: x + (rnd() - .5) * 4.5, z: rnd() * S.L, y: 0.3, vy: 1.5 + rnd() * 2, g: 2, s: 0.15 + rnd() * 0.25, life: 0.8 }); }
    else if (k === 'boss') { shake = Math.max(shake, 0.6); part({ k: 1, x, z, y: 0.5, s: 1, gs: 10, c: RED, life: 0.6 }); }
    else if (k === 'bosshit') part({ k: 4, x, z, y: 0.9, s: 0.3, gs: 1, c: [1, 1, .7], life: 0.14, r: rnd() });
    else if (k === 'smash') { shake = Math.max(shake, 0.28); part({ k: 1, x, z, y: 0.3, s: 0.8, gs: 6, life: 0.3, a: .7 }); burst(6, x, 0.4, z, 4, { k: 5, s: 0.16, c: [.7, .95, 1] }); }
    else if (k === 'bossdie') { shake = 1; burst(40, x, 1, z, 8, { k: 6, s: 0.22, c: [1, .8, .2], life: 1.1 }); burst(40, x, 1, z, 9, { k: 3, s: 0.25, c: RED, life: 1.1 }); part({ k: 1, x, z, y: 0.5, s: 1, gs: 22, life: 0.6 }); text('+' + e.n, x, z + 1, 0.9, [1, .85, .3], 1.2); }
    else if (k === 'leak') { shake = Math.max(shake, 0.4); burst(8, x, 0.5, z, 5, { k: 5, s: 0.18, c: [1, .6, .6] }); part({ k: 1, x, z, y: 0.4, s: 0.5, gs: 6, c: RED, life: 0.35 }); }
    else if (k === 'win') { shake = 0.5; for (let i = 0; i < 160; i++) part({ k: rnd() < .6 ? 6 : 3, x: (rnd() - .5) * 18, z: -6 + rnd() * 24, y: 7 + rnd() * 12, vx: (rnd() - .5) * 2, vy: -2 - rnd() * 2, r: rnd() * 6, vr: (rnd() - .5) * 9, s: 0.18 + rnd() * .14, c: [YEL, PINK, [.5, .8, 1], [.6, 1, .6], [1, 1, 1]][(rnd() * 5) | 0], life: 4.5 }); }
    else if (k === 'surge') shake = Math.max(shake, 0.4);
  }

  // ---------- 一帧 ----------
  const MAXI = 12000, ud = new Float32Array(MAXI * 10), ub = buf(ud, true), fd = new Float32Array(MAXP * 12), fbuf = buf(fd, true);
  const NB = 1024, bc = new Int32Array(NB + 1), ord = new Int32Array(MAXI), key = new Int16Array(MAXI);
  let time = 0, surge = 0;
  function frame(S, al, dt, opt) {
    time += dt; opt = opt || {}; shake = Math.max(0, shake - dt * 1.6); surge += ((S.surge > 0 ? 1 : 0) - surge) * Math.min(1, dt * 4);
    cam.x += ((opt.pan == null ? S.boat.x * 0.10 : opt.pan) - cam.x) * Math.min(1, dt * 5); const q = shake * shake * 0.55;
    setCam(cam.x + Math.sin(time * 61) * q, cam.tz + Math.sin(time * 73 + 1) * q, cam.d * (1 - (opt.zoom || 0)));
    gl.viewport(0, 0, VW, VH); gl.clearColor(1, 0.84, 0.79, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LESS); gl.disable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const use = p => { off(); gl.useProgram(p.p); const u = p.u; u.uVP && gl.uniformMatrix4fv(u.uVP, false, cam.vp); u.uT && gl.uniform1f(u.uT, time % 1000); u.uHaze && gl.uniform3f(u.uHaze, 0.99, 0.90, 0.90); u.uTop && gl.uniform1f(u.uTop, S.TOP); return u; };
    const tex = (t, u, n) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, n); };
    let u = use(P.water); tex(texC, u.uC, 0); gl.uniform1f(u.uSurge, surge); gl.uniform1f(u.uBoat, S.boat.x); gl.depthMask(false); attr(M.gb, [[0, 3], [1, 3], [2, 3]], 9); gl.drawArrays(gl.TRIANGLES, 0, 6); gl.depthMask(true);
    use(P.shadow); gl.enable(gl.BLEND); gl.depthMask(false); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); attr(M.wb, [[0, 3]], 9); gl.drawArrays(gl.TRIANGLES, 0, M.wn); gl.disable(gl.STENCIL_TEST); gl.disable(gl.BLEND); gl.depthMask(true); // 用模板保证影子不重叠变黑
    use(P.wall); attr(M.db, [[0, 3], [1, 3], [2, 3]], 9); gl.drawArrays(gl.TRIANGLES, 0, M.dn); attr(M.wb, [[0, 3], [1, 3], [2, 3]], 9); gl.drawArrays(gl.TRIANGLES, 0, M.wn);
    if (S.foamDirty) foamMesh(S);
    u = use(P.foam); tex(texB, u.uB, 0); attr(M.fb, [[0, 3], [1, 3]], 6); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, M.ib); gl.drawElements(gl.TRIANGLES, M.fi, gl.UNSIGNED_SHORT, 0);
    u = use(P.gate); attr(quad, [[0, 2]], 2); gl.enable(gl.BLEND);
    for (const G of M.gates) { const g = G.g; G.bump += (g.flash - G.bump) * Math.min(1, dt * 14); tex(G.t, u.uA, 0); gl.uniform4f(u.uG, g.x0, g.x1, g.z, 0); gl.uniform2f(u.uH, g.big ? 0.85 : 0.18, 1.85 + G.bump * 0.3); gl.uniform4f(u.uF, G.bump, time + g.x0, 1, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }

    // 单位：由远到近排好
    const n = Math.min(S.n, MAXI - 500), { x, z, px, pz, vx, vz, team, gold, ph, age } = S; bc.fill(0); const zk = NB / (S.TOP + 16);
    for (let i = 0; i < n; i++) { let k = NB - 1 - ((z[i] + 13) * zk | 0); k = k < 0 ? 0 : k > NB - 1 ? NB - 1 : k; key[i] = k; bc[k + 1]++; } for (let i = 0; i < NB; i++) bc[i + 1] += bc[i]; for (let i = 0; i < n; i++) ord[bc[key[i]]++] = i;
    let o = 0; const put = (X, Y, Z, s, tu, tv, tw, th, w, sq) => { ud[o++] = X; ud[o++] = Y; ud[o++] = Z; ud[o++] = s; ud[o++] = tu; ud[o++] = tv; ud[o++] = tw; ud[o++] = th; ud[o++] = w; ud[o++] = sq; };
    const big = S.bosses.slice().sort((a, b) => b.z - a.z), bd = S.boat; let bi = 0, boat = false;
    const putBoss = B => { const f = (B.age * 5 | 0) % 4; put(lerp(B.px, B.x, al), 0, lerp(B.pz, B.z, al), 2.35 * (1 + B.hit * 0.05), f / 8, 0.75, 1 / 8, 0.25, B.hit * 0.7, 1 + 0.04 * Math.sin(B.age * 9)); };
    const putBoat = () => { const k = bd.kick; put(bd.x, 0.06 * Math.sin(time * 2.4), S.BOAT_Z - k * 0.18, 1.75, 0.5 + (k > 0.5 ? 0.125 : 0), 0.75, 1 / 8, 0.25, opt.hurt ? opt.hurt * 0.6 : 0, 1 + 0.10 * k); boat = true; };
    for (let m = 0; m < n; m++) {
      const i = ord[m], Z = lerp(pz[i], z[i], al), X = lerp(px[i], x[i], al); while (bi < big.length && big[bi].z > Z) putBoss(big[bi++]); if (!boat && Z < S.BOAT_Z) putBoat();
      const t = team[i], sp = Math.abs(vx[i]) + Math.abs(vz[i]); let d; if (sp > 0.5) { d = Math.round(Math.atan2(vx[i], vz[i]) / 0.785398) & 7; } else d = t ? 4 : 0;
      const f = ((time * (t ? 7 : 8) * (0.5 + Math.min(1, sp * 0.3)) + ph[i] * 4) | 0) & 3, id = f * 8 + d, row = t ? 4 : gold[i] ? 2 : 0, A = age[i];
      let Y = 0, s = t ? 0.60 : gold[i] ? 0.56 : 0.50, w = 0; if (!t && A < 0.35) { const a = A / 0.35; if (Z < -3) { Y = Math.sin(a * 3.14) * 1.0; w = (1 - a) * 0.9; } else { s *= 0.35 + a * 0.65 + Math.sin(a * 3.14) * 0.35; w = (1 - a); Y = Math.sin(a * 3.14) * 0.5; } } else if (t && sp < 3) Y = Math.max(0, Math.sin(time * 6 + ph[i] * 6.3)) * 0.05;
      put(X, Y, Z, s, (id & 15) / 16, (row + (id >> 4)) / 8, 1 / 16, 1 / 8, w, 1);
    }
    while (bi < big.length) putBoss(big[bi++]); if (!boat) putBoat();
    for (let i = ghosts.length - 1; i >= 0; i--) { const g = ghosts[i]; g.t += dt; if (g.t > 0.55) { ghosts[i] = ghosts[ghosts.length - 1]; ghosts.pop(); continue; } g.x += g.vx * dt; g.z += g.vz * dt; g.y += g.vy * dt; g.vy -= 16 * dt; if (o < ud.length - 10) { const a = g.t / 0.55, id = ((g.r * 4) | 0) * 8 + ((g.t * 14 + g.r * 8) | 0) % 8; put(g.x, Math.max(0, g.y), g.z, (g.d ? 0.5 : 0.6) * (1 + a * 0.3), (id & 15) / 16, ((g.d ? 0 : 4) + (id >> 4)) / 8, 1 / 16, 1 / 8, 1.0001 + a * 0.99, 1); } }
    u = use(P.unit); tex(texA, u.uA, 0); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.bindBuffer(gl.ARRAY_BUFFER, ub); gl.bufferSubData(gl.ARRAY_BUFFER, 0, ud.subarray(0, o)); attr(quad, [[0, 2]], 2); attr(ub, [[1, 4], [2, 4], [3, 2]], 10, 1); ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 4, o / 10);

    let c = 0;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.t += dt; if (p.t > p.life) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.s += p.gs * dt; p.r += p.vr * dt; if (p.y < 0.05 && p.g) { p.y = 0.05; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; } if (p.txt) p.vy *= 1 - dt * 3;
      const a = p.t / p.life, sc = p.txt ? Math.min(1, p.t * 9) * (1 + 0.5 * Math.max(0, 1 - p.t * 6)) : 1; fd[c++] = p.x; fd[c++] = p.y; fd[c++] = p.z; fd[c++] = p.s * sc; fd[c++] = (p.k % 8) / 8; fd[c++] = (p.k >> 3) / 8; fd[c++] = p.r; fd[c++] = p.a * (a < 0.6 ? 1 : (1 - a) / 0.4); fd[c++] = p.c[0]; fd[c++] = p.c[1]; fd[c++] = p.c[2]; fd[c++] = 1;
    }
    if (c) { u = use(P.fx); tex(texF, u.uA, 0); gl.disable(gl.DEPTH_TEST); gl.bindBuffer(gl.ARRAY_BUFFER, fbuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, fd.subarray(0, c)); attr(quad, [[0, 2]], 2); attr(fbuf, [[1, 4], [2, 4], [3, 4]], 12, 1); ext.drawArraysInstancedANGLE(gl.TRIANGLE_STRIP, 0, 4, c / 12); }
    off(); gl.depthMask(true); gl.activeTexture(gl.TEXTURE0);
  }
  return { load, fit, frame, event, project, bakeFx, cam, text, burst, addShake: v => { shake = Math.max(shake, v); } };
}
root.DuckGfx = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
