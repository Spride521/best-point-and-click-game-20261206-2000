// The Last Light — synthesized sounds: every tone is made live with WebAudio,
// no audio files are loaded. A soft sea wash loops underneath at low volume.
let ctx = null;
let muted = false;
let seaNodes = null;

export function isMuted() { return muted; }

export function toggleMute() {
  muted = !muted;
  // Mute lives on its own gain stage AFTER the sea LFO, so the LFO keeps
  // modulating the sea gain but nothing reaches the speakers while muted.
  if (seaNodes) seaNodes.muteGain.gain.value = muted ? 0 : 1;
  return muted;
}

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, startAt, dur, type = 'sine', vol = 0.12) {
  const c = ensureCtx();
  if (!c || muted) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0, c.currentTime + startAt);
  gain.gain.linearRampToValueAtTime(vol, c.currentTime + startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startAt + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(c.currentTime + startAt);
  osc.stop(c.currentTime + startAt + dur + 0.05);
}

export function playClick() { tone(660, 0, 0.08, 'triangle', 0.08); }
export function playHover() { tone(880, 0, 0.05, 'sine', 0.03); }

export function playPickup() {
  tone(523, 0, 0.12, 'triangle', 0.12);
  tone(784, 0.09, 0.16, 'triangle', 0.12);
}

export function playUse() {
  tone(392, 0, 0.1, 'square', 0.06);
  tone(523, 0.08, 0.14, 'triangle', 0.1);
}

export function playLocked() { tone(180, 0, 0.18, 'sawtooth', 0.05); tone(140, 0.12, 0.22, 'sawtooth', 0.05); }

export function playTalk() {
  tone(330, 0, 0.09, 'triangle', 0.07);
  tone(415, 0.08, 0.09, 'triangle', 0.07);
}

export function playWin() {
  // a small rising arpeggio for the lamp coming back on
  const notes = [523, 659, 784, 1047, 1319];
  notes.forEach((f, i) => tone(f, i * 0.13, 0.35, 'triangle', 0.12));
  tone(262, 0, 1.2, 'sine', 0.06);
}

export function startSea() {
  const c = ensureCtx();
  if (!c || seaNodes) return;
  const len = c.sampleRate * 2;
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.4;
  const src = c.createBufferSource();
  src.buffer = buf;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  const gain = c.createGain();
  gain.gain.value = 0.05;
  const lfo = c.createOscillator();
  lfo.frequency.value = 0.12;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(gain.gain);
  // Mute stage: sits after the LFO-modulated gain, so muting silences the
  // sea completely instead of fighting the modulation.
  const muteGain = c.createGain();
  muteGain.gain.value = muted ? 0 : 1;
  src.connect(filter).connect(gain).connect(muteGain).connect(c.destination);
  src.start();
  lfo.start();
  seaNodes = { gain, muteGain };
}
