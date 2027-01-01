// 把游戏接到网页上：画布大小、触摸、键盘、存档、选照片
{
  const $ = id => document.getElementById(id), cv = $('game'), msg = $('msg'), file = $('file'), KEY = 'sheep-knit-v1';
  const lang0 = (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en'; msg.textContent = Text[lang0].loading;
  const store = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch (e) { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} } };
  const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }, sound = Sound.create();
  const onLang = l => { document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'; document.title = Text[l].title; };
  let app = null, scale = Math.min(2, window.devicePixelRatio || 1), slow = 0, seen = 0, last = 0;
  // 照片只在这台设备上缩成 36×36 的小图，不上传
  let onPhoto = null; file.addEventListener('change', () => {
    const f = file.files && file.files[0], [ok, bad] = onPhoto || []; file.value = ''; if (!f || !ok) return; const u = URL.createObjectURL(f), im = new Image(), n = 36;
    im.onload = () => { try { const c = document.createElement('canvas'), s = Math.min(im.naturalWidth, im.naturalHeight); let k = 288; c.width = c.height = k; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, k, k); g.drawImage(im, (im.naturalWidth - s) / 2, (im.naturalHeight - s) / 2, s, s, 0, 0, k, k); const d = g.getImageData(0, 0, k, k).data, q = k / n, px = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = [0, 0, 0]; for (let v = 0; v < q; v++) for (let w = 0; w < q; w++) { const i = ((y * q + v) * k + x * q + w) * 4; a[0] += d[i]; a[1] += d[i + 1]; a[2] += d[i + 2]; } px.push(...a.map(t => Math.round(t / q / q))); } app.photo(px, n); } catch (e) { console.error(e); bad(); } URL.revokeObjectURL(u); }; im.onerror = () => { URL.revokeObjectURL(u); bad(); }; im.src = u;
  });
  const flat = o => typeof o === 'function' ? String(o(1, 1)) : typeof o === 'string' ? o : Object.values(o).map(flat).join(''), words = [...new Set(flat(Text.zh) + '中文《》' + Levels.map(l => l.zh).join(''))].join('');
  const fonts = document.fonts ? Promise.race([Promise.all([document.fonts.load('400 40px "Lilita One"', 'Bare Sheep 0123456789?+'), document.fonts.load('400 40px "ZCOOL KuaiLe"', words)]), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve();
  function size() { const w = innerWidth, h = innerHeight; if (!w || !h) return; cv.width = Math.round(w * scale); cv.height = Math.round(h * scale); const s = getComputedStyle($('safe')); app.resize(w, h, scale, [parseFloat(s.paddingTop) || 0, parseFloat(s.paddingBottom) || 0]); }
  function loop(t) {
    requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; app.tick(Math.min(dt, .05));
    if (dt < .5) { seen++; slow += dt > .027 ? 1 : 0; if (seen >= 90) { if (slow > 60 && scale > 1.25) { scale = Math.max(1.25, scale * .85); size(); } seen = slow = 0; } } // 手机跟不上就降一点清晰度
  }
  fonts.then(() => {
    app = App.create({ ctx: cv.getContext('2d'), mkCanvas: (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, store, sound, buzz, lang: lang0, onLang, pickPhoto: (ok, bad) => { onPhoto = [ok, bad]; file.click(); } });
    size(); onLang(app.save.lang); msg.remove();
    cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} app.down(e.pointerId, e.clientX, e.clientY, e.pointerType === 'mouse'); });
    cv.addEventListener('pointermove', e => app.move(e.pointerId, e.clientX, e.clientY)); cv.addEventListener('pointerup', e => app.up(e.pointerId, e.clientX, e.clientY)); cv.addEventListener('pointercancel', () => app.cancel());
    cv.addEventListener('wheel', e => { e.preventDefault(); app.wheel(e.deltaY); }, { passive: false }); cv.addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && app.key(e.key)) e.preventDefault(); }); addEventListener('resize', size);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { app.cancel(); sound.sleep(); } else { last = performance.now(); sound.wake(); } });
    last = performance.now(); requestAnimationFrame(loop);
  }).catch(e => { console.error(e); msg.textContent = 'Error: ' + e.message; if (!msg.isConnected) document.body.append(msg); });
}
