// 用真的按键流程跑整个游戏，截图检查。node app.js 脚本.json 宽 高 dpr 输出前缀
const fs = require('fs'), { createCanvas, GlobalFonts } = require('@napi-rs/canvas'); GlobalFonts.registerFromPath((process.env.FONTS||'.')+'/LilitaOne-Regular.ttf', 'Lilita One'); GlobalFonts.registerFromPath((process.env.FONTS||'.')+'/ZCOOLKuaiLe-Regular.ttf', 'ZCOOL KuaiLe');
for (const f of ['text', 'levels', 'sim', 'gfx', 'app']) require(__dirname+'/../game/js/' + f + '.js');
const [, , script, W, H, dpr, out] = process.argv, d = +dpr, w = W * d, h = H * d, gl = require('gl')(w, h, { antialias: true, preserveDrawingBuffer: true, stencil: true }), hc = createCanvas(w, h), played = {};
{ // 像真手机一样严格：WebGL1 里边长不是 2 的幂的贴图不能生成多级缩图，也不能平铺
  const pot = v => (v & v - 1) === 0, tex = gl.texImage2D.bind(gl), mip = gl.generateMipmap.bind(gl); let W2 = 1, H2 = 1;
  gl.texImage2D = (...a) => { W2 = a[3]; H2 = a[4]; return tex(...a); }; gl.generateMipmap = t => { if (!pot(W2) || !pot(H2)) throw new Error('贴图尺寸手机不支持 ' + W2 + 'x' + H2); return mip(t); };
}
let saved = null; const A = DuckApp.create({ gl, hud: hc.getContext('2d'), mkCanvas: (a, b) => createCanvas(a, b), store: { get: () => saved, set: v => { saved = v; } }, sound: { start() {}, play: k => played[k] = (played[k] || 0) + 1, tide() {}, mute() {} }, buzz() {}, lang: process.env.LANG2 || 'zh' });
A.resize(w, h, d, [0, 0]); A.start(); A.tick(0.03);
const say = () => { const s = A.state; return `${s.scene} L${s.lv + 1} t${s.S.t.toFixed(1)} ${s.S.state} duck${s.S.ducks} left${s.S.left()} base${s.S.base} btns:${s.btns.map(b => b.id).join(',')}`; };
function shot(n) { const px = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px); const c = createCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h); for (let y = 0; y < h; y++) im.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0); g.drawImage(hc, 0, 0); fs.writeFileSync(out + '_' + n + '.png', c.toBuffer('image/png')); console.log('shot', n, say(), 'glerr', gl.getError()); }
const tap = id => { const { btns, K } = A.state, b = btns.find(q => q.id === id); if (!b) { console.log('!! no button', id, say()); return; } const x = (b.x + b.w / 2) * K, y = (b.y + b.h / 2) * K; A.pointer('down', x, y, false, 1); A.tick(0.033); A.pointer('up', x, y, false, 1); A.tick(0.033); };
const unit = 1;
function steer(mode) { // 只通过拖动来操作
  const s = A.state.S; if (!s || A.state.scene !== 'play') return; let wf = 1e9, ws; for (const l of s.lanes) if (l.open) { const f = s.openFront(l); if (f < wf) { wf = f; ws = l; } } const fo = s.lanes.filter(l => l.foam).sort((a, b) => a.gate.mul - b.gate.mul); const pick = mode === 'foam' ? fo[fo.length - 1] : mode === 'foam1' ? fo[0] : mode === 'open' ? ws : wf < s.L * 0.9 || !fo.length ? ws : fo[0]; const want = (pick.ox0 + pick.ox1) / 2; s._d = s._d || 0; A.pointer('down', 200, 500, false, 2); const dx = want - s.boat.tx; A.pointer('move', 200 + dx * W / 21.5 / 1.25, 500, false, 2); A.pointer('up', 200, 500, false, 2);
}
for (const c of JSON.parse(fs.readFileSync(script))) {
  if (c.tap) tap(c.tap); if (c.shot) { A.tick(0.001); shot(c.shot); }
  if (c.run) { const t0 = A.state.S.t; let i = 0, f = c.fps || 15; for (; i < c.run * f; i++) { if (i % (f / 3 | 0) === 0 && c.mode) steer(c.mode); A.tick(1 / f); if (c.until && A.state.scene === c.until) break; } console.log('ran', say()); }
}
console.log('sounds', JSON.stringify(played), 'save', JSON.stringify(saved));
