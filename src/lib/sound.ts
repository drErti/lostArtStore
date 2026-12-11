/**
 * Tiny synthesized sounds (WebAudio) — zero bytes of audio files.
 * Off by default; the header speaker button turns them on.
 */
import { useSettings } from '../store/settings';

let ctx: AudioContext | null = null;
const audio = (): AudioContext | null => {
  if (!useSettings.getState().sound) return null;
  if (typeof window === 'undefined') return null;
  const AC =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
};

function noiseBuffer(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function pop(c: AudioContext, at: number, gain = 0.12) {
  const src = c.createBufferSource();
  src.buffer = noiseBuffer(c, 0.012);
  const hp = c.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 1800 + Math.random() * 2400;
  const g = c.createGain();
  g.gain.setValueAtTime(gain * (0.4 + Math.random() * 0.6), at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.012);
  src.connect(hp).connect(g).connect(c.destination);
  src.start(at);
}

/** Needle drop: a soft thump, a scrape and a few crackles. */
export function needleDrop() {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(90, t);
  osc.frequency.exponentialRampToValueAtTime(42, t + 0.18);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.35, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.3);

  const scrape = c.createBufferSource();
  scrape.buffer = noiseBuffer(c, 0.35);
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 3200;
  bp.Q.value = 0.8;
  const sg = c.createGain();
  sg.gain.setValueAtTime(0.05, t + 0.02);
  sg.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
  scrape.connect(bp).connect(sg).connect(c.destination);
  scrape.start(t + 0.02);
  for (let i = 0; i < 9; i++) pop(c, t + 0.1 + Math.random() * 0.9, 0.08);
}

/** Soft surface crackle while hovering the record. */
export function crackle(duration = 0.8) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime;
  const n = Math.round(duration * 14);
  for (let i = 0; i < n; i++) pop(c, t + Math.random() * duration, 0.05);
}

/** Mechanical click of the cart counter. */
export function tick() {
  const c = audio();
  if (!c) return;
  pop(c, c.currentTime, 0.18);
  pop(c, c.currentTime + 0.035, 0.1);
}
