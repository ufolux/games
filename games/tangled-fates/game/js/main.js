// 把游戏接到网页上：画布大小、触摸、键盘、存档
{
  const $ = id => document.getElementById(id), bg = $('bg'), glc = $('gl'), hud = $('hud'), msg = $('msg'), KEY = 'red-thread-v1';
  const lang0 = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'; msg.textContent = Text[lang0].loading;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }, sound = Sound.create();
  const onLang = l => { document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = Text[l].title; };
  let app = null, scale = Math.min(2, window.devicePixelRatio || 1), slow = 0, seen = 0, last = 0, raf = 0;
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "Ma Shan Zheng"', Text.zh.title), document.fonts.load('400 40px "Berkshire Swash"', 'Red'), document.fonts.load('800 40px "Baloo 2"', '0123456789'), document.fonts.load('40px "ZCOOL KuaiLe"', '开始选关提示撤回重来')]), new Promise(r => setTimeout(r, 2000))]).catch(() => {}) : Promise.resolve();
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; for (const c of [bg, glc, hud]) { c.width = Math.round(w * scale); c.height = Math.round(h * scale); } const s = getComputedStyle($('safe')); app.resize(w, h, scale, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); }
  function loop(t) {
    raf = requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; app.tick(Math.min(dt, .05));
    if (dt < .5) { seen++; slow += dt > .027 ? 1 : 0; if (seen >= 90) { if (slow > 60 && scale > 1) { scale = Math.max(1, scale * .8); size(); } seen = slow = 0; } } // 手机跟不上就降一点清晰度
  }
  fonts.then(() => {
    const gl = glc.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl');
    app = App.create({ bg: bg.getContext('2d'), gl, hud: hud.getContext('2d'), mkCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, store, sound, buzz, lang: lang0, onLang });
    size(); onLang(app.state.save.lang); msg.remove(); let id = null;
    hud.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; try { hud.setPointerCapture(id); } catch (x) {} app.down(e.clientX, e.clientY); });
    hud.addEventListener('pointermove', e => { if (e.pointerId === id) app.move(e.clientX, e.clientY); });
    hud.addEventListener('pointerup', e => { if (e.pointerId === id) { id = null; app.up(e.clientX, e.clientY); } });
    hud.addEventListener('pointercancel', e => { if (e.pointerId === id) { id = null; app.cancel(); } });
    hud.addEventListener('contextmenu', e => e.preventDefault()); addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && app.key(e.key)) e.preventDefault(); });
    addEventListener('resize', size); document.addEventListener('visibilitychange', () => { if (document.hidden) { id = null; app.cancel(); sound.sleep(); } else { last = performance.now(); sound.wake(); } });
    glc.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); }); glc.addEventListener('webglcontextrestored', () => location.reload());
    last = performance.now(); raf = requestAnimationFrame(loop);
  }).catch(e => { console.error(e); msg.textContent = Text[lang0].noGl; if (!msg.isConnected) document.body.append(msg); });
}
