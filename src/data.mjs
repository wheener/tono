/**
 * Guitar chords, piano chords, soprano recorder fingerings (baroque & german),
 * and starter song library (public domain melodies + copyright-safe pop chord progressions).
 */

export const GUITAR_CHORDS = {
  C: { frets: [-1, 3, 2, 0, 1, 0], fingers: [0, 3, 2, 0, 1, 0] },
  D: { frets: [-1, -1, 0, 2, 3, 2], fingers: [0, 0, 0, 1, 3, 2] },
  E: { frets: [0, 2, 2, 1, 0, 0], fingers: [0, 2, 3, 1, 0, 0] },
  F: { frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
  G: { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3] },
  A: { frets: [-1, 0, 2, 2, 2, 0], fingers: [0, 0, 1, 2, 3, 0] },
  B: { frets: [-1, 2, 4, 4, 4, 2], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 2, from: 1, to: 5 } },
  Bb: { frets: [-1, 1, 3, 3, 3, 1], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 1, from: 1, to: 5 } },
  Eb: { frets: [-1, -1, 1, 3, 4, 3], fingers: [0, 0, 1, 2, 4, 3] },
  Ab: { frets: [4, 6, 6, 5, 4, 4], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 4, from: 0, to: 5 } },
  'F#': { frets: [2, 4, 4, 3, 2, 2], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 2, from: 0, to: 5 } },
  'C#': { frets: [-1, 4, 6, 6, 6, 4], fingers: [0, 1, 2, 3, 4, 1], barre: { fret: 4, from: 1, to: 5 } },
  'G#': { frets: [4, 6, 6, 5, 4, 4], fingers: [1, 3, 4, 2, 1, 1], barre: { fret: 4, from: 0, to: 5 } },

  Am: { frets: [-1, 0, 2, 2, 1, 0], fingers: [0, 0, 2, 3, 1, 0] },
  Dm: { frets: [-1, -1, 0, 2, 3, 1], fingers: [0, 0, 0, 2, 3, 1] },
  Em: { frets: [0, 2, 2, 0, 0, 0], fingers: [0, 2, 3, 0, 0, 0] },
  Bm: { frets: [-1, 2, 4, 4, 3, 2], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 2, from: 1, to: 5 } },
  Fm: { frets: [1, 3, 3, 1, 1, 1], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
  Cm: { frets: [-1, 3, 5, 5, 4, 3], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 3, from: 1, to: 5 } },
  Gm: { frets: [3, 5, 5, 3, 3, 3], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 3, from: 0, to: 5 } },
  'F#m': { frets: [2, 4, 4, 2, 2, 2], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 2, from: 0, to: 5 } },
  'C#m': { frets: [-1, 4, 6, 6, 5, 4], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 4, from: 1, to: 5 } },
  'G#m': { frets: [4, 6, 6, 4, 4, 4], fingers: [1, 3, 4, 1, 1, 1], barre: { fret: 4, from: 0, to: 5 } },
  Bbm: { frets: [-1, 1, 3, 3, 2, 1], fingers: [0, 1, 3, 4, 2, 1], barre: { fret: 1, from: 1, to: 5 } },
  Ebm: { frets: [-1, -1, 1, 3, 4, 2], fingers: [0, 0, 1, 3, 4, 2] },

  C7: { frets: [-1, 3, 2, 3, 1, 0], fingers: [0, 3, 2, 4, 1, 0] },
  D7: { frets: [-1, -1, 0, 2, 1, 2], fingers: [0, 0, 0, 2, 1, 3] },
  E7: { frets: [0, 2, 0, 1, 0, 0], fingers: [0, 2, 0, 1, 0, 0] },
  F7: { frets: [1, 3, 1, 2, 1, 1], fingers: [1, 3, 1, 2, 1, 1], barre: { fret: 1, from: 0, to: 5 } },
  G7: { frets: [3, 2, 0, 0, 0, 1], fingers: [3, 2, 0, 0, 0, 1] },
  A7: { frets: [-1, 0, 2, 0, 2, 0], fingers: [0, 0, 2, 0, 3, 0] },
  B7: { frets: [-1, 2, 1, 2, 0, 2], fingers: [0, 2, 1, 3, 0, 4] },
  Bb7: { frets: [-1, 1, 3, 1, 3, 1], fingers: [0, 1, 3, 1, 4, 1], barre: { fret: 1, from: 1, to: 5 } },
  Eb7: { frets: [-1, -1, 1, 3, 2, 3], fingers: [0, 0, 1, 3, 2, 4] },
  Ab7: { frets: [4, 6, 4, 5, 4, 4], fingers: [1, 3, 1, 2, 1, 1], barre: { fret: 4, from: 0, to: 5 } },
  'F#7': { frets: [2, 4, 2, 3, 2, 2], fingers: [1, 3, 1, 2, 1, 1], barre: { fret: 2, from: 0, to: 5 } },
  'C#7': { frets: [-1, 4, 6, 4, 6, 4], fingers: [0, 1, 3, 1, 4, 1], barre: { fret: 4, from: 1, to: 5 } },
  'G#7': { frets: [4, 6, 4, 5, 4, 4], fingers: [1, 3, 1, 2, 1, 1], barre: { fret: 4, from: 0, to: 5 } },

  Cmaj7: { frets: [-1, 3, 2, 0, 0, 0], fingers: [0, 3, 2, 0, 0, 0] },
  Fmaj7: { frets: [-1, -1, 3, 2, 1, 0], fingers: [0, 0, 3, 2, 1, 0] },
  G6: { frets: [3, 2, 0, 0, 0, 0], fingers: [2, 1, 0, 0, 0, 0] }
};

/**
 * Semitone offsets from C4 (0..23 across two octaves).
 */
export const PIANO_CHORDS = {
  C: [0, 4, 7],
  'C#': [1, 5, 8],
  D: [2, 6, 9],
  Eb: [3, 7, 10],
  E: [4, 8, 11],
  F: [5, 9, 12],
  'F#': [6, 10, 13],
  G: [7, 11, 14],
  'G#': [8, 12, 15],
  Ab: [8, 12, 15],
  A: [9, 13, 16],
  Bb: [10, 14, 17],
  B: [11, 15, 18],

  Cm: [0, 3, 7],
  'C#m': [1, 4, 8],
  Dm: [2, 5, 9],
  Ebm: [3, 6, 10],
  Em: [4, 7, 11],
  Fm: [5, 8, 12],
  'F#m': [6, 9, 13],
  Gm: [7, 10, 14],
  'G#m': [8, 11, 15],
  Am: [9, 12, 16],
  Bbm: [10, 13, 17],
  Bm: [11, 14, 18],

  C7: [0, 4, 7, 10],
  'C#7': [1, 5, 8, 11],
  D7: [2, 6, 9, 12],
  Eb7: [3, 7, 10, 13],
  E7: [4, 8, 11, 14],
  F7: [5, 9, 12, 15],
  'F#7': [6, 10, 13, 16],
  G7: [7, 11, 14, 17],
  'G#7': [8, 12, 15, 18],
  Ab7: [8, 12, 15, 18],
  A7: [9, 13, 16, 19],
  Bb7: [10, 14, 17, 20],
  B7: [11, 15, 18, 21],

  Cmaj7: [0, 4, 7, 11],
  Fmaj7: [5, 9, 12, 16],
  G6: [7, 11, 14, 16]
};

/**
 * Soprano recorder fingerings keyed by written treble-clef pitch (C4..G5).
 * Array format: [thumb, hole1, hole2, hole3, hole4, hole5, hole6, hole7]
 * 1 = closed, 0 = open, 0.5 = half-closed (thumb pinch or double-hole half).
 */
export const RECORDER_FINGERINGS = {
  C4:  { baroque: [1, 1, 1, 1, 1, 1, 1, 1], german: [1, 1, 1, 1, 1, 1, 1, 1] },
  'C#4': { baroque: [1, 1, 1, 1, 1, 1, 1, 0.5], german: [1, 1, 1, 1, 1, 1, 1, 0.5] },
  D4:  { baroque: [1, 1, 1, 1, 1, 1, 1, 0], german: [1, 1, 1, 1, 1, 1, 1, 0] },
  Eb4: { baroque: [1, 1, 1, 1, 1, 1, 0.5, 0], german: [1, 1, 1, 1, 1, 1, 0.5, 0] },
  E4:  { baroque: [1, 1, 1, 1, 1, 1, 0, 0], german: [1, 1, 1, 1, 1, 1, 0, 0] },
  F4:  { baroque: [1, 1, 1, 1, 1, 0, 1, 1], german: [1, 1, 1, 1, 1, 0, 0, 0] },
  'F#4': { baroque: [1, 1, 1, 1, 0, 1, 1, 0], german: [1, 1, 1, 1, 0, 1, 1, 1] },
  G4:  { baroque: [1, 1, 1, 1, 0, 0, 0, 0], german: [1, 1, 1, 1, 0, 0, 0, 0] },
  'G#4': { baroque: [1, 1, 1, 0, 1, 1, 0.5, 0], german: [1, 1, 1, 0, 1, 1, 0.5, 0] },
  A4:  { baroque: [1, 1, 1, 0, 0, 0, 0, 0], german: [1, 1, 1, 0, 0, 0, 0, 0] },
  Bb4: { baroque: [1, 1, 0, 1, 1, 0, 0, 0], german: [1, 1, 0, 1, 1, 0, 0, 0] },
  B4:  { baroque: [1, 1, 0, 0, 0, 0, 0, 0], german: [1, 1, 0, 0, 0, 0, 0, 0] },
  C5:  { baroque: [1, 0, 1, 0, 0, 0, 0, 0], german: [1, 0, 1, 0, 0, 0, 0, 0] },
  'C#5': { baroque: [0, 1, 1, 0, 0, 0, 0, 0], german: [0, 1, 1, 0, 0, 0, 0, 0] },
  D5:  { baroque: [0, 0, 1, 0, 0, 0, 0, 0], german: [0, 0, 1, 0, 0, 0, 0, 0] },
  Eb5: { baroque: [0, 0, 1, 1, 1, 1, 1, 0], german: [0, 0, 1, 1, 1, 1, 1, 0] },
  E5:  { baroque: [0.5, 1, 1, 1, 1, 1, 0, 0], german: [0.5, 1, 1, 1, 1, 1, 0, 0] },
  F5:  { baroque: [0.5, 1, 1, 1, 1, 0, 1, 0], german: [0.5, 1, 1, 1, 1, 0, 0, 0] },
  'F#5': { baroque: [0.5, 1, 1, 1, 0, 1, 0, 0], german: [0.5, 1, 1, 1, 0, 1, 0, 0] },
  G5:  { baroque: [0.5, 1, 1, 1, 0, 0, 0, 0], german: [0.5, 1, 1, 1, 0, 0, 0, 0] }
};

export const SONGS = [
  {
    id: 'alle-meine-entchen',
    title: 'Alle meine Entchen',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Alle meine Entchen
M:4/4
L:1/4
K:C
"C" C D E F | "G" G2 G2 | "F" A A A A | "C" G4 |
w:Al-le mei-ne Ent-chen schwim-men auf dem See,
"F" A A A A | "C" G4 | "G" F F F F | "C" E2 E2 | "G" D D D D | "C" C4 |
w:schwim-men auf dem See, Köpf-chen in das Was-ser, Schwänz-chen in die Höh!`
  },
  {
    id: 'haenschen-klein',
    title: 'Hänschen klein',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 116,
    abc: `T:Hänschen klein
M:4/4
L:1/4
K:C
"C" G E E2 | "G" F D D2 | "C" C D E F | "G" G G G2 |
w:Häns-chen klein ging al-lein in die wei-te Welt hi-nein,
"C" G E E2 | "G" F D D2 | "C" C E G G | "C" C4 |
w:Stock und Hut steht ihm gut, ist gar wohl-ge-mut.`
  },
  {
    id: 'bruder-jakob',
    title: 'Bruder Jakob',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Bruder Jakob
M:4/4
L:1/4
K:F
"F" F G A F | "F" F G A F | "F" A B c2 | "F" A B c2 |
w:Bru-der Ja-kob, Bru-der Ja-kob, schläfst du noch, schläfst du noch?
"C7" c/2 d/2 c/2 B/2 "F" A F | "C7" c/2 d/2 c/2 B/2 "F" A F | "F" F "C7" C "F" F2 | "F" F "C7" C "F" F2 |
w:Hörst du nicht die Glo-cken, hörst du nicht die Glo-cken, ding dang dong, ding dang dong.`
  },
  {
    id: 'fuchs-du-hast-die-gans-gestohlen',
    title: 'Fuchs, du hast die Gans gestohlen',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 116,
    abc: `T:Fuchs, du hast die Gans gestohlen
M:4/4
L:1/4
K:C
"C" C D E F | "G" G G G G | "F" A F c A | "C" G4 |
w:Fuchs, du hast die Gans ge-stoh-len, gib sie wie-der her!
"F" A F c A | "C" G4 | "G" G F F F | "C" F E E E | "G" E D E D | "C" C4 |
w:Gib sie wie-der her! Sonst wird dich der Jä-ger ho-len mit dem Schieß-ge-wehr!`
  },
  {
    id: 'kommt-ein-vogel-geflogen',
    title: 'Kommt ein Vogel geflogen',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 108,
    abc: `T:Kommt ein Vogel geflogen
M:3/4
L:1/4
K:F
"F" F A c | "F" c A "C7" B | G2 G | "C7" A B G | "F" A G F |
w:Kommt ein Vo-gel ge-flo-gen, setzt sich nie-der auf mein Fuß,
"Bb" d d d | "F" c A F | "C7" G2 G | "C7" B G E | "F" F A F |
w:hat ein Brief-lein im Schna-bel, von der Mut-ter ei-nen Gruß.`
  },
  {
    id: 'backe-backe-kuchen',
    title: 'Backe, backe Kuchen',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Backe, backe Kuchen
M:2/4
L:1/4
K:C
"C" G E | G E | "G" F D | "C" C D | E F | "G" G G | "C" E2 |
w:Ba-cke, ba-cke Ku-chen, der Bä-cker hat ge-ru-fen!
"F" A A | "C" G G | "G" F F | "C" E E | "G" D D | G F | "G" E D | "C" C C |
w:Wer will gu-ten Ku-chen ba-cken, der muss ha-ben sie-ben Sa-chen.`
  },
  {
    id: 'happy-birthday',
    title: 'Happy Birthday',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 104,
    abc: `T:Happy Birthday
M:3/4
L:1/4
K:G
"G" D/2 D/2 | E D G | "D" F2 D/2 D/2 | E D A | "G" G2 D/2 D/2 |
w:Hap-py Birth-day to you, hap-py Birth-day to you, hap-py
"G" d B G | "C" F E c/2 c/2 | "G" B G "D" A | "G" G2 |
w:Birth-day lie-bes Kind, hap-py Birth-day to you!`
  },
  {
    id: 'oh-tannenbaum',
    title: 'Oh Tannenbaum',
    artist: 'Traditionell',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 100,
    abc: `T:Oh Tannenbaum
M:3/4
L:1/4
K:G
"G" D | G3/4 G/4 G A | B3/4 B/4 B B | "D7" A B c | F A "G" G |
w:O Tan-nen-baum, o Tan-nen-baum, wie treu sind dei-ne Blät-ter!
"G" d/2 d/2 | B e d/2 d/2 | "C" c c c/2 c/2 | "D7" A d c/2 c/2 | "G" B B2 |
w:Du grünst nicht nur zur Som-mers-zeit, nein, auch im Win-ter, wenn es schneit.`
  },
  {
    id: 'stille-nacht',
    title: 'Stille Nacht',
    artist: 'Franz Xaver Gruber',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 84,
    abc: `T:Stille Nacht
M:3/4
L:1/4
K:C
"C" G3/2 A/2 G | E3 | "C" G3/2 A/2 G | E3 |
w:Stil-le Nacht, * hei-li-ge Nacht! *
"G" d2 d | B3 | "C" c2 c | G3 |
w:Al-les schläft, ein-sam wacht
"F" A2 A | "C" c3/2 B/2 A | G3/2 A/2 G | E3 |
w:nur das trau-te hoch-hei-li-ge Paar.
"G" d2 d | f3/2 d/2 B | "C" c3 | e3 | "G" c G E | G3/2 F/2 D | "C" C3 |
w:Hol-der Kna-be im lock'-gen * Haar, schlaf in himm-li-scher * Ruh!`
  },
  {
    id: 'alle-jahre-wieder',
    title: 'Alle Jahre wieder',
    artist: 'Traditionell',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 100,
    abc: `T:Alle Jahre wieder
M:4/4
L:1/4
K:C
"C" G3/2 A/2 G F | "C" E2 G2 | "G" F E D E | "C" C4 |
w:Al-le Jah-re wie-der kommt das Chris-tus-kind
"C" E F G A | "G" G2 F2 | "C" E G F D | "C" C4 |
w:auf die Er-de nie-der, wo wir Men-schen sind.`
  },
  {
    id: 'ihr-kinderlein-kommet',
    title: 'Ihr Kinderlein, kommet',
    artist: 'Traditionell',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 96,
    abc: `T:Ihr Kinderlein, kommet
M:2/4
L:1/4
K:F
"F" c/2 | c/2 A/2 c | c/2 A/2 c | "C7" B/2 G/2 B | "F" A3/2 c/2 |
w:Ihr Kin-der-lein, kom-met, oh kom-met doch all! Zur
"F" c/2 A/2 c | c/2 A/2 c | "C7" B/2 G/2 E | "F" F3/2 |
w:Krip-pe her kom-met in Beth-le-hems Stall.`
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    artist: 'James Lord Pierpont',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 124,
    abc: `T:Jingle Bells
M:4/4
L:1/4
K:C
"C" E E E2 | E E E2 | E G C D | E4 |
w:Jin-gle bells, jin-gle bells, jin-gle all the way!
"F" F F F F | "C" F E E E/2 E/2 | "G" E D D E | D2 G2 |
w:Oh what fun it is to ride in a one-horse o-pen sleigh! Hey!
"C" E E E2 | E E E2 | E G C D | E4 |
w:Jin-gle bells, jin-gle bells, jin-gle all the way!
"F" F F F F | "C" F E E E/2 E/2 | "G" G G F D | "C" C4 |
w:Oh what fun it is to ride in a one-horse o-pen sleigh!`
  },
  {
    id: 'taylor-swift-shake-it-off',
    title: 'Shake It Off (Refrain-Motiv)',
    artist: 'Taylor Swift',
    category: 'Pop',
    type: 'abc',
    bpm: 148,
    infoNote: 'Test-Hinweis: Vereinfachtes Refrain-Motiv ohne Liedtext zum Testen aller Instrumente (Gitarre, Klavier, Blockflöte & Abspielen). Für eine Veröffentlichung wäre eine Musikverlags-Lizenz nötig.',
    infoNoteEn: 'Test note: Simplified chorus motif without lyrics to test all instruments (guitar, piano, recorder & playback). Publishing full copyrighted melodies requires a publisher license.',
    abc: `T:Shake It Off (Refrain-Motiv)
M:4/4
L:1/4
K:G
"Am" d d c B | A A G E | "C" d d c B | A G G E |
"G" d d c B | A G G E | "G" G B A G | G B A G |`
  },
  {
    id: 'kuckuck-kuckuck',
    title: 'Kuckuck, Kuckuck, ruft\'s aus dem Wald',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Kuckuck, Kuckuck, ruft's aus dem Wald
M:3/4
L:1/4
K:C
"C" G2 E | G2 E | "G" F D D | D2 z |
w:Ku-ckuck, Ku-ckuck, ruft's aus dem Wald!
"G" D E F | "C" E2 G | "G" D E F | "C" E2 G |
w:Las-set uns sin-gen, tan-zen und sprin-gen!
"C" G2 E | G2 E | "G" F D D | "C" C2 z |
w:Früh-ling, Früh-ling wird es nun bald!`
  },
  {
    id: 'summ-summ-summ',
    title: 'Summ, summ, summ',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Summ, summ, summ
M:2/4
L:1/4
K:C
"C" G F | E2 | "G" D E | F D | "C" C2 |
w:Summ, summ, summ, Bien-chen summ he-rum!
"C" E F | G E | "G" D E | F D | "C" E F | G E | "G" D E | F D |
w:Ei wir tun dir nichts zu Lei-de, flieg nur aus in Wald und Hei-de!
"C" G F | E2 | "G" D E | F D | "C" C2 |
w:Summ, summ, summ, Bien-chen summ he-rum!`
  },
  {
    id: 'schlaf-kindlein-schlaf',
    title: 'Schlaf, Kindlein, schlaf',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 92,
    abc: `T:Schlaf, Kindlein, schlaf
M:4/4
L:1/4
K:C
"C" E2 D D | C4 | "C" E E E D | "G" D2 "C" C2 |
w:Schlaf, Kind-lein, schlaf! Der Va-ter hüt' die Schaf.
"F" F F F F | "C" E E E E | "G" D D D D | "G" E D D "C" C |
w:Die Mut-ter schüt-telt's Bäu-me-lein, da fällt her-ab ein Träu-me-lein.
"C" E2 D D | C4 |
w:Schlaf, Kind-lein, schlaf!`
  },
  {
    id: 'laterne-laterne',
    title: 'Laterne, Laterne',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 108,
    abc: `T:Laterne, Laterne
M:2/4
L:1/4
K:C
"C" G G | E2 | "C" G G | E2 | "F" G A | "C" G E | "G" D2 | "C" C2 |
w:La-ter-ne, La-ter-ne, Son-ne, Mond und Ster-ne!`
  },
  {
    id: 'twinkle-twinkle-little-star',
    title: 'Twinkle, Twinkle, Little Star',
    artist: 'English Traditional',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 108,
    abc: `T:Twinkle, Twinkle, Little Star
M:4/4
L:1/4
K:C
"C" C C G G | "F" A A "C" G2 | "F" F F "C" E E | "G" D D "C" C2 |
w:Twin-kle, twin-kle, lit-tle star, how I won-der what you are!
"C" G G "F" F F | "C" E E "G" D2 | "C" G G "F" F F | "C" E E "G" D2 |
w:Up a-bove the world so high, like a dia-mond in the sky.
"C" C C G G | "F" A A "C" G2 | "F" F F "C" E E | "G" D D "C" C2 |
w:Twin-kle, twin-kle, lit-tle star, how I won-der what you are!`
  },
  {
    id: 'row-row-row-your-boat',
    title: 'Row, Row, Row Your Boat',
    artist: 'English Traditional',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Row, Row, Row Your Boat
M:4/4
L:1/4
K:C
"C" C2 C2 | C3/2 D/2 E2 | E3/2 D/2 E3/2 F/2 | G4 |
w:Row, row, row your boat gen-tly down the stream.
"C" c/2 c/2 c G/2 G/2 G | E/2 E/2 E C/2 C/2 C | "G" G3/2 F/2 E3/2 D/2 | "C" C4 |
w:Mer-ri-ly, mer-ri-ly, mer-ri-ly, mer-ri-ly, life is but a dream.`
  },
  {
    id: 'old-macdonald',
    title: 'Old MacDonald Had a Farm',
    artist: 'English Traditional',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 118,
    abc: `T:Old MacDonald Had a Farm
M:4/4
L:1/4
K:G
"G" G G G D | "C" E E "G" D2 | "G" B B "D" A A | "G" G4 |
w:Old Mac-Don-ald had a farm, E-I-E-I-O!
"G" D G G G | D E E D | "G" B B "D" A A | "G" G4 |
w:And on his farm he had a cow, E-I-E-I-O!`
  },
  {
    id: 'ode-an-die-freude',
    title: 'Ode an die Freude',
    artist: 'Ludwig van Beethoven',
    category: 'Klassiker',
    type: 'abc',
    bpm: 114,
    abc: `T:Ode an die Freude
M:4/4
L:1/4
K:C
"C" E E F G | "G" G F E D | "C" C C D E | "G" E3/2 D/2 D2 |
w:Freu-de, schö-ner Göt-ter-fun-ken, Toch-ter aus E-ly-si-um,
"C" E E F G | "G" G F E D | "C" C C D E | "G" D3/2 C/2 "C" C2 |
w:wir be-tre-ten feu-er-trun-ken, Himm-li-sche, dein Hei-lig-tum!`
  },
  {
    id: 'der-mond-ist-aufgegangen',
    title: 'Der Mond ist aufgegangen',
    artist: 'J. A. P. Schulz',
    category: 'Klassiker',
    type: 'abc',
    bpm: 88,
    abc: `T:Der Mond ist aufgegangen
M:4/4
L:1/4
K:G
"G" G | "C" A G c B | "D" A2 "G" G2 | "G" B B "C" c d | "D" B2 A2 |
w:Der Mond ist auf-ge-gan-gen, die gold-nen Stern-lein pran-gen
"G" G | "C" A G c B | "D" A2 "G" G2 | "G" B c d c | "D" B2 A2 | "G" G4 |
w:am Him-mel hell und klar, der Wald steht schwarz und schwei-get. *`
  },
  {
    id: 'muss-i-denn',
    title: 'Muss i denn zum Städtele hinaus',
    artist: 'Traditionell',
    category: 'Klassiker',
    type: 'abc',
    bpm: 108,
    abc: `T:Muss i denn zum Städtele hinaus
M:4/4
L:1/4
K:C
"C" C E G2 | "C" C E G2 | "F" A F "C" G E | "G" D2 D2 |
w:Muss i denn, muss i denn zum Städ-te-le hin-aus,
"G" D F A2 | "C" G E C2 | "G" D E F D | "C" C4 |
w:Städ-te-le hin-aus, und du, mein Schatz, bleibst hier!`
  },
  {
    id: 'amazing-grace',
    title: 'Amazing Grace',
    artist: 'Traditional',
    category: 'Klassiker',
    type: 'abc',
    bpm: 86,
    abc: `T:Amazing Grace
M:3/4
L:1/4
K:G
"G" D | G2 B/2 G/2 | B2 A | "C" G2 E | "G" D2 D | G2 B/2 G/2 | B2 A | "D" d3 |
w:A-ma-zing * grace how sweet the sound that saved a * wretch like me.
"G" d2 B | d2 B/2 G/2 | B2 A | "C" G2 E | "G" D2 D | G2 B/2 G/2 | "D" B2 A | "G" G3 |
w:I once was lost, * but now am found, was blind, but now * I * see.`
  },
  {
    id: 'oh-susanna',
    title: 'Oh! Susanna',
    artist: 'Stephen Foster',
    category: 'Klassiker',
    type: 'abc',
    bpm: 118,
    abc: `T:Oh! Susanna
M:4/4
L:1/4
K:C
"C" C/2 D/2 | E G G A | G E C D | E E D C | "G" D3 z/2 D/2 |
w:I came from A-la-ba-ma with my ban-jo on my knee, * I'm
"C" E G G A | G E C D | "G" E E D D | "C" C3 |
w:go-ing to Lou-i-si-a-na, my true love to see.
"F" F2 F2 | A2 A2 | "C" A G G E | "G" D3 C/2 D/2 |
w:Oh! Su-san-na, don't you cry for me, for I
"C" E G G A | G E C D | "G" E E D D | "C" C3 |
w:came from A-la-ba-ma with my ban-jo on my knee.`
  },
  {
    id: 'when-the-saints',
    title: 'When the Saints Go Marching In',
    artist: 'Traditional',
    category: 'Klassiker',
    type: 'abc',
    bpm: 124,
    abc: `T:When the Saints Go Marching In
M:4/4
L:1/4
K:C
"C" C E F | G4 | z C E F | G4 | z C E F | G2 E2 | C2 E2 | "G" D4 |
w:Oh when the saints go march-ing in, oh when the saints go march-ing in,
z E E D | "C" C2 C E | "C7" G2 G F | "F" F4 | z E F G | "C" E2 C2 | "G" D2 D2 | "C" C4 |
w:oh Lord I want to be in that num-ber, oh when the saints go march-ing in.`
  },
  {
    id: 'greensleeves',
    title: 'Greensleeves',
    artist: 'English Traditional',
    category: 'Klassiker',
    type: 'abc',
    bpm: 96,
    abc: `T:Greensleeves
M:3/4
L:1/4
K:Am
"Am" A | c2 d | e3/2 f/2 e | "G" d2 B | G3/2 A/2 B | "Am" c2 A | A3/2 ^G/2 A | "E7" B2 ^G | E2 A |
w:A-las, my love, * you do me wrong * to cast me off dis-cour-teous-ly, * * for
"Am" c2 d | e3/2 f/2 e | "G" d2 B | G3/2 A/2 B | "F" c3/2 B/2 A | "E7" ^G3/2 ^F/2 ^G | "Am" A3 |
w:I have loved * you so long, * de-light-ing in your com- * pa- * ny.`
  },
  {
    id: 'scarborough-fair',
    title: 'Scarborough Fair',
    artist: 'English Traditional',
    category: 'Klassiker',
    type: 'abc',
    bpm: 96,
    abc: `T:Scarborough Fair
M:3/4
L:1/4
K:Dm
"Dm" D2 D | A2 A | "C" E3/2 F/2 E | "Dm" D3 | z A c | "F" d2 c | "C" A =B G | "Dm" A3 |
w:Are you go-ing to Scar-bo-rough Fair? Pars-ley, sage, rose-ma-ry and thyme.
"Dm" d2 d | "C" c2 A | "Dm" A G F | E D2 | "Dm" D2 A | "C" G2 F | "C" E D C | "Dm" D3 |
w:Re-mem-ber me to one who lives there, she once was a true love of mine.`
  },
  {
    id: 'leise-rieselt-der-schnee',
    title: 'Leise rieselt der Schnee',
    artist: 'Eduard Ebel',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 86,
    abc: `T:Leise rieselt der Schnee
M:3/4
L:1/4
K:G
"G" B2 B | "D" A B A | "G" G3 | "C" G2 E | "G" G F E | "D" D3 |
w:Lei-se rie-selt der Schnee, still und starr ruht der See,
"D7" A G A | "G" B2 G | "C" c2 A | "G" B3 | "D7" A G F | "G" G3 |
w:weihnacht-lich glän-zet der Wald: Freu-e dich, Christ-kind kommt bald!`
  },
  {
    id: 'kling-gloeckchen',
    title: 'Kling, Glöckchen, klingelingeling',
    artist: 'Traditionell',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 116,
    abc: `T:Kling, Glöckchen, klingelingeling
M:2/4
L:1/4
K:C
"C" G | E G | "G" F/2 D/2 F/2 D/2 | "C" E2 | "C" G E | "G" D2 | "C" C2 |
w:Kling, Glöck-chen, klin-ge-lin-ge-ling, kling, Glöck-chen, kling!
"F" F F | "C" E E | "G" D2 | "C" C2 | "F" F F | "C" E E | "G" D2 | "C" C2 |
w:Lasst mich ein, ihr Kin-der, ist so kalt der Win-ter!`
  },
  {
    id: 'we-wish-you-a-merry-christmas',
    title: 'We Wish You a Merry Christmas',
    artist: 'English Traditional',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 122,
    abc: `T:We Wish You a Merry Christmas
M:3/4
L:1/4
K:G
"G" D | G G/2 A/2 G/2 F/2 | "C" E E E | "A7" A A/2 B/2 A/2 G/2 | "D" F D D |
w:We wish you a mer-ry Christ-mas, we wish you a mer-ry Christ-mas, we
"B7" B B/2 c/2 B/2 A/2 | "Em" G E D/2 D/2 | "C" E "D" A F | "G" G2 |
w:wish you a mer-ry Christ-mas and a hap-py New Year!`
  },
  {
    id: 'gickerl-gockerl',
    title: 'Gickerl, Gockerl (Kikerikiki)',
    artist: 'Traditionell (Bayern / Österreich)',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 118,
    abc: `T:Gickerl, Gockerl (Kikerikiki)
M:4/4
L:1/4
K:C
"C" C E G G | E C "G7" D2 | F A A F | D4 |
w:Bin i net a schö-na Hahn? Ki-ke-ri-ki-ki!
"C" E G c c | B A G2 | "G7" A B c B | "C" c4 |
w:Schauts grad her, was i alls ko! Ki-ke-ri-ki-ki!
"C" c B A G | "F" F E D2 | "G7" E F B2 | "C" c4 |
w:Gi-ckerl, Go-ckerl, dro-ben auf dem Mist, ju-che!
"C" c B A G | "G7" F E D B | "C" c4 |
w:Gi-ckerl, Go-ckerl, dro-ben auf dem Mist!`
  },
  {
    id: 'alle-voegel-sind-schon-da',
    title: 'Alle Vögel sind schon da',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Alle Vögel sind schon da
M:4/4
L:1/4
K:C
"C" C E G2 | "F" c A "C" G2 | "F" F F "C" E E | "G" D D "C" C2 |
w:Al-le Vö-gel sind schon da, al-le Vö-gel, al-le!
"G" D D E F | "C" E C G2 | "G" D D E F | "C" E C G2 |
w:Welch ein Sin-gen, Mu-si-ziern, Pfei-fen, Zwit-schern, Ti-ri-liern!
"C" C E G2 | "F" c A "C" G2 | "F" F F "C" E E | "G" D D "C" C2 |
w:Früh-ling will nun ein-mar-schiern, kommt mit Sang und Schal-le.`
  },
  {
    id: 'hoppe-hoppe-reiter',
    title: 'Hoppe, hoppe Reiter',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 112,
    abc: `T:Hoppe, hoppe Reiter
M:2/4
L:1/4
K:C
"C" G/2 G/2 E/2 E/2 | G E | "G" F/2 F/2 D | "C" E/2 E/2 C |
w:Hop-pe, hop-pe Rei-ter, wenn er fällt, dann schreit er!
"C" G/2 G/2 E/2 E/2 | G E | "G" F/2 F/2 D | "C" C2 |
w:Fällt er in den Gra-ben, fres-sen ihn die Ra-ben!`
  },
  {
    id: 'bi-ba-butzemann',
    title: 'Es tanzt ein Bi-Ba-Butzemann',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 116,
    abc: `T:Es tanzt ein Bi-Ba-Butzemann
M:2/4
L:1/4
K:C
"C" C | E G | "C" G E | "G" F D | "C" E C | "C" E G | "G" F D | "C" C2 |
w:Es tanzt ein Bi-Ba-But-ze-mann in un-serm Haus he-rum!
"F" A/2 A/2 A | "C" G/2 G/2 G | "G" F D | "C" E C |
w:Es tanzt ein Bi-Ba-But-ze-mann al-lein!`
  },
  {
    id: 'auf-der-mauer',
    title: 'Auf der Mauer, auf der Lauer',
    artist: 'Traditionell',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 118,
    abc: `T:Auf der Mauer, auf der Lauer
M:4/4
L:1/4
K:C
"C" G/2 G/2 E G2 | G/2 G/2 E G2 | "F" A A F A | "C" G4 |
w:Auf der Mau-er, auf der Lau-er sitzt 'ne klei-ne Wan-ze!
"G" F/2 F/2 D F2 | "C" E/2 E/2 C E2 | "G" D D G F | "C" E2 C2 |
w:Seht euch nur die Wan-ze an, wie die Wan-ze tan-zen kann!`
  },
  {
    id: 'schneefloeckchen-weissroeckchen',
    title: 'Schneeflöckchen, Weißröckchen',
    artist: 'Hedwig Haberkern',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 100,
    abc: `T:Schneeflöckchen, Weißröckchen
M:3/4
L:1/4
K:C
"C" E E G | G E C | "G" D E F | E D2 |
w:Schnee-flöck-chen, Weiß-röck-chen, wann kommst du ge-schneit?
"C" G G G | "F" A "C" G E | "G" F E D | "C" E C2 |
w:Du wohnst in den Wol-ken, dein Weg ist so weit.`
  },
  {
    id: 'lasst-uns-froh-und-munter-sein',
    title: 'Lasst uns froh und munter sein',
    artist: 'Traditionell',
    category: 'Weihnachten',
    type: 'abc',
    bpm: 112,
    abc: `T:Lasst uns froh und munter sein
M:4/4
L:1/4
K:F
"F" C | F/2 F/2 G/2 G/2 A2 | F3 C | F/2 F/2 G/2 G/2 A2 | F3 c |
w:Lasst uns froh und mun-ter sein und uns recht von Her-zen freu'n! Lus-
"F" A A "Bb" B B | "F" c c A c | "C7" B B A A | G G "F" F2 |
w:tig, lus-tig, tra-la-la-la-la, bald ist Ni-ko-laus-a-bend da!`
  },
  {
    id: 'london-bridge',
    title: 'London Bridge Is Falling Down',
    artist: 'English Traditional',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 116,
    abc: `T:London Bridge Is Falling Down
M:4/4
L:1/4
K:C
"C" G A G F | E F G2 | "G" D E F2 | "C" E F G2 |
w:Lon-don Bridge is fal-ling down, fal-ling down, fal-ling down,
"C" G A G F | E F G2 | "G" D2 G2 | "C" E2 C2 |
w:Lon-don Bridge is fal-ling down, my fair la-dy.`
  },
  {
    id: 'mary-had-a-little-lamb',
    title: 'Mary Had a Little Lamb',
    artist: 'English Traditional',
    category: 'Kinderlieder',
    type: 'abc',
    bpm: 114,
    abc: `T:Mary Had a Little Lamb
M:4/4
L:1/4
K:C
"C" E D C D | E E E2 | "G" D D D2 | "C" E G G2 |
w:Ma-ry had a lit-tle lamb, lit-tle lamb, lit-tle lamb,
"C" E D C D | E E E E | "G" D D E D | "C" C4 |
w:Ma-ry had a lit-tle lamb, its fleece was white as snow.`
  }
];

function buildSonodrumPreset(id, key, pitches, digits, dots) {
  const CHROM = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];
  const tongues = pitches.map((pitch, idx) => {
    const m = pitch.match(/^([A-G][#b]?)(-?\d+)$/);
    const midi = m ? (Number(m[2]) + 1) * 12 + CHROM.indexOf(m[1]) : 60;
    return {
      num: idx + 1,
      digit: String(digits[idx]),
      dot: dots[idx],
      pitch,
      midi
    };
  });
  return { id, key, size: pitches.length, tongues };
}

/**
 * Standard diatonic Sonodrum (Steel Tongue Drum) presets in C Major and D Major (8, 11, 15 tongues).
 */
export const SONODRUM_PRESETS = {
  'C-8': buildSonodrumPreset(
    'C-8',
    'C',
    ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    [1, 2, 3, 4, 5, 6, 7, 1],
    [0, 0, 0, 0, 0, 0, 0, 1]
  ),
  'C-11': buildSonodrumPreset(
    'C-11',
    'C',
    ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'],
    [5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 1],
    [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1]
  ),
  'C-15': buildSonodrumPreset(
    'C-15',
    'C',
    ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5'],
    [5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5],
    [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
  ),
  'D-8': buildSonodrumPreset(
    'D-8',
    'D',
    ['D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
    [1, 2, 3, 4, 5, 6, 7, 1],
    [0, 0, 0, 0, 0, 0, 0, 1]
  ),
  'D-11': buildSonodrumPreset(
    'D-11',
    'D',
    ['A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5'],
    [5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 1],
    [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1]
  ),
  'D-15': buildSonodrumPreset(
    'D-15',
    'D',
    ['A3', 'B3', 'C#4', 'D4', 'E4', 'F#4', 'G4', 'A4', 'B4', 'C#5', 'D5', 'E5', 'F#5', 'G5', 'A5'],
    [5, 6, 7, 1, 2, 3, 4, 5, 6, 7, 1, 2, 3, 4, 5],
    [-1, -1, -1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1]
  )
};

/**
 * Standard Ukulele chords (G-C-E-A tuning): frets [G4, C4, E4, A4] and fingers.
 */
export const UKULELE_CHORDS = {
  C: { frets: [0, 0, 0, 3], fingers: [0, 0, 0, 3] },
  'C#': { frets: [1, 1, 1, 4], fingers: [1, 1, 1, 4], barre: { fret: 1, from: 0, to: 3 } },
  D: { frets: [2, 2, 2, 0], fingers: [1, 2, 3, 0] },
  Eb: { frets: [0, 3, 3, 1], fingers: [0, 2, 3, 1] },
  E: { frets: [1, 4, 0, 2], fingers: [1, 4, 0, 2] },
  F: { frets: [2, 0, 1, 0], fingers: [2, 0, 1, 0] },
  'F#': { frets: [3, 1, 2, 1], fingers: [3, 1, 2, 1], barre: { fret: 1, from: 1, to: 3 } },
  G: { frets: [0, 2, 3, 2], fingers: [0, 1, 3, 2] },
  'G#': { frets: [5, 3, 4, 3], fingers: [3, 1, 2, 1], barre: { fret: 3, from: 1, to: 3 } },
  Ab: { frets: [5, 3, 4, 3], fingers: [3, 1, 2, 1], barre: { fret: 3, from: 1, to: 3 } },
  A: { frets: [2, 1, 0, 0], fingers: [2, 1, 0, 0] },
  Bb: { frets: [3, 2, 1, 1], fingers: [3, 2, 1, 1], barre: { fret: 1, from: 2, to: 3 } },
  B: { frets: [4, 3, 2, 2], fingers: [3, 2, 1, 1], barre: { fret: 2, from: 2, to: 3 } },

  Cm: { frets: [0, 3, 3, 3], fingers: [0, 1, 2, 3] },
  'C#m': { frets: [1, 4, 4, 4], fingers: [1, 2, 3, 4] },
  Dm: { frets: [2, 2, 1, 0], fingers: [2, 3, 1, 0] },
  Ebm: { frets: [3, 3, 2, 1], fingers: [3, 4, 2, 1] },
  Em: { frets: [0, 4, 3, 2], fingers: [0, 3, 2, 1] },
  Fm: { frets: [1, 0, 1, 3], fingers: [1, 0, 2, 4] },
  'F#m': { frets: [2, 1, 2, 0], fingers: [2, 1, 3, 0] },
  Gm: { frets: [0, 2, 3, 1], fingers: [0, 2, 3, 1] },
  'G#m': { frets: [1, 3, 4, 2], fingers: [1, 3, 4, 2] },
  Am: { frets: [2, 0, 0, 0], fingers: [2, 0, 0, 0] },
  Bbm: { frets: [3, 1, 1, 1], fingers: [3, 1, 1, 1], barre: { fret: 1, from: 1, to: 3 } },
  Bm: { frets: [4, 2, 2, 2], fingers: [3, 1, 1, 1], barre: { fret: 2, from: 1, to: 3 } },

  C7: { frets: [0, 0, 0, 1], fingers: [0, 0, 0, 1] },
  'C#7': { frets: [1, 1, 1, 2], fingers: [1, 1, 1, 2], barre: { fret: 1, from: 0, to: 3 } },
  D7: { frets: [2, 2, 2, 3], fingers: [1, 1, 1, 2], barre: { fret: 2, from: 0, to: 3 } },
  Eb7: { frets: [3, 3, 3, 4], fingers: [1, 1, 1, 2], barre: { fret: 3, from: 0, to: 3 } },
  E7: { frets: [1, 2, 0, 2], fingers: [1, 2, 0, 3] },
  F7: { frets: [2, 3, 1, 0], fingers: [2, 3, 1, 0] },
  'F#7': { frets: [3, 4, 2, 4], fingers: [2, 3, 1, 4] },
  G7: { frets: [0, 2, 1, 2], fingers: [0, 2, 1, 3] },
  'G#7': { frets: [1, 3, 2, 3], fingers: [1, 3, 2, 4] },
  Ab7: { frets: [1, 3, 2, 3], fingers: [1, 3, 2, 4] },
  A7: { frets: [0, 1, 0, 0], fingers: [0, 1, 0, 0] },
  Bb7: { frets: [1, 2, 1, 1], fingers: [1, 2, 1, 1], barre: { fret: 1, from: 0, to: 3 } },
  B7: { frets: [2, 3, 2, 2], fingers: [1, 2, 1, 1], barre: { fret: 2, from: 0, to: 3 } },

  Cmaj7: { frets: [0, 0, 0, 2], fingers: [0, 0, 0, 2] },
  Fmaj7: { frets: [2, 4, 1, 3], fingers: [2, 4, 1, 3] },
  G6: { frets: [0, 2, 0, 2], fingers: [0, 1, 0, 2] }
};

/**
 * Trumpet valve combinations [valve1, valve2, valve3] keyed by written treble-clef pitch (F#3..C6).
 */
export const TRUMPET_VALVES = {
  'F#3': [1, 1, 1],
  G3: [1, 0, 1],
  'G#3': [0, 1, 1],
  A3: [1, 1, 0],
  Bb3: [1, 0, 0],
  B3: [0, 1, 0],
  C4: [0, 0, 0],
  'C#4': [1, 1, 1],
  D4: [1, 0, 1],
  Eb4: [0, 1, 1],
  E4: [1, 1, 0],
  F4: [1, 0, 0],
  'F#4': [0, 1, 0],
  G4: [0, 0, 0],
  'G#4': [0, 1, 1],
  A4: [1, 1, 0],
  Bb4: [1, 0, 0],
  B4: [0, 1, 0],
  C5: [0, 0, 0],
  'C#5': [1, 1, 0],
  D5: [1, 0, 0],
  Eb5: [0, 1, 0],
  E5: [0, 0, 0],
  F5: [1, 0, 0],
  'F#5': [0, 1, 0],
  G5: [0, 0, 0],
  'G#5': [0, 1, 1],
  A5: [1, 1, 0],
  Bb5: [1, 0, 0],
  B5: [0, 1, 0],
  C6: [0, 0, 0]
};

/**
 * Saxophone standard fingerings keyed by written pitch (C4..C6).
 * Format: { keys: [oct, L1, L2, L3, R1, R2, R3], extra: '' | 'C#' | 'Eb' | 'G#' | 'sideBb' }
 */
export const SAX_FINGERINGS = {
  C4: { keys: [0, 1, 1, 1, 1, 1, 1], extra: 'C' },
  'C#4': { keys: [0, 1, 1, 1, 1, 1, 1], extra: 'C#' },
  D4: { keys: [0, 1, 1, 1, 1, 1, 1], extra: '' },
  Eb4: { keys: [0, 1, 1, 1, 1, 1, 1], extra: 'Eb' },
  E4: { keys: [0, 1, 1, 1, 1, 1, 0], extra: '' },
  F4: { keys: [0, 1, 1, 1, 1, 0, 0], extra: '' },
  'F#4': { keys: [0, 1, 1, 1, 0, 1, 0], extra: '' },
  G4: { keys: [0, 1, 1, 1, 0, 0, 0], extra: '' },
  'G#4': { keys: [0, 1, 1, 1, 0, 0, 0], extra: 'G#' },
  A4: { keys: [0, 1, 1, 0, 0, 0, 0], extra: '' },
  Bb4: { keys: [0, 1, 0, 0, 1, 0, 0], extra: '' },
  B4: { keys: [0, 1, 0, 0, 0, 0, 0], extra: '' },
  C5: { keys: [0, 0, 1, 0, 0, 0, 0], extra: '' },
  'C#5': { keys: [0, 0, 0, 0, 0, 0, 0], extra: '' },
  D5: { keys: [1, 1, 1, 1, 1, 1, 1], extra: '' },
  Eb5: { keys: [1, 1, 1, 1, 1, 1, 1], extra: 'Eb' },
  E5: { keys: [1, 1, 1, 1, 1, 1, 0], extra: '' },
  F5: { keys: [1, 1, 1, 1, 1, 0, 0], extra: '' },
  'F#5': { keys: [1, 1, 1, 1, 0, 1, 0], extra: '' },
  G5: { keys: [1, 1, 1, 1, 0, 0, 0], extra: '' },
  'G#5': { keys: [1, 1, 1, 1, 0, 0, 0], extra: 'G#' },
  A5: { keys: [1, 1, 1, 0, 0, 0, 0], extra: '' },
  Bb5: { keys: [1, 1, 0, 0, 1, 0, 0], extra: '' },
  B5: { keys: [1, 1, 0, 0, 0, 0, 0], extra: '' },
  C6: { keys: [1, 0, 1, 0, 0, 0, 0], extra: '' }
};

/**
 * Children's Violin (1/4, 1/2, 3/4, 4/4) open strings: G3, D4, A4, E5.
 */
export const VIOLIN_STRINGS = [
  { name: 'G', pitch: 'G3', midi: 55 },
  { name: 'D', pitch: 'D4', midi: 62 },
  { name: 'A', pitch: 'A4', midi: 69 },
  { name: 'E', pitch: 'E5', midi: 76 }
];

/**
 * Standard 10-hole C Major Richter Diatonic Harmonica layout.
 */
export const HARMONICA_C_HOLES = [
  { hole: 1, blow: 'C4', blowMidi: 60, draw: 'D4', drawMidi: 62 },
  { hole: 2, blow: 'E4', blowMidi: 64, draw: 'G4', drawMidi: 67 },
  { hole: 3, blow: 'G4', blowMidi: 67, draw: 'B4', drawMidi: 71 },
  { hole: 4, blow: 'C5', blowMidi: 72, draw: 'D5', drawMidi: 74 },
  { hole: 5, blow: 'E5', blowMidi: 76, draw: 'F5', drawMidi: 77 },
  { hole: 6, blow: 'G5', blowMidi: 79, draw: 'A5', drawMidi: 81 },
  { hole: 7, blow: 'C6', blowMidi: 84, draw: 'B5', drawMidi: 83 },
  { hole: 8, blow: 'E6', blowMidi: 88, draw: 'D6', drawMidi: 86 },
  { hole: 9, blow: 'G6', blowMidi: 91, draw: 'F6', drawMidi: 89 },
  { hole: 10, blow: 'C7', blowMidi: 96, draw: 'A6', drawMidi: 93 }
];

/**
 * Colorful Orff-style Xylophone / Glockenspiel bars (C4..G5).
 */
export const XYLOPHONE_BARS = [
  { pitch: 'C4', midi: 60, note: 'C', color: '#dc2626', sharp: false },
  { pitch: 'C#4', midi: 61, note: 'C#', color: '#334155', sharp: true },
  { pitch: 'D4', midi: 62, note: 'D', color: '#ea580c', sharp: false },
  { pitch: 'Eb4', midi: 63, note: 'Eb', color: '#334155', sharp: true },
  { pitch: 'E4', midi: 64, note: 'E', color: '#eab308', sharp: false },
  { pitch: 'F4', midi: 65, note: 'F', color: '#16a34a', sharp: false },
  { pitch: 'F#4', midi: 66, note: 'F#', color: '#334155', sharp: true },
  { pitch: 'G4', midi: 67, note: 'G', color: '#0284c7', sharp: false },
  { pitch: 'G#4', midi: 68, note: 'G#', color: '#334155', sharp: true },
  { pitch: 'A4', midi: 69, note: 'A', color: '#2563eb', sharp: false },
  { pitch: 'Bb4', midi: 70, note: 'Bb', color: '#334155', sharp: true },
  { pitch: 'B4', midi: 71, note: 'B', color: '#7c3aed', sharp: false },
  { pitch: 'C5', midi: 72, note: 'C', color: '#dc2626', sharp: false },
  { pitch: 'C#5', midi: 73, note: 'C#', color: '#334155', sharp: true },
  { pitch: 'D5', midi: 74, note: 'D', color: '#ea580c', sharp: false },
  { pitch: 'Eb5', midi: 75, note: 'Eb', color: '#334155', sharp: true },
  { pitch: 'E5', midi: 76, note: 'E', color: '#eab308', sharp: false },
  { pitch: 'F5', midi: 77, note: 'F', color: '#16a34a', sharp: false },
  { pitch: 'F#5', midi: 78, note: 'F#', color: '#334155', sharp: true },
  { pitch: 'G5', midi: 79, note: 'G', color: '#0284c7', sharp: false }
];
