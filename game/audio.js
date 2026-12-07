/* audio.js — every sound in The Last Lamp is synthesized with WebAudio.
 * No audio files, no network. Ambience is rain + wind; effects are short
 * oscillator / noise bursts. Audio starts on the first user gesture. */

let audioCtx = null;
let masterGain = null;
let muted = false;
let ambienceStarted = false;

function ensureContext() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = muted ? 0 : 0.9;
  masterGain.connect(audioCtx.destination);
  return audioCtx;
}

export function unlockAudio() {
  const ctx = ensureContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  startAmbience();
}

export function toggleMute() {
  muted = !muted;
  if (masterGain) masterGain.gain.value = muted ? 0 : 0.9;
  return muted;
}

export function isMuted() {
  return muted;
}

/** Rain + low wind, looped from a generated noise buffer. */
function startAmbience() {
  if (ambienceStarted || !audioCtx || !masterGain) return;
  ambienceStarted = true;
  const ctx = audioCtx;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

  const rain = ctx.createBufferSource();
  rain.buffer = buffer;
  rain.loop = true;
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = 'bandpass';
  rainFilter.frequency.value = 2400;
  rainFilter.Q.value = 0.4;
  const rainGain = ctx.createGain();
  rainGain.gain.value = 0.035;
  rain.connect(rainFilter);
  rainFilter.connect(rainGain);
  rainGain.connect(masterGain);
  rain.start();

  const wind = ctx.createBufferSource();
  wind.buffer = buffer;
  wind.loop = true;
  wind.playbackRate.value = 0.31;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 320;
  const windGain = ctx.createGain();
  windGain.gain.value = 0.06;
  wind.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterGain);
  wind.start();

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.03;
  lfo.connect(lfoGain);
  lfoGain.connect(windGain.gain);
  lfo.start();
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (!audioCtx || !masterGain) return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, vol, filterFreq, type = 'highpass') {
  if (!audioCtx || !masterGain) return;
  const ctx = audioCtx;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  src.start();
}

export function playClick() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function playPickup() {
  tone(520, 0.09, 'sine', 0.16);
  tone(780, 0.12, 'sine', 0.14, 0.07);
}

export function playUnlock() {
  noiseBurst(0.08, 0.25, 1800);
  tone(220, 0.1, 'square', 0.08, 0.05);
  tone(330, 0.14, 'square', 0.08, 0.14);
}

export function playPour() {
  noiseBurst(0.5, 0.12, 900, 'bandpass');
  tone(180, 0.4, 'sine', 0.05, 0.05, 120);
}

export function playIgnite() {
  noiseBurst(0.25, 0.3, 3000);
  tone(96, 0.7, 'sine', 0.2, 0.05, 64);
  tone(144, 0.6, 'triangle', 0.1, 0.1, 96);
}

export function playWinChord() {
  const notes = [262, 330, 392, 523];
  notes.forEach((n, i) => tone(n, 1.4, 'triangle', 0.12, i * 0.12));
  tone(131, 1.8, 'sine', 0.14, 0.1);
}

export function playStep() {
  noiseBurst(0.05, 0.07, 500, 'lowpass');
}
