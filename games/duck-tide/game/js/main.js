// 把游戏接到网页上：画布大小、触摸、键盘、存档
{
  const $ = id => document.getElementById(id), glc = $('gl'), hud = $('hud'), msg = $('msg'), KEY = 'duck-tide-v1';
  const lang = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'; msg.textContent = DuckText[lang].loading;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
  const sound = DuckSound.create(), onLang = l => { document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = DuckText[l].title; };
  let app = null, scale = Math.min(2, window.devicePixelRatio || 1), slow = 0, seen = 0, last = 0, raf = 0;
  const fontsReady = document.fonts ? Promise.race([Promise.all([document.fonts.load('40px "Lilita One"', '×09+'), document.fonts.load('40px "ZCOOL KuaiLe"', '百万鸭军')]), new Promise(r => setTimeout(r, 1800))]).catch(() => {}) : Promise.resolve();
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; glc.width = hud.width = Math.round(w * scale); glc.height = hud.height = Math.round(h * scale); const s = getComputedStyle($('safe')); app.resize(glc.width, glc.height, scale, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); }
  function build() {
    const gl = glc.getContext('webgl', { antialias: true, alpha: false, stencil: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) throw new Error('webgl');
    app = DuckApp.create({ gl, hud: hud.getContext('2d'), mkCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, store, sound, buzz, lang, onLang }); size(); app.start(); onLang(app.state.save.lang);
  }
  function loop(t) {
    raf = requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0 || dt > 1) return; app.tick(dt);
    seen++; slow += dt > 0.026 ? 1 : 0; if (seen >= 90) { if (slow > 60 && scale > 1) { scale = Math.max(1, scale * 0.8); size(); } seen = slow = 0; } // 手机跟不上就降一点清晰度
  }
  fontsReady.then(() => new Promise(r => requestAnimationFrame(() => setTimeout(r, 30)))).then(() => {
    build(); msg.remove();
    const pos = (k, e) => { app.pointer(k, e.clientX, e.clientY, e.pointerType === 'mouse', e.pointerId); };
    hud.addEventListener('pointerdown', e => { e.preventDefault(); hud.focus({ preventScroll: true }); try { hud.setPointerCapture(e.pointerId); } catch (x) {} pos('down', e); });
    hud.addEventListener('pointermove', e => pos('move', e)); hud.addEventListener('pointerup', e => pos('up', e)); hud.addEventListener('pointercancel', e => app.pointer('up', -99, -99, false, e.pointerId)); hud.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (app.key(e.key, true)) e.preventDefault(); }); addEventListener('keyup', e => app.key(e.key, false));
    addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (document.hidden) { app.pause(); sound.sleep(); } else sound.wake(); });
    glc.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); }); glc.addEventListener('webglcontextrestored', () => location.reload());
    last = performance.now(); raf = requestAnimationFrame(loop);
  }).catch(e => { console.error(e); msg.textContent = DuckText[lang].noGl; if (!msg.isConnected) document.body.append(msg); });
}
