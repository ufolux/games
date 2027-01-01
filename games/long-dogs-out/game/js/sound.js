// 声音全部现场合成：汪、撞头、捡骨头、过关
(function (G) {
  function create() {
    let ac = null, out = null, noise = null; const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .8); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      hiss(t, d, v, f, q = 1, type = 'bandpass') { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5 | 0, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0005, T + d); s.connect(b).connect(g).connect(out); s.start(T, Math.random() * .2, d + .02); },
      bark(p, t, v) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(), a = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * .8, s); o.frequency.exponentialRampToValueAtTime(p * 1.5, s + .03); o.frequency.exponentialRampToValueAtTime(p * .62, s + .13); a.type = 'bandpass'; a.Q.value = 2.2; a.frequency.setValueAtTime(700, s); a.frequency.exponentialRampToValueAtTime(1500, s + .035); a.frequency.exponentialRampToValueAtTime(600, s + .13); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0005, s + .15); o.connect(a).connect(g).connect(out); o.start(s); o.stop(s + .17); S.hiss(t, .06, v * .25, 1800, .8); },
      play(k, n = 0) {
        if (!S.on || !ac || ac.state !== 'running') return; const P = i => 523.25 * Math.pow(2, SC[Math.min(i, 10)] / 12);
        if (k === 'bark') { const f = 300 + Math.random() * 130; S.bark(f, 0, .8); if (Math.random() < .3) S.bark(f * 1.08, .15, .6); S.tone(P(n), .02, .35, .16, 'triangle'); S.tone(P(n) * 2, .02, .2, .05); S.hiss(.03, .28, .12, 900, .7); }
        else if (k === 'bump') { S.tone(150, 0, .2, .6, 'sine', 60); S.hiss(0, .09, .5, 500, 1); S.bark(620, .07, .35); S.tone(330, .1, .3, .12, 'triangle', 200); } else if (k === 'thud') { S.tone(150, 0, .14, .35, 'sine', 70); S.hiss(0, .06, .25, 500); }
        else if (k === 'snore') { S.hiss(0, .4, .22, 260, 4); S.tone(90, 0, .4, .12, 'sawtooth', 70); } else if (k === 'wake') { S.tone(880, .12, .2, .1, 'triangle'); S.tone(1319, .2, .3, .1, 'triangle'); }
        else if (k === 'tap') S.hiss(0, .05, .4, 1300, 2); else if (k === 'hint') [784, 1047, 1319].forEach((f, i) => S.tone(f, i * .07, .3, .11, 'triangle')); else if (k === 'bone') [659, 880, 1319].forEach((f, i) => S.tone(f, i * .08, .35, .14, 'triangle'));
        else if (k === 'win') { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => S.tone(f, i * .1, .5, .18, 'triangle')); [330, 420, 380].forEach((f, i) => S.bark(f, .75 + i * .17, .55)); } else if (k === 'lose') [523, 466, 392, 311].forEach((f, i) => S.tone(f, i * .17, .4, .15, 'triangle'));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
