// 《星樱回忆 · 三年之约》
// The first pitch is the bass. The four right-hand voices stay in a narrow
// register so inversions can move by step under the melody.
const VOICINGS = {
  Dmaj9:   'D2 F#3 A3 C#4 E4',
  'A/C#':  'C#2 E3 A3 B3 E4',
  Bm7:     'B1 F#3 A3 B3 D4',
  Bm9:     'B1 D3 F#3 A3 C#4',
  'D/A':   'A1 F#3 A3 D4 E4',
  Gmaj9:   'G2 F#3 A3 B3 D4',
  'D/F#':  'F#2 A3 D4 E4 F#4',
  Em9:     'E2 G3 B3 D4 F#4',
  A7sus:   'A1 G3 B3 D4 E4',
  A7:      'A1 G3 A3 C#4 E4',
  'F#m7':  'F#2 A3 C#4 E4 F#4',
  B7:      'B1 F#3 A3 B3 D#4',
  Gm6:     'G2 G3 Bb3 D4 E4',
  D6:      'D2 F#3 A3 B3 E4',

  G6:      'G2 G3 B3 D4 E4',
  Em7:     'E2 G3 B3 D4 E4',
  Cmaj9:   'C2 G3 B3 D4 E4',
  'G/B':   'B1 G3 B3 D4 G4',
  Am9:     'A1 C3 G3 B3 E4',
  Am7:     'A1 G3 A3 C4 E4',
  D7sus:   'D2 G3 A3 C4 E4',
  D7:      'D2 F#3 A3 C4 E4',
  'G/D':   'D2 G3 B3 D4 G4',
  Cm6:     'C2 G3 A3 C4 Eb4',

  C6:      'C2 G3 A3 D4 E4',
  Fmaj9:   'F2 A3 C4 E4 G4',
  'C/E':   'E2 G3 C4 D4 E4',
  Dm11:    'D2 F3 A3 C4 G4',
  F69:     'F2 A3 C4 D4 G4',
  G13:     'G2 F3 A3 B3 E4',
  G7sus:   'G2 F3 A3 C4 D4',
  'C/G':   'G2 G3 C4 D4 E4',
  E7:      'E2 G#3 B3 D4 E4',
  Fm6:     'F2 Ab3 C4 D4 F4',

  Dm7:     'D2 F3 A3 C4 D4',
  'Am/C':  'C2 G3 A3 C4 E4',
  Bbmaj9:  'Bb1 F3 A3 C4 D4',
  'F/A':   'A1 F3 A3 C4 F4',
  Gm7:     'G2 F3 G3 Bb3 D4',
  C7sus:   'C2 G3 Bb3 D4 F4',
  C7:      'C2 G3 Bb3 C4 E4',
  'A7/C#': 'C#2 G3 A3 C#4 E4',
  'F/C':   'C2 F3 A3 C4 G4',
  Bbm6:    'Bb1 F3 G3 Bb3 Db4',

  Ebmaj9:  'Eb2 G3 Bb3 D4 F4',
  'Bb/D':  'D2 F3 Bb3 C4 F4',
  Cm9:     'C2 Eb3 G3 Bb3 D4',
  'Eb/Bb': 'Bb1 G3 Bb3 Eb4 G4',
  Abmaj9:  'Ab2 G3 Bb3 C4 Eb4',
  'Eb/G':  'G2 G3 Bb3 Eb4 F4',
  Fm7:     'F2 Ab3 C4 Eb4 F4',
  Bb7:     'Bb1 F3 Ab3 Bb3 D4',
  C7b9:    'C2 G3 Bb3 Db4 E4',
  Eb6:     'Eb2 G3 Bb3 C4 F4',

  'E/G#':  'G#2 G#3 B3 E4 F#4',
  'C#m7':  'C#2 G#3 B3 C#4 E4',
  E9:      'E2 G#3 B3 D4 F#4',
  'C#7':   'C#2 G#3 B3 C#4 E#4',
  'A/E':   'E2 A3 B3 C#4 E4',
  Dm6:     'D2 F3 A3 B3 D4',
  A6:      'A2 F#3 A3 C#4 E4',
};

// One chord and a line of eighth notes per bar. A dash holds the preceding
// note, a dot leaves space. Tempos count quarter notes, including in 6/8.
const SONGS = {
  title: {
    bpm: 84, bars: [
      // A petal catching the light. The 3–5–9–8 figure comes back at graduation.
      'Dmaj9  . F#4 A4 E5 - D5',
      'A/C#   C#5 - A4 - - .',
      'Bm7    . D4 F#4 C#5 - B4',
      'D/A    A4 - F#4 - E4 -',
      'Gmaj9  G4 - B4 D5 - B4',
      'D/F#   A4 - F#4 - . A4',
      'Em9    G4 B4 F#5 - E5 -',
      'A7     C#5 - - . A4 B4',

      'F#m7   C#5 - E5 - C#5 A4',
      'Bm9    B4 - - F#4 B4 C#5',
      'Gmaj9  D5 - A4 - B4 D5',
      'D/F#   E5 - D5 - - .',
      'Em9    . G4 B4 E5 - F#5',
      'B7     D#5 - B4 - A4 -',
      'Em7    G4 - F#4 G4 B4 -',
      'A7sus  E5 - - - . A4',

      'Dmaj9  F#4 - A4 E5 - D5',
      'A/C#   C#5 - A4 - E4 -',
      'Bm9    F#4 A4 D5 F#5 - E5',
      'D/A    D5 - - A4 - .',
      'Gmaj9  B4 - D5 - B4 A4',
      'Gm6    Bb4 - G4 - E4 -',
      'D6     F#4 - D4 - - -',
      'A7sus  . . . E4 A4 -',
    ],
  },
  spring: {
    bpm: 108, bars: [
      'G6     B4 - . D5 E5 - D5 B4',
      'D/F#   A4 - - . F#4 A4 D5 -',
      'Em7    B4 - . G4 A4 B4 D5 -',
      'Bm7    F#4 - - - . . D4 F#4',
      'Cmaj9  G4 - E4 G4 C5 - B4 G4',
      'G/B    A4 B4 - D5 - - B4 -',
      'Am7    C5 - B4 A4 E4 - G4 -',
      'D7     F#4 - - . A4 - B4 C5',

      'Bm7    D5 - F#5 - . D5 B4 -',
      'B7     D#5 - - B4 A4 - F#4 -',
      'Em7    G4 B4 E5 - - D5 B4 G4',
      'G/D    A4 - B4 - - . D4 -',
      'Cmaj9  E4 G4 A4 - . B4 C5 -',
      'G/B    D5 - B4 G4 D4 - - .',
      'Am9    E4 - G4 B4 A4 - C5 E5',
      'D7sus  D5 - - - . . A4 -',

      'G6     B4 - . D5 E5 - D5 B4',
      'D/F#   A4 - - D5 - . A4 D5',
      'Em7    E5 - B4 G4 A4 B4 E5 -',
      'G/D    D5 - - . B4 - G4 -',
      'Cmaj9  E4 G4 C5 - B4 - G4 -',
      'Cm6    Eb4 - G4 A4 C5 - A4 -',
      'G6     G4 - - - . D4 G4 A4',
      'D7     F#4 - - . . . D4 -',
    ],
  },
  summer: {
    bpm: 98, bars: [
      'Cmaj9  . G4 B4 D5 - . E5 -',
      'Am9    C5 - - . B4 A4 E4 -',
      'Dm7    . F4 A4 C5 - A4 E5 -',
      'G13    D5 - - B4 - . G4 -',
      'Em7    B4 - G4 E4 - G4 B4 D5',
      'A7     C#5 - - A4 - - . E4',
      'Dm7    F4 A4 - E5 - D5 C5 -',
      'G13    B4 - . G4 - - . .',

      'Fmaj9  A4 C5 - G5 - E5 C5 -',
      'C/E    G4 - - . E4 G4 C5 D5',
      'Dm11   E5 - D5 A4 - F4 A4 C5',
      'Cmaj9  B4 - - G4 - - . .',
      'Fmaj9  . C5 E5 G5 - E5 D5 C5',
      'Fm6    Ab4 - . C5 - D5 - .',
      'C/G    G4 B4 - C5 - G4 E4 -',
      'G7sus  F4 - - . D4 - . .',

      'C6     . G4 A4 D5 - . E5 -',
      'Am9    C5 - - B4 - A4 E4 G4',
      'Dm11   . F4 A4 C5 - . D5 -',
      'G13    B4 - . A4 - . G4 -',
      'Em7    E4 G4 - D5 - B4 G4 -',
      'A7     A4 - C#5 E5 - C#5 A4 -',
      'Dm7    F4 - A4 C5 - A4 F4 -',
      'G13    E4 - - D4 - - . .',
    ],
  },
  autumn: {
    bpm: 76, bars: [
      'Dm7    A4 - - G4 F4 - E4 -',
      'Am/C   C4 - - - . E4 A4 -',
      'Bbmaj9 D5 - - C5 A4 - F4 -',
      'F/A    G4 - A4 - - - . .',
      'Gm7    Bb4 - A4 G4 D4 - F4 -',
      'C7     E4 - - G4 C5 - Bb4 -',
      'F69    A4 - G4 - F4 - - .',
      'A7/C#  . . E4 G4 A4 - C#5 -',

      'Dm7    D5 - - A4 - F4 E4 F4',
      'C/E    G4 - - - . G4 A4 C5',
      'Fmaj9  E5 - - D5 C5 - A4 -',
      'F/C    G4 - F4 - - . C4 -',
      'Bbmaj9 D4 - F4 A4 C5 - D5 -',
      'Bbm6   Db5 - - Bb4 G4 - F4 -',
      'F/C    A4 - G4 F4 C4 - - .',
      'A7     E4 - C#4 - - - . .',

      'Dm7    A4 - - G4 F4 - E4 -',
      'Am/C   C4 - E4 - A4 - - .',
      'Bbmaj9 . F4 A4 C5 D5 - F5 -',
      'F/A    C5 - - A4 G4 - F4 -',
      'Gm7    D4 - F4 G4 Bb4 - A4 -',
      'C7sus  G4 - - F4 D4 - - .',
      'F69    E4 - F4 - - - - .',
      'A7/C#  . . . . E4 - G4 -',
    ],
  },
  winter: {
    bpm: 88, bars: [
      'Ebmaj9 Bb4 - . G5 - F5',
      'Bb/D   D5 - - . Bb4 -',
      'Cm9    G4 - . D5 - C5',
      'Eb/Bb  Bb4 - - - . .',
      'Abmaj9 C5 - Eb5 G5 - .',
      'Eb/G   F5 - Eb5 Bb4 - G4',
      'Fm7    Ab4 - C5 G4 - .',
      'Bb7    F4 - - . D4 F4',

      'Gm7    A4 - Bb4 D5 - F5',
      'C7b9   E5 - - Db5 - C5',
      'Fm7    Ab4 C5 Eb5 G5 - .',
      'Bb7    F5 - - D5 - .',
      'Abmaj9 Eb5 - C5 G4 - Ab4',
      'Eb/G   Bb4 - - . G4 Bb4',
      'Fm7    C5 - Ab4 G4 - F4',
      'Bb7    D4 - - - . .',

      'Ebmaj9 Bb4 - . G5 - F5',
      'Bb/D   D5 - - Bb4 - F4',
      'Cm9    G4 Bb4 C5 D5 - Eb5',
      'Eb/Bb  G5 - - . . .',
      'Abmaj9 Eb5 - C5 G4 - .',
      'Fm7    Ab4 - C5 Eb5 - C5',
      'Bb7    D5 - Bb4 F4 - D4',
      'Eb6    Eb4 - - - . .',
    ],
  },
  date: {
    bpm: 114, swing: 0.58, bars: [
      'A6     C#5 E5 - . B4 C#5 - A4',
      'E/G#   G#4 - . B4 E4 - . .',
      'F#m7   A4 C#5 - . G#4 A4 - F#4',
      'C#m7   E4 - . G#4 B4 - . .',
      'Dmaj9  F#4 - A4 B4 C#5 - D5 -',
      'A/C#   E5 C#5 - A4 - . E4 -',
      'Bm9    F#4 A4 - B4 D5 - C#5 B4',
      'E9     G#4 - . E4 - . E4 F#4',

      'C#m7   G#4 - B4 C#5 E5 - . C#5',
      'C#7    E#5 - . C#5 B4 - G#4 -',
      'F#m7   A4 C#5 F#5 - . E5 C#5 -',
      'A/E    B4 - C#5 - - . A4 -',
      'Dmaj9  . F#4 A4 D5 - . E5 F#5',
      'Dm6    F5 - D5 - . B4 A4 -',
      'A/E    C#5 - A4 B4 E4 - . .',
      'E9     F#4 G#4 - B4 - . . E5',

      'A6     C#5 E5 - . B4 C#5 - A4',
      'E/G#   G#4 - . B4 E5 - . .',
      'F#m7   F#5 E5 - C#5 A4 - G#4 A4',
      'A/E    B4 - C#5 - . . E4 -',
      'Dmaj9  F#4 A4 - B4 C#5 - D5 -',
      'Bm7    F#5 - D5 B4 A4 - F#4 -',
      'E9     G#4 B4 - E5 - . B4 G#4',
      'A6     A4 - - . . . E4 -',
    ],
  },
  confession: {
    bpm: 68, bars: [
      'Cmaj9  . . E4 G4 D5 - C5 -',
      'G/B    B4 - - - G4 - - .',
      'Am9    . E4 A4 B4 C5 - E5 -',
      'Em7    D5 - - B4 G4 - - .',
      'F69    A4 - - G4 E4 - F4 -',
      'C/E    G4 - C4 - - . E4 G4',
      'Dm7    C5 - - A4 F4 - E4 -',
      'G7sus  D4 - - - . . D4 E4',

      'Fmaj9  F4 - A4 C5 E5 - - D5',
      'G13    B4 - - G4 E4 - G4 -',
      'Em7    B4 - D5 E5 G5 - - E5',
      'E7     D5 - B4 - G#4 - - .',
      'Am9    A4 - E4 A4 C5 - B4 -',
      'C/G    G4 - - E4 C4 - - .',
      'F69    . C4 F4 A4 C5 - E5 -',
      'Fm6    D5 - - C5 Ab4 - - .',

      'C/G    . . E4 G4 D5 - C5 -',
      'G/B    B4 - D5 - G5 - - .',
      'Am9    E5 - - C5 B4 - A4 -',
      'Em7    G4 - - - . E4 G4 -',
      'Fmaj9  A4 - C5 E5 D5 - C5 -',
      'G7sus  F4 - A4 G4 D4 - - .',
      'C6     E4 - C4 - - - - -',
      'Cmaj9  . . . . . . . .',
    ],
  },
  battle: {
    bpm: 164, bars: [
      'Em7    E4 B4 - G4 A4 - B4 D5',
      'Cmaj9  E5 - . B4 - G4 E4 G4',
      'Am7    A4 E5 - C5 - B4 A4 G4',
      'B7     F#4 - D#4 F#4 B4 - . D#5',
      'Em7    E5 B4 - G4 A4 - B4 D5',
      'G6     G5 - F#5 D5 - B4 . D5',
      'Cmaj9  E5 - D5 B4 C5 - G4 A4',
      'B7     B4 - - F#4 D#4 . B3 D#4',

      'Cmaj9  G4 - C5 D5 E5 - - G5',
      'D7     F#5 - A4 - . C5 D5 A4',
      'Bm7    B4 D5 F#5 - - D5 B4 A4',
      'Em7    G4 B4 - E5 - - B4 D5',
      'Am7    C5 - E5 - A5 - G5 E5',
      'G6     D5 B4 - D5 G5 - F#5 E5',
      'B7     D#5 - - B4 F#5 - D#5 B4',
      'B7     A4 F#4 D#4 - . B3 F#4 D#4',
    ],
  },
  festival: {
    bpm: 128, bars: [
      'D6     A4 . D5 D5 F#5 - E5 D5',
      'G6     B4 - G4 . D5 - B4 .',
      'Em7    G4 B4 E5 . E5 D5 B4 G4',
      'A7     C#5 - A4 - . A4 B4 C#5',
      'D6     D5 . F#5 F#5 A5 - F#5 D5',
      'Bm7    B4 - D5 . F#5 - E5 D5',
      'Em7    E5 D5 B4 G4 B4 - E5 .',
      'A7     C#5 - - . A4 . A4 .',

      'G6     B4 - D5 B4 G4 . G4 A4',
      'D6     F#4 - A4 D5 F#5 - . D5',
      'B7     D#5 B4 F#4 . B4 D#5 F#5 .',
      'Em7    G5 - E5 - . B4 E5 G5',
      'G6     B5 - A5 G5 D5 - B4 .',
      'A7     C#5 E5 A5 . G5 - E5 C#5',
      'D6     D5 . A4 F#4 D4 - . F#4',
      'A7     E4 A4 C#5 E5 A5 . A4 .',
    ],
  },
};

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function pitch(note) {
  const accidental = note[1] === '#' ? 1 : note[1] === 'b' ? -1 : 0;
  const midi = 12 * (1 + Number(note.slice(-1))) + SEMITONES[note[0]] + accidental;
  return 440 * 2 ** ((midi - 69) / 12);
}

function gainNode(output, level) {
  const node = output.context.createGain();
  node.gain.value = level;
  node.connect(output);
  return node;
}

function pan(output, position) {
  const ctx = output.context;
  if (!ctx.createStereoPanner) return output;
  const node = ctx.createStereoPanner();
  node.pan.value = position;
  node.connect(output);
  return node;
}

function createMixer(ctx, volume) {
  const master = gainNode(ctx.destination, volume);
  // Leave headroom for a UI sound over two overlapping arrangements.
  const mix = ctx.createDynamicsCompressor();
  mix.threshold.value = -8;
  mix.knee.value = 8;
  mix.ratio.value = 8;
  mix.attack.value = 0.003;
  mix.release.value = 0.18;
  mix.connect(master);

  const music = ctx.createBiquadFilter();
  music.type = 'lowpass';
  music.frequency.value = 4900;
  music.Q.value = -2;
  music.connect(mix);

  // A short, dark stereo room. Keep the return outside the track faders so
  // the reflections of the last chord can decay through a scene change.
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  if (ctx.createConvolver) {
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 1.8), ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const samples = impulse.getChannelData(ch);
      let filtered = 0;
      for (let i = Math.floor(ctx.sampleRate * 0.019); i < samples.length; i++) {
        filtered = 0.76 * filtered + 0.24 * (Math.random() * 2 - 1);
        samples[i] = filtered * Math.exp(-4.4 * i / ctx.sampleRate);
      }
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    music.connect(room);
    room.connect(gainNode(mix, 0.19));
  }

  // The long-lived body and the short metallic attack have separate envelopes.
  const wave = (...partials) => ctx.createPeriodicWave(
    new Float32Array(partials.length + 1), new Float32Array([0, ...partials])
  );
  return {
    master, music, mix, noise,
    rhodes: wave(1, 0.21, 0.085, 0.025, 0.018),
    piano: wave(1, 0.42, 0.22, 0.092, 0.05, 0.025, 0.018),
    nylon: wave(1, 0.51, 0.075, 0.13, 0.043, 0.018),
    strings: wave(1, 0.39, 0.27, 0.17, 0.105, 0.068, 0.045, 0.03),
    drive: wave(1, 0.18, 0.61, 0.09, 0.34, 0.05, 0.2, 0.04, 0.09),
    brass: wave(1, 0.77, 0.56, 0.31, 0.2, 0.13, 0.07, 0.03),
  };
}

// Times are on the audio clock. Decay is a time constant, gate the time
// until key-up, and release the full damper tail. Every source ends itself.
function envelope(output, source, at, level, gate, attack, decay, release) {
  const amp = gainNode(output, 0);
  const off = at + Math.max(gate, attack + 0.001);
  const sustain = level * Math.exp(-(off - at - attack) / decay);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(level, at + attack);
  amp.gain.exponentialRampToValueAtTime(sustain, off);
  amp.gain.exponentialRampToValueAtTime(sustain * 0.002, off + release);
  amp.gain.linearRampToValueAtTime(0, off + release + 0.005);
  source.connect(amp);
  source.start(at);
  source.stop(off + release + 0.01);
}

function tone(out, wave, at, hz, level, gate, attack, decay, release, endHz) {
  const osc = out.context.createOscillator();
  if (typeof wave === 'string') osc.type = wave;
  else osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(hz, at);
  if (endHz) osc.frequency.exponentialRampToValueAtTime(endHz, at + gate);
  envelope(out, osc, at, level, gate, attack, decay, release);
}

// Filtered noise sweeps serve both the drum brushes and the foley effects.
function sweep(out, noise, at, from, to, level, length, attack = 0.004) {
  const ctx = out.context;
  const source = ctx.createBufferSource();
  source.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.85;
  filter.frequency.setValueAtTime(from, at);
  filter.frequency.exponentialRampToValueAtTime(to, at + length);
  filter.connect(out);
  envelope(filter, source, at, level, length, attack, length * 0.48, 0.07);
}

function bell(out, at, hz, level, length) {
  // A gently inharmonic tine. Shorten the bright partial as the pitch rises.
  const soft = Math.min(1, 630 / hz);
  tone(out, 'sine', at, hz, level * Math.sqrt(soft), length, 0.009, 0.64, 0.95);
  tone(out, 'sine', at, hz * 2.756, level * 0.13 * soft, 0.18, 0.004, 0.067, 0.17);
}

function keys(out, mixer, at, hz, level, length, felt = false) {
  tone(out, felt ? mixer.piano : mixer.rhodes, at, hz, level, length,
    felt ? 0.007 : 0.014, felt ? 0.95 : 1.25, 0.42);
  tone(out, 'sine', at, hz * (felt ? 2.004 : 3.01), level * 0.16,
    Math.min(length, 0.32), 0.005, 0.105, 0.15);
}

// Schedule a whole measure in one pass. The same clock drives the melody,
// broken chords, bass and brushes, including the late eighths of the stroll.
function playBar(track, mixer) {
  const { id, bar, next, bus, left, right, lead } = track;
  const song = SONGS[id];
  const [symbol, ...line] = song.bars[bar].split(/\s+/);
  const [root, ...chord] = VOICINGS[symbol].split(' ').map(pitch);
  const bridge = bar >= 8 && bar < 16;
  const cadence = bar % 8 === 7;
  const ballad = id === 'confession' || id === 'autumn';
  const step = (30 / song.bpm) * (ballad && cadence ? 1.045 : 1);
  const swing = (song.swing ?? 0.5) * 2 - 1;
  const time = i => next + (i + (i % 2) * swing) * step;
  const dynamics = [0.91, 0.84, 0.98, 0.84, 1, 0.94, 0.89, 0.77][bar % 8]
    * (bridge ? 1.08 : 1);

  // Let the felt piano carry the two quiet themes. The tiny difference in
  // tuning between the keys and the comb gives long notes a slow shimmer.
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '.' || line[i] === '-') continue;
    let end = i + 1;
    while (line[end] === '-') end++;
    const hz = pitch(line[i]);
    const at = time(i) + (i % 2 ? 0.013 : 0.006);
    const length = (time(end) - time(i)) * (id === 'date' ? 0.62 : 0.9);
    const touch = dynamics * (i % 2 ? 0.88 : 1) * (end > i + 1 ? 1 : 0.92);
    if (id === 'battle') {
      // A bright double-tracked lead with a short, quieter eighth-note echo.
      tone(lead, mixer.drive, at, hz, touch * 0.124, length, 0.005, 1.2, 0.085);
      tone(left, 'triangle', at, hz * 0.996, touch * 0.051, length, 0.01, 1, 0.09);
      tone(right, mixer.drive, at + step, hz, touch * 0.03, length, 0.012, 0.5, 0.12);
      continue;
    }
    if (id === 'festival') {
      tone(lead, mixer.brass, at, hz, touch * 0.15, length * 0.79, 0.025, 0.66, 0.105);
      if (i % 2 === 0) bell(right, at, hz * 2, touch * 0.083, length * 0.53);
      continue;
    }
    const piano = ballad || (bridge && id === 'title');
    const box = piano ? 0.025 : id === 'winter' ? 0.137 : 0.093;
    const body = piano ? 0.158 : id === 'winter' ? 0.023 : 0.068;
    keys(lead, mixer, at, hz, touch * body, length, piano);
    bell(lead, at, hz * 1.0015, touch * box, length);
  }

  // Parts below use eighth-note positions and lengths, with key and string
  // indices referring to the close voicing above the bass.
  function bass(i, beats, hz = root, touch = 1) {
    const at = time(i);
    const level = 0.091 * touch * dynamics;
    tone(bus, 'triangle', at, hz, level, step * beats, 0.022, 1.6, 0.22);
    tone(bus, 'sine', at, hz * 2, level * 0.24, step * beats, 0.016, 0.52, 0.19);
  }
  function key(i, index, beats, touch = 1) {
    keys(left, mixer, time(i) + 0.008 * index, chord[index], 0.053 * touch * dynamics, step * beats);
  }
  function comp(i, beats, touch = 1) {
    chord.forEach((_, index) => key(i, index, beats, touch));
  }
  function brush(i, touch, length = 0.125) {
    sweep(right, mixer.noise, time(i), 3800, 1650, touch * 0.085 * dynamics, length);
  }
  function thump(i, touch = 1) {
    tone(bus, 'sine', time(i), 106, 0.069 * touch, 0.13, 0.007, 0.059, 0.09, 52);
  }

  const alternate = bar % 2 === 1;
  // Alternate with the fifth in a comfortable bass register. Over a slash
  // chord return to a chord tone instead of building a fifth on its bass.
  const passing = symbol.includes('/') ? chord[1] / 2 : root * (root > 90 ? 0.75 : 1.5);
  switch (id) {
    case 'battle':
      // Palm-muted fifths and octave bass, opening up on the offbeats.
      for (let i = 0; i < 8; i++) {
        const accent = i === 0 || i === 3 || i === (alternate ? 5 : 6);
        const gate = step * (accent ? 0.88 : 0.48);
        bass(i, 0.74, i === 7 ? passing : i === 3 ? root * 2 : root);
        tone(left, mixer.drive, time(i), root * 2, accent ? 0.084 : 0.05, gate, 0.003, 0.26, 0.052);
        tone(right, mixer.drive, time(i), root * 3, accent ? 0.067 : 0.033, gate, 0.004, 0.23, 0.06);
        sweep(right, mixer.noise, time(i), 8700, 5600, i % 2 ? 0.069 : 0.04, 0.056);
      }
      for (const i of [0, 3, 4, alternate ? 5.5 : 7]) {
        tone(bus, 'sine', time(i), 164, 0.154, 0.118, 0.003, 0.071, 0.065, 46);
      }
      for (const i of cadence ? [2, 5, 6, 6.5, 7, 7.5] : [2, 6]) {
        sweep(bus, mixer.noise, time(i), 4200, 870, 0.182, 0.13);
        tone(bus, 'triangle', time(i), 248, 0.082, 0.092, 0.002, 0.05, 0.05, 131);
      }
      if (bar % 4 === 0) sweep(left, mixer.noise, next, 7800, 4100, 0.124, 0.57);
      break;

    case 'festival':
      // Tuba on one and three, clipped horn answers and a marching snare.
      for (const i of [0, 4]) {
        const hz = i ? passing : root;
        bass(i, 1.32, hz);
        tone(bus, mixer.brass, time(i), hz * 2, 0.075, step * 1.18, 0.018, 0.27, 0.08);
        thump(i, 1.38);
        for (const voice of chord) {
          tone(left, mixer.brass, time(i + 2), voice, 0.041, step * 0.71, 0.016, 0.2, 0.07);
        }
        brush(i + 2, 1.28);
        brush(i + 3.5, 0.58, 0.06);
      }
      if (alternate) {
        for (const i of [5.5, 6.5, 7]) brush(i, 0.75, 0.065);
      }
      break;

    case 'title':
      bass(0, 3.5);
      if (!cadence) bass(4, 1.4, passing, 0.59);
      key(0, 0, 4.2);
      key(0, 2, 2.8, 0.8);
      comp(2, 1.5, 0.85);
      if (!cadence) comp(4, 1.2, 0.61);
      brush(2, 0.44, 0.21);
      if (alternate) brush(4, 0.28);
      break;

    case 'spring':
      bass(0, 2.6);
      bass(3, 0.8, passing, 0.72);
      bass(4, 2.2, root, 0.88);
      if (!cadence) bass(7, 0.68, chord[1] / 2, 0.62);
      comp(0, 2.3);
      comp(3, alternate ? 2.7 : 1.45, 0.82);
      if (!cadence) comp(6, 1.35, 0.7);
      thump(0);
      thump(4, 0.77);
      brush(2, 0.93);
      brush(6, 0.82);
      for (const i of [1, 3, 5, 7]) brush(i, 0.29, 0.068);
      break;

    case 'summer':
      bass(0, 2.7);
      bass(3, 0.76, root, 0.54);
      bass(4, 2.45, passing, 0.97);
      if (!cadence) bass(7, 0.72, root, 0.7);
      comp(0, 4.6, 0.79);
      comp(5, 2.1, 0.64);
      // Thumb and fingers answer the downbeat on muted nylon strings.
      for (const i of alternate ? [1, 3, 4, 6] : [0, 3, 5, 7]) {
        const index = (bar + i) % 3;
        tone(right, mixer.nylon, time(i), chord[index], 0.064, 0.24, 0.004, 0.16, 0.21);
        tone(right, mixer.nylon, time(i) + 0.016, chord[3], 0.042, 0.21, 0.004, 0.13, 0.19);
      }
      thump(0, 0.85);
      thump(4, 0.66);
      for (const i of [1, 3, 5, 7]) brush(i, i === 5 ? 0.78 : 0.49, 0.11);
      break;

    case 'autumn':
      bass(0, 5.9, root, 0.9);
      key(0, 0, 5.4);
      key(1, 1, 4.3);
      key(2, 3, 3.8, 1.11);
      key(4, 2, 3.5);
      key(5, 1, 2.5, 0.82);
      if (!cadence) key(6, alternate ? 0 : 3, 1.8, 0.79);
      brush(2, 0.34, 0.28);
      if (bridge) brush(6, 0.4, 0.23);
      break;

    case 'winter':
      bass(0, 4.7, root, 0.82);
      comp(0, 3.8, 0.76);
      key(2, 2, 2, 0.8);
      key(3, 1, 2.7);
      key(4, 3, 1.7, 0.9);
      if (alternate) bell(right, time(5), chord[bridge ? 2 : 1] * 2, 0.044, 0.47);
      brush(3, 0.36, 0.19);
      break;

    case 'date':
      bass(0, 1.48);
      bass(2, 1.42, passing, 0.8);
      bass(4, 1.52, root, 0.95);
      if (!cadence) bass(6, 1.28, chord[2] / 2, 0.7);
      comp(0, 0.91, 0.84);
      comp(1, 1.45);
      comp(alternate ? 4 : 3, 1.2, 0.7);
      comp(5, 1.53, 0.84);
      thump(0, 0.71);
      brush(2, 0.76);
      brush(5, 0.29, 0.072);
      brush(6, 0.79);
      if (alternate) brush(7, 0.36, 0.084);
      break;

    case 'confession': {
      bass(0, 6.4, root, 0.78);
      const pattern = alternate ? [0, 2, 3, 1, 2, 0] : [0, 1, 2, 3, 2, 1];
      pattern.forEach((voice, i) => key(i, voice, 6.9 - i, i === 3 ? 1.12 : 0.87));
      if (!cadence) key(6, 3, 1.9, 0.72);
      if (bar >= 4) {
        // The strings enter after the first statement and recede at the coda.
        const level = (bar < 8 || bar >= 22 ? 0.009 : 0.017) * dynamics;
        for (const hz of chord) {
          tone(left, mixer.strings, next, hz * 0.997, level, 7.5 * step, 0.72, 8, 1.7);
          tone(right, mixer.strings, next, hz * 1.003, level, 7.5 * step, 0.86, 8, 1.7);
        }
        if (!cadence) brush(4, 0.28, 0.32);
      }
      if (bar === 23) {
        bell(right, time(1), pitch('G4'), 0.053, 1.5);
        bell(right, time(3), pitch('C5'), 0.046, 1.7);
      }
      break;
    }
  }
  track.next = time(line.length);
  track.bar = (bar + 1) % song.bars.length;
}

function playEffect(mixer, id) {
  const { mix, noise } = mixer;
  const start = mix.context.currentTime + 0.005;
  switch (id) {
    case 'hit':
      sweep(mix, noise, start, 5700, 380, 0.49, 0.095, 0.001);
      tone(mix, mixer.drive, start, 361, 0.16, 0.078, 0.001, 0.038, 0.07, 69);
      tone(mix, 'sine', start + 0.008, 149, 0.27, 0.16, 0.002, 0.082, 0.1, 42);
      break;
    case 'special':
      sweep(mix, noise, start, 390, 7900, 0.26, 0.48, 0.33);
      ['E4', 'B4', 'E5', 'G5', 'B5', 'E6', 'G6'].forEach((note, i) => {
        const at = start + 0.056 * i;
        tone(mix, 'triangle', at, pitch(note), 0.15, 0.11, 0.003, 0.088, 0.21);
        bell(pan(mix, (i - 3) * 0.2), at, pitch(note), 0.1, 0.32);
      });
      for (const note of ['E3', 'B3', 'E4']) {
        tone(mix, mixer.drive, start + 0.39, pitch(note), 0.118, 0.36, 0.006, 0.55, 0.38);
      }
      break;
    case 'victory':
      ['D4 A4', 'F#4 D5', 'A4 F#5', 'G4 E5', 'A4 F#5', 'D4 F#4 D5 A5'].forEach((notes, i) => {
        const at = start + [0, 0.12, 0.24, 0.49, 0.61, 0.76][i];
        for (const note of notes.split(' ')) {
          tone(mix, mixer.brass, at, pitch(note), 0.115, i === 5 ? 0.64 : 0.103, 0.012, 0.88, 0.16);
        }
        if (i === 5) {
          sweep(mix, noise, at, 7800, 3200, 0.18, 0.45);
          bell(mix, at, pitch('D6'), 0.154, 0.74);
        }
      });
      break;
    case 'whistle':
      sweep(mix, noise, start, 2100, 4600, 0.115, 0.39);
      for (let i = 0; i < 10; i++) {
        const at = start + 0.038 * i;
        const hz = i % 2 ? 2390 : 2240;
        tone(mix, 'sine', at, i ? hz : 1580, 0.094, 0.033, 0.006, 0.09, 0.017, i === 9 ? 1820 : hz + 61);
      }
      break;
    case 'click':
      tone(mix, 'sine', start, 920, 0.125, 0.034, 0.002, 0.021, 0.045, 685);
      tone(mix, 'triangle', start + 0.009, 465, 0.067, 0.027, 0.002, 0.02, 0.036);
      break;
    case 'page':
      sweep(mix, noise, start, 930, 3450, 0.23, 0.103, 0.045);
      sweep(mix, noise, start + 0.067, 3280, 510, 0.19, 0.157, 0.027);
      break;
    case 'phone_ring':
      // Two short bursts of a clapper bouncing between unequal metal gongs.
      for (const burst of [0, 1.05]) {
        for (let i = 0; i < 12; i++) {
          const at = start + burst + i * 0.058;
          const hz = i % 2 ? 1016 : 796;
          const level = i === 0 ? 0.114 : 0.091;
          tone(mix, 'sine', at, hz, level, 0.096, 0.003, 0.071, 0.18);
          tone(mix, 'sine', at, hz * 1.482, level * 0.33, 0.071, 0.002, 0.041, 0.12);
          tone(mix, 'sine', at, hz * 2.31, level * 0.17, 0.046, 0.002, 0.021, 0.11);
        }
      }
      break;
    case 'stat_up':
      ['D5', 'F#5', 'A5'].forEach((note, i) => {
        tone(mix, mixer.rhodes, start + i * 0.071, pitch(note), 0.124, i === 2 ? 0.19 : 0.067,
          0.005, 0.135, 0.17);
      });
      break;
    case 'stat_down':
      tone(mix, 'triangle', start, 493.88, 0.127, 0.095, 0.006, 0.14, 0.09, 440);
      tone(mix, 'triangle', start + 0.095, 392, 0.14, 0.186, 0.006, 0.14, 0.17, 329.63);
      break;
    case 'heart_chime':
      ['A4', 'C#5', 'E5', 'B5', 'C#6'].forEach((note, i) => {
        bell(mix, start + i * 0.083, pitch(note), 0.094, i === 4 ? 0.86 : 0.38);
      });
      break;
    case 'bomb_tick':
      tone(mix, 'triangle', start, 1180, 0.104, 0.021, 0.001, 0.013, 0.037, 875);
      sweep(mix, noise, start, 4660, 1640, 0.19, 0.034, 0.001);
      tone(mix, 'sine', start + 0.014, 486, 0.104, 0.041, 0.002, 0.031, 0.047);
      break;
    case 'bomb_boom':
      sweep(mix, noise, start, 2180, 158, 0.44, 0.34);
      sweep(mix, noise, start + 0.012, 450, 89, 0.62, 0.69, 0.022);
      tone(mix, 'sine', start, 143, 0.24, 0.53, 0.009, 0.23, 0.38, 39);
      tone(mix, 'triangle', start + 0.046, 96, 0.096, 0.37, 0.015, 0.18, 0.33, 53);
      break;
    case 'sakura_chime':
      ['F#5', 'A5', 'E6', 'D6', 'A5', 'D5'].forEach((note, i) => {
        const at = start + [0, 0.13, 0.28, 0.51, 0.79, 1.12][i];
        bell(pan(mix, (i - 2.5) * 0.17), at, pitch(note), 0.079, 1.15);
      });
      break;
    case 'shutter':
      // Mirror up, curtain travel, then the lower snap of the mirror return.
      sweep(mix, noise, start, 4600, 820, 0.39, 0.057, 0.001);
      tone(mix, 'triangle', start, 586, 0.146, 0.035, 0.002, 0.021, 0.046, 253);
      sweep(mix, noise, start + 0.041, 716, 2190, 0.16, 0.084);
      sweep(mix, noise, start + 0.117, 3480, 398, 0.36, 0.08, 0.002);
      tone(mix, 'triangle', start + 0.119, 363, 0.134, 0.054, 0.002, 0.033, 0.054, 193);
      break;
  }
}

// Keep only the latest music request across autoplay restrictions. UI sounds
// are one-shots: old clicks should never arrive in a burst after a gesture.
export class SoundEngine {
  #ctx = null;
  #mixer = null;
  #wanted = null;
  #track = null;
  #timer = null;
  #muted = false;
  #volume = 0.8;
  #voiceEnabled = true;
  #voiceMap = null;
  #voiceTextIndex = null;
  #voiceMapPromise = null;
  #voiceEl = null;
  #voiceToken = 0;
  #lastVoiceReq = null;
  #ducked = false;

  constructor() {
    try {
      if (typeof localStorage !== 'undefined') {
        const saved = localStorage.getItem('tokimeki_voice_enabled');
        if (saved === '0') this.#voiceEnabled = false;
      }
    } catch { /* ignore */ }
  }

  async loadVoiceMap() {
    if (this.#voiceMap) return this.#voiceMap;
    if (this.#voiceMapPromise) return this.#voiceMapPromise;
    if (typeof fetch !== 'function' || typeof window === 'undefined') return null;
    this.#voiceMapPromise = fetch('./assets/voices/voice_map.json')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data !== 'object') return null;
        this.#voiceMap = data;
        const idx = Object.create(null);
        for (const [k, fname] of Object.entries(data)) {
          const p1 = k.indexOf('|');
          const p2 = p1 >= 0 ? k.indexOf('|', p1 + 1) : -1;
          if (p1 > 0 && p2 > p1) {
            const cid = k.slice(0, p1);
            const txt = k.slice(p2 + 1);
            const fk = `${cid}|${txt}`;
            if (!idx[fk]) idx[fk] = fname;
          }
        }
        this.#voiceTextIndex = idx;
        return data;
      })
      .catch(() => null);
    return this.#voiceMapPromise;
  }

  #lookupVoiceFile(charId, expr, text, playerName) {
    if (!this.#voiceMap || !charId || !text) return null;
    const candidates = [text];
    if (playerName && text.includes(playerName)) {
      candidates.push(text.split(playerName).join('{player}'));
    }
    const e = expr || 'normal';
    for (const t of candidates) {
      const exact = this.#voiceMap[`${charId}|${e}|${t}`];
      if (exact) return exact;
      const norm = this.#voiceMap[`${charId}|normal|${t}`];
      if (norm) return norm;
      const any = this.#voiceTextIndex?.[`${charId}|${t}`];
      if (any) return any;
    }
    return null;
  }

  #setDuck(ducked) {
    this.#ducked = Boolean(ducked);
    if (!this.#mixer?.music || !this.#ctx || this.#ctx.state !== 'running') return;
    const target = this.#ducked ? 0.34 : 1.0;
    this.#mixer.music.gain.setTargetAtTime(target, this.#ctx.currentTime, 0.08);
  }

  stopVoice() {
    this.#voiceToken += 1;
    if (this.#voiceEl) {
      try {
        this.#voiceEl.onended = null;
        this.#voiceEl.onerror = null;
        this.#voiceEl.pause();
        this.#voiceEl.currentTime = 0;
      } catch { /* ignore */ }
      this.#voiceEl = null;
    }
    try {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    } catch { /* ignore */ }
    this.#setDuck(false);
  }

  playVoice(req) {
    this.stopVoice();
    if (!req || typeof req !== 'object') {
      this.#lastVoiceReq = null;
      return false;
    }
    const charId = req.charId || (req.speaker === '电话里的声音' ? 'haruka' : null);
    const text = typeof req.text === 'string' ? req.text.trim() : '';
    if (!charId || !text) {
      this.#lastVoiceReq = null;
      return false;
    }
    this.#lastVoiceReq = { charId, expr: req.expr || 'normal', text, playerName: req.playerName || '' };
    if (!this.#voiceEnabled || this.#muted || this.#volume === 0 || typeof Audio === 'undefined') {
      return false;
    }
    const token = ++this.#voiceToken;
    const startWithMap = () => {
      if (token !== this.#voiceToken || !this.#voiceEnabled || this.#muted) return;
      const fname = this.#lookupVoiceFile(charId, req.expr, text, req.playerName);
      if (fname) {
        try {
          const el = new Audio(`./assets/voices/${fname}`);
          el.volume = Math.max(0, Math.min(1, this.#volume * 1.08));
          this.#voiceEl = el;
          this.#setDuck(true);
          el.onended = () => {
            if (token === this.#voiceToken) {
              this.#voiceEl = null;
              this.#setDuck(false);
            }
          };
          el.onerror = () => {
            if (token === this.#voiceToken) {
              this.#voiceEl = null;
              this.#setDuck(false);
            }
          };
          const p = el.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => {
              if (token === this.#voiceToken) this.#setDuck(false);
            });
          }
        } catch {
          this.#setDuck(false);
        }
      } else {
        this.#speakFallback(charId, text, token);
      }
    };
    if (this.#voiceMap) {
      startWithMap();
    } else {
      this.loadVoiceMap().then(startWithMap);
    }
    return true;
  }

  #speakFallback(charId, text, token) {
    try {
      if (typeof window === 'undefined' || !window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
      if (token !== this.#voiceToken || !this.#voiceEnabled || this.#muted) return;
      const cleaned = text.replace(/^[“"「『]+|[”"」』]+$/g, '').replace(/（[^）]{1,18}）/g, '').trim();
      if (!cleaned) return;
      const u = new SpeechSynthesisUtterance(cleaned);
      u.lang = 'zh-CN';
      u.volume = Math.max(0, Math.min(1, this.#volume));
      u.pitch = charId === 'kenta' ? 0.92 : (charId === 'haruka' ? 1.18 : 1.06);
      u.rate = charId === 'kanade' || charId === 'yukari' ? 0.92 : 1.0;
      const voices = window.speechSynthesis.getVoices?.() || [];
      const zh = voices.find((v) => /zh[-_](CN|TW)/i.test(v.lang));
      if (zh) u.voice = zh;
      this.#setDuck(true);
      u.onend = () => { if (token === this.#voiceToken) this.#setDuck(false); };
      u.onerror = () => { if (token === this.#voiceToken) this.#setDuck(false); };
      window.speechSynthesis.speak(u);
    } catch {
      this.#setDuck(false);
    }
  }

  replayLastVoice() {
    if (!this.#lastVoiceReq) return false;
    return this.playVoice(this.#lastVoiceReq);
  }

  hasLastVoice() {
    return Boolean(this.#lastVoiceReq);
  }

  setVoiceEnabled(enabled) {
    this.#voiceEnabled = Boolean(enabled);
    if (!this.#voiceEnabled) this.stopVoice();
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('tokimeki_voice_enabled', this.#voiceEnabled ? '1' : '0');
      }
    } catch { /* ignore */ }
  }

  isVoiceEnabled() {
    return this.#voiceEnabled;
  }

  toggleVoice() {
    this.setVoiceEnabled(!this.#voiceEnabled);
    return this.#voiceEnabled;
  }

  async unlock() {
    this.loadVoiceMap();
    // close() can resolve before its statechange event reaches the page.
    if (this.#ctx?.state === 'closed') this.#sync();
    if (!this.#ctx) {
      const host = typeof window === 'undefined' ? globalThis : window;
      const Context = host.AudioContext || host.webkitAudioContext;
      if (!Context) return;

      let ctx;
      try {
        ctx = new Context();
        this.#mixer = createMixer(ctx, this.#muted ? 0 : this.#volume);
      } catch {
        // A browser can expose the constructor but refuse an audio device.
        try { await ctx?.close?.(); } catch { /* Already unavailable. */ }
        return;
      }
      this.#ctx = ctx;
      ctx.onstatechange = () => {
        if (ctx === this.#ctx) this.#sync();
      };
    }

    if (this.#ctx.state !== 'running') {
      try {
        await this.#ctx.resume();
      } catch {
        // Leave the pending song in place for the next user gesture.
        return;
      }
    }
    this.#sync();
  }

  playBGM(trackId) {
    if (typeof trackId !== 'string' || !Object.prototype.hasOwnProperty.call(SONGS, trackId)) return;
    this.#wanted = trackId;
    this.#sync();
  }

  stopBGM() {
    this.#wanted = null;
    this.#sync();
  }

  #sync() {
    if (!this.#ctx) return;
    const running = this.#ctx.state === 'running';
    const now = this.#ctx.currentTime;
    const changing = this.#track && this.#track.id !== this.#wanted;
    if (!running || changing) {
      clearTimeout(this.#timer);
      this.#timer = null;
    }
    if (this.#ctx.state === 'closed') {
      this.#ctx.onstatechange = null;
      this.#ctx = null;
      this.#mixer = null;
      this.#track = null;
      return;
    }
    if (changing) {
      // Finite notes already scheduled on the retiring bus end on their own.
      // No new measures will be queued there, even on a rapid second change.
      if (running) this.#track.bus.gain.setTargetAtTime(0, now, 0.32);
      else this.#track.bus.disconnect();
      this.#track = null;
    }
    if (!running || !this.#wanted) return;

    if (!this.#track) {
      const bus = gainNode(this.#mixer.music, 0);
      bus.gain.setTargetAtTime(1, now, changing ? 0.32 : 0.035);
      this.#track = {
        id: this.#wanted, bar: 0, next: now + 0.025, bus,
        left: pan(bus, -0.24), right: pan(bus, 0.31), lead: pan(bus, 0.08),
      };
    }
    if (this.#timer === null) this.#schedule();
  }

  #schedule() {
    this.#timer = null;
    if (this.#ctx.state !== 'running' || !this.#track) return;
    const now = this.#ctx.currentTime;
    const track = this.#track;
    // Timers only refill the queue. Normal timer jitter never moves a note,
    // and a throttled tab resumes on a bar line instead of playing catch-up.
    const lookahead = 1.4;
    track.next = Math.max(track.next, now + 0.018);
    while (track.next <= now + lookahead) playBar(track, this.#mixer);
    const delay = Math.max(0.04, track.next - now - lookahead);
    this.#timer = setTimeout(() => this.#schedule(), delay * 1000);
  }

  playSFX(sfxId) {
    if (this.#muted || this.#volume === 0 || this.#ctx?.state !== 'running') return;
    playEffect(this.#mixer, sfxId);
  }

  setMuted(muted) {
    this.#muted = Boolean(muted);
    if (this.#muted) this.stopVoice();
    this.#updateVolume();
  }

  isMuted() {
    return this.#muted;
  }

  toggleMute() {
    this.setMuted(!this.#muted);
    return this.#muted;
  }

  setVolume(vol) {
    if (!Number.isFinite(vol)) return;
    this.#volume = Math.max(0, Math.min(1, vol));
    this.#updateVolume();
  }

  #updateVolume() {
    const target = this.#muted ? 0 : this.#volume;
    this.#mixer?.master.gain.setTargetAtTime(target, this.#ctx.currentTime, 0.012);
  }
}

export const audio = new SoundEngine();
