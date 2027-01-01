// 声音都是现场合成的，没有音频文件：五声音阶的拨弦和木头轻响
(function (G) {
  function create() {
    let ac = null, out = null, buf = null; const SC = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = .55; out.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .6); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .005); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      pluck(f, t, v) { S.tone(f, t, .9, v, 'triangle'); S.tone(f * 2, t, .45, v * .35); S.tone(f * 3.01, t, .2, v * .16); },
      knock(t, v, f) { if (!buf) { buf = ac.createBuffer(1, ac.sampleRate * .12 | 0, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / d.length * 9); } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 2.5; g.gain.value = v; s.connect(b).connect(g).connect(out); s.start(ac.currentTime + t); },
      play(k, n = 1) {
        if (!S.on || !ac || ac.state !== 'running') return;
        if (k === 'lift') { S.tone(330, 0, .16, .16, 'sine', 620); S.knock(0, .25, 1800); } else if (k === 'drop') { S.knock(0, .9, 620); S.tone(190, 0, .12, .22, 'sine', 120); }
        else if (k === 'tap') S.knock(0, .6, 1100); else if (k === 'no') { S.tone(200, 0, .14, .12, 'triangle', 160); S.tone(170, .1, .16, .1, 'triangle', 140); }
        else if (k === 'undo') { S.pluck(587, 0, .12); S.pluck(440, .07, .12); } else if (k === 'hint') [659, 880, 1047].forEach((f, i) => S.pluck(f, i * .06, .1));
        else if (k === 'unite') { const b = Math.min(n - 1, 5); S.pluck(SC[b], 0, .22); S.pluck(SC[Math.min(7, b + 2)], .09, .2); } else if (k === 'kiss') { S.pluck(SC[7], 0, .14); S.tone(1568, .05, .5, .06); S.tone(2093, .1, .5, .04); }
        else if (k === 'win') { [392, 523, 587, 659, 784, 1047].forEach((f, i) => S.pluck(f, i * .1, .2)); [392, 523, 784].forEach(f => S.pluck(f, .72, .14)); } else if (k === 'lose') [523, 440, 392, 294].forEach((f, i) => S.pluck(f, i * .16, .16));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
