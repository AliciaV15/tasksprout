import { saveToLocalStorage, loadFromLocalStorage } from './storage.js';

const SOUND_KEY = 'tasksprout.sound';

export let soundOn = loadFromLocalStorage(SOUND_KEY) ?? true;
let audioContext;

export function toggleSound() {
  soundOn = !soundOn;
  saveToLocalStorage(SOUND_KEY, soundOn);
}

// Browsers only allow audio after a user action, which is always our case
function ready() {
  if (!soundOn) return false;
  audioContext ??= new AudioContext();

  audioContext.resume();
  return true;
}

// A single note that can glide from one pitch to another
function tone({ frequency, to = frequency, delay = 0, duration = 0.4, type = 'sine', volume = 0.15 }) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const start = audioContext.currentTime + delay;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(audioContext.destination);

  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

// Task completed: rising chime
export function playChime() {
  if (!ready()) return;
  [660, 880, 1320].forEach((frequency, i) => tone({ frequency, delay: i * 0.09 }));
}

// Task created: soft rising "bloop" with a tiny sparkle
export function playPlant() {
  if (!ready()) return;
  tone({ frequency: 380, to: 760, duration: 0.14, volume: 0.22 });
  tone({ frequency: 1175, delay: 0.1, duration: 0.25, volume: 0.07 });
  tone({ frequency: 1568, delay: 0.17, duration: 0.3, volume: 0.05 });
}