// 声音全部现场合成：沙沙声、脚步、撞头、吸饱了叫一声、过关
(function (G) {
  function create() {
    let ac = null, out = null, noise = null;
    const S = { on: true,
      wake() { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); const c = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = .5; out.connect(c); c.connect(ac.destination); } catch (e) { ac = null; } if (ac && ac.state !== 'running' && ac.resume) ac.resume().catch(() => {}); },
      sleep() { if (ac && ac.suspend) ac.suspend().catch(() => {}); },
      tone(f, t, d, v, type = 'sine', to) { const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d * .8); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(v, s + .008); g.gain.exponentialRampToValueAtTime(.0004, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .03); },
      hiss(t, d, v, f, q = 1) { if (!noise) { noise = ac.createBuffer(1, ac.sampleRate * .5 | 0, ac.sampleRate); const a = noise.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), T = ac.currentTime + t; s.buffer = noise; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + d * .3); g.gain.exponentialRampToValueAtTime(.0005, T + d); s.connect(b).connect(g).connect(out); s.start(T, Math.random() * .2, d + .02); },
      toot(p, t, v) { const s = ac.currentTime + t; for (const [m, w] of [[1, v], [1.5, v * .4], [2.01, v * .25]]) { const o = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * m * .7, s); o.frequency.exponentialRampToValueAtTime(p * m * 1.25, s + .09); o.frequency.setValueAtTime(p * m * 1.25, s + .16); o.frequency.exponentialRampToValueAtTime(p * m * .95, s + .32); b.type = 'bandpass'; b.Q.value = 1.3; b.frequency.setValueAtTime(700, s); b.frequency.exponentialRampToValueAtTime(1700, s + .12); b.frequency.exponentialRampToValueAtTime(900, s + .32); g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(w, s + .03); g.gain.setValueAtTime(w * .8, s + .2); g.gain.exponentialRampToValueAtTime(.0005, s + .36); o.connect(b).connect(g).connect(out); o.start(s); o.stop(s + .38); } },
      play(k, n = 0) {
        if (!S.on || !ac || ac.state !== 'running') return;
        if (k === 'sip') S.hiss(0, .11, .16, 1500 + n * 2200, 1.4);
        else if (k === 'go') { for (let i = 0; i < 4; i++) { S.tone(120 - i * 6, i * .09, .09, .3, 'sine', 65); S.hiss(i * .09, .06, .1, 420); } S.tone(392 + n * 60, 0, .22, .1, 'triangle', 590 + n * 60); }
        else if (k === 'bump') { S.tone(170, 0, .18, .5, 'sine', 70); S.hiss(0, .07, .35, 600); S.tone(420, .06, .2, .1, 'triangle', 260); }
        else if (k === 'full') { S.toot([330, 290, 240][n] || 300, 0, .42); S.tone(1047, .05, .3, .07, 'triangle'); S.tone(1568, .13, .35, .07, 'triangle'); }
        else if (k === 'turn') { for (let i = 0; i < 5; i++) S.hiss(i * .1, .16, .32, 700 + i * 320, .8); }
        else if (k === 'tap') S.hiss(0, .05, .35, 1300, 2); else if (k === 'no') { S.tone(220, 0, .12, .2, 'triangle', 180); S.tone(180, .1, .16, .2, 'triangle', 150); }
        else if (k === 'win') { [523, 659, 784, 1047, 880, 1047, 1319].forEach((f, i) => S.tone(f, i * .1, .5, .17, 'triangle')); S.toot(290, .75, .4); S.toot(370, .95, .4); } else if (k === 'lose') [466, 415, 349, 294].forEach((f, i) => S.tone(f, i * .17, .4, .15, 'triangle'));
      } };
    return S;
  }
  G.Sound = { create };
})(typeof window === 'undefined' ? module.exports : window);
