// 把游戏接到网页上：画布大小、触摸、键盘、存档、战书链接
{
  const $ = id => document.getElementById(id), cv = $('game'), msg = $('msg'), KEY = 'wrong-boat-v1';
  const lang0 = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'; msg.textContent = Text[lang0].loading;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }, sound = Sound.create();
  const onLang = l => { document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = Text[l].title; };
  function share(hash, title, done) { // 手机弹出分享菜单，电脑复制链接
    const url = location.href.split('#')[0] + hash, copy = () => navigator.clipboard.writeText(url).then(() => done('copied'));
    try { if (navigator.share && matchMedia('(pointer:coarse)').matches) navigator.share({ title, url }).then(() => done(''), e => e && e.name === 'AbortError' ? done('') : copy().catch(() => done('fail'))); else copy().catch(() => done('fail')); } catch (e) { done('fail'); }
  }
  let app = null, scale = Math.min(2, window.devicePixelRatio || 1), slow = 0, seen = 0, last = 0;
  const words = [...new Set(JSON.stringify(Text.zh) + Object.values(Text.zh).filter(f => typeof f === 'function').map(f => f(1, 1)).join('') + '中文你')].join('');
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "Lilita One"', 'Wrong Boat 0123456789'), document.fonts.load('400 40px "ZCOOL KuaiLe"', words)]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); const s = getComputedStyle($('safe')); app.resize(w, h, scale, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); }
  function loop(t) {
    requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; app.tick(Math.min(dt, .05));
    if (dt < .5) { seen++; slow += dt > .027 ? 1 : 0; if (seen >= 90) { if (slow > 60 && scale > 1.25) { scale = Math.max(1.25, scale * .85); size(); } seen = slow = 0; } } // 手机跟不上就降一点清晰度
  }
  fonts.then(() => {
    app = App.create({ ctx: cv.getContext('2d'), mkCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, store, sound, buzz, lang: lang0, onLang, share });
    const dare = () => app.setChallenge(App.readChallenge(location.hash)); dare(); addEventListener('hashchange', dare);
    size(); onLang(app.state.save.lang); msg.remove();
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} app.down(e.pointerId, e.clientX, e.clientY); });
    cv.addEventListener('pointermove', e => app.move(e.pointerId, e.clientX, e.clientY)); cv.addEventListener('pointerup', e => app.up(e.pointerId, e.clientX, e.clientY)); cv.addEventListener('pointercancel', () => app.cancel()); cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && app.key(e.key)) e.preventDefault(); }); addEventListener('resize', size);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { app.cancel(); sound.sleep(); } else { last = performance.now(); sound.wake(); } });
    last = performance.now(); requestAnimationFrame(loop);
  }).catch(e => { console.error(e); msg.textContent = 'Error: ' + e.message; if (!msg.isConnected) document.body.append(msg); });
}
