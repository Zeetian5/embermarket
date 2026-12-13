// audio.js — WebAudio synth: market chimes, card snaps, hits, and a music-box loop.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

function ensure() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur = 0.15, type = 'sine', gain = 0.12, slide = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ac.currentTime + dur);
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export const sfx = {
  card() { tone(660, 0.08, 'triangle', 0.1, 220); },
  attack() { tone(220, 0.16, 'sawtooth', 0.08, -140); tone(880, 0.1, 'square', 0.05, -300); },
  block() { tone(330, 0.14, 'triangle', 0.12); tone(495, 0.18, 'triangle', 0.08); },
  hurt() { tone(160, 0.2, 'sawtooth', 0.1, -60); },
  coin() { tone(1320, 0.09, 'sine', 0.1); setTimeout(() => tone(1760, 0.14, 'sine', 0.1), 60); },
  heal() { tone(523, 0.2, 'sine', 0.09); setTimeout(() => tone(784, 0.26, 'sine', 0.09), 90); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 110)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.11), i * 140)); },
  click() { tone(880, 0.05, 'triangle', 0.06); },
  gong() { tone(196, 0.7, 'sine', 0.16); tone(294, 0.6, 'sine', 0.08); },
};

const SCALE = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 1046, 880, 784, 659, 587];

export function startMusic() {
  if (musicTimer || typeof window === 'undefined') return;
  musicTimer = setInterval(() => {
    if (!muted) tone(SCALE[musicStep % SCALE.length], 0.42, 'sine', 0.035);
    musicStep++;
  }, 340);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}
export function isMuted() {
  return muted;
}
