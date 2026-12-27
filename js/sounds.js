/*
 * sounds.js: short sound effects made with the Web Audio API. No audio files.
 */
window.WE = window.WE || {};

WE.Sounds = (function () {
  let context = null;

  /** Browsers only allow audio after a tap, so this is created on first use. */
  function audio() {
    context = context || new (window.AudioContext || window.webkitAudioContext)();
    if (context.state === 'suspended') context.resume();
    return context;
  }

  /** One note that slides from one pitch to another while fading out. */
  function tone({ type, from, to, length, volume, delay = 0 }) {
    const ctx = audio();
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  /** A quick upward swipe, then a punch. */
  function steal() {
    tone({ type: 'sawtooth', from: 180, to: 1100, length: 0.16, volume: 0.12 });
    tone({ type: 'square', from: 320, to: 70, length: 0.25, volume: 0.16, delay: 0.14 });
  }

  /** A heavy thud with a metal clank on top. */
  function lock() {
    tone({ type: 'sine', from: 150, to: 40, length: 0.4, volume: 0.6 });
    tone({ type: 'square', from: 1250, to: 1150, length: 0.12, volume: 0.07 });
    tone({ type: 'square', from: 1720, to: 1600, length: 0.18, volume: 0.06, delay: 0.09 });
  }

  return { steal, lock };
})();
