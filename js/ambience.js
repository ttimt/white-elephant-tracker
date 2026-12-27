/*
 * ambience.js: the background music, with a crackling fire under it.
 *
 * Both are worked out once, the first time they are switched on, then looped.
 * The volumes are low on purpose: raise or lower them in VOLUME.
 *
 * The music is three old carols as a slow music-box tune. All three melodies
 * were published in the 1700s or 1800s and are in the public domain.
 */
window.WE = window.WE || {};

WE.Ambience = (function () {
  const VOLUME = { music: 0.15, fire: 0.2 };
  const RATE = 22050; // samples per second; plenty for soft sounds, and light on memory

  // ---------- Music ----------

  // Melodies are "note:beats"; r is a rest. Chords are one per bar.
  const DECK_A = 'G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 D4:.5 E4:.5 F4:.5 D4:.5 E4:1.5 D4:.5 C4:1 B3:1 C4:2';
  const SILENT_A = 'G4:1.5 A4:.5 G4:1 E4:3';
  const SILENT_B = 'A4:2 A4:1 C5:1.5 B4:.5 A4:1';
  const JINGLE_A = 'E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5';
  const CAROLS = [
    { // Deck the Halls
      beatsPerBar: 4, secondsPerBeat: 0.58,
      melody: `${DECK_A} ${DECK_A}
        D4:1.5 E4:.5 F4:1 D4:1 E4:1.5 F4:.5 G4:1 D4:1 E4:.5 F#4:.5 G4:1 A4:.5 B4:.5 C5:1 B4:1 A4:1 G4:2
        G4:1.5 F4:.5 E4:1 D4:1 C4:1 D4:1 E4:1 C4:1 A4:.5 A4:.5 A4:.5 A4:.5 G4:1.5 F4:.5 E4:1 D4:1 C4:2`,
      chords: 'C C G C C C G C G C C G C C F C',
    },
    { // Silent Night
      beatsPerBar: 3, secondsPerBeat: 0.66,
      melody: `${SILENT_A} ${SILENT_A} D5:2 D5:1 B4:3 C5:2 C5:1 G4:3
        ${SILENT_B} ${SILENT_A} ${SILENT_B} ${SILENT_A}
        D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:3 r:3`,
      chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
    },
    { // Jingle Bells
      beatsPerBar: 4, secondsPerBeat: 0.52,
      melody: `${JINGLE_A} E4:1 D4:1 D4:1 E4:1 D4:2 G4:2 ${JINGLE_A} G4:1 G4:1 F4:1 D4:1 C4:4`,
      chords: 'C C C C F C G G C C C C F C G C',
    },
  ];
  const CHORDS = { C: ['C3', 'G3', 'E4'], F: ['F3', 'C4', 'A3'], G: ['G3', 'D4', 'B3'] };

  /** 'A4' -> 440 */
  function pitch(name) {
    const [, letter, sharp, octave] = name.match(/([A-G])(#?)(\d)/);
    const steps = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[letter] + (sharp ? 1 : 0);
    return 440 * 2 ** (steps / 12 + Number(octave) - 4);
  }

  /** Turn the carols into a list of { at, name, length, volume, type }. */
  function score() {
    const notes = [];
    let start = 0;
    for (const { beatsPerBar, secondsPerBeat, melody, chords } of CAROLS) {
      let beat = 0;
      for (const item of melody.trim().split(/\s+/)) {
        const [name, beats] = item.split(':');
        if (name !== 'r') {
          notes.push({ at: start + beat * secondsPerBeat, name, length: 1.5, volume: 0.32, type: 'triangle' });
          notes.push({ at: start + beat * secondsPerBeat, name, length: 0.3, volume: 0.05, type: 'square' });
        }
        beat += Number(beats);
      }
      chords.split(' ').forEach((chord, bar) => {
        for (let i = 0; i < beatsPerBar; i += 1) {
          const name = CHORDS[chord][[0, 1, 2, 1][i]];
          notes.push({ at: start + (bar * beatsPerBar + i) * secondsPerBeat, name, length: 1, volume: 0.13, type: 'triangle' });
        }
      });
      start += beat * secondsPerBeat + 1.5; // a breath between carols
    }
    return { notes, seconds: start + 1 };
  }

  function makeMusic() {
    const { notes, seconds } = score();
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const ctx = new Offline(1, Math.ceil(seconds * RATE), RATE);
    const softener = ctx.createBiquadFilter(); // takes the edge off, like a toy in the next room
    softener.type = 'lowpass';
    softener.frequency.value = 2200;
    softener.connect(ctx.destination);

    for (const { at, name, length, volume, type } of notes) {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = pitch(name);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      oscillator.connect(gain).connect(softener);
      oscillator.start(at);
      oscillator.stop(at + length);
    }
    return ctx.startRendering();
  }

  // ---------- Fire ----------

  /** A low, soft rumble with random pops and snaps on top. */
  async function makeFire() {
    const length = 20 * RATE;
    const overlap = RATE; // the end is blended into the start, so the loop has no click
    const raw = new Float32Array(length + overlap);

    let rumble = 0;
    for (let i = 0; i < raw.length; i += 1) {
      rumble = rumble * 0.985 + (Math.random() * 2 - 1) * 0.015;
      raw[i] = rumble * (0.9 + 0.3 * Math.sin(i / RATE * 1.7));
    }
    for (let at = 0; at < length - RATE / 10;) {
      const size = 0.08 + Math.random() ** 4 * 0.75; // mostly small ticks, a few big snaps
      const fade = RATE * (0.0012 + Math.random() * 0.005);
      for (let i = 0; i < fade * 6; i += 1) raw[Math.floor(at) + i] += (Math.random() * 2 - 1) * size * Math.exp(-i / fade);
      at += RATE * (Math.random() < 0.35 ? 0.02 + Math.random() * 0.06 : 0.08 + Math.random() * 0.45);
    }

    const buffer = WE.Sounds.context().createBuffer(1, length, RATE);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      const mix = Math.min(1, i / overlap);
      samples[i] = raw[i] * mix + (i < overlap ? raw[length + i] * (1 - mix) : 0);
    }
    return buffer;
  }

  // ---------- Switching on and off ----------

  const TRACKS = {
    music: { make: makeMusic, buffer: null, playing: null },
    fire: { make: makeFire, buffer: null, playing: null },
  };
  let tapped = false; // browsers block sound until the first tap or key press

  async function start(name) {
    const track = TRACKS[name];
    track.buffer = track.buffer || track.make();
    const buffer = await track.buffer;
    if (!WE.State.data.prefs.music || track.playing) return; // switched off, or on twice, meanwhile

    const ctx = WE.Sounds.context();
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(VOLUME[name], ctx.currentTime + 1.5);
    source.connect(gain).connect(ctx.destination);
    source.start();
    track.playing = { source, gain };
  }

  function stop(name) {
    const { playing } = TRACKS[name];
    if (!playing) return;
    const now = WE.Sounds.context().currentTime;
    playing.gain.gain.cancelScheduledValues(now);
    playing.gain.gain.setTargetAtTime(0, now, 0.1);
    playing.source.stop(now + 0.6);
    TRACKS[name].playing = null;
  }

  /** Match what is playing to the Background music switch at the bottom of the page. */
  function update() {
    if (!tapped) return;
    const { prefs } = WE.State.data;
    // iPhones only allow sound that is unlocked during the tap itself, so wake
    // the audio now rather than after the music has been worked out.
    if (prefs.music) WE.Sounds.context();
    for (const name of Object.keys(TRACKS)) {
      if (prefs.music && !document.hidden) start(name);
      else stop(name);
    }
  }

  for (const type of ['click', 'keydown']) {
    document.addEventListener(type, () => { tapped = true; update(); });
  }
  document.addEventListener('visibilitychange', update); // quiet while the page is hidden

  return { update };
})();
