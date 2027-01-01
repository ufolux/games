// 把游戏接到网页上：画布大小、触摸、键盘、存档
{
  const $ = id => document.getElementById(id), cv = $('game'), msg = $('msg'), KEY = 'mousetiply-v1';
  const lang0 = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'; msg.textContent = Text[lang0].loading;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }, sound = Sound.create();
  const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); cv.focus(); return ok; } };
  const share = async t => { if (/^skyfly\.xyz$/.test(location.hostname)) t += '\n' + location.origin + location.pathname; if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: t }); return 'sent'; } catch (e) { if (e.name === 'AbortError') return 'stop'; } return await copy(t) ? 'copied' : 'stop'; };
  const onLang = l => { document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = Text[l].title; };
  let app = null, scale = Math.min(2.5, window.devicePixelRatio || 1), slow = 0, seen = 0, last = 0;
  const all = o => typeof o === 'function' ? o(1, 1) : typeof o === 'string' ? o : Object.values(o).map(all).join(''), words = [...new Set(all(Text.zh) + '中文')].join('');
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "Lilita One"', 'Mousetiply 0123456789'), document.fonts.load('400 40px "ZCOOL KuaiLe"', words)]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); const s = getComputedStyle($('safe')); app.resize(w, h, scale, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); }
  function loop(t) {
    requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; app.tick(Math.min(dt, .05));
    if (dt < .5) { seen++; slow += dt > .027 ? 1 : 0; if (seen >= 90) { if (slow > 60 && scale > 1.25) { scale = Math.max(1.25, scale * .85); size(); } seen = slow = 0; } } // 手机跟不上就降一点清晰度
  }
  fonts.then(() => {
    app = App.create({ ctx: cv.getContext('2d'), mkCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, store, sound, buzz, lang: lang0, onLang, share });
    size(); onLang(app.save.lang); msg.remove();
    cv.addEventListener('pointerdown', e => { e.preventDefault(); sound.wake(); app.down(e.clientX, e.clientY); });
    cv.addEventListener('pointerup', () => { sound.wake(); app.up(); }); cv.addEventListener('pointercancel', () => app.up());
    cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && app.key(e.key)) { sound.wake(); e.preventDefault(); } }); addEventListener('resize', size);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { app.keep(); sound.sleep(); } else { last = performance.now(); sound.wake(); } });
    last = performance.now(); requestAnimationFrame(loop);
  }).catch(e => { console.error(e); msg.textContent = 'Error: ' + e.message; if (!msg.isConnected) document.body.append(msg); });
}
