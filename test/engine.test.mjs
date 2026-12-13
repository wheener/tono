import test from 'node:test';
import assert from 'node:assert/strict';

import {
  GUITAR_CHORDS,
  HARMONICA_C_HOLES,
  PIANO_CHORDS,
  RECORDER_FINGERINGS,
  SAX_FINGERINGS,
  SONODRUM_PRESETS,
  SONGS,
  TRUMPET_VALVES,
  UKULELE_CHORDS,
  VIOLIN_STRINGS,
  XYLOPHONE_BARS
} from '../src/data.mjs';
import { STRINGS, detectDefaultLang, t, tCategory } from '../src/i18n.mjs';
import {
  detectPitchYIN,
  formatChordLabel,
  formatNoteName,
  formatPitchShort,
  freqToNoteInfo,
  mapPitchToHarmonica,
  mapPitchToSax,
  mapPitchToSonodrum,
  mapPitchToTrumpet,
  mapPitchToViolin,
  matchesPracticeNote,
  mergeImportedSongs,
  parseAbcSong,
  parseChordPro,
  suggestCapo,
  suggestHarmonicaTranspose,
  suggestSonodrumTranspose,
  transposeChord,
  transposeNote,
  transposeParsedSong
} from '../src/engine.mjs';
import {
  renderGuitarChordSvg,
  renderHarmonicaSvg,
  renderPianoChordSvg,
  renderRecorderSvg,
  renderSaxSvg,
  renderSonodrumSvg,
  renderStaffSvg,
  renderTrumpetSvg,
  renderUkuleleChordSvg,
  renderViolinSvg,
  renderXylophoneSvg
} from '../src/renderers.mjs';

test('parseAbcSong extracts title, key, notes, chords, and lyrics', () => {
  const parsed = parseAbcSong(`T:Test Lied
M:4/4
L:1/4
K:G
"G" G A B F | "D7" A2 d2 |
w:Ein zwei drei vier fuenf sechs`);

  assert.equal(parsed.title, 'Test Lied');
  assert.equal(parsed.key, 'G');
  assert.deepEqual(parsed.uniqueChords, ['G', 'D7']);
  assert.deepEqual(
    parsed.notes.map((n) => n.pitch),
    ['G4', 'A4', 'B4', 'F#4', 'A4', 'D5']
  );
  assert.equal(parsed.notes[0].chord, 'G');
  assert.equal(parsed.notes[0].lyric, 'Ein');
  assert.equal(parsed.notes[4].chord, 'D7');
  assert.equal(parsed.notes[5].lyric, 'sechs');
});

test('parseChordPro parses inline chords and bar notation', () => {
  const inline = parseChordPro('[Am]Shake it [C]off\n[G]All night');
  assert.deepEqual(inline.uniqueChords, ['Am', 'C', 'G']);
  assert.equal(inline.lines.length, 2);

  const bars = parseChordPro('Am | Am | C | C | G | G');
  assert.equal(bars.lines[0].isBarLine, true);
  assert.deepEqual(bars.uniqueChords, ['Am', 'C', 'G']);
});

test('transposeNote and transposeChord shift accurately', () => {
  assert.equal(transposeNote('C4', 2), 'D4');
  assert.equal(transposeNote('B4', 1), 'C5');
  assert.equal(transposeNote('C5', -1), 'B4');
  assert.equal(transposeChord('Am', 3), 'Cm');
  assert.equal(transposeChord('G7', 2), 'A7');
  assert.equal(transposeChord('F', 1), 'F#');
});

test('every built-in song has melody+chords (abc), valid chords in guitar & piano maps, and valid recorder notes', () => {
  assert.ok(SONGS.length >= 30, `Expected at least 30 built-in songs, got ${SONGS.length}`);
  for (const song of SONGS) {
    assert.equal(song.type, 'abc', `Built-in song ${song.id} must have abc melody + chords`);
    const parsed = parseAbcSong(song.abc);
    assert.ok(parsed.notes.length > 0, `${song.id} should have notes`);
    for (const ch of parsed.uniqueChords) {
      assert.ok(GUITAR_CHORDS[ch], `Missing guitar chord ${ch} in ${song.id}`);
      assert.ok(PIANO_CHORDS[ch], `Missing piano chord ${ch} in ${song.id}`);
    }
    for (const n of parsed.notes) {
      assert.ok(
        RECORDER_FINGERINGS[n.pitch],
        `Note ${n.pitch} out of soprano recorder range in ${song.id}`
      );
    }

    const shifted = transposeParsedSong(parsed, 2);
    for (const ch of shifted.uniqueChords) {
      assert.ok(GUITAR_CHORDS[ch], `Missing transposed guitar chord ${ch} in ${song.id}`);
      assert.ok(PIANO_CHORDS[ch], `Missing transposed piano chord ${ch} in ${song.id}`);
    }
  }
});

test('detectPitchYIN + freqToNoteInfo detects synthetic sine waves within 2 cents', () => {
  const sampleRate = 44100;
  const targets = [
    { freq: 440.0, expected: 'A4' },
    { freq: 82.41, expected: 'E2' },
    { freq: 523.25, expected: 'C5' },
    { freq: 329.63, expected: 'E4' }
  ];

  for (const { freq, expected } of targets) {
    const buf = new Float32Array(2048);
    for (let i = 0; i < buf.length; i++) {
      buf[i] = 0.5 * Math.sin((2 * Math.PI * freq * i) / sampleRate);
    }
    const detected = detectPitchYIN(buf, sampleRate);
    assert.ok(detected !== null, `Should detect ${freq} Hz`);
    const info = freqToNoteInfo(detected);
    assert.equal(info.fullNote, expected);
    assert.ok(Math.abs(info.cents) <= 2, `Cents off for ${expected}: ${info.cents}`);
  }

  // Silence should return null
  assert.equal(detectPitchYIN(new Float32Array(2048), sampleRate), null);
});

test('SVG renderers output valid SVGs without NaN or undefined', () => {
  const g = renderGuitarChordSvg('G');
  const p = renderPianoChordSvg('Am', 'C5');
  const r1 = renderRecorderSvg('F4', 'baroque', 'test');
  const r2 = renderRecorderSvg('F4', 'german', 'test');
  const staff = renderStaffSvg(parseAbcSong(SONGS[0].abc));

  for (const svg of [g, p, r1, r2, staff]) {
    assert.ok(svg.startsWith('<svg'), 'Must start with <svg');
    assert.ok(svg.endsWith('</svg>'), 'Must end with </svg>');
    assert.ok(!svg.includes('NaN'), 'Must not contain NaN');
    assert.ok(!svg.includes('undefined'), 'Must not contain undefined');
  }

  assert.ok(staff.includes('class="staff-note"'), 'Staff SVG must include .staff-note groups');
  assert.ok(staff.includes('data-staff-note-idx="0"'), 'Staff SVG must include note indices');

  const shakeItOff = SONGS.find((s) => s.id === 'taylor-swift-shake-it-off');
  assert.equal(shakeItOff?.type, 'abc');
  const shakeParsed = parseAbcSong(shakeItOff.abc);
  assert.deepEqual(shakeParsed.uniqueChords, ['Am', 'C', 'G']);
  assert.ok(shakeParsed.notes.every((n) => RECORDER_FINGERINGS[n.pitch]));
});

test('German vs international notation formatting works for notes, pitches, chords, and SVGs', () => {
  assert.equal(formatNoteName('B', 'intl'), 'B');
  assert.equal(formatNoteName('B', 'de'), 'H');
  assert.equal(formatNoteName('Bb', 'de'), 'B');
  assert.equal(formatPitchShort('B4', 'de'), 'H');
  assert.equal(formatPitchShort('Bb4', 'de'), 'B');
  assert.equal(formatPitchShort('B5', 'de'), "h'");
  assert.equal(formatChordLabel('Bm', 'de'), 'Hm');
  assert.equal(formatChordLabel('Bb7', 'de'), 'B7');

  const gDe = renderGuitarChordSvg('Bm', 'de');
  const pDe = renderPianoChordSvg('B', 'B4', 'de');
  const rDe = renderRecorderSvg('B4', 'baroque', '', 'de');
  assert.ok(gDe.includes('>Hm<'));
  assert.ok(pDe.includes('>H<'));
  assert.ok(rDe.includes('>H<'));
  for (const svg of [gDe, pDe, rDe]) {
    assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
  }
});

test('suggestCapo minimizes barre chords and keeps open songs at capo 0', () => {
  const openSong = suggestCapo(['C', 'G', 'Am'], GUITAR_CHORDS);
  assert.equal(openSong.capo, 0);
  assert.equal(openSong.barreSaved, 0);

  // [F, C, G] -> lowest capo with 0 barres is Capo 3 -> [D, A, E]
  const fMajorSong = suggestCapo(['F', 'C', 'G'], GUITAR_CHORDS);
  assert.equal(fMajorSong.capo, 3);
  assert.equal(fMajorSong.newBarreCount, 0);
  assert.equal(fMajorSong.barreSaved, 1);
  assert.deepEqual(fMajorSong.shapes, ['D', 'A', 'E']);
});

test('matchesPracticeNote validates soprano recorder octave (+12) and unison within tolerance', () => {
  const c5Detected = { midi: 72, cents: 8 }; // sounding C5 for written C4
  assert.equal(matchesPracticeNote(c5Detected, 'C4'), true);

  const c4Detected = { midi: 60, cents: -10 }; // unison C4
  assert.equal(matchesPracticeNote(c4Detected, 'C4'), true);

  const outOfTune = { midi: 72, cents: 42 };
  assert.equal(matchesPracticeNote(outOfTune, 'C4'), false);

  const wrongNote = { midi: 74, cents: 0 };
  assert.equal(matchesPracticeNote(wrongNote, 'C4'), false);
});

test('mergeImportedSongs imports valid songs, deduplicates, and ignores invalid entries', () => {
  const existing = [
    { id: 'c1', title: 'Bereits da', artist: 'Ich', category: 'Eigene', type: 'chords', chordPro: '[C]Hallo' }
  ];
  const payload = [
    { id: 'c1', title: 'Bereits da', chordPro: '[C]Hallo' },
    { title: 'Neues Lied', artist: 'Nachbarin', chordPro: '[G]Neu [D]hier' },
    { title: 'Ohne Inhalt' },
    null
  ];
  const res = mergeImportedSongs(existing, payload);
  assert.equal(res.addedCount, 1);
  assert.equal(res.merged.length, 2);
  assert.equal(res.merged[1].title, 'Neues Lied');
  assert.equal(res.merged[1].category, 'Eigene');
  assert.equal(res.merged[1].isCustom, true);
});

test('i18n DE and EN dictionaries match completely and format strings', () => {
  const deKeys = Object.keys(STRINGS.de).sort();
  const enKeys = Object.keys(STRINGS.en).sort();
  assert.deepEqual(enKeys, deKeys);

  assert.equal(detectDefaultLang('de-DE'), 'de');
  assert.equal(detectDefaultLang('en-US'), 'en');
  assert.equal(detectDefaultLang('fr-FR'), 'en');

  assert.equal(t('en', 'capoTip', { capo: 3, saved: 1 }), '💡 Tip: Capo fret 3 saves 1 barre chord(s)');
  assert.equal(tCategory('Kinderlieder', 'en'), 'Kids');
  assert.equal(tCategory('Kinderlieder', 'de'), 'Kinderlieder');
});

test('Sonodrum presets, Jianpu mapping, auto-transpose, and SVG renderer work cleanly', () => {
  for (const key of ['C', 'D']) {
    for (const size of [8, 11, 15]) {
      const preset = SONODRUM_PRESETS[`${key}-${size}`];
      assert.ok(preset, `Missing preset ${key}-${size}`);
      assert.equal(preset.tongues.length, size);
    }
  }

  const c8 = SONODRUM_PRESETS['C-8'];
  const c4 = mapPitchToSonodrum('C4', c8);
  assert.equal(c4.exact, true);
  assert.equal(c4.tongue.digit, '1');
  assert.equal(c4.tongue.dot, 0);

  const d5Fallback = mapPitchToSonodrum('D5', c8);
  assert.equal(d5Fallback.exact, false);
  assert.equal(d5Fallback.octaveAdjusted, true);
  assert.equal(d5Fallback.tongue.pitch, 'D4');

  const c15 = SONODRUM_PRESETS['C-15'];
  assert.equal(mapPitchToSonodrum('F#4', c15), null);

  // Oh Tannenbaum (K:G with F#4) onto C-15 needs a transpose shift to reach 0 misses
  const tannenbaum = parseAbcSong(SONGS.find((s) => s.id === 'oh-tannenbaum').abc);
  const suggestion = suggestSonodrumTranspose(tannenbaum.notes, c15);
  assert.ok(suggestion.currentMisses > 0);
  assert.equal(suggestion.bestMisses, 0);
  assert.notEqual(suggestion.shift, 0);

  const drumSvg = renderSonodrumSvg(c15, 'G4', 'de');
  assert.ok(drumSvg.startsWith('<svg'));
  assert.ok(drumSvg.endsWith('</svg>'));
  assert.ok(!drumSvg.includes('NaN') && !drumSvg.includes('undefined'));
  assert.ok(drumSvg.includes('>H<'));
});

test('Ukulele, Trumpet, Saxophone, Violin, Harmonica, and Xylophone mappings and SVGs work cleanly', () => {
  for (const song of SONGS) {
    const parsed = parseAbcSong(song.abc);
    for (const ch of parsed.uniqueChords) {
      assert.ok(UKULELE_CHORDS[ch], `Missing ukulele chord ${ch} in ${song.id}`);
    }
    for (const n of parsed.notes) {
      assert.ok(mapPitchToTrumpet(n.pitch, TRUMPET_VALVES, 2), `Trumpet Bb missing ${n.pitch}`);
      assert.ok(mapPitchToSax(n.pitch, SAX_FINGERINGS, 9), `Alto Sax Eb missing ${n.pitch}`);
      assert.ok(mapPitchToSax(n.pitch, SAX_FINGERINGS, 2), `Tenor Sax Bb missing ${n.pitch}`);
      assert.ok(mapPitchToViolin(n.pitch, VIOLIN_STRINGS), `Violin missing ${n.pitch}`);
    }
  }

  const trBb = mapPitchToTrumpet('C4', TRUMPET_VALVES, 2);
  assert.equal(trBb.writtenPitch, 'D4');
  assert.deepEqual(trBb.valves, [1, 0, 1]);

  const saxEb = mapPitchToSax('C4', SAX_FINGERINGS, 9);
  assert.equal(saxEb.writtenPitch, 'A4');

  const vlnA = mapPitchToViolin('A4', VIOLIN_STRINGS);
  assert.equal(vlnA.stringName, 'A');
  assert.equal(vlnA.finger, 0);

  const harmC = mapPitchToHarmonica('C4', HARMONICA_C_HOLES);
  assert.equal(harmC.hole, 1);
  assert.equal(harmC.action, 'blow');
  assert.equal(mapPitchToHarmonica('F#4', HARMONICA_C_HOLES), null);

  const tannenbaum = parseAbcSong(SONGS.find((s) => s.id === 'oh-tannenbaum').abc);
  const harmSuggest = suggestHarmonicaTranspose(tannenbaum.notes, HARMONICA_C_HOLES);
  assert.ok(harmSuggest.currentMisses > 0);
  assert.equal(harmSuggest.bestMisses, 0);

  const svgs = [
    renderUkuleleChordSvg('F', 'de'),
    renderTrumpetSvg(trBb.writtenPitch, trBb.valves, 'test', 'de'),
    renderSaxSvg(saxEb.writtenPitch, saxEb.fingering, 'test', 'de'),
    renderViolinSvg(vlnA, 'test', 'de'),
    renderHarmonicaSvg(harmC, 'test', 'de'),
    renderXylophoneSvg(XYLOPHONE_BARS, 'G4', true, 'de')
  ];
  for (const svg of svgs) {
    assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'));
    assert.ok(!svg.includes('NaN') && !svg.includes('undefined'));
  }
});
