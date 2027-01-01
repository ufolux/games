// 把游戏接到网页上：画布大小、触摸、键盘、存档
{
  const $ = id => document.getElementById(id), cv = $('game'), msg = $('msg'), KEY = 'long-dogs-v1';
  const lang0 = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'; msg.textContent = Text[lang0].loading;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }, sound = Sound.create();
  const onLang = l => { document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = Text[l].title; };
  let app = null, scale = Math.min(2, window.devicePixelRatio || 1), slow = 0, seen = 0, last = 0;
  const words = [...new Set(JSON.stringify(Text.zh) + Text.zh.level(1) + Text.zh.go(1) + Text.zh.freeN(1) + Text.zh.left(1) + Text.zh.nap(1) + Text.zh.bumped(1) + Text.zh.loseSub(1) + '中文')].join('');
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "Lilita One"', 'Long Dogs 0123456789'), document.fonts.load('400 40px "ZCOOL KuaiLe"', words)]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); const s = getComputedStyle($('safe')); app.resize(w, h, scale, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); }
  function loop(t) {
    requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; app.tick(Math.min(dt, .05));
    if (dt < .5) { seen++; slow += dt > .027 ? 1 : 0; if (seen >= 90) { if (slow > 60 && scale > 1.25) { scale = Math.max(1.25, scale * .85); size(); } seen = slow = 0; } } // 手机跟不上就降一点清晰度
  }
  fonts.then(() => {
    app = App.create({ ctx: cv.getContext('2d'), mkCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, store, sound, buzz, lang: lang0, onLang });
    size(); onLang(app.state.save.lang); msg.remove();
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} app.down(e.pointerId, e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => app.move(e.pointerId, e.clientX, e.clientY)); cv.addEventListener('pointerup', e => app.up(e.pointerId, e.clientX, e.clientY)); cv.addEventListener('pointercancel', () => app.cancel());
    cv.addEventListener('wheel', e => { e.preventDefault(); app.wheel(e.clientX, e.clientY, e.deltaY); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && app.key(e.key)) e.preventDefault(); }); addEventListener('resize', size);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { app.cancel(); sound.sleep(); } else { last = performance.now(); sound.wake(); } });
    last = performance.now(); requestAnimationFrame(loop);
  }).catch(e => { console.error(e); msg.textContent = 'Error: ' + e.message; if (!msg.isConnected) document.body.append(msg); });
}
