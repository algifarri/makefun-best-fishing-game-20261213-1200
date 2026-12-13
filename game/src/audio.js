// SPDX-License-Identifier: MIT
// audio.js — WebAudio synth only: water, line, bite, reel, coin, gulls.
// No files, no network; starts on the first key or click (autoplay rules).
let ac = null, master = null, ambientOn = false;

export function ensureAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.5;
    master.connect(ac.destination);
    startWaves();
  } catch { ac = null; }
}
function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(dur, vol, freq, q = 0.8, delay = 0) {
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, (dur * ac.sampleRate) | 0);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource(); src.buffer = buf;
  const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t0);
}
function startWaves() {
  if (!ac || ambientOn) return;
  ambientOn = true;
  const len = ac.sampleRate * 3;
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { // brownish noise, looped under everything
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    d[i] = last * 3.2;
  }
  const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
  const g = ac.createGain(); g.gain.value = 0.055;
  const lfo = ac.createOscillator(); lfo.frequency.value = 0.09;
  const lfoG = ac.createGain(); lfoG.gain.value = 0.03;
  lfo.connect(lfoG); lfoG.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master);
  src.start(); lfo.start();
}
export function playEvent(name) {
  if (!ac) return;
  switch (name) {
    case 'cast': noise(0.35, 0.12, 1400, 2); tone(700, 0.3, 'sine', 0.03, 1500); break;
    case 'splash': noise(0.28, 0.22, 900, 0.7); tone(320, 0.18, 'sine', 0.06, 140); break;
    case 'nibble': tone(880, 0.09, 'sine', 0.07, 620); break;
    case 'bite': tone(1180, 0.14, 'triangle', 0.22, 760); noise(0.2, 0.18, 1100, 0.8); break;
    case 'hook': tone(520, 0.2, 'triangle', 0.2, 980); noise(0.3, 0.16, 800, 0.7); break;
    case 'reelClick': tone(1900, 0.03, 'square', 0.025); break;
    case 'surge': tone(180, 0.4, 'sawtooth', 0.05, 90); noise(0.35, 0.14, 600, 0.6); break;
    case 'catch': [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.09)); break;
    case 'fanfare': [523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
      tone(f, 0.3, 'triangle', 0.17, null, i * 0.11)); break;
    case 'coin': tone(1568, 0.12, 'square', 0.06); tone(2093, 0.2, 'square', 0.06, null, 0.07); break;
    case 'deny': tone(196, 0.18, 'square', 0.07, 147); break;
    case 'escape': tone(660, 0.35, 'sine', 0.12, 220); noise(0.25, 0.1, 700, 0.8); break;
    case 'release': tone(784, 0.25, 'sine', 0.1, 1175); noise(0.2, 0.1, 1000, 0.8, 0.08); break;
    case 'gull': tone(1400, 0.28, 'sawtooth', 0.018, 950); tone(1350, 0.24, 'sawtooth', 0.015, 900, 0.32); break;
  }
}
