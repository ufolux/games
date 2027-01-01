// 声音全部现场合成：点老鼠、填数、奶酪对了、啃奶酪
(function (G) {
  function create() {
    let ac = null, out = null, noise = null; const SC = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26];
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .8); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .006); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      hiss(t, d, v, f, q = 1, to) { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5 | 0, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, T); if (to) b.frequency.exponentialRampToValueAtTime(to, T + d); b.Q.value = q; g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.0005, T + d); s.connect(b).connect(g).connect(out); s.start(T, Math.random() * .2); s.stop(T + d + .02); },
      peep(t, p, v) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(), a = ac.createBiquadFilter(); o.type = 'square'; o.frequency.setValueAtTime(p, s); o.frequency.exponentialRampToValueAtTime(p * 1.5, s + .05); o.frequency.exponentialRampToValueAtTime(p * .9, s + .12); a.type = 'lowpass'; a.frequency.value = p * 2.2; g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .015); g.gain.exponentialRampToValueAtTime(.0005, s + .14); o.connect(a).connect(g).connect(out); o.start(s); o.stop(s + .16); },
      play(k, n = 0) {
        if (!S.on || !ac || ac.state !== 'running') return; const P = i => 523.25 * Math.pow(2, SC[Math.min(i, 11)] / 12);
        if (k === 'pick') S.peep(0, 900 + Math.random() * 200, .1);
        else if (k === 'put') { S.tone(P(n), 0, .22, .18, 'triangle'); S.hiss(0, .04, .1, 1400, 1); }
        else if (k === 'note') S.hiss(0, .07, .16, 3200, 1.2, 1800);
        else if (k === 'ok') { [0, 2, 4].forEach((i, j) => S.tone(P(i + n), j * .055, .45, .14, 'triangle')); S.tone(P(n + 5) * 2, .16, .3, .04); }
        else if (k === 'bad') { S.tone(210, 0, .16, .22, 'triangle', 150); S.tone(165, .1, .2, .22, 'triangle', 110); }
        else if (k === 'no') S.tone(260, 0, .12, .16, 'triangle', 200);
        else if (k === 'bite') { S.hiss(0, .07, .3, 1100, 1.4, 500); S.hiss(.06, .05, .2, 2000, 1); }
        else if (k === 'tap') S.tone(880, 0, .07, .12, 'triangle'); else if (k === 'undo') S.hiss(0, .2, .22, 700, 1, 2200);
        else if (k === 'hint') [784, 1047, 1319].forEach((f, i) => S.tone(f, i * .07, .3, .11, 'triangle')); else if (k === 'star') S.tone(P(4 + n * 2), 0, .5, .2, 'triangle');
        else if (k === 'win') { [0, 2, 3, 5, 3, 5, 7].forEach((i, j) => S.tone(P(i), j * .1, .5, .18, 'triangle')); [0, 1, 2, 3, 4].forEach(i => S.peep(.7 + i * .09, 800 + Math.random() * 400, .08)); }
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
