// The Lantern Keeper's Last Night — procedural sound.
// One job: every sound the game makes, synthesized with WebAudio, no audio
// files. The game is fully playable muted; sound is only atmosphere.

let ctx = null;
let muted = false;
let musicTimer = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = null) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function clickSound() {
  tone(620, 0.07, 'triangle', 0.12);
}

export function pickupSound() {
  tone(523, 0.12, 'sine', 0.15);
  tone(784, 0.18, 'sine', 0.15, 0.08);
}

export function unlockSound() {
  tone(220, 0.1, 'square', 0.08);
  tone(330, 0.1, 'square', 0.08, 0.09);
  tone(494, 0.22, 'square', 0.09, 0.18);
}

export function errorSound() {
  tone(196, 0.16, 'sawtooth', 0.06, 0, 150);
}

export function pourSound() {
  tone(300, 0.3, 'sine', 0.07, 0, 520);
  tone(420, 0.25, 'sine', 0.05, 0.15, 640);
}

export function strikeSound() {
  // A match: a short noise-like scrape, then a warm flare tone.
  tone(1800, 0.06, 'sawtooth', 0.03);
  tone(880, 0.5, 'sine', 0.1, 0.08, 1320);
}

export function lampLitSound() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 'sine', 0.12, i * 0.12));
}

export function winSound() {
  [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.7, 'triangle', 0.12, i * 0.14));
}

export function meowSound() {
  tone(660, 0.18, 'sine', 0.1, 0, 880);
  tone(880, 0.22, 'sine', 0.09, 0.16, 520);
}

export function waveSound() {
  tone(140, 1.4, 'sine', 0.04, 0, 90);
}

// A slow music-box lullaby that drifts over the game. It starts on the
// first user gesture (browsers block audio before that) and never repeats
// the same bar twice in a row.
const LULLABY = [
  [523, 659, 784, 1047], [784, 880, 784, 659], [659, 784, 880, 1047],
  [880, 784, 659, 523], [587, 698, 880, 1175], [880, 1047, 880, 698],
];
let bar = 0;

export function startMusic() {
  if (musicTimer || muted) return;
  const playBar = () => {
    if (muted) return;
    const notes = LULLABY[bar % LULLABY.length];
    bar += 1;
    notes.forEach((f, i) => tone(f, 0.9, 'sine', 0.035, i * 0.45));
  };
  playBar();
  musicTimer = window.setInterval(playBar, 2100);
}

export function toggleMute() {
  muted = !muted;
  if (muted && musicTimer) {
    window.clearInterval(musicTimer);
    musicTimer = null;
  } else if (!muted) {
    startMusic();
  }
  return muted;
}

export function isMuted() {
  return muted;
}
