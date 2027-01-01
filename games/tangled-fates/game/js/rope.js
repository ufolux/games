// 绳子的画面：WebGL1，真的立体绳，带三股拧纹和互相投的影子
(function (G) {
  const { N, S, R } = G.SimK || require('./sim.js').SimK, SUB = 3, RINGS = S * SUB + 1, M = 9, FL = 11, SH = 1024, EXT = 1.45;
  const KX = -0.55, KY = -0.8; // 光从左上来：高 z 的东西影子往右下偏
  const head = 'precision highp float;\n';
  const VS = head + 'attribute vec3 p,n,t;attribute vec2 uv;uniform vec4 v;varying vec3 P,NN,T;varying vec2 U;void main(){P=p;NN=n;T=t;U=uv;gl_Position=vec4(p.x*v.x+v.z,p.y*v.y+v.w,-p.z*.6,1.);}';
  const SV = head + 'attribute vec3 p;uniform vec2 k;varying float z;void main(){z=p.z;vec2 q=p.xy-k*p.z;gl_Position=vec4(q/' + EXT.toFixed(2) + ',-p.z*.6,1.);}';
  const SF = head + 'varying float z;void main(){float d=clamp(z*.8+.3,0.,.9999);gl_FragColor=vec4(floor(d*255.)/255.,fract(d*255.),0.,1.);}';
  const SHADE = 'uniform sampler2D sm;uniform vec2 k;float hz(vec2 q){vec4 c=texture2D(sm,q/' + (2 * EXT).toFixed(2) + '+.5);return c.a<.5?-9.:(c.r+c.g/255.-.3)/.8;}' +
    'float shade(vec3 p,float soft,float bias){vec2 q=p.xy-k*p.z;float s=0.,j=fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))*6.283;for(int i=0;i<12;i++){float a=float(i)*2.39996+j,r=sqrt((float(i)+.5)/12.)*soft;s+=step(p.z+bias,hz(q+vec2(cos(a),sin(a))*r));}return s/12.;}';
  const FS = head + 'varying vec3 P,NN,T;varying vec2 U;uniform vec3 c,c2;uniform float glow;' + SHADE +
    'float h1(vec2 x){return fract(sin(dot(x,vec2(12.99,78.23)))*43758.5);}float ns(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}' +
    'void main(){vec3 n=normalize(NN),t=normalize(T),b=cross(t,n);float ph=U.x*3.-U.y*7.2,f=fract(ph),id=mod(floor(ph),3.),x=f*2.-1.;' +
    'vec3 g=normalize(b*.83-t*.62);float fib=sin(x*17.+ns(vec2(U.y*26.,ph*3.))*3.)*.16+(ns(vec2(U.y*90.,U.x*46.))-.5)*.34;' +
    'vec3 m=normalize(n+g*(x*.78+fib*.5));float gr=1.-smoothstep(.62,1.,abs(x));' +
    'vec3 L=normalize(vec3(' + KX + ',' + KY + ',1.05));float d=dot(m,L)*.5+.5;d*=d;float sh=shade(P,.035,.05),ao=shade(P,.12,.03);' +
    'float up=clamp(n.z,0.,1.);vec3 col=id<.5?c2:c;col*=.93+.14*ns(vec2(U.y*40.,ph*5.));' +
    'vec3 lit=col*(.30+.92*d*(1.-.62*sh));lit*=mix(.5,1.,gr)*(1.-.34*ao)*mix(.62,1.,smoothstep(0.,.55,up));' +
    'lit+=(1.-sh)*vec3(1.,.93,.82)*pow(max(dot(m,normalize(L+vec3(0,0,1))),0.),22.)*.16*gr;float rim=pow(1.-up,2.5);lit+=col*rim*.22*gr;' +
    'lit=mix(lit,vec3(1.,.95,.78),glow*(.35+.4*gr));gl_FragColor=vec4(lit,1.);}';
  const PV = head + 'attribute vec3 p;uniform vec4 v;varying vec3 P;void main(){P=vec3(p.xy,-' + R + ');gl_Position=vec4(p.x*v.x+v.z,p.y*v.y+v.w,.9,1.);}';
  const PF = head + 'varying vec3 P;' + SHADE + 'void main(){float r=length(P.xy);float s=shade(P,.05,.01)*.42+shade(P,.13,.01)*.16;gl_FragColor=vec4(.16*s,.05*s,.13*s,s)*(1.-smoothstep(1.2,1.4,r));}';

  function create(gl) {
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); ['p', 'n', 't', 'uv'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; for (const k of ['v', 'k', 'sm', 'c', 'c2', 'glow']) u[k] = gl.getUniformLocation(p, k); return { p, u }; };
    const main = prog(VS, FS), shad = prog(SV, SF), plane = prog(PV, PF), vbo = gl.createBuffer(), ibo = gl.createBuffer(), quad = gl.createBuffer();
    const idx = new Uint16Array((RINGS - 1) * (M - 1) * 6); let o = 0; for (let i = 0; i < RINGS - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j; idx.set([a, a + 1, a + M, a + 1, a + M + 1, a + M], o); o += 6; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1.45, -1.45, 0, 1.45, -1.45, 0, -1.45, 1.45, 0, 1.45, 1.45, 0]), gl.STATIC_DRAW);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SH, SH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SH, SH);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const vert = new Float32Array(RINGS * M * FL), cs = []; for (let j = 0; j < M; j++) { const a = -1.9 + 3.8 * j / (M - 1); cs.push([Math.sin(a), Math.cos(a), a / (2 * Math.PI)]); }

    function fill(p) { // 把一根绳的点变成管子
      let u = 0, px = 0, py = 0, pz = 0, sx = 1, sy = 0, sz = 0, o = 0;
      for (let i = 0; i < RINGS; i++) {
        const k = Math.min(S - 1, i / SUB | 0), f = i / SUB - k, a = Math.max(0, k - 1) * 3, b = k * 3, c = b + 3, d = Math.min(S, k + 2) * 3, q = [0, 0, 0], t = [0, 0, 0];
        for (let e = 0; e < 3; e++) { const A = p[a + e], B = p[b + e], C = p[c + e], D = p[d + e], m1 = (C - A) / 2, m2 = (D - B) / 2, f2 = f * f, f3 = f2 * f; q[e] = (2 * f3 - 3 * f2 + 1) * B + (f3 - 2 * f2 + f) * m1 + (3 * f2 - 2 * f3) * C + (f3 - f2) * m2; t[e] = (6 * f2 - 6 * f) * (B - C) + (3 * f2 - 4 * f + 1) * m1 + (3 * f2 - 2 * f) * m2; }
        let l = Math.hypot(...t) || 1; t[0] /= l; t[1] /= l; t[2] /= l; if (i) u += Math.hypot(q[0] - px, q[1] - py, q[2] - pz); px = q[0]; py = q[1]; pz = q[2];
        let x = -t[1], y = t[0]; l = Math.hypot(x, y); if (l > 0.15) { sx = x / l; sy = y / l; sz = 0; } const ux = t[1] * sz - t[2] * sy, uy = t[2] * sx - t[0] * sz, uz = t[0] * sy - t[1] * sx, sg = uz < 0 ? -1 : 1;
        for (let j = 0; j < M; j++) { const [s, c2, a2] = cs[j], nx = sx * s + ux * c2 * sg, ny = sy * s + uy * c2 * sg, nz = sz * s + uz * c2 * sg, x2 = ((a2 * 3 - u * 7.2) % 1 + 1) % 1 * 2 - 1, r = R * (1.06 - 0.16 * x2 * x2); vert[o++] = q[0] + nx * r; vert[o++] = q[1] + ny * r; vert[o++] = q[2] + nz * r; vert[o++] = nx; vert[o++] = ny; vert[o++] = nz; vert[o++] = t[0]; vert[o++] = t[1]; vert[o++] = t[2]; vert[o++] = a2; vert[o++] = u; }
      }
    }
    const bind = (b, full) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); const st = full ? FL * 4 : 12; gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, st, 0); for (let i = 1; i < 4; i++) if (full) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i < 3 ? 3 : 2, gl.FLOAT, false, st, i * 12); } else gl.disableVertexAttribArray(i); };
    const bufs = [];
    // list: [{p, c:[r,g,b], c2, glow}]，view: 圈心和半径（像素）
    return { draw(list, view, W, H, floor) {
      if (!list.length) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); return; }
      list.forEach((r, i) => { const b = bufs[i] || (bufs[i] = gl.createBuffer()); fill(r.p); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, vert, gl.DYNAMIC_DRAW); });
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SH, SH); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(shad.p); gl.uniform2f(shad.u.k, KX, KY);
      list.forEach((r, i) => { bind(bufs[i], true); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      const v = [2 * view.s / W, -2 * view.s / H, 2 * view.cx / W - 1, 1 - 2 * view.cy / H];
      for (const q of [plane, main]) { gl.useProgram(q.p); gl.uniform4f(q.u.v, ...v); gl.uniform2f(q.u.k, KX, KY); gl.uniform1i(q.u.sm, 0); if (q === plane) { bind(quad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); } else list.forEach((r, i) => { bind(bufs[i], true); gl.uniform3f(q.u.c, ...r.c); gl.uniform3f(q.u.c2, ...r.c2); gl.uniform1f(q.u.glow, r.glow || 0); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }); }
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    } };
  }
  G.RopeView = { create };
})(typeof window === 'undefined' ? module.exports : window);
