import { createRequire } from 'module'; const req = createRequire(import.meta.url);
export const { createCanvas, GlobalFonts, Image } = req('@napi-rs/canvas'); import fs from 'fs'; export { fs };
GlobalFonts.registerFromPath('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc', 'zh');
export function mkgl(w, h) {
  const gl = req('gl')(w, h, { antialias: true, preserveDrawingBuffer: true, stencil: true }); const pot = v => (v & v - 1) === 0, tex = gl.texImage2D.bind(gl), mip = gl.generateMipmap.bind(gl); let W2 = 1, H2 = 1;
  gl.texImage2D = (...a) => { W2 = a[3]; H2 = a[4]; return tex(...a); }; return gl;
}
export function fakeCanvas(gl, w, h) { return { width: w, height: h, style: {}, addEventListener() {}, removeEventListener() {}, getContext: () => gl }; }
export function grab(gl, w, h, over) { const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = createCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); if (over) g.drawImage(over, 0, 0); return c; }
globalThis.self = globalThis; globalThis.document ??= { createElementNS: () => createCanvas(4, 4) };
