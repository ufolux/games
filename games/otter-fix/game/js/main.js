// 把游戏接到网页上
import { Stage } from './stage.js';
import { createGame } from './game.js';
import { createSound } from './sound.js';
import { NAME, text } from './text.js';
const $ = id => document.getElementById(id), view = $('view'), hud = $('hud'), ctx = hud.getContext('2d'), KEY = 'otter-fix-v1', zh = /^zh/i.test(navigator.language || '');
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* 存不下就不存 */ } } };
const lang0 = store.get()?.lang || (zh ? 'zh' : 'en'), title = l => { document.title = NAME[l]; document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; };
let w = 0, h = 0, d = 1, dq = 1, game;
function boot() {
  const sound = createSound(), stage = new Stage({ canvas: view, mkCanvas: mk });
  game = createGame({ stage, hud: () => ctx, mkCanvas: mk, store, sound, lang: lang0, buzz: n => { try { navigator.vibrate?.(n); } catch { /* 不支持震动 */ } }, onLang: title,
    photo: (x, y, a, b) => { const c = mk(220, 220); c.getContext('2d').drawImage(view, x * d * dq, y * d * dq, a * d * dq, b * d * dq, 0, 0, 220, 220); return c; } });
  const probe = $('safe'), size = () => { const W = innerWidth, H = innerHeight; if (!W || !H) return; w = W; h = H; d = Math.min(devicePixelRatio || 1, 2); const s = getComputedStyle(probe); hud.width = w * d; hud.height = h * d; game.resize(w, h, d, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); if (dq < 1) stage.r.setSize(w * d * dq, h * d * dq, false); };
  size(); addEventListener('resize', size); title(lang0); game.start(); window.game = game;
  const ev = (t, k) => hud.addEventListener(t, e => { if (k === 'down') { sound.start(); try { hud.setPointerCapture(e.pointerId); } catch { /* 忽略 */ } } game.pointer(k, e.clientX, e.clientY, e.pointerId, e.pointerType !== 'mouse'); e.preventDefault(); });
  ev('pointerdown', 'down'); ev('pointermove', 'move'); ev('pointerup', 'up'); ev('pointercancel', 'cancel'); hud.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); hud.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => sound.sleep(document.hidden));
  view.addEventListener('webglcontextlost', e => { e.preventDefault(); dead = true; $('load').textContent = text(game.G.lang).lost; $('load').hidden = false; }); view.addEventListener('webglcontextrestored', () => location.reload());
  let dead = false, last = performance.now(), slow = 0, n = 0; const loop = t => { requestAnimationFrame(loop); if (dead || document.hidden) { last = t; return; } const dt = (t - last) / 1000; last = t; game.tick(dt); // 手机跟不上就降一点清晰度
    if (dt < .2 && ++n > 40) { slow = slow * .95 + dt * .05; if (slow > .027 && dq > .55) { dq = Math.max(.5, dq - .17); slow = .016; n = 0; stage.r.setSize(w * d * dq, h * d * dq, false); } } };
  requestAnimationFrame(loop); $('load').hidden = true;
}
const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "ZCOOL KuaiLe"', NAME.zh + text('zh').done), document.fonts.load('600 16px Fredoka', 'Aa1'), document.fonts.load('700 16px Fredoka', 'Aa1')]), new Promise(r => setTimeout(r, 2500))]).catch(() => 0) : Promise.resolve();
$('load').textContent = text(lang0).load;
fonts.then(() => { try { boot(); } catch (e) { $('load').textContent = (zh ? '这台设备打不开 3D 画面：' : 'This device can’t show the 3D view: ') + e.message; $('load').hidden = false; } });
