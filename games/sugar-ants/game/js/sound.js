// 声音全部现场合成：小车、搬糖、雨滴、过关
(function (G) {
  function create() {
    let ac = null, out = null, noise = null, lastTick = 0; const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .8); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .005); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      hiss(t, d, v, f, q = 1, type = 'bandpass') { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5 | 0, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0005, T + d); s.connect(b).connect(g).connect(out); s.start(T, Math.random() * .2, d + .02); },
      play(k, n = 0) {
        if (!S.on || !ac || ac.state !== 'running') return; const P = i => 523.25 * Math.pow(2, SC[Math.min(i, 10)] / 12);
        if (k === 'tick') { if (ac.currentTime - lastTick < .045) return; lastTick = ac.currentTime; const f = 1300 + 900 * n + Math.random() * 120; S.tone(f, 0, .05, .07, 'triangle', f * 1.25); S.hiss(0, .025, .09, 4200, 2); }
        else if (k === 'go') { S.tone(260, 0, .16, .3, 'triangle', 520); S.hiss(.02, .3, .14, 700, .8); S.tone(P(n), .05, .22, .12, 'triangle'); } else if (k === 'park') { S.tone(190, 0, .09, .3, 'sine', 110); S.tone(880, .03, .12, .07, 'triangle'); }
        else if (k === 'done') [P(4), P(6), P(8)].forEach((f, i) => S.tone(f, i * .06, .3, .13, 'triangle')); else if (k === 'no') { S.tone(210, 0, .12, .25, 'triangle', 150); S.tone(170, .1, .16, .22, 'triangle', 120); }
        else if (k === 'drop') S.tone(900, 0, .16, .1, 'sine', 1500); else if (k === 'pop') { S.tone(520 + n * 130, 0, .14, .32, 'sine', 1300 + n * 260); S.hiss(.02, .2, .22, 2400, .8); S.tone(P(n * 2 + 1), .05, .3, .12, 'triangle'); }
        else if (k === 'big') [392, 494, 587, 784].forEach((f, i) => S.tone(f, i * .05, .5, .1, 'sine', f * 1.5)); else if (k === 'splash') { S.hiss(0, .7, .6, 900, .5, 'lowpass'); S.hiss(.05, .5, .35, 3000, .6); S.tone(160, 0, .35, .5, 'sine', 60); [784, 988, 1175, 1568].forEach((f, i) => S.tone(f, .1 + i * .05, .4, .12, 'triangle')); }
        else if (k === 'tap') S.hiss(0, .05, .4, 1300, 2); else if (k === 'hint') [784, 1047, 1319].forEach((f, i) => S.tone(f, i * .07, .3, .11, 'triangle')); else if (k === 'seat') [659, 880, 1319].forEach((f, i) => S.tone(f, i * .08, .35, .14, 'triangle'));
        else if (k === 'win') [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => S.tone(f, i * .1, .5, .17, 'triangle')); else if (k === 'lose') [523, 466, 392, 311].forEach((f, i) => S.tone(f, i * .17, .4, .15, 'triangle'));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
