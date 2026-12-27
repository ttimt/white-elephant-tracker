/*
 * sounds.js: the short, festive "steal" and "locked" sounds.
 * Everything is made with the Web Audio API. No audio files.
 */
window.WE = window.WE || {};

WE.Sounds = (function () {
  let shared = null;

  /** The page's one audio context. Browsers only let it play after a tap. */
  function context() {
    shared = shared || new (window.AudioContext || window.webkitAudioContext)();
    if (shared.state !== 'running') shared.resume();
    return shared;
  }

  /** One note that fades out. `to` slides the pitch. Times are in seconds. */
  function note({ type = 'triangle', from, to = from, at = 0, length, volume }) {
    const ctx = context();
    const start = ctx.currentTime + at;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + length);
  }

  /** One shake of sleigh bells: several tiny, slightly clashing high bells. */
  function sleighBells(at, volume) {
    [3950, 4680, 5420, 6310, 7150].forEach((pitch, i) => {
      note({ type: 'sine', from: pitch, at: at + i * 0.007, length: 0.11, volume: volume / (1 + i * 0.3) });
    });
  }

  /** A soft bell: the note plus the two overtones that make it ring. */
  function bell(pitch, at, length, volume) {
    note({ type: 'sine', from: pitch, at, length, volume });
    note({ type: 'sine', from: pitch * 2.01, at, length: length * 0.6, volume: volume * 0.4 });
    note({ type: 'sine', from: pitch * 3.02, at, length: length * 0.3, volume: volume * 0.2 });
  }

  /** A cheeky run up the scale while sleigh bells shake past. */
  function steal() {
    [0, 0.13, 0.26, 0.39].forEach((at) => sleighBells(at, 0.12));
    [783.99, 987.77, 1174.66, 1567.98].forEach((pitch, i) => {
      note({ type: 'square', from: pitch, at: i * 0.075, length: i === 3 ? 0.35 : 0.1, volume: 0.1 });
    });
  }

  /** A door-shutting thump, then a "ta-da" of church bells. */
  function lock() {
    note({ type: 'sine', from: 170, to: 45, length: 0.32, volume: 0.5 });
    note({ type: 'triangle', from: 95, to: 60, at: 0.02, length: 0.18, volume: 0.25 });
    bell(783.99, 0.14, 0.35, 0.1);
    [523.25, 659.25, 783.99, 1046.5].forEach((pitch, i) => bell(pitch, 0.3 + i * 0.025, 1.3, 0.1));
    [0.3, 0.45, 0.6].forEach((at) => sleighBells(at, 0.04));
  }

  return { context, steal, lock };
})();
