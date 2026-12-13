/**
 * MusikGriff music theory, ABC/ChordPro parser, transposer, and YIN pitch detector.
 * Zero-dependency ES module compatible with both browsers and Node.js.
 */

export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

const ENHARMONIC_TO_CANONICAL = {
  C: 'C', 'B#': 'C',
  'C#': 'C#', Db: 'C#',
  D: 'D',
  'D#': 'Eb', Eb: 'Eb',
  E: 'E', Fb: 'E',
  F: 'F', 'E#': 'F',
  'F#': 'F#', Gb: 'F#',
  G: 'G',
  'G#': 'G#', Ab: 'G#',
  A: 'A',
  'A#': 'Bb', Bb: 'Bb',
  B: 'B', Cb: 'B',
  H: 'B'
};

const KEY_SIGNATURES = {
  C: {}, Am: {},
  G: { F: 1 }, Em: { F: 1 },
  D: { F: 1, C: 1 }, Bm: { F: 1, C: 1 },
  A: { F: 1, C: 1, G: 1 }, 'F#m': { F: 1, C: 1, G: 1 },
  E: { F: 1, C: 1, G: 1, D: 1 }, 'C#m': { F: 1, C: 1, G: 1, D: 1 },
  F: { B: -1 }, Dm: { B: -1 },
  Bb: { B: -1, E: -1 }, Gm: { B: -1, E: -1 },
  Eb: { B: -1, E: -1, A: -1 }, Cm: { B: -1, E: -1, A: -1 },
  Ab: { B: -1, E: -1, A: -1, D: -1 }, Fm: { B: -1, E: -1, A: -1, D: -1 }
};

const LETTER_TO_SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function normalizeNoteName(name) {
  if (!name) return 'C';
  const cleaned = name.trim();
  return ENHARMONIC_TO_CANONICAL[cleaned] || cleaned;
}

export function normalizeChordName(chord) {
  if (!chord) return '';
  const match = chord.trim().match(/^([A-GH][#b]?)(.*)$/);
  if (!match) return chord.trim();
  const root = normalizeNoteName(match[1]);
  return `${root}${match[2]}`;
}

export function pitchToMidi(pitch) {
  const match = String(pitch).trim().match(/^([A-G][#b]?)(-?\d+)$/);
  if (!match) return null;
  const note = normalizeNoteName(match[1]);
  const octave = Number(match[2]);
  const idx = CHROMATIC_NOTES.indexOf(note);
  if (idx === -1) return null;
  return (octave + 1) * 12 + idx;
}

export function midiToPitch(midi) {
  const clamped = Math.round(midi);
  const octave = Math.floor(clamped / 12) - 1;
  const idx = ((clamped % 12) + 12) % 12;
  return `${CHROMATIC_NOTES[idx]}${octave}`;
}

export function pitchToFreq(pitch, a4 = 440) {
  const midi = pitchToMidi(pitch);
  if (midi === null) return 440;
  return a4 * Math.pow(2, (midi - 69) / 12);
}

export function formatNoteName(note, notation = 'intl') {
  const norm = normalizeNoteName(note);
  if (notation === 'de') {
    if (norm === 'B') return 'H';
    if (norm === 'Bb') return 'B';
  }
  return norm;
}

export function formatChordLabel(chordName, notation = 'intl') {
  const norm = normalizeChordName(chordName);
  if (notation !== 'de' || !norm) return norm;
  return norm
    .split('/')
    .map((part) => {
      const m = part.match(/^([A-G][#b]?)(.*)$/);
      if (!m) return part;
      return `${formatNoteName(m[1], 'de')}${m[2]}`;
    })
    .join('/');
}

export function formatPitchShort(pitch, notation = 'intl') {
  const match = String(pitch).match(/^([A-G][#b]?)(-?\d+)$/);
  if (!match) return pitch;
  const note = formatNoteName(match[1], notation);
  const oct = Number(match[2]);
  if (oct >= 5) {
    const ticks = "'".repeat(oct - 4);
    return `${note.toLowerCase()}${ticks}`;
  }
  return note;
}

function parseDurationToken(str, startIndex) {
  let idx = startIndex;
  let numStr = '';
  while (idx < str.length && /\d/.test(str[idx])) {
    numStr += str[idx++];
  }
  let denStr = '';
  let hasSlash = false;
  if (idx < str.length && str[idx] === '/') {
    hasSlash = true;
    idx++;
    while (idx < str.length && /\d/.test(str[idx])) {
      denStr += str[idx++];
    }
  }
  const num = numStr ? Number(numStr) : 1;
  const den = hasSlash ? (denStr ? Number(denStr) : 2) : 1;
  return { duration: num / den, nextIndex: idx };
}

function tokenizeAbcLyricLine(raw) {
  const tokens = [];
  const parts = raw.trim().split(/\s+/);
  for (const part of parts) {
    if (!part) continue;
    // Split hyphenated syllables while keeping readable display
    const subParts = part.split(/(?<=-)/);
    for (const sub of subParts) {
      if (!sub) continue;
      if (sub === '|') continue;
      if (sub === '*') {
        tokens.push('');
        continue;
      }
      tokens.push(sub.replace(/_/g, ''));
    }
  }
  return tokens;
}

/**
 * Parses ABC notation with inline chords ("C") and optional w: lyric lines.
 * Convention: C..B = C4..B4, c..b = C5..B5 (treble clef written range for soprano recorder & piano).
 */
export function parseAbcSong(abcText) {
  const lines = String(abcText || '').split(/\r?\n/);
  let title = '';
  let meter = '4/4';
  let unitLength = 0.25;
  let key = 'C';
  const bodyLines = [];
  const lyricQueue = [];

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('%')) continue;
    if (/^[A-Za-z]:/.test(line)) {
      const tag = line[0];
      const val = line.slice(2).trim();
      if (tag === 'T') title = val;
      else if (tag === 'M') meter = val;
      else if (tag === 'L') {
        const [n, d] = val.split('/').map(Number);
        if (n && d) unitLength = n / d;
      } else if (tag === 'K') key = val.split(/\s+/)[0] || 'C';
      else if (tag === 'w') {
        lyricQueue.push({ lineIndex: bodyLines.length - 1, tokens: tokenizeAbcLyricLine(val) });
      }
      continue;
    }
    bodyLines.push(line);
  }

  const keySig = KEY_SIGNATURES[key] || KEY_SIGNATURES[normalizeChordName(key)] || {};
  const notes = [];
  const chords = [];
  const uniqueChords = [];
  const measures = [];

  bodyLines.forEach((line, lineIdx) => {
    let measureAccidentals = {};
    let pendingChord = null;
    let currentMeasure = { index: measures.length, events: [] };
    const lineStartNoteIdx = notes.length;

    let i = 0;
    while (i < line.length) {
      const ch = line[i];

      if (/\s/.test(ch)) {
        i++;
        continue;
      }

      if (ch === '|') {
        measureAccidentals = {};
        if (currentMeasure.events.length > 0) {
          measures.push(currentMeasure);
          currentMeasure = { index: measures.length, events: [] };
        }
        if (line[i + 1] === ':' || line[i + 1] === ']' || line[i + 1] === '|') i += 2;
        else i++;
        continue;
      }

      if (ch === ':' && line[i + 1] === '|') {
        measureAccidentals = {};
        i += 2;
        continue;
      }

      // Inline chord "Am"
      if (ch === '"') {
        const endQuote = line.indexOf('"', i + 1);
        if (endQuote !== -1) {
          const rawChord = line.slice(i + 1, endQuote).trim();
          if (rawChord) {
            pendingChord = normalizeChordName(rawChord);
            chords.push(pendingChord);
            if (!uniqueChords.includes(pendingChord)) {
              uniqueChords.push(pendingChord);
            }
          }
          i = endQuote + 1;
          continue;
        }
      }

      // Rest
      if (ch === 'z' || ch === 'Z') {
        i++;
        const { duration, nextIndex } = parseDurationToken(line, i);
        i = nextIndex;
        const restEvent = {
          type: 'rest',
          pitch: null,
          duration,
          chord: pendingChord,
          lyric: ''
        };
        pendingChord = null;
        currentMeasure.events.push(restEvent);
        continue;
      }

      // Accidental + Note
      let explicitAcc = null;
      if (ch === '^' || ch === '_' || ch === '=') {
        if (ch === '^') explicitAcc = 1;
        else if (ch === '_') explicitAcc = -1;
        else explicitAcc = 0;
        i++;
        if (i < line.length && (line[i] === '^' || line[i] === '_')) {
          explicitAcc *= 2;
          i++;
        }
      }

      if (i < line.length && /[A-Ga-g]/.test(line[i])) {
        const rawLetter = line[i++];
        const isLower = rawLetter === rawLetter.toLowerCase();
        const letter = rawLetter.toUpperCase();
        let octave = isLower ? 5 : 4;

        while (i < line.length && (line[i] === "'" || line[i] === ',')) {
          if (line[i] === "'") octave++;
          else octave--;
          i++;
        }

        const { duration, nextIndex } = parseDurationToken(line, i);
        i = nextIndex;

        const pitchKey = `${letter}${octave}`;
        if (explicitAcc !== null) {
          measureAccidentals[pitchKey] = explicitAcc;
        }

        const acc =
          measureAccidentals[pitchKey] !== undefined
            ? measureAccidentals[pitchKey]
            : (keySig[letter] || 0);

        const baseMidi = (octave + 1) * 12 + LETTER_TO_SEMITONE[letter] + acc;
        const pitch = midiToPitch(baseMidi);

        const noteEvent = {
          type: 'note',
          pitch,
          midi: baseMidi,
          duration,
          chord: pendingChord,
          lyric: ''
        };
        pendingChord = null;
        notes.push(noteEvent);
        currentMeasure.events.push(noteEvent);
        continue;
      }

      i++;
    }

    if (currentMeasure.events.length > 0) {
      measures.push(currentMeasure);
    }

    // Align lyric tokens for this body line
    const matchingLyrics = lyricQueue.filter((q) => q.lineIndex === lineIdx);
    if (matchingLyrics.length > 0) {
      const tokens = matchingLyrics.flatMap((m) => m.tokens);
      for (let t = 0; t < tokens.length && lineStartNoteIdx + t < notes.length; t++) {
        notes[lineStartNoteIdx + t].lyric = tokens[t];
      }
    }
  });

  return {
    title,
    meter,
    unitLength,
    key: normalizeChordName(key),
    notes,
    chords,
    uniqueChords,
    measures
  };
}

/**
 * Parses ChordPro ("[Am]Hello [C]world") or plain bar progressions ("Am | Am | C | C").
 */
export function parseChordPro(text) {
  const rawLines = String(text || '').split(/\r?\n/);
  const lines = [];
  const uniqueChords = [];

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || /^\{.*\}$/.test(line)) continue;

    // Plain bar notation e.g. "Am | Am | C | C | G | G"
    if (!line.includes('[') && line.includes('|')) {
      const bars = line.split('|').map((s) => s.trim()).filter(Boolean);
      const segments = bars.map((bar) => {
        const chord = normalizeChordName(bar);
        if (chord && !uniqueChords.includes(chord)) uniqueChords.push(chord);
        return { chord, text: '' };
      });
      lines.push({ isBarLine: true, segments });
      continue;
    }

    const segments = [];
    const regex = /\[([^\]]+)\]([^[]*)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        const prefix = line.slice(lastIndex, match.index);
        if (prefix) segments.push({ chord: null, text: prefix });
      }
      const chord = normalizeChordName(match[1]);
      if (chord && !uniqueChords.includes(chord)) uniqueChords.push(chord);
      segments.push({ chord, text: match[2] || '' });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      segments.push({ chord: null, text: line.slice(lastIndex) });
    }

    if (segments.length > 0) {
      lines.push({ isBarLine: false, segments });
    }
  }

  return { lines, uniqueChords };
}

export function transposeNote(pitch, semitones) {
  if (!semitones) return pitch;
  const midi = pitchToMidi(pitch);
  if (midi === null) return pitch;
  return midiToPitch(midi + semitones);
}

export function transposeChord(chordName, semitones) {
  if (!chordName) return chordName;
  const normalized = normalizeChordName(chordName);
  if (!semitones) return normalized;

  const slashParts = normalized.split('/');
  const mainMatch = slashParts[0].match(/^([A-G][#b]?)(.*)$/);
  if (!mainMatch) return normalized;

  const idx = CHROMATIC_NOTES.indexOf(normalizeNoteName(mainMatch[1]));
  if (idx === -1) return normalized;
  const newRoot = CHROMATIC_NOTES[((idx + semitones) % 12 + 12) % 12];
  let result = `${newRoot}${mainMatch[2]}`;

  if (slashParts[1]) {
    const bassIdx = CHROMATIC_NOTES.indexOf(normalizeNoteName(slashParts[1]));
    if (bassIdx !== -1) {
      result += `/${CHROMATIC_NOTES[((bassIdx + semitones) % 12 + 12) % 12]}`;
    }
  }
  return result;
}

export function transposeParsedSong(parsed, semitones) {
  if (!semitones) return parsed;
  const notes = parsed.notes.map((n) => {
    const newMidi = n.midi + semitones;
    return {
      ...n,
      midi: newMidi,
      pitch: midiToPitch(newMidi),
      chord: n.chord ? transposeChord(n.chord, semitones) : null
    };
  });

  let noteIdx = 0;
  const measures = parsed.measures.map((m) => ({
    ...m,
    events: m.events.map((ev) => {
      if (ev.type === 'note') {
        return notes[noteIdx++];
      }
      return {
        ...ev,
        chord: ev.chord ? transposeChord(ev.chord, semitones) : null
      };
    })
  }));

  const uniqueChords = parsed.uniqueChords.map((c) => transposeChord(c, semitones));
  return {
    ...parsed,
    key: transposeChord(parsed.key, semitones),
    notes,
    chords: parsed.chords.map((c) => transposeChord(c, semitones)),
    uniqueChords,
    measures
  };
}

export function transposeChordPro(parsedChordPro, semitones) {
  if (!semitones) return parsedChordPro;
  return {
    uniqueChords: parsedChordPro.uniqueChords.map((c) => transposeChord(c, semitones)),
    lines: parsedChordPro.lines.map((line) => ({
      ...line,
      segments: line.segments.map((seg) => ({
        ...seg,
        chord: seg.chord ? transposeChord(seg.chord, semitones) : null
      }))
    }))
  };
}

/**
 * YIN pitch detection algorithm for monophonic audio buffers.
 * Returns detected fundamental frequency in Hz, or null if silent/unclear.
 */
export function detectPitchYIN(buffer, sampleRate, threshold = 0.15) {
  if (!buffer || buffer.length < 64) return null;

  let rms = 0;
  for (let i = 0; i < buffer.length; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / buffer.length);
  if (rms < 0.01) return null;

  const halfLen = Math.floor(buffer.length / 2);
  const minTau = Math.max(2, Math.floor(sampleRate / 1800));
  const maxTau = Math.min(halfLen - 1, Math.floor(sampleRate / 55));
  if (maxTau <= minTau) return null;

  const diff = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let i = 0; i < halfLen; i++) {
      const delta = buffer[i] - buffer[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  const cmndf = new Float32Array(maxTau + 1);
  cmndf[0] = 1;
  let runningSum = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    runningSum += diff[tau];
    cmndf[tau] = runningSum > 0 ? (diff[tau] * tau) / runningSum : 1;
  }

  let tauEstimate = -1;
  for (let tau = minTau; tau < maxTau; tau++) {
    if (cmndf[tau] < threshold) {
      while (tau + 1 <= maxTau && cmndf[tau + 1] < cmndf[tau]) {
        tau++;
      }
      tauEstimate = tau;
      break;
    }
  }

  // Fallback to best global minimum if slightly noisier
  if (tauEstimate === -1) {
    let minVal = 1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmndf[tau] < minVal) {
        minVal = cmndf[tau];
        tauEstimate = tau;
      }
    }
    if (minVal > 0.28 || tauEstimate === -1) return null;
  }

  // Parabolic interpolation for sub-sample precision
  let betterTau = tauEstimate;
  if (tauEstimate > 1 && tauEstimate < maxTau) {
    const s0 = cmndf[tauEstimate - 1];
    const s1 = cmndf[tauEstimate];
    const s2 = cmndf[tauEstimate + 1];
    const denom = 2 * (2 * s1 - s2 - s0);
    if (Math.abs(denom) > 1e-12) {
      betterTau = tauEstimate + (s2 - s0) / denom;
    }
  }

  if (betterTau <= 0) return null;
  return sampleRate / betterTau;
}

export function freqToNoteInfo(freq, a4 = 440) {
  if (!freq || freq <= 0) return null;
  const exactMidi = 69 + 12 * Math.log2(freq / a4);
  const nearestMidi = Math.round(exactMidi);
  const targetFreq = a4 * Math.pow(2, (nearestMidi - 69) / 12);
  const cents = Math.round((exactMidi - nearestMidi) * 100);
  const fullNote = midiToPitch(nearestMidi);
  const match = fullNote.match(/^([A-G][#b]?)(-?\d+)$/);
  return {
    freq,
    targetFreq,
    midi: nearestMidi,
    fullNote,
    note: match ? match[1] : fullNote,
    octave: match ? Number(match[2]) : 4,
    cents
  };
}

/**
 * Evaluates capo positions 0..7 to minimize barre chords while keeping all shapes playable.
 */
export function suggestCapo(uniqueChords, guitarChordsMap) {
  const chords = (uniqueChords || []).map(normalizeChordName).filter(Boolean);
  const countBarres = (list) =>
    list.reduce((acc, ch) => {
      const def = guitarChordsMap[ch];
      return acc + (!def || def.barre ? 1 : 0);
    }, 0);

  const originalBarreCount = countBarres(chords);
  if (chords.length === 0) {
    return { capo: 0, shapes: [], originalBarreCount: 0, newBarreCount: 0, barreSaved: 0 };
  }

  let best = {
    capo: 0,
    shapes: chords,
    originalBarreCount,
    newBarreCount: originalBarreCount,
    barreSaved: 0
  };

  for (let capo = 1; capo <= 7; capo++) {
    const shapes = chords.map((c) => transposeChord(c, -capo));
    const allKnown = shapes.every((s) => Boolean(guitarChordsMap[s]));
    if (!allKnown) continue;
    const newBarreCount = countBarres(shapes);
    if (newBarreCount < best.newBarreCount) {
      best = {
        capo,
        shapes,
        originalBarreCount,
        newBarreCount,
        barreSaved: Math.max(0, originalBarreCount - newBarreCount)
      };
    }
  }
  return best;
}

/**
 * Matches a live microphone detection against a written treble-clef pitch
 * (accepts sounding +12 semitones for soprano recorder as well as unison).
 */
export function matchesPracticeNote(detectedInfo, targetWrittenPitch, toleranceCents = 28) {
  if (!detectedInfo || !targetWrittenPitch) return false;
  const targetMidi = pitchToMidi(targetWrittenPitch);
  if (targetMidi === null) return false;
  const samePitchClassOctave =
    detectedInfo.midi === targetMidi + 12 || detectedInfo.midi === targetMidi;
  return samePitchClassOctave && Math.abs(detectedInfo.cents) <= toleranceCents;
}

/**
 * Validates and merges imported custom song JSON entries without duplicates.
 */
export function mergeImportedSongs(existingSongs, importedPayload) {
  const existing = Array.isArray(existingSongs) ? existingSongs : [];
  const rawList = Array.isArray(importedPayload)
    ? importedPayload
    : Array.isArray(importedPayload?.songs)
      ? importedPayload.songs
      : [];

  const seenIds = new Set(existing.map((s) => s.id));
  const seenKeys = new Set(
    existing.map((s) => `${(s.title || '').trim().toLowerCase()}::${(s.abc || s.chordPro || '').trim()}`)
  );

  const added = [];
  rawList.forEach((item, idx) => {
    if (!item || typeof item !== 'object') return;
    const title = String(item.title || '').trim();
    const abc = typeof item.abc === 'string' ? item.abc.trim() : '';
    const chordPro = typeof item.chordPro === 'string' ? item.chordPro.trim() : '';
    if (!title || (!abc && !chordPro)) return;

    const dedupKey = `${title.toLowerCase()}::${abc || chordPro}`;
    if (seenKeys.has(dedupKey)) return;

    let id = String(item.id || '').trim() || `custom-${Date.now()}-${idx}`;
    while (seenIds.has(id)) {
      id = `${id}-${idx + 1}`;
    }

    seenIds.add(id);
    seenKeys.add(dedupKey);

    added.push({
      id,
      title,
      artist: String(item.artist || 'Importiert').trim() || 'Importiert',
      category: 'Eigene',
      type: abc ? 'abc' : 'chords',
      isCustom: true,
      bpm: Number(item.bpm) || 110,
      ...(abc
        ? { abc }
        : {
            chordPro,
            scaleNotes: Array.isArray(item.scaleNotes) && item.scaleNotes.length
              ? item.scaleNotes
              : ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5']
          })
    });
  });

  return {
    merged: [...existing, ...added],
    addedCount: added.length
  };
}

/**
 * Formats a Jianpu numbered note object for display.
 */
export function formatJianpu(digit, dot = 0) {
  const d = String(digit ?? '');
  return {
    digit: d,
    dot: Number(dot) || 0,
    text: dot > 0 ? `${d}'` : dot < 0 ? `${d}.` : d
  };
}

/**
 * Maps a written pitch to a tongue on a diatonic Sonodrum preset.
 * Prefers exact MIDI match; falls back to nearest octave of same pitch class; returns null if off-scale.
 */
export function mapPitchToSonodrum(pitch, preset) {
  if (!pitch || !preset || !Array.isArray(preset.tongues)) return null;
  const targetMidi = pitchToMidi(pitch);
  if (targetMidi === null) return null;

  const exact = preset.tongues.find((t) => t.midi === targetMidi);
  if (exact) {
    return { tongue: exact, exact: true, octaveAdjusted: false };
  }

  const targetPc = ((targetMidi % 12) + 12) % 12;
  const sameClass = preset.tongues.filter((t) => ((t.midi % 12) + 12) % 12 === targetPc);
  if (sameClass.length === 0) return null;

  sameClass.sort((a, b) => Math.abs(a.midi - targetMidi) - Math.abs(b.midi - targetMidi));
  return { tongue: sameClass[0], exact: false, octaveAdjusted: true };
}

/**
 * Finds the smallest transposition shift (-6..+6) so the melody fits the Sonodrum scale cleanly.
 */
export function suggestSonodrumTranspose(notes, preset) {
  const list = Array.isArray(notes) ? notes.filter((n) => n && n.pitch) : [];
  if (list.length === 0 || !preset) {
    return { shift: 0, currentMisses: 0, bestMisses: 0, playableCount: 0, totalNotes: 0 };
  }

  const evalShift = (shift) => {
    let misses = 0;
    let exacts = 0;
    for (const n of list) {
      const shiftedPitch = transposeNote(n.pitch, shift);
      const mapped = mapPitchToSonodrum(shiftedPitch, preset);
      if (!mapped) misses++;
      else if (mapped.exact) exacts++;
    }
    return { shift, misses, exacts };
  };

  const baseline = evalShift(0);
  if (baseline.misses === 0) {
    return {
      shift: 0,
      currentMisses: 0,
      bestMisses: 0,
      playableCount: list.length,
      totalNotes: list.length
    };
  }

  const candidates = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6];
  let best = baseline;
  for (const s of candidates.slice(1)) {
    const res = evalShift(s);
    if (res.misses < best.misses || (res.misses === best.misses && res.exacts > best.exacts && best.misses > 0)) {
      best = res;
    }
  }

  return {
    shift: best.shift,
    currentMisses: baseline.misses,
    bestMisses: best.misses,
    playableCount: list.length - best.misses,
    totalNotes: list.length
  };
}

/**
 * Maps a sounding pitch to a written Bb Trumpet (or solo C) pitch and valve array.
 */
export function mapPitchToTrumpet(soundingPitch, trumpetValvesMap, shiftSemitones = 2) {
  const midi = pitchToMidi(soundingPitch);
  if (midi === null) return null;
  let writtenMidi = midi + shiftSemitones;
  while (writtenMidi < 54) writtenMidi += 12; // F#3 min
  while (writtenMidi > 84) writtenMidi -= 12; // C6 max
  const writtenPitch = midiToPitch(writtenMidi);
  const valves = trumpetValvesMap[writtenPitch] || null;
  return valves ? { writtenPitch, valves } : null;
}

/**
 * Maps a sounding pitch to a written Alto Eb (+9) or Tenor Bb (+2) Saxophone fingering.
 * Keeps written pitch within playable range C4 (60) .. C6 (84).
 */
export function mapPitchToSax(soundingPitch, saxFingeringsMap, shiftSemitones = 9) {
  const midi = pitchToMidi(soundingPitch);
  if (midi === null) return null;
  let writtenMidi = midi + shiftSemitones;
  while (writtenMidi < 60) writtenMidi += 12;
  while (writtenMidi > 84) writtenMidi -= 12;
  const writtenPitch = midiToPitch(writtenMidi);
  const fingering = saxFingeringsMap[writtenPitch] || null;
  return fingering ? { writtenPitch, fingering } : null;
}

/**
 * Maps a written pitch (G3..B5) to 1st-position Children's Violin string & finger.
 * Strings: 0=G3(55), 1=D4(62), 2=A4(69), 3=E5(76).
 */
export function mapPitchToViolin(pitch, violinStrings) {
  let midi = pitchToMidi(pitch);
  if (midi === null || !Array.isArray(violinStrings)) return null;
  while (midi < 55) midi += 12;
  while (midi > 83) midi -= 12;

  let stringIdx = 0;
  for (let i = violinStrings.length - 1; i >= 0; i--) {
    if (midi >= violinStrings[i].midi) {
      stringIdx = i;
      break;
    }
  }
  const semitone = midi - violinStrings[stringIdx].midi; // 0..7
  const fingerMap = [0, 1, 1, 2, 2, 3, 3, 4];
  return {
    stringIdx,
    stringName: violinStrings[stringIdx].name,
    semitone,
    finger: fingerMap[semitone] ?? 4,
    pitch: midiToPitch(midi)
  };
}

/**
 * Maps a pitch to a C-major Richter diatonic Harmonica (holes 1..10, blow or draw).
 */
export function mapPitchToHarmonica(pitch, holes) {
  const midi = pitchToMidi(pitch);
  if (midi === null || !Array.isArray(holes)) return null;

  for (const h of holes) {
    if (h.blowMidi === midi) return { hole: h.hole, action: 'blow', pitch: h.blow, octaveAdjusted: false };
    if (h.drawMidi === midi) return { hole: h.hole, action: 'draw', pitch: h.draw, octaveAdjusted: false };
  }

  // Fallback to same pitch class in playable middle range (prefer blow/draw in holes 1..7)
  const pc = ((midi % 12) + 12) % 12;
  const candidates = [];
  for (const h of holes) {
    if (((h.blowMidi % 12) + 12) % 12 === pc) {
      candidates.push({ hole: h.hole, action: 'blow', pitch: h.blow, dist: Math.abs(h.blowMidi - midi) });
    }
    if (((h.drawMidi % 12) + 12) % 12 === pc) {
      candidates.push({ hole: h.hole, action: 'draw', pitch: h.draw, dist: Math.abs(h.drawMidi - midi) });
    }
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.dist - b.dist);
  return { hole: candidates[0].hole, action: candidates[0].action, pitch: candidates[0].pitch, octaveAdjusted: true };
}

/**
 * Suggests smallest transposition (-6..+6) so a song fits the C-major Harmonica cleanly.
 */
export function suggestHarmonicaTranspose(notes, holes) {
  const list = Array.isArray(notes) ? notes.filter((n) => n && n.pitch) : [];
  if (list.length === 0) return { shift: 0, currentMisses: 0, bestMisses: 0 };

  const countMisses = (shift) => {
    let misses = 0;
    let exacts = 0;
    for (const n of list) {
      const m = mapPitchToHarmonica(transposeNote(n.pitch, shift), holes);
      if (!m) misses++;
      else if (!m.octaveAdjusted) exacts++;
    }
    return { shift, misses, exacts };
  };

  const base = countMisses(0);
  if (base.misses === 0) return { shift: 0, currentMisses: 0, bestMisses: 0 };

  let best = base;
  for (const s of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
    const res = countMisses(s);
    if (res.misses < best.misses || (res.misses === best.misses && res.exacts > best.exacts && best.misses > 0)) {
      best = res;
    }
  }
  return { shift: best.shift, currentMisses: base.misses, bestMisses: best.misses };
}
