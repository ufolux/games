// 声音全部现场合成：换座位、水花、鼓点、锣
(function (G) {
  function create() {
    let ac = null, out = null, noise = null; const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .8); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      hiss(t, d, v, f, q = 1, type = 'bandpass') { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5 | 0, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0005, T + d); s.connect(b).connect(g).connect(out); s.start(T, Math.random() * .2); s.stop(T + d + .02); },
      drum(t, v, f = 150) { S.tone(f, t, .24, v, 'sine', f * .42); S.hiss(t, .05, v * .35, 900, .8); },
      play(k, n = 0) {
        if (!S.on || !ac || ac.state !== 'running') return; const P = i => 440 * Math.pow(2, SC[Math.min(i, 10)] / 12);
        if (k === 'pick') S.tone(620 + n * 30, 0, .11, .2, 'triangle', 900 + n * 30);
        else if (k === 'swap') { S.tone(420, 0, .14, .16, 'triangle', 760); S.tone(760, .05, .16, .14, 'triangle', 420); S.hiss(.2, .16, .16, 1100, .8); }
        else if (k === 'row') { S.drum(0, .7); S.drum(.11, .5, 190); S.tone(P(n), .1, .4, .2, 'triangle'); S.tone(P(n) * 1.5, .17, .4, .12, 'triangle'); }
        else if (k === 'double') { [0, .1, .2, .3].forEach((t, i) => S.drum(t, .7, 140 + i * 22)); [0, 2, 4, 7].forEach((a, i) => S.tone(P(i + 3), .08 + i * .07, .5, .17, 'triangle')); S.hiss(.3, .7, .12, 5200, .6, 'highpass'); }
        else if (k === 'no') { S.tone(200, 0, .12, .25, 'triangle', 140); S.tone(180, .09, .12, .2, 'triangle', 120); }
        else if (k === 'tap') S.hiss(0, .05, .35, 1300, 2); else if (k === 'undo') S.tone(520, 0, .16, .16, 'triangle', 300);
        else if (k === 'hint') [784, 1047, 1319].forEach((f, i) => S.tone(f, i * .07, .3, .11, 'triangle'));
        else if (k === 'count') S.drum(0, .8, 130); else if (k === 'go') { S.drum(0, .9, 170); S.tone(880, 0, .5, .2, 'triangle'); S.tone(1320, .02, .5, .1, 'triangle'); }
        else if (k === 'rival') S.tone(330, 0, .2, .1, 'triangle', 300);
        else if (k === 'win') { [0, .14, .28, .36, .5, .64, .72].forEach(t => S.drum(t, .6)); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => S.tone(f, i * .1, .5, .17, 'triangle')); [180, 271, 407].forEach(f => S.tone(f, .8, 1.6, .14, 'sine', f * .97)); S.hiss(0, 1.1, .12, 800, .5); }
        else if (k === 'lose') [523, 466, 392, 311].forEach((f, i) => S.tone(f, i * .17, .4, .15, 'triangle'));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
