// audio.js — harbor sounds from oscillators and filtered noise.
// No files, no network: gulls, plops, reel clicks and the market bell.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain = 0.1, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast() { noiseBurst(0.35, 1400, 0.08); },
  plop() { tone(320, 0.18, 'sine', 0.14, 90); noiseBurst(0.12, 700, 0.06); },
  nibble() { tone(880, 0.07, 'triangle', 0.06); },
  bite() { tone(1180, 0.12, 'square', 0.07); tone(1560, 0.16, 'square', 0.07, null, 0.1); },
  hook() { noiseBurst(0.15, 2200, 0.1); tone(520, 0.12, 'triangle', 0.1, 780); },
  reelClick() { noiseBurst(0.03, 3000, 0.035); },
  splash() { noiseBurst(0.3, 900, 0.11); },
  snap() { tone(1400, 0.25, 'sawtooth', 0.08, 180); noiseBurst(0.1, 2600, 0.09); },
  escape() { tone(600, 0.35, 'sine', 0.09, 240); },
  caught(rare) {
    const base = rare ? [784, 988, 1175, 1568] : [659, 784, 988];
    base.forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.11));
    noiseBurst(0.4, 800, 0.08);
  },
  coin() { tone(1568, 0.09, 'square', 0.05); tone(2093, 0.18, 'square', 0.05, null, 0.07); },
  bell() { tone(1046, 1.1, 'sine', 0.13); tone(1568, 0.8, 'sine', 0.05); },
  gull() { tone(1250, 0.28, 'sawtooth', 0.018, 820); },
  deny() { tone(220, 0.16, 'square', 0.06, 180); },
};
