// 零件材质：泥土、灰尘、锈都是程序生成的；擦掉多少、刷了什么颜色、贴了什么，都画在每个零件自己的展开图上
import * as THREE from '../lib/three.module.min.js';

const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
const mat3 RT=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fbm(vec3 p){float s=vn(p)*.5;p=RT*p*2.1+7.;s+=vn(p)*.27;p=RT*p*2.1+3.;s+=vn(p)*.15;p=RT*p*2.1;return s+vn(p)*.08;}
vec3 studio(vec3 d){ // 假的摄影棚反光：上面暖，下面是桌面色，左上有一扇窗
 vec3 c=mix(vec3(.34,.24,.18),vec3(.98,.9,.78),smoothstep(-.5,.75,d.y+d.z*.25));
 float w=smoothstep(.62,.7,dot(d,normalize(vec3(-.45,.55,.7))));return c+w*vec3(1.1,1.,.85)*.55+smoothstep(.9,.96,dot(d,normalize(vec3(.75,.1,.6))))*.35;}
`;
export const KIND = { mud: 0, rust: 1, dust: 2 };
const FRAG_COLOR = `
 vec3 P=vLoc*uFreq+uSeed; vec4 pt=texture2D(uPaint,vUvA), st=texture2D(uStick,vUvA); float msk=texture2D(uMask,vUvA).r;
 vec3 kb=vColor; float kMetal=vMat.x,kRough=vMat.y;
 float cov=smoothstep(.2,.3,pt.a)*vMat.w, fin=smoothstep(.6,.9,pt.a);
 kb=mix(kb,pt.rgb,cov); kRough=mix(kRough,mix(.4,.24,fin),cov); kMetal=mix(kMetal,fin*.8,cov);
 kb=kb*(1.-st.a)+st.rgb; kRough=mix(kRough,.34,st.a); kMetal*=1.-st.a;
 float d=0.,hgt=0.; if(uDirt>.005){ float n1=fbm(P),n2=fbm(RT*P*2.2+11.),f; vec3 dc;
 f=(n1-.5)*1.5+.5-mix(uBare,1.55,smoothstep(.12,.85,msk))-(1.-uDirt)*1.6;
 d=smoothstep(0.,.05,f);
 if(uKind<.5){ float n3=smoothstep(.44,.56,vn(P*.75+5.)+(n2-.5)*.18); dc=mix(vec3(.36,.2,.095),vec3(.09,.045,.022),n3); dc=mix(dc,vec3(.55,.36,.19),smoothstep(.5,.85,n2)*.6*(1.-n3)); hgt=d*(.5+n2*.5); }
 else if(uKind<1.5){ dc=mix(vec3(.52,.2,.06),vec3(.25,.09,.035),n2); dc=mix(dc,vec3(.72,.36,.12),smoothstep(.55,.8,vn(P*5.))*.7); hgt=d*vn(P*6.)*.7; }
 else { dc=mix(vec3(.66,.56,.43),vec3(.42,.34,.25),n2); dc*=.85+.3*vn(P*9.); hgt=d*(.3+vn(P*7.)*.35); }
 dc*=mix(.62,1.,smoothstep(0.,.16,f));
 kb=mix(kb,dc,d); kRough=mix(kRough,.97,d); kMetal*=1.-d; }
 diffuseColor.rgb=kb;
`;
export function partMaterial(o = {}) {
  const u = { uMask: { value: BLACK }, uPaint: { value: BLACK }, uStick: { value: BLACK }, uDirt: { value: 0 }, uKind: { value: 0 }, uBare: { value: .2 }, uFreq: { value: 1.1 }, uSeed: { value: 0 }, uGlow: { value: 0 }, uSweep: { value: -9 }, uHi: { value: 0 }, ...o };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 }); m.u = u; m.extensions = { derivatives: true };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec4 aMat;varying vec4 vMat;varying vec3 vLoc;varying vec2 vUvA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMat=aMat;vLoc=position;vUvA=uv;');
    s.fragmentShader = 'uniform sampler2D uMask,uPaint,uStick;uniform float uDirt,uKind,uBare,uFreq,uSeed,uGlow,uSweep,uHi;varying vec4 vMat;varying vec3 vLoc;varying vec2 vUvA;\n' + NOISE + s.fragmentShader
      .replace('#include <color_fragment>', FRAG_COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=kRough;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=kMetal;')
      .replace('#include <normal_fragment_maps>', `{ vec3 X=dFdx(-vViewPosition),Y=dFdy(-vViewPosition),r1=cross(Y,normal),r2=cross(normal,X); float det=dot(X,r1); float hh=hgt*.13;
        vec3 g=sign(det)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(det)*normal-clamp(length(g),0.,abs(det)*1.4)*normalize(g+1e-6)); }`)
      .replace('#include <emissivemap_fragment>', `{ vec3 V=normalize(vViewPosition),R=reflect(-V,normal); float fr=pow(1.-max(dot(normal,V),0.),4.);
        totalEmissiveRadiance+=studio(R)*mix(vec3(.05+.3*fr),kb,kMetal)*(1.-kRough*.82)*(1.-d*.9)*mix(.7,1.,kMetal);
        totalEmissiveRadiance+=st.rgb*.1*(1.-d); totalEmissiveRadiance+=kb*vMat.z*uGlow*1.5*(1.-d);
        float sw=exp(-pow((vLoc.x*.8+vLoc.y*.6-uSweep)*.9,2.)); totalEmissiveRadiance+=vec3(1.,.86,.55)*sw*.75;
        totalEmissiveRadiance+=vec3(1.,.72,.3)*uHi*(.16+fr*1.4); }`);
  s.fragmentShader=s.fragmentShader.replace('#include <colorspace_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,.72+.26*(1.-exp(-(gl_FragColor.rgb-.72)/.3)),step(.72,gl_FragColor.rgb));\n#include <colorspace_fragment>');
  };
  m.customProgramCacheKey = () => 'part'; return m;
}
const BLACK = new THREE.DataTexture(new Uint8Array(4), 1, 1); BLACK.needsUpdate = true;

// 在展开图上作画：用三维位置算距离，所以跨过接缝也连得上
const VS = `uniform vec2 off;uniform vec3 shift;varying vec3 p,n;varying float pa;attribute vec4 aMat;void main(){p=position+shift;n=normal;pa=aMat.w;gl_Position=vec4(uv*2.-1.+off,0.,1.);}`;
const mk = (fs, uniforms, x) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec3 p,n;varying float pa;\n' + NOISE + fs, uniforms: { off: { value: new THREE.Vector2() }, shift: { value: new THREE.Vector3() }, ...uniforms }, side: THREE.DoubleSide, depthTest: false, depthWrite: false, toneMapped: false, ...x });
const SEG = `uniform vec3 a,b,view;uniform float r;float dist(){vec3 q=b-a;float t=clamp(dot(p-a,q)/max(dot(q,q),1e-6),0.,1.);return length(p-a-q*t);}`;
const V3 = () => ({ value: new THREE.Vector3() }), F1 = (v = 0) => ({ value: v });
const wipe = mk(SEG + `void main(){if(dot(n,view)<-.2)discard;float v=1.-smoothstep(r*.45,r,dist());gl_FragColor=vec4(v,0.,0.,1.);}`, { a: V3(), b: V3(), view: V3(), r: F1() }, { blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true });
const brush = mk(SEG + `uniform vec3 col;uniform float al,uAll;void main(){ if(uAll<.5){ if(dot(n,view)<-.05)discard; float e=dist()+(vn(p*9.)-.5)*r*.28; if(e>r)discard; } gl_FragColor=vec4(col,al);}`, { a: V3(), b: V3(), view: V3(), r: F1(), col: V3(), al: F1(), uAll: F1() }, { blending: THREE.NoBlending });
const stamp = mk(`uniform sampler2D map;uniform vec3 c,ax,ay,az;uniform float s;uniform vec4 cell;void main(){vec3 q=p-c;vec2 k=vec2(dot(q,ax),dot(q,ay))/s+.5;
 if(dot(n,az)<.1||abs(dot(q,az))>s*.8||k.x<0.||k.y<0.||k.x>1.||k.y>1.)discard; vec4 t=texture2D(map,cell.xy+k*cell.zw); gl_FragColor=vec4(t.rgb*t.a,t.a);}`, { map: { value: null }, c: V3(), ax: V3(), ay: V3(), az: V3(), s: F1(), cell: { value: new THREE.Vector4() } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation, transparent: true });

export class Painter {
  constructor(r) { this.r = r; this.scene = new THREE.Scene(); this.cam = new THREE.Camera(); this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), wipe); this.mesh.frustumCulled = false; this.scene.add(this.mesh); }
  target(w, h, mip) { return new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: !!mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter }); }
  clear(rt, c = 0, a = 0) { const r = this.r, oc = r.getClearColor(new THREE.Color()), oa = r.getClearAlpha(); r.setRenderTarget(rt); r.setClearColor(new THREE.Color(c), a); r.clear(true, false, false); r.setRenderTarget(null); r.setClearColor(oc, oa); }
  draw(part, rt, mat, grow) {
    const r = this.r, ac = r.autoClear; r.autoClear = false; this.mesh.geometry = part.geo; this.mesh.material = mat; r.setRenderTarget(rt);
    const e = [2 / rt.width, 2 / rt.height]; // 往外多画一圈，免得接缝露底
    for (const [x, y] of grow ? [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]] : [[0, 0]]) { mat.uniforms.off.value.set(x * e[0], y * e[1]); mat.uniformsNeedUpdate = true; r.render(this.scene, this.cam); }
    r.setRenderTarget(null); r.autoClear = ac;
  }
  wipe(part, a, b, r, view) { const u = wipe.uniforms; u.shift.value.set(0, 0, 0); u.a.value.copy(a); u.b.value.copy(b); u.r.value = r; u.view.value.copy(view); this.draw(part, part.mask, wipe, 1); }
  // 下面两个用整件物品的坐标
  paint(part, op) { const u = brush.uniforms; u.shift.value.set(...part.c); u.uAll.value = op.all ? 1 : 0; const c = new THREE.Color(op.c); u.col.value.set(c.r, c.g, c.b); u.al.value = op.f ? 1 : .5; if (!op.all) { u.a.value.set(...op.a); u.b.value.set(...op.b); u.r.value = op.r; u.view.value.set(...op.v); } this.draw(part, part.paint, brush, 1); }
  stamp(part, st, map, cell) { const u = stamp.uniforms; u.shift.value.set(...part.c); u.map.value = map; u.c.value.set(...st.p); u.ax.value.set(...st.x); u.ay.value.set(...st.y); u.az.value.set(...st.n); u.s.value = st.s; u.cell.value.set(...cell); this.draw(part, part.stick, stamp, 0); }
}
