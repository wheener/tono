/**
 * Pure SVG renderers for Guitar chords, Piano keyboards, Soprano Recorder fingerings,
 * and Treble-clef Sheet Music.
 */

import { GUITAR_CHORDS, PIANO_CHORDS, RECORDER_FINGERINGS } from './data.mjs';
import {
  formatChordLabel,
  formatNoteName,
  formatPitchShort,
  normalizeChordName,
  normalizeNoteName,
  pitchToMidi
} from './engine.mjs';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Renders a 6-string, 5-fret SVG guitar chord diagram.
 */
export function renderGuitarChordSvg(chordName, notation = 'intl') {
  const key = normalizeChordName(chordName);
  const displayLabel = formatChordLabel(key, notation);
  const chord = GUITAR_CHORDS[key];
  if (!chord) {
    return `<svg viewBox="0 0 130 150" class="chord-svg" aria-label="${esc(displayLabel)}">
      <rect x="4" y="4" width="122" height="142" rx="10" fill="#f8fafc" stroke="#cbd5e1"/>
      <text x="65" y="65" text-anchor="middle" font-size="18" font-weight="700" fill="#0f172a">${esc(displayLabel)}</text>
      <text x="65" y="90" text-anchor="middle" font-size="11" fill="#64748b">Kein Diagramm</text>
    </svg>`;
  }

  const positiveFrets = chord.frets.filter((f) => f > 0);
  const maxFret = positiveFrets.length ? Math.max(...positiveFrets) : 4;
  const minFret = positiveFrets.length ? Math.min(...positiveFrets) : 1;
  const baseFret = maxFret > 5 ? minFret : 1;

  const left = 24;
  const top = 34;
  const width = 84;
  const height = 96;
  const stringGap = width / 5;
  const fretGap = height / 4;

  let svg = `<svg viewBox="0 0 130 150" class="chord-svg" role="img" aria-label="Gitarrenakkord ${esc(displayLabel)}">`;
  svg += `<text x="65" y="17" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">${esc(displayLabel)}</text>`;

  // Nut or base fret label
  if (baseFret === 1) {
    svg += `<rect x="${left - 1}" y="${top - 3}" width="${width + 2}" height="5" fill="#1e293b" rx="1"/>`;
  } else {
    svg += `<text x="${left - 8}" y="${top + fretGap * 0.65}" text-anchor="end" font-size="11" font-weight="700" fill="#475569">${baseFret}</text>`;
  }

  // Fret lines
  for (let r = 0; r <= 4; r++) {
    const y = top + r * fretGap;
    svg += `<line x1="${left}" y1="${y}" x2="${left + width}" y2="${y}" stroke="#94a3b8" stroke-width="1.4"/>`;
  }

  // String lines
  for (let s = 0; s < 6; s++) {
    const x = left + s * stringGap;
    svg += `<line x1="${x}" y1="${top}" x2="${x}" y2="${top + height}" stroke="#475569" stroke-width="${1.8 - s * 0.12}"/>`;
  }

  // Barre indicator
  if (chord.barre) {
    const relFret = chord.barre.fret - baseFret + 1;
    if (relFret >= 1 && relFret <= 4) {
      const y = top + (relFret - 0.5) * fretGap;
      const x1 = left + chord.barre.from * stringGap;
      const x2 = left + chord.barre.to * stringGap;
      svg += `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#2563eb" stroke-width="12" stroke-linecap="round" opacity="0.88"/>`;
    }
  }

  // Open / muted indicators and finger dots
  for (let s = 0; s < 6; s++) {
    const fret = chord.frets[s];
    const finger = chord.fingers[s];
    const x = left + s * stringGap;

    if (fret === -1) {
      svg += `<text x="${x}" y="${top - 7}" text-anchor="middle" font-size="11" font-weight="700" fill="#dc2626">X</text>`;
    } else if (fret === 0) {
      svg += `<circle cx="${x}" cy="${top - 10}" r="4" fill="none" stroke="#16a34a" stroke-width="1.8"/>`;
    } else {
      const rel = fret - baseFret + 1;
      const y = top + (rel - 0.5) * fretGap;
      svg += `<circle cx="${x}" cy="${y}" r="6.5" fill="#2563eb"/>`;
      if (finger > 0) {
        svg += `<text x="${x}" y="${y + 3.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ffffff">${finger}</text>`;
      }
    }
  }

  svg += `</svg>`;
  return svg;
}

const WHITE_KEY_OFFSETS = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21, 23];
const WHITE_KEY_LABELS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'A', 'B'];
const BLACK_KEYS = [
  { offset: 1, afterWhiteIdx: 0, label: 'C#' },
  { offset: 3, afterWhiteIdx: 1, label: 'Eb' },
  { offset: 6, afterWhiteIdx: 3, label: 'F#' },
  { offset: 8, afterWhiteIdx: 4, label: 'G#' },
  { offset: 10, afterWhiteIdx: 5, label: 'Bb' },
  { offset: 13, afterWhiteIdx: 7, label: 'C#' },
  { offset: 15, afterWhiteIdx: 8, label: 'Eb' },
  { offset: 18, afterWhiteIdx: 10, label: 'F#' },
  { offset: 20, afterWhiteIdx: 11, label: 'G#' },
  { offset: 22, afterWhiteIdx: 12, label: 'Bb' }
];

/**
 * Renders a 2-octave SVG piano keyboard highlighting chord notes and optional melody pitch.
 */
export function renderPianoChordSvg(chordName, melodyPitch = null, notation = 'intl') {
  const key = chordName ? normalizeChordName(chordName) : '';
  const displayLabel = key ? formatChordLabel(key, notation) : '';
  const chordOffsets = key ? (PIANO_CHORDS[key] || []) : [];

  let melodyOffset = null;
  if (melodyPitch) {
    const midi = pitchToMidi(melodyPitch);
    if (midi !== null) {
      melodyOffset = ((midi - 60) % 24 + 24) % 24;
    }
  }

  const whiteW = 20;
  const whiteH = 82;
  const blackW = 12;
  const blackH = 50;
  const totalW = WHITE_KEY_OFFSETS.length * whiteW + 8;
  const startX = 4;
  const topY = key ? 24 : 8;
  const svgH = topY + whiteH + 8;

  let svg = `<svg viewBox="0 0 ${totalW} ${svgH}" class="piano-svg" role="img" aria-label="Klaviatur ${esc(displayLabel || melodyPitch || '')}">`;
  if (displayLabel) {
    svg += `<text x="${totalW / 2}" y="17" text-anchor="middle" font-size="14" font-weight="700" fill="#0f172a">${esc(displayLabel)}</text>`;
  }

  // White keys
  WHITE_KEY_OFFSETS.forEach((offset, idx) => {
    const x = startX + idx * whiteW;
    const isMelody = melodyOffset === offset;
    const isChord = chordOffsets.includes(offset);
    let fill = '#ffffff';
    if (isMelody) fill = '#f59e0b';
    else if (isChord) fill = '#3b82f6';

    svg += `<rect x="${x}" y="${topY}" width="${whiteW - 1}" height="${whiteH}" rx="2" fill="${fill}" stroke="#334155" stroke-width="1.2"/>`;
    if (isChord || isMelody) {
      svg += `<text x="${x + (whiteW - 1) / 2}" y="${topY + whiteH - 8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#ffffff">${formatNoteName(WHITE_KEY_LABELS[idx], notation)}</text>`;
    }
  });

  // Black keys
  BLACK_KEYS.forEach((bk) => {
    const x = startX + (bk.afterWhiteIdx + 1) * whiteW - blackW / 2 - 0.5;
    const isMelody = melodyOffset === bk.offset;
    const isChord = chordOffsets.includes(bk.offset);
    let fill = '#1e293b';
    if (isMelody) fill = '#d97706';
    else if (isChord) fill = '#2563eb';

    svg += `<rect x="${x}" y="${topY}" width="${blackW}" height="${blackH}" rx="2" fill="${fill}" stroke="#0f172a" stroke-width="1"/>`;
    if (isChord || isMelody) {
      svg += `<text x="${x + blackW / 2}" y="${topY + blackH - 6}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#ffffff">${formatNoteName(bk.label, notation)}</text>`;
    }
  });

  svg += `</svg>`;
  return svg;
}

function renderHole(cx, cy, r, state, idSuffix) {
  if (state === 1) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#1e293b" stroke="#1e293b" stroke-width="1.5"/>`;
  }
  if (state === 0) {
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>`;
  }
  // Half closed (0.5)
  const clipId = `half-${idSuffix}`;
  return `<defs><clipPath id="${clipId}"><rect x="${cx - r}" y="${cy - r}" width="${r}" height="${r * 2}"/></clipPath></defs>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff" stroke="#334155" stroke-width="1.5"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#1e293b" clip-path="url(#${clipId})"/>`;
}

/**
 * Renders a vertical Soprano Recorder fingering diagram for a given written pitch (C4..G5).
 */
export function renderRecorderSvg(pitch, system = 'baroque', lyric = '', notation = 'intl') {
  const match = String(pitch || '').match(/^([A-G][#b]?)(-?\d+)$/);
  const normPitch = match ? `${normalizeNoteName(match[1])}${match[2]}` : pitch;
  const entry = RECORDER_FINGERINGS[normPitch];
  const shortLabel = formatPitchShort(normPitch, notation);

  if (!entry) {
    return `<svg viewBox="0 0 64 168" class="recorder-svg" aria-label="${esc(shortLabel)}">
      <rect x="6" y="4" width="52" height="160" rx="10" fill="#fef3c7" stroke="#f59e0b"/>
      <text x="32" y="75" text-anchor="middle" font-size="13" font-weight="700" fill="#92400e">${esc(shortLabel)}</text>
      <text x="32" y="95" text-anchor="middle" font-size="9" fill="#92400e">Tonumfang</text>
    </svg>`;
  }

  const holes = system === 'german' ? entry.german : entry.baroque;
  const bodyX = 24;
  const bodyW = 24;
  const uid = `${normPitch.replace('#', 's')}-${Math.random().toString(36).slice(2, 7)}`;

  let svg = `<svg viewBox="0 0 64 176" class="recorder-svg" role="img" aria-label="Blockflöte ${esc(shortLabel)}">`;
  svg += `<text x="32" y="16" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${esc(shortLabel)}</text>`;

  // Recorder body
  svg += `<rect x="${bodyX}" y="24" width="${bodyW}" height="122" rx="11" fill="#fde68a" stroke="#b45309" stroke-width="1.4"/>`;
  // Divider between left and right hand
  svg += `<line x1="${bodyX + 2}" y1="78" x2="${bodyX + bodyW - 2}" y2="78" stroke="#d97706" stroke-width="1" stroke-dasharray="2,2"/>`;

  // Thumb hole (left of body)
  svg += renderHole(13, 36, 5.2, holes[0], `${uid}-t`);
  svg += `<text x="13" y="50" text-anchor="middle" font-size="7.5" fill="#64748b">D</text>`;

  // 7 front holes
  const ys = [36, 51, 66, 87, 102, 117, 132];
  for (let idx = 0; idx < 7; idx++) {
    svg += renderHole(bodyX + bodyW / 2, ys[idx], 4.8, holes[idx + 1], `${uid}-${idx}`);
  }

  if (lyric) {
    svg += `<text x="32" y="164" text-anchor="middle" font-size="10.5" font-weight="600" fill="#334155">${esc(lyric)}</text>`;
  }
  svg += `</svg>`;
  return svg;
}

const DIATONIC_STEP = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };

function pitchToStaffStep(pitch) {
  const match = String(pitch || '').match(/^([A-G])([#b]?)(-?\d+)$/);
  if (!match) return { step: 0, acc: '' };
  const letter = match[1];
  const acc = match[2];
  const octave = Number(match[3]);
  // E4 is bottom line (step 0)
  const step = (octave - 4) * 7 + DIATONIC_STEP[letter] - 2;
  return { step, acc };
}

/**
 * Renders clean treble-clef sheet music SVG from a parsed ABC song.
 */
export function renderStaffSvg(parsedSong, notation = 'intl') {
  if (!parsedSong || !parsedSong.measures || parsedSong.measures.length === 0) {
    return '';
  }

  const measuresPerRow = 4;
  const rows = [];
  for (let i = 0; i < parsedSong.measures.length; i += measuresPerRow) {
    rows.push(parsedSong.measures.slice(i, i + measuresPerRow));
  }

  const rowHeight = 112;
  const svgW = 760;
  const svgH = rows.length * rowHeight + 18;
  const leftMargin = 54;
  const usableW = svgW - leftMargin - 16;

  let svg = `<svg viewBox="0 0 ${svgW} ${svgH}" class="staff-svg" role="img" aria-label="Notenblatt ${esc(parsedSong.title)}">`;
  let noteIdx = 0;

  rows.forEach((rowMeasures, rowIdx) => {
    const baseBottomLineY = rowIdx * rowHeight + 70; // E4 line
    const halfStep = 4.5; // 9px between staff lines

    // 5 staff lines (steps 0, 2, 4, 6, 8)
    for (let l = 0; l < 5; l++) {
      const y = baseBottomLineY - l * 2 * halfStep;
      svg += `<line x1="12" y1="${y}" x2="${svgW - 16}" y2="${y}" stroke="#64748b" stroke-width="1"/>`;
    }

    // Treble clef symbol
    svg += `<text x="16" y="${baseBottomLineY - 4}" font-size="38" fill="#1e293b" font-family="serif">&#119070;</text>`;
    if (rowIdx === 0 && parsedSong.meter) {
      const [topNum, botNum] = parsedSong.meter.split('/');
      svg += `<text x="42" y="${baseBottomLineY - 19}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${esc(topNum || '4')}</text>`;
      svg += `<text x="42" y="${baseBottomLineY - 3}" text-anchor="middle" font-size="13" font-weight="700" fill="#1e293b">${esc(botNum || '4')}</text>`;
    }

    const totalEvents = rowMeasures.reduce((acc, m) => acc + Math.max(1, m.events.length), 0);
    const stepX = usableW / Math.max(1, totalEvents);
    let cursorX = leftMargin + 14;

    rowMeasures.forEach((measure) => {
      measure.events.forEach((ev) => {
        if (ev.chord) {
          svg += `<text x="${cursorX}" y="${baseBottomLineY - 48}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2563eb">${esc(formatChordLabel(ev.chord, notation))}</text>`;
        }

        if (ev.type === 'rest') {
          svg += `<rect x="${cursorX - 4}" y="${baseBottomLineY - 22}" width="8" height="4" fill="#334155"/>`;
          cursorX += stepX;
          return;
        }

        const { step, acc } = pitchToStaffStep(ev.pitch);
        const y = baseBottomLineY - step * halfStep;
        const currentNoteIdx = noteIdx++;

        svg += `<g class="staff-note" data-staff-note-idx="${currentNoteIdx}" data-note-pitch="${esc(ev.pitch)}">`;
        svg += `<circle class="staff-halo" cx="${cursorX}" cy="${y}" r="11" fill="#fde68a" opacity="0"/>`;

        // Ledger lines for C4 (step -2) or below / A5 (step 10) or above
        if (step <= -2) {
          for (let s = -2; s >= step; s -= 2) {
            const ly = baseBottomLineY - s * halfStep;
            svg += `<line x1="${cursorX - 9}" y1="${ly}" x2="${cursorX + 9}" y2="${ly}" stroke="#334155" stroke-width="1.2"/>`;
          }
        } else if (step >= 10) {
          for (let s = 10; s <= step; s += 2) {
            const ly = baseBottomLineY - s * halfStep;
            svg += `<line x1="${cursorX - 9}" y1="${ly}" x2="${cursorX + 9}" y2="${ly}" stroke="#334155" stroke-width="1.2"/>`;
          }
        }

        if (acc) {
          svg += `<text x="${cursorX - 11}" y="${y + 4}" font-size="12" font-weight="700" fill="#0f172a">${acc === '#' ? '♯' : '♭'}</text>`;
        }

        const isHollow = ev.duration >= 2;
        const fill = isHollow ? '#ffffff' : '#0f172a';
        svg += `<ellipse class="staff-head" cx="${cursorX}" cy="${y}" rx="5.2" ry="3.8" transform="rotate(-15 ${cursorX} ${y})" fill="${fill}" stroke="#0f172a" stroke-width="1.5"/>`;

        // Stem (unless whole note >= 4)
        if (ev.duration < 4) {
          const stemUp = step < 4;
          const sx = stemUp ? cursorX + 4.8 : cursorX - 4.8;
          const sy2 = stemUp ? y - 24 : y + 24;
          svg += `<line class="staff-stem" x1="${sx}" y1="${y}" x2="${sx}" y2="${sy2}" stroke="#0f172a" stroke-width="1.3"/>`;
          if (ev.duration < 1) {
            const flagDir = stemUp ? 1 : -1;
            svg += `<path class="staff-stem" d="M ${sx} ${sy2} Q ${sx + 7} ${sy2 + 7 * flagDir} ${sx + 4} ${sy2 + 14 * flagDir}" fill="none" stroke="#0f172a" stroke-width="1.4"/>`;
          }
        }

        if (ev.lyric) {
          svg += `<text class="staff-lyric" x="${cursorX}" y="${baseBottomLineY + 26}" text-anchor="middle" font-size="10.5" fill="#334155">${esc(ev.lyric)}</text>`;
        }

        svg += `</g>`;

        cursorX += stepX;
      });

      // Barline
      const barX = cursorX - stepX * 0.45;
      svg += `<line x1="${barX}" y1="${baseBottomLineY - 36}" x2="${barX}" y2="${baseBottomLineY}" stroke="#475569" stroke-width="1.2"/>`;
    });
  });

  svg += `</svg>`;
  return svg;
}
