// 声音全部现场合成：滑出去、钻进来、抱团、化冰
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
        if (k === 'go') { S.hiss(0, .3, .3, 2400, .9, 700); S.peep(.02, 620 + Math.random() * 160, .12); }
        else if (k === 'dive') S.hiss(0, .12, .12, 1500, 1.2, 2600);
        else if (k === 'land') { S.tone(P(n), 0, .3, .17, 'triangle'); S.tone(P(n) * 2, .01, .18, .05); S.hiss(0, .05, .12, 900, 1); }
        else if (k === 'huddle') { [0, 2, 4, 5, 7].forEach((i, j) => S.tone(P(i), j * .06, .6, .15, 'triangle')); S.tone(131, 0, .5, .25, 'sine', 196); for (let i = 0; i < 4; i++) S.peep(.28 + i * .07, 560 + Math.random() * 260, .08); }
        else if (k === 'full') { S.tone(210, 0, .16, .25, 'triangle', 150); S.tone(170, .11, .2, .25, 'triangle', 110); }
        else if (k === 'door') { S.tone(660, 0, .14, .14, 'triangle'); S.tone(990, .07, .2, .12, 'triangle'); } else if (k === 'shut') S.tone(520, 0, .16, .14, 'triangle', 330);
        else if (k === 'ice') { S.tone(1900, 0, .1, .1); S.tone(2500, .03, .12, .07); } else if (k === 'thaw') { for (let i = 0; i < 8; i++) S.tone(1500 + Math.random() * 2200, i * .035, .2, .07); S.hiss(0, .35, .25, 3200, .8, 900); }
        else if (k === 'reveal') S.hiss(0, .16, .16, 3600, .8, 1200); else if (k === 'tap') S.tone(880, 0, .07, .12, 'triangle'); else if (k === 'undo') S.hiss(0, .22, .25, 700, 1, 2400);
        else if (k === 'hint') [784, 1047, 1319].forEach((f, i) => S.tone(f, i * .07, .3, .11, 'triangle')); else if (k === 'star') S.tone(P(4 + n * 2), 0, .5, .2, 'triangle');
        else if (k === 'win') { [0, 2, 3, 5, 3, 5, 7].forEach((i, j) => S.tone(P(i), j * .1, .5, .18, 'triangle')); [0, 1, 2, 3, 4, 5].forEach(i => S.peep(.72 + i * .09, 500 + Math.random() * 350, .1)); } else if (k === 'stuck') [392, 349, 294].forEach((f, i) => S.tone(f, i * .16, .35, .15, 'triangle'));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
