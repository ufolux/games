// 声音全部现场合成：织针、咩、进圈、过关
(function (G) {
  function create() {
    let ac = null, out = null, noise = null; const SC = [0, 2, 4, 7, 9];
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .8); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      hiss(t, d, v, f, q = 1) { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5 | 0, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0005, T + d); s.connect(b).connect(g).connect(out); s.start(T, Math.random() * .2, d + .02); },
      // 咩：锯齿波加颤音，过两个共振峰
      baa(p, t, v, d = .42) { const s = ac.currentTime + t, o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(), tr = ac.createGain(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * .92, s); o.frequency.linearRampToValueAtTime(p * 1.06, s + d * .2); o.frequency.linearRampToValueAtTime(p * .9, s + d); l.frequency.value = 11; lg.gain.value = .35; tr.gain.value = .65; l.connect(lg).connect(tr.gain); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .05); g.gain.setValueAtTime(v, s + d * .6); g.gain.exponentialRampToValueAtTime(.0005, s + d); for (const [f, q] of [[820, 4], [1650, 6]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; o.connect(b).connect(tr); } tr.connect(g).connect(out); o.start(s); l.start(s); o.stop(s + d + .03); l.stop(s + d + .03); },
      play(k, n = 0) {
        if (!S.on || !ac || ac.state !== 'running') return; const P = i => 392 * Math.pow(2, (SC[i % 5] + 12 * Math.min(2, i / 5 | 0)) / 12);
        if (k === 'knit') { S.tone(P(n % 12), 0, .12, .07, 'triangle'); S.hiss(0, .03, .1, 3200, 2); } else if (k === 'pick') { S.tone(520, 0, .1, .12, 'triangle', 700); S.hiss(0, .05, .12, 1200); } else if (k === 'drop') S.baa(300 + Math.random() * 130, 0, .5, .3);
        else if (k === 'bare') { S.tone(700, 0, .16, .16, 'sine', 1500); S.baa(430 + Math.random() * 120, .1, .5, .36); } else if (k === 'pen') { S.tone(240, 0, .12, .25, 'triangle', 160); S.hiss(0, .09, .25, 500); } else if (k === 'no') { S.tone(210, 0, .12, .2, 'triangle', 160); S.tone(180, .1, .16, .18, 'triangle', 130); }
        else if (k === 'tap') S.hiss(0, .05, .4, 1300, 2); else if (k === 'hint') [784, 1047, 1319].forEach((f, i) => S.tone(f, i * .07, .3, .11, 'triangle')); else if (k === 'undo') S.tone(600, 0, .18, .14, 'triangle', 380);
        else if (k === 'win') { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => S.tone(f, i * .11, .55, .17, 'triangle')); [300, 380, 450].forEach((f, i) => S.baa(f, .8 + i * .22, .4)); } else if (k === 'stuck') [440, 392, 330].forEach((f, i) => S.tone(f, i * .16, .4, .14, 'triangle'));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
