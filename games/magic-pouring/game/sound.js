// Every sound is made here with Web Audio; there are no sound files.
(function (root) {
  let ctx, out, noise, on = true;
  function wake() { // must first run inside a tap
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      try { ctx = new AC(); } catch { return false; }
      out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return on;
  }
  function tone(freq, at, len, vol, type = 'sine', slide = 1) {
    const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide !== 1) o.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  const safe = f => (...a) => { if (on && wake()) f(...a); };
  root.SOUND = {
    get on() { return on; },
    set on(v) { on = v; },
    lift: safe(() => { tone(1180, 0, 0.16, 0.12); tone(2370, 0, 0.09, 0.05); }),
    set: safe(() => { tone(620, 0, 0.1, 0.1); tone(1490, 0, 0.12, 0.05); }),
    no: safe(() => { tone(190, 0, 0.12, 0.14, 'triangle', 0.8); tone(160, 0.09, 0.14, 0.12, 'triangle', 0.8); }),
    pour: safe((seconds, from, to) => { // from, to: how full the target is, 0 to 1
      const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = 5;
      f.frequency.setValueAtTime(380 + from * 700, t);
      f.frequency.linearRampToValueAtTime(380 + to * 700, t + seconds);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.06);
      g.gain.setValueAtTime(0.22, t + Math.max(0.07, seconds - 0.08)); g.gain.linearRampToValueAtTime(0, t + seconds + 0.05);
      s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + seconds + 0.1);
      for (let x = 0.03; x < seconds; x += 0.045 + Math.random() * 0.05) {
        const base = 420 + (from + (to - from) * x / seconds) * 640;
        tone(base * (0.85 + Math.random() * 0.4), x, 0.07, 0.07, 'sine', 1.5);
      }
    }),
    cork: safe(() => { tone(300, 0, 0.09, 0.3, 'sine', 2.2); [784, 988, 1175].forEach((f, i) => tone(f, 0.08 + i * 0.06, 0.4, 0.09)); }),
    win: safe(() => {
      [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone(f, i * 0.09, 0.9, 0.13); tone(f * 2, i * 0.09, 0.5, 0.035); });
      [523, 784, 1047].forEach(f => tone(f, 0.62, 1.6, 0.07, 'triangle'));
    }),
  };
  root.SOUND.wake = wake;
})(globalThis);
