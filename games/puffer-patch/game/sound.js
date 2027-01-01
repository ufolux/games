// All sounds are made here with Web Audio; no files.
var Sound = (() => {
  let ac, out, on = true;
  const wake = () => { if (!on) return; try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0.5; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination); } if (ac.state === 'suspended') ac.resume().catch(() => {}); } catch (e) { ac = null; } };
  function tone(f0, f1, at, len, vol, type = 'sine') {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function air(at, len, vol, f0, f1) {
    const t = ac.currentTime + at, n = (ac.sampleRate * len) | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (0.55 + 0.45 * Math.sin((i / ac.sampleRate) * 6.28 * (38 - (20 * i) / n)));
    const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = 'bandpass'; q.Q.value = 1.4;
    q.frequency.setValueAtTime(f0, t); q.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    s.connect(q); q.connect(g); g.connect(out); s.start(t);
  }
  const scale = [523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760];
  const play = {
    cross: (k) => tone(330 + (k % 12) * 24, 560 + (k % 12) * 34, 0, 0.07, 0.22),
    peel: (k) => { air(0, 0.16, 0.34, 700 + (k % 12) * 40, 2600); tone(260 + (k % 12) * 22, 640 + (k % 12) * 30, 0.1, 0.07, 0.24); },
    gulp: () => { tone(300, 120, 0, 0.1, 0.2); tone(180, 360, 0.09, 0.08, 0.14); },
    wipe: () => tone(480, 260, 0, 0.08, 0.16),
    maybe: () => { tone(620, 700, 0, 0.08, 0.15); tone(820, 980, 0.07, 0.1, 0.15); },
    tap: () => tone(420, 620, 0, 0.07, 0.2),
    fish: (k) => { tone(150, 420, 0, 0.16, 0.4); const f = scale[k % 10]; tone(f, f, 0.1, 0.4, 0.26, 'triangle'); tone(f * 2, f * 2, 0.1, 0.25, 0.08); tone(700, 1300, 0.05, 0.06, 0.1); },
    wrong: () => { air(0.02, 0.75, 0.7, 900, 240); tone(330, 90, 0.02, 0.7, 0.16, 'sawtooth'); },
    hint: () => { tone(784, 784, 0, 0.25, 0.16, 'triangle'); tone(1175, 1175, 0.09, 0.35, 0.16, 'triangle'); },
    win: (n) => { for (let i = 0; i < n; i++) { const f = scale[i % 10]; tone(f, f, i * 0.085, 0.4, 0.22, 'triangle'); tone(200, 480, i * 0.085, 0.1, 0.16); } [523, 659, 784, 1047].forEach((f) => tone(f, f, n * 0.085 + 0.1, 1.1, 0.16, 'triangle')); },
    lose: () => [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, i * 0.17, 0.36, 0.2, 'triangle'))
  };
  return { wake, set(v) { on = v; if (v) wake(); }, play(k, a) { if (on && ac) try { play[k](a || 0); } catch (e) {} } };
})();
