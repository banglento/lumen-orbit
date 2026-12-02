// Synthesised sound for Lumen Orbit: every effect is an oscillator
// through the Web Audio API, so the game ships no audio files at all.
// The context is created on the first player gesture; everything is
// guarded so a browser without audio still plays silently.

export function createSoundBank() {
  const bank = {
    context: null,
    muted: false,
    master: null,
  };
  return bank;
}

function ensureContext(bank) {
  try {
    if (!bank.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      bank.context = new AudioContext();
      bank.master = bank.context.createGain();
      bank.master.gain.value = 0.16;
      bank.master.connect(bank.context.destination);
    }
    if (bank.context.state === 'suspended') void bank.context.resume();
    return bank.context;
  } catch {
    return null;
  }
}

// One short tone: frequency slides from `from` to `to` over `seconds`.
function tone(bank, from, to, seconds, type, volume) {
  if (bank.muted) return;
  const ctx = ensureContext(bank);
  if (!ctx || !bank.master) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(to, 1), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    osc.connect(gain);
    gain.connect(bank.master);
    osc.start(now);
    osc.stop(now + seconds + 0.02);
  } catch {
    // A tone that cannot play is skipped, never fatal.
  }
}

// A catch: pitch climbs with the combo, so a hot streak sounds hot.
export function playCatch(bank, combo) {
  const base = 520 + Math.min(combo, 24) * 18;
  tone(bank, base, base * 1.5, 0.09, 'sine', 0.9);
  tone(bank, base * 2, base * 2.4, 0.07, 'triangle', 0.35);
}

// A golden shard: a quick bright arpeggio.
export function playGold(bank) {
  tone(bank, 880, 880, 0.07, 'triangle', 0.7);
  setTimeout(() => tone(bank, 1174, 1174, 0.07, 'triangle', 0.7), 55);
  setTimeout(() => tone(bank, 1568, 2093, 0.12, 'triangle', 0.7), 110);
}

// A hit: a low, ugly buzz.
export function playHit(bank) {
  tone(bank, 160, 55, 0.28, 'sawtooth', 0.9);
  tone(bank, 90, 40, 0.3, 'square', 0.5);
}

// A new wave: a two-note chime.
export function playWave(bank) {
  tone(bank, 660, 660, 0.1, 'sine', 0.6);
  setTimeout(() => tone(bank, 990, 990, 0.14, 'sine', 0.6), 90);
}

// Game over: three notes falling away.
export function playGameOver(bank) {
  tone(bank, 392, 392, 0.16, 'triangle', 0.7);
  setTimeout(() => tone(bank, 311, 311, 0.16, 'triangle', 0.7), 150);
  setTimeout(() => tone(bank, 233, 175, 0.34, 'triangle', 0.7), 300);
}

// Launching from the title screen: a short rising whoosh.
export function playLaunch(bank) {
  tone(bank, 220, 880, 0.22, 'sine', 0.6);
}
