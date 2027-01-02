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
  'F#7':   'F#2 E3 A#3 C#4 F#4',
  G7:      'G2 F3 B3 D4 G4',

  // Open fifths and suspended seconds keep every string in the same five-note scale.
  Dopen:   'D2 A3 D4 E4 F#4',
  Bopen:   'B1 F#3 A3 B3 D4',
  Eopen:   'E2 A3 B3 D4 E4',
  Aopen:   'A1 E3 A3 B3 E4',
  'F#open':'F#2 F#3 A3 B3 E4',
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
  theme_shion: {
    bpm: 103, bars: [
      'Fmaj9  A4 - C5 F5 - E5',
      'C/E    D5 C5 G4 - - .',
      'Dm7    F4 - A4 D5 - C5',
      'Am/C   B4 A4 E4 - . A4',
      'Bbmaj9 Bb4 - D5 F5 - A5',
      'F/A    G5 - F5 C5 - A4',
      'Gm7    G4 Bb4 D5 - C5 Bb4',
      'C7     G4 - - . C5 E5',

      'F69    F5 - A5 - G5 F5',
      'A7/C#  E5 - C#5 A4 - C#5',
      'Dm7    D5 - F5 E5 D5 A4',
      'C7     Bb4 - G4 E4 - .',
      'Bbmaj9 . D4 F4 C5 - Bb4',
      'Bbm6   Db5 - G4 - F4 G4',
      'F/C    A4 - F4 - - .',
      'C7sus  G4 - . C4 F4 G4',
    ],
  },
  theme_hina: {
    bpm: 119, swing: 0.54, bars: [
      'C6     E5 . E5 D5 C5 - . G4',
      'F69    A4 C5 . A4 - G4 F4 .',
      'C/E    G4 . G4 E4 D4 - C4 E4',
      'G13    D4 - . G4 B4 D5 . .',
      'Am7    E5 . E5 G5 E5 - . C5',
      'Dm7    D5 F5 . D5 - C5 A4 .',
      'G13    B4 D5 . B4 A4 G4 . E4',
      'C6     C4 - G4 . C5 - . .',

      'Fmaj9  . A4 - C5 . E5 G5 -',
      'Em7    . G4 - B4 . D5 G5 -',
      'Dm11   F5 E5 D5 . A4 D5 - C5',
      'G7sus  G4 - . . G4 A4 B4 D5',
      'C6     E5 . E5 D5 C5 - . E4',
      'F69    F4 A4 . D5 - C5 A4 .',
      'C/G    G4 C5 E5 - G5 . E5 -',
      'G13    D5 . B4 . G4 - . .',
    ],
  },
  theme_kanade: {
    bpm: 63, bars: [
      'Cm9    G3 - - - Eb3 D3',
      'Abmaj9 C3 - - . Eb3 G3',
      'Fm7    Ab3 - - G3 Eb3 -',
      'Bb7    F3 - - - . .',
      'Ebmaj9 Bb3 - - - G3 F3',
      'Cm9    Eb3 - G3 - - Bb3',
      'Abmaj9 C4 - - Bb3 G3 -',
      'G7sus  D3 - - - - .',

      'Fm7    . C3 F3 Ab3 - C4',
      'Eb/G   Bb3 - G3 - Eb3 -',
      'Abmaj9 . Eb3 Ab3 C4 - Eb4',
      'Bb7    D4 - - C4 Bb3 -',
      'Cm9    G3 - - - Eb3 D3',
      'Fm7    C3 - Ab3 - G3 F3',
      'G7     B2 - D3 - - .',
      'Cm9    C3 - - - . .',
    ],
  },
  theme_reina: {
    bpm: 112, swing: 0.525, bars: [
      'Dmaj9  . . A4 C#5 - F#5 . E5',
      'C#7    E#5 - . C#5 . B4 G#4 .',
      'F#m7   . . E4 G#4 - A4 C#5 .',
      'A/E    B4 - . A4 . E4 - .',
      'Dmaj9  . F#4 A4 . C#5 - A4 D5',
      'C#m7   . G#4 B4 . E5 - C#5 B4',
      'Bm9    A4 - . F#4 - B4 D5 F#5',
      'E9     . E5 - . B4 . G#4 .',

      'A6     C#5 - . E5 . F#5 - E5',
      'E/G#   B4 - G#4 . . B4 E5 B4',
      'F#m7   A4 . C#5 . F#5 - . E5',
      'Em7    D5 B4 . G4 - . E4 G4',
      'Dmaj9  . . A4 C#5 - F#5 . A5',
      'Dm6    F5 - E5 D5 - B4 . A4',
      'C#m7   G#4 B4 . C#5 - . B4 .',
      'F#7    A#4 - . F#4 . C#5 E5 .',
    ],
  },
  theme_akira: {
    bpm: 142, bars: [
      'Em9    E5 B4 . F#5 . G5 B4 .',
      'A7     E5 A4 . C#5 . A4 . .',
      'Em9    G5 B4 . E5 . F#5 D5 B4',
      'B7     F#4 . D#5 . B4 - . B3',
      'Cmaj9  E4 G4 . D5 . E5 C5 .',
      'D7     F#4 A4 . E5 . F#5 C5 .',
      'Em7    B4 E5 G5 . B4 E5 G5 .',
      'B7     F#5 . . D#5 B4 . . .',

      'Am9    C5 . A4 B4 . E5 - .',
      'D7     C5 . A4 F#4 . D5 - .',
      'G6     B4 D5 . G5 E5 . D5 B4',
      'B7     A4 . F#4 . D#4 . B3 .',
      'Em9    E5 B4 . F#5 . G5 B4 .',
      'A7     E5 A4 . C#5 E5 . A5 .',
      'Cmaj9  G5 E5 . C5 B4 G4 . E4',
      'B7     D#4 . F#4 B4 . . B4 .',
    ],
  },
  theme_yukari: {
    bpm: 72, bars: [
      'Dopen  . . A4 - B4 A4 D5 -',
      'Bopen  F#5 - - - . . E5 D5',
      'Eopen  B4 - E5 - . B4 - .',
      'Aopen  A4 - - - - . . .',
      'Dopen  . . D4 - E4 D4 A4 -',
      'F#open B4 - - A4 F#4 - . .',
      'Eopen  E4 - A4 B4 D5 - E5 -',
      'Aopen  A4 - - - . . . .',

      'Bopen  D5 - F#5 A5 - - F#5 E5',
      'F#open F#5 - - . A4 - B4 -',
      'Eopen  E5 - B4 - A4 B4 E5 -',
      'Dopen  D5 - - - - . . .',
      'Bopen  . . A4 - B4 A4 D5 -',
      'Eopen  E5 - - B4 . A4 F#4 -',
      'Aopen  E4 - A4 - - . E4 F#4',
      'Dopen  D4 - - - . . . .',
    ],
  },
  theme_natsuki: {
    bpm: 151, bars: [
      'A6     A4 - E5 E5 - C#5 B4 A4',
      'D6     F#4 A4 D5 - . A4 B4 .',
      'E9     G#4 - E5 E5 - B4 G#4 E4',
      'A6     F#4 A4 C#5 - . . C#5 D5',
      'F#m7   E5 - F#5 A5 - F#5 E5 C#5',
      'Dmaj9  D5 - F#5 E5 - D5 A4 F#4',
      'Bm7    B4 D5 . F#5 - E5 D5 B4',
      'E9     E5 - - . E4 . E4 .',

      'D6     F#4 A4 . F#5 - E5 D5 -',
      'A/C#   C#5 E5 . A5 - E5 C#5 -',
      'Bm7    B4 D5 . F#5 - D5 B4 -',
      'E9     G#4 - B4 - E5 - G#5 -',
      'A6     A5 - E5 E5 - C#5 B4 A4',
      'D6     F#4 A4 D5 - F#5 . E5 .',
      'A/E    C#5 - B4 A4 - E4 F#4 A4',
      'E9     B4 - . G#4 E4 - . .',
    ],
  },
  theme_haruka: {
    bpm: 66, bars: [
      'G6     . D5 - B4 - .',
      'G/B    . A4 B4 G4 - -',
      'Cmaj9  . E4 - G4 - B4',
      'Cm6    A4 - - - . .',
      'G/D    . D5 - B4 - .',
      'B7     . A4 B4 F#4 - -',
      'Em7    G4 - . E4 - F#4',
      'Cmaj9  E4 - - - . .',

      'Am9    . E4 G4 B4 - C5',
      'D7     A4 - . F#4 A4 D5',
      'Bm7    F#5 - - E5 D5 -',
      'Em7    B4 - - . . .',
      'Cmaj9  . D5 - B4 - .',
      'Cm6    . A4 C5 Eb5 - D5',
      'G6     B4 - G4 - - .',
      'D7sus  . . . A4 - .',
    ],
  },
  theme_kenta: {
    bpm: 126, swing: 0.625, bars: [
      'G6     G4 . B4 D5 . B4 G4 .',
      'E7     G#4 . B4 E5 . . D5 .',
      'Am7    C5 A4 . E4 A4 . C5 .',
      'D7     D5 - A4 . . . D4 .',
      'G6     G4 . B4 D5 . B4 G4 .',
      'B7     F#4 . A4 D#5 . . B4 .',
      'Em7    E5 B4 . G4 E4 . G4 B4',
      'G6     D5 . . . . G4 A4 B4',

      'Cmaj9  C5 . G4 . E5 - . E4',
      'Cm6    Eb5 . C5 . A4 - . G4',
      'G/B    D5 B4 G4 . D5 B4 G4 .',
      'E7     G#4 B4 E5 . . . B4 .',
      'Am7    C5 . A4 E4 . G4 A4 C5',
      'D7     F#5 . D5 . A4 . F#4 .',
      'G6     G4 B4 D5 . G5 - . .',
      'D7     . . D4 . F#4 A4 D5 .',
    ],
  },
  night_phone: {
    bpm: 79, swing: 0.56, bars: [
      'Abmaj9 . . G4 - . C5 - -',
      'G7     . . F4 - . B4 - .',
      'Cm9    Eb4 - G4 - D5 - - C5',
      'Bb/D   Bb4 - - - . F4 - .',
      'Ebmaj9 . . G4 - . Bb4 - -',
      'C7b9   . . G4 - . Db5 - C5',
      'Fm7    Ab4 - - G4 F4 - Eb4 -',
      'Bb7    D4 - - . . . F4 -',

      'Ebmaj9 Bb4 D5 - G5 - F5 - D5',
      'G7     B4 - - . . D5 - F5',
      'Cm9    Eb5 - D5 - C5 - . G4',
      'Eb/Bb  Bb4 - - - . . . .',
      'Abmaj9 . . G4 - . C5 - -',
      'Fm7    . . Ab4 - . Eb5 - C5',
      'G7sus  D5 - C5 - G4 - F4 -',
      'G7     B3 - - - . . . .',
    ],
  },
  epilogue_2027: {
    bpm: 92, bars: [
      // The title's opening phrase reappears over the subdominant, now in four.
      'Gmaj9  . F#4 A4 E5 - D5 - .',
      'D/F#   A4 - - . F#4 A4 C#5 -',
      'Em9    B4 - G4 - . B4 E5 F#5',
      'A7sus  E5 - - D5 - - . A4',
      'F#m7   C#5 - E5 - . A4 C#5 E5',
      'B7     F#5 - - D#5 - B4 A4 -',
      'Em9    G4 - B4 - D5 F#5 - E5',
      'A7     C#5 - - - . A4 B4 C#5',

      'Dmaj9  D5 - A4 F#4 - . A4 D5',
      'A/C#   E5 - A4 E4 - . A4 C#5',
      'Bm9    F#5 - E5 D5 - C#5 B4 -',
      'D/A    A4 - - - . D4 F#4 A4',
      'Gmaj9  B4 - D5 A5 - F#5 E5 -',
      'Gm6    G5 - D5 Bb4 - G4 A4 -',
      'D/F#   F#4 A4 D5 - F#5 - E5 D5',
      'B7     D#5 - - B4 - . F#4 B4',

      'Em9    E5 - G5 - F#5 E5 D5 -',
      'A7     C#5 - A4 - . E5 G5 -',
      'F#m7   A5 - - F#5 - E5 C#5 A4',
      'Bm9    B4 - D5 - F#5 - . .',
      'Gmaj9  . F#4 A4 E5 - D5 - B4',
      'A7sus  A4 - . B4 D5 E5 - G5',
      'D6     F#5 - E5 D5 - - - .',
      'Dmaj9  . . . A4 - F#4 E4 -',
    ],
  },
  reunion_warm: {
    bpm: 86, swing: 0.55, bars: [
      'F69    C4 F4 A4 - . G4 F4 -',
      'F/A    . A4 C5 - . A4 G4 -',
      'Bbmaj9 F4 - G4 A4 - D5 C5 -',
      'C7sus  G4 - - . F4 D4 C4 -',
      'Dm7    D4 F4 A4 - . D5 E5 -',
      'Am/C   . C5 E5 - . C5 A4 -',
      'Bbmaj9 D5 - C5 A4 - G4 F4 -',
      'C7     E4 - - . C4 D4 E4 -',

      'Bbmaj9 F4 A4 C5 D5 - - A4 -',
      'F/A    G4 - A4 C5 - - F4 -',
      'Gm7    G4 Bb4 D5 F5 - - D5 -',
      'C7     C5 - Bb4 G4 - - C4 -',
      'Dm7    D4 F4 A4 - . G4 F4 -',
      'Bbm6   . G4 Bb4 - . Db5 Bb4 -',
      'F/C    A4 - G4 F4 - - . C4',
      'C7sus  D4 - . G4 - F4 - .',
    ],
  },
  ending_credits: {
    bpm: 121, bars: [
      'G6     D4 G4 B4 D5 - - B4 G4',
      'D/F#   E5 - D5 - A4 - . D4',
      'Em7    G4 B4 D5 E5 - - D5 B4',
      'Bm7    F#5 - D5 - B4 - . .',
      'Cmaj9  E5 - . D5 B4 G4 E4 G4',
      'G/B    D5 - . B4 G4 D4 G4 B4',
      'Am9    C5 - G4 - E5 - D5 C5',
      'D7     A4 - - . D4 E4 F#4 A4',

      'Em7    B4 - . B4 E5 F#5 G5 -',
      'B7     F#5 - . D#5 B4 - F#4 -',
      'Cmaj9  E4 - . G4 C5 D5 E5 -',
      'G/D    D5 - . G4 B4 - D5 -',
      'Am7    E5 - G5 - . E5 D5 C5',
      'Bm7    F#5 - A5 - . F#5 D5 B4',
      'Cmaj9  E5 D5 B4 G4 A4 B4 C5 E5',
      'D7sus  D5 - - - . . D5 -',

      'G6     D4 G4 B4 D5 - - B4 G4',
      'D/F#   A5 - G5 F#5 D5 - . A4',
      'Em7    G4 B4 D5 E5 - - D5 B4',
      'G/D    G5 - D5 - B4 - . .',
      'Cmaj9  E5 - B4 C5 D5 - G5 -',
      'Cm6    Eb5 - C5 A4 G4 - C5 -',
      'G6     B4 D5 G5 - - - . D5',
      'D7     A4 - F#4 - . . . .',
    ],
  },
};

export const BGM_CATALOG = [
  ['title', '星樱回忆', '三年の約束 · 扉页的花瓣', 'core'],
  ['spring', '新学期的风', '桜の並木道 · 制服与春风', 'core'],
  ['summer', '汽水蓝的天空', 'ラムネ日和 · 海边午后', 'core'],
  ['autumn', '红叶书签', '帰り道 · 秋日慢板', 'core'],
  ['winter', '初雪八音盒', '粉雪の朝 · 冬日摇篮曲', 'core'],
  ['date', '周日的两张票', '待ち合わせ · 轻摇摆', 'core'],
  ['confession', '树下的答复', '伝えたい言葉 · 告白', 'core'],
  ['battle', '海岸线警报', '波止場の決闘 · 吉他疾奏', 'core'],
  ['festival', '彩旗下的舞台', '晴れ舞台 · 校园进行曲', 'core'],
  ['theme_shion', '紫藤圆舞曲', '藤の花 · 钢琴与弦乐', 'heroine', 'shion'],
  ['theme_hina', '向阳的便当盒', 'ひだまり · 木吉他与马林巴', 'heroine', 'hina'],
  ['theme_kanade', '翻页的间隙', '栞の向こう · 大提琴与竖琴', 'heroine', 'kanade'],
  ['theme_reina', '霓虹转角', '渋谷 17:40 · City Pop', 'heroine', 'reina'],
  ['theme_akira', '一克星屑', '放課後の実験 · 电子木琴', 'heroine', 'akira'],
  ['theme_yukari', '竹影茶室', '風鈴の庭 · 筝与笛', 'heroine', 'yukari'],
  ['theme_natsuki', '追浪少女', '水しぶき · 冲浪吉他', 'heroine', 'natsuki'],
  ['theme_haruka', '没寄出的信', '遠い約束 · 钢琴与八音盒', 'heroine', 'haruka'],
  ['theme_kenta', '健太的妙计', '親友登場！· 口哨与铜管', 'era', 'kenta'],
  ['night_phone', '路灯下的电话亭', 'もしもし · 黄昏电钢琴', 'era'],
  ['epilogue_2027', '三十年后的樱花', '再び、あの場所で · 2027', 'era'],
  ['reunion_warm', '老朋友的长桌', 'おかえり · 木吉他重逢', 'era'],
  ['ending_credits', '明天也要见面', 'また明日 · Staff Roll', 'era'],
].map(([id, title, subtitle, category, characterId = null]) =>
  ({ id, title, subtitle, category, bpm: SONGS[id].bpm, characterId }));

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

  // Duck dry music and both returns together. A lowpass's gain parameter
  // would be ignored, so the voice engine addresses a separate gain stage.
  const music = gainNode(mix, 1);
  const input = ctx.createBiquadFilter();
  input.type = 'lowpass';
  input.frequency.value = 5600;
  input.Q.value = -2;
  input.connect(music);
  if (ctx.createDelay) {
    for (const [seconds, position] of [[0.168, -0.68], [0.246, 0.68]]) {
      const echo = ctx.createDelay();
      echo.delayTime.value = seconds;
      input.connect(echo);
      echo.connect(gainNode(pan(music, position), 0.058));
    }
  }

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
    input.connect(room);
    room.connect(gainNode(music, 0.19));
  }

  // The long-lived body and the short metallic attack have separate envelopes.
  const wave = (...partials) => ctx.createPeriodicWave(
    new Float32Array(partials.length + 1), new Float32Array([0, ...partials])
  );
  return {
    master, music, input, mix, noise,
    rhodes: wave(1, 0.21, 0.085, 0.025, 0.018),
    piano: wave(1, 0.42, 0.22, 0.092, 0.05, 0.025, 0.018),
    nylon: wave(1, 0.51, 0.075, 0.13, 0.043, 0.018),
    steel: wave(1, 0.54, 0.32, 0.08, 0.21, 0.15, 0.085, 0.07),
    koto: wave(1, 0.28, 0.43, 0.38, 0.11, 0.19, 0.04, 0.07, 0.05),
    flute: wave(1, 0.14, 0.055, 0.016),
    sax: wave(1, 0.86, 0.47, 0.32, 0.16, 0.08, 0.04),
    cello: wave(1, 0.68, 0.81, 0.43, 0.25, 0.36, 0.12, 0.18, 0.08),
    pulse: wave(1, 0.33, 0.025, 0.19, 0.133, 0.01, 0.092),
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
  tone(out, 'sine', at + 0.01, hz * 2.008, level * 0.094 * soft, length, 0.01, 0.32, 0.51);
}

function keys(out, mixer, at, hz, level, length, felt = false) {
  tone(out, felt ? mixer.piano : mixer.rhodes, at, hz, level, length,
    felt ? 0.007 : 0.014, felt ? 0.95 : 1.25, 0.42);
  tone(out, 'sine', at, hz * (felt ? 2.004 : 3.01), level * 0.16,
    Math.min(length, 0.32), 0.005, 0.105, 0.15);
  if (!felt) tone(out, 'sine', at + 0.009, hz * 0.997, level * 0.29, length, 0.036, 1.1, 0.52);
}

function pluck(out, wave, at, hz, level, length, bend = 1) {
  tone(out, wave, at, hz, level, length, 0.004, 0.46, 0.29, hz * bend);
  tone(out, 'triangle', at, hz * 2.012, level * 0.24, 0.065, 0.002, 0.031, 0.05);
}

// A short scoop into pitch and delayed finger vibrato leave quick notes clean.
function solo(out, mixer, voice, at, hz, level, length) {
  const osc = out.context.createOscillator();
  osc.setPeriodicWave(mixer[voice]);
  const bow = voice === 'cello';
  osc.frequency.setValueAtTime(hz * (voice === 'sax' ? 0.968 : 0.988), at);
  osc.frequency.linearRampToValueAtTime(hz, at + 0.055);
  for (let t = 0.19; t < length; t += 0.025) {
    const vibrato = Math.min(1, (t - 0.19) * 4) * Math.sin((t - 0.19) * 33);
    osc.frequency.linearRampToValueAtTime(hz * (1 + vibrato * 0.006), at + t);
  }
  envelope(out, osc, at, level, length, bow ? 0.11 : 0.034, 3.8, bow ? 0.49 : 0.24);
  if (!bow) sweep(out, mixer.noise, at, 2400, 4300, level * 0.12, 0.09, 0.024);
}

function fmBass(out, at, hz, level, length, funk) {
  const ctx = out.context;
  const carrier = ctx.createOscillator();
  carrier.frequency.value = hz;
  const mod = ctx.createOscillator();
  mod.frequency.value = hz * 2;
  const depth = ctx.createGain();
  depth.gain.setValueAtTime(hz * (funk ? 2.3 : 1.1), at);
  depth.gain.exponentialRampToValueAtTime(hz * 0.23, at + 0.14);
  mod.connect(depth);
  depth.connect(carrier.frequency);
  mod.start(at);
  mod.stop(at + length + 0.23);
  envelope(out, carrier, at, level, length, funk ? 0.005 : 0.014, 1.45, 0.18);
  tone(out, 'triangle', at, hz * 2, level * 0.35, length, 0.009, 0.36, 0.15);
}

// The middle phrase often passes the tune to a second player.
function melody(track, mixer, bridge, i, at, hz, touch, length, step) {
  const { id, left, right, lead } = track;
  const piano = (level = 0.16) => keys(lead, mixer, at, hz, touch * level, length, true);
  const box = (level, octave = 1) => bell(right, at, hz * octave, touch * level, length);
  const wind = (voice, level) => solo(lead, mixer, voice, at, hz, touch * level, length);
  const mallet = (wood, level) => {
    tone(lead, 'sine', at, hz, touch * level, length, 0.003, wood ? 0.115 : 0.25, 0.19);
    tone(lead, 'sine', at, hz * (wood ? 3.03 : 4.01), touch * 0.047, 0.08, 0.001, 0.026, 0.05);
  };
  switch (id) {
    case 'title':
      keys(lead, mixer, at, hz, touch * 0.107, length, bridge);
      box(bridge ? 0.035 : 0.075);
      break;
    case 'spring':
      wind('flute', 0.115);
      if (i % 2 === 0) box(0.058);
      break;
    case 'summer':
      if (bridge) wind('sax', 0.145);
      else keys(lead, mixer, at, hz, touch * 0.133, length);
      break;
    case 'autumn':
      if (bridge) wind('cello', 0.14);
      else piano();
      break;
    case 'winter':
      box(0.145);
      piano(0.048);
      break;
    case 'date':
      wind('sax', 0.157);
      if (bridge) piano(0.046);
      break;
    case 'confession':
      piano();
      box(0.026);
      break;
    case 'battle':
      tone(lead, mixer.drive, at, hz, touch * 0.124, length, 0.005, 1.2, 0.085);
      tone(left, 'triangle', at, hz * 0.996, touch * 0.051, length, 0.01, 1, 0.09);
      tone(right, mixer.drive, at + step, hz, touch * 0.03, length, 0.012, 0.5, 0.12);
      break;
    case 'festival':
      tone(lead, mixer.brass, at, hz, touch * 0.15, length * 0.79, 0.025, 0.66, 0.105);
      if (i % 2 === 0) box(0.083, 2);
      break;
    case 'theme_shion':
      piano(0.18);
      if (bridge && i === 0) pianoOctave();
      break;
    case 'theme_hina':
      if (bridge) pluck(lead, mixer.nylon, at, hz, touch * 0.165, length);
      else mallet(false, 0.146);
      break;
    case 'theme_kanade':
      wind('cello', 0.145);
      break;
    case 'theme_reina':
      if (bridge) wind('sax', 0.164);
      else keys(lead, mixer, at, hz, touch * 0.147, length);
      break;
    case 'theme_akira':
      mallet(true, 0.127);
      tone(right, mixer.pulse, at, hz, touch * 0.07, length * 0.68, 0.006, 0.13, 0.09);
      break;
    case 'theme_yukari':
      wind('flute', 0.13);
      if (i === 0) pluck(left, mixer.koto, at, hz / 2, touch * 0.074, length);
      break;
    case 'theme_natsuki':
      pluck(lead, mixer.steel, at, hz, touch * 0.151, length, length > step ? 1.017 : 1);
      pluck(right, mixer.steel, at + 0.085, hz * 1.004, touch * 0.051, length);
      break;
    case 'theme_haruka':
      if (bridge) piano(0.124);
      box(bridge ? 0.039 : 0.134, bridge ? 2 : 1);
      break;
    case 'theme_kenta':
      if (bridge || i >= 5) {
        tone(lead, 'sine', at, hz * 1.94, touch * 0.091, length, 0.019, 0.48, 0.09, hz * 2);
      } else tone(lead, mixer.brass, at, hz, touch * 0.164, length * 0.62, 0.021, 0.25, 0.11);
      break;
    case 'night_phone':
      keys(lead, mixer, at, hz, touch * 0.133, length);
      keys(right, mixer, at + 1.5 * step, hz, touch * 0.034, length);
      break;
    case 'epilogue_2027':
      piano(0.173);
      if (bridge || track.bar >= 16) pianoOctave();
      if (track.bar >= 20) box(0.044);
      break;
    case 'reunion_warm':
      pluck(lead, mixer.nylon, at, hz, touch * 0.17, length);
      if (bridge) wind('flute', 0.068);
      break;
    case 'ending_credits':
      if (bridge) wind('sax', 0.155);
      else {
        piano(0.123);
        wind('flute', 0.068);
      }
      if (track.bar >= 16 && i % 2 === 0) box(0.051, 2);
      break;
  }
  function pianoOctave() {
    keys(right, mixer, at + 0.013, hz / 2, touch * 0.058, length, true);
  }
}

// Schedule a whole measure in one pass. The same clock drives the melody,
// broken chords, bass and brushes, including the late eighths of the stroll.
function playBar(track, mixer) {
  const { id, bar, next, bus, left, right } = track;
  const song = SONGS[id];
  const [symbol, ...line] = song.bars[bar].split(/\s+/);
  const [root, ...chord] = VOICINGS[symbol].split(' ').map(pitch);
  const bridge = bar >= 8 && bar < 16;
  const cadence = bar % 8 === 7;
  const ballad = id === 'confession' || id === 'autumn';
  const step = (30 / song.bpm) * (ballad && cadence ? 1.045 : 1);
  const swing = (song.swing ?? 0.5) * 2 - 1;
  const time = i => next + (i + (1 - Math.abs(1 - i % 2)) * swing) * step;
  const dynamics = [0.91, 0.84, 0.98, 0.84, 1, 0.94, 0.89, 0.77][bar % 8]
    * (bridge ? 1.08 : 1);

  for (let i = 0; i < line.length; i++) {
    if (line[i] === '.' || line[i] === '-') continue;
    let end = i + 1;
    while (line[end] === '-') end++;
    const hz = pitch(line[i]);
    const at = time(i) + (i % 2 ? 0.013 : 0.006);
    const length = (time(end) - time(i)) * (id === 'date' ? 0.62 : 0.9);
    const touch = dynamics * (i % 2 ? 0.88 : 1) * (end > i + 1 ? 1 : 0.92);
    melody(track, mixer, bridge, i, at, hz, touch, length, step);
  }

  // Parts below use eighth-note positions and lengths, with key and string
  // indices referring to the close voicing above the bass.
  function bass(i, beats, hz = root, touch = 1) {
    const at = time(i);
    const level = 0.091 * touch * dynamics;
    fmBass(bus, at, hz, level, step * beats, id === 'theme_reina' || id === 'battle');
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
  function pad(level) {
    for (const hz of chord) {
      tone(left, mixer.strings, next, hz * 0.997, level * dynamics, (line.length - 0.4) * step, 0.45, 8, 1.42);
      tone(right, mixer.strings, next, hz * 1.003, level * dynamics, (line.length - 0.4) * step, 0.52, 8, 1.42);
    }
  }
  function strum(i, touch, wave = mixer.nylon) {
    chord.forEach((hz, n) => pluck(right, wave, time(i) + (i % 2 ? 3 - n : n) * 0.009,
      hz, 0.053 * touch * dynamics, step * (i % 2 ? 0.64 : 1.4)));
  }
  function beat(touch) {
    thump(0, touch * 1.36);
    thump(4, touch);
    for (const i of [1, 3, 5, 7]) brush(i, 0.48 * touch, 0.072);
    for (const i of cadence ? [2, 5.5, 6, 7] : [2, 6]) {
      brush(i, 1.17 * touch, 0.16);
      tone(bus, 'triangle', time(i), 211, 0.047 * touch, 0.087, 0.002, 0.046, 0.07, 143);
    }
  }
  switch (id) {
    case 'theme_shion':
      // Left-hand leap, then two lighter upstrokes of the waltz.
      keys(left, mixer, next, root * 2, 0.116 * dynamics, step * 2, true);
      for (const i of [2, 4]) {
        if (cadence && i === 4) continue;
        chord.slice(1).forEach((hz, n) =>
          keys(left, mixer, time(i) + n * 0.014, hz, (i === 2 ? 0.052 : 0.037) * dynamics, step * 1.36, true));
      }
      pad(bridge ? 0.022 : 0.014);
      break;

    case 'theme_hina':
      bass(0, 2.4);
      bass(4, 1.6, passing);
      for (const i of alternate ? [0, 2, 3, 5, 7] : [0, 2, 5, 6]) strum(i, i % 2 ? 0.54 : 0.83);
      if (bridge) bell(right, time(6), chord[3] * 2, 0.042, step);
      beat(0.65);
      break;

    case 'theme_kanade':
      // Leave the low register open for the cello. The harp crosses the octave.
      (alternate ? [1, 3, 2, 0] : [0, 2, 3, 1]).forEach((n, i) =>
        pluck(left, mixer.nylon, time(i + 1), chord[n] * (i === 3 ? 2 : 1), 0.055 * dynamics, step * 3));
      if (alternate) bell(right, time(4), chord[bridge ? 2 : 3] * 2, 0.053, 1.2);
      if (cadence) bell(right, time(5), chord[1] * 2, 0.036, 1.4);
      break;

    case 'theme_reina':
      bass(0, 1.36, root, 1.35);
      bass(1.5, 0.41, root * 2, 0.81);
      bass(3, 0.7, passing);
      bass(4, 0.52, root);
      bass(5.5, 0.9, root * 2);
      if (!cadence) bass(7, 0.54, passing, 0.82);
      comp(0, 1.24, 0.72);
      comp(2.5, 0.65, 0.94);
      comp(5, 1.2, 0.71);
      for (const i of [1, 4.5, 7]) strum(i, 0.46, mixer.steel);
      beat(1.06);
      thump(3, 0.92);
      if (bridge) pad(0.011);
      break;

    case 'theme_akira':
      for (const i of [0, 3, 6]) bass(i, 0.82, i === 3 ? root * 2 : root);
      (alternate ? [3, 2, 0, 1, 3, 0, 2, 1] : [0, 2, 1, 3, 2, 0, 3, 1]).forEach((n, i) => {
        tone(i % 2 ? right : left, mixer.pulse, time(i), chord[n] * (i === 3 ? 2 : 1),
          0.061 * dynamics, step * 0.56, 0.005, 0.11, 0.057);
      });
      thump(0);
      thump(3);
      brush(4, 1.19);
      if (alternate) brush(7, 0.79, 0.058);
      break;

    case 'theme_yukari':
      pluck(left, mixer.koto, next, root * 2, 0.103, step * 4);
      for (const i of alternate ? [2, 5, 6] : [1, 3, 6, 7]) {
        pluck(right, mixer.koto, time(i), chord[(i + bar) % 4], 0.064 * dynamics, step * 2, i === 6 ? 1.025 : 1);
      }
      if (bar % 4 === 3) {
        for (const [i, n] of [[3, 1], [3.5, 3], [4, 2], [6, 0]]) {
          bell(n % 2 ? left : right, time(i), chord[n] * 4, 0.041, 1.37);
        }
        sweep(left, mixer.noise, time(2), 600, 3200, 0.034, 0.81, 0.45);
      }
      break;

    case 'theme_natsuki':
      for (const i of [0, 2, 4, 6]) bass(i, 1.62, i === 4 ? passing : root);
      for (const i of [1, 3, 5, 7]) strum(i, 0.65, mixer.steel);
      beat(1.35);
      thump(5);
      if (bar % 4 === 0) sweep(left, mixer.noise, next, 8100, 3800, 0.113, 0.44);
      break;

    case 'theme_haruka':
      keys(left, mixer, next, root * 2, 0.085, step * 5, true);
      for (const i of cadence ? [2] : [2, 3, 4]) {
        keys(left, mixer, time(i), chord[alternate ? 5 - i : i - 2], 0.052 * dynamics, step * 2.7, true);
      }
      if (cadence) bell(right, time(5), chord[2] * 2, 0.037, 1.2);
      break;

    case 'theme_kenta':
      for (const i of [0, 4]) {
        bass(i, 1.25, i ? passing : root);
        for (const hz of chord.slice(0, 3)) {
          tone(left, mixer.brass, time(i + 2), hz, 0.041, step * 0.56, 0.014, 0.19, 0.1);
        }
        brush(i + 1, 0.36, 0.062);
        brush(i + 2, 0.76);
      }
      if (alternate) bass(7, 0.6, chord[1] / 2);
      break;

    case 'night_phone':
      bass(0, 4.2, root, 0.81);
      comp(1, 2.8, 0.63);
      comp(4, 3.6, 0.58);
      if (alternate) key(7, 2, 1.8, 0.57);
      if (bridge) pad(0.012);
      brush(2, 0.35, 0.27);
      brush(6, 0.48, 0.34);
      break;

    case 'epilogue_2027':
      bass(0, 3.3);
      if (bar >= 4) bass(4, 2.65, passing);
      if (bridge) bass(7, 0.78, root * 2, 0.69);
      comp(0, 3.9, 0.71);
      key(3, 3, 2);
      comp(5, 2.6, 0.69);
      if (bar >= 2) pad(bar >= 16 ? 0.024 : 0.016);
      if (bar >= 6 && bar < 22) beat(bridge ? 0.91 : 0.63);
      if (bar >= 16 && bar < 22) {
        solo(left, mixer, 'cello', next, chord[0], 0.058, step * 3.8);
        solo(left, mixer, 'cello', time(4), chord[2], 0.051, step * 3.8);
      }
      if (bar === 23) bell(right, time(2), pitch('D5'), 0.062, 1.28);
      break;

    case 'reunion_warm':
      bass(0, 3.4, root, 0.75);
      bass(4, 2.6, passing, 0.74);
      [0, 2, 3, 1, 0, 3, 2, 1].forEach((n, i) =>
        pluck(left, mixer.nylon, time(i), chord[n], 0.062 * dynamics, step * 2.6));
      strum(2, 0.48);
      strum(6, 0.38);
      brush(2, 0.55, 0.19);
      brush(6, 0.46, 0.21);
      if (bridge) pad(0.01);
      break;

    case 'ending_credits':
      bass(0, 2.4);
      bass(3, 0.87, root * 2);
      bass(4, 2.5, passing);
      bass(7, 0.8, root);
      comp(0, 2.1, 0.74);
      comp(3, 1.6, 0.71);
      comp(6, 1.5, 0.64);
      strum(1, 0.54);
      strum(5, 0.63);
      if (bar >= 4) pad(bar >= 16 ? 0.018 : 0.011);
      beat(1.08);
      if (bar >= 16) thump(3);
      break;

    case 'battle':
      if (bridge) pad(0.012);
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
      strum(3, 0.67);
      strum(7, 0.58);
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
      if (bar >= 4) pad(bridge ? 0.017 : 0.011);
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
      strum(1, 0.63);
      strum(5, 0.56);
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
      if (bar >= 4) pad(0.012);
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
      pad(0.011);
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
    case 'pillow_whoosh':
      sweep(pan(mix, -0.4), noise, start, 340, 2100, 0.36, 0.15, 0.11);
      sweep(pan(mix, 0.36), noise, start + 0.105, 1900, 280, 0.28, 0.21, 0.032);
      break;
    case 'pillow_bonk':
      sweep(mix, noise, start, 1300, 165, 0.43, 0.16);
      tone(mix, 'triangle', start, 260, 0.19, 0.135, 0.005, 0.088, 0.09, 74);
      tone(mix, 'sine', start + 0.069, 141, 0.09, 0.11, 0.005, 0.054, 0.09, 220);
      break;
    case 'teacher_alert':
      for (const offset of [0, 0.23]) {
        tone(mix, mixer.brass, start + offset, 523, 0.13, 0.151, 0.009, 0.44, 0.05, 784);
        tone(mix, 'sine', start + offset, 392, 0.091, 0.151, 0.008, 0.41, 0.05, 587);
      }
      break;
    case 'laser':
      tone(mix, 'triangle', start, 1590, 0.056, 0.091, 0.003, 0.039, 0.046, 410);
      break;
    case 'bell_pickup':
      bell(mix, start, 880, 0.115, 0.27);
      bell(mix, start + 0.067, 1320, 0.13, 0.44);
      break;
    case 'note_perfect':
      sweep(mix, noise, start, 5900, 2900, 0.126, 0.051, 0.001);
      tone(mix, 'sine', start, 1174.66, 0.076, 0.079, 0.002, 0.048, 0.072);
      tone(mix, 'sine', start, 1760, 0.043, 0.055, 0.002, 0.034, 0.055);
      break;
    case 'note_miss':
      tone(mix, mixer.pulse, start, 179, 0.093, 0.12, 0.003, 0.089, 0.055, 92);
      break;
    case 'splash':
      sweep(mix, noise, start, 690, 4600, 0.27, 0.2, 0.041);
      for (let i = 0; i < 5; i++) {
        const hz = 290 + (i * 173) % 420;
        tone(mix, 'sine', start + i * 0.041, hz, 0.07, 0.057, 0.008, 0.038, 0.063, hz * 2);
      }
      break;
    case 'poi_tear':
      for (let i = 0; i < 7; i++) {
        sweep(mix, noise, start + i * 0.029, 6200 - i * 540, 880, 0.32, 0.054, 0.001);
      }
      tone(mix, 'triangle', start + 0.15, 360, 0.114, 0.214, 0.004, 0.121, 0.11, 81);
      break;
    case 'koi_catch':
      [587.33, 880, 1174.66, 1479.98].forEach((hz, i) =>
        bell(pan(mix, (i - 1.5) * 0.25), start + i * 0.063, hz, 0.115, 0.55));
      sweep(mix, noise, start, 380, 4800, 0.17, 0.3, 0.075);
      break;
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
    case 'bump':
      // Tactile hallway collision thump + soft cloth/paper rustle.
      tone(mix, 'sine', start, 152, 0.28, 0.16, 0.003, 0.09, 0.12, 48);
      tone(mix, 'triangle', start + 0.008, 228, 0.16, 0.08, 0.002, 0.05, 0.08, 72);
      sweep(pan(mix, -0.18), noise, start, 1450, 260, 0.32, 0.14, 0.004);
      sweep(pan(mix, 0.22), noise, start + 0.075, 2900, 920, 0.14, 0.13, 0.015);
      break;
    case 'book_drop':
      // Soft floor thump followed by fluttering scattered pages.
      tone(mix, 'sine', start, 138, 0.21, 0.12, 0.003, 0.07, 0.09, 54);
      sweep(pan(mix, -0.22), noise, start + 0.01, 2100, 420, 0.24, 0.09, 0.005);
      sweep(pan(mix, 0.15), noise, start + 0.11, 3600, 1200, 0.14, 0.09, 0.008);
      sweep(pan(mix, -0.08), noise, start + 0.19, 3100, 980, 0.11, 0.1, 0.01);
      break;
    case 'footsteps_run':
      // Hurried light school-corridor footsteps pattering away.
      [0, 0.11, 0.22, 0.33, 0.45, 0.58].forEach((dt, i) => {
        const vol = 0.15 * Math.pow(0.84, i);
        const p = pan(mix, -0.3 + i * 0.13);
        tone(p, 'triangle', start + dt, 260 - i * 8, vol, 0.036, 0.002, 0.024, 0.03, 120);
        sweep(p, noise, start + dt, 2400, 720, vol * 1.1, 0.042, 0.002);
      });
      break;
    case 'door_knock':
      // Three crisp hollow wooden door knocks.
      [0, 0.16, 0.32].forEach((dt, i) => {
        const p = pan(mix, -0.08 + i * 0.05);
        tone(p, 'triangle', start + dt, 290 + i * 12, 0.18, 0.055, 0.002, 0.038, 0.045, 132);
        sweep(p, noise, start + dt, 1800, 480, 0.18, 0.038, 0.002);
      });
      break;
    case 'phone_hangup':
      // 90s corded handset clack + brief soft disconnect tone.
      tone(mix, 'triangle', start, 420, 0.17, 0.045, 0.002, 0.03, 0.04, 165);
      sweep(mix, noise, start, 3200, 760, 0.24, 0.045, 0.002);
      tone(mix, 'sine', start + 0.14, 440, 0.055, 0.14, 0.005, 0.02, 0.04);
      tone(mix, 'sine', start + 0.36, 440, 0.042, 0.14, 0.005, 0.02, 0.04);
      break;
    case 'bell_chime':
      // Classic Japanese school Westminster chime (E5-C5-D5-G4).
      [
        ['E5', 0], ['C5', 0.34], ['D5', 0.68], ['G4', 1.02],
      ].forEach(([note, dt], i) => {
        bell(pan(mix, (i - 1.5) * 0.14), start + dt, pitch(note), 0.082, i === 3 ? 0.95 : 0.42);
      });
      break;
    case 'splash_soft':
      // Gentle seaside / poolside water splash.
      sweep(pan(mix, -0.2), noise, start, 900, 4200, 0.18, 0.22, 0.03);
      sweep(pan(mix, 0.24), noise, start + 0.06, 3600, 720, 0.2, 0.26, 0.05);
      break;
  }
}

// Keep only the latest music request across autoplay restrictions. UI sounds
// are one-shots: old clicks should never arrive in a burst after a gesture.
export class SoundEngine {
  BGM_CATALOG = BGM_CATALOG;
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

  #lookupVoiceFile(charId, expr, text, playerName, nickname) {
    if (!this.#voiceMap || !charId || !text) return null;
    const candidates = [text];
    if (nickname && text.includes(nickname)) {
      candidates.push(text.split(nickname).join('{nick}'));
    }
    if (playerName && text.includes(playerName)) {
      candidates.push(text.split(playerName).join('{player}'));
      candidates.push(text.split(playerName).join('{nick}'));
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
    const isPlayerSpeaker = !req.charId && (req.speaker === '{player}' || (req.playerName && req.speaker === req.playerName));
    const charId = req.charId || ((req.speaker === '电话里的声音' || req.speaker === '考拉发夹的女生' || req.speaker === '雾岛 晴香') ? 'haruka' : (isPlayerSpeaker ? 'player' : null));
    const text = typeof req.text === 'string' ? req.text.trim() : '';
    if (!charId || !text) {
      this.#lastVoiceReq = null;
      return false;
    }
    this.#lastVoiceReq = { charId, expr: req.expr || 'normal', text, playerName: req.playerName || '', nickname: req.nickname || '' };
    if (!this.#voiceEnabled || this.#muted || this.#volume === 0 || typeof Audio === 'undefined') {
      return false;
    }
    const token = ++this.#voiceToken;
    const startWithMap = () => {
      if (token !== this.#voiceToken || !this.#voiceEnabled || this.#muted) return;
      const fname = this.#lookupVoiceFile(charId, req.expr, text, req.playerName, req.nickname);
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

  getCurrentTrack() {
    return this.#wanted;
  }

  // The stage chart follows the audio clock even if rendering drops a frame.
  getTrackTime() {
    if (!this.#track || this.#ctx.state !== 'running') return null;
    return this.#ctx.currentTime - this.#track.start - (this.#ctx.outputLatency || 0);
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

    // A voice can end while the audio device is suspended. Reconcile the
    // music level when we (re)start filling the queue.
    if (this.#timer === null) this.#setDuck(this.#ducked);
    if (!this.#track) {
      const bus = gainNode(this.#mixer.input, 0);
      bus.gain.setTargetAtTime(1, now, changing ? 0.32 : 0.035);
      this.#track = {
        id: this.#wanted, bar: 0, start: now + 0.025, next: now + 0.025, bus,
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
    const slip = Math.max(0, now + 0.018 - track.next);
    track.start += slip;
    track.next += slip;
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
