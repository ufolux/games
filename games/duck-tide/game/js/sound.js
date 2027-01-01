// 声音全部现场合成，没有音频文件
(function (root) {
'use strict';
function create() {
  let a = null, out, noise, tide, tideG, muted = false; const last = {};
  const ok = (k, gap) => { if (!a || muted || a.state !== 'running') return false; const t = a.currentTime; if (t - (last[k] || -9) < gap) return false; last[k] = t; return true; };
  function start() {
    if (a) { if (a.state !== 'running') a.resume().catch(() => {}); return; }
    const AC = root.AudioContext || root.webkitAudioContext; if (!AC) return; a = new AC();
    const comp = a.createDynamicsCompressor(); out = a.createGain(); out.gain.value = muted ? 0 : 0.55; out.connect(comp); comp.connect(a.destination);
    noise = a.createBuffer(1, a.sampleRate * 1.5, a.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = a.createBufferSource(); n.buffer = noise; n.loop = true; tide = a.createBiquadFilter(); tide.type = 'lowpass'; tide.frequency.value = 260; tideG = a.createGain(); tideG.gain.value = 0; n.connect(tide); tide.connect(tideG); tideG.connect(out); n.start();
  }
  function tone(type, f0, f1, dur, vol, at, curve) { const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur * (curve || 1)); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02); }
  function hiss(f, q, dur, vol, at, f1, type) { const t = a.currentTime + (at || 0), s = a.createBufferSource(), b = a.createBiquadFilter(), g = a.createGain(); s.buffer = noise; b.type = type || 'bandpass'; b.frequency.setValueAtTime(f, t); if (f1) b.frequency.exponentialRampToValueAtTime(f1, t + dur); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur); }
  const squeak = (p, v, at) => { tone('triangle', 900 * p, 1500 * p, 0.07, v, at); tone('triangle', 1450 * p, 1050 * p, 0.09, v * 0.8, (at || 0) + 0.07); };
  const S = {
    shot: () => ok('shot', 0.1) && tone('sine', 260, 620, 0.09, 0.16), gate: n => ok('gate', 0.13) && squeak(n > 40 ? 1.25 : 0.95 + Math.random() * 0.1, 0.10),
    crab: () => ok('crab', 0.035) && hiss(1500 + Math.random() * 1800, 4, 0.05, 0.20), duck: () => ok('duck', 0.07) && tone('sine', 700 + Math.random() * 200, 320, 0.07, 0.06),
    dig: () => ok('dig', 0.06) && tone('sine', 500 + Math.random() * 900, 1200 + Math.random() * 900, 0.05, 0.05),
    open: n => { if (!ok('open', 0.2)) return; hiss(500, 0.7, 0.7, 0.55, 0, 3200); tone('sine', 120, 45, 0.5, 0.6); const b = n > 300 ? [523, 659, 784, 1047, 1319, 1568] : [523, 659, 784, 1047]; b.forEach((f, i) => tone('triangle', f, f, 0.3, 0.16, 0.05 + i * 0.07)); for (let i = 0; i < 6; i++) squeak(0.9 + Math.random() * 0.7, 0.07, 0.15 + i * 0.07); },
    grow: () => { if (ok('grow', 0.3)) for (let i = 0; i < 12; i++) tone('sine', 300 + Math.random() * 500, 800 + Math.random() * 900, 0.08, 0.06, i * 0.06); },
    warn: () => ok('warn', 1) && [0, 0.35].forEach(t => tone('square', 330, 392, 0.24, 0.07, t)), surge: () => { if (ok('surge', 1)) { hiss(200, 0.5, 1.6, 0.8, 0, 900, 'lowpass'); tone('sawtooth', 98, 147, 0.9, 0.12); } },
    boss: () => { if (ok('boss', 1)) { tone('sawtooth', 110, 55, 0.9, 0.22); tone('square', 82, 49, 0.9, 0.12, 0.1); } }, smash: () => ok('smash', 0.12) && (tone('sine', 150, 50, 0.16, 0.4), hiss(700, 1, 0.12, 0.25)), bosshit: () => ok('bh', 0.05) && tone('square', 240 + Math.random() * 90, 150, 0.04, 0.05),
    bossdie: () => { if (ok('bd', 0.3)) { hiss(900, 0.6, 0.8, 0.7, 0, 150); tone('sine', 200, 35, 0.7, 0.7); [392, 523, 659, 784].forEach((f, i) => tone('triangle', f, f, 0.25, 0.15, 0.2 + i * 0.08)); } },
    leak: () => ok('leak', 0.12) && tone('square', 200, 110, 0.14, 0.12), win: () => { if (ok('win', 1)) { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, 0.34, 0.2, i * 0.12)); for (let i = 0; i < 9; i++) squeak(0.8 + Math.random() * 0.8, 0.07, 0.4 + i * 0.1); } },
    lose: () => { if (ok('lose', 1)) [392, 349, 311, 233].forEach((f, i) => tone('triangle', f, f * 0.97, 0.4, 0.2, i * 0.2)); }, tap: () => ok('tap', 0.03) && tone('sine', 520, 880, 0.07, 0.14)
  };
  return { start, play: (k, n) => { try { S[k] && S[k](n); } catch (e) {} }, tide: v => { if (a && !muted) tideG.gain.setTargetAtTime(v, a.currentTime, 0.2); }, mute: m => { muted = m; if (out) out.gain.value = m ? 0 : 0.55; }, sleep: () => a && a.suspend().catch(() => {}), wake: () => a && a.resume().catch(() => {}) };
}
root.DuckSound = { create };
})(typeof globalThis !== 'undefined' ? globalThis : this);
