// Procedural Web Audio foley synthesizer for Car 09.
// Zero external audio assets; unlocked cleanly on first user gesture.

let audioCtx = null;

function ensureContext(enabled) {
  if (!enabled) return null;
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function createNoiseBuffer(ctx, durationSec) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buffer;
}

export function playTelegraphClick(enabled, pitch = 920) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 0.42, now + 0.045);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

export function playBucklePop(enabled) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(92, now + 0.14);
  gain.gain.setValueAtTime(0.13, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
  playNoiseBurst(ctx, now + 0.06, 0.12, 950, 0.07);
}

export function playBrassDetent(enabled, aligned = false) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(aligned ? 580 : 320, now);
  osc.frequency.exponentialRampToValueAtTime(aligned ? 720 : 180, now + 0.07);
  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playSteamHiss(enabled, durationSec = 0.55) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  playNoiseBurst(ctx, ctx.currentTime, durationSec, 2200, 0.08);
}

export function playLockError(enabled) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  [165, 138].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, now + idx * 0.09);
    gain.gain.setValueAtTime(0.06, now + idx * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.09);
    osc.stop(now + idx * 0.09 + 0.12);
  });
}

export function playVestibuleOpen(enabled) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  // Heavy iron latch clank + alpine dawn chord
  playNoiseBurst(ctx, now, 0.28, 460, 0.12);
  playSteamHiss(enabled, 0.72);
  const chord = [392.0, 493.88, 587.33, 783.99];
  chord.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const start = now + 0.18 + idx * 0.08;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.075, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 1.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 1.4);
  });
}

export function playOpticToggle(enabled, active) {
  const ctx = ensureContext(enabled);
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(active ? 440 : 620, now);
  osc.frequency.exponentialRampToValueAtTime(active ? 760 : 340, now + 0.09);
  gain.gain.setValueAtTime(0.07, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.12);
}

function playNoiseBurst(ctx, startTime, durationSec, centerFreq, level) {
  const src = ctx.createBufferSource();
  src.buffer = createNoiseBuffer(ctx, durationSec);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, startTime);
  filter.Q.setValueAtTime(1.1, startTime);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(level, startTime);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(startTime);
  src.stop(startTime + durationSec + 0.02);
}
